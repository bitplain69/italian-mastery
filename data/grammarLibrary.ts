import {grammarExpansion} from './grammarExpansion';

type LocalText = {en:string;bn:string;it:string};
type Model = LocalText;
type Question = {
  prompt:string; answers:string[];
} & LocalText;
type Topic = {
  id:string; level:'Pre-A1'|'A1'|'A2'|'B1'; title:LocalText; rule:LocalText;
  examples:Model[]; mistake:LocalText; practice:Question; revision:Question;
};

const text=(en:string,bn:string,it:string):LocalText=>({en,bn,it});
const model=(it:string,en:string,bn:string):Model=>text(en,bn,it);
const question=(prompt:string,answers:string[],en:string,bn:string,it:string):Question=>({prompt,answers,...text(en,bn,it)});

export const grammarLibrary:Topic[]=[
  {
    id:'articles',level:'Pre-A1',title:text('Articles and gender','আর্টিকেল ও লিঙ্গ','Articoli e genere'),
    rule:text('Use il with most masculine singular nouns, lo before z or s + consonant, and la with feminine singular nouns. Use l’ before a vowel.','অধিকাংশ পুংলিঙ্গ একবচনে il বসে। z বা s-এর পরে ব্যঞ্জনধ্বনি থাকলে lo বসে। স্ত্রীলিঙ্গে la, আর স্বরধ্বনির আগে l’ হয়।','Usa il con quasi tutti i nomi maschili, lo davanti a z o s + consonante, la con i nomi femminili. Davanti a vocale usa l’.'),
    examples:[model('il libro','the book','বইটি'),model('lo zaino','the backpack','ব্যাকপ্যাকটি'),model('la penna','the pen','কলমটি'),model('l’aula','the classroom','শ্রেণিকক্ষটি')],
    mistake:text('Say lo studente, because st starts with s plus a consonant.','st-তে s-এর পরে ব্যঞ্জনধ্বনি আছে, তাই lo studente হবে।','Si dice lo studente perché st è s + consonante.'),
    practice:question('___ zaino',['lo'],'Z requires lo here.','এখানে z-এর আগে lo বসে।','Davanti a z usa lo.'),
    revision:question('___ penna',['la'],'Penna is feminine and starts with a consonant.','penna স্ত্রীলিঙ্গ এবং ব্যঞ্জনধ্বনি দিয়ে শুরু।','Penna è femminile e inizia con consonante.'),
  },
  {
    id:'agreement',level:'A1',title:text('Noun and adjective agreement','বিশেষ্য ও বিশেষণের মিল','Accordo tra nome e aggettivo'),
    rule:text('Match the adjective to the noun in gender and number. Common -o adjectives end in -o, -a, -i, or -e.','বিশেষ্য পুংলিঙ্গ না স্ত্রীলিঙ্গ এবং একবচন না বহুবচন, তা দেখে বিশেষণের রূপ বদলাও। সাধারণ -o বিশেষণের শেষে -o, -a, -i বা -e হয়।','L’aggettivo concorda con il nome in genere e numero. Gli aggettivi comuni in -o hanno le forme -o, -a, -i, -e.'),
    examples:[model('un libro nuovo','a new book','একটি নতুন বই'),model('due penne nuove','two new pens','দুটি নতুন কলম')],
    mistake:text('Penne is feminine plural, so use nuove.','penne স্ত্রীলিঙ্গ বহুবচন, তাই nuove হবে।','Penne è femminile plurale: usa nuove.'),
    practice:question('Una casa ___ (piccolo)',['piccola'],'Casa is feminine singular.','casa স্ত্রীলিঙ্গ একবচন।','Casa è femminile singolare.'),
    revision:question('Due zaini ___ (nuovo)',['nuovi'],'Zaini is masculine plural.','zaini পুংলিঙ্গ বহুবচন।','Zaini è maschile plurale.'),
  },
  {
    id:'present',level:'A1',title:text('Present tense and subject forms','বর্তমান কাল ও কর্তার রূপ','Presente e forme del soggetto'),
    rule:text('Change the verb ending to match the subject. With io, andare becomes vado. Italian often leaves the subject pronoun unstated.','কর্তা অনুযায়ী ক্রিয়ার রূপ বদলায়। io-এর সঙ্গে andare হয় vado। ইতালীয় ভাষায় কর্তার সর্বনাম প্রায়ই বলা হয় না।','Cambia la forma del verbo secondo il soggetto. Con io, andare diventa vado. Il pronome soggetto spesso si omette.'),
    examples:[model('Vado a scuola.','I go to school.','আমি স্কুলে যাই।'),model('Andiamo a scuola.','We go to school.','আমরা স্কুলে যাই।')],
    mistake:text('Io andare uses the infinitive. Use io vado for a present action.','Io andare-তে ক্রিয়াটি মূল রূপে আছে। বর্তমানের কাজ বলতে io vado বলো।','Io andare usa l’infinito. Al presente dici io vado.'),
    practice:question('Io ___ a scuola. (andare)',['vado'],'Vado is the io form of andare.','vado হলো andare-এর io রূপ।','Vado è la forma di andare con io.'),
    revision:question('Noi ___ italiano. (parlare)',['parliamo'],'The noi form of parlare is parliamo.','parlare-এর noi রূপ parliamo।','La forma di parlare con noi è parliamo.'),
  },
  {
    id:'auxiliaries',level:'A1',title:text('Essere or avere?','essere না avere?','Essere o avere?'),
    rule:text('Learn the auxiliary with the verb and its use. Andare and reflexive verbs use essere. Transitive verbs such as mangiare generally use avere. With essere, the participle agrees with the subject.','ক্রিয়া ও তার ব্যবহার অনুযায়ী সহায়ক ক্রিয়া শেখো। andare ও নিজের ওপর কাজ বোঝানো ক্রিয়ায় essere বসে। mangiare-এর মতো সকর্মক ক্রিয়ায় সাধারণত avere বসে। essere থাকলে অতীত রূপ কর্তার সঙ্গে মেলে।','Impara l’ausiliare per ogni uso del verbo. Andare e i riflessivi usano essere. I transitivi come mangiare usano in genere avere. Con essere il participio concorda con il soggetto.'),
    examples:[model('Sara è andata a scuola.','Sara went to school.','সারা স্কুলে গেছে।'),model('Sara ha mangiato una mela.','Sara ate an apple.','সারা একটি আপেল খেয়েছে।')],
    mistake:text('Say sono andato or sono andata. Andare uses essere, so ho andato is incorrect.','sono andato বা sono andata বলো। andare-এর সঙ্গে essere বসে, তাই ho andato ভুল।','Si dice sono andato o sono andata. Andare vuole essere.'),
    practice:question('Sara ___ andata a scuola.',['è'],'Andare takes essere. Sara is third-person singular.','andare-এর সঙ্গে essere বসে। সারা তৃতীয় পুরুষ একবচন।','Andare prende essere. Sara è terza persona singolare.'),
    revision:question('Noi ___ mangiato.',['abbiamo'],'Mangiare uses avere here. The noi form is abbiamo.','এখানে mangiare-এর সঙ্গে avere বসে। noi রূপ abbiamo।','Qui mangiare vuole avere. Con noi si usa abbiamo.'),
  },
  {
    id:'past-contrast',level:'A2',title:text('Passato prossimo vs imperfetto','সম্পন্ন অতীত ও অতীতের অভ্যাস','Passato prossimo e imperfetto'),
    rule:text('Use passato prossimo for a completed event. Use imperfetto for past habits, descriptions, or an action in progress that provides the background.','শেষ হয়ে যাওয়া ঘটনার জন্য passato prossimo। অতীতের অভ্যাস, বর্ণনা বা অন্য ঘটনার সময় চলছিল এমন কাজের জন্য imperfetto।','Usa il passato prossimo per un evento concluso. Usa l’imperfetto per abitudini, descrizioni o azioni in corso che fanno da sfondo.'),
    examples:[model('Ieri ho studiato per due ore.','Yesterday I studied for two hours.','গতকাল আমি দুই ঘণ্টা পড়েছি।'),model('Da piccolo studiavo ogni sera.','As a child I used to study every evening.','ছোটবেলায় আমি প্রতি সন্ধ্যায় পড়তাম।'),model('Studiavo quando hai telefonato.','I was studying when you called.','তুমি ফোন করার সময় আমি পড়ছিলাম।')],
    mistake:text('Ieri can appear with either tense. Decide whether you are telling a completed event or describing what was happening.','ieri দুই কালেই বসতে পারে। ঘটনাটি শেষ হয়েছে, নাকি তখন কী চলছিল তা বোঝাচ্ছ, আগে সেটা দেখো।','Ieri può accompagnare entrambi i tempi. Chiediti se racconti un fatto concluso o descrivi lo sfondo.'),
    practice:question('Da piccolo ___ ogni sera. (studiare, io)',['studiavo'],'Ogni sera describes a repeated past habit.','ogni sera এখানে অতীতের নিয়মিত অভ্যাস বোঝায়।','Ogni sera indica qui un’abitudine del passato.'),
    revision:question('Mentre leggevo, ieri Luca ___ una volta. (telefonare)',['ha telefonato'],'The call is a single completed event within the ongoing background.','পড়া চলছিল, তার মধ্যে লুকা একবার ফোন করেছিল।','La telefonata è un fatto concluso sullo sfondo della lettura.'),
  },
  {
    id:'prepositions',level:'A1',title:text('Prepositions for places','জায়গা বোঝানোর পদ','Preposizioni di luogo'),
    rule:text('Use a with cities and common expressions such as a scuola or a casa. Use in with countries and expressions such as in ufficio. Learn common phrases as units.','শহরের সঙ্গে এবং a scuola বা a casa-র মতো পরিচিত বাক্যাংশে a বসে। দেশের সঙ্গে এবং in ufficio-র মতো বাক্যাংশে in বসে। পুরো বাক্যাংশ ধরে শেখো।','Usa a con le città e in espressioni come a scuola e a casa. Usa in con i paesi e in espressioni come in ufficio. Impara ogni espressione come unità.'),
    examples:[model('Abito a Roma.','I live in Rome.','আমি রোমে থাকি।'),model('Abito in Italia.','I live in Italy.','আমি ইতালিতে থাকি।'),model('Vado a scuola.','I go to school.','আমি স্কুলে যাই।')],
    mistake:text('The usual expression is a scuola. In a sentence like entro nella scuola, the meaning changes to entering the building.','সাধারণভাবে স্কুলে যাই বলতে a scuola বসে। entro nella scuola বললে স্কুল ভবনের ভেতরে ঢোকার কথা বোঝায়।','Si dice vado a scuola. Entro nella scuola indica l’ingresso nell’edificio.'),
    practice:question('Abito ___ Milano.',['a'],'Use a before the name of this city.','এই শহরের নামের আগে a বসে।','Usa a prima di questa città.'),
    revision:question('Vivo ___ Italia.',['in'],'Use in before Italia.','Italia-র আগে in বসে।','Usa in prima di Italia.'),
  },
  {
    id:'knowing',level:'A2',title:text('Sapere vs conoscere','তথ্য জানা ও পরিচিত হওয়া','Sapere e conoscere'),
    rule:text('Use sapere for facts or knowing how to do something. Use conoscere for familiarity with a person, place, or subject.','তথ্য জানা বা কিছু করতে জানার জন্য sapere। কোনো মানুষ, জায়গা বা বিষয়ের সঙ্গে পরিচিত হওয়ার জন্য conoscere।','Usa sapere per un fatto o un’abilità e conoscere per la familiarità con una persona, un luogo o un argomento.'),
    examples:[model('So nuotare.','I know how to swim.','আমি সাঁতার কাটতে জানি।'),model('Conosco questa città.','I know this city.','আমি এই শহরটি চিনি।')],
    mistake:text('For a skill, use sapere + infinitive, as in so guidare.','কোনো দক্ষতা বোঝাতে sapere-এর পরে ক্রিয়ার মূল রূপ বসাও, যেমন so guidare।','Per un’abilità usa sapere + infinito, come so guidare.'),
    practice:question('Io ___ parlare italiano. (sapere o conoscere?)',['so'],'Use sapere + infinitive for an ability.','দক্ষতা বোঝাতে sapere-এর পরে মূল ক্রিয়া বসে।','Per un’abilità usa sapere + infinito.'),
    revision:question('Io ___ bene questa persona. (sapere o conoscere?)',['conosco'],'Use conoscere for familiarity with a person.','কাউকে চেনার জন্য conoscere ব্যবহার করো।','Usa conoscere per una persona che ti è familiare.'),
  },
  {
    id:'reflexives',level:'A2',title:text('Reflexive verbs','প্রত্যাবর্তী ক্রিয়া','Verbi riflessivi'),
    rule:text('Use mi, ti, si, ci, vi, si with reflexive verbs. Compound tenses use essere, and the participle agrees with the subject.','প্রত্যাবর্তী ক্রিয়ার সঙ্গে mi, ti, si, ci, vi, si বসে। যৌগিক কালে essere বসে এবং অতীত রূপ কর্তার সঙ্গে মেলে।','Con i riflessivi usa mi, ti, si, ci, vi, si. Nei tempi composti usa essere e accorda il participio.'),
    examples:[model('Mi sveglio alle sette.','I wake up at seven.','আমি সাতটায় ঘুম থেকে উঠি।'),model('Sara si è svegliata presto.','Sara woke up early.','সারা তাড়াতাড়ি ঘুম থেকে উঠেছে।')],
    mistake:text('Start with mi when the subject is io. For noi use ci.','কর্তা io হলে mi বসে, noi হলে ci।','Con io usa mi; con noi usa ci.'),
    practice:question('Io ___ sveglio alle sette.',['mi'],'The reflexive pronoun for io is mi.','io-এর প্রত্যাবর্তী সর্বনাম mi।','Il pronome riflessivo di io è mi.'),
    revision:question('Noi ___ prepariamo per la scuola.',['ci'],'The reflexive pronoun for noi is ci.','noi-এর প্রত্যাবর্তী সর্বনাম ci।','Il pronome riflessivo di noi è ci.'),
  },
  {
    id:'condition',level:'B1',title:text('Polite requests and conditions','ভদ্র অনুরোধ ও শর্ত','Richieste cortesi e condizioni'),
    rule:text('Use the present conditional for a polite request or imagined result. A hypothetical present condition often uses se + congiuntivo imperfetto, followed by the conditional.','ভদ্র অনুরোধ বা কল্পিত ফল বোঝাতে condizionale presente ব্যবহার করো। বর্তমানের কল্পিত শর্তে se-এর পরে congiuntivo imperfetto এবং ফলে condizionale বসে।','Usa il condizionale presente per richieste cortesi o risultati immaginati. In un’ipotesi del presente, usa spesso se + congiuntivo imperfetto con il condizionale nella conseguenza.'),
    examples:[model('Vorrei un caffè.','I would like a coffee.','আমি এক কাপ কফি চাই।'),model('Se avessi tempo, studierei.','If I had time, I would study.','সময় থাকলে আমি পড়তাম।')],
    mistake:text('Use se avessi tempo in this pattern. The conditional belongs in the result clause.','এই গঠনে se avessi tempo বলো। condizionale ফলের অংশে বসে।','In questa struttura usa se avessi tempo. Il condizionale indica la conseguenza.'),
    practice:question('Io ___ un caffè. (volere, richiesta cortese)',['vorrei'],'Vorrei is the polite conditional form for io.','vorrei হলো io-এর ভদ্র অনুরোধের রূপ।','Vorrei è il condizionale di volere con io.'),
    revision:question('Se ___ tempo, studierei. (avere, io)',['avessi'],'The hypothetical se-clause takes the imperfect subjunctive.','কল্পিত se বাক্যাংশে congiuntivo imperfetto বসে।','Nell’ipotesi con se usa il congiuntivo imperfetto.'),
  },
  {
    id:'subjunctive',level:'B1',title:text('Subjunctive after hope and doubt','আশা ও সন্দেহের পর সংযোজক রূপ','Congiuntivo dopo speranza e dubbio'),
    rule:text('After spero che or dubito che, use a subjunctive in the dependent clause. Choose the tense according to the timing.','spero che বা dubito che-এর পর নির্ভরশীল বাক্যে congiuntivo ব্যবহার করো। কাজটি কখন ঘটেছে তা দেখে কাল বেছে নাও।','Dopo spero che o dubito che usa il congiuntivo nella dipendente. Scegli il tempo in base al rapporto temporale.'),
    examples:[model('Spero che tu stia bene.','I hope you are well.','আশা করি তুমি ভালো আছ।'),model('Spero che tu abbia capito.','I hope you understood.','আশা করি তুমি বুঝেছ।')],
    mistake:text('With the same subject, spero di capire is a common pattern. With different subjects, use spero che tu capisca.','দুই অংশে কর্তা একই হলে spero di capire বলা যায়। কর্তা আলাদা হলে spero che tu capisca বলো।','Con lo stesso soggetto puoi dire spero di capire. Con soggetti diversi: spero che tu capisca.'),
    practice:question('Spero che tu ___ bene. (stare)',['stia'],'The present subjunctive of stare with tu is stia.','stare-এর বর্তমান congiuntivo-তে tu-এর রূপ stia।','Il congiuntivo presente di stare con tu è stia.'),
    revision:question('Dubito che lui ___ la risposta. (sapere)',['sappia'],'Use sappia, the present subjunctive of sapere.','sapere-এর বর্তমান congiuntivo হলো sappia।','Usa sappia, congiuntivo presente di sapere.'),
  },
];

for(const section of grammarExpansion.split(/\n(?=[a-z][a-z-]+\|(?:Pre-A1|A1|A2|B1)\n)/)){
  const [heading,titles,rules,first,second,initial,review]=section.split('\n');
  const [id,level]=heading.split('|') as [string,Topic['level']];
  const title=text(...(titles.split('|') as [string,string,string]));
  const explanation=rules.split('|') as [string,string,string];
  const rule=text(...explanation);
  const drill=(raw:string)=>{
    const [prompt,answers]=raw.split('|');
    return question(prompt,answers.split(';'),...explanation);
  };
  grammarLibrary.push({id,level,title,rule,
    examples:[first,second].map(row=>model(...(row.split('|') as [string,string,string]))),
    mistake:text('Check the pattern before writing. '+rule.en,'লেখার আগে গঠনটি মিলিয়ে দেখো। '+rule.bn,'Controlla la struttura. '+rule.it),
    practice:drill(initial),revision:drill(review)});
}
