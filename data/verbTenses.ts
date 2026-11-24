import type { Verb } from './lexiconVerbs';

export const tenseGuide = {
  Presente: ['A1', 'Presente indicativo', 'বর্তমান কাল', 'Use it for what happens now, regular habits, or general facts.', 'এখন কী হচ্ছে, প্রতিদিন কী করি, বা সাধারণ সত্য বলতে এই কাল ব্যবহার করি।'],
  'Passato prossimo': ['A1', 'Passato prossimo', 'সম্পন্ন অতীত', 'Use it for a completed past event. Combine a present-tense auxiliary with the past participle.', 'অতীতে শেষ হয়েছে এমন কাজ বোঝাতে বর্তমান কালের সহায়ক ক্রিয়ার সঙ্গে past participle বসে।'],
  Imperfetto: ['A2', 'Imperfetto', 'অতীতের অভ্যাস বা চলমান অবস্থা', 'Use it for a past habit, description, or background action in progress.', 'অতীতের অভ্যাস, বর্ণনা বা তখন চলছিল এমন কাজ বোঝাতে ব্যবহার করি।'],
  'Futuro semplice': ['A2', 'Futuro semplice', 'সাধারণ ভবিষ্যৎ', 'Use it for a future event or prediction.', 'ভবিষ্যতে কী হবে বা কী হতে পারে তা বলতে ব্যবহার করি।'],
  Imperativo: ['A2', 'Imperativo', 'আদেশ ও নির্দেশ', 'Use it for instructions and requests. The table includes formal Lei and the noi invitation.', 'নির্দেশ বা অনুরোধ করতে ব্যবহার করি। ছকে ভদ্র Lei ও একসঙ্গে কিছু করার noi রূপ আছে।'],
  'Condizionale presente': ['A2', 'Condizionale presente', 'বর্তমান শর্তসূচক', 'Use it for polite requests, wishes, or what would happen under a condition.', 'ভদ্র অনুরোধ, ইচ্ছা বা কোনো শর্তে কী হতো তা বলতে ব্যবহার করি।'],
  'Trapassato prossimo': ['B1', 'Trapassato prossimo', 'অতীতের আগের অতীত', 'Use it for what had already happened before another past event.', 'অতীতের আরেক ঘটনার আগে যে কাজটি হয়ে গিয়েছিল, তা বোঝায়।'],
  'Passato remoto': ['B1+', 'Passato remoto', 'বর্ণনামূলক অতীত', 'Use it for completed events in historical or literary narration. It is also used in speech in some regions.', 'ইতিহাস বা গল্পে অতীতের সম্পন্ন ঘটনা বোঝাতে ব্যবহৃত হয়। কিছু অঞ্চলে কথাতেও শোনা যায়।'],
  'Futuro anteriore': ['B1+', 'Futuro anteriore', 'ভবিষ্যতের আগের সম্পন্ন কাজ', 'Use it for what will already be complete before a later future event.', 'ভবিষ্যতের আরেক ঘটনার আগে যে কাজটি শেষ হয়ে যাবে, তা বোঝায়।'],
  'Condizionale passato': ['B1+', 'Condizionale passato', 'অতীত শর্তসূচক', 'Use it for what would have happened or for a future event reported from the past.', 'কোনো শর্তে কী ঘটত বা অতীতের দৃষ্টিতে পরে কী ঘটবে বলা হয়েছিল, তা বোঝায়।'],
  'Congiuntivo presente': ['B1', 'Congiuntivo presente', 'বর্তমান সংযোজক রূপ', 'Use it in dependent clauses after expressions of hope, doubt, opinion, and similar triggers.', 'আশা, সন্দেহ বা মতামত প্রকাশের পর নির্ভরশীল বাক্যে প্রায়ই এই রূপ বসে।'],
  'Congiuntivo passato': ['B1+', 'Congiuntivo passato', 'অতীত সংযোজক রূপ', 'Use it for an earlier event after a present trigger such as spero che.', 'spero che-এর মতো বর্তমানের বাক্যাংশের পর আগেই ঘটে যাওয়া কাজ বোঝাতে ব্যবহার করি।'],
  'Congiuntivo imperfetto': ['B1+', 'Congiuntivo imperfetto', 'অসম্পন্ন অতীত সংযোজক', 'Use it for a simultaneous event after a past trigger, or in an imagined if-clause.', 'অতীতের আশা বা ধারণার সঙ্গে একই সময়ের ঘটনা, অথবা কল্পিত শর্ত বোঝাতে ব্যবহার করি।'],
  'Congiuntivo trapassato': ['B1+', 'Congiuntivo trapassato', 'পূর্বঘটিত অতীত সংযোজক', 'Use it for an event earlier than a past trigger, or an unreal past condition.', 'অতীতের ধারণারও আগে ঘটে যাওয়া কাজ বা অতীতের অবাস্তব শর্ত বোঝায়।'],
} as const;

