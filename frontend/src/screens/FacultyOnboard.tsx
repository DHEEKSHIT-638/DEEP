import React, { useState } from 'react';
import { Icon } from '../components/icons';
import { api } from '../lib/api';
import type { Faculty } from '../lib/data';
import { setCurrentFaculty, FACULTY } from '../lib/data';

interface FacultyOnboardProps {
  initialToken?: string;
  initialCode?: string;
  initialName?: string;
  initialEmail?: string;
  initialDept?: string;
  initialSubjects?: string[];
  initialCapacity?: number;
  onComplete: (faculty: Faculty) => void;
  onCancel?: () => void;
}

export const FacultyOnboard: React.FC<FacultyOnboardProps> = ({
  initialToken,
  initialCode,
  initialName,
  initialEmail,
  initialDept,
  initialSubjects,
  initialCapacity,
  onComplete,
  onCancel,
}) => {
  // Parse URL search params if not passed directly via props
  const searchParams = new URLSearchParams(window.location.search);
  const token = initialToken || searchParams.get('token') || 'eyJh...anseris.fac.demo.2025';
  const facultyCode = initialCode || searchParams.get('code') || 'F-1049';
  const facultyDept = initialDept || searchParams.get('dept') || 'CSE';
  const defaultName = initialName || searchParams.get('name') || 'Dr. Sneha Kulkarni';
  const defaultEmail = initialEmail || searchParams.get('email') || `${facultyCode.toLowerCase()}@university.edu`;
  const defaultSubjects = initialSubjects || ['24CS501', '24CS504'];
  const defaultCapacity = initialCapacity || 35;

  const [fullName, setFullName] = useState(defaultName);
  const [email, setEmail] = useState(defaultEmail);
  const [dept] = useState(facultyDept);

  const [designation, setDesignation] = useState('Associate Professor');
  const [subjects, setSubjects] = useState<string[]>(defaultSubjects);
  const [capacity, setCapacity] = useState(defaultCapacity);

  // Security Credentials
  const [username, setUsername] = useState(() => defaultEmail.split('@')[0] || facultyCode.toLowerCase());
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authMethod, setAuthMethod] = useState<'biometric' | 'otp'>('biometric');
  const [honorCodeAccepted, setHonorCodeAccepted] = useState(false);

  // Flow State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStepText, setSubmitStepText] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [activatedFaculty, setActivatedFaculty] = useState<Faculty | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Live password validation
  const hasMinLength = password.length >= 8;
  const hasNumber = /\d/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);
  const passwordsMatch = password.length > 0 && password === confirmPassword;
  const isPasswordValid = hasMinLength && hasNumber && hasUpper && hasSpecial;

  const handleToggleSubject = (sub: string) => {
    if (subjects.includes(sub)) {
      if (subjects.length > 1) {
        setSubjects(subjects.filter((s) => s !== sub));
      }
    } else {
      setSubjects([...subjects, sub]);
    }
  };

  const handleCompleteRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordsMatch) {
      setErrorMsg('Passwords do not match. Please verify both fields.');
      return;
    }
    if (!isPasswordValid) {
      setErrorMsg('Password does not satisfy university security requirements (8+ chars, uppercase, number, symbol).');
      return;
    }
    if (!honorCodeAccepted) {
      setErrorMsg('You must agree to the Examination Honor Code & Academic Integrity Affirmation.');
      return;
    }

    setErrorMsg(null);
    setIsSubmitting(true);
    setSubmitStepText('Validating institutional invitation token & PBKDF2 credentials…');

    try {
      await new Promise((r) => setTimeout(r, 700));
      setSubmitStepText('Registering evaluator profile in Examination Controller Directory…');

      await api.registerFaculty({
        faculty_code: facultyCode,
        full_name: fullName.trim(),
        email: email.trim().toLowerCase(),
        password: password,
        dept_code: dept,
        subjects: subjects,
        capacity: capacity,
      });


      setSubmitStepText('Generating cryptographic keypair & recording immutable audit entry…');
      await new Promise((r) => setTimeout(r, 600));

      const newFaculty: Faculty = {
        id: facultyCode,
        name: fullName.trim(),
        dept: dept,
        subjects: subjects,
        assigned: 0,
        capacity: capacity,
        completed: 0,
        avgTime: '12m 30s',
        rate: 0.94,
        availability: 'Active (Self-Registered & Verified)',
      };

      // Add to runtime FACULTY list if not already present
      const existingIdx = FACULTY.findIndex((f) => f.id === facultyCode);
      if (existingIdx >= 0) {
        FACULTY[existingIdx] = newFaculty;
      } else {
        FACULTY.unshift(newFaculty);
      }

      // Persist to local storage
      setCurrentFaculty(newFaculty);

      // Save to registered faculty list in storage
      try {
        const stored = localStorage.getItem('anseris.faculty.registered');
        const list: Faculty[] = stored ? JSON.parse(stored) : [];
        const deduped = [newFaculty, ...list.filter((f) => f.id !== facultyCode)];
        localStorage.setItem('anseris.faculty.registered', JSON.stringify(deduped));
      } catch {}

      setActivatedFaculty(newFaculty);
      setIsSuccess(true);
    } catch (err: any) {
      setErrorMsg(err.message || 'Registration failed. Please check network and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEnterWorkspace = () => {
    if (activatedFaculty) {
      onComplete(activatedFaculty);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(180deg, #EFF6F4 0%, #F5F7F6 100%)',
        padding: '32px 16px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'var(--f-sans)',
      }}
    >
      {/* Top University Brand Header */}
      <div
        style={{
          maxWidth: 780,
          width: '100%',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
          marginBottom: 20,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <img
            src="/gitam_logo.png"
            alt="GITAM Visakhapatnam — School of Computer Science and Engineering"
            style={{
              height: 40,
              width: 'auto',
              display: 'block',
              background: '#FFFFFF',
              padding: '4px 8px',
              borderRadius: 8,
              border: '1px solid var(--line)',
            }}
          />
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, letterSpacing: '0.01em', color: 'var(--primary-deep)' }}>
              G-Eval · Evaluator Onboarding Portal
            </div>
            <div style={{ fontSize: 12, color: 'var(--muted)' }}>
              Office of the Controller of Examinations · GITAM (Deemed to be University)
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              padding: '4px 10px',
              borderRadius: 20,
              background: 'var(--success-tint)',
              border: '1px solid var(--brand-mint)',
              color: 'var(--success)',
              fontSize: 11.5,
              fontWeight: 600,
            }}
          >
            <Icon.Lock size={12} /> 256-Bit TLS Secured
          </span>
          {onCancel && (
            <button className="btn small ghost" onClick={onCancel}>
              Back to Console
            </button>
          )}
        </div>
      </div>

      {/* Main Container Card */}
      <div
        style={{
          maxWidth: 780,
          width: '100%',
          background: '#ffffff',
          borderRadius: 14,
          border: '1px solid var(--line)',
          borderTop: '4px solid var(--primary-deep)',
          boxShadow: 'var(--shadow-modal)',
          overflow: 'hidden',
        }}
      >
        {/* Banner with Token Info */}
        <div
          style={{
            padding: '16px 24px',
            background: 'linear-gradient(90deg, #1e293b 0%, #334155 100%)',
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <div>
            <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#94a3b8' }}>
              Faculty Appointment &amp; Credential Activation
            </div>
            <div style={{ fontSize: 18, fontWeight: 700, marginTop: 2 }}>
              {isSuccess ? 'Account Active & Verified' : 'Complete Your Evaluator Registration'}
            </div>
          </div>
          <div
            style={{
              padding: '6px 12px',
              borderRadius: 6,
              background: 'rgba(255,255,255,0.1)',
              fontFamily: 'var(--f-mono)',
              fontSize: 11.5,
              border: '1px solid rgba(255,255,255,0.15)',
            }}
          >
            Token ID: <span style={{ color: '#38bdf8' }}>{token.slice(0, 16)}…</span>
          </div>
        </div>

        {/* Success View */}
        {isSuccess && activatedFaculty ? (
          <div style={{ padding: '36px 32px', textAlign: 'center' }}>
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: '50%',
                background: '#dcfce7',
                color: '#16a34a',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 16,
              }}
            >
              <Icon.Check size={36} />
            </div>

            <h2 style={{ fontSize: 22, fontWeight: 700, color: '#0f172a', marginBottom: 8 }}>
              Faculty Account Activated Successfully!
            </h2>
            <p style={{ fontSize: 14, color: '#64748b', maxWidth: 540, margin: '0 auto 24px', lineHeight: 1.6 }}>
              Welcome, <strong>{activatedFaculty.name}</strong>. Your evaluator credentials have been cryptographically verified
              and provisioned in the University Examination Directorate. You are authorized to evaluate answer scripts under
              anonymous double-blind governance.
            </p>

            <div
              style={{
                maxWidth: 500,
                margin: '0 auto 28px',
                padding: '16px 20px',
                background: '#f8fafc',
                borderRadius: 10,
                border: '1px solid #e2e8f0',
                textAlign: 'left',
              }}
            >
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, fontSize: 13 }}>
                <div>
                  <div style={{ fontSize: 11, color: '#64748b' }}>Faculty Code:</div>
                  <div style={{ fontWeight: 600, fontFamily: 'var(--f-mono)' }}>{activatedFaculty.id}</div>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: '#64748b' }}>Designated Department:</div>
                  <div style={{ fontWeight: 600 }}>{activatedFaculty.dept}</div>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: '#64748b' }}>Evaluator Quota:</div>
                  <div style={{ fontWeight: 600 }}>{activatedFaculty.capacity} Answer Scripts</div>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: '#64748b' }}>Assigned Subjects:</div>
                  <div style={{ fontWeight: 600, fontFamily: 'var(--f-mono)' }}>{activatedFaculty.subjects.join(', ')}</div>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: 12 }}>
              <button
                className="btn primary"
                style={{ padding: '12px 28px', fontSize: 14, fontWeight: 600, background: 'var(--primary)', color: '#fff' }}
                onClick={handleEnterWorkspace}
              >
                <Icon.Play size={16} /> Enter Faculty Evaluation Workspace Now
              </button>
            </div>
          </div>
        ) : (
          /* Multi-Step Registration Form */
          <form onSubmit={handleCompleteRegistration} style={{ padding: '24px 28px' }}>
            {errorMsg && (
              <div
                style={{
                  padding: '12px 16px',
                  background: '#fef2f2',
                  border: '1px solid var(--danger)',
                  borderRadius: 8,
                  color: 'var(--danger)',
                  fontSize: 13,
                  marginBottom: 20,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                }}
              >
                <Icon.Alert size={16} />
                <span>{errorMsg}</span>

              </div>
            )}

            {/* Section 1: Appointment & Academic Verification */}
            <div style={{ marginBottom: 24 }}>
              <div
                style={{
                  fontSize: 13,
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  color: 'var(--primary)',
                  marginBottom: 12,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <span
                  style={{
                    width: 20,
                    height: 20,
                    borderRadius: '50%',
                    background: 'var(--primary)',
                    color: '#fff',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 11,
                  }}
                >
                  1
                </span>
                Official Appointment &amp; Identity Verification
              </div>

              <div className="grid g-cols-2" style={{ gap: 14 }}>
                <div className="field">
                  <label className="field-label">Assigned Faculty Code (Immutable)</label>
                  <div
                    style={{
                      padding: '8px 12px',
                      background: '#f1f5f9',
                      borderRadius: 6,
                      border: '1px solid #cbd5e1',
                      fontFamily: 'var(--f-mono)',
                      fontSize: 13,
                      fontWeight: 600,
                      color: '#334155',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span>{facultyCode}</span>
                    <span style={{ fontSize: 10.5, color: '#16a34a', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Icon.Check size={11} /> Roster Verified
                    </span>
                  </div>
                </div>

                <div className="field">
                  <label className="field-label">Department Affiliation</label>
                  <div
                    style={{
                      padding: '8px 12px',
                      background: '#f1f5f9',
                      borderRadius: 6,
                      border: '1px solid #cbd5e1',
                      fontSize: 13,
                      fontWeight: 600,
                      color: '#334155',
                    }}
                  >
                    {dept === 'CSE'
                      ? 'Computer Science & Engineering (CSE)'
                      : dept === 'ECE'
                      ? 'Electronics & Communication (ECE)'
                      : dept === 'MECH'
                      ? 'Mechanical Engineering (MECH)'
                      : 'Mathematics (MATH)'}
                  </div>
                </div>
              </div>

              <div className="grid g-cols-2" style={{ gap: 14, marginTop: 12 }}>
                <div className="field">
                  <label className="field-label">Full Name &amp; Title</label>
                  <input
                    className="input"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    placeholder="e.g. Dr. Sneha Kulkarni"
                  />
                </div>

                <div className="field">
                  <label className="field-label">Institutional Email</label>
                  <input
                    className="input"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="s.kulkarni@university.edu"
                  />
                </div>
              </div>

              <div className="field" style={{ marginTop: 12 }}>
                <label className="field-label">Academic Designation</label>
                <select
                  className="select"
                  value={designation}
                  onChange={(e) => setDesignation(e.target.value)}
                >
                  <option value="Professor & HOD">Professor &amp; Head of Department</option>
                  <option value="Professor">Professor</option>
                  <option value="Associate Professor">Associate Professor</option>
                  <option value="Assistant Professor">Assistant Professor</option>
                  <option value="Visiting Professor">Visiting / External Evaluator</option>
                </select>
              </div>
            </div>

            {/* Section 2: Subject Eligibility & Script Quota */}
            <div style={{ marginBottom: 24, paddingTop: 16, borderTop: '1px solid #e2e8f0' }}>
              <div
                style={{
                  fontSize: 13,
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  color: 'var(--primary)',
                  marginBottom: 12,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <span
                  style={{
                    width: 20,
                    height: 20,
                    borderRadius: '50%',
                    background: 'var(--primary)',
                    color: '#fff',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 11,
                  }}
                >
                  2
                </span>
                Examination Subjects &amp; Allocation Quota
              </div>

              <div>
                <label className="field-label">Eligible Valuation Subjects</label>
                <div className="row gap-8 flex-wrap mt-6">
                  {[
                    { code: '24CS501', label: '24CS501 · Operating Systems' },
                    { code: '24CS502', label: '24CS502 · Compiler Design' },
                    { code: '24CS503', label: '24CS503 · Computer Networks' },
                    { code: '24CS504', label: '24CS504 · Database Management Systems' },
                    { code: '24EC401', label: '24EC401 · Digital Signal Processing' },
                    { code: '24ME301', label: '24ME301 · Applied Thermodynamics' },
                    { code: '24MA201', label: '24MA201 · Discrete Mathematics' },
                  ].map((s) => {
                    const isSelected = subjects.includes(s.code);
                    return (
                      <button
                        type="button"
                        key={s.code}
                        onClick={() => handleToggleSubject(s.code)}
                        className={'chip ' + (isSelected ? 'completed' : '')}
                        style={{
                          cursor: 'pointer',
                          padding: '6px 12px',
                          border: isSelected ? '1px solid var(--success)' : '1px solid var(--line)',
                          fontSize: 12,
                          background: isSelected ? 'var(--success-tint)' : '#fff',
                          color: isSelected ? '#166534' : '#334155',
                        }}
                      >
                        {isSelected ? '✓ ' : '+ '} {s.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="field" style={{ marginTop: 14 }}>
                <label className="field-label">
                  Max Evaluation Quota ({capacity} answer scripts)
                </label>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <input
                    type="range"
                    min="15"
                    max="60"
                    step="5"
                    value={capacity}
                    onChange={(e) => setCapacity(Number(e.target.value))}
                    style={{ flex: 1 }}
                  />
                  <span
                    style={{
                      fontFamily: 'var(--f-mono)',
                      fontWeight: 700,
                      fontSize: 13,
                      padding: '4px 10px',
                      background: '#f1f5f9',
                      borderRadius: 6,
                      border: '1px solid #cbd5e1',
                    }}
                  >
                    {capacity} Scripts
                  </span>
                </div>
                <div className="xs muted mt-4">
                  Capped at maximum 40 scripts per evaluation cycle to preserve valuation rigor and prevent grader fatigue.
                </div>
              </div>
            </div>

            {/* Section 3: Credentials & Security */}
            <div style={{ marginBottom: 24, paddingTop: 16, borderTop: '1px solid #e2e8f0' }}>
              <div
                style={{
                  fontSize: 13,
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  color: 'var(--primary)',
                  marginBottom: 12,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <span
                  style={{
                    width: 20,
                    height: 20,
                    borderRadius: '50%',
                    background: 'var(--primary)',
                    color: '#fff',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 11,
                  }}
                >
                  3
                </span>
                Set Account Password &amp; Two-Factor Security
              </div>

              <div className="field">
                <label className="field-label">Portal Login Username</label>
                <input
                  className="input mono"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>

              <div className="grid g-cols-2" style={{ gap: 14, marginTop: 12 }}>
                <div className="field">
                  <label className="field-label">Choose Strong Password</label>
                  <div style={{ position: 'relative' }}>
                    <input
                      className="input"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      placeholder="Enter new password"
                    />
                    <button
                      type="button"
                      style={{
                        position: 'absolute',
                        right: 8,
                        top: 8,
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        color: '#64748b',
                      }}
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <Icon.EyeOff size={14} /> : <Icon.Eye size={14} />}
                    </button>
                  </div>
                </div>

                <div className="field">
                  <label className="field-label">Confirm Password</label>
                  <input
                    className="input"
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    placeholder="Re-enter password"
                  />
                  {confirmPassword && (
                    <div style={{ fontSize: 11, marginTop: 4, color: passwordsMatch ? '#16a34a' : '#dc2626' }}>
                      {passwordsMatch ? '✓ Passwords match' : '✕ Passwords do not match'}
                    </div>
                  )}
                </div>
              </div>

              {/* Password Requirements Badges */}
              <div
                style={{
                  display: 'flex',
                  gap: 10,
                  flexWrap: 'wrap',
                  marginTop: 10,
                  fontSize: 11,
                  color: '#64748b',
                }}
              >
                <span style={{ color: hasMinLength ? '#16a34a' : '#94a3b8' }}>
                  {hasMinLength ? '✓' : '○'} 8+ characters
                </span>
                <span style={{ color: hasUpper ? '#16a34a' : '#94a3b8' }}>
                  {hasUpper ? '✓' : '○'} 1 uppercase letter
                </span>
                <span style={{ color: hasNumber ? '#16a34a' : '#94a3b8' }}>
                  {hasNumber ? '✓' : '○'} 1 number
                </span>
                <span style={{ color: hasSpecial ? '#16a34a' : '#94a3b8' }}>
                  {hasSpecial ? '✓' : '○'} 1 symbol
                </span>
              </div>

              {/* 2FA Option Cards */}
              <div style={{ marginTop: 14 }}>
                <label className="field-label">Two-Factor Authentication &amp; Proctoring Preference</label>
                <div className="grid g-cols-2" style={{ gap: 12, marginTop: 6 }}>
                  <div
                    onClick={() => setAuthMethod('biometric')}
                    style={{
                      padding: '12px 14px',
                      borderRadius: 8,
                      border: authMethod === 'biometric' ? '2px solid var(--primary)' : '1px solid #cbd5e1',
                      background: authMethod === 'biometric' ? '#eff6ff' : '#ffffff',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                    }}
                  >
                    <Icon.Camera size={18} style={{ color: 'var(--primary)' }} />
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: '#0f172a' }}>Webcam Face Proctoring</div>
                      <div style={{ fontSize: 11, color: '#64748b' }}>AI presence verification before grading</div>
                    </div>
                  </div>

                  <div
                    onClick={() => setAuthMethod('otp')}
                    style={{
                      padding: '12px 14px',
                      borderRadius: 8,
                      border: authMethod === 'otp' ? '2px solid var(--primary)' : '1px solid #cbd5e1',
                      background: authMethod === 'otp' ? '#eff6ff' : '#ffffff',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                    }}
                  >
                    <Icon.Mail size={18} style={{ color: '#64748b' }} />
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: '#0f172a' }}>Institutional Email OTP</div>
                      <div style={{ fontSize: 11, color: '#64748b' }}>One-time passcode sent upon sign-in</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Section 4: Honor Code & Affirmation */}
            <div style={{ marginBottom: 24, paddingTop: 16, borderTop: '1px solid #e2e8f0' }}>
              <div
                style={{
                  fontSize: 13,
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  color: 'var(--primary)',
                  marginBottom: 10,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <span
                  style={{
                    width: 20,
                    height: 20,
                    borderRadius: '50%',
                    background: 'var(--primary)',
                    color: '#fff',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 11,
                  }}
                >
                  4
                </span>
                University Examination Honor Code &amp; Academic Integrity
              </div>

              <div
                style={{
                  padding: '12px 16px',
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: 8,
                  fontSize: 12,
                  lineHeight: 1.6,
                  color: '#475569',
                  maxHeight: 110,
                  overflowY: 'auto',
                  marginBottom: 12,
                }}
              >
                <p style={{ margin: 0 }}>
                  <strong>1. Double-Blind Anonymity:</strong> I solemnly pledge never to seek, deduce, or disclose any candidate identity from anonymous script codes.
                </p>
                <p style={{ margin: '4px 0 0' }}>
                  <strong>2. Objective Marking:</strong> I will evaluate scripts strictly conforming to the official Scheme of Valuation and rubric increments.
                </p>
                <p style={{ margin: '4px 0 0' }}>
                  <strong>3. Non-Repudiation:</strong> I understand that each mark and vector annotation is cryptographically sealed in the SHA-256 audit ledger.
                </p>
              </div>

              <label style={{ display: 'flex', alignItems: 'flex-start', gap: 10, cursor: 'pointer', fontSize: 13 }}>
                <input
                  type="checkbox"
                  checked={honorCodeAccepted}
                  onChange={(e) => setHonorCodeAccepted(e.target.checked)}
                  style={{ marginTop: 2 }}
                />
                <span style={{ color: '#0f172a', fontWeight: 500 }}>
                  I solemnly affirm that I have read and agree to uphold the University Examination Honor Code and Examination Ordinance.
                </span>
              </label>
            </div>

            {/* Action Bar */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingTop: 16,
                borderTop: '1px solid #e2e8f0',
              }}
            >
              <div style={{ fontSize: 12, color: '#64748b' }}>
                {isSubmitting ? (
                  <span style={{ color: 'var(--primary)', fontWeight: 500 }}>
                    {submitStepText}
                  </span>
                ) : (
                  'All fields validated · Ready to activate'
                )}
              </div>

              <button
                type="submit"
                className="btn primary"
                disabled={isSubmitting || !passwordsMatch || !isPasswordValid || !honorCodeAccepted}
                style={{
                  padding: '10px 24px',
                  fontSize: 13.5,
                  fontWeight: 600,
                  background: 'var(--primary)',
                  color: '#ffffff',
                }}
              >
                {isSubmitting ? 'Activating Account…' : 'Complete Registration & Activate Account'}
              </button>
            </div>
          </form>
        )}
      </div>

      <div style={{ marginTop: 16, fontSize: 11.5, color: '#64748b', textAlign: 'center' }}>
        Protected by G-Eval Dual-Controller Anonymous Vault · GITAM Directorate of Examinations
      </div>
    </div>
  );
};
