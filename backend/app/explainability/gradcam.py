import torch
import torch.nn.functional as F
import numpy as np
import cv2
from typing import Optional, Tuple
class GradCAM:
    '''
    GradCAM for deepfake localization.
    Highlights which image regions triggered the FAKE prediction.
    '''
    def __init__(self, model: torch.nn.Module, target_layer: str):
        self.model = model
        self.target_layer = target_layer
        self.gradients = None
        self.activations = None
        self._register_hooks()
    def _register_hooks(self):
        '''Register forward and backward hooks on target layer.'''
        layer = dict(self.model.named_modules())[self.target_layer]
        def forward_hook(module, input, output):
            self.activations = output.detach()
        def backward_hook(module, grad_input, grad_output):
            self.gradients = grad_output[0].detach()
        layer.register_forward_hook(forward_hook)
        layer.register_full_backward_hook(backward_hook)
    def generate(
        self,
        input_tensor: torch.Tensor,
        target_class: int = 1,  # 1 = FAKE
        original_image: Optional[np.ndarray] = None
    ) -> Tuple[np.ndarray, np.ndarray]:
        '''
        Generate GradCAM heatmap.
        Returns:
        - heatmap: raw CAM values [H, W]
        - overlay: heatmap overlaid on original image
        '''
        self.model.eval()
        input_tensor.requires_grad_(True)
        # Forward pass
        output = self.model(input_tensor)
        self.model.zero_grad()
        # Backward pass for target class
        one_hot = torch.zeros_like(output)
        one_hot[0][target_class] = 1
        output.backward(gradient=one_hot, retain_graph=True)
        # Compute weights: global average of gradients
        weights = self.gradients.mean(dim=[2, 3], keepdim=True)  # [B, C, 1, 1]
        # Weighted sum of activation maps
        cam = (weights * self.activations).sum(dim=1, keepdim=True)  # [B, 1, H, W]
        cam = F.relu(cam)  # Only positive influences
        cam = cam.squeeze().cpu().numpy()
        # Normalize to [0, 1]
        if cam.max() > cam.min():
            cam = (cam - cam.min()) / (cam.max() - cam.min())
        if original_image is not None:
            overlay = self._overlay_heatmap(cam, original_image)
        else:
            overlay = cam
        return cam, overlay
    def _overlay_heatmap(
        self, cam: np.ndarray, image: np.ndarray, alpha: float = 0.5
    ) -> np.ndarray:
        '''Overlay heatmap on original image as colored visualization.'''
        # Resize CAM to image size
        heatmap = cv2.resize(cam, (image.shape[1], image.shape[0]))
        # Convert to colormap (red = suspicious)
        heatmap_colored = cv2.applyColorMap(
            np.uint8(255 * heatmap), cv2.COLORMAP_JET
        )
        # Blend with original
        if len(image.shape) == 2:
            image = cv2.cvtColor(image, cv2.COLOR_GRAY2BGR)
        overlay = cv2.addWeighted(image, 1 - alpha, heatmap_colored, alpha, 0)
        return overlay