export type Tense = keyof typeof tenseGuide;
export const tenses = Object.keys(tenseGuide) as Tense[];
type Simple = Exclude<Tense, keyof typeof compounds>;
const compounds = {
  'Passato prossimo': 'Presente',
  'Trapassato prossimo': 'Imperfetto',
  'Futuro anteriore': 'Futuro semplice',
  'Condizionale passato': 'Condizionale presente',
  'Congiuntivo passato': 'Congiuntivo presente',
  'Congiuntivo trapassato': 'Congiuntivo imperfetto',
} as const;
function isCompound(tense: Tense): tense is keyof typeof compounds {
  return Object.hasOwn(compounds, tense);
}

const remoteFull: Record<string,string> = {
  essere:'fui fosti fu fummo foste furono',
  avere:'ebbi avesti ebbe avemmo aveste ebbero',
  dare:'diedi desti diede demmo deste diedero',
  stare:'stetti stesti stette stemmo steste stettero',
  venire:'venni venisti venne venimmo veniste vennero',
  fare:'feci facesti fece facemmo faceste fecero',
  potere:'potei potesti poté potemmo poteste poterono',
};
const remoteStrong: Record<string,string> = {
  dire:'diss dic', volere:'voll vol', dovere:'dovett dov',
  sapere:'sepp sap', vedere:'vid ved', leggere:'less legg', scrivere:'scriss scriv',
  prendere:'pres prend', mettere:'mis mett', bere:'bevv bev', chiedere:'chies chied', rispondere:'rispos rispond',
  conoscere:'conobb conosc', chiudere:'chius chiud', scegliere:'scels scegli', perdere:'pers perd',
  spendere:'spes spend', vivere:'viss viv', nascere:'nacqu nasc', rimanere:'rimas riman',
  scendere:'sces scend', accendere:'acces accend', spegnere:'spens spegn', decidere:'decis decid',
  descrivere:'descriss descriv', riassumere:'riassuns riassum', tradurre:'traduss traduc',
  risolvere:'risols risolv', proporre:'propos propon', permettere:'permis permett', promettere:'promis promett',
  rompere:'rupp romp', piacere:'piacqu piac', correre:'cors corr', ottenere:'ottenn otten', condividere:'condivis condivid',
  accorgersi:'accors accorg',
};
const remoteVariants: Record<string,string> = {
  dare:'detti - dette - - dettero', potere:'potetti - potette - - potettero',
  aprire:'apersi - aperse - - apersero', scoprire:'scopersi - scoperse - - scopersero', vedere:'vedetti - vedette - - vedettero',
  perdere:'perdei - perdé - - perderono', offrire:'offersi - offerse - - offersero',
};
function remote(v:Verb,p:number) {
  const explicit=remoteFull[v.it];
  if(explicit) return explicit.split(' ')[p];
  const irregular=remoteStrong[v.it];
  if(irregular) {
    const [strong,weak]=irregular.split(' ');
    return [strong+'i',weak+'esti',strong+'e',weak+'emmo',weak+'este',strong+'ero'][p];
  }
  const group=v.base.slice(-3);
  const endings=group==='are'?['ai','asti','ò','ammo','aste','arono']:
    group==='ire'?['ii','isti','ì','immo','iste','irono']:['ei','esti','é','emmo','este','erono'];
  return v.base.slice(0,-3)+endings[p];
}

const subjunctive: Record<string,string> = {
  essere:'sia sia sia siamo siate siano', avere:'abbia abbia abbia abbiamo abbiate abbiano',
  andare:'vada vada vada andiamo andiate vadano', dare:'dia dia dia diamo diate diano',
  fare:'faccia faccia faccia facciamo facciate facciano', stare:'stia stia stia stiamo stiate stiano',
  sapere:'sappia sappia sappia sappiamo sappiate sappiano',
  dovere:'debba debba debba dobbiamo dobbiate debbano',
};
function presentSubjunctive(v:Verb,p:number) {
  if(subjunctive[v.it]) return subjunctive[v.it].split(' ')[p];
  const [first,second,,plural]=v.present;
  const singular=v.base.endsWith('are')?second:first.slice(0,-1)+'a';
  return [singular,singular,singular,plural,plural.slice(0,-2)+'te',singular+'no'][p];
}

const shortCommands: Record<string,string[]> = {
  andare:["va’","vai"], dare:["da’","dai"], dire:["di’"], fare:["fa’","fai"], stare:["sta’","stai"],
  essere:['sii'], avere:['abbi'], sapere:['sappi'], volere:['vogli'],
};
const reflexivePronouns=['mi','ti','si','ci','vi','si'];
function simple(v:Verb,tense:Simple,p:number):string[] {
  switch(tense) {
    case 'Presente': return [v.present[p]];
    case 'Imperfetto': return [v.it==='essere'?['ero','eri','era','eravamo','eravate','erano'][p]:v.imperfect+['o','i','a','amo','ate','ano'][p]];
    case 'Futuro semplice': return [v.future+['ò','ai','à','emo','ete','anno'][p]];
    case 'Condizionale presente': return [v.future+['ei','esti','ebbe','emmo','este','ebbero'][p]];
    case 'Passato remoto': {
      const main=remote(v,p);
      const variant=remoteVariants[v.it]?.split(' ')[p];
      return variant&&variant!=='-'?[main,variant]:[main];
    }
    case 'Congiuntivo presente': return [presentSubjunctive(v,p)];
    case 'Congiuntivo imperfetto': {
      const stem=v.it==='essere'?'fo':v.it==='dare'||v.it==='stare'?v.base.slice(0,-3)+'e':v.imperfect.slice(0,-1);
      return [stem+['ssi','ssi','sse','ssimo','ste','ssero'][p]];
    }
    case 'Imperativo': {
      if(p===0||v.it==='potere'||v.it==='dovere') return [];
      if(p===1) return shortCommands[v.it]??[v.present[v.base.endsWith('are')?2:1]];
      if(p===3) return [v.present[p]];
      if(p===4) return [['essere','avere','sapere'].includes(v.it)?presentSubjunctive(v,p):v.present[p]];
      return [presentSubjunctive(v,p)];
    }
  }
}
export function conjugate(v:Verb,tense:Tense,p:number,auxiliaries:Record<Verb['auxiliary'],Verb>):string[] {
  if (p<0||p>5||!Number.isInteger(p)) return [];
  if(isCompound(tense)) {
    const prefix=simple(auxiliaries[v.auxiliary],compounds[tense],p)[0]+' ';
    const parts=v.auxiliary==='essere'?(p<3?['o','a']:['i','e']).map(ending=>v.part.slice(0,-1)+ending):
      [v.part,...(v.it==='perdere'?['perduto']:v.it==='vedere'?['veduto']:[])];
    return parts.map(part=>(v.reflexive?reflexivePronouns[p]+' ':'')+prefix+part);
  }
  const forms=simple(v,tense,p);
  if(!v.reflexive) return forms;
  return forms.map(form=>tense==='Imperativo'&&[1,3,4].includes(p)?
    form+reflexivePronouns[p]:reflexivePronouns[p]+' '+form);
}

