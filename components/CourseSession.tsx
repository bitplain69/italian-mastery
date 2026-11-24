'use client';

import {Trophy} from 'lucide-react';
import ExplainThis from './ExplainThis';
import {useRef,useState} from 'react';
import {AudioControl} from './SkillsPractice';
import {Guidance,languageLabel,useLearningLanguage} from './LearningLanguage';
import {courseOutcome,exerciseFor,gradeExercise,listeningFallback,vocabularyOptions,type CourseExercise} from '../lib/course-practice';
import type {PageProps} from '../lib/types';

export type CourseRound={
  id:string; key:string; items:string[]; guided?:boolean;
};
type Result={answer:string;correct:boolean;objective:boolean;assisted?:boolean;transcript?:boolean;expected?:string};
const captions:Record<CourseExercise['kind'],[string,string,string]>={
  build:['Build the Italian sentence','ইতালীয় বাক্যটি গঠন করো','Costruisci la frase'],
  gap:['Fill the gap','খালি জায়গা পূরণ করো','Completa la frase'],
  choice:['Choose the best answer','সঠিক উত্তর বেছে নাও','Scegli la risposta'],
  translate:['Recall the Italian word','ইতালীয় শব্দটি মনে করো','Ricorda la parola italiana'],
  listen:['Listen and type','শুনে লেখো','Ascolta e scrivi'],
  speak:['Say it aloud','মুখে বলো','Dillo ad alta voce'],
  match:['Match the words','শব্দগুলো মিলাও','Abbina le parole'],
  flashcard:['Recall a flashcard','ফ্ল্যাশকার্ড মনে করো','Ripassa una scheda'],
  verb:['Conjugate the verb','ক্রিয়ার রূপ লেখো','Coniuga il verbo'],
};

function shuffled<T,>(items:readonly T[],seed:string){
  const result=[...items];
  let entropy=2166136261;
  for(const c of seed)entropy=Math.imul(entropy^c.charCodeAt(0),16777619);
  for(let i=result.length-1;i>0;i--){
    entropy=(Math.imul(1664525,entropy)+1013904223)>>>0;
    const j=entropy%(i+1);
    [result[i],result[j]]=[result[j],result[i]];
  }
  if(result.length>1&&result.every((item,i)=>item===items[i]))result.reverse();
  return result;
}

function Step({item,seed,guided,stored,submit,next,final,checkpoint}:{
  item:CourseExercise;seed:string;guided:boolean;stored?:Result;
  submit:(result:Result)=>void;next:()=>void;final:boolean;checkpoint:boolean;
}){
  const mode=useLearningLanguage();
  const label=(en:string,bn:string,it:string)=>languageLabel(mode,en,bn,it);
  const [answer,setAnswer]=useState('');
  const [picked,setPicked]=useState<number[]>([]);
  const [paired,setPaired]=useState<Record<string,string>>({});
  const [hint,setHint]=useState(false);
  const [transcript,setTranscript]=useState(false);
  const [played,setPlayed]=useState(false);
  const usedHint=useRef(false);
  const submitted=useRef(false);
  const vocab=vocabularyOptions(item,mode);
  const fallback=transcript||stored?.transcript?listeningFallback(item,mode):[];
  const expected=fallback.length?fallback.slice(0,1):item.kind==='flashcard'?vocab.slice(0,1):item.expected;
  const choices=fallback.length?fallback:item.kind==='flashcard'?vocab:item.choices;
  const words=item.expected[0].split(/\s+/);
  const order=shuffled(words.map((_,i)=>i),seed+'words');
  const pairLabel=(pair:NonNullable<CourseExercise['pairs']>[number])=>mode==='bn'?pair.bn:mode==='both'?pair.en+' · '+pair.bn:pair.en;
  const showingClue=item.kind==='build'||item.kind==='translate'||item.kind==='speak'||hint;
  const clue=item.clue;
  function check(value:string){
    if(submitted.current||stored||!value.trim())return;
    submitted.current=true;
    const matching=item.pairs?.every(pair=>paired[pair.it]===pair.it);
    submit({answer:value,correct:matching??gradeExercise(value,expected),objective:true,assisted:usedHint.current,transcript,expected:expected.join(' / ')});
  }
  return <div className="stack">
    <h3>{label(...captions[item.kind])}</h3>
    {guided&&!stored&&(item.kind==='gap'||item.kind==='verb')&&<p className="muted">{label(
      'Try it once from memory, then use the hint if you get stuck.',
      'একবার মনে করে চেষ্টা করো। আটকে গেলে ইঙ্গিত দেখো।',
      'Prova a memoria, poi usa l’indizio se ti serve.')}</p>}
    {item.prompt&&(item.kind!=='flashcard'||mode!=='it')&&<p className="practice-prompt" lang={item.kind==='choice'?'en':'it'}>{item.prompt}</p>}
    {showingClue&&clue&&<Guidance en={clue.en} bn={clue.bn} it={clue.it??(item.kind==='build'||item.kind==='speak'?'Ricorda il modello della lezione.':undefined)}/>}
    {item.kind==='flashcard'&&mode==='it'&&<p lang="it">{clue?.it}</p>}
    {item.kind==='listen'&&(!stored||stored.transcript)&&<>
      {!stored&&!transcript&&item.audio&&<AudioControl text={item.audio} onPlay={()=>setPlayed(true)}/>}
      {!stored&&!transcript&&<button type="button" className="secondary" onClick={()=>setTranscript(true)}>{label('Show transcript for reading practice','পড়ার জন্য লিখিত বাক্য দেখো','Mostra la trascrizione')}</button>}
      {(transcript||stored?.transcript)&&<>
        <p lang="it">{item.audio}</p>
        {!stored&&<p>{label('Choose the meaning of the sentence.','বাক্যটির অর্থ বেছে নাও।','Scegli il significato della frase.')}</p>}
      </>}
    </>}
    {item.kind==='speak'&&(!stored?<div className="stack">
      <p>{label('Say the sentence before revealing the model.','নমুনা দেখার আগে বাক্যটি মুখে বলো।','Di’ la frase prima di vedere il modello.')}</p>
      {!transcript?<button type="button" className="secondary" onClick={()=>setTranscript(true)}>{label('Reveal speaking model','কথার নমুনা দেখো','Mostra il modello')}</button>:<>
        <p className="practice-prompt" lang="it">{item.expected[0]}</p>
        {item.audio&&<AudioControl text={item.audio}/>}
        <p>{label('Compare the words you said with the model.','যা বলেছ, নমুনার সঙ্গে মিলিয়ে দেখো।','Confronta ciò che hai detto con il modello.')}</p>
        <div className="row">
          <button type="button" className="btn" onClick={()=>submit({answer:'said',correct:true,objective:false})}>{label('I said it','আমি বলতে পেরেছি','L’ho detto')}</button>
          <button type="button" className="secondary" onClick={()=>submit({answer:'repeat',correct:false,objective:false})}>{label('I need more practice','আরও অনুশীলন দরকার','Devo esercitarmi ancora')}</button>
        </div>
      </>}
    </div>:null)}
    {!stored&&item.kind==='build'&&<>
      <div className="course-bank answer" aria-label="Your sentence">
        {picked.length?picked.map(i=><button type="button" lang="it" key={i} className="course-token" aria-label={'Remove '+words[i]} onClick={()=>setPicked(values=>values.filter(value=>value!==i))}>{words[i]}</button>):
          <span className="muted">{label('Tap the words in sentence order.','বাক্যের ক্রমে শব্দগুলো চাপো।','Tocca le parole nell’ordine giusto.')}</span>}
      </div>
      <div className="course-bank">{order.map(i=><button type="button" lang="it" className="course-token" key={i} disabled={picked.includes(i)} onClick={()=>setPicked(values=>[...values,i])}>{words[i]}</button>)}</div>
      <button type="button" className="btn" disabled={picked.length!==words.length} onClick={()=>check(picked.map(i=>words[i]).join(' '))}>{label('Check sentence','বাক্য যাচাই করো','Controlla la frase')}</button>
    </>}
    {!stored&&item.pairs&&<>
      <p>{label('Choose the Italian word for each meaning.','প্রতিটি অর্থের জন্য ইতালীয় শব্দ বেছে নাও।','Scegli l’italiano per ciascun significato.')}</p>
      {mode==='it'&&<p lang="en">English meanings are shown for this translation exercise.</p>}
      <div className="match-rows">{shuffled(item.pairs,seed+'rows').map(pair=><label key={pair.it} className="match-row">
        <span>{pairLabel(pair)}</span>
        <select value={paired[pair.it]??''} onChange={event=>setPaired(values=>({...values,[pair.it]:event.target.value}))}>
          <option value="">{label('Choose','বেছে নাও','Scegli')}</option>
          {shuffled(item.pairs!,seed+pair.it).map(choice=><option key={choice.it} value={choice.it} disabled={paired[pair.it]!==choice.it&&Object.values(paired).includes(choice.it)}>{choice.it}</option>)}
        </select>
      </label>)}</div>
      <button type="button" className="btn" disabled={item.pairs.some(pair=>!paired[pair.it])} onClick={()=>check(item.pairs!.map(pair=>paired[pair.it]).join(' / '))}>{label('Check matches','মিল যাচাই করো','Controlla gli abbinamenti')}</button>
    </>}
    {!stored&&choices&&<div className="course-choices">
      {shuffled(choices,seed).map(choice=><button type="button" key={choice} className="course-option" onClick={()=>check(choice)}>{choice}</button>)}
    </div>}
    {!stored&&!choices&&!item.pairs&&['gap','translate','listen','verb'].includes(item.kind)&&<form className="stack" onSubmit={event=>{event.preventDefault();check(answer);}}>
      <label className="stack">{item.kind==='gap'?label('Missing Italian','বাদ পড়া ইতালীয় শব্দ','Parola mancante'):label('Your Italian answer','তোমার ইতালীয় উত্তর','La tua risposta in italiano')}
        <input className="field" lang="it" maxLength={500} autoComplete="off" autoCapitalize="off" value={answer} onChange={event=>setAnswer(event.target.value)}/>
      </label>
      {!checkpoint&&item.kind!=='listen'&&<button type="button" className="secondary" onClick={()=>{usedHint.current=true;setHint(!hint);}}>
        {hint?label('Hide hint','ইঙ্গিত লুকাও','Nascondi l’indizio'):label('Show a hint','ইঙ্গিত দেখো','Mostra un indizio')}</button>}
      {hint&&item.kind!=='listen'&&<p>{label('Starts with','শুরু হয়','Inizia con')} <strong lang="it">{Array.from(expected[0])[0]}</strong></p>}
      <button type="submit" className="btn" disabled={!answer.trim()||(item.kind==='listen'&&!played)}>{label('Check answer','উত্তর যাচাই করো','Controlla')}</button>
    </form>}
    {stored&&<div className="stack">
      <div className="course-feedback" role="status">
        <strong>{!stored.objective?label('Speaking practice recorded','মুখে বলার অনুশীলন সংরক্ষিত','Pratica orale registrata'):
          stored.correct?label('Correct.','সঠিক।','Corretto.'):label('Review the model.','নমুনা উত্তরটি দেখো।','Rivedi il modello.')}</strong>
        {item.pairs?<ul>{item.pairs.map(pair=><li key={pair.it}><strong lang="it">{pair.it}</strong> · {pairLabel(pair)}</li>)}</ul>:
          <p className="practice-prompt">{expected.join(' / ')}{item.kind==='flashcard'&&item.prompt&&mode!=='it'?' · '+item.prompt:''}</p>}
        {item.detail&&<Guidance en={item.detail.en} bn={item.detail.bn} it={item.detail.it}/>}
      </div>
<ExplainThis source={{kind:"practice",id:item.id}} answer={stored.objective?stored.answer:undefined}/>
            <button type="button" className="btn" onClick={next}>{final?label('Finish session','সেশন শেষ করো','Termina la sessione'):label('Continue','চালিয়ে যাও','Continua')}</button>
    </div>}
  </div>;
}

