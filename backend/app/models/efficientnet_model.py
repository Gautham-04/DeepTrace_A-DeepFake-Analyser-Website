# efficientnet_model.py

import torch
import torch.nn as nn
import timm
from app.config.settings import settings

class EfficientNetDetector(nn.Module):
    def __init__(self, num_classes=2, pretrained=True):
        super(EfficientNetDetector, self).__init__()

        # Load pretrained EfficientNet-B4 from timm
        self.backbone = timm.create_model(
            'efficientnet_b4',
            pretrained=pretrained,
            num_classes=0,     # Remove original classifier
            global_pool='avg'  # Global average pooling
        )

        # Feature dimension for EfficientNet-B4
        feature_dim = self.backbone.num_features  # 1792

        # Custom classification head for deepfake detection
        self.classifier = nn.Sequential(
            nn.Dropout(p=0.4),
            nn.Linear(feature_dim, 512),
            nn.ReLU(),
            nn.BatchNorm1d(512),
            nn.Dropout(p=0.3),
            nn.Linear(512, 128),
            nn.ReLU(),
            nn.Linear(128, num_classes)
        )

    def forward(self, x):
        features = self.backbone(x)    # Extract features
        logits = self.classifier(features)
        return logits

    def get_features(self, x):
        '''Return feature vector before classification (for ensemble)'''
        return self.backbone(x)

def load_efficientnet(device='cuda'):
    model = EfficientNetDetector(num_classes=2, pretrained=True)
    if settings.efficientnet_weights and settings.efficientnet_weights.exists():
        checkpoint = torch.load(settings.efficientnet_weights, map_location=device)
        model.load_state_dict(checkpoint['model_state_dict'])
    model = model.to(device)
    model.eval()
    return model
