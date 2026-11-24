'use client';
import ChatGPTSettings from './ChatGPTSettings';
import {useEffect, useRef, useState} from 'react';
import type {FormEvent, ChangeEvent} from 'react';
import type {PageProps, StudyEvent} from '../lib/types';
import {clock, plan, preferences, practicePage, skillName, summarize, timeMinutes} from '../lib/study';
import './study-tools.css';

type Props = PageProps & {restore?:(items:unknown)=>number};
const percent = (good:number, total:number) => total ? Math.round(100 * good / total) + '%' : '—';
const duration = (s:number) => !s ? '0 min' : s < 60 ? '<1 min' : Math.floor(s / 60) + ' min';

function StudyForm({records,save}:{records:StudyEvent[];save:PageProps['save']}) {
  const config = preferences(records);
  const [message, setMessage] = useState('');
  const [requested, setRequested] = useState<Partial<typeof config>>({});
  const scheduleSaved = Object.keys(requested).length > 0 &&
    (Object.keys(requested) as (keyof typeof config)[]).every(k=>config[k] === requested[k]);
  function submit(e:FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setRequested({});
    const form = new FormData(e.currentTarget);
    const start = String(form.get('start')), end = String(form.get('end'));
    if (!(timeMinutes(end) > timeMinutes(start))) {
      setMessage('Choose a finish time later than your start time.'); return;
    }
    const changes = {start,end,budget:Number(form.get('budget')),focus:Number(form.get('focus')),break:Number(form.get('break'))};
    try {
      for (const name of Object.keys(changes) as (keyof typeof changes)[]) {
        if (changes[name] !== config[name]) save('setting',name,{value:changes[name]});
      }
      setRequested(changes); setMessage('');
    } catch { setMessage('Could not save the full schedule. Review your settings and try again.'); }
  }
  return <section className="panel stack"><h2>Study schedule</h2>
    <form className="stack" onSubmit={submit} key={JSON.stringify([config.start,config.end,config.budget,config.focus,config.break])}>
      <div className="study-form-grid">
        <label>Start time<input className="field" name="start" type="time" defaultValue={config.start} required/></label>
        <label>Finish time<input className="field" name="end" type="time" defaultValue={config.end} required/></label>
        <label>Daily study budget<select className="field" name="budget" defaultValue={config.budget}>
          {[1,2,4,6].map(h=><option key={h} value={h*60}>{h} {h===1?'hour':'hours'} including breaks</option>)}</select></label>
        <label>Study block (minutes)<input className="field" name="focus" type="number" min="5" max="60" defaultValue={config.focus} required/></label>
        <label>Break (minutes)<input className="field" name="break" type="number" min="1" max="30" defaultValue={config.break} required/></label>
      </div>
      <div><button className="btn" type="submit">Save study schedule</button></div>
    </form>
    {(message || scheduleSaved) && <p role="status">{message || 'Study schedule saved.'}</p>}
  </section>;
}

function Planner({records, save}:PageProps) {
  const blocks = plan(records);
  const total = blocks.reduce((sum,b)=>sum+b.duration,0);
  const study = blocks.filter(b=>!b.break).reduce((sum,b)=>sum+b.duration,0);
  return <div className="stack"><section className="panel stack"><h2>Your study plan</h2>
    <p className="muted">{study} minutes of study · {total-study} minutes of breaks · {clock(blocks[0].start)}–{clock(blocks[0].start+total)}</p>
    <ol className="study-timeline">{blocks.map(block=><li key={block.start} className={block.break ? 'is-break':''}>
      <time>{clock(block.start)}</time><div>{block.page ? <a href={'#'+block.page}>{block.title}</a> : <strong>{block.title}</strong>}
      <p className="muted">{block.description}</p></div><span className="study-duration">{block.duration} min</span>
    </li>)}</ol>
    </section><StudyForm records={records} save={save}/></div>;
}

function RecentActivity({records}:{records:StudyEvent[]}) {
  const summary = summarize(records);
  const recent = summary.days.slice(-7), prior = summary.days.slice(0,7);
  const currentGraded = recent.reduce((n,d)=>n+d.graded,0), previousGraded = prior.reduce((n,d)=>n+d.graded,0);
  const currentCorrect = recent.reduce((n,d)=>n+d.correct,0), previousCorrect = prior.reduce((n,d)=>n+d.correct,0);
  const active = recent.filter(d=>d.seconds>0);
  const max = Math.max(1,...recent.map(d=>d.seconds));
  return <section className="panel stack"><h2>Last seven days</h2>
    {active.length>=2 ? <div className="study-chart" role="img" aria-label={recent.map(d=>d.day+', '+duration(d.seconds)).join('. ')}>{recent.map(d=><div className="study-bar-col" key={d.day} aria-hidden="true">
      <span>{duration(d.seconds)}</span><div className="study-bar-track"><i style={{height: Math.max(0,(d.seconds/max)*100)+'%'}}/></div><span>{d.label}</span>
    </div>)}</div> : <p className="muted">Your study-time chart appears after two active days this week.</p>}
    <p>Scored answers this week: <strong>{currentCorrect} / {currentGraded}</strong>{currentGraded>0 ? ' ('+percent(currentCorrect,currentGraded)+')':''}.</p>
    {previousGraded>0 && currentGraded>0 && <p>Last week you answered {previousCorrect} of {previousGraded} correctly. The change is {Math.round(100*currentCorrect/currentGraded - 100*previousCorrect/previousGraded)} percentage points across the two sets.</p>}
  </section>;
}

function Analytics({records}:PageProps) {
  const s = summarize(records);
  const [limit,setLimit]=useState(8);
  const reflections=records.filter(e=>e.kind==='reflection');
  const exams=records.filter(e=>['exam','placement'].includes(e.kind) && typeof e.data.total==='number').slice(-5).reverse();
  const values = [
    ['Active study',duration(s.seconds)],['Lessons completed',String(s.lessons)],['Words reviewed',String(s.words)],
    ['Recalled after a day',String(s.retained)],['Review accuracy',percent(s.correctReviews,s.reviewed)],['Words due now',String(s.due)]
  ];
  return <div className="stack">
    <div className="study-metrics">{values.map(([label,v])=><article className="panel study-metric" key={label}><span className="muted">{label}</span><strong>{v}</strong></article>)}</div>
    <p className="muted">“Recalled after a day” counts words recalled at least 24 hours after a previous review. A later miss removes the word from that count.</p>
    <RecentActivity records={records}/>
    <section className="panel stack"><h2>Accuracy by skill</h2>{!s.skills.length ? <p>Complete a scored exercise to see your first result.</p> :
      <ul className="study-skill-list">{s.skills.map(skill=><li key={skill.name}><div className="row"><strong>{skill.name}</strong><span>{skill.correct} / {skill.total} · {percent(skill.correct,skill.total)}</span></div>
        <progress max={skill.total} value={skill.correct} aria-label={skill.name+' correct answers'}/></li>)}</ul>}</section>
    <section className="panel stack"><h2>Mistake notebook</h2>{!s.mistakes.length ? <p>Your next missed exercise will appear here with its correction.</p> :
      <><ol className="study-mistakes">{s.mistakes.slice(0,limit).map(m=><li key={m.key}><div className="row"><span className="chip">{m.skill}</span><span className="muted">{m.count} {m.count===1?'miss':'misses'}{m.recovered ? ' · later answered correctly' : ''}</span></div>
        <strong>{m.prompt}</strong>{m.answer && <p>Your last missed answer: {m.answer}</p>}{m.expected && <p>Reference answer: {m.expected}</p>}
        <a href={'#'+practicePage(m.skill)}>Practise this skill</a></li>)}</ol>
        {s.mistakes.length>limit && <button type="button" className="btn secondary" onClick={()=>setLimit(limit+8)}>Show more mistakes</button>}</>}</section>
    <section className="panel stack"><h2>Assessment history</h2>{!exams.length ? <p>Take a test in the <a href="#exams">exam center</a> to record a result.</p> :
      <ul className="study-skill-list">{exams.map(e=><li className="row" key={e.id}><strong>{skillName(e.kind==='placement'?'placement':e.data.type || e.key)}</strong><span>{String(e.data.correct ?? 0)} / {String(e.data.total)} · {new Date(e.at).toLocaleDateString()}</span></li>)}</ul>}</section>
    <section className="panel stack"><h2>Self-assessed practice</h2>
      {reflections.length ? <ul className="study-skill-list">{reflections.slice(-6).reverse().map(e=><li key={e.id}><strong>{skillName(e.data.skill)}</strong> · {String(e.data.rating || 'Reviewed')}<p>{String(e.data.prompt || '')}</p></li>)}</ul> :
      <p>Use the writing, speaking, or school rubric to record a reflection. You can review it here separately from scored answers.</p>}
    </section>
  </div>;
}

