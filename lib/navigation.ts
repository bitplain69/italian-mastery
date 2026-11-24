import {AudioLines, BookMarked, BookOpen, BookOpenText, BookText, ClipboardList, GraduationCap, House, Layers3, LibraryBig, ListChecks, MessagesSquare, NotebookPen, Route, Settings2, ChartNoAxesColumnIncreasing, CalendarDays, Languages} from "lucide-react";
export const groups=[
  {title:"Study space",items:[{id:"dashboard",label:"Dashboard",icon:House},{id:"path",label:"Learning path",icon:Route},{id:"curriculum",label:"CEFR courses",icon:BookOpenText},{id:"vocabulary",label:"Vocabulary",icon:BookOpen},{id:"verbs",label:"Verb laboratory",icon:Languages},{id:"grammar",label:"Grammar",icon:BookText}]},
  {title:"Practice",items:[{id:"practice",label:"Practice hub",icon:ListChecks},{id:"reviews",label:"Flashcard reviews",icon:Layers3},{id:"speaking",label:"Speaking & listening",icon:AudioLines},{id:"reading",label:"Reading & writing",icon:NotebookPen},{id:"school",label:"School Italian",icon:GraduationCap},{id:"exams",label:"Exam center",icon:ClipboardList},{id:"tutor",label:"AI tutor",icon:MessagesSquare},{id:"translator",label:"Translator",icon:Languages}]},
  {title:"My notebook",items:[{id:"planner",label:"Study planner",icon:CalendarDays},{id:"progress",label:"My progress",icon:ChartNoAxesColumnIncreasing},{id:"dictionary",label:"Personal dictionary",icon:BookMarked},{id:"settings",label:"Settings",icon:Settings2}]}
];
export const pages=[...groups.flatMap(g=>g.items),{id:"placement",label:"Placement test",icon:ListChecks}];
export const practiceTiles=[
  {id:"vocabulary",label:"Vocabulary",description:"Words for everyday life",icon:LibraryBig,style:"apricot"},
  {id:"verbs",label:"Verb laboratory",description:"Practice conjugations",icon:Languages,style:"lilac"},
  {id:"speaking",label:"Speaking & listening",description:"Hear it, then say it",icon:AudioLines,style:"blue"},
  {id:"school",label:"School Italian",description:"Decode exam questions",icon:BookOpenText,style:"sage"}
];
