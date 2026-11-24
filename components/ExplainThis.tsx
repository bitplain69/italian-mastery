'use client';

import AskChatGPT from './AskChatGPT';
import {lessons} from '../data/course';
import {academic} from '../data/skills';
import {grammarLibrary} from '../data/grammarLibrary';
import {exerciseFor} from '../lib/course-practice';
import {useState} from 'react';
import {MessageCircleQuestion} from 'lucide-react';
import {explain,explanationActions,type ExplainRef,type ExplanationAction} from '../lib/built-in-tutor';
import {matches} from '../lib/review';
import {languageLabel,useLearningLanguage} from './LearningLanguage';

function chatContext(source:ExplainRef){
  switch(source.kind){
    case "lesson": {
      const lesson=lessons[source.day-1];
      return {question:lesson?.italian??"Help me with this Italian lesson.", context:lesson?.rule};
    }
    case "practice": return {question:exerciseFor(source.id)?.prompt??"Help me understand an Italian exercise."};
    case "grammar": {
      const topic=grammarLibrary.find(item=>item.id===source.id);
      return {question:topic?.title.it??"Explain this Italian grammar topic.",context:topic?.rule.it};
    }
    case "verb": return {question:"How do I use "+source.id+"?",context:source.tense};
    case "word": return {question:"How do I use the Italian expression "+source.id+"?"};
    case "school": return {question:academic[source.index]?.[3]??"Help me understand an Italian school question."};
  }
}

export default function ExplainThis({source,answer}:{source:ExplainRef;answer?:string}){
  const language=useLearningLanguage();
  const label=(en:string,bn:string,it:string)=>languageLabel(language,en,bn,it);
  const [open,setOpen]=useState(false);
  const [action,setAction]=useState<ExplanationAction>('simple');
  const [response,setResponse]=useState('');
  const [checked,setChecked]=useState(false);
  const result=open?explain(source,action,language,answer):null;
  return <div className="explain-box stack">
    <div className="row"><button type="button" className="secondary" aria-expanded={open} onClick={()=>setOpen(!open)}>
      <MessageCircleQuestion size={16} aria-hidden="true"/> {label('Explain this','এটা বুঝিয়ে দাও','Spiega questo')}
    </button><AskChatGPT {...chatContext(source)} answer={answer}/></div>
    {result&&<>
      <label className="stack">{label('Explanation type','ব্যাখ্যার ধরন','Tipo di spiegazione')}
        <select className="field" value={action} onChange={event=>{setAction(event.target.value as ExplanationAction);setResponse('');setChecked(false);}}>
          {explanationActions.map(([id,en,bn,it])=><option key={id} value={id}>{label(en,bn,it)}</option>)}
        </select>
      </label>
      <div className="stack tutor-text" aria-live="polite"><p>{result.feedback}</p>{result.example&&<p>{result.example}</p>}</div>
      {result.quiz&&<form className="stack" onSubmit={event=>{event.preventDefault();setChecked(true);}}>
        <p>{result.quiz.prompt}</p>
        <label className="stack">{label('Your answer','তোমার উত্তর','La tua risposta')}<input className="field" value={response} onChange={event=>{setResponse(event.target.value);setChecked(false);}}/></label>
        <button type="submit" className="btn" disabled={!response.trim()}>{label('Check answer','উত্তর যাচাই করো','Controlla')}</button>
        {checked&&<p role="status">{matches(response,result.quiz.answers)?label('Correct.','সঠিক।','Corretto.'):
          label('Compare with this model','নমুনার সঙ্গে মিলিয়ে দেখো','Confronta con il modello')}{' '}{result.quiz.answers.join(' / ')}</p>}
      </form>}
    </>}
  </div>;
}
