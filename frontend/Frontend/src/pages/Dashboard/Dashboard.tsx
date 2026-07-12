import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import styles from './Dashboard.module.css';
import { TrustScoreRing }  from './components/TrustScoreRing/TrustScoreRing';
import { ModelBreakdown }  from './components/ModelBreakdown/ModelBreakdown';
import { TimelineChart }   from './components/TimelineChart/TimelineChart';
import { EvidencePanel }   from './components/EvidencePanel/EvidencePanel';
import { ArtifactMap }     from './components/ArtifactMap/ArtifactMap';
import { MetadataTable }   from './components/MetadataTable/MetadataTable';
import { Button }          from '@/components/ui/Button';
import { Badge }           from '@/components/ui/Badge';
import { Loader }          from '@/components/ui/Loader';
import { analysisApi }     from '@/api/analysisApi';
import { reportService }   from '@/services/reportService';
import { downloadService } from '@/services/downloadService';
import { ROUTES }          from '@/constants/routes';
import { VARIANTS }        from '@/constants/animations';
import type { AnalysisResult } from '@/types/analysis';
import type { BadgeVariant }   from '@/components/ui/Badge';
import {
  getVerdictColor,
  getVerdictLabel,
  confidenceToPercent,
} from '@/utils/confidenceUtils';
import { formatDateTime, formatDuration } from '@/utils/formatDate';

