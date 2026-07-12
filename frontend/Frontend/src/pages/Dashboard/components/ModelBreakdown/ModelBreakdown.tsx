import { motion } from 'framer-motion';
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import styles from './ModelBreakdown.module.css';
import type { ModelPrediction } from '@/types/analysis';
import { getVerdictColor, confidenceToPercent } from '@/utils/confidenceUtils';
import { Badge } from '@/components/ui/Badge';
import type { BadgeVariant } from '@/components/ui/Badge';

interface ModelBreakdownProps {
  predictions: ModelPrediction[];
}

export function ModelBreakdown({ predictions }: ModelBreakdownProps) {
  const radarData = predictions.map((p) => ({
    model: p.model_name.replace(/[_-]/g, ' '),
    confidence: confidenceToPercent(p.confidence),
    fullMark: 100,
  }));

  return (
    <div className={styles.wrapper}>
      {/* Radar chart */}
      <div className={styles.chartArea}>
        <ResponsiveContainer width="100%" height={260}>
          <RadarChart data={radarData} margin={{ top: 10, right: 24, bottom: 10, left: 24 }}>
            <PolarGrid
              stroke="rgba(255,255,255,0.06)"
              gridType="polygon"
            />
            <PolarAngleAxis
              dataKey="model"
              tick={{ fill: 'var(--color-text-muted)', fontSize: 11 }}
              tickLine={false}
            />
            <Radar
              name="Confidence"
              dataKey="confidence"
              stroke="var(--color-accent)"
              fill="var(--color-accent)"
              fillOpacity={0.15}
              strokeWidth={1.5}
              dot={{ fill: 'var(--color-accent)', r: 3 }}
            />
            <Tooltip
              contentStyle={{
                background: 'var(--color-surface-raised)',
                border: '1px solid var(--color-border)',
                borderRadius: 8,
                fontSize: 12,
              }}
              labelStyle={{ color: 'var(--color-text-primary)', fontWeight: 600 }}
              itemStyle={{ color: 'var(--color-text-secondary)' }}
              formatter={(v: number) => [`${v}%`, 'Confidence']}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      {/* Table */}
      <div className={styles.table}>
        <div className={styles.tableHeader}>
          <span>Model</span>
          <span>Verdict</span>
          <span>Confidence</span>
          <span>Weight</span>
        </div>

        {predictions.map((p, i) => {
          const color = getVerdictColor(p.verdict);
          const pct = confidenceToPercent(p.confidence);

          return (
            <motion.div
              key={p.model_name}
              className={styles.tableRow}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.06, duration: 0.3 }}
            >
              <span className={styles.modelName}>{p.model_name}</span>

              <Badge variant={p.verdict as BadgeVariant} size="sm" dot>
                {p.verdict}
              </Badge>

              {/* Confidence bar */}
              <div className={styles.confCell}>
                <div className={styles.confTrack}>
                  <motion.div
                    className={styles.confFill}
                    style={{ background: color }}
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ delay: i * 0.06 + 0.2, duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
                  />
                </div>
                <span className={styles.confPct} style={{ color }}>{pct}%</span>
              </div>

              <span className={styles.weight}>
                {(p.weight * 100).toFixed(0)}%
              </span>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}