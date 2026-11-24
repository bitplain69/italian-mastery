"use client";
import {useEffect,useRef,useState} from "react";
import {appRequest} from "../lib/store";
import {isTutorReply,tutorModes,type TutorMode} from "../lib/tutor-format";
import type {PageProps} from "../lib/types";

type Availability="loading"|"unconfigured"|"signedout"|"restricted"|"ready"|"offline";
const helpers:Record<TutorMode,string>={
  Explain:"What is the difference between sono and ho?",
  Translate:"What does «Ho bisogno di aiuto» mean, word by word?",
  Conversation:"Let's order a coffee at a bar. You are the barista.",
  "Strict teacher":"Test me on the present tense of essere. Wait for my answer.",
  "Writing correction":"I wrote «Io vado al scuola». Can you explain the correction?",
  "School question":"What is my teacher asking when they say «Illustra il ruolo di Virgilio»?",
  "Guided practice":"Help me build one sentence about my morning routine."
};
const statusText:Partial<Record<Availability,string>>={
  loading:"Checking tutor availability…",
  unconfigured:"The AI tutor has not been connected. You can study with the built-in lessons and practice activities now.",
  signedout:"Sign in through Settings to use the AI tutor on this site.",
  restricted:"This account has not been enabled for the AI tutor. The site owner manages tutor access.",
  offline:"The tutor could not connect. You can keep studying the built-in lessons."
};
export default function Tutor({records,save}:PageProps){
  const [state,setState]=useState<Availability>("loading");
  const [mode,setMode]=useState<TutorMode>("Explain");
  const [input,setInput]=useState("");
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [check,setCheck]=useState(0);
  const [includeContext,setIncludeContext]=useState(true);
  const lock=useRef(false);
  const learner=records.filter(e=>e.kind==="placement").at(-1);
  const notes=records.filter(e=>e.kind==="tutor"&&typeof e.data.prompt==="string"&&isTutorReply(e.data.reply));
  useEffect(()=>{
    let active=true;
    fetch("/api/tutor",{cache:"no-store",signal:AbortSignal.timeout(12000)}).then(async r=>{
      if(r.status===401)return "signedout" as const;
      if(!r.ok)return "offline" as const;
      const {state}=await r.json();return ["ready","restricted","unconfigured"].includes(state)?state as Availability:"offline";
    }).then(s=>{if(active)setState(s);}).catch(()=>{if(active)setState("offline");});
    return()=>{active=false;};
  },[check]);
  async function send(){
    if(lock.current||state!=="ready"||!input.trim())return;
    lock.current=true;setBusy(true);setError("");
    const prompt=input.trim();
    try{
      const conversation=notes.filter(e=>e.key===mode).slice(-3).flatMap(e=>isTutorReply(e.data.reply)?["Learner: "+e.data.prompt,"Tutor: "+e.data.reply.feedback+" "+e.data.reply.nextQuestion]:[]);
      const context=includeContext?{level:learner?.data.level,lessons:records.filter(e=>e.kind==="lesson").slice(-4).map(e=>"Completed day "+e.key),
        mistakes:records.filter(e=>e.kind==="attempt"&&e.data.correct===false).slice(-5).map(e=>String(e.data.prompt)+" | wrote "+String(e.data.answer)+" | model "+String(e.data.expected)),conversation}:{};
      const response=await appRequest("/api/tutor",{mode,prompt,context});
      if(!isTutorReply(response.reply))throw Error("The response could not be checked. Try your question again.");
      save("tutor",mode,{prompt,reply:response.reply});setInput("");
    }catch(e){setError(e instanceof Error?e.message:"The tutor could not respond. Your question is still here.");}
    finally{lock.current=false;setBusy(false);}
  }
  return <div className="stack">
    <section className="panel stack"><div><p className="eyebrow">One-to-one practice</p><h2>Your Italian tutor</h2></div>
      {state!=="ready"?<><p role="status">{statusText[state]}</p><div className="row">
        {state==="signedout"&&<a className="btn" href="#settings">Open Settings</a>}
        <a className="secondary" href="#path">Explore lessons</a>{state==="offline"&&<button className="secondary" onClick={()=>setCheck(c=>c+1)}>Try again</button>}</div></>:
        <form className="stack" onSubmit={e=>{e.preventDefault();void send();}}>
          <label className="field">Practice mode<select value={mode} disabled={busy} onChange={e=>setMode(e.target.value as TutorMode)}>{tutorModes.map(m=><option key={m}>{m}</option>)}</select></label>
          <label className="field">Your question or answer<textarea rows={4} required maxLength={2000} disabled={busy} value={input} onChange={e=>setInput(e.target.value)} placeholder={helpers[mode]}/></label>
          <label><input type="checkbox" checked={includeContext} onChange={e=>setIncludeContext(e.target.checked)}/> Include recent lessons, mistakes and this mode’s conversation</label>
          <p className="muted">Sending a question shares it and the selected context with the configured AI provider. Feedback is saved in your notebook.</p>
          <div className="row"><button className="btn" disabled={busy||!input.trim()}>{busy?"Waiting for feedback…":"Ask tutor"}</button>
            <button type="button" className="secondary" disabled={busy} onClick={()=>setInput(helpers[mode])}>Use example question</button></div>
          {error&&<p role="alert">{error}</p>}</form>}
    </section>
    {notes.length>0&&<section className="panel stack"><h2>Recent tutor feedback</h2>{notes.slice(-8).reverse().map(e=>{
      if(!isTutorReply(e.data.reply))return null;
      const r=e.data.reply;return <article key={e.id} className="stack"><p className="eyebrow">{e.key}</p><h3>{String(e.data.prompt)}</h3>
        <p style={{whiteSpace:"pre-wrap"}}>{r.feedback}</p>{r.example&&<p>{r.example}</p>}{r.nextQuestion&&<strong>{r.nextQuestion}</strong>}{r.uncertain&&<span className="muted">The tutor flagged uncertainty about this feedback.</span>}</article>;
    })}</section>}
  </div>;
}
