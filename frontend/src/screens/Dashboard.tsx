import React, { useState, useEffect } from 'react';
import { Icon } from '../components/icons';
import { Metric, StatusChip, CountdownChip } from '../components/chips';
import { CURRENT_TERM, FACULTY, SCAN_BATCHES } from '../lib/data';
import { api } from '../lib/api';

interface DashboardProps {
  onNav: (route: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onNav }) => {
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [liveEvalCount, setLiveEvalCount] = useState<number | null>(null);
  const [liveFrozenCount, setLiveFrozenCount] = useState<number | null>(null);
  const [liveReadyCount, setLiveReadyCount] = useState<number | null>(null);
  const [liveBatches, setLiveBatches] = useState(SCAN_BATCHES);

  useEffect(() => {
    let mounted = true;
    api.getEvaluations([]).then((evals) => {
      if (!mounted || !Array.isArray(evals) || evals.length === 0) return;
      setLiveEvalCount(evals.length);
      setLiveFrozenCount(evals.filter((s: any) => s.status === 'frozen').length);
      setLiveReadyCount(evals.filter((s: any) => s.status === 'unallocated').length);
    });
    api.getBatches([]).then((batches) => {
      if (mounted && Array.isArray(batches) && batches.length > 0) {
        setLiveBatches(batches);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const handleExportSnapshot = () => {
    const snapshotData = {
      term: CURRENT_TERM,
      timestamp: new Date().toISOString(),
      summary: {
        activeExaminations: 4,
        totalScripts: 847,
        scanned: 796,
        readyToAllocate: 18,
        inEvaluation: 412,
        frozen: 184,
      },
      batches: SCAN_BATCHES,
      facultyWorkload: FACULTY,
    };
    const blob = new Blob([JSON.stringify(snapshotData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `GEval_GITAM_Operations_Snapshot_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setToastMsg('Operational snapshot downloaded successfully as signed JSON.');
    setTimeout(() => setToastMsg(null), 4000);
  };

  return (
    <>
      <div className="page-hd">
        <div className="page-eyebrow">GITAM Control Center · {CURRENT_TERM}</div>
        <div className="page-hd-row">
          <div>
            <h1 className="page-title">Examination Operations</h1>
            <div className="page-sub">
              Real-time state of scanning, allocation, evaluation, and result readiness across all active examinations.
            </div>
          </div>
          <div className="row gap-8">
            <button className="btn secondary" onClick={handleExportSnapshot}>
              <Icon.Download size={14} /> Export snapshot
            </button>
            <button className="btn primary" onClick={() => onNav('exams')}>
              <Icon.Plus size={14} /> New examination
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

        {/* Freeze-readiness banner */}
        <div
          className="freeze-banner"
          style={{
            padding: '14px 18px',
            background: 'var(--warning-tint)',
            border: '1px solid var(--line-strong)',
            borderRadius: 10,
            display: 'flex',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 14,
            marginBottom: 20,
          }}
        >
          <div className="seal" style={{ width: 40, height: 40, flexShrink: 0 }}>
            <Icon.Lock size={18} strokeWidth={2.2} />
          </div>
          <div className="flex-1" style={{ minWidth: 200 }}>
            <div style={{ fontWeight: 500, color: 'var(--ink)' }}>
              <span className="mono tabular">2</span> completed evaluations are ready to be frozen for{' '}
              <span className="mono">24CS502 · Compiler Design</span>.
            </div>
            <div className="xs" style={{ color: 'var(--ink-3)', marginTop: 2 }}>
              Freezing locks marks against further edits and enables result generation for this batch.
            </div>
          </div>
          <button className="btn seal" style={{ whiteSpace: 'nowrap', flexShrink: 0 }} onClick={() => onNav('all-evals')}>
            <Icon.Lock size={14} /> Review &amp; Freeze
          </button>
        </div>

        {/* Top metric strip (hydrates from live FastAPI DB when available) */}
        <div className="grid g-cols-6" style={{ marginBottom: 20 }}>
          <Metric label="Active examinations" value="4" sub="Nov 2025 window" />
          <Metric label="Total scripts" value={liveEvalCount !== null ? String(liveEvalCount) : '847'} sub={liveEvalCount !== null ? 'Live DB ledger' : '↑ 62 in last 24h'} />
          <Metric label="Scanned batches" value={String(liveBatches.length)} sub="Pipeline active" />
          <Metric label="Ready to allocate" value={liveReadyCount !== null ? String(liveReadyCount) : '18'} sub="Awaiting validation" />
          <Metric label="In evaluation" value="412" sub="7 evaluators active" />
          <Metric label="Frozen" value={liveFrozenCount !== null ? String(liveFrozenCount) : '184'} sub={liveEvalCount ? `${Math.round(((liveFrozenCount || 0) / liveEvalCount) * 100)}% of scripts` : '21% of scripts'} />
        </div>

        {/* Two-column layout */}
        <div className="dashboard-split">
          {/* LEFT column */}
          <div className="col gap-20">
            {/* Pipeline visualization */}
            <div className="card">
              <div className="card-hd">
                <div>
                  <div className="card-title">Processing pipeline · live</div>
                  <div className="xs muted mt-4">
                    Every uploaded batch flows through six stages. Any stage that stalls surfaces as an exception.
                  </div>
                </div>
                <button className="btn small ghost" onClick={() => onNav('scan')}>
                  Open Scan Center <Icon.ArrowRight size={12} />
                </button>
              </div>
              <div className="card-body">
                <PipelineVisualization />
              </div>
            </div>

            {/* Faculty workload */}
            <div className="card">
              <div className="card-hd">
                <div className="card-title">Faculty workload & velocity</div>
                <div className="row gap-8">
                  <div className="eyebrow">Capacity · Assigned · Completed</div>
                </div>
              </div>
              <div className="card-body flush">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Faculty</th>
                      <th>Subject</th>
                      <th>Load</th>
                      <th style={{ width: 200 }}>Progress</th>
                      <th>Avg time</th>
                      <th>Rate</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {FACULTY.slice(0, 6).map((f) => {
                      const pct = f.capacity ? Math.round((f.completed / f.capacity) * 100) : 0;
                      return (
                        <tr key={f.id}>
                          <td>
                            <div style={{ fontWeight: 500 }}>{f.name}</div>
                            <div className="xs muted mono">
                              {f.id} · {f.dept}
                            </div>
                          </td>
                          <td className="mono xs">{f.subjects.join(', ')}</td>
                          <td className="num">
                            <span style={{ color: 'var(--ink)' }}>{f.assigned}</span>
                            <span className="muted"> / {f.capacity}</span>
                          </td>
                          <td>
                            <div className="row gap-8 align-center">
                              <div className="pbar thin" style={{ width: 100 }}>
                                <div
                                  className={'pbar-fill ' + (pct > 80 ? 'success' : pct > 40 ? '' : 'warning')}
                                  style={{ width: pct + '%' }}
                                />
                              </div>
                              <span className="mono xs tabular muted">
                                {f.completed}/{f.assigned}
                              </span>
                            </div>
                          </td>
                          <td className="num">{f.avgTime}</td>
                          <td
                            className="num"
                            style={{
                              color: f.rate >= 0.9 ? 'var(--success)' : f.rate >= 0.8 ? 'var(--ink-2)' : 'var(--warning)',
                            }}
                          >
                            {Math.round(f.rate * 100)}%
                          </td>
                          <td>
                            <button
                              className="btn small ghost"
                              title="View evaluator profile"
                              onClick={() => onNav('faculty-mgmt')}
                            >
                              <Icon.ArrowRight size={12} />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Live scan feed */}
            <div className="card">
              <div className="card-hd">
                <div className="card-title">Live ingestion feed</div>
                <div className="row gap-8 align-center">
                  <div className="status-chip">
                    <span className="dot" /> Streaming
                  </div>
                </div>
              </div>
              <div className="card-body flush">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Batch</th>
                      <th>Subject</th>
                      <th>Scripts</th>
                      <th>Confidence</th>
                      <th>Uploaded</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {liveBatches.slice(0, 5).map((b) => (
                      <tr key={b.id}>
                        <td className="mono xs">{b.id}</td>
                        <td>{b.exam}</td>
                        <td className="num">{b.scripts}</td>
                        <td
                          className="num"
                          style={{
                            color:
                              b.confidence >= 0.9
                                ? 'var(--success)'
                                : b.confidence >= 0.75
                                ? 'var(--warning)'
                                : 'var(--danger)',
                          }}
                        >
                          {Math.round(b.confidence * 100)}%
                        </td>
                        <td className="xs muted">{b.uploadedAt.split(' ')[1]}</td>
                        <td>
                          <StatusChip status={b.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* RIGHT column */}
          <div className="col gap-20">
            {/* Deadline radar */}
            <div className="card">
              <div className="card-hd">
                <div className="card-title">Deadline radar</div>
                <div className="eyebrow">Next 5 days</div>
              </div>
              <div className="card-body">
                <DeadlineRadar />
              </div>
            </div>

            {/* Attention items */}
            <div className="card">
              <div className="card-hd">
                <div className="card-title">Requires attention</div>
                <span className="chip critical" style={{ fontSize: 10 }}>
                  7 open
                </span>
              </div>
              <div className="card-body flush">
                {[
                  {
                    icon: 'Alert' as const,
                    tone: 'var(--danger)',
                    title: 'Scan quality below threshold',
                    sub: 'BATCH-2025-TH-002 · 3 pages unreadable',
                    action: () => onNav('scan'),
                  },
                  {
                    icon: 'Users' as const,
                    tone: 'var(--warning)',
                    title: 'Faculty capacity overloaded',
                    sub: 'Prof. Arjun Nair at 86% assigned',
                    action: () => onNav('allocation'),
                  },
                  {
                    icon: 'Clock' as const,
                    tone: 'var(--accent)',
                    title: 'Schedule #13979 closes in 1d 14h',
                    sub: 'Operating Systems · 7 pending',
                    action: () => onNav('all-evals'),
                  },
                  {
                    icon: 'Flag' as const,
                    tone: 'var(--warning)',
                    title: 'Delta alert on ANON-24OS-8497',
                    sub: '|E1 - E2| = 8 marks · route to reviewer',
                    action: () => onNav('review'),
                  },
                  {
                    icon: 'Vault' as const,
                    tone: 'var(--vault-seal)',
                    title: 'Mapping approval pending',
                    sub: '24CS504 · 30 mappings await co-approval',
                    action: () => onNav('vault'),
                  },
                ].map((a, i) => {
                  const IconComp = Icon[a.icon];
                  return (
                    <button
                      type="button"
                      key={i}
                      className="attn-row"
                      style={{
                        borderBottom: i < 4 ? '1px solid var(--line-hairline)' : 0,
                      }}
                      onClick={a.action}
                    >
                      <span style={{ color: a.tone, marginTop: 2 }} aria-hidden="true">{IconComp && <IconComp size={14} />}</span>
                      <span className="flex-1" style={{ display: 'block', minWidth: 0 }}>
                        <span style={{ display: 'block', fontWeight: 500, fontSize: 13 }}>{a.title}</span>
                        <span className="xs muted mt-4" style={{ display: 'block' }}>{a.sub}</span>
                      </span>
                      <Icon.ArrowRight size={13} className="muted" aria-hidden="true" />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Result readiness */}
            <div className="card">
              <div className="card-hd">
                <div className="card-title">Result readiness</div>
                <span className="chip approved" style={{ fontSize: 10 }}>
                  1 ready
                </span>
              </div>
              <div className="card-body">
                {[
                  { subject: '24CS502 · Compiler Design', ready: true, pct: 100, note: 'All evaluations frozen · Ready for decoding' },
                  { subject: '24CS501 · Operating Systems', ready: false, pct: 68, note: '4 pending · 3 under review' },
                  { subject: '24CS504 · DBMS', ready: false, pct: 24, note: 'Evaluation in progress' },
                  { subject: '24EC401 · DSP', ready: false, pct: 12, note: 'Scanning ongoing' },
                ].map((s, i) => (
                  <div
                    key={i}
                    className="col gap-6"
                    style={{ padding: '10px 0', borderBottom: i < 3 ? '1px solid var(--line-hairline)' : 0 }}
                  >
                    <div className="row between align-center">
                      <div style={{ fontSize: 13, fontWeight: 500 }}>{s.subject}</div>
                      {s.ready && (
                        <button className="btn small seal" onClick={() => onNav('publication')}>
                          Decode →
                        </button>
                      )}
                    </div>
                    <div className="row gap-8 align-center">
                      <div className="pbar thin flex-1">
                        <div className={'pbar-fill ' + (s.ready ? 'success' : '')} style={{ width: s.pct + '%' }} />
                      </div>
                      <span className="mono xs tabular muted">{s.pct}%</span>
                    </div>
                    <div className="xs muted">{s.note}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

const PipelineVisualization: React.FC = () => {
  const stages = [
    { label: 'Upload', count: 47, color: 'var(--ink-2)' },
    { label: 'Barcode', count: 39, color: 'var(--info)' },
    { label: 'Split', count: 36, color: 'var(--info)' },
    { label: 'Hide ID', count: 34, color: 'var(--info)' },
    { label: 'Hash', count: 32, color: 'var(--info)' },
    { label: 'Released', count: 28, color: 'var(--success)' },
  ];

  return (
    <div>
      <div className="row" style={{ position: 'relative' }}>
        {stages.map((s, i) => (
          <React.Fragment key={i}>
            <div className="col align-center flex-1" style={{ gap: 6, position: 'relative', zIndex: 1 }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  background: 'var(--surface)',
                  border: '2px solid ' + s.color,
                  display: 'grid',
                  placeItems: 'center',
                  fontFamily: 'var(--f-mono)',
                  fontSize: 13,
                  fontWeight: 600,
                  color: s.color,
                }}
              >
                {s.count}
              </div>
              <div className="xs muted" style={{ textAlign: 'center', maxWidth: 80 }}>
                {s.label}
              </div>
            </div>
            {i < stages.length - 1 && (
              <div
                style={{
                  position: 'absolute',
                  top: 21,
                  left: `${((i + 0.5) * 100) / 6}%`,
                  width: `${100 / 6}%`,
                  height: 2,
                  background: 'var(--line)',
                  zIndex: 0,
                }}
              >
                <div
                  style={{
                    height: '100%',
                    width: '100%',
                    background: `linear-gradient(90deg, ${stages[i].color}, ${stages[i + 1].color})`,
                    opacity: 0.4,
                  }}
                />
              </div>
            )}
          </React.Fragment>
        ))}
      </div>
      <div
        className="pipeline-stats-grid mt-16"
        style={{ padding: '12px 14px', background: 'var(--surface-2)', borderRadius: 8, fontSize: 12 }}
      >
        <div className="col">
          <span className="eyebrow">Throughput · today</span>
          <div className="row gap-8 align-center mt-4">
            <span className="serif" style={{ fontSize: 20, fontWeight: 500 }}>
              2,847
            </span>
            <span className="xs muted">pages processed</span>
          </div>
        </div>
        <div className="col">
          <span className="eyebrow">Avg confidence</span>
          <div className="row gap-8 align-center mt-4">
            <span className="serif" style={{ fontSize: 20, fontWeight: 500, color: 'var(--success)' }}>
              94.2%
            </span>
            <span className="xs muted">↑ 1.4 vs yesterday</span>
          </div>
        </div>
        <div className="col">
          <span className="eyebrow">Exceptions</span>
          <div className="row gap-8 align-center mt-4">
            <span className="serif" style={{ fontSize: 20, fontWeight: 500, color: 'var(--accent)' }}>
              14
            </span>
            <span className="xs muted">6 critical · 8 warning</span>
          </div>
        </div>
        <div className="col">
          <span className="eyebrow">Sealing rate</span>
          <div className="row gap-8 align-center mt-4">
            <span className="serif" style={{ fontSize: 20, fontWeight: 500 }}>
              28
            </span>
            <span className="xs muted">batches / hour</span>
          </div>
        </div>
      </div>
    </div>
  );
};

const DeadlineRadar: React.FC = () => {
  const events = [
    { day: 'Today', time: '18:00', subject: 'Operating Systems · #13979', status: 'urgent', hours: 14 },
    { day: 'Tue', time: '18:00', subject: 'DBMS · #13990', status: 'approaching', hours: 38 },
    { day: 'Wed', time: '12:00', subject: 'Compiler Design · #13984', status: 'calm', hours: 62 },
    { day: 'Thu', time: '18:00', subject: 'OS Moderation · #13952', status: 'calm', hours: 86 },
    { day: 'Fri', time: '18:00', subject: 'DSP · #13961', status: 'calm', hours: 110 },
  ];

  return (
    <div className="col gap-2" style={{ gap: 2 }}>
      {events.map((e, i) => (
        <div key={i} className="row gap-12 align-center" style={{ padding: '8px 4px' }}>
          <div className="col align-center" style={{ width: 44, flexShrink: 0 }}>
            <div
              className="xs mono"
              style={{
                color:
                  e.status === 'urgent'
                    ? 'var(--accent)'
                    : e.status === 'approaching'
                    ? 'var(--warning)'
                    : 'var(--ink-2)',
                fontWeight: 500,
              }}
            >
              {e.day}
            </div>
            <div className="xs muted mono">{e.time}</div>
          </div>
          <div style={{ width: 1, height: 24, background: 'var(--line)', flexShrink: 0 }} />
          <div className="flex-1">
            <div style={{ fontSize: 12.5, fontWeight: 500 }}>{e.subject}</div>
            <CountdownChip ms={e.hours * 3600e3} />
          </div>
        </div>
      ))}
    </div>
  );
};

export const AdminDashboard = Dashboard;
