import numpy as np
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score,
    f1_score, roc_auc_score, confusion_matrix
)
from typing import Dict, List
class ModelEvaluator:
    def evaluate(
        self,
        y_true: List[int],
        y_pred: List[int],
        y_prob: List[float]
    ) -> Dict:
        '''Full evaluation suite.'''
        cm = confusion_matrix(y_true, y_pred)
        tn, fp, fn, tp = cm.ravel()
        return {
            'accuracy': round(accuracy_score(y_true, y_pred), 4),
            'precision': round(precision_score(y_true, y_pred), 4),
            'recall': round(recall_score(y_true, y_pred), 4),
            'f1_score': round(f1_score(y_true, y_pred), 4),
            'roc_auc': round(roc_auc_score(y_true, y_prob), 4),
            'confusion_matrix': {
                'true_positive': int(tp),
                'true_negative': int(tn),
                'false_positive': int(fp),
                'false_negative': int(fn)
            },
            'false_positive_rate': round(fp / (fp + tn + 1e-8), 4),
            'false_negative_rate': round(fn / (fn + tp + 1e-8), 4),
        }
# **SECTION 18: VIVA PREPARATION — EXPECTED QUESTIONS ****&**** ANSWERS**
| **Expected Question** | **Key Points for Answer** |
| --- | --- |
| **Why use ensemble instead of a single model?** | Model diversity reduces error correlation. Each model has different inductive biases — CNN catches local artifacts, Transformer catches global inconsistencies, LSTM catches temporal anomalies. Together, ensemble is more robust to adversarial attacks. |
| **What is GradCAM and why is it needed?** | GradCAM computes gradient of output class w.r.t. final conv layer. High gradient = region influenced the decision. Needed for transparency, forensic localization, regulatory compliance, and model debugging. |
| **Why analyze frequency domain?** | GANs operate in spatial domain but leave fingerprints in frequency domain — unusual energy in high-frequency bands, unnatural power spectrum slope, absence of natural 1/f noise. FFT and DCT reveal these artifacts invisible to the eye. |
| **Why use LSTM for video analysis?** | LSTM is designed for sequential data. Video deepfakes may fool per-frame detection but have temporal inconsistencies — unnatural blinking, non-biomechanical head motion, identity drift. LSTM learns these temporal patterns. |
| **Why FastAPI over Flask?** | FastAPI is async-native (handles concurrent requests), auto-generates OpenAPI docs, uses Python type hints for validation, has better performance. Flask is synchronous and requires extensions for these features. |
| **How do you handle adversarial attacks?** | Ensemble diversity makes it hard to fool all models simultaneously. Frequency analysis is harder to fool than spatial. Input validation rejects malformed inputs. Future work: adversarial training, certified defenses. |
| **What datasets would you train on?** | FaceForensics++ (most comprehensive, 1000 real/fake videos, 5 manipulation methods), DFDC (Facebook, 100k+ videos), Celeb-DF v2 (high quality), DeepFake Detection Challenge dataset. |
| **Why Swin Transformer over ViT?** | Swin uses hierarchical shifted windows, making it computationally feasible for high-resolution images. ViT processes all patches globally at once — too expensive at high res. Swin achieves similar accuracy with lower compute. |
# **SECTION 19: FUTURE SCOPE ****&**** ENHANCEMENTS**
| **Near-Term Enhancements** Audio deepfake detection using Wav2Vec2 transformer model Real-time webcam detection via WebRTC stream processing Browser extension for automatic detection while browsing Mobile API optimization using ONNX model quantization Redis caching layer for repeated content analysis Webhook support for async large-file processing | **Research-Level Enhancements** Certified adversarial robustness with randomized smoothing Multimodal fusion (audio + video + text claim analysis) Continual learning — model updates as new fake methods emerge Federated learning for privacy-preserving collaborative training Diffusion model detection (DALL-E, Stable Diffusion artifacts) Social graph analysis for misinformation network detection |
| --- | --- |
## **19.1 Audio Deepfake Extension**
Future versions of DeepTrace will include audio manipulation detection using the following architecture:
# Future: backend/app/models/audio_detector.py
# Architecture plan:
# 1. Extract MFCC (Mel-Frequency Cepstral Coefficients) features
# 2. Wav2Vec2 transformer for deep audio representations
# 3. Analyze voice cloning artifacts (unnatural prosody, spectral gaps)
# 4. GAN fingerprint detection in mel-spectrogram frequency domain
# 5. Integrate with video analyzer for audio-visual consistency checking
# Required packages:
# transformers==4.35.0 (Wav2Vec2)
# torchaudio==2.1.0
# librosa==0.10.1
# speechbrain==0.5.16
## **19.2 Scalable Cloud Deployment**
# For AWS deployment:
# 1. Containerize with Docker (done)
# 2. Push to Amazon ECR:
aws ecr create-repository --repository-name deeptrace
docker tag deeptrace:latest <account>.dkr.ecr.<region>.amazonaws.com/deeptrace:latest
docker push <account>.dkr.ecr.<region>.amazonaws.com/deeptrace:latest
# 3. Deploy to ECS or EKS
# 4. Use SageMaker for model hosting (auto-scaling GPU inference)
# 5. CloudFront CDN for distributing GradCAM outputs
# For GCP deployment:
# Use Cloud Run (serverless containers) or GKE (Kubernetes)
# Vertex AI for model serving with GPU instances
# **SECTION 20: TROUBLESHOOTING ****&**** DEBUGGING**
| **Problem** | **Solution** |
| --- | --- |
| **torch.cuda.is_available() returns False** | Check NVIDIA drivers: nvidia-smi. Reinstall PyTorch with correct CUDA version. Ensure CUDA toolkit version matches PyTorch CUDA version. |
| **MTCNN face detection fails** | Ensure facenet-pytorch is installed. Try Haar cascade fallback by setting USE_MTCNN=false in .env. Check image is not corrupted. |
| **FFmpeg not found error** | Add C:\ffmpeg\bin to Windows System PATH via Environment Variables. Restart PowerShell after. Verify: ffmpeg -version |
| **Port 8000 already in use** | Run: netstat -ano │ findstr :8000 then taskkill /PID <pid> /F. Or change PORT in .env file. |
| **Out of memory (CUDA OOM)** | Reduce batch size in settings. Use CPU for preprocessing, GPU only for inference. Enable gradient checkpointing in models. |
| **ImportError for python-magic** | On Windows, also install: pip install python-magic-bin. This includes the libmagic DLL required on Windows. |
| **Slow video processing** | Increase FRAME_SAMPLE_RATE in .env to skip more frames. Reduce MAX_FRAMES_PER_VIDEO. Enable GPU acceleration. |
| **CORS errors from frontend** | Add frontend URL to ALLOWED_ORIGINS in .env. Restart server. Ensure no trailing slash in origins. |
# **SECTION 21: PROJECT COMPLETION CHECKLIST**
| **Before Viva / Demonstration** Run through this checklist to ensure your DeepTrace backend is fully functional and demonstration-ready. |
| --- |
### **Environment ****&**** Setup**
- Python 3.10 installed and virtual environment activated
- CUDA toolkit installed and GPU detected (nvidia-smi passes)
- FFmpeg installed and accessible from PowerShell
- All pip requirements installed without errors
- .env file configured with correct paths and keys
### **Backend Functionality**
- FastAPI server starts without errors on port 8000
- Swagger UI accessible at http://localhost:8000/docs
- Health endpoint returns 200 with models_loaded: true
- Image upload endpoint accepts JPEG/PNG and returns JSON result
- Video upload endpoint accepts MP4 and returns analysis
- GradCAM heatmap is generated and saved to outputs/
- Frequency analysis returns spectral features in response
- Ensemble result includes model_breakdown with per-model scores
### **Testing ****&**** Quality**
- pytest suite runs with no failures
- API tests cover all 5 endpoints
- File validation rejects non-image/video uploads
- Logs are being written to logs/ directory
### **Docker**
- Docker image builds successfully
- docker-compose up launches container
- API accessible at http://localhost:8000 from container
| **You Are Ready!** If all checkboxes above are complete, your DeepTrace backend is viva-ready and demonstration-ready. You can explain every architectural decision, justify every algorithm choice, and demonstrate live API calls. Good luck! |
| --- |
Final Year Major Project Guide | Windows 10/11 | Page