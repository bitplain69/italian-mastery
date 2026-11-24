"use client";
import VerbAcademy from './VerbAcademy';
import ExplainThis from './ExplainThis';
import {useEffect,useMemo,useRef,useState} from 'react';
import {Bookmark,Volume2} from 'lucide-react';
import {words,topics,type Word} from '../data/lexicon';
import {verbs,persons,tenses,conjugate,gerund,groupOf,verbNotes,type Tense} from '../data/lexiconVerbs';
import {tenseExamples,tenseGuide,tenseItalian} from '../data/verbTenses';
import {Guidance,languageLabel,useLearningLanguage} from './LearningLanguage';
import {matches,normalized,scheduleReview,type Grade} from '../lib/review';
import type {PageProps,StudyEvent} from '../lib/types';

const lookup=new Map(words.map(word=>[word.it,word]));
const practiceModes=['Italian → English','English → Italian','Italian → বাংলা','বাংলা → Italian','Listening','Spelling','Matching','Fill the gap','Translate a sentence','Build a sentence'] as const;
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

export function Answer({prompt,expected,onCheck,onNext,choices,build,children,explanation}:{
  prompt:string;expected:string[];onCheck:(answer:string,correct:boolean)=>void;onNext?:()=>void;
  choices?:string[];build?:boolean;children?:React.ReactNode;explanation?:React.ReactNode;
}){
  const language=useLearningLanguage();
  const label=(en:string,bn:string,it:string)=>languageLabel(language,en,bn,it);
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
    <label className="stack">{label('Your answer','তোমার উত্তর','La tua risposta')}<input className="field" value={answer} onChange={event=>setAnswer(event.target.value)} maxLength={512} disabled={checked!==null}/></label>
    {checked===null?<div><button className="btn" disabled={!answer.trim()}>{label('Check answer','উত্তর যাচাই করো','Controlla')}</button></div>:<div className="stack" role="status">
      <strong>{checked?label('Correct.','সঠিক।','Corretto.'):label('Try this form.','এই রূপটি দেখো।','Prova questa forma.')}</strong><p>{label('Model answer','নমুনা উত্তর','Risposta modello')}: <b>{expected.join(' / ')}</b></p>{typeof explanation==='string'?<p>{explanation}</p>:explanation}
      {onNext&&<div><button className="btn" type="button" onClick={onNext}>{label('Next question','পরের প্রশ্ন','Prossima domanda')}</button></div>}
    </div>}
  </form>;
}

function question(word:Word,mode:Mode) {
  const bare=word.article?word.it.replace(/^(?:\S+\s+|l’|l')/u,''):word.it;
  const italian=[...new Set([word.it,bare])];
  switch(mode){
    case 'Italian → বাংলা':return {prompt:'বাংলায় অর্থ লেখো: '+word.it,expected:word.bangla.meaning.split(/,\s*/)};
    case 'বাংলা → Italian':return {prompt:'ইতালীয় ভাষায় লেখো: '+word.bangla.meaning,expected:italian};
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
  const language=useLearningLanguage();
  const label=(en:string,bn:string,it:string)=>languageLabel(language,en,bn,it);
  const [search,setSearch]=useState('');
  const [topic,setTopic]=useState('');
  const [level,setLevel]=useState('');
  const [priority,setPriority]=useState('');
  const [selectedMode,setMode]=useState<Mode|null>(null);
  const mode=selectedMode??(language==='bn'?'Italian → বাংলা':language==='it'?'Listening':practiceModes[0]);
  const [index,setIndex]=useState(0);
  const [sequence,setSequence]=useState(0);
  const [active,setActive]=useState<Word|null>(null);
  const [flash,setFlash]=useState(false);
  const [flashGrade,setFlashGrade]=useState<Grade|null>(null);
  useEffect(()=>{const word=requested('word');if(word)setSearch(word);},[]);
  const latest=useMemo(()=>new Map(records.filter(row=>row.kind==='review').map(row=>[row.key,row])),[records]);
  const options=words.filter(word=>(!topic||word.topic===topic)&&(!level||word.level===level)
    &&(!priority||word.priority===priority)
    &&(!search||normalized([word.it,...word.meanings,word.bangla.meaning].join(' ')).includes(normalized(search)))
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
        {!reviewPage&&<label>Level <select value={level} onChange={event=>{setLevel(event.target.value);reset();}}><option value="">All levels</option>{['Pre-A1','A1','A2','B1'].map(value=><option key={value}>{value}</option>)}</select></label>}
        {!reviewPage&&<label>Study priority <select value={priority} onChange={event=>{setPriority(event.target.value);reset();}}>
          <option value="">All priorities</option><option value="Core">Core</option><option value="Build">Build</option><option value="Extend">Extend</option>
        </select></label>}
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
        <Answer key={sequence+':'+mode+':'+word.it} {...exercise} explanation={mode==='Translate a sentence'?'Compare your translation with the model. A different natural translation may also be valid.':undefined} onNext={next} onCheck={(answer,correct)=>{
          if(mode==='Translate a sentence'&&!correct)return;
          grade(word,correct?'easy':'forgotten');
          save('attempt',word.it,{skill:'Vocabulary',prompt:exercise.prompt,answer,expected:exercise.expected.join(' / '),correct});
        }}>{exercise.audio&&<Audio text={word.it}/>}</Answer>
        <details key={'card:'+sequence+word.it} onToggle={event=>setFlash(event.currentTarget.open)}>
          <summary>{label('Flashcard and word breakdown','ফ্ল্যাশকার্ড ও শব্দের ব্যাখ্যা','Scheda e analisi delle parole')}</summary>
          <div className="stack"><h2 lang="it">{word.it}</h2><Guidance en={word.meanings.join(' · ')} bn={word.bangla.meaning}/><p>{word.pos}{word.gender?' · '+word.gender:''}</p>
          {word.stress&&<p>Stress guide: {word.stress}</p>}<div><Audio text={word.it}/></div>
          <p lang="it">{word.example}</p><Guidance en={word.english} bn={word.bangla.example}/>
          {language!=='it'&&<details><summary>{label('Word by word (English)','শব্দে শব্দে (ইংরেজি)','Parola per parola')}</summary><p lang="en">{word.gloss.join(' / ')}</p></details>}
          {flash&&<div className="row">{(['forgotten','difficult','easy'] as const).map(value=><button key={value} type="button" className="secondary" disabled={flashGrade!==null||active!==null} onClick={()=>{setFlashGrade(value);grade(word,value);}}>{value[0].toUpperCase()+value.slice(1)}</button>)}
          {flashGrade!==null&&<button type="button" className="btn" onClick={next}>Next card</button>}</div>}</div>
        </details>
        <ExplainThis key={'explain:'+word.it} source={{kind:'word',id:word.it}}/>
        {!reviewPage&&<div><button type="button" className="secondary" onClick={next}>Skip word</button></div>}
      </section>;
    })()}
  </div>;
}

const verbExerciseModes = ['Conjugation','Infinitive','Tense','Person','Number','Auxiliary','Ending','Translate into Italian'];
const pronounBangla=['আমি','তুমি','সে','আমরা','তোমরা','তারা'];

function Verbs({records,save}:PageProps){
  const language=useLearningLanguage();
  const label=(en:string,bn:string,it:string)=>languageLabel(language,en,bn,it);
  const [selected,setSelected]=useState(verbs[0].it);
  const [search,setSearch]=useState('');
  const [tense,setTense]=useState<Tense>('Presente');
  const [comparison,setComparison]=useState<Tense|''>('');
  const [selectedMode,setMode]=useState('Conjugation');
  const mode=language==='it'&&selectedMode==='Translate into Italian'?'Conjugation':selectedMode;
  const [step,setStep]=useState(0);
  useEffect(()=>{const value=requested('verb');if(value&&verbs.some(verb=>verb.it===value))setSelected(value);},[]);
  const verb=verbs.find(item=>item.it===selected)??verbs[0];
  const query=normalized(search);
  const choices=verbs.filter(item=>!query||normalized([item.it,...item.meanings,item.bangla.meaning].join(' ')).includes(query));
  const forms=persons.map((_,index)=>conjugate(verb,tense,index));
  const available=persons.map((_,index)=>index).filter(index=>forms[index].length);
  const person=available[step%available.length]??0;
  const form=forms[person][0];
  const personLabel=(index:number)=>tense==='Imperativo'?(index===2?'Lei':index===5?'Loro':persons[index]):persons[index];
  const [level,title,bnTitle,enRule,bnRule]=tenseGuide[tense];
  const [example,englishExample,banglaExample]=tenseExamples[tense];
  const note=verbNotes[verb.it];
  const attempts=records.filter(event=>event.kind==='attempt'&&event.data.skill==='Verbs');
  const latest=new Map(attempts.filter(event=>event.data.mode==='Conjugation'&&tenses.includes(event.data.tense as Tense)).map(event=>[event.key+':'+event.data.tense+':'+event.data.person,event]));
  const missed=Array.from(latest.values()).filter(event=>event.data.correct===false).sort((a,b)=>b.at.localeCompare(a.at))[0];
  const exercise=mode==='Infinitive'?{prompt:label('Give the infinitive of','এর মূল রূপ লেখো','Scrivi l’infinito di')+' “'+form+'”.',expected:[verb.it]}
    :mode==='Auxiliary'?{prompt:label('Which auxiliary is used here for','এখানে কোন সহায়ক ক্রিয়া বসে?','Quale ausiliare si usa qui per')+' '+verb.it+'?',expected:[verb.auxiliary]}
    :mode==='Person'?{prompt:label('Identify the person','কর্তা চিহ্নিত করো','Indica la persona')+': '+personLabel(person)+' '+form,expected:personLabel(person).split('/')}
    :mode==='Number'?{prompt:label('Singular or plural?','একবচন না বহুবচন?','Singolare o plurale?')+' '+personLabel(person)+' '+form,expected:person<3?['singular','একবচন','singolare']:['plural','বহুবচন','plurale']}
    :mode==='Tense'?{prompt:label('Name this tense','কালের নাম লেখো','Indica il tempo')+': '+personLabel(person)+' '+form,expected:[...new Set([tense,title])]}
    :mode==='Translate into Italian'?{prompt:label(verb.english,verb.bangla.example,verb.english),expected:[verb.example,...(verb.it==='andare'?['Noi andiamo a scuola.']:[])]}
    :mode==='Ending'?{prompt:label('Give the infinitive group for','ক্রিয়ার মূল রূপের শ্রেণি লেখো','Indica il gruppo dell’infinito di')+' '+verb.it+'.',expected:[groupOf(verb.it),groupOf(verb.it).replace(/^-/,'')]}
    :{prompt:label('Conjugate','ক্রিয়ার রূপ লেখো','Coniuga')+' '+verb.it+' · '+personLabel(person)+' · '+title,expected:forms[person]};
  return <div className="stack">
    {verb.it==="andare"&&<VerbAcademy records={records} save={save}/>}
    <section className="panel stack">
      <div className="row"><span className="chip">{verbs.length} {label('verbs','ক্রিয়া','verbi')}</span><span className="chip">{attempts.length} {label('attempts','চেষ্টা','tentativi')}</span></div>
      <div className="language-controls">
        <label className="stack">{label('Find a verb','ক্রিয়া খুঁজুন','Cerca un verbo')}<input className="field" type="search" value={search} onChange={event=>setSearch(event.target.value)}/></label>
        <label className="stack">{label('Verb','ক্রিয়া','Verbo')}<select className="field" value={selected} onChange={event=>{setSelected(event.target.value);setStep(0);}}>
          {(!choices.includes(verb)?[verb,...choices]:choices).map(item=><option key={item.it}>{item.it}</option>)}
        </select></label>
        <label className="stack">{label('Tense','কাল','Tempo')}<select className="field" value={tense} onChange={event=>{setTense(event.target.value as Tense);setStep(0);}}>
          {['A1','A2','B1','B1+'].map(group=><optgroup key={group} label={group}>{tenses.filter(value=>tenseGuide[value][0]===group).map(value=><option value={value} key={value}>{tenseGuide[value][1]}</option>)}</optgroup>)}
        </select></label>
      </div>
      {query&&!choices.length&&<p role="status">{label('No matching verbs.','মিলে যায় এমন ক্রিয়া নেই।','Nessun verbo corrispondente.')}</p>}
      <h2 lang="it">{verb.it}</h2>
      <Guidance en={verb.meanings.join(' · ')} bn={verb.bangla.meaning}/>
      <p>{verb.level&&<span className="chip">{verb.level}</span>} {verb.irregular?label('Irregular','অনিয়মিত','Irregolare'):label('Regular','নিয়মিত','Regolare')}{verb.reflexive?' · '+label('Reflexive','প্রত্যাবর্তী','Riflessivo'):''}</p>
      <p lang="it">{verb.example}</p><Guidance en={verb.english} bn={verb.bangla.example}/>
      <div><Audio text={verb.it}/></div>
      {(note||verb.reflexive)&&<details><summary>{label('How to use this verb','এই ক্রিয়া কীভাবে ব্যবহার করো','Come usare questo verbo')}</summary>
        {note&&<Guidance en={note[0]} bn={note[1]} it={note[2]}/>}
        {verb.reflexive&&<Guidance en="Choose mi, ti, si, ci, vi or si according to the subject. Use essere in compound tenses."
          bn="কর্তা অনুযায়ী mi, ti, si, ci, vi বা si বেছে নাও। যৌগিক কালে essere বসে।"
          it="Scegli mi, ti, si, ci, vi o si in base al soggetto. Nei tempi composti usa essere."/>}
      </details>}
      {language!=='it'&&<details><summary>{label('Word by word (English)','শব্দে শব্দে (ইংরেজি)','Parola per parola')}</summary><p lang="en">{verb.gloss.join(' / ')}</p></details>}
      <details>
        <summary>{label('Show conjugation table','ক্রিয়ার রূপের ছক','Mostra la tabella')}</summary>
        <label className="stack">{label('Compare with','তুলনা করো','Confronta con')} <select className="field" value={comparison} onChange={event=>setComparison(event.target.value as Tense|'')}>
          <option value="">{label('One tense','একটি কাল','Un solo tempo')}</option>
          {tenses.map(value=><option value={value} key={value}>{tenseGuide[value][1]}</option>)}
        </select></label>
        <div className="tense-scroll"><table className="tense-table"><thead><tr>
          <th scope="col">{label('Person','কর্তা','Persona')}</th><th scope="col">{title}</th>{comparison&&<th scope="col">{tenseGuide[comparison][1]}</th>}
        </tr></thead><tbody>{persons.map((name,index)=><tr key={name}>
          <th scope="row"><span lang="it">{name}</span>{(language==='bn'||language==='both')&&<small lang="bn"> {pronounBangla[index]}</small>}</th>
          <td lang="it">{tense==='Imperativo'&&(index===2||index===5)&&forms[index].length>0?personLabel(index)+' ':''}{forms[index].join(' / ')||'—'}</td>
          {comparison&&<td lang="it">{comparison==='Imperativo'&&(index===2||index===5)?(index===2?'Lei ':'Loro '):''}{conjugate(verb,comparison,index).join(' / ')||'—'}</td>}
        </tr>)}</tbody></table></div>
        <p>{label('Auxiliary in this use','এই ব্যবহারে সহায়ক ক্রিয়া','Ausiliare in questo uso')}: <strong lang="it">{verb.auxiliary}</strong></p>
        {verb.auxiliary==='essere'&&<Guidance en="With essere, the participle agrees with the subject. The table shows both gender forms."
          bn="essere থাকলে অতীত রূপ কর্তার লিঙ্গ ও বচনের সঙ্গে মেলে। ছকে দুই লিঙ্গের রূপ আছে।"
          it="Con essere, il participio concorda con il soggetto. La tabella mostra entrambi i generi."/>}
        <p lang="it">Infinito: {verb.it} · Gerundio: {gerund(verb)} · Participio passato: {verb.part}</p>
      </details>
      <ExplainThis key={verb.it+tense} source={{kind:"verb",id:verb.it,tense}}/>
    </section>
    <section className="panel stack">
      <h3>{title} · {level}{(language==='bn'||language==='both')&&<span lang="bn"> · {bnTitle}</span>}</h3>
      <Guidance en={enRule} bn={bnRule} it={tenseItalian[tense]}/>
      <p lang="it">{example}</p>
      <Guidance en={englishExample} bn={banglaExample}/>
      {comparison&&comparison!==tense&&<div className="stack">
        <h3>{tenseGuide[comparison][1]}</h3>
        <Guidance en={tenseGuide[comparison][3]} bn={tenseGuide[comparison][4]} it={tenseItalian[comparison]}/>
        <p lang="it">{tenseExamples[comparison][0]}</p>
        <Guidance en={tenseExamples[comparison][1]} bn={tenseExamples[comparison][2]}/>
      </div>}
    </section>
    <section className="panel stack">
      {missed&&verbs.some(item=>item.it===missed.key)&&<button type="button" className="secondary" onClick={()=>{setSelected(missed.key);setTense(missed.data.tense as Tense);setMode('Conjugation');const target=verbs.find(item=>item.it===missed.key)!; const targetTense=missed.data.tense as Tense; const indices=persons.map((_,i)=>i).filter(i=>conjugate(target,targetTense,i).length); setStep(Math.max(0,indices.indexOf(Number(missed.data.person))));}}>
        {label('Review recent mistake','সাম্প্রতিক ভুল অনুশীলন করো','Ripassa l’ultimo errore')} · {missed.key}
      </button>}
      <label>{label('Exercise','অনুশীলন','Esercizio')} <select value={mode} onChange={event=>{setMode(event.target.value);setStep(0);}}>
        {verbExerciseModes.filter(value=>language!=='it'||value!=='Translate into Italian').map(value=><option key={value}>{value}</option>)}
      </select></label>
      {(!form&&['Conjugation','Tense','Infinitive','Person','Number'].includes(mode))?
        <p>{label('No common command forms for this verb. Choose another tense.','এই ক্রিয়ার প্রচলিত আদেশসূচক রূপ নেই। অন্য কাল বেছে নাও।','Questo verbo non ha forme comuni di comando. Scegli un altro tempo.')}</p>:
      <Answer key={[selected,tense,step,mode].join(':')} {...exercise}
        explanation={mode==='Conjugation'?<Guidance en={enRule} bn={bnRule} it={tenseItalian[tense]}/>:
          mode==='Translate into Italian'?<Guidance en="Compare with the model. Other natural translations may be valid." bn="নমুনা উত্তরের সঙ্গে মিলিয়ে দেখো। অন্য স্বাভাবিক অনুবাদও সঠিক হতে পারে।"/>:undefined}
        onNext={()=>setStep(value=>value+1)} onCheck={(answer,correct)=>{if(mode!=='Translate into Italian'||correct)save('attempt',verb.it,{skill:'Verbs',tense,person,mode,prompt:exercise.prompt,answer,expected:exercise.expected.join(' / '),correct});}}/>}
    </section>
  </div>;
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
    <strong lang="it">{String(row.data.italian??row.key)}</strong><span>{String(row.data.english??'')}</span>
    {typeof row.data.bangla==='string'&&<span lang="bn">{row.data.bangla}</span>}
    {lookup.has(row.key)&&<a href={'#vocabulary?word='+encodeURIComponent(row.key)}>Practise</a>}
    <button type="button" className="secondary" aria-label={'Remove '+String(row.data.italian??row.key)} onClick={()=>save('bookmark',row.key,{...row.data,active:false})}>Remove</button></div>)}</section></div>;
}

export default function Lexicon(props:PageProps){
  if(props.page==='verbs')return <Verbs {...props}/>;
  if(props.page==='dictionary')return <Dictionary {...props}/>;
  return <Practice {...props}/>;
}
