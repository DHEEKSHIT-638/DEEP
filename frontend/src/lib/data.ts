// ============================================================
// G-Eval (GITAM) — Data Models & Mock Data
// Realistic university examination evaluation data
// ============================================================

export const CURRENT_TERM = 'Odd Semester · AY 2025–26';

export interface Department {
  code: string;
  name: string;
  head: string;
}

export const DEPARTMENTS: Department[] = [
  { code: 'CSE', name: 'Computer Science & Engineering', head: 'Dr. R. Balasubramanian' },
  { code: 'ECE', name: 'Electronics & Communication', head: 'Dr. Sarita Rao' },
  { code: 'MECH', name: 'Mechanical Engineering', head: 'Dr. K. Vaidyanathan' },
  { code: 'MATH', name: 'Mathematics', head: 'Dr. Ananya Basu' },
];

export interface Subject {
  code: string;
  name: string;
  dept: string;
  semester: number;
  credits: number;
  eligible: number;
  tag: string;
}

export const SUBJECTS: Subject[] = [
  { code: '24CS501', name: 'Operating Systems', dept: 'CSE', semester: 5, credits: 4, eligible: 8, tag: 'OS' },
  { code: '24CS502', name: 'Compiler Design', dept: 'CSE', semester: 5, credits: 4, eligible: 5, tag: 'CD' },
  { code: '24CS503', name: 'Computer Networks', dept: 'CSE', semester: 5, credits: 3, eligible: 6, tag: 'CN' },
  { code: '24CS504', name: 'Database Management Systems', dept: 'CSE', semester: 5, credits: 4, eligible: 7, tag: 'DBMS' },
  { code: '24EC401', name: 'Digital Signal Processing', dept: 'ECE', semester: 4, credits: 4, eligible: 5, tag: 'DSP' },
  { code: '24ME301', name: 'Thermodynamics', dept: 'MECH', semester: 3, credits: 3, eligible: 4, tag: 'THERMO' },
  { code: '24MA201', name: 'Discrete Mathematics', dept: 'MATH', semester: 2, credits: 3, eligible: 6, tag: 'DM' },
];

export interface Faculty {
  id: string;
  name: string;
  dept: string;
  subjects: string[];
  capacity: number;
  assigned: number;
  completed: number;
  avgTime: string;
  rate: number;
  availability: string;
}

export const FACULTY: Faculty[] = [
  { id: 'F-1042', name: 'Dr. Priya Ramakrishnan', dept: 'CSE', subjects: ['24CS501', '24CS504'], capacity: 40, assigned: 25, completed: 18, avgTime: '12m 40s', rate: 0.86, availability: 'Available' },
  { id: 'F-1078', name: 'Prof. Arjun Nair',       dept: 'CSE', subjects: ['24CS501', '24CS502'], capacity: 35, assigned: 30, completed: 22, avgTime: '11m 20s', rate: 0.91, availability: 'Available' },
  { id: 'F-1103', name: 'Dr. Kavita Menon',       dept: 'CSE', subjects: ['24CS501', '24CS503'], capacity: 30, assigned: 28, completed: 14, avgTime: '15m 05s', rate: 0.78, availability: 'Available' },
  { id: 'F-1156', name: 'Prof. Rajesh Iyer',      dept: 'CSE', subjects: ['24CS501'],           capacity: 30, assigned: 22, completed: 22, avgTime: '10m 12s', rate: 0.95, availability: 'Available' },
  { id: 'F-1201', name: 'Dr. Meera Krishnan',     dept: 'CSE', subjects: ['24CS502', '24CS504'], capacity: 25, assigned: 12, completed: 8,  avgTime: '13m 44s', rate: 0.82, availability: 'On leave · Fri' },
  { id: 'F-1245', name: 'Dr. Vikram Bhat',        dept: 'ECE', subjects: ['24EC401'],           capacity: 30, assigned: 15, completed: 10, avgTime: '14m 12s', rate: 0.80, availability: 'Available' },
  { id: 'F-1298', name: 'Prof. Anitha Suresh',    dept: 'CSE', subjects: ['24CS501', '24CS503'], capacity: 35, assigned: 0,  completed: 0,  avgTime: '—',       rate: 0.88, availability: 'Available' },
];

