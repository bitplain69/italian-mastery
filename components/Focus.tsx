'use client';
import {useEffect, useRef, useState} from 'react';
import type {StudyEvent} from '../lib/types';
import {preferences} from '../lib/study';

type Timer = { phase:'study'|'break'; remaining:number; end:number|null; focused:boolean };
const key = 'italian-mastery:focus-timer:v1';
const timeLeft = (value:Timer) => value.end === null ? value.remaining : Math.max(0, Math.ceil((value.end - Date.now()) / 1000));
const format = (seconds:number) => Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');

function readTimer(minutes:number):Timer {
  const fallback:Timer = {phase:'study', remaining:minutes*60, end:null, focused:false};
  try {
    const value:Partial<Timer> = JSON.parse(sessionStorage.getItem(key) || 'null') || {};
    if ((value.phase !== 'study' && value.phase !== 'break') || typeof value.remaining !== 'number' || !Number.isFinite(value.remaining)
        || value.remaining < 0 || value.remaining > 3600 || (value.end !== null && (typeof value.end !== 'number' || !Number.isFinite(value.end)))
        || typeof value.focused !== 'boolean') return fallback;
    return value as Timer;
  } catch { return fallback; }
}

export default function Focus({records}:{records:StudyEvent[]}) {
  const settings = preferences(records);
  const dialog = useRef<HTMLDialogElement>(null);
  const [timer, setTimer] = useState<Timer|null>(null);
  const [remaining, setRemaining] = useState(0);
  const [message, setMessage] = useState('');
  const [open, setOpen] = useState(false);
  useEffect(() => {
    setTimer(readTimer(settings.focus));
  }, [settings.focus]);

  useEffect(() => {
    if (!timer) return;
    try { sessionStorage.setItem(key, JSON.stringify(timer)); } catch { /* Timer still works in memory. */ }
    document.body.classList.toggle('focused', timer.focused);
    const tick = () => {
      const left = timeLeft(timer);
      setRemaining(left);
      if (timer.end !== null && left === 0) {
        const nextPhase = timer.phase === 'study' ? 'break' : 'study';
        setTimer({phase:nextPhase, remaining:(nextPhase === 'study' ? settings.focus : settings.break)*60, end:null, focused:timer.focused});
        setMessage(nextPhase === 'break' ? 'Study session finished. Start your break when ready.' : 'Break finished. Your next study session is ready.');
      }
    };
    tick();
    const id = timer.end !== null ? window.setInterval(tick, 250) : undefined;
    return () => { if (id !== undefined) window.clearInterval(id); document.body.classList.remove('focused'); };
  }, [timer, settings.focus, settings.break]);

  const toggle = () => {
    if (!timer) return;
    setMessage('');
    const seconds = timeLeft(timer);
    setTimer({...timer, remaining:seconds, end: timer.end === null ? Date.now() + seconds*1000 : null});
  };
  const reset = (phase:'study'|'break') => {
    if (timer) setTimer({...timer, phase, end:null, remaining:(phase === 'study' ? settings.focus : settings.break)*60});
    setMessage('');
  };
  const show = () => {
    dialog.current?.showModal();
    setOpen(true);
  };
  const phase = timer?.phase === 'break' ? 'Break' : 'Study';
  return <div className="focus-tools">
    <button type="button" className="btn secondary focus-launch" aria-haspopup="dialog" onClick={show}>
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="12" cy="14" r="8"/><path d="M9 2h6M12 2v4m6 1 2-2m-8 5v4l3 2"/></svg>
      <span>{timer?.end ? phase + ' · ' + format(remaining) : timer?.focused ? 'Focus controls' : 'Focus timer'}</span>
    </button>
    <dialog ref={dialog} aria-labelledby="focus-title" className="focus-dialog panel" onClose={()=>setOpen(false)}>
      <div className="row"><h2 id="focus-title">Focus timer</h2><button className="btn secondary" type="button" onClick={()=>dialog.current?.close()}>Close</button></div>
      <div className="row" aria-label="Timer phase">
        <button className="btn secondary" aria-pressed={timer?.phase === 'study'} onClick={()=>reset('study')}>Study</button>
        <button className="btn secondary" aria-pressed={timer?.phase === 'break'} onClick={()=>reset('break')}>Break</button>
      </div>
      <p className="focus-count" role="timer" aria-live="off" aria-label={phase + ' time remaining'}>{format(remaining)}</p>
      <div className="row"><button type="button" className="btn" onClick={toggle}>{timer?.end ? 'Pause timer' : 'Start timer'}</button>
      <button type="button" className="btn secondary" onClick={()=>reset(timer?.phase || 'study')}>Reset timer</button></div>
      <label className="focus-check"><input type="checkbox" checked={timer?.focused || false} onChange={event => timer && setTimer({...timer, focused:event.target.checked})}/> Hide navigation while studying</label>
      <p role="status">{open && message}</p>
    </dialog>
    {!open && message && <p role="status" className="focus-status">{message}</p>}
  </div>;
}
