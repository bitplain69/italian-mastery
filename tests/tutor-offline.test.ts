import {describe,expect,it} from 'vitest';
import {explain,tutorAnswer} from '../lib/built-in-tutor';
import {lessons} from '../data/course';

describe('built-in tutor',()=>{
  it('can explain every lesson in English and Bangla without any provider',()=>{
    for(const lesson of lessons){
      expect(explain({kind:'lesson',day:lesson.day},'english','bn').feedback).toContain(lesson.rule);
      expect(explain({kind:'lesson',day:lesson.day},'bangla','en').feedback).toMatch(/\p{Script=Bengali}/u);
      expect(explain({kind:'lesson',day:lesson.day},'words','both').feedback).toContain(lesson.chunks[0].en);
    }
  });
  it('uses the current question to explain the rule, and preserves it for follow-ups',()=>{
    const answer=tutorAnswer('Why do we say sono andato instead of ho andato?','Explain','both');
    expect(answer.ref).toEqual({kind:'grammar',id:'auxiliaries'});
    expect(answer.feedback).toContain('essere');
    expect(answer.feedback).toMatch(/\p{Script=Bengali}/u);
    expect(tutorAnswer('Give another example','Explain','bn',answer).example).toMatch(/mangiato/);
    const exercise=explain({kind:'practice',id:'gap:1'},'mistake','en','chiamare');
    expect(exercise.feedback).toContain('chiamare');
    expect(exercise.example).toContain('chiamo');
  });
  it('checks a quiz answer and provides stored corrections',()=>{
    const quiz=tutorAnswer('Test me on essere in the presente.','Strict teacher','en');
    expect(quiz.quiz?.answers).toContain('sono');
    expect(tutorAnswer('SONO.','Strict teacher','en',quiz).feedback).toBe('Correct.');
    expect(tutorAnswer('Io vado al scuola.','Writing correction','bn').example).toBe('Io vado a scuola.');
    const age=tutorAnswer('Io sono diciotto anni.','Writing correction','en');
    expect(age.example).toBe('Ho diciotto anni.');
    expect(age.feedback).toContain('avere + number + anni');
  });
  it('advances a clearly scripted conversation and identifies unknown prompts',()=>{
    const start=tutorAnswer('Coffee shop','Conversation','en');
    expect(start.feedback).toContain('Che cosa prende?');
    const next=tutorAnswer('Un caffè, per favore.','Conversation','en',start);
    expect(next.role?.turn).toBe(1);
    expect(next.feedback).not.toEqual(start.feedback);
    expect(tutorAnswer('Create a literary essay on the unknown zzz topic','Explain','en').uncertain).toBe(true);
  });
});
