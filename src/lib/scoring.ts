import { PASSING_SCORE } from "./types";

export function calculateScaledScore(rawCorrect: number, totalQuestions: number): number {
  return Math.round(100 + (rawCorrect / totalQuestions) * 900);
}

export function isPassing(scaledScore: number): boolean {
  return scaledScore >= PASSING_SCORE;
}

export function gradeQuestion(
  selectedAnswers: number[],
  correctAnswers: number[]
): boolean {
  if (selectedAnswers.length !== correctAnswers.length) return false;
  const sortedSelected = [...selectedAnswers].sort();
  const sortedCorrect = [...correctAnswers].sort();
  return sortedSelected.every((val, idx) => val === sortedCorrect[idx]);
}

export function calculateDomainScores(
  questions: Array<{ domain: number; isCorrect: boolean }>
): Record<number, number> {
  const domainCounts: Record<number, { correct: number; total: number }> = {};

  for (const q of questions) {
    if (!domainCounts[q.domain]) {
      domainCounts[q.domain] = { correct: 0, total: 0 };
    }
    domainCounts[q.domain].total++;
    if (q.isCorrect) domainCounts[q.domain].correct++;
  }

  const scores: Record<number, number> = {};
  for (const [domain, counts] of Object.entries(domainCounts)) {
    scores[parseInt(domain)] =
      counts.total > 0
        ? Math.round((counts.correct / counts.total) * 100)
        : 0;
  }

  return scores;
}