export function getCurrentFaculty(): Faculty {
  try {
    const saved = localStorage.getItem('anseris.current_faculty');
    if (saved) {
      return JSON.parse(saved);
    }
  } catch {}
  return FACULTY[0];
}

export function setCurrentFaculty(fac: Faculty) {
  try {
    localStorage.setItem('anseris.current_faculty', JSON.stringify(fac));
    CURRENT_FACULTY = fac;
  } catch {}
}

export let CURRENT_FACULTY = getCurrentFaculty();

export interface Schedule {
  code: string;
  subject: string;
  subjectName: string;
  exam: string;
  faculty: string;
  facultyName: string;
  cycle: string;
  type: string;
  session: string;
  assigned: number;
  completed: number;
  partial: number;
  pending: number;
  startAt: string;
  closeAt: string;
  countdownMs: number;
  status: 'not-started' | 'in-progress' | 'completed' | 'overdue' | 'closed';
  isInternal?: boolean;
  questionPaper?: QuestionPaperStructure;
}

export const SCHEDULES: Schedule[] = [
  {
    code: '#13979',
    subject: '24CS501', subjectName: 'Operating Systems',
    exam: 'End Semester Examination · Nov 2025',
    faculty: 'F-1042', facultyName: 'Dr. Priya Ramakrishnan',
    cycle: 'Primary', type: 'Regular', session: 'FN',
    assigned: 25, completed: 18, partial: 3, pending: 4,
    startAt: '2025-11-24 09:00', closeAt: '2025-12-04 18:00',
    countdownMs: 1 * 24*3600e3 + 14 * 3600e3, // 1d 14h
    status: 'in-progress',
  },
  {
    code: '#13984',
    subject: '24CS502', subjectName: 'Compiler Design',
    exam: 'End Semester Examination · Nov 2025',
    faculty: 'F-1042', facultyName: 'Dr. Priya Ramakrishnan',
    cycle: 'Primary', type: 'Regular', session: 'AN',
    assigned: 22, completed: 22, partial: 0, pending: 0,
    startAt: '2025-11-25 09:00', closeAt: '2025-12-05 18:00',
    countdownMs: 5 * 24*3600e3,
    status: 'completed',
  },
  {
    code: '#13990',
    subject: '24CS504', subjectName: 'Database Management Systems',
    exam: 'End Semester Examination · Nov 2025',
    faculty: 'F-1042', facultyName: 'Dr. Priya Ramakrishnan',
    cycle: 'Primary', type: 'Regular', session: 'FN',
    assigned: 30, completed: 4, partial: 2, pending: 24,
    startAt: '2025-11-28 09:00', closeAt: '2025-12-06 18:00',
    countdownMs: 3 * 24*3600e3 + 6 * 3600e3,
    status: 'in-progress',
  },
  {
    code: '#13952',
    subject: '24CS501', subjectName: 'Operating Systems',
    exam: 'End Semester Examination · Nov 2025',
    faculty: 'F-1042', facultyName: 'Dr. Priya Ramakrishnan',
    cycle: 'Moderation', type: 'Regular', session: 'FN',
    assigned: 5, completed: 3, partial: 0, pending: 2,
    startAt: '2025-12-01 09:00', closeAt: '2025-12-08 18:00',
    countdownMs: 6 * 24*3600e3,
    status: 'in-progress',
  },
];

export interface ScriptItem {
  id: string;
  schedule: string;
  subject: string;
  pages: number;
  hiddenPages: number;
  quality: number;
  status: 'assigned' | 'partial' | 'completed' | 'under-review' | 'frozen' | 'published';
  cycle: string;
  score: number | null;
  maxScore: number;
  activeTime: string;
  corrected: number;
  questions: number;
  sha256Hash?: string;
  isInternal?: boolean;
  questionPaper?: QuestionPaperStructure;
}

