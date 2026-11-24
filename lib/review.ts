export type Grade = 'forgotten' | 'difficult' | 'easy';

export function scheduleReview(grade: Grade, previous: unknown, now = new Date()) {
  const prior = typeof previous === 'number' && Number.isInteger(previous) ? Math.max(0, previous) : 0;
  const repetitions = grade === 'forgotten' ? 0 : prior + 1;
  const minutes = grade === 'forgotten' ? 10 : grade === 'difficult' ? 30 : 1440 * Math.min(90, 2 ** (repetitions - 1));
  return {grade, repetitions, correct: grade !== 'forgotten', due: new Date(now.getTime() + minutes * 60000).toISOString()};
}

export function normalized(text: string) {
  return text.normalize('NFC').toLocaleLowerCase('it').replace(/[’‘]/g, "'")
    .replace(/[^\p{L}\p{M}\p{N}'\s]/gu, ' ').trim().replace(/\s+/g, ' ');
}

export function matches(text: string, choices: string[]) {
  return choices.some(answer => normalized(answer) === normalized(text));
}