export const tenseExamples:Record<Tense,readonly [string,string,string]> = {
  Presente:['Mangio una mela ogni mattina.','I eat an apple every morning.','আমি প্রতিদিন সকালে একটি আপেল খাই।'],
  'Passato prossimo':['Ieri ho mangiato una mela.','Yesterday I ate an apple.','গতকাল আমি একটি আপেল খেয়েছি।'],
  Imperfetto:['Da piccolo mangiavo una mela ogni mattina.','As a child I used to eat an apple every morning.','ছোটবেলায় আমি প্রতিদিন সকালে একটি আপেল খেতাম।'],
  'Futuro semplice':['Domani mangerò a casa.','Tomorrow I will eat at home.','আগামীকাল আমি বাড়িতে খাব।'],
  Imperativo:['Mangia piano!','Eat slowly!','ধীরে খাও!'],
  'Condizionale presente':['Mangerei, ma è troppo tardi.','I would eat, but it is too late.','আমি খেতাম, কিন্তু অনেক দেরি হয়ে গেছে।'],
  'Trapassato prossimo':['Avevo già mangiato quando sei arrivato.','I had already eaten when you arrived.','তুমি আসার আগেই আমি খেয়ে ফেলেছিলাম।'],
  'Passato remoto':['Mangiai e ripartii.','I ate and set off again.','আমি খেয়ে আবার রওনা হলাম।'],
  'Futuro anteriore':['Quando arriverai, avrò già mangiato.','By the time you arrive, I will have already eaten.','তুমি পৌঁছানোর আগেই আমার খাওয়া হয়ে যাবে।'],
  'Condizionale passato':['Avrei mangiato, ma non c’era tempo.','I would have eaten, but there was no time.','আমি খেতাম, কিন্তু সময় ছিল না।'],
  'Congiuntivo presente':['Spero che tu mangi abbastanza.','I hope you eat enough.','আশা করি তুমি যথেষ্ট খাও।'],
  'Congiuntivo passato':['Spero che tu abbia mangiato.','I hope you have eaten.','আশা করি তুমি খেয়েছ।'],
  'Congiuntivo imperfetto':['Speravo che tu mangiassi con noi.','I hoped you would eat with us.','আমি আশা করেছিলাম তুমি আমাদের সঙ্গে খাবে।'],
  'Congiuntivo trapassato':['Speravo che tu avessi già mangiato.','I hoped you had already eaten.','আমি আশা করেছিলাম তুমি আগেই খেয়েছ।'],
};

export const tenseItalian:Record<Tense,string> = {
  Presente:'Descrive azioni attuali, abitudini e fatti generali.',
  'Passato prossimo':'Racconta un fatto concluso. Usa l’ausiliare al presente e il participio passato.',
  Imperfetto:'Descrive abitudini o situazioni del passato e fa da sfondo a un altro evento.',
  'Futuro semplice':'Indica un fatto futuro o una previsione.',
  Imperativo:'Serve a dare istruzioni e a fare richieste. La tabella include le forme di cortesia.',
  'Condizionale presente':'Esprime una richiesta cortese, un desiderio o un risultato ipotetico.',
  'Trapassato prossimo':'Indica un evento già concluso prima di un altro momento del passato.',
  'Passato remoto':'Racconta fatti conclusi in testi storici e narrativi. In alcune regioni si usa anche nel parlato.',
  'Futuro anteriore':'Indica che un fatto sarà già concluso prima di un altro evento futuro.',
  'Condizionale passato':'Esprime un risultato ipotetico nel passato o il futuro visto da un momento passato.',
  'Congiuntivo presente':'Si usa spesso dopo espressioni di speranza, dubbio o opinione.',
  'Congiuntivo passato':'Indica un evento già avvenuto dopo espressioni al presente come spero che.',
  'Congiuntivo imperfetto':'Si usa per un evento contemporaneo a una speranza passata, o per una condizione ipotetica.',
  'Congiuntivo trapassato':'Indica un evento anteriore a una speranza passata, o una condizione passata mai realizzata.',
};