export const SCRIPTS: ScriptItem[] = [
  { id: 'ANON-24OS-8492', schedule: '#13979', subject: '24CS501', pages: 24, hiddenPages: 2, quality: 0.96, status: 'completed', cycle: 'Primary', score: 42.5, maxScore: 70, activeTime: '00:14:22', corrected: 20, questions: 20 },
  { id: 'ANON-24OS-8493', schedule: '#13979', subject: '24CS501', pages: 22, hiddenPages: 2, quality: 0.94, status: 'partial',   cycle: 'Primary', score: 28,   maxScore: 70, activeTime: '00:08:45', corrected: 12, questions: 20 },
  { id: 'ANON-24OS-8494', schedule: '#13979', subject: '24CS501', pages: 26, hiddenPages: 2, quality: 0.98, status: 'assigned',  cycle: 'Primary', score: null, maxScore: 70, activeTime: '—',        corrected: 0,  questions: 20 },
  { id: 'ANON-24OS-8495', schedule: '#13979', subject: '24CS501', pages: 25, hiddenPages: 2, quality: 0.91, status: 'completed', cycle: 'Primary', score: 55,   maxScore: 70, activeTime: '00:12:10', corrected: 20, questions: 20 },
  { id: 'ANON-24OS-8496', schedule: '#13979', subject: '24CS501', pages: 24, hiddenPages: 2, quality: 0.95, status: 'frozen',    cycle: 'Primary', score: 61,   maxScore: 70, activeTime: '00:11:33', corrected: 20, questions: 20 },
  { id: 'ANON-24OS-8497', schedule: '#13979', subject: '24CS501', pages: 22, hiddenPages: 2, quality: 0.89, status: 'under-review', cycle: 'Moderation', score: 38, maxScore: 70, activeTime: '00:16:02', corrected: 20, questions: 20 },
  { id: 'ANON-24OS-8498', schedule: '#13979', subject: '24CS501', pages: 23, hiddenPages: 2, quality: 0.93, status: 'completed', cycle: 'Primary', score: 47,   maxScore: 70, activeTime: '00:13:18', corrected: 20, questions: 20 },
  { id: 'ANON-24OS-8499', schedule: '#13979', subject: '24CS501', pages: 24, hiddenPages: 2, quality: 0.97, status: 'completed', cycle: 'Primary', score: 52,   maxScore: 70, activeTime: '00:10:40', corrected: 20, questions: 20 },
  { id: 'ANON-24OS-8500', schedule: '#13979', subject: '24CS501', pages: 26, hiddenPages: 2, quality: 0.85, status: 'assigned',  cycle: 'Primary', score: null, maxScore: 70, activeTime: '—',        corrected: 0,  questions: 20 },
  { id: 'ANON-24OS-8501', schedule: '#13979', subject: '24CS501', pages: 22, hiddenPages: 2, quality: 0.92, status: 'assigned',  cycle: 'Primary', score: null, maxScore: 70, activeTime: '—',        corrected: 0,  questions: 20 },
];

export interface QuestionItem {
  id: string;
  code: string;
  prompt: string;
  max: number;
  step: number;
  type: string;
  options?: string[];
  answerIdx?: number;
  bloom?: string;
  co?: string;
  optional?: boolean;
}

export interface SectionItem {
  code: string;
  name: string;
  maxMarks: number;
  questions: QuestionItem[];
}

export interface QuestionPaperStructure {
  subject: string;
  subjectName: string;
  exam: string;
  totalMarks: number;
  duration: string;
  sections: SectionItem[];
}

export const QUESTION_PAPER: QuestionPaperStructure = {
  subject: '24CS501',
  subjectName: 'Operating Systems',
  exam: 'End Semester Examination · Nov 2025',
  totalMarks: 70,
  duration: '3 hours',
  sections: [
    {
      code: 'A', name: 'Multiple Choice Questions', maxMarks: 10,
      questions: [
        { id: 'Q1',  code: 'Q.1',  prompt: 'Which scheduling algorithm can lead to starvation?', max: 1, step: 1, type: 'MCQ', options: ['FCFS', 'Round Robin', 'Priority Scheduling', 'SJF (non-preemptive)'], answerIdx: 2, bloom: 'Understand', co: 'CO2' },
        { id: 'Q2',  code: 'Q.2',  prompt: 'What is the purpose of a semaphore?', max: 1, step: 1, type: 'MCQ' },
        { id: 'Q3',  code: 'Q.3',  prompt: 'Which page replacement algorithm is provably optimal?', max: 1, step: 1, type: 'MCQ' },
        { id: 'Q4',  code: 'Q.4',  prompt: 'Deadlock cannot occur if which condition is prevented?', max: 1, step: 1, type: 'MCQ' },
        { id: 'Q5',  code: 'Q.5',  prompt: 'Which system call is used to create a new process in UNIX?', max: 1, step: 1, type: 'MCQ' },
        { id: 'Q6',  code: 'Q.6',  prompt: 'The Belady\'s anomaly is associated with which algorithm?', max: 1, step: 1, type: 'MCQ' },
        { id: 'Q7',  code: 'Q.7',  prompt: 'Which type of scheduling is used in real-time OS?', max: 1, step: 1, type: 'MCQ' },
        { id: 'Q8',  code: 'Q.8',  prompt: 'Thrashing occurs due to?', max: 1, step: 1, type: 'MCQ' },
        { id: 'Q9',  code: 'Q.9',  prompt: 'What is a monitor in concurrent programming?', max: 1, step: 1, type: 'MCQ' },
        { id: 'Q10', code: 'Q.10', prompt: 'RAID Level 1 refers to?', max: 1, step: 1, type: 'MCQ' },
      ],
    },
    {
      code: 'B', name: 'Short Answer Questions', maxMarks: 20,
      questions: [
        { id: 'Q11', code: 'Q.11', prompt: 'Explain the difference between preemptive and non-preemptive scheduling with an example.', max: 5, step: 0.5, type: 'Short Answer', bloom: 'Understand', co: 'CO2' },
        { id: 'Q12', code: 'Q.12', prompt: 'What are the four necessary conditions for a deadlock? Explain each briefly.', max: 5, step: 0.5, type: 'Short Answer', bloom: 'Understand', co: 'CO3' },
        { id: 'Q13', code: 'Q.13', prompt: 'Describe the working of the Banker\'s algorithm with a simple resource allocation example.', max: 5, step: 0.5, type: 'Short Answer', bloom: 'Apply', co: 'CO3' },
        { id: 'Q14', code: 'Q.14', prompt: 'Compare paging and segmentation. When would you prefer one over the other?', max: 5, step: 0.5, type: 'Short Answer', bloom: 'Analyze', co: 'CO4' },
      ],
    },
    {
      code: 'C', name: 'Long Answer Questions', maxMarks: 40,
      questions: [
        { id: 'Q15', code: 'Q.15', prompt: 'Given a set of processes with arrival time and burst time as shown, compute average waiting time using SRTF (Shortest Remaining Time First). Draw the Gantt chart.', max: 10, step: 0.5, type: 'Long Answer', bloom: 'Apply', co: 'CO2' },
        { id: 'Q16', code: 'Q.16', prompt: 'Explain the Producer-Consumer problem. Provide a solution using semaphores, and show why a naive solution without semaphores fails.', max: 10, step: 0.5, type: 'Long Answer', bloom: 'Analyze', co: 'CO3' },
        { id: 'Q17', code: 'Q.17', prompt: 'A system uses demand paging. Given the reference string 7 0 1 2 0 3 0 4 2 3 0 3 2 1 2 0 1 7 0 1 and 3 frames, compare FIFO, LRU, and Optimal in terms of page faults.', max: 10, step: 0.5, type: 'Long Answer', bloom: 'Apply', co: 'CO4' },
        { id: 'Q18', code: 'Q.18', prompt: 'Describe the file system layout of a Unix-like OS: inodes, superblocks, and directory structure. Include a diagram.', max: 10, step: 0.5, type: 'Long Answer', bloom: 'Understand', co: 'CO5' },
        { id: 'Q19', code: 'Q.19', prompt: 'Discuss the differences between virtual memory management in a monolithic kernel vs. a microkernel design.', max: 5, step: 0.5, type: 'Long Answer', optional: true, bloom: 'Evaluate', co: 'CO5' },
        { id: 'Q20', code: 'Q.20', prompt: 'Explain how modern SSDs impact I/O scheduling. Should traditional disk-scheduling algorithms be retained?', max: 5, step: 0.5, type: 'Long Answer', optional: true, bloom: 'Evaluate', co: 'CO5' },
      ],
    },
  ],
};

