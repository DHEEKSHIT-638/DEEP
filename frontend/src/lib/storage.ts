// ============================================================
// G-Eval (GITAM) — Unified Storage & Score Calculation Helpers
// Migrates legacy `anseris.*` localStorage keys to `geval.*` once
// ============================================================

import type { QuestionPaperStructure } from './data';

const LEGACY_MAP: Array<[string, string]> = [
  ['anseris.role', 'geval.role'],
  ['anseris.route', 'geval.route'],
  ['anseris-theme', 'geval-theme'],
  ['anseris_token', 'geval_token'],
  ['anseris.current_faculty', 'geval.current_faculty'],
  ['anseris.faculty.internal_schedules', 'geval.faculty.internal_schedules'],
  ['anseris.faculty.registered', 'geval.faculty.registered'],
  ['anseris.outbox.emails', 'geval.outbox.emails'],
  ['anseris.audit.live_events', 'geval.audit.live_events'],
];

export function migrateLegacyStorage(): void {
  if (typeof window === 'undefined') return;
  try {
    for (const [oldKey, newKey] of LEGACY_MAP) {
      const oldVal = localStorage.getItem(oldKey);
      if (oldVal !== null && localStorage.getItem(newKey) === null) {
        localStorage.setItem(newKey, oldVal);
      }
    }
  } catch {
    // Ignore storage quota/privacy mode errors
  }
}

export function getStorageItem(newKey: string, legacyKey?: string): string | null {
  try {
    return localStorage.getItem(newKey) ?? (legacyKey ? localStorage.getItem(legacyKey) : null);
  } catch {
    return null;
  }
}

/**
 * Computes total awarded score while respecting optional questions.
 * For each section containing optional questions, if the section maxMarks is lower than
 * the sum of all question max marks, keeps the highest-scoring optional answers up to
 * the section's remaining budget so students are never double-counted above section max.
 */
export function computePaperScore(
  paper: QuestionPaperStructure,
  marks: Record<string, { value?: number | null; notAnswered?: boolean }>
): number {
  let total = 0;

  for (const section of paper.sections) {
    const mandatory = section.questions.filter((q) => !q.optional);
    const optional = section.questions.filter((q) => q.optional);

    let sectionMandatoryMax = 0;
    let sectionMandatoryScore = 0;
    for (const q of mandatory) {
      sectionMandatoryMax += q.max;
      const m = marks[q.id];
      if (m && !m.notAnswered && m.value != null) {
        sectionMandatoryScore += Math.min(q.max, Math.max(0, m.value));
      }
    }

    if (optional.length === 0) {
      total += sectionMandatoryScore;
      continue;
    }

    const optionalScores = optional
      .map((q) => {
        const m = marks[q.id];
        const val = m && !m.notAnswered && m.value != null ? Math.min(q.max, Math.max(0, m.value)) : 0;
        return { max: q.max, val };
      })
      .sort((a, b) => b.val - a.val);

    let remainingBudget = Math.max(0, section.maxMarks - sectionMandatoryMax);
    let optionalTotal = 0;
    for (const item of optionalScores) {
      if (remainingBudget <= 0) break;
      if (item.max <= remainingBudget + 0.001) {
        optionalTotal += item.val;
        remainingBudget -= item.max;
      }
    }

    total += Math.min(section.maxMarks, sectionMandatoryScore + optionalTotal);
  }

  return Math.round(total * 2) / 2;
}
