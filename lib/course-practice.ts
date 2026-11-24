import {lessons} from '../data/course';
import {courseBangla} from '../data/courseBangla';
import {grammarLibrary} from '../data/grammarLibrary';
import {words} from '../data/lexicon';
import {conjugate, persons, tenses, verbs} from '../data/lexiconVerbs';
import {tenseGuide,tenseItalian} from '../data/verbTenses';
import {matches} from './review';
import type {StudyEvent} from './types';

export const courseSkills = ['Vocabulary','Verbs','Grammar','Reading','Writing','Listening','Speaking'] as const;
export type CourseSkill=typeof courseSkills[number];
type Cue={en:string;bn?:string;it?:string};
export type CourseExercise={
  id:string;
  kind:'build'|'gap'|'choice'|'translate'|'listen'|'speak'|'match'|'flashcard'|'verb';
  topic:string;
  skill:CourseSkill;
  clue?:Cue;
  detail?:Cue;
  prompt?:string;
  expected:string[];
  choices?:string[];
  pairs?:{it:string;en:string;bn:string}[];
  audio?:string;
};
const wordByName=new Map(words.map(word=>[word.it,word]));
const verbByName=new Map(verbs.map(verb=>[verb.it,verb]));
const grammarById=new Map(grammarLibrary.map(topic=>[topic.id,topic]));
const levelWords=[
  ['ciao','grazie','buongiorno','il libro','la penna','la scuola','il treno','la fermata','il pane','il caffè','la chiave','la sedia','la mela','oggi','per favore'],
  ['svegliarsi','potere','il biglietto','la stazione','scrivere','ieri','il medico','il quaderno','la borsa','l’autobus','domani','perché','il portafoglio','la febbre','il treno'],
  ['quando','mi scusi','potere','la domanda','il compagno','la biblioteca','invece','la storia','la farmacia','il computer','il professore','il documento','puoi ripetere','quindi','il biglietto'],
  ['prima','il motivo','la causa','il vantaggio','la scelta','l’annuncio','il binario','il rimborso','il confronto','l’esempio','la soluzione','il capitolo','la frase','l’articolo','la proposta'],
];
const dayMs=86_400_000;

