import React, { useState, useEffect, Suspense, lazy } from 'react';
import { Sidebar, Topbar, GitamFooter } from './components/shell';
import { SignInModal } from './components/SignInModal';
import { Icon } from './components/icons';
import { CURRENT_TERM, SCRIPTS, SCHEDULES, NAV } from './lib/data';
import { migrateLegacyStorage } from './lib/storage';
import type { Schedule, ScriptItem } from './lib/data';

// Route-level code splitting for fast initial load (<500 KB chunks)
const AdminDashboard = lazy(() => import('./screens/Dashboard').then((m) => ({ default: m.Dashboard })));
const ScanCenter = lazy(() => import('./screens/ScanCenter').then((m) => ({ default: m.ScanCenter })));
const AllocationCenter = lazy(() => import('./screens/AllocationCenter').then((m) => ({ default: m.AllocationCenter })));
const FacultyDashboard = lazy(() => import('./screens/FacultyDashboard').then((m) => ({ default: m.FacultyDashboard })));
const ReviewWorkspace = lazy(() => import('./screens/ReviewWorkspace').then((m) => ({ default: m.ReviewWorkspace })));
const AllEvaluations = lazy(() => import('./screens/AllEvaluations').then((m) => ({ default: m.AllEvaluations })));
const IdentityVault = lazy(() => import('./screens/IdentityVault').then((m) => ({ default: m.IdentityVault })));
const ResultPublication = lazy(() => import('./screens/ResultPublication').then((m) => ({ default: m.ResultPublication })));
const Analytics = lazy(() => import('./screens/Analytics').then((m) => ({ default: m.Analytics })));
const AIAssistantDock = lazy(() => import('./screens/AIAssistant').then((m) => ({ default: m.AIAssistantDock })));
const Workspace = lazy(() => import('./screens/Workspace').then((m) => ({ default: m.Workspace })));
const AcademicSetup = lazy(() => import('./screens/AcademicSetup').then((m) => ({ default: m.AcademicSetup })));
const ExaminationsSetup = lazy(() => import('./screens/ExaminationsSetup').then((m) => ({ default: m.ExaminationsSetup })));
const FacultyManagement = lazy(() => import('./screens/FacultyManagement').then((m) => ({ default: m.FacultyManagement })));
const AuditLogs = lazy(() => import('./screens/AuditLogs').then((m) => ({ default: m.AuditLogs })));
const FacultyOnboard = lazy(() => import('./screens/FacultyOnboard').then((m) => ({ default: m.FacultyOnboard })));

// One-time migration of legacy anseris.* localStorage keys to geval.*
migrateLegacyStorage();

const ScreenLoader: React.FC = () => (
  <div className="pad-lg" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
    <div style={{ height: 28, width: 260, background: 'var(--paper-2)', borderRadius: 6 }} />
    <div className="grid g-cols-4">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} style={{ height: 96, background: 'var(--paper-2)', borderRadius: 12 }} />
      ))}
    </div>
    <div style={{ height: 240, background: 'var(--paper-2)', borderRadius: 12 }} />
  </div>
);

