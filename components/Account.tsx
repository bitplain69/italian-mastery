"use client";
import {useState} from "react";
import type {LearningStore} from "../lib/store";

export default function Account({store}:{store:LearningStore}){
  const [email,setEmail]=useState("");
  const [code,setCode]=useState("");
  const [sent,setSent]=useState(false);
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  async function action(work:()=>Promise<void>,success:string){
    if(busy)return;
    setBusy(true);setMessage("");
    try{await work();setMessage(success);}
    catch(e){setMessage(e instanceof Error?e.message:"Could not reach your account. Try again when online.");}
    finally{setBusy(false);}
  }
  return <section className="panel stack" aria-labelledby="account-title">
    <div><p className="eyebrow">Account &amp; sync</p><h2 id="account-title">{store.user?"Your study account":"Your study notebook"}</h2></div>
    {store.user?<><p>Signed in as <strong>{store.user}</strong>. Your account has its own learning history on this device.</p>
      <div className="row"><button className="btn" disabled={busy} onClick={()=>action(store.sync,"Account status refreshed.")}>Sync now</button>
        <button className="secondary" disabled={busy} onClick={()=>action(store.logout,"Signed out. Device-only practice is open.")}>Sign out</button></div>
      <details><summary>Bring device-only practice into this account</summary><p>This copies learning records from the signed-out notebook on this device into {store.user}. Only copy records that belong to you.</p><button className="secondary" disabled={busy} onClick={()=>{try{const count=store.copyGuest();setMessage(count+" new records copied.");}catch(e){setMessage(e instanceof Error?e.message:"Copy failed.");}}}>Copy device-only records</button></details></>:
      store.configured?<form className="stack" onSubmit={e=>{e.preventDefault();if(sent)void action(async()=>{await store.verifyCode(email,code);setCode("");setSent(false);},"Account verified.");else void action(async()=>{await store.requestCode(email);setSent(true);},"Check your email for a sign-in code.");}}>
        <p>Use the same email on your phone and laptop to study with one account.</p>
        <label className="field">Email address<input type="email" autoComplete="email" required maxLength={254} readOnly={sent} value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/></label>
        {sent&&<label className="field">Email sign-in code<input inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6,10}" required maxLength={10} value={code} onChange={e=>setCode(e.target.value.trim())}/></label>}
        <div className="row"><button className="btn" disabled={busy} type="submit">{busy?"Please wait…":sent?"Confirm sign-in":"Email me a code"}</button>
          {sent&&<button className="secondary" disabled={busy} type="button" onClick={()=>{setSent(false);setCode("");setMessage("");}}>Change email or resend</button>}</div></form>:
      <p>Practice is saved in this browser. Cross-device sign-in becomes available when the site owner connects Supabase. You can export your progress below.</p>}
    <p className="muted" role="status">{message || store.status}</p>
  </section>;
}
