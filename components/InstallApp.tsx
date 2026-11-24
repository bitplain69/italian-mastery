"use client";

import {useEffect,useState} from "react";
import {Download} from "lucide-react";

interface InstallEvent extends Event {
  prompt():Promise<{outcome:"accepted"|"dismissed"}>;
}

let availableInstall:InstallEvent|null=null;

export function useInstallApp(){
  const [event,setEvent]=useState<InstallEvent|null>(availableInstall);
  const [installed,setInstalled]=useState(false);
  useEffect(()=>{
    const standalone=matchMedia("(display-mode: standalone)");
    const update=()=>setInstalled(standalone.matches);
    const capture=(raw:Event)=>{
      raw.preventDefault();
      availableInstall=raw as InstallEvent;
      setEvent(availableInstall);
    };
    const complete=()=>{availableInstall=null;setEvent(null);setInstalled(true);};
    update();
    standalone.addEventListener("change",update);
    window.addEventListener("beforeinstallprompt",capture);
    window.addEventListener("appinstalled",complete);
    return ()=>{
      standalone.removeEventListener("change",update);
      window.removeEventListener("beforeinstallprompt",capture);
      window.removeEventListener("appinstalled",complete);
    };
  },[]);
  async function install(){
    if(!event)return;
    setEvent(null);availableInstall=null;
    try {await event.prompt();} catch {/* Browser menu remains available. */}
  }
  return {canInstall:!!event,installed,install};
}

export default function InstallApp({installation}:{installation:ReturnType<typeof useInstallApp>}){
  return <section className="panel stack">
    <h2>Install Italian Mastery</h2>
    {installation.installed?<p>You’re using the standalone app.</p>:<>
      <p>On Android Chrome, look for Install app or Add to Home screen in the browser menu. On Windows Chrome or Edge, look for the install icon in the address bar or the browser’s apps menu.</p>
      {installation.canInstall&&<div><button type="button" className="btn" onClick={()=>void installation.install()}><Download size={17}/> Install app</button></div>}
      <p>Sign in with the same Italian Mastery account on both devices to sync your progress.</p>
    </>}
  </section>;
}
