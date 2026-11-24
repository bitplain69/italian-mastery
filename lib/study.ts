import type { StudyEvent } from './types';
import {isLearningLanguage,type LearningLanguage} from './learning-language';

export type Preferences = {
  language: LearningLanguage;
  theme: 'light' | 'dark' | 'system';
  start: string;
  end: string;
  budget: number;
  focus: number;
  break: number;
};

const defaults: Preferences = { language:'en', theme: 'light', start: '08:00', end: '15:00', budget: 120, focus: 25, break: 5 };

export function timeMinutes(text: string): number {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(text)) return NaN;
  const [h, m] = text.split(':').map(Number);
  return h * 60 + m;
}

export function preferences(records: StudyEvent[]): Preferences {
  const out = { ...defaults };
  for (const {kind, key, data} of records) {
    if (kind !== 'setting') continue;
    const value = data.value;
    if (key === 'language' && isLearningLanguage(value)) out.language=value;
    if (key === 'theme' && (value === 'light' || value === 'dark' || value === 'system')) out.theme = value;
    if ((key === 'start' || key === 'end') && typeof value === 'string' && Number.isFinite(timeMinutes(value))) out[key] = value;
    if (typeof value !== 'number' || !Number.isInteger(value)) continue;
    if (key === 'budget' && [60,120,240,360].includes(value)) out.budget = value;
    if (key === 'focus' && value >= 5 && value <= 60) out.focus = value;
    if (key === 'break' && value >= 1 && value <= 30) out.break = value;
  }
  if (timeMinutes(out.end) <= timeMinutes(out.start)) {
    out.start = defaults.start;
    out.end = defaults.end;
  }
  return out;
}

export function applyTheme(records: StudyEvent[]) {
  const theme = preferences(records).theme;
  const isDark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
  document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
}

export function localDay(date: Date) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
}

export function skillName(raw: unknown) {
  const value = typeof raw === 'string' ? raw.trim().replace(/[-_]/g, ' ') : '';
  return value ? value[0].toUpperCase() + value.slice(1) : 'General practice';
}

type SkillTally = { name: string; total: number; correct: number; misses: number };
type SavedMistake = { key: string; prompt: string; expected: string; answer: string; count: number; skill: string; latest: string; recovered:boolean };
export type DayTally = { day: string; label: string; seconds: number; graded: number; correct: number };
export function summarize(records: StudyEvent[], now = new Date()) {
  const skills = new Map<string, SkillTally>();
  const mistakes = new Map<string, SavedMistake>();
  const completed = new Set<string>();
  const words = new Map<string, StudyEvent>();
  const retained = new Set<string>();
  const lastReviews = new Map<string, number>();
  const days: DayTally[] = Array.from({length: 14}, (_, index) => {
    const day = new Date(now);
    day.setDate(day.getDate() - 13 + index);
    return {day: localDay(day), label: day.toLocaleDateString('en', {weekday:'short'}), seconds:0, graded:0, correct:0};
  });
  const daysByKey = new Map(days.map(day => [day.day, day]));
  const evidenceIds = new Set<string>();
  let seconds = 0, reviewed = 0, correctReviews = 0;
  for (const e of records) {
    if (evidenceIds.has(e.id)) continue;
    evidenceIds.add(e.id);
    const t = new Date(e.at);
    if (!Number.isFinite(t.valueOf())) continue;
    const d = daysByKey.get(localDay(t));
    if (e.kind === 'lesson') completed.add(e.key);
    if (e.kind === 'study' && typeof e.data.seconds === 'number' && Number.isFinite(e.data.seconds) && e.data.seconds > 0) {
      seconds += e.data.seconds;
      if (d) d.seconds += e.data.seconds;
    }
    if (e.kind === 'review') {
      const previousTime = lastReviews.get(e.key);
      words.set(e.key, e);
      if (typeof e.data.correct !== 'boolean') continue;
      reviewed++;
      if (e.data.correct) {
        correctReviews++;
        if (previousTime !== undefined && t.valueOf() - previousTime >= 24 * 60 * 60 * 1000) retained.add(e.key);
      } else retained.delete(e.key);
      lastReviews.set(e.key, t.valueOf());
    }
    if (e.kind !== 'attempt' || typeof e.data.correct !== 'boolean') continue;
    const name = skillName(e.data.skill);
    const skill = skills.get(name) || {name, total:0, correct:0, misses:0};
    skill.total++;
    if (d) d.graded++;
    const prompt = typeof e.data.prompt === 'string' && e.data.prompt.trim() ? e.data.prompt : e.key;
    const id = name + '\u0000' + prompt.trim().toLocaleLowerCase();
    const existing = mistakes.get(id);
    if (e.data.correct) {
      if (existing) existing.recovered = true;
      skill.correct++;
      if (d) d.correct++;
    } else {
      skill.misses++;
      mistakes.set(id, {key:id, recovered:false, count:(existing?.count ?? 0) + 1, prompt, expected:String(e.data.expected ?? ''), answer:String(e.data.answer ?? ''), latest:e.at, skill:name});
    }
    skills.set(name, skill);
  }
  const due = [...words.values()].filter(e => typeof e.data.due === 'string' && Date.parse(e.data.due) <= now.valueOf()).length;
  const list = [...skills.values()].sort((a,b) => b.misses - a.misses || a.name.localeCompare(b.name));
  return {skills:list, mistakes:[...mistakes.values()].sort((a,b) => b.count - a.count || b.latest.localeCompare(a.latest)),
    lessons:completed.size, seconds, words: words.size, reviewed, correctReviews, retained:retained.size, due, days};
}

