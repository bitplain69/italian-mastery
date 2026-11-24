"use client";
import {useState} from 'react';
import {AudioLines, Bookmark, BookOpen, CalendarDays, Check, ChevronRight, Clock3, Compass, Layers3, MapPin, Sprout, Sun, Volume2} from 'lucide-react';
import type {PageProps} from '../lib/types';
import {dailyWords} from '../data/dailyWords';
import {practiceTiles} from '../lib/navigation';
type Props=PageProps&{now:Date;lessonTitle:string;day:number};
export default function Dashboard({records,save,now,lessonTitle,day}:Props){
  const lessons=new Set(records.filter(e=>e.kind==='lesson').map(e=>e.key));
  const lastPlacement=records.filter(e=>e.kind==='placement').at(-1);
  const today=now.toLocaleDateString();
  const studySeconds=records.filter(e=>e.kind==='study'&&new Date(e.at).toLocaleDateString()===today).reduce((n,e)=>n+(Number(e.data.seconds)||0),0);
  const reviewed=new Map(records.filter(e=>e.kind==='review').map(e=>[e.key,e]));
  const due=[...reviewed.values()].filter(r=>new Date(String(r.data.due)).valueOf()<=now.valueOf()).length;
  const [word,english,pos,example,translation,pron]=dailyWords[Math.floor(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000)%dailyWords.length];
  const saved=records.filter(e=>e.kind==='bookmark'&&e.key===word).at(-1)?.data.active===true;
  const [audioMessage,setAudioMessage]=useState('');
  function listen(){
    if(!('speechSynthesis' in window)){setAudioMessage('Pronunciation guide: '+pron);return;}
    window.speechSynthesis.cancel();
    const speech=new SpeechSynthesisUtterance(word);speech.lang='it-IT';speech.rate=.85;
    const voice=window.speechSynthesis.getVoices().find(v=>v.lang.startsWith('it'));
    if(voice)speech.voice=voice;
    speech.onerror=()=>setAudioMessage('Pronunciation guide: '+pron);
    window.speechSynthesis.speak(speech);
  }
  return <div className="dashboard">
    <header className="welcome"><div className="date-line"><Sun size={18}/>{now.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'})}</div>
      <h1 lang="it">Buongiorno<span className="salute">!</span></h1>
      <p>Ready for a little Italian? Here’s your study plan for today.</p></header>
    <div className="dash-columns"><div className="dash-main">
      <section className="lesson-hero">
        <div className="hero-photo" role="img" aria-label="Colorful houses above the sea in Manarola, Italy"/>
        <div className="hero-shade"/>
        <div className="hero-content"><span className="hero-kicker"><span className="kicker-line"/> YOUR LEARNING PATH</span>
          <div className="hero-meta">Day {String(day).padStart(2,'0')} <i/> {day<=15?'A1 foundations':day<=30?'A2 foundations':day<=45?'A2 consolidation':'Toward B1'}</div>
          <h2>{day===1?'Your first Italian conversation':lessonTitle}</h2>
          <a href="#path" className="hero-button"><BookOpen size={17}/>{lessons.size?'Continue learning':'Start lesson'}</a>
        </div><span className="photo-credit"><MapPin size={13}/> Manarola, Italia</span>
      </section>
      <section className="learn-launch panel stack">
        <div className="course-head"><div><h2>Choose your level</h2><p>From first greetings to literary analysis.</p></div>
        <span className="study-emblem"><Compass size={23} aria-hidden="true"/></span></div>
        <div className="row"><a className="btn" href="#curriculum">Explore Pre-A1 to C2 <ChevronRight size={17}/></a>
          <a className="secondary" href="#practice">Practice hub</a></div>
      </section>
      <div className="quick-study row">
        <a href="#tutor?voice=1" className="btn"><AudioLines size={19}/> Talk to the Italian tutor</a>
        <a href="#translator" className="secondary">Translate a sentence <ChevronRight size={16}/></a>
      </div>
      <section className="studio"><div className="section-heading"><div><span className="section-kicker"><i/> PRACTICE</span><h2>Practice studio</h2></div></div>
        <div className="tile-grid">{practiceTiles.map(({id,icon:Icon,label,description,style})=><a href={'#'+id} className={'practice-tile '+style} key={id}>
          <span className="tile-mark"><Icon size={27} strokeWidth={1.65}/></span><div><h3>{label}</h3><p>{description}</p></div><ChevronRight className="tile-chevron" size={18}/></a>)}</div>
      </section>
      <section className="week-summary panel"><div className="section-heading"><h2>Study snapshot</h2><a href="#progress" className="small-link">My progress <ChevronRight size={15}/></a></div>
        <div className="stat-row">{[[BookOpen,lessons.size,'Lessons completed'],[Layers3,reviewed.size,'Words reviewed'],[Clock3,Math.floor(studySeconds/60),'Minutes today']].map(([I,n,label])=>{const Icon=I as typeof BookOpen;return <div key={String(label)}><span><Icon size={16}/>{String(n)}</span><small>{String(label)}</small></div>;})}</div>
      </section>
    </div><aside className="dash-rail">
      <section className="word-card"><div className="word-label"><span><Sprout size={17}/> WORD OF THE DAY</span><button type="button" className={'bookmark '+(saved?'on':'')} aria-label={saved?'Remove daily word from dictionary':'Save daily word to dictionary'} aria-pressed={saved} onClick={()=>save('bookmark',word,{italian:word,english,example,translation,active:!saved})}><Bookmark size={18} fill={saved?'currentColor':'none'}/></button></div>
        <div className="word-main"><h2 lang="it">{word}</h2><button className="sound" aria-label={'Hear '+word} onClick={listen}><Volume2 size={18}/></button></div>
        <p className="word-meaning">{english} <span>· {pos}</span></p><div className="word-example"><p lang="it">“{example}”</p><span>{translation}</span></div>
        {audioMessage&&<small role="status">{audioMessage}</small>}
      </section>
      <section className="plan-card panel"><div className="plan-head"><div className="section-kicker"><i/> DAILY ROUTINE</div><h2>Today’s plan</h2></div>
        <div className="plan-steps">
          <a href="#reviews"><span className="step-icon sage"><Layers3 size={18}/></span><div><strong>Flashcard review</strong><small>{due?due+' due for review':'Build your review deck'}</small></div><ChevronRight size={15}/></a>
          <a href="#path"><span className="step-icon apricot"><BookOpen size={18}/></span><div><strong>Daily lesson</strong><small>Day {day} · {lessonTitle}</small></div><ChevronRight size={15}/></a>
          <a href="#speaking"><span className="step-icon lilac"><AudioLines size={18}/></span><div><strong>Conversation practice</strong><small>Listen and respond</small></div><ChevronRight size={15}/></a>
        </div><a className="plan-footer" href="#planner"><CalendarDays size={15}/> Open study planner <ChevronRight size={15}/></a>
      </section>
      {!lastPlacement?<section className="placement-card"><Compass size={24}/><div><h3>Find your starting level</h3><p>Try a short placement test, or begin with the basics.</p><a href="#placement">Take placement test</a><button onClick={()=>save('placement','initial',{level:'Pre-A1',weaknesses:[],skipped:true})}>Start at Pre-A1</button></div></section>:<a href="#placement" className="placed-note"><Check size={16}/> Starting level · {String(lastPlacement.data.level)} <ChevronRight size={14}/></a>}
    </aside></div></div>;
}
