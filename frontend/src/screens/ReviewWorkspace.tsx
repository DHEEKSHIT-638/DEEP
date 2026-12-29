import React, { useState } from 'react';
import { Icon } from '../components/icons';
import { ScriptId } from '../components/chips';
import { SCRIPTS } from '../lib/data';
import type { ScriptItem, Schedule } from '../lib/data';

interface ReviewWorkspaceProps {
  onNav: (route: string) => void;
  onOpenScript?: (script: ScriptItem, schedule?: Schedule) => void;
}

interface SampleFilter {
  tab: 'random' | 'extreme' | 'flagged' | 'reported';
  label: string;
  count: number;
}

interface ReviewQueueItem {
  id: string;
  category: 'random' | 'extreme' | 'flagged' | 'reported';
  subject: string;
  schedule: string;
  e1Score: number;
  e2Score?: number;
  delta?: number;
  maxScore: number;
  evaluatorCode: string;
  moderatorName: string;
  tag: string;
  tagColor: 'warning' | 'danger' | 'info' | 'success';
  reason: string;
  revisedScore: number;
  questionSnippet: {
    title: string;
    lines: string[];
    highlightText?: string;
    noteBadge: string;
    annotationMark: string;
  };
  qBreakdown: {
    q: string;
    old: number;
    newv: number;
    m: number;
  }[];
}

const REVIEW_DATA: ReviewQueueItem[] = [
  // --- FLAGGED: Evaluator Delta Alerts (7) ---
  {
    id: 'ANON-24OS-8497',
    category: 'flagged',
    subject: 'OS',
    schedule: '#13952',
    e1Score: 46.0,
    e2Score: 38.0,
    delta: 8.0,
    maxScore: 70,
    evaluatorCode: 'F-1042 · Dr. Priya R.',
    moderatorName: 'Dr. Meera K.',
    tag: 'Δ 8.0 Marks',
    tagColor: 'danger',
    reason: 'Evaluator variance exceeds 15% delta threshold (|46.0 - 38.0| = 8.0 marks). Reconciled Q.13 and Q.15 partial credit.',
    revisedScore: 49.5,
    questionSnippet: {
      title: "Q.13 Banker's Algorithm (Deadlock Avoidance)",
      lines: [
        'Consider 3 processes and 3 resource types with:',
        'Available = (3, 3, 2)',
        'Try P1: Need P1 (1,2,2) ≤ (3,3,2) ✓ Grant allocation.',
        'State after grant: Work = (4, 5, 4). Next check P2: Need P2 (6,0,0) > Available.',
        'Ran out of time...',
      ],
      highlightText: 'Available = (3, 3, 2)',
      noteBadge: 'Missing complete safe sequence',
      annotationMark: '✓ 3.5/5',
    },
    qBreakdown: [
      { q: 'Q.11', old: 4.0, newv: 4.0, m: 5 },
      { q: 'Q.12', old: 4.5, newv: 4.5, m: 5 },
      { q: 'Q.13', old: 3.0, newv: 4.5, m: 5 },
      { q: 'Q.14', old: 4.0, newv: 4.0, m: 5 },
      { q: 'Q.15', old: 8.0, newv: 9.0, m: 10 },
      { q: 'Q.16', old: 8.5, newv: 8.5, m: 10 },
      { q: 'Q.17', old: 8.0, newv: 8.0, m: 10 },
      { q: 'Q.18', old: 6.0, newv: 7.0, m: 10 },
    ],
  },
  {
    id: 'ANON-24CD-2201',
    category: 'flagged',
    subject: 'CD',
    schedule: '#13984',
    e1Score: 32.0,
    e2Score: 25.5,
    delta: 6.5,
    maxScore: 70,
    evaluatorCode: 'F-1044 · Prof. Rajesh I.',
    moderatorName: 'Dr. Meera K.',
    tag: 'Δ 6.5 Marks',
    tagColor: 'danger',
    reason: 'LR(1) parser canonical collection state diagram was marked with partial ambiguity by E1.',
    revisedScore: 30.0,
    questionSnippet: {
      title: 'Q.14 LR(1) Parsing Table Construction',
      lines: [
        'Grammar: S -> CC, C -> cC | d',
        'Item I0: [S\' -> .S, $], [S -> .CC, $], [C -> .cC, c/d]',
        'Goto(I0, c) produces state I3 with lookaheads {c, d}. Shift conflict resolved.',
      ],
      highlightText: 'Goto(I0, c) produces state I3',
      noteBadge: 'Lookahead propagation verified',
      annotationMark: '✓ 4.0/5',
    },
    qBreakdown: [
      { q: 'Q.11', old: 3.0, newv: 3.5, m: 5 },
      { q: 'Q.12', old: 3.5, newv: 3.5, m: 5 },
      { q: 'Q.13', old: 2.5, newv: 3.0, m: 5 },
      { q: 'Q.14', old: 5.0, newv: 4.0, m: 10 },
      { q: 'Q.15', old: 6.0, newv: 5.0, m: 10 },
      { q: 'Q.16', old: 4.0, newv: 4.0, m: 10 },
      { q: 'Q.17', old: 5.0, newv: 4.0, m: 10 },
      { q: 'Q.18', old: 3.0, newv: 3.0, m: 10 },
    ],
  },
  {
    id: 'ANON-24OS-8502',
    category: 'flagged',
    subject: 'OS',
    schedule: '#13952',
    e1Score: 41.0,
    e2Score: 36.0,
    delta: 5.0,
    maxScore: 70,
    evaluatorCode: 'F-1043 · Prof. Anitha S.',
    moderatorName: 'Dr. Meera K.',
    tag: 'Δ 5.0 Marks',
    tagColor: 'warning',
    reason: 'Paging multi-level translation calculation variance between evaluator rubrics.',
    revisedScore: 39.5,
    questionSnippet: {
      title: 'Q.16 Two-Level Paging TLB Hit Ratio',
      lines: [
        'Virtual address: 32-bit. Page size: 4KB (12 bits offset).',
        'Directory index: 10 bits, Page table: 10 bits.',
        'Effective memory access time = 0.85*(20 + 100) + 0.15*(20 + 200 + 100) = 150 ns.',
      ],
      highlightText: 'Effective memory access time = 150 ns',
      noteBadge: 'TLB miss memory access counted twice',
      annotationMark: '✓ 7.5/10',
    },
    qBreakdown: [
      { q: 'Q.11', old: 4.5, newv: 4.5, m: 5 },
      { q: 'Q.12', old: 4.0, newv: 4.0, m: 5 },
      { q: 'Q.13', old: 4.0, newv: 4.0, m: 5 },
      { q: 'Q.14', old: 3.5, newv: 3.5, m: 5 },
      { q: 'Q.15', old: 7.0, newv: 6.5, m: 10 },
      { q: 'Q.16', old: 7.0, newv: 7.5, m: 10 },
      { q: 'Q.17', old: 6.0, newv: 5.0, m: 10 },
      { q: 'Q.18', old: 5.0, newv: 4.5, m: 10 },
    ],
  },
  {
    id: 'ANON-24DB-1809',
    category: 'flagged',
    subject: 'DBMS',
    schedule: '#13990',
    e1Score: 28.0,
    e2Score: 32.5,
    delta: 4.5,
    maxScore: 70,
    evaluatorCode: 'F-1045 · Dr. Ramesh K.',
    moderatorName: 'Dr. Meera K.',
    tag: 'Δ 4.5 Marks',
    tagColor: 'warning',
    reason: 'BCNF decomposition lossless join vs dependency preserving criteria interpretation.',
    revisedScore: 31.0,
    questionSnippet: {
      title: 'Q.15 BCNF Normalization Algorithm',
      lines: [
        'R(A,B,C,D,E) with F = {A -> BC, CD -> E, B -> D, E -> A}',
        'Candidate keys: {A}, {BC}, {E}. Violation: B -> D is not superkey.',
        'Decompose into R1(B,D) and R2(A,B,C,E).',
      ],
      highlightText: 'Decompose into R1(B,D) and R2(A,B,C,E)',
      noteBadge: 'Dependency CD -> E loss noted',
      annotationMark: '✓ 6.5/10',
    },
    qBreakdown: [
      { q: 'Q.11', old: 3.0, newv: 3.0, m: 5 },
      { q: 'Q.12', old: 3.5, newv: 3.5, m: 5 },
      { q: 'Q.13', old: 3.5, newv: 3.5, m: 5 },
      { q: 'Q.14', old: 3.5, newv: 3.5, m: 5 },
      { q: 'Q.15', old: 5.0, newv: 6.5, m: 10 },
      { q: 'Q.16', old: 4.0, newv: 4.5, m: 10 },
      { q: 'Q.17', old: 3.5, newv: 3.5, m: 10 },
      { q: 'Q.18', old: 2.5, newv: 3.0, m: 10 },
    ],
  },
  {
    id: 'ANON-24EC-3110',
    category: 'flagged',
    subject: 'DSP',
    schedule: '#13960',
    e1Score: 52.0,
    e2Score: 48.0,
    delta: 4.0,
    maxScore: 70,
    evaluatorCode: 'F-1046 · Dr. Sandeep V.',
    moderatorName: 'Dr. Meera K.',
    tag: 'Δ 4.0 Marks',
    tagColor: 'info',
    reason: 'Radix-2 DIT FFT butterfly diagram twiddle factor sign convention discrepancy.',
    revisedScore: 50.5,
    questionSnippet: {
      title: 'Q.17 8-Point Decimation-in-Time FFT Flow Graph',
      lines: [
        'Bit reversal ordering: x(0), x(4), x(2), x(6), x(1), x(5), x(3), x(7)',
        'Stage 1 butterflies compute 2-point DFT with W_8^0 = 1',
        'Stage 3 twiddle factors: W_8^0, W_8^1, W_8^2, W_8^3 correctly assigned.',
      ],
      highlightText: 'Bit reversal ordering verified',
      noteBadge: 'Twiddle factor exponent standard verified',
      annotationMark: '✓ 9.0/10',
    },
    qBreakdown: [
      { q: 'Q.11', old: 5.0, newv: 5.0, m: 5 },
      { q: 'Q.12', old: 4.5, newv: 4.5, m: 5 },
      { q: 'Q.13', old: 4.5, newv: 4.5, m: 5 },
      { q: 'Q.14', old: 4.0, newv: 4.0, m: 5 },
      { q: 'Q.15', old: 8.5, newv: 8.0, m: 10 },
      { q: 'Q.16', old: 9.0, newv: 8.5, m: 10 },
      { q: 'Q.17', old: 9.0, newv: 9.0, m: 10 },
      { q: 'Q.18', old: 7.5, newv: 7.0, m: 10 },
    ],
  },
  {
    id: 'ANON-24OS-8515',
    category: 'flagged',
    subject: 'OS',
    schedule: '#13952',
    e1Score: 39.0,
    e2Score: 35.5,
    delta: 3.5,
    maxScore: 70,
    evaluatorCode: 'F-1042 · Dr. Priya R.',
    moderatorName: 'Dr. Meera K.',
    tag: 'Δ 3.5 Marks',
    tagColor: 'info',
    reason: 'Semaphore wait/signal atomic execution definition step marking.',
    revisedScore: 38.0,
    questionSnippet: {
      title: 'Q.12 Dining Philosophers Problem Monitor Solution',
      lines: [
        'condition self[5]; enum state[5] = {THINKING, HUNGRY, EATING};',
        'pickup(i): state[i] = HUNGRY; test(i); if (state[i] != EATING) self[i].wait();',
      ],
      highlightText: 'Monitor synchronization primitives',
      noteBadge: 'Signal semantics verified',
      annotationMark: '✓ 4.0/5',
    },
    qBreakdown: [
      { q: 'Q.11', old: 4.0, newv: 4.0, m: 5 },
      { q: 'Q.12', old: 3.5, newv: 4.0, m: 5 },
      { q: 'Q.13', old: 3.5, newv: 3.5, m: 5 },
      { q: 'Q.14', old: 3.5, newv: 3.5, m: 5 },
      { q: 'Q.15', old: 7.0, newv: 6.5, m: 10 },
      { q: 'Q.16', old: 6.5, newv: 6.0, m: 10 },
      { q: 'Q.17', old: 6.0, newv: 6.0, m: 10 },
      { q: 'Q.18', old: 5.0, newv: 4.5, m: 10 },
    ],
  },
  {
    id: 'ANON-24CD-2218',
    category: 'flagged',
    subject: 'CD',
    schedule: '#13984',
    e1Score: 44.0,
    e2Score: 40.5,
    delta: 3.5,
    maxScore: 70,
    evaluatorCode: 'F-1044 · Prof. Rajesh I.',
    moderatorName: 'Dr. Meera K.',
    tag: 'Δ 3.5 Marks',
    tagColor: 'info',
    reason: 'Three-address code generation quadruples vs triples table representation.',
    revisedScore: 43.0,
    questionSnippet: {
      title: 'Q.16 Quadruples Representation for Expression AST',
      lines: [
        'Expression: a = b * -c + b * -c',
        '(1) uminus, c, -, t1',
        '(2) mult, b, t1, t2',
        '(3) uminus, c, -, t3',
        '(4) mult, b, t3, t4',
        '(5) add, t2, t4, a',
      ],
      highlightText: 'Common subexpression elimination opportunity',
      noteBadge: 'DAG optimization noted',
      annotationMark: '✓ 8.5/10',
    },
    qBreakdown: [
      { q: 'Q.11', old: 4.5, newv: 4.5, m: 5 },
      { q: 'Q.12', old: 4.5, newv: 4.5, m: 5 },
      { q: 'Q.13', old: 4.0, newv: 4.0, m: 5 },
      { q: 'Q.14', old: 4.0, newv: 4.0, m: 5 },
      { q: 'Q.15', old: 8.0, newv: 7.5, m: 10 },
      { q: 'Q.16', old: 8.5, newv: 8.5, m: 10 },
      { q: 'Q.17', old: 5.5, newv: 5.5, m: 10 },
      { q: 'Q.18', old: 5.0, newv: 4.5, m: 10 },
    ],
  },

  // --- RANDOM SAMPLE (5% Quality Audit - 12 scripts) ---
  {
    id: 'ANON-24OS-8492',
    category: 'random',
    subject: 'OS',
    schedule: '#13979',
    e1Score: 42.5,
    maxScore: 70,
    evaluatorCode: 'F-1042 · Dr. Priya R.',
    moderatorName: 'Dr. Meera K.',
    tag: 'QA Audit Sample',
    tagColor: 'info',
    reason: 'Mandatory 5% regulatory quality sample for university academic accreditation.',
    revisedScore: 42.5,
    questionSnippet: {
      title: 'Q.11 Peterson\'s Solution Mutual Exclusion Proof',
      lines: [
        'flag[0] = true; turn = 1; while (flag[1] && turn == 1);',
        'Critical Section executed atomically.',
        'Proof demonstrates Progress and Bounded Waiting criteria hold.',
      ],
      highlightText: 'Mutual exclusion proof',
      noteBadge: 'Accurate and compliant',
      annotationMark: '✓ 4.5/5',
    },
    qBreakdown: [
      { q: 'Q.11', old: 4.5, newv: 4.5, m: 5 },
      { q: 'Q.12', old: 4.0, newv: 4.0, m: 5 },
      { q: 'Q.13', old: 3.5, newv: 3.5, m: 5 },
      { q: 'Q.14', old: 4.5, newv: 4.5, m: 5 },
      { q: 'Q.15', old: 7.0, newv: 7.0, m: 10 },
      { q: 'Q.16', old: 7.5, newv: 7.5, m: 10 },
      { q: 'Q.17', old: 6.0, newv: 6.0, m: 10 },
      { q: 'Q.18', old: 5.5, newv: 5.5, m: 10 },
    ],
  },
  {
    id: 'ANON-24OS-8495',
    category: 'random',
    subject: 'OS',
    schedule: '#13979',
    e1Score: 55.0,
    maxScore: 70,
    evaluatorCode: 'F-1042 · Dr. Priya R.',
    moderatorName: 'Dr. Meera K.',
    tag: 'QA Audit Sample',
    tagColor: 'info',
    reason: 'Routine quality check. Evaluation exhibits high rubric fidelity and accurate step marks.',
    revisedScore: 55.0,
    questionSnippet: {
      title: 'Q.15 Demand Paging Inverted Page Table',
      lines: [
        'Inverted page table entries: <PID, Page Number, Offset>',
        'Hash anchor table used to accelerate lookup time to O(1) average.',
      ],
      noteBadge: 'Complete rubric adherence',
      annotationMark: '✓ 9.0/10',
    },
    qBreakdown: [
      { q: 'Q.11', old: 5.0, newv: 5.0, m: 5 },
      { q: 'Q.12', old: 5.0, newv: 5.0, m: 5 },
      { q: 'Q.13', old: 4.0, newv: 4.0, m: 5 },
      { q: 'Q.14', old: 4.5, newv: 4.5, m: 5 },
      { q: 'Q.15', old: 9.0, newv: 9.0, m: 10 },
      { q: 'Q.16', old: 9.5, newv: 9.5, m: 10 },
      { q: 'Q.17', old: 9.0, newv: 9.0, m: 10 },
      { q: 'Q.18', old: 9.0, newv: 9.0, m: 10 },
    ],
  },
  {
    id: 'ANON-24OS-8498',
    category: 'random',
    subject: 'OS',
    schedule: '#13979',
    e1Score: 47.0,
    maxScore: 70,
    evaluatorCode: 'F-1042 · Dr. Priya R.',
    moderatorName: 'Dr. Meera K.',
    tag: 'QA Audit Sample',
    tagColor: 'info',
    reason: 'Random quality audit. Verified rubric adherence for disk scheduling SCAN vs C-LOOK.',
    revisedScore: 47.0,
    questionSnippet: {
      title: 'Q.18 Disk Scheduling Head Movement',
      lines: ['Requests: 98, 183, 37, 122, 14, 124, 65, 67 with head at 53.'],
      noteBadge: 'Correct total head cylinders calculated',
      annotationMark: '✓ 8.0/10',
    },
    qBreakdown: [
      { q: 'Q.11', old: 4.0, newv: 4.0, m: 5 },
      { q: 'Q.12', old: 4.0, newv: 4.0, m: 5 },
      { q: 'Q.13', old: 4.0, newv: 4.0, m: 5 },
      { q: 'Q.14', old: 3.5, newv: 3.5, m: 5 },
      { q: 'Q.15', old: 7.5, newv: 7.5, m: 10 },
      { q: 'Q.16', old: 8.0, newv: 8.0, m: 10 },
      { q: 'Q.17', old: 8.0, newv: 8.0, m: 10 },
      { q: 'Q.18', old: 8.0, newv: 8.0, m: 10 },
    ],
  },
  {
    id: 'ANON-24OS-8499',
    category: 'random',
    subject: 'OS',
    schedule: '#13979',
    e1Score: 52.0,
    maxScore: 70,
    evaluatorCode: 'F-1042 · Dr. Priya R.',
    moderatorName: 'Dr. Meera K.',
    tag: 'QA Audit Sample',
    tagColor: 'info',
    reason: 'Quality assurance spot-check across CSE semester 5 cohort.',
    revisedScore: 52.0,
    questionSnippet: {
      title: 'Q.16 Virtual Memory Replacement Policies',
      lines: ['LRU vs FIFO vs Optimal page replacement comparison on reference string.'],
      noteBadge: 'Belady anomaly properly explained',
      annotationMark: '✓ 8.5/10',
    },
    qBreakdown: [
      { q: 'Q.11', old: 4.5, newv: 4.5, m: 5 },
      { q: 'Q.12', old: 4.5, newv: 4.5, m: 5 },
      { q: 'Q.13', old: 4.5, newv: 4.5, m: 5 },
      { q: 'Q.14', old: 4.0, newv: 4.0, m: 5 },
      { q: 'Q.15', old: 8.5, newv: 8.5, m: 10 },
      { q: 'Q.16', old: 8.5, newv: 8.5, m: 10 },
      { q: 'Q.17', old: 9.0, newv: 9.0, m: 10 },
      { q: 'Q.18', old: 8.5, newv: 8.5, m: 10 },
    ],
  },
  {
    id: 'ANON-24CD-2195',
    category: 'random',
    subject: 'CD',
    schedule: '#13984',
    e1Score: 48.0,
    maxScore: 70,
    evaluatorCode: 'F-1044 · Prof. Rajesh I.',
    moderatorName: 'Dr. Meera K.',
    tag: 'QA Audit Sample',
    tagColor: 'info',
    reason: 'Routine sampling. Syntax directed translation scheme verified.',
    revisedScore: 48.0,
    questionSnippet: {
      title: 'Q.13 SDT for Infix to Postfix Conversion',
      lines: ['Synthesized attributes properly computed bottom-up in Yacc/Bison.'],
      noteBadge: 'Attribute evaluation validated',
      annotationMark: '✓ 4.5/5',
    },
    qBreakdown: [
      { q: 'Q.11', old: 4.0, newv: 4.0, m: 5 },
      { q: 'Q.12', old: 4.0, newv: 4.0, m: 5 },
      { q: 'Q.13', old: 4.5, newv: 4.5, m: 5 },
      { q: 'Q.14', old: 4.0, newv: 4.0, m: 5 },
      { q: 'Q.15', old: 8.0, newv: 8.0, m: 10 },
      { q: 'Q.16', old: 8.0, newv: 8.0, m: 10 },
      { q: 'Q.17', old: 8.0, newv: 8.0, m: 10 },
      { q: 'Q.18', old: 7.5, newv: 7.5, m: 10 },
    ],
  },
  {
    id: 'ANON-24CD-2204',
    category: 'random',
    subject: 'CD',
    schedule: '#13984',
    e1Score: 51.5,
    maxScore: 70,
    evaluatorCode: 'F-1044 · Prof. Rajesh I.',
    moderatorName: 'Dr. Meera K.',
    tag: 'QA Audit Sample',
    tagColor: 'info',
    reason: 'Routine sample. Code generation DAG optimization verified.',
    revisedScore: 51.5,
    questionSnippet: {
      title: 'Q.17 DAG Construction for Basic Block',
      lines: ['Nodes for subexpressions shared effectively; temporary register footprint minimal.'],
      noteBadge: 'Optimized register allocation',
      annotationMark: '✓ 9.0/10',
    },
    qBreakdown: [
      { q: 'Q.11', old: 4.5, newv: 4.5, m: 5 },
      { q: 'Q.12', old: 4.5, newv: 4.5, m: 5 },
      { q: 'Q.13', old: 4.0, newv: 4.0, m: 5 },
      { q: 'Q.14', old: 4.5, newv: 4.5, m: 5 },
      { q: 'Q.15', old: 8.5, newv: 8.5, m: 10 },
      { q: 'Q.16', old: 8.5, newv: 8.5, m: 10 },
      { q: 'Q.17', old: 9.0, newv: 9.0, m: 10 },
      { q: 'Q.18', old: 8.0, newv: 8.0, m: 10 },
    ],
  },
  {
    id: 'ANON-24DB-1802',
    category: 'random',
    subject: 'DBMS',
    schedule: '#13990',
    e1Score: 44.0,
    maxScore: 70,
    evaluatorCode: 'F-1045 · Dr. Ramesh K.',
    moderatorName: 'Dr. Meera K.',
    tag: 'QA Audit Sample',
    tagColor: 'info',
    reason: 'Routine QA sample for relational calculus queries.',
    revisedScore: 44.0,
    questionSnippet: {
      title: 'Q.12 Tuple Relational Calculus vs Relational Algebra',
      lines: ['Expressive equivalence proved using safety conditions.'],
      noteBadge: 'Formal correctness verified',
      annotationMark: '✓ 4.0/5',
    },
    qBreakdown: [
      { q: 'Q.11', old: 4.0, newv: 4.0, m: 5 },
      { q: 'Q.12', old: 4.0, newv: 4.0, m: 5 },
      { q: 'Q.13', old: 3.5, newv: 3.5, m: 5 },
      { q: 'Q.14', old: 4.0, newv: 4.0, m: 5 },
      { q: 'Q.15', old: 7.0, newv: 7.0, m: 10 },
      { q: 'Q.16', old: 7.5, newv: 7.5, m: 10 },
      { q: 'Q.17', old: 7.0, newv: 7.0, m: 10 },
      { q: 'Q.18', old: 7.0, newv: 7.0, m: 10 },
    ],
  },
  {
    id: 'ANON-24DB-1811',
    category: 'random',
    subject: 'DBMS',
    schedule: '#13990',
    e1Score: 58.0,
    maxScore: 70,
    evaluatorCode: 'F-1045 · Dr. Ramesh K.',
    moderatorName: 'Dr. Meera K.',
    tag: 'QA Audit Sample',
    tagColor: 'info',
    reason: 'Routine sample. Multi-version concurrency control (MVCC) timestamping accurate.',
    revisedScore: 58.0,
    questionSnippet: {
      title: 'Q.16 MVCC and Strict Two-Phase Locking',
      lines: ['Read/Write timestamp comparison rules and Thomas Write Rule explained.'],
      noteBadge: 'Exemplary solution',
      annotationMark: '✓ 9.5/10',
    },
    qBreakdown: [
      { q: 'Q.11', old: 5.0, newv: 5.0, m: 5 },
      { q: 'Q.12', old: 5.0, newv: 5.0, m: 5 },
      { q: 'Q.13', old: 4.5, newv: 4.5, m: 5 },
      { q: 'Q.14', old: 5.0, newv: 5.0, m: 5 },
      { q: 'Q.15', old: 9.5, newv: 9.5, m: 10 },
      { q: 'Q.16', old: 9.5, newv: 9.5, m: 10 },
      { q: 'Q.17', old: 10.0, newv: 10.0, m: 10 },
      { q: 'Q.18', old: 9.5, newv: 9.5, m: 10 },
    ],
  },
  {
    id: 'ANON-24EC-3105',
    category: 'random',
    subject: 'DSP',
    schedule: '#13960',
    e1Score: 49.0,
    maxScore: 70,
    evaluatorCode: 'F-1046 · Dr. Sandeep V.',
    moderatorName: 'Dr. Meera K.',
    tag: 'QA Audit Sample',
    tagColor: 'info',
    reason: 'Routine QA sample for bilinear transformation filter design.',
    revisedScore: 49.0,
    questionSnippet: {
      title: 'Q.14 Butterworth Low-Pass Filter Design',
      lines: ['Frequency warping formula correctly mapped analog cut-off to digital rad/sample.'],
      noteBadge: 'Order N=3 confirmed',
      annotationMark: '✓ 4.5/5',
    },
    qBreakdown: [
      { q: 'Q.11', old: 4.0, newv: 4.0, m: 5 },
      { q: 'Q.12', old: 4.0, newv: 4.0, m: 5 },
      { q: 'Q.13', old: 4.5, newv: 4.5, m: 5 },
      { q: 'Q.14', old: 4.5, newv: 4.5, m: 5 },
      { q: 'Q.15', old: 8.0, newv: 8.0, m: 10 },
      { q: 'Q.16', old: 8.0, newv: 8.0, m: 10 },
      { q: 'Q.17', old: 8.0, newv: 8.0, m: 10 },
      { q: 'Q.18', old: 8.0, newv: 8.0, m: 10 },
    ],
  },
  {
    id: 'ANON-24EC-3122',
    category: 'random',
    subject: 'DSP',
    schedule: '#13960',
    e1Score: 39.5,
    maxScore: 70,
    evaluatorCode: 'F-1046 · Dr. Sandeep V.',
    moderatorName: 'Dr. Meera K.',
    tag: 'QA Audit Sample',
    tagColor: 'info',
    reason: 'Routine QA sample. Circular convolution via DFT multiplication checked.',
    revisedScore: 39.5,
    questionSnippet: {
      title: 'Q.11 Circular vs Linear Convolution',
      lines: ['Zero-padding to length L = N1 + N2 - 1 appropriately demonstrated.'],
      noteBadge: 'Standard step marks',
      annotationMark: '✓ 3.5/5',
    },
    qBreakdown: [
      { q: 'Q.11', old: 3.5, newv: 3.5, m: 5 },
      { q: 'Q.12', old: 4.0, newv: 4.0, m: 5 },
      { q: 'Q.13', old: 3.5, newv: 3.5, m: 5 },
      { q: 'Q.14', old: 3.5, newv: 3.5, m: 5 },
      { q: 'Q.15', old: 6.5, newv: 6.5, m: 10 },
      { q: 'Q.16', old: 6.5, newv: 6.5, m: 10 },
      { q: 'Q.17', old: 6.0, newv: 6.0, m: 10 },
      { q: 'Q.18', old: 6.0, newv: 6.0, m: 10 },
    ],
  },
  {
    id: 'ANON-24OS-8510',
    category: 'random',
    subject: 'OS',
    schedule: '#13979',
    e1Score: 45.0,
    maxScore: 70,
    evaluatorCode: 'F-1042 · Dr. Priya R.',
    moderatorName: 'Dr. Meera K.',
    tag: 'QA Audit Sample',
    tagColor: 'info',
    reason: 'Random QA sample. Multithreading synchronization primitives verified.',
    revisedScore: 45.0,
    questionSnippet: {
      title: 'Q.12 Thread Models (Many-to-One vs One-to-One)',
      lines: ['Kernel-level vs user-level scheduling overhead compared thoroughly.'],
      noteBadge: 'Compliant marking',
      annotationMark: '✓ 4.0/5',
    },
    qBreakdown: [
      { q: 'Q.11', old: 4.0, newv: 4.0, m: 5 },
      { q: 'Q.12', old: 4.0, newv: 4.0, m: 5 },
      { q: 'Q.13', old: 4.0, newv: 4.0, m: 5 },
      { q: 'Q.14', old: 4.0, newv: 4.0, m: 5 },
      { q: 'Q.15', old: 7.0, newv: 7.0, m: 10 },
      { q: 'Q.16', old: 8.0, newv: 8.0, m: 10 },
      { q: 'Q.17', old: 7.0, newv: 7.0, m: 10 },
      { q: 'Q.18', old: 7.0, newv: 7.0, m: 10 },
    ],
  },
  {
    id: 'ANON-24CD-2230',
    category: 'random',
    subject: 'CD',
    schedule: '#13984',
    e1Score: 43.5,
    maxScore: 70,
    evaluatorCode: 'F-1044 · Prof. Rajesh I.',
    moderatorName: 'Dr. Meera K.',
    tag: 'QA Audit Sample',
    tagColor: 'info',
    reason: 'Random QA sample. Lexical analysis DFA state minimization verified.',
    revisedScore: 43.5,
    questionSnippet: {
      title: 'Q.11 Hopcroft Algorithm for DFA Minimization',
      lines: ['Partitioning of accepting vs non-accepting states accurate.'],
      noteBadge: 'Clean rubric compliance',
      annotationMark: '✓ 4.5/5',
    },
    qBreakdown: [
      { q: 'Q.11', old: 4.5, newv: 4.5, m: 5 },
      { q: 'Q.12', old: 4.0, newv: 4.0, m: 5 },
      { q: 'Q.13', old: 3.5, newv: 3.5, m: 5 },
      { q: 'Q.14', old: 4.0, newv: 4.0, m: 5 },
      { q: 'Q.15', old: 7.0, newv: 7.0, m: 10 },
      { q: 'Q.16', old: 7.0, newv: 7.0, m: 10 },
      { q: 'Q.17', old: 6.5, newv: 6.5, m: 10 },
      { q: 'Q.18', old: 7.0, newv: 7.0, m: 10 },
    ],
  },

  // --- EXTREME SCORES: Outliers, Top Ranks, and Failures (8 scripts) ---
  {
    id: 'ANON-24OS-8488',
    category: 'extreme',
    subject: 'OS',
    schedule: '#13979',
    e1Score: 68.5,
    maxScore: 70,
    evaluatorCode: 'F-1042 · Dr. Priya R.',
    moderatorName: 'Dr. Meera K.',
    tag: 'Top 1% Rank (98%)',
    tagColor: 'success',
    reason: 'Candidate for university gold medal / 100th percentile distinction. Mandatory Chief Examiner verification.',
    revisedScore: 68.5,
    questionSnippet: {
      title: 'Comprehensive Verification · Score 68.5 / 70',
      lines: [
        'Exceptional mathematical derivations across Banker\'s Algorithm, SRTF Scheduling, and Two-Level Inverted Page Tables.',
        'Diagrams are mathematically precise with zero rubric deviations.',
      ],
      noteBadge: 'Distinction confirmed',
      annotationMark: '✓ 10/10 Gold Medal Quality',
    },
    qBreakdown: [
      { q: 'Q.11', old: 5.0, newv: 5.0, m: 5 },
      { q: 'Q.12', old: 5.0, newv: 5.0, m: 5 },
      { q: 'Q.13', old: 5.0, newv: 5.0, m: 5 },
      { q: 'Q.14', old: 5.0, newv: 5.0, m: 5 },
      { q: 'Q.15', old: 9.5, newv: 9.5, m: 10 },
      { q: 'Q.16', old: 10.0, newv: 10.0, m: 10 },
      { q: 'Q.17', old: 10.0, newv: 10.0, m: 10 },
      { q: 'Q.18', old: 9.0, newv: 9.0, m: 10 },
    ],
  },
  {
    id: 'ANON-24OS-8490',
    category: 'extreme',
    subject: 'OS',
    schedule: '#13979',
    e1Score: 11.5,
    maxScore: 70,
    evaluatorCode: 'F-1042 · Dr. Priya R.',
    moderatorName: 'Dr. Meera K.',
    tag: 'Severe Fail (16%)',
    tagColor: 'danger',
    reason: 'Extremely low score (<20%). Required re-read to verify all pages were reviewed and no unanswered questions missed partial credit.',
    revisedScore: 13.0,
    questionSnippet: {
      title: 'Q.15 SRTF Preemptive Gantt Chart',
      lines: [
        'Attempted table setup for burst times but left timeline blank.',
        'Partial credit of 1.5 awarded for correctly sorting arrival times.',
      ],
      noteBadge: 'Verified unattempted sections',
      annotationMark: '1.5/10',
    },
    qBreakdown: [
      { q: 'Q.11', old: 1.5, newv: 1.5, m: 5 },
      { q: 'Q.12', old: 2.0, newv: 2.0, m: 5 },
      { q: 'Q.13', old: 1.0, newv: 1.5, m: 5 },
      { q: 'Q.14', old: 1.0, newv: 1.0, m: 5 },
      { q: 'Q.15', old: 2.0, newv: 3.0, m: 10 },
      { q: 'Q.16', old: 1.5, newv: 1.5, m: 10 },
      { q: 'Q.17', old: 1.0, newv: 1.0, m: 10 },
      { q: 'Q.18', old: 1.5, newv: 1.5, m: 10 },
    ],
  },
  {
    id: 'ANON-24CD-2190',
    category: 'extreme',
    subject: 'CD',
    schedule: '#13984',
    e1Score: 67.0,
    maxScore: 70,
    evaluatorCode: 'F-1044 · Prof. Rajesh I.',
    moderatorName: 'Dr. Meera K.',
    tag: 'Top 1% Rank (96%)',
    tagColor: 'success',
    reason: 'Department topper check. Verified LALR(1) table conflicts correctly annotated.',
    revisedScore: 67.0,
    questionSnippet: {
      title: 'Q.15 LALR Parsing Action/Goto Tables',
      lines: ['Flawless merging of LR(1) states with identical cores.'],
      noteBadge: 'Distinction confirmed',
      annotationMark: '✓ 10/10',
    },
    qBreakdown: [
      { q: 'Q.11', old: 5.0, newv: 5.0, m: 5 },
      { q: 'Q.12', old: 5.0, newv: 5.0, m: 5 },
      { q: 'Q.13', old: 4.5, newv: 4.5, m: 5 },
      { q: 'Q.14', old: 5.0, newv: 5.0, m: 5 },
      { q: 'Q.15', old: 10.0, newv: 10.0, m: 10 },
      { q: 'Q.16', old: 9.5, newv: 9.5, m: 10 },
      { q: 'Q.17', old: 9.0, newv: 9.0, m: 10 },
      { q: 'Q.18', old: 9.0, newv: 9.0, m: 10 },
    ],
  },
  {
    id: 'ANON-24CD-2199',
    category: 'extreme',
    subject: 'CD',
    schedule: '#13984',
    e1Score: 0.0,
    maxScore: 70,
    evaluatorCode: 'F-1044 · Prof. Rajesh I.',
    moderatorName: 'Dr. Meera K.',
    tag: 'Zero Score (0%)',
    tagColor: 'danger',
    reason: 'Zero mark script. Script physically scanned with blank inner pages. Chief Examiner double sign-off required.',
    revisedScore: 0.0,
    questionSnippet: {
      title: 'Blank Examination Answer Script Inspection',
      lines: [
        'Student entered Hall Ticket number on cover page (suppressed).',
        'Pages 3 through 18 contain no handwriting or diagrams.',
        'Confirmed complete absence of answers.',
      ],
      noteBadge: 'Blank script verified',
      annotationMark: '0.0 / 70 Confirmed',
    },
    qBreakdown: [
      { q: 'Q.11', old: 0.0, newv: 0.0, m: 5 },
      { q: 'Q.12', old: 0.0, newv: 0.0, m: 5 },
      { q: 'Q.13', old: 0.0, newv: 0.0, m: 5 },
      { q: 'Q.14', old: 0.0, newv: 0.0, m: 5 },
      { q: 'Q.15', old: 0.0, newv: 0.0, m: 10 },
      { q: 'Q.16', old: 0.0, newv: 0.0, m: 10 },
      { q: 'Q.17', old: 0.0, newv: 0.0, m: 10 },
      { q: 'Q.18', old: 0.0, newv: 0.0, m: 10 },
    ],
  },
  {
    id: 'ANON-24DB-1801',
    category: 'extreme',
    subject: 'DBMS',
    schedule: '#13990',
    e1Score: 69.0,
    maxScore: 70,
    evaluatorCode: 'F-1045 · Dr. Ramesh K.',
    moderatorName: 'Dr. Meera K.',
    tag: 'Top 1% Rank (99%)',
    tagColor: 'success',
    reason: 'Highest score in DBMS cohort. Verified query optimization tree cost calculations.',
    revisedScore: 69.0,
    questionSnippet: {
      title: 'Q.18 Heuristic Relational Query Optimization',
      lines: ['Pushing selections and projections down canonical AST tree demonstrated flawlessly.'],
      noteBadge: 'Gold medal candidate',
      annotationMark: '✓ 10/10',
    },
    qBreakdown: [
      { q: 'Q.11', old: 5.0, newv: 5.0, m: 5 },
      { q: 'Q.12', old: 5.0, newv: 5.0, m: 5 },
      { q: 'Q.13', old: 5.0, newv: 5.0, m: 5 },
      { q: 'Q.14', old: 5.0, newv: 5.0, m: 5 },
      { q: 'Q.15', old: 10.0, newv: 10.0, m: 10 },
      { q: 'Q.16', old: 10.0, newv: 10.0, m: 10 },
      { q: 'Q.17', old: 9.5, newv: 9.5, m: 10 },
      { q: 'Q.18', old: 9.5, newv: 9.5, m: 10 },
    ],
  },
  {
    id: 'ANON-24DB-1815',
    category: 'extreme',
    subject: 'DBMS',
    schedule: '#13990',
    e1Score: 14.0,
    maxScore: 70,
    evaluatorCode: 'F-1045 · Dr. Ramesh K.',
    moderatorName: 'Dr. Meera K.',
    tag: 'Severe Fail (20%)',
    tagColor: 'danger',
    reason: 'Low score verification. Checked whether ER-diagram entity cardinalities deserved partial credit.',
    revisedScore: 15.5,
    questionSnippet: {
      title: 'Q.11 Enhanced ER-Diagram Generalization Hierarchy',
      lines: ['Disjoint vs overlapping constraints drawn with partial labels.'],
      noteBadge: 'Partial credit awarded for diagram components',
      annotationMark: '2.5/5',
    },
    qBreakdown: [
      { q: 'Q.11', old: 1.5, newv: 2.5, m: 5 },
      { q: 'Q.12', old: 2.0, newv: 2.0, m: 5 },
      { q: 'Q.13', old: 2.0, newv: 2.5, m: 5 },
      { q: 'Q.14', old: 1.5, newv: 1.5, m: 5 },
      { q: 'Q.15', old: 2.5, newv: 2.5, m: 10 },
      { q: 'Q.16', old: 1.5, newv: 1.5, m: 10 },
      { q: 'Q.17', old: 1.5, newv: 1.5, m: 10 },
      { q: 'Q.18', old: 1.5, newv: 1.5, m: 10 },
    ],
  },
  {
    id: 'ANON-24EC-3102',
    category: 'extreme',
    subject: 'DSP',
    schedule: '#13960',
    e1Score: 66.5,
    maxScore: 70,
    evaluatorCode: 'F-1046 · Dr. Sandeep V.',
    moderatorName: 'Dr. Meera K.',
    tag: 'Top 1% Rank (95%)',
    tagColor: 'success',
    reason: 'DSP distinction review. FIR filter design using Kaiser window parameters checked.',
    revisedScore: 66.5,
    questionSnippet: {
      title: 'Q.16 Kaiser Window Parameter Beta Calculation',
      lines: ['Stopband attenuation alpha = 54 dB yielded beta = 5.06 correctly.'],
      noteBadge: 'Exemplary execution',
      annotationMark: '✓ 9.5/10',
    },
    qBreakdown: [
      { q: 'Q.11', old: 5.0, newv: 5.0, m: 5 },
      { q: 'Q.12', old: 5.0, newv: 5.0, m: 5 },
      { q: 'Q.13', old: 4.5, newv: 4.5, m: 5 },
      { q: 'Q.14', old: 4.5, newv: 4.5, m: 5 },
      { q: 'Q.15', old: 9.5, newv: 9.5, m: 10 },
      { q: 'Q.16', old: 9.5, newv: 9.5, m: 10 },
      { q: 'Q.17', old: 9.5, newv: 9.5, m: 10 },
      { q: 'Q.18', old: 9.0, newv: 9.0, m: 10 },
    ],
  },
  {
    id: 'ANON-24OS-8512',
    category: 'extreme',
    subject: 'OS',
    schedule: '#13979',
    e1Score: 27.5,
    maxScore: 70,
    evaluatorCode: 'F-1042 · Dr. Priya R.',
    moderatorName: 'Dr. Meera K.',
    tag: 'Borderline Pass (39%)',
    tagColor: 'warning',
    reason: 'Borderline score (27.5/70 is 39.3%, pass cutoff is 28/70 or 40%). Re-examined to verify if marginal 0.5 mark was earned.',
    revisedScore: 28.5,
    questionSnippet: {
      title: 'Q.14 Inter-Process Communication Shared Memory POSIX',
      lines: [
        'shm_open("/os_shm", O_CREAT | O_RDWR, 0666); ftruncate(shm_fd, 4096);',
        'mmap(0, 4096, PROT_WRITE, MAP_SHARED, shm_fd, 0);',
      ],
      noteBadge: 'Correct POSIX API sequence warrants 0.5 mark bonus',
      annotationMark: '✓ 3.0/5 (+0.5 Reconciled)',
    },
    qBreakdown: [
      { q: 'Q.11', old: 3.0, newv: 3.0, m: 5 },
      { q: 'Q.12', old: 2.5, newv: 3.0, m: 5 },
      { q: 'Q.13', old: 3.0, newv: 3.0, m: 5 },
      { q: 'Q.14', old: 2.5, newv: 3.0, m: 5 },
      { q: 'Q.15', old: 4.5, newv: 4.5, m: 10 },
      { q: 'Q.16', old: 4.0, newv: 4.0, m: 10 },
      { q: 'Q.17', old: 4.0, newv: 4.0, m: 10 },
      { q: 'Q.18', old: 4.0, newv: 4.0, m: 10 },
    ],
  },

  // --- FACULTY FLAGGED: Incident Reports (3 scripts) ---
  {
    id: 'ANON-24OS-8508',
    category: 'reported',
    subject: 'OS',
    schedule: '#13979',
    e1Score: 35.0,
    maxScore: 70,
    evaluatorCode: 'F-1042 · Dr. Priya R.',
    moderatorName: 'Dr. Meera K.',
    tag: 'Suspected Copying',
    tagColor: 'danger',
    reason: 'Evaluator report: Verbatim word-for-word textual similarity with neighboring roll in Room LH-204 on Banker\'s algorithm.',
    revisedScore: 35.0,
    questionSnippet: {
      title: 'Incident: Textual Anomaly / Suspected Collusion',
      lines: [
        'Unusual syntax error reproduced identically across two scripts:',
        '"if (finish[i] == false && need[i] <= available) { work = work + alloc[i]; finish[i] = true; }" with identical typo "alloc_var".',
      ],
      noteBadge: 'Escalated to Examination Malpractice Committee',
      annotationMark: 'Hold for Committee Inquiry',
    },
    qBreakdown: [
      { q: 'Q.11', old: 4.0, newv: 4.0, m: 5 },
      { q: 'Q.12', old: 4.0, newv: 4.0, m: 5 },
      { q: 'Q.13', old: 4.0, newv: 4.0, m: 5 },
      { q: 'Q.14', old: 3.5, newv: 3.5, m: 5 },
      { q: 'Q.15', old: 5.0, newv: 5.0, m: 10 },
      { q: 'Q.16', old: 5.0, newv: 5.0, m: 10 },
      { q: 'Q.17', old: 4.5, newv: 4.5, m: 10 },
      { q: 'Q.18', old: 5.0, newv: 5.0, m: 10 },
    ],
  },
  {
    id: 'ANON-24CD-2210',
    category: 'reported',
    subject: 'CD',
    schedule: '#13984',
    e1Score: 29.0,
    maxScore: 70,
    evaluatorCode: 'F-1044 · Prof. Rajesh I.',
    moderatorName: 'Dr. Meera K.',
    tag: 'Illegible / Truncated Page',
    tagColor: 'warning',
    reason: 'Evaluator flagged page 9 as skewed and truncated along bottom margin. Re-scan requested from High-Speed Scan Center.',
    revisedScore: 33.5,
    questionSnippet: {
      title: 'Incident: Page 9 Scanning Skew Anomaly',
      lines: [
        'Bottom margin clipped: lines 18-24 cut off during automated feeding.',
        'High-resolution re-scan from Batch BATCH-2025-CD-003 provided clean image.',
        'Full derivation now legible for scoring.',
      ],
      noteBadge: 'Re-scan loaded successfully',
      annotationMark: '✓ +4.5 Marks awarded on re-scan',
    },
    qBreakdown: [
      { q: 'Q.11', old: 4.0, newv: 4.0, m: 5 },
      { q: 'Q.12', old: 4.0, newv: 4.0, m: 5 },
      { q: 'Q.13', old: 3.5, newv: 3.5, m: 5 },
      { q: 'Q.14', old: 3.5, newv: 3.5, m: 5 },
      { q: 'Q.15', old: 4.0, newv: 7.5, m: 10 },
      { q: 'Q.16', old: 4.0, newv: 5.0, m: 10 },
      { q: 'Q.17', old: 3.0, newv: 3.0, m: 10 },
      { q: 'Q.18', old: 3.0, newv: 3.0, m: 10 },
    ],
  },
  {
    id: 'ANON-24DB-1820',
    category: 'reported',
    subject: 'DBMS',
    schedule: '#13990',
    e1Score: 38.0,
    maxScore: 70,
    evaluatorCode: 'F-1045 · Dr. Ramesh K.',
    moderatorName: 'Dr. Meera K.',
    tag: 'Syllabus Question Dispute',
    tagColor: 'info',
    reason: 'Student wrote remark alleging Q.17 (Distributed Two-Phase Commit with Presumed Abort) was outside 2024 syllabus scope.',
    revisedScore: 40.0,
    questionSnippet: {
      title: 'Incident: Syllabus Question Verification',
      lines: [
        'Subject board confirmed Q.17 is within Unit V (Distributed Databases, Section 5.4).',
        'Moderator granted full partial credit for standard 2PC protocol steps attempted.',
      ],
      noteBadge: 'Syllabus validity verified by Academic Council',
      annotationMark: '✓ +2.0 marks standard 2PC credit',
    },
    qBreakdown: [
      { q: 'Q.11', old: 4.5, newv: 4.5, m: 5 },
      { q: 'Q.12', old: 4.0, newv: 4.0, m: 5 },
      { q: 'Q.13', old: 4.0, newv: 4.0, m: 5 },
      { q: 'Q.14', old: 3.5, newv: 3.5, m: 5 },
      { q: 'Q.15', old: 7.0, newv: 7.0, m: 10 },
      { q: 'Q.16', old: 6.0, newv: 6.0, m: 10 },
      { q: 'Q.17', old: 4.0, newv: 6.0, m: 10 },
      { q: 'Q.18', old: 5.0, newv: 5.0, m: 10 },
    ],
  },
];

