import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import styles from './EvidencePanel.module.css';
import type { AnalysisResult } from '@/types/analysis';
import { Badge } from '@/components/ui/Badge';

interface EvidencePanelProps {
  result: AnalysisResult;
  gradcamUrl?: string;
}

type Tab = 'artifacts' | 'gradcam' | 'metadata';

export function EvidencePanel({ result, gradcamUrl }: EvidencePanelProps) {
  const [tab, setTab] = useState<Tab>('artifacts');
  const [gradcamOpacity, setGradcamOpacity] = useState(0.6);

  const tabs: { id: Tab; label: string }[] = [
    { id: 'artifacts', label: 'Artifacts' },
    { id: 'gradcam',   label: 'GradCAM' },
    { id: 'metadata',  label: 'Metadata' },
  ];

  return (
    <div className={styles.wrapper}>
      {/* Tab bar */}
      <div className={styles.tabs} role="tablist">
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            className={`${styles.tab} ${tab === t.id ? styles.tabActive : ''}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
            {t.id === 'artifacts' && result.artifacts_detected.length > 0 && (
              <span className={styles.tabCount}>
                {result.artifacts_detected.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.18 }}
          className={styles.content}
        >
          {/* Artifacts */}
          {tab === 'artifacts' && (
            <div className={styles.artifactsPane}>
              {result.artifacts_detected.length === 0 ? (
                <div className={styles.empty}>
                  <span className={styles.emptyIcon}>✓</span>
                  <p className={styles.emptyText}>No artifacts detected</p>
                </div>
              ) : (
                <>
                  <p className={styles.paneDesc}>
                    The following manipulation signatures were identified during analysis.
                  </p>
                  <div className={styles.artifactList}>
                    {result.artifacts_detected.map((artifact, i) => (
                      <motion.div
                        key={artifact}
                        className={styles.artifactItem}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                      >
                        <span className={styles.artifactBullet} aria-hidden="true" />
                        <div className={styles.artifactBody}>
                          <span className={styles.artifactName}>{artifact}</span>
                          <Badge variant="manipulated" size="sm">
                            Detected
                          </Badge>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </>
              )}

              {/* Bounding boxes summary */}
              {result.bounding_boxes.length > 0 && (
                <div className={styles.bboxSection}>
                  <p className={styles.bboxTitle}>
                    Localized regions ({result.bounding_boxes.length})
                  </p>
                  <div className={styles.bboxList}>
                    {result.bounding_boxes.map((box, i) => (
                      <div key={i} className={styles.bboxRow}>
                        <span className={styles.bboxLabel}>{box.label}</span>
                        <span className={styles.bboxConf}>
                          {Math.round(box.confidence * 100)}%
                        </span>
                        <span className={styles.bboxCoords}>
                          {Math.round(box.x)},{Math.round(box.y)}{' '}
                          {Math.round(box.width)}×{Math.round(box.height)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* GradCAM */}
          {tab === 'gradcam' && (
            <div className={styles.gradcamPane}>
              {!gradcamUrl ? (
                <div className={styles.empty}>
                  <span className={styles.emptyIcon}>🔬</span>
                  <p className={styles.emptyText}>
                    GradCAM map not available for this analysis
                  </p>
                </div>
              ) : (
                <>
                  <p className={styles.paneDesc}>
                    Gradient-weighted class activation map showing regions that
                    influenced the manipulation verdict. Warmer colors indicate
                    higher influence.
                  </p>
                  <div className={styles.gradcamViewer}>
                    <div className={styles.gradcamFrame}>
                      <img
                        src={gradcamUrl}
                        alt="GradCAM heatmap"
                        className={styles.gradcamImg}
                        style={{ opacity: gradcamOpacity }}
                      />
                    </div>
                    {/* Opacity slider */}
                    <div className={styles.opacityControl}>
                      <label className={styles.opacityLabel} htmlFor="gradcam-opacity">
                        Overlay intensity
                      </label>
                      <input
                        id="gradcam-opacity"
                        type="range"
                        min={0.1}
                        max={1}
                        step={0.05}
                        value={gradcamOpacity}
                        onChange={(e) => setGradcamOpacity(Number(e.target.value))}
                        className={styles.opacitySlider}
                      />
                      <span className={styles.opacityValue}>
                        {Math.round(gradcamOpacity * 100)}%
                      </span>
                    </div>
                    {/* Legend */}
                    <div className={styles.gradcamLegend}>
                      <div className={styles.legendBar} />
                      <div className={styles.legendLabels}>
                        <span>Low influence</span>
                        <span>High influence</span>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Metadata */}
          {tab === 'metadata' && (
            <div className={styles.metaPane}>
              <div className={styles.metaGrid}>
                {Object.entries(result.metadata).length === 0 ? (
                  <div className={styles.empty}>n
                    <span className={styles.emptyIcon}>📋</span>
                    <p className={styles.emptyText}>No additional metadata</p>
                  </div>
                ) : (
                  Object.entries(result.metadata).map(([key, val]) => (
                    <div key={key} className={styles.metaRow}>
                      <span className={styles.metaKey}>{key.replace(/_/g, ' ')}</span>
                      <span className={styles.metaVal}>
                        {typeof val === 'object' ? JSON.stringify(val) : String(val)}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}