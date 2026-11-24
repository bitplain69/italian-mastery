"use client";

import {useEffect,useRef,useState} from "react";
import {ArrowRight, BookOpen, Check, Headphones, MessageCircle} from "lucide-react";
import VisualLesson from "./VisualLesson";
import {visualLessons} from "../data/visual-course";
import {AskTeacher} from "./TeacherContext";
import {curriculum,type CurriculumUnit} from "../data/cefr";
import {useLearningLanguage} from "./LearningLanguage";
import type {PageProps} from "../lib/types";

export const checkpointPass = 3;

function Unit({unit,records,save}: {unit:CurriculumUnit} & Pick<PageProps,"records"|"save">){
  const language=useLearningLanguage();
  const [step,setStep]=useState(0);
  const [answers,setAnswers]=useState<number[]>([]);
  const [transcript,setTranscript]=useState(false);
  const [audioStatus,setAudioStatus]=useState("");
  const audio=useRef<SpeechSynthesisUtterance|null>(null);
  const priorDraft=records.findLast(event=>event.kind==="cefr-writing"&&event.key===unit.id);
  const [draft,setDraft]=useState(()=>typeof priorDraft?.data.text==="string"?priorDraft.data.text:"");
  const [checked,setChecked]=useState<string[]>([]);
  const [finished,setFinished]=useState(false);
  const current=unit.questions[step];
  const choice=answers[step];
  const score=answers.reduce((sum,answer,i)=>sum+Number(answer===unit.questions[i].correct),0);

  function stopAudio(){
    if(!audio.current)return;
    audio.current.onerror=null;
    audio.current.onend=null;
    audio.current=null;
    window.speechSynthesis.cancel();
  }
  useEffect(()=>()=>stopAudio(),[]);
  function play(){
    setAudioStatus("");
    if(!("speechSynthesis" in window)||typeof SpeechSynthesisUtterance==="undefined"){
      setAudioStatus("Italian playback is unavailable. Use the transcript.");
      return;
    }
    stopAudio();
    const line=new SpeechSynthesisUtterance(unit.listening);
    line.lang="it-IT";
    line.rate=["pre-a1","a1"].includes(unit.id)?.82:.96;
    const voice=window.speechSynthesis.getVoices().find(item=>/^it([-_]|$)/i.test(item.lang));
    if(voice)line.voice=voice;
    audio.current=line;
    line.onend=()=>{audio.current=null;};
    line.onerror=()=>{audio.current=null;setAudioStatus("Playback failed. Try again or use the transcript.");};
    window.speechSynthesis.speak(line);
  }

  function advance(){
    if(choice===undefined||finished)return;
    if(step+1<unit.questions.length){setStep(step+1);return;}
    save("cefr-checkpoint",unit.id,{score,total:unit.questions.length,passed:score>=checkpointPass,transcriptShown:transcript});
    setFinished(true);
  }

  return <div className="stack">
    <section className="panel stack">
      <h2>{unit.title} · {unit.objective}</h2>
      <h3>Read in Italian</h3><p lang="it">{unit.reading}</p>
      <h3>Grammar in context</h3>
      {language!=="it"&&language!=="bn"&&<p>{unit.rule.en}</p>}
      {(language==="bn"||language==="both")&&<p lang="bn">{unit.rule.bn}</p>}
      {(language==="it"||language==="both")&&<p lang="it">{unit.rule.it}</p>}
      <p lang="it"><strong>{unit.rule.example}</strong></p>
      <AskTeacher lesson={{question:"Explain this grammar example: "+unit.rule.example,focus:unit.rule.it}}/>
      <h3>Key expressions</h3>
      <dl className="stack cefr-words">{unit.words.map(([it,en,bn])=><div key={it}>
        <dt lang="it">{it}</dt><dd><details><summary>Meaning and usage</summary><p>{en} · <span lang="bn">{bn}</span></p><AskTeacher lesson={{question:"How do I use the Italian expression "+it+"?"}}/></details></dd>
      </div>)}</dl>
    </section>
    <section className="panel stack">
      <h3>Unit checkpoint</h3>
      <p>Four short questions check reading, listening, grammar, and vocabulary.</p>
      {finished?<div className="stack">
        <p role="status"><strong>{score} / {unit.questions.length}</strong> · {score>=checkpointPass?"Checkpoint passed":"Review the text and try again."}</p>
        <button type="button" className="secondary" onClick={()=>{setAnswers([]);setStep(0);setFinished(false);setTranscript(false);}}>Try again</button>
      </div>:<>
        <progress aria-label="Checkpoint progress" value={answers.length} max={unit.questions.length}/>
        <p className="muted">{step+1} / {unit.questions.length} · {current.skill}</p>
        {current.skill==="Listening"&&<>
          <div className="row"><button type="button" className="secondary" onClick={play}><Headphones size={17}/> Play Italian</button>
          <button type="button" className="secondary" aria-pressed={transcript} onClick={()=>setTranscript(true)}>Show transcript</button></div>
          {audioStatus&&<p role="status">{audioStatus}</p>}
          {transcript&&<p lang="it">{unit.listening}</p>}
        </>}
        <h4>{current.prompt}</h4>
        <div className="course-options" aria-label="Answer choices">{current.choices.map((answer,index)=>
          <button type="button" className="course-option" key={answer} disabled={choice!==undefined} aria-pressed={choice===index}
            onClick={()=>setAnswers(previous=>previous.length===step?[...previous,index]:previous)}>{answer}</button>)}</div>
        {choice!==undefined&&<div role="status" className="cefr-feedback" data-correct={choice===current.correct}>
          <strong>{choice===current.correct?"Correct":"Try this explanation"}</strong><p>{current.reason}</p>
        </div>}
        <div className="row"><button type="button" className="btn" disabled={choice===undefined} onClick={advance}>
          {step+1===unit.questions.length?"Save checkpoint":"Next question"} <ArrowRight size={16}/></button></div>
      </>}
    </section>
    <section className="panel stack">
      <h3>Write and speak</h3>
      <p>{unit.speaking}</p>
      <ul>{unit.criteria.map(item=><li key={item}><label><input type="checkbox" checked={checked.includes(item)}
        onChange={event=>setChecked(event.target.checked?[...checked,item]:checked.filter(value=>value!==item))}/> {item}</label></li>)}</ul>
      <p className="muted">Use the checklist to assess your own response. The app scores the checkpoint separately.</p>
      <label className="field">Writing prompt · {unit.writing}
        <textarea rows={5} maxLength={3500} value={draft} onChange={event=>setDraft(event.target.value)}/>
      </label>
      <div className="row">
        <button type="button" className="secondary" disabled={!draft.trim()||priorDraft?.data.text===draft.trim()}
          onClick={()=>save("cefr-writing",unit.id,{text:draft.trim()})}>
          {priorDraft?.data.text===draft.trim()&&draft.trim()?"Draft saved":"Save draft"}</button>
        <a className="secondary" href={'#tutor?curriculum='+unit.id+'&practice=writing'}>Ask for writing feedback</a>
        <a className="secondary" href={'#tutor?curriculum='+unit.id+'&practice=speaking'}><MessageCircle size={16}/> Practise with the AI tutor</a>
      </div>
    </section>
  </div>;
}

export default function Curriculum({records,save}:PageProps){
  const [index,setIndex]=useState(1);
  const [lessonId,setLessonId]=useState<string>();
  const active:CurriculumUnit=curriculum[index];
  const visual=visualLessons.filter(item=>item.level===active.id);
  return <div className="stack">
    <section className="panel stack">
      <h2 className="row"><BookOpen size={22}/> Pre-A1 to C2</h2>
      <p>Choose a level to practise one communication goal. A passed checkpoint records progress on that unit. It does not certify a CEFR level.</p>
      <div className="course-options" aria-label="CEFR levels">
        {curriculum.map((unit,i)=>{
          const passed=records.some(event=>event.kind==="cefr-checkpoint"&&event.key===unit.id&&event.data.passed===true);
          return <button className="course-option" type="button" key={unit.id} aria-pressed={index===i}
            onClick={()=>{setIndex(i);setLessonId(undefined);}}>{unit.title}{passed&&<Check size={16} aria-label="Checkpoint passed"/>}</button>;
        })}
      </div>
      <p><strong>{index>3?"Pilot unit":"Practice unit"}</strong> · {active.next}</p>
      <a href="#path">Open the original 60-day course</a>
    </section>
    {visual.length>0&&<section className="panel stack">
      <h2>Visual chapters</h2>
      <div className="course-options">{visual.map(item=><button className="course-option" type="button" key={item.id}
        aria-pressed={lessonId===item.id} onClick={()=>setLessonId(item.id)}>{item.title}</button>)}</div>
      {lessonId&&<VisualLesson key={lessonId} id={lessonId} records={records} save={save}/>}
    </section>}
    <Unit key={active.id} unit={active} records={records} save={save}/>
  </div>;
}
