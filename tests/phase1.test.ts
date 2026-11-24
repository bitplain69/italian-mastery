import {describe,expect,it} from 'vitest';
import {lessons} from '../data/course';
import {courseBangla} from '../data/courseBangla';
import {grammarLibrary} from '../data/grammarLibrary';
import {words,originalWords} from '../data/lexicon';
import {conjugate,gerund,groupOf,originalVerbs,phaseOneVerbs,tenses,verbs} from '../data/lexiconVerbs';
import {matches} from '../lib/review';
import {preferences} from '../lib/study';

const bengali=/\p{Script=Bengali}/u;
const verb=(name:string)=>verbs.find(v=>v.it===name)!;

describe('trilingual study content',()=>{
  it('keeps all original entries and includes Bengali meanings and models',()=>{
    expect(originalWords).toHaveLength(490);
    expect(words.length).toBeGreaterThanOrEqual(1000);
    expect(originalVerbs).toHaveLength(113);
    expect(phaseOneVerbs).toHaveLength(133);
    expect(new Set(verbs.map(v=>v.it)).size).toBe(verbs.length);
    expect(verbs.length).toBeGreaterThanOrEqual(300);
    for(const item of [...words,...verbs]){
      expect(item.bangla.meaning).toMatch(bengali);
      expect(item.bangla.example).toMatch(bengali);
    }
    expect(courseBangla).toHaveLength(lessons.length);
    for(const row of courseBangla){
      expect(row.example).toMatch(bengali);
      expect(row.rule).toMatch(bengali);
    }
    expect(words.find(w=>w.it==='il libro')?.bangla.meaning).toBe('বই');
    expect(words.find(w=>w.it==='non capisco')?.bangla.example).toContain('বুঝি না');
  });

  it('uses backwards-compatible language events and ignores unknown settings',()=>{
    const setting=(value:string)=>({id:value,at:'2026-11-24T08:00:00Z',kind:'setting',key:'language',data:{value}});
    expect(preferences([]).language).toBe('en');
    expect(preferences([setting('bn'),setting('both'),setting('invalid')]).language).toBe('both');
    expect(preferences([setting('it')]).language).toBe('it');
  });

  it('includes teachable grammar topics and scores Bengali without removing vowel marks',()=>{
    expect(new Set(grammarLibrary.map(topic=>topic.level))).toEqual(new Set(['Pre-A1','A1','A2','B1']));
    for(const topic of grammarLibrary){
      expect(topic.rule.bn).toMatch(bengali);
      expect(topic.examples.every(row=>bengali.test(row.bn))).toBe(true);
      expect(topic.practice.answers[0]).not.toBe(topic.revision.answers[0]);
    }
    expect(matches('  আমি  যাই। ',['আমি যাই'])).toBe(true);
    expect(matches('আমি যাই',['আমরা যাই'])).toBe(false);
  });
});

describe('verb laboratory forms',()=>{
  it('fills all person slots in all fourteen tenses except unavailable commands',()=>{
    expect(tenses).toHaveLength(14);
    for(const v of verbs)for(const tense of tenses)for(let person=0;person<6;person++){
      const forms=conjugate(v,tense,person);
      if(tense==='Imperativo'&&(person===0||['potere','dovere'].includes(v.it)))expect(forms).toEqual([]);
      else expect(forms.every(form=>form.trim()&&!form.includes('undefined'))&&forms.length>0).toBe(true);
    }
  });

  it('uses the right helping verbs and accepts legitimate agreement variants',()=>{
    expect(conjugate(verb('andare'),'Passato prossimo',0)).toEqual(['sono andato','sono andata']);
    expect(conjugate(verb('mangiare'),'Trapassato prossimo',1)).toEqual(['avevi mangiato']);
    expect(conjugate(verb('venire'),'Futuro anteriore',3)).toEqual(['saremo venuti','saremo venute']);
    expect(conjugate(verb('vedere'),'Condizionale passato',2)).toEqual(['avrebbe visto','avrebbe veduto']);
    expect(conjugate(verb('svegliarsi'),'Congiuntivo trapassato',5)).toEqual(['si fossero svegliati','si fossero svegliate']);
    expect(matches('Si è svegliata.',conjugate(verb('svegliarsi'),'Passato prossimo',2))).toBe(true);
    expect(matches('si e svegliata',conjugate(verb('svegliarsi'),'Passato prossimo',2))).toBe(false);
  });

  it('handles irregular stems, spelling changes, commands and nonfinite forms',()=>{
    expect(conjugate(verb('dire'),'Passato remoto',3)).toEqual(['dicemmo']);
    expect(conjugate(verb('venire'),'Passato remoto',3)).toEqual(['venimmo']);
    expect(conjugate(verb('dare'),'Congiuntivo imperfetto',5)).toEqual(['dessero']);
    expect(conjugate(verb('potere'),'Passato remoto',0)).toEqual(['potei','potetti']);
    expect(conjugate(verb('cercare'),'Congiuntivo presente',4)).toEqual(['cerchiate']);
    expect(conjugate(verb('capire'),'Congiuntivo presente',5)).toEqual(['capiscano']);
    expect(conjugate(verb('piacere'),'Congiuntivo presente',2)).toEqual(['piaccia']);
    expect(conjugate(verb('andare'),'Imperativo',1)).toEqual(['va’','vai']);
    expect(conjugate(verb('lavarsi'),'Imperativo',3)).toEqual(['laviamoci']);
    expect(conjugate(verb('avere'),'Imperativo',4)).toEqual(['abbiate']);
    expect(gerund(verb('accorgersi'))).toBe('accorgendosi');
    expect(groupOf('svegliarsi')).toBe('-are');
  });
});
