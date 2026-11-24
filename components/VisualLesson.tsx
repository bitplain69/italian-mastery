"use client";
import Image from "next/image";
import {useState} from "react";
import {Headphones} from "lucide-react";
import {scenes,visualLessons,type Scene} from "../data/visual-course";
import type {PageProps} from "../lib/types";
import {AskTeacher} from "./TeacherContext";

export function SceneImage({scene}:{scene:Scene}){
  return <Image width={508} height={508} unoptimized loading="lazy" className="visual-scene" src={"/art/cefr/"+scene+".webp"} alt={scenes[scene].alt}/>;
}

export default function VisualLesson({id,records,save}:{id:string}&Pick<PageProps,"records"|"save">){
  const lesson=visualLessons.find(item=>item.id===id)!;
  const [picture,choosePicture]=useState<Scene>();
  const [choice,chooseAnswer]=useState<number>();
  const [notice,setNotice]=useState("");
  const [word,setWord]=useState<number>();
  const attempts=records.filter(event=>event.kind==="visual-lesson"&&event.key===id);
  const best=attempts.reduce((max,event)=>Math.max(max,Number(event.data.score)||0),0);
  const targets=[lesson.scene,...Object.keys(scenes).filter(key=>key!==lesson.scene).slice(0,2)] as Scene[];
  const options=[...targets].sort();
  const score=Number(picture===lesson.scene)+Number(choice===lesson.correct);
  function speak(text:string){
    if(!("speechSynthesis" in window)||typeof SpeechSynthesisUtterance==="undefined"){
      setNotice("Audio is unavailable. Read the Italian line instead.");return;
    }
    window.speechSynthesis.cancel();
    const utterance=new SpeechSynthesisUtterance(text);
    utterance.lang="it-IT";
    utterance.rate=.9;
    utterance.voice=window.speechSynthesis.getVoices().find(item=>/^it[-_]/i.test(item.lang))??null;
    utterance.onerror=()=>setNotice("Audio could not play. Read the Italian line instead.");
    window.speechSynthesis.speak(utterance);
  }
  return <section className="panel stack">
    <SceneImage scene={lesson.scene}/>
    <h3>{lesson.title}</h3><p>{lesson.objective}</p>
    <div className="row">{lesson.words.map(([it],index)=><button className="secondary" type="button" key={it} lang="it" aria-pressed={word===index} onClick={()=>setWord(index)}>{it}</button>)}</div>
    {word!==undefined&&<div className="lesson-context stack"><p>{lesson.words[word][1]} · <span lang="bn">{lesson.words[word][2]}</span></p>
      <div className="row"><button type="button" className="secondary" onClick={()=>speak(lesson.words[word][0])}>Hear expression</button><AskTeacher lesson={{question:"How do I use "+lesson.words[word][0]+"?"}}/></div></div>}
    <h4>Listen and read</h4>
    <div className="row"><button type="button" className="secondary" onClick={()=>speak(lesson.dialogue.map(line=>line[0]).join(" "))}><Headphones size={17}/> Play dialogue</button></div>
    {notice&&<p role="status">{notice}</p>}
    <ol className="visual-dialogue">{lesson.dialogue.map(([it,en,bn])=><li key={it}><strong lang="it">{it}</strong><span>{en}</span><span lang="bn">{bn}</span></li>)}</ol>
    <h4>Build the sentence</h4><p lang="it">{lesson.rule[0]}</p><p>{lesson.rule[1]}</p><p lang="bn">{lesson.rule[2]}</p>
    <h4>Choose the picture for <span lang="it">{scenes[lesson.scene].title}</span></h4>
    <div className="visual-options">{options.map(scene=><button type="button" className="course-option" key={scene} aria-pressed={picture===scene} onClick={()=>choosePicture(scene)}><SceneImage scene={scene}/></button>)}</div>
    {picture&&<p role="status">{picture===lesson.scene?"Correct.":"Look for "+scenes[lesson.scene].en+"."} <span lang="bn">{scenes[lesson.scene].bn}</span></p>}
    <h4>{lesson.question}</h4>
    <div className="row">{lesson.answers.map((answer,index)=><button type="button" className="course-option" aria-pressed={choice===index} key={answer} onClick={()=>chooseAnswer(index)}>{answer}</button>)}</div>
    {choice!==undefined&&<p role="status">{choice===lesson.correct?"Correct.":"Check the dialogue."} {lesson.feedback}</p>}
    <div className="row">
      <button type="button" className="btn" disabled={!picture||choice===undefined||(attempts.length>0&&score<=best)} onClick={()=>save("visual-lesson",id,{score,total:2})}>Save best result</button>
      <span>Best {best} / 2</span>
    </div>
    <h4>Speak or write</h4><p>{lesson.writing}</p>
    {["station","school"].includes(lesson.scene)&&<a className="secondary" href="#verbs?verb=andare">Compare four ways to say “go”</a>}
    <AskTeacher lesson={{question:lesson.writing,focus:lesson.rule[0]}}/>
  </section>;
}
