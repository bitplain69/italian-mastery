"use client";
import { useState } from "react";
import { levels, readings, writingModels } from "../data/skills";
import type { PageProps as Props } from "../lib/types";
import { Draft, newest, Answer } from "./SkillsPractice";
import {
  type Mode,
  type Session,
  setup,
  nextPlacement,
  safeSession,
  getItem,
} from "../lib/skills-assessment";
function openDashboard() {
  window.location.hash = "dashboard";
}
export default function Exam(p: Props) {
  const isPlace = p.page === "placement";
  const key = isPlace ? "placement" : "exam";
  const stored = safeSession(newest(p, "assessment-session", key)?.session);
  const [mode, setMode] = useState<Mode>("Mock exam");
  const [level, setLevel] = useState<(typeof levels)[number]>("A1");
  const [showScript, show] = useState(false);
  const s = stored;
  const write = (next: Session | null) =>
    p.save("assessment-session", key, { session: next });
  const skip = () => {
    p.save("placement", "profile", {
      level: "Pre-A1",
      weaknesses: [],
      skipped: true,
    });
    openDashboard();
  };
  if (!s)
    return (
      <section className="panel stack">
        <div className="eyebrow">
          {isPlace ? "Starting point" : "Practice assessment"}
        </div>
        <h2>
          {isPlace ? "Find your starting point" : "Build your assessment"}
        </h2>
        <p>
          {isPlace
            ? "Try seven short questions. Start with everyday words, then test grammar, reading and translation. Your answers help choose the later questions."
            : "Choose a level and a skill. Weekly review mixes levels and prioritizes previous mistakes. Mock exams include separate writing and conversation prompts."}
        </p>
        {!isPlace && (
          <div className="row">
            <label>
              Assessment{" "}
              <select
                value={mode}
                onChange={(e) => setMode(e.target.value as Mode)}
              >
                {(
                  [
                    "Mock exam",
                    "Weekly review",
                    "Vocabulary test",
                    "Verb test",
                    "Reading test",
                    "Listening test",
                  ] as Mode[]
                ).map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
            {mode !== "Weekly review" && (
              <label>
                Level{" "}
                <select
                  value={level}
                  onChange={(e) => setLevel(e.target.value as typeof level)}
                >
                  {levels.map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </label>
            )}
          </div>
        )}
        <div className="row">
          <button
            className="btn"
            onClick={() =>
              write(setup(isPlace ? "Placement" : mode, level, p.records))
            }
          >
            {isPlace ? "Begin placement" : "Start assessment"}
          </button>
          {isPlace && (
            <button className="secondary" onClick={skip}>
              Start at Pre-A1
            </button>
          )}
        </div>
      </section>
    );
  const item = getItem(s.refs[s.cursor]);
  const current = s.responses[s.cursor];
  const scored = s.responses.filter((a) => a.correct !== null);
  const right = scored.filter((a) => a.correct).length;
  const missed = Array.from(
    new Set(scored.filter((a) => !a.correct).map((a) => getItem(a.ref).skill)),
  );
  const diff = s.responses.filter(
    (r) => r.correct && r.ref.level !== "A1",
  ).length;
  const estimate =
    right <= 2 ? "Pre-A1" : right >= 6 && diff >= 2 ? "A2" : "A1";
  const finish = () => {
    const kind = isPlace ? "placement" : "exam";
    if (!p.records.some((e) => e.kind === kind && e.key === s.id))
      p.save(kind, s.id, {
        type: s.mode,
        level: isPlace ? estimate : s.level,
        correct: right,
        total: scored.length,
        weaknesses: missed,
      });
    write(null);
    if (isPlace) openDashboard();
  };
  function record(answer: string, correct: boolean | null) {
    if (!s || s.responses[s.cursor]) return;
    const ref = s.refs[s.cursor];
    if (correct !== null)
      p.save("attempt", s.id + "-" + s.cursor, {
        skill: item.skill,
        prompt: item.prompt,
        answer,
        expected: item.answers[0],
        correct,
      });
    write({ ...s, responses: [...s.responses, { ref, answer, correct }] });
  }
  if (s.result)
    return (
      <section className="panel stack">
        <p className="eyebrow">{s.mode} · Results</p>
        <h2>
          {right} of {scored.length} correct
        </h2>
        {isPlace && (
          <p>
            Suggested starting level <strong>{estimate}</strong>. This short
            written check estimates your starting lessons. Speaking and
            listening need separate practice.
          </p>
        )}
        <p>
          {missed.length
            ? "Review " + missed.join(", ") + "."
            : scored.length
              ? "You answered every scored question correctly."
              : "No objective questions were scored."}
          {scored.length < s.responses.length
            ? " Unheard audio is excluded from the score."
            : ""}
        </p>
        {missed.length > 0 && (
          <div className="row">
            <a href="#path">Review the learning path</a>
            {missed.some((k) => k === "Verbs" || k === "Past tense") && (
              <a href="#verbs">Practice verbs</a>
            )}
          </div>
        )}
        <details>
          <summary>View answers and explanations</summary>
          {s.responses.map((r, i) => (
            <p key={i}>
              <b>
                {getItem(r.ref).skill} ·{" "}
                {r.correct === null
                  ? "Skipped"
                  : r.correct
                    ? "Correct"
                    : "Review"}
              </b>
              <br />
              {getItem(r.ref).prompt}
              <br />
              Your answer: {r.answer}
              <br />
              Answer key: {getItem(r.ref).answers[0]}.{" "}
              {getItem(r.ref).explanation}
            </p>
          ))}
        </details>
        {s.mode === "Mock exam" && (
          <>
            <h3>Productive skills</h3>
            <p>
              Record your own reflection on each task. These ratings are
              separate from the objective score.
            </p>
            <Draft
              p={p}
              id={s.id + "-write"}
              skill="Writing"
              prompt={readings[levels.indexOf(s.level)][6]}
              model={writingModels[levels.indexOf(s.level)]}
              criteria="Check whether your paragraph covers each requested point, uses suitable verb forms and links its ideas."
            />
            <Draft
              p={p}
              id={s.id + "-speak"}
              skill="Speaking"
              speak
              prompt={
                [
                  "Say hello and introduce yourself, your city and your language.",
                  "Tell a friend what you did last weekend and ask them a question.",
                  "Explain a change you would make at school. Give a reason and respond to a possible objection.",
                ][levels.indexOf(s.level)]
              }
              model={
                [
                  "Ciao, mi chiamo Sara. Abito a Roma e parlo inglese.",
                  "Sabato ho visitato un museo con mia sorella. E tu, che cosa hai fatto?",
                  "Vorrei aprire la biblioteca dopo le lezioni perché molti studenti cercano un posto tranquillo. Capisco che serva personale, ma potremmo iniziare con un pomeriggio alla settimana.",
                ][levels.indexOf(s.level)]
              }
              criteria="Check whether the listener can follow your message and whether you completed each part of the task."
            />
          </>
        )}
        <button className="btn" onClick={finish}>
          {isPlace ? "Save and open dashboard" : "Save assessment result"}
        </button>
      </section>
    );
  return (
    <section className="panel stack">
      <div className="eyebrow">
        {s.mode} · Question {s.cursor + 1} of {s.refs.length}
      </div>
      <h2>{item.skill}</h2>
      {current ? (
        <div role="status">
          <p>
            <strong>
              {current.correct === null
                ? "Audio skipped"
                : current.correct
                  ? "Correct."
                  : "Compare with the answer key."}
            </strong>{" "}
            {item.answers[0]}. {item.explanation}
          </p>
          <p>Your answer · {current.answer}</p>
          <button
            className="btn"
            onClick={() => {
              show(false);
              if (s.cursor === s.refs.length - 1) write({ ...s, result: true });
              else
                write({
                  ...s,
                  refs: isPlace ? nextPlacement(s) : s.refs,
                  cursor: s.cursor + 1,
                });
            }}
          >
            {s.cursor === s.refs.length - 1 ? "See results" : "Next question"}
          </button>
        </div>
      ) : (
        <>
          <Answer key={s.id + s.cursor} item={item} onCheck={record} />
          {item.audio && (
            <button
              className="secondary"
              onClick={() => {
                show(true);
                record("Unable to hear audio", null);
              }}
            >
              Skip unavailable audio
            </button>
          )}
        </>
      )}
      {showScript && item.audio && <p lang="it">{item.audio}</p>}
    </section>
  );
}
