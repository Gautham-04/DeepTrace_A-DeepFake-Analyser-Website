from loguru import logger
import sys
from pathlib import Path
from app.config.settings import settings
def setup_logging():
    '''Configure structured logging with loguru.'''
    # Remove default handler
    logger.remove()
    # Console handler (colored)
    logger.add(
        sys.stdout,
        format='<green>{time:YYYY-MM-DD HH:mm:ss}</green> | <level>{level: <8}</level> | <cyan>{name}</cyan>:<cyan>{line}</cyan> - <level>{message}</level>',
        level='DEBUG' if settings.debug else 'INFO',
        colorize=True
    )
    # File handler (JSON format for log aggregation)
    log_path = settings.log_dir / 'deeptrace_{time:YYYY-MM-DD}.log'
    logger.add(
        str(log_path),
        format='{time:YYYY-MM-DD HH:mm:ss} | {level} | {name}:{line} | {message}',
        rotation='100 MB',
        retention='30 days',
        compression='zip',
        level='INFO'
    )
    # Error-only log
    error_path = settings.log_dir / 'errors_{time:YYYY-MM-DD}.log'
    logger.add(
        str(error_path),
        level='ERROR',
        rotation='50 MB',
        retention='90 days'
    )
    logger.info('Logging system initialized')
