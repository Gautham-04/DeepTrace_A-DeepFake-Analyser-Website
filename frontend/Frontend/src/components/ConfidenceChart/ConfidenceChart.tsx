import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';
import styles from './ConfidenceChart.module.css';
import type { ModelPrediction } from '../../types/analysis';
import { getVerdictColor, confidenceToPercent } from '../../utils/confidenceUtils';

interface ConfidenceChartProps {
  predictions: ModelPrediction[];
}

export const ConfidenceChart: React.FC<ConfidenceChartProps> = ({ predictions }) => {
  const data = predictions.map((p) => ({
    name: p.model_name,
    value: confidenceToPercent(p.confidence),
    verdict: p.verdict,
  }));

  return (
    <div className={styles.wrapper}>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={data} layout="vertical" margin={{ left: 8, right: 24 }}>
          <XAxis type="number" domain={[0, 100]} tick={{ fill: '#8BA3BC', fontSize: 11 }} tickLine={false} axisLine={false} unit="%" />
          <YAxis type="category" dataKey="name" tick={{ fill: '#8BA3BC', fontSize: 12 }} tickLine={false} axisLine={false} width={90} />
          <Tooltip
            contentStyle={{ background: '#0D1526', border: '1px solid rgba(0,245,255,0.15)', borderRadius: 8 }}
            labelStyle={{ color: '#E8F4F8', fontWeight: 600 }}
            itemStyle={{ color: '#8BA3BC' }}
            formatter={(v: number) => [`${v}%`, 'Confidence']}
          />
          <Bar dataKey="value" radius={[0, 4, 4, 0]} maxBarSize={24}>
            {data.map((entry, i) => (
              <Cell key={i} fill={getVerdictColor(entry.verdict)} fillOpacity={0.8} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};