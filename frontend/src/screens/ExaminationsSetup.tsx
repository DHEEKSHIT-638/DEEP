import React, { useState } from 'react';
import { Icon } from '../components/icons';
import { Metric } from '../components/chips';
import { QUESTION_PAPER } from '../lib/data';

interface ExaminationsSetupProps {
  onNav: (route: string) => void;
}

export const ExaminationsSetup: React.FC<ExaminationsSetupProps> = () => {
  const [selectedExam, setSelectedExam] = useState('End Semester Examination · Nov 2025');
  const [selectedSubject, setSelectedSubject] = useState('24CS501 Operating Systems');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const handleImportBlueprint = () => {
    setToastMsg('QP Blueprint schema validated and imported: 24CS501 Operating Systems (3 sections, 20 questions, 70 max marks).');
    setTimeout(() => setToastMsg(null), 4500);
  };

  const exams = [
    {
      id: 'EXAM-2025-NOV',
      title: 'End Semester Examination · Nov 2025',
      session: 'Forenoon & Afternoon',
      status: 'In Progress',
      papers: 14,
      enrolled: 1280,
      start: '2025-11-20',
      end: '2025-12-10',
    },
    {
      id: 'EXAM-2025-MID',
      title: 'Mid-Term Assessment · Sep 2025',
      session: 'Forenoon',
      status: 'Completed',
      papers: 14,
      enrolled: 1280,
      start: '2025-09-15',
      end: '2025-09-22',
    },
  ];

  return (
    <>
      <div className="page-hd">
        <div className="page-eyebrow">Examination Controller · Blueprint &amp; Sessions</div>
        <div className="page-hd-row">
          <div>
            <h1 className="page-title">Examinations &amp; Question Papers</h1>
            <div className="page-sub">
              Manage examination sessions, question paper blueprints, section layouts, mark allocations, and Bloom's
              taxonomy mapping.
            </div>
          </div>
          <div className="row gap-8">
            <button className="btn secondary" onClick={handleImportBlueprint}>
              <Icon.Upload size={14} /> Import QP Blueprint
            </button>
            <button
              className="btn primary"
              onClick={() => {
                setToastMsg('New examination cycle initialized for upcoming academic term.');
                setTimeout(() => setToastMsg(null), 4000);
              }}
            >
              <Icon.Plus size={14} /> New examination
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
              gap: 8,
              fontSize: 13,
            }}
          >
            <Icon.Check size={16} />
            <span>{toastMsg}</span>
          </div>
        )}
        <div className="grid g-cols-4 mb-20">
          <Metric label="Active exam cycles" value="1" sub="End Semester · Nov 2025" accent="var(--primary)" />
          <Metric label="Configured papers" value="14" sub="Question blueprints ready" />
          <Metric label="Total questions" value="20" sub="Part A (10) + B (4) + C (6)" />
          <Metric label="Maximum marks" value="70.0" sub="0.5-step granularity" />
        </div>

        {/* Examination cards */}
        <div className="card mb-20">
          <div className="card-hd">
            <div className="card-title">Examination Cycles</div>
          </div>
          <div className="card-body flush">
            <table className="table">
              <thead>
                <tr>
                  <th>Exam ID</th>
                  <th>Title</th>
                  <th>Sessions</th>
                  <th>Papers</th>
                  <th>Students</th>
                  <th>Dates</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {exams.map((e) => (
                  <tr
                    key={e.id}
                    onClick={() => setSelectedExam(e.title)}
                    style={{
                      cursor: 'pointer',
                      background: selectedExam === e.title ? 'var(--primary-fade)' : '',
                    }}
                  >
                    <td className="mono xs">{e.id}</td>
                    <td style={{ fontWeight: 600 }}>{e.title}</td>
                    <td className="xs">{e.session}</td>
                    <td className="num">{e.papers}</td>
                    <td className="num">{e.enrolled}</td>
                    <td className="mono xs muted">
                      {e.start} → {e.end}
                    </td>
                    <td>
                      <span
                        className={'chip ' + (e.status === 'In Progress' ? 'in-progress' : 'completed')}
                        style={{ fontSize: 10 }}
                      >
                        {e.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Question paper blueprint */}
        <div className="card">
          <div className="card-hd">
            <div>
              <div className="card-title">Question Paper Blueprint: {selectedSubject}</div>
              <div className="xs muted mt-4">
                Structured Section Architecture · 0.5 Mark Precision Stepper · Automatic Rubric Guard
              </div>
            </div>
            <div className="row gap-8 align-center">
              <select
                className="select"
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                style={{ width: 260 }}
              >
                <option>24CS501 Operating Systems</option>
                <option>24CS502 Compiler Design</option>
                <option>24CS504 Database Management Systems</option>
              </select>
              <span className="mono xs muted">Max: 70 marks</span>
            </div>
          </div>
          <div className="card-body">
            <div className="col gap-16">
              {QUESTION_PAPER.sections.map((sec) => (
                <div key={sec.code} style={{ border: '1px solid var(--line)', borderRadius: 8, overflow: 'hidden' }}>
                  <div
                    style={{
                      padding: '10px 14px',
                      background: 'var(--surface-2)',
                      borderBottom: '1px solid var(--line-hairline)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <div>
                      <span style={{ fontWeight: 600, fontSize: 13.5 }}>Section {sec.code}: {sec.name}</span>
                    </div>
                    <div className="row gap-8 align-center">
                      <span className="chip" style={{ fontSize: 10 }}>
                        {sec.questions.length} questions
                      </span>
                      <span className="mono xs" style={{ fontWeight: 600 }}>
                        Max {sec.maxMarks} marks
                      </span>
                    </div>
                  </div>

                  <div style={{ padding: 12 }}>
                    <table className="table" style={{ margin: 0 }}>
                      <thead>
                        <tr>
                          <th style={{ width: 60 }}>Q#</th>
                          <th>Prompt & Competency Requirement</th>
                          <th style={{ width: 90 }}>Type</th>
                          <th style={{ width: 90 }}>Bloom's</th>
                          <th style={{ width: 70 }}>CO</th>
                          <th style={{ width: 70 }}>Max</th>
                        </tr>
                      </thead>
                      <tbody>
                        {sec.questions.map((q) => (
                          <tr key={q.id}>
                            <td className="mono" style={{ fontWeight: 600 }}>
                              {q.code}
                            </td>
                            <td style={{ fontSize: 12.5, color: 'var(--ink-2)' }}>{q.prompt}</td>
                            <td className="xs">{q.type}</td>
                            <td>
                              <span
                                style={{
                                  padding: '2px 6px',
                                  borderRadius: 3,
                                  fontSize: 10,
                                  fontFamily: 'var(--f-mono)',
                                  background: 'var(--paper-2)',
                                  color: 'var(--ink-2)',
                                }}
                              >
                                {q.bloom || 'Apply'}
                              </span>
                            </td>
                            <td className="mono xs">{q.co || 'CO1'}</td>
                            <td className="mono num" style={{ fontWeight: 600 }}>
                              {q.max}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
