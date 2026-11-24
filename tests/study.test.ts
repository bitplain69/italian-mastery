import {describe,expect,it} from 'vitest';
import {preferences, plan, summarize, timeMinutes, localDay} from '../lib/study';
import type {StudyEvent} from '../lib/types';

let i=0;
function record(kind:string,key:string,data:Record<string,unknown>,at='2026-11-23T09:00:00Z'):StudyEvent {
  return {id:String(++i),kind,key,data,at};
}
const set=(key:string,value:unknown)=>record('setting',key,{value});
describe('learning evidence',()=>{
  it('shows a blank notebook before attempts or study',()=>{
    expect(summarize([])).toMatchObject({seconds:0,reviewed:0,words:0,retained:0,due:0,lessons:0,mistakes:[],skills:[]});
  });
  it('deduplicates copied events and repeated lesson completions',()=>{
    const a=record('study','session',{seconds:80});
    expect(summarize([a,a,record('lesson','1',{}),record('lesson','1',{})])).toMatchObject({seconds:80,lessons:1});
  });
  it('requires a correct delayed review, loses retention after a miss, and counts the latest due date',()=>{
    const a=record('review','casa',{correct:true,due:'2026-11-24T09:00:00Z'});
    const b=record('review','casa',{correct:true,due:'2026-11-28T09:00:00Z'},'2026-11-24T10:00:00Z');
    const c=record('review','casa',{correct:false,due:'2026-11-26T10:00:00Z'},'2026-11-25T10:00:00Z');
    expect(summarize([a],new Date(a.at)).retained).toBe(0);
    expect(summarize([a,b],new Date(b.at))).toMatchObject({retained:1,due:0,reviewed:2,correctReviews:2});
    expect(summarize([a,b,c],new Date('2026-11-26T10:00:01Z'))).toMatchObject({retained:0,due:1});
  });
  it('ignores self-assessed answers in objective scores, groups repeat mistakes',()=>{
    const a=record('attempt','q',{skill:'verbs',correct:false,prompt:'Tu / essere',expected:'sei',answer:'sono'});
    const b=record('reflection','x',{skill:'speaking',correct:true});
    const s=summarize([a,{...a,id:'again'},b],new Date(a.at));
    expect(s.skills).toEqual([{name:'Verbs',total:2,correct:0,misses:2}]);
    expect(s.mistakes[0].count).toBe(2);
    expect(s.days.at(-1)?.graded).toBe(2);
    expect(s.days.at(-1)?.day).toBe(localDay(new Date(a.at)));
  });
});
describe('study planner',()=>{
  it('prioritizes due reviews and repeated mistakes',()=>{
    const now=new Date('2026-11-23T12:00:00Z');
    const miss=record('attempt','v',{skill:'grammar',correct:false,prompt:'Una casa or un casa?'});
    const rows=[record('review','casa',{due:'2026-11-23T00:00:00Z',correct:false}),miss,{...miss,id:'again'}];
    expect(plan(rows,now).filter(x=>!x.break).slice(0,3).map(x=>x.page)).toEqual(['reviews','grammar','verbs']);
  });
  it('drops remedial priority after a correct retry and offers harder practice for strong verb evidence',()=>{
    const missed=record('attempt','q',{skill:'verbs',correct:false,prompt:'Tu / essere',expected:'sei'});
    const right=record('attempt','q',{skill:'verbs',correct:true,prompt:'Tu / essere',expected:'sei'});
    const rows=[missed,{...missed,id:'second-miss'},right];
    expect(plan(rows)[0].title).toBe('Practise essential verbs');
    const growing=Array.from({length:20},(_,n)=>record('attempt','question'+n,{skill:'verbs',correct:true,prompt:'verb '+n}));
    expect(plan([...rows,...growing])[0].title).toBe('Use a verb in context');
  });
  it('keeps sessions and breaks inside each selected time window',()=>{
    for(const budget of [60,120,240,360])
      for(const t of ['08:01','08:20','09:00','10:24','15:00'])
        for(const focus of [5,12,25,60]) {
          const p=plan([set('budget',budget),set('end',t),set('focus',focus)]);
          expect(p.length).toBeGreaterThan(0);
          expect(p.every(b=>b.duration>0)).toBe(true);
          expect(p.at(-1)?.break).toBe(false);
          expect(p[0].start).toBe(480);
          expect(p.reduce((sum,b)=>sum+b.duration,0)).toBe(Math.min(budget,timeMinutes(t)-480));
          expect(p.every((b,i)=>i===0 || b.start===p[i-1].start+p[i-1].duration)).toBe(true);
        }
  });
  it('uses reasonable defaults for invalid restored settings',()=>{
    expect(preferences([set('break',0),set('focus',4000),set('theme','pink'),set('start','23:00'),set('end','12:00')])).toMatchObject({start:'08:00',end:'15:00',theme:'light',focus:25,break:5});
    expect(timeMinutes('19:71')).toBeNaN();
  });
});
