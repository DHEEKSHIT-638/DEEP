import React, { useState, useEffect } from 'react';
import { Icon } from '../components/icons';
import { Metric, StatusChip, CountdownChip, ScriptId, RingGauge } from '../components/chips';
import { CURRENT_TERM, SCHEDULES, SCRIPTS, countdownUrgency, INITIAL_INTERNAL_SCHEDULES, getCurrentFaculty } from '../lib/data';
import type { Schedule, ScriptItem, QuestionPaperStructure } from '../lib/data';
import { api } from '../lib/api';
import { BiometricVerificationModal } from '../components/BiometricVerificationModal';
import type { BiometricVerificationResult } from '../components/BiometricVerificationModal';
import { CreateInternalExamModal } from '../components/CreateInternalExamModal';

interface FacultyDashboardProps {
  onNav: (route: string) => void;
  onOpenSchedule: (schedule: Schedule) => void;
  onOpenScript?: (script: ScriptItem, schedule?: Schedule) => void;
}

export const FacultyDashboard: React.FC<FacultyDashboardProps> = ({ onNav, onOpenSchedule, onOpenScript }) => {
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [activeTab, setActiveTab] = useState<'external' | 'internal'>('external');
  const [schedulesList, setSchedulesList] = useState<Schedule[]>(SCHEDULES);
  const [internalSchedules, setInternalSchedules] = useState<Schedule[]>(() => {
    try {
      const saved = localStorage.getItem('anseris.faculty.internal_schedules');
      return saved ? JSON.parse(saved) : INITIAL_INTERNAL_SCHEDULES;
    } catch {
      return INITIAL_INTERNAL_SCHEDULES;
    }
  });

  const [createExamOpen, setCreateExamOpen] = useState(false);
  const [bioModalOpen, setBioModalOpen] = useState(false);
  const [bioModalMode, setBioModalMode] = useState<'verify' | 'enroll'>('verify');
  const [pendingTarget, setPendingTarget] = useState<{ schedule?: Schedule; script?: ScriptItem } | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const currentFaculty = getCurrentFaculty();
  const facultyId = currentFaculty.id;
  const facultyName = currentFaculty.name;
  const facultySubjectsKey = (currentFaculty.subjects || []).join(',');
  const rawName = facultyName.replace(/^(Dr\.|Prof\.|Mr\.|Mrs\.|Ms\.)\s*/i, '').trim();
  const facultyFirstName = rawName.split(' ')[0] || rawName;

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  useEffect(() => {
    let mounted = true;
    const subjectsList = facultySubjectsKey ? facultySubjectsKey.split(',') : [];
    api.getSchedules(SCHEDULES).then((data) => {
      if (mounted) {
        const base = data && data.length > 0 ? data : SCHEDULES;
        const personalized = base.map((s) => {
          if (subjectsList.includes(s.subject)) {
            return {
              ...s,
              faculty: facultyId,
              facultyName: facultyName,
            };
          }
          return s;
        });
        setSchedulesList(personalized);
      }
    });
    return () => {
      mounted = false;
    };
  }, [facultyId, facultyName, facultySubjectsKey]);


  const displayedSchedules = activeTab === 'external' ? schedulesList : internalSchedules;

  const stats = {
    active: schedulesList.length + internalSchedules.length,
    assigned: [...schedulesList, ...internalSchedules].reduce((s, x) => s + (x.assigned || 0), 0),
    completed: [...schedulesList, ...internalSchedules].reduce((s, x) => s + (x.completed || 0), 0),
    pending: [...schedulesList, ...internalSchedules].reduce((s, x) => s + (x.pending || 0), 0),
  };

  const handleStartEvaluation = (schedule?: Schedule, script?: ScriptItem) => {
    setPendingTarget({
      schedule: schedule || displayedSchedules[0] || schedulesList[0],
      script: script || SCRIPTS[0],
    });
    setBioModalMode('verify');
    setBioModalOpen(true);
  };

  const handleBioVerified = (result: BiometricVerificationResult) => {
    setBioModalOpen(false);

    // Asynchronously record verified token in cryptographic audit trail
    api.verifyBiometrics({
      facultyId: result.facultyId,
      confidence: result.confidence,
      scriptId: pendingTarget?.script?.id || SCRIPTS[0]?.id || 'ANON-24OS-8492',
    }).catch((err) => console.warn('Biometric audit log warning:', err));

    const targetSchedule = pendingTarget?.schedule || displayedSchedules[0] || schedulesList[0] || SCHEDULES[0];
    const targetScript = pendingTarget?.script || SCRIPTS[0];

    setToastMsg(`✓ Biometric Identity Confirmed: ${result.facultyName} (${result.confidence.toFixed(1)}% match). Entering 3-Zone Workspace…`);

    // Immediately launch the full evaluation workspace
    if (onOpenScript && targetScript) {
      onOpenScript(targetScript, targetSchedule);
    } else if (onOpenSchedule && targetSchedule) {
      onOpenSchedule(targetSchedule);
    }
  };

  const handleInternalExamCreated = (newSchedule: Schedule, _newScripts: ScriptItem[], paper: QuestionPaperStructure) => {
    newSchedule.questionPaper = paper;
    const updated = [newSchedule, ...internalSchedules];
    setInternalSchedules(updated);
    try {
      localStorage.setItem('anseris.faculty.internal_schedules', JSON.stringify(updated));
    } catch {}

    setActiveTab('internal');
    setToastMsg(`✓ Created internal assessment: "${newSchedule.exam}" (${paper.totalMarks} Marks). Answer scripts ready for digital evaluation!`);
    setTimeout(() => setToastMsg(null), 5500);
  };

  return (
    <>
      {/* Biometric Gatekeeper Modal */}
      <BiometricVerificationModal
        isOpen={bioModalOpen}
        onClose={() => setBioModalOpen(false)}
        onVerified={handleBioVerified}
        targetScheduleCode={pendingTarget?.schedule?.code}
        targetScriptId={pendingTarget?.script?.id}
        initialMode={bioModalMode}
      />

      {/* Faculty Internal Exam Creation Modal */}
      <CreateInternalExamModal
        isOpen={createExamOpen}
        onClose={() => setCreateExamOpen(false)}
        onCreated={handleInternalExamCreated}
      />

      {/* Header */}
      <div className="page-hd">
        <div className="page-eyebrow">Faculty Console · {CURRENT_TERM} · {currentFaculty.dept}</div>
        <div className="page-hd-row">
          <div>
            <h1 className="page-title">{greeting}, {facultyFirstName}</h1>
            <div className="page-sub">
              {currentFaculty.name} ({currentFaculty.id}) · {currentFaculty.availability} · Quota: {currentFaculty.capacity} Scripts
            </div>
          </div>

          <div className="row gap-8 flex-wrap">
            <button
              className="btn secondary"
              onClick={() => {
                setPendingTarget({
                  schedule: displayedSchedules[0] || schedulesList[0] || SCHEDULES[0],
                  script: SCRIPTS[0],
                });
                setBioModalMode('verify');
                setBioModalOpen(true);
              }}
              title="Test webcam and biometric alignment"
            >
              <Icon.Camera size={14} /> Camera Proctor Test
            </button>
            <button
              className="btn primary"
              onClick={() => setCreateExamOpen(true)}
              style={{ background: 'var(--primary)', color: '#fff' }}
            >
              <Icon.Plus size={14} /> Create Internal Exam / Quiz
            </button>
            <button
              className="btn secondary"
              onClick={() => handleStartEvaluation(displayedSchedules[0])}
            >
              <Icon.Play size={14} /> Continue Evaluation
            </button>
          </div>
        </div>
      </div>

      <div className="pad-lg">
        {/* Toast Alert */}
        {toastMsg && (
          <div
            style={{
              padding: '12px 18px',
              borderRadius: 8,
              background: 'var(--success-tint)',
              color: 'var(--success)',
              border: '1px solid var(--success)',
              marginBottom: 16,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              fontSize: 13,
              fontWeight: 500,
            }}
          >
            <Icon.Check size={16} />
            <span>{toastMsg}</span>
          </div>
        )}

        {/* Biometric Proctoring & Ergonomic Health Assurance Banner */}
        <div
          style={{
            padding: '14px 18px',
            borderRadius: 10,
            background: 'var(--surface)',
            border: '1px solid var(--line-strong)',
            marginBottom: 20,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
            boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
          }}
        >
          <div className="row gap-12 align-center">
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: '50%',
                background: 'var(--success-tint)',
                color: 'var(--success)',
                display: 'grid',
                placeItems: 'center',
                flexShrink: 0,
              }}
            >
              <Icon.Camera size={18} strokeWidth={2} />
            </div>
            <div>
              <div className="row gap-8 align-center flex-wrap">
                <span style={{ fontSize: 13.5, fontWeight: 700 }}>Faculty Biometric Identity Guard</span>
                <span
                  style={{
                    padding: '2px 8px',
                    borderRadius: 100,
                    fontSize: 10.5,
                    fontFamily: 'var(--f-mono)',
                    fontWeight: 600,
                    background: 'var(--success-tint)',
                    color: 'var(--success)',
                    whiteSpace: 'nowrap',
                  }}
                >
                  ● Active &amp; Verified
                </span>
                <span className="xs muted mono">{currentFaculty.id} · {currentFaculty.name}</span>
              </div>
              <div className="xs muted mt-4" style={{ maxWidth: 840, lineHeight: 1.45 }}>
                <strong>Ergonomic &amp; Freedom-of-Movement Protocol:</strong> A 3-second camera face check is required
                before opening any script. During evaluation, continuous video recording is <strong>disabled</strong> to protect
                your neck health and eyes. You can move naturally, glance at answer schemes, and review papers while
                silent 90-second background heartbeats ensure authentic faculty presence.
              </div>
            </div>
          </div>

          <div className="row gap-8 flex-wrap">
            <button
              className="btn primary small"
              onClick={() => {
                setPendingTarget({
                  schedule: displayedSchedules[0] || schedulesList[0] || SCHEDULES[0],
                  script: SCRIPTS[0],
                });
                setBioModalMode('enroll');
                setBioModalOpen(true);
              }}
              style={{ background: 'var(--primary)', color: '#fff' }}
            >
              <Icon.Camera size={13} /> Register / Enroll Face
            </button>
            <button
              className="btn ghost small"
              onClick={() => {
                setPendingTarget({
                  schedule: displayedSchedules[0] || schedulesList[0] || SCHEDULES[0],
                  script: SCRIPTS[0],
                });
                setBioModalMode('verify');
                setBioModalOpen(true);
              }}
            >
              <Icon.Refresh size={12} /> Re-calibrate Face
            </button>
          </div>
        </div>

        {/* Top strip metrics */}
        <div className="grid g-cols-4 mb-20">
          <Metric label="Total active schedules" value={stats.active} sub={`${schedulesList.length} Ext + ${internalSchedules.length} Int`} />
          <Metric label="Scripts assigned" value={stats.assigned} sub="Across all evaluation cycles" />
          <Metric label="Completed" value={stats.completed} accent="var(--success)" delta="↑ 8 this week" deltaDir="up" />
          <Metric label="Avg evaluation time" value="12:40" sub="Per answer script" />
        </div>

        {/* Schedules Header with GITAM 75M External vs 25M Internal Tab Selector */}
        <div className="row between align-center mb-16 flex-wrap" style={{ gap: 12 }}>
          <div className="row gap-12 align-center flex-wrap">
            {/* Tab Pills */}
            <div className="btn-group">
              <button
                className={'btn ' + (activeTab === 'external' ? 'active' : '')}
                onClick={() => setActiveTab('external')}
                style={{ fontWeight: 600, fontSize: 13 }}
              >
                External Examinations (75M)
                <span className="chip" style={{ fontSize: 10, marginLeft: 6 }}>
                  {schedulesList.length}
                </span>
              </button>
              <button
                className={'btn ' + (activeTab === 'internal' ? 'active' : '')}
                onClick={() => setActiveTab('internal')}
                style={{ fontWeight: 600, fontSize: 13 }}
              >
                Internal Assessments (25M CIA)
                <span className="chip" style={{ fontSize: 10, marginLeft: 6, background: 'var(--accent-tint)', color: 'var(--accent)' }}>
                  {internalSchedules.length}
                </span>
              </button>
            </div>

            <div className="xs muted">
              {activeTab === 'external'
                ? 'Semester End Examinations (SEE) allocated by University Exam Controller'
                : 'Continuous Internal Assessments (CIA), offline class quizzes, and mid-terms created by you'}
            </div>
          </div>

          <div className="row gap-8 align-center">
            {activeTab === 'internal' && (
              <button className="btn primary small" onClick={() => setCreateExamOpen(true)}>
                <Icon.Plus size={13} /> New Quiz / Test
              </button>
            )}

            <div className="btn-group">
              <button
                className={'btn ' + (viewMode === 'cards' ? 'active' : '')}
                onClick={() => setViewMode('cards')}
                title="Cards view"
              >
                <Icon.Grid size={13} /> Cards
              </button>
              <button
                className={'btn ' + (viewMode === 'table' ? 'active' : '')}
                onClick={() => setViewMode('table')}
                title="Table view"
              >
                <Icon.List size={13} /> Table
              </button>
            </div>
          </div>
        </div>

        {/* Schedules View */}
        {viewMode === 'cards' ? (
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: 16 }}>
            {displayedSchedules.map((s) => (
              <ScheduleCard
                key={s.code}
                schedule={s}
                onOpen={() => handleStartEvaluation(s)}
              />
            ))}
          </div>
        ) : (
          <div className="card">
            <table className="table">
              <thead>
                <tr>
                  <th>Schedule</th>
                  <th>Subject</th>
                  <th>Progress</th>
                  <th>Assigned</th>
                  <th>Completed</th>
                  <th>Pending</th>
                  <th>Deadline</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {displayedSchedules.map((s) => {
                  const pct = s.assigned ? Math.round(((s.completed || 0) / s.assigned) * 100) : 0;
                  return (
                    <tr key={s.code}>
                      <td className="mono xs">
                        {s.code}
                        {s.isInternal && (
                          <div style={{ color: 'var(--accent)', fontSize: 9.5, fontWeight: 700 }}>25M CIA</div>
                        )}
                      </td>
                      <td>
                        <div style={{ fontWeight: 500 }}>{s.subject} · {s.subjectName}</div>
                        <div className="xs muted">{s.exam}</div>
                      </td>
                      <td>
                        <div className="row gap-6 align-center">
                          <div className="pbar thin" style={{ width: 80 }}>
                            <div className="pbar-fill" style={{ width: pct + '%' }} />
                          </div>
                          <span className="mono xs muted">{pct}%</span>
                        </div>
                      </td>
                      <td className="num">{s.assigned}</td>
                      <td className="num" style={{ color: 'var(--success)' }}>{s.completed}</td>
                      <td className="num" style={{ color: s.pending > 5 ? 'var(--warning)' : 'var(--ink-2)' }}>{s.pending}</td>
                      <td>
                        <CountdownChip ms={s.countdownMs} />
                      </td>
                      <td>
                        <button className="btn small secondary" onClick={() => handleStartEvaluation(s)}>
                          Evaluate →
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Recent activity */}
        <div className="grid mt-24" style={{ gridTemplateColumns: '1.4fr 1fr', gap: 20 }}>
          <div className="card">
            <div className="card-hd">
              <div className="card-title">Recent evaluations</div>
              <button className="btn small ghost" onClick={() => onNav('all-evals')}>
                View all →
              </button>
            </div>
            <div className="card-body flush">
              <table className="table">
                <thead>
                  <tr>
                    <th>Script</th>
                    <th>Schedule</th>
                    <th>Score</th>
                    <th>Active</th>
                    <th>Status</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {SCRIPTS.slice(0, 6).map((s) => (
                    <tr key={s.id}>
                      <td>
                        <ScriptId id={s.id} />
                      </td>
                      <td className="xs">
                        {s.schedule} · {s.subject}
                      </td>
                      <td className="num">{s.score != null ? `${s.score}/${s.maxScore}` : '—'}</td>
                      <td className="num">{s.activeTime}</td>
                      <td>
                        <StatusChip status={s.status} />
                      </td>
                      <td>
                        <button
                          className="btn small ghost"
                          title="Verify biometrics & open evaluation workspace"
                          onClick={() => {
                            const targetSchedule =
                              displayedSchedules.find((sch) => sch.code === s.schedule) ||
                              schedulesList.find((sch) => sch.code === s.schedule) ||
                              displayedSchedules[0];
                            handleStartEvaluation(targetSchedule, s);
                          }}
                        >
                          <Icon.ArrowRight size={12} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card">
            <div className="card-hd">
              <div className="card-title">Notifications</div>
              <span className="chip info" style={{ fontSize: 10 }}>
                3 new
              </span>
            </div>
            <div className="card-body flush">
              {[
                {
                  icon: 'Camera' as const,
                  tone: 'var(--success)',
                  title: 'Biometric Gatekeeper: Face Model Calibrated',
                  sub: 'Continuous recording paused · 90s presence heartbeat active',
                  time: '10m',
                },
                {
                  icon: 'Book' as const,
                  tone: 'var(--primary)',
                  title: 'GITAM 25M CIA Assessment Mode Active',
                  sub: 'Offline quizzes can be graded digitally in 3-Zone Workspace',
                  time: '1h',
                },
                {
                  icon: 'Flag' as const,
                  tone: 'var(--warning)',
                  title: 'Review requested for ANON-24OS-8497',
                  sub: 'Chief examiner requested moderation',
                  time: '2h',
                },
              ].map((n, i) => {
                const IconComp = Icon[n.icon as keyof typeof Icon] || Icon.Flag;
                return (
                  <div
                    key={i}
                    className="row gap-10 align-start"
                    style={{ padding: '12px 16px', borderBottom: i < 2 ? '1px solid var(--line-hairline)' : 0 }}
                  >
                    <div style={{ color: n.tone, marginTop: 2 }}>{IconComp && <IconComp size={14} />}</div>
                    <div className="flex-1">
                      <div style={{ fontSize: 12.5, fontWeight: 500 }}>{n.title}</div>
                      <div className="xs muted mt-4">{n.sub}</div>
                    </div>
                    <div className="xs muted">{n.time}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export const ScheduleCard: React.FC<{ schedule: Schedule; onOpen: () => void }> = ({ schedule: s, onOpen }) => {
  const pct = s.assigned ? Math.round((s.completed / s.assigned) * 100) : 0;
  const urgency = countdownUrgency(s.countdownMs);
  const border = urgency === 'urgent' ? 'var(--accent)' : urgency === 'approaching' ? 'var(--warning)' : 'var(--line)';

  return (
    <div
      style={{
        background: 'var(--surface)',
        border: '1px solid var(--line)',
        borderTop: '3px solid ' + border,
        borderRadius: 10,
        padding: 16,
        display: 'flex',
        flexDirection: 'column',
        gap: 14,
      }}
    >
      <div className="row between align-start">
        <div>
          <div className="row gap-6 align-center mb-4">
            <div className="mono xs muted">{s.code}</div>
            <span
              className="chip"
              style={{
                fontSize: 9.5,
                padding: '1px 6px 1px 3px',
                background: s.isInternal ? 'var(--accent-tint)' : undefined,
                color: s.isInternal ? 'var(--accent)' : undefined,
              }}
            >
              {s.isInternal ? 'GITAM 25M CIA' : s.cycle}
            </span>
          </div>
          <div
            style={{
              fontFamily: 'var(--f-serif)',
              fontSize: 16,
              fontWeight: 500,
              lineHeight: 1.2,
              letterSpacing: '-0.01em',
            }}
          >
            {s.subjectName}
          </div>
          <div className="xs muted mt-4">
            <span className="mono">{s.subject}</span> · {s.exam} ·{' '}
            <span className="mono">
              {s.type} / {s.session}
            </span>
          </div>
        </div>
        <StatusChip status={s.status} />
      </div>

      {/* Progress ring + counts */}
      <div className="row gap-16 align-center">
        <div style={{ position: 'relative', width: 56, height: 56, flexShrink: 0 }}>
          <RingGauge
            value={s.completed}
            max={s.assigned}
            size={56}
            stroke={5}
            tone={pct === 100 ? 'var(--success)' : pct > 50 ? 'var(--primary)' : 'var(--warning)'}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'grid',
              placeItems: 'center',
              fontFamily: 'var(--f-mono)',
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            {pct}%
          </div>
        </div>
        <div className="col flex-1 gap-4">
          <div style={{ fontSize: 13, fontWeight: 500 }}>
            <span className="mono tabular">{s.completed}</span> of <span className="mono tabular">{s.assigned}</span>{' '}
            scripts evaluated
          </div>
          <div className="row gap-12 xs muted">
            <span>
              · <span className="mono">{s.pending}</span> pending
            </span>
            {s.partial > 0 && (
              <span>
                · <span className="mono">{s.partial}</span> partial
              </span>
            )}
          </div>
          <CountdownChip ms={s.countdownMs} />
        </div>
      </div>

      <button className="btn primary large" onClick={onOpen}>
        {s.status === 'completed' ? (
          <>
            Review submissions <Icon.ArrowRight size={14} />
          </>
        ) : s.completed > 0 ? (
          <>
            Continue evaluating <Icon.ArrowRight size={14} />
          </>
        ) : (
          <>
            Start evaluating <Icon.Play size={12} />
          </>
        )}
      </button>
    </div>
  );
};
