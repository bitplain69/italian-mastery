// Original can-do activities. IDs are persisted in the study log and must remain stable.
export interface CurriculumQuestion {
  id: string;
  skill: "Reading" | "Listening" | "Grammar" | "Vocabulary";
  prompt: string;
  choices: readonly [string, string, string];
  correct: 0 | 1 | 2;
  reason: string;
}
export interface CurriculumUnit {
  id: string;
  title: string;
  objective: string;
  reading: string;
  listening: string;
  rule: {it:string; en:string; bn:string; example:string};
  words: readonly (readonly [string,string,string])[];
  questions: readonly CurriculumQuestion[];
  writing: string;
  speaking: string;
  criteria: readonly string[];
  next: string;
}

export const curriculum = [
  {
    id:"pre-a1",title:"Pre-A1",objective:"Recognize greetings and give your name with support.",
    reading:"Ciao! Io sono Sara. Tu come ti chiami?",
    listening:"Buongiorno! Mi chiamo Luca.",
    rule:{it:"Mi chiamo introduce il nome.",en:"Mi chiamo is how you say My name is in Italian.",bn:"ইতালীয় ভাষায় নিজের নাম বলতে ‘Mi chiamo’ ব্যবহার করো।",example:"Mi chiamo Samira."},
    words:[["ciao","hello / bye","হ্যালো / বিদায়"],["il nome","name","নাম"],["buongiorno","good morning / good day","সুপ্রভাত / শুভদিন"]],
    questions:[
      {id:"read",skill:"Reading",prompt:"What does Sara ask?",choices:["Where you live","What your name is","How old you are"],correct:1,reason:"Come ti chiami? asks for your name."},
      {id:"hear",skill:"Listening",prompt:"Whose name do you hear?",choices:["Sara","Lina","Luca"],correct:2,reason:"The speaker says Mi chiamo Luca."},
      {id:"form",skill:"Grammar",prompt:"Complete the introduction. Mi ___ Amir.",choices:["chiamo","chiami","chiama"],correct:0,reason:"Chiamo is the first-person form used with mi."},
      {id:"word",skill:"Vocabulary",prompt:"Which greeting fits a teacher in the morning?",choices:["Buongiorno","Buonanotte","A domani"],correct:0,reason:"Buongiorno is a polite daytime greeting."},
    ],
    writing:"Write a greeting and give your name in two short lines.",
    speaking:"Greet a classmate and ask their name.",criteria:["Use an Italian greeting.","State your name or ask the other person’s name."],
    next:"Build a fuller foundation for numbers, prices, dates, and classroom instructions."
  },
  {
    id:"a1",title:"A1",objective:"Ask about opening times and understand a short reply.",
    reading:"La biblioteca apre alle nove. Il sabato chiude a mezzogiorno. La domenica è chiusa.",
    listening:"Oggi il museo apre alle dieci e chiude alle cinque del pomeriggio.",
    rule:{it:"Per l’ora si usa alle, ma all’una.",en:"Use alle with plural hours and all’una for one o’clock.",bn:"সময় বলতে একটার জন্য all’una, অন্য ঘণ্টার আগে alle বসে।",example:"Il negozio apre alle otto e chiude all’una."},
    words:[["aprire","to open","খোলা"],["chiudere","to close","বন্ধ করা"],["mezzogiorno","noon","দুপুর বারোটা"]],
    questions:[
      {id:"read",skill:"Reading",prompt:"When is the library closed all day?",choices:["Sunday","Saturday","Monday"],correct:0,reason:"La domenica è chiusa means it is closed on Sunday."},
      {id:"hear",skill:"Listening",prompt:"When does the museum open today?",choices:["At five","At nine","At ten"],correct:2,reason:"Apre alle dieci means it opens at ten."},
      {id:"form",skill:"Grammar",prompt:"Il corso comincia ___ una.",choices:["alle","all’","a le"],correct:1,reason:"Before una, a + l’ gives all’una."},
      {id:"word",skill:"Vocabulary",prompt:"Which word means noon?",choices:["Mattina","Mezzanotte","Mezzogiorno"],correct:2,reason:"Mezzogiorno is noon. Mezzanotte is midnight."},
    ],
    writing:"Write a short message asking when a library opens and whether it is open on Saturday.",
    speaking:"Ask an employee for opening and closing times.",criteria:["Ask a clear question using a che ora.","Use an appropriate greeting or thank-you."],
    next:"Continue the original course for introductions, family, shopping, directions, and school."
  },
  {
    id:"a2",title:"A2",objective:"Understand a change to a travel plan and respond with a concrete alternative.",
    reading:"Per lavori sulla linea il treno delle 8:10 è cancellato. Un autobus sostitutivo parte dalla piazza davanti alla stazione alle 8:25. I biglietti del treno restano validi.",
    listening:"Il treno per Verona arriva con venti minuti di ritardo. La partenza è prevista dal binario tre, non dal binario uno.",
    rule:{it:"Il passato prossimo presenta un evento concluso; l’imperfetto descrive lo sfondo.",en:"Use passato prossimo for a completed event and imperfetto for the background.",bn:"শেষ হওয়া ঘটনার জন্য passato prossimo, আর তখনকার পরিস্থিতি বোঝাতে imperfetto ব্যবহার করো।",example:"Aspettavo il treno quando hanno annunciato il ritardo."},
    words:[["il ritardo","delay","বিলম্ব"],["sostitutivo","replacement","বিকল্প"],["il binario","train track / platform number","রেললাইন / প্ল্যাটফর্ম নম্বর"]],
    questions:[
      {id:"read",skill:"Reading",prompt:"Can a passenger use the train ticket on the replacement bus?",choices:["Only after changing it","Yes, it remains valid","No, a new ticket is required"],correct:1,reason:"Restano validi means the tickets remain valid."},
      {id:"hear",skill:"Listening",prompt:"Which platform is announced?",choices:["One","Two","Three"],correct:2,reason:"The announcement corrects the original platform to binario tre."},
      {id:"form",skill:"Grammar",prompt:"___ il treno quando il controllore mi ha chiamato.",choices:["Aspetto","Aspetterò","Aspettavo"],correct:2,reason:"The ongoing background action calls for imperfetto."},
      {id:"word",skill:"Vocabulary",prompt:"What does un autobus sostitutivo do?",choices:["It replaces another service","It goes directly to the airport","It checks your ticket"],correct:0,reason:"Sostitutivo comes from sostituire, to replace."},
    ],
    writing:"Message a friend. Explain the cancellation, your new plan, and when you expect to arrive.",
    speaking:"Ask a station employee to confirm where the replacement bus leaves.",criteria:["Explain the problem in a complete sentence.","Propose or confirm a specific alternative."],
    next:"Continue the original course for past events, travel, plans, notices, and everyday messages."
  },
  {
    id:"b1",title:"B1",objective:"Summarize opposing views and defend a practical recommendation.",
    reading:"Il comune propone di chiudere il centro alle auto il sabato. Secondo i residenti, così si ridurrebbe il rumore. Alcuni commercianti temono invece di perdere clienti. L’assessora suggerisce una prova di un mese e un servizio di autobus più frequente, così da verificare i risultati prima di decidere.",
    listening:"Sono favorevole alla prova, purché si controlli quante persone usano davvero gli autobus. Se fossero vuoti, cambierei il piano.",
    rule:{it:"Il condizionale può attenuare una proposta o esprimere una conseguenza possibile.",en:"Use the conditional for a tentative proposal or likely result under stated conditions.",bn:"শর্তসাপেক্ষ ফল বা নম্র প্রস্তাব বোঝাতে condizionale ব্যবহার করা যায়।",example:"Aumenterei le corse, così più persone potrebbero lasciare l’auto a casa."},
    words:[["la prova","trial","পরীক্ষামূলক উদ্যোগ"],["la corsa","scheduled bus or train trip","বাস বা ট্রেনের নির্ধারিত যাত্রা"],["purché","provided that","এই শর্তে যে"]],
    questions:[
      {id:"read",skill:"Reading",prompt:"Why does the councillor propose a one-month trial?",choices:["To measure results before deciding","To permanently close the centre","To remove buses from the centre"],correct:0,reason:"Verificare i risultati prima di decidere indicates a trial with evaluation."},
      {id:"hear",skill:"Listening",prompt:"What is the speaker’s condition for supporting the trial?",choices:["Ban buses from the centre","Measure actual bus use","Extend it for a year"],correct:1,reason:"Purché means provided that, so checking actual bus use is the condition."},
      {id:"form",skill:"Grammar",prompt:"Which sentence offers a tentative suggestion?",choices:["Aumentate le corse!","Le corse aumentano.","Aumenterei le corse."],correct:2,reason:"Aumenterei conveys what the speaker would do as a proposal."},
      {id:"word",skill:"Vocabulary",prompt:"Which expression introduces a condition?",choices:["Secondo","Purché","Invece"],correct:1,reason:"Purché introduces a necessary condition."},
    ],
    writing:"Write 90–120 words for a neighbourhood forum. Summarize both sides, recommend a decision, and give a reason and an example.",
    speaking:"Present your proposal for one minute, then answer an objection from a shopkeeper.",criteria:["Represent both viewpoints fairly.","State a clear recommendation and support it with a reason.","Link ideas with connectors such as invece, quindi, or per esempio."],
    next:"Add longer connected narratives, integrated listening, and broader performance tasks before claiming B1 coverage."
  },
  {
    id:"b2",title:"B2",objective:"Evaluate a policy argument, interpret qualifications, and defend a position in a formal register.",
    reading:"Si sostiene che estendere il lavoro da remoto renda automaticamente più equa la vita professionale. I dati dell’esperimento comunale invitano però alla cautela. Le assenze sono diminuite, mentre chi dispone di spazi condivisi o di una connessione instabile ha segnalato nuove difficoltà. L’alternativa, dunque, non è scegliere tra casa e ufficio. Occorre stabilire quando la presenza aiuti la collaborazione e quando, invece, diventi un vincolo privo di benefici.",
    listening:"Non boccio il progetto. Mi preoccupa piuttosto che si prenda la riduzione delle assenze come prova sufficiente. Finché non sapremo chi ha potuto aderire, non potremo dire che i risultati valgano per tutti.",
    rule:{it:"Benché introduce una concessione con il congiuntivo.",en:"Use benché with the subjunctive to acknowledge a fact without conceding the main argument.",bn:"মূল যুক্তি ধরে রেখে বিপরীত তথ্য স্বীকার করতে benché-এর পরে congiuntivo ব্যবহার করো।",example:"Benché le assenze siano diminuite, restano ostacoli per alcuni lavoratori."},
    words:[["il vincolo","constraint","সীমাবদ্ধতা"],["prendere posizione","take a stance","অবস্থান নেওয়া"],["invitare alla cautela","call for caution","সতর্ক হতে বলা"]],
    questions:[
      {id:"read",skill:"Reading",prompt:"Qual è la tesi centrale del brano?",choices:["Bisogna valutare quando la presenza è utile","Il calo delle assenze dimostra un aumento dell’equità","L’ufficio è sempre preferibile alla casa"],correct:0,reason:"Il testo sposta la discussione dalla scelta binaria alle condizioni in cui la presenza è utile."},
      {id:"hear",skill:"Listening",prompt:"Quale limite sottolinea chi parla?",choices:["Mancano dati sul numero degli uffici","Non sappiamo chi ha potuto partecipare","L’esperimento è durato troppo"],correct:1,reason:"Chi ha potuto aderire riguarda la rappresentatività dei partecipanti."},
      {id:"form",skill:"Grammar",prompt:"Benché le assenze ___ diminuite, rimangono diversi ostacoli.",choices:["sono","saranno","siano"],correct:2,reason:"Benché requires congiuntivo. Siano diminuite is congiuntivo passato."},
      {id:"word",skill:"Vocabulary",prompt:"Che cosa implica «i dati invitano alla cautela»?",choices:["Conviene sospendere ogni progetto","I dati non consentono conclusioni affrettate","I dati sono stati falsificati"],correct:1,reason:"L’espressione invita a limitare la forza della conclusione."},
    ],
    writing:"Write a formal 180–220 word recommendation. Compare two policy options, address a plausible counterargument, and state what evidence would change your position.",
    speaking:"Negotiate a trial policy with a manager who worries about teamwork.",criteria:["Acknowledge a counterargument before rebutting it.","Distinguish what the data show from what remains unknown.","Propose a specific condition for success."],
    next:"Develop sustained debates, longer unscripted listening, formal correspondence, and broader assessment coverage."
  },
  {
    id:"c1",title:"C1",objective:"Infer an author’s stance and mediate claims across institutional and public registers.",
    reading:"Nel comunicato si legge che la biblioteca «ottimizzerà la presenza sul territorio». In concreto, due sedi periferiche apriranno soltanto a giorni alterni. La formula, impeccabile sul piano amministrativo, tace sul costo che ricadrà su chi si sposta a piedi. Sarebbe tuttavia semplicistico tradurre ogni eufemismo in malafede. Qui il problema non è la cortesia del linguaggio, bensì l’assenza di un dato che consenta di discutere la scelta.",
    listening:"Non contestiamo la necessità di riorganizzare il servizio, ammesso che i risparmi siano quelli annunciati. Contestiamo che si chiami miglioramento una misura i cui effetti sulle persone meno mobili non sono stati valutati.",
    rule:{it:"La struttura non tanto… quanto sposta il peso su una seconda affermazione.",en:"Non tanto… quanto shifts emphasis to the second point without necessarily denying the first.",bn:"non tanto… quanto প্রথম বিষয়টি পুরোপুরি অস্বীকার না করে দ্বিতীয়টিতে জোর দেয়।",example:"Il problema non è tanto il risparmio quanto la mancanza di dati sull’accesso."},
    words:[["ricadere su","fall upon / be borne by","কারও ওপর এসে পড়া"],["la malafede","bad faith","অসৎ উদ্দেশ্য"],["bensì","rather / but instead","বরং"]],
    questions:[
      {id:"read",skill:"Reading",prompt:"Quale giudizio sostiene il testo?",choices:["Il comunicato è volutamente falso","La reticenza sui dati ostacola il dibattito","La cortesia è inutile nei testi pubblici"],correct:1,reason:"L’autore distingue la possibile malafede dalla concreta mancanza di informazioni."},
      {id:"hear",skill:"Listening",prompt:"Come viene trattato il risparmio annunciato?",choices:["Come premessa accettata con riserva","Come dato già dimostrato","Come argomento irrilevante"],correct:0,reason:"Ammesso che sospende l’accettazione del dato senza smentirlo."},
      {id:"form",skill:"Grammar",prompt:"Completa mantenendo la correzione enfatica. Non è tanto la formula ___ l’omissione del dato.",choices:["affinché","eppure","quanto"],correct:2,reason:"Non tanto… quanto attribuisce maggiore importanza al secondo elemento."},
      {id:"word",skill:"Vocabulary",prompt:"Il costo «ricadrà su» chi va a piedi. Che cosa significa?",choices:["Lo sopporterà chi va a piedi","Sarà rimborsato a chi va a piedi","Diminuirà per chi va a piedi"],correct:0,reason:"Ricadere su indica chi sopporta le conseguenze."},
    ],
    writing:"Write a concise public summary, then a 200–260 word formal memo that describes the contested claim, separates fact from inference and requests specific evidence.",
    speaking:"Brief a parent and then a municipal official. Preserve the facts while adapting your language.",
    criteria:["Explain an implicit stance with textual evidence.","Separate the institution’s claim from your interpretation.","Adjust register without changing the factual meaning."],
    next:"Add extended lectures, source synthesis, workplace mediation, and independently reviewed writing performance."
  },
  {
    id:"c2",title:"C2",objective:"Analyze irony and ambiguity, defend an interpretation, and reformulate it for a different audience.",
    reading:"Sul cartello appeso alla sala d’attesa campeggiava la promessa «Il vostro tempo è prezioso». Lo leggevamo da quarantacinque minuti. Quando infine si aprì la porta, non uscì nessuno: entrò un addetto a raddrizzare il cartello. Mia nonna disse che, almeno, lì le promesse si tenevano in ordine. Più tardi, a casa, osservai che quel gesto diligente mi aveva irritato meno dell’efficienza con cui avevo imparato ad aspettare.",
    listening:"Dire che il cartello mente è forse troppo comodo. Potrebbe anche dire la verità, purché si tenga presente che il pronome possessivo non garantisce a chi appartengano i minuti già trascorsi.",
    rule:{it:"Una concessiva può delimitare un’interpretazione e, nel contesto, produrre ironia.",en:"A concession can narrow a claim while drawing attention to an implication. Here, purché seems to defend the sign but exposes the gap between its words and practice.",bn:"ছাড় দেওয়ার বাক্য মূল দাবিকে সীমিত করতে পারে। এখানে purché যেন সাইনটির পক্ষে কথা বলে, কিন্তু বাস্তবের সঙ্গে তার বিরোধ দেখায়।",example:"La promessa sarebbe persino credibile, purché si ignorasse l’attesa."},
    words:[["campeggiare","stand out prominently","স্পষ্টভাবে চোখে পড়া"],["tenere in ordine","keep tidy / in order","গুছিয়ে রাখা"],["diligente","conscientious / diligent","যত্নশীল / কর্তব্যপরায়ণ"]],
    questions:[
      {id:"read",skill:"Reading",prompt:"Qual è l’effetto principale della battuta della nonna?",choices:["Loda sinceramente l’organizzazione","Scambia l’ordine del cartello per l’adempimento della promessa, con ironia","Minaccia di togliere il cartello"],correct:1,reason:"La battuta sostituisce l’adempimento con la cura materiale del cartello."},
      {id:"hear",skill:"Listening",prompt:"Che funzione ha l’osservazione sul possessivo?",choices:["Spiega una regola di concordanza","Risolve la contraddizione in senso letterale","Rende ambigua la promessa mettendo in discussione chi controlli il tempo"],correct:2,reason:"La riflessione sul possessivo sposta il discorso dalla proprietà dichiarata al controllo effettivo."},
      {id:"form",skill:"Grammar",prompt:"Quale riscrittura conserva meglio l’ironia?",choices:["La promessa era impeccabile: avevano persino raddrizzato il cartello.","L’addetto ha raddrizzato il cartello storto.","La sala aveva un cartello in ordine."],correct:0,reason:"La prima frase attribuisce ironicamente alla promessa la cura riservata al supporto materiale."},
      {id:"word",skill:"Vocabulary",prompt:"In questo contesto, «campeggiava» equivale a…",choices:["stava in campeggio","spariva progressivamente","spiccava"],correct:2,reason:"Campeggiare in senso figurato significa risaltare nettamente."},
    ],
    writing:"Write a 250–320 word critical commentary. Compare two plausible readings of the last line, cite details from both sources, then restate the argument in a neutral public-information register.",
    speaking:"Defend your interpretation, concede a plausible alternative, then explain the text to a reader unfamiliar with irony.",
    criteria:["Support your reading with details from both sources.","Explain an alternative reading and its limits.","Use precise, idiomatic language and change register deliberately."],
    next:"Add long-form literature, contrasting spoken registers, academic synthesis, and expert-reviewed performance samples."
  },
] as const satisfies readonly CurriculumUnit[];
