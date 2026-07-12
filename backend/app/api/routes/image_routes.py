from fastapi import APIRouter, UploadFile, File, HTTPException, Depends, Query
from fastapi.responses import JSONResponse
import aiofiles
import uuid
import time
from pathlib import Path
from loguru import logger
from app.utils.file_validator import FileValidator
from app.services.image_analyzer import ImageAnalyzer
from app.config.settings import settings
router = APIRouter()
validator = FileValidator()
@router.post('/analyze/image')
async def analyze_image(
    file: UploadFile = File(..., description='Image file (JPEG/PNG)'),
    include_gradcam: bool = Query(True, description='Generate GradCAM heatmap'),
    include_frequency: bool = Query(True, description='Run frequency analysis'),
    include_landmarks: bool = Query(False, description='Detect facial landmarks'),
):
    '''
    Analyze uploaded image for deepfake manipulation.
    Returns ensemble prediction with confidence score,
    optional GradCAM heatmap, and frequency analysis.
    '''
    start_time = time.time()
    request_id = str(uuid.uuid4())[:8]
    logger.info(f'[{request_id}] Image analysis request: {file.filename}')
    # Validate file
    try:
        await validator.validate_image(file)
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))
    # Save uploaded file
    upload_path = settings.upload_dir / f'{request_id}_{file.filename}'
    async with aiofiles.open(upload_path, 'wb') as f:
        content = await file.read()
        await f.write(content)
    try:
        # Run analysis
        analyzer = ImageAnalyzer()
        result = await analyzer.analyze(
            image_path=upload_path,
            request_id=request_id,
            include_gradcam=include_gradcam,
            include_frequency=include_frequency,
        )
        processing_time = round((time.time() - start_time) * 1000, 2)
        result['processing_time_ms'] = processing_time
        result['request_id'] = request_id
        logger.info(f'[{request_id}] Analysis complete: {result["verdict"]} ({processing_time}ms)')
        return JSONResponse(content=result)
    except Exception as e:
        logger.error(f'[{request_id}] Analysis failed: {e}')
        raise HTTPException(status_code=500, detail=f'Analysis failed: {str(e)}')
    finally:
        # Cleanup uploaded file
        if upload_path.exists():
            upload_path.unlink()
