"use client";

import {useEffect, useRef, useState} from "react";
import {Mic, Volume2} from "lucide-react";
import {appRequest} from "../lib/store";
import {
  isVoiceReply, makeVoiceRecognition, openingLine, voiceHistory, voiceLevels, voiceScenarios,
  type VoiceLevel, type VoiceScenario, type VoiceTurn,
} from "../lib/voice-tutor";

import {VoiceSession, type VoiceState} from "../lib/voice-session";

export default function VoiceTutor({available}: {available: boolean}) {
  const [consent, setConsent] = useState(false);
  const [state, setState] = useState<VoiceState>({phase:"idle",notice:""});
  const [automatic, setAutomatic] = useState(true);
  const [muted, setMuted] = useState(false);
  const [scenario,setScenario] = useState<VoiceScenario>("Open conversation");
  const [level, setLevel] = useState<VoiceLevel>("A1");
  const [corrections, setCorrections] = useState(true);
  const [language, setLanguage] = useState<"en" | "bn">("en");
  const [speed, setSpeed] = useState(.85);
  const [turns, setTurns] = useState<VoiceTurn[]>([]);
  const [draft, setDraft] = useState("");
  const started = state.phase !== "idle";
  const speaking = state.phase === "speaking";
  const listening = state.phase === "listening";
  const busy = state.phase === "thinking" || state.phase === "finalizing";
  const paused = ["paused","recovering","permission-denied","unsupported","quota-limited"].includes(state.phase);
  const greeting = openingLine(level,scenario);
  const latestItalian = turns.at(-1)?.italian ?? greeting;
  const live = useRef({level,scenario,corrections,language,speed,turns});
  const [session] = useState(() => new VoiceSession({
    state:setState,
    recognize:()=>makeVoiceRecognition(window),
    caption:setDraft,
    mark:(name,duration)=>performance.measure("italian-voice:"+name,{start:performance.now()-duration,duration}),
    play:(italian,done)=>{
      if (!("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") {
        throw Error("No browser speech synthesis");
      }
      const line = new SpeechSynthesisUtterance(italian);
      const voice = window.speechSynthesis.getVoices().find(voice => /^it([-_]|$)/i.test(voice.lang));
      if (voice) line.voice = voice;
      line.lang = "it-IT";
      line.rate = live.current.speed;
      line.onstart = () => performance.mark("italian-voice:audio-start");
      line.onend = () => done();
      line.onerror = () => done("Italian playback could not start. Try Repeat or enable an Italian voice.");
      window.speechSynthesis.speak(line);
      return () => {
        line.onstart = line.onend = line.onerror = null;
        window.speechSynthesis.cancel();
      };
    },
    send:async(prompt,signal,clearDraft)=>{
      const options = live.current;
      const response = await appRequest("/api/tutor",{
        mode:"Conversation",prompt,language:options.language,
        voice:{level:options.level,scenario:options.scenario,corrections:options.corrections,history:voiceHistory(options.turns)},
      },signal);
      if (signal.aborted) throw signal.reason;
      if (!isVoiceReply(response.reply)) throw Error("A spoken Italian reply was unavailable.");
      const italian = response.reply.spokenItalian.trim();
      const explanation = response.reply.feedback.trim();
      const next = [...options.turns,{learner:prompt,italian,explanation:explanation === italian ? undefined : explanation}];
      live.current = {...live.current,turns:next};
      setTurns(next);
      if (clearDraft) setDraft("");
      return italian;
    },
  }));
  useEffect(()=>{
    live.current={level,scenario,corrections,language,speed,turns};
  },[level,scenario,corrections,language,speed,turns]);
  useEffect(()=>()=>session.dispose(),[session]);

  function end() {
    session.end();
    live.current={...live.current,turns:[]};
    setTurns([]);
    setDraft("");
  }

  return <section className="stack" aria-label="Voice conversation">
    <div className="voice-status" data-phase={state.phase}>
      <span className="voice-orb" aria-hidden="true"><Mic size={25}/></span>
      <div><h3>Italian voice conversation</h3>
      <p role="status">{state.notice || ({idle:"Choose how you want to practise.",speaking:"Tutor speaking…",listening:"Listening in Italian…",thinking:"Preparing a reply…",paused:"Conversation paused."} as Partial<Record<VoiceState["phase"],string>>)[state.phase] || "Ready"}</p></div>
    </div>
    {!available && <p>Sign in with an allowed account on a site configured for Cloudflare Workers AI to start a conversation.</p>}
    <div className="row">
      <label>Level{" "}<select value={level} disabled={started} onChange={e => setLevel(e.target.value as VoiceLevel)}>
        {voiceLevels.map(item => <option key={item}>{item}</option>)}
      </select></label>
      <label>Scenario{" "}<select value={scenario} disabled={started} onChange={e => setScenario(e.target.value as VoiceScenario)}>
        {voiceScenarios.map(item => <option key={item}>{item}</option>)}
      </select></label>
      <label>Explanations{" "}<select value={language} disabled={busy} onChange={e => setLanguage(e.target.value as "en" | "bn")}>
        <option value="en">English</option><option value="bn">বাংলা</option>
      </select></label>
      <label>Speaking speed{" "}<select value={speed} onChange={e => setSpeed(Number(e.target.value))}>
        <option value={.65}>Slow</option><option value={.85}>Relaxed</option><option value={1}>Natural</option><option value={1.15}>Fast</option>
      </select></label>
    </div>
    <label><input type="checkbox" checked={corrections} disabled={busy} onChange={e => setCorrections(e.target.checked)}/> Correct my grammar</label>
    <div className="row">
      <label><input type="checkbox" checked={automatic} disabled={started} onChange={e=>setAutomatic(e.target.checked)}/> Automatic turns</label>
      <label><input type="checkbox" checked={muted} onChange={e=>{session.setMuted(e.target.checked);setMuted(e.target.checked);}}/> Mute playback</label>
    </div>
    {!started ? <>
      <p className="muted">Your browser may send microphone audio to its speech service. This website sends your transcript and recent turns to Cloudflare. Automatic turns send the final transcript as soon as the browser ends recognition. Use manual mode to review before sending. The voice transcript stays in this tab until you end the conversation.</p>
      <label><input type="checkbox" checked={consent} disabled={!available} onChange={e => setConsent(e.target.checked)}/> I agree to use these services for this conversation</label>
      <div className="row"><button className="btn" type="button" disabled={!available || !consent} onClick={() => {
        session.setAutomatic(automatic);
        session.start(greeting);
      }}>Start conversation</button></div>
    </> : <>
      <div className="row">
        <button className="secondary" type="button" onClick={end}>End conversation</button>
        <button className="secondary" type="button" onClick={()=>paused ? session.resume() : session.pause()}>{paused ? "Resume conversation" : "Pause conversation"}</button>
      </div>
      <div className="tutor-messages stack" aria-live="polite" aria-label="Conversation transcript">
        <article className="tutor-reply stack">
          <small>Practice greeting</small>
          <p lang="it">{greeting}</p>
          <button type="button" className="secondary" disabled={listening || busy} onClick={() => session.replay(greeting)}>Repeat greeting</button>
        </article>
        {turns.map((turn, index) => <article key={index} className="stack tutor-turn">
          <p className="tutor-user">{turn.learner}</p>
          <div className="tutor-reply tutor-text stack">
            <p lang="it">{turn.italian}</p>
            {turn.explanation && <p>{turn.explanation}</p>}
            <button type="button" className="secondary" aria-label={`Repeat reply ${index + 1}`} disabled={listening || busy}
              onClick={() => session.replay(turn.italian)}>Repeat</button>
          </div>
        </article>)}
      </div>
      <form className="stack" onSubmit={e => {e.preventDefault(); session.submit(draft);}}>
        <div className="row">
          <button className="secondary" type="button" disabled={busy || speaking || !available} onClick={() => {
            if (listening) session.stopListening();
            else session.listen();
          }}><Mic size={16}/> {listening ? "Stop listening" : "Speak Italian"}</button>
          <button className="secondary" type="button" disabled={busy || listening} onClick={() => session.replay(latestItalian)}><Volume2 size={16}/> Repeat latest Italian</button>
          <button className="secondary" type="button" disabled={busy || speaking || listening || !available} onClick={() =>
            session.submit("Explain this exact last Italian line: " + latestItalian, false)}>Explain last reply</button>
        </div>
        <label className="field">Transcript or typed reply<textarea rows={2} maxLength={2000} value={draft} readOnly={listening || busy} onChange={e => setDraft(e.target.value)}/></label>
        <div className="row"><button className="btn" type="submit" disabled={!available || busy || speaking || listening || !draft.trim()}>{busy ? "Waiting for tutor…" : "Send reply"}</button></div>
      </form>
    </>}
  </section>;
}