export const INTERNAL_QUESTION_PAPER: QuestionPaperStructure = {
  subject: '24CS501',
  subjectName: 'Operating Systems',
  exam: 'Continuous Internal Assessment (CIA-1) · Unit Quiz (GITAM 25M CIA)',
  totalMarks: 25.0,
  duration: '45 minutes',
  sections: [
    {
      code: 'A',
      name: 'Objective Multiple Choice Questions',
      maxMarks: 5.0,
      questions: [
        { id: 'Q1', code: 'Q.1', prompt: 'Which CPU scheduling algorithm can lead to indefinite starvation?', max: 1.0, step: 1.0, type: 'MCQ', options: ['FCFS', 'Round Robin', 'Priority Scheduling', 'SJF'], answerIdx: 2, bloom: 'Understand', co: 'CO2' },
        { id: 'Q2', code: 'Q.2', prompt: 'What is the minimum value a counting semaphore can take in standard POSIX?', max: 1.0, step: 1.0, type: 'MCQ', options: ['0', '-1', 'Negative infinity or bounded', '1'], answerIdx: 0, bloom: 'Understand', co: 'CO2' },
        { id: 'Q3', code: 'Q.3', prompt: 'Which condition is NOT a necessary condition for deadlock?', max: 1.0, step: 1.0, type: 'MCQ', options: ['Mutual exclusion', 'Preemption enabled', 'Hold and wait', 'Circular wait'], answerIdx: 1, bloom: 'Remember', co: 'CO3' },
        { id: 'Q4', code: 'Q.4', prompt: 'Which page replacement policy exhibits Belady’s anomaly?', max: 1.0, step: 1.0, type: 'MCQ', options: ['LRU', 'FIFO', 'Optimal', 'LFU'], answerIdx: 1, bloom: 'Understand', co: 'CO4' },
        { id: 'Q5', code: 'Q.5', prompt: 'A fork() call returning a value of 0 in C indicates:', max: 1.0, step: 1.0, type: 'MCQ', options: ['Error occurred', 'Execution inside child process', 'Execution inside parent process', 'System crash'], answerIdx: 1, bloom: 'Apply', co: 'CO1' },
      ],
    },
    {
      code: 'B',
      name: 'Descriptive & Problem Solving',
      maxMarks: 20.0,
      questions: [
        { id: 'Q6', code: 'Q.6', prompt: 'Differentiate preemptive vs non-preemptive scheduling with concrete timing examples.', max: 5.0, step: 0.5, type: 'Short Answer', bloom: 'Understand', co: 'CO2' },
        { id: 'Q7', code: 'Q.7', prompt: 'Explain the four Coffman conditions for deadlock and describe how circular wait is prevented.', max: 5.0, step: 0.5, type: 'Short Answer', bloom: 'Analyze', co: 'CO3' },
        { id: 'Q8', code: 'Q.8', prompt: 'Explain the Banker’s Algorithm safety state check algorithm with a resource allocation matrix.', max: 10.0, step: 0.5, type: 'Long Answer', bloom: 'Apply', co: 'CO3' },
      ],
    },
  ],
};

export const INITIAL_INTERNAL_SCHEDULES: Schedule[] = [
  {
    code: '#INT-1042',
    subject: '24CS501',
    subjectName: 'Operating Systems',
    exam: 'Continuous Internal Assessment (CIA-1) · Quiz 1 (GITAM 25M CIA)',
    faculty: 'F-1042',
    facultyName: 'Dr. Priya Ramakrishnan',
    cycle: 'Internal CIA',
    type: 'Internal Quiz',
    session: 'FN',
    assigned: 25,
    completed: 15,
    partial: 2,
    pending: 8,
    startAt: '2025-11-20 10:00',
    closeAt: '2025-12-05 18:00',
    countdownMs: 3 * 24 * 3600e3,
    status: 'in-progress',
    isInternal: true,
    questionPaper: INTERNAL_QUESTION_PAPER,
  },
  {
    code: '#INT-1048',
    subject: '24CS504',
    subjectName: 'Database Management Systems',
    exam: 'Mid-Term Internal Evaluation (CIA-2) (GITAM 25M CIA)',
    faculty: 'F-1042',
    facultyName: 'Dr. Priya Ramakrishnan',
    cycle: 'Internal CIA',
    type: 'Mid-Term',
    session: 'AN',
    assigned: 30,
    completed: 0,
    partial: 0,
    pending: 30,
    startAt: '2025-11-28 09:00',
    closeAt: '2025-12-08 18:00',
    countdownMs: 6 * 24 * 3600e3,
    status: 'in-progress',
    isInternal: true,
  },
];

export const COMMENT_TEMPLATES = [
  { cat: 'positive', label: 'Excellent work' },
  { cat: 'positive', label: 'Good attempt' },
  { cat: 'positive', label: 'Well explained' },
  { cat: 'positive', label: 'Correct method' },
  { cat: 'partial', label: 'Partially correct' },
  { cat: 'partial', label: 'Missing key points' },
  { cat: 'partial', label: 'Needs improvement' },
  { cat: 'negative', label: 'Wrong approach' },
  { cat: 'negative', label: 'Incomplete answer' },
  { cat: 'negative', label: 'Calculation error' },
  { cat: 'negative', label: 'No attempt made' },
];

export interface ScanBatchItem {
  id: string;
  exam: string;
  pages: number;
  scripts: number;
  confidence: number;
  uploadedAt: string;
  status: 'uploaded' | 'processing' | 'validated' | 'partial' | 'failed' | 'released';
  operator: string;
  exceptions: number;
  stage: number;
}

export const SCAN_BATCHES: ScanBatchItem[] = [
  { id: 'BATCH-2025-OS-014', exam: '24CS501 · Operating Systems', pages: 624, scripts: 26, confidence: 0.97, uploadedAt: '2025-11-24 10:12', status: 'released', operator: 'S. Kulkarni', exceptions: 0, stage: 6 },
  { id: 'BATCH-2025-OS-015', exam: '24CS501 · Operating Systems', pages: 528, scripts: 22, confidence: 0.94, uploadedAt: '2025-11-24 11:48', status: 'validated', operator: 'S. Kulkarni', exceptions: 1, stage: 5 },
  { id: 'BATCH-2025-CD-006', exam: '24CS502 · Compiler Design', pages: 388, scripts: 16, confidence: 0.92, uploadedAt: '2025-11-25 09:22', status: 'validated', operator: 'A. Deshpande', exceptions: 2, stage: 5 },
  { id: 'BATCH-2025-DB-011', exam: '24CS504 · DBMS', pages: 720, scripts: 30, confidence: 0.88, uploadedAt: '2025-11-25 14:03', status: 'processing', operator: 'A. Deshpande', exceptions: 0, stage: 3 },
  { id: 'BATCH-2025-DSP-004', exam: '24EC401 · DSP', pages: 342, scripts: 15, confidence: 0.79, uploadedAt: '2025-11-25 15:41', status: 'partial', operator: 'R. Menon', exceptions: 4, stage: 4 },
  { id: 'BATCH-2025-TH-002', exam: '24ME301 · Thermodynamics', pages: 456, scripts: 19, confidence: 0.65, uploadedAt: '2025-11-25 16:20', status: 'failed', operator: 'R. Menon', exceptions: 7, stage: 2 },
  { id: 'BATCH-2025-DM-009', exam: '24MA201 · Discrete Math', pages: 288, scripts: 12, confidence: 0.96, uploadedAt: '2025-11-26 09:00', status: 'uploaded', operator: 'S. Kulkarni', exceptions: 0, stage: 1 },
];