export function App() {
  const [role, setRole] = useState<string>(
    () => localStorage.getItem('geval.role') || localStorage.getItem('anseris.role') || 'admin'
  );
  const [route, setRoute] = useState<string>(
    () => localStorage.getItem('geval.route') || localStorage.getItem('anseris.route') || 'dashboard'
  );
  const [collapsed, setCollapsed] = useState<boolean>(false);
  const [mobileOpen, setMobileOpen] = useState<boolean>(false);
  const [globalSearchQuery, setGlobalSearchQuery] = useState<string>('');
  const [openSchedule, setOpenSchedule] = useState<Schedule | null>(null);
  const [openScript, setOpenScript] = useState<ScriptItem | null>(null);
  const [showAI, setShowAI] = useState<boolean>(false);
  const [showSignIn, setShowSignIn] = useState<boolean>(false);
  const [onboardingParams, setOnboardingParams] = useState<any>(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('token')) {
      return {
        token: params.get('token'),
        code: params.get('code') || 'F-1049',
        dept: params.get('dept') || 'CSE',
        name: params.get('name') || 'Dr. Sneha Kulkarni',
        email: params.get('email') || 's.kulkarni@gitam.edu',
      };
    }
    return null;
  });

  const handleSetRole = (r: string) => {
    setRole(r);
    localStorage.setItem('geval.role', r);
    const navItems = NAV[r];
    if (navItems && navItems[0] && navItems[0].items[0]) {
      const first = navItems[0].items[0].key;
      setRoute(first);
      localStorage.setItem('geval.route', first);
    }
  };

  useEffect(() => {
    (window as any).__setRole = handleSetRole;
    (window as any).__openOnboarding = (params: any) => {
      setOnboardingParams(params);
      setRoute('onboard');
    };
  }, []);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth <= 820) {
        setMobileOpen(false);
      }
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const nav = (k: string) => {
    setRoute(k);
    setOpenSchedule(null);
    setOpenScript(null);
    localStorage.setItem('geval.route', k);
  };

  const handleToggleNav = () => {
    if (typeof window !== 'undefined' && window.innerWidth <= 820) {
      setMobileOpen((v) => !v);
    } else {
      setCollapsed((v) => !v);
    }
  };

  const handleOnboardingComplete = (_faculty: any) => {
    setOnboardingParams(null);
    try {
      window.history.replaceState({}, document.title, window.location.pathname);
    } catch {}
    setRole('faculty');
    localStorage.setItem('geval.role', 'faculty');
    setRoute('faculty-dashboard');
    localStorage.setItem('geval.route', 'faculty-dashboard');
  };

  const handleOnboardingCancel = () => {
    setOnboardingParams(null);
    try {
      window.history.replaceState({}, document.title, window.location.pathname);
    } catch {}
    setRoute('faculty-mgmt');
    localStorage.setItem('geval.route', 'faculty-mgmt');
  };

  // Full-Screen Faculty Onboarding Portal Mode
  if (route === 'onboard' || onboardingParams) {
    return (
      <Suspense fallback={<ScreenLoader />}>
        <FacultyOnboard
          initialToken={onboardingParams?.token}
          initialCode={onboardingParams?.code}
          initialName={onboardingParams?.name}
          initialEmail={onboardingParams?.email}
          initialDept={onboardingParams?.dept}
          initialSubjects={onboardingParams?.subjects}
          initialCapacity={onboardingParams?.capacity}
          onComplete={handleOnboardingComplete}
          onCancel={handleOnboardingCancel}
        />
      </Suspense>
    );
  }

  const handleOpenScript = (script: ScriptItem, schedule?: Schedule) => {
    const targetSchedule = schedule || SCHEDULES.find((s) => s.code === script.schedule) || SCHEDULES[0];
    setOpenSchedule(targetSchedule);
    setOpenScript(script);
  };

  // Full-Screen Faculty Evaluation Workspace Mode
  if (openSchedule && openScript) {
    return (
      <Suspense fallback={<ScreenLoader />}>
        <Workspace
          schedule={openSchedule}
          script={openScript}
          onSubmitEvaluation={(id, score) => {
            const match = SCRIPTS.find((s) => s.id === id);
            if (match) {
              match.status = 'completed';
              match.score = score;
            }
          }}
          onExit={() => {
            setOpenScript(null);
            setOpenSchedule(null);
          }}
        />
      </Suspense>
    );
  }

  const renderScreen = () => {
    switch (route) {
      case 'dashboard':
        return <AdminDashboard onNav={nav} />;
      case 'scan':
        return <ScanCenter onNav={nav} />;
      case 'allocation':
        return <AllocationCenter onNav={nav} />;
      case 'faculty-dashboard':
        return (
          <FacultyDashboard
            onNav={nav}
            onOpenSchedule={(s) => {
              setOpenSchedule(s);
              setOpenScript(SCRIPTS[0]);
            }}
            onOpenScript={handleOpenScript}
          />
        );
      case 'review':
        return <ReviewWorkspace onNav={nav} onOpenScript={handleOpenScript} />;
      case 'all-evals':
        return (
          <AllEvaluations
            onNav={nav}
            onOpenScript={handleOpenScript}
            initialSearch={globalSearchQuery}
          />
        );
      case 'vault':
        return <IdentityVault onNav={nav} />;
      case 'publication':
        return <ResultPublication onNav={nav} />;
      case 'analytics':
        return <Analytics onNav={nav} />;
      case 'setup':
        return <AcademicSetup onNav={nav} />;
      case 'exams':
        return <ExaminationsSetup onNav={nav} />;
      case 'faculty-mgmt':
        return <FacultyManagement onNav={nav} />;
      case 'audit':
        return <AuditLogs onNav={nav} />;
      default:
        return <PlaceholderScreen route={route} />;
    }
  };

  const crumbs = getCrumbs(role, route);

  return (
    <div
      className={
        'app-shell ' +
        (collapsed ? 'collapsed ' : '') +
        (mobileOpen ? 'mobile-open' : '')
      }
    >
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <Sidebar
        role={role}
        active={route}
        onNav={nav}
        collapsed={collapsed}
        onRoleChange={handleSetRole}
        onSearch={(q) => setGlobalSearchQuery(q)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />
      <div className="main">
        <Topbar
          crumbs={crumbs}
          onToggle={handleToggleNav}
          right={
            <div className="row gap-6 align-center">
              <button
                type="button"
                className="btn ghost small"
                onClick={() => setShowSignIn(true)}
                title="Sign in with GITAM JWT credentials"
              >
                <Icon.Lock size={12} /> Sign In
              </button>
              {(role === 'admin' || role === 'coord') && (
                <button
                  type="button"
                  className="btn ghost small"
                  onClick={() => setShowAI((v) => !v)}
                  title="AI operational assistant"
                >
                  <Icon.Sparkles size={13} style={{ color: 'var(--primary)' }} /> <span className="mobile-hide-label">Ask G-Eval</span>
                </button>
              )}
            </div>
          }
        />
        <main id="main-content" className="content" tabIndex={-1}>
          <div className="content-body">
            <Suspense fallback={<ScreenLoader />}>{renderScreen()}</Suspense>
          </div>
          <GitamFooter />
        </main>
      </div>
      {(role === 'admin' || role === 'coord') && (
        <Suspense fallback={null}>
          <AIAssistantDock open={showAI} onClose={() => setShowAI(false)} />
        </Suspense>
      )}
      <SignInModal
        open={showSignIn}
        onClose={() => setShowSignIn(false)}
        onSignedIn={(u) => handleSetRole(u.role)}
      />
    </div>
  );
}

