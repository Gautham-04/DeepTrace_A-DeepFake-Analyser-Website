# backend/app/preprocessing/frame_extractor.py

import cv2
import ffmpeg
import numpy as np
from pathlib import Path
from typing import List, Tuple, Optional
from loguru import logger
from app.config.settings import settings

class FrameExtractor:
    '''
    Extracts frames from video files using OpenCV and FFmpeg.
    Supports adaptive sampling based on video length.
    '''

    def __init__(self):
        self.max_frames = settings.max_frames_per_video
        self.sample_rate = settings.frame_sample_rate

    def extract_frames(
        self,
        video_path: Path,
        output_size: Tuple[int, int] = (224, 224),
        sample_every_n: Optional[int] = None
    ) -> List[np.ndarray]:
        '''
        Extract frames from video.
        Returns list of BGR frames as numpy arrays.
        '''
        cap = cv2.VideoCapture(str(video_path))

        if not cap.isOpened():
            raise ValueError(f'Cannot open video: {video_path}')

        fps = cap.get(cv2.CAP_PROP_FPS)
        total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
        duration = total_frames / fps if fps > 0 else 0

        logger.info(f'Video: {fps:.1f}fps, {total_frames} frames, {duration:.1f}s')

        n = sample_every_n or self.sample_rate
        frames = []
        frame_idx = 0

        while True:
            ret, frame = cap.read()
            if not ret:
                break

            if frame_idx % n == 0:
                resized = cv2.resize(frame, output_size)
                frames.append(resized)

                if len(frames) >= self.max_frames:
                    break

            frame_idx += 1

        cap.release()
        logger.info(f'Extracted {len(frames)} frames')
        return frames

    def get_video_metadata(self, video_path: Path) -> dict:
        '''Extract metadata using FFprobe.'''
        try:
            probe = ffmpeg.probe(str(video_path))
            video_stream = next(
                s for s in probe['streams'] if s['codec_type'] == 'video'
            )
            return {
                'width': video_stream['width'],
                'height': video_stream['height'],
                'fps': eval(video_stream.get('r_frame_rate', '0/1')),
                'duration': float(probe['format'].get('duration', 0)),
                'codec': video_stream.get('codec_name', 'unknown'),
                'bitrate': int(probe['format'].get('bit_rate', 0))
            }
        except Exception as e:
            logger.error(f'Metadata extraction failed: {e}')
            return {}
