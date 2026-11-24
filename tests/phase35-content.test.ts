import {describe,expect,it} from 'vitest';
import {words,originalWords} from '../data/lexicon';
import {conjugate,gerund,groupOf,verbs,phaseOneVerbs} from '../data/lexiconVerbs';
import {grammarLibrary} from '../data/grammarLibrary';
import {academic,academicDrills} from '../data/skills';
import {readingPacks,schoolBangla} from '../data/workshops';
import {writingFeedback} from '../lib/built-in-tutor';
import {normalized} from '../lib/review';

describe('expanded curriculum',()=>{
  it('preserves legacy entries and validates multilingual coverage and article metadata',()=>{
    const ids=words.map(entry=>entry.it);
    expect(ids.slice(0,490)).toEqual(originalWords.map(entry=>entry.it));
    expect(new Set(ids.map(normalized)).size).toBe(ids.length);
    expect(new Set(words.map(entry=>entry.level))).toEqual(new Set(['Pre-A1','A1','A2','B1']));
    for(const item of words){
      expect(item.bangla.meaning).toMatch(/\p{Script=Bengali}/u);
      expect(item.bangla.example).toMatch(/\p{Script=Bengali}/u);
      expect(item.example.trim()&&item.english.trim()&&item.pos.trim()).toBeTruthy();
      if(item.pos==='noun'){
        expect(item.article).toMatch(/^(il|lo|la|l')$/);
        expect(item.gender).toMatch(/^(masculine|feminine)$/);
      }
    }
    expect(verbs.slice(0,133)).toEqual(phaseOneVerbs);
  });
  it('checks representative expanded verb patterns, accents and reflexive agreement',()=>{
    const v=(name:string)=>verbs.find(verb=>verb.it===name)!;
    expect(conjugate(v('toccare'),'Presente',1)).toEqual(['tocchi']);
    expect(conjugate(v('collegare'),'Futuro semplice',0)).toEqual(['collegherò']);
    expect(conjugate(v('assaggiare'),'Congiuntivo presente',4)).toEqual(['assaggiate']);
    expect(conjugate(v('inviare'),'Presente',1)).toEqual(['invii']);
    expect(conjugate(v('costruire'),'Presente',5)).toEqual(['costruiscono']);
    expect(conjugate(v('costruire'),'Congiuntivo imperfetto',2)).toEqual(['costruisse']);
    expect(conjugate(v('trasferirsi'),'Passato prossimo',5)).toEqual(['si sono trasferiti','si sono trasferite']);
    expect(conjugate(v('guarire'),'Passato prossimo',0)).toEqual(['sono guarito','sono guarita']);
    expect(gerund(v('concentrarsi'))).toBe('concentrandosi');
    expect(groupOf('trasferirsi')).toBe('-ire');
  });
  it('keeps grammar, reading, and school question answer keys linked to their prompts',()=>{
    expect(grammarLibrary).toHaveLength(30);
    expect(new Set(grammarLibrary.map(item=>item.id)).size).toBe(grammarLibrary.length);
    expect(schoolBangla).toHaveLength(academic.length);
    expect(academicDrills).toHaveLength(academic.length);
    expect(schoolBangla.every(line=>/\p{Script=Bengali}/u.test(line))).toBe(true);
    expect(new Set(readingPacks.map(pack=>pack.level))).toEqual(new Set(['Pre-A1','A1','A2','B1']));
    for(const pack of readingPacks){
      expect(pack.questions).toHaveLength(2);
      expect(pack.questions.every(q=>q.answers.length&&q.bn)).toBe(true);
      expect(pack.glossary.every(([term])=>normalized(pack.text).includes(normalized(term)))).toBe(true);
    }
  });
  it('flags only covered writing patterns and explains them in Bengali',()=>{
    const feedback=writingFeedback('Noi parla italiano. Poi io vado al scuola.','bn');
    expect(feedback.map(item=>item.model)).toEqual(['Io vado a scuola.','Noi parliamo italiano.']);
    expect(feedback.every(item=>/\p{Script=Bengali}/u.test(item.reason))).toBe(true);
    expect(writingFeedback('Mi piacerebbe provare questo esercizio.','en')).toEqual([]);
  });
});
