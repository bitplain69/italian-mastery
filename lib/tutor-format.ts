import {isObject} from "./event-format";
export const tutorModes=["Explain","Translate","Conversation","Strict teacher","Writing correction","School question","Guided practice"] as const;
export type TutorMode=typeof tutorModes[number];
export interface TutorReply {feedback:string; example:string; nextQuestion:string; uncertain:boolean;}
export function isTutorReply(x:unknown):x is TutorReply {
  return isObject(x) && typeof x.feedback==="string" && x.feedback.trim().length>0 && x.feedback.length<=6000 &&
    typeof x.example==="string" && x.example.length<=1500 && typeof x.nextQuestion==="string" && x.nextQuestion.length<=800 && typeof x.uncertain==="boolean";
}
