"use client";

import {useEffect,useRef,useState} from "react";
import {GraduationCap,MessageSquare,Send} from "lucide-react";
import {appRequest} from "../lib/store";
import {isTutorReply,tutorModes,type TutorMode} from "../lib/tutor-format";
import {explain,tutorAnswer,type BuiltReply,type ExplainRef} from "../lib/built-in-tutor";
import {adaptiveProfile,exerciseFor} from "../lib/course-practice";
import {curriculum} from "../data/cefr";
import {lessons} from "../data/course";
import {matches} from "../lib/review";
import type {PageProps,StudyEvent} from "../lib/types";
import VoiceTutor from "./VoiceTutor";
import {languageLabel,useLearningLanguage} from "./LearningLanguage";

const examples:Record<TutorMode,string>={
  Explain:"Why do we say sono andato instead of ho andato?",
  Translate:"What does «Ho bisogno di aiuto» mean, word by word?",
  Conversation:"Coffee shop",
  "Strict teacher":"Test me on essere in the presente.",
  "Writing correction":"Io vado al scuola.",
  "School question":"What does «Esplicita il significato allegorico della selva» ask me to do?",
  "Guided practice":"Help me with lesson 7.",
};
type Connection="checking"|"ready"|"unconfigured"|"sign-in-required"|"restricted"|"unavailable";

function curriculumPractice(records:StudyEvent[]){
  if(typeof window==="undefined")return null;
  const params=new URLSearchParams(window.location.hash.split("?")[1]);
  const unit=curriculum.find(item=>item.id===params.get("curriculum"));
  if(!unit)return null;
  const writing=params.get("practice")==="writing";
  const draft=writing?records.findLast(event=>event.kind==="cefr-writing"&&event.key===unit.id)?.data.text:undefined;
  return {mode:(writing?"Writing correction":"Conversation") as TutorMode,
    prompt:writing
      ? `Help me revise this ${unit.title} Italian writing task. Prompt: ${unit.writing} Assess: ${unit.criteria.join(" ")}. Here is my draft:\n${typeof draft==="string"?draft:""}`
      : `Role-play this ${unit.title} task with me in Italian: ${unit.speaking} Ask one question at a time. After I answer, help me with: ${unit.criteria.join(" ")}`};
}