export default function Dashboard() {
  const { analysisId } = useParams<{ analysisId: string }>();
  const navigate = useNavigate();

  const [result, setResult]           = useState<AnalysisResult | null>(null);
  const [gradcamUrl, setGradcamUrl]   = useState<string | null>(null);
  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState<string | null>(null);
  const [generating, setGenerating]   = useState(false);
  const [downloading, setDownloading] = useState(false);

  /* ── Fetch analysis result ── */
  useEffect(() => {
    if (!analysisId) {
      setError('No analysis ID provided.');
      setLoading(false);
      return;
    }

    setLoading(true);
    analysisApi
      .getResult(analysisId)
      .then(async (data) => {
        setResult(data);
        /* Fetch GradCAM if available */
        if (data.media_type === 'image') {
          try {
            const cam = await analysisApi.getGradCAM(analysisId);
            setGradcamUrl(cam.image_url);
          } catch {
            /* GradCAM optional — fail silently */
          }
        }
      })
      .catch(() => setError('Could not load analysis results.'))
      .finally(() => setLoading(false));
  }, [analysisId]);

  /* ── Generate & download report ── */
  const handleGenerateReport = useCallback(async () => {
    if (!result) return;
    setGenerating(true);
    try {
      const report = await reportService.generate(result.id);
      navigate(`${ROUTES.REPORTS}/${report.id}`);
    } catch {
      setGenerating(false);
    }
  }, [result, navigate]);

  const handleDownloadReport = useCallback(async () => {
    if (!result) return;
    setDownloading(true);
    try {
      const report = await reportService.generate(result.id);
      await downloadService.downloadReport(report.id, result.file_name);
    } catch {
      /* noop */
    } finally {
      setDownloading(false);
    }
  }, [result]);

  /* ── Loading state ── */
  if (loading) {
    return (
      <div className={styles.loadingState}>
        <Loader variant="ring" size="lg" />
        <p className={styles.loadingText}>Loading analysis results…</p>
      </div>
    );
  }

  /* ── Error state ── */
  if (error || !result) {
    return (
      <div className={styles.emptyState}>
        <span className={styles.emptyIcon}>⚠</span>
        <p className={styles.emptyTitle}>Results unavailable</p>
        <p className={styles.emptyDesc}>{error ?? 'This analysis could not be found.'}</p>
        <Button variant="outline" onClick={() => navigate(ROUTES.ANALYZE)}>
          Run new analysis
        </Button>
      </div>
    );
  }

  const verdictColor = getVerdictColor(result.verdict);
  const verdictLabel = getVerdictLabel(result.verdict);
  const confidencePct = confidenceToPercent(result.confidence);
  const hasVideo = result.media_type === 'video';
  const hasFrames = (result.frames?.length ?? 0) > 0;
  const hasBBoxes = result.bounding_boxes.length > 0;

  return (
    <div className={styles.page}>
      {/* ── Header ── */}
      <motion.div
        className={styles.header}
        initial="hidden"
        animate="visible"
        variants={VARIANTS.slideUp}
      >
        <div className={styles.headerLeft}>
          <p className={styles.breadcrumb}>
            <button
              className={styles.breadcrumbLink}
              onClick={() => navigate(ROUTES.HISTORY)}
            >
              History
            </button>
            <span className={styles.breadcrumbSep}>›</span>
            <span>{result.file_name}</span>
          </p>
          <h1 className={styles.fileName}>{result.file_name}</h1>
        </div>

        <div className={styles.headerActions}>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleDownloadReport}
            loading={downloading}
            leftIcon={
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M7 1v8M3 6l4 4 4-4M1 12h12" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            }
          >
            Download PDF
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={handleGenerateReport}
            loading={generating}
          >
            Full Report
          </Button>
        </div>
      </motion.div>

      {/* ── Verdict band ── */}
      <motion.div
        className={styles.verdictBand}
        style={{
          borderColor: verdictColor,
          background: `${verdictColor}08`,
        }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className={styles.verdictBandGlow} />

        <TrustScoreRing
          confidence={result.confidence}
          verdict={result.verdict}
          size={180}
        />

        <div className={styles.verdictMeta}>
          <p className={styles.verdictTitle}>Forensic Verdict</p>
          <p className={styles.verdictValue} style={{ color: verdictColor }}>
            {verdictLabel}
          </p>
          <p className={styles.verdictSub}>
            Analyzed {formatDateTime(result.created_at)} ·{' '}
            {formatDuration(result.processing_time_ms)} processing
          </p>
          <Badge
            variant={result.verdict as BadgeVariant}
            dot
            size="md"
          >
            {result.media_type} · {result.predictions.length} models
          </Badge>
        </div>

        <div className={styles.verdictStats}>
          {[
            { val: `${confidencePct}%`,                     label: 'Confidence'    },
            { val: String(result.predictions.length),        label: 'Models'        },
            { val: String(result.artifacts_detected.length), label: 'Artifacts'     },
            { val: String(result.bounding_boxes.length),     label: 'Regions'       },
          ].map((s) => (
            <div key={s.label} className={styles.vStat}>
              <span
                className={styles.vStatVal}
                style={s.label === 'Confidence' ? { color: verdictColor } : undefined}
              >
                {s.val}
              </span>
              <span className={styles.vStatLabel}>{s.label}</span>
            </div>
          ))}
        </div>
      </motion.div>

      {/* ── Main two-column grid ── */}
      <div className={styles.grid}>
        {/* Left column */}
        <div className={styles.mainCol}>
          {/* Score breakdown */}
          <motion.div
            className={styles.sectionCard}
            initial="hidden"
            animate="visible"
            variants={VARIANTS.slideUp}
            transition={{ delay: 0.1 }}
          >
            <div className={styles.sectionHead}>
              <h2 className={styles.sectionTitle}>Trust Score Breakdown</h2>
            </div>
            <div className={styles.sectionBody}>
              <div className={styles.scoreLayout}>
                <TrustScoreRing
                  confidence={result.confidence}
                  verdict={result.verdict}
                  size={160}
                  animated={false}
                />
                <div className={styles.scoreDetails}>
                  {result.predictions.slice(0, 4).map((p) => {
                    const pct = confidenceToPercent(p.confidence);
                    const col = getVerdictColor(p.verdict);
                    return (
                      <div key={p.model_name} className={styles.scoreItem}>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span className={styles.scoreItemLabel}>{p.model_name}</span>
                          <span className={styles.scoreItemVal} style={{ color: col }}>
                            {pct}%
                          </span>
                        </div>
                        <div className={styles.scoreItemBar}>
                          <motion.div
                            className={styles.scoreItemFill}
                            style={{ background: col, width: `${pct}%` }}
                            initial={{ width: 0 }}
                            animate={{ width: `${pct}%` }}
                            transition={{ duration: 0.7, ease: [0.4, 0, 0.2, 1] }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Model breakdown */}
          <motion.div
            className={styles.sectionCard}
            initial="hidden"
            animate="visible"
            variants={VARIANTS.slideUp}
            transition={{ delay: 0.15 }}
          >
            <div className={styles.sectionHead}>
              <h2 className={styles.sectionTitle}>Model Ensemble Breakdown</h2>
            </div>
            <div className={styles.sectionBody}>
              <ModelBreakdown predictions={result.predictions} />
            </div>
          </motion.div>

          {/* Video timeline */}
          {hasVideo && hasFrames && result.frames && (
            <motion.div
              className={styles.sectionCard}
              initial="hidden"
              animate="visible"
              variants={VARIANTS.slideUp}
              transition={{ delay: 0.2 }}
            >
              <div className={styles.sectionHead}>
                <h2 className={styles.sectionTitle}>Frame-Level Timeline</h2>
              </div>
              <div className={styles.sectionBody}>
                <TimelineChart frames={result.frames} />
              </div>
            </motion.div>
          )}

          {/* Artifact map */}
          {hasBBoxes && gradcamUrl && (
            <motion.div
              className={styles.sectionCard}
              initial="hidden"
              animate="visible"
              variants={VARIANTS.slideUp}
              transition={{ delay: 0.25 }}
            >
              <div className={styles.sectionHead}>
                <h2 className={styles.sectionTitle}>Localization Map</h2>
              </div>
              <div className={styles.sectionBody}>
                <ArtifactMap
                  imageUrl={gradcamUrl}
                  boundingBoxes={result.bounding_boxes}
                />
              </div>
            </motion.div>
          )}
        </div>

        {/* Right column */}
        <div className={styles.sideCol}>
          {/* Evidence panel */}
          <motion.div
            className={styles.sectionCard}
            initial="hidden"
            animate="visible"
            variants={VARIANTS.slideUp}
            transition={{ delay: 0.12 }}
            style={{ minHeight: 380 }}
          >
            <div className={styles.sectionHead}>
              <h2 className={styles.sectionTitle}>Evidence</h2>
            </div>
            <div style={{ padding: '0 12px 12px' }}>
              <EvidencePanel result={result} gradcamUrl={gradcamUrl ?? undefined} />
            </div>
          </motion.div>

          {/* Metadata */}
          <motion.div
            className={styles.sectionCard}
            initial="hidden"
            animate="visible"
            variants={VARIANTS.slideUp}
            transition={{ delay: 0.18 }}
          >
            <div className={styles.sectionHead}>
              <h2 className={styles.sectionTitle}>Analysis Metadata</h2>
            </div>
            <div className={styles.sectionBody}>
              <MetadataTable result={result} />
            </div>
          </motion.div>

          {/* Quick actions */}
          <motion.div
            className={styles.sectionCard}
            initial="hidden"
            animate="visible"
            variants={VARIANTS.slideUp}
            transition={{ delay: 0.22 }}
          >
            <div className={styles.sectionHead}>
              <h2 className={styles.sectionTitle}>Actions</h2>
            </div>
            <div className={styles.sectionBody} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <Button
                variant="primary"
                fullWidth
                onClick={handleGenerateReport}
                loading={generating}
              >
                View Full Report
              </Button>
              <Button
                variant="ghost"
                fullWidth
                onClick={handleDownloadReport}
                loading={downloading}
              >
                Download PDF Report
              </Button>
              <Button
                variant="subtle"
                fullWidth
                onClick={() => navigate(ROUTES.ANALYZE)}
              >
                Analyze Another File
              </Button>
              <Button
                variant="subtle"
                fullWidth
                onClick={() => navigate(ROUTES.HISTORY)}
              >
                Back to History
              </Button>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}