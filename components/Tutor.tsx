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
  const [voiceAvailable,setVoiceAvailable]=useState(false);
  const [showVoice,setShowVoice]=useState(()=>typeof window!=="undefined"&&window.location.hash==="#tutor?voice=1");
  const [engine,setEngine]=useState<'built-in'|'ai'>('ai');
  const [aiAvailability,setAiAvailability]=useState<'checking'|'ready'|'unconfigured'|'restricted'|'signed-out'|'unavailable'>('checking');
  const [connectionCheck,setConnectionCheck]=useState(0);
  const [mode,setMode]=useState<TutorMode>(()=>curriculumPractice(records)?.mode??'Explain');
  const [input,setInput]=useState(()=>curriculumPractice(records)?.prompt??'');
  const [busy,setBusy]=useState(false);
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
    const controller=new AbortController();
    setAiAvailability('checking');
    appRequest('/api/tutor',undefined,controller.signal).then(response=>{
      if(controller.signal.aborted)return;
      if(response.state==='ready'&&typeof response.provider==='string'){
        setProvider(response.provider);
        setVoiceAvailable(response.voice===true);
        setAiAvailability('ready');
      } else {
        setProvider('');
        setVoiceAvailable(false);
        setAiAvailability(response.state==='restricted'?'restricted':'unconfigured');
      }
    }).catch(error=>{
      if(controller.signal.aborted)return;
      const status=error&&typeof error==='object'&&'status' in error?error.status:0;
      setAiAvailability(status===401?'signed-out':'unavailable');
    });
    return ()=>controller.abort();
  },[connectionCheck]);
  function log(prompt:string,result:BuiltReply,source:string){
    save('tutor',mode,{prompt,reply:result,source,thread});
  }
  async function send(){
    const prompt=input.trim();
    if(lock.current||!prompt)return;
    if(engine==='ai'&&aiAvailability!=='ready'){
      setStatus(aiAvailability==='checking'
        ?label('Checking AI availability. Try again shortly.','এআই সংযোগ যাচাই হচ্ছে। একটু পরে আবার চেষ্টা করো।','Verifica della disponibilità IA in corso. Riprova fra poco.')
        :aiAvailability==='signed-out'
          ?label('Sign in under Settings → Account & sync, then check the AI connection again.','সেটিংসে গিয়ে লগইন করো, তারপর এআই সংযোগ আবার যাচাই করো।','Accedi da Impostazioni → Account e sincronizzazione, poi ricontrolla la connessione IA.')
          :aiAvailability==='restricted'
            ?label('Your account is not enabled for the AI tutor. Check the allowed email in the site configuration.','এই অ্যাকাউন্টে এআই ব্যবহারের অনুমতি নেই। সাইটের অনুমোদিত ইমেইল যাচাই করো।','Questo account non è abilitato per il tutor IA. Controlla l’indirizzo autorizzato.')
            :aiAvailability==='unconfigured'
              ?label('Cloudflare AI is not configured for this deployment. The website owner must check the Production environment variables in Vercel.','এই সাইটে ক্লাউডফ্লেয়ার এআই চালু নেই। ভার্সেলের Production পরিবেশ সেটিংস যাচাই করতে হবে।','Cloudflare IA non è configurato per questa distribuzione. Verifica le variabili Production in Vercel.')
              :label('Could not reach the AI service. Check your connection and choose Check AI connection.','এআই সংযোগ পাওয়া যায়নি। ইন্টারনেট যাচাই করে সংযোগ আবার পরীক্ষা করো।','Impossibile raggiungere il servizio IA. Controlla la connessione e riprova.'));
      return;
    }
    if(engine==='ai'&&!share){
      setStatus(label('To send your question to Cloudflare AI, first tick the data-sharing checkbox below.','প্রশ্ন পাঠানোর আগে নিচের ডেটা শেয়ার করার চেকবক্সে টিক দাও।','Per inviare la domanda a Cloudflare IA, seleziona prima la casella di consenso qui sotto.'));
      return;
    }
    setStatus('');
    if(engine==='built-in'){
      const result=tutorAnswer(prompt,mode,language,built);
      if(result.uncertain){
        // Offline responses have finite coverage. Preserve the learner's question
        // and guide them toward the real provider instead of showing a dead end.
        setEngine('ai');
        setStatus(aiAvailability==='ready'
          ?label('This question needs the real AI teacher. Your question is saved above. Accept AI data sharing and press Ask tutor to continue.','এই প্রশ্নের জন্য এআই শিক্ষক দরকার। প্রশ্নটি রাখা হয়েছে। এআই-এ পাঠানোর অনুমতি দিয়ে আবার জিজ্ঞেস করো।','Questa domanda richiede il tutor IA. La domanda è conservata. Autorizza l’invio e riprova.')
          :label('The offline reference cannot answer this question, and the real AI is not available on this site yet. Your question is preserved. Check the AI connection message above.','অফলাইন শিক্ষক এই প্রশ্নের উত্তর দিতে পারে না এবং এআই এখন উপলব্ধ নয়। তোমার প্রশ্নটি রাখা হয়েছে।','Il riferimento offline non può rispondere e il tutor IA non è disponibile. La domanda è conservata.'));
        return;
      }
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
    lock.current=true;setBusy(true);
    try{
      const conversation=current.filter(e=>e.data.source===provider).slice(-4).flatMap(e=>
        isTutorReply(e.data.reply)?['Learner: '+e.data.prompt,'Tutor: '+e.data.reply.feedback+' '+e.data.reply.nextQuestion]:[]);
      const context={conversation,...(shareContext?{
        currentLesson:courseLesson?'Day '+courseLesson.day+' · '+courseLesson.title:'',
        mistakes:missed.map(e=>String(e.data.prompt)+' | attempt '+String(e.data.answer)+' | model '+String(e.data.expected)),
      }:{})};
      const response=await appRequest('/api/tutor',{mode,language,prompt,context});
      if(!isTutorReply(response.reply))throw Error('The AI response could not be checked.');
      log(prompt,response.reply,typeof response.provider==='string'?response.provider:provider);
      setInput('');requestAnimationFrame(()=>end.current?.scrollIntoView({block:'nearest'}));
    }catch(error){
      const reason=error instanceof Error?error.message:'The request could not be completed.';
      setStatus(label('The AI could not answer. Your question has been kept so you can retry. ','এআই উত্তর দিতে পারেনি। আবার চেষ্টা করার জন্য প্রশ্নটি রাখা হয়েছে। ','L’IA non ha risposto. La domanda è stata conservata per riprovare. ')+reason);
    }finally{lock.current=false;setBusy(false);}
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
        <p className="muted">{engine==='built-in'?label('Offline reference · limited answers','অফলাইন রেফারেন্স · সীমিত উত্তর','Riferimento offline · risposte limitate'):provider||label('AI teacher','এআই শিক্ষক','Tutor IA')}</p>
      </div></div>
      <div className="row">
        <button type="button" className="secondary" aria-pressed={showVoice} onClick={()=>setShowVoice(!showVoice)}>
          {showVoice?"Back to text tutor":"Voice conversation"}
        </button>
      </div>
      {showVoice?<VoiceTutor available={voiceAvailable}/>:<>
      <div className="row">
        <button type="button" className="secondary" disabled={busy} onClick={()=>{setThread(crypto.randomUUID());setBuilt(undefined);setStatus('');}}>{label('New conversation','নতুন কথোপকথন','Nuova conversazione')}</button>
        <label>{label('Tutor mode','শিক্ষকের ধরন','Modalità tutor')} <select disabled={busy} value={engine} onChange={e=>{setEngine(e.target.value as 'built-in'|'ai');setStatus('');}}>
          <option value="ai">{label('AI teacher','এআই শিক্ষক','Tutor IA')}{provider?' · '+provider:''}</option>
          <option value="built-in">{label('Offline reference (limited)','অফলাইন রেফারেন্স (সীমিত)','Riferimento offline (limitato)')}</option></select></label>
      </div>
      {engine==='ai'&&aiAvailability!=='ready'&&<p className="muted" role="status">{aiAvailability==='checking'
        ?label('Connecting to the AI tutor…','এআই শিক্ষক সংযোগ করা হচ্ছে…','Connessione al tutor IA…')
        :aiAvailability==='restricted'
          ?label('This account is not enabled for AI tutoring. Sign in with an authorized account.','এই অ্যাকাউন্টে এআই শিক্ষকের অনুমতি নেই। অনুমোদিত অ্যাকাউন্টে লগইন করো।','Questo account non è abilitato per il tutor IA.')
          :aiAvailability==='signed-out'
            ?label('Sign in through Settings → Account & sync to use real AI.','এআই ব্যবহার করতে সেটিংসে গিয়ে লগইন করো।','Accedi da Impostazioni → Account e sincronizzazione per utilizzare l’IA.')
          :aiAvailability==='unconfigured'
            ?label('AI tutoring is not configured on this website. The site owner must enable the Cloudflare AI provider and account access.','এই ওয়েবসাইটে এআই শিক্ষক সেটআপ করা নেই। ক্লাউডফ্লেয়ার এআই সংযোগ করতে হবে।','Il tutor IA non è configurato su questo sito.')
            :label('Could not check the AI connection. Reload the app or try again later.','এআই সংযোগ যাচাই করা যায়নি। অ্যাপ রিলোড করো বা পরে চেষ্টা করো।','Impossibile verificare la connessione IA. Riprova più tardi.')}</p>}
      {engine==='ai'&&aiAvailability!=='ready'&&aiAvailability!=='checking'&&<div className="row">
        <button className="secondary" type="button" onClick={()=>{setStatus('');setConnectionCheck(n=>n+1);}}>{label('Check AI connection again','এআই সংযোগ আবার পরীক্ষা করো','Ricontrolla la connessione IA')}</button>
        <a className="secondary" href="#settings">{label('Account settings','অ্যাকাউন্ট সেটিংস','Impostazioni account')}</a>
      </div>}
      <div className="tutor-messages stack" aria-live="polite">
        {!visible.length&&<p>{label('Ask about an Italian word, a lesson, or a grammar rule. Try “Test me on essere” to practise.',
          'ইতালীয় শব্দ, পাঠ বা ব্যাকরণের নিয়ম নিয়ে প্রশ্ন করো। অনুশীলনের জন্য “Test me on essere” চেষ্টা করো।',
          'Chiedi il significato di una parola o ripassa una regola. Prova «Test me on essere».')}</p>}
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
        {engine==='ai'&&aiAvailability==='ready'&&<div className="stack">
          <label><input type="checkbox" checked={share} onChange={e=>setShare(e.target.checked)}/> {label('Send my prompt and this AI conversation to','আমার প্রশ্ন ও এই এআই কথোপকথন পাঠাও','Invia domanda e conversazione a')} {provider}</label>
          <label><input type="checkbox" checked={shareContext} onChange={e=>setShareContext(e.target.checked)}/> {label('Also share recent lesson and mistakes','সাম্প্রতিক পাঠ ও ভুলগুলোও পাঠাও','Condividi anche lezione recente ed errori')}</label>
        </div>}
        <div className="row">
          <button type="submit" className="btn" disabled={busy||!input.trim()}><Send size={16}/>{busy?'Waiting…':label('Ask tutor','শিক্ষককে জিজ্ঞেস করো','Chiedi al tutor')}</button>
          <button type="button" className="secondary" disabled={busy} onClick={()=>setInput(examples[mode])}>{label('Use example question','উদাহরণ প্রশ্ন নাও','Usa una domanda di esempio')}</button>
        </div>
        {status&&<p role="alert">{status}</p>}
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
