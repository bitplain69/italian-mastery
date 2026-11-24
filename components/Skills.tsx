"use client";
import { useState } from "react";
import {
  dialogs,
  academic,
  academicDrills,
  followUps,
  readings,
  writingModels,
} from "../data/skills";
import { Draft, AudioControl, Answer } from "./SkillsPractice";
import type { PageProps as Props } from "../lib/types";
import Exam from "./SkillsExam";
import ListeningStudio from "./ListeningStudio";
import ExplainThis from "./ExplainThis";
import {Guidance,languageLabel,useLearningLanguage} from "./LearningLanguage";
import {readingPacks,schoolBangla} from "../data/workshops";
import {schoolGuidance} from "../lib/built-in-tutor";
function Speaking(p: Props) {
  const lang=useLearningLanguage();
  const label=(en:string,bn:string,it:string)=>languageLabel(lang,en,bn,it);
  const [studio,setStudio]=useState(false);
  const [i, set] = useState(0);
  const [show, toggle] = useState(false);
  const [turn, setTurn] = useState(0);
  const [name, role, ...opening] = dialogs[i];
  const [line, en, prompt, model] = turn === 0 ? opening : followUps[i];
  return (<div className="stack">
    <div className="row">
      <button type="button" className="secondary" aria-pressed={!studio} onClick={()=>setStudio(false)}>{label('Role-play','ভূমিকায় কথা বলো','Dialoghi')}</button>
      <button type="button" className="secondary" aria-pressed={studio} onClick={()=>setStudio(true)}>{label('Listening studio','শোনার অনুশীলন','Laboratorio di ascolto')}</button>
    </div>
    {studio?<ListeningStudio {...p}/>:<section className="panel stack">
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
    </section>}
  </div>);
}
function School(p: Props) {
  const lang=useLearningLanguage();
  const label=(en:string,bn:string,it:string)=>languageLabel(lang,en,bn,it);
  const subjects = Array.from(new Set(academic.map((q) => q[0])));
  const [i, set] = useState(0);
  const [subject, setSub] = useState<string>("Literature");
  const [help, setHelp] = useState(false);
  const [, word, passage, question, english, simple, expect, model] =
    academic[i];
  const questionId = subject + "/" + word;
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
        {help?label("Hide explanation","ব্যাখ্যা লুকাও","Nascondi la spiegazione"):label("Decode the question","প্রশ্নটি বুঝো","Capisci la domanda")}
      </button>
      {help && (
        <div className="stack">
          <Guidance en={english} bn={schoolBangla[i]} it={simple}/>
          <Guidance en={schoolGuidance(word).en} bn={schoolGuidance(word).bn} it={schoolGuidance(word).it}/>
          {lang!=='it'&&<p lang="it">{simple}</p>}
          <p>
            <b>{word}</b> · {expect}
          </p>
        </div>
      )}
      <ExplainThis key={"explanation/" + questionId} source={{kind:"school",index:i}}/>
      <details>
        <summary>Practice a phrase for your answer</summary>
        <Answer
          key={"phrase/" + questionId}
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
        key={"draft/" + questionId}
        skill="School Italian"
        prompt={label("Answer the teacher in simple Italian.","সহজ ইতালীয় ভাষায় শিক্ষককে উত্তর দাও।","Rispondi in italiano semplice.")}
        model={model}
        criteria={expect}
      />
    </section>
  );
}
function Reading(p:Props) {
  const lang=useLearningLanguage();
  const label=(en:string,bn:string,it:string)=>languageLabel(lang,en,bn,it);
  const [i,set]=useState(0);
  const pack=i>=readings.length?readingPacks[i-readings.length]:undefined;
  const [level,title,passage,prompt,answers,explanation,task]=readings[i]??readings[0];
  const [revision,chooseRevision]=useState(0);
  const active=pack?.questions[revision];
  return <section className="panel stack">
    <label>{label('Choose a reading','পাঠ বেছে নাও','Scegli una lettura')}{' '}
      <select value={i} onChange={e=>{set(Number(e.target.value));chooseRevision(0);}}>
        {readings.map(([level,title],index)=><option value={index} key={title}>{level} · {title}</option>)}
        {readingPacks.map((item,index)=><option value={readings.length+index} key={item.id}>{item.level} · {item.title}</option>)}
      </select>
    </label>
    <h2>{pack?.title??title}</h2><span className="chip">{pack?.level??level}</span>
    <p lang="it">{pack?.text??passage}</p>
    {pack&&<>
      <details><summary>{label('Vocabulary help','শব্দের সাহায্য','Aiuto con il lessico')}</summary>
        <ul>{pack.glossary.map(([it,en,bn])=><li key={it}><b lang="it">{it}</b><Guidance en={en} bn={bn}/></li>)}</ul>
      </details>
      {lang!=='it'&&<details><summary>{label('Translation check','অনুবাদ মিলিয়ে দেখো','Controlla la traduzione')}</summary>
        <p>{label('Try translating the first sentence before looking at the full translation.','পুরো অনুবাদ দেখার আগে প্রথম বাক্যটির অনুবাদ নিজে করো।','Traduci la prima frase prima di controllare.')}</p>
        <Guidance en={pack.en} bn={pack.bn}/>
      </details>}
      <div className="row">{pack.questions.map((_,index)=><button type="button" className="secondary" key={index}
        aria-pressed={revision===index} onClick={()=>chooseRevision(index)}>{label('Question','প্রশ্ন','Domanda')} {index+1}</button>)}</div>
    </>}
    <Answer key={i+':'+revision} item={{skill:"Reading",prompt:active?label(active.prompt,active.bn,active.prompt):prompt,
      answers:active?.answers??[...answers],explanation:active?.explanation??explanation}}
      onCheck={(answer,correct)=>p.save("attempt",pack?'reading/'+pack.id+'/'+revision:"reading-"+i,{
        skill:"Reading",correct,prompt:active?.prompt??prompt,answer,expected:active?.answers[0]??answers[0],
      })}/>
    <Draft key={i} p={p} id={pack?'writing/'+pack.id:"writing-"+i} skill="Writing"
      prompt={pack?label(pack.task,pack.taskBn,pack.task):task} model={pack?.model??writingModels[i]}
      criteria={label('Check the content, verb forms, and sentence order. Compare with the model.',
        'কী লিখেছ, ক্রিয়ার রূপ ও বাক্যের ক্রম যাচাই করো। নমুনার সঙ্গে মেলাও।','Controlla contenuto, forme verbali e ordine delle frasi.')}/>
  </section>;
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