export const PIPELINE_STAGES = [
  { key: 'upload', label: 'Upload Received' },
  { key: 'barcode', label: 'Barcode Detection' },
  { key: 'split', label: 'Script Splitting' },
  { key: 'hide', label: 'Hide Identity Pages' },
  { key: 'hash', label: 'SHA-256 Integrity Seal' },
  { key: 'release', label: 'Validated / Released' },
];

export interface ExceptionItem {
  id: string;
  batch: string;
  page: string;
  reason: string;
  severity: 'critical' | 'warning';
  suggested: string;
  at: string;
}

export const EXCEPTIONS: ExceptionItem[] = [
  { id: 'EX-2249', batch: 'BATCH-2025-DSP-004', page: 'p.184–187', reason: 'Barcode not detected', severity: 'critical', suggested: 'Manual mapping to Script ID', at: '2 min ago' },
  { id: 'EX-2250', batch: 'BATCH-2025-DSP-004', page: 'p.204', reason: 'Duplicate Script ID (ANON-24DSP-3312)', severity: 'critical', suggested: 'Reject duplicate, keep first-seen', at: '5 min ago' },
  { id: 'EX-2251', batch: 'BATCH-2025-TH-002', page: 'p.15–22', reason: 'Unreadable scan · low DPI', severity: 'warning', suggested: 'Re-scan pages 15–22', at: '12 min ago' },
  { id: 'EX-2252', batch: 'BATCH-2025-TH-002', page: 'p.88', reason: 'Missing page in sequence', severity: 'warning', suggested: 'Verify with physical script', at: '14 min ago' },
  { id: 'EX-2253', batch: 'BATCH-2025-OS-015', page: 'p.312', reason: 'Identity page not auto-hidden', severity: 'critical', suggested: 'Manually mark and hide', at: '22 min ago' },
  { id: 'EX-2254', batch: 'BATCH-2025-TH-002', page: 'p.140', reason: 'Corrupt page in PDF', severity: 'critical', suggested: 'Re-scan page 140', at: '31 min ago' },
];

export interface VaultMappingItem {
  scriptId: string;
  rollNo: string;
  student: string;
  subject: string;
  approved: boolean;
  audit: string;
}

export const VAULT_MAPPING: VaultMappingItem[] = [
  { scriptId: 'ANON-24OS-8492', rollNo: 'CS22B1042', student: 'Rahul Chandrasekaran', subject: '24CS501', approved: true,  audit: 'Imported by ADMIN-01 · 24 Nov 2025' },
  { scriptId: 'ANON-24OS-8493', rollNo: 'CS22B1043', student: 'Anjali Deshmukh',       subject: '24CS501', approved: true,  audit: 'Imported by ADMIN-01 · 24 Nov 2025' },
  { scriptId: 'ANON-24OS-8494', rollNo: 'CS22B1044', student: 'Vishnu Prakash',        subject: '24CS501', approved: true,  audit: 'Imported by ADMIN-01 · 24 Nov 2025' },
  { scriptId: 'ANON-24OS-8495', rollNo: 'CS22B1045', student: 'Sneha Nagarajan',       subject: '24CS501', approved: true,  audit: 'Imported by ADMIN-01 · 24 Nov 2025' },
  { scriptId: 'ANON-24OS-8496', rollNo: 'CS22B1046', student: 'Karthik Balasundaram',  subject: '24CS501', approved: true,  audit: 'Imported by ADMIN-01 · 24 Nov 2025' },
  { scriptId: 'ANON-24OS-8497', rollNo: 'CS22B1047', student: 'Nithya Raghavan',       subject: '24CS501', approved: true,  audit: 'Imported by ADMIN-01 · 24 Nov 2025' },
];

export interface RoleDefinition {
  id: string;
  label: string;
  short: string;
}

export const ROLES: RoleDefinition[] = [
  { id: 'admin', label: 'Super Admin / Exam Controller', short: 'Admin' },
  { id: 'coord', label: 'Evaluation Coordinator', short: 'Coordinator' },
  { id: 'scanner', label: 'Scanner Operator', short: 'Scanner' },
  { id: 'faculty', label: 'Faculty / Evaluator', short: 'Faculty' },
  { id: 'reviewer', label: 'Reviewer / Moderator', short: 'Reviewer' },
  { id: 'auditor', label: 'Auditor', short: 'Auditor' },
];

