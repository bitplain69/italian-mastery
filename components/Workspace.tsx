"use client";
import {useEffect,useRef,useState} from 'react';
import {BookOpen, ChevronRight, CircleUserRound, CloudCheck, Compass, Menu, MonitorSmartphone, X} from 'lucide-react';
import {groups,pages} from '../lib/navigation';
import {useLearningStore} from '../lib/store';
import {applyTheme} from '../lib/study';
import {useStudyTime} from '../lib/activity';
import {lessons} from '../data/course';
import Dashboard from './Dashboard';
import Course from './Course';
import Lexicon from './Lexicon';
import Skills from './Skills';
import Progress from './Progress';
import Account from './Account';
import Focus from './Focus';
import Tutor from './Tutor';

const descriptions:Record<string,string>={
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
  tutor:'Get help with translation, school questions, and writing.',
  planner:'Fit practice and breaks into your available study time.',
  progress:'See what you’ve practised and what needs another look.',
  settings:'Manage your study preferences, account, and backups.'
};
function route(){const section=window.location.hash.slice(1).split('?')[0];return pages.some(p=>p.id===section)?section:'dashboard';}
export default function Workspace(){
  const store=useLearningStore();
  const [page,setPage]=useState('dashboard');
  const [now,setNow]=useState<Date|null>(null);
  const [offline,setOffline]=useState(false);
  const [linkFailed,setLinkFailed]=useState(false);
  const menu=useRef<HTMLDialogElement>(null);
  const main=useRef<HTMLElement>(null);
  useEffect(()=>{
    setPage(route());setNow(new Date());
    if(window.location.hash==="#settings?auth=link-failed"){
      setLinkFailed(true);
      window.history.replaceState(window.history.state,"","#settings");
    }
    const update=()=>{setPage(route());menu.current?.close();window.scrollTo(0,0);main.current?.focus({preventScroll:true});};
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
  const current=pages.find(p=>p.id===page)??pages[0];
  const completed=new Set(store.records.filter(e=>e.kind==='lesson').map(e=>e.key));
  const next=lessons.find(l=>!completed.has(String(l.day)))??lessons[lessons.length-1];
  const props={page,records:store.records,save:store.save};
  const nav=(mobile:boolean)=><>
    <div className="brand-row"><a href="#dashboard" className="brand" aria-label="Italian Mastery AI dashboard" onClick={()=>menu.current?.close()}><span className="brand-symbol"><BookOpen size={24}/></span><span>Italian Mastery <small>AI</small></span></a>{mobile&&<button aria-label="Close navigation" className="icon-only" onClick={()=>menu.current?.close()}><X size={20}/></button>}</div>
    <div className="side-links"><nav aria-label={mobile?'Mobile navigation':'Main navigation'}>{groups.map(group=><div className="nav-group" key={group.title}><div className="nav-group-title">{group.title}</div>{group.items.map(({id,icon:Icon,label})=><a key={id} href={'#'+id} aria-current={page===id?'page':undefined} className={page===id?'active':''} onClick={()=>menu.current?.close()}><Icon size={19} strokeWidth={1.7}/>{label}</a>)}</div>)}</nav></div>
    <div className="profile"><span className="profile-mark"><CircleUserRound size={27}/></span><div><strong>{store.user?'My account':'Local learner'}</strong><small>{store.user?'Cloud account':'On this device'}</small></div><a aria-label="Account settings" href="#settings"><ChevronRight size={17}/></a></div></>;
  return <div className="workspace">
    <a href="#main-content" className="skip-link" onClick={e=>{e.preventDefault();main.current?.focus();}}>Skip to content</a>
    <aside className="sidebar">{nav(false)}</aside>
    <dialog ref={menu} className="mobile-drawer" aria-label="Navigation" onClick={e=>{if(e.target===menu.current)menu.current.close();}}><div className="drawer-inner">{nav(true)}</div></dialog>
    <div className="workspace-body"><header className="topbar"><div className="crumb"><button aria-label="Open navigation" className="mobile-trigger icon-only" onClick={()=>menu.current?.showModal()}><Menu size={22}/></button><Compass size={18} className="crumb-icon"/><span>Study space</span><ChevronRight size={14}/><strong>{current.label}</strong></div>
      <div className="top-actions"><span className="mode"><span className="mode-dot"/>{offline?'Offline':store.user?'Cloud account':'Local mode'}</span><Focus records={store.records}/></div>
    </header>
    <main id="main-content" ref={main} tabIndex={-1} className={'main-content '+(page==='dashboard'?'home':'inner-page')}>
    {(!store.ready||!now)?<div className="opening panel" role="status"><BookOpen/> {store.status}</div>:<>
      {page!=='dashboard'&&<header className="page-heading"><span className="section-kicker"><i/>{groups.find(g=>g.items.some(i=>i.id===page))?.title??'Assessment'}</span><h1>{current.label}</h1><p>{descriptions[page]}</p></header>}
      {page==='dashboard'?<Dashboard {...props} now={now} lessonTitle={next.title} day={next.day}/>:
      page==='path'||page==='grammar'?<Course key={page} {...props}/>:
      ['vocabulary','verbs','reviews','dictionary'].includes(page)?<Lexicon key={page} {...props}/>:
      ['placement','school','speaking','reading','exams'].includes(page)?<Skills key={page} {...props}/>:
      page==='tutor'?<Tutor {...props}/>:<><Progress key={page} {...props} restore={store.importRecords}/>{page==='settings'&&<Account store={store} linkFailed={linkFailed}/>}</>}
    </>}
    {store.ready&&(!/^(saved|synced|up to date|local mode|opening|signed|syncing)/i.test(store.status)||page==='settings')&&<p className="sync-status" role="status">{store.user?<CloudCheck size={15}/>:<MonitorSmartphone size={15}/>} {store.status}</p>}
    </main></div></div>;
}