export default function CourseSession({round,records,save,onClose,onRetry}:Pick<PageProps,'records'|'save'>&{
  round:CourseRound;onClose:()=>void;onRetry:(items:string[])=>void;
}){
  const mode=useLearningLanguage();
  const label=(en:string,bn:string,it:string)=>languageLabel(mode,en,bn,it);
  const prefix='course/'+round.key+'/'+round.id+'/';
  const stored=new Map(records.filter(event=>(event.kind==='attempt'||event.kind==='reflection')&&event.key.startsWith(prefix))
    .map(event=>[event.key,event.data]));
  const [local,setLocal]=useState<Record<number,Result>>({});
  const responses=round.items.map((_,index)=>{
    const data=stored.get(prefix+index);
    return local[index]??(data?{answer:String(data.answer),correct:data.correct===true,objective:data.assessment!=='self-check',transcript:data.transcript===true}:undefined);
  });
  const [step,setStep]=useState(()=>{
    const missing=responses.findIndex(response=>!response);
    return missing<0?round.items.length-1:missing;
  });
  const [finished,finish]=useState(false);
  const ending=useRef(false);
  const item=exerciseFor(round.items[step])!;
  const unit=round.key.startsWith('unit:');
  const regular=/^\d+$/.test(round.key);
  const score=responses.filter(answer=>answer?.objective&&answer.correct).length;
  const total=round.items.filter(id=>exerciseFor(id)?.kind!=='speak').length;
  const passed=courseOutcome(score,total,unit);
  const wrong=round.items.filter((_,index)=>responses[index]?.objective&&!responses[index]?.correct);
  function submit(result:Result){
    if(responses[step])return;
    const skill=result.transcript?'Reading':item.skill;
    const prompt=item.prompt??captions[item.kind][0]+': '+item.topic;
    const data={round:round.id,item:item.id,skill,prompt,answer:result.answer,correct:result.correct,
      assessment:result.objective?'graded':'self-check',assisted:result.assisted??false,transcript:result.transcript??false,expected:result.expected??item.expected.join(' / ')};
    save(result.objective?'attempt':'reflection',prefix+step,data);
    setLocal(previous=>({...previous,[step]:result}));
  }
  function next(){
    if(!responses[step])return;
    if(step+1<round.items.length){setStep(step+1);return;}
    if(ending.current)return;
    ending.current=true;
    if(regular&&passed&&!records.some(record=>record.kind==='lesson'&&record.key===round.key)){
      save('lesson',round.key,{score,possible:total,round:round.id});
    }
    save('course-round-end',round.key,{round:round.id,score,possible:total,passed});
    finish(true);
  }
  if(finished)return <section className="panel stack course-run lesson-finish" aria-live="polite">
    <span className="study-emblem"><Trophy size={29} aria-hidden="true"/></span>
    <h2>{unit?label('Checkpoint result','পর্যায়ের পরীক্ষার ফল','Risultato della verifica'):label('Session complete','সেশন শেষ','Sessione completata')}</h2>
    <p className="practice-prompt">{score} / {total} {label('correct','সঠিক','corrette')}</p>
    <progress value={score} max={Math.max(1,total)} aria-label="Correct answers"/>
    {(regular||unit)&&<p>{passed?
      (unit?label('Checkpoint passed.','পর্যায়ের পরীক্ষা পাস।','Verifica superata.'):label('Lesson completed.','পাঠ সম্পন্ন।','Lezione completata.')):
      label('Review the model answers and try another session.','নমুনা উত্তরগুলো দেখে আবার অনুশীলন করো।','Rivedi le risposte e prova ancora.')}</p>}
    <div className="row">
      <button type="button" className="btn" onClick={onClose}>{label('Back to learning path','শেখার পথে ফিরুন','Torna al percorso')}</button>
      {wrong.length>0&&<button type="button" className="secondary" onClick={()=>onRetry(wrong)}>{label('Retry missed questions','ভুল প্রশ্নগুলো আবার করো','Riprova le domande sbagliate')}</button>}
    </div>
  </section>;
  return <section className="panel stack course-run">
    <div className="course-head">
      <button type="button" className="secondary" onClick={onClose}>{label('Save and exit','সংরক্ষণ করে বের হও','Salva ed esci')}</button>
      <span>{step+1} / {round.items.length}</span>
    </div>
    <progress value={step+Number(Boolean(responses[step]))} max={round.items.length} aria-label="Session progress"/>
    <Step key={step} item={item} seed={round.id+step} guided={round.guided??false} stored={responses[step]}
      submit={submit} next={next} checkpoint={unit} final={step+1===round.items.length}/>
  </section>;
}
