// All-Evaluations Admin Console + Freeze Workflow

const AllEvaluations = ({ onNav }) => {
  const [view, setView] = React.useState('table');
  const [showFreeze, setShowFreeze] = React.useState(false);
  const [selected, setSelected] = React.useState(new Set());

  const readyToFreeze = SCRIPTS.filter(s => s.status === 'completed');
  const totalCount = SCRIPTS.length;

  return (
    <>
      <div className="page-hd">
        <div className="page-eyebrow">All Evaluations · Nov 2025</div>
        <div className="page-hd-row">
          <div>
            <h1 className="page-title">Evaluation console</h1>
            <div className="page-sub">Complete operational view across all schedules, cycles, and cohorts. Scripts remain anonymous.</div>
          </div>
          <div className="row gap-8">
            <button className="btn secondary"><Icon.Download size={14}/> Export</button>
            <button className="btn secondary"><Icon.Filter size={14}/> Saved filters</button>
          </div>
        </div>
      </div>

      <div className="pad-lg">
        {/* FREEZE BANNER — the key differentiator */}
        {readyToFreeze.length > 0 && (
          <div style={{
            padding: '16px 20px',
            background: 'linear-gradient(90deg, #FFFBEB, #FFF7ED)',
            border: '1px solid #FED7AA',
            borderRadius: 10,
            display: 'flex',
            alignItems: 'center',
            gap: 20,
            marginBottom: 20,
          }}>
            <div className="seal" style={{width:48, height:48, fontSize:18}}>§</div>
            <div className="flex-1">
              <div style={{fontSize:15, fontWeight:500, color:'#7c2d12'}}>
                <span className="mono tabular" style={{fontSize:18}}>{readyToFreeze.length}</span> completed evaluations ready to freeze
              </div>
              <div className="xs" style={{color:'#9a3412', marginTop:4}}>
                Freezing locks marks against further edits, records an immutable audit event, and enables result decoding for these scripts.
              </div>
            </div>
            <div className="row gap-8">
              <button className="btn secondary">Review each</button>
              <button className="btn seal" onClick={() => setShowFreeze(true)}>
                <Icon.Lock size={14}/> Freeze all completed
              </button>
            </div>
          </div>
        )}

        {/* Toolbar */}
        <div className="row between align-center mb-16 flex-wrap gap-12">
          <div className="row gap-8 align-center">
            <div style={{position:'relative'}}>
              <input className="input" style={{width: 280, paddingLeft: 32}} placeholder="Search Script ID, schedule, subject…"/>
              <Icon.Search size={14} style={{position:'absolute', left: 10, top: 10, color:'var(--muted)'}}/>
            </div>
            <div className="row gap-4">
              {['All', 'Assigned', 'Partial', 'Completed', 'Under Review', 'Frozen'].map((f, i) => (
                <button key={f} className={'btn small ' + (i === 0 ? 'secondary' : 'ghost')}>{f}</button>
              ))}
            </div>
          </div>
          <div className="row gap-6 align-center">
            <div className="xs muted">{totalCount} scripts</div>
            <div className="btn-group">
              <button className={'btn ' + (view === 'table' ? 'active' : '')} onClick={() => setView('table')}><Icon.List size={13}/></button>
              <button className={'btn ' + (view === 'grid' ? 'active' : '')} onClick={() => setView('grid')}><Icon.Grid size={13}/></button>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="card">
          <table className="table">
            <thead>
              <tr>
                <th style={{width:32}}><input type="checkbox"/></th>
                <th>Script</th>
                <th>Schedule</th>
                <th>Cycle</th>
                <th>Score</th>
                <th style={{width:140}}>Progress</th>
                <th>Active time</th>
                <th>Close</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {SCRIPTS.map(s => {
                const pct = Math.round((s.corrected / s.questions) * 100);
                return (
                  <tr key={s.id}>
                    <td><input type="checkbox"/></td>
                    <td><ScriptId id={s.id}/></td>
                    <td>
                      <div style={{fontSize:12.5}}>{s.schedule}</div>
                      <div className="xs muted mono">{s.subject}</div>
                    </td>
                    <td><span className="chip" style={{fontSize:9.5}}>{s.cycle}</span></td>
                    <td className="num">
                      {s.score != null ? (
                        <span style={{fontWeight:500}}>{s.score}<span className="muted">/{s.maxScore}</span></span>
                      ) : <span className="muted">—</span>}
                    </td>
                    <td>
                      <div className="row gap-6 align-center">
                        <div className="pbar thin" style={{width:80}}>
                          <div className="pbar-fill" style={{width: pct + '%'}}/>
                        </div>
                        <span className="mono xs muted">{pct}%</span>
                      </div>
                    </td>
                    <td className="num">{s.activeTime}</td>
                    <td className="xs">Dec 4 · 18:00</td>
                    <td><StatusChip status={s.status}/></td>
                    <td>
                      <button className="btn small ghost"><Icon.ArrowRight size={12}/></button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Freeze Modal */}
      {showFreeze && <FreezeModal count={readyToFreeze.length} onClose={() => setShowFreeze(false)} onConfirm={() => setShowFreeze(false)}/>}
    </>
  );
};

const FreezeModal = ({ count, onClose, onConfirm }) => {
  const [reason, setReason] = React.useState('');
  const [ack, setAck] = React.useState(false);
  return (
    <div className="modal-scrim" onClick={onClose}>
      <div className="modal" style={{maxWidth: 560}} onClick={e => e.stopPropagation()}>
        <div className="modal-hd row gap-16 align-center">
          <div className="seal">§</div>
          <div>
            <div className="modal-eyebrow">Governance action · Freeze</div>
            <div className="modal-title">Freeze {count} completed evaluations</div>
          </div>
        </div>
        <div className="modal-body">
          <p className="small" style={{color:'var(--ink-2)', marginTop:0}}>
            Freezing locks these evaluations against further edits. This action:
          </p>
          <ul style={{margin:'8px 0 16px', paddingLeft:20, fontSize:12.5, color:'var(--ink-2)', lineHeight:1.7}}>
            <li>Records an immutable audit event signed with your session</li>
            <li>Enables result decoding for these scripts</li>
            <li>Blocks casual edits — corrections require formal unlock approval</li>
            <li>Locks total marks, per-question marks, comments, and annotations</li>
          </ul>

          <div style={{
            padding:'12px 14px',
            background:'var(--warning-tint)',
            borderRadius:6,
            border:'1px solid #FED7AA',
          }}>
            <div className="row gap-8 align-start">
              <Icon.Alert size={14} style={{color:'var(--warning)', marginTop:2, flexShrink:0}}/>
              <div className="xs" style={{color:'#7c2d12'}}>
                Scripts to freeze: <span className="mono" style={{fontWeight:600}}>ANON-24OS-8492, ANON-24OS-8495, ANON-24OS-8498, ANON-24OS-8499</span> and 2 more.
              </div>
            </div>
          </div>

          <div className="field mt-16">
            <label className="field-label field-required">Reason for freezing (audit log)</label>
            <textarea className="textarea"
                      placeholder="e.g. Primary evaluation cycle complete; scores reviewed; ready for result decoding."
                      value={reason}
                      onChange={e => setReason(e.target.value)}/>
            <div className="field-hint">Permanently recorded. Visible to auditors and the Exam Controller.</div>
          </div>

          <label className="row gap-8 align-center" style={{cursor:'pointer'}}>
            <input type="checkbox" checked={ack} onChange={e => setAck(e.target.checked)}/>
            <span className="small">I confirm these evaluations are ready to be locked. I understand a formal unlock is required for future changes.</span>
          </label>
        </div>
        <div className="modal-ft">
          <div className="xs muted">Signed by · Ravi Balasubramanian · Exam Controller</div>
          <div className="modal-ft-actions">
            <button className="btn secondary" onClick={onClose}>Cancel</button>
            <button className="btn seal"
                    disabled={!ack || reason.trim().length < 6}
                    onClick={onConfirm}>
              <Icon.Lock size={13}/> Freeze {count} scripts
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

Object.assign(window, { AllEvaluations });
