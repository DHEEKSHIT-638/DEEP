import React, { useState, useEffect } from 'react';
import { Icon } from './icons';
import { ROLES, NAV } from '../lib/data';

interface SidebarProps {
  role: string;
  active: string;
  onNav: (route: string) => void;
  collapsed: boolean;
  onRoleChange: (newRole: string) => void;
  onSearch?: (query: string) => void;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  role,
  active,
  onNav,
  collapsed,
  onRoleChange,
  onSearch,
  mobileOpen = false,
  onCloseMobile,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const nav = NAV[role] || [];

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      const q = searchQuery.trim();
      if (onSearch) onSearch(q);
      onNav('all-evals');
      if (onCloseMobile) onCloseMobile();
    }
  };

  const handleItemClick = (key: string) => {
    onNav(key);
    if (onCloseMobile) onCloseMobile();
  };

  const activeRoleShort = ROLES.find((r) => r.id === role)?.short || 'Admin';
  const avatarInitials =
    role === 'faculty' ? 'PR' : role === 'reviewer' ? 'MK' : role === 'scanner' ? 'SK' : role === 'coord' ? 'AN' : 'RB';
  const displayName =
    role === 'faculty'
      ? 'Dr. Priya Ramakrishnan'
      : role === 'reviewer'
      ? 'Dr. Meera Krishnan'
      : role === 'scanner'
      ? 'S. Kulkarni'
      : role === 'coord'
      ? 'A. Nair'
      : 'Dr. R. Balasubramanian';

  return (
    <>
      {mobileOpen && (
        <div
          className="sidebar-scrim"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}
      <aside className="sidebar" aria-label="Primary navigation">
        <div className="sb-brand">
          <div className="sb-gitam-logo-wrap">
            <img
              src="/gitam_logo.png"
              alt="GITAM Visakhapatnam — School of Computer Science and Engineering"
              className="sb-gitam-logo"
            />
          </div>
          <div className="sb-brand-row">
            <div className="sb-brand-mark" aria-hidden="true">G</div>
            <div className="sb-brand-name-wrap">
              <div className="sb-brand-name">G-Eval</div>
              <div className="sb-brand-sub">Exam Valuation · v3.0</div>
            </div>
          </div>
        </div>

        <div className="sb-role">
          <label className="sb-role-label" htmlFor="role-switcher">Signed in as</label>
          <select
            id="role-switcher"
            className="sb-role-select"
            value={role}
            onChange={(e) => {
              onRoleChange(e.target.value);
              if (onCloseMobile) onCloseMobile();
            }}
          >
            {ROLES.map((r) => (
              <option key={r.id} value={r.id}>
                {r.short}
              </option>
            ))}
          </select>
        </div>

        <div className="sb-search">
          <div className="sb-search-wrap">
            <input
              type="search"
              aria-label="Search Script IDs or subjects"
              className="sb-search-input"
              placeholder="Search Script IDs…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleSearchKeyDown}
            />
            <span className="sb-search-kbd" aria-hidden="true">↵</span>
          </div>
        </div>

        <nav className="sb-nav">
          {nav.map((sec, i) => (
            <React.Fragment key={i}>
              <div className="sb-nav-section">{sec.section}</div>
              {sec.items.map((item) => {
                const IconComp = Icon[item.icon as keyof typeof Icon];
                const isActive = active === item.key;
                return (
                  <button
                    type="button"
                    key={item.key}
                    className={'sb-nav-item ' + (isActive ? 'active' : '')}
                    onClick={() => handleItemClick(item.key)}
                    title={collapsed ? item.label : undefined}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    <span className="sb-nav-icon" aria-hidden="true">
                      {IconComp && <IconComp size={16} />}
                    </span>
                    <span className="sb-nav-label">{item.label}</span>
                    {item.badge !== undefined && item.badge > 0 && (
                      <span className="sb-nav-badge" aria-label={`${item.badge} pending`}>
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </React.Fragment>
          ))}
        </nav>

        <div className="sb-foot">
          <div className="sb-avatar" aria-hidden="true">{avatarInitials}</div>
          <div className="sb-foot-text">
            <div className="sb-foot-name" title={displayName}>{displayName}</div>
            <div className="sb-foot-role">{activeRoleShort} · GITAM</div>
          </div>
        </div>
      </aside>
    </>
  );
};

interface TopbarProps {
  crumbs: string[];
  right?: React.ReactNode;
  onToggle: () => void;
}

function formatSessionDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const Topbar: React.FC<TopbarProps> = ({ crumbs = [], right, onToggle }) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [readIds, setReadIds] = useState<Set<number>>(() => new Set());
  const [sessionElapsed, setSessionElapsed] = useState<number>(() => {
    try {
      const startStr = sessionStorage.getItem('geval.session_start');
      if (startStr) {
        const start = Number(startStr);
        if (!Number.isNaN(start)) return Math.max(0, Math.floor((Date.now() - start) / 1000));
      }
      sessionStorage.setItem('geval.session_start', String(Date.now()));
    } catch {}
    return 0;
  });

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved =
      typeof window !== 'undefined'
        ? localStorage.getItem('geval-theme') || localStorage.getItem('anseris-theme')
        : null;
    if (saved === 'dark' || saved === 'light') return saved;
    return typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  });

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSessionElapsed((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('geval-theme', theme);
    } catch {}
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const notifications = [
    { id: 1, title: 'Evaluation ready to freeze', time: '10m ago', text: '24CS502 · Compiler Design has 2 scripts ready for seal.', tone: 'var(--brand-gold)' },
    { id: 2, title: 'Scan exception flagged', time: '25m ago', text: 'BATCH-2025-TH-002 has 3 pages requiring manual barcode resolution.', tone: 'var(--danger)' },
    { id: 3, title: 'Delta alert triggered', time: '1h ago', text: 'ANON-24OS-8497 flagged for Chief Examiner review (|E1 - E2| = 8.0 marks).', tone: 'var(--warning)' },
    { id: 4, title: 'Integrity chain verified', time: '3h ago', text: 'All 1,429 SHA-256 block hashes validated with zero discrepancies.', tone: 'var(--success)' },
  ];

  const unreadCount = notifications.filter((n) => !readIds.has(n.id)).length;

  const markRead = (id: number) => {
    setReadIds((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  };

  return (
    <header className="topbar">
      <button
        type="button"
        className="topbar-toggle"
        onClick={onToggle}
        title="Toggle navigation sidebar"
        aria-label="Toggle navigation sidebar"
      >
        <Icon.Menu size={18} />
      </button>
      <nav className="crumbs" aria-label="Breadcrumb">
        {crumbs.map((c, i) => (
          <React.Fragment key={i}>
            {i > 0 && <span className="crumb-sep" aria-hidden="true">/</span>}
            <span className={'crumb ' + (i === crumbs.length - 1 ? 'leaf' : 'link')}>{c}</span>
          </React.Fragment>
        ))}
      </nav>
      <div className="topbar-actions">
        {right}
        <div className="status-chip" title="Optical barcode and ingestion pipeline active">
          <span className="dot" aria-hidden="true" /> Scan engine online
        </div>
        <div className="session-timer" aria-label="Active session duration">
          Session {formatSessionDuration(sessionElapsed)}
        </div>

        <div style={{ position: 'relative' }}>
          <button
            type="button"
            className="topbar-btn icon-only"
            title="System notifications"
            aria-label={`Notifications (${unreadCount} unread)`}
            aria-expanded={showNotifications}
            onClick={() => setShowNotifications((v) => !v)}
          >
            <div style={{ position: 'relative', display: 'grid', placeItems: 'center' }}>
              <Icon.Bell size={16} />
              {unreadCount > 0 && (
                <span
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    top: -3,
                    right: -3,
                    width: 7,
                    height: 7,
                    background: 'var(--accent)',
                    borderRadius: '50%',
                  }}
                />
              )}
            </div>
          </button>

          {showNotifications && (
            <div
              role="region"
              aria-label="System alerts"
              style={{
                position: 'absolute',
                top: 42,
                right: 0,
                width: 340,
                maxWidth: 'calc(100vw - 24px)',
                background: 'var(--surface)',
                border: '1px solid var(--line)',
                borderRadius: 10,
                boxShadow: 'var(--shadow-pop)',
                zIndex: 100,
                padding: '12px 0',
              }}
            >
              <div className="row between align-center" style={{ padding: '0 16px 10px', borderBottom: '1px solid var(--line-hairline)' }}>
                <span style={{ fontWeight: 600, fontSize: 13 }}>System Alerts</span>
                <button
                  type="button"
                  className="btn ghost small"
                  style={{ fontSize: 11, padding: '2px 6px' }}
                  onClick={() => setReadIds(new Set(notifications.map((n) => n.id)))}
                >
                  Mark all read
                </button>
              </div>
              <div style={{ maxHeight: 320, overflowY: 'auto' }}>
                {notifications.map((n) => {
                  const isRead = readIds.has(n.id);
                  return (
                    <button
                      type="button"
                      key={n.id}
                      style={{
                        width: '100%',
                        textAlign: 'left',
                        display: 'block',
                        padding: '10px 16px',
                        borderBottom: '1px solid var(--line-hairline)',
                        background: isRead ? 'transparent' : 'var(--primary-fade)',
                        cursor: 'pointer',
                      }}
                      onClick={() => markRead(n.id)}
                    >
                      <div className="row between align-center mb-4">
                        <span style={{ fontSize: 12, fontWeight: 600, color: n.tone }}>{n.title}</span>
                        <span className="mono xs muted">{n.time}</span>
                      </div>
                      <div className="xs muted" style={{ lineHeight: 1.45 }}>{n.text}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          className="topbar-btn icon-only"
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {theme === 'dark' ? <Icon.Sun size={16} /> : <Icon.Moon size={16} />}
        </button>
      </div>
    </header>
  );
};

export const GitamFooter: React.FC = () => (
  <footer className="gitam-footer">
    <div className="gitam-footer-brand">
      <span
        style={{
          width: 8,
          height: 8,
          borderRadius: '50%',
          background: 'var(--brand-gold)',
          display: 'inline-block',
        }}
        aria-hidden="true"
      />
      <span>GITAM (Deemed to be University) · School of Computer Science &amp; Engineering</span>
    </div>
    <div className="gitam-footer-meta">
      G-Eval Digital Examination Platform · Visakhapatnam · Hyderabad · Bengaluru
    </div>
  </footer>
);

interface GovernanceModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  eyebrow?: string;
  children: React.ReactNode;
  confirmLabel?: string;
  confirmTone?: string;
  onConfirm: (reason: string) => void;
  reasonRequired?: boolean;
  sealText?: string;
}

export const GovernanceModal: React.FC<GovernanceModalProps> = ({
  open,
  onClose,
  title,
  eyebrow,
  children,
  confirmLabel,
  confirmTone = 'seal',
  onConfirm,
  reasonRequired = true,
  sealText,
}) => {
  const [reason, setReason] = useState('');
  const [ack, setAck] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="modal-scrim" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="gov-modal-title">
      <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 560 }}>
        <div className="modal-hd row gap-16 align-center">
          <div className="seal" aria-hidden="true">
            {sealText ? sealText : <Icon.Shield size={24} strokeWidth={2.2} />}
          </div>
          <div>
            {eyebrow && <div className="modal-eyebrow">{eyebrow}</div>}
            <div className="modal-title" id="gov-modal-title">{title}</div>
          </div>
        </div>
        <div className="modal-body">
          {children}
          {reasonRequired && (
            <div className="field mt-16">
              <label className="field-label field-required" htmlFor="gov-reason-input">
                Reason for this action (audit log)
              </label>
              <textarea
                id="gov-reason-input"
                className="textarea"
                placeholder="This will be permanently recorded in the audit trail…"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
              <div className="field-hint">The reason is visible to auditors and the Exam Controller.</div>
            </div>
          )}
          <label className="row gap-8 align-center mt-8" style={{ cursor: 'pointer' }}>
            <input type="checkbox" checked={ack} onChange={(e) => setAck(e.target.checked)} />
            <span className="small">I understand this action is recorded and cannot be silently reversed.</span>
          </label>
        </div>
        <div className="modal-ft">
          <div className="xs muted">Governance action · signed with your session identity</div>
          <div className="modal-ft-actions">
            <button type="button" className="btn secondary" onClick={onClose}>
              Cancel
            </button>
            <button
              type="button"
              className={'btn ' + confirmTone}
              disabled={(reasonRequired && reason.trim().length < 4) || !ack}
              onClick={() => onConfirm(reason)}
            >
              {confirmLabel || 'Confirm'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
