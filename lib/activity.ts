import {useEffect} from 'react';
import type {PageProps} from './types';
/** Only focused, visible study time within 90 seconds of interaction is counted. */
export function useStudyTime(save:PageProps['save'],enabled:boolean,scope:string|null){
  useEffect(()=>{
    if(!enabled)return;
    let cursor=Date.now(),lastInteraction=cursor,active=document.visibilityState==='visible'&&document.hasFocus(),balance=0;
    const collect=()=>{
      const now=Date.now();
      if(active)balance+=Math.max(0,Math.min(now,lastInteraction+90000)-cursor);
      cursor=now;
    };
    const flush=()=>{
      collect();
      const seconds=Math.floor(balance/1000);
      if(seconds>0){balance-=seconds*1000;save('study',crypto.randomUUID(),{seconds});}
    };
    const activate=()=>{collect();lastInteraction=Date.now();active=document.visibilityState==='visible'&&document.hasFocus();};
    const suspend=()=>{flush();active=false;};
    const visibility=()=>{if(document.hidden)suspend();else activate();};
    const interact=()=>{collect();lastInteraction=Date.now();};
    window.addEventListener('focus',activate);window.addEventListener('blur',suspend);
    window.addEventListener('pagehide',suspend);document.addEventListener('visibilitychange',visibility);
    window.addEventListener('pointerdown',interact);window.addEventListener('keydown',interact);window.addEventListener('scroll',interact,true);
    const timer=window.setInterval(flush,30000);
    return ()=>{clearInterval(timer);window.removeEventListener('focus',activate);window.removeEventListener('blur',suspend);
      window.removeEventListener('pagehide',suspend);document.removeEventListener('visibilitychange',visibility);
      window.removeEventListener('pointerdown',interact);window.removeEventListener('keydown',interact);window.removeEventListener('scroll',interact,true);};
  },[enabled,save,scope]);
}
