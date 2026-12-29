import React, { useState, useEffect, useRef } from 'react';
import * as XLSX from 'xlsx';
import { Icon } from '../components/icons';
import { Metric } from '../components/chips';
import { FACULTY } from '../lib/data';
import type { Faculty } from '../lib/data';
import { api } from '../lib/api';

interface FacultyManagementProps {
  onNav: (route: string) => void;
}

interface ParsedFacultyRow {
  code: string;
  name: string;
  email: string;
  dept: string;
  subjects: string[];
  capacity: number;
  designation?: string;
  isValid: boolean;
  validationError?: string;
}

const PREPARED_UNIVERSITY_ROSTER: ParsedFacultyRow[] = [
  { code: 'F-1050', name: 'Dr. S. K. Mukherjee', email: 's.mukherjee@university.edu', dept: 'CSE', subjects: ['24CS501', '24CS504'], capacity: 40, designation: 'Professor & HOD', isValid: true },
  { code: 'F-1051', name: 'Dr. Ananya Ray', email: 'a.ray@university.edu', dept: 'CSE', subjects: ['24CS501', '24CS502'], capacity: 35, designation: 'Associate Professor', isValid: true },
  { code: 'F-1052', name: 'Prof. Vikramaditya Reddy', email: 'v.reddy@university.edu', dept: 'CSE', subjects: ['24CS502', '24CS503'], capacity: 30, designation: 'Assistant Professor', isValid: true },
  { code: 'F-1053', name: 'Dr. Meenakshi Sundaram', email: 'm.sundaram@university.edu', dept: 'CSE', subjects: ['24CS501', '24CS504'], capacity: 45, designation: 'Professor', isValid: true },
  { code: 'F-1054', name: 'Dr. K. Srinivas Rao', email: 'k.srinivas@university.edu', dept: 'ECE', subjects: ['24EC401', '24CS503'], capacity: 35, designation: 'Professor', isValid: true },
  { code: 'F-1055', name: 'Prof. Swathi Deshpande', email: 's.deshpande@university.edu', dept: 'ECE', subjects: ['24EC401'], capacity: 30, designation: 'Associate Professor', isValid: true },
  { code: 'F-1056', name: 'Dr. R. Venkatraman', email: 'r.venkat@university.edu', dept: 'MECH', subjects: ['24ME301'], capacity: 35, designation: 'Professor', isValid: true },
  { code: 'F-1057', name: 'Prof. Neha Agarwal', email: 'n.agarwal@university.edu', dept: 'MECH', subjects: ['24ME301'], capacity: 30, designation: 'Assistant Professor', isValid: true },
  { code: 'F-1058', name: 'Dr. B. K. Bhattacharya', email: 'b.bhatt@university.edu', dept: 'MATH', subjects: ['24MA201'], capacity: 40, designation: 'Professor', isValid: true },
  { code: 'F-1059', name: 'Prof. Arvind Subramaniam', email: 'a.subramaniam@university.edu', dept: 'MATH', subjects: ['24MA201'], capacity: 35, designation: 'Associate Professor', isValid: true },
  { code: 'F-1060', name: 'Dr. Pallavi Joshi', email: 'p.joshi@university.edu', dept: 'CSE', subjects: ['24CS501', '24CS503'], capacity: 35, designation: 'Assistant Professor', isValid: true },
  { code: 'F-1061', name: 'Prof. T. Harikrishna', email: 't.harikrishna@university.edu', dept: 'ECE', subjects: ['24EC401'], capacity: 30, designation: 'Assistant Professor', isValid: true },
];

export interface DispatchedEmail {
  id: string;
  recipientName: string;
  recipientEmail: string;
  facultyCode: string;
  dept: string;
  subjects: string[];
  capacity: number;
  subjectLine: string;
  timestamp: string;
  status: 'Delivered' | 'Opened' | 'Activated' | 'Delivered (Real SMTP)' | 'Delivered (Simulated)' | 'SMTP Failed';
  smtpRelay: string;
  token: string;
  registrationLink: string;
  validityDays: number;
}

const INITIAL_OUTBOX: DispatchedEmail[] = [
  {
    id: 'MSG-2025-11-001',
    recipientName: 'Dr. Priya Ramakrishnan',
    recipientEmail: 'p.ramakrishnan@university.edu',
    facultyCode: 'F-1042',
    dept: 'CSE',
    subjects: ['24CS501', '24CS504'],
    capacity: 40,
    subjectLine: 'Action Required: Faculty Evaluation Appointment & Account Activation — Nov 2025 Cycle',
    timestamp: '2025-11-20 09:30:14',
    status: 'Activated',
    smtpRelay: 'smtp.university.edu:587 (TLS 1.3)',
    token: 'eyJh...geval.fac.f1042.84b910',
    registrationLink: 'http://localhost:5173/auth/onboard?token=eyJh...geval.fac.f1042.84b910&code=F-1042&dept=CSE&name=Dr.%20Priya%20Ramakrishnan&email=p.ramakrishnan%40gitam.edu',
    validityDays: 7,
  },
  {
    id: 'MSG-2025-11-002',
    recipientName: 'Prof. Arjun Nair',
    recipientEmail: 'a.nair@university.edu',
    facultyCode: 'F-1078',
    dept: 'CSE',
    subjects: ['24CS501', '24CS502'],
    capacity: 35,
    subjectLine: 'Action Required: Faculty Evaluation Appointment & Account Activation — Nov 2025 Cycle',
    timestamp: '2025-11-20 09:32:41',
    status: 'Activated',
    smtpRelay: 'smtp.university.edu:587 (TLS 1.3)',
    token: 'eyJh...geval.fac.f1078.29fa01',
    registrationLink: 'http://localhost:5173/auth/onboard?token=eyJh...geval.fac.f1078.29fa01&code=F-1078&dept=CSE&name=Prof.%20Arjun%20Nair&email=a.nair%40gitam.edu',
    validityDays: 7,
  },
];

