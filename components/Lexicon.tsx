"use client";
import {useEffect,useMemo,useRef,useState} from 'react';
import {Bookmark,Volume2} from 'lucide-react';
import {words,topics,type Word} from '../data/lexicon';
import {verbs,persons,tenses,conjugate,groupOf,type Tense} from '../data/lexiconVerbs';
import {matches,normalized,scheduleReview,type Grade} from '../lib/review';
import type {PageProps,StudyEvent} from '../lib/types';

const lookup=new Map(words.map(word=>[word.it,word]));
const practiceModes=['Italian → English','English → Italian','Listening','Spelling','Matching','Fill the gap','Translate a sentence','Build a sentence'] as const;
type Mode=typeof practiceModes[number];

function requested(name:string) {
  const fragment=window.location.hash.split('?')[1];
  return new URLSearchParams(fragment??window.location.search).get(name);
}

function Audio({text}:{text:string}) {
  const [message,setMessage]=useState('');
  function play() {
    if(!window.speechSynthesis){setMessage('Italian audio is unavailable in this browser.');return;}
    setMessage('');
    speechSynthesis.cancel();
    const utterance=new SpeechSynthesisUtterance(text);
    utterance.lang='it-IT';utterance.rate=.85;
    const voice=speechSynthesis.getVoices().find(voice=>voice.lang.toLowerCase().startsWith('it'));
    if(voice)utterance.voice=voice;
    utterance.onerror=event=>{if(event.error!=='canceled'&&event.error!=='interrupted')setMessage('Italian audio could not play.');};
    speechSynthesis.speak(utterance);
  }
  return <><button className="secondary" type="button" onClick={play}><Volume2 size={17}/> Hear Italian</button>{message&&<span role="status">{message}</span>}</>;
}

function Answer({prompt,expected,onCheck,onNext,choices,build,children,explanation}:{
  prompt:string;expected:string[];onCheck:(answer:string,correct:boolean)=>void;onNext?:()=>void;
  choices?:string[];build?:boolean;children?:React.ReactNode;explanation?:string;
}){
  const [answer,setAnswer]=useState('');
  const [checked,setChecked]=useState<boolean|null>(null);
  const submitted=useRef(false);
  const [built,setBuilt]=useState<number[]>([]);
  const tokens=expected[0].split(/\s+/);
  const order=tokens.map((_,index)=>index).reverse();
  function submit(event:React.FormEvent){
    event.preventDefault();
    if(submitted.current||!answer.trim())return;
    submitted.current=true;
    const correct=matches(answer,expected);
    setChecked(correct);onCheck(answer,correct);
  }
  return <form className="stack" onSubmit={submit}>
    <h3>{prompt}</h3>{children}
    {choices&&<div className="row">{choices.map(choice=><button key={choice} className="secondary" type="button" disabled={checked!==null} aria-pressed={answer===choice} onClick={()=>setAnswer(choice)}>{choice}</button>)}</div>}
    {build&&<div className="row">{order.map(index=><button type="button" className="secondary" key={index} disabled={checked!==null||built.includes(index)} onClick={()=>{const next=[...built,index];setBuilt(next);setAnswer(next.map(value=>tokens[value]).join(' '));}}>{tokens[index]}</button>)}<button className="secondary" type="button" disabled={!built.length||checked!==null} onClick={()=>{setBuilt([]);setAnswer('');}}>Clear</button></div>}
    <label className="stack">Your answer<input className="field" value={answer} onChange={event=>setAnswer(event.target.value)} maxLength={512} disabled={checked!==null}/></label>
    {checked===null?<div><button className="btn" disabled={!answer.trim()}>Check answer</button></div>:<div className="stack" role="status">
      <strong>{checked?'Correct.':'Try this form.'}</strong><p>Model answer: <b>{expected.join(' / ')}</b></p>{explanation&&<p>{explanation}</p>}
      {onNext&&<div><button className="btn" type="button" onClick={onNext}>Next question</button></div>}
    </div>}
  </form>;
}

function question(word:Word,mode:Mode) {
  const bare=word.article?word.it.replace(/^(?:\S+\s+|l’|l')/u,''):word.it;
  const italian=[...new Set([word.it,bare])];
  switch(mode){
    case 'English → Italian':return {prompt:'Translate into Italian: '+word.meanings[0],expected:italian};
    case 'Listening':return {prompt:'Listen, then type what you hear.',expected:italian,audio:true};
    case 'Spelling':return {prompt:'Listen and spell the Italian expression for “'+word.meanings[0]+'”.',expected:[word.it],audio:true};
    case 'Matching':{
      const others=words.filter(entry=>entry.it!==word.it&&!matches(entry.meanings[0],word.meanings)).slice(0,3);
      return {prompt:'Match “'+word.it+'” to its meaning.',expected:word.meanings,choices:[...others.map(entry=>entry.meanings[0]),word.meanings[0]].sort()};
    }
    case 'Fill the gap':{
      const escaped=bare.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
      const gap=word.example.replace(new RegExp(escaped,'iu'),'___');
      return gap===word.example
        ? {prompt:'Ho scritto “___” sul quaderno. Fill in the Italian for “'+word.meanings[0]+'”.',expected:[word.it]}
        : {prompt:gap+' ('+word.english+')',expected:[bare]};
    }
    case 'Translate a sentence':return {prompt:word.example,expected:[word.english]};
    case 'Build a sentence':return {prompt:word.english,expected:[word.example],build:true};
    default:return {prompt:'Translate into English: '+word.it,expected:word.meanings};
  }
}

function Practice({records,save,page}:{records:StudyEvent[];save:PageProps['save'];page:string}) {
  const reviewPage=page==='reviews';
  const [search,setSearch]=useState('');
  const [topic,setTopic]=useState('');
  const [level,setLevel]=useState('');
  const [mode,setMode]=useState<Mode>(practiceModes[0]);
  const [index,setIndex]=useState(0);
  const [sequence,setSequence]=useState(0);
  const [active,setActive]=useState<Word|null>(null);
  const [flash,setFlash]=useState(false);
  const [flashGrade,setFlashGrade]=useState<Grade|null>(null);
  useEffect(()=>{const word=requested('word');if(word)setSearch(word);},[]);
  const latest=useMemo(()=>new Map(records.filter(row=>row.kind==='review').map(row=>[row.key,row])),[records]);
  const options=words.filter(word=>(!topic||word.topic===topic)&&(!level||word.level===level)
    &&(!search||normalized([word.it,...word.meanings].join(' ')).includes(normalized(search)))
    &&(!reviewPage||Date.parse(String(latest.get(word.it)?.data.due))<=Date.now()));
  const word=active??options[index%Math.max(1,options.length)];
  const bookmark=records.filter(row=>row.kind==='bookmark'&&row.key===word?.it).at(-1)?.data.active===true;
  function reset(){setActive(null);setFlashGrade(null);setIndex(0);setSequence(number=>number+1);}
  function next(){setActive(null);setFlashGrade(null);if(!reviewPage)setIndex(number=>number+1);setSequence(number=>number+1);}
  function grade(selected:Word,value:Grade){
    setActive(selected);
    save('review',selected.it,scheduleReview(value,latest.get(selected.it)?.data.repetitions));
  }
  const dueCount=[...latest.values()].filter(row=>Date.parse(String(row.data.due))<=Date.now()).length;
  return <div className="stack">
    <section className="panel stack">
      <div className="row"><span className="chip">{reviewPage?dueCount+' due':words.length+' entries'}</span>
        {!reviewPage&&<label>Search <input className="field" type="search" value={search} onChange={event=>{setSearch(event.target.value);reset();}}/></label>}
        {!reviewPage&&<label>Topic <select value={topic} onChange={event=>{setTopic(event.target.value);reset();}}><option value="">All topics</option>{topics.map(value=><option key={value}>{value}</option>)}</select></label>}
        {!reviewPage&&<label>Level <select value={level} onChange={event=>{setLevel(event.target.value);reset();}}><option value="">All levels</option>{['A1','A2','B1'].map(value=><option key={value}>{value}</option>)}</select></label>}
      </div>
      <label>Practice mode <select value={mode} onChange={event=>{setMode(event.target.value as Mode);reset();}}>{practiceModes.map(value=><option key={value}>{value}</option>)}</select></label>
    </section>
    {!word?<section className="panel stack"><h2>{reviewPage?'You’re caught up':'No matching words'}</h2><p>{reviewPage?'Practise new words to fill your review deck.':'Try a different search or filter.'}</p>{reviewPage&&<a href="#vocabulary">Open vocabulary</a>}</section>:(()=>{
      const exercise=question(word,mode);
      const row=latest.get(word.it);
      const state=!row?'New':Date.parse(String(row.data.due))<=Date.now()?'Due':row.data.grade==='forgotten'?'Forgotten':Number(row.data.repetitions)>=5?'Mastered estimate':'Learning';
      return <section className="panel stack">
        <div className="row"><span className="chip">{state}</span><span className="chip">{word.level} · {word.topic} · {word.priority}</span>
          <button type="button" className="secondary" aria-pressed={bookmark} onClick={()=>save('bookmark',word.it,{italian:word.it,english:word.meanings.join(', '),example:word.example,translation:word.english,active:!bookmark})}><Bookmark size={16}/>{bookmark?'Saved':'Save word'}</button></div>
        <Answer key={sequence+':'+word.it} {...exercise} explanation={mode==='Translate a sentence'?'Compare your translation with the model. A different natural translation may also be valid.':undefined} onNext={next} onCheck={(answer,correct)=>{
          if(mode==='Translate a sentence'&&!correct)return;
          grade(word,correct?'easy':'forgotten');
          save('attempt',word.it,{skill:'Vocabulary',prompt:exercise.prompt,answer,expected:exercise.expected.join(' / '),correct});
        }}>{exercise.audio&&<Audio text={word.it}/>}</Answer>
        <details key={'card:'+sequence+word.it} onToggle={event=>setFlash(event.currentTarget.open)}>
          <summary>Flashcard and word breakdown</summary>
          <div className="stack"><h2 lang="it">{word.it}</h2><p>{word.meanings.join(' · ')} · {word.pos}{word.gender?' · '+word.gender:''}</p>
          {word.stress&&<p>Stress guide: {word.stress}</p>}<div><Audio text={word.it}/></div>
          <p lang="it">{word.example}</p><p>{word.english}</p><p className="muted">Word by word: {word.gloss.join(' / ')}</p>
          {flash&&<div className="row">{(['forgotten','difficult','easy'] as const).map(value=><button key={value} type="button" className="secondary" disabled={flashGrade!==null||active!==null} onClick={()=>{setFlashGrade(value);grade(word,value);}}>{value[0].toUpperCase()+value.slice(1)}</button>)}
          {flashGrade!==null&&<button type="button" className="btn" onClick={next}>Next card</button>}</div>}</div>
        </details>
        {!reviewPage&&<div><button type="button" className="secondary" onClick={next}>Skip word</button></div>}
      </section>;
    })()}
  </div>;
}

function Verbs({records,save}:PageProps){
  const [selected,setSelected]=useState(verbs[0].it);
  const [tense,setTense]=useState<Tense>(tenses[0]);
  const [mode,setMode]=useState('Conjugation');
  const [step,setStep]=useState(0);
  useEffect(()=>{const value=requested('verb');if(value&&verbs.some(verb=>verb.it===value))setSelected(value);},[]);
  const verb=verbs.find(item=>item.it===selected)??verbs[0];
  const person=step%persons.length;
  const form=conjugate(verb,tense,person)[0];
  const exercise=mode==='Infinitive'?{prompt:'Give the infinitive of “'+form+'”.',expected:[verb.it]}
    :mode==='Auxiliary'?{prompt:'Which auxiliary is used for '+verb.it+' in the use shown here?',expected:[verb.auxiliary]}
    :mode==='Person'?{prompt:'Identify the person in “'+persons[person]+' '+form+'”.',expected:persons[person].split('/')}
    :mode==='Number'?{prompt:'Is “'+persons[person]+' '+form+'” singular or plural?',expected:[person<3?'singular':'plural']}
    :mode==='Tense'?{prompt:'Name this tense: '+persons[person]+' '+form,expected:[tense]}
    :mode==='Translate into Italian'?{prompt:verb.english,expected:[verb.example,...(verb.it==='andare'?['Noi andiamo a scuola.']:[])]}
    :mode==='Ending'?{prompt:'Give the infinitive group for '+verb.it+'.',expected:[groupOf(verb.it),groupOf(verb.it).replace(/^-/,'')]}
    :{prompt:'Conjugate '+verb.it+' for '+persons[person]+' in the '+tense+'.',expected:conjugate(verb,tense,person)};
  const count=records.filter(event=>event.kind==='attempt'&&event.data.skill==='Verbs').length;
  return <div className="stack"><section className="panel stack"><div className="row"><span className="chip">{verbs.length} verbs</span><span className="chip">{count} attempts</span></div>
    <div className="row"><label>Verb <select value={selected} onChange={event=>{setSelected(event.target.value);setStep(0);}}>{verbs.map(item=><option key={item.it}>{item.it}</option>)}</select></label>
    <label>Tense <select value={tense} onChange={event=>{setTense(event.target.value as Tense);setStep(0);}}>{tenses.map(value=><option key={value}>{value}</option>)}</select></label></div>
    <h2 lang="it">{verb.it}</h2><p>{verb.meanings.join(' · ')} · {verb.irregular?'Irregular':'Regular'} · {groupOf(verb.it)}</p>
    <p><span lang="it">{verb.example}</span> · {verb.english}</p><p className="muted">Word by word: {verb.gloss.join(' / ')}</p>
    <details><summary>Show conjugation table</summary><table><thead><tr><th>Person</th><th>{tense}</th></tr></thead><tbody>{persons.map((label,index)=><tr key={label}><th scope="row">{label}</th><td>{conjugate(verb,tense,index).join(' / ')}</td></tr>)}</tbody></table><p>Auxiliary in the use shown: {verb.auxiliary}</p></details>
  </section><section className="panel stack"><label>Exercise <select value={mode} onChange={event=>{setMode(event.target.value);setStep(0);}}>{['Conjugation','Infinitive','Tense','Person','Number','Auxiliary','Ending','Translate into Italian'].map(value=><option key={value}>{value}</option>)}</select></label>
    <Answer key={[selected,tense,step,mode].join(':')} {...exercise} explanation={mode==='Translate into Italian'?'Compare with the model example above. Other natural translations may be valid.':undefined} onNext={()=>setStep(value=>value+1)} onCheck={(answer,correct)=>{if(mode!=='Translate into Italian'||correct)save('attempt',verb.it,{skill:'Verbs',prompt:exercise.prompt,answer,expected:exercise.expected.join(' / '),correct});}}/>
  </section></div>;
}

function Dictionary({records,save}:PageProps){
  const [italian,setItalian]=useState('');
  const [english,setEnglish]=useState('');
  const list=[...new Map(records.filter(row=>row.kind==='bookmark').map(row=>[row.key,row])).values()].filter(row=>row.data.active===true);
  return <div className="stack"><section className="panel stack"><h2>Add an entry</h2><form className="stack" onSubmit={event=>{
    event.preventDefault();if(!italian.trim()||!english.trim())return;
    save('bookmark',italian.trim(),{italian:italian.trim(),english:english.trim(),active:true});setItalian('');setEnglish('');
  }}><label className="stack">Italian<input className="field" required maxLength={120} value={italian} onChange={event=>setItalian(event.target.value)}/></label>
  <label className="stack">English<input className="field" required maxLength={240} value={english} onChange={event=>setEnglish(event.target.value)}/></label><div><button className="btn">Add word</button></div></form></section>
  <section className="panel stack"><h2>Saved words</h2>{!list.length&&<p>Bookmark words from Vocabulary or add an entry above.</p>}{list.map(row=><div key={row.key} className="row">
    <strong lang="it">{row.key}</strong><span>{String(row.data.english??'')}</span>
    {lookup.has(row.key)&&<a href={'#vocabulary?word='+encodeURIComponent(row.key)}>Practise</a>}
    <button type="button" className="secondary" aria-label={'Remove '+row.key} onClick={()=>save('bookmark',row.key,{...row.data,active:false})}>Remove</button></div>)}</section></div>;
}

export default function Lexicon(props:PageProps){
  if(props.page==='verbs')return <Verbs {...props}/>;
  if(props.page==='dictionary')return <Dictionary {...props}/>;
  return <Practice {...props}/>;
}