export default function Tutor({records,save}:PageProps){
  const language=useLearningLanguage();
  const label=(en:string,bn:string,it:string)=>languageLabel(language,en,bn,it);
  const [provider,setProvider]=useState('');
  const [connection,setConnection]=useState<Connection>('checking');
  const [retry,setRetry]=useState(0);
  const [voiceAvailable,setVoiceAvailable]=useState(false);
  const [showVoice,setShowVoice]=useState(()=>typeof window!=="undefined"&&window.location.hash==="#tutor?voice=1");
  const [engine,setEngine]=useState<'built-in'|'ai'>('ai');
  const [mode,setMode]=useState<TutorMode>(()=>curriculumPractice(records)?.mode??'Explain');
  const [input,setInput]=useState(()=>curriculumPractice(records)?.prompt??'');
  const [busy,setBusy]=useState(false);
  const [detailed,setDetailed]=useState(false);
  const [remember,setRemember]=useState(true);
  const request=useRef<AbortController|null>(null);
  useEffect(()=>()=>request.current?.abort(),[]);
  const [status,setStatus]=useState('');
  const [share,setShare]=useState(false);
  const [shareContext,setShareContext]=useState(false);
  const [built,setBuilt]=useState<BuiltReply>();
  const [thread,setThread]=useState(()=>crypto.randomUUID());
  const lock=useRef(false);
  const end=useRef<HTMLDivElement>(null);
  const notes=records.filter(e=>e.kind==='tutor'&&typeof e.data.prompt==='string'&&isTutorReply(e.data.reply));
  const current=notes.filter(event=>event.data.thread===thread);
  const visible=current.slice(-10);
  const older=notes.filter(event=>event.data.thread!==thread).slice(-6);
  const profile=adaptiveProfile(records);
  const weak=[...profile.topics].filter(item=>item.errors>0&&item.item&&exerciseFor(item.item)).sort((a,b)=>b.errors-a.errors).slice(0,4);
  const missed=records.filter(event=>event.kind==='attempt'&&event.data.correct===false).slice(-3);
  const courseSeen=records.filter(e=>e.kind==='lesson'||e.kind==='course-round').slice(-1)[0];
  const courseLesson=courseSeen?lessons[Number(courseSeen.key)-1]:undefined;
  useEffect(()=>{
    const check=new AbortController();
    appRequest('/api/tutor',undefined,check.signal).then(response=>{
      if(check.signal.aborted)return;
      const state=response.state;
      setProvider(typeof response.provider==='string'?response.provider:'');
      setVoiceAvailable(state==='ready'&&response.voice===true);
      setConnection(state==='ready'||state==='unconfigured'||state==='restricted'||state==='sign-in-required'?state:'unavailable');
    }).catch(error=>{
      if(!check.signal.aborted)setConnection(error?.status===401?'sign-in-required':'unavailable');
    });
    return ()=>check.abort();
  },[retry]);
  useEffect(()=>{
    const recheck=()=>setRetry(value=>value+1);
    window.addEventListener('online',recheck);
    return ()=>window.removeEventListener('online',recheck);
  },[]);
  const connectionMessage={
    ready:'',
    checking:label('Checking the AI connection…','এআই সংযোগ যাচাই হচ্ছে…','Verifica della connessione al tutor IA…'),
    unconfigured:label('Online AI is unavailable because this deployment needs Cloudflare Workers AI configuration. You can still use the offline reference.','এই ওয়েবসাইটে ক্লাউডফ্লেয়ার এআই সেটআপ করা নেই। অফলাইন ব্যাখ্যা ব্যবহার করতে পারো।','Configura Cloudflare Workers AI per usare il tutor online. Puoi consultare il riferimento offline.'),
    'sign-in-required':label('Sign in to your study account to use the AI teacher.','এআই শিক্ষক ব্যবহার করতে তোমার অ্যাকাউন্টে লগইন করো।','Accedi al tuo account per usare il tutor IA.'),
    restricted:label('Your study account is signed in. The site owner needs to allow this email for AI tutoring.','লগইন হয়েছে। সাইটের মালিককে এই ইমেইলের জন্য এআই চালু করতে হবে।','Hai effettuato l’accesso. Il proprietario del sito deve abilitare questa email per il tutor IA.'),
    unavailable:label('Could not check the AI connection. Check your internet connection and retry.','এআই সংযোগ যাচাই করা যায়নি। ইন্টারনেট দেখে আবার চেষ্টা করো।','Verifica la connessione a Internet e riprova.'),
  }[connection];
  function log(prompt:string,result:BuiltReply,source:string){
    save('tutor',mode,{prompt,reply:result,source,thread});
  }
  async function send(){
    const prompt=input.trim();
    if(lock.current||!prompt)return;
    setStatus('');
    if(engine==='built-in'){
      const result=tutorAnswer(prompt,mode,language,built);
      if(result.uncertain){
        setEngine('ai');
        if(connection!=='ready'||!share){
          setStatus(label('This question needs the online AI teacher. Your question is still in the box.','এই প্রশ্নের জন্য অনলাইন এআই শিক্ষক দরকার। তোমার প্রশ্নটি বাক্সে আছে।','Questa domanda richiede il tutor online. Il testo è ancora nella casella.'));
          return;
        }
      }else{
        if(built?.quiz&&built.ref?.kind==='practice'){
          const exercise=exerciseFor(built.ref.id);
          if(exercise&&exercise.skill!=='Speaking'){
            save('attempt','tutor/'+thread+'/'+crypto.randomUUID(),{
              item:exercise.id,skill:exercise.skill,prompt:built.quiz.prompt,answer:prompt,
              expected:built.quiz.answers.join(' / '),correct:matches(prompt,built.quiz.answers),
            });
          }
        }
        setBuilt(result);log(prompt,result,'Built-in tutor');setInput('');
        requestAnimationFrame(()=>end.current?.scrollIntoView({block:'nearest'}));
        return;
      }
    }
    if(connection!=='ready'||!share)return;
    lock.current=true;setBusy(true);
    const controller=new AbortController();
    request.current=controller;
    try{
      const conversation=(remember?current:[]).filter(e=>e.data.source===provider).slice(-4).flatMap(e=>
        isTutorReply(e.data.reply)?['Learner: '+e.data.prompt,'Tutor: '+e.data.reply.feedback+' '+e.data.reply.nextQuestion]:[]);
      const context={conversation,...(shareContext?{
        currentLesson:courseLesson?'Day '+courseLesson.day+' · '+courseLesson.title:'',
        mistakes:missed.map(e=>String(e.data.prompt)+' | attempt '+String(e.data.answer)+' | model '+String(e.data.expected)),
      }:{})};
      const response=await appRequest('/api/tutor',{mode,language,prompt,context,detailed},controller.signal);
      if(controller.signal.aborted)return;
      if(!isTutorReply(response.reply))throw Error('The AI response could not be checked.');
      log(prompt,response.reply,typeof response.provider==='string'?response.provider:provider);
      setInput('');requestAnimationFrame(()=>end.current?.scrollIntoView({block:'nearest'}));
    }catch(error){
      if(controller.signal.aborted)return;
      const code=error&&typeof error==='object'&&'status' in error?error.status:null;
      if(code===401||code===403){
        setConnection(code===401?'sign-in-required':'restricted');
        setVoiceAvailable(false);
      }
      const message=error instanceof Error&&code?error.message:label('The AI request did not complete.','এআই অনুরোধটি সম্পন্ন হয়নি।','La richiesta al tutor IA non è stata completata.');
      setStatus(message+' '+label('Your question is still in the box.','তোমার প্রশ্নটি বাক্সে আছে।','Il testo è ancora nella casella.'));
    }finally{request.current=null;lock.current=false;if(!controller.signal.aborted)setBusy(false);}
  }
  function practise(id:string){
    const source:ExplainRef={kind:'practice',id};
    const answer=explain(source,'quiz',language);
    setBuilt(answer);
    log(label('Practise a weak topic','দুর্বল বিষয়ের অনুশীলন','Ripassa un argomento'),answer,'Built-in tutor');
  }
  return <div className="tutor-layout">
    <section className="panel stack tutor-chat">
      <div className="row"><div className="tutor-avatar"><MessageSquare size={20}/></div><div>
        <h2>{label('Italian tutor','ইতালীয় ভাষার শিক্ষক','Tutor di italiano')}</h2>
        <p className="muted">{engine==='built-in'&&!showVoice?label('Built-in explanations · free and offline','অন্তর্নির্মিত ব্যাখ্যা · বিনা খরচে, অফলাইনেও','Spiegazioni integrate · gratis e offline'):provider||label('Online AI teacher','অনলাইন এআই শিক্ষক','Tutor IA online')}</p>
      </div></div>
      <div className="row">
        <button type="button" className="secondary" disabled={busy} aria-pressed={showVoice} onClick={()=>setShowVoice(!showVoice)}>
          {showVoice?"Back to text tutor":"Voice conversation"}
        </button>
      </div>
      {(engine==='ai'||showVoice)&&connection!=='ready'&&<div className="stack">
        <p className="muted" role="status">{connectionMessage}</p>
        <div className="row">
          {connection==='sign-in-required'&&<a href="#settings" className="secondary">{label('Open sign-in settings','লগইন সেটিংস খোলো','Apri le impostazioni di accesso')}</a>}
          {connection!=='checking'&&<button type="button" className="secondary" onClick={()=>{setConnection('checking');setStatus('');setRetry(value=>value+1);}}>{label('Check connection again','সংযোগ আবার যাচাই করো','Verifica di nuovo')}</button>}
        </div>
      </div>}
      {showVoice?<VoiceTutor available={voiceAvailable}/>:<>
      <div className="row">
        <button type="button" className="secondary" disabled={busy} onClick={()=>{setThread(crypto.randomUUID());setBuilt(undefined);setStatus('');}}>{label('New conversation','নতুন কথোপকথন','Nuova conversazione')}</button>
        <label>{label('Tutor mode','শিক্ষকের ধরন','Modalità tutor')} <select disabled={busy} value={engine} onChange={e=>{setEngine(e.target.value as 'built-in'|'ai');setStatus('');}}>
          <option value="ai">{label('Online AI teacher','অনলাইন এআই শিক্ষক','Tutor IA online')}</option><option value="built-in">{label('Offline reference','অফলাইন ব্যাখ্যা','Riferimento offline')}</option></select></label>
      </div>
      <div className="tutor-messages stack" aria-live="polite">
        {visible.map(event=>{
          if(!isTutorReply(event.data.reply))return null;
          const result=event.data.reply;
          return <article key={event.id} className="stack tutor-turn">
            <p className="tutor-user">{String(event.data.prompt)}</p>
            <div className="tutor-reply tutor-text stack"><small>{typeof event.data.source==='string'?event.data.source:'Saved tutor reply'}</small>
              <p>{result.feedback}</p>{result.example&&<p>{result.example}</p>}{result.nextQuestion&&<strong>{result.nextQuestion}</strong>}
            </div>
          </article>;
        })}
        <div ref={end}/>
      </div>
      {older.length>0&&<details>
        <summary>{label('Recent saved conversations','সম্প্রতি সংরক্ষিত কথা','Conversazioni salvate')}</summary>
        <div className="stack">{older.map(event=><p key={event.id}><strong>{String(event.data.prompt)}</strong>{isTutorReply(event.data.reply)&&<> · {event.data.reply.feedback}</>}</p>)}</div>
      </details>}
      <form className="stack" onSubmit={e=>{e.preventDefault();void send();}}>
        <label className="field">{label('Practice mode','অনুশীলনের ধরন','Tipo di pratica')}<select value={mode} disabled={busy} onChange={e=>{setMode(e.target.value as TutorMode);setBuilt(undefined);}}>
          {tutorModes.map(value=><option key={value}>{value}</option>)}</select></label>
        <label className="field">{label('Your question or answer','তোমার প্রশ্ন বা উত্তর','La tua domanda o risposta')}
          <textarea rows={3} required maxLength={mode==="Writing correction"?4000:2000} value={input} disabled={busy} onChange={e=>setInput(e.target.value)} placeholder={examples[mode]}/></label>
        {engine==='ai'&&connection==='ready'&&<div className="stack">
          <label><input type="checkbox" checked={detailed} onChange={e=>setDetailed(e.target.checked)}/> Give a detailed teaching explanation</label>
          <label><input type="checkbox" checked={remember} onChange={e=>setRemember(e.target.checked)}/> Include recent turns from this conversation</label>
          <label><input type="checkbox" checked={share} onChange={e=>setShare(e.target.checked)}/> {label('Allow sending my question to','আমার প্রশ্ন পাঠানোর অনুমতি দাও','Autorizza l’invio della domanda a')} {provider}</label>
          <label><input type="checkbox" checked={shareContext} onChange={e=>setShareContext(e.target.checked)}/> {label('Also share recent lesson and mistakes','সাম্প্রতিক পাঠ ও ভুলগুলোও পাঠাও','Condividi anche lezione recente ed errori')}</label>
        </div>}
        <div className="row">
          <button type="submit" className="btn" disabled={busy||!input.trim()||(engine==='ai'&&(connection!=='ready'||!share))}><Send size={16}/>{busy?'Waiting…':label('Ask tutor','শিক্ষককে জিজ্ঞেস করো','Chiedi al tutor')}</button>
          <button type="button" className="secondary" disabled={busy} onClick={()=>setInput(examples[mode])}>{label('Use example question','উদাহরণ প্রশ্ন নাও','Usa una domanda di esempio')}</button>
        </div>
        {status&&<p role="status">{status}</p>}
      </form>
      </>}
    </section>
    <aside className="panel stack tutor-weak">
      <h3 className="row"><GraduationCap size={20}/> {label('Practise your weak spots','যেখানে ভুল হচ্ছে','Ripassa i punti deboli')}</h3>
      {weak.length?weak.map(item=>{
        const question=exerciseFor(item.item!);
        return <div className="stack" key={item.skill+item.topic}>
          <p>{question?.prompt??(item.topic.startsWith('word:')?item.topic.slice(5):item.skill+' · '+item.topic.replace('lesson:','Day '))}</p>
          <button type="button" className="secondary" disabled={busy} onClick={()=>{setEngine('built-in');practise(item.item!);}}>{label('Practise this','এটা অনুশীলন করো','Fai pratica')}</button>
        </div>;
      }):<p className="muted">{label('Missed vocabulary, verb and grammar topics appear here after practice.',
        'অনুশীলনের পর ভুল শব্দ, ক্রিয়া ও ব্যাকরণের বিষয় এখানে দেখা যাবে।','Dopo la pratica qui trovi gli argomenti da ripassare.')}</p>}
      {courseLesson&&<a href={'/?day='+courseLesson.day+'#path'}>{label('Open recent lesson','সাম্প্রতিক পাঠ খোলো','Apri la lezione recente')} · {courseLesson.day}</a>}
    </aside>
  </div>;
}