export function exerciseFor(id:string):CourseExercise|null {
  const [kind, key, variant]=id.split(':');
  const lesson=/^[1-9]\d?$/.test(key)?lessons[Number(key)-1]:undefined;
  if(lesson && ['build','gap','choice','listen','speak','match','recall'].includes(kind)){
    const bangla=courseBangla[lesson.day-1];
    const clue={en:lesson.english,bn:bangla.example};
    const detail={en:lesson.rule,bn:bangla.rule};
    const scope={id,topic:'lesson:'+lesson.day,detail};
    switch(kind){
      case 'build':return {...scope,kind,skill:'Writing',clue,expected:[lesson.italian]};
      case 'gap':return {...scope,kind,skill:'Grammar',prompt:lesson.gap.text,clue:{en:lesson.gap.meaning},expected:lesson.gap.answers};
      case 'recall': {
        const index=Number(variant);
        if(!Number.isInteger(index)||index<0||index>=lesson.chunks.length)return null;
        const part=lesson.chunks[index];
        const prompt=lesson.chunks.map((chunk,i)=>i===index?'___':chunk.it).join(' ');
        return {...scope,kind:'gap',skill:'Grammar',prompt,expected:[part.it],clue:{en:part.en},detail};
      }
      case 'choice':return {...scope,kind,skill:'Reading',prompt:lesson.check.question,expected:[lesson.check.correct],
        detail:{en:lesson.check.reason,bn:bangla.rule},choices:lesson.check.choices};
      case 'listen':return {...scope,kind,skill:'Listening',audio:lesson.italian,expected:[lesson.italian],detail:clue};
      case 'speak':return {...scope,kind,skill:'Speaking',clue,expected:[lesson.italian],audio:lesson.italian};
      case 'match': {
        const start=Math.floor((lesson.day-1)/15)*15;
        const pool=wordPool(start);
        const variation=/^\d+$/.test(variant??'')?Number(variant)%pool.length:0;
        const offset=(lesson.day-1+variation)%pool.length;
        const pairs=[0,1,2].map(i=>pool[(offset+i)%pool.length]).map(word=>({it:word.it,en:word.meanings[0],bn:word.bangla.meaning}));
        return {...scope,kind,skill:'Vocabulary',topic:'matching:'+lesson.day,pairs,expected:pairs.map(pair=>pair.it)};
      }
    }
  }
  const word=wordByName.get(key);
  if(word && (kind==='flashcard'||kind==='translate')){
    const clue={en:word.meanings[0],bn:word.bangla.meaning,it:word.example.replace(word.it,'___')};
    return {id,kind,skill:'Vocabulary',topic:'word:'+key,clue,prompt:kind==='flashcard'?word.it:undefined,
      expected:[word.it],detail:{en:word.english,bn:word.bangla.example,it:word.example}};
  }
  const grammar=grammarById.get(key);
  if(kind==='grammar'&&grammar){
    const drill=variant==='revision'?grammar.revision:grammar.practice;
    return {id,kind:'gap',skill:'Grammar',topic:'grammar:'+key,prompt:drill.prompt,expected:drill.answers,
      clue:grammar.rule,detail:{en:drill.en,bn:drill.bn,it:drill.it}};
  }
  const verb=verbByName.get(key);
  if(kind==='verb'&&verb){
    const tense=tenses.find(value=>value===variant)??'Presente';
    const person=Number(id.split(':')[3]??0);
    const expected=conjugate(verb,tense,person);
    if(!expected.length)return null;
    return {id,kind,skill:'Verbs',topic:'verb:'+key+':'+tense,expected,
      prompt:verb.it+' · '+persons[person]+' · '+tenseGuide[tense][1],
      clue:{en:verb.meanings[0],bn:verb.bangla.meaning,it:verb.example},
      detail:{en:tenseGuide[tense][3],bn:tenseGuide[tense][4],it:tenseItalian[tense]}};
  }
  return null;
}

function wordPool(chapterStart:number) {
  const candidates=levelWords[chapterStart/15].map(key=>wordByName.get(key.replaceAll('’',"'"))).filter(word=>word!==undefined);
  const unique=new Set<string>();
  return candidates.filter(word=>{
    const meanings=[word.meanings[0],word.bangla.meaning];
    if(meanings.some(meaning=>unique.has(meaning)))return false;
    meanings.forEach(meaning=>unique.add(meaning));
    return true;
  });
}

export function courseItems(day:number, pastRounds:number, level:'guided'|'standard'|'challenge') {
  const start=Math.floor((day-1)/15)*15;
  const pool=wordPool(start);
  const word=pool[(day-1+pastRounds)%pool.length];
  const listenDay=start+((day+pastRounds+3)%15)+1;
  return [
    'build:'+day,'gap:'+day,'choice:'+day,'match:'+day+(pastRounds?':'+pastRounds:''),
    (level==='challenge'?'translate:':'flashcard:')+word.it,
    (level==='guided'?'flashcard:':'translate:')+pool[(day+pastRounds+1)%pool.length].it,
    'listen:'+listenDay,'speak:'+day,
  ];
}

export function unitItems(unit:number, pastRounds:number){
  const start=(unit-1)*15;
  const offset=pastRounds%3;
  return ['gap:'+(start+2+offset),'choice:'+(start+5+offset),'build:'+(start+8+offset),
    'listen:'+(start+11+offset),'match:'+(start+13+offset)];
}

export function lessonDayFromKey(key:string) {
  const day=Number(key);
  return Number.isInteger(day)&&String(day)===key&&day>=1&&day<=60?day:null;
}

export function completedLessons(records:StudyEvent[]) {
  return new Set(records.filter(item=>item.kind==='lesson').map(item=>lessonDayFromKey(item.key)).filter(day=>day!==null));
}

export function passedUnits(records:StudyEvent[]) {
  return new Set(records.filter(item=>item.kind==='course-round-end'&&/^unit:[1-4]$/.test(item.key)&&item.data.passed===true).map(item=>Number(item.key.slice(5))));
}

