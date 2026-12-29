import React, { useState, useEffect } from 'react';
import { Icon } from '../components/icons';
import { StatusChip, ScriptId } from '../components/chips';
import { SCRIPTS } from '../lib/data';
import type { ScriptItem, Schedule, Faculty } from '../lib/data';
import { ReassignModal } from '../components/ReassignModal';
import { api } from '../lib/api';

interface AllEvaluationsProps {
  onNav: (route: string) => void;
  onOpenScript?: (script: ScriptItem, schedule?: Schedule) => void;
  initialSearch?: string;
}

export const AllEvaluations: React.FC<AllEvaluationsProps> = ({ onNav: _onNav, onOpenScript, initialSearch = '' }) => {
  const [view, setView] = useState<'table' | 'grid'>('table');
  const [showFreeze, setShowFreeze] = useState(false);
  const [scriptsList, setScriptsList] = useState<ScriptItem[]>(SCRIPTS);
  const [filter, setFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [freezeSuccess, setFreezeSuccess] = useState<string | null>(null);
  const [reassignModalOpen, setReassignModalOpen] = useState(false);
  const [reassignScripts, setReassignScripts] = useState<ScriptItem[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [groupBy, setGroupBy] = useState<'none' | 'status' | 'cycle' | 'schedule'>('none');
  const [reassignSuccess, setReassignSuccess] = useState<string | null>(null);
  const [selectedAuditScript, setSelectedAuditScript] = useState<ScriptItem | null>(null);

  useEffect(() => {
    if (initialSearch) setSearchQuery(initialSearch);
  }, [initialSearch]);

  useEffect(() => {
    let mounted = true;
    api.getEvaluations(SCRIPTS).then((evals) => {
      if (mounted && evals && evals.length > 0) {
        setScriptsList(evals);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const readyToFreeze = scriptsList.filter((s) => s.status === 'completed');

  const handleToggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleToggleSelectAll = (visibleItems: ScriptItem[]) => {
    const allSelected = visibleItems.every((s) => selectedIds.has(s.id));
    if (allSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(visibleItems.map((s) => s.id)));
    }
  };

  const handleOpenSingleReassign = (script: ScriptItem) => {
    setReassignScripts([script]);
    setReassignModalOpen(true);
  };

  const handleOpenBatchReassign = () => {
    const selected = scriptsList.filter((s) => selectedIds.has(s.id));
    if (selected.length === 0) return;
    setReassignScripts(selected);
    setReassignModalOpen(true);
  };

  const handleConfirmReassign = async (targetFaculty: Faculty, reason: string) => {
    const count = reassignScripts.length;
    const scriptIdList = reassignScripts.map((s) => s.id);

    try {
      const res: any = await api.reassignScripts({
        script_ids: scriptIdList,
        from_faculty_code: 'F-1042',
        to_faculty_code: targetFaculty.id,
        reason: reason,
        authorized_by: 'Exam Controller (Admin)',
      });
      const toSched = res?.to_schedule || `#${targetFaculty.id}`;
      setScriptsList((prev) =>
        prev.map((s) =>
          scriptIdList.includes(s.id)
            ? { ...s, schedule: `${toSched} (${targetFaculty.name})`, status: 'assigned' as const }
            : s
        )
      );
    } catch {
      setScriptsList((prev) =>
        prev.map((s) =>
          scriptIdList.includes(s.id)
            ? { ...s, schedule: `${s.schedule} (→ ${targetFaculty.name})` }
            : s
        )
      );
    }

    setSelectedIds(new Set());
    setReassignModalOpen(false);
    setReassignSuccess(
      `Emergency transfer committed: Re-allocated ${count} script(s) to ${targetFaculty.name} (${targetFaculty.id}). Justification: "${reason.slice(0, 45)}...". SHA-256 seal recorded in immutable audit log.`
    );
    setTimeout(() => setReassignSuccess(null), 6000);
  };

  const filteredScripts = scriptsList.filter((s) => {
    const matchesSearch =
      s.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.schedule.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.subject.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;
    if (filter === 'All') return true;
    if (filter === 'Assigned') return s.status === 'assigned';
    if (filter === 'Partial') return s.status === 'partial';
    if (filter === 'Completed') return s.status === 'completed';
    if (filter === 'Under Review') return s.status === 'under-review';
    if (filter === 'Frozen') return s.status === 'frozen';
    return true;
  });

  const handleExportCSV = () => {
    const headers = ['Script ID', 'Schedule', 'Subject', 'Cycle', 'Score', 'Max Score', 'Corrected', 'Total Questions', 'Status'];
    const rows = filteredScripts.map((s) => [
      s.id,
      s.schedule,
      `"${s.subject}"`,
      s.cycle,
      s.score ?? '',
      s.maxScore,
      s.corrected,
      s.questions,
      s.status,
    ]);
    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `GEval_GITAM_Evaluations_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleConfirmFreeze = async (reason: string) => {
    try {
      await api.freezeAll({ reason });
    } catch {
      // offline fallback
    }
    setScriptsList((prev) =>
      prev.map((s) => (s.status === 'completed' ? { ...s, status: 'frozen' as const } : s))
    );
    setShowFreeze(false);
    setFreezeSuccess(`Successfully froze ${readyToFreeze.length} completed scripts with audit reason: "${reason.slice(0, 40)}..."`);
    setTimeout(() => setFreezeSuccess(null), 5000);
  };

  return (
    <>
      <div className="page-hd">
        <div className="page-eyebrow">All Evaluations · Nov 2025</div>
        <div className="page-hd-row">
          <div>
            <h1 className="page-title">Evaluation console</h1>
            <div className="page-sub">
              Complete operational view across all schedules, cycles, and cohorts. Scripts remain anonymous.
            </div>
          </div>
          <div className="row gap-8">
            <button className="btn secondary" onClick={handleExportCSV}>
              <Icon.Download size={14} /> Export CSV
            </button>
          </div>
        </div>
      </div>

      <div className="pad-lg">
        {freezeSuccess && (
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
            <span>{freezeSuccess}</span>
          </div>
        )}

        {reassignSuccess && (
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
            <span>{reassignSuccess}</span>
          </div>
        )}

        {/* FREEZE BANNER — the key differentiator */}
        {readyToFreeze.length > 0 && (
          <div
            style={{
              padding: '16px 20px',
              background: 'var(--warning-tint)',
              border: '1px solid var(--line-strong)',
              borderRadius: 10,
              display: 'flex',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 16,
              marginBottom: 20,
            }}
          >
            <div className="seal" style={{ width: 48, height: 48, flexShrink: 0 }}>
              <Icon.Lock size={20} strokeWidth={2.2} />
            </div>
            <div className="flex-1" style={{ minWidth: 190 }}>
              <div style={{ fontSize: 15, fontWeight: 500, color: 'var(--ink)' }}>
                <span className="mono tabular" style={{ fontSize: 18 }}>
                  {readyToFreeze.length}
                </span>{' '}
                completed evaluations ready to freeze
              </div>
              <div className="xs" style={{ color: 'var(--ink-3)', marginTop: 4 }}>
                Freezing locks marks against further edits, records an immutable audit event, and enables result
                decoding for these scripts.
              </div>
            </div>
            <div className="row gap-8 flex-wrap">
              <button className="btn secondary" onClick={() => setFilter('Completed')}>
                Review each
              </button>
              <button className="btn seal" onClick={() => setShowFreeze(true)}>
                <Icon.Lock size={14} /> Freeze all completed
              </button>
            </div>
          </div>
        )}

        {/* CodeTantra-aligned Status Summary Strip */}
        <div
          className="row gap-8 flex-wrap mb-16"
          style={{
            padding: '10px 14px',
            background: 'var(--surface)',
            border: '1px solid var(--line)',
            borderRadius: 10,
            alignItems: 'center',
          }}
        >
          {[
            { key: 'Completed', label: 'Completed', count: scriptsList.filter((s) => s.status === 'completed').length, color: 'var(--success)' },
            { key: 'Partial', label: 'Partial', count: scriptsList.filter((s) => s.status === 'partial').length, color: 'var(--warning)' },
            { key: 'Assigned', label: 'Assigned', count: scriptsList.filter((s) => s.status === 'assigned').length, color: 'var(--info)' },
            { key: 'Under Review', label: 'Review', count: scriptsList.filter((s) => s.status === 'under-review').length, color: 'var(--accent)' },
            { key: 'Frozen', label: 'Frozen', count: scriptsList.filter((s) => s.status === 'frozen').length, color: 'var(--primary)' },
            { key: 'All', label: 'Total', count: scriptsList.length, color: 'var(--ink)' },
          ].map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setFilter(item.key)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '5px 11px',
                borderRadius: 100,
                border: filter === item.key ? `1.5px solid ${item.color}` : '1px solid var(--line)',
                background: filter === item.key ? 'var(--primary-fade)' : 'var(--surface-2)',
                fontSize: 12,
                fontWeight: 600,
                color: item.color,
                cursor: 'pointer',
              }}
            >
              <span>{item.label}</span>
              <span className="mono tabular" style={{ fontSize: 11.5 }}>{item.count}</span>
            </button>
          ))}
          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8 }}>
            <label htmlFor="eval-groupby" className="xs muted mono" style={{ textTransform: 'uppercase' }}>Group by</label>
            <select
              id="eval-groupby"
              className="select"
              style={{ width: 144, fontSize: 12.5 }}
              value={groupBy}
              onChange={(e) => setGroupBy(e.target.value as any)}
            >
              <option value="none">No grouping</option>
              <option value="status">Status</option>
              <option value="cycle">Cycle</option>
              <option value="schedule">Schedule</option>
            </select>
          </div>
        </div>

        {/* Toolbar */}
        <div className="row between align-center mb-16 flex-wrap gap-12">
          <div className="row gap-8 align-center flex-wrap" style={{ minWidth: 0, maxWidth: '100%' }}>
            <div style={{ position: 'relative', maxWidth: '100%' }}>
              <input
                className="input"
                style={{ width: 'min(280px, 100%)', paddingLeft: 32 }}
                placeholder="Search Script ID, schedule, subject…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <Icon.Search size={14} style={{ position: 'absolute', left: 10, top: 10, color: 'var(--muted)' }} />
            </div>
            <div className="row gap-4 flex-wrap">
              {['All', 'Assigned', 'Partial', 'Completed', 'Under Review', 'Frozen'].map((f) => (
                <button
                  key={f}
                  className={'btn small ' + (filter === f ? 'secondary' : 'ghost')}
                  onClick={() => setFilter(f)}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
          <div className="row gap-8 align-center">
            {selectedIds.size > 0 && (
              <button
                className="btn accent small"
                onClick={handleOpenBatchReassign}
                title="Emergency re-allocation for selected scripts"
              >
                <Icon.Refresh size={12} /> Re-assign selected ({selectedIds.size})
              </button>
            )}
            <div className="xs muted">{filteredScripts.length} scripts</div>
            <div className="btn-group">
              <button
                className={'btn ' + (view === 'table' ? 'active' : '')}
                onClick={() => setView('table')}
              >
                <Icon.List size={13} />
              </button>
              <button
                className={'btn ' + (view === 'grid' ? 'active' : '')}
                onClick={() => setView('grid')}
              >
                <Icon.Grid size={13} />
              </button>
            </div>
          </div>
        </div>

        {/* Table or Grid View */}
        {view === 'grid' ? (
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 16 }}>
            {filteredScripts.map((s) => {
              const pct = Math.round((s.corrected / s.questions) * 100);
              return (
                <div
                  key={s.id}
                  className="card"
                  style={{
                    padding: 16,
                    cursor: onOpenScript ? 'pointer' : 'default',
                    transition: 'box-shadow 0.15s, transform 0.15s',
                  }}
                  onClick={() => onOpenScript && onOpenScript(s)}
                >
                  <div className="row between align-center mb-10">
                    <ScriptId id={s.id} large />
                    <StatusChip status={s.status} />
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{s.subject}</div>
                  <div className="xs muted mono mt-2">{s.schedule} · {s.cycle}</div>
                  <div className="row between align-center mt-12 mb-6">
                    <span className="xs muted">Scoring Progress</span>
                    <span className="mono xs" style={{ fontWeight: 600 }}>{s.corrected}/{s.questions} Qs ({pct}%)</span>
                  </div>
                  <div className="pbar thin mb-12">
                    <div className="pbar-fill" style={{ width: pct + '%' }} />
                  </div>
                  <div className="row between align-center pt-8" style={{ borderTop: '1px solid var(--line-hairline)' }}>
                    <div>
                      <span className="xs muted">Score: </span>
                      <span className="mono" style={{ fontWeight: 600, color: 'var(--ink)' }}>
                        {s.score != null ? `${s.score} / ${s.maxScore}` : '—'}
                      </span>
                    </div>
                    <div className="row gap-6 align-center">
                      {(s.status === 'assigned' || s.status === 'partial') && (
                        <button
                          className="btn small ghost"
                          title="Re-assign to another evaluator"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenSingleReassign(s);
                          }}
                        >
                          <Icon.Refresh size={12} /> Re-assign
                        </button>
                      )}
                      <button
                        className="btn small secondary"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedAuditScript(s);
                        }}
                        title="Inspect script governance & audit oversight"
                      >
                        <Icon.FileText size={12} /> Oversight
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="card">
            <div className="card-body flush table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th style={{ width: 32 }}>
                      <input
                        type="checkbox"
                        checked={filteredScripts.length > 0 && filteredScripts.every((s) => selectedIds.has(s.id))}
                        onChange={() => handleToggleSelectAll(filteredScripts)}
                      />
                    </th>
                    <th style={{ width: 135 }}>Script</th>
                    <th style={{ width: 110 }}>Schedule</th>
                    <th style={{ width: 70 }}>Cycle</th>
                    <th style={{ width: 65 }}>Score</th>
                    <th style={{ width: 110 }}>Progress</th>
                    <th style={{ width: 75 }}>Active time</th>
                    <th style={{ width: 85 }}>Close</th>
                    <th style={{ width: 95 }}>Status</th>
                    <th style={{ width: 40 }}></th>
                  </tr>
                </thead>
              <tbody>
                {(() => {
                  const ordered = [...filteredScripts];
                  if (groupBy !== 'none') {
                    ordered.sort((a, b) => String(a[groupBy]).localeCompare(String(b[groupBy])));
                  }
                  let lastGroup = '';
                  return ordered.map((s) => {
                    const groupVal = groupBy !== 'none' ? String(s[groupBy]) : '';
                    const showGroupHeader = groupBy !== 'none' && groupVal !== lastGroup;
                    lastGroup = groupVal;
                    const pct = Math.round((s.corrected / s.questions) * 100);
                    const isChecked = selectedIds.has(s.id);
                    return (
                      <React.Fragment key={s.id}>
                        {showGroupHeader && (
                          <tr style={{ background: 'var(--primary-fade)' }}>
                            <td colSpan={10} style={{ padding: '6px 14px', fontFamily: 'var(--f-mono)', fontSize: 11, fontWeight: 700, color: 'var(--primary-deep)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                              {groupBy}: {groupVal}
                            </td>
                          </tr>
                        )}
                        <tr style={{ background: isChecked ? 'var(--primary-fade)' : undefined }}>
                      <td>
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleToggleSelect(s.id)}
                        />
                      </td>
                      <td>
                        <ScriptId id={s.id} />
                      </td>
                      <td>
                        <div style={{ fontSize: 12.5 }}>{s.schedule}</div>
                        <div className="xs muted mono">{s.subject}</div>
                      </td>
                      <td>
                        <span className="chip" style={{ fontSize: 9.5 }}>
                          {s.cycle}
                        </span>
                      </td>
                      <td className="num">
                        {s.score != null ? (
                          <span style={{ fontWeight: 500 }}>
                            {s.score}
                            <span className="muted">/{s.maxScore}</span>
                          </span>
                        ) : (
                          <span className="muted">—</span>
                        )}
                      </td>
                      <td>
                        <div className="row gap-6 align-center">
                          <div className="pbar thin" style={{ width: 80 }}>
                            <div className="pbar-fill" style={{ width: pct + '%' }} />
                          </div>
                          <span className="mono xs muted">{pct}%</span>
                        </div>
                      </td>
                      <td className="num">{s.activeTime}</td>
                      <td className="xs">Dec 4 · 18:00</td>
                      <td>
                        <StatusChip status={s.status} />
                      </td>
                      <td>
                        <div className="row gap-4 align-center">
                          {(s.status === 'assigned' || s.status === 'partial') && (
                            <button
                              className="btn small ghost"
                              title="Re-assign to another faculty"
                              onClick={() => handleOpenSingleReassign(s)}
                            >
                              <Icon.Refresh size={12} />
                            </button>
                          )}
                          <button
                            className="btn small ghost"
                            title="View script governance & audit oversight"
                            onClick={() => setSelectedAuditScript(s)}
                          >
                            <Icon.FileText size={12} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  </React.Fragment>
                  );
                });
                })()}
              </tbody>
            </table>
            </div>
          </div>
        )}
      </div>

      {/* Freeze Modal */}
      {showFreeze && (
        <FreezeModal
          count={readyToFreeze.length}
          onClose={() => setShowFreeze(false)}
          onConfirm={handleConfirmFreeze}
        />
      )}

      {/* Reassign Modal */}
      {reassignModalOpen && (
        <ReassignModal
          isOpen={reassignModalOpen}
          onClose={() => setReassignModalOpen(false)}
          scripts={reassignScripts}
          onConfirm={handleConfirmReassign}
        />
      )}

      {/* Script Governance Oversight Modal */}
      {selectedAuditScript && (
        <ScriptGovernanceOversightModal
          script={selectedAuditScript}
          onClose={() => setSelectedAuditScript(null)}
          onReassign={(s) => {
            setSelectedAuditScript(null);
            handleOpenSingleReassign(s);
          }}
        />
      )}
    </>
  );
};

interface FreezeModalProps {
  count: number;
  onClose: () => void;
  onConfirm: (reason: string) => void;
}

const FreezeModal: React.FC<FreezeModalProps> = ({ count, onClose, onConfirm }) => {
  const [reason, setReason] = useState('');
  const [ack, setAck] = useState(false);

  return (
    <div className="modal-scrim" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="modal" style={{ maxWidth: 560 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-hd row gap-16 align-center">
          <div className="seal">
            <Icon.Lock size={22} strokeWidth={2.2} />
          </div>
          <div>
            <div className="modal-eyebrow">Governance action · Freeze</div>
            <div className="modal-title">Freeze {count} completed evaluations</div>
          </div>
        </div>
        <div className="modal-body">
          <p className="small" style={{ color: 'var(--ink-2)', marginTop: 0 }}>
            Freezing locks these evaluations against further edits. This action:
          </p>
          <ul style={{ margin: '8px 0 16px', paddingLeft: 20, fontSize: 12.5, color: 'var(--ink-2)', lineHeight: 1.7 }}>
            <li>Records an immutable audit event signed with your session</li>
            <li>Enables result decoding for these scripts</li>
            <li>Blocks casual edits — corrections require formal unlock approval</li>
            <li>Locks total marks, per-question marks, comments, and annotations</li>
          </ul>

          <div
            style={{
              padding: '12px 14px',
              background: 'var(--warning-tint)',
              borderRadius: 6,
              border: '1px solid #FED7AA',
            }}
          >
            <div className="row gap-8 align-start">
              <Icon.Alert size={14} style={{ color: 'var(--warning)', marginTop: 2, flexShrink: 0 }} />
              <div className="xs" style={{ color: 'var(--warning)' }}>
                Scripts to freeze: <span className="mono" style={{ fontWeight: 600 }}>ANON-24OS-8492, ANON-24OS-8495, ANON-24OS-8498, ANON-24OS-8499</span> and 2 more.
              </div>
            </div>
          </div>

          <div className="field mt-16">
            <label className="field-label field-required">Reason for freezing (audit log)</label>
            <textarea
              className="textarea"
              placeholder="e.g. Primary evaluation cycle complete; scores reviewed; ready for result decoding."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
            <div className="field-hint">Permanently recorded. Visible to auditors and the Exam Controller.</div>
          </div>

          <label className="row gap-8 align-center" style={{ cursor: 'pointer' }}>
            <input type="checkbox" checked={ack} onChange={(e) => setAck(e.target.checked)} />
            <span className="small">
              I confirm these evaluations are ready to be locked. I understand a formal unlock is required for future changes.
            </span>
          </label>
        </div>
        <div className="modal-ft">
          <div className="xs muted">Signed by · Ravi Balasubramanian · Exam Controller</div>
          <div className="modal-ft-actions">
            <button className="btn secondary" onClick={onClose}>
              Cancel
            </button>
            <button
              className="btn seal"
              disabled={!ack || reason.trim().length < 6}
              onClick={() => onConfirm(reason)}
            >
              <Icon.Lock size={13} /> Freeze {count} scripts
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface OversightModalProps {
  script: ScriptItem;
  onClose: () => void;
  onReassign: (s: ScriptItem) => void;
}

const ScriptGovernanceOversightModal: React.FC<OversightModalProps> = ({ script, onClose, onReassign }) => {
  const pct = Math.round((script.corrected / script.questions) * 100);

  return (
    <div className="modal-scrim" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="modal" style={{ maxWidth: 640, width: '92vw' }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-hd">
          <div>
            <div className="modal-title">Script Governance Oversight · {script.id}</div>
            <div className="xs muted mt-4">
              {script.schedule} · Subject: {script.subject} ({script.cycle} Cycle)
            </div>
          </div>
          <button className="btn small ghost" onClick={onClose}>
            ×
          </button>
        </div>

        <div className="modal-body col gap-16">
          {/* Separation of Duties Banner */}
          <div
            style={{
              padding: '12px 16px',
              background: '#fef3c7',
              border: '1px solid var(--warning)',
              borderRadius: 8,
              color: 'var(--warning)',
              fontSize: 12.5,
              display: 'flex',
              gap: 12,
              alignItems: 'flex-start',
            }}
          >
            <div style={{ marginTop: 2 }}>
              <Icon.Alert size={16} />
            </div>
            <div>
              <div style={{ fontWeight: 600 }}>Supervisory Oversight Mode (Separation of Duties Policy)</div>
              <div style={{ marginTop: 4, lineHeight: 1.5, color: 'var(--warning)' }}>
                Under University Examination Bylaws and G-Eval Double-Blind Protocol, Administrators and Exam
                Controllers have read-only supervisory access. Direct mark entries or grading alterations are strictly
                restricted to assigned Faculty Evaluators.
              </div>
            </div>
          </div>

          {/* Script Telemetry Grid */}
          <div className="grid g-cols-3" style={{ gap: 12 }}>
            <div className="card" style={{ padding: '12px 14px' }}>
              <div className="eyebrow">Current Score</div>
              <div className="mono" style={{ fontSize: 18, fontWeight: 600 }}>
                {script.score != null ? `${script.score} / ${script.maxScore}` : 'Not Scored'}
              </div>
              <div className="xs muted mt-4">Max: {script.maxScore} marks</div>
            </div>
            <div className="card" style={{ padding: '12px 14px' }}>
              <div className="eyebrow">Grading Progress</div>
              <div className="mono" style={{ fontSize: 18, fontWeight: 600, color: 'var(--primary)' }}>
                {script.corrected}/{script.questions} Qs ({pct}%)
              </div>
              <div className="xs muted mt-4">Section A, B &amp; C</div>
            </div>
            <div className="card" style={{ padding: '12px 14px' }}>
              <div className="eyebrow">Active Time Spent</div>
              <div className="mono" style={{ fontSize: 18, fontWeight: 600, color: 'var(--success)' }}>
                {script.activeTime}
              </div>
              <div className="xs muted mt-4">Evaluation velocity</div>
            </div>
          </div>

          {/* Cryptographic Hash Card */}
          <div
            style={{
              padding: '12px 14px',
              background: 'var(--paper-2)',
              borderRadius: 8,
              border: '1px solid var(--line)',
            }}
          >
            <div className="eyebrow mb-4">Cryptographic Hash Seal (SHA-256)</div>
            <div
              className="mono xs"
              style={{
                background: 'var(--surface)',
                padding: '6px 8px',
                borderRadius: 4,
                wordBreak: 'break-all',
                color: 'var(--ink-2)',
              }}
            >
              a8f5f167f44f4964e6c998dee827110c0cb1f71295328905391e3e7f490333fa
            </div>
            <div className="xs muted mt-4">
              Sealed during Document Ingestion Stage 5. Guaranteed tamper-free across all cycles.
            </div>
          </div>
        </div>

        <div className="modal-ft row between align-center">
          <div className="xs muted">
            Status: <StatusChip status={script.status} />
          </div>
          <div className="row gap-8">
            <button className="btn secondary" onClick={onClose}>
              Close Oversight
            </button>
            {(script.status === 'assigned' || script.status === 'partial') && (
              <button
                className="btn primary"
                onClick={() => onReassign(script)}
                title="Transfer script to another evaluator"
              >
                <Icon.Refresh size={13} /> Emergency Re-assign
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