export interface NavSection {
  section: string;
  items: {
    key: string;
    label: string;
    icon: keyof typeof import('../components/icons').Icon;
    badge?: number;
  }[];
}

export const NAV: Record<string, NavSection[]> = {
  admin: [
    { section: 'Overview', items: [
      { key: 'dashboard', label: 'Control Center', icon: 'Dashboard' },
      { key: 'analytics', label: 'Analytics', icon: 'Analytics' },
    ]},
    { section: 'Setup', items: [
      { key: 'setup', label: 'Academic Setup', icon: 'Book' },
      { key: 'exams', label: 'Examinations', icon: 'FileText' },
      { key: 'faculty-mgmt', label: 'Faculty', icon: 'Users' },
    ]},
    { section: 'Ingestion', items: [
      { key: 'scan', label: 'Scan Center', icon: 'Scan', badge: 3 },
      { key: 'allocation', label: 'Allocation Center', icon: 'Allocation' },
    ]},
    { section: 'Governance', items: [
      { key: 'all-evals', label: 'All Evaluations', icon: 'Evaluate' },
      { key: 'vault', label: 'Protected Mapping', icon: 'Vault' },
      { key: 'publication', label: 'Result Publication', icon: 'Publish' },
      { key: 'audit', label: 'Audit Logs', icon: 'Audit' },
    ]},
  ],
  faculty: [
    { section: 'Evaluation', items: [
      { key: 'faculty-dashboard', label: 'My Schedules', icon: 'Schedule' },
      { key: 'all-evals', label: 'All Evaluations', icon: 'Evaluate' },
    ]},
    { section: 'Reference', items: [
      { key: 'analytics', label: 'My Performance', icon: 'Analytics' },
    ]},
  ],
  reviewer: [
    { section: 'Review', items: [
      { key: 'review', label: 'Review Queue', icon: 'Review', badge: 7 },
      { key: 'all-evals', label: 'All Evaluations', icon: 'Evaluate' },
      { key: 'analytics', label: 'Analytics', icon: 'Analytics' },
    ]},
  ],
  scanner: [
    { section: 'Ingestion', items: [
      { key: 'scan', label: 'Scan Center', icon: 'Scan', badge: 3 },
    ]},
  ],
  coord: [
    { section: 'Coordination', items: [
      { key: 'dashboard', label: 'Overview', icon: 'Dashboard' },
      { key: 'scan', label: 'Scan Center', icon: 'Scan', badge: 3 },
      { key: 'allocation', label: 'Allocation Center', icon: 'Allocation' },
      { key: 'all-evals', label: 'All Evaluations', icon: 'Evaluate' },
    ]},
  ],
  auditor: [
    { section: 'Read-only', items: [
      { key: 'dashboard', label: 'Overview', icon: 'Dashboard' },
      { key: 'all-evals', label: 'All Evaluations', icon: 'Evaluate' },
      { key: 'audit', label: 'Audit Logs', icon: 'Audit' },
      { key: 'analytics', label: 'Analytics', icon: 'Analytics' },
    ]},
  ],
};

export function formatCountdown(ms: number): string {
  if (ms <= 0) return 'Overdue';
  const d = Math.floor(ms / (24*3600e3));
  const h = Math.floor((ms % (24*3600e3)) / 3600e3);
  const m = Math.floor((ms % 3600e3) / 60e3);
  if (d > 0) return `${d}d ${h}h`;
  if (h > 0) return `${h}h ${String(m).padStart(2,'0')}m`;
  return `${m}m`;
}

export function countdownUrgency(ms: number): 'overdue' | 'urgent' | 'approaching' | 'calm' {
  if (ms <= 0) return 'overdue';
  if (ms < 12 * 3600e3) return 'urgent';       // <12h
  if (ms < 48 * 3600e3) return 'approaching';  // <2d
  return 'calm';
}
