// Allocation Center - two-panel workspace: scripts left, eligible faculty right

const AllocationCenter = ({ onNav }) => {
  const [mode, setMode] = React.useState('capacity');
  const [selectedScripts, setSelectedScripts] = React.useState(['ANON-24OS-8494', 'ANON-24OS-8500', 'ANON-24OS-8501']);
  const [selectedFaculty, setSelectedFaculty] = React.useState(null);

  const readyScripts = SCRIPTS.filter(s => s.status === 'assigned');
  const eligible = FACULTY.filter(f => f.subjects.includes('24CS501'));

  const modes = [
    { id: 'equal', label: 'Equal Split', hint: 'Divide evenly across all eligible faculty' },
    { id: 'capacity', label: 'Capacity Based', hint: 'Weight by remaining evaluator capacity' },
    { id: 'weighted', label: 'Weighted', hint: 'Custom weights per faculty' },
    { id: 'deadline', label: 'Deadline Aware', hint: 'Prioritize schedules closing sooner' },
    { id: 'ai', label: 'AI Recommended', hint: 'Balance capacity, historic velocity, and deadline risk' },
  ];

  return (
    <>
      <div className="page-hd">
        <div className="page-eyebrow">Allocation Center · 24CS501 Operating Systems · Nov 2025</div>
        <div className="page-hd-row">
          <div>
            <h1 className="page-title">Assign scripts to evaluators</h1>
            <div className="page-sub">
              Scripts ready for allocation appear on the left. Eligible faculty appear on the right.
              Pick an allocation mode below — recommendations are proposals, not commitments.
            </div>
          </div>
        </div>
      </div>

      {/* Mode strip */}
      <div style={{padding: '16px 28px', borderBottom:'1px solid var(--line-hairline)', background:'var(--surface)'}}>
        <div className="eyebrow mb-8">Allocation mode</div>
        <div className="row gap-8 flex-wrap">
          {modes.map(m => (
            <button key={m.id}
                    onClick={() => setMode(m.id)}
                    style={{
                      padding: '10px 14px',
                      borderRadius: 8,
                      border: '1px solid ' + (mode === m.id ? 'var(--primary)' : 'var(--line)'),
                      background: mode === m.id ? 'var(--primary-tint)' : 'var(--surface)',
                      color: mode === m.id ? 'var(--primary)' : 'var(--ink-2)',
                      textAlign:'left',
                      minWidth: 180,
                    }}>
              <div className="row gap-6 align-center" style={{fontSize:13, fontWeight:500}}>
                {m.id === 'ai' && <Icon.Sparkles size={13}/>}
                {m.label}
                {m.id === 'ai' && <span className="chip info" style={{fontSize:9.5, marginLeft:'auto'}}>Beta</span>}
              </div>
              <div className="xs muted mt-4" style={{color: mode === m.id ? 'var(--primary)' : 'var(--muted)'}}>{m.hint}</div>
            </button>
          ))}
        </div>
        {mode === 'ai' && (
          <div className="row gap-10 align-center mt-12" style={{
            padding: '10px 12px',
            background: 'var(--primary-fade)',
            borderRadius: 6,
            border: '1px solid var(--primary-tint)',
          }}>
            <Icon.Info size={14} className="muted"/>
            <div className="xs" style={{color:'var(--primary)'}}>
              The AI recommendation weighs remaining capacity, historic completion rate, subject eligibility, and deadline pressure.
              <strong> This is a recommendation only</strong> — no allocation is committed until you press <em>Confirm allocation</em>.
            </div>
          </div>
        )}
      </div>

      <div className="pad-lg">
        <div className="grid" style={{gridTemplateColumns:'1.2fr 1fr', gap: 20}}>
          {/* Scripts ready */}
          <div className="card">
            <div className="card-hd">
              <div>
                <div className="card-title">Scripts ready for allocation</div>
                <div className="xs muted mt-4">{readyScripts.length} anonymous scripts · Sorted by scan time</div>
              </div>
              <div className="row gap-6">
                <button className="btn small ghost"><Icon.Filter size={12}/> Filter</button>
                <button className="btn small ghost"><Icon.Sort size={12}/> Sort</button>
              </div>
            </div>
            <div className="card-body flush">
              <table className="table">
                <thead>
                  <tr>
                    <th style={{width: 32}}><input type="checkbox" checked readOnly/></th>
                    <th>Script</th>
                    <th>Pages</th>
                    <th>Quality</th>
                    <th>Cycle</th>
                    <th>Scanned</th>
                  </tr>
                </thead>
                <tbody>
                  {[...readyScripts, ...SCRIPTS.slice(0,3)].map((s, i) => (
                    <tr key={i}>
                      <td><input type="checkbox" defaultChecked={i < 5}/></td>
                      <td><ScriptId id={s.id}/></td>
                      <td className="num">{s.pages} <span className="muted xs">(-{s.hiddenPages})</span></td>
                      <td className="num" style={{color: s.quality >= 0.9 ? 'var(--success)' : 'var(--warning)'}}>
                        {Math.round(s.quality * 100)}%
                      </td>
                      <td><span className="mono xs">{s.cycle}</span></td>
                      <td className="xs muted">2h ago</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Eligible faculty */}
          <div className="card">
            <div className="card-hd">
              <div>
                <div className="card-title">Eligible faculty</div>
                <div className="xs muted mt-4">{eligible.length} evaluators · 24CS501</div>
              </div>
              <div className="eyebrow">{mode === 'ai' ? 'AI proposed' : mode + ' distribution'}</div>
            </div>
            <div className="card-body flush">
              {eligible.map(f => {
                const remaining = f.capacity - f.assigned;
                const proposed = mode === 'ai' ? Math.max(0, Math.min(remaining, Math.round((f.rate * 10 - 5) + (remaining / 2)))) : Math.floor(3 / eligible.length) + (Math.random() > 0.5 ? 1 : 0);
                return (
                  <div key={f.id}
                       onClick={() => setSelectedFaculty(f.id)}
                       style={{
                         padding:'14px 16px',
                         borderBottom:'1px solid var(--line-hairline)',
                         cursor:'pointer',
                         background: selectedFaculty === f.id ? 'var(--primary-fade)' : '',
                       }}>
                    <div className="row between align-center mb-8">
                      <div>
                        <div style={{fontSize:13, fontWeight:500}}>{f.name}</div>
                        <div className="xs muted mono">{f.id} · {f.dept}</div>
                      </div>
                      <div className="row gap-6 align-center">
                        {mode === 'ai' && proposed > 0 && (
                          <div className="chip info" style={{fontSize:10}}>+{proposed} proposed</div>
                        )}
                      </div>
                    </div>
                    <div className="grid" style={{gridTemplateColumns:'repeat(4, 1fr)', gap:12}}>
                      <div>
                        <div className="eyebrow">Load</div>
                        <div className="mono xs mt-4">{f.assigned}/{f.capacity}</div>
                      </div>
                      <div>
                        <div className="eyebrow">Free</div>
                        <div className="mono xs mt-4" style={{color: remaining > 5 ? 'var(--success)' : 'var(--warning)'}}>+{remaining}</div>
                      </div>
                      <div>
                        <div className="eyebrow">Rate</div>
                        <div className="mono xs mt-4">{Math.round(f.rate * 100)}%</div>
                      </div>
                      <div>
                        <div className="eyebrow">Avg</div>
                        <div className="mono xs mt-4">{f.avgTime}</div>
                      </div>
                    </div>
                    <div className="row gap-8 align-center mt-8">
                      <div className="pbar thin flex-1">
                        <div className="pbar-fill" style={{width: (f.assigned / f.capacity * 100) + '%'}}/>
                      </div>
                      <div className="xs muted">{f.availability}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Preview & confirm */}
        <div className="card mt-20">
          <div className="card-hd">
            <div>
              <div className="card-title">Allocation preview</div>
              <div className="xs muted mt-4">3 scripts × 3 faculty · Confirm to commit</div>
            </div>
            <div className="row gap-8">
              <button className="btn secondary"><Icon.Refresh size={14}/> Recalculate</button>
              <button className="btn primary"><Icon.Check size={14}/> Confirm allocation</button>
            </div>
          </div>
          <div className="card-body">
            <div className="grid" style={{gridTemplateColumns:'repeat(3, 1fr)', gap: 12}}>
              {[
                { name: 'Dr. Priya Ramakrishnan', add: 1, before: 25, after: 26, cap: 40 },
                { name: 'Prof. Anitha Suresh',   add: 1, before: 0,  after: 1,  cap: 35 },
                { name: 'Prof. Rajesh Iyer',     add: 1, before: 22, after: 23, cap: 30 },
              ].map((p, i) => (
                <div key={i} style={{padding:12, background:'var(--surface-2)', borderRadius:8}}>
                  <div style={{fontSize:12.5, fontWeight:500}}>{p.name}</div>
                  <div className="row between align-center mt-8 mono xs">
                    <span className="muted">{p.before}</span>
                    <Icon.ArrowRight size={12} className="muted"/>
                    <span style={{color:'var(--success)', fontWeight:600}}>{p.after}</span>
                    <span className="muted">/ {p.cap}</span>
                  </div>
                  <div className="pbar thin mt-8">
                    <div className="pbar-fill success" style={{width: (p.after/p.cap*100)+'%'}}/>
                  </div>
                  <div className="xs mt-4" style={{color:'var(--success)'}}>+{p.add} script</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

Object.assign(window, { AllocationCenter });
