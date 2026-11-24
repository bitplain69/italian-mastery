import { lessons } from '../data/course';
import { words } from '../data/lexicon';
import { verbs } from '../data/lexiconVerbs';

function unique(label:string, keys:string[]) {
  const seen=new Set<string>();
  const duplicates=new Set<string>();
  for(const key of keys) {
    if(seen.has(key)) duplicates.add(key);
    seen.add(key);
  }
  if(duplicates.size) throw Error(label+' contains duplicate entries: '+[...duplicates].join(', '));
}
unique('Lessons',lessons.map(item=>String(item.day)));
unique('Vocabulary',words.map(item=>item.it));
unique('Verbs',verbs.map(item=>item.it));
if(lessons.length!==60 || lessons.some((lesson,index)=>lesson.day!==index+1 || !lesson.chunks.length || !lesson.check.choices.includes(lesson.check.correct))) {
  throw Error('The curriculum must contain 60 ordered, complete lessons.');
}
if(words.some(word=>!word.meanings[0]||!word.example||!word.english||!word.gloss.length)) throw Error('A vocabulary entry is incomplete.');
if(verbs.length<100 || verbs.some(verb=>verb.present.length!==6 || !verb.future || !verb.imperfect || !verb.part)) throw Error('The verb inventory is incomplete.');
console.log(JSON.stringify({lessons:lessons.length, words:words.length, verbs:verbs.length}, null, 2));
