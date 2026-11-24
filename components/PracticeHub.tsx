"use client";

import {BookOpenText, ClipboardList, GraduationCap, Headphones, Languages, Layers3, Mic, NotebookPen, RotateCcw, ArrowRight} from "lucide-react";
import {adaptiveProfile} from "../lib/course-practice";
import {summarize} from "../lib/study";
import type {PageProps} from "../lib/types";

const routes=[
  ["reviews","Flashcards","Recall words when they’re due",Layers3],
  ["grammar","Grammar","Understand rules with examples",BookOpenText],
  ["verbs","Verbs","Build confidence with conjugations",Languages],
  ["reading","Reading & writing","Read, draft, and revise",NotebookPen],
  ["speaking","Listening & dictation","Train your ear with Italian audio",Headphones],
  ["tutor?voice=1","AI conversation","Speak Italian in a guided conversation",Mic],
  ["school","School Italian","Unpack classroom and exam questions",GraduationCap],
  ["exams","Unit practice","Check your understanding",ClipboardList],
] as const;

export default function PracticeHub({records}:Pick<PageProps,"records">){
  const {review}=adaptiveProfile(records);
  const mistakes=summarize(records).mistakes.filter(item=>!item.recovered);
  return <div className="stack">
    <section className="practice-focus panel stack">
      <div className="row"><span className="study-emblem"><RotateCcw size={24}/></span><h2>Review what needs attention</h2></div>
      <p>{review.length?review.length===1?"One topic is due for personal review.":review.length+" topics are due for personal review.":"Try a few lessons or exercises to build your review queue."}</p>
      <div className="row">
        <a className="btn" href="#path?review=1">Personal review <ArrowRight size={16}/></a>
        <a className="secondary" href="#progress">{mistakes.length?mistakes.length===1?"1 unresolved mistake":mistakes.length+" unresolved mistakes":"Mistake notebook"}</a>
      </div>
    </section>
    <section className="stack" aria-label="Practice by skill">
      <h2>Practice by skill</h2>
      <div className="studio-grid">{routes.map(([id,title,description,Icon])=><a className="studio-card" href={"#"+id} key={id}>
        <span className="study-emblem"><Icon size={23} aria-hidden="true"/></span>
        <strong>{title}</strong><span>{description}</span>
      </a>)}</div>
    </section>
  </div>;
}
