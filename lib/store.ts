"use client";
import {useCallback,useEffect,useRef,useState} from "react";
import {isEvent,isObject,ordered,readBackup,uuidPattern} from "./event-format";
import type {StudyEvent} from "./types";

interface Identity { id:string; email:string; }
interface Snapshot {configured:boolean;user:Identity|null;}
interface LocalRow {e:StudyEvent;sent:boolean;}
const root="italian-mastery.v1.";
const sessionKey=root+"account";
const prefix=(owner:string)=>root+owner+".event.";
const validIdentity=(x:unknown):x is Identity=>isObject(x)&&typeof x.id==="string"&&uuidPattern.test(x.id)&&typeof x.email==="string";

function getIdentity():Identity|null {
  const raw=localStorage.getItem(sessionKey);
  if(!raw) return null;
  try{const x:unknown=JSON.parse(raw);return validIdentity(x)?x:null;}catch{return null;}
}
function loadRows(owner:string) {
  const rows:LocalRow[]=[]; const head=prefix(owner);
  for(let i=0;i<localStorage.length;i++) {
    const key=localStorage.key(i);
    if(!key?.startsWith(head)) continue;
    const item=localStorage.getItem(key); if(!item)continue;
    const row:unknown=JSON.parse(item);
    if(!isObject(row)||!isEvent(row.e)||row.e.id!==key.slice(head.length)) throw Error("A saved record is unreadable. Keep this browser's data and restore a backup before continuing.");
    rows.push({e:row.e,sent:row.sent===true});
  }
  return rows;
}
export async function appRequest(path:string, body?:unknown) {
  const response=await fetch(path,{method:body===undefined?"GET":"POST",credentials:"same-origin",cache:"no-store",
    headers:body===undefined?{}:{"Content-Type":"application/json"},body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(path==="/api/tutor"?46000:22000)});
  const result:unknown=await response.json();
  if(!response.ok||!isObject(result)) throw Error(isObject(result)&&typeof result.error==="string"?result.error:"The request failed. Try again when online.");
  return result;
}
function latestRows(owner:string){return ordered(loadRows(owner).map(r=>r.e));}
function storageIssue(error:unknown) {
  return error instanceof DOMException && error.name==="QuotaExceededError"?"Device storage is full. Export progress before freeing space.":
    error instanceof Error?error.message:"Could not save on this device.";
}

export function useLearningStore(){
  const [records,setRecords]=useState<StudyEvent[]>([]);
  const [ready,setReady]=useState(false);
  const [user,setUser]=useState<string|null>(null);
  const [configured,setConfigured]=useState(false);
  const [status,setStatus]=useState("Opening your study notebook…");
  const owner=useRef("guest");
  const identity=useRef<Identity|null>(null);
  const locked=useRef(false);
  const alive=useRef(true);
  const schedule=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
  const checkSeq=useRef(0);
  const feedback=useCallback((message:string)=>{
    if(alive.current)setStatus(message);
  },[]);
  const changeScope=useCallback((next:Identity|null)=>{
    owner.current=next?.id??"guest";identity.current=next;
    setUser(next?.email??null);
    setRecords(latestRows(owner.current));setReady(true);
  },[]);
  const sync=useCallback(async()=>{
    const who=identity.current;
    if(!who||locked.current||!navigator.onLine)return;
    locked.current=true;
    const stillCurrent=()=>alive.current&&owner.current===who.id;
    try {
      if(stillCurrent())feedback("Syncing…");
      const unsent=loadRows(who.id).filter(r=>!r.sent);
      let cursor:string|null=null, start=0;
      // Iterate the remote index once; later upload-only batches may start a
      // fresh first page. A fresh full scan on focus also catches concurrent inserts.
      let completePull=false;
      do {
        const batch=unsent.slice(start,start+30);
        const response=await appRequest("/api/sync",{owner:who.id,events:batch.map(r=>r.e),cursor});
        if(!stillCurrent())return;
        if(!Array.isArray(response.events)||!response.events.every(isEvent)||
          !(response.next===null||typeof response.next==="string"&&uuidPattern.test(response.next)))throw Error("Received an invalid progress response.");
        for(const {e} of batch) localStorage.setItem(prefix(who.id)+e.id,JSON.stringify({e,sent:true}));
        for(const e of response.events) localStorage.setItem(prefix(who.id)+e.id,JSON.stringify({e,sent:true}));
        start+=batch.length;
        if(!completePull){cursor=response.next as string|null;completePull=cursor===null;}
      }while(!completePull||start<unsent.length);
      if(stillCurrent()){
        setRecords(latestRows(who.id));
        const pending=loadRows(who.id).some(row=>!row.sent);
        feedback(pending?"Saved on device · sync pending":"Synced with your account");
      }
    }catch(e){if(stillCurrent())feedback(navigator.onLine?storageIssue(e):"Offline · saved on this device");}
    finally{locked.current=false;}
  },[feedback]);
  const syncSoon=useCallback(()=>{
    clearTimeout(schedule.current);
    schedule.current=setTimeout(()=>{void sync();},450);
  },[sync]);
  const check=useCallback(async()=>{
    const request=++checkSeq.current;
    try{
      const result=await appRequest("/api/account");
      if(!alive.current||request!==checkSeq.current)return;
      if(typeof result.configured!=="boolean"||!(result.user===null||validIdentity(result.user)))throw Error("Account status was invalid.");
      const state=result as unknown as Snapshot;
      setConfigured(state.configured);
      // Keep unsent signed-in work isolated when a session expires. The
      // same verified account can recover its local queue at its next sign-in.
      if(state.user)localStorage.setItem(sessionKey,JSON.stringify(state.user));
      else localStorage.removeItem(sessionKey);
      const wasSignedIn=identity.current!==null;
      changeScope(state.user);
      if(state.user){await sync();}
      else feedback(wasSignedIn?"Session ended · sign in again to reopen your saved account work":"Saved on this device");
    }catch{if(alive.current&&request===checkSeq.current)feedback(identity.current?"Cloud unavailable · saved on this device":navigator.onLine?"Saved on this device · cloud unavailable":"Offline · saved on this device");}
  },[changeScope,feedback,sync]);
  useEffect(()=>{
    alive.current=true;
    try{changeScope(getIdentity());feedback(navigator.onLine?"Saved on this device":"Offline · saved on this device");}catch(e){feedback(storageIssue(e));}
    void check();
    function localChange(e:StorageEvent){
      try{
        if(e.key===sessionKey||e.key===null){changeScope(getIdentity());void check();}
        else if(e.key.startsWith(prefix(owner.current)))setRecords(latestRows(owner.current));
      }catch(err){feedback(storageIssue(err));}
    }
    const reconnect=()=>{void check();};
    const offline=()=>feedback("Offline · saved on this device");
    const foreground=()=>{if(document.visibilityState==="visible")reconnect();};
    window.addEventListener("storage",localChange);window.addEventListener("online",reconnect);window.addEventListener("offline",offline);
    document.addEventListener("visibilitychange",foreground);
    const timer=setInterval(()=>{if(!document.hidden&&navigator.onLine&&identity.current)void check();},30000);
    return ()=>{alive.current=false;clearInterval(timer);clearTimeout(schedule.current);window.removeEventListener("storage",localChange);window.removeEventListener("online",reconnect);window.removeEventListener("offline",offline);document.removeEventListener("visibilitychange",foreground);};
  },[changeScope,check,feedback]);
  const writeEvents=useCallback((events:StudyEvent[])=>{
    let added=0;
    try{
      const head=prefix(owner.current);
      for(const e of events){
        if(!localStorage.getItem(head+e.id)){localStorage.setItem(head+e.id,JSON.stringify({e,sent:false}));added++;}
      }
      if(added){
        setRecords(latestRows(owner.current));
        feedback(identity.current?"Saved on device · sync pending":"Saved on this device");
        syncSoon();
      }
      return added;
    }catch(e){
      // If quota was reached midway, keep every successfully written record.
      if(added)setRecords(latestRows(owner.current));
      feedback(storageIssue(e));throw Error(storageIssue(e));
    }
  },[feedback,syncSoon]);
  const save=useCallback((kind:string,key:string,data:Record<string,unknown>)=>{
    if ((identity.current?.email??null)!==user) {
      feedback("The active account changed. Reopen this activity before saving."); return;
    }
    const e={id:crypto.randomUUID(),kind,key,data,at:new Date().toISOString()};
    if(!isEvent(e)){feedback("This activity could not be saved. Shorten any long notes and try again.");return;}
    try{writeEvents([e]);}catch{/* The persistent status surfaces save errors. */}
  },[writeEvents,feedback,user]);
  const importRecords=useCallback((items:unknown)=>writeEvents(readBackup(items)),[writeEvents]);
  const copyGuest=useCallback(()=>identity.current?writeEvents(latestRows("guest")):0,[writeEvents]);
  const requestCode=useCallback(async(email:string)=>{await appRequest("/api/account",{action:"request",email});},[]);
  const verifyCode=useCallback(async(email:string,code:string)=>{await appRequest("/api/account",{action:"verify",email,code});await check();},[check]);
  const logout=useCallback(async()=>{
    await appRequest("/api/account",{action:"logout"});
    checkSeq.current++;localStorage.removeItem(sessionKey);changeScope(null);feedback("Saved on this device");
  },[changeScope,feedback]);
  return {records,ready,user,configured,status,save,importRecords,copyGuest,requestCode,verifyCode,logout,sync:check};
}
export type LearningStore=ReturnType<typeof useLearningStore>;
