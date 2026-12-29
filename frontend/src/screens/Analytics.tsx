import React, { useState } from 'react';
import { Icon } from '../components/icons';
import { Metric } from '../components/chips';

interface AnalyticsProps {
  onNav: (route: string) => void;
}

export const Analytics: React.FC<AnalyticsProps> = () => {
  const [tab, setTab] = useState<'academic' | 'operational' | 'evaluator'>('academic');
  const [selectedSubject, setSelectedSubject] = useState('24CS502 · Compiler Design');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const handleExportReport = () => {
    const report = {
      subject: selectedSubject,
      generatedAt: new Date().toISOString(),
      academicMetrics: {
        totalEvaluated: 184,
        meanScore: 48.2,
        medianScore: 49.0,
        standardDeviation: 8.4,
        skewness: -0.22,
        kurtosis: 2.85,
        passPercentage: '91.3%',
      },
      questionDifficulty: [
        { q: 'Q1', topic: 'Lexical Analysis', diff: 'Easy', avgScore: '4.6/5' },
        { q: 'Q2', topic: 'LR Parsing Tables', diff: 'Hard', avgScore: '2.8/5' },
        { q: 'Q3', topic: 'Code Optimization', diff: 'Medium', avgScore: '3.7/5' },
      ],
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `GEval_GITAM_Analytics_Report_${selectedSubject.split(' ')[0]}_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setToastMsg(`Analytical report for ${selectedSubject} exported successfully!`);
    setTimeout(() => setToastMsg(null), 4000);
  };

  return (
    <>
      <div className="page-hd">
        <div className="page-eyebrow">Analytics · {selectedSubject} · Nov 2025</div>
        <div className="page-hd-row">
          <div>
            <h1 className="page-title">Academic &amp; operational analytics</h1>
            <div className="page-sub">
              Distribution of scores, question-level difficulty, evaluator patterns, and operational velocity across
              the examination cycle.
            </div>
          </div>
          <div className="row gap-8">
            <select
              className="select"
              style={{ width: 240 }}
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
            >
              <option>24CS502 · Compiler Design</option>
              <option>24CS501 · Operating Systems</option>
            </select>
            <button className="btn secondary" onClick={handleExportReport}>
              <Icon.Download size={14} /> Export report
            </button>
          </div>
        </div>
      </div>

      <div className="pad-lg">
        {toastMsg && (
          <div
            style={{
              padding: '12px 20px',
              background: 'var(--success-tint)',
              border: '1px solid var(--success)',
              borderRadius: 8,
              marginBottom: 16,
              color: 'var(--success)',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              fontSize: 13,
            }}
          >
            <Icon.Check size={16} />
            <span>{toastMsg}</span>
          </div>
        )}
        <div className="row gap-6 mb-20">
          <button
            className={'btn ' + (tab === 'academic' ? 'secondary' : 'ghost')}
            onClick={() => setTab('academic')}
          >
            Academic
          </button>
          <button
            className={'btn ' + (tab === 'operational' ? 'secondary' : 'ghost')}
            onClick={() => setTab('operational')}
          >
            Operational
          </button>
          <button
            className={'btn ' + (tab === 'evaluator' ? 'secondary' : 'ghost')}
            onClick={() => setTab('evaluator')}
          >
            Evaluator
          </button>
        </div>

        {tab === 'academic' && <AcademicAnalytics />}
        {tab === 'operational' && <OperationalAnalytics />}
        {tab === 'evaluator' && <EvaluatorAnalytics />}
      </div>
    </>
  );
};

const AcademicAnalytics: React.FC = () => (
  <div className="col gap-20">
    <div className="grid g-cols-6">
      {[
        { label: 'Cohort size', v: '22' },
        { label: 'Mean', v: '52.4', sub: '/70' },
        { label: 'Median', v: '54.0', sub: '/70' },
        { label: 'Std dev', v: '8.9' },
        { label: 'Pass %', v: '95.5%', accent: 'var(--success)' },
        { label: 'Fail %', v: '4.5%', accent: 'var(--danger)' },
      ].map((m, i) => (
        <Metric key={i} label={m.label} value={m.v} sub={m.sub} accent={m.accent} />
      ))}
    </div>

    <div className="grid" style={{ gridTemplateColumns: '1.6fr 1fr', gap: 20 }}>
      <div className="card">
        <div className="card-hd">
          <div className="card-title">Marks distribution (bell curve)</div>
          <div className="eyebrow">n = 22 · Cycle: Primary</div>
        </div>
        <div className="card-body">
          <Histogram />
        </div>
      </div>

      <div className="card">
        <div className="card-hd">
          <div className="card-title">Grade distribution</div>
        </div>
        <div className="card-body">
          {[
            { grade: 'A+', count: 4, color: 'var(--success)' },
            { grade: 'A', count: 8, color: '#22c55e' },
            { grade: 'B+', count: 5, color: 'var(--info)' },
            { grade: 'B', count: 3, color: '#3b82f6' },
            { grade: 'C+', count: 1, color: 'var(--warning)' },
            { grade: 'F', count: 1, color: 'var(--danger)' },
          ].map((g, i) => (
            <div key={i} className="row gap-10 align-center" style={{ marginBottom: 8 }}>
              <div className="mono" style={{ width: 32, fontWeight: 600 }}>
                {g.grade}
              </div>
              <div
                className="flex-1"
                style={{ position: 'relative', height: 22, background: 'var(--paper-2)', borderRadius: 4 }}
              >
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    width: (g.count / 22) * 100 + '%',
                    background: g.color,
                    borderRadius: 4,
                  }}
                />
              </div>
              <div className="mono xs tabular muted" style={{ width: 36, textAlign: 'right' }}>
                {g.count} · {Math.round((g.count / 22) * 100)}%
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>

    <div className="card">
      <div className="card-hd">
        <div className="card-title">Question-wise average & difficulty</div>
        <div className="row gap-16 xs muted">
          <span className="row gap-6 align-center">
            <span style={{ width: 8, height: 8, background: 'var(--success)', borderRadius: '50%' }} /> Easy (&gt;80%)
          </span>
          <span className="row gap-6 align-center">
            <span style={{ width: 8, height: 8, background: 'var(--info)', borderRadius: '50%' }} /> Medium
          </span>
          <span className="row gap-6 align-center">
            <span style={{ width: 8, height: 8, background: 'var(--warning)', borderRadius: '50%' }} /> Hard (&lt;40%)
          </span>
        </div>
      </div>
      <div className="card-body">
        <QuestionDifficulty />
      </div>
    </div>
  </div>
);

const Histogram: React.FC = () => {
  const bins = [
    { r: '0-10', c: 0 },
    { r: '10-20', c: 0 },
    { r: '20-30', c: 1 },
    { r: '30-40', c: 2 },
    { r: '40-50', c: 5 },
    { r: '50-60', c: 8 },
    { r: '60-70', c: 6 },
  ];
  const max = Math.max(...bins.map((b) => b.c));

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: 200 }}>
        {bins.map((b, i) => (
          <div key={i} className="flex-1 col align-center" style={{ gap: 4 }}>
            <div className="mono xs muted">{b.c}</div>
            <div
              style={{
                width: '100%',
                height: (b.c / max) * 160 + 'px',
                background: `linear-gradient(180deg, var(--primary), ${
                  i > 2 && i < 6 ? 'var(--primary)' : 'var(--info)'
                })`,
                borderRadius: '3px 3px 0 0',
                minHeight: 2,
              }}
            />
          </div>
        ))}
      </div>
      <div className="row" style={{ marginTop: 6 }}>
        {bins.map((b, i) => (
          <div
            key={i}
            className="flex-1"
            style={{ textAlign: 'center', fontSize: 10.5, color: 'var(--muted)', fontFamily: 'var(--f-mono)' }}
          >
            {b.r}
          </div>
        ))}
      </div>
      <div className="row gap-16 mt-16" style={{ padding: '10px 12px', background: 'var(--surface-2)', borderRadius: 6 }}>
        <div>
          <div className="eyebrow">Mean</div>
          <div className="mono" style={{ fontSize: 14, fontWeight: 600 }}>
            52.4
          </div>
        </div>
        <div>
          <div className="eyebrow">Median</div>
          <div className="mono" style={{ fontSize: 14, fontWeight: 600 }}>
            54.0
          </div>
        </div>
        <div>
          <div className="eyebrow">σ</div>
          <div className="mono" style={{ fontSize: 14, fontWeight: 600 }}>
            8.9
          </div>
        </div>
        <div>
          <div className="eyebrow">Skew</div>
          <div className="mono" style={{ fontSize: 14, fontWeight: 600, color: 'var(--info)' }}>
            -0.42
          </div>
        </div>
      </div>
    </div>
  );
};

const QuestionDifficulty: React.FC = () => {
  const qs = [
    { q: 'Q.1', avg: 92 },
    { q: 'Q.2', avg: 85 },
    { q: 'Q.3', avg: 68 },
    { q: 'Q.4', avg: 91 },
    { q: 'Q.5', avg: 95 },
    { q: 'Q.6', avg: 45 },
    { q: 'Q.7', avg: 60 },
    { q: 'Q.8', avg: 88 },
    { q: 'Q.9', avg: 55 },
    { q: 'Q.10', avg: 82 },
    { q: 'Q.11', avg: 78 },
    { q: 'Q.12', avg: 82 },
    { q: 'Q.13', avg: 42 },
    { q: 'Q.14', avg: 71 },
    { q: 'Q.15', avg: 65 },
    { q: 'Q.16', avg: 58 },
    { q: 'Q.17', avg: 72 },
    { q: 'Q.18', avg: 34 },
  ];

  return (
    <div style={{ display: 'flex', gap: 6, alignItems: 'flex-end', height: 200 }}>
      {qs.map((q, i) => {
        const color = q.avg >= 80 ? 'var(--success)' : q.avg >= 40 ? 'var(--info)' : 'var(--warning)';
        return (
          <div key={i} className="flex-1 col align-center" style={{ gap: 4 }}>
            <div className="mono xs tabular muted">{q.avg}%</div>
            <div
              style={{
                width: '100%',
                height: (q.avg / 100) * 160 + 'px',
                background: color,
                borderRadius: '3px 3px 0 0',
                minHeight: 2,
              }}
            />
            <div className="mono" style={{ fontSize: 10, color: 'var(--ink-3)' }}>
              {q.q}
            </div>
          </div>
        );
      })}
    </div>
  );
};

const OperationalAnalytics: React.FC = () => (
  <div className="grid g-cols-4">
    {[
      { label: 'Scripts scanned', v: '796' },
      { label: 'Validated', v: '782' },
      { label: 'Allocated', v: '847' },
      { label: 'Completed', v: '412', accent: 'var(--success)' },
    ].map((m, i) => (
      <Metric key={i} label={m.label} value={m.v} accent={m.accent} />
    ))}
    <div className="card" style={{ gridColumn: 'span 4' }}>
      <div className="card-hd">
        <div className="card-title">Throughput over time</div>
      </div>
      <div className="card-body">
        <div style={{ fontSize: 12.5, color: 'var(--muted)' }}>
          Processing velocity across active examination cycles (scripts/hour).
        </div>
        <svg viewBox="0 0 600 120" style={{ width: '100%', height: 120, marginTop: 12 }}>
          <polyline
            points="0,80 30,72 60,68 90,55 120,60 150,45 180,40 210,50 240,35 270,28 300,32 330,25 360,20 390,15 420,25 450,30 480,20 510,12 540,18 570,10 600,15"
            fill="none"
            stroke="var(--primary)"
            strokeWidth="2"
          />
          <polygon
            points="0,80 30,72 60,68 90,55 120,60 150,45 180,40 210,50 240,35 270,28 300,32 330,25 360,20 390,15 420,25 450,30 480,20 510,12 540,18 570,10 600,15 600,120 0,120"
            fill="var(--primary)"
            opacity="0.08"
          />
        </svg>
      </div>
    </div>
  </div>
);

const EvaluatorAnalytics: React.FC = () => (
  <div className="card">
    <div className="card-hd">
      <div className="card-title">Evaluator consistency</div>
      <div className="xs muted">Advisory only · Not an automatic judgement</div>
    </div>
    <div className="card-body flush">
      <table className="table">
        <thead>
          <tr>
            <th>Evaluator</th>
            <th>Scripts</th>
            <th>Avg score</th>
            <th>Std dev</th>
            <th>Vs cohort</th>
            <th>Signal</th>
          </tr>
        </thead>
        <tbody>
          {[
            { name: 'Dr. Priya Ramakrishnan', id: 'F-1042', n: 18, avg: 54.2, sd: 7.8, delta: '+1.8', signal: 'Within norm' },
            { name: 'Prof. Arjun Nair', id: 'F-1078', n: 22, avg: 46.8, sd: 6.2, delta: '-5.6', signal: 'Review suggested · Unusual' },
            { name: 'Dr. Kavita Menon', id: 'F-1103', n: 14, avg: 55.1, sd: 12.4, delta: '+2.7', signal: 'High variance' },
            { name: 'Prof. Rajesh Iyer', id: 'F-1156', n: 22, avg: 52.9, sd: 8.1, delta: '+0.5', signal: 'Within norm' },
          ].map((e, i) => (
            <tr key={i}>
              <td>
                <div style={{ fontWeight: 500 }}>{e.name}</div>
                <div className="xs muted mono">{e.id}</div>
              </td>
              <td className="num">{e.n}</td>
              <td className="num">{e.avg}</td>
              <td className="num">{e.sd}</td>
              <td
                className="num"
                style={{
                  color:
                    e.delta.startsWith('-') && Math.abs(parseFloat(e.delta)) > 3
                      ? 'var(--warning)'
                      : 'var(--ink)',
                }}
              >
                {e.delta}
              </td>
              <td>
                <span
                  className={
                    'chip ' +
                    (e.signal.includes('Review')
                      ? 'warning'
                      : e.signal.includes('variance')
                      ? 'info'
                      : 'completed')
                  }
                  style={{ fontSize: 10 }}
                >
                  {e.signal}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);
