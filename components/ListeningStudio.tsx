'use client';

import {useState} from 'react';
import {readingPacks} from '../data/workshops';
import {matches} from '../lib/review';
import type {PageProps} from '../lib/types';
import {Guidance,languageLabel,useLearningLanguage} from './LearningLanguage';
import {AudioControl,Draft} from './SkillsPractice';

const dictation=[
  ['La lezione inizia alle nove.','Class starts at nine.','ক্লাস নয়টায় শুরু হয়।'],
  ['Non compro il pane perché ne ho già a casa.','I won’t buy bread because I already have some at home.','বাসায় রুটি আছে বলে আমি রুটি কিনব না।'],
  ['Può ritirare la tessera dopo le quindici.','You can collect the pass after three.','আপনি বিকেল তিনটার পর পাসটি নিতে পারবেন।'],
  ['La prenotazione resta obbligatoria.','Booking is still required.','বুকিং বাধ্যতামূলক থাকে।'],
] as const;
type Mode='listen'|'dictation'|'repeat';

function Activity({mode,index,p}:{mode:Mode;index:number;p:PageProps}){
  const lang=useLearningLanguage();
  const label=(en:string,bn:string,it:string)=>languageLabel(lang,en,bn,it);
  const [played,setPlayed]=useState(false);
  const [shown,setShown]=useState(false);
  const [usedTranscript,setUsedTranscript]=useState(false);
  const [answer,setAnswer]=useState('');
  const [result,setResult]=useState<boolean|null>(null);
  const pack=readingPacks[index];
  const [sentence,en,bn]=dictation[index%dictation.length];
  const isListen=mode==='listen';
  const text=isListen?pack.text:sentence;
  const question=pack.questions[0];
  const expected=isListen?question.answers:[sentence];
  const prompt=isListen?label(question.prompt,question.bn,question.prompt):label('Type what you hear','যা শুনছ লেখো','Scrivi ciò che senti');
  function grade(){
    if(result!==null||!answer.trim())return;
    const correct=matches(answer,expected);
    setResult(correct);
    if(isListen||!usedTranscript)p.save('attempt','workshop:'+mode+':'+pack.id,{
      skill:usedTranscript?'Reading':'Listening',prompt,answer,correct,expected:expected[0],
    });
  }
  return <div className="stack">
    <AudioControl text={text} onPlay={()=>setPlayed(true)}/>
    <button type="button" className="secondary" aria-expanded={shown} onClick={()=>{if(!shown)setUsedTranscript(true);setShown(!shown);}}>{shown?
      label('Hide transcript','লিখিত অংশ লুকাও','Nascondi la trascrizione'):label('Show transcript','লিখিত অংশ দেখো','Mostra la trascrizione')}</button>
    {shown&&<div className="stack"><p lang="it">{text}</p>{result!==null&&<Guidance en={isListen?pack.en:en} bn={isListen?pack.bn:bn}/>}</div>}
    {mode==='repeat'?<Draft p={p} id={'repeat-'+pack.id} skill="Speaking"
      prompt={label('Repeat the sentence, then type or dictate what you said.','বাক্যটি আবার বলো, তারপর যা বলেছ লেখো বা মাইকে বলো।','Ripeti la frase e poi scrivi o detta ciò che hai detto.')}
      model={sentence} criteria={label('Compare the words with the example. Dictation transcribes words. Pronunciation is a self-check.',
        'নমুনার সঙ্গে শব্দগুলো মেলাও। মাইক শুধু কথাকে লেখায় বদলায়। উচ্চারণ নিজে যাচাই করো।',
        'Confronta le parole con il modello. La dettatura trascrive le parole. Valuta tu la pronuncia.')} speak/>:
    <form className="stack" onSubmit={event=>{event.preventDefault();grade();}}>
      <label className="stack">{prompt}<input className="field" value={answer} maxLength={600}
        disabled={result!==null} onChange={e=>setAnswer(e.target.value)} autoComplete="off"/></label>
      {result===null?<button type="submit" className="btn" disabled={(!played&&!shown)||!answer.trim()}>{label('Check answer','উত্তর যাচাই করো','Controlla')}</button>:
        <div role="status">
          <p>{result?label('Correct.','সঠিক।','Corretto.'):label('Compare with the model.','নমুনার সঙ্গে মেলাও।','Confronta con il modello.')} <strong lang="it">{expected[0]}</strong></p>
          {isListen&&<p>{question.explanation}</p>}
        </div>}
      {usedTranscript&&!isListen&&<p className="muted">{label('With the transcript open, this is ungraded reading practice.',
        'লিখিত অংশ খোলা থাকলে এটি নম্বর ছাড়া পড়ার অনুশীলন।','Con la trascrizione aperta, questo esercizio non viene valutato.')}</p>}
    </form>}
  </div>;
}
export default function ListeningStudio(p:PageProps){
  const lang=useLearningLanguage();
  const label=(en:string,bn:string,it:string)=>languageLabel(lang,en,bn,it);
  const [mode,setMode]=useState<Mode>('listen');
  const [index,setIndex]=useState(0);
  return <section className="panel stack">
    <div className="language-controls">
      <label className="stack">{label('Audio practice','শোনার অনুশীলন','Pratica audio')}
        <select value={mode} onChange={event=>setMode(event.target.value as Mode)}>
          <option value="listen">{label('Listening comprehension','শুনে বোঝা','Comprensione orale')}</option>
          <option value="dictation">{label('Dictation','শুনে লেখা','Dettato')}</option>
          <option value="repeat">{label('Repeat after me','শুনে আবার বলো','Ripeti dopo di me')}</option>
        </select>
      </label>
      <label className="stack">{label('Exercise','অনুশীলন','Esercizio')} <select value={index} onChange={event=>setIndex(Number(event.target.value))}>
        {readingPacks.map((pack,i)=><option key={pack.id} value={i}>{pack.level} · {pack.title}</option>)}
      </select></label>
    </div>
    <Activity key={mode+index} mode={mode} index={index} p={p}/>
  </section>;
}
