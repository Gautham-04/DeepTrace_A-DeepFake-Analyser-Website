import React, { useState, useCallback, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import styles from './Analyze.module.css';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Loader } from '@/components/ui/Loader';
import { ProgressBar } from '@/components/ProgressBar';
import { DetectionSummary } from '@/components/DetectionSummary';
import { ConfidenceGauge } from '@/components/ConfidenceGauge';
import { uploadApi } from '@/api/uploadApi';
import { analysisApi } from '@/api/analysisApi';
import { validateFile } from '@/utils/validators';
import { formatBytes } from '@/utils/formatBytes';
import { formatDuration } from '@/utils/formatDate';
import { isImageFile, createObjectURL, revokeObjectURL } from '@/utils/imageUtils';
import { ROUTES } from '@/constants/routes';
import type { AnalysisResult } from '@/types/analysis';
import type { UploadProgress } from '@/types/upload';
import { getVerdictColor, getVerdictLabel, confidenceToPercent } from '@/utils/confidenceUtils';

type Stage =
  | 'idle'
  | 'uploading'
  | 'queued'
  | 'processing'
  | 'complete'
  | 'error';

const PROCESSING_STEPS = [
  'Validating file integrity',
  'Extracting feature vectors',
  'Running ensemble models',
  'Computing GradCAM maps',
  'Aggregating predictions',
  'Generating report',
];

