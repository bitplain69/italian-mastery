"use client";

import {useEffect, useRef, useState} from "react";
import {Mic, Volume2} from "lucide-react";
import {appRequest} from "../lib/store";
import {
  isVoiceReply, makeVoiceRecognition, microphoneMessage, voiceGreeting, voiceHistory, voiceLevels,
  type VoiceLevel, type VoiceRecognition, type VoiceTurn,
} from "../lib/voice-tutor";

export default function VoiceTutor({available}: {available: boolean}) {
  const [consent, setConsent] = useState(false);
  const [started, setStarted] = useState(false);
  const [level, setLevel] = useState<VoiceLevel>("A1");
  const [corrections, setCorrections] = useState(true);
  const [language, setLanguage] = useState<"en" | "bn">("en");
  const [speed, setSpeed] = useState(.85);
  const [turns, setTurns] = useState<VoiceTurn[]>([]);
  const [draft, setDraft] = useState("");
  const [listening, setListening] = useState(false);
  const [busy, setBusy] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [notice, setNotice] = useState("");
  const microphone = useRef<VoiceRecognition | null>(null);
  const utterance = useRef<SpeechSynthesisUtterance | null>(null);
  const pending = useRef<AbortController | null>(null);

  useEffect(() => () => {
    const recognition = microphone.current;
    microphone.current = null;
    recognition?.abort();
    pending.current?.abort();
    if (utterance.current) {
      utterance.current = null;
      window.speechSynthesis.cancel();
    }
  }, []);

  function stopSpeech() {
    if (!utterance.current) return;
    utterance.current = null;
    window.speechSynthesis.cancel();
    setSpeaking(false);
  }

  function speak(italian: string) {
    stopSpeech();
    if (!("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") {
      setNotice("Speech playback is unavailable on this browser. Read the Italian transcript below.");
      return;
    }
    const line = new SpeechSynthesisUtterance(italian);
    const voice = window.speechSynthesis.getVoices().find(voice => /^it([-_]|$)/i.test(voice.lang));
    if (voice) line.voice = voice;
    line.lang = "it-IT";
    line.rate = speed;
    utterance.current = line;
    setSpeaking(true);
    const finish = () => {
      if (utterance.current !== line) return false;
      utterance.current = null;
      setSpeaking(false);
      return true;
    };
    line.onend = finish;
    line.onerror = () => {
      if (!finish()) return;
      setNotice("Italian playback could not start. Try Repeat or enable an Italian voice on your device.");
    };
    window.speechSynthesis.speak(line);
  }

  function startListening() {
    if (microphone.current || pending.current) return;
    stopSpeech();
    setNotice("");
    try {
      const recognition = makeVoiceRecognition(window);
      if (!recognition) {
        setNotice("Italian microphone transcription is unavailable here. Try Chrome on Android or Windows, or type a reply.");
        return;
      }
      microphone.current = recognition;
      const before = draft.trim();
      recognition.onresult = event => {
        if (microphone.current !== recognition) return;
        const transcript = Array.from(event.results, result => result[0].transcript.trim()).join(" ");
        setDraft([before, transcript].filter(Boolean).join(" ").slice(0, 2000));
      };
      function finish() {
        if (microphone.current !== recognition) return false;
        microphone.current = null;
        setListening(false);
        return true;
      }
      recognition.onend = finish;
      recognition.onerror = event => {
        if (finish()) setNotice(microphoneMessage(event.error));
      };
      setListening(true);
      recognition.start();
    } catch {
      microphone.current = null;
      setListening(false);
      setNotice(microphoneMessage("start-failed"));
    }
  }

  async function send(prompt: string, clearDraft = true) {
    if (!started || !available || !consent || !prompt.trim() || pending.current || microphone.current) return;
    stopSpeech();
    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    setNotice("");
    try {
      const response = await appRequest("/api/tutor", {
        mode: "Conversation", prompt: prompt.trim(), language,
        voice: {level, corrections, history: voiceHistory(turns)},
      }, controller.signal);
      if (controller.signal.aborted) return;
      if (!isVoiceReply(response.reply)) throw Error("A spoken Italian reply was unavailable.");
      const result = response.reply;
      const italian = result.spokenItalian.trim();
      setTurns(previous => [...previous, {
        learner: prompt.trim(), italian,
        explanation: result.feedback.trim() === italian ? undefined : result.feedback,
      }]);
      if (clearDraft) setDraft("");
      speak(italian);
    } catch (error) {
      if (!controller.signal.aborted) {
        const message = error instanceof Error && !(error instanceof TypeError) && !(error instanceof SyntaxError) ?
          error.message : "The tutor could not be reached. Check your connection and try again.";
        setNotice(message);
      }
    } finally {
      if (pending.current === controller) {
        pending.current = null;
        if (!controller.signal.aborted) setBusy(false);
      }
    }
  }

  function end() {
    const recognition = microphone.current;
    microphone.current = null;
    recognition?.abort();
    setListening(false);
    pending.current?.abort();
    pending.current = null;
    stopSpeech();
    setStarted(false);
    setBusy(false);
    setTurns([]);
    setDraft("");
    setNotice("");
  }

  const latestItalian = turns.at(-1)?.italian ?? voiceGreeting[level];

  return <section className="stack" aria-label="Voice conversation">
    <h3>Italian voice conversation</h3>
    {!available && <p>Sign in with an allowed account on a site configured for Cloudflare Workers AI to start a conversation.</p>}
    <div className="row">
      <label>Level{" "}<select value={level} disabled={started} onChange={e => setLevel(e.target.value as VoiceLevel)}>
        {voiceLevels.map(item => <option key={item}>{item}</option>)}
      </select></label>
      <label>Explanations{" "}<select value={language} disabled={busy} onChange={e => setLanguage(e.target.value as "en" | "bn")}>
        <option value="en">English</option><option value="bn">বাংলা</option>
      </select></label>
      <label>Speaking speed{" "}<select value={speed} onChange={e => setSpeed(Number(e.target.value))}>
        <option value={.65}>Slow</option><option value={.85}>Relaxed</option><option value={1}>Natural</option>
      </select></label>
    </div>
    <label><input type="checkbox" checked={corrections} disabled={busy} onChange={e => setCorrections(e.target.checked)}/> Correct my grammar</label>
    {!started ? <>
      <p className="muted">Your browser may send microphone audio to its speech service. This website sends the edited transcript and recent turns to Cloudflare when you send a reply. The voice transcript stays in this tab until you end the conversation.</p>
      <label><input type="checkbox" checked={consent} disabled={!available} onChange={e => setConsent(e.target.checked)}/> I agree to use these services for this conversation</label>
      <div className="row"><button className="btn" type="button" disabled={!available || !consent} onClick={() => {
        setStarted(true);
        setNotice("");
        speak(voiceGreeting[level]);
      }}>Start conversation</button></div>
    </> : <>
      <div className="row">
        <button className="secondary" type="button" onClick={end}>End conversation</button>
        {speaking && <button className="secondary" type="button" onClick={stopSpeech}>Stop playback</button>}
      </div>
      <div className="tutor-messages stack" aria-live="polite" aria-label="Conversation transcript">
        <article className="tutor-reply stack">
          <small>Practice greeting</small>
          <p lang="it">{voiceGreeting[level]}</p>
          <button type="button" className="secondary" disabled={listening || busy} onClick={() => speak(voiceGreeting[level])}>Repeat greeting</button>
        </article>
        {turns.map((turn, index) => <article key={index} className="stack tutor-turn">
          <p className="tutor-user">{turn.learner}</p>
          <div className="tutor-reply tutor-text stack">
            <p lang="it">{turn.italian}</p>
            {turn.explanation && <p>{turn.explanation}</p>}
            <button type="button" className="secondary" aria-label={`Repeat reply ${index + 1}`} disabled={listening || busy}
              onClick={() => speak(turn.italian)}>Repeat</button>
          </div>
        </article>)}
      </div>
      <form className="stack" onSubmit={e => {e.preventDefault(); void send(draft);}}>
        <div className="row">
          <button className="secondary" type="button" disabled={busy || !available} onClick={() => {
            if (microphone.current) microphone.current.stop();
            else startListening();
          }}><Mic size={16}/> {listening ? "Stop listening" : "Speak Italian"}</button>
          <button className="secondary" type="button" disabled={busy || listening} onClick={() => speak(latestItalian)}><Volume2 size={16}/> Repeat latest Italian</button>
          <button className="secondary" type="button" disabled={busy || listening || !available} onClick={() =>
            void send("Explain this exact last Italian line: " + latestItalian, false)}>Explain last reply</button>
        </div>
        <label className="field">Transcript or typed reply<textarea rows={2} maxLength={2000} value={draft} readOnly={listening || busy} onChange={e => setDraft(e.target.value)}/></label>
        <div className="row"><button className="btn" type="submit" disabled={!available || busy || listening || !draft.trim()}>{busy ? "Waiting for tutor…" : "Send reply"}</button></div>
      </form>
    </>}
    {(listening || notice) && <p role="status">{notice || "Listening in Italian…"}</p>}
  </section>;
}
