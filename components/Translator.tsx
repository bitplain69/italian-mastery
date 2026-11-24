"use client";

import {useEffect,useRef,useState} from "react";
import {Bookmark,Languages,Volume2} from "lucide-react";
import {appRequest} from "../lib/store";
import {isTranslationReply,translationLanguages,type TranslationLanguage,type TranslationReply} from "../lib/translation";
import {useLearningLanguage} from "./LearningLanguage";
import type {PageProps} from "../lib/types";

export default function Translator({save,initialText=""}:Pick<PageProps,"save">&{initialText?:string}) {
  const language=useLearningLanguage();
  const [source,setSource]=useState<TranslationLanguage>("it");
  const [input,setInput]=useState(initialText.slice(0,600));
  const [consent,setConsent]=useState(false);
  const [result,setResult]=useState<TranslationReply>();
  const [status,setStatus]=useState("");
  const [busy,setBusy]=useState(false);
  const request=useRef<AbortController|null>(null);
  useEffect(()=>()=>request.current?.abort(),[]);

  async function translate(){
    if(!input.trim()||!consent||request.current)return;
    const controller=new AbortController();
    request.current=controller;
    setBusy(true);
    setStatus("");
    setResult(undefined);
    try {
      const response=await appRequest("/api/tutor",{mode:"Translate",prompt:input.trim(),language,translation:source},controller.signal);
      if(controller.signal.aborted)return;
      if(!isTranslationReply(response.reply))throw Error("The tutor returned an incomplete translation.");
      setResult(response.reply);
    } catch(error) {
      if(!controller.signal.aborted)setStatus(error instanceof Error?error.message:"Translation is unavailable.");
    } finally {
      request.current=null;
      if(!controller.signal.aborted)setBusy(false);
    }
  }

  function speak(text:string){
    if(!("speechSynthesis" in window)||typeof SpeechSynthesisUtterance==="undefined"){
      setStatus("Italian playback is unavailable in this browser.");
      return;
    }
    window.speechSynthesis.cancel();
    const spoken=new SpeechSynthesisUtterance(text);
    spoken.lang="it-IT";
    spoken.rate=.9;
    window.speechSynthesis.speak(spoken);
  }

  return <section className="panel stack" aria-label="Sentence translator">
    <h2 className="row"><Languages size={21}/> Sentence translator</h2>
    <p>Translate a short sentence and see its Italian words and grammar.</p>
    <form className="stack" onSubmit={event=>{event.preventDefault();void translate();}}>
      <label className="field">Source language<select value={source} disabled={busy} onChange={event=>setSource(event.target.value as TranslationLanguage)}>
        {Object.entries(translationLanguages).map(([key,name])=><option key={key} value={key}>{name}</option>)}
      </select></label>
      <label className="field">Sentence<textarea required rows={3} maxLength={600} value={input} disabled={busy}
        onChange={event=>setInput(event.target.value)}/></label>
      <label><input type="checkbox" checked={consent} onChange={event=>setConsent(event.target.checked)}/> Send this sentence to the configured AI tutor</label>
      <div className="row"><button className="btn" type="submit" disabled={busy||!consent||!input.trim()}>{busy?"Translating…":"Translate"}</button></div>
    </form>
    {status&&<p role="status">{status}</p>}
    {result&&<div className="stack tutor-text" aria-live="polite">
      {([["it","Italian",result.italian],["en","English",result.english],["bn","বাংলা",result.bangla]] as const).map(([lang,name,text])=>
        <article key={lang} className="translation-line"><strong>{name}</strong><p lang={lang}>{text}</p></article>)}
      {result.breakdown&&<div><h3>Word by word</h3><p>{result.breakdown}</p></div>}
      {result.grammar&&<div><h3>Verb and grammar</h3><p>{result.grammar}</p></div>}
      {result.uncertain&&<p>{result.feedback}</p>}
      <div className="row">
        <button className="secondary" type="button" onClick={()=>speak(result.italian)}><Volume2 size={16}/> Play Italian</button>
        <button className="secondary" type="button" onClick={async()=>{
          try {
            const italian=result.italian.trim();
            const digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(italian.normalize("NFC")));
            const key="phrase/"+Array.from(new Uint8Array(digest),byte=>byte.toString(16).padStart(2,"0")).join("");
            save("bookmark",key,{italian,english:result.english.trim(),bangla:result.bangla.trim(),active:true});
            setStatus("Saved to your personal dictionary.");
          } catch {setStatus("This browser could not save that translation.");}
        }}><Bookmark size={16}/> Save to dictionary</button>
      </div>
    </div>}
  </section>;
}
