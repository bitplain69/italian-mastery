'use client';
import {createContext,useContext} from 'react';
import type {ReactNode} from 'react';

import type {LearningLanguage} from '../lib/learning-language';

export const LanguageContext=createContext<LearningLanguage>('en');
export const useLearningLanguage=()=>useContext(LanguageContext);

export function Guidance({en,bn,it}:{en:ReactNode;bn:ReactNode;it?:ReactNode}){
  const mode=useLearningLanguage();
  if(mode==='it') return it==null?null:<p lang="it">{it}</p>;
  return <>
    {mode!=='bn'&&<p lang="en">{en}</p>}
    {mode!=='en'&&<p lang="bn">{bn}</p>}
  </>;
}

export function languageLabel(mode:LearningLanguage,en:string,bn:string,it:string){
  return mode==='bn'?bn:mode==='it'?it:mode==='both'?en+' · '+bn:en;
}
