import {readFileSync} from "node:fs";
import {describe,expect,it} from "vitest";
import {scenes,visualLessons} from "../data/visual-course";
import {verbs,conjugate} from "../data/lexiconVerbs";

describe("visual chapters",()=>{
  it("has two distinct fully scored lessons for each of A1, A2 and B1",()=>{
    for(const level of ["a1","a2","b1"])expect(visualLessons.filter(item=>item.level===level)).toHaveLength(2);
    expect(new Set(visualLessons.map(item=>item.id)).size).toBe(6);
    for(const item of visualLessons){
      expect(new Set(item.answers).size).toBe(3);
      expect(item.answers[item.correct]).toBeTruthy();
      expect(item.dialogue).toHaveLength(3);
      expect(item.rule[2]).toMatch(/\p{Script=Bengali}/u);
      const binary=readFileSync(new URL("../public/art/cefr/"+item.scene+".webp",import.meta.url));
      expect(binary.toString("ascii",8,12)).toBe("WEBP");
      expect(binary.byteLength).toBeLessThan(65000);
      expect(scenes[item.scene].alt.length).toBeGreaterThan(15);
    }
  });
  it("keeps the four highlighted andare examples consistent with the verb engine",()=>{
    const verb=verbs.find(item=>item.it==="andare")!;
    expect(conjugate(verb,"Presente",0)).toContain("vado");
    expect(conjugate(verb,"Passato prossimo",0)).toContain("sono andato");
    expect(conjugate(verb,"Imperfetto",0)).toContain("andavo");
    expect(conjugate(verb,"Futuro semplice",0)).toContain("andrò");
  });
});
