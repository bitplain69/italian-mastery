import {lessons} from '../data/course';
import {courseBangla} from '../data/courseBangla';
import {grammarLibrary} from '../data/grammarLibrary';
import {words} from '../data/lexicon';
import {conjugate,persons,tenses,verbs,verbNotes,type Tense} from '../data/lexiconVerbs';
import {tenseGuide,tenseItalian} from '../data/verbTenses';
import {schoolBangla} from '../data/workshops';
import {academic,dialogs,followUps} from '../data/skills';
import {exerciseFor} from './course-practice';
import {matches,normalized} from './review';
import type {LearningLanguage} from './learning-language';
import type {TutorMode,TutorReply} from './tutor-format';

export const explanationActions = [
  ['simple','Explain simply','সহজ করে বোঝাও','Spiega in modo semplice'],
  ['english','Explain in English','ইংরেজিতে বোঝাও','Spiega in inglese'],
  ['bangla','Explain in Bangla','বাংলায় বোঝাও','Spiega in bengalese'],
  ['words','Explain word by word','শব্দে শব্দে বোঝাও','Spiega parola per parola'],
  ['grammar','Explain the grammar','ব্যাকরণ বোঝাও','Spiega la grammatica'],
  ['mistake','Explain why my answer is incorrect','আমার উত্তর কেন ভুল বোঝাও','Spiega l’errore'],
  ['example','Give another example','আরেকটি উদাহরণ দাও','Fammi un altro esempio'],
  ['quiz','Test me again','আবার পরীক্ষা নাও','Fammi un’altra domanda'],
] as const;
export type ExplanationAction=typeof explanationActions[number][0];
export type ExplainRef=
  | {kind:'lesson';day:number}
  | {kind:'practice';id:string}
  | {kind:'word';id:string}
  | {kind:'verb';id:string;tense?:Tense}
  | {kind:'grammar';id:string}
  | {kind:'school';index:number};
