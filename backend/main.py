import uvicorn
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.responses import JSONResponse
from contextlib import asynccontextmanager
from loguru import logger
import time
from app.api.routes import image_routes, video_routes, health_routes
from app.core.logging import setup_logging
from app.config.settings import settings
# Setup logging on startup
setup_logging()
@asynccontextmanager
async def lifespan(app: FastAPI):
    '''Application lifespan — startup and shutdown logic.'''
    logger.info(f'Starting {settings.app_name} v{settings.app_version}')
    logger.info(f'Environment: {settings.app_env}')
    # Load models on startup
    from app.core.model_manager import ModelManager
    app.state.model_manager = ModelManager()
    await app.state.model_manager.initialize()
    logger.info('All models loaded successfully')
    yield
    # Cleanup on shutdown
    logger.info('Shutting down DeepTrace backend')
app = FastAPI(
    title='DeepTrace API',
    description='''
    ## DeepTrace: AI-Powered Deepfake Detection System
    This API provides endpoints for detecting manipulated images and videos using
    state-of-the-art deep learning models including EfficientNet, XceptionNet,
    Swin Transformer, and CNN+LSTM ensembles.
    ### Features
    - Multi-model ensemble detection
    - GradCAM explainability heatmaps
    - Frequency-domain analysis
    - Temporal consistency analysis
    - Confidence scoring
    ''',
    version=settings.app_version,
    lifespan=lifespan,
    docs_url='/docs',
    redoc_url='/redoc',
    openapi_url='/openapi.json'
)
# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins.split(','),
    allow_credentials=True,
    allow_methods=['*'],
    allow_headers=['*']
)
# Request timing middleware
@app.middleware('http')
async def add_process_time_header(request: Request, call_next):
    start_time = time.time()
    response = await call_next(request)
    process_time = time.time() - start_time
    response.headers['X-Process-Time'] = str(round(process_time, 3))
    return response
# Register routes
app.include_router(health_routes.router, prefix='/api/v1', tags=['Health'])
app.include_router(image_routes.router, prefix='/api/v1', tags=['Image Analysis'])
app.include_router(video_routes.router, prefix='/api/v1', tags=['Video Analysis'])
if __name__ == '__main__':
    uvicorn.run(
        'main:app',
        host=settings.host,
        port=settings.port,
        reload=settings.debug,
        workers=1 if settings.debug else settings.workers
    )
## **12.2 API Routes**
### **Image Analysis Route**
| **POST ****/api/v1/analyze/image** Analyze an uploaded image for deepfake manipulation using the full ensemble pipeline. **Parameters: **file: UploadFile (JPEG/PNG, max 50MB), include_gradcam: bool = True, include_frequency: bool = True **Response: **JSON: { verdict, fake_probability, confidence_score, model_breakdown, gradcam_url, frequency_features, processing_time_ms } |
| --- |
| **POST ****/api/v1/analyze/video** Analyze an uploaded video for temporal deepfake manipulation across all frames. **Parameters: **file: UploadFile (MP4/AVI/MOV, max 500MB), max_frames: int = 100, include_temporal: bool = True **Response: **JSON: { verdict, fake_probability, confidence_score, frame_results, temporal_analysis, optical_flow_score, processing_time_ms } |
| --- |
| **GET ****/api/v1/health** System health check — returns status of all models and GPU availability. **Parameters: **None **Response: **JSON: { status, models_loaded, gpu_available, gpu_name, memory_usage, version } |
| --- |
| **GET ****/api/v1/metrics** System performance metrics for monitoring dashboards. **Parameters: **None **Response: **JSON: { total_requests, avg_response_time, model_accuracy, gpu_utilization, memory_used } |
| --- |
| **GET ****/api/v1/model/info** Returns information about all loaded models, their architecture, and performance stats. **Parameters: **None **Response: **JSON: { models: [{ name, architecture, parameters, accuracy, auc }] } |