export function courseOutcome(score:number,total:number,unit:boolean) {
  return total>0 && score>=Math.ceil(total*(unit ? .8 : 2/3));
}

export function readCourseItems(value:unknown):string[]|null {
  return Array.isArray(value)&&value.length>0&&value.length<=12&&
    value.every(id=>typeof id==='string'&&id.length<=160&&exerciseFor(id)!==null)?value:null;
}

type Evidence={topic:string;skill:CourseSkill;at:number;correct:boolean;due?:number;item?:string};
type TopicState={topic:string;skill:CourseSkill;streak:number;lastSuccess:number;errors:number;due:number;item?:string};
function evidence(record:StudyEvent):Evidence|null {
  const {kind,key,data}=record;
  if(typeof data.correct!=='boolean'||(kind!=='attempt'&&kind!=='review')||data.assessment==='self-check'||(data.correct&&data.assisted===true))return null;
  const at=Date.parse(record.at);
  if(!Number.isFinite(at))return null;
  const entry={at,correct:data.correct};
  const item=typeof data.item==='string'?exerciseFor(data.item):null;
  if(item && courseSkills.includes(data.skill as CourseSkill)){
    return {...entry,topic:item.topic,skill:data.skill as CourseSkill,item:item.kind==='speak'?undefined:item.id};
  }
  if(kind==='review'&&wordByName.has(key)){
    const due=typeof data.due==='string'?Date.parse(data.due):NaN;
    return {...entry,topic:'word:'+key,skill:'Vocabulary',due:Number.isFinite(due)?due:undefined,item:'flashcard:'+key};
  }
  if(data.skill==='Vocabulary'&&wordByName.has(key))return {...entry,topic:'word:'+key,skill:'Vocabulary',item:'flashcard:'+key};
  if(data.skill==='Verbs'&&verbByName.has(key)){
    const selected=tenses.find(tense=>data.tense===tense)??'Presente';
    if(data.mode && data.mode!=='Conjugation')return {...entry,topic:'verb:'+key+':'+String(data.mode),skill:'Verbs'};
    const id='verb:'+key+':'+selected+':'+(Number.isInteger(data.person)?data.person:0);
    return {...entry,topic:'verb:'+key+':'+selected,skill:'Verbs',item:exerciseFor(id)?id:undefined};
  }
  if(key.startsWith('grammar:')&&grammarById.has(key.slice(8))){
    return {...entry,topic:key,skill:'Grammar',item:key+':revision'};
  }
  if(key.startsWith('course/') && typeof data.day==='number'){
    const skill=data.skill==='grammar'?'Grammar':data.skill==='sentence building'?'Writing':'Reading';
    const type=skill==='Grammar'?'gap':skill==='Writing'?'build':'choice';
    return {...entry,topic:'lesson:'+data.day,skill,item:type+':'+data.day};
  }
  const skill=courseSkills.find(name=>name.toLowerCase()===String(data.skill).toLowerCase());
  return skill?{...entry,topic:key,skill}:null;
}

export function adaptiveProfile(records:StudyEvent[], now=Date.now()) {
  const states=new Map<string,TopicState>();
  const seen=new Set<string>();
  const entries=[...records].sort((a,b)=>a.at.localeCompare(b.at)||a.id.localeCompare(b.id));
  for(const record of entries){
    if(seen.has(record.id))continue;
    seen.add(record.id);
    const item=evidence(record);
    if(!item||item.at>now)continue;
    const key=item.skill+'|'+item.topic;
    const state=states.get(key)??{topic:item.topic,skill:item.skill,streak:0,lastSuccess:0,errors:0,due:0};
    if(item.correct){
      if(!state.streak||item.at-state.lastSuccess>=dayMs){
        state.streak++;
        state.lastSuccess=item.at;
      }
      state.errors=0;
    }else{
      state.streak=0;
      state.errors++;
    }
    state.due=item.due??(item.correct?state.lastSuccess+dayMs*Math.min(14,2**(state.streak-1)):item.at+10*60_000);
    state.item=item.item??state.item;
    states.set(key,state);
  }
  const topics=[...states.values()];
  const review=topics.filter(item=>item.item&&item.due<=now).sort((a,b)=>b.errors-a.errors||a.due-b.due);
  const skills=courseSkills.map(skill=>{
    const relevant=topics.filter(item=>item.skill===skill);
    return {skill,practiced:relevant.length,retained:relevant.filter(item=>item.streak>=3&&item.due>now).length};
  });
  return {topics,review,skills};
}

