import React, { useState } from 'react';
import { Icon } from './icons';
import { SUBJECTS, CURRENT_FACULTY } from '../lib/data';
import type { Schedule, ScriptItem, QuestionPaperStructure, SectionItem, QuestionItem } from '../lib/data';

interface CreateInternalExamModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated: (newSchedule: Schedule, newScripts: ScriptItem[], paper: QuestionPaperStructure) => void;
}

export const CreateInternalExamModal: React.FC<CreateInternalExamModalProps> = ({
  isOpen,
  onClose,
  onCreated,
}) => {
  const [subjectCode, setSubjectCode] = useState('24CS501');
  const [assessmentTitle, setAssessmentTitle] = useState('Continuous Internal Assessment (CIA-1) · Unit Quiz');
  const [category, setCategory] = useState<'Quiz' | 'Mid-Term' | 'Class Test' | 'Lab'>('Quiz');
  const [totalMarks, setTotalMarks] = useState<number>(25.0);
  const [duration, setDuration] = useState('45 Minutes');
  const [batchSection, setBatchSection] = useState('CSE-V Sem · Section A');
  const [scriptsCount, setScriptsCount] = useState(25);

  // Question items
  const [questions, setQuestions] = useState<
    Array<{
      id: string;
      code: string;
      type: 'MCQ' | 'Short Answer' | 'Long Answer';
      prompt: string;
      max: number;
      step: number;
      options?: string[];
      answerIdx?: number;
      co: string;
      bloom: string;
    }>
  >([
    {
      id: 'Q1',
      code: 'Q.1',
      type: 'MCQ',
      prompt: 'Which scheduling policy is optimal for minimizing average waiting time?',
      max: 1.0,
      step: 1.0,
      options: ['FCFS', 'SJF (Preemptive)', 'Round Robin', 'Priority Scheduling'],
      answerIdx: 1,
      co: 'CO2',
      bloom: 'Understand',
    },
    {
      id: 'Q2',
      code: 'Q.2',
      type: 'MCQ',
      prompt: 'What condition is strictly required to prevent deadlock occurrence in Coffman conditions?',
      max: 1.0,
      step: 1.0,
      options: ['Hold and Wait', 'Mutual Exclusion', 'No Preemption', 'Elimination of Circular Wait'],
      answerIdx: 3,
      co: 'CO3',
      bloom: 'Understand',
    },
    {
      id: 'Q3',
      code: 'Q.3',
      type: 'MCQ',
      prompt: 'Belady\'s anomaly can occur in which page replacement algorithm?',
      max: 1.0,
      step: 1.0,
      options: ['FIFO', 'LRU', 'Optimal', 'Clock'],
      answerIdx: 0,
      co: 'CO4',
      bloom: 'Remember',
    },
    {
      id: 'Q4',
      code: 'Q.4',
      type: 'MCQ',
      prompt: 'Which system call creates a duplicate child process in UNIX?',
      max: 1.0,
      step: 1.0,
      options: ['exec()', 'fork()', 'wait()', 'exit()'],
      answerIdx: 1,
      co: 'CO1',
      bloom: 'Remember',
    },
    {
      id: 'Q5',
      code: 'Q.5',
      type: 'MCQ',
      prompt: 'A semaphore initialized to 1 is commonly known as a:',
      max: 1.0,
      step: 1.0,
      options: ['Counting semaphore', 'Binary / Mutex semaphore', 'Monitor variable', 'Spinlock lock'],
      answerIdx: 1,
      co: 'CO2',
      bloom: 'Understand',
    },
    {
      id: 'Q6',
      code: 'Q.6',
      type: 'Short Answer',
      prompt: 'Explain the working principle of the Banker\'s Algorithm for deadlock avoidance with a 3-process example.',
      max: 5.0,
      step: 0.5,
      co: 'CO3',
      bloom: 'Apply',
    },
    {
      id: 'Q7',
      code: 'Q.7',
      type: 'Short Answer',
      prompt: 'Differentiate between internal and external memory fragmentation. How does paging eliminate external fragmentation?',
      max: 5.0,
      step: 0.5,
      co: 'CO4',
      bloom: 'Analyze',
    },
    {
      id: 'Q8',
      code: 'Q.8',
      type: 'Long Answer',
      prompt: 'Consider processes P1 (burst 8), P2 (burst 4), P3 (burst 9), P4 (burst 5) arriving at t=0. Draw Gantt charts for FCFS and Round Robin (q=3) and compute average turnaround time.',
      max: 10.0,
      step: 0.5,
      co: 'CO2',
      bloom: 'Apply',
    },
  ]);

  if (!isOpen) return null;

  const currentTotalMarks = questions.reduce((sum, q) => sum + (q.max || 0), 0);
  const isBalanced = Math.abs(currentTotalMarks - totalMarks) < 0.01;

  // Preset templates
  const loadPreset = (preset: 'gitam_cia' | 'mcq_only' | 'descriptive_only') => {
    if (preset === 'gitam_cia') {
      setTotalMarks(25.0);
      setAssessmentTitle('GITAM CIA-1 Assessment · Operating Systems (25M)');
      setCategory('Quiz');
      setQuestions([
        { id: 'Q1', code: 'Q.1', type: 'MCQ', prompt: 'Which CPU scheduling algorithm is preemptive by definition?', max: 1.0, step: 1.0, options: ['FCFS', 'SRTF', 'Non-preemptive Priority', 'Batch'], answerIdx: 1, co: 'CO2', bloom: 'Understand' },
        { id: 'Q2', code: 'Q.2', type: 'MCQ', prompt: 'Semaphore wait() operation decrements the semaphore value when:', max: 1.0, step: 1.0, options: ['s <= 0', 's > 0', 's == 1', 's < 0'], answerIdx: 1, co: 'CO2', bloom: 'Remember' },
        { id: 'Q3', code: 'Q.3', type: 'MCQ', prompt: 'Which memory management scheme suffers from external fragmentation?', max: 1.0, step: 1.0, options: ['Paging', 'Segmentation', 'Virtual Memory', 'Inverted Page Table'], answerIdx: 1, co: 'CO4', bloom: 'Understand' },
        { id: 'Q4', code: 'Q.4', type: 'MCQ', prompt: 'Thrashing occurs when:', max: 1.0, step: 1.0, options: ['Page fault rate is zero', 'Processes spend more time paging than executing', 'CPU utilization is 100%', 'Disk is fragmented'], answerIdx: 1, co: 'CO4', bloom: 'Understand' },
        { id: 'Q5', code: 'Q.5', type: 'MCQ', prompt: 'Which condition prevents circular wait?', max: 1.0, step: 1.0, options: ['Linear ordering of resource types', 'Holding no resources', 'Preemption by timer', 'Spooling'], answerIdx: 0, co: 'CO3', bloom: 'Apply' },
        { id: 'Q6', code: 'Q.6', type: 'Short Answer', prompt: 'Describe critical section problem and Peterson’s solution proof.', max: 5.0, step: 0.5, co: 'CO2', bloom: 'Apply' },
        { id: 'Q7', code: 'Q.7', type: 'Short Answer', prompt: 'Explain virtual memory address translation using TLB with diagram.', max: 5.0, step: 0.5, co: 'CO4', bloom: 'Analyze' },
        { id: 'Q8', code: 'Q.8', type: 'Long Answer', prompt: 'Given page references 7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, with 3 frames, find page faults for FIFO and LRU.', max: 10.0, step: 0.5, co: 'CO4', bloom: 'Apply' },
      ]);
    } else if (preset === 'mcq_only') {
      setTotalMarks(25.0);
      setAssessmentTitle('Continuous Internal Assessment · Objective MCQ Test (25M)');
      setCategory('Quiz');
      const mcqs = Array.from({ length: 25 }).map((_, i) => ({
        id: `Q${i + 1}`,
        code: `Q.${i + 1}`,
        type: 'MCQ' as const,
        prompt: `Objective concept question ${i + 1} regarding process scheduling, memory hierarchies, and concurrency.`,
        max: 1.0,
        step: 1.0,
        options: ['Option Alpha', 'Option Beta', 'Option Gamma', 'Option Delta'],
        answerIdx: i % 4,
        co: `CO${(i % 4) + 1}`,
        bloom: 'Understand',
      }));
      setQuestions(mcqs);
    } else if (preset === 'descriptive_only') {
      setTotalMarks(25.0);
      setAssessmentTitle('Mid-Term Internal Evaluation · Analytical Problems (25M)');
      setCategory('Mid-Term');
      setQuestions([
        { id: 'Q1', code: 'Q.1', type: 'Short Answer', prompt: 'Explain CPU Scheduling metrics: Turnaround Time, Waiting Time, Response Time, and Throughput.', max: 5.0, step: 0.5, co: 'CO2', bloom: 'Understand' },
        { id: 'Q2', code: 'Q.2', type: 'Short Answer', prompt: 'Describe classical synchronization problems: Readers-Writers problem and Dining Philosophers problem.', max: 5.0, step: 0.5, co: 'CO2', bloom: 'Apply' },
        { id: 'Q3', code: 'Q.3', type: 'Short Answer', prompt: 'Demonstrate resource-allocation graph cycle detection algorithm for deadlock identification.', max: 5.0, step: 0.5, co: 'CO3', bloom: 'Analyze' },
        { id: 'Q4', code: 'Q.4', type: 'Short Answer', prompt: 'Explain segmentation with paging hardware support in x86 architecture.', max: 5.0, step: 0.5, co: 'CO4', bloom: 'Understand' },
        { id: 'Q5', code: 'Q.5', type: 'Short Answer', prompt: 'Compute Effective Memory Access Time (EMAT) with TLB hit ratios of 80% vs 95%.', max: 5.0, step: 0.5, co: 'CO4', bloom: 'Apply' },
      ]);
    }
  };

  const handleAddQuestion = (type: 'MCQ' | 'Short Answer' | 'Long Answer') => {
    const nextIdx = questions.length + 1;
    const defaultMax = type === 'MCQ' ? 1.0 : type === 'Short Answer' ? 5.0 : 10.0;
    setQuestions((prev) => [
      ...prev,
      {
        id: `Q${nextIdx}`,
        code: `Q.${nextIdx}`,
        type,
        prompt: `New ${type} question prompt...`,
        max: defaultMax,
        step: type === 'MCQ' ? 1.0 : 0.5,
        options: type === 'MCQ' ? ['Option A', 'Option B', 'Option C', 'Option D'] : undefined,
        answerIdx: type === 'MCQ' ? 0 : undefined,
        co: 'CO1',
        bloom: 'Understand',
      },
    ]);
  };

  const handleRemoveQuestion = (id: string) => {
    setQuestions((prev) => prev.filter((q) => q.id !== id));
  };

  const handleUpdateQuestion = (id: string, patch: Partial<typeof questions[0]>) => {
    setQuestions((prev) => prev.map((q) => (q.id === id ? { ...q, ...patch } : q)));
  };

  const handleDeployAssessment = () => {
    const selectedSub = SUBJECTS.find((s) => s.code === subjectCode) || SUBJECTS[0];
    const newScheduleCode = `#INT-${Math.floor(1000 + Math.random() * 9000)}`;

    // Build QuestionPaperStructure
    const mcqQuestions: QuestionItem[] = questions
      .filter((q) => q.type === 'MCQ')
      .map((q) => ({
        id: q.id,
        code: q.code,
        prompt: q.prompt,
        max: q.max,
        step: q.step,
        type: 'MCQ',
        options: q.options,
        answerIdx: q.answerIdx,
        co: q.co,
        bloom: q.bloom,
      }));

    const descQuestions: QuestionItem[] = questions
      .filter((q) => q.type !== 'MCQ')
      .map((q) => ({
        id: q.id,
        code: q.code,
        prompt: q.prompt,
        max: q.max,
        step: q.step,
        type: q.type,
        co: q.co,
        bloom: q.bloom,
      }));

    const sections: SectionItem[] = [];
    if (mcqQuestions.length > 0) {
      sections.push({
        code: 'A',
        name: 'Continuous Internal Assessment · Objective MCQs',
        maxMarks: mcqQuestions.reduce((s, q) => s + q.max, 0),
        questions: mcqQuestions,
      });
    }
    if (descQuestions.length > 0) {
      sections.push({
        code: 'B',
        name: 'Continuous Internal Assessment · Descriptive & Analytical',
        maxMarks: descQuestions.reduce((s, q) => s + q.max, 0),
        questions: descQuestions,
      });
    }

    const paperStructure: QuestionPaperStructure = {
      subject: selectedSub.code,
      subjectName: selectedSub.name,
      exam: `${assessmentTitle} · GITAM Continuous Internal Assessment`,
      totalMarks: totalMarks,
      duration: duration,
      sections: sections,
    };

    const newSchedule: Schedule = {
      code: newScheduleCode,
      subject: selectedSub.code,
      subjectName: selectedSub.name,
      exam: `${assessmentTitle} (GITAM 25M CIA)`,
      faculty: CURRENT_FACULTY.id,
      facultyName: CURRENT_FACULTY.name,
      cycle: 'Internal CIA',
      type: 'Internal Quiz',
      session: 'Regular',
      assigned: scriptsCount,
      completed: 0,
      partial: 0,
      pending: scriptsCount,
      startAt: new Date().toISOString().slice(0, 10) + ' 10:00',
      closeAt: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10) + ' 18:00',
      countdownMs: 7 * 86400000,
      status: 'in-progress',
    };

    // Generate sample anonymized student scripts for this internal quiz
    const generatedScripts: ScriptItem[] = Array.from({ length: scriptsCount }).map((_, i) => ({
      id: `ANON-CIA-${selectedSub.tag || 'INT'}-${String(i + 1).padStart(2, '0')}`,
      schedule: newScheduleCode,
      subject: selectedSub.code,
      pages: 14,
      hiddenPages: 2,
      quality: 0.95,
      status: 'assigned',
      cycle: 'Internal CIA',
      score: null,
      maxScore: totalMarks,
      activeTime: '—',
      corrected: 0,
      questions: questions.length,
    }));

    onCreated(newSchedule, generatedScripts, paperStructure);
    onClose();
  };

  return (
    <div className="modal-scrim" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999 }}>
      <div
        className="modal"
        style={{
          width: 840,
          maxWidth: '95vw',
          maxHeight: '92vh',
          background: 'var(--surface)',
          borderRadius: 14,
          boxShadow: 'var(--shadow-modal)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          border: '1px solid var(--line-strong)',
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '16px 24px',
            background: 'var(--surface-2)',
            borderBottom: '1px solid var(--line)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div className="row gap-12 align-center">
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 8,
                background: 'var(--primary-tint)',
                color: 'var(--primary)',
                display: 'grid',
                placeItems: 'center',
              }}
            >
              <Icon.Book size={18} />
            </div>
            <div>
              <div style={{ fontSize: 16, fontWeight: 700, letterSpacing: '-0.01em' }}>
                Create Continuous Internal Assessment (GITAM CIA)
              </div>
              <div className="xs muted">
                Faculty Offline Quiz &amp; Mid-Term Designer · 25 Marks Internal Evaluation Scheme
              </div>
            </div>
          </div>
          <button type="button" className="btn ghost small" onClick={onClose} aria-label="Close modal" style={{ width: 28, height: 28, padding: 0 }}>
            <Icon.X size={15} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div style={{ padding: '20px 24px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* GITAM Model Context Banner */}
          <div
            style={{
              padding: '12px 16px',
              borderRadius: 8,
              background: 'var(--primary-fade)',
              border: '1px solid var(--primary-tint)',
              display: 'flex',
              gap: 12,
              alignItems: 'center',
            }}
          >
            <div style={{ color: 'var(--primary)' }}>
              <Icon.Info size={18} />
            </div>
            <div style={{ fontSize: 12, lineHeight: 1.5, color: 'var(--ink)' }}>
              <strong>GITAM Evaluation Architecture:</strong> 75 marks are conducted via centralized university
              external evaluation, while <strong>25 marks Continuous Internal Assessment (CIA)</strong> are
              conducted and graded directly by faculty. Creating your assessment here deploys it to the 3-Zone
              digital evaluation workspace for seamless offline quiz correction.
            </div>
          </div>

          {/* Preset Buttons */}
          <div>
            <div className="xs muted mb-6" style={{ fontWeight: 600 }}>QUICK PRESET BLUEPRINTS</div>
            <div className="row gap-8">
              <button className="btn secondary small" onClick={() => loadPreset('gitam_cia')}>
                <Icon.Sparkles size={13} style={{ color: 'var(--primary)' }} /> GITAM Standard CIA (5 MCQs + 3 Descriptive · 25M)
              </button>
              <button className="btn secondary small" onClick={() => loadPreset('mcq_only')}>
                <Icon.Check size={13} /> Objective Quiz (25 MCQs · 25M)
              </button>
              <button className="btn secondary small" onClick={() => loadPreset('descriptive_only')}>
                <Icon.FileText size={13} /> Mid-Term Descriptive (5 Qs × 5M · 25M)
              </button>
            </div>
          </div>

          {/* Assessment Parameters Grid */}
          <div className="grid g-cols-3 gap-12">
            <div className="field">
              <label className="field-label" style={{ fontSize: 11.5 }}>Course / Subject</label>
              <select
                value={subjectCode}
                onChange={(e) => setSubjectCode(e.target.value)}
                className="input"
                style={{ fontSize: 12.5 }}
              >
                {SUBJECTS.map((s) => (
                  <option key={s.code} value={s.code}>
                    {s.code} · {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label className="field-label" style={{ fontSize: 11.5 }}>Assessment Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="input"
                style={{ fontSize: 12.5 }}
              >
                <option value="Quiz">Offline Quiz (CIA-1 / CIA-2)</option>
                <option value="Mid-Term">Mid-Term Assessment</option>
                <option value="Class Test">Surprise Class Test</option>
                <option value="Lab">Practical / Lab Internal</option>
              </select>
            </div>

            <div className="field">
              <label className="field-label" style={{ fontSize: 11.5 }}>
                Max Internal Marks (GITAM CIA = 25M)
              </label>
              <input
                type="number"
                step="0.5"
                value={totalMarks}
                onChange={(e) => setTotalMarks(parseFloat(e.target.value) || 25.0)}
                className="input mono"
                style={{ fontSize: 13 }}
              />
            </div>

            <div className="field" style={{ gridColumn: 'span 2' }}>
              <label className="field-label" style={{ fontSize: 11.5 }}>Assessment Title</label>
              <input
                type="text"
                value={assessmentTitle}
                onChange={(e) => setAssessmentTitle(e.target.value)}
                className="input"
                style={{ fontSize: 12.5 }}
              />
            </div>

            <div className="field">
              <label className="field-label" style={{ fontSize: 11.5 }}>Target Class / Batch</label>
              <input
                type="text"
                value={batchSection}
                onChange={(e) => setBatchSection(e.target.value)}
                className="input"
                style={{ fontSize: 12.5 }}
              />
            </div>

            <div className="field">
              <label className="field-label" style={{ fontSize: 11.5 }}>Duration</label>
              <input
                type="text"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="input"
                style={{ fontSize: 12.5 }}
              />
            </div>

            <div className="field">
              <label className="field-label" style={{ fontSize: 11.5 }}>Student Scripts Count</label>
              <input
                type="number"
                min="1"
                max="100"
                value={scriptsCount}
                onChange={(e) => setScriptsCount(parseInt(e.target.value, 10) || 25)}
                className="input mono"
                style={{ fontSize: 12.5 }}
              />
            </div>
          </div>

          {/* Blueprint Question Builder Header */}
          <div className="row between align-center" style={{ paddingTop: 8, borderTop: '1px solid var(--line)' }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 700 }}>Question Paper Blueprint</div>
              <div className="xs muted">Configure MCQs, short answers, step weights, and rubrics</div>
            </div>

            <div className="row gap-8 align-center">
              {/* Balance status pill */}
              <div
                style={{
                  padding: '4px 10px',
                  borderRadius: 100,
                  fontSize: 11.5,
                  fontFamily: 'var(--f-mono)',
                  fontWeight: 600,
                  background: isBalanced ? 'var(--success-tint)' : 'var(--warning-tint)',
                  color: isBalanced ? 'var(--success)' : 'var(--warning)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <span>Sum: {currentTotalMarks.toFixed(1)} / {totalMarks.toFixed(1)} M</span>
                <span>{isBalanced ? <Icon.Check size={13} /> : <Icon.Alert size={13} />}</span>
              </div>

              <div className="btn-group">
                <button className="btn secondary small" onClick={() => handleAddQuestion('MCQ')}>
                  <Icon.Plus size={12} /> Add MCQ (1M)
                </button>
                <button className="btn secondary small" onClick={() => handleAddQuestion('Short Answer')}>
                  <Icon.Plus size={12} /> Add Short (5M)
                </button>
                <button className="btn secondary small" onClick={() => handleAddQuestion('Long Answer')}>
                  <Icon.Plus size={12} /> Add Long (10M)
                </button>
              </div>
            </div>
          </div>

          {/* Question List */}
          <div className="col gap-10">
            {questions.map((q) => (
              <div
                key={q.id}
                style={{
                  padding: 14,
                  borderRadius: 8,
                  border: '1px solid var(--line)',
                  background: 'var(--surface-2)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <div className="row between align-center">
                  <div className="row gap-8 align-center">
                    <span className="mono xs" style={{ fontWeight: 700, minWidth: 32 }}>
                      {q.code}
                    </span>
                    <span
                      className="chip"
                      style={{
                        fontSize: 10,
                        background: q.type === 'MCQ' ? 'var(--info-tint)' : 'var(--primary-tint)',
                        color: q.type === 'MCQ' ? 'var(--info)' : 'var(--primary)',
                      }}
                    >
                      {q.type}
                    </span>
                    <span className="xs muted">CO:</span>
                    <select
                      value={q.co}
                      onChange={(e) => handleUpdateQuestion(q.id, { co: e.target.value })}
                      style={{ fontSize: 11, padding: '2px 4px', borderRadius: 4, border: '1px solid var(--line)' }}
                    >
                      <option value="CO1">CO1</option>
                      <option value="CO2">CO2</option>
                      <option value="CO3">CO3</option>
                      <option value="CO4">CO4</option>
                    </select>
                  </div>

                  <div className="row gap-8 align-center">
                    <div className="row gap-4 align-center xs">
                      <span className="muted">Marks:</span>
                      <input
                        type="number"
                        step="0.5"
                        value={q.max}
                        onChange={(e) => handleUpdateQuestion(q.id, { max: parseFloat(e.target.value) || 0 })}
                        style={{ width: 50, padding: '2px 4px', fontSize: 12, textAlign: 'center' }}
                        className="input mono"
                      />
                    </div>
                    <button
                      className="btn ghost small"
                      onClick={() => handleRemoveQuestion(q.id)}
                      title="Remove question"
                      style={{ color: 'var(--danger)', width: 26, height: 26, padding: 0 }}
                    >
                      <Icon.Trash size={13} />
                    </button>
                  </div>
                </div>

                {/* Prompt textarea */}
                <input
                  type="text"
                  value={q.prompt}
                  onChange={(e) => handleUpdateQuestion(q.id, { prompt: e.target.value })}
                  placeholder="Enter question statement / prompt..."
                  className="input"
                  style={{ fontSize: 12.5 }}
                />

                {/* MCQ Options (if MCQ) */}
                {q.type === 'MCQ' && (
                  <div className="grid g-cols-2 gap-8" style={{ marginTop: 2 }}>
                    {(q.options || ['A', 'B', 'C', 'D']).map((opt, optIdx) => (
                      <div key={optIdx} className="row gap-6 align-center xs">
                        <input
                          type="radio"
                          name={`correct-${q.id}`}
                          checked={q.answerIdx === optIdx}
                          onChange={() => handleUpdateQuestion(q.id, { answerIdx: optIdx })}
                          title="Mark as correct answer key"
                        />
                        <span className="mono muted" style={{ minWidth: 16 }}>
                          ({String.fromCharCode(97 + optIdx)})
                        </span>
                        <input
                          type="text"
                          value={opt}
                          onChange={(e) => {
                            const newOpts = [...(q.options || [])];
                            newOpts[optIdx] = e.target.value;
                            handleUpdateQuestion(q.id, { options: newOpts });
                          }}
                          className="input"
                          style={{ fontSize: 11.5, padding: '3px 6px' }}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            padding: '14px 24px',
            background: 'var(--surface-2)',
            borderTop: '1px solid var(--line)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div className="xs muted">
            {!isBalanced ? (
              <span style={{ color: 'var(--accent)' }}>
                Marks imbalance: Current blueprint is {currentTotalMarks.toFixed(1)} M (Target: {totalMarks.toFixed(1)} M).
              </span>
            ) : (
              <span>✓ Assessment blueprint validated. Ready to create digital evaluation schedule.</span>
            )}
          </div>

          <div className="row gap-8">
            <button className="btn secondary small" onClick={onClose}>
              Cancel
            </button>
            <button
              className="btn primary small"
              onClick={handleDeployAssessment}
              disabled={questions.length === 0}
              style={{ minWidth: 180 }}
            >
              <Icon.Check size={14} /> Create &amp; Deploy Assessment
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
