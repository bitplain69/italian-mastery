"use client";
import {useState} from "react";
import type {PageProps} from "../lib/types";
import {scheduleReview} from "../lib/review";
import {AskTeacher} from "./TeacherContext";

const timeline=[
  ["Habit in the past","Imperfetto","Andavo a scuola.","I used to go to school.","আমি নিয়মিত স্কুলে যেতাম।","Use it for a past habit, a repeated action, or background. Ogni giorno often signals a habit."],
  ["Completed past","Passato prossimo","Sono andato a scuola.","I went to school.","আমি স্কুলে গিয়েছিলাম।","Use it for a completed trip. Andare takes essere, and the participle agrees: sono andato / sono andata."],
  ["Present","Presente","Vado a scuola.","I go to school / I’m going to school.","আমি স্কুলে যাই / যাচ্ছি।","Use it for a current action or a routine. Vado is the irregular io form."],
  ["Future","Futuro semplice","Andrò a scuola.","I will go to school.","আমি স্কুলে যাব।","Use it for a future action. Andare has the future stem andr-."],
] as const;
const options=["andavo","sono andato","vado","andrò"];
const key="andare:imperfetto:io:school";

export default function VerbAcademy({records,save}:Pick<PageProps,"records"|"save">){
  const [choice,setChoice]=useState<number>();
  const [notice,setNotice]=useState("");
  const due=records.findLast(event=>event.kind==="verb-review"&&event.key===key);
  function hear(text:string){
    if(!("speechSynthesis" in window)||typeof SpeechSynthesisUtterance==="undefined"){
      setNotice("Italian playback is unavailable."); return;
    }
    setNotice("");
    window.speechSynthesis.cancel();
    const voice=new SpeechSynthesisUtterance(text);
    voice.lang="it-IT";
    voice.rate=.87;
    voice.onerror=()=>setNotice("Italian playback is unavailable.");
    window.speechSynthesis.speak(voice);
  }
  return <section className="panel stack">
    <h3>Verb Academy · andare</h3><p><strong>to go</strong> · <span lang="bn">যাওয়া</span> · irregular, intransitive · subject <strong>io</strong></p>
    <ol className="verb-timeline">{timeline.map(([when,tense,it,en,bn,reason])=><li className="stack" key={tense}>
      <strong>{when} · {tense}</strong><p lang="it">{it}</p><p>{en}</p><p lang="bn">{bn}</p><p>{reason}</p>
      <div><button className="secondary" type="button" onClick={()=>hear(it)}>Hear Italian</button></div>
    </li>)}</ol>
    {notice&&<p role="status">{notice}</p>}
    <div className="lesson-context stack">
      <strong>Word order</strong>
      <p lang="it"><span className="verb-particle">Non</span> <strong>vado</strong> a scuola oggi.</p><p>Place <em>non</em> before the verb. A question can keep the same order: <span lang="it">Vai a scuola oggi?</span></p>
      <p lang="bn">না বোঝাতে ক্রিয়ার আগে non বসাও। প্রশ্নে একই শব্দক্রম থাকতে পারে।</p>
      <p>Avoid <del lang="it">ho andato</del>. Use <strong lang="it">sono andato/a</strong> for a completed trip with <em>io</em>.</p>
    </div>
    <h4>Past habit or completed trip?</h4><p lang="it">Da piccolo, ___ a scuola a piedi ogni giorno.</p>
    <div className="row">{options.map((answer,index)=><button className="course-option" type="button" key={answer} disabled={choice!==undefined}
      onClick={()=>{setChoice(index);save("verb-review",key,scheduleReview(index===0?"easy":"forgotten",due?.data.repetitions));}}>{answer}</button>)}</div>
    {choice!==undefined&&<p role="status">{choice===0?"Correct.":"Use andavo."} Ogni giorno describes a repeated past action.</p>}
    {due&&<p>Next review: <time dateTime={String(due.data.due)}>{new Date(String(due.data.due)).toLocaleString()}</time></p>}
    <div className="row">
      {choice!==undefined&&<button type="button" className="secondary" onClick={()=>setChoice(undefined)}>Practise again</button>}
      <AskTeacher lesson={{question:"When should I use vado, sono andato, andavo or andrò?",focus:"Compare the four tenses and explain why andare takes essere.",answer:choice===undefined?undefined:options[choice]}}/>
    </div>
  </section>;
}
