"use client";
import {createContext,useContext} from "react";
import {MessageCircle} from "lucide-react";

export interface TeachingContext {question:string; answer?:string; focus?:string}
export const TeacherContext=createContext<((context:TeachingContext)=>void)|null>(null);
export function AskTeacher({lesson}:{lesson:TeachingContext}){
  const open=useContext(TeacherContext);
  return open?<button type="button" className="secondary" onClick={()=>open(lesson)}><MessageCircle size={16} aria-hidden="true"/> Ask AI Teacher</button>:null;
}
