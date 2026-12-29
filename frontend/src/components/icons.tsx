import React from 'react';

interface IconProps {
  size?: number;
  strokeWidth?: number;
  className?: string;
  style?: React.CSSProperties;
  title?: string;
}

const IconWrap: React.FC<React.PropsWithChildren<IconProps>> = ({ children, size = 16, strokeWidth = 1.5, className = '', style, title }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    style={style}
  >
    {title && <title>{title}</title>}
    {children}
  </svg>
);

export const Icon = {
  Dashboard: (p: IconProps) => <IconWrap {...p}><rect x="2" y="2" width="5" height="5" rx="1"/><rect x="9" y="2" width="5" height="5" rx="1"/><rect x="2" y="9" width="5" height="5" rx="1"/><rect x="9" y="9" width="5" height="5" rx="1"/></IconWrap>,
  Scan: (p: IconProps) => <IconWrap {...p}><path d="M2 5V3a1 1 0 0 1 1-1h2M14 5V3a1 1 0 0 0-1-1h-2M2 11v2a1 1 0 0 0 1 1h2M14 11v2a1 1 0 0 1-1 1h-2"/><path d="M4 8h8"/></IconWrap>,
  Allocation: (p: IconProps) => <IconWrap {...p}><circle cx="4" cy="4" r="2"/><circle cx="12" cy="4" r="2"/><circle cx="8" cy="12" r="2"/><path d="M5.5 5.5l1.5 4.5M10.5 5.5L9 10"/></IconWrap>,
  Schedule: (p: IconProps) => <IconWrap {...p}><rect x="2" y="3" width="12" height="11" rx="1.5"/><path d="M2 6h12M5 1v3M11 1v3"/></IconWrap>,
  Evaluate: (p: IconProps) => <IconWrap {...p}><path d="M3 2h7l3 3v9a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1z"/><path d="M10 2v3h3M5 8l2 2 4-4"/></IconWrap>,
  Review: (p: IconProps) => <IconWrap {...p}><path d="M8 1.5l2 4.2 4.5.6-3.3 3.2.8 4.5L8 11.9l-4 2.1.8-4.5L1.5 6.3l4.5-.6z"/></IconWrap>,
  Freeze: (p: IconProps) => <IconWrap {...p}><path d="M8 1v14M2 4l12 8M14 4L2 12M5 3l3 3M11 3L8 6M5 13l3-3M11 13l-3-3"/></IconWrap>,
  Vault: (p: IconProps) => <IconWrap {...p}><rect x="2" y="3" width="12" height="10" rx="1"/><circle cx="10" cy="8" r="1.5"/><path d="M10 9.5v2M6 6v4"/></IconWrap>,
  Publish: (p: IconProps) => <IconWrap {...p}><path d="M2 8l6-6 6 6M8 2v10M3 14h10"/></IconWrap>,
  Analytics: (p: IconProps) => <IconWrap {...p}><path d="M2 14h12M4 12V8M7 12V5M10 12V9M13 12V6"/></IconWrap>,
  Audit: (p: IconProps) => <IconWrap {...p}><path d="M3 2h7l3 3v9a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1z"/><path d="M5 6h6M5 9h6M5 12h3"/></IconWrap>,
  Bell: (p: IconProps) => <IconWrap {...p}><path d="M8 2a4 4 0 0 0-4 4v3l-1.5 2h11L12 9V6a4 4 0 0 0-4-4zM6 13a2 2 0 0 0 4 0"/></IconWrap>,
  Settings: (p: IconProps) => <IconWrap {...p}><circle cx="8" cy="8" r="2"/><path d="M8 1v2M8 13v2M1 8h2M13 8h2M3 3l1.4 1.4M11.6 11.6L13 13M3 13l1.4-1.4M11.6 4.4L13 3"/></IconWrap>,
  Sparkles: (p: IconProps) => <IconWrap {...p}><path d="M8 2v3M8 11v3M2 8h3M11 8h3M4 4l2 2M10 10l2 2M12 4l-2 2M6 10l-2 2"/></IconWrap>,
  Search: (p: IconProps) => <IconWrap {...p}><circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5L14 14"/></IconWrap>,
  Menu: (p: IconProps) => <IconWrap {...p}><path d="M2 4h12M2 8h12M2 12h12"/></IconWrap>,
  Chevron: (p: IconProps) => <IconWrap {...p}><path d="M6 3l4 5-4 5"/></IconWrap>,
  ChevronDown: (p: IconProps) => <IconWrap {...p}><path d="M3 6l5 4 5-4"/></IconWrap>,
  Plus: (p: IconProps) => <IconWrap {...p}><path d="M8 3v10M3 8h10"/></IconWrap>,
  Check: (p: IconProps) => <IconWrap {...p}><path d="M3 8l3.5 3.5L13 5"/></IconWrap>,
  X: (p: IconProps) => <IconWrap {...p}><path d="M3 3l10 10M13 3L3 13"/></IconWrap>,
  Alert: (p: IconProps) => <IconWrap {...p}><path d="M8 1l7 13H1z"/><path d="M8 6v4M8 12h.01"/></IconWrap>,
  Clock: (p: IconProps) => <IconWrap {...p}><circle cx="8" cy="8" r="6.5"/><path d="M8 4v4l3 2"/></IconWrap>,
  Flag: (p: IconProps) => <IconWrap {...p}><path d="M3 14V2h9l-2 3 2 3H3"/></IconWrap>,
  Pin: (p: IconProps) => <IconWrap {...p}><path d="M8 10v4M6 3h4l-.5 3 2 2v1H4.5V8l2-2z"/></IconWrap>,
  Comment: (p: IconProps) => <IconWrap {...p}><path d="M2 3h12v8H8l-3 3v-3H2z"/></IconWrap>,
  Upload: (p: IconProps) => <IconWrap {...p}><path d="M8 11V2M4 5l4-3 4 3M2 14h12"/></IconWrap>,
  Download: (p: IconProps) => <IconWrap {...p}><path d="M8 2v9M4 8l4 3 4-3M2 14h12"/></IconWrap>,
  Lock: (p: IconProps) => <IconWrap {...p}><rect x="3" y="7" width="10" height="7" rx="1"/><path d="M5 7V5a3 3 0 0 1 6 0v2"/></IconWrap>,
  Unlock: (p: IconProps) => <IconWrap {...p}><rect x="3" y="7" width="10" height="7" rx="1"/><path d="M5 7V5a3 3 0 0 1 6 0"/></IconWrap>,
  Shield: (p: IconProps) => <IconWrap {...p}><path d="M8 1l6 2v5c0 4-3 6-6 7-3-1-6-3-6-7V3z"/></IconWrap>,
  Eye: (p: IconProps) => <IconWrap {...p}><path d="M1 8s2.5-5 7-5 7 5 7 5-2.5 5-7 5-7-5-7-5z"/><circle cx="8" cy="8" r="2"/></IconWrap>,
  EyeOff: (p: IconProps) => <IconWrap {...p}><path d="M2 2l12 12M6 6a2 2 0 0 0 2.8 2.8M4 4C2 5.5 1 8 1 8s2.5 5 7 5c1.4 0 2.6-.5 3.5-1M8 3c4.5 0 7 5 7 5s-.5 1-1.5 2.2"/></IconWrap>,
  Users: (p: IconProps) => <IconWrap {...p}><circle cx="6" cy="6" r="2.5"/><path d="M1.5 13a4.5 4.5 0 0 1 9 0"/><path d="M10.5 4.5a2 2 0 0 1 0 3.8M15 12.5a4 4 0 0 0-2-3.5"/></IconWrap>,
  User: (p: IconProps) => <IconWrap {...p}><circle cx="8" cy="5.5" r="2.5"/><path d="M2 14a6 6 0 0 1 12 0"/></IconWrap>,
  FileText: (p: IconProps) => <IconWrap {...p}><path d="M3 2h7l3 3v9a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1z"/><path d="M10 2v3h3M5 8h6M5 11h6"/></IconWrap>,
  Grid: (p: IconProps) => <IconWrap {...p}><rect x="2" y="2" width="5" height="5"/><rect x="9" y="2" width="5" height="5"/><rect x="2" y="9" width="5" height="5"/><rect x="9" y="9" width="5" height="5"/></IconWrap>,
  List: (p: IconProps) => <IconWrap {...p}><path d="M2 4h12M2 8h12M2 12h12"/></IconWrap>,
  Filter: (p: IconProps) => <IconWrap {...p}><path d="M2 3h12l-4.5 6v5l-3-2V9z"/></IconWrap>,
  Sort: (p: IconProps) => <IconWrap {...p}><path d="M5 3v10M2 10l3 3 3-3M11 13V3M8 6l3-3 3 3"/></IconWrap>,
  More: (p: IconProps) => <IconWrap {...p}><circle cx="4" cy="8" r="1"/><circle cx="8" cy="8" r="1"/><circle cx="12" cy="8" r="1"/></IconWrap>,
  ArrowRight: (p: IconProps) => <IconWrap {...p}><path d="M3 8h10M9 4l4 4-4 4"/></IconWrap>,
  ArrowLeft: (p: IconProps) => <IconWrap {...p}><path d="M13 8H3M7 4L3 8l4 4"/></IconWrap>,
  Refresh: (p: IconProps) => <IconWrap {...p}><path d="M2 8a6 6 0 0 1 10-4.5L14 5M14 2v3h-3M14 8a6 6 0 0 1-10 4.5L2 11M2 14v-3h3"/></IconWrap>,
  ExternalLink: (p: IconProps) => <IconWrap {...p}><path d="M9 2h5v5M14 2L7 9M11 8v5H2V4h5"/></IconWrap>,
  Play: (p: IconProps) => <IconWrap {...p}><path d="M4 2v12l10-6z" fill="currentColor"/></IconWrap>,
  Pen: (p: IconProps) => <IconWrap {...p}><path d="M2 14l1-3 8-8 2 2-8 8-3 1zM10 4l2 2"/></IconWrap>,
  Highlight: (p: IconProps) => <IconWrap {...p}><path d="M3 14l1-3 8-8 2 2-8 8-3 1z" fill="none"/><path d="M2 14h6" strokeWidth="2.5"/></IconWrap>,
  Note: (p: IconProps) => <IconWrap {...p}><path d="M2 3h12v8H8l-3 3v-3H2z"/><path d="M5 6h6M5 8h4"/></IconWrap>,
  Undo: (p: IconProps) => <IconWrap {...p}><path d="M4 8h6a3 3 0 0 1 0 6H6M4 8l2-2M4 8l2 2"/></IconWrap>,
  Redo: (p: IconProps) => <IconWrap {...p}><path d="M12 8H6a3 3 0 0 0 0 6h4M12 8l-2-2M12 8l-2 2"/></IconWrap>,
  Trash: (p: IconProps) => <IconWrap {...p}><path d="M3 4h10M6 4V2h4v2M4 4l1 10h6l1-10M7 7v4M9 7v4"/></IconWrap>,
  Minus: (p: IconProps) => <IconWrap {...p}><path d="M3 8h10"/></IconWrap>,
  Zoom: (p: IconProps) => <IconWrap {...p}><circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5L14 14M5 7h4M7 5v4"/></IconWrap>,
  Fullscreen: (p: IconProps) => <IconWrap {...p}><path d="M2 6V2h4M14 6V2h-4M2 10v4h4M14 10v4h-4"/></IconWrap>,
  Rotate: (p: IconProps) => <IconWrap {...p}><path d="M14 8a6 6 0 0 1-10.5 4M2 8a6 6 0 0 1 10.5-4"/><path d="M12 4h2.5V1.5M4 12H1.5v2.5"/></IconWrap>,
  Save: (p: IconProps) => <IconWrap {...p}><path d="M2 2h10l2 2v10H2z"/><path d="M5 2v4h6V2M5 14v-5h6v5"/></IconWrap>,
  Send: (p: IconProps) => <IconWrap {...p}><path d="M14 2L7 9M14 2l-4 12-3-5-5-3z"/></IconWrap>,
  Info: (p: IconProps) => <IconWrap {...p}><circle cx="8" cy="8" r="6.5"/><path d="M8 7v4M8 5h.01"/></IconWrap>,
  Sun: (p: IconProps) => <IconWrap {...p}><circle cx="8" cy="8" r="3"/><path d="M8 1v1M8 14v1M1 8h1M14 8h1M3 3l.7.7M12.3 12.3l.7.7M3 13l.7-.7M12.3 3.7l.7-.7"/></IconWrap>,
  Moon: (p: IconProps) => <IconWrap {...p}><path d="M13 9.5A5.2 5.2 0 0 1 6.5 3a5.5 5.5 0 1 0 6.5 6.5z"/></IconWrap>,
  Book: (p: IconProps) => <IconWrap {...p}><path d="M2 3a1 1 0 0 1 1-1h4a2 2 0 0 1 2 2v10a1 1 0 0 0-1-1H3a1 1 0 0 1-1-1z"/><path d="M14 3a1 1 0 0 0-1-1H9a2 2 0 0 0-2 2v10a1 1 0 0 1 1-1h5a1 1 0 0 0 1-1z"/></IconWrap>,
  Camera: (p: IconProps) => <IconWrap {...p}><path d="M14.5 4.5h-2.2l-1-1.5h-6.6l-1 1.5h-2.2a1.5 1.5 0 0 0-1.5 1.5v6.5a1.5 1.5 0 0 0 1.5 1.5h13a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5z"/><circle cx="8" cy="8.75" r="2.75"/></IconWrap>,
  Mail: (p: IconProps) => <IconWrap {...p}><rect x="2" y="3" width="12" height="10" rx="1.5"/><path d="M2 5l6 4 6-4"/></IconWrap>,
};

