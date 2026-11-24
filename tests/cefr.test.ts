import {describe,expect,it} from "vitest";
import {curriculum} from "../data/cefr";
import {lessons} from "../data/course";
import {isEvent,readBackup} from "../lib/event-format";

describe("CEFR curriculum",()=>{
  it("covers seven ordered levels without repurposing the original lesson identifiers",()=>{
    expect(curriculum.map(unit=>unit.id)).toEqual(["pre-a1","a1","a2","b1","b2","c1","c2"]);
    expect(lessons.map(lesson=>lesson.day)).toEqual(Array.from({length:60},(_,i)=>i+1));
  });

  it.each(curriculum)("has distinct answer keys and all skill activities at $title",unit=>{
    expect(unit.questions.map(item=>item.skill)).toEqual(["Reading","Listening","Grammar","Vocabulary"]);
    expect(new Set(unit.questions.map(item=>item.id)).size).toBe(4);
    for(const question of unit.questions){
      expect(new Set(question.choices).size).toBe(3);
      expect(question.choices[question.correct]).toBeTruthy();
      expect(question.reason.length).toBeGreaterThan(12);
    }
    expect(unit.rule.bn).toMatch(/\p{Script=Bengali}/u);
    expect(unit.words.length).toBeGreaterThanOrEqual(3);
    expect(unit.criteria.length).toBeGreaterThanOrEqual(2);
    expect(unit.listening).not.toEqual(unit.reading);
    expect(unit.writing).not.toEqual(unit.speaking);
  });

  it("accepts new progress and drafts beside old lesson records in sync and backups",()=>{
    const event={id:"4fa1d63a-b7d2-48d7-88a1-845305f2a90f",at:"2026-11-24T12:00:00.000Z"};
    const records=[
      {...event,kind:"lesson",key:"1",data:{score:4}},
      {...event,id:"4fa1d63a-b7d2-48d7-88a1-845305f2a90e",kind:"cefr-checkpoint",key:"b2",data:{score:3,total:4,passed:true}},
      {...event,id:"4fa1d63a-b7d2-48d7-88a1-845305f2a90d",kind:"cefr-writing",key:"b2",data:{text:"Benché sia difficile, ci provo."}},
    ];
    expect(records.every(isEvent)).toBe(true);
    expect(readBackup({records})).toEqual(records);
  });
});
