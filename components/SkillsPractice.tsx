"use client";
import AskChatGPT from './AskChatGPT';
import { useState, useEffect, useRef } from "react";
import { matches, type Item } from "../data/skills";
import {writingFeedback} from "../lib/built-in-tutor";
import {languageLabel,useLearningLanguage} from "./LearningLanguage";
import type { PageProps as Props } from "../lib/types";
export function newest({ records }: Props, kind: string, key: string) {
  return [...records].reverse().find((r) => r.kind === kind && r.key === key)
    ?.data;
}
export function Answer({
  item,
  onCheck,
}: {
  item: Item;
  onCheck: (value: string, correct: boolean) => void;
}) {
  const [value, set] = useState("");
  const [result, grade] = useState<boolean | null>(null);
  const locked = useRef(false);
  return (
    <form
      className="stack"
      onSubmit={(e) => {
        e.preventDefault();
        if (locked.current || !value.trim()) return;
        locked.current = true;
        const ok = matches(value, item.answers);
        grade(ok);
        onCheck(value.trim(), ok);
      }}
    >
      {item.audio && <AudioControl text={item.audio} />}
      <p>
        <strong>{item.prompt}</strong>
      </p>
      <label className="stack">
        Your answer
        <input
          className="field"
          required
          maxLength={500}
          value={value}
          disabled={result !== null}
          onChange={(e) => set(e.target.value)}
          autoComplete="off"
        />
      </label>
      {result === null ? (
        <button className="btn" disabled={!value.trim()}>
          Check answer
        </button>
      ) : (
        <div role="status">
          <strong>
            {result ? "Correct." : "Compare with the answer key."}
          </strong>{" "}
          {item.answers[0]}. {item.explanation}
        </div>
      )}
    </form>
  );
}
export function AudioControl({ text, onPlay }: { text: string; onPlay?:()=>void }) {
  const [rate, setRate] = useState(0.85);
  const [message, setMessage] = useState("");
  const [playing, setPlaying] = useState(false);
  useEffect(
    () => () => {
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    },
    [],
  );
  function play() {
    if (!("speechSynthesis" in window)) {
      setMessage(
        "Audio is unavailable in this browser. You can reveal the transcript.",
      );
      return;
    }
    const synth = window.speechSynthesis;
    synth.cancel();
    const voice = synth
      .getVoices()
      .find((v) => v.lang.toLowerCase().startsWith("it"));
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "it-IT";
    if (voice) utter.voice = voice;
    utter.rate = rate;
    utter.onstart = () => onPlay?.();
    utter.onend = () => setPlaying(false);
    utter.onerror = () => {
      setPlaying(false);
      setMessage("Playback failed. Try again or reveal the transcript.");
    };
    setPlaying(true);
    setMessage("");
    synth.speak(utter);
  }
  return (
    <div className="stack">
      <div className="row">
        <button type="button" className="secondary" onClick={play}>
          {playing ? "Replay Italian" : "Listen in Italian"}
        </button>
        <label>
          Speed{" "}
          <select
            value={rate}
            onChange={(e) => setRate(Number(e.target.value))}
          >
            <option value={0.65}>Slow</option>
            <option value={0.85}>Steady</option>
            <option value={1}>Normal</option>
          </select>
        </label>
      </div>
      {message && <span role="status">{message}</span>}
    </div>
  );
}
type Recognition = {
  lang: string;
  onresult:
    | ((event: {
        results: ArrayLike<ArrayLike<{ transcript: string }>>;
      }) => void)
    | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  abort: () => void;
};
function Dictate({ onText }: { onText: (s: string) => void }) {
  const [message, set] = useState("");
  const active = useRef<Recognition | null>(null);
  useEffect(
    () => () => {
      if (active.current) {
        active.current.onresult = null;
        active.current.onerror = null;
        active.current.onend = null;
        active.current.abort();
      }
    },
    [],
  );
  function start() {
    const w = window as unknown as {
      SpeechRecognition?: new () => Recognition;
      webkitSpeechRecognition?: new () => Recognition;
    };
    const Impl = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Impl) {
      set("Dictation is unavailable here. Type your response below.");
      return;
    }
    if (active.current) return;
    const mic = new Impl();
    active.current = mic;
    mic.lang = "it-IT";
    mic.onresult = (e) => {
      onText(e.results[0][0].transcript);
      set("Transcript added. You can edit it below.");
    };
    mic.onerror = () =>
      set("Could not capture speech. Check microphone access or type below.");
    mic.onend = () => {
      active.current = null;
      set((v) => (v === "Listening…" ? "Dictation ended." : v));
    };
    try {
      mic.start();
      set("Listening…");
    } catch {
      active.current = null;
      set("Microphone unavailable. Type your answer below.");
    }
  }
  return (
    <div>
      <button type="button" className="secondary" onClick={start}>
        Dictate in Italian
      </button>
      {message && <p role="status">{message}</p>}
    </div>
  );
}
export function Draft({
  p,
  id,
  skill,
  prompt,
  model,
  criteria,
  speak = false,
}: {
  p: Props;
  id: string;
  skill: string;
  prompt: string;
  model: string;
  criteria: string;
  speak?: boolean;
}) {
  const lang=useLearningLanguage();
  const label=(en:string,bn:string,it:string)=>languageLabel(lang,en,bn,it);
  const data = newest(p, "draft", id);
  const stored = typeof data?.text === "string" ? data.text : "";
  const [pending, setPending] = useState<string | null>(null);
  const value = pending ?? stored;
  const dirty = useRef<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const writer = useRef(p.save);
  useEffect(() => {
    writer.current = p.save;
  }, [p.save]);
  function flush() {
    clearTimeout(timer.current);
    if (dirty.current === null) return;
    const text = dirty.current;
    dirty.current = null;
    writer.current("draft", id, { text });
  }
  useEffect(() => {
    const commit = () => {
      clearTimeout(timer.current);
      if (dirty.current !== null) {
        const text = dirty.current;
        dirty.current = null;
        writer.current("draft", id, { text });
      }
    };
    const hidden = () => {
      if (document.visibilityState === "hidden") commit();
    };
    window.addEventListener("pagehide", commit);
    document.addEventListener("visibilitychange", hidden);
    return () => {
      window.removeEventListener("pagehide", commit);
      document.removeEventListener("visibilitychange", hidden);
      commit();
    };
  }, [id]);
  const [revealed, reveal] = useState(false);
  const prior = newest(p, "reflection", id);
  const rated = prior?.answer === value;
  const suggestions=revealed&&skill==="Writing"?writingFeedback(value,lang):[];
  const edit = (s: string) => {
    setPending(s);
    dirty.current = s;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      flush();
      setPending(null);
    }, 800);
    reveal(false);
  };
  return (
    <div className="stack">
      <label className="stack">
        <strong>{prompt}</strong>
        <textarea
          className="field"
          value={value}
          maxLength={4000}
          rows={4}
          placeholder="Write your answer in Italian…"
          onBlur={() => {
            flush();
            setPending(null);
          }}
          onChange={(e) => edit(e.target.value)}
        />
      </label>
      {speak && <Dictate onText={edit} />}
      <AskChatGPT question={prompt} answer={value}/>
      <button
        className="secondary"
        disabled={!value.trim()}
        onClick={() => reveal(true)}
      >
        Compare with a model answer
      </button>
      {(revealed || rated) && (
        <div className="stack">
          <p lang="it">
            <strong>{model}</strong>
          </p>
          <p>{criteria}</p>
          {revealed&&skill==="Writing"&&<div className="stack">
            <h4>{label('Writing checks','লেখার ভুল যাচাই','Controlli di scrittura')}</h4>
            {suggestions.length?suggestions.map(suggestion=><div className="stack" key={suggestion.from}>
              <p lang="it"><s>{suggestion.from}</s> · <strong>{suggestion.model}</strong></p>
              <p className="tutor-text">{suggestion.reason}</p>
            </div>):<p>{label('These built-in checks found no matching pattern. Compare the meaning and verb forms with the model.',
              'অন্তর্নির্মিত যাচাইয়ে পরিচিত কোনো ভুল ধরা পড়েনি। নমুনার সঙ্গে অর্থ ও ক্রিয়ার রূপ মেলাও।',
              'I controlli integrati non hanno rilevato gli errori coperti. Confronta significato e verbi con il modello.')}</p>}
          </div>}
          <p className="muted">
            Self-assessment · Different wording can be valid.
          </p>
          <div className="row">
            {["Needs practice", "Meets the goal"].map((r) => (
              <button
                disabled={rated && prior?.rating === r}
                className="secondary"
                key={r}
                onClick={() =>
                  p.save("reflection", id, {
                    skill,
                    rating: r,
                    prompt,
                    answer: value,
                    model,
                  })
                }
              >
                {r}
              </button>
            ))}
          </div>
          {rated && (
            <span role="status">
              Saved self-assessment · {String(prior?.rating)}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
