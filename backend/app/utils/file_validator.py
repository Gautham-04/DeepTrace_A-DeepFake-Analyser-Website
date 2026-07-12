from fastapi import UploadFile
import magic  # python-magic for MIME detection
from pathlib import Path
from app.config.settings import settings
ALLOWED_IMAGE_TYPES = {
    'image/jpeg': ['.jpg', '.jpeg'],
    'image/png': ['.png'],
    'image/webp': ['.webp'],
    'image/bmp': ['.bmp'],
}
ALLOWED_VIDEO_TYPES = {
    'video/mp4': ['.mp4'],
    'video/avi': ['.avi'],
    'video/quicktime': ['.mov'],
    'video/webm': ['.webm'],
    'video/x-matroska': ['.mkv'],
}
class FileValidator:
    async def validate_image(self, file: UploadFile) -> None:
        await self._check_size(file, settings.max_file_size_mb)
        await self._check_mime(file, ALLOWED_IMAGE_TYPES, 'image')
    async def validate_video(self, file: UploadFile) -> None:
        await self._check_size(file, settings.max_file_size_mb)
        await self._check_mime(file, ALLOWED_VIDEO_TYPES, 'video')
    async def _check_size(self, file: UploadFile, max_mb: int) -> None:
        # Read first 10MB to check
        content = await file.read(max_mb * 1024 * 1024 + 1)
        await file.seek(0)
        if len(content) > max_mb * 1024 * 1024:
            raise ValueError(f'File exceeds {max_mb}MB limit')
    async def _check_mime(self, file, allowed, file_type):
        header = await file.read(1024)
        await file.seek(0)
        # MIME detection from file magic bytes
        detected = magic.from_buffer(header, mime=True)
        if detected not in allowed:
            raise ValueError(
                f'Invalid {file_type} format: {detected}. '
                f'Allowed: {list(allowed.keys())}'
            )
        # Check extension
        ext = Path(file.filename).suffix.lower()
        if ext not in allowed[detected]:
            raise ValueError(f'Extension {ext} does not match MIME {detected}')
