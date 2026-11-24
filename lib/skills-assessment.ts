import { bank, levels, shuffle } from "../data/skills";
import type { StudyEvent } from "./types";
export type Mode =
  | "Placement"
  | "Weekly review"
  | "Mock exam"
  | "Vocabulary test"
  | "Verb test"
  | "Reading test"
  | "Listening test";
type Ref = { level: (typeof levels)[number]; index: number };
type Response = { ref: Ref; answer: string; correct: boolean | null };
export type Session = {
  id: string;
  mode: Mode;
  level: (typeof levels)[number];
  refs: Ref[];
  responses: Response[];
  cursor: number;
  result: boolean;
};
const allRefs: Ref[] = levels.flatMap((level) =>
  bank[level].map((_, index) => ({ level, index })),
);
export const getItem = (r: Ref) => bank[r.level][r.index];
export function safeSession(raw: unknown): Session | undefined {
  if (!raw || typeof raw !== "object") return;
  const s = raw as Session;
  const isRef = (r: Ref) =>
    r &&
    levels.includes(r.level) &&
    Number.isInteger(r.index) &&
    Boolean(getItem(r));
  if (
    typeof s.id !== "string" ||
    ![
      "Placement",
      "Weekly review",
      "Mock exam",
      "Verb test",
      "Listening test",
      "Vocabulary test",
      "Reading test",
    ].includes(s.mode) ||
    typeof s.result !== "boolean" ||
    !levels.includes(s.level) ||
    !Array.isArray(s.refs) ||
    s.refs.length < 1 ||
    s.refs.length > 30 ||
    !s.refs.every(isRef) ||
    !Number.isInteger(s.cursor) ||
    s.cursor < 0 ||
    s.cursor >= s.refs.length ||
    !Array.isArray(s.responses) ||
    s.responses.length < s.cursor ||
    s.responses.length > s.cursor + 1 ||
    (s.result && s.responses.length !== s.refs.length) ||
    !s.responses.every(
      (x, i) =>
        x &&
        isRef(x.ref) &&
        x.ref.level === s.refs[i].level &&
        x.ref.index === s.refs[i].index &&
        typeof x.answer === "string" &&
        (typeof x.correct === "boolean" || x.correct === null),
    )
  )
    return;
  return s;
}
export function setup(
  mode: Mode,
  level: (typeof levels)[number],
  records: StudyEvent[],
): Session {
  const filter = (r: Ref) => {
    const q = getItem(r);
    switch (mode) {
      case "Vocabulary test":
        return q.skill === "Vocabulary" || q.skill === "Translation";
      case "Verb test":
        return q.skill === "Verbs" || q.skill === "Past tense";
      case "Reading test":
        return q.skill === "Reading";
      case "Listening test":
        return !!q.audio;
      default:
        return true;
    }
  };
  let refs = shuffle(allRefs.filter((r) => r.level === level && filter(r)));
  if (mode === "Weekly review") {
    const missed = new Set(
      records
        .filter((r) => r.kind === "attempt" && r.data.correct === false)
        .map((r) => r.data.prompt),
    );
    refs = shuffle(allRefs.filter((r) => !getItem(r).audio))
      .sort(
        (a, b) =>
          Number(missed.has(getItem(b).prompt)) -
          Number(missed.has(getItem(a).prompt)),
      )
      .slice(0, 7);
  }
  if (mode === "Mock exam") {
    const shuffled = refs;
    const skills = Array.from(new Set(shuffled.map((r) => getItem(r).skill)));
    refs = shuffle(
      skills.map((skill) => shuffled.find((r) => getItem(r).skill === skill)!),
    );
  }
  if (mode === "Placement")
    refs = [0, 1, 2, 3, 4, 5].map((index) => ({ level: "A1", index }));
  if (mode === "Placement") refs.push({ level: "A2", index: 0 });
  return {
    id: crypto.randomUUID(),
    mode,
    level,
    refs,
    responses: [],
    cursor: 0,
    result: false,
  };
}
export function nextPlacement(s: Session): Ref[] {
  const refs = [...s.refs];
  const n = s.cursor + 1;
  const correct = s.responses.filter((a) => a.correct).length;
  // Keep the first four foundation checks. Strong early results unlock longer items.
  if (n === 4 && correct >= 3) refs[n] = { level: "A2", index: 2 };
  if (n === 5 && correct >= 4) refs[n] = { level: "B1", index: 0 };
  if (n === 6 && correct >= 5) refs[n] = { level: "B1", index: 2 };
  return refs;
}
