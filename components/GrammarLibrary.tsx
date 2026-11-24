'use client';
import ExplainThis from './ExplainThis';
import {useState} from 'react';
import {grammarLibrary} from '../data/grammarLibrary';
import {normalized} from '../lib/review';
import type {PageProps} from '../lib/types';
import {Answer} from './Lexicon';
import Course from './Course';
import {Guidance,languageLabel,useLearningLanguage} from './LearningLanguage';

const levels=['Pre-A1','A1','A2','B1'];

export default function GrammarLibrary(props:PageProps) {
  const mode=useLearningLanguage();
  const label=(en:string,bn:string,it:string)=>languageLabel(mode,en,bn,it);
  const [search,setSearch]=useState('');
  const [level,setLevel]=useState('');
  const [selected,setSelected]=useState('articles');
  const [revision,setRevision]=useState(false);
  const [course,setCourse]=useState(false);
  const query=normalized(search);
  const visible=grammarLibrary.filter(topic=>(!level||topic.level===level)&&
    (!query||normalized(Object.values(topic.title).concat(Object.values(topic.rule)).join(' ')).includes(query)));
  const topic=visible.find(item=>item.id===selected)??visible[0];
  const practice=topic&&(revision?topic.revision:topic.practice);
  return <div className="stack">
    <div className="row">
      <button className="secondary" aria-pressed={!course} onClick={()=>setCourse(false)}>{label('Grammar library','ব্যাকরণের পাঠাগার','Biblioteca di grammatica')}</button>
      <button className="secondary" aria-pressed={course} onClick={()=>setCourse(true)}>{label('60-day grammar lessons','৬০ দিনের ব্যাকরণ পাঠ','Lezioni dei 60 giorni')}</button>
    </div>
    {course?<Course {...props}/>:<>
      <section className="panel stack">
        <div className="language-controls">
          <label className="stack">{label('Search grammar','ব্যাকরণ খুঁজুন','Cerca nella grammatica')}<input className="field" type="search" value={search} onChange={e=>{setSearch(e.target.value);setRevision(false);}}/></label>
          <label className="stack">{label('Level','স্তর','Livello')}<select className="field" value={level} onChange={e=>{setLevel(e.target.value);setRevision(false);}}>
            <option value="">{label('All levels','সব স্তর','Tutti i livelli')}</option>{levels.map(value=><option key={value}>{value}</option>)}
          </select></label>
        </div>
        <div className="row">
          {visible.map(item=><button type="button" className="secondary" key={item.id} aria-pressed={topic?.id===item.id} onClick={()=>{setSelected(item.id);setRevision(false);}}>
            {item.level} · {label(item.title.en,item.title.bn,item.title.it)}
          </button>)}
        </div>
      </section>
      {topic&&practice?<section className="panel stack" aria-labelledby="grammar-topic">
        <h2 id="grammar-topic">{label(topic.title.en,topic.title.bn,topic.title.it)}</h2>
        <Guidance {...topic.rule}/>
        <div className="tense-scroll"><table className="tense-table">
          <caption>{label('Compare the examples','উদাহরণগুলো তুলনা করো','Confronta gli esempi')}</caption>
          <thead><tr><th scope="col">Italiano</th>{(mode==='en'||mode==='both')&&<th scope="col">English</th>}
            {(mode==='bn'||mode==='both')&&<th scope="col" lang="bn">বাংলা</th>}</tr></thead>
          <tbody>{topic.examples.map(example=><tr key={example.it}><th scope="row" lang="it">{example.it}</th>
            {(mode==='en'||mode==='both')&&<td lang="en">{example.en}</td>}
            {(mode==='bn'||mode==='both')&&<td lang="bn">{example.bn}</td>}
          </tr>)}</tbody>
        </table></div>
<ExplainThis key={topic.id} source={{kind:"grammar",id:topic.id}}/>
                <details>
          <summary>{label('Common mistake','সাধারণ ভুল','Errore comune')}</summary>
          <Guidance {...topic.mistake}/>
        </details>
        <Answer key={topic.id+':'+revision} prompt={practice.prompt} expected={practice.answers}
          explanation={<Guidance {...practice}/>}
          onCheck={(answer,correct)=>props.save('attempt','grammar:'+topic.id,{skill:'Grammar',prompt:practice.prompt,answer,correct,expected:practice.answers.join(' / ')})}/>
        <button type="button" className="secondary" onClick={()=>setRevision(!revision)}>{revision?
          label('Back to practice','অনুশীলনে ফিরুন','Torna alla pratica'):
          label('Try a revision question','আরেকটি প্রশ্ন চেষ্টা করুন','Prova una domanda di ripasso')}</button>
      </section>:<p role="status">{label('No matching topics.','মিল আছে এমন বিষয় পাওয়া যায়নি।','Nessun argomento corrispondente.')}</p>}
    </>}
  </div>;
}