export type Block = { title: string; description: string; page: string; start: number; duration: number; break: boolean };
export function practicePage(skill: string) {
  const s = skill.toLowerCase();
  if (/conjug|verb/.test(s)) return 'verbs';
  if (/grammar|article/.test(s)) return 'grammar';
  if (/spea|listen|convers/.test(s)) return 'speaking';
  if (/read|writ/.test(s)) return 'reading';
  if (/school/.test(s)) return 'school';
  if (/vocab|word|spell|flash|translation/.test(s)) return 'vocabulary';
  return 'path';
}

export function plan(records: StudyEvent[], now = new Date()): Block[] {
  const settings = preferences(records);
  const {due, mistakes, skills} = summarize(records, now);
  const start = timeMinutes(settings.start);
  const cap = Math.min(settings.budget, timeMinutes(settings.end) - start);
  const core = [
    ['Practise essential verbs', 'Say the subject first, then write the verb form.', 'verbs'],
    ['Learn new vocabulary', 'Read the Italian, cover the English, then recall it.', 'vocabulary'],
    ['Build a sentence', 'Use the grammar point in one new Italian sentence.', 'grammar'],
    ['Listen and respond', 'Listen once with the translation hidden. Reply aloud or type.', 'speaking'],
    ['Read and write', 'Read a short text and express the main point in your own words.', 'reading']
  ];
  const priority: string[][] = [];
  if (due) priority.push(['Review due words', due + (due === 1 ? ' word is' : ' words are') + ' ready for recall.', 'reviews']);
  const repeated = mistakes.find(m => m.count >= 2 && !m.recovered);
  if (repeated) {
    const cue = repeated.expected ? ' First read the model “' + repeated.expected + '”. Cover it, then recall the answer.' : ' Break the answer into two parts and practise one at a time.';
    priority.push(['Revisit a recurring mistake', repeated.prompt + cue, practicePage(repeated.skill)]);
  }
  const verbEvidence = skills.find(skill => practicePage(skill.name) === 'verbs');
  if (verbEvidence && verbEvidence.total >= 10 && verbEvidence.correct / verbEvidence.total >= .85) {
    core[0] = ['Use a verb in context', 'Choose a familiar verb. Say a sentence in the past, then change it to the future and check both forms.', 'verbs'];
  }
  const vocabularyEvidence = skills.find(skill => practicePage(skill.name) === 'vocabulary');
  if (vocabularyEvidence && vocabularyEvidence.total >= 10 && vocabularyEvidence.correct / vocabularyEvidence.total >= .85) {
    core[1] = ['Recall words in Italian', 'Cover the Italian side and produce the word from its English meaning. Use it in a new sentence.', 'vocabulary'];
  }
  const first = [...priority, ...core];
  const blocks: Block[] = [];
  let elapsed = 0, i = 0;
  while (elapsed < cap) {
    const task = i < first.length ? first[i] : core[(i - first.length) % core.length];
    const duration = Math.min(settings.focus, cap - elapsed);
    blocks.push({title:task[0], description:task[1], page:task[2], start:start + elapsed, duration, break:false});
    elapsed += duration;
    i++;
    // End with study rather than adding a break with no following session.
    if (elapsed < cap && cap - elapsed > settings.break) {
      blocks.push({title:'Take a break', description:'Stand up, stretch, or get a drink.', page:'', start:start + elapsed, duration:settings.break, break:true});
      elapsed += settings.break;
    }
  }
  return blocks;
}

export function clock(minutes: number) {
  return String(Math.floor(minutes / 60)).padStart(2, '0') + ':' + String(minutes % 60).padStart(2, '0');
}