function download(records: StudyEvent[]) {
  const json = JSON.stringify({format:'italian-mastery-backup',version:1,createdAt:new Date().toISOString(),records},null,2);
  const url = URL.createObjectURL(new Blob([json],{type:'application/json'}));
  const a = document.createElement('a');
  a.href = url; a.download = 'italian-mastery-backup-'+ new Date().toISOString().slice(0,10)+'.json';
  document.body.append(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
}

function Settings({records,save,restore}:Props) {
  const config = preferences(records);
  const [message,setMessage]=useState('');
  const [themeNotice,setThemeNotice]=useState('');
  const mounted = useRef(true);
  useEffect(()=>{mounted.current=true;return ()=>{mounted.current=false;};},[]);
  async function readBackup(event:ChangeEvent<HTMLInputElement>) {
    const f = event.target.files?.[0];
    event.target.value='';
    if (!f || !restore) return;
    setMessage('');
    try {
      if (f.size>10*1024*1024) throw Error('Choose a backup smaller than 10 MB.');
      const value:unknown = JSON.parse(await f.text());
      if (!value || typeof value!=='object' || !('format' in value) || value.format!=='italian-mastery-backup' ||
        !('version' in value) || value.version!==1 || !('records' in value) || !Array.isArray(value.records)) throw Error('Choose an Italian Mastery backup in the supported format.');
      if (!mounted.current) return;
      const count = restore(value.records);
      setMessage(count===0 ? 'Your saved data already includes every record from this backup.' : count+' saved '+(count===1?'record':'records')+' restored.');
    } catch (err) {if (mounted.current) setMessage(err instanceof SyntaxError?'This file is not a valid JSON backup.':err instanceof Error?err.message:'Could not restore this backup.');}
  }
  return <div className="stack">
    <section className="panel stack"><h2>Appearance</h2>
      <label className="study-control">Theme<select className="field" value={config.theme} onChange={e=>{
        try { save('setting','theme',{value:e.target.value});setThemeNotice(e.target.value); } catch { setThemeNotice('Could not save your theme.'); }
      }}><option value="light">Light</option><option value="dark">Dark</option><option value="system">System</option></select></label>
      {themeNotice && (themeNotice===config.theme || themeNotice.startsWith('Could not')) && <p role="status">{themeNotice===config.theme ? 'Theme saved.' : themeNotice}</p>}
    </section>
    <StudyForm records={records} save={save}/>
    <ChatGPTSettings/>
    <section className="panel stack"><h2>Back up your learning</h2><p>Your backup includes this profile’s activity, dictionary, notes and settings. Keep the file somewhere private. Restoring a backup adds missing records to your current profile.</p>
      <div><button type="button" className="btn secondary" onClick={()=>{try{download(records);setMessage('Backup download requested.');}catch{setMessage('The browser could not start the download.');}}}>Download backup</button></div>
      {restore && <label className="study-control">Restore a backup<input className="field" type="file" accept="application/json,.json" onChange={readBackup}/></label>}
      {message && <p role="status">{message}</p>}
    </section>
  </div>;
}

export default function Progress(props:Props) {
  if (props.page === 'planner') return <Planner {...props}/>;
  if (props.page === 'settings') return <Settings {...props}/>;
  return <Analytics {...props}/>;
}