export type TutorQuiz={prompt:string;answers:string[];hint?:string;alternate?:string};
export type BuiltReply=TutorReply & {ref?:ExplainRef;quiz?:TutorQuiz;role?:{index:number;turn:number}};
type Text={en:string;bn?:string;it?:string};
type Material={rule:Text;short?:Text;model?:string;translation?:Text;gloss?:string;alternate?:string;quiz?:TutorQuiz};
const pack=(en:string,bn?:string,it?:string)=>({en,bn,it});
const wordById=new Map(words.map(word=>[word.it,word]));
const verbById=new Map(verbs.map(verb=>[verb.it,verb]));
function select(text:Text, language:LearningLanguage){
  if(language==='bn')return text.bn??text.en;
  if(language==='it')return text.it??text.en;
  return language==='both'&&text.bn?text.en+'\n'+text.bn:text.en;
}
const translate=(text:Text|undefined,language:LearningLanguage)=>text&&language!=='it'?select(text,language):'';
const schoolCommands:Record<string,Text>={
  Spiega:pack('Explain the cause or mechanism.','কারণ বা কীভাবে ঘটল, তা ব্যাখ্যা করো।','Spiega il motivo o il meccanismo.'),
  Esplicita:pack('State explicitly what is implicit.','যা ইঙ্গিতে বলা হয়েছে, তা স্পষ্ট করে বলো।','Rendi esplicito ciò che è implicito.'),
  Illustra:pack('Describe the main points and support them with an example.','মূল বিষয়গুলো উদাহরণসহ ব্যাখ্যা করো।','Spiega i punti principali con un esempio.'),
  Tratteggia:pack('Give a brief portrait with a defining trait and an action.','প্রধান একটি বৈশিষ্ট্য ও একটি কাজ দিয়ে সংক্ষিপ্ত পরিচয় দাও।','Dai un ritratto breve con un tratto e un’azione.'),
  Evidenzia:pack('Point out the relevant feature and show where it appears.','গুরুত্বপূর্ণ দিকটি চিহ্নিত করে কোথায় দেখা যায় তা বলো।','Metti in evidenza il tratto rilevante.'),
  Confronta:pack('Name both sides, then give a similarity or a difference.','দুই দিকের নাম বলো, তারপর মিল বা পার্থক্য দেখাও।','Nomina entrambi e indica una somiglianza o una differenza.'),
  Riassumi:pack('Keep the main events or ideas. Use your own words.','মূল ঘটনা বা ধারণাগুলো নিজের ভাষায় বলো।','Riporta le idee principali con parole tue.'),
  Giustifica:pack('Give the reason, rule or evidence that supports your result.','ফলের পক্ষে কারণ, নিয়ম বা প্রমাণ দাও।','Sostieni il risultato con un motivo, una regola o una prova.'),
  Individua:pack('Locate the exact details requested.','যে তথ্যগুলো চাওয়া হয়েছে সেগুলো খুঁজে বের করো।','Individua i dettagli richiesti.'),
  Formula:pack('Write an original sentence that fits the situation and register.','পরিস্থিতি এবং ভদ্রতার ধরন অনুযায়ী নিজের বাক্য লেখো।','Scrivi una frase adatta alla situazione e al registro.'),
  Determina:pack('Find the result using the given values, then state what it means.','দেওয়া মান থেকে ফল বের করো, তারপর তার অর্থ বলো।','Trova il risultato con i dati forniti e interpretalo.'),
  Deduci:pack('Use the given facts or formula to infer the change. Explain the step.','দেওয়া তথ্য বা সূত্র থেকে কী বদলায় তা বের করো। ধাপটি ব্যাখ্যা করো।','Dedùci il cambiamento dai dati o dalla formula e spiega il passaggio.'),
  Calcola:pack('Show the formula, substitute the values and include the unit.','সূত্র লেখো, মান বসাও এবং এককসহ উত্তর দাও।','Scrivi la formula, sostituisci i valori e indica l’unità.'),
};
export function schoolGuidance(command:string) {
  return schoolCommands[command]??pack('Identify the instruction and the topic. Support your answer with a detail from the text or your working.',
    'নির্দেশ আর বিষয় আলাদা করো। লেখার একটি তথ্য বা নিজের হিসাব দিয়ে উত্তরটি সমর্থন করো।',
    'Individua la richiesta e il tema. Sostieni la risposta con un dettaglio o un calcolo.');
}
function material(ref:ExplainRef):Material|undefined {
  if(ref.kind==='lesson'){
    const lesson=lessons[ref.day-1];
    if(!lesson)return;
    const bn=courseBangla[ref.day-1];
    return {rule:pack(lesson.rule,bn.rule,lesson.italian),short:pack(lesson.rule.split(/(?<=\.)\s/)[0],bn.rule,lesson.italian),
      model:lesson.italian,translation:pack(lesson.english,bn.example),gloss:lesson.chunks.map(chunk=>chunk.it+' = '+chunk.en).join('\n'),
      alternate:lesson.gap.text.replace('___',lesson.gap.answers[0]).replace(/[’']\s+/g,'’'),
      quiz:{prompt:lesson.gap.text,answers:lesson.gap.answers,hint:lesson.rule}};
  }
  if(ref.kind==='practice'){
    const item=exerciseFor(ref.id);
    if(!item)return;
    const lesson=Number(item.topic.replace(/^lesson:/,''));
    const fallback=lessons[lesson-1]?material({kind:'lesson',day:lesson}):undefined;
    if(item.pairs)return {rule:pack('Read each meaning and choose its Italian word. Use the article and noun together when there is an article.',
      'প্রতিটি অর্থের সঙ্গে ইতালীয় শব্দটি মেলাও। আর্টিকেল থাকলে বিশেষ্যের সঙ্গে একসঙ্গে মনে রাখো।','Abbina ogni significato alla parola italiana, con il suo articolo.'),
      gloss:item.pairs.map(pair=>pair.it+' = '+pair.en+' / '+pair.bn).join('\n'),model:item.pairs.map(pair=>pair.it+' — '+pair.en+' / '+pair.bn).join('\n'),
      quiz:{prompt:'Italian for “'+item.pairs[0].en+'” / '+item.pairs[0].bn,answers:[item.pairs[0].it]}};
    if(item.topic.startsWith('word:'))return material({kind:'word',id:item.topic.slice(5)});
    const rule=item.detail??fallback?.rule??pack('Compare the Italian model with the words in the prompt.',
      'নির্দেশের শব্দগুলোর সঙ্গে ইতালীয় নমুনা মিলিয়ে দেখো।','Confronta la frase con il modello.');
    return {rule,model:item.expected.join(' / '),translation:item.clue,gloss:fallback?.gloss,
      alternate:fallback?.alternate,quiz:item.prompt?{prompt:item.prompt,answers:item.expected,hint:rule.en}:fallback?.quiz};
  }
  if(ref.kind==='word'){
    const word=wordById.get(ref.id);
    if(!word)return;
    return {rule:pack(word.it+' — '+word.meanings.join(' / ')+' ('+word.pos+(word.gender?', '+word.gender:'')+').',
      word.it+' — '+word.bangla.meaning+'।',word.it+' · '+word.example),model:word.example,
      translation:pack(word.english,word.bangla.example),gloss:word.gloss.join('\n'),
      quiz:{prompt:'Italian for “'+word.meanings[0]+'” / '+word.bangla.meaning,answers:[word.it]}};
  }
  if(ref.kind==='verb'){
    const verb=verbById.get(ref.id);
    if(!verb)return;
    const tense=ref.tense??'Presente';
    const [,title,,en,bn]=tenseGuide[tense];
    const note=verbNotes[verb.it];
    const index=tense==='Imperativo'?1:0;
    const forms=conjugate(verb,tense,index);
    return {rule:pack(verb.it+' means '+verb.meanings.join(' / ')+'. '+en+(note?' '+note[0]:''),
      verb.it+' অর্থ '+verb.bangla.meaning+'। '+bn+(note?' '+note[1]:''),
      tenseItalian[tense]+(note?' '+note[2]:'')),short:pack(en,bn,tenseItalian[tense]),
      model:forms.length?persons[index]+' · '+forms.join(' / '):verb.example,alternate:verb.example,
      translation:pack(verb.meanings[0],verb.bangla.meaning),gloss:verb.gloss.join(' / '),
      quiz:forms.length?{prompt:verb.it+' · '+persons[index]+' · '+title,answers:forms}:undefined};
  }
  if(ref.kind==='grammar'){
    const topic=grammarLibrary.find(topic=>topic.id===ref.id);
    if(!topic)return;
    return {rule:topic.rule,short:topic.mistake,model:topic.examples[0].it,translation:topic.examples[0],
      alternate:topic.examples[1]?.it,quiz:{prompt:topic.revision.prompt,answers:topic.revision.answers,hint:topic.revision.en}};
  }
  const question=academic[ref.index];
  if(question){
    const [,command,,italian,english,simple,,model]=question;
    return {rule:schoolGuidance(command),model,translation:pack(english,schoolBangla[ref.index],simple),
      quiz:{prompt:italian,answers:[model]}};
  }
}
function reply(feedback:string,example='',nextQuestion='',uncertain=false):BuiltReply{
  return {feedback,example,nextQuestion,uncertain};
}
export function explain(ref:ExplainRef,action:ExplanationAction,language:LearningLanguage,answer?:string):BuiltReply {
  const source=material(ref);
  if(!source)return reply(select(pack('This entry isn’t available in the built-in tutor.',
    'এই বিষয়টি এখন এই শিক্ষকে নেই।','Questo argomento non è disponibile.'),language),'','',true);
  const lang=action==='english'?'en':action==='bangla'?'bn':language;
  const rule=select(action==='simple'?source.short??source.rule:source.rule,lang);
  const model=[source.model,translate(source.translation,lang)].filter(Boolean).join('\n');
  const alternate=source.alternate && source.alternate!==source.model?source.alternate:'';
  if(action==='quiz'&&source.quiz){
    return {...reply(select(pack('Try this from memory.','মনে করে উত্তর দাও।','Prova a memoria.'),lang),'',source.quiz.prompt),ref,quiz:source.quiz};
  }
  if(action==='mistake'){
    const wording=answer?select(pack('Compare your answer with the model and check the rule below. Another natural phrasing may also be valid.',
      'নিজের উত্তর নমুনার সঙ্গে মিলিয়ে নিচের নিয়ম দেখো। অন্য স্বাভাবিক বাক্যও সঠিক হতে পারে।',
      'Confronta la risposta con il modello e controlla la regola. Sono possibili altre formulazioni.'),lang)+'\n'+answer+'\n':'';
    return {...reply(wording+rule,model,source.quiz?.prompt),ref};
  }
  if(action==='words'&&source.gloss){
    return {...reply(select(pack('Italian → literal English gloss','ইতালীয় শব্দের আক্ষরিক ইংরেজি অর্থ','Parole italiane e glossa in inglese'),lang)+'\n'+source.gloss,model),ref};
  }
  if(action==='example'&&!alternate)return {...reply(select(pack('Here is the stored example for this entry.',
    'এই বিষয়ের জন্য সংরক্ষিত উদাহরণটি দেখো।','Ecco l’esempio disponibile.'),lang),model),ref};
  return {...reply(rule,action==='example'?alternate:model),ref};
}

const concepts:readonly [RegExp,string][]=[
  [/sono andat|ho andat|essere.*avere|auxiliar|সহায়ক ক্রিয়া/u,'auxiliaries'],
  [/imperfetto.*passato prossimo|passato prossimo.*imperfetto|past habit/u,'past-contrast'],
  [/sapere.*conoscere|conoscere.*sapere/u,'knowing'],
  [/articol|\barticles?\b|আর্টিকেল/u,'articles'],
  [/reflexiv|riflessiv|প্রত্যাবর্তী/u,'reflexives'],
  [/preposizion|preposition|al scuola/u,'prepositions'],
  [/congiuntivo|subjunctive/u,'subjunctive'],
  [/condizional|condition|vorrei/u,'condition'],
  [/presente|present tense|io andare/u,'present'],
];
const corrections=[
  ['io vado al scuola','Io vado a scuola.','prepositions'],
  ['io andare a scuola','Io vado a scuola.','present'],
  ['ho andato a scuola','Sono andato a scuola. / Sono andata a scuola.','auxiliaries'],
  ['io sono diciotto anni','Ho diciotto anni.','age'],
  ['noi parla italiano','Noi parliamo italiano.','present'],
  ['io studiamo','Io studio.','present'],
  ['lui sono','Lui è.','present'],
  ['due libro','due libri','plural'],
  ['la libro','il libro','articles'],
  ['io abito a italia','Io abito in Italia.','prepositions'],
  ['non io capisco','Io non capisco.','negative'],
  ['posso entro','Posso entrare?','modals'],
  ['i miei madre','mia madre','possessive'],
  ['ci sono una penna','C’è una penna.','there-is'],
] as const;

function explainCorrection(topic:(typeof corrections)[number][2],language:LearningLanguage){
  if(topic==='age') return reply(select(pack(
    'Use avere + number + anni to say your age: ho diciotto anni.',
    'বয়স বলতে avere + সংখ্যা + anni ব্যবহার করো। Ho diciotto anni মানে আমার বয়স আঠারো বছর।',
    'Per indicare l’età si usa avere + numero + anni: ho diciotto anni.'),language));
  return explain({kind:'grammar',id:topic},'grammar',language);
}

export function writingFeedback(value:string,language:LearningLanguage){
  const query=' '+normalized(value)+' ';
  return corrections.filter(([from])=>query.includes(' '+from+' ')).slice(0,4).map(([from,model,topic])=>({
    from,model,reason:explainCorrection(topic,language).feedback,
  }));
}
function resolveQuestion(prompt:string,mode:TutorMode):ExplainRef|undefined {
  const query=normalized(prompt);
  const day=query.match(/\b(?:lesson|day|lezione|giorno) (\d{1,2})\b/)?.[1];
  if(day&&lessons[Number(day)-1])return {kind:'lesson',day:Number(day)};
  const sentence=lessons.find(item=>normalized(item.italian)===query||query.includes(normalized(item.italian)));
  if(sentence)return {kind:'lesson',day:sentence.day};
  const school=academic.findIndex(row=>query.includes(normalized(row[3])));
  if(school>=0)return {kind:'school',index:school};
  const tense=tenses.find(t=>t!=='Presente'&&query.includes(normalized(t)))??'Presente';
  const verb=verbs.find(item=>(' '+query+' ').includes(' '+normalized(item.it)+' '));
  if(verb&&(mode!=='Translate'||query===normalized(verb.it)))return {kind:'verb',id:verb.it,tense};
  const concept=concepts.find(([pattern])=>pattern.test(query));
  if(concept)return {kind:'grammar',id:concept[1]};
  const tokens=' '+query+' ';
  const quoted=Array.from(prompt.matchAll(/[«“"]([^»”"]{1,100})[»”"]/g),quote=>normalized(quote[1]));
  const word=words.find(w=>normalized(w.it)===query||normalized(w.example)===query||quoted.includes(normalized(w.it))||
    (mode==='Translate'&&(w.meanings.some(meaning=>normalized(meaning)===query)||normalized(w.bangla.meaning)===query)))
    ??(mode==='Translate'?words.filter(w=>normalized(w.it).length>2&&tokens.includes(' '+normalized(w.it)+' ')).sort((a,b)=>b.it.length-a.it.length)[0]:undefined);
  return word?{kind:'word',id:word.it}:undefined;
}
export function tutorAnswer(prompt:string,mode:TutorMode,language:LearningLanguage,last?:BuiltReply):BuiltReply {
  if(last?.quiz){
    const correct=matches(prompt,last.quiz.answers);
    return {...reply(select(correct?pack('Correct.','সঠিক।','Corretto.'):pack(
      'That doesn’t match the stored answer key. Compare it with the model.',
      'সংরক্ষিত উত্তরের সঙ্গে এটি মেলেনি। নমুনার সঙ্গে মিলিয়ে দেখো।',
      'La risposta non coincide con il modello.'),language),last.quiz.answers.join(' / ')),ref:last.ref};
  }
  if(mode==='Conversation'){
    const prior=last?.role;
    const query=normalized(prompt);
    const selected=dialogs.findIndex(row=>query.includes(normalized(row[0])));
    const index=selected>=0?selected:prior?.index??0;
    const turn=selected>=0?0:(prior?.turn??-1)+1;
    const [,role,line,en,instruction,model]=dialogs[index];
    const [follow,followEn,followInstruction,followModel]=followUps[index];
    const scene=turn%2===0?[line,en,instruction,model]:[follow,followEn,followInstruction,followModel];
    return {...reply(role+': '+scene[0]+'\n'+select(pack(scene[1],'ইতালীয় ভাষায় পরিস্থিতি অনুযায়ী উত্তর দাও।',scene[0]),language),
      prior?(turn%2===0?followModel:model):'',language==='en'||language==='both'?scene[2]:scene[0]),role:{index,turn}};
  }
  const query=normalized(prompt);
  const answerLanguage=/in (bangla|bengali)|বাংলায়|in bengalese/u.test(query)?'bn':
    /in english|ইংরেজিতে|in inglese/u.test(query)?'en':
    /in italian|in italiano|ইতালীয় ভাষায়/u.test(query)&&mode==='Explain'?'it':language;
  const fix=corrections.find(([input])=>(' '+query+' ').includes(' '+input+' '));
  if(fix&&(mode==='Writing correction'||mode==='Explain')){
    const result=explainCorrection(fix[2],answerLanguage);
    return {...result,example:fix[1]};
  }
  const prior=last?.ref;
  const follow=/\b(why|simpler|another example|again|word by word|more|perché|ancora)\b|আরও|কেন|উদাহরণ/u.test(query);
  const ref=resolveQuestion(prompt,mode)??(follow?prior:undefined);
  if(ref){
    const action:ExplanationAction=/word by word|শব্দে শব্দে|parola per parola/u.test(query)?'words':
      mode==='Strict teacher'||/test me|quiz|পরীক্ষা/u.test(query)?'quiz':
      /another example|উদাহরণ|altro esempio/u.test(query)?'example':
      /simpler|সহজ|semplice/u.test(query)?'simple':'grammar';
    return explain(ref,action,answerLanguage);
  }
  if(mode==='School question'){
    const command=academic.map(row=>row[1]).find(word=>(' '+query+' ').includes(' '+normalized(word)+' '));
    if(command)return reply(command+' · '+select(schoolGuidance(command),answerLanguage),'',select(pack(
      'What text, calculation or topic goes with the question?','প্রশ্নটির সঙ্গে কোন লেখা, হিসাব বা বিষয় দেওয়া হয়েছে?','Quale testo, calcolo o argomento accompagna la domanda?'),answerLanguage));

  }
  return reply(select(pack(
    'I don’t have a verified answer for that in the built-in tutor. Try a single Italian word, a lesson number, a tense, or a grammar topic. For open-ended writing, use the optional AI tutor if enabled.',
    'এই প্রশ্নের যাচাই করা উত্তর এই শিক্ষকের কাছে নেই। একটি ইতালীয় শব্দ, পাঠের নম্বর, কাল বা ব্যাকরণের বিষয় দাও। মুক্ত লেখার জন্য চালু থাকলে ঐচ্ছিক এআই ব্যবহার করতে পারো।',
    'Non ho una risposta verificata. Prova con una parola, il numero di una lezione, un tempo o un argomento di grammatica.'),language),'','',true);
}
