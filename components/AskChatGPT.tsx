"use client";

import {useRef,useState,type MouseEvent} from "react";
import {Copy, ExternalLink, MessageSquareText, X} from "lucide-react";
import {chatGPT,savedChatGPT,teachingPrompt} from "../lib/chatgpt-shortcut";
import {languageLabel,useLearningLanguage} from "./LearningLanguage";

export default function AskChatGPT({question,context,answer}:{question:string;context?:string;answer?:string}){
  const language=useLearningLanguage();
  const dialog=useRef<HTMLDialogElement>(null);
  const editor=useRef<HTMLTextAreaElement>(null);
  const [draft,setDraft]=useState("");
  const [target,setTarget]=useState(chatGPT);
  const [notice,setNotice]=useState("");
  const [hasAttempt,setHasAttempt]=useState(false);

  function open(){
    setDraft(teachingPrompt(question,language,undefined,context));
    setTarget(savedChatGPT()??chatGPT);
    setHasAttempt(false);
    setNotice("");
    dialog.current?.showModal();
  }
  async function copyAndOpen(event:MouseEvent<HTMLAnchorElement>){
    if(!draft.trim()){event.preventDefault();return;}
    const focusEditor=()=>{
      editor.current?.focus();
      editor.current?.select();
      setNotice("Clipboard access was blocked. Copy the selected prompt manually, then choose Open ChatGPT.");
    };
    if(!navigator.clipboard?.writeText){
      event.preventDefault();
      focusEditor();
      return;
    }
    try {
      await navigator.clipboard.writeText(draft);
      setNotice("Copied. Paste the prompt into ChatGPT when it opens.");
    } catch {
      focusEditor();
    }
  }
  return <>
    <button type="button" className="secondary chatgpt-trigger" onClick={open}>
      <MessageSquareText size={17} aria-hidden="true"/> {languageLabel(language,"Ask ChatGPT","ChatGPT-কে জিজ্ঞেস করো","Chiedi a ChatGPT")}
    </button>
    <dialog ref={dialog} aria-label="Ask ChatGPT" className="chatgpt-dialog">
      <div className="stack">
        <div className="course-head"><h2>Ask ChatGPT</h2><button type="button" aria-label="Close ChatGPT prompt" className="icon-only" onClick={()=>dialog.current?.close()}><X size={20}/></button></div>
        <p>Review the prompt, then copy it and open ChatGPT. Paste it there when you’re ready.</p>
        {answer?.trim()&&!hasAttempt&&<div><button type="button" className="secondary" onClick={()=>{
          setDraft(previous=>previous+"\n\nMy attempt:\n"+answer.trim().slice(0,1800));
          setHasAttempt(true);
        }}>Include my answer</button></div>}
        <label className="field">Prompt to copy<textarea ref={editor} rows={9} maxLength={4500} value={draft} onChange={event=>setDraft(event.target.value)}/></label>
        <div className="row">
          <a href={target} target="_blank" rel="noopener noreferrer" className="btn" onClick={copyAndOpen}><Copy size={16}/> Copy &amp; open ChatGPT</a>
          <a href={chatGPT} target="_blank" rel="noopener noreferrer" className="secondary"><ExternalLink size={16}/> Open ChatGPT</a>
        </div>
        {notice&&<p role="status">{notice}</p>}
      </div>
    </dialog>
  </>;
}
