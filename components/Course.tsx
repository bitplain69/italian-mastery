'use client';

import AskChatGPT from './AskChatGPT';
import ExplainThis from './ExplainThis';
import { useEffect, useRef, useState } from 'react';
import {courseBangla} from '../data/courseBangla';
import {Guidance,languageLabel,useLearningLanguage} from './LearningLanguage';
import { chapters, lessons, type Lesson } from '../data/course';
import type { PageProps, StudyEvent } from '../lib/types';
import CoursePath from './CoursePath';
import CourseSession,{type CourseRound} from './CourseSession';
import {adaptiveProfile,completedLessons,courseItems,lessonDifficulty,readCourseItems,reviewItems,unitItems} from '../lib/course-practice';

const style = `
.course-space{display:grid;gap:1.15rem}.course-space h2,.course-space h3,.course-space p{margin:0}
.course-space .panel{padding:clamp(1.1rem,3vw,2rem)}.course-space button:focus-visible,.course-space summary:focus-visible{outline:3px solid #bc7822;outline-offset:3px}
.course-head{display:flex;gap:1rem;justify-content:space-between;align-items:center;flex-wrap:wrap}.course-head p,.course-space .muted{line-height:1.55}
.course-options{display:flex;flex-wrap:wrap;gap:.55rem}.course-option,.course-card,.course-token{font:inherit;color:inherit;cursor:pointer;border:1px solid var(--line,#afbbb1);background:transparent;border-radius:.75rem;text-align:left}
.course-option,.course-token{padding:.65rem .85rem;min-height:44px}.course-option[aria-pressed=true],.course-choice.selected{background:#194536;color:#fff;border-color:#194536}
.course-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,15.5rem),1fr));gap:.75rem}
.course-card{padding:1rem;display:grid;align-content:start;gap:.4rem}.course-card:hover,.course-token:hover:not(:disabled),.course-option:hover{border-color:#50866e}
.course-card small,.course-gloss small{font-size:.85rem}.course-card strong{font-size:1.1rem;line-height:1.3}.course-card span{font-size:.92rem;line-height:1.45}
.course-columns{display:grid;gap:1rem;align-items:start;grid-template-columns:repeat(auto-fit,minmax(min(100%,20rem),1fr))}
.course-lead{font-family:var(--font-display),Georgia,serif;font-size:clamp(1.6rem,4vw,2.5rem);line-height:1.2}
.course-gloss{display:flex;flex-wrap:wrap;gap:.6rem}.course-gloss div{display:grid;gap:.25rem;padding:.55rem .75rem;border-left:2px solid #82a693}
.course-space .field{max-width:100%;width:100%;box-sizing:border-box}.course-space textarea.field{min-height:6rem}
.course-space details summary{cursor:pointer;min-height:44px;display:list-item;font-weight:650}.course-space details[open] summary{margin-bottom:.5rem}
.course-space ol,.course-space ul{padding-left:1.3rem;margin:0}.course-space li+li{margin-top:.4rem}
.course-bank{display:flex;flex-wrap:wrap;gap:.5rem;align-items:center}.course-bank.answer{border:1px dashed #879c90;border-radius:.75rem;min-height:3.75rem;padding:.7rem}
.course-token:disabled{opacity:.35;cursor:default}.course-feedback{border-left:3px solid #739580;padding:.25rem 0 .25rem .8rem;line-height:1.5}
.course-choices{display:grid;gap:.5rem}.course-choices .course-option:disabled{color:inherit;cursor:default}.course-rubric label{display:flex;gap:.5rem;align-items:flex-start}.course-rubric input{margin-top:.35rem}
.course-space .btn,.course-space .secondary{justify-self:start}.course-filter{display:grid;gap:.4rem;max-width:32rem}
`;

function normalize(text: string) {
  return text.normalize('NFC').toLocaleLowerCase('it').replace(/[’‘]/g, "'").trim()
    .replace(/\s+/g, ' ').replace(/[.!?]+$/, '');
}

function last(items: StudyEvent[], predicate: (e: StudyEvent) => boolean) {
  return items.filter(predicate).at(-1);
}

function Overview({ lesson, prior, records, save, start, legacy, resuming }: {
  lesson: Lesson; prior: Lesson; start: () => void; legacy:boolean; resuming:boolean;
} & Pick<PageProps, 'records' | 'save'>) {
  const language=useLearningLanguage();
  const label=(en:string,bn:string,it:string)=>languageLabel(language,en,bn,it);
  const bangla=courseBangla[lesson.day-1];
  const note = last(records, e => e.kind === 'teachback' && e.key === String(lesson.day));
  const [draft, setDraft] = useState(typeof note?.data.text === 'string' ? note.data.text : '');
  const [comparison, setComparison] = useState(false);
  const [explained, setExplained] = useState(false);
  const [example, setExample] = useState(false);
  const [sent, setSent] = useState(false);
  const [reveal, setReveal] = useState(false);
  function saveNote() {
    if (sent || !draft.trim()) return;
    save('teachback', String(lesson.day), {text:draft.trim(), explained, example, assessment:'self-check'});
    setSent(true);
  }

  return <>
    <div className="panel stack">
      <div className="eyebrow">Italian in context</div>
      <p className="course-lead" lang="it">{lesson.italian}</p>
      <Guidance en={lesson.english} bn={bangla.example}/>
      {language!=='it'&&<details><summary>{label('Word by word (English)','শব্দে শব্দে (ইংরেজি)','Parola per parola')}</summary>
        <div className="course-gloss">{lesson.chunks.map((part,i) => <div key={i}><strong lang="it">{part.it}</strong><small>{part.en}</small></div>)}</div>
      </details>}
    </div>
    <section className="panel stack"><h3>{label('How it works','কীভাবে কাজ করে','Come funziona')}</h3><Guidance en={lesson.rule} bn={bangla.rule} it={lesson.italian}/>
      {(language==='en'||language==='both')&&<details><summary>Explain in 3 points</summary><ol>
        <li>{lesson.objective}</li><li>{lesson.rule.split(/(?<=\.)\s/)[0]}</li><li>In context, <em lang="it">{lesson.chunks[0].it}</em> means “{lesson.chunks[0].en}”.</li>
      </ol></details>}
      <p className="muted">{legacy?
        label('Build a sentence, fill a gap, and answer a question. Get at least two correct.','বাক্য গঠন, ফাঁকা জায়গা পূরণ এবং একটি প্রশ্ন। অন্তত দুটি সঠিক করো।','Costruisci una frase, completa uno spazio e rispondi a una domanda. Ne servono due corrette.'):
        label('Try eight activities in about 5–15 minutes. Get five of the seven graded activities right to complete the lesson.','প্রায় ৫–১৫ মিনিটে আটটি অনুশীলন করো। পাঠ শেষ করতে সাতটি যাচাই করা অনুশীলনের মধ্যে পাঁচটি সঠিক করো।','Prova otto attività in circa 5–15 minuti. Completa cinque delle sette attività valutate.')}</p>
<ExplainThis key={lesson.day} source={{kind:"lesson",day:lesson.day}}/>
            <button className="btn" onClick={start}>{resuming?label('Resume practice','অনুশীলনে ফিরুন','Riprendi la pratica'):label('Start practice','অনুশীলন শুরু করো','Inizia la pratica')}</button>
    </section>
    <div className="course-columns"><section className="panel stack"><div className="eyebrow">Recall</div>
      <h3>{lesson.day === 1 ? 'Your first review' : 'Yesterday’s review'}</h3>
      <p>Say this in Italian before you reveal the model.</p>
      <Guidance en={prior.english} bn={courseBangla[prior.day-1].example} it='Ricordi la frase della lezione precedente?'/>
      <button className="secondary" aria-expanded={reveal} onClick={()=>setReveal(!reveal)}>{reveal ? 'Hide model' : 'Reveal model'}</button>
      {reveal && <p lang="it">{prior.italian}</p>}
    </section><section className="panel stack"><div className="eyebrow">Teach it back</div>
      <h3>Explain it in your words</h3>
      <label className="stack">Write the idea and one Italian example.
        <textarea className="field" maxLength={1800} value={draft} onChange={e=>{setDraft(e.target.value);setSent(false);setComparison(false);}}/>
      </label>
      <AskChatGPT question={"Help me review an Italian draft for "+lesson.title+"."} context={lesson.rule} answer={draft}/>
      {!comparison ? <button className="secondary" disabled={!draft.trim()} onClick={()=>setComparison(true)}>Compare with the model</button> :
      <div className="stack course-rubric"><Guidance en={lesson.rule} bn={bangla.rule}/><p lang="it">{lesson.italian}</p>
        <label><input type="checkbox" checked={explained} onChange={e=>{setExplained(e.target.checked);setSent(false);}}/>My explanation captures the main idea.</label>
        <label><input type="checkbox" checked={example} onChange={e=>{setExample(e.target.checked);setSent(false);}}/>My example uses the pattern correctly.</label>
        <p className="course-feedback">{!explained ? 'Compare your explanation with the rule and add the important difference.' : !example ? 'Try changing a name, place or time in the Italian model to make your own example.' : 'You marked both criteria. Check whether you can still explain the idea tomorrow.'}</p>
        <button className="secondary" disabled={sent} onClick={saveNote}>{sent ? 'Reflection saved' : 'Save reflection'}</button>
      </div>}
    </section></div>
  </>;
}

function LegacyPractice({ lesson, round, records, save, close }: {
  lesson: Lesson; round: string; close: () => void;
} & Pick<PageProps, 'save'|'records'>) {
  const language=useLearningLanguage();
  const label=(en:string,bn:string,it:string)=>languageLabel(language,en,bn,it);
  const bangla=courseBangla[lesson.day-1];
  const prefix = 'course/' + lesson.day + '/' + round + '/';
  const attempts = records.filter(e=>e.kind === 'attempt' && e.key.startsWith(prefix));
  const byStep = [0,1,2].map(n=>last(attempts,e=>e.key===prefix+n));
  const [step,setStep] = useState(() => {
    const firstBlank = byStep.findIndex(e=>!e);
    return firstBlank < 0 ? 2 : firstBlank;
  });
  const [picked,setPicked] = useState<number[]>([]);
  const [typed,setTyped] = useState('');
  const [localAnswer,setLocalAnswer] = useState<{answer:string;correct:boolean} | null>(null);
  const clickGuard = useRef(false);
  const [result,setResult] = useState(false);
  const stored = byStep[step]?.data;
  const submitted = localAnswer ?? (stored ? {answer:String(stored.answer),correct:stored.correct===true} : null);
  const words = lesson.italian.split(/\s+/);
  const bank = words.map((_,i)=>i).sort((a,b) => ((a*7+lesson.day)% (words.length*2+1)) - ((b*7+lesson.day)% (words.length*2+1)));
  if (bank[0]===0 && bank.every((v,i)=>v===i)) bank.reverse();
  const gold = [lesson.italian,lesson.gap.answers[0],lesson.check.correct][step];
  const prompt = [lesson.english,lesson.gap.text,lesson.check.question][step];
  const score = byStep.filter((event,i) => i===step && localAnswer ? localAnswer.correct : event?.data.correct===true).length;

  function grade(answer:string) {
    if (submitted || clickGuard.current || !answer.trim()) return;
    clickGuard.current=true;
    const accepted = step===1 ? lesson.gap.answers : [gold];
    const correct = accepted.some(item=>normalize(item)===normalize(answer));
    save('attempt',prefix+step,{day:lesson.day,skill:['sentence building','grammar','comprehension'][step],prompt,answer,expected:gold,correct});
    setLocalAnswer({answer,correct});
  }
  function next() {
    if (!submitted) return;
    if (step===2) {
      if (result) return;
      if (score>=2 && !records.some(e=>e.kind==='lesson' && e.key===String(lesson.day))) {
        save('lesson',String(lesson.day),{score,possible:3,title:lesson.title});
      }
      save('course-round-end', String(lesson.day), {round, score});
      setResult(true);
      return;
    }
    setStep(step+1);setLocalAnswer(null);setTyped('');setPicked([]);clickGuard.current=false;
  }

  if (result) return <section className="panel stack" aria-live="polite">
    <div className="eyebrow">Practice result</div><h3>{score} of 3 correct</h3>
    <p>{score>=2 ? 'Lesson complete. Come back tomorrow to recall the model from memory.' : 'Review the examples, then try the three exercises again. Two correct answers complete this lesson.'}</p>
    <button className="btn" onClick={close}>Back to lesson</button>
  </section>;
  return <section className="panel stack">
    <div className="eyebrow">Exercise {step+1} of 3</div>
    <h3>{[
      label('Build the Italian sentence','ইতালীয় বাক্যটি গঠন করো','Costruisci la frase in italiano'),
      label('Supply the missing word','খালি জায়গায় শব্দ বসাও','Completa la frase'),
      label('Check your understanding','বুঝেছ কি না যাচাই করো','Verifica la comprensione'),
    ][step]}</h3>
    {step===0?<Guidance en={prompt} bn={bangla.example} it="Metti in ordine le parole della frase della lezione."/>:
      <p lang={step===1?'it':'en'}>{prompt}</p>}
    {step===0 && !submitted && <>
      <div className="course-bank answer" aria-label="Your sentence">{picked.length ? picked.map(i=><button key={i} className="course-token" aria-label={'Remove '+words[i]} onClick={()=>setPicked(picked.filter(p=>p!==i))}>{words[i]}</button>) : <span className="muted">Select words in sentence order.</span>}</div>
      <div className="course-bank">{bank.map(i=><button lang="it" className="course-token" key={i} disabled={picked.includes(i)} onClick={()=>setPicked([...picked,i])}>{words[i]}</button>)}</div>
      <button className="btn" disabled={picked.length!==words.length} onClick={()=>grade(picked.map(i=>words[i]).join(' '))}>Check sentence</button>
    </>}
    {step===1 && <>{(language==='en'||language==='both')&&<p className="muted" lang="en">{lesson.gap.meaning}</p>}
      {!submitted && <form className="stack" onSubmit={e=>{e.preventDefault();grade(typed);}}>
        <label className="stack">Missing Italian<input className="field" autoComplete="off" autoCapitalize="off" maxLength={140} value={typed} onChange={e=>setTyped(e.target.value)}/></label>
        <button className="btn" disabled={!typed.trim()}>Check answer</button></form>}</>}
    {step===2 && !submitted && <div className="course-choices">{lesson.check.choices.map(c=><button className="course-option" key={c} onClick={()=>grade(c)}>{c}</button>)}</div>}
    {submitted && <div className="stack" aria-live="polite">
      <div className="course-feedback"><strong>{submitted.correct?label('Correct.','সঠিক।','Corretto.'):label('Review the answer.','উত্তরটি মিলিয়ে দেখো।','Rivedi la risposta.')}</strong>
        {!submitted.correct && <p>Your answer: {submitted.answer}</p>}
        <p lang="it">{step===1 ? lesson.gap.text.replace('___',gold).replace(/[’']\s+/g,'’') : gold}</p>
        <Guidance en={step===2?lesson.check.reason:lesson.rule} bn={bangla.rule}/>
      </div>
      <ExplainThis key={step} source={{kind:"practice",id:["build","gap","choice"][step]+":"+lesson.day}} answer={submitted.answer}/>
      <button className="btn" onClick={next}>{step===2?'Finish lesson':'Continue'}</button>
    </div>}
  </section>;
}

function getDay() {
  if (typeof window==='undefined') return null;
  const candidate = Number(new URLSearchParams(window.location.search).get('day'));
  return Number.isInteger(candidate) && candidate>=1 && candidate<=60 ? candidate : null;
}

export default function Course({page,records,save}:PageProps) {
  const [selected,setSelected] = useState<number|null>(null);
  const [chapter,setChapter] = useState(0);
  const [query,setQuery] = useState('');
  const [round,setRound] = useState<string|null>(null);
  const [session,setSession] = useState<CourseRound|null>(null);
  const language=useLearningLanguage();
  const label=(en:string,bn:string,it:string)=>languageLabel(language,en,bn,it);
  const grammar = page==='grammar';
  useEffect(()=>{
    const restore=()=>{
      const params=new URLSearchParams(window.location.hash.split("?")[1]);
      const requested=params.get("chapter");
      const index=requested===null?NaN:Number(requested);
      const valid=Number.isInteger(index)&&index>=0&&index<chapters.length;
      const day=valid||params.has("review")?null:getDay();
      setSelected(day);
      if(valid)setChapter(index);
      else if(day)setChapter(Math.floor((day-1)/15));
      setRound(null);setSession(null);
    };
    restore();window.addEventListener('popstate',restore);
    return ()=>window.removeEventListener('popstate',restore);
  },[page]);
  function open(day:number|null) {
    setSelected(day);setRound(null);setSession(null);
    if(day)setChapter(Math.floor((day-1)/15));
    const url=new URL(window.location.href);
    if(url.hash.startsWith("#path?"))url.hash="#path";
    if(day)url.searchParams.set('day',String(day)); else url.searchParams.delete('day');
    window.history.replaceState(null,'',url);
  }
  useEffect(()=>{
    if(selected||session||!window.location.hash.includes("?review=1"))return;
    document.getElementById("personal-review")?.scrollIntoView({block:"center"});
  },[selected,session]);
  const completed=completedLessons(records);
  const lesson=selected ? lessons[selected-1] : undefined;
  const chapterData=chapters[chapter];
  const profile=grammar?null:adaptiveProfile(records);
  const filtered=lessons.filter(l=>query.trim()
    ? (l.title+' '+l.rule+' '+l.objective).toLowerCase().includes(query.trim().toLowerCase())
    : Math.floor((l.day-1)/15)===chapter);
  function unfinished(key:string){
    const ended=new Set(records.filter(e=>e.kind==='course-round-end'&&e.key===key).map(e=>e.data.round));
    return last(records,e=>e.kind==='course-round'&&e.key===key&&
      typeof e.data.round==='string'&&!ended.has(e.data.round));
  }
  const previous=lesson?unfinished(String(lesson.day)):undefined;
  function openSession(key:string,items:string[],guided=false,resume=true){
    const prior=resume?unfinished(key):undefined;
    const priorItems=readCourseItems(prior?.data.items);
    if(priorItems&&typeof prior?.data.round==='string'){
      setSession({id:prior.data.round,key,items:priorItems,guided:prior.data.guided===true});
      return;
    }
    if(!items.length)return;
    const id=crypto.randomUUID();
    save('course-round',key,{round:id,version:2,items,guided});
    setSession({id,key,items,guided});
  }
  function start(){
    if(!lesson)return;
    const key=String(lesson.day);
    const past=records.filter(e=>e.kind==='course-round-end'&&e.key===key).length;
    if(previous&&typeof previous.data.round==='string'&&!readCourseItems(previous.data.items)){
      setRound(previous.data.round);
      return;
    }
    if(grammar&&!previous){
      const id=crypto.randomUUID();
      save('course-round',key,{round:id});
      setRound(id);
      return;
    }
    const difficulty=lessonDifficulty(profile?.topics??[],lesson.day);
    openSession(key,courseItems(lesson.day,past,difficulty),difficulty==='guided');
  }
  const due=profile?reviewItems(records,Date.now(),profile):[];
  return <div className="course-space"><style>{style}</style>
    {session?<CourseSession key={session.id} round={session} records={records} save={save} onClose={()=>open(null)}
      onRetry={items=>openSession('review',items,true,false)}/>:
    !lesson ? grammar ? <>
      <section className="panel stack">
        <div className="course-head"><div className="stack"><div className="eyebrow">Grammar reference</div>
          <h2>Grammar in context</h2>
          <p className="muted">Find a rule, read it in a sentence and try it yourself.</p></div>
          <span className="chip">{completed.size} / 60 completed</span></div>
        <label className="course-filter">Search grammar<input className="field" type="search" value={query} placeholder="Try “imperfetto”" onChange={e=>setQuery(e.target.value)}/></label>
      </section>
      {!query.trim()&&<div className="course-options" aria-label="Course chapters">{chapters.map((c,i)=><button className="course-option" key={c.level} aria-pressed={chapter===i} onClick={()=>setChapter(i)}>{c.level}</button>)}</div>}
      <section className="panel stack"><div className="stack"><div className="eyebrow">{query.trim()?'Search results':'Days '+(chapter*15+1)+'–'+(chapter*15+15)}</div>
        <h3>{query.trim() ? filtered.length+' matching lessons' : chapterData.title}</h3>{!query.trim()&&<p className="muted">{chapterData.description}</p>}</div>
        {filtered.length?<div className="course-cards">{filtered.map(l=><button className="course-card" aria-label={'Open day '+l.day} key={l.day} onClick={()=>open(l.day)}>
          <small>Day {String(l.day).padStart(2,'0')}{completed.has(l.day)?' · Completed':''}</small><strong>{l.title}</strong><span>{l.rule}</span>
        </button>)}</div>:<p>Try a shorter word or clear the search to browse the chapters.</p>}
      </section>
    </>:<CoursePath records={records} profile={profile!} chapter={chapter} setChapter={setChapter} query={query} setQuery={setQuery}
      open={open} checkpoint={unit=>{
        const key='unit:'+unit;
        openSession(key,unitItems(unit,records.filter(e=>e.kind==='course-round-end'&&e.key===key).length));
      }} review={()=>openSession('review',due,true)} canReview={due.length>0||Boolean(unfinished('review'))}/>:<>
      <div className="course-head"><button className="secondary" onClick={()=>open(null)}>{grammar?'Grammar index':label('All lessons','সব পাঠ','Tutte le lezioni')}</button><span className="chip">{lesson.level} · Day {lesson.day}</span></div>
      <header className="stack"><h2>{lesson.title}</h2><p>{lesson.objective}</p></header>
      {round?<LegacyPractice key={round} lesson={lesson} round={round} records={records} save={save} close={()=>setRound(null)}/>:
      <Overview key={lesson.day} lesson={lesson} prior={lessons[Math.max(0,lesson.day-2)]} start={start} records={records} save={save}
        legacy={previous?!readCourseItems(previous.data.items):grammar} resuming={Boolean(previous)}/>}
    </>}
  </div>;
}
