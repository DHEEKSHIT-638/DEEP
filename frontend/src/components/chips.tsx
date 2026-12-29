import React from 'react';
import { Icon } from './icons';
import { formatCountdown, countdownUrgency } from '../lib/data';

export const StatusChip: React.FC<{ status: string }> = ({ status }) => {
  const map: Record<string, string> = {
    // Evaluations
    assigned: 'Assigned',
    partial: 'Partial',
    completed: 'Completed',
    'under-review': 'Under Review',
    approved: 'Approved',
    frozen: 'Frozen',
    // Batches
    uploaded: 'Uploaded',
    processing: 'Processing',
    validated: 'Validated',
    failed: 'Failed',
    released: 'Released',
    // Schedules
    'not-started': 'Not Started',
    'in-progress': 'In Progress',
    overdue: 'Overdue',
    closed: 'Closed',
    // Question flags
    'for-review': 'For Review',
    answered: 'Answered',
    'not-answered': 'Not Answered',
    // Severity
    critical: 'Critical',
    warning: 'Warning',
    info: 'Info',
  };
  return <span className={'chip ' + status}>{map[status] || status}</span>;
};

export const CountdownChip: React.FC<{ ms: number }> = ({ ms }) => {
  const urgency = countdownUrgency(ms);
  const text = ms <= 0 ? 'Overdue' : `Closes in ${formatCountdown(ms)}`;
  return (
    <span className={'chip countdown ' + urgency}>
      <Icon.Clock size={11} />
      {text}
    </span>
  );
};

export const ScriptId: React.FC<{ id: string; large?: boolean; plain?: boolean }> = ({ id, large = false, plain = false }) => (
  <span className={'script-id' + (large ? ' large' : '') + (plain ? ' mono-only' : '')}>{id}</span>
);

export const Metric: React.FC<{
  label: string;
  value: React.ReactNode;
  delta?: string;
  deltaDir?: string;
  sub?: string;
  accent?: string;
}> = ({ label, value, delta, deltaDir, sub, accent }) => (
  <div className="metric">
    <div className="metric-label">{label}</div>
    <div className="metric-value" style={accent ? { color: accent } : {}}>{value}</div>
    {(delta || sub) && <div className={'metric-delta ' + (deltaDir || '')}>{delta || sub}</div>}
  </div>
);

export const ProgressBar: React.FC<{
  value: number;
  max?: number;
  tone?: string;
  showLabel?: boolean;
  thin?: boolean;
  thick?: boolean;
}> = ({ value, max = 100, tone = '', showLabel = false, thin = false, thick = false }) => {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div className="row gap-8 align-center">
      <div className={'pbar flex-1' + (thin ? ' thin' : '') + (thick ? ' thick' : '')}>
        <div className={'pbar-fill ' + tone} style={{ width: pct + '%' }} />
      </div>
      {showLabel && <span className="mono xs muted tabular">{Math.round(pct)}%</span>}
    </div>
  );
};

export const RingGauge: React.FC<{
  value: number;
  max?: number;
  size?: number;
  stroke?: number;
  tone?: string;
}> = ({ value, max = 100, size = 44, stroke = 4, tone = 'var(--primary)' }) => {
  const pct = Math.max(0, Math.min(1, value / max));
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <svg className="ring-svg" width={size} height={size}>
      <circle cx={size / 2} cy={size / 2} r={r} stroke="var(--paper-2)" strokeWidth={stroke} fill="none" />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        stroke={tone}
        strokeWidth={stroke}
        fill="none"
        strokeDasharray={`${c * pct} ${c}`}
      />
    </svg>
  );
};
