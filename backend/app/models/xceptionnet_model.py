# backend/app/models/xceptionnet_model.py

import torch
import torch.nn as nn
import timm

class XceptionDetector(nn.Module):
    def __init__(self, num_classes=2, pretrained=True):
        super(XceptionDetector, self).__init__()

        # Load Xception from timm model zoo
        self.backbone = timm.create_model(
            'xception',
            pretrained=pretrained,
            num_classes=0,
            global_pool='avg'
        )

        feature_dim = 2048  # Xception feature size

        self.attention = nn.Sequential(
            nn.Linear(feature_dim, 512),
            nn.Tanh(),
            nn.Linear(512, 1),
            nn.Softmax(dim=1)
        )

        self.classifier = nn.Sequential(
            nn.Dropout(0.5),
            nn.Linear(feature_dim, 256),
            nn.ReLU(),
            nn.Linear(256, num_classes)
        )

    def forward(self, x):
        features = self.backbone(x)
        logits = self.classifier(features)
        return logits
