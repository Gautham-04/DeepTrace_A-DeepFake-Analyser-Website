# backend/app/models/cnn_lstm_model.py

import torch
import torch.nn as nn
import timm

class CNNLSTMDetector(nn.Module):
    def __init__(self, num_classes=2, sequence_length=30,
                 hidden_size=512, num_layers=2):
        super(CNNLSTMDetector, self).__init__()

        # CNN encoder (per frame)
        self.cnn = timm.create_model(
            'efficientnet_b0',
            pretrained=True,
            num_classes=0,
            global_pool='avg'
        )
        cnn_out = 1280  # EfficientNet-B0 feature dim

        # LSTM processes the sequence of frame features
        self.lstm = nn.LSTM(
            input_size=cnn_out,
            hidden_size=hidden_size,
            num_layers=num_layers,
            batch_first=True,
            dropout=0.3,
            bidirectional=True  # Bidirectional for better context
        )

        self.attention = nn.MultiheadAttention(
            embed_dim=hidden_size * 2,
            num_heads=8,
            dropout=0.1
        )

        self.classifier = nn.Sequential(
            nn.LayerNorm(hidden_size * 2),
            nn.Linear(hidden_size * 2, 256),
            nn.ReLU(),
            nn.Dropout(0.3),
            nn.Linear(256, num_classes)
        )

    def forward(self, x):
        # x shape: [batch, seq_len, C, H, W]
        B, T, C, H, W = x.shape
        x = x.view(B * T, C, H, W)
        features = self.cnn(x)              # [B*T, feature_dim]
        features = features.view(B, T, -1)  # [B, T, feature_dim]
        lstm_out, _ = self.lstm(features)   # [B, T, hidden*2]
        # Attention over time steps
        attn_out, _ = self.attention(lstm_out, lstm_out, lstm_out)
        pooled = attn_out.mean(dim=1)       # [B, hidden*2]
        return self.classifier(pooled)
