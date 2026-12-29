// App router + role management

const App = () => {
  const [role, setRole] = React.useState(() => localStorage.getItem('anseris.role') || 'admin');
  const [route, setRoute] = React.useState(() => localStorage.getItem('anseris.route') || 'dashboard');
  const [collapsed, setCollapsed] = React.useState(false);
  const [openSchedule, setOpenSchedule] = React.useState(null);
  const [openScript, setOpenScript] = React.useState(null);
  const [showAI, setShowAI] = React.useState(false);

  window.__setRole = (r) => {
    setRole(r);
    localStorage.setItem('anseris.role', r);
    // Route to default screen for role
    const nav = NAV[r];
    if (nav && nav[0] && nav[0].items[0]) {
      const first = nav[0].items[0].key;
      setRoute(first);
      localStorage.setItem('anseris.route', first);
    }
  };

  const nav = (k) => {
    setRoute(k);
    setOpenSchedule(null);
    setOpenScript(null);
    localStorage.setItem('anseris.route', k);
  };

  // Workspace mode - full screen, no shell
  if (openSchedule && openScript) {
    return (
      <Workspace
        schedule={openSchedule}
        script={openScript}
        onExit={() => { setOpenScript(null); setOpenSchedule(null); }}
      />
    );
  }

  // Choose screen
  const renderScreen = () => {
    switch (route) {
      case 'dashboard': return <AdminDashboard onNav={nav}/>;
      case 'scan': return <ScanCenter onNav={nav}/>;
      case 'allocation': return <AllocationCenter onNav={nav}/>;
      case 'faculty-dashboard': return <FacultyDashboard onNav={nav} onOpenSchedule={(s) => { setOpenSchedule(s); setOpenScript(SCRIPTS[0]); }}/>;
      case 'review': return <ReviewWorkspace onNav={nav}/>;
      case 'all-evals': return <AllEvaluations onNav={nav}/>;
      case 'vault': return <IdentityVault onNav={nav}/>;
      case 'publication': return <ResultPublication onNav={nav}/>;
      case 'analytics': return <Analytics onNav={nav}/>;
      default: return <PlaceholderScreen route={route}/>;
    }
  };

  const crumbs = getCrumbs(role, route);

  return (
    <div className={'app-shell ' + (collapsed ? 'collapsed' : '')}>
      <Sidebar role={role} active={route} onNav={nav} collapsed={collapsed}/>
      <div className="main">
        <Topbar
          crumbs={crumbs}
          onToggle={() => setCollapsed(v => !v)}
          right={role === 'admin' || role === 'coord' ? (
            <button className="btn ghost small" onClick={() => setShowAI(v => !v)} title="AI assistant">
              <Icon.Sparkles size={13} style={{color:'var(--primary)'}}/> Ask Anseris
            </button>
          ) : null}
        />
        <div className="content">
          {renderScreen()}
        </div>
      </div>
      {(role === 'admin' || role === 'coord') && <AIAssistantDock open={showAI} onClose={() => setShowAI(false)}/>}
    </div>
  );
};

const getCrumbs = (role, route) => {
  const labels = {
    dashboard: 'Control Center',
    scan: 'Scan Center',
    allocation: 'Allocation Center',
    'faculty-dashboard': 'My Schedules',
    review: 'Review Queue',
    'all-evals': 'All Evaluations',
    vault: 'Protected Mapping',
    publication: 'Result Publication',
    analytics: 'Analytics',
    audit: 'Audit Logs',
    setup: 'Academic Setup',
    exams: 'Examinations',
    'faculty-mgmt': 'Faculty',
  };
  return ['Anseris', CURRENT_TERM, labels[route] || route];
};

const PlaceholderScreen = ({ route }) => (
  <>
    <div className="page-hd">
      <div className="page-eyebrow">Coming soon in this preview</div>
      <h1 className="page-title" style={{textTransform:'capitalize'}}>{route.replace(/-/g,' ')}</h1>
      <div className="page-sub">This section is defined in the spec but not implemented in this walkthrough. The hero flows (Admin dashboard → Scan → Allocation → Faculty evaluation → Review → Freeze → Publication → Analytics + Vault) are fully built out.</div>
    </div>
    <div className="pad-lg">
      <div className="card">
        <div className="card-body">
          <div className="col gap-16 center" style={{padding:'80px 20px', textAlign:'center'}}>
            <div style={{width:64, height:64, background:'var(--paper-2)', borderRadius:'50%', display:'grid', placeItems:'center', color:'var(--muted)'}}>
              <Icon.FileText size={24}/>
            </div>
            <div style={{fontFamily:'var(--f-serif)', fontSize:18, fontWeight:500}}>Placeholder screen</div>
            <div className="small muted" style={{maxWidth:400}}>The remaining ~15 admin screens (academic setup, subject/faculty/student management, exam creation, question paper builder, barcode module, audit logs, notification center) follow the same shell and visual system used across the built-out flows.</div>
          </div>
        </div>
      </div>
    </div>
  </>
);

ReactDOM.createRoot(document.getElementById('root')).render(<App/>);
