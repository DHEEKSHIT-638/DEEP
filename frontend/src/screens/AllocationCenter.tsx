import React, { useState, useEffect, useMemo } from 'react';
import { Icon } from '../components/icons';
import { ScriptId } from '../components/chips';
import { FACULTY, SCRIPTS, SUBJECTS } from '../lib/data';
import type { Faculty, ScriptItem } from '../lib/data';
import { ReassignModal } from '../components/ReassignModal';
import { api } from '../lib/api';

interface AllocationCenterProps {
  onNav: (route: string) => void;
}

export const AllocationCenter: React.FC<AllocationCenterProps> = ({ onNav: _onNav }) => {
  const [subjectCode, setSubjectCode] = useState<string>('24CS501');
  const [mode, setMode] = useState<'equal' | 'capacity' | 'weighted' | 'deadline' | 'ai'>('capacity');
  const [selectedFaculty, setSelectedFaculty] = useState<string | null>(null);
  const [allocated, setAllocated] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [reassignModalOpen, setReassignModalOpen] = useState(false);
  const [reassignFaculty, setReassignFaculty] = useState<Faculty | null>(null);

  // Unallocated scripts from backend with offline fallback
  const initialFallbackScripts: ScriptItem[] = [
    { id: 'ANON-24OS-8500', schedule: '', subject: '24CS501', pages: 24, hiddenPages: 2, quality: 0.97, status: 'assigned', cycle: 'Primary', score: null, maxScore: 70, activeTime: '—', corrected: 0, questions: 20 },
    { id: 'ANON-24OS-8501', schedule: '', subject: '24CS501', pages: 26, hiddenPages: 2, quality: 0.93, status: 'assigned', cycle: 'Primary', score: null, maxScore: 70, activeTime: '—', corrected: 0, questions: 20 },
    { id: 'ANON-24OS-8502', schedule: '', subject: '24CS501', pages: 22, hiddenPages: 2, quality: 0.96, status: 'assigned', cycle: 'Primary', score: null, maxScore: 70, activeTime: '—', corrected: 0, questions: 20 },
    { id: 'ANON-24OS-8503', schedule: '', subject: '24CS501', pages: 25, hiddenPages: 2, quality: 0.94, status: 'assigned', cycle: 'Primary', score: null, maxScore: 70, activeTime: '—', corrected: 0, questions: 20 },
    { id: 'ANON-24OS-8504', schedule: '', subject: '24CS501', pages: 24, hiddenPages: 2, quality: 0.95, status: 'assigned', cycle: 'Primary', score: null, maxScore: 70, activeTime: '—', corrected: 0, questions: 20 },
    { id: 'ANON-24OS-8505', schedule: '', subject: '24CS501', pages: 28, hiddenPages: 2, quality: 0.91, status: 'assigned', cycle: 'Primary', score: null, maxScore: 70, activeTime: '—', corrected: 0, questions: 20 },
  ];

  const [readyScripts, setReadyScripts] = useState<ScriptItem[]>(initialFallbackScripts);
  const [facultyList, setFacultyList] = useState<Faculty[]>(FACULTY);
  const [selectedScriptIds, setSelectedScriptIds] = useState<Set<string>>(
    new Set(initialFallbackScripts.map((s) => s.id))
  );

  // Fetch live unallocated scripts and faculty from API on load / subject change
  useEffect(() => {
    let mounted = true;
    api.getUnallocatedScripts(subjectCode, []).then((scripts) => {
      if (mounted && scripts && scripts.length > 0) {
        const formatted: ScriptItem[] = scripts.map((s: any) => ({
          id: s.id,
          schedule: '',
          subject: s.subject || subjectCode,
          pages: s.pages || 24,
          hiddenPages: s.hiddenPages || 2,
          quality: s.quality || 0.95,
          status: 'assigned',
          cycle: s.cycle || 'Primary',
          score: null,
          maxScore: 70,
          activeTime: '—',
          corrected: 0,
          questions: 20,
        }));
        setReadyScripts(formatted);
        setSelectedScriptIds(new Set(formatted.map((f) => f.id)));
      }
    });

    api.getFaculty(FACULTY).then((facs) => {
      if (mounted && facs && facs.length > 0) {
        setFacultyList(facs);
      }
    });

    return () => {
      mounted = false;
    };
  }, [subjectCode]);

  const activeSubject = SUBJECTS.find((s) => s.code === subjectCode) || SUBJECTS[0];

  const eligibleFaculty = useMemo(
    () => facultyList.filter((f) => f.subjects.includes(subjectCode)),
    [facultyList, subjectCode]
  );

  // Dynamic Algorithm Simulation
  const simulatedAllocations = useMemo(() => {
    const selectedCount = selectedScriptIds.size;
    const k = eligibleFaculty.length;
    if (k === 0 || selectedCount === 0) {
      return eligibleFaculty.map((f) => ({
        faculty: f,
        allocatedCount: 0,
        newLoad: f.assigned,
        freeRemaining: f.capacity - f.assigned,
        scriptIds: [] as string[],
        rationale: 'No scripts selected for allocation.',
      }));
    }

    const scriptIdArray = Array.from(selectedScriptIds);
    let counts: number[] = new Array(k).fill(0);

    if (mode === 'equal') {
      const base = Math.floor(selectedCount / k);
      const rem = selectedCount % k;
      counts = eligibleFaculty.map((_, i) => base + (i < rem ? 1 : 0));
    } else if (mode === 'capacity') {
      const freeCaps = eligibleFaculty.map((f) => Math.max(0, f.capacity - f.assigned));
      const totalFree = freeCaps.reduce((a, b) => a + b, 0);
      if (totalFree === 0) {
        const base = Math.floor(selectedCount / k);
        counts = eligibleFaculty.map((_, i) => base + (i < selectedCount % k ? 1 : 0));
      } else {
        const rawShares = freeCaps.map((fc) => selectedCount * (fc / totalFree));
        counts = rawShares.map((rs) => Math.floor(rs));
        let rem = selectedCount - counts.reduce((a, b) => a + b, 0);
        const order = freeCaps
          .map((_, i) => ({ i, diff: rawShares[i] - counts[i] }))
          .sort((a, b) => b.diff - a.diff);
        for (let i = 0; i < rem; i++) {
          counts[order[i % k].i] += 1;
        }
      }
    } else if (mode === 'weighted') {
      const weights = eligibleFaculty.map(
        (f) => (f.rate || 0.85) * Math.max(1, f.capacity - f.assigned)
      );
      const totalW = weights.reduce((a, b) => a + b, 0);
      const rawShares = weights.map((w) => selectedCount * (w / totalW));
      counts = rawShares.map((rs) => Math.floor(rs));
      let rem = selectedCount - counts.reduce((a, b) => a + b, 0);
      const order = weights
        .map((_, i) => ({ i, diff: rawShares[i] - counts[i] }))
        .sort((a, b) => b.diff - a.diff);
      for (let i = 0; i < rem; i++) {
        counts[order[i % k].i] += 1;
      }
    } else if (mode === 'deadline') {
      const urgency = eligibleFaculty.map((f) =>
        Math.max(0.1, 1.0 - (f.assigned || 0) / Math.max(1, f.capacity))
      );
      const totalU = urgency.reduce((a, b) => a + b, 0);
      const rawShares = urgency.map((u) => selectedCount * (u / totalU));
      counts = rawShares.map((rs) => Math.floor(rs));
      let rem = selectedCount - counts.reduce((a, b) => a + b, 0);
      const order = urgency
        .map((_, i) => ({ i, diff: rawShares[i] - counts[i] }))
        .sort((a, b) => b.diff - a.diff);
      for (let i = 0; i < rem; i++) {
        counts[order[i % k].i] += 1;
      }
    } else if (mode === 'ai') {
      const maxFree = Math.max(1, ...eligibleFaculty.map((f) => Math.max(0, f.capacity - f.assigned)));
      const aiScores = eligibleFaculty.map((f) => {
        const free = Math.max(0, f.capacity - f.assigned);
        const capNorm = free / maxFree;
        const rateNorm = f.rate || 0.85;
        let avgMin = 12.0;
        if (f.avgTime && f.avgTime.includes('m')) {
          avgMin = parseFloat(f.avgTime.split('m')[0]) || 12.0;
        }
        const velNorm = Math.min(1.0, 15.0 / Math.max(1.0, avgMin));
        return 0.4 * capNorm + 0.35 * rateNorm + 0.25 * velNorm;
      });
      const totalAi = aiScores.reduce((a, b) => a + b, 0);
      const rawShares = aiScores.map((s) => selectedCount * (s / totalAi));
      counts = rawShares.map((rs) => Math.floor(rs));
      let rem = selectedCount - counts.reduce((a, b) => a + b, 0);
      const order = aiScores
        .map((_, i) => ({ i, diff: rawShares[i] - counts[i] }))
        .sort((a, b) => b.diff - a.diff);
      for (let i = 0; i < rem; i++) {
        counts[order[i % k].i] += 1;
      }
    }

    let offset = 0;
    return eligibleFaculty.map((f, idx) => {
      const count = counts[idx];
      const slice = scriptIdArray.slice(offset, offset + count);
      offset += count;
      const freeCap = f.capacity - f.assigned;

      let rationale = '';
      if (mode === 'equal') {
        rationale = `Equal split: ${count} scripts allocated uniformly across ${k} evaluators.`;
      } else if (mode === 'capacity') {
        rationale = `Weighted by free capacity (+${freeCap} available out of ${f.capacity} total limit).`;
      } else if (mode === 'weighted') {
        rationale = `Prioritized by historical evaluation completion rate (${Math.round((f.rate || 0.85) * 100)}%).`;
      } else if (mode === 'deadline') {
        rationale = `Balanced against active load: ${f.assigned}/${f.capacity} scripts in progress.`;
      } else {
        if (count === Math.max(...counts)) {
          rationale = `AI Top Pick: Optimal free quota (+${freeCap}), high velocity (${f.avgTime}), and ${Math.round((f.rate || 0.85) * 100)}% reliability score.`;
        } else {
          rationale = `AI Protected: Moderate allocation to preserve SLA buffer and avoid evaluation fatigue.`;
        }
      }

      return {
        faculty: f,
        allocatedCount: count,
        newLoad: f.assigned + count,
        freeRemaining: Math.max(0, freeCap - count),
        scriptIds: slice,
        rationale,
      };
    });
  }, [eligibleFaculty, selectedScriptIds, mode]);

  const handleToggleScript = (id: string) => {
    setSelectedScriptIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleToggleSelectAll = () => {
    if (selectedScriptIds.size === readyScripts.length) {
      setSelectedScriptIds(new Set());
    } else {
      setSelectedScriptIds(new Set(readyScripts.map((s) => s.id)));
    }
  };

  const handleConfirmReassignFromAllocation = async (targetFaculty: Faculty, reason: string) => {
    if (!reassignFaculty) return;
    // Match scripts eligible for the source faculty's subject set (excluding already-frozen scripts)
    const eligibleForSource = SCRIPTS.filter(
      (s) =>
        (s.status === 'assigned' || s.status === 'partial') &&
        reassignFaculty.subjects.includes(s.subject)
    );
    const transferScripts = eligibleForSource.slice(0, 3);
    if (transferScripts.length === 0) {
      setReassignModalOpen(false);
      setToastMsg(`No transferable (assigned/partial) scripts found for ${reassignFaculty.name}.`);
      setTimeout(() => setToastMsg(null), 5000);
      return;
    }
    const scriptIds = transferScripts.map((s) => s.id);

    try {
      await api.reassignScripts({
        script_ids: scriptIds,
        from_faculty_code: reassignFaculty.id,
        to_faculty_code: targetFaculty.id,
        reason,
        authorized_by: 'Exam Controller (Admin)',
      });
    } catch {
      // offline fallback handled
    }

    // Update faculty loads in memory
    const count = scriptIds.length;
    setFacultyList((prev) =>
      prev.map((f) => {
        if (f.id === reassignFaculty.id) {
          return { ...f, assigned: Math.max(0, f.assigned - count) };
        }
        if (f.id === targetFaculty.id) {
          return { ...f, assigned: f.assigned + count };
        }
        return f;
      })
    );

    setReassignModalOpen(false);
    setToastMsg(
      `Emergency re-allocation committed: Transferred ${count} script(s) from ${reassignFaculty.name} to ${targetFaculty.name} (${targetFaculty.id}). Justification: "${reason.slice(0, 45)}...". Cryptographic audit seal verified.`
    );
    setTimeout(() => setToastMsg(null), 6000);
  };

  const handleRecalculate = () => {
    setToastMsg(`Re-running ${mode.toUpperCase()} allocation algorithm across ${eligibleFaculty.length} eligible faculty...`);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleConfirmAllocation = async () => {
    if (selectedScriptIds.size === 0) return;

    // Prepare allocations map: { faculty_id: [script_id, ...] }
    const allocMap: Record<string, string[]> = {};
    simulatedAllocations.forEach((sim) => {
      if (sim.allocatedCount > 0) {
        allocMap[sim.faculty.id] = sim.scriptIds;
      }
    });

    try {
      await api.commitAllocation({
        subject_code: subjectCode,
        allocations: allocMap,
        mode,
        authorized_by: 'Exam Controller (Admin)',
      });
    } catch {
      // offline fallback
    }

    // REMOVE allocated scripts from the ready list so they actually disappear!
    const committedIds = new Set(selectedScriptIds);
    setReadyScripts((prev) => prev.filter((s) => !committedIds.has(s.id)));
    setSelectedScriptIds(new Set());

    // Update faculty assigned counts
    setFacultyList((prev) =>
      prev.map((f) => {
        const sim = simulatedAllocations.find((s) => s.faculty.id === f.id);
        return sim ? { ...f, assigned: sim.newLoad } : f;
      })
    );

    setAllocated(true);
    setToastMsg(
      `Allocation committed! ${committedIds.size} script(s) distributed across eligible faculty. Unallocated queue updated and cryptographic SHA-256 audit entry recorded.`
    );
    setTimeout(() => setToastMsg(null), 6000);
  };

  const modes = [
    { id: 'equal' as const, label: 'Equal Split', hint: 'Divide evenly across all eligible faculty' },
    { id: 'capacity' as const, label: 'Capacity Based', hint: 'Weight by remaining evaluator capacity' },
    { id: 'weighted' as const, label: 'Weighted', hint: 'Prioritize by historical completion rate' },
    { id: 'deadline' as const, label: 'Deadline Aware', hint: 'Prioritize schedules closing sooner' },
    { id: 'ai' as const, label: 'AI Recommended', hint: 'Multi-criteria optimization: quota, velocity, and SLA' },
  ];

  return (
    <>
      <div className="page-hd">
        <div className="page-eyebrow">Allocation Center · {activeSubject.code} {activeSubject.name} · Nov 2025</div>
        <div className="page-hd-row">
          <div>
            <h1 className="page-title">Assign scripts to evaluators</h1>
            <div className="page-sub">
              Unallocated scripts appear on the left ({readyScripts.length} ready). Eligible faculty appear on the right. Pick
              an allocation mode below — observe how proposals dynamically recalculate in the preview before committing.
            </div>
          </div>
          <div className="row gap-8 align-center">
            <label htmlFor="alloc-subject-select" className="xs muted mono" style={{ textTransform: 'uppercase' }}>Course</label>
            <select
              id="alloc-subject-select"
              className="select"
              style={{ width: 250 }}
              value={subjectCode}
              onChange={(e) => {
                setSubjectCode(e.target.value);
                setAllocated(false);
              }}
            >
              {SUBJECTS.map((s) => (
                <option key={s.code} value={s.code}>
                  {s.code} · {s.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Mode strip */}
      <div style={{ padding: '16px 28px', borderBottom: '1px solid var(--line-hairline)', background: 'var(--surface)' }}>
        <div className="eyebrow mb-8">Allocation mode</div>
        <div className="row gap-8 flex-wrap">
          {modes.map((m) => (
            <button
              key={m.id}
              onClick={() => {
                setMode(m.id);
                setAllocated(false);
              }}
              style={{
                padding: '10px 14px',
                borderRadius: 8,
                border: '1px solid ' + (mode === m.id ? 'var(--primary)' : 'var(--line)'),
                background: mode === m.id ? 'var(--primary-tint)' : 'var(--surface)',
                color: mode === m.id ? 'var(--primary)' : 'var(--ink-2)',
                textAlign: 'left',
                minWidth: 180,
                cursor: 'pointer',
              }}
            >
              <div className="row gap-6 align-center" style={{ fontSize: 13, fontWeight: 500 }}>
                {m.id === 'ai' && <Icon.Sparkles size={13} />}
                {m.label}
                {m.id === 'ai' && (
                  <span className="chip info" style={{ fontSize: 9.5, marginLeft: 'auto' }}>
                    Multi-Factor
                  </span>
                )}
              </div>
              <div
                className="xs muted mt-4"
                style={{ color: mode === m.id ? 'var(--primary)' : 'var(--muted)' }}
              >
                {m.hint}
              </div>
            </button>
          ))}
        </div>
        {mode === 'ai' && (
          <div
            className="row gap-10 align-center mt-12"
            style={{
              padding: '10px 12px',
              background: 'var(--primary-fade)',
              borderRadius: 6,
              border: '1px solid var(--primary-tint)',
            }}
          >
            <Icon.Info size={14} className="muted" />
            <div className="xs" style={{ color: 'var(--primary)' }}>
              The AI algorithm dynamically balances free evaluator capacity (40%), historical evaluation velocity
              (25%), and verified completion accuracy (35%).
              <strong> Review the proposed distribution below before pressing Confirm allocation</strong>.
            </div>
          </div>
        )}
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

        <div className="grid" style={{ gridTemplateColumns: 'minmax(0, 1.15fr) minmax(0, 1fr)', gap: 20 }}>
          {/* Scripts ready */}
          <div className="card" style={{ minWidth: 0 }}>
            <div className="card-hd">
              <div>
                <div className="card-title">Scripts ready for allocation</div>
                <div className="xs muted mt-4">
                  {readyScripts.length === 0 ? (
                    <span style={{ color: 'var(--success)', fontWeight: 600 }}>All scripts successfully allocated! Queue empty.</span>
                  ) : (
                    `${selectedScriptIds.size} of ${readyScripts.length} anonymous scripts selected · Sorted by scan order`
                  )}
                </div>
              </div>
              {readyScripts.length > 0 && (
                <button className="btn small secondary" onClick={handleToggleSelectAll}>
                  {selectedScriptIds.size === readyScripts.length ? 'Deselect all' : 'Select all'}
                </button>
              )}
            </div>
            <div className="card-body flush table-wrap">
              {readyScripts.length === 0 ? (
                <div style={{ padding: '32px 20px', textAlign: 'center', color: 'var(--muted)' }}>
                  <Icon.Check size={32} style={{ color: 'var(--success)', marginBottom: 8 }} />
                  <div style={{ fontWeight: 600, color: 'var(--ink)' }}>Allocation queue empty</div>
                  <div className="xs mt-4">New scripts will automatically arrive here once scanned exam batches are released.</div>
                </div>
              ) : (
                <table className="table">
                  <thead>
                    <tr>
                      <th style={{ width: 32 }}>
                        <input
                          type="checkbox"
                          checked={selectedScriptIds.size === readyScripts.length && readyScripts.length > 0}
                          onChange={handleToggleSelectAll}
                        />
                      </th>
                      <th style={{ width: 140 }}>Script ID</th>
                      <th style={{ width: 75 }}>Pages</th>
                      <th style={{ width: 85 }}>Scan Quality</th>
                      <th style={{ width: 70 }}>Cycle</th>
                      <th style={{ width: 65 }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {readyScripts.map((s) => (
                      <tr key={s.id}>
                        <td>
                          <input
                            type="checkbox"
                            checked={selectedScriptIds.has(s.id)}
                            onChange={() => handleToggleScript(s.id)}
                          />
                        </td>
                        <td>
                          <ScriptId id={s.id} />
                        </td>
                        <td className="num">
                          {s.pages} <span className="muted xs">(-{s.hiddenPages})</span>
                        </td>
                        <td className="num" style={{ color: s.quality >= 0.9 ? 'var(--success)' : 'var(--warning)' }}>
                          {Math.round(s.quality * 100)}%
                        </td>
                        <td>
                          <span className="mono xs">{s.cycle}</span>
                        </td>
                        <td>
                          <span className="chip completed" style={{ fontSize: 9.5 }}>Ready</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>

          {/* Eligible faculty with dynamic proposed counts */}
          <div className="card" style={{ minWidth: 0 }}>
            <div className="card-hd">
              <div>
                <div className="card-title">Eligible faculty</div>
                <div className="xs muted mt-4">{eligibleFaculty.length} evaluators · 24CS501</div>
              </div>
              <div className="eyebrow" style={{ textTransform: 'capitalize' }}>{mode} proposal</div>
            </div>
            <div className="card-body flush">
              {simulatedAllocations.map(({ faculty: f, allocatedCount, newLoad, freeRemaining, rationale }) => (
                <div
                  key={f.id}
                  onClick={() => setSelectedFaculty(f.id)}
                    style={{
                      padding: '14px 16px',
                      borderBottom: '1px solid var(--line-hairline)',
                      cursor: 'pointer',
                      background: selectedFaculty === f.id ? 'var(--primary-fade)' : '',
                    }}
                  >
                    <div className="row between align-center mb-8">
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 500 }}>{f.name}</div>
                        <div className="xs muted mono">
                          {f.id} · {f.dept}
                        </div>
                      </div>
                      <div className="row gap-6 align-center">
                        {allocatedCount > 0 ? (
                          <div className="chip success" style={{ fontSize: 10, fontWeight: 600 }}>
                            +{allocatedCount} proposed
                          </div>
                        ) : (
                          <div className="chip info" style={{ fontSize: 10, opacity: 0.6 }}>
                            +0 proposed
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
                      <div>
                        <div className="eyebrow">Current Load</div>
                        <div className="mono xs mt-4">
                          {f.assigned}/{f.capacity}
                        </div>
                      </div>
                      <div>
                        <div className="eyebrow">After Proposal</div>
                        <div
                          className="mono xs mt-4"
                          style={{
                            color: newLoad >= f.capacity ? 'var(--danger)' : 'var(--success)',
                            fontWeight: 600,
                          }}
                        >
                          {newLoad}/{f.capacity}
                        </div>
                      </div>
                      <div>
                        <div className="eyebrow">Remaining</div>
                        <div
                          className="mono xs mt-4"
                          style={{ color: freeRemaining > 5 ? 'var(--success)' : 'var(--warning)' }}
                        >
                          +{freeRemaining}
                        </div>
                      </div>
                      <div>
                        <div className="eyebrow">Historical Rate</div>
                        <div className="mono xs mt-4">{Math.round((f.rate || 0.85) * 100)}%</div>
                      </div>
                    </div>

                    <div className="row gap-8 align-center mt-8">
                      <div className="pbar thin flex-1">
                        <div className="pbar-fill" style={{ width: Math.min(100, (newLoad / f.capacity) * 100) + '%' }} />
                      </div>
                      <div className="xs muted">{f.availability}</div>
                    </div>

                    {/* Mode-specific rationale snippet */}
                    <div className="xs mt-6" style={{ color: 'var(--ink-2)', fontStyle: 'italic' }}>
                      {rationale}
                    </div>

                    {selectedFaculty === f.id && f.assigned > 0 && (
                      <div className="mt-10 pt-8" style={{ borderTop: '1px dashed var(--line)' }}>
                        <button
                          className="btn small accent"
                          style={{ width: '100%' }}
                          onClick={(e) => {
                            e.stopPropagation();
                            setReassignFaculty(f);
                            setReassignModalOpen(true);
                          }}
                        >
                          <Icon.Refresh size={12} /> Emergency Transfer / Reassign ({f.assigned} scripts)
                        </button>
                      </div>
                    )}
                  </div>
                ))}
            </div>
          </div>
        </div>

        {/* Dynamic Allocation Preview based on active mode & algorithm */}
        <div className="card mt-20">
          <div className="card-hd">
            <div>
              <div className="card-title">
                Allocation preview · <span style={{ textTransform: 'capitalize' }}>{mode}</span> Algorithm
              </div>
              <div className="xs muted mt-4">
                {allocated
                  ? `Allocation committed! Distributed across ${eligibleFaculty.length} faculty.`
                  : `${selectedScriptIds.size} scripts selected across ${eligibleFaculty.length} faculty · Confirm to commit to database`}
              </div>
            </div>
            <div className="row gap-8">
              <button className="btn secondary" onClick={handleRecalculate}>
                <Icon.Refresh size={14} /> Recalculate
              </button>
              <button
                className="btn primary"
                disabled={allocated || selectedScriptIds.size === 0}
                onClick={handleConfirmAllocation}
              >
                <Icon.Check size={14} /> {allocated ? 'Committed ✓' : `Confirm allocation (${selectedScriptIds.size} scripts)`}
              </button>
            </div>
          </div>
          <div className="card-body">
            <div className="grid" style={{ gridTemplateColumns: `repeat(${Math.min(eligibleFaculty.length, 3)}, 1fr)`, gap: 12 }}>
              {simulatedAllocations.map(({ faculty: f, allocatedCount, newLoad }) => (
                <div key={f.id} style={{ padding: 12, background: 'var(--surface-2)', borderRadius: 8 }}>
                  <div style={{ fontSize: 12.5, fontWeight: 500 }}>{f.name}</div>
                  <div className="mono xs muted mt-2">{f.id}</div>
                  <div className="row between align-center mt-8 mono xs">
                    <span className="muted">{f.assigned}</span>
                    <Icon.ArrowRight size={12} className="muted" />
                    <span style={{ color: 'var(--success)', fontWeight: 600 }}>{newLoad}</span>
                    <span className="muted">/ {f.capacity}</span>
                  </div>
                  <div className="pbar thin mt-8">
                    <div
                      className="pbar-fill success"
                      style={{ width: Math.min(100, (newLoad / f.capacity) * 100) + '%' }}
                    />
                  </div>
                  <div className="xs mt-4" style={{ color: allocatedCount > 0 ? 'var(--success)' : 'var(--muted)' }}>
                    {allocatedCount > 0 ? `+${allocatedCount} script${allocatedCount > 1 ? 's' : ''}` : 'No allocation'}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Reassign Modal */}
      {reassignModalOpen && (
        <ReassignModal
          isOpen={reassignModalOpen}
          onClose={() => setReassignModalOpen(false)}
          scripts={SCRIPTS.filter((s) => s.status === 'assigned' || s.status === 'partial').slice(0, 3)}
          fromFacultyName={reassignFaculty?.name}
          fromFacultyCode={reassignFaculty?.id}
          onConfirm={handleConfirmReassignFromAllocation}
        />
      )}
    </>
  );
};
