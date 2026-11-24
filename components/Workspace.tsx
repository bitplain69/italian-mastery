"use client";
import {useEffect,useRef,useState} from 'react';
import {BookOpen, ChevronRight, CircleUserRound, CloudCheck, Compass, House, Layers3, Menu, MessageSquare, MonitorSmartphone, Route, X} from 'lucide-react';
import {groups,pages} from '../lib/navigation';
import {useLearningStore} from '../lib/store';
import {applyTheme,preferences} from '../lib/study';
import {useStudyTime} from '../lib/activity';
import {lessons} from '../data/course';
import Dashboard from './Dashboard';
import Course from './Course';
import Curriculum from './Curriculum';
import GrammarLibrary from './GrammarLibrary';
import {LanguageContext,languageLabel} from './LearningLanguage';
import {languageLabels} from '../lib/learning-language';
import Lexicon from './Lexicon';
import Skills from './Skills';
import Progress from './Progress';
import Account from './Account';
import Focus from './Focus';
import {TeacherContext,type TeachingContext} from "./TeacherContext";
import Tutor from './Tutor';
import Translator from './Translator';

const descriptions:Record<string,string>={
  curriculum:'Practise a communication goal at each level, from first greetings to literary analysis.',
  path:'Follow your 60-day course from first greetings to longer conversations.',
  vocabulary:'Learn the meaning, hear the Italian, then recall it from memory.',
  verbs:'Choose a verb and practice its forms, one person and tense at a time.',
  grammar:'Explore a rule, study the example, and use it in a sentence.',
  speaking:'Practice the conversations you’ll have in Italy.',
  reading:'Read for meaning and build an answer in your own words.',
  school:'Understand what your teacher is asking, then build your answer.',
  exams:'Check your skills and find out what to practise next.',
  placement:'Find a starting point for your Italian studies.',
  reviews:'Revisit words as they come due and set your next review.',
  dictionary:'Keep useful words and expressions close at hand.',
  translator:'Translate between Italian, English and Bangla.',
  tutor:'Get help with translation, school questions, and writing.',
  planner:'Fit practice and breaks into your available study time.',
  progress:'See what you’ve practised and what needs another look.',
  settings:'Manage your study preferences, account, and backups.'
};
const pageNames:Record<string,readonly [string,string]>={
  dashboard:['ড্যাশবোর্ড','Riepilogo'],path:['শেখার পথ','Percorso'],vocabulary:['শব্দভান্ডার','Vocabolario'],
  verbs:['ক্রিয়া অনুশীলন','Laboratorio dei verbi'],grammar:['ব্যাকরণ','Grammatica'],reviews:['ফ্ল্যাশকার্ড রিভিউ','Ripasso delle schede'],
  speaking:['বলা ও শোনা','Parlare e ascoltare'],reading:['পড়া ও লেখা','Leggere e scrivere'],school:['স্কুলের ইতালীয়','Italiano per la scuola'],
  exams:['পরীক্ষা','Centro esami'],tutor:['এআই শিক্ষক','Tutor IA'],planner:['পড়ার পরিকল্পনা','Piano di studio'],
  curriculum:['ভাষার স্তর','Livelli linguistici'],
  translator:['অনুবাদক','Traduttore'],
  progress:['আমার অগ্রগতি','I miei progressi'],dictionary:['নিজের অভিধান','Dizionario personale'],settings:['সেটিংস','Impostazioni'],
  placement:['স্তর যাচাই','Test di livello'],
};
const groupNames:Record<string,readonly [string,string]>={
  'Study space':['পড়ার জায়গা','Spazio di studio'],Practice:['অনুশীলন','Esercizi'],'My notebook':['আমার খাতা','Il mio quaderno'],
};
function route(){const section=window.location.hash.slice(1).split('?')[0];return pages.some(p=>p.id===section)?section:'dashboard';}
export default function Workspace(){
  const store=useLearningStore();
  const [page,setPage]=useState('dashboard');
  const [now,setNow]=useState<Date|null>(null);
  const [offline,setOffline]=useState(false);
  const [linkFailed,setLinkFailed]=useState(false);
  const menu=useRef<HTMLDialogElement>(null);
  const teacher=useRef<HTMLDialogElement>(null);
  const [teacherMounted,setTeacherMounted]=useState(false);
  const [teaching,setTeaching]=useState<TeachingContext>();
  function openTeacher(context?:TeachingContext){
    setTeaching(context);
    setTeacherMounted(true);
    teacher.current?.showModal();
  }
  const mobileShortcuts=[
    {id:'dashboard',names:['Home','হোম','Inizio'],Icon:House},
    {id:'path',names:['Path','পাঠ','Percorso'],Icon:Route},
    {id:'reviews',names:['Review','রিভিউ','Ripasso'],Icon:Layers3},
    {id:'tutor',names:['Tutor','শিক্ষক','Tutor'],Icon:MessageSquare},
  ] as const;
  const main=useRef<HTMLElement>(null);
  useEffect(()=>{
    setPage(route());setNow(new Date());
    if(window.location.hash==="#settings?auth=link-failed"){
      setLinkFailed(true);
      window.history.replaceState(window.history.state,"","#settings");
    }
    const update=()=>{setPage(route());menu.current?.close();teacher.current?.close();window.scrollTo(0,0);main.current?.focus({preventScroll:true});};
    const connection=()=>setOffline(!navigator.onLine);
    window.addEventListener('hashchange',update);window.addEventListener('online',connection);window.addEventListener('offline',connection);connection();
    const interval=setInterval(()=>setNow(new Date()),60000);
    if(process.env.NODE_ENV==='production'&&'serviceWorker' in navigator&&location.protocol!=='file:'){
      navigator.serviceWorker.register('/sw.js').catch(()=>{ /* Browsers that block workers can still study online. */ });
    }
    return ()=>{window.removeEventListener('hashchange',update);window.removeEventListener('online',connection);window.removeEventListener('offline',connection);clearInterval(interval);};
  },[]);
  useEffect(()=>{applyTheme(store.records);const media=matchMedia('(prefers-color-scheme: dark)');const update=()=>applyTheme(store.records);media.addEventListener('change',update);return ()=>media.removeEventListener('change',update);},[store.records]);
  useEffect(()=>{document.title=(pages.find(p=>p.id===page)?.label??'Dashboard')+' · Italian Mastery AI';},[page]);
  useStudyTime(store.save,store.ready&&!['dashboard','settings','planner','progress'].includes(page),store.user);
  const language=preferences(store.records).language;
  const label=(en:string,bn:string,it:string)=>languageLabel(language,en,bn,it);
  const current=pages.find(p=>p.id===page)??pages[0];
  const currentName=label(current.label,...pageNames[current.id]);
  const completed=new Set(store.records.filter(e=>e.kind==='lesson').map(e=>e.key));
  const next=lessons.find(l=>!completed.has(String(l.day)))??lessons[lessons.length-1];
  const props={page,records:store.records,save:store.save};
  const nav=(mobile:boolean)=><>
    <div className="brand-row"><a href="#dashboard" className="brand" aria-label="Italian Mastery AI dashboard" onClick={()=>menu.current?.close()}><span className="brand-symbol"><BookOpen size={24}/></span><span>Italian Mastery <small>AI</small></span></a>{mobile&&<button aria-label="Close navigation" className="icon-only" onClick={()=>menu.current?.close()}><X size={20}/></button>}</div>
    <div className="side-links"><nav aria-label={mobile?'Mobile navigation':'Main navigation'}>{groups.map(group=><div className="nav-group" key={group.title}><div className="nav-group-title">{label(group.title,...groupNames[group.title])}</div>{group.items.map(({id,icon:Icon,label})=><a key={id} href={'#'+id} aria-current={page===id?'page':undefined} className={page===id?'active':''} onClick={()=>menu.current?.close()}><Icon size={19} strokeWidth={1.7}/>{languageLabel(language,label,...pageNames[id])}</a>)}</div>)}</nav></div>
    <div className="profile"><span className="profile-mark"><CircleUserRound size={27}/></span><div><strong>{store.user?'My account':'Local learner'}</strong><small>{store.user?'Cloud account':'On this device'}</small></div><a aria-label="Account settings" href="#settings"><ChevronRight size={17}/></a></div></>;
  return <LanguageContext.Provider value={language}><TeacherContext.Provider value={openTeacher}><div className="workspace">
    <a href="#main-content" className="skip-link" onClick={e=>{e.preventDefault();main.current?.focus();}}>Skip to content</a>
    <aside className="sidebar">{nav(false)}</aside>
    <dialog ref={menu} className="mobile-drawer" aria-label="Navigation" onClick={e=>{if(e.target===menu.current)menu.current.close();}}><div className="drawer-inner">{nav(true)}</div></dialog>
    <div className="workspace-body"><header className="topbar"><div className="crumb"><button aria-label="Open navigation" className="mobile-trigger icon-only" onClick={()=>menu.current?.showModal()}><Menu size={22}/></button><Compass size={18} className="crumb-icon"/><span>{label('Study space','পড়ার জায়গা','Spazio di studio')}</span><ChevronRight size={14}/><strong>{currentName}</strong></div>
      <div className="top-actions"><button className="secondary teacher-launch" type="button" onClick={()=>openTeacher()}><MessageSquare size={18} aria-hidden="true"/><span>AI Teacher</span></button><label className="language-switch"><span className="language-switch-label">{label('Study language','পড়ার ভাষা','Lingua di studio')}</span>{' '}
      <select value={language} disabled={!store.ready} onChange={event=>store.save('setting','language',{value:event.target.value})}>
        {Object.entries(languageLabels).map(([value,name])=><option value={value} key={value}>{name}</option>)}
      </select></label><span className="mode"><span className="mode-dot"/>{offline?'Offline':store.user?'Cloud account':'Local mode'}</span><Focus records={store.records}/></div>
    </header>
    <main id="main-content" ref={main} tabIndex={-1} className={'main-content '+(page==='dashboard'?'home':'inner-page')}>
    {(!store.ready||!now)?<div className="opening panel" role="status"><BookOpen/> {store.status}</div>:<>
      {page!=='dashboard'&&<header className="page-heading"><span className="section-kicker"><i/>{groups.find(g=>g.items.some(i=>i.id===page))?.title??'Assessment'}</span><h1>{currentName}</h1>{(language==='en'||language==='both')&&<p>{descriptions[page]}</p>}</header>}
      {page==='dashboard'?<Dashboard {...props} now={now} lessonTitle={next.title} day={next.day}/>:
      page==='curriculum'?<Curriculum key={store.user??'guest'} {...props}/>:page==='path'?<Course key={page+':'+(store.user??'guest')} {...props}/>:page==='grammar'?<GrammarLibrary {...props}/>:
      ['vocabulary','verbs','reviews','dictionary'].includes(page)?<Lexicon key={page} {...props}/>:
      ['placement','school','speaking','reading','exams'].includes(page)?<Skills key={page} {...props}/>:
      page==='translator'?<Translator key={store.user??'guest'} save={store.save}/>:page==='tutor'?<Tutor key={store.user??'guest'} {...props}/>:<><Progress key={page} {...props} restore={store.importRecords}/>{page==='settings'&&<Account store={store} linkFailed={linkFailed}/>}</>}
    </>}
    {store.ready&&(!/^(saved|synced|up to date|local mode|opening|signed|syncing)/i.test(store.status)||page==='settings')&&<p className="sync-status" role="status">{store.user?<CloudCheck size={15}/>:<MonitorSmartphone size={15}/>} {store.status}</p>}
    </main></div>
    <nav className="bottom-study-nav" aria-label="Study shortcuts">
      {mobileShortcuts.map(({id,names,Icon})=><a href={'#'+id} key={id} aria-current={page===id?'page':undefined}>
        <Icon size={20} aria-hidden="true"/><span>{label(names[0],names[1],names[2])}</span>
      </a>)}
      <button type="button" aria-label="More study tools" onClick={()=>menu.current?.showModal()}>
        <Menu size={20} aria-hidden="true"/><span>{label('More','আরও','Altro')}</span>
      </button>
    </nav>
    <dialog ref={teacher} aria-label="AI Teacher" className="teacher-panel">
      <div className="teacher-panel-top"><strong>AI Teacher</strong><button className="icon-only" type="button" aria-label="Close AI Teacher" onClick={()=>teacher.current?.close()}><X size={22}/></button></div>
      {teacherMounted&&<Tutor compact teaching={teaching} key={store.user??'guest'} {...props}/>}
    </dialog>
    </div></TeacherContext.Provider></LanguageContext.Provider>;
}
