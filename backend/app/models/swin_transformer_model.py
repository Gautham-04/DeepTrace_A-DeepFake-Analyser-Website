# backend/app/models/swin_transformer_model.py

import torch
import torch.nn as nn
import timm

class SwinTransformerDetector(nn.Module):
    def __init__(self, num_classes=2, pretrained=True):
        super(SwinTransformerDetector, self).__init__()

        # Swin-Base: 224x224 input, 1024-dim output
        self.backbone = timm.create_model(
            'swin_base_patch4_window7_224',
            pretrained=pretrained,
            num_classes=0
        )

        self.classifier = nn.Sequential(
            nn.LayerNorm(1024),
            nn.Linear(1024, 256),
            nn.GELU(),
            nn.Dropout(0.3),
            nn.Linear(256, num_classes)
        )

    def forward(self, x):
        features = self.backbone(x)  # [B, 1024]
        return self.classifier(features)