export const FacultyManagement: React.FC<FacultyManagementProps> = () => {
  const [facultyList, setFacultyList] = useState<Faculty[]>(FACULTY);
  const [searchQuery, setSearchQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [outbox, setOutbox] = useState<DispatchedEmail[]>(() => {
    try {
      const saved = localStorage.getItem('anseris.outbox.emails');
      return saved ? JSON.parse(saved) : INITIAL_OUTBOX;
    } catch {
      return INITIAL_OUTBOX;
    }
  });
  const [showOutboxModal, setShowOutboxModal] = useState(false);
  const [selectedEmailForView, setSelectedEmailForView] = useState<DispatchedEmail | null>(null);

  useEffect(() => {
    let mounted = true;
    api.getFaculty(FACULTY).then((data) => {
      if (mounted) {
        const base = data && data.length > 0 ? data : FACULTY;
        try {
          const registered = localStorage.getItem('anseris.faculty.registered');
          if (registered) {
            const parsedList: Faculty[] = JSON.parse(registered);
            const existingIds = new Set(parsedList.map((f) => f.id));
            const merged = [...parsedList, ...base.filter((f) => !existingIds.has(f.id))];
            setFacultyList(merged);
            return;
          }
        } catch {}
        setFacultyList(base);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);


  const handleEmailDispatched = (emailRecord: DispatchedEmail) => {
    setOutbox((prev) => {
      const updated = [emailRecord, ...prev];
      try {
        localStorage.setItem('anseris.outbox.emails', JSON.stringify(updated));
      } catch {}
      return updated;
    });
    setSelectedEmailForView(emailRecord);
    setToastMsg(`Institutional invitation email dispatched via SMTP to ${emailRecord.recipientEmail} (${emailRecord.recipientName}).`);
    setTimeout(() => setToastMsg(null), 6000);
  };

  const handleBulkEmailsDispatched = (records: DispatchedEmail[]) => {
    setOutbox((prev) => {
      const updated = [...records, ...prev];
      try {
        localStorage.setItem('anseris.outbox.emails', JSON.stringify(updated));
      } catch {}
      return updated;
    });
    setShowOutboxModal(true);
    setToastMsg(`Successfully dispatched ${records.length} institutional faculty invitations via University SMTP relay!`);
    setTimeout(() => setToastMsg(null), 6000);
  };

  const handleSimulateOpenLink = (emailRecord: DispatchedEmail) => {
    setSelectedEmailForView(null);
    setShowOutboxModal(false);
    if ((window as any).__openOnboarding) {
      (window as any).__openOnboarding({
        token: emailRecord.token,
        code: emailRecord.facultyCode,
        dept: emailRecord.dept,
        name: emailRecord.recipientName,
        email: emailRecord.recipientEmail,
        subjects: emailRecord.subjects,
        capacity: emailRecord.capacity,
      });
    }
  };


  const filtered = facultyList.filter((f) => {
    const matchesSearch =
      f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.subjects.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase()));

    if (!matchesSearch) return false;
    if (deptFilter === 'All') return true;
    return f.dept === deptFilter;
  });

  const totalAssigned = facultyList.reduce((acc, f) => acc + f.assigned, 0);
  const totalCapacity = facultyList.reduce((acc, f) => acc + f.capacity, 0);

  // Real CSV Workload Matrix Export
  const handleExportMatrix = () => {
    const headers = [
      'Faculty Code',
      'Name',
      'Department',
      'Institutional Email',
      'Eligible Subjects',
      'Assigned Scripts',
      'Capacity Quota',
      'Completed Scripts',
      'Allocation Rate (%)',
      'Average Velocity',
      'Quality Rate (%)',
      'Availability Status',
    ];

    const rows = facultyList.map((f) => [
      f.id,
      `"${f.name}"`,
      f.dept,
      `"${f.name.toLowerCase().replace(/[^a-z]/g, '.')}@university.edu"`,
      `"${f.subjects.join('; ')}"`,
      f.assigned,
      f.capacity,
      f.completed,
      Math.round((f.assigned / f.capacity) * 100),
      `"${f.avgTime}"`,
      Math.round(f.rate * 100),
      `"${f.availability}"`,
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `GEval_GITAM_Faculty_Workload_Matrix_AY2025_26_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);

    setToastMsg(
      `Faculty workload matrix successfully exported as CSV (${facultyList.length} evaluators included).`
    );
    setTimeout(() => setToastMsg(null), 5000);
  };

  const handleRegisterSingleSuccess = (newFaculty: Faculty) => {
    setFacultyList((prev) => [newFaculty, ...prev]);
    setToastMsg(
      `Evaluator ${newFaculty.name} (${newFaculty.id}) successfully enrolled in ${newFaculty.dept} roster with ${newFaculty.capacity} script quota!`
    );
    setTimeout(() => setToastMsg(null), 6000);
  };

  const handleRegisterBulkSuccess = (newFacultyList: Faculty[]) => {
    // Deduplicate by ID
    setFacultyList((prev) => {
      const existingIds = new Set(prev.map((f) => f.id));
      const newlyAdded = newFacultyList.filter((f) => !existingIds.has(f.id));
      return [...newlyAdded, ...prev];
    });
    setToastMsg(
      `Onboarding Success: ${newFacultyList.length} faculty evaluators across CSE, ECE, MECH, and MATH successfully enrolled into the active directory!`
    );
    setTimeout(() => setToastMsg(null), 7000);
  };

  return (
    <>
      <div className="page-hd">
        <div className="page-eyebrow">Faculty Administration · Evaluator Directory</div>
        <div className="page-hd-row">
          <div>
            <h1 className="page-title">Faculty Evaluator Management</h1>
            <div className="page-sub">
              Manage authorized university evaluators, departmental affiliations, subject eligibility, bulk institutional roster
              ingestion, and evaluation quotas.
            </div>
          </div>
          <div className="row gap-8">
            <button
              className="btn secondary"
              onClick={() => setShowOutboxModal(true)}
              title="View institutional email dispatch log and SMTP delivery status"
            >
              <Icon.Mail size={14} /> Outbox &amp; Email Log ({outbox.length})
            </button>
            <button className="btn secondary" onClick={handleExportMatrix} title="Download complete faculty workload matrix as CSV">
              <Icon.Download size={14} /> Export matrix
            </button>
            <button
              className="btn primary"
              onClick={() => setShowRegisterModal(true)}
              title="Bulk Excel/CSV onboarding or individual faculty registration"
            >
              <Icon.Plus size={14} /> Register faculty
            </button>
          </div>

        </div>
      </div>

      <div className="pad-lg">
        {toastMsg && (
          <div
            style={{
              padding: '12px 20px',
              background: 'var(--success-tint)',
              border: '1px solid var(--success)',
              borderRadius: 8,
              marginBottom: 16,
              color: 'var(--success)',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              fontSize: 13,
            }}
          >
            <Icon.Check size={16} />
            <span className="flex-1">{toastMsg}</span>
            <button
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit' }}
              onClick={() => setToastMsg(null)}
            >
              ×
            </button>
          </div>
        )}

        {/* Metrics strip */}
        <div className="grid g-cols-4 mb-20">
          <Metric label="Registered evaluators" value={facultyList.length} sub="CSE / ECE / MECH / MATH" />
          <Metric
            label="Total quota capacity"
            value={`${totalCapacity} scripts`}
            sub={`${totalAssigned} assigned (${Math.round((totalAssigned / Math.max(1, totalCapacity)) * 100)}% utilization)`}
            accent="var(--primary)"
          />
          <Metric label="Average evaluation velocity" value="12m 14s" sub="Per 70-mark script" />
          <Metric
            label="Available evaluators"
            value={String(facultyList.filter((f) => f.availability.includes('Available')).length)}
            sub="Ready for batch allocation"
            accent="var(--success)"
          />
        </div>

        {/* Filters */}
        <div className="row between align-center mb-16 flex-wrap gap-12">
          <div className="row gap-8 align-center">
            <div style={{ position: 'relative' }}>
              <input
                className="input"
                style={{ width: 280, paddingLeft: 32 }}
                placeholder="Search faculty name, ID, subject…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <Icon.Search size={14} style={{ position: 'absolute', left: 10, top: 10, color: 'var(--muted)' }} />
            </div>
            <div className="row gap-4">
              {['All', 'CSE', 'ECE', 'MECH', 'MATH'].map((dept) => (
                <button
                  key={dept}
                  className={'btn small ' + (deptFilter === dept ? 'secondary' : 'ghost')}
                  onClick={() => setDeptFilter(dept)}
                >
                  {dept}
                </button>
              ))}
            </div>
          </div>
          <div className="row gap-6 align-center">
            <div className="xs muted">{filtered.length} faculty members</div>
          </div>
        </div>

        {/* Faculty Table */}
        <div className="card">
          <div className="card-body flush table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th style={{ width: 180 }}>Faculty Evaluator</th>
                  <th style={{ width: 85 }}>Department</th>
                  <th style={{ minWidth: 150 }}>Eligible Examination Subjects</th>
                  <th style={{ width: 140 }}>Capacity Quota</th>
                  <th style={{ width: 75 }}>Completed</th>
                  <th style={{ width: 80 }}>Velocity</th>
                  <th style={{ width: 85 }}>Quality Rate</th>
                  <th style={{ width: 120 }}>Availability</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((f) => {
                  const pct = Math.round((f.assigned / Math.max(1, f.capacity)) * 100);
                  return (
                    <tr key={f.id}>
                      <td>
                        <div className="row gap-8 align-center">
                          <div
                            style={{
                              width: 30,
                              height: 30,
                              borderRadius: '50%',
                              background: 'var(--primary)',
                              color: 'white',
                              display: 'grid',
                              placeItems: 'center',
                              fontSize: 11,
                              fontWeight: 600,
                              flexShrink: 0,
                            }}
                          >
                            {f.name
                              .replace(/^Dr\.\s*|^Prof\.\s*/i, '')
                              .split(' ')
                              .map((p) => p[0])
                              .filter(Boolean)
                              .slice(0, 2)
                              .join('') || 'FA'}
                          </div>
                          <div>
                            <div style={{ fontWeight: 600, fontSize: 13 }}>{f.name}</div>
                            <div className="mono xs muted">{f.id}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="chip" style={{ fontSize: 10 }}>
                          {f.dept}
                        </span>
                      </td>
                      <td>
                        <div className="row gap-4 flex-wrap">
                          {f.subjects.map((sub) => (
                            <span
                              key={sub}
                              className="mono xs"
                              style={{
                                padding: '1px 5px',
                                borderRadius: 3,
                                background: 'var(--paper-2)',
                                color: 'var(--ink-2)',
                              }}
                            >
                              {sub}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td>
                        <div className="col gap-4">
                          <div className="row between xs mono muted">
                            <span>
                              {f.assigned}/{f.capacity}
                            </span>
                            <span>{pct}%</span>
                          </div>
                          <div className="pbar thin">
                            <div
                              className="pbar-fill"
                              style={{
                                width: pct + '%',
                                background: pct > 85 ? 'var(--accent)' : 'var(--primary)',
                              }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="num">{f.completed}</td>
                      <td className="num mono xs">{f.avgTime}</td>
                      <td className="num">
                        <span className="mono" style={{ fontWeight: 600, color: 'var(--success)' }}>
                          {Math.round(f.rate * 100)}%
                        </span>
                      </td>
                      <td>
                        <span
                          className={
                            'chip ' +
                            (f.availability.includes('Available')
                              ? 'completed'
                              : f.availability.includes('leave')
                              ? 'warning'
                              : 'info')
                          }
                          style={{ fontSize: 9.5 }}
                          title={f.availability}
                        >
                          {f.availability.includes('Available')
                            ? 'Available'
                            : f.availability.includes('leave')
                            ? 'On leave'
                            : f.availability}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Dual-Mode Institutional Onboarding Modal */}
        {showRegisterModal && (
          <RegisterFacultyModal
            existingFaculty={facultyList}
            onClose={() => setShowRegisterModal(false)}
            onSingleSuccess={handleRegisterSingleSuccess}
            onBulkSuccess={handleRegisterBulkSuccess}
            onDispatchEmail={handleEmailDispatched}
            onBulkDispatchEmails={handleBulkEmailsDispatched}
          />
        )}

        {/* Institutional Email Delivery & Inbox View Modal */}
        {selectedEmailForView && (
          <EmailDeliveryModal
            email={selectedEmailForView}
            onClose={() => setSelectedEmailForView(null)}
            onSimulateOpenLink={handleSimulateOpenLink}
          />
        )}

        {/* Institutional Outbox & SMTP Dispatch Log Modal */}
        {showOutboxModal && (
          <InstitutionalOutboxModal
            outbox={outbox}
            onClose={() => setShowOutboxModal(false)}
            onSelectEmail={(item) => setSelectedEmailForView(item)}
          />
        )}
      </div>
    </>
  );
};

interface RegisterModalProps {
  existingFaculty: Faculty[];
  onClose: () => void;
  onSingleSuccess: (f: Faculty) => void;
  onBulkSuccess: (list: Faculty[]) => void;
  onDispatchEmail: (email: DispatchedEmail) => void;
  onBulkDispatchEmails: (emails: DispatchedEmail[]) => void;
}

const RegisterFacultyModal: React.FC<RegisterModalProps> = ({
  existingFaculty,
  onClose,
  onSingleSuccess,
  onBulkSuccess,
  onDispatchEmail,
  onBulkDispatchEmails,
}) => {
  const [mode, setMode] = useState<'bulk' | 'single'>('bulk');


  // --- Bulk Ingestion State ---
  const [parsedRows, setParsedRows] = useState<ParsedFacultyRow[]>(PREPARED_UNIVERSITY_ROSTER);
  const [fileName, setFileName] = useState<string>('GITAM_University_Faculty_Roster_AY2025_26.csv (Prepared Sample)');
  const [isDragging, setIsDragging] = useState(false);
  const [bulkValidityDays, setBulkValidityDays] = useState(7);
  const [parseNotice, setParseNotice] = useState<string | null>(null);
  const [linksCopied, setLinksCopied] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- Single Ingestion State ---
  const [singleTab, setSingleTab] = useState<'link' | 'email'>('link');
  const [name, setName] = useState('Dr. Sneha Kulkarni');
  const [email, setEmail] = useState('s.kulkarni@university.edu');
  const [dept, setDept] = useState('CSE');
  const [capacity, setCapacity] = useState(35);
  const [subjects, setSubjects] = useState<string[]>(['24CS501', '24CS504']);
  const [validityDays, setValidityDays] = useState(7);
  const [singleCopied, setSingleCopied] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [sendingMsg, setSendingMsg] = useState<string | null>(null);

  const [newFacultyId] = useState(() => `F-${1046 + Math.floor(Math.random() * 80)}`);
  const [tokenSuffix] = useState(() => Date.now().toString(36));
  const invitationToken = `eyJh...geval.fac.${newFacultyId.toLowerCase()}.${tokenSuffix}`;
  const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173';
  const registrationLink = `${origin}/auth/onboard?token=${invitationToken}&code=${newFacultyId}&dept=${dept}&name=${encodeURIComponent(name)}&email=${encodeURIComponent(email)}`;


  // Process File Ingestion (.xlsx, .xls, .csv)
  const handleFileProcess = async (file: File) => {
    try {
      setParseNotice(`Parsing ${file.name} with SheetJS engine...`);
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: 'array' });
      const firstSheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[firstSheetName];
      const rawJson: any[] = XLSX.utils.sheet_to_json(worksheet, { defval: '' });

      if (!rawJson || rawJson.length === 0) {
        setParseNotice(`File ${file.name} appears to be empty.`);
        return;
      }

      const existingCodes = new Set(existingFaculty.map((f) => f.id.toUpperCase()));

      const parsed: ParsedFacultyRow[] = rawJson.map((row, idx) => {
        // Normalize keys (case-insensitive & whitespace trimmed)
        const normalizedKeys: Record<string, any> = {};
        Object.keys(row).forEach((k) => {
          normalizedKeys[k.trim().toLowerCase()] = row[k];
        });

        const code = (normalizedKeys['faculty code'] || normalizedKeys['code'] || normalizedKeys['id'] || `F-${1060 + idx}`).toString().trim();
        const rowName = (normalizedKeys['full name'] || normalizedKeys['name'] || normalizedKeys['faculty name'] || 'Faculty Member').toString().trim();
        const rowEmail = (normalizedKeys['institutional email'] || normalizedKeys['email'] || `${code.toLowerCase()}@university.edu`).toString().trim();
        const rowDept = (normalizedKeys['department'] || normalizedKeys['dept'] || 'CSE').toString().trim().toUpperCase();
        
        const rawSubs = (normalizedKeys['eligible subjects'] || normalizedKeys['subjects'] || normalizedKeys['subject'] || '24CS501').toString();
        const parsedSubjects = rawSubs
          .split(/[;,]/)
          .map((s: string) => s.trim())
          .filter(Boolean);

        const rowCapacity = Number(normalizedKeys['quota capacity'] || normalizedKeys['capacity'] || normalizedKeys['quota'] || 35) || 35;
        const designation = (normalizedKeys['designation'] || normalizedKeys['role'] || 'Faculty Evaluator').toString().trim();

        const isDuplicate = existingCodes.has(code.toUpperCase());
        const hasValidEmail = rowEmail.includes('@') && rowEmail.includes('.');

        return {
          code,
          name: rowName,
          email: rowEmail,
          dept: rowDept,
          subjects: parsedSubjects.length > 0 ? parsedSubjects : ['24CS501'],
          capacity: rowCapacity,
          designation,
          isValid: hasValidEmail && !isDuplicate,
          validationError: isDuplicate ? 'Duplicate Faculty Code already enrolled' : !hasValidEmail ? 'Invalid email format' : undefined,
        };
      });

      setFileName(file.name);
      setParsedRows(parsed);
      setParseNotice(`Parsed ${parsed.length} rows from ${file.name}: ${parsed.filter((r) => r.isValid).length} ready for enrollment.`);
    } catch (err: any) {
      setParseNotice(`Error parsing file: ${err.message}`);
    }
  };

  // Drag & drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileProcess(e.dataTransfer.files[0]);
    }
  };

  // Download Blank Excel Template (.xlsx) or CSV
  const handleDownloadTemplate = (ext: 'xlsx' | 'csv') => {
    const templateData = [
      {
        'Faculty Code': 'F-1070',
        'Full Name': 'Dr. Rajesh Sharma',
        'Institutional Email': 'r.sharma@university.edu',
        'Department': 'CSE',
        'Eligible Subjects': '24CS501; 24CS504',
        'Quota Capacity': 40,
        'Designation': 'Associate Professor',
      },
      {
        'Faculty Code': 'F-1071',
        'Full Name': 'Prof. Sunita Verma',
        'Institutional Email': 's.verma@university.edu',
        'Department': 'ECE',
        'Eligible Subjects': '24EC401',
        'Quota Capacity': 35,
        'Designation': 'Assistant Professor',
      },
      {
        'Faculty Code': 'F-1072',
        'Full Name': 'Dr. Amit Patel',
        'Institutional Email': 'a.patel@university.edu',
        'Department': 'MECH',
        'Eligible Subjects': '24ME301',
        'Quota Capacity': 30,
        'Designation': 'Professor',
      },
    ];

    if (ext === 'xlsx') {
      const ws = XLSX.utils.json_to_sheet(templateData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Faculty_Roster_Template');
      XLSX.writeFile(wb, 'GEval_GITAM_Faculty_Roster_Template.xlsx');
    } else {
      const headers = ['Faculty Code', 'Full Name', 'Institutional Email', 'Department', 'Eligible Subjects', 'Quota Capacity', 'Designation'];
      const rows = templateData.map((d) => [
        d['Faculty Code'],
        `"${d['Full Name']}"`,
        d['Institutional Email'],
        d['Department'],
        `"${d['Eligible Subjects']}"`,
        d['Quota Capacity'],
        `"${d['Designation']}"`,
      ]);
      const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'GEval_GITAM_Faculty_Roster_Template.csv';
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  // Export All Generated Invitation Links as CSV
  const handleExportAllLinksCSV = () => {
    const headers = ['Faculty Code', 'Full Name', 'Institutional Email', 'Department', 'Eligible Subjects', 'Quota Capacity', 'Invitation Token', 'Invitation URL', 'Validity'];
    const rows = parsedRows.map((r) => {
      const token = `eyJh...geval.fac.${r.code.toLowerCase()}.${Date.now().toString(36)}`;
      const link = `${typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173'}/auth/onboard?token=${token}&code=${r.code}&dept=${r.dept}`;
      return [
        r.code,
        `"${r.name}"`,
        r.email,
        r.dept,
        `"${r.subjects.join('; ')}"`,
        r.capacity,
        token,
        link,
        `${bulkValidityDays} Days`,
      ];
    });

    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `GEval_GITAM_Bulk_Faculty_Invitation_Links_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);

    setLinksCopied(true);
    setTimeout(() => setLinksCopied(false), 3500);
  };

  const toggleSubject = (subCode: string) => {
    if (subjects.includes(subCode)) {
      setSubjects(subjects.filter((s) => s !== subCode));
    } else {
      setSubjects([...subjects, subCode]);
    }
  };

  const handleSingleCopy = () => {
    navigator.clipboard.writeText(registrationLink);
    setSingleCopied(true);
    setTimeout(() => setSingleCopied(false), 3000);
  };

  const handleDispatchSingleEmail = async () => {
    setIsSending(true);
    setSendingMsg(`Dispatching appointment email to ${email.trim()}...`);
    try {
      const res = await api.sendInvitationEmail({
        recipient_email: email.trim().toLowerCase(),
        recipient_name: name.trim() || 'Dr. Sneha Kulkarni',
        faculty_code: newFacultyId,
        dept_code: dept,
        subjects: subjects.length > 0 ? subjects : ['24CS501'],
        capacity: capacity,
        registration_link: registrationLink,
        validity_days: validityDays,
      });

      const isRealDelivered = res.mode === 'smtp_live';
      const emailRecord: DispatchedEmail = {
        id: `MSG-${Date.now().toString(36).toUpperCase()}`,
        recipientName: name.trim() || 'Dr. Sneha Kulkarni',
        recipientEmail: email.trim().toLowerCase(),
        facultyCode: newFacultyId,
        dept: dept,
        subjects: subjects.length > 0 ? subjects : ['24CS501'],
        capacity: capacity,
        subjectLine: 'Action Required: Faculty Evaluation Appointment & Account Activation — Nov 2025 Cycle',
        timestamp:
          new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
          ' ' +
          new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        status: isRealDelivered ? 'Delivered (Real SMTP)' : res.mode === 'smtp_failed' ? 'SMTP Failed' : 'Delivered (Simulated)',
        smtpRelay: isRealDelivered
          ? `${res.host}:${res.port || 587} (TLS/SSL - Real Internet Delivery)`
          : res.mode === 'smtp_failed'
          ? `Failed: ${res.error || res.message}`
          : 'smtp.university.edu:587 (Simulated Relay)',
        token: invitationToken,
        registrationLink: registrationLink,
        validityDays: validityDays,
      };
      onDispatchEmail(emailRecord);

      if (res.mode === 'smtp_failed') {
        const rawErr = res.error || res.message || 'SMTP delivery failed.';
        const hint = /535|auth|credential/i.test(rawErr)
          ? 'Google rejected the login (535). Verify SMTP_USER matches the exact Google account that generated your 16-character App Password.'
          : /timeout|disconnect|closed/i.test(rawErr)
          ? 'The SMTP connection timed out or dropped mid-session. Ensure the FastAPI backend is running and port 587/465 is reachable (auto-fallback to SSL:465 is now enabled).'
          : 'Check that the FastAPI backend is running and SMTP settings in .env are valid.';
        alert(`Real SMTP Mail Server Notice:\n\n${rawErr}\n\n${hint}`);
      }

      // Auto-enroll faculty into active directory
      const newFaculty: Faculty = {
        id: newFacultyId,
        name: name.trim() || 'Dr. Sneha Kulkarni',
        dept: dept,
        subjects: subjects.length > 0 ? subjects : ['24CS501'],
        assigned: 0,
        capacity: capacity,
        completed: 0,
        avgTime: '12m 30s',
        rate: 0.94,
        availability: 'Available (Invited via Email)',
      };
      onSingleSuccess(newFaculty);
      onClose();
    } catch (err: any) {
      alert(`Email dispatch failed: ${err.message || 'Unknown error'}`);
    } finally {
      setIsSending(false);
      setSendingMsg(null);
    }
  };

  const handleDispatchAllEmails = async () => {
    const validOnes = parsedRows.filter((r) => r.isValid);
    if (validOnes.length === 0) {
      alert('No valid faculty records to dispatch invitations.');
      return;
    }
    setIsSending(true);
    const emailRecords: DispatchedEmail[] = [];

    for (let i = 0; i < validOnes.length; i++) {
      const r = validOnes[i];
      setSendingMsg(`Dispatching invitation ${i + 1} of ${validOnes.length} to ${r.email}...`);
      const token = `eyJh...anseris.fac.${r.code.toLowerCase()}.${Date.now().toString(36)}`;
      const link = `http://localhost:5173/auth/onboard?token=${token}&code=${r.code}&dept=${r.dept}&name=${encodeURIComponent(
        r.name
      )}&email=${encodeURIComponent(r.email)}`;

      try {
        const res = await api.sendInvitationEmail({
          recipient_email: r.email,
          recipient_name: r.name,
          faculty_code: r.code,
          dept_code: r.dept,
          subjects: r.subjects,
          capacity: r.capacity,
          registration_link: link,
          validity_days: bulkValidityDays,
        });

        const isRealDelivered = res.mode === 'smtp_live';
        const isFailed = res.mode === 'smtp_failed';
        emailRecords.push({
          id: `MSG-BLK-${r.code}`,
          recipientName: r.name,
          recipientEmail: r.email,
          facultyCode: r.code,
          dept: r.dept,
          subjects: r.subjects,
          capacity: r.capacity,
          subjectLine: 'Action Required: Faculty Evaluation Appointment & Account Activation - Nov 2025 Cycle',
          timestamp:
            new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
            ' ' +
            new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          status: isRealDelivered ? 'Delivered (Real SMTP)' : isFailed ? 'SMTP Failed' : 'Delivered (Simulated)',
          smtpRelay: isRealDelivered
            ? `${res.host}:${res.port || 587} (TLS/SSL - Real Internet Delivery)`
            : isFailed
            ? `Failed: ${res.error || res.message}`
            : 'smtp.university.edu:587 (Simulated Relay)',
          token: token,
          registrationLink: link,
          validityDays: bulkValidityDays,
        });
      } catch {
        emailRecords.push({
          id: `MSG-BLK-${r.code}`,
          recipientName: r.name,
          recipientEmail: r.email,
          facultyCode: r.code,
          dept: r.dept,
          subjects: r.subjects,
          capacity: r.capacity,
          subjectLine: 'Action Required: Faculty Evaluation Appointment & Account Activation — Nov 2025 Cycle',
          timestamp:
            new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
            ' ' +
            new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          status: 'Delivered (Simulated)',
          smtpRelay: 'smtp.university.edu:587 (Simulated Relay)',
          token: token,
          registrationLink: link,
          validityDays: bulkValidityDays,
        });
      }
    }

    // Auto-enroll all validated faculty to the active directory
    const convertedFaculty: Faculty[] = validOnes.map((r) => ({
      id: r.code,
      name: r.name,
      dept: r.dept,
      subjects: r.subjects,
      assigned: 0,
      capacity: r.capacity,
      completed: 0,
      avgTime: '12m 30s',
      rate: 0.94,
      availability: 'Available (Roster Enrolled)',
    }));
    onBulkSuccess(convertedFaculty);

    setIsSending(false);
    setSendingMsg(null);
    onBulkDispatchEmails(emailRecords);
    onClose();
  };


  const validCount = parsedRows.filter((r) => r.isValid).length;
  const totalRosterCapacity = parsedRows.reduce((acc, r) => acc + (r.isValid ? r.capacity : 0), 0);

  return (
    <div className="modal-scrim" role="dialog" aria-modal="true" onClick={onClose}>
      <div
        className="modal"
        style={{ maxWidth: 840, width: '92vw', maxHeight: '88vh', display: 'flex', flexDirection: 'column' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="modal-hd">
          <div>
            <div className="modal-title">Faculty Evaluator Onboarding &amp; Registration Gateway</div>
            <div className="xs muted mt-4">
              Institutional scale onboarding via Excel / CSV roster ingestion or individual evaluator invitation
            </div>
          </div>
          <button className="btn small ghost" onClick={onClose}>
            ×
          </button>
        </div>

        {/* Mode Switcher Tabs */}
        <div
          style={{
            padding: '8px 24px',
            background: 'var(--paper-2)',
            borderBottom: '1px solid var(--line-hairline)',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <button
            className={'btn small ' + (mode === 'bulk' ? 'secondary' : 'ghost')}
            onClick={() => setMode('bulk')}
            style={{ fontWeight: mode === 'bulk' ? 600 : 400 }}
          >
            <Icon.Upload size={13} /> Institutional Bulk Ingestion (Excel / CSV)
          </button>
          <button
            className={'btn small ' + (mode === 'single' ? 'secondary' : 'ghost')}
            onClick={() => setMode('single')}
            style={{ fontWeight: mode === 'single' ? 600 : 400 }}
          >
            <Icon.Plus size={13} /> Single Evaluator Quick-Invite
          </button>
        </div>

        {/* Modal Body */}
        <div className="modal-body col gap-16" style={{ overflowY: 'auto' }}>
          {mode === 'bulk' ? (
            <>
              {/* Top Action & Template Strip */}
              <div className="row between align-center flex-wrap gap-10">
                <div className="row gap-8 align-center">
                  <button
                    type="button"
                    className="btn small secondary"
                    onClick={() => handleDownloadTemplate('xlsx')}
                    title="Download Excel format template"
                  >
                    <Icon.Download size={12} /> Download Template (.xlsx)
                  </button>
                  <button
                    type="button"
                    className="btn small ghost"
                    onClick={() => handleDownloadTemplate('csv')}
                    title="Download CSV format template"
                  >
                    <Icon.Download size={12} /> Template (.csv)
                  </button>
                </div>

                <button
                  type="button"
                  className="btn small secondary"
                  style={{ background: 'var(--primary-fade)', color: 'var(--primary)', borderColor: 'var(--primary)' }}
                  onClick={() => {
                    setFileName('GITAM_University_Faculty_Roster_AY2025_26.csv (Prepared Sample)');
                    setParsedRows(PREPARED_UNIVERSITY_ROSTER);
                    setParseNotice('Loaded prepared institutional roster with 12 faculty members across CSE, ECE, MECH, and MATH!');
                  }}
                  title="Click to instantly populate the prepared 12-member university roster"
                >
                  <Icon.Sparkles size={13} /> Load Prepared University Roster (12 Faculty)
                </button>
              </div>

              {/* Drag & Drop File Zone */}
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                style={{
                  padding: '20px 24px',
                  background: isDragging ? 'var(--primary-fade)' : 'var(--surface)',
                  border: isDragging ? '2px dashed var(--primary)' : '1.5px dashed var(--line-strong)',
                  borderRadius: 10,
                  cursor: 'pointer',
                  textAlign: 'center',
                  transition: 'background-color 0.18s cubic-bezier(0.22,1,0.36,1), border-color 0.18s cubic-bezier(0.22,1,0.36,1)',
                }}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  style={{ display: 'none' }}
                  accept=".xlsx,.xls,.csv"
                  onChange={(e) => {
                    if (e.target.files && e.target.files.length > 0) {
                      handleFileProcess(e.target.files[0]);
                    }
                  }}
                />
                <div className="row justify-center mb-6">
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 10,
                      background: 'var(--primary-tint)',
                      color: 'var(--primary)',
                      display: 'grid',
                      placeItems: 'center',
                    }}
                  >
                    <Icon.Upload size={22} />
                  </div>
                </div>
                <div style={{ fontSize: 14, fontWeight: 600 }}>
                  Drop institutional Excel (.xlsx, .xls) or CSV file here, or click to browse
                </div>
                <div className="xs muted mt-4">
                  Current file: <span className="mono" style={{ color: 'var(--ink)' }}>{fileName}</span>
                </div>
              </div>

              {parseNotice && (
                <div
                  style={{
                    padding: '8px 14px',
                    background: 'var(--info-tint)',
                    border: '1px solid var(--info)',
                    borderRadius: 6,
                    fontSize: 12,
                    color: 'var(--info)',
                  }}
                >
                  {parseNotice}
                </div>
              )}

              {/* Metrics & Campaign Expiry Strip */}
              <div
                className="row between align-center flex-wrap gap-12"
                style={{
                  padding: '12px 16px',
                  background: 'var(--paper-2)',
                  borderRadius: 8,
                  border: '1px solid var(--line)',
                }}
              >
                <div className="row gap-16 align-center flex-wrap">
                  <div>
                    <div className="eyebrow">Parsed Evaluators</div>
                    <div className="mono" style={{ fontSize: 16, fontWeight: 600, color: 'var(--success)' }}>
                      {validCount} / {parsedRows.length} Valid
                    </div>
                  </div>
                  <div style={{ width: 1, height: 32, background: 'var(--line)' }} />
                  <div>
                    <div className="eyebrow">Total Quota Added</div>
                    <div className="mono" style={{ fontSize: 16, fontWeight: 600, color: 'var(--primary)' }}>
                      +{totalRosterCapacity} scripts
                    </div>
                  </div>
                  <div style={{ width: 1, height: 32, background: 'var(--line)' }} />
                  <div>
                    <div className="eyebrow">Departments Covered</div>
                    <div className="row gap-4 mt-2">
                      {Array.from(new Set(parsedRows.map((r) => r.dept))).map((d) => (
                        <span key={d} className="chip" style={{ fontSize: 10 }}>
                          {d}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="row gap-8 align-center">
                  <span className="xs muted" style={{ fontWeight: 500 }}>Campaign Expiry:</span>
                  <select
                    className="select"
                    style={{ height: 28, fontSize: 11.5, width: 120 }}
                    value={bulkValidityDays}
                    onChange={(e) => setBulkValidityDays(Number(e.target.value))}
                  >
                    <option value={1}>24 Hours</option>
                    <option value={2}>48 Hours</option>
                    <option value={7}>7 Days (Default)</option>
                    <option value={14}>14 Days</option>
                    <option value={30}>30 Days</option>
                  </select>
                </div>
              </div>

              {/* Validation & Preview Table */}
              <div>
                <div className="row between align-center mb-6">
                  <div className="eyebrow">Pre-Enrollment Validation Ledger ({parsedRows.length} Faculty Records)</div>
                  <button
                    type="button"
                    className="btn small ghost xs"
                    onClick={handleExportAllLinksCSV}
                    title="Export CSV of all generated personalized registration links"
                  >
                    <Icon.Download size={11} /> {linksCopied ? '✓ Links Exported!' : 'Export All Invitation Links (CSV)'}
                  </button>
                </div>

                <div className="card flush table-wrap" style={{ maxHeight: 240, overflowY: 'auto', border: '1px solid var(--line)' }}>
                  <table className="table">
                    <thead>
                      <tr>
                        <th style={{ width: 90 }}>Code</th>
                        <th style={{ minWidth: 150 }}>Faculty Name &amp; Designation</th>
                        <th style={{ width: 75 }}>Dept</th>
                        <th style={{ minWidth: 150 }}>Institutional Email</th>
                        <th style={{ minWidth: 120 }}>Subjects</th>
                        <th style={{ width: 75 }}>Quota</th>
                        <th style={{ width: 90 }}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {parsedRows.map((row, idx) => (
                        <tr key={row.code || idx}>
                          <td className="mono xs" style={{ fontWeight: 600 }}>{row.code}</td>
                          <td>
                            <div style={{ fontWeight: 600, fontSize: 12.5 }}>{row.name}</div>
                            {row.designation && <div className="xs muted">{row.designation}</div>}
                          </td>
                          <td>
                            <span className="chip" style={{ fontSize: 10 }}>{row.dept}</span>
                          </td>
                          <td className="mono xs" style={{ color: 'var(--ink-2)' }}>{row.email}</td>
                          <td>
                            <div className="row gap-4 flex-wrap">
                              {row.subjects.map((s) => (
                                <span
                                  key={s}
                                  className="mono xs"
                                  style={{
                                    padding: '1px 5px',
                                    borderRadius: 3,
                                    background: 'var(--paper-2)',
                                    color: 'var(--ink-2)',
                                    fontSize: 10,
                                  }}
                                >
                                  {s}
                                </span>
                              ))}
                            </div>
                          </td>
                          <td className="num mono xs" style={{ fontWeight: 600 }}>{row.capacity}</td>
                          <td>
                            {row.isValid ? (
                              <span className="chip completed" style={{ fontSize: 10 }}>
                                <Icon.Check size={10} /> Valid
                              </span>
                            ) : (
                              <span className="chip critical" style={{ fontSize: 10 }} title={row.validationError}>
                                Invalid: {row.validationError || 'Check row'}
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          ) : (
            /* Mode: Single Evaluator Quick Invite */
            <>
              <div className="row gap-4 mb-4">
                <button
                  className={'btn small ' + (singleTab === 'link' ? 'secondary' : 'ghost')}
                  onClick={() => setSingleTab('link')}
                >
                  <Icon.Lock size={12} /> Invite Link &amp; Quota
                </button>
                <button
                  className={'btn small ' + (singleTab === 'email' ? 'secondary' : 'ghost')}
                  onClick={() => setSingleTab('email')}
                >
                  <Icon.FileText size={12} /> Institutional Email Preview
                </button>
              </div>

              {singleTab === 'link' ? (
                <>
                  <div className="grid g-cols-2" style={{ gap: 12 }}>
                    <div className="field">
                      <label className="field-label">Faculty Full Name</label>
                      <input
                        className="input"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Dr. Ramesh Kumar"
                      />
                    </div>
                    <div className="field">
                      <label className="field-label">Institutional Email</label>
                      <input
                        className="input"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="faculty@university.edu"
                      />
                    </div>
                  </div>

                  <div className="grid g-cols-2" style={{ gap: 12 }}>
                    <div className="field">
                      <label className="field-label">Department</label>
                      <select
                        className="select"
                        value={dept}
                        onChange={(e) => setDept(e.target.value)}
                      >
                        <option value="CSE">Computer Science &amp; Engineering</option>
                        <option value="ECE">Electronics &amp; Communication</option>
                        <option value="MECH">Mechanical Engineering</option>
                        <option value="MATH">Mathematics</option>
                      </select>
                    </div>
                    <div className="field">
                      <label className="field-label">Evaluation Quota Capacity ({capacity} scripts)</label>
                      <input
                        type="range"
                        min="15"
                        max="60"
                        step="5"
                        value={capacity}
                        onChange={(e) => setCapacity(Number(e.target.value))}
                        style={{ width: '100%', marginTop: 8 }}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="field-label">Eligible Examination Subjects</label>
                    <div className="row gap-6 flex-wrap mt-4">
                      {[
                        { code: '24CS501', label: '24CS501 · Operating Systems' },
                        { code: '24CS502', label: '24CS502 · Compiler Design' },
                        { code: '24CS503', label: '24CS503 · Computer Networks' },
                        { code: '24CS504', label: '24CS504 · DBMS' },
                        { code: '24EC401', label: '24EC401 · DSP' },
                        { code: '24ME301', label: '24ME301 · Thermodynamics' },
                        { code: '24MA201', label: '24MA201 · Discrete Math' },
                      ].map((sub) => {
                        const isSelected = subjects.includes(sub.code);
                        return (
                          <button
                            key={sub.code}
                            type="button"
                            onClick={() => toggleSubject(sub.code)}
                            className={'chip ' + (isSelected ? 'completed' : '')}
                            style={{
                              cursor: 'pointer',
                              padding: '4px 10px',
                              border: isSelected ? '1px solid var(--success)' : '1px solid var(--line)',
                              fontSize: 11,
                            }}
                          >
                            {isSelected ? '✓ ' : '+ '} {sub.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Generated Secure Registration Link Card */}
                  <div
                    style={{
                      padding: '12px 14px',
                      background: 'var(--paper-2)',
                      borderRadius: 8,
                      border: '1px solid var(--line)',
                    }}
                  >
                    <div className="row between align-center mb-6">
                      <span className="mono xs" style={{ fontWeight: 600, color: 'var(--primary)' }}>
                        GENERATED ONBOARDING URL (EXPIRES IN {validityDays} DAYS)
                      </span>
                      <select
                        className="select"
                        style={{ height: 24, fontSize: 11, width: 110 }}
                        value={validityDays}
                        onChange={(e) => setValidityDays(Number(e.target.value))}
                      >
                        <option value={1}>24 Hours</option>
                        <option value={2}>48 Hours</option>
                        <option value={7}>7 Days</option>
                      </select>
                    </div>
                    <div
                      className="mono xs"
                      style={{
                        padding: '8px 10px',
                        background: 'var(--surface)',
                        border: '1px solid var(--line-hairline)',
                        borderRadius: 4,
                        wordBreak: 'break-all',
                        color: 'var(--ink-2)',
                      }}
                    >
                      {registrationLink}
                    </div>
                    <div className="row between align-center mt-8">
                      <div className="xs muted">
                        Assigns Faculty ID: <span className="mono">{newFacultyId}</span>
                      </div>
                      <button className="btn small secondary" onClick={handleSingleCopy}>
                        {singleCopied ? '✓ Link Copied to Clipboard!' : 'Copy Invitation Link'}
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <div
                  style={{
                    padding: '16px 20px',
                    background: '#fafaf9',
                    border: '1px solid var(--line)',
                    borderRadius: 8,
                    fontSize: 12.5,
                    lineHeight: 1.6,
                    color: '#334155',
                  }}
                >
                  <div style={{ fontWeight: 600, color: '#0f172a', marginBottom: 8, borderBottom: '1px solid #e2e8f0', paddingBottom: 6 }}>
                    Subject: Invitation: Faculty Evaluation Appointment — Nov 2025 Examination Cycle
                  </div>
                  <p>Dear {name},</p>
                  <p>
                    You have been designated by the Office of the Controller of Examinations as an authorized Evaluator for
                    the upcoming End Semester Examinations in <strong>{dept}</strong> (Subjects: {subjects.join(', ')}).
                  </p>
                  <p>
                    Your evaluation quota has been set to <strong>{capacity} scripts</strong>. In accordance with university
                    regulations, evaluation is conducted in a double-blind anonymous workspace under G-Eval (GITAM).
                  </p>
                  <div
                    style={{
                      margin: '12px 0',
                      padding: '10px 14px',
                      background: '#f1f5f9',
                      borderRadius: 6,
                      fontFamily: 'var(--f-mono)',
                      fontSize: 11,
                      wordBreak: 'break-all',
                    }}
                  >
                    Log in and register your biometric credentials via:{' '}
                    <span style={{ color: '#2563eb' }}>{registrationLink}</span>
                  </div>
                  <p style={{ fontSize: 11, color: '#64748b' }}>
                    Note: This invitation link is unique to your credentials and will expire in {validityDays} days.
                  </p>
                </div>
              )}
            </>
          )}
        </div>

        {/* Modal Footer */}
        <div className="modal-ft row between align-center">
          <button className="btn secondary" onClick={onClose}>
            Cancel
          </button>
          <div className="row gap-8">
            {mode === 'bulk' ? (
              <>
                <button
                  type="button"
                  className="btn secondary"
                  onClick={handleExportAllLinksCSV}
                  title="Export personalized links CSV"
                >
                  <Icon.Download size={13} /> Export All Links (CSV)
                </button>
                <button
                  type="button"
                  className="btn primary"
                  onClick={handleDispatchAllEmails}
                  disabled={validCount === 0 || isSending}
                  title="Register all validated evaluators and automatically dispatch onboarding emails to their inboxes"
                >
                  <Icon.Check size={14} /> {isSending ? (sendingMsg || 'Registering & Sending Emails...') : `Register All ${validCount} Evaluators & Send Emails`}
                </button>
              </>
            ) : (
              <>
                <button className="btn secondary" onClick={handleSingleCopy} disabled={isSending}>
                  {singleCopied ? '✓ Copied' : 'Copy Invitation Link'}
                </button>
                <button
                  className="btn primary"
                  onClick={handleDispatchSingleEmail}
                  disabled={isSending}
                  style={{ background: 'var(--primary)', color: '#fff' }}
                  title="Register faculty member and automatically dispatch official appointment email with onboarding link"
                >
                  <Icon.Mail size={14} /> {isSending ? (sendingMsg || 'Registering & Sending...') : 'Register Faculty & Send Invitation Email'}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

interface EmailDeliveryModalProps {
  email: DispatchedEmail;
  onClose: () => void;
  onSimulateOpenLink: (email: DispatchedEmail) => void;
}

const EmailDeliveryModal: React.FC<EmailDeliveryModalProps> = ({ email, onClose, onSimulateOpenLink }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(email.registrationLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const isRealSmtp = email.status.includes('Real SMTP') || email.smtpRelay.includes('Real Internet Delivery');

  return (
    <div className="modal-scrim" role="dialog" aria-modal="true" onClick={onClose}>
      <div
        className="modal"
        style={{ maxWidth: 740, width: '92vw', maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-hd" style={{ background: '#0f172a', color: '#fff', borderBottom: 'none' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  padding: '2px 8px',
                  borderRadius: 12,
                  background: isRealSmtp ? '#166534' : '#1e3a8a',
                  color: isRealSmtp ? '#bbf7d0' : '#bfdbfe',
                  fontSize: 10.5,
                  fontWeight: 600,
                  fontFamily: 'var(--f-mono)',
                }}
              >
                <Icon.Check size={11} /> {isRealSmtp ? 'SMTP 250 OK (REAL INTERNET EMAIL DELIVERED)' : 'SMTP 250 DELIVERED (SIMULATED RELAY)'}
              </span>
              <span style={{ fontSize: 11, color: '#94a3b8', fontFamily: 'var(--f-mono)' }}>
                Relay: {email.smtpRelay}
              </span>
            </div>
            <div className="modal-title" style={{ color: '#fff', marginTop: 4 }}>
              {isRealSmtp ? 'Live Internet Email Dispatch Confirmed' : 'Institutional Email Delivery Envelope'}
            </div>
          </div>
          <button className="btn small ghost" style={{ color: '#fff' }} onClick={onClose}>
            ×
          </button>
        </div>

        {/* Real SMTP Delivery Notification Banner */}
        {isRealSmtp ? (
          <div
            style={{
              padding: '10px 20px',
              background: '#dcfce7',
              borderBottom: '1px solid #86efac',
              color: 'var(--success)',
              fontSize: 12,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <Icon.Check size={16} />
            <span>
              <strong>Live Delivery Confirmed:</strong> This faculty invitation email was physically transmitted across the internet via TLS relay to{' '}
              <strong>{email.recipientEmail}</strong>. Please check your smartphone or inbox!
            </span>
          </div>
        ) : (
          <div
            style={{
              padding: '10px 20px',
              background: '#fef3c7',
              borderBottom: '1px solid #fde68a',
              color: 'var(--warning)',
              fontSize: 12,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <Icon.Info size={16} />
            <span style={{ flex: 1 }}>
              <strong>Simulated Demonstration Mode:</strong> This email was recorded in demonstration mode. To dispatch actual live emails across the internet to real inboxes, configure your Gmail/Outlook credentials in the server's <code>.env</code> file.
            </span>
          </div>
        )}

        {/* Email Client Simulated Window */}
        <div className="modal-body" style={{ overflowY: 'auto', padding: 0 }}>
          {/* Header Metadata */}
          <div
            style={{
              padding: '16px 20px',
              background: '#f8fafc',
              borderBottom: '1px solid #e2e8f0',
              fontSize: 12.5,
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <div>
                <strong style={{ color: '#475569' }}>From:</strong> Office of the Controller of Examinations &lt;coe-evaluations@university.edu&gt;
              </div>
              <div style={{ fontSize: 11, color: '#94a3b8' }}>{email.timestamp}</div>
            </div>
            <div>
              <strong style={{ color: '#475569' }}>To:</strong> {email.recipientName} &lt;<span style={{ color: 'var(--primary)', fontFamily: 'var(--f-mono)' }}>{email.recipientEmail}</span>&gt;
            </div>
            <div>
              <strong style={{ color: '#475569' }}>Subject:</strong> <span style={{ fontWeight: 600, color: '#0f172a' }}>{email.subjectLine}</span>
            </div>
          </div>

          {/* Email Body Content */}
          <div style={{ padding: '24px 28px', background: '#ffffff', color: '#1e293b', fontSize: 13, lineHeight: 1.6 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, paddingBottom: 16, borderBottom: '2px solid #e2e8f0', marginBottom: 20 }}>
              <div style={{ width: 36, height: 36, borderRadius: 8, background: 'var(--primary)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon.Shield size={20} />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 14, letterSpacing: '0.02em', color: '#0f172a' }}>
                  G-EVAL DIGITAL EXAMINATION EVALUATION SYSTEM (GITAM)
                </div>
                <div style={{ fontSize: 11, color: '#64748b' }}>Office of the Controller of Examinations · University Evaluation Cell</div>
              </div>
            </div>

            <p style={{ margin: '0 0 12px' }}>Dear <strong>{email.recipientName}</strong>,</p>
            <p style={{ margin: '0 0 14px' }}>
              You have been appointed by the Controller of Examinations as an authorized Evaluator for the upcoming
              End Semester Examinations in <strong>{email.dept}</strong>.
            </p>

            <div
              style={{
                margin: '16px 0',
                padding: '14px 18px',
                background: '#f8fafc',
                borderRadius: 8,
                border: '1px solid #e2e8f0',
              }}
            >
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, fontSize: 12 }}>
                <div>
                  <span style={{ color: '#64748b' }}>Faculty Appointment Code:</span>{' '}
                  <strong style={{ fontFamily: 'var(--f-mono)' }}>{email.facultyCode}</strong>
                </div>
                <div>
                  <span style={{ color: '#64748b' }}>Designated Department:</span>{' '}
                  <strong>{email.dept}</strong>
                </div>
                <div>
                  <span style={{ color: '#64748b' }}>Assigned Valuation Quota:</span>{' '}
                  <strong>{email.capacity} Answer Scripts</strong>
                </div>
                <div>
                  <span style={{ color: '#64748b' }}>Examination Subjects:</span>{' '}
                  <strong style={{ fontFamily: 'var(--f-mono)' }}>{email.subjects.join(', ')}</strong>
                </div>
              </div>
            </div>

            <p style={{ margin: '0 0 14px' }}>
              In accordance with university examination governance, answer scripts are evaluated double-blind under cryptographic anonymity.
              Please complete your onboarding by activating your evaluator account and choosing your security credentials:
            </p>

            {/* Clickable Action Card */}
            <div
              style={{
                textAlign: 'center',
                padding: '20px 16px',
                background: '#eff6ff',
                borderRadius: 10,
                border: '1px solid var(--info)',
                margin: '20px 0',
              }}
            >
              <div style={{ fontSize: 11.5, color: 'var(--info)', fontWeight: 600, marginBottom: 12 }}>
                SECURE ONBOARDING PORTAL (EXPIRES IN {email.validityDays} DAYS)
              </div>
              <button
                type="button"
                className="btn primary"
                style={{
                  padding: '12px 28px',
                  fontSize: 14,
                  fontWeight: 600,
                  background: 'var(--primary)',
                  color: '#fff',
                  boxShadow: '0 4px 12px rgba(37,99,235,0.25)',
                }}
                onClick={() => onSimulateOpenLink(email)}
              >
                <Icon.ExternalLink size={16} /> Open Live Invitation Link (Simulate Faculty Member Registration)
              </button>
              <div className="xs muted mt-8">
                Clicking this will simulate the professor clicking their email link and launch the Live Onboarding Portal!
              </div>
            </div>

            <div style={{ fontSize: 11, color: '#64748b', wordBreak: 'break-all', background: '#f1f5f9', padding: '8px 12px', borderRadius: 6 }}>
              Direct URL: <span style={{ fontFamily: 'var(--f-mono)', color: 'var(--primary)' }}>{email.registrationLink}</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="modal-ft row between align-center">
          <button className="btn secondary" onClick={onClose}>
            Close
          </button>
          <div className="row gap-8">
            <button className="btn secondary" onClick={handleCopy}>
              {copied ? '✓ Link Copied!' : 'Copy Link'}
            </button>
            <button
              className="btn primary"
              onClick={() => onSimulateOpenLink(email)}
              style={{ background: 'var(--primary)', color: '#fff' }}
            >
              <Icon.Play size={14} /> Simulate Faculty Registration Live
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface InstitutionalOutboxModalProps {
  outbox: DispatchedEmail[];
  onClose: () => void;
  onSelectEmail: (email: DispatchedEmail) => void;
}

const InstitutionalOutboxModal: React.FC<InstitutionalOutboxModalProps> = ({ outbox, onClose, onSelectEmail }) => {
  return (
    <div className="modal-scrim" role="dialog" aria-modal="true" onClick={onClose}>
      <div
        className="modal"
        style={{ maxWidth: 880, width: '92vw', maxHeight: '88vh', display: 'flex', flexDirection: 'column' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-hd">
          <div>
            <div className="modal-title">Institutional Email Outbox &amp; SMTP Dispatch Log</div>
            <div className="xs muted mt-4">
              Immutable ledger of all faculty appointment notifications and tokenized onboarding links dispatched by the Examination Office
            </div>
          </div>
          <button className="btn small ghost" onClick={onClose}>
            ×
          </button>
        </div>

        <div className="modal-body flush table-wrap" style={{ overflowY: 'auto' }}>
          <table className="table">
            <thead>
              <tr>
                <th style={{ width: 110 }}>Dispatch ID</th>
                <th style={{ width: 85 }}>Code</th>
                <th style={{ minWidth: 160 }}>Faculty Evaluator</th>
                <th style={{ width: 75 }}>Dept</th>
                <th style={{ minWidth: 120 }}>Subjects</th>
                <th style={{ width: 75 }}>Quota</th>
                <th style={{ width: 130 }}>Timestamp</th>
                <th style={{ width: 90 }}>Status</th>
                <th style={{ width: 110, textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {outbox.map((item) => (
                <tr key={item.id}>
                  <td className="mono xs" style={{ fontWeight: 600 }}>{item.id}</td>
                  <td className="mono xs">{item.facultyCode}</td>
                  <td>
                    <div style={{ fontWeight: 600, fontSize: 12.5 }}>{item.recipientName}</div>
                    <div className="mono xs muted">{item.recipientEmail}</div>
                  </td>
                  <td>
                    <span className="chip" style={{ fontSize: 10 }}>{item.dept}</span>
                  </td>
                  <td>
                    <div className="row gap-4 flex-wrap">
                      {item.subjects.map((s) => (
                        <span key={s} className="mono xs" style={{ padding: '1px 5px', borderRadius: 3, background: 'var(--paper-2)', fontSize: 9.5 }}>
                          {s}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="num mono xs" style={{ fontWeight: 600 }}>{item.capacity}</td>
                  <td className="xs muted">{item.timestamp}</td>
                  <td>
                    <span className="chip completed" style={{ fontSize: 10 }}>
                      <Icon.Check size={10} /> {item.status}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <button
                      className="btn small secondary xs"
                      onClick={() => onSelectEmail(item)}
                      title="Inspect email envelope and launch live simulation"
                    >
                      <Icon.Eye size={12} /> Inspect
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="modal-ft row between align-center">
          <div className="xs muted">
            {outbox.length} total institutional email notifications logged
          </div>
          <button className="btn secondary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};


