import {describe,expect,it} from 'vitest';
import {adaptiveProfile,availableAchievements,completedLessons,courseItems,courseOutcome,exerciseFor,gradeExercise,lessonDifficulty,listeningFallback,passedUnits,readCourseItems,reviewItems,unitItems,vocabularyOptions} from '../lib/course-practice';
import type {StudyEvent} from '../lib/types';

const start=Date.parse('2026-11-20T08:00:00Z');
const day=86_400_000;
function record(id:string,offset:number,key:string,data:StudyEvent['data'],kind='attempt'):StudyEvent {
  return {id,key,data,kind,at:new Date(start+offset).toISOString()};
}
const grammar=(id:string,offset:number,correct:boolean,assisted=false)=>record(id,offset,'course/1/run/0',{
  skill:'Grammar',item:'gap:1',correct,assisted,
});

describe('interactive course decks',()=>{
  it('provides a valid varied deck for every lesson, every checkpoint and repeated visits',()=>{
    const uniqueTranslation=new Set<string>();
    for(let number=1;number<=60;number++){
      const ids=courseItems(number,0,'standard');
      const items=ids.map(id=>exerciseFor(id));
      expect(readCourseItems(ids)).toEqual(ids);
      expect(items.map(item=>item?.kind)).toEqual(['build','gap','choice','match','flashcard','translate','listen','speak']);
      expect(new Set(items[3]?.pairs?.map(pair=>pair.it)).size).toBe(3);
      expect(items[3]?.pairs?.every(pair=>pair.bn&&pair.en)).toBe(true);
      expect(courseItems(number,1,'standard')).not.toEqual(ids);
      uniqueTranslation.add(ids[5]);
    }
    expect(uniqueTranslation.size).toBeGreaterThan(35);
    expect(exerciseFor(courseItems(1,0,'guided')[5])?.kind).toBe('flashcard');
    expect(exerciseFor(courseItems(1,0,'challenge')[4])?.kind).toBe('translate');
    for(let unit=1;unit<=4;unit++)for(let attempt=0;attempt<=2;attempt++){
      const ids=unitItems(unit,attempt);
      expect(readCourseItems(ids)).toEqual(ids);
      expect(ids).toHaveLength(5);
    }
    expect(readCourseItems(['verb:svegliarsi:Imperativo:0'])).toBeNull();
    expect(readCourseItems(['recall:1:99'])).toBeNull();
    expect(readCourseItems(['build:1','broken:63'])).toBeNull();
  });

  it('accepts alternate forms without flattening Italian accents',()=>{
    const gap=exerciseFor('gap:5')!;
    expect(gradeExercise('ALL’',gap.expected)).toBe(true);
    expect(gradeExercise('e',['è'])).toBe(false);
    expect(gradeExercise('  NOI   SIAMO ANDATE. ',['noi siamo andate'])).toBe(true);
    const flash=exerciseFor('flashcard:il libro')!;
    expect(vocabularyOptions(flash,'bn')[0]).toBe('বই');
    expect(new Set(vocabularyOptions(flash,'bn')).size).toBeGreaterThanOrEqual(3);
    const listen=exerciseFor('listen:1')!;
    expect(listeningFallback(listen,'bn')).toHaveLength(3);
    expect(listeningFallback(listen,'bn')[0]).toContain('আমার নাম সারা');
  });

  it('preserves historical day completion and awards checkpoints only when passed',()=>{
    const records=[record('a',0,'1',{},'lesson'),record('b',1,'1',{},'lesson'),
      record('c',2,'61',{},'lesson'),record('d',3,'unit:1',{passed:false},'course-round-end'),
      record('e',4,'unit:2',{passed:true},'course-round-end')];
    expect([...completedLessons(records)]).toEqual([1]);
    expect([...passedUnits(records)]).toEqual([2]);
    expect(availableAchievements(records)).toEqual(['First lesson','First checkpoint passed']);
    expect(courseOutcome(5,7,false)).toBe(true);
    expect(courseOutcome(4,7,false)).toBe(false);
    expect(courseOutcome(4,5,true)).toBe(true);
    expect(courseOutcome(3,5,true)).toBe(false);
  });
});

describe('adaptive review evidence',()=>{
  it('queues repeated errors after ten minutes and changes the question for a repair',()=>{
    const records=[grammar('wrong-a',0,false),grammar('wrong-b',1,false),
      grammar('hinted',2,true,true)];
    expect(reviewItems(records,start+5*60_000)).toEqual([]);
    const profile=adaptiveProfile(records,start+11*60_000);
    expect(lessonDifficulty(profile.topics,1)).toBe('guided');
    expect(profile.review[0].errors).toBe(2);
    const due=reviewItems(records,start+11*60_000);
    expect(due[0]).toMatch(/^recall:1:/);
    expect(exerciseFor(due[0])?.topic).toBe('lesson:1');
    expect(exerciseFor(due[0])?.prompt).not.toBe(exerciseFor('gap:1')?.prompt);
  });

  it('requires three unassisted successes a day apart and tracks skills independently',()=>{
    const records=[grammar('one',0,true),grammar('same-day',1000,true),grammar('two',day,true),
      grammar('hinted',2*day,true,true),grammar('three',3*day,true),
      record('read',0,'lesson:reading',{skill:'Reading',item:'listen:1',correct:true}),
      record('oral',0,'lesson:speaking',{skill:'Speaking',item:'speak:1',correct:true,assessment:'self-check'},'reflection')];
    expect(adaptiveProfile(records,start+2*day).skills.find(s=>s.skill==='Grammar')?.retained).toBe(0);
    const profile=adaptiveProfile(records,start+3*day);
    expect(profile.skills.find(s=>s.skill==='Grammar')?.retained).toBe(1);
    expect(profile.skills.find(s=>s.skill==='Reading')?.practiced).toBe(1);
    expect(profile.skills.find(s=>s.skill==='Listening')?.practiced).toBe(0);
    expect(profile.skills.find(s=>s.skill==='Speaking')?.practiced).toBe(0);
    expect(lessonDifficulty(profile.topics,1,start+3*day)).toBe('challenge');
    expect(adaptiveProfile([...records,grammar('relapse',3*day+1,false)],start+3*day+2).skills.find(s=>s.skill==='Grammar')?.retained).toBe(0);
  });

  it('uses legacy verb, word and grammar evidence and honors vocabulary review dates',()=>{
    const events=[
      record('a',0,'andare',{skill:'Verbs',correct:false,tense:'Passato prossimo',person:0,mode:'Conjugation'}),
      record('b',0,'grammar:prepositions',{skill:'Grammar',correct:false}),
      record('c',0,'il libro',{correct:true,due:new Date(start+2*day).toISOString()},'review'),
    ];
    expect(reviewItems(events,start+day)).toEqual(expect.arrayContaining(['verb:andare:Passato prossimo:0','grammar:prepositions:practice']));
    expect(reviewItems(events,start+day)).not.toContain('flashcard:il libro');
    expect(reviewItems(events,start+3*day)).toContain('flashcard:il libro');
  });
});