const getCrumbs = (_role: string, route: string): string[] => {
  const labels: Record<string, string> = {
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
  return ['GITAM G-Eval', CURRENT_TERM, labels[route] || route];
};

interface PlaceholderScreenProps {
  route: string;
}

const PlaceholderScreen: React.FC<PlaceholderScreenProps> = ({ route }) => (
  <>
    <div className="page-hd">
      <div className="page-eyebrow">Academic Administration Console · GITAM</div>
      <h1 className="page-title" style={{ textTransform: 'capitalize' }}>
        {route.replace(/-/g, ' ')}
      </h1>
      <div className="page-sub">
        This administration section is configured and ready in the backend database. The hero operational flows (Control
        Center → Scan Center → Allocation Center → Faculty 3-Zone Workspace → Review &amp; Moderation → Freeze All →
        Protected Identity Vault → Result Publication Ceremony) are fully active in this session.
      </div>
    </div>
    <div className="pad-lg">
      <div className="card">
        <div className="card-body">
          <div className="col gap-16 center" style={{ padding: '80px 20px', textAlign: 'center' }}>
            <div
              style={{
                width: 64,
                height: 64,
                background: 'var(--primary-fade)',
                borderRadius: '50%',
                display: 'grid',
                placeItems: 'center',
                color: 'var(--primary)',
              }}
            >
              <Icon.FileText size={24} />
            </div>
            <div style={{ fontFamily: 'var(--f-serif)', fontSize: 20, fontWeight: 500 }}>
              Administration Module Active
            </div>
            <div className="small muted" style={{ maxWidth: 440 }}>
              All configuration data (departments, courses, examiners, and cryptographic keys) are seeded in the FastAPI
              modular monolith with WAL persistence.
            </div>
          </div>
        </div>
      </div>
    </div>
  </>
);

export default App;
