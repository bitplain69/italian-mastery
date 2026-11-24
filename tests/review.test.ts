import {describe,expect,it} from 'vitest';
import {matches,scheduleReview} from '../lib/review';

describe('vocabulary recall and review',()=>{
  const now=new Date('2026-11-24T10:00:00Z');
  it('accepts punctuation and capitalization variants but preserves accents',()=>{
    expect(matches('  Hello! ',['hello','hi'])).toBe(true);
    expect(matches('e',['è'])).toBe(false);
  });
  it('grows the interval with successful recalls and resets after a lapse',()=>{
    expect(scheduleReview('easy',2,now).due).toBe('2026-11-28T10:00:00.000Z');
    expect(scheduleReview('forgotten',7,now)).toMatchObject({repetitions:0,due:'2026-11-24T10:10:00.000Z',correct:false});
  });
  it('repeats difficult material soon',()=>{
    expect(scheduleReview('difficult',0,now).due).toBe('2026-11-24T10:30:00.000Z');
  });
});
