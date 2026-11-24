import { expect, it } from "vitest";
import {
  academic,
  bank,
  dialogs,
  levels,
  matches,
  shuffle,
} from "../data/skills";
it("recognizes common punctuation and spacing without dropping meaningful accents or negatives", () => {
  expect(matches("  Dov’è la stazione? ", ["Dov'è la stazione"])).toBe(true);
  expect(matches("non ho fame", ["ho fame"])).toBe(false);
  expect(matches("e", ["è"])).toBe(false);
});
it.each(levels)(
  "%s has graded listening and varied written items with explanatory keys",
  (level) => {
    const items = bank[level];
    expect(items.filter((item) => item.audio).length).toBeGreaterThanOrEqual(2);
    expect(new Set(items.map((item) => item.prompt)).size).toBe(items.length);
    for (const item of items) {
      expect(item.explanation.length).toBeGreaterThan(10);
      expect(item.answers.length).toBeGreaterThan(0);
      expect(item.answers.every((a) => matches(a, item.answers))).toBe(true);
    }
    expect(shuffle(items)).toHaveLength(items.length);
  },
);
it("contains all eleven requested role-play settings and sixteen academic command families", () => {
  expect(new Set(dialogs.map((d) => d[0])).size).toBe(11);
  expect(new Set(academic.map((q) => q[1])).size).toBe(16);
  expect(new Set(academic.map((q) => q[0])).size).toBe(5);
});

import {
  setup,
  nextPlacement,
  getItem,
  safeSession,
} from "../lib/skills-assessment";
it("placement moves to harder translation after success and preserves the beginner item after errors", () => {
  const session = setup("Placement", "A1", []);
  session.cursor = 3;
  session.responses = session.refs
    .slice(0, 4)
    .map((ref) => ({ ref, answer: "answer", correct: true }));
  expect(nextPlacement(session)[4].level).toBe("A2");
  session.responses.forEach((a) => (a.correct = false));
  expect(nextPlacement(session)[4].level).toBe("A1");
  expect(safeSession(JSON.parse(JSON.stringify(session)))).toEqual(session);
  expect(safeSession({ ...session, result: true })).toBeUndefined();
  expect(safeSession({ ...session, mode: {} })).toBeUndefined();
});
it("mock exams sample a listening item, use diverse skills and stay at the chosen level", () => {
  for (const level of levels) {
    const exam = setup("Mock exam", level, []);
    const skills = exam.refs.map((r) => getItem(r).skill);
    expect(skills).toContain("Listening");
    expect(skills).toContain("Reading");
    expect(new Set(skills).size).toBe(skills.length);
    expect(exam.refs.every((r) => r.level === level)).toBe(true);
  }
});
it("weekly reviews bring missed prompts forward and saved IDs remain stable after reload", () => {
  const prompt = bank.B1[0].prompt;
  const s = setup("Weekly review", "A1", [
    {
      id: "1",
      kind: "attempt",
      key: "old",
      at: new Date().toISOString(),
      data: { correct: false, prompt },
    },
  ]);
  expect(getItem(s.refs[0]).prompt).toBe(prompt);
  expect(s.refs.length).toBe(7);
  expect(safeSession(JSON.parse(JSON.stringify(s)))?.id).toBe(s.id);
});