export const ReviewWorkspace: React.FC<ReviewWorkspaceProps> = ({ onNav: _onNav, onOpenScript }) => {
  const [tab, setTab] = useState<'random' | 'extreme' | 'flagged' | 'reported'>('flagged');
  const [selectedId, setSelectedId] = useState('ANON-24OS-8497');
  const [, setShowReasonPrompt] = useState(false);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const samples: SampleFilter[] = [
    { tab: 'random', label: 'Random sample (5%)', count: REVIEW_DATA.filter((x) => x.category === 'random').length },
    { tab: 'extreme', label: 'Extreme scores', count: REVIEW_DATA.filter((x) => x.category === 'extreme').length },
    { tab: 'flagged', label: 'Evaluator delta alert', count: REVIEW_DATA.filter((x) => x.category === 'flagged').length },
    { tab: 'reported', label: 'Faculty flagged', count: REVIEW_DATA.filter((x) => x.category === 'reported').length },
  ];

  const currentList = REVIEW_DATA.filter((x) => x.category === tab);
  const activeItem = REVIEW_DATA.find((x) => x.id === selectedId) || currentList[0] || REVIEW_DATA[0];

  const handleSelectTab = (newTab: 'random' | 'extreme' | 'flagged' | 'reported') => {
    setTab(newTab);
    const firstInTab = REVIEW_DATA.find((x) => x.category === newTab);
    if (firstInTab) {
      setSelectedId(firstInTab.id);
    }
  };

  const handleApprove = () => {
    setActionSuccess(`Evaluation approved with moderator reconciliation for ${activeItem.id}. Cryptographic audit record sealed.`);
    setTimeout(() => setActionSuccess(null), 4000);
  };

  const handleCorrection = () => {
    setShowReasonPrompt(true);
    setActionSuccess(`Correction request dispatched to ${activeItem.evaluatorCode} for ${activeItem.id}.`);
    setTimeout(() => setActionSuccess(null), 4000);
  };

  const handleAIRecommendations = () => {
    setTab('flagged');
    const flaggedItems = REVIEW_DATA.filter((x) => x.category === 'flagged');
    if (flaggedItems.length > 0) setSelectedId(flaggedItems[0].id);
    setActionSuccess('Filtered review queue: 4 high-variance delta anomalies flagged by AI anomaly detection.');
    setTimeout(() => setActionSuccess(null), 4500);
  };

  const categoryTitles: Record<string, { title: string; desc: string }> = {
    random: { title: 'Random QA sample (5%)', desc: 'Accreditation sample' },
    extreme: { title: 'Extreme score outliers', desc: 'Top 1% & fail checks' },
    flagged: { title: 'Evaluator delta alerts', desc: '|E1 - E2| > 15%' },
    reported: { title: 'Faculty incident flags', desc: 'Staff reported cases' },
  };

  return (
    <>
      <div className="page-hd">
        <div className="page-eyebrow">Review &amp; Moderation · Chief Examiner Console</div>
        <div className="page-hd-row">
          <div>
            <h1 className="page-title">Review queue</h1>
            <div className="page-sub">
              Sampled and flagged evaluations awaiting moderator review. All scripts remain anonymous.
            </div>
          </div>
          <div className="row gap-8">
            <button className="btn primary" onClick={handleAIRecommendations}>
              <Icon.Sparkles size={14} /> AI recommendations (4)
            </button>
          </div>
        </div>
      </div>

      {actionSuccess && (
        <div
          style={{
            padding: '12px 28px',
            background: 'var(--success-tint)',
            borderBottom: '1px solid #bbf7d0',
            color: 'var(--success)',
            fontSize: 13,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <Icon.Check size={16} />
          <span>{actionSuccess}</span>
        </div>
      )}

      {/* Filter tabs */}
      <div style={{ padding: '12px 28px', borderBottom: '1px solid var(--line-hairline)', background: 'var(--surface)' }}>
        <div className="row gap-6 flex-wrap">
          {samples.map((s) => (
            <button
              key={s.tab}
              onClick={() => handleSelectTab(s.tab)}
              style={{
                padding: '8px 14px',
                background: tab === s.tab ? 'var(--ink)' : 'var(--surface)',
                color: tab === s.tab ? 'var(--paper)' : 'var(--ink-2)',
                border: '1px solid ' + (tab === s.tab ? 'var(--ink)' : 'var(--line)'),
                borderRadius: 6,
                fontSize: 12.5,
                fontWeight: 500,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                transition: 'background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease',
              }}
            >
              {s.label}
              <span
                style={{
                  marginLeft: 8,
                  padding: '1px 6px',
                  background: tab === s.tab ? 'rgba(255,255,255,0.18)' : 'var(--paper-2)',
                  borderRadius: 100,
                  fontSize: 10,
                  fontFamily: 'var(--f-mono)',
                  fontWeight: 600,
                }}
              >
                {s.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="pad-lg">
        <div className="grid" style={{ gridTemplateColumns: '290px 1fr', gap: 20 }}>
          {/* Queue list */}
          <div className="card">
            <div className="card-hd">
              <div>
                <div className="card-title">{categoryTitles[tab].title}</div>
                <div className="xs muted mt-2">{categoryTitles[tab].desc}</div>
              </div>
              <span
                className={'chip ' + (tab === 'extreme' || tab === 'reported' ? 'danger' : 'warning')}
                style={{ fontSize: 10.5, fontWeight: 600 }}
              >
                {currentList.length}
              </span>
            </div>
            <div className="card-body flush" style={{ maxHeight: 680, overflowY: 'auto' }}>
              {currentList.map((x) => {
                const isSelected = activeItem.id === x.id;
                return (
                  <div
                    key={x.id}
                    onClick={() => setSelectedId(x.id)}
                    style={{
                      padding: '12px 14px',
                      borderBottom: '1px solid var(--line-hairline)',
                      cursor: 'pointer',
                      background: isSelected ? 'var(--primary-fade)' : 'transparent',
                      borderLeft: isSelected
                        ? '3px solid var(--primary)'
                        : '3px solid ' + (x.tagColor === 'danger' ? 'var(--danger)' : x.tagColor === 'warning' ? 'var(--warning)' : 'var(--line)'),
                      transition: 'background 0.12s ease',
                    }}
                  >
                    <div className="row between align-center mb-4">
                      <ScriptId id={x.id} />
                      <span className="mono xs" style={{ fontWeight: 600 }}>{x.subject}</span>
                    </div>

                    <div className="row between align-center xs mt-6">
                      {x.category === 'flagged' ? (
                        <>
                          <span className="muted">
                            E1 <span className="mono" style={{ color: 'var(--ink)' }}>{x.e1Score}</span> · E2{' '}
                            <span className="mono" style={{ color: 'var(--ink)' }}>{x.e2Score}</span>
                          </span>
                          <span className="mono" style={{ fontWeight: 600, color: 'var(--danger)' }}>
                            Δ {x.delta?.toFixed(1)}
                          </span>
                        </>
                      ) : x.category === 'extreme' ? (
                        <>
                          <span className="muted">
                            Score: <span className="mono" style={{ color: 'var(--ink)', fontWeight: 600 }}>{x.e1Score}/{x.maxScore}</span>
                          </span>
                          <span
                            className={'chip ' + (x.e1Score < 20 ? 'danger' : 'completed')}
                            style={{ fontSize: 9.5, padding: '1px 5px' }}
                          >
                            {x.tag}
                          </span>
                        </>
                      ) : x.category === 'reported' ? (
                        <>
                          <span className="muted mono">{x.schedule}</span>
                          <span className="chip danger" style={{ fontSize: 9.5, padding: '1px 5px' }}>
                            {x.tag}
                          </span>
                        </>
                      ) : (
                        <>
                          <span className="muted">
                            Score: <span className="mono" style={{ color: 'var(--ink)', fontWeight: 600 }}>{x.e1Score}/{x.maxScore}</span>
                          </span>
                          <span className="chip subtle" style={{ fontSize: 9.5, padding: '1px 5px' }}>
                            QA 5%
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3-pane comparison & moderator review */}
          <div className="card">
            <div className="card-hd">
              <div>
                <div className="row gap-8 align-center">
                  <ScriptId id={activeItem.id} large />
                  <span className="mono xs muted">{activeItem.schedule} · {activeItem.subject} Moderation</span>
                  <span className={'chip ' + activeItem.tagColor} style={{ fontSize: 10 }}>
                    {activeItem.tag}
                  </span>
                </div>
                <div className="xs muted mt-4">
                  Original evaluator: <strong>{activeItem.evaluatorCode}</strong> · Requested review by Chief Examiner
                </div>
              </div>
              <div className="row gap-8">
                <button
                  className="btn secondary small"
                  title="Open full script in workspace"
                  onClick={() => {
                    const s = SCRIPTS.find((sc) => sc.id === activeItem.id) || SCRIPTS[0];
                    if (onOpenScript) onOpenScript(s);
                  }}
                >
                  <Icon.FileText size={13} /> Full script
                </button>
                <button className="btn accent small" onClick={handleCorrection}>
                  <Icon.X size={13} /> Request correction
                </button>
                <button className="btn primary small" onClick={handleApprove}>
                  <Icon.Check size={13} /> Approve
                </button>
              </div>
            </div>

            <div className="card-body">
              {/* Alert context banner */}
              <div
                style={{
                  padding: '10px 14px',
                  background: 'var(--primary-fade)',
                  border: '1px solid var(--primary-tint)',
                  borderRadius: 6,
                  marginBottom: 16,
                  fontSize: 12.5,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  color: 'var(--ink-2)',
                }}
              >
                <Icon.Info size={15} style={{ color: 'var(--primary)', flexShrink: 0 }} />
                <span>
                  <strong>Moderator Notice:</strong> {activeItem.reason}
                </span>
              </div>

              <div className="grid" style={{ gridTemplateColumns: '1fr 1.4fr 1.1fr', gap: 14, alignItems: 'stretch' }}>
                {/* LEFT — original evaluation */}
                <div style={{ border: '1px solid var(--line)', borderRadius: 8, overflow: 'hidden' }}>
                  <div style={{ padding: '8px 12px', background: 'var(--surface-2)', borderBottom: '1px solid var(--line-hairline)' }}>
                    <div className="eyebrow">Original Evaluator · E1</div>
                    <div className="row gap-8 align-center mt-4">
                      <div
                        style={{
                          width: 22,
                          height: 22,
                          borderRadius: '50%',
                          background: 'var(--primary)',
                          color: 'white',
                          display: 'grid',
                          placeItems: 'center',
                          fontSize: 10.5,
                          fontWeight: 600,
                        }}
                      >
                        {activeItem.evaluatorCode.slice(0, 2)}
                      </div>
                      <span style={{ fontSize: 12, fontWeight: 500 }}>{activeItem.evaluatorCode}</span>
                    </div>
                  </div>
                  <div style={{ padding: 12 }}>
                    <div className="col gap-6">
                      {activeItem.qBreakdown.map((r, i) => (
                        <div key={i} className="row between xs" style={{ padding: '3px 0' }}>
                          <span className="mono" style={{ fontWeight: 600 }}>{r.q}</span>
                          <span className="mono tabular">
                            {r.old.toFixed(1)}
                            <span className="muted">/{r.m}</span>
                          </span>
                        </div>
                      ))}
                    </div>
                    <div className="hr mt-8 mb-8" />
                    <div className="row between">
                      <span className="xs muted">Total</span>
                      <span className="mono" style={{ fontSize: 16, fontWeight: 600 }}>
                        {activeItem.e1Score.toFixed(1)}
                        <span className="muted xs">/{activeItem.maxScore}</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* CENTER — script with annotations */}
                <div style={{ border: '1px solid var(--line)', borderRadius: 8, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                  <div style={{ padding: '8px 12px', background: 'var(--surface-2)', borderBottom: '1px solid var(--line-hairline)' }}>
                    <div className="eyebrow">Answer Script · {activeItem.questionSnippet.title}</div>
                  </div>
                  <div
                    style={{
                      flex: 1,
                      background: '#fbf9f2',
                      padding: 14,
                      fontFamily: 'var(--f-hand)',
                      fontSize: 13.5,
                      lineHeight: 1.6,
                      color: '#1a1a24',
                      position: 'relative',
                      minHeight: 260,
                      backgroundImage: `repeating-linear-gradient(0deg, transparent 0px, transparent 21px, #e5deca 21px, #e5deca 22px)`,
                    }}
                  >
                    <div style={{ fontWeight: 700, textDecoration: 'underline', marginBottom: 6 }}>
                      {activeItem.questionSnippet.title}
                    </div>
                    {activeItem.questionSnippet.lines.map((line, idx) => (
                      <p key={idx} style={{ margin: '4px 0' }}>
                        {activeItem.questionSnippet.highlightText && line.includes(activeItem.questionSnippet.highlightText) ? (
                          <span style={{ background: '#fef3c7', padding: '0 2px' }}>{line}</span>
                        ) : (
                          line
                        )}
                      </p>
                    ))}
                    <div
                      style={{
                        position: 'absolute',
                        right: 12,
                        top: 36,
                        background: '#fef3c7',
                        border: '1px solid #d97706',
                        borderRadius: 3,
                        padding: '4px 8px',
                        fontSize: 11,
                        fontFamily: 'var(--f-sans)',
                        color: 'var(--warning)',
                        maxWidth: 150,
                      }}
                    >
                      {activeItem.questionSnippet.noteBadge}
                    </div>
                    <div style={{ position: 'absolute', left: 24, bottom: 20, color: '#dc2626', fontSize: 20, fontFamily: 'var(--f-sans)', fontWeight: 700 }}>
                      {activeItem.questionSnippet.annotationMark}
                    </div>
                  </div>
                </div>

                {/* RIGHT — reviewer override */}
                <div style={{ border: '2px solid var(--vault-seal)', borderRadius: 8, overflow: 'hidden' }}>
                  <div style={{ padding: '8px 12px', background: 'var(--warning-tint)', borderBottom: '1px solid var(--line-strong)' }}>
                    <div className="eyebrow" style={{ color: 'var(--ink)' }}>Moderator Reconciliation</div>
                    <div className="row gap-8 align-center mt-4">
                      <div
                        style={{
                          width: 22,
                          height: 22,
                          borderRadius: '50%',
                          background: 'var(--vault-seal)',
                          color: 'white',
                          display: 'grid',
                          placeItems: 'center',
                          fontSize: 10.5,
                          fontWeight: 600,
                        }}
                      >
                        MK
                      </div>
                      <span style={{ fontSize: 12, fontWeight: 500 }}>{activeItem.moderatorName}</span>
                    </div>
                  </div>
                  <div style={{ padding: 12 }}>
                    <div className="col gap-6">
                      {activeItem.qBreakdown.map((r, i) => (
                        <div key={i} className="row between align-center xs" style={{ padding: '3px 0' }}>
                          <span className="mono" style={{ fontWeight: 600 }}>{r.q}</span>
                          <div className="row gap-4 align-center">
                            <span
                              className="mono muted"
                              style={{ textDecoration: r.old !== r.newv ? 'line-through' : 'none' }}
                            >
                              {r.old.toFixed(1)}
                            </span>
                            {r.old !== r.newv && <Icon.ArrowRight size={10} className="muted" />}
                            <span
                              className={'mono ' + (r.old !== r.newv ? '' : 'muted')}
                              style={{
                                fontWeight: r.old !== r.newv ? 700 : 400,
                                color: r.old !== r.newv ? 'var(--vault-seal)' : '',
                              }}
                            >
                              {r.newv.toFixed(1)}
                            </span>
                            <span className="muted">/{r.m}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="hr mt-8 mb-8" />
                    <div className="row between mb-8">
                      <span className="xs muted">Revised total</span>
                      <span className="mono" style={{ fontSize: 16, fontWeight: 600, color: 'var(--vault-seal)' }}>
                        {activeItem.revisedScore.toFixed(1)}
                        <span className="muted xs">/{activeItem.maxScore}</span>
                      </span>
                    </div>
                    <div
                      style={{
                        padding: '6px 10px',
                        background: 'var(--warning-tint)',
                        borderRadius: 4,
                        fontSize: 11,
                        color: 'var(--warning)',
                        fontWeight: 500,
                        textAlign: 'center',
                      }}
                    >
                      {activeItem.revisedScore !== activeItem.e1Score ? (
                        <>
                          Δ {activeItem.revisedScore > activeItem.e1Score ? '+' : ''}
                          {(activeItem.revisedScore - activeItem.e1Score).toFixed(1)} marks
                        </>
                      ) : (
                        'Score Verified (No Delta)'
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Reason */}
              <div className="mt-16">
                <div className="field">
                  <label className="field-label field-required">Reason for revision / moderation sign-off</label>
                  <textarea
                    className="textarea"
                    placeholder="Explain why marks were adjusted…"
                    defaultValue={activeItem.reason}
                    key={activeItem.id}
                  />
                  <div className="field-hint">
                    This justification will be cryptographically sealed in the audit ledger and visible to the evaluator and Chief Examiner.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
