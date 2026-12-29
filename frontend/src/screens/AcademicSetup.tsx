import React, { useState } from 'react';
import { Icon } from '../components/icons';
import { Metric } from '../components/chips';
import { DEPARTMENTS, SUBJECTS } from '../lib/data';
import type { Subject, Department } from '../lib/data';

interface AcademicSetupProps {
  onNav: (route: string) => void;
}

export const AcademicSetup: React.FC<AcademicSetupProps> = () => {
  const [tab, setTab] = useState<'departments' | 'subjects' | 'regulations'>('subjects');
  const [deptList] = useState<Department[]>(DEPARTMENTS);
  const [subjectList, setSubjectList] = useState<Subject[]>(SUBJECTS);
  const [showAddSubject, setShowAddSubject] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Form state for adding subject
  const [newCode, setNewCode] = useState('');
  const [newName, setNewName] = useState('');
  const [newDept, setNewDept] = useState('CSE');
  const [newSem, setNewSem] = useState(5);
  const [newCredits, setNewCredits] = useState(4);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleAddSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode.trim() || !newName.trim()) return;

    const added: Subject = {
      code: newCode.trim(),
      name: newName.trim(),
      dept: newDept,
      semester: Number(newSem),
      credits: Number(newCredits),
      eligible: 6,
      tag: newCode.slice(2, 4),
    };

    setSubjectList([added, ...subjectList]);
    setShowAddSubject(false);
    setNewCode('');
    setNewName('');
    setSuccessMsg(`Subject ${added.code} (${added.name}) added to academic curriculum.`);
    setTimeout(() => setSuccessMsg(null), 4000);
  };

  const filteredSubjects = subjectList.filter(
    (s) =>
      s.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.dept.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleExportCatalog = () => {
    const headers = ['Course Code', 'Course Title', 'Department', 'Semester', 'Credits', 'Eligible Evaluators', 'Tag'];
    const rows = subjectList.map((s) => [
      s.code,
      `"${s.name}"`,
      s.dept,
      s.semester,
      s.credits,
      s.eligible,
      s.tag || '',
    ]);
    const csvContent = [headers.join(','), ...rows.map((r: any[]) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `GEval_GITAM_Academic_Catalog_AY2025_26_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    setSuccessMsg(`Academic course catalog successfully exported as CSV (${subjectList.length} courses).`);
    setTimeout(() => setSuccessMsg(null), 4000);
  };

  return (
    <>
      <div className="page-hd">
        <div className="page-eyebrow">Academic Administration · Curricula & Setup</div>
        <div className="page-hd-row">
          <div>
            <h1 className="page-title">Academic Setup & Course Catalog</h1>
            <div className="page-sub">
              Configure university departments, semester offerings, courses, credits, and academic evaluation
              regulations.
            </div>
          </div>
          <div className="row gap-8">
            <button className="btn secondary" onClick={handleExportCatalog}>
              <Icon.Download size={14} /> Export catalog
            </button>
            <button className="btn primary" onClick={() => setShowAddSubject(true)}>
              <Icon.Plus size={14} /> Add course
            </button>
          </div>
        </div>
      </div>

      <div className="pad-lg">
        {successMsg && (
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
              gap: 8,
              fontSize: 13,
            }}
          >
            <Icon.Check size={16} />
            <span>{successMsg}</span>
          </div>
        )}

        <div className="grid g-cols-4 mb-20">
          <Metric label="Academic departments" value={deptList.length} sub="All active" />
          <Metric label="Course catalog" value={subjectList.length} sub="Undergraduate & PG" />
          <Metric label="Active evaluations" value="847" sub="Scripts in cycle" accent="var(--primary)" />
          <Metric label="Curriculum standard" value="R-2024" sub="OBE & Bloom's taxonomy" />
        </div>

        {/* Tab selector */}
        <div className="row gap-6 mb-16">
          <button
            className={'btn ' + (tab === 'subjects' ? 'secondary' : 'ghost')}
            onClick={() => setTab('subjects')}
          >
            Subjects & Courses ({subjectList.length})
          </button>
          <button
            className={'btn ' + (tab === 'departments' ? 'secondary' : 'ghost')}
            onClick={() => setTab('departments')}
          >
            Departments ({deptList.length})
          </button>
          <button
            className={'btn ' + (tab === 'regulations' ? 'secondary' : 'ghost')}
            onClick={() => setTab('regulations')}
          >
            Evaluation Regulations
          </button>
        </div>

        {tab === 'subjects' && (
          <>
            <div className="row between align-center mb-12">
              <div style={{ position: 'relative' }}>
                <input
                  className="input"
                  style={{ width: 280, paddingLeft: 32 }}
                  placeholder="Filter by subject code, name, dept…"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <Icon.Search size={14} style={{ position: 'absolute', left: 10, top: 10, color: 'var(--muted)' }} />
              </div>
              <div className="xs muted">{filteredSubjects.length} courses listed</div>
            </div>

            <div className="card">
              <table className="table">
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Course Name</th>
                    <th>Department</th>
                    <th>Semester</th>
                    <th>Credits</th>
                    <th>Eligible Faculty</th>
                    <th>Max Marks</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSubjects.map((s) => (
                    <tr key={s.code}>
                      <td>
                        <span className="mono" style={{ fontWeight: 600, color: 'var(--primary)' }}>
                          {s.code}
                        </span>
                      </td>
                      <td style={{ fontWeight: 500 }}>{s.name}</td>
                      <td>
                        <span className="chip" style={{ fontSize: 10 }}>
                          {s.dept}
                        </span>
                      </td>
                      <td className="num">Sem {s.semester}</td>
                      <td className="num">{s.credits}</td>
                      <td className="num">{s.eligible} faculty</td>
                      <td className="num">70</td>
                      <td>
                        <button type="button" className="btn small ghost" aria-label="View department details">
                          <Icon.ArrowRight size={12} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {tab === 'departments' && (
          <div className="grid g-cols-2" style={{ gap: 16 }}>
            {deptList.map((d) => (
              <div key={d.code} className="card">
                <div className="card-hd">
                  <div className="row gap-8 align-center">
                    <div
                      style={{
                        width: 32,
                        height: 32,
                        background: 'var(--primary-fade)',
                        borderRadius: 6,
                        display: 'grid',
                        placeItems: 'center',
                        color: 'var(--primary)',
                        fontFamily: 'var(--f-mono)',
                        fontWeight: 700,
                        fontSize: 12,
                      }}
                    >
                      {d.code}
                    </div>
                    <div>
                      <div style={{ fontSize: 15, fontWeight: 600 }}>{d.name}</div>
                      <div className="xs muted">Head: {d.head}</div>
                    </div>
                  </div>
                  <span className="chip completed" style={{ fontSize: 10 }}>
                    Active
                  </span>
                </div>
                <div className="card-body">
                  <div className="row between xs" style={{ padding: '6px 0', borderBottom: '1px solid var(--line-hairline)' }}>
                    <span className="muted">Course Offerings</span>
                    <span className="mono" style={{ fontWeight: 600 }}>
                      {subjectList.filter((s) => s.dept === d.code).length} courses
                    </span>
                  </div>
                  <div className="row between xs" style={{ padding: '6px 0', borderBottom: '1px solid var(--line-hairline)' }}>
                    <span className="muted">Department Code</span>
                    <span className="mono">{d.code}</span>
                  </div>
                  <div className="row between xs" style={{ padding: '6px 0' }}>
                    <span className="muted">Security Tier</span>
                    <span className="mono" style={{ color: 'var(--vault-seal)' }}>
                      AES-256-GCM Vault
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'regulations' && (
          <div className="card">
            <div className="card-hd">
              <div className="card-title">Academic Evaluation Framework · R-2024</div>
              <div className="seal" style={{ width: 44, height: 44 }}>
                <Icon.Shield size={20} strokeWidth={2.2} />
              </div>
            </div>
            <div className="card-body">
              <div className="col gap-12" style={{ fontSize: 13.5, color: 'var(--ink-2)', lineHeight: 1.7 }}>
                <p>
                  <strong>Section 1 · Anonymity Protocol:</strong> All evaluated answer scripts must have student identity details
                  (name, roll number, barcode) completely suppressed from the evaluator interface. Only the cryptographic
                  token (<span className="mono">ANON-24XX-XXXX</span>) is accessible during evaluation.
                </p>
                <p>
                  <strong>Section 2 · Step-Granularity &amp; Rubrics:</strong> Marks must be entered in 0.5-mark increments. No
                  question score may exceed the allocated question maximum. Optional question rules (best N of M) are
                  enforced automatically.
                </p>
                <p>
                  <strong>Section 3 · Moderation Delta Alert:</strong> In dual-evaluation cycles, when the mark discrepancy
                  between Evaluator 1 and Evaluator 2 exceeds 15% of the total script marks, an automated Delta Alert is
                  raised and routed to the Chief Examiner Review Queue.
                </p>
                <p>
                  <strong>Section 4 · Evaluation Freeze &amp; Result Decoding:</strong> Freezing locks mark entries permanently.
                  Result decoding requires dual-signoff from two Exam Controllers and formal audit justification.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Add Subject Modal */}
      {showAddSubject && (
        <div className="modal-scrim" role="dialog" aria-modal="true" onClick={() => setShowAddSubject(false)}>
          <div className="modal" style={{ maxWidth: 460 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-hd">
              <div className="modal-title">Add New Course to Catalog</div>
            </div>
            <form onSubmit={handleAddSubject}>
              <div className="modal-body col gap-12">
                <div className="field">
                  <label className="field-label field-required">Course Code</label>
                  <input
                    className="input mono"
                    placeholder="e.g. 24CS505"
                    value={newCode}
                    onChange={(e) => setNewCode(e.target.value)}
                    required
                  />
                </div>
                <div className="field">
                  <label className="field-label field-required">Course Name</label>
                  <input
                    className="input"
                    placeholder="e.g. Artificial Intelligence & Machine Learning"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    required
                  />
                </div>
                <div className="grid g-cols-3 gap-8">
                  <div className="field">
                    <label className="field-label">Department</label>
                    <select className="select" value={newDept} onChange={(e) => setNewDept(e.target.value)}>
                      {deptList.map((d) => (
                        <option key={d.code} value={d.code}>
                          {d.code}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <label className="field-label">Semester</label>
                    <input
                      type="number"
                      className="input"
                      value={newSem}
                      min={1}
                      max={8}
                      onChange={(e) => setNewSem(Number(e.target.value))}
                    />
                  </div>
                  <div className="field">
                    <label className="field-label">Credits</label>
                    <input
                      type="number"
                      className="input"
                      value={newCredits}
                      min={1}
                      max={6}
                      onChange={(e) => setNewCredits(Number(e.target.value))}
                    />
                  </div>
                </div>
              </div>
              <div className="modal-ft">
                <button type="button" className="btn secondary" onClick={() => setShowAddSubject(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn primary">
                  Save Course
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
