// App shell: sidebar + topbar + role-switching. Not shown in workspace mode.

const Sidebar = ({ role, active, onNav, collapsed }) => {
  const nav = NAV[role] || [];
  const roleLabel = ROLES.find(r => r.id === role)?.label || '';
  return (
    <aside className="sidebar">
      <div className="sb-brand">
        <div className="sb-brand-mark">A</div>
        <div className="sb-brand-name-wrap">
          <div className="sb-brand-name">Anseris</div>
          <div className="sb-brand-sub">Exam Evaluation · v2.4</div>
        </div>
      </div>

      {!collapsed && (
        <div className="sb-role">
          <div className="sb-role-label">Signed in as</div>
          <select className="sb-role-select" value={role}
                  onChange={(e) => window.__setRole && window.__setRole(e.target.value)}>
            {ROLES.map(r => <option key={r.id} value={r.id}>{r.short}</option>)}
          </select>
        </div>
      )}

      {!collapsed && (
        <div className="sb-search">
          <div className="sb-search-wrap">
            <input className="sb-search-input" placeholder="Search Script IDs, subjects…" />
            <span className="sb-search-kbd">⌘K</span>
          </div>
        </div>
      )}

      <nav className="sb-nav">
        {nav.map((sec, i) => (
          <React.Fragment key={i}>
            <div className="sb-nav-section">{sec.section}</div>
            {sec.items.map(item => {
              const I = Icon[item.icon];
              return (
                <div key={item.key}
                     className={'sb-nav-item ' + (active === item.key ? 'active' : '')}
                     onClick={() => onNav(item.key)}
                     title={collapsed ? item.label : ''}>
                  <span className="sb-nav-icon">{I && <I size={16}/>}</span>
                  <span className="sb-nav-label">{item.label}</span>
                  {item.badge && <span className="sb-nav-badge">{item.badge}</span>}
                </div>
              );
            })}
          </React.Fragment>
        ))}
      </nav>

      <div className="sb-foot">
        <div className="sb-avatar">
          {role === 'faculty' ? 'PR' : role === 'reviewer' ? 'MK' : role === 'scanner' ? 'SK' : role === 'coord' ? 'AN' : role === 'auditor' ? 'RB' : 'RB'}
        </div>
        <div className="sb-foot-text">
          <div className="sb-foot-name">
            {role === 'faculty' ? 'Dr. Priya Ramakrishnan' :
             role === 'reviewer' ? 'Dr. Meera Krishnan' :
             role === 'scanner' ? 'S. Kulkarni' :
             role === 'coord' ? 'A. Nair' :
             role === 'auditor' ? 'R. Balasubramanian' : 'R. Balasubramanian'}
          </div>
          <div className="sb-foot-role">{ROLES.find(r=>r.id===role)?.short}</div>
        </div>
      </div>
    </aside>
  );
};

const Topbar = ({ crumbs = [], right, onToggle }) => (
  <header className="topbar">
    <button className="topbar-toggle" onClick={onToggle} title="Collapse sidebar">
      <Icon.Menu size={16}/>
    </button>
    <nav className="crumbs">
      {crumbs.map((c, i) => (
        <React.Fragment key={i}>
          {i > 0 && <span className="crumb-sep">/</span>}
          <span className={'crumb ' + (i === crumbs.length - 1 ? 'leaf' : 'link')}>{c}</span>
        </React.Fragment>
      ))}
    </nav>
    <div className="topbar-actions">
      {right}
      <div className="status-chip"><span className="dot"/> Scan engine online</div>
      <div className="session-timer">Session 02:14:33</div>
      <button className="topbar-btn icon-only" title="Notifications">
        <div style={{position:'relative'}}>
          <Icon.Bell size={16}/>
          <span style={{position:'absolute',top:-3,right:-3,width:7,height:7,background:'var(--accent)',borderRadius:'50%',border:'1.5px solid #fff'}}/>
        </div>
      </button>
      <button className="topbar-btn icon-only" title="Settings"><Icon.Settings size={16}/></button>
    </div>
  </header>
);

// A confirmation modal used by governance actions (freeze, unlock, decode)
const GovernanceModal = ({ open, onClose, title, eyebrow, children, confirmLabel, confirmTone = 'seal', onConfirm, reasonRequired = true, sealText }) => {
  const [reason, setReason] = React.useState('');
  const [ack, setAck] = React.useState(false);
  if (!open) return null;
  return (
    <div className="modal-scrim" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()} style={{maxWidth: 560}}>
        <div className="modal-hd row gap-16 align-center">
          <div className="seal">{sealText || '§'}</div>
          <div>
            {eyebrow && <div className="modal-eyebrow">{eyebrow}</div>}
            <div className="modal-title">{title}</div>
          </div>
        </div>
        <div className="modal-body">
          {children}
          {reasonRequired && (
            <div className="field mt-16">
              <label className="field-label field-required">Reason for this action (audit log)</label>
              <textarea className="textarea" placeholder="This will be permanently recorded in the audit trail…"
                        value={reason} onChange={e => setReason(e.target.value)} />
              <div className="field-hint">The reason is visible to auditors and the Exam Controller.</div>
            </div>
          )}
          <label className="row gap-8 align-center mt-8" style={{cursor:'pointer'}}>
            <input type="checkbox" checked={ack} onChange={e => setAck(e.target.checked)} />
            <span className="small">I understand this action is recorded and cannot be silently reversed.</span>
          </label>
        </div>
        <div className="modal-ft">
          <div className="xs muted">Governance action · will be signed with your session identity</div>
          <div className="modal-ft-actions">
            <button className="btn secondary" onClick={onClose}>Cancel</button>
            <button className={'btn ' + confirmTone}
                    disabled={(reasonRequired && reason.trim().length < 4) || !ack}
                    onClick={() => onConfirm && onConfirm(reason)}>
              {confirmLabel || 'Confirm'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

Object.assign(window, { Sidebar, Topbar, GovernanceModal });
