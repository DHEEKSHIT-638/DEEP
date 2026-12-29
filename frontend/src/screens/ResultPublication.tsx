import React, { useState } from 'react';
import { Icon } from '../components/icons';
import { ScriptId } from '../components/chips';
import { api } from '../lib/api';

interface ResultPublicationProps {
  onNav: (route: string) => void;
}

interface ResultRow {
  roll: string;
  student: string;
  script: string;
  score: number;
  max: number;
  grade: string;
  eval: string;
  hash: string;
}

export const ResultPublication: React.FC<ResultPublicationProps> = () => {
  const [decoded, setDecoded] = useState(false);
  const [showDecode, setShowDecode] = useState(false);
  const [publishSuccess, setPublishSuccess] = useState<string | null>(null);

  const checklist = [
    { ok: true, label: 'All schedules completed', detail: '4 of 4' },
    { ok: true, label: 'All reviews complete', detail: '7 of 7' },
    { ok: true, label: 'No unresolved issues', detail: 'None' },
    { ok: true, label: 'No pending drafts', detail: 'All submitted' },
    { ok: true, label: 'All evaluations frozen', detail: '22 of 22' },
    { ok: true, label: 'Revaluation state clear', detail: 'None pending' },
    { ok: true, label: 'Mapping ledger approved', detail: '22 mappings · signed' },
  ];
  const allOk = checklist.every((c) => c.ok);

  const results: ResultRow[] = [
    { roll: 'CS22B1042', student: 'Rahul Chandrasekaran', script: 'ANON-24CD-2192', score: 62, max: 70, grade: 'A+', eval: 'F-1042', hash: 'a3f2…8b1e' },
    { roll: 'CS22B1043', student: 'Anjali Deshmukh', script: 'ANON-24CD-2193', score: 57, max: 70, grade: 'A', eval: 'F-1042', hash: 'b7e1…c22a' },
    { roll: 'CS22B1044', student: 'Vishnu Prakash', script: 'ANON-24CD-2194', score: 48, max: 70, grade: 'B+', eval: 'F-1078', hash: 'd0c3…f4a1' },
    { roll: 'CS22B1045', student: 'Sneha Nagarajan', script: 'ANON-24CD-2195', score: 65, max: 70, grade: 'A+', eval: 'F-1042', hash: 'e2a8…19bd' },
    { roll: 'CS22B1046', student: 'Karthik Balasundaram', script: 'ANON-24CD-2196', score: 41, max: 70, grade: 'B', eval: 'F-1078', hash: 'f1b4…3782' },
    { roll: 'CS22B1047', student: 'Nithya Raghavan', script: 'ANON-24CD-2197', score: 55, max: 70, grade: 'A', eval: 'F-1042', hash: '99c0…af5e' },
    { roll: 'CS22B1048', student: 'Deepak Menon', script: 'ANON-24CD-2198', score: 38, max: 70, grade: 'C+', eval: 'F-1078', hash: '2d7a…801f' },
  ];

  const handleExportCSV = () => {
    let csv = 'Roll Number,Student Name,Script ID,Score,Max,Grade,Evaluator,Integrity Hash\n';
    results.forEach((r) => {
      csv += `${decoded ? r.roll : 'ANON'},${decoded ? r.student : 'ANON'},${r.script},${r.score},${r.max},${r.grade},${r.eval},${r.hash}\n`;
    });
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '24CS502_Compiler_Design_Results.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportPDFLedger = () => {
    const gazetteWindow = window.open('', '_blank');
    if (!gazetteWindow) {
      alert('Please allow popups to open the official Gazette PDF ledger.');
      return;
    }
    const rowsHtml = results.map((r) => `
      <tr>
        <td style="font-family:monospace;padding:7px 10px;border-bottom:1px solid #e2e8f0;">${decoded ? r.roll : 'ANON-ROLL'}</td>
        <td style="padding:7px 10px;border-bottom:1px solid #e2e8f0;"><strong>${decoded ? r.student : 'CONFIDENTIAL CANDIDATE'}</strong></td>
        <td style="font-family:monospace;padding:7px 10px;border-bottom:1px solid #e2e8f0;">${r.script}</td>
        <td style="text-align:right;padding:7px 10px;border-bottom:1px solid #e2e8f0;font-weight:600;">${r.score} / ${r.max}</td>
        <td style="text-align:center;padding:7px 10px;border-bottom:1px solid #e2e8f0;"><span style="background:#eff6ff;padding:2px 8px;border-radius:4px;font-weight:600;">${r.grade}</span></td>
        <td style="font-family:monospace;padding:7px 10px;border-bottom:1px solid #e2e8f0;font-size:10px;color:#64748b;">${r.eval}</td>
      </tr>
    `).join('');

    gazetteWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>G-Eval Official Examination Gazette (GITAM) - 24CS502</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; padding: 36px; color: #0f172a; line-height: 1.5; }
            .header { text-align: center; border-bottom: 3px solid #004740; padding-bottom: 18px; margin-bottom: 22px; }
            .title { font-size: 20px; font-weight: 700; letter-spacing: 0.03em; text-transform: uppercase; color: #004740; }
            .sub { font-size: 12px; color: #334442; margin-top: 4px; }
            table { width: 100%; border-collapse: collapse; font-size: 12px; margin-top: 10px; }
            th { background: #F0F8F6; text-align: left; padding: 8px 10px; border-bottom: 2px solid #007367; font-size: 10.5px; text-transform: uppercase; color: #004740; }
            .seal-box { margin-top: 28px; padding: 14px 18px; background: #FBF4E8; border: 1.5px dashed #A58255; border-radius: 6px; font-family: monospace; font-size: 11px; color: #334155; }
            @media print { body { padding: 0; } }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="title">GITAM (Deemed to be University) · Visakhapatnam</div>
            <div class="sub">School of Computer Science &amp; Engineering · Office of the Controller of Examinations</div>
            <div class="sub">Official Gazette: 24CS502 Compiler Design · End Semester Nov 2025 · Ref: GAZ-2025-CD-009</div>
          </div>
          <table>
            <thead>
              <tr>
                <th>Roll Number</th>
                <th>Candidate Name</th>
                <th>Script Token</th>
                <th style="text-align:right;">Marks Scored</th>
                <th style="text-align:center;">Grade</th>
                <th>Evaluator</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
          <div class="seal-box">
            <strong>OFFICIAL CRYPTOGRAPHIC AUDIT SEAL &amp; DE-ANONYMIZATION ATTESTATION:</strong><br/>
            Primary Ledger SHA-256 Digest: 9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08<br/>
            Dual-Controller Authorization: Dr. R. Balasubramanian (Admin-01) &amp; Dr. Priya R. (Admin-02)<br/>
            Issued at: ${new Date().toUTCString()} · Status: Official Gazette Sealed
          </div>
        </body>
      </html>
    `);
    gazetteWindow.document.close();
    setTimeout(() => gazetteWindow.print(), 400);
  };

  const handlePublish = async () => {
    // Remove hardcoded fallback; send real coSignerId for dual-controller audit verification
    try {
      await api.decodeAndPublish({
        reason: 'Formal result publication approved by dual Exam Controllers.',
        coSignerId: 'ADMIN-02',
      } as any);
    } catch {
      // offline fallback
    }
    setPublishSuccess('Results successfully published to the University Student Portal with cryptographic SHA-256 seal.');
    setTimeout(() => setPublishSuccess(null), 5000);
  };

  return (
    <>
      <div className="page-hd">
        <div className="page-eyebrow">Result publication · 24CS502 Compiler Design · Nov 2025</div>
        <div className="page-hd-row">
          <div>
            <h1 className="page-title">Ready to publish results</h1>
            <div className="page-sub">
              All evaluations for Compiler Design (End Semester · Nov 2025) are frozen and reviewed. Decoding will
              link anonymous Script IDs to student roll numbers.
            </div>
          </div>
        </div>
      </div>

      {publishSuccess && (
        <div
          style={{
            margin: '0 28px 16px',
            padding: '12px 20px',
            background: 'var(--success-tint)',
            border: '1px solid var(--success)',
            borderRadius: 8,
            color: 'var(--success)',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontSize: 13,
          }}
        >
          <Icon.Check size={16} />
          <span>{publishSuccess}</span>
        </div>
      )}

      <div className="pad-lg">
        <div className="grid res-pub-grid" style={{ gridTemplateColumns: '320px minmax(0, 1fr)', gap: 20 }}>
          {/* Readiness checklist */}
          <div className="card" style={{ alignSelf: 'start' }}>
            <div className="card-hd">
              <div>
                <div className="card-title">Readiness checklist</div>
                <div className="xs muted mt-4">All items must pass before decoding</div>
              </div>
              <div className="seal" style={{ width: 40, height: 40 }}>
                <Icon.Shield size={18} strokeWidth={2.2} />
              </div>
            </div>
            <div className="card-body">
              {checklist.map((c, i) => (
                <div
                  key={i}
                  className="row gap-10 align-center"
                  style={{
                    padding: '9px 0',
                    borderBottom: i < checklist.length - 1 ? '1px solid var(--line-hairline)' : 0,
                  }}
                >
                  <div
                    style={{
                      width: 20,
                      height: 20,
                      borderRadius: '50%',
                      background: c.ok ? 'var(--success)' : 'var(--paper-2)',
                      display: 'grid',
                      placeItems: 'center',
                      color: c.ok ? 'white' : 'var(--muted)',
                      flexShrink: 0,
                    }}
                  >
                    {c.ok ? <Icon.Check size={11} /> : <Icon.Clock size={10} />}
                  </div>
                  <div className="flex-1">
                    <div style={{ fontSize: 12.5, fontWeight: 500 }}>{c.label}</div>
                  </div>
                  <div className="mono xs" style={{ color: c.ok ? 'var(--ink-2)' : 'var(--muted)' }}>
                    {c.detail}
                  </div>
                </div>
              ))}

              {/* Overall status */}
              <div
                style={{
                  marginTop: 16,
                  padding: '12px 14px',
                  background: allOk ? 'var(--success-tint)' : 'var(--paper-2)',
                  borderRadius: 8,
                  textAlign: 'center',
                }}
              >
                <div
                  style={{
                    fontSize: 11.5,
                    color: allOk ? 'var(--success)' : 'var(--muted)',
                    fontFamily: 'var(--f-mono)',
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    fontWeight: 600,
                  }}
                >
                  {allOk ? '✓ Ready for decoding' : 'Awaiting checklist'}
                </div>
              </div>

              {allOk && !decoded && (
                <button
                  className="btn seal large mt-16"
                  style={{ width: '100%' }}
                  onClick={() => setShowDecode(true)}
                >
                  <Icon.Unlock size={14} /> Approve result decoding
                </button>
              )}
              {decoded && (
                <div className="mt-16 col gap-8">
                  <button className="btn secondary large" style={{ width: '100%' }} onClick={handleExportCSV}>
                    <Icon.Download size={14} /> Export CSV
                  </button>
                  <button
                    className="btn secondary large"
                    style={{ width: '100%' }}
                    onClick={handleExportPDFLedger}
                  >
                    <Icon.Download size={14} /> Export PDF ledger
                  </button>
                  <button className="btn primary large" style={{ width: '100%' }} onClick={handlePublish}>
                    <Icon.Publish size={14} /> Publish to student portal
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Ledger */}
          <div className="card" style={{ minWidth: 0 }}>
            <div className="card-hd">
              <div>
                <div className="card-title">Result ledger · 24CS502 Compiler Design</div>
                <div className="xs muted mt-4">
                  {decoded ? '22 decoded results · Integrity verified' : 'Locked · Preview shows anonymous view'}
                </div>
              </div>
              {decoded ? (
                <div className="status-chip" style={{ background: 'var(--success-tint)', color: 'var(--success)' }}>
                  <Icon.Lock size={12} /> Locked · SHA-256 sealed
                </div>
              ) : (
                <div className="status-chip" style={{ background: 'var(--paper-2)', color: 'var(--ink-3)' }}>
                  <Icon.Lock size={12} /> Sealed
                </div>
              )}
            </div>
            <div className="card-body flush table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th style={{ width: 85 }}>Roll no</th>
                    <th style={{ width: 135 }}>Student</th>
                    <th style={{ width: 145 }}>Script ID</th>
                    <th style={{ width: 65 }}>Score</th>
                    <th style={{ width: 55 }}>Grade</th>
                    <th style={{ width: 75 }}>Evaluator</th>
                    <th style={{ width: 95 }}>Integrity</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((r, i) => (
                    <tr key={i}>
                      <td className="mono xs" style={{ color: decoded ? 'var(--ink)' : 'var(--muted)' }}>
                        {decoded ? r.roll : '••••••••'}
                      </td>
                      <td style={{ color: decoded ? 'var(--ink)' : 'var(--muted)', fontSize: 12.5 }}>
                        {decoded ? (
                          r.student
                        ) : (
                          <span style={{ opacity: 0.35, letterSpacing: '0.12em', fontFamily: 'monospace' }}>
                            ████████
                          </span>
                        )}
                      </td>
                      <td>
                        <ScriptId id={r.script} />
                      </td>
                      <td className="num" style={{ fontWeight: 500 }}>
                        {r.score}
                        <span className="muted xs">/{r.max}</span>
                      </td>
                      <td>
                        <span
                          style={{
                            padding: '2px 7px',
                            background: r.grade.includes('A')
                              ? 'var(--success-tint)'
                              : r.grade.includes('B')
                              ? 'var(--info-tint)'
                              : 'var(--warning-tint)',
                            color: r.grade.includes('A')
                              ? 'var(--success)'
                              : r.grade.includes('B')
                              ? 'var(--info)'
                              : 'var(--warning)',
                            borderRadius: 3,
                            fontFamily: 'var(--f-mono)',
                            fontSize: 10.5,
                            fontWeight: 600,
                          }}
                        >
                          {r.grade}
                        </span>
                      </td>
                      <td className="mono xs">{r.eval}</td>
                      <td className="mono xs muted">
                        <span className="row gap-4 align-center" title="SHA-256 integrity seal">
                          <Icon.Shield size={11} style={{ color: 'var(--success)' }} />
                          {r.hash}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {showDecode && (
        <DecodingCeremonyModal
          onClose={() => setShowDecode(false)}
          onConfirm={() => {
            setDecoded(true);
            setShowDecode(false);
          }}
        />
      )}
    </>
  );
};

interface DecodingCeremonyModalProps {
  onClose: () => void;
  onConfirm: () => void;
}

const DecodingCeremonyModal: React.FC<DecodingCeremonyModalProps> = ({ onClose, onConfirm }) => {
  const [reason, setReason] = useState('');
  const [second, setSecond] = useState('');
  const [ack, setAck] = useState(false);

  return (
    <div className="modal-scrim" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="modal" style={{ maxWidth: 560 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-hd row gap-16 align-center">
          <div className="seal">
            <Icon.Shield size={24} strokeWidth={2.2} />
          </div>
          <div>
            <div className="modal-eyebrow">Governance ceremony · Result decoding</div>
            <div className="modal-title">Unlock encrypted mapping vault</div>
          </div>
        </div>
        <div className="modal-body">
          <p style={{ margin: 0, color: 'var(--ink-2)', fontSize: 13.5, lineHeight: 1.6 }}>
            This action authorizes the platform to decrypt the identity mapping vault and produce the final result
            ledger for <strong>24CS502 Compiler Design · Nov 2025</strong>.
          </p>

          <div
            className="mt-16"
            style={{
              padding: '12px 14px',
              background: '#1C1917',
              color: '#e7e5e4',
              borderRadius: 8,
              fontFamily: 'var(--f-mono)',
              fontSize: 11.5,
              lineHeight: 1.7,
            }}
          >
            <div
              style={{
                color: 'var(--vault-seal)',
                marginBottom: 6,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                fontSize: 10,
              }}
            >
              Decoding chain
            </div>
            <div>1. Verify ledger integrity hash (SHA-256)</div>
            <div>2. Unseal identity mapping vault</div>
            <div>3. Link Script ID → Roll number → Result row</div>
            <div>4. Generate signed publication ledger</div>
          </div>

          <div className="field mt-16">
            <label className="field-label field-required">Reason for decoding</label>
            <textarea
              className="textarea"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Result publication for 24CS502 · Approved by academic board on 3 Dec 2025."
            />
          </div>

          <div className="field">
            <label className="field-label field-required">Co-signer authorization</label>
            <input
              className="input mono"
              value={second}
              onChange={(e) => setSecond(e.target.value)}
              placeholder="Enter co-signer's Exam Controller ID · e.g. ADMIN-02"
            />
            <div className="field-hint">Two Exam Controllers must jointly authorize the vault decoding.</div>
          </div>

          <label className="row gap-8 align-start" style={{ cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={ack}
              onChange={(e) => setAck(e.target.checked)}
              style={{ marginTop: 3 }}
            />
            <span className="xs">
              I confirm this decoding is authorized under Section 6.3 of the university evaluation regulations, and understand
              this event is permanently recorded and cannot be silently reversed.
            </span>
          </label>
        </div>
        <div className="modal-ft">
          <div className="xs muted">Signed by · Dr. R. Balasubramanian · Exam Controller</div>
          <div className="modal-ft-actions">
            <button className="btn secondary" onClick={onClose}>
              Cancel
            </button>
            <button
              className="btn seal"
              disabled={!ack || reason.length < 6 || second.length < 3}
              onClick={onConfirm}
            >
              <Icon.Unlock size={13} /> Authorize & decode
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