export function lessonDifficulty(topics:TopicState[],day:number,now=Date.now()){
  const relevant=topics.filter(item=>item.topic==='lesson:'+day);
  if(relevant.some(item=>item.errors>=2))return 'guided';
  if(relevant.some(item=>item.streak>=3&&item.due>now))return 'challenge';
  return 'standard';
}

export function reviewItems(records:StudyEvent[],now=Date.now(),profile=adaptiveProfile(records,now)) {
  const selected=profile.review.slice(0,6).map(({item,streak,errors})=>{
    const exercise=exerciseFor(item!);
    if(!exercise)return null;
    if(exercise.kind==='flashcard'||exercise.kind==='translate')return (streak>=2?'translate:':'flashcard:')+exercise.topic.slice(5);
    if(exercise.topic.startsWith('grammar:'))return exercise.topic+':'+(item!.endsWith(':revision')?'practice':'revision');
    if(exercise.kind==='gap'&&exercise.topic.startsWith('lesson:')&&(errors||streak>=2)){
      const day=Number(exercise.topic.slice(7));
      const chunks=lessons[day-1].chunks;
      const target=chunks.reduce((longest,chunk,i)=>chunk.it.length>chunks[longest].it.length?i:longest,0);
      return item!.startsWith('recall:')?'gap:'+day:'recall:'+day+':'+target;
    }
    if(exercise.kind==='verb'&&streak>=2){
      const [kind,verb,tense,person]=item!.split(':');
      const variant=[kind,verb,tense,(Number(person)+1)%6].join(':');
      return exerciseFor(variant)?variant:item!;
    }
    return item!;
  });
  return [...new Set(selected.filter(item=>item!==null))];
}

export function availableAchievements(records:StudyEvent[]){
  const lessons=completedLessons(records).size;
  const units=passedUnits(records).size;
  return [
    ...(lessons>=1?['First lesson']:[]),
    ...(lessons>=5?['Five lesson days']:[]),
    ...(units>=1?['First checkpoint passed']:[]),
    ...(lessons===60?['60-day path completed']:[]),
  ];
}

export function listeningFallback(item:CourseExercise,language:'en'|'bn'|'both'|'it') {
  if(item.kind!=='listen')return [];
  const day=Number(item.id.slice(7));
  const start=Math.floor((day-1)/15)*15;
  const days=[day,start+((day-start+3)%15)+1,start+((day-start+6)%15)+1];
  return [...new Set(days.map(value=>language==='bn'?courseBangla[value-1].example:
    language==='both'?lessons[value-1].english+' · '+courseBangla[value-1].example:lessons[value-1].english))];
}

export function vocabularyOptions(exercise:CourseExercise,language:'en'|'bn'|'both'|'it') {
  if(exercise.kind!=='flashcard')return [];
  const word=wordByName.get(exercise.topic.slice(5));
  if(!word)return [];
  const text=(item:typeof word)=>language==='bn'?item.bangla.meaning:
    language==='both'?item.meanings[0]+' · '+item.bangla.meaning:language==='it'?item.it:item.meanings[0];
  const sameTopic=words.filter(item=>item.topic===word.topic&&item.it!==word.it);
  const alternatives=sameTopic.length>=2?sameTopic:words.filter(item=>item.pos===word.pos&&item.it!==word.it);
  const start=words.indexOf(word)%Math.max(1,alternatives.length);
  return [text(word),...new Set([...alternatives.slice(start),...alternatives.slice(0,start)].map(text).filter(value=>value!==text(word)))].slice(0,4);
}

export const gradeExercise=(answer:string,expected:string[])=>matches(answer,expected);
