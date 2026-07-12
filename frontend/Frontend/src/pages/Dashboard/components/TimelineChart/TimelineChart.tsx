import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
} from 'recharts';
import styles from './TimelineChart.module.css';
import type { FrameAnalysis } from '@/types/analysis';
import { formatTimestamp } from '@/utils/videoUtils';
import { confidenceToPercent, getVerdictColor } from '@/utils/confidenceUtils';

interface TimelineChartProps {
  frames: FrameAnalysis[];
  onFrameSelect?: (frame: FrameAnalysis) => void;
}

interface CustomDotProps {
  cx?: number;
  cy?: number;
  payload?: FrameAnalysis;
  onSelect?: (frame: FrameAnalysis) => void;
}

function CustomDot({ cx = 0, cy = 0, payload, onSelect }: CustomDotProps) {
  if (!payload) return null;
  const color = getVerdictColor(payload.verdict);
  return (
    <circle
      cx={cx}
      cy={cy}
      r={payload.verdict === 'manipulated' ? 5 : 3}
      fill={color}
      stroke="var(--color-bg)"
      strokeWidth={1.5}
      style={{ cursor: onSelect ? 'pointer' : 'default', filter: `drop-shadow(0 0 4px ${color})` }}
      onClick={() => onSelect?.(payload)}
    />
  );
}

interface TooltipPayload {
  payload?: FrameAnalysis;
}

function CustomTooltip({ active, payload }: { active?: boolean; payload?: TooltipPayload[] }) {
  if (!active || !payload?.length) return null;
  const frame = payload[0].payload;
  if (!frame) return null;
  const color = getVerdictColor(frame.verdict);

  return (
    <div className={styles.customTooltip}>
      <p className={styles.tooltipTime}>{formatTimestamp(frame.timestamp)}</p>
      <p className={styles.tooltipVerdict} style={{ color }}>
        {frame.verdict}
      </p>
      <p className={styles.tooltipConf}>
        {confidenceToPercent(frame.confidence)}% confidence
      </p>
    </div>
  );
}

export function TimelineChart({ frames, onFrameSelect }: TimelineChartProps) {
  if (!frames.length) return null;

  const data = frames.map((f) => ({
    ...f,
    pct: confidenceToPercent(f.confidence),
    ts: formatTimestamp(f.timestamp),
  }));

  const manipulatedFrames = frames.filter((f) => f.verdict === 'manipulated');
  const maxConf = Math.max(...frames.map((f) => f.confidence));

  return (
    <div className={styles.wrapper}>
      {/* Summary strip */}
      <div className={styles.summary}>
        <div className={styles.summaryItem}>
          <span className={styles.summaryVal}>{frames.length}</span>
          <span className={styles.summaryLabel}>Total frames</span>
        </div>
        <div className={styles.summaryItem}>
          <span className={styles.summaryVal} style={{ color: '#ef4444' }}>
            {manipulatedFrames.length}
          </span>
          <span className={styles.summaryLabel}>Flagged</span>
        </div>
        <div className={styles.summaryItem}>
          <span className={styles.summaryVal} style={{ color: '#22c55e' }}>
            {frames.length - manipulatedFrames.length}
          </span>
          <span className={styles.summaryLabel}>Clean</span>
        </div>
        <div className={styles.summaryItem}>
          <span className={styles.summaryVal}>
            {confidenceToPercent(maxConf)}%
          </span>
          <span className={styles.summaryLabel}>Peak confidence</span>
        </div>
      </div>

      {/* Chart */}
      <div className={styles.chart}>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart
            data={data}
            margin={{ top: 12, right: 16, left: -16, bottom: 0 }}
          >
            <defs>
              <linearGradient id="confGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--color-accent)" stopOpacity={0.3} />
                <stop offset="100%" stopColor="var(--color-accent)" stopOpacity={0.01} />
              </linearGradient>
              <linearGradient id="manipGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ef4444" stopOpacity={0.3} />
                <stop offset="100%" stopColor="#ef4444" stopOpacity={0.01} />
              </linearGradient>
            </defs>

            <CartesianGrid
              strokeDasharray="3 3"
              stroke="rgba(255,255,255,0.04)"
              vertical={false}
            />
            <XAxis
              dataKey="ts"
              tick={{ fill: 'var(--color-text-muted)', fontSize: 10 }}
              tickLine={false}
              axisLine={false}
              interval="preserveStartEnd"
            />
            <YAxis
              domain={[0, 100]}
              tick={{ fill: 'var(--color-text-muted)', fontSize: 10 }}
              tickLine={false}
              axisLine={false}
              unit="%"
            />
            <Tooltip content={<CustomTooltip />} />

            {/* 50% threshold line */}
            <ReferenceLine
              y={50}
              stroke="rgba(255,255,255,0.1)"
              strokeDasharray="4 3"
              label={{ value: '50%', fill: 'var(--color-text-muted)', fontSize: 10, position: 'right' }}
            />

            <Area
              type="monotone"
              dataKey="pct"
              stroke="var(--color-accent)"
              strokeWidth={1.8}
              fill="url(#confGradient)"
              dot={<CustomDot onSelect={onFrameSelect} />}
              activeDot={{ r: 6, fill: 'var(--color-accent)' }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Flagged frame list */}
      {manipulatedFrames.length > 0 && (
        <div className={styles.flaggedList}>
          <p className={styles.flaggedTitle}>
            Flagged frames ({manipulatedFrames.length})
          </p>
          <div className={styles.flaggedGrid}>
            {manipulatedFrames.slice(0, 8).map((f) => (
              <button
                key={f.frame_index}
                className={styles.flaggedTag}
                onClick={() => onFrameSelect?.(f)}
              >
                <span className={styles.flaggedTs}>{formatTimestamp(f.timestamp)}</span>
                <span className={styles.flaggedConf} style={{ color: '#ef4444' }}>
                  {confidenceToPercent(f.confidence)}%
                </span>
              </button>
            ))}
            {manipulatedFrames.length > 8 && (
              <span className={styles.flaggedMore}>
                +{manipulatedFrames.length - 8} more
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}