'use client';

import {BookOpen, Check, Clock3, Flag, GraduationCap, RotateCcw, Search, Sparkles, Trophy} from 'lucide-react';
import {chapters, lessons} from '../data/course';
import {courseBangla} from '../data/courseBangla';
import {adaptiveProfile, availableAchievements, completedLessons, passedUnits} from '../lib/course-practice';
import {normalized} from '../lib/review';
import type {StudyEvent} from '../lib/types';
import {languageLabel,useLearningLanguage} from './LearningLanguage';

const stages=[
  ['Greetings, places and classroom words','Daily life and family','Shopping, directions and school'],
  ['Routines and the past','Places, possessions and plans','Reasons, messages and notices'],
  ['Stories, requests and advice','Opinions and everyday problems','School, work and conversation'],
  ['Longer stories and explanations','Announcements, complaints and comparisons','Writing, exams and speaking'],
];
type Props={
  records:StudyEvent[]; profile:ReturnType<typeof adaptiveProfile>;
  chapter:number;setChapter:(chapter:number)=>void;
  query:string;setQuery:(query:string)=>void;
  open:(day:number)=>void;checkpoint:(unit:number)=>void;review:()=>void;canReview:boolean;
};
export default function CoursePath({records,profile,chapter,setChapter,query,setQuery,open,checkpoint,review,canReview}:Props){
  const language=useLearningLanguage();
  const label=(en:string,bn:string,it:string)=>languageLabel(language,en,bn,it);
  const completed=completedLessons(records);
  const passed=passedUnits(records);
  const achievements=availableAchievements(records);
  const next=lessons.find(lesson=>!completed.has(lesson.day));
  const filtered=normalized(query);
  const current=chapters[chapter];
  const unitDays=lessons.slice(chapter*15,chapter*15+15);
  const unitProgress=unitDays.filter(lesson=>completed.has(lesson.day)).length;
  const matches=filtered?lessons.filter(lesson=>normalized([
    lesson.title,lesson.objective,lesson.rule,lesson.italian,courseBangla[lesson.day-1].rule,courseBangla[lesson.day-1].example,
  ].join(' ')).includes(filtered)):[];
  const lastCheckpoint=[...records].reverse().find(record=>record.kind==='course-round-end'&&record.key==='unit:'+(chapter+1));
  function dayButton(lesson:typeof lessons[number]){
    const done=completed.has(lesson.day);
    const recommended=next?.day===lesson.day;
    return <button className={'path-day'+(recommended?' recommended':'')} aria-label={label('Open day '+lesson.day,'দিন '+lesson.day+' খোলো','Apri giorno '+lesson.day)}
      key={lesson.day} type="button" onClick={()=>open(lesson.day)}>
      <span className="path-marker" aria-hidden="true">{done?<Check size={21}/>:recommended?<BookOpen size={19}/>:lesson.day}</span>
      <span className="path-day-copy"><small>{label('Day','দিন','Giorno')} {lesson.day}{done?' · '+label('Completed','সম্পন্ন','Completato'):''}</small>
        <strong>{lesson.title}</strong><span>{lesson.objective}</span></span>
    </button>;
  }
  return <div className="stack">
    <section className="path-hero">
      <div className="stack">
        <p className="path-kicker">{label('Your 60-day course','তোমার ৬০ দিনের কোর্স','Il tuo corso di 60 giorni')}</p>
        <h2>{next?label('Keep moving forward','শেখা চালিয়ে যাও','Continua il percorso'):label('Your path is complete','তোমার শেখার পথ সম্পন্ন','Percorso completato')}</h2>
        {next&&<p>{label('Day','দিন','Giorno')} {next.day} · <strong>{next.title}</strong></p>}
        <div className="row">
          {next&&<button type="button" className="btn path-start" onClick={()=>open(next.day)}>{label('Open next lesson','পরের পাঠ খোলো','Apri la prossima lezione')}</button>}
          <a className="hero-button" href="#curriculum">Explore Pre-A1 to C2</a>
          <span className="path-time"><Clock3 size={16} aria-hidden="true"/> 5–15 {label('min per lesson','মিনিট প্রতি পাঠ','min a lezione')}</span>
        </div>
      </div>
      <div className="path-total">
        <strong>{completed.size}<span> / 60</span></strong>
        <span>{label('lessons completed','পাঠ সম্পন্ন','lezioni completate')}</span>
        <progress value={completed.size} max={60} aria-label="Course progress"/>
      </div>
    </section>
    <div className="path-layout">
      <div className="stack">
        <section className="panel stack path-unit">
          <label className="course-filter"><span><Search size={16} aria-hidden="true"/> {label('Find a lesson','পাঠ খুঁজো','Cerca una lezione')}</span>
            <input className="field" type="search" value={query} onChange={e=>setQuery(e.target.value)}/>
          </label>
          {filtered?<><h3>{matches.length} {label('matching lessons','মিলে যাওয়া পাঠ','lezioni trovate')}</h3>
            {matches.length?<div className="path-days">{matches.map(dayButton)}</div>:<p>{label('Try a different word.','অন্য শব্দ দিয়ে খোঁজো।','Prova un’altra parola.')}</p>}
          </>:<>
            <div className="course-options path-units" aria-label="Course chapters">
              {chapters.map((item,index)=><button type="button" className="course-option" key={item.level} aria-pressed={chapter===index} onClick={()=>setChapter(index)}>{item.level}</button>)}
            </div>
            <div className="course-head"><div><h3>{current.title}</h3><p className="muted">{current.description}</p></div>
              <span className="chip">{unitProgress} / 15</span></div>
            {stages[chapter].map((stage,index)=><section className="path-stage" key={stage}>
              <h4>{stage}</h4><div className="path-days">{unitDays.slice(index*5,index*5+5).map(dayButton)}</div>
            </section>)}
            <div className="path-checkpoint">
              <Flag size={25} aria-hidden="true"/>
              <div className="stack">
                <h3>{label('Unit checkpoint','পর্যায়ের পরীক্ষা','Verifica dell’unità')}</h3>
                <p>{label('Five questions across the unit. Pass with four correct answers.','এই পর্যায়ের পাঁচটি প্রশ্ন। চারটি সঠিক হলে পাস।','Cinque domande sull’unità. Servono quattro risposte corrette.')}</p>
                {lastCheckpoint&&<p>{label('Latest score','শেষ ফল','Ultimo punteggio')} {String(lastCheckpoint.data.score)} / 5{passed.has(chapter+1)?' · '+label('Passed at least once','অন্তত একবার পাস','Superata almeno una volta'):''}</p>}
                <button type="button" className="secondary" onClick={()=>checkpoint(chapter+1)}>{label('Open checkpoint','পর্যায়ের পরীক্ষা খোলো','Apri la verifica')}</button>
              </div>
            </div>
          </>}
        </section>
      </div>
      <aside className="stack path-aside">
        <section id="personal-review" className="panel stack">
          <h3 className="path-icon-title"><RotateCcw size={19} aria-hidden="true"/>{label('Personal review','নিজের রিভিউ','Ripasso personale')}</h3>
          <p>{profile.review.length
            ? label(profile.review.length+' topics due',profile.review.length+'টি বিষয় রিভিউ করতে হবে',profile.review.length+' argomenti da ripassare')
            :label('You’re caught up on scheduled reviews.','নির্ধারিত রিভিউ আপাতত শেষ।','Hai completato i ripassi in programma.')}</p>
          {canReview&&<button type="button" className="btn" onClick={review}>{label('Start personal review','নিজের রিভিউ শুরু করো','Inizia il ripasso personale')}</button>}
        </section>
        <section className="panel stack">
          <h3 className="path-icon-title"><GraduationCap size={20} aria-hidden="true"/>{label('Skill evidence','দক্ষতার অগ্রগতি','Progressi per abilità')}</h3>
          <p className="muted">{label('A topic counts as retained after three correct recalls at least a day apart.','অন্তত এক দিন বিরতি দিয়ে তিনবার সঠিক মনে করতে পারলে একটি বিষয় মনে আছে ধরা হয়।','Un argomento è consolidato dopo tre risposte corrette a distanza di almeno un giorno.')}</p>
          <dl className="path-skills">{profile.skills.map((skill,index)=><div key={skill.skill}>
            <dt>{label(skill.skill,['শব্দভান্ডার','ক্রিয়া','ব্যাকরণ','পড়া','লেখা','শোনা','বলা'][index],['Lessico','Verbi','Grammatica','Lettura','Scrittura','Ascolto','Parlato'][index])}</dt>
            <dd>{skill.practiced?skill.retained+' / '+skill.practiced:'—'}</dd>
          </div>)}</dl>
          <p className="muted">{label('Speaking in these lessons is a self-check.','এই পাঠে বলা নিজেই যাচাই করতে হয়।','In queste lezioni il parlato è un’autovalutazione.')}</p>
        </section>
        <section className="panel stack">
          <h3 className="path-icon-title"><Trophy size={20} aria-hidden="true"/>{label('Achievements','অর্জন','Traguardi')}</h3>
          {achievements.length?<ul className="path-awards">{achievements.map(name=><li key={name}><Sparkles size={15} aria-hidden="true"/>{name}</li>)}</ul>:
            <p className="muted">{label('Complete a lesson to earn your first achievement.','প্রথম অর্জনের জন্য একটি পাঠ সম্পন্ন করো।','Completa una lezione per ottenere il primo traguardo.')}</p>}
        </section>
      </aside>
    </div>
  </div>;
}
