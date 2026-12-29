// Reviewer / Moderator workspace — 3-pane comparison

const ReviewWorkspace = ({ onNav }) => {
  const [tab, setTab] = React.useState('flagged');
  const [selected, setSelected] = React.useState('ANON-24OS-8497');
  const [delta, setDelta] = React.useState(3.5);
  const [showReasonPrompt, setShowReasonPrompt] = React.useState(false);

  const samples = [
    { tab: 'random', label: 'Random sample (5%)', count: 12 },
    { tab: 'extreme', label: 'Extreme scores', count: 8 },
    { tab: 'flagged', label: 'Evaluator delta alert', count: 7 },
    { tab: 'reported', label: 'Faculty flagged', count: 3 },
  ];

  return (
    <>
      <div className="page-hd">
        <div className="page-eyebrow">Review & Moderation · Chief Examiner Console</div>
        <div className="page-hd-row">
          <div>
            <h1 className="page-title">Review queue</h1>
            <div className="page-sub">Sampled and flagged evaluations awaiting moderator review. All scripts remain anonymous.</div>
          </div>
          <div className="row gap-8">
            <button className="btn secondary"><Icon.Filter size={14}/> Filter</button>
            <button className="btn primary"><Icon.Sparkles size={14}/> AI recommendations (4)</button>
          </div>
        </div>
      </div>

      {/* Filter tabs */}
      <div style={{padding: '12px 28px', borderBottom: '1px solid var(--line-hairline)', background: 'var(--surface)'}}>
        <div className="row gap-6">
          {samples.map(s => (
            <button key={s.tab}
                    onClick={() => setTab(s.tab)}
                    style={{
                      padding: '8px 14px',
                      background: tab === s.tab ? 'var(--ink)' : 'var(--surface)',
                      color: tab === s.tab ? 'var(--paper)' : 'var(--ink-2)',
                      border: '1px solid ' + (tab === s.tab ? 'var(--ink)' : 'var(--line)'),
                      borderRadius: 6,
                      fontSize: 12.5,
                      fontWeight: 500,
                      cursor:'pointer',
                    }}>
              {s.label}
              <span style={{
                marginLeft:8, padding:'1px 6px',
                background: tab === s.tab ? 'rgba(255,255,255,0.15)' : 'var(--paper-2)',
                borderRadius: 100, fontSize: 10, fontFamily:'var(--f-mono)',
              }}>{s.count}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="pad-lg">
        <div className="grid" style={{gridTemplateColumns:'260px 1fr', gap: 20}}>
          {/* Queue list */}
          <div className="card">
            <div className="card-hd">
              <div className="card-title">Delta alerts</div>
              <span className="chip warning" style={{fontSize:10}}>7</span>
            </div>
            <div className="card-body flush">
              {[
                { id:'ANON-24OS-8497', delta: 8.0, e1: 46, e2: 38, subject:'OS' },
                { id:'ANON-24CD-2201', delta: 6.5, e1: 32, e2: 25.5, subject:'CD' },
                { id:'ANON-24OS-8502', delta: 5.0, e1: 41, e2: 36, subject:'OS' },
                { id:'ANON-24DB-1809', delta: 4.5, e1: 28, e2: 32.5, subject:'DBMS' },
                { id:'ANON-24CD-2199', delta: 4.0, e1: 30, e2: 26, subject:'CD' },
              ].map(x => (
                <div key={x.id}
                     onClick={() => setSelected(x.id)}
                     style={{
                       padding:'12px 14px',
                       borderBottom:'1px solid var(--line-hairline)',
                       cursor:'pointer',
                       background: selected === x.id ? 'var(--primary-fade)' : '',
                       borderLeft: '3px solid ' + (x.delta > 6 ? 'var(--danger)' : x.delta > 4 ? 'var(--warning)' : 'var(--info)'),
                     }}>
                  <div className="row between align-center mb-4">
                    <ScriptId id={x.id}/>
                    <span className="mono xs">{x.subject}</span>
                  </div>
                  <div className="row between align-center xs">
                    <span className="muted">E1 <span className="mono" style={{color:'var(--ink)'}}>{x.e1}</span> · E2 <span className="mono" style={{color:'var(--ink)'}}>{x.e2}</span></span>
                    <span className="mono" style={{fontWeight:600, color:'var(--warning)'}}>Δ {x.delta.toFixed(1)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 3-pane comparison */}
          <div className="card">
            <div className="card-hd">
              <div>
                <div className="row gap-8 align-center">
                  <ScriptId id={selected} large/>
                  <span className="mono xs muted">#13952 · OS Moderation</span>
                </div>
                <div className="xs muted mt-4">Original evaluator: F-1042 · Requested review by chief examiner</div>
              </div>
              <div className="row gap-8">
                <button className="btn secondary small"><Icon.FileText size={13}/> Full script</button>
                <button className="btn accent small"><Icon.X size={13}/> Request correction</button>
                <button className="btn primary small"><Icon.Check size={13}/> Approve</button>
              </div>
            </div>
            <div className="card-body">
              <div className="grid" style={{gridTemplateColumns:'1fr 1.4fr 1fr', gap: 12, alignItems:'stretch'}}>
                {/* LEFT — original evaluation */}
                <div style={{border:'1px solid var(--line)', borderRadius:8, overflow:'hidden'}}>
                  <div style={{padding:'8px 12px', background:'var(--surface-2)', borderBottom:'1px solid var(--line-hairline)'}}>
                    <div className="eyebrow">Original evaluator · E1</div>
                    <div className="row gap-8 align-center mt-4">
                      <div style={{width:20, height:20, borderRadius:'50%', background:'var(--primary)', color:'white', display:'grid', placeItems:'center', fontSize:10, fontWeight:600}}>PR</div>
                      <span style={{fontSize:12, fontWeight:500}}>F-1042</span>
                    </div>
                  </div>
                  <div style={{padding: 12}}>
                    <div className="col gap-6">
                      {[
                        { q:'Q.11', s: 4.0, m: 5, c:'Well explained.' },
                        { q:'Q.12', s: 4.5, m: 5, c:'Correct method.' },
                        { q:'Q.13', s: 3.0, m: 5, c:'Missing key points' },
                        { q:'Q.14', s: 4.0, m: 5, c:'' },
                        { q:'Q.15', s: 8.0, m: 10, c:'' },
                        { q:'Q.16', s: 8.5, m: 10, c:'' },
                        { q:'Q.17', s: 8.0, m: 10, c:'' },
                        { q:'Q.18', s: 6.0, m: 10, c:'Incomplete answer' },
                      ].map((r, i) => (
                        <div key={i} className="row between xs" style={{padding:'4px 0'}}>
                          <span className="mono" style={{fontWeight:600}}>{r.q}</span>
                          <span className="mono tabular">{r.s.toFixed(1)}<span className="muted">/{r.m}</span></span>
                        </div>
                      ))}
                    </div>
                    <div className="hr mt-8 mb-8"/>
                    <div className="row between">
                      <span className="xs muted">Total</span>
                      <span className="mono" style={{fontSize:16, fontWeight:600}}>46.0<span className="muted xs">/70</span></span>
                    </div>
                  </div>
                </div>

                {/* CENTER — script with annotations */}
                <div style={{border:'1px solid var(--line)', borderRadius:8, overflow:'hidden', display:'flex', flexDirection:'column'}}>
                  <div style={{padding:'8px 12px', background:'var(--surface-2)', borderBottom:'1px solid var(--line-hairline)'}}>
                    <div className="eyebrow">Answer script · Q.13 Banker's Algorithm</div>
                  </div>
                  <div style={{
                    flex:1,
                    background: '#fbf9f2',
                    padding: 14,
                    fontFamily: 'var(--f-hand)',
                    fontSize: 13.5,
                    lineHeight: 1.6,
                    color: '#1a1a24',
                    position:'relative',
                    minHeight: 260,
                    backgroundImage: `repeating-linear-gradient(0deg, transparent 0px, transparent 21px, #e5deca 21px, #e5deca 22px)`,
                  }}>
                    <div style={{fontWeight:700, textDecoration:'underline', marginBottom:6}}>Q.13 Banker's Algorithm</div>
                    <p>Consider 3 processes and 3 resource types with:</p>
                    <div style={{background:'#fef3c7', display:'inline', padding:'0 2px'}}>Available = (3, 3, 2)</div>
                    <p style={{marginTop:6}}>Try P1: Need P1 (1,2,2) ≤ (3,3,2) ✓ Grant.</p>
                    <p style={{color:'#a16207'}}>⚠ ran out of time...</p>
                    <div style={{position:'absolute', right: 12, top: 40, background:'#fef3c7', border:'1px solid #d97706', borderRadius:3, padding:'4px 8px', fontSize:11, fontFamily:'var(--f-sans)', color:'#7c2d12', maxWidth:130}}>
                      Missing safe sequence
                    </div>
                    <div style={{position:'absolute', left: 30, top: 130, color:'#dc2626', fontSize: 24}}>✓</div>
                  </div>
                </div>

                {/* RIGHT — reviewer override */}
                <div style={{border:'2px solid var(--vault-seal)', borderRadius:8, overflow:'hidden'}}>
                  <div style={{padding:'8px 12px', background:'#FFF7ED', borderBottom:'1px solid #FED7AA'}}>
                    <div className="eyebrow" style={{color:'#7c2d12'}}>Moderator override</div>
                    <div className="row gap-8 align-center mt-4">
                      <div style={{width:20, height:20, borderRadius:'50%', background:'var(--vault-seal)', color:'white', display:'grid', placeItems:'center', fontSize:10, fontWeight:600}}>MK</div>
                      <span style={{fontSize:12, fontWeight:500}}>Dr. Meera K.</span>
                    </div>
                  </div>
                  <div style={{padding:12}}>
                    <div className="col gap-6">
                      {[
                        { q:'Q.11', old: 4.0, newv: 4.0, m:5 },
                        { q:'Q.12', old: 4.5, newv: 4.5, m:5 },
                        { q:'Q.13', old: 3.0, newv: 4.5, m:5 },
                        { q:'Q.14', old: 4.0, newv: 4.0, m:5 },
                        { q:'Q.15', old: 8.0, newv: 9.0, m:10 },
                        { q:'Q.16', old: 8.5, newv: 8.5, m:10 },
                        { q:'Q.17', old: 8.0, newv: 8.0, m:10 },
                        { q:'Q.18', old: 6.0, newv: 7.0, m:10 },
                      ].map((r, i) => (
                        <div key={i} className="row between align-center xs" style={{padding:'2px 0'}}>
                          <span className="mono" style={{fontWeight:600}}>{r.q}</span>
                          <div className="row gap-4">
                            <span className="mono muted" style={{textDecoration: r.old !== r.newv ? 'line-through' : 'none'}}>{r.old.toFixed(1)}</span>
                            {r.old !== r.newv && <Icon.ArrowRight size={10} className="muted"/>}
                            <span className={'mono ' + (r.old !== r.newv ? '' : 'muted')} style={{fontWeight: r.old !== r.newv ? 600 : 400, color: r.old !== r.newv ? 'var(--vault-seal)' : ''}}>{r.newv.toFixed(1)}</span>
                            <span className="muted">/{r.m}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="hr mt-8 mb-8"/>
                    <div className="row between mb-8">
                      <span className="xs muted">Revised total</span>
                      <span className="mono" style={{fontSize:16, fontWeight:600, color:'var(--vault-seal)'}}>49.5<span className="muted xs">/70</span></span>
                    </div>
                    <div style={{padding:'6px 10px', background:'var(--warning-tint)', borderRadius:4, fontSize:11, color:'#7c2d12', fontWeight:500, textAlign:'center'}}>
                      Δ +3.5 marks
                    </div>
                  </div>
                </div>
              </div>

              {/* Reason */}
              <div className="mt-16">
                <div className="field">
                  <label className="field-label field-required">Reason for revision</label>
                  <textarea className="textarea"
                            placeholder="Explain why marks were adjusted…"
                            defaultValue="Q.13 partial credit for identifying safe sequence; Q.15 Gantt chart is correct although arrival was misread by evaluator; Q.18 partial credit for inode layout diagram.">
                  </textarea>
                  <div className="field-hint">This will be permanently recorded and visible to the evaluator and audit log.</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

Object.assign(window, { ReviewWorkspace });
