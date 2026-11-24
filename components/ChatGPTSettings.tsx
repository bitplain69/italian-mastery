"use client";

import {useEffect,useState,type FormEvent} from "react";
import {chatGPT,chatGPTPreference,savedChatGPT,validatedConversation} from "../lib/chatgpt-shortcut";

export default function ChatGPTSettings(){
  const [input,setInput]=useState("");
  const [saved,setSaved]=useState<string|null>(null);
  const [notice,setNotice]=useState("");
  useEffect(()=>{
    const link=savedChatGPT();
    setSaved(link);setInput(link??"");
  },[]);
  function save(event:FormEvent){
    event.preventDefault();
    const link=validatedConversation(input);
    if(input.trim()&&!link){setNotice("Use a private conversation URL from https://chatgpt.com/c/…");return;}
    try {
      if(link)localStorage.setItem(chatGPTPreference,link);
      else localStorage.removeItem(chatGPTPreference);
      setSaved(link);setInput(link??"");setNotice(link?"Conversation shortcut saved on this device.":"Conversation shortcut cleared.");
    } catch {setNotice("This browser could not save the shortcut.");}
  }
  return <section className="panel stack">
    <h2>ChatGPT shortcut</h2>
    <p>Save the address of a teaching conversation on this device. ChatGPT sign-in still controls who can open it.</p>
    <form className="stack" onSubmit={save}>
      <label className="field">ChatGPT conversation URL<input type="url" inputMode="url" maxLength={200} value={input} onChange={event=>setInput(event.target.value)} placeholder="https://chatgpt.com/c/…"/></label>
      <div className="row"><button className="btn" type="submit">{input.trim()?"Save shortcut":"Clear shortcut"}</button>
        {saved&&<a className="secondary" href={saved} target="_blank" rel="noopener noreferrer">Open saved conversation</a>}
        <a className="secondary" href={chatGPT} target="_blank" rel="noopener noreferrer">Open ChatGPT</a></div>
    </form>
    {notice&&<p role="status">{notice}</p>}
  </section>;
}
