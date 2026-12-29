// Result Publication — the de-anonymization ceremony

const ResultPublication = ({ onNav }) => {
  const [decoded, setDecoded] = React.useState(false);
  const [showDecode, setShowDecode] = React.useState(false);

  const checklist = [
    { ok: true, label: 'All schedules completed', detail: '4 of 4' },
    { ok: true, label: 'All reviews complete', detail: '7 of 7' },
    { ok: true, label: 'No unresolved issues', detail: 'None' },
    { ok: true, label: 'No pending drafts', detail: 'All submitted' },
    { ok: true, label: 'All evaluations frozen', detail: '22 of 22' },
    { ok: true, label: 'Revaluation state clear', detail: 'None pending' },
    { ok: true, label: 'Mapping ledger approved', detail: '22 mappings · signed' },
  ];
  const allOk = checklist.every(c => c.ok);

  return (
    <>
      <div className="page-hd">
        <div className="page-eyebrow">Result publication · 24CS502 Compiler Design · Nov 2025</div>
        <div className="page-hd-row">
          <div>
            <h1 className="page-title">Ready to publish results</h1>
            <div className="page-sub">All evaluations for Compiler Design (End Semester · Nov 2025) are frozen and reviewed. Decoding will link anonymous Script IDs to student roll numbers.</div>
          </div>
        </div>
      </div>

      <div className="pad-lg">
        <div className="grid" style={{gridTemplateColumns:'1fr 1.4fr', gap: 24}}>
          {/* Readiness checklist */}
          <div className="card">
            <div className="card-hd">
              <div>
                <div className="card-title">Readiness checklist</div>
                <div className="xs muted mt-4">All items must pass before decoding</div>
              </div>
              <div className="seal">§</div>
            </div>
            <div className="card-body">
              {checklist.map((c, i) => (
                <div key={i} className="row gap-10 align-center" style={{padding:'10px 0', borderBottom: i<checklist.length-1 ? '1px solid var(--line-hairline)' : 0}}>
                  <div style={{
                    width: 22, height: 22, borderRadius:'50%',
                    background: c.ok ? 'var(--success)' : 'var(--paper-2)',
                    display:'grid', placeItems:'center',
                    color: c.ok ? 'white' : 'var(--muted)',
                    flexShrink:0,
                  }}>
                    {c.ok ? <Icon.Check size={12}/> : <Icon.Clock size={11}/>}
                  </div>
                  <div className="flex-1">
                    <div style={{fontSize:13, fontWeight:500}}>{c.label}</div>
                  </div>
                  <div className="mono xs" style={{color: c.ok ? 'var(--ink-2)' : 'var(--muted)'}}>{c.detail}</div>
                </div>
              ))}

              {/* Overall status */}
              <div style={{
                marginTop: 20,
                padding: '14px 16px',
                background: allOk ? 'var(--success-tint)' : 'var(--paper-2)',
                borderRadius: 8,
                textAlign:'center',
              }}>
                <div style={{fontSize:12, color: allOk ? 'var(--success)' : 'var(--muted)', fontFamily:'var(--f-mono)', letterSpacing:'0.1em', textTransform:'uppercase', fontWeight:500}}>
                  {allOk ? '✓ Ready for decoding' : 'Awaiting checklist'}
                </div>
              </div>

              {allOk && !decoded && (
                <button className="btn seal large mt-16" style={{width:'100%'}} onClick={() => setShowDecode(true)}>
                  <Icon.Unlock size={14}/> Approve result decoding
                </button>
              )}
              {decoded && (
                <div className="mt-16 col gap-8">
                  <button className="btn secondary large" style={{width:'100%'}}><Icon.Download size={14}/> Export CSV</button>
                  <button className="btn secondary large" style={{width:'100%'}}><Icon.Download size={14}/> Export PDF ledger</button>
                  <button className="btn primary large" style={{width:'100%'}}><Icon.Publish size={14}/> Publish to student portal</button>
                </div>
              )}
            </div>
          </div>

          {/* Ledger */}
          <div className="card">
            <div className="card-hd">
              <div>
                <div className="card-title">Result ledger · 24CS502 Compiler Design</div>
                <div className="xs muted mt-4">
                  {decoded ? '22 decoded results · Integrity verified' : 'Locked · Preview shows anonymous view'}
                </div>
              </div>
              {decoded ? (
                <div className="status-chip" style={{background:'var(--success-tint)', color:'var(--success)'}}>
                  <Icon.Lock size={12}/> Locked · SHA-256 sealed
                </div>
              ) : (
                <div className="status-chip" style={{background:'var(--paper-2)', color:'var(--ink-3)'}}>
                  <Icon.Lock size={12}/> Sealed
                </div>
              )}
            </div>
            <div className="card-body flush">
              <table className="table">
                <thead>
                  <tr>
                    <th>{decoded ? 'Roll no' : 'Roll no'}</th>
                    <th>Student</th>
                    <th>Script ID</th>
                    <th>Score</th>
                    <th>Grade</th>
                    <th>Evaluator</th>
                    <th>Integrity</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { roll:'CS22B1042', student:'Rahul Chandrasekaran', script:'ANON-24CD-2192', score: 62, max: 70, grade: 'A+', eval:'F-1042', hash: 'a3f2…8b1e' },
                    { roll:'CS22B1043', student:'Anjali Deshmukh',       script:'ANON-24CD-2193', score: 57, max: 70, grade: 'A',  eval:'F-1042', hash: 'b7e1…c22a' },
                    { roll:'CS22B1044', student:'Vishnu Prakash',        script:'ANON-24CD-2194', score: 48, max: 70, grade: 'B+', eval:'F-1078', hash: 'd0c3…f4a1' },
                    { roll:'CS22B1045', student:'Sneha Nagarajan',       script:'ANON-24CD-2195', score: 65, max: 70, grade: 'A+', eval:'F-1042', hash: 'e2a8…19bd' },
                    { roll:'CS22B1046', student:'Karthik Balasundaram',  script:'ANON-24CD-2196', score: 41, max: 70, grade: 'B',  eval:'F-1078', hash: 'f1b4…3782' },
                    { roll:'CS22B1047', student:'Nithya Raghavan',       script:'ANON-24CD-2197', score: 55, max: 70, grade: 'A',  eval:'F-1042', hash: '99c0…af5e' },
                    { roll:'CS22B1048', student:'Deepak Menon',          script:'ANON-24CD-2198', score: 38, max: 70, grade: 'C+', eval:'F-1078', hash: '2d7a…801f' },
                  ].map((r, i) => (
                    <tr key={i}>
                      <td className="mono xs" style={{color: decoded ? 'var(--ink)' : 'var(--muted)'}}>
                        {decoded ? r.roll : '••••••••'}
                      </td>
                      <td style={{color: decoded ? 'var(--ink)' : 'var(--muted)'}}>
                        {decoded ? r.student : '████████████████'}
                      </td>
                      <td><ScriptId id={r.script}/></td>
                      <td className="num" style={{fontWeight:500}}>{r.score}<span className="muted">/{r.max}</span></td>
                      <td>
                        <span style={{
                          padding:'2px 8px', background: r.grade.includes('A') ? 'var(--success-tint)' : r.grade.includes('B') ? 'var(--info-tint)' : 'var(--warning-tint)',
                          color: r.grade.includes('A') ? 'var(--success)' : r.grade.includes('B') ? 'var(--info)' : 'var(--warning)',
                          borderRadius:3, fontFamily:'var(--f-mono)', fontSize:11, fontWeight:600,
                        }}>{r.grade}</span>
                      </td>
                      <td className="mono xs">{r.eval}</td>
                      <td className="mono xs muted">{r.hash}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {showDecode && <DecodingCeremonyModal onClose={() => setShowDecode(false)} onConfirm={() => { setDecoded(true); setShowDecode(false); }}/>}
    </>
  );
};

const DecodingCeremonyModal = ({ onClose, onConfirm }) => {
  const [reason, setReason] = React.useState('');
  const [second, setSecond] = React.useState('');
  const [ack, setAck] = React.useState(false);
  return (
    <div className="modal-scrim" onClick={onClose}>
      <div className="modal" style={{maxWidth: 560}} onClick={e => e.stopPropagation()}>
        <div className="modal-hd row gap-16 align-center">
          <div className="seal">§</div>
          <div>
            <div className="modal-eyebrow">Governance ceremony · Result decoding</div>
            <div className="modal-title">Unlock encrypted mapping vault</div>
          </div>
        </div>
        <div className="modal-body">
          <p style={{margin:0, color:'var(--ink-2)', fontSize:13.5, lineHeight:1.6}}>
            This action authorizes the platform to decrypt the identity mapping vault and produce the final result ledger for <strong>24CS502 Compiler Design · Nov 2025</strong>.
          </p>

          <div className="mt-16" style={{padding:'12px 14px', background:'#1C1917', color:'#e7e5e4', borderRadius:8, fontFamily:'var(--f-mono)', fontSize:11.5, lineHeight:1.7}}>
            <div style={{color:'var(--vault-seal)', marginBottom:6, letterSpacing:'0.1em', textTransform:'uppercase', fontSize:10}}>Decoding chain</div>
            <div>1. Verify ledger integrity hash (SHA-256)</div>
            <div>2. Unseal identity mapping vault</div>
            <div>3. Link Script ID → Roll number → Result row</div>
            <div>4. Generate signed publication ledger</div>
          </div>

          <div className="field mt-16">
            <label className="field-label field-required">Reason for decoding</label>
            <textarea className="textarea" value={reason} onChange={e => setReason(e.target.value)}
                      placeholder="e.g. Result publication for 24CS502 · Approved by academic board on 3 Dec 2025."/>
          </div>

          <div className="field">
            <label className="field-label field-required">Co-signer authorization</label>
            <input className="input mono" value={second} onChange={e => setSecond(e.target.value)}
                   placeholder="Enter co-signer's Exam Controller ID · e.g. ADMIN-02"/>
            <div className="field-hint">Two Exam Controllers must jointly authorize the vault decoding.</div>
          </div>

          <label className="row gap-8 align-start" style={{cursor:'pointer'}}>
            <input type="checkbox" checked={ack} onChange={e => setAck(e.target.checked)} style={{marginTop:3}}/>
            <span className="xs">I confirm this decoding is authorized under §6.3 of the university evaluation regulations, and understand this event is permanently recorded and cannot be silently reversed.</span>
          </label>
        </div>
        <div className="modal-ft">
          <div className="xs muted">Signed by · Dr. R. Balasubramanian · Exam Controller</div>
          <div className="modal-ft-actions">
            <button className="btn secondary" onClick={onClose}>Cancel</button>
            <button className="btn seal" disabled={!ack || reason.length < 6 || second.length < 3} onClick={onConfirm}>
              <Icon.Unlock size={13}/> Authorize & decode
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

Object.assign(window, { ResultPublication });
