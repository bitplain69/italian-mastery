"use client";
import { useState } from "react";
import {
  dialogs,
  academic,
  academicDrills,
  followUps,
  levels,
  readings,
  writingModels,
} from "../data/skills";
import { Draft, AudioControl, Answer } from "./SkillsPractice";
import type { PageProps as Props } from "../lib/types";
import Exam from "./SkillsExam";
function Speaking(p: Props) {
  const [i, set] = useState(0);
  const [show, toggle] = useState(false);
  const [turn, setTurn] = useState(0);
  const [name, role, ...opening] = dialogs[i];
  const [line, en, prompt, model] = turn === 0 ? opening : followUps[i];
  return (
    <section className="panel stack">
      <label>
        Scenario{" "}
        <select
          value={i}
          onChange={(e) => {
            set(+e.target.value);
            setTurn(0);
            toggle(false);
          }}
        >
          {dialogs.map(([s], n) => (
            <option value={n} key={s}>
              {s}
            </option>
          ))}
        </select>
      </label>
      <div className="eyebrow">
        {name} · {role} · Exchange {turn + 1} of 2
      </div>
      <h2 lang="it">{line}</h2>
      <AudioControl text={line} />
      <button className="secondary" onClick={() => toggle(!show)}>
        {show ? "Hide translation" : "Reveal translation"}
      </button>
      {show && <p>{en}</p>}
      <Draft
        key={name + turn}
        p={p}
        id={"dialog-" + i + (turn === 0 ? "" : "-followup")}
        skill="Speaking"
        prompt={prompt}
        model={model}
        criteria="Check the meaning and politeness. Say the full response aloud once more. Dictation captures words and does not score pronunciation."
        speak
      />
      <button
        className="secondary"
        onClick={() => {
          setTurn(1 - turn);
          toggle(false);
        }}
      >
        {turn === 0 ? "Continue the dialogue" : "Return to opening exchange"}
      </button>
    </section>
  );
}
function School(p: Props) {
  const subjects = Array.from(new Set(academic.map((q) => q[0])));
  const [i, set] = useState(0);
  const [subject, setSub] = useState<string>("Literature");
  const [help, setHelp] = useState(false);
  const [, word, passage, question, english, simple, expect, model] =
    academic[i];
  return (
    <section className="panel stack">
      <div className="row">
        <label>
          Subject{" "}
          <select
            value={subject}
            onChange={(e) => {
              const s = e.target.value;
              setSub(s);
              set(academic.findIndex((q) => q[0] === s));
              setHelp(false);
            }}
          >
            {subjects.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label>
          Question word{" "}
          <select
            value={i}
            onChange={(e) => {
              set(+e.target.value);
              setHelp(false);
            }}
          >
            {academic.map(
              ([s, w], n) =>
                s === subject && (
                  <option key={w} value={n}>
                    {w}
                  </option>
                ),
            )}
          </select>
        </label>
      </div>
      <p lang="it">{passage}</p>
      <h2 lang="it">{question}</h2>
      <button className="secondary" onClick={() => setHelp(!help)}>
        {help ? "Hide explanation" : "Decode the question"}
      </button>
      {help && (
        <div className="stack">
          <strong>{english}</strong>
          <p lang="it">{simple}</p>
          <p>
            <b>{word}</b> · {expect}
          </p>
        </div>
      )}
      <details>
        <summary>Practice a phrase for your answer</summary>
        <Answer
          key={i}
          item={{
            skill: "School Italian",
            prompt: academicDrills[i][0],
            answers: [...academicDrills[i][1]],
            explanation: academicDrills[i][2],
          }}
          onCheck={(answer, correct) =>
            p.save("attempt", "school-phrase-" + i, {
              skill: "School Italian",
              prompt: academicDrills[i][0],
              answer,
              correct,
              expected: academicDrills[i][1][0],
            })
          }
        />
      </details>
      <Draft
        p={p}
        id={"school-" + i}
        key={i}
        skill="School Italian"
        prompt="Answer the teacher in simple Italian."
        model={model}
        criteria={expect}
      />
    </section>
  );
}
function Reading(p: Props) {
  const [i, set] = useState(0);
  const [level, title, passage, prompt, answers, explanation, task] =
    readings[i];
  return (
    <section className="panel stack">
      <label>
        Text level{" "}
        <select value={i} onChange={(e) => set(+e.target.value)}>
          {levels.map((l, i) => (
            <option value={i} key={l}>
              {l}
            </option>
          ))}
        </select>
      </label>
      <p className="eyebrow">{level} · Reading workshop</p>
      <h2>{title}</h2>
      <p lang="it">{passage}</p>
      <Answer
        key={title}
        item={{ skill: "Reading", prompt, answers: [...answers], explanation }}
        onCheck={(answer, correct) =>
          p.save("attempt", "reading-" + i, {
            skill: "Reading",
            correct,
            prompt,
            answer,
            expected: answers[0],
          })
        }
      />
      <Draft
        key={i}
        p={p}
        id={"writing-" + i}
        skill="Writing"
        prompt={task}
        model={writingModels[i]}
        criteria="Compare your message with the task. Check that each requested detail is present, that the verbs agree with the subject, and that the sequence is clear."
      />
    </section>
  );
}
export default function Skills(p: Props) {
  switch (p.page) {
    case "speaking":
      return <Speaking {...p} />;
    case "school":
      return <School {...p} />;
    case "reading":
      return <Reading {...p} />;
    default:
      return <Exam key={p.page} {...p} />;
  }
}
