// Protected Identity Mapping — the vault. Distinctly different visual mode.

const IdentityVault = ({ onNav }) => {
  const [unlocked, setUnlocked] = React.useState(false);
  const [showUnlock, setShowUnlock] = React.useState(false);

  return (
    <div style={{background:'var(--vault-bg)', minHeight:'100%', color:'var(--vault-ink)'}}>
      {/* Custom header */}
      <div style={{
        padding: '24px 28px',
        borderBottom: '1px solid var(--vault-line)',
        background: 'var(--vault-surface)',
      }}>
        <div className="row between align-center">
          <div>
            <div style={{
              fontFamily: 'var(--f-mono)',
              fontSize: 10.5,
              letterSpacing:'0.14em',
              textTransform:'uppercase',
              color: 'var(--vault-seal)',
              marginBottom: 6,
            }}>
              <Icon.Shield size={11} style={{marginRight:6, verticalAlign:'-1px'}}/>
              Restricted · Protected identity mapping · Vault
            </div>
            <div style={{fontFamily:'var(--f-serif)', fontSize: 28, fontWeight:500, letterSpacing:'-0.015em', color: 'var(--vault-ink)'}}>
              Anonymous ↔ Student identity
            </div>
            <div style={{color:'#a8a29e', fontSize:13, marginTop:6, maxWidth:640}}>
              This is the only surface in the platform where scanned Script IDs are linked to real students. Access is limited to the Exam Controller and requires vault authorization.
            </div>
          </div>
          <div className="row gap-8">
            {!unlocked ? (
              <button className="btn seal large" onClick={() => setShowUnlock(true)}>
                <Icon.Unlock size={14}/> Request vault access
              </button>
            ) : (
              <button className="btn" onClick={() => setUnlocked(false)} style={{background:'var(--vault-line)', color:'var(--vault-ink)'}}>
                <Icon.Lock size={14}/> Re-seal vault
              </button>
            )}
          </div>
        </div>
      </div>

      <div style={{padding: '28px'}}>
        {/* Diagram */}
        <div style={{
          padding: 24,
          background: 'var(--vault-surface)',
          border: '1px solid var(--vault-line)',
          borderRadius: 12,
          marginBottom: 24,
        }}>
          <div className="row gap-16 align-center center">
            <VaultNode icon="User" label="Student" sub="Roll number" visible={unlocked}/>
            <VaultConnector/>
            <VaultNode icon="Vault" label="Protected mapping" sub="Encrypted vault" central/>
            <VaultConnector/>
            <VaultNode icon="FileText" label="Anonymous Script ID" sub="Faculty visible" visible={true}/>
          </div>
          <div className="row center mt-16">
            <div style={{
              display:'inline-flex', alignItems:'center', gap: 10,
              padding: '10px 14px',
              background: unlocked ? 'rgba(217, 119, 6, 0.15)' : 'rgba(120, 120, 120, 0.15)',
              border: '1px solid ' + (unlocked ? 'var(--vault-seal)' : 'var(--vault-line)'),
              borderRadius: 100,
              fontFamily: 'var(--f-mono)',
              fontSize: 11,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: unlocked ? 'var(--vault-seal)' : '#a8a29e',
            }}>
              {unlocked ? <><Icon.Unlock size={11}/> Vault open · session 02:14 remaining</> : <><Icon.Lock size={11}/> Vault sealed</>}
            </div>
          </div>
        </div>

        {/* Metrics */}
        <div className="grid g-cols-4 mb-20">
          {[
            { label: 'Total mappings', value: '847' },
            { label: 'Awaiting approval', value: '30', accent:'var(--vault-seal)' },
            { label: 'Approved', value: '817' },
            { label: 'Vault access · last 24h', value: '3', sub: '2 controllers · 1 auditor' },
          ].map((m, i) => (
            <div key={i} style={{
              padding: 16,
              background: 'var(--vault-surface)',
              border: '1px solid var(--vault-line)',
              borderRadius: 10,
            }}>
              <div style={{fontFamily:'var(--f-mono)', fontSize:10.5, letterSpacing:'0.12em', textTransform:'uppercase', color:'#a8a29e'}}>{m.label}</div>
              <div style={{fontFamily:'var(--f-serif)', fontSize: 30, fontWeight:500, marginTop:6, letterSpacing:'-0.015em', color: m.accent || 'var(--vault-ink)'}}>{m.value}</div>
              {m.sub && <div style={{fontSize:11.5, color:'#78716c', marginTop:6}}>{m.sub}</div>}
            </div>
          ))}
        </div>

        {/* Table */}
        <div style={{background:'var(--vault-surface)', border:'1px solid var(--vault-line)', borderRadius:12, overflow:'hidden'}}>
          <div style={{padding:'14px 18px', borderBottom:'1px solid var(--vault-line)', display:'flex', justifyContent:'space-between', alignItems:'center'}}>
            <div>
              <div style={{fontSize:14, fontWeight:500}}>Mapping ledger · 24CS501 Operating Systems</div>
              <div style={{fontSize:11.5, color:'#a8a29e', marginTop:4}}>Every access is logged. Redacted view for non-authorized sessions.</div>
            </div>
            <div className="row gap-8">
              <button className="btn small" style={{background:'var(--vault-line)', color:'var(--vault-ink)'}}>
                <Icon.Upload size={13}/> Import mapping CSV
              </button>
              <button className="btn small" style={{background:'var(--vault-line)', color:'var(--vault-ink)'}}>
                <Icon.Download size={13}/> Export ledger
              </button>
            </div>
          </div>
          <table style={{width:'100%', borderCollapse:'collapse', fontSize:13}}>
            <thead>
              <tr>
                {['Script ID', 'Roll number', 'Student', 'Subject', 'Approval', 'Audit'].map((h, i) => (
                  <th key={i} style={{
                    textAlign:'left', padding:'10px 14px',
                    background:'#1a1817', color:'#a8a29e',
                    fontFamily:'var(--f-mono)', fontSize:10.5,
                    letterSpacing:'0.12em', textTransform:'uppercase',
                    borderBottom:'1px solid var(--vault-line)',
                    fontWeight:500,
                  }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {VAULT_MAPPING.map((m, i) => (
                <tr key={i} style={{borderBottom:'1px solid var(--vault-line)'}}>
                  <td style={{padding:'12px 14px'}}>
                    <span style={{
                      fontFamily:'var(--f-mono)', fontSize:12,
                      background:'#1a1817', padding:'2px 6px', borderRadius:3,
                      color:'var(--vault-seal)',
                    }}>◐ {m.scriptId}</span>
                  </td>
                  <td style={{padding:'12px 14px', fontFamily:'var(--f-mono)', color: unlocked ? 'var(--vault-ink)' : '#57534e'}}>
                    {unlocked ? m.rollNo : '••••••'}
                  </td>
                  <td style={{padding:'12px 14px', color: unlocked ? 'var(--vault-ink)' : '#57534e'}}>
                    {unlocked ? m.student : '████████████████'}
                  </td>
                  <td style={{padding:'12px 14px', fontFamily:'var(--f-mono)', fontSize:12, color:'#a8a29e'}}>{m.subject}</td>
                  <td style={{padding:'12px 14px'}}>
                    <span style={{
                      display:'inline-flex', alignItems:'center', gap:5,
                      padding:'2px 8px 2px 4px', borderRadius:3,
                      background:'rgba(22, 101, 52, 0.2)',
                      color:'#4ade80',
                      fontFamily:'var(--f-mono)', fontSize:10,
                      letterSpacing:'0.06em', textTransform:'uppercase',
                    }}>
                      <span style={{width:3, height:10, background:'currentColor', borderRadius:1}}/>
                      Approved
                    </span>
                  </td>
                  <td style={{padding:'12px 14px', fontSize:11, color:'#78716c'}}>{m.audit}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showUnlock && <VaultUnlockModal onClose={() => setShowUnlock(false)} onUnlock={() => { setUnlocked(true); setShowUnlock(false); }}/>}
    </div>
  );
};

const VaultNode = ({ icon, label, sub, visible = true, central = false }) => {
  const I = Icon[icon];
  return (
    <div style={{textAlign:'center'}}>
      <div style={{
        width: central ? 88 : 68,
        height: central ? 88 : 68,
        borderRadius: '50%',
        background: central ? 'radial-gradient(circle, var(--vault-seal), var(--vault-seal-fade))' : 'var(--vault-line)',
        border: '2px solid ' + (central ? 'var(--vault-seal)' : '#57534e'),
        display:'grid', placeItems:'center',
        color: central ? 'white' : '#e7e5e4',
        margin: '0 auto',
        boxShadow: central ? '0 0 40px rgba(217, 119, 6, 0.35)' : 'none',
        opacity: visible ? 1 : 0.3,
      }}>
        <I size={central ? 28 : 22}/>
      </div>
      <div style={{marginTop:8, fontSize:12.5, fontWeight:500, color: visible ? 'var(--vault-ink)' : '#57534e'}}>{label}</div>
      <div style={{fontSize:10.5, color:'#a8a29e', fontFamily:'var(--f-mono)', letterSpacing:'0.06em', textTransform:'uppercase', marginTop:2}}>{sub}</div>
    </div>
  );
};

const VaultConnector = () => (
  <div style={{
    width: 60, height: 2,
    background: 'linear-gradient(90deg, transparent, var(--vault-seal), transparent)',
    position:'relative',
  }}>
    <div style={{position:'absolute', top:-3, left:'50%', transform:'translateX(-50%)', width:8, height:8, background:'var(--vault-seal)', borderRadius:'50%'}}/>
  </div>
);

const VaultUnlockModal = ({ onClose, onUnlock }) => {
  const [reason, setReason] = React.useState('');
  const [otp, setOtp] = React.useState('');
  const [ack, setAck] = React.useState(false);
  return (
    <div className="modal-scrim" onClick={onClose}>
      <div className="modal" style={{maxWidth: 480, background:'var(--vault-surface)', color:'var(--vault-ink)'}} onClick={e => e.stopPropagation()}>
        <div className="modal-hd row gap-16 align-center" style={{borderColor:'var(--vault-line)'}}>
          <div className="seal">§</div>
          <div>
            <div style={{fontFamily:'var(--f-mono)', fontSize:10.5, letterSpacing:'0.14em', textTransform:'uppercase', color:'var(--vault-seal)', marginBottom:4}}>Vault access request</div>
            <div style={{fontFamily:'var(--f-serif)', fontSize: 20, fontWeight:500, color:'var(--vault-ink)'}}>Unseal identity mapping</div>
          </div>
        </div>
        <div className="modal-body">
          <div style={{padding:'12px 14px', background:'rgba(217, 119, 6, 0.1)', border:'1px solid var(--vault-seal-fade)', borderRadius:6, marginBottom:16}}>
            <div className="xs" style={{color:'#fbbf24'}}>
              This action reveals student roll numbers and names. Your session, device fingerprint, and reason will be permanently recorded.
            </div>
          </div>

          <div className="field">
            <label className="field-label" style={{color:'#e7e5e4'}}>Reason for access</label>
            <textarea className="textarea" style={{background:'#1a1817', border:'1px solid var(--vault-line)', color:'var(--vault-ink)'}}
                      value={reason} onChange={e => setReason(e.target.value)}
                      placeholder="e.g. Result compilation for 24CS501 · Nov 2025 · Approved by academic board."/>
          </div>

          <div className="field">
            <label className="field-label" style={{color:'#e7e5e4'}}>Authenticator token (6-digit)</label>
            <input className="input" style={{background:'#1a1817', border:'1px solid var(--vault-line)', color:'var(--vault-ink)', fontFamily:'var(--f-mono)', fontSize:18, letterSpacing:'0.5em', textAlign:'center'}}
                   value={otp} maxLength={6} onChange={e => setOtp(e.target.value)}
                   placeholder="••••••"/>
          </div>

          <label className="row gap-8 align-start" style={{cursor:'pointer'}}>
            <input type="checkbox" checked={ack} onChange={e => setAck(e.target.checked)} style={{marginTop:3}}/>
            <span className="xs" style={{color:'#d6d3d1'}}>I confirm my access is required for a documented academic operation and my session will be audited.</span>
          </label>
        </div>
        <div className="modal-ft" style={{background:'#1a1817', borderColor:'var(--vault-line)'}}>
          <div className="xs" style={{color:'#78716c'}}>Session expires in 15 minutes</div>
          <div className="modal-ft-actions">
            <button className="btn" style={{background:'var(--vault-line)', color:'var(--vault-ink)'}} onClick={onClose}>Cancel</button>
            <button className="btn seal" disabled={!ack || reason.length < 6 || otp.length < 6} onClick={onUnlock}>
              <Icon.Unlock size={13}/> Unseal vault
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

Object.assign(window, { IdentityVault });