export default function Analyze() {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const pollRef = useRef<ReturnType<typeof setInterval>>();

  const [stage, setStage] = useState<Stage>('idle');
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [processingStep, setProcessingStep] = useState(0);
  const [analysisId, setAnalysisId] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  /* Cleanup preview URL on unmount */
  useEffect(() => {
    return () => {
      if (preview) revokeObjectURL(preview);
      clearInterval(pollRef.current);
    };
  }, []);

  const resetState = useCallback(() => {
    if (preview) revokeObjectURL(preview);
    clearInterval(pollRef.current);
    setStage('idle');
    setFile(null);
    setPreview(null);
    setDragging(false);
    setUploadProgress(0);
    setProcessingStep(0);
    setAnalysisId(null);
    setResult(null);
    setError(null);
  }, [preview]);

  const startProcessingAnimation = useCallback(() => {
    setProcessingStep(0);
    let step = 0;
    const interval = setInterval(() => {
      step++;
      if (step >= PROCESSING_STEPS.length) {
        clearInterval(interval);
        return;
      }
      setProcessingStep(step);
    }, 1200);
    return interval;
  }, []);

  const pollAnalysis = useCallback((id: string) => {
    const animInterval = startProcessingAnimation();

    pollRef.current = setInterval(async () => {
      try {
        const status = await analysisApi.getStatus(id);

        if (status.status === 'completed') {
          clearInterval(pollRef.current);
          clearInterval(animInterval);
          const analysisResult = await analysisApi.getResult(id);
          setResult(analysisResult);
          setStage('complete');
        } else if (status.status === 'failed') {
          clearInterval(pollRef.current);
          clearInterval(animInterval);
          setError('Analysis failed. Please try again.');
          setStage('error');
        }
      } catch {
        clearInterval(pollRef.current);
        clearInterval(animInterval);
        setError('Lost connection to analysis service.');
        setStage('error');
      }
    }, 2000);
  }, [startProcessingAnimation]);

  const processFile = useCallback(async (f: File) => {
    const validation = validateFile(f);
    if (!validation.valid) {
      setError(validation.error ?? 'Invalid file');
      return;
    }

    if (preview) revokeObjectURL(preview);
    const objectUrl = isImageFile(f) ? createObjectURL(f) : null;
    setFile(f);
    setPreview(objectUrl);
    setError(null);
    setStage('uploading');
    setUploadProgress(0);

    try {
      const response = await uploadApi.uploadFile(f, (p: UploadProgress) => {
        setUploadProgress(p.percentage);
      });

      setAnalysisId(response.analysis_id);
      setStage('processing');
      pollAnalysis(response.analysis_id);
    } catch {
      setError('Upload failed. Check your connection and try again.');
      setStage('error');
    }
  }, [preview, pollAnalysis]);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) processFile(f);
  }, [processFile]);

  const onInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) processFile(f);
    e.target.value = '';
  }, [processFile]);

  const isProcessing = stage === 'uploading' || stage === 'processing' || stage === 'queued';

  /* Verdict styling */
  const verdictColor = result ? getVerdictColor(result.verdict) : undefined;

  return (
    <div className={styles.page}>
      {/* ── Header ── */}
      <div className={styles.header}>
        <h1 className={styles.title}>Analyze Media</h1>
        <p className={styles.sub}>
          Upload an image or video to run deepfake and manipulation detection.
        </p>
      </div>

      <div className={styles.layout}>
        {/* ── Left: upload / preview / results ── */}
        <div className={styles.uploadPanel}>
          <AnimatePresence mode="wait">
            {/* Idle — dropzone */}
            {stage === 'idle' && (
              <motion.div
                key="dropzone"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div
                  className={`${styles.dropzone} ${dragging ? styles.active : ''}`}
                  onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={onDrop}
                  onClick={() => inputRef.current?.click()}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
                  aria-label="Upload media file"
                >
                  <input
                    ref={inputRef}
                    type="file"
                    accept="image/*,video/*"
                    className={styles.dropInput}
                    onChange={onInputChange}
                    tabIndex={-1}
                  />
                  <motion.div
                    className={styles.dropIcon}
                    animate={dragging ? { scale: 1.12 } : { scale: 1 }}
                    transition={{ duration: 0.2 }}
                  >
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                      <path d="M12 3v13M6 9l6-6 6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M4 20h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
                    </svg>
                  </motion.div>
                  <p className={styles.dropTitle}>
                    {dragging ? 'Release to upload' : 'Drop your file here'}
                  </p>
                  <p className={styles.dropSub}>
                    or <span className={styles.dropBrowse}>browse files</span>
                    {' — '}Images &amp; videos up to 100MB
                  </p>
                </div>
              </motion.div>
            )}

            {/* Uploading */}
            {stage === 'uploading' && (
              <motion.div
                key="uploading"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
              >
                <Card variant="glass" padding="lg">
                  {preview && (
                    <img src={preview} alt="Preview" className={styles.previewMedia} style={{ borderRadius: 8, marginBottom: 20 }} />
                  )}
                  <p className={styles.processingTitle} style={{ marginBottom: 16 }}>
                    Uploading {file?.name}
                  </p>
                  <ProgressBar value={uploadProgress} showPercent label="Upload progress" />
                </Card>
              </motion.div>
            )}

            {/* Processing */}
            {stage === 'processing' && (
              <motion.div
                key="processing"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
              >
                <div className={styles.processingCard}>
                  {/* Animated ring */}
                  <div className={styles.processingRing}>
                    <Loader variant="ring" size="lg" />
                    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
                        <circle cx="11" cy="11" r="9" stroke="var(--color-accent)" strokeWidth="1.2" fill="none" opacity="0.25"/>
                        <circle cx="11" cy="11" r="3" fill="var(--color-accent)"/>
                      </svg>
                    </div>
                  </div>

                  <p className={styles.processingTitle}>Analyzing media…</p>
                  <p className={styles.processingStep}>{PROCESSING_STEPS[processingStep]}</p>

                  <div className={styles.processingSteps}>
                    {PROCESSING_STEPS.map((s, i) => (
                      <div
                        key={s}
                        className={`${styles.stepRow} ${i < processingStep ? styles.done : i === processingStep ? styles.active : ''}`}
                      >
                        <span className={styles.stepCheck}>
                          {i < processingStep ? '✓' : i === processingStep ? '·' : ''}
                        </span>
                        {s}
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* Complete */}
            {stage === 'complete' && result && (
              <motion.div
                key="complete"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className={styles.resultsGrid}
              >
                {/* Verdict banner */}
                <div
                  className={styles.verdictBanner}
                  style={{
                    borderColor: verdictColor,
                    background: `${verdictColor}10`,
                  }}
                >
                  <ConfidenceGauge
                    confidence={result.confidence}
                    verdict={result.verdict}
                    size={100}
                  />
                  <div>
                    <p className={styles.verdictLabel} style={{ color: verdictColor }}>
                      Verdict
                    </p>
                    <p className={styles.verdictValue} style={{ color: verdictColor }}>
                      {getVerdictLabel(result.verdict)}
                    </p>
                    <p className={styles.verdictConfidence}>
                      {confidenceToPercent(result.confidence)}% confidence ·{' '}
                      {formatDuration(result.processing_time_ms)}
                    </p>
                  </div>
                </div>

                {/* Preview */}
                {preview && (
                  <Card variant="default" padding="none">
                    <div className={styles.previewHeader}>
                      <p className={styles.previewFileName}>{result.file_name}</p>
                      <span className={styles.previewFileSize}>
                        {file && formatBytes(file.size)}
                      </span>
                    </div>
                    <img
                      src={preview}
                      alt={result.file_name}
                      className={styles.previewMedia}
                    />
                  </Card>
                )}

                {/* Detection summary */}
                <Card variant="default" padding="md">
                  <DetectionSummary result={result} />
                </Card>

                {/* Actions */}
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <Button
                    variant="primary"
                    onClick={() => navigate(`${ROUTES.REPORTS}/${result.id}`)}
                  >
                    View Full Report
                  </Button>
                  <Button variant="ghost" onClick={resetState}>
                    Analyze Another
                  </Button>
                </div>
              </motion.div>
            )}

            {/* Error */}
            {stage === 'error' && (
              <motion.div
                key="error"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
              >
                <Card variant="default" padding="lg">
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, textAlign: 'center' }}>
                    <div style={{ width: 52, height: 52, borderRadius: '50%', background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ef4444', fontSize: '1.5rem' }}>
                      ✕
                    </div>
                    <p style={{ margin: 0, fontWeight: 600, color: 'var(--color-text-primary)' }}>
                      Analysis failed
                    </p>
                    <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
                      {error}
                    </p>
                    <Button variant="outline" onClick={resetState}>
                      Try Again
                    </Button>
                  </div>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ── Right: info sidebar ── */}
        <div className={styles.sidePanel}>
          {/* Accepted formats */}
          <div className={styles.infoCard}>
            <p className={styles.infoCardTitle}>Accepted Formats</p>
            {[
              ['Images', 'JPEG, PNG, WebP, GIF'],
              ['Videos', 'MP4, WebM, AVI, MOV'],
              ['Max size', '100 MB'],
              ['Max resolution', '4K (3840×2160)'],
            ].map(([k, v]) => (
              <div key={k} className={styles.infoRow}>
                <span className={styles.infoKey}>{k}</span>
                <span className={styles.infoVal}>{v}</span>
              </div>
            ))}
          </div>

          {/* Current file info */}
          {file && (
            <motion.div
              className={styles.infoCard}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <p className={styles.infoCardTitle}>File Info</p>
              {[
                ['Name', file.name],
                ['Size', formatBytes(file.size)],
                ['Type', file.type || 'Unknown'],
                ['Status', stage],
              ].map(([k, v]) => (
                <div key={k} className={styles.infoRow}>
                  <span className={styles.infoKey}>{k}</span>
                  <span className={styles.infoVal}>{v}</span>
                </div>
              ))}
            </motion.div>
          )}

          {/* Model info */}
          <div className={styles.infoCard}>
            <p className={styles.infoCardTitle}>Detection Models</p>
            {[
              ['EfficientNet-B7', 'GAN detection'],
              ['XceptionNet',     'Face manipulation'],
              ['ViT-L/16',        'Patch-level analysis'],
              ['CLIP-forensics',  'Semantic consistency'],
              ['F3-Net',          'Frequency analysis'],
            ].map(([name, role]) => (
              <div key={name} className={styles.infoRow}>
                <span className={styles.infoKey} style={{ fontFamily: 'var(--font-mono, monospace)', fontSize: '0.75rem' }}>
                  {name}
                </span>
                <span className={styles.infoVal}>{role}</span>
              </div>
            ))}
          </div>

          {/* Status indicator */}
          <div className={styles.infoCard}>
            <p className={styles.infoCardTitle}>Service Status</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {isProcessing ? (
                <Loader variant="dots" size="sm" label="Processing your media" />
              ) : (
                <>
                  <span style={{
                    width: 8, height: 8, borderRadius: '50%',
                    background: stage === 'error' ? '#ef4444' : '#22c55e',
                    boxShadow: `0 0 6px ${stage === 'error' ? 'rgba(239,68,68,0.5)' : 'rgba(34,197,94,0.5)'}`,
                    display: 'inline-block',
                  }} />
                  <span style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>
                    {stage === 'error' ? 'Error — ready to retry' : stage === 'complete' ? 'Analysis complete' : 'Ready'}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}