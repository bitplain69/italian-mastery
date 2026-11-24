import {extraAcademic,extraAcademicDrills} from './workshops';
export type Item = {
  skill: string;
  prompt: string;
  answers: string[];
  explanation: string;
  audio?: string;
};
type Level = "A1" | "A2" | "B1";
export const levels: Level[] = ["A1", "A2", "B1"];
const question = (
  skill: string,
  prompt: string,
  answers: string[],
  explanation: string,
  audio?: string,
): Item => ({ skill, prompt, answers, explanation, audio });
export const bank: Record<Level, Item[]> = {
  A1: [
    question(
      "Vocabulary",
      "What does «la scuola» mean?",
      ["school", "the school"],
      "Scuola is a feminine noun meaning school.",
    ),
    question(
      "Articles",
      "Complete with the definite article. ___ studente parla.",
      ["lo"],
      "Use lo before masculine words beginning with s + consonant.",
    ),
    question(
      "Verbs",
      "Complete the verb. Noi ___ italiano. (parlare)",
      ["parliamo"],
      "Noi takes the ending -iamo.",
    ),
    question(
      "Sentence building",
      "Use these words to ask where the station is. la · stazione · è · dove",
      ["dove è la stazione", "dov’è la stazione"],
      "In a direct question, dove means where. Dove è often contracts to dov’è.",
    ),
    question(
      "Translation",
      "Translate «Ho fame» into English.",
      ["I am hungry", "I'm hungry"],
      "Italian uses avere with fame. English uses be with hungry.",
    ),
    question(
      "Reading",
      "«Lina abita a Pisa, ma studia a Lucca.» In which city does Lina study?",
      ["Lucca", "a Lucca", "in Lucca"],
      "Studia a Lucca gives the study location.",
    ),
    question(
      "Vocabulary",
      "What does «oggi» mean?",
      ["today"],
      "Oggi means today. Domani means tomorrow.",
    ),
    question(
      "Listening",
      "Listen. At what time does the train leave? Answer with a number.",
      ["8", "8:00", "08:00", "eight", "otto"],
      "Alle otto means at eight.",
      "Il treno parte alle otto.",
    ),
  ],
  A2: [
    question(
      "Past tense",
      "Ieri Marco ___ un libro. Use leggere in the passato prossimo.",
      ["ha letto"],
      "Leggere uses avere and the irregular participle letto.",
    ),
    question(
      "Reading",
      "«La piscina è chiusa lunedì. Riapre martedì alle dieci.» On which day does it reopen?",
      ["Tuesday", "martedì"],
      "Riapre means opens again.",
    ),
    question(
      "Translation",
      "Translate «Non ho ancora finito» into English.",
      [
        "I have not finished yet",
        "I haven't finished yet",
        "I haven't finished",
        "I have not finished",
        "I am not finished yet",
        "I'm not done yet",
      ],
      "Non ... ancora means not yet.",
    ),
    question(
      "Verbs",
      "Da piccola, Sara ___ spesso al parco. Use andare in the imperfetto.",
      ["andava"],
      "Spesso signals a repeated past activity here.",
    ),
    question(
      "Articles",
      "Complete the preposition and article. Vado ___ stazione. (a + la)",
      ["alla"],
      "A and la combine to form alla.",
    ),
    question(
      "Vocabulary",
      "What does «in ritardo» mean when describing a train?",
      ["late", "delayed", "running late", "behind schedule"],
      "Un treno in ritardo is a late train.",
    ),
    question(
      "Listening",
      "Listen. Which platform should you use now? Write its number.",
      ["4", "quattro", "four"],
      "The platform has changed from two to four.",
      "Attenzione, il treno per Roma parte dal binario quattro, invece del binario due.",
    ),
  ],
  B1: [
    question(
      "Reading",
      "«Benché costi di più, scelgo il treno perché posso leggere durante il viaggio.» What benefit does the speaker mention? Answer with one English verb.",
      ["read", "reading", "to read"],
      "The perché clause gives the reason. Benché introduces a concession.",
    ),
    question(
      "Verbs",
      "Se avessi più tempo, ___ ogni giorno. Use studiare in the first-person conditional.",
      ["studierei"],
      "After se avessi, the conditional presents an imagined consequence.",
    ),
    question(
      "Past tense",
      "Mentre ___, è suonato il telefono. Use cucinare for an ongoing action by “I”.",
      ["cucinavo", "stavo cucinando"],
      "The ongoing action provides the background for a completed event.",
    ),
    question(
      "Translation",
      "Which Italian word connects a consequence here? Choose quindi or tuttavia. Il bus è in ritardo, ___ arriverò tardi.",
      ["quindi"],
      "Quindi signals a consequence. Tuttavia signals contrast.",
    ),
    question(
      "Reading",
      "«Avremmo preferito partire prima, ma lo sciopero ci ha costretti ad aspettare.» What caused the wait? Answer in English.",
      ["a strike", "the strike", "strike"],
      "Lo sciopero is the strike. The second clause explains the delay.",
    ),
    question(
      "Vocabulary",
      "The notice says «rimborso disponibile su richiesta». What can you request? Answer in English.",
      ["a refund", "refund", "a reimbursement", "reimbursement"],
      "Un rimborso is money returned to you.",
    ),
    question(
      "Listening",
      "Listen. What is the new deadline? Give the weekday in English.",
      ["Monday"],
      "La nuova scadenza is the new deadline.",
      "La consegna era prevista per venerdì. Dato che il laboratorio è chiuso, la nuova scadenza è lunedì.",
    ),
  ],
};
// Additional forms let repeat assessments change both wording and answer keys.
bank.A1.push(
  question(
    "Listening",
    "Listen. How much does the bread cost? Answer with a number.",
    ["3", "three", "tre", "3 euro", "3 euros"],
    "Tre euro is the price.",
    "Il pane costa tre euro.",
  ),
  question(
    "Reading",
    "«La lezione inizia alle nove, dopo colazione.» At what time does class start?",
    ["9", "9:00", "09:00", "nine", "nine o’clock"],
    "Inizia alle nove gives the starting time.",
  ),
  question(
    "Verbs",
    "Complete the sentence. Tu ___ un quaderno. (avere)",
    ["hai"],
    "Tu hai is the second-person singular of avere.",
  ),
  question(
    "Vocabulary",
    "Translate «la chiave» into English.",
    ["the key", "key"],
    "Chiave means key. It is feminine.",
  ),
);
bank.A2.push(
  question(
    "Listening",
    "Listen. What should the listener bring? Answer in English.",
    ["an umbrella", "umbrella", "their umbrella"],
    "Porta un ombrello asks someone to bring an umbrella.",
    "Domani andiamo al mercato. Porta un ombrello, perché forse pioverà.",
  ),
  question(
    "Reading",
    "«Ho lasciato il portafoglio in ufficio, quindi posso pagare solo con il telefono.» What was left behind?",
    ["a wallet", "the wallet", "wallet", "il portafoglio", "portafoglio"],
    "Lasciare means to leave something somewhere.",
  ),
  question(
    "Verbs",
    "Domani noi ___ a Firenze. Use andare in the future.",
    ["andremo"],
    "Andremo has the irregular future stem andr-.",
  ),
  question(
    "Vocabulary",
    "What does «la fermata» mean on a bus route?",
    ["stop", "the stop", "bus stop", "the bus stop"],
    "Una fermata is a stop.",
  ),
);
bank.B1.push(
  question(
    "Listening",
    "Listen. Which activity has been moved inside? Answer in English.",
    ["the concert", "concert", "a concert"],
    "Il concerto si terrà in palestra means the concert will take place in the gym.",
    "A causa del vento il concerto si terrà in palestra. La partita invece è stata annullata.",
  ),
  question(
    "Reading",
    "«Sebbene l’affitto sia più basso, ho scelto l’altro appartamento per la vicinanza alla scuola.» What location influenced the choice? Answer in English.",
    ["school", "the school"],
    "La vicinanza alla scuola means proximity to the school.",
  ),
  question(
    "Verbs",
    "Al posto tuo, io ___ un’altra soluzione. Use cercare in the conditional.",
    ["cercherei"],
    "Al posto tuo introduces advice. Io cercherei means I would look for.",
  ),
  question(
    "Vocabulary",
    "What does «nonostante» mean before a noun?",
    ["despite", "in spite of"],
    "Nonostante la pioggia means despite the rain.",
  ),
);
export const dialogs = [
  [
    "Coffee shop",
    "Barista",
    "Che cosa prende?",
    "What would you like?",
    "Order a coffee politely.",
    "Un caffè, per favore.",
  ],
  [
    "Supermarket",
    "Cashier",
    "Vuole un sacchetto?",
    "Would you like a bag?",
    "Say yes and thank the cashier.",
    "Sì, grazie.",
  ],
  [
    "Pharmacy",
    "Pharmacist",
    "Ha la ricetta?",
    "Do you have the prescription?",
    "Say that you have the prescription.",
    "Sì, ho la ricetta.",
  ],
  [
    "Doctor",
    "Doctor",
    "Da quanto tempo ha questo dolore?",
    "How long have you had this pain?",
    "Say it started two days ago.",
    "Da due giorni.",
  ],
  [
    "Public transport",
    "Conductor",
    "Ha già il biglietto?",
    "Do you already have your ticket?",
    "Say you would like to buy a ticket.",
    "Vorrei comprare un biglietto.",
  ],
  [
    "Classroom",
    "Classmate",
    "Hai capito la domanda?",
    "Did you understand the question?",
    "Ask your classmate to repeat.",
    "Puoi ripetere la domanda?",
  ],
  [
    "Teacher conversation",
    "Teacher",
    "Quale parte non hai capito?",
    "Which part did you not understand?",
    "Say you did not understand the last sentence.",
    "Non ho capito l’ultima frase.",
  ],
  [
    "Directions",
    "Passerby",
    "Posso aiutarla?",
    "Can I help you?",
    "Ask where the station is.",
    "Dov’è la stazione?",
  ],
  [
    "Restaurant",
    "Server",
    "Avete prenotato?",
    "Have you booked?",
    "Say you booked a table for two.",
    "Abbiamo prenotato un tavolo per due.",
  ],
  [
    "Emergency",
    "Operator",
    "Dove si trova?",
    "Where are you?",
    "Tell the operator you are at the station.",
    "Sono alla stazione.",
  ],
  [
    "Personal experiences",
    "Friend",
    "Che cosa hai fatto domenica?",
    "What did you do on Sunday?",
    "Describe a visit to a friend.",
    "Ho visitato un amico.",
  ],
] as const;
// Each short source passage makes the school exercise self-contained.
export const academic = [
  [
    "Literature",
    "Spiega",
    "Dante si smarrisce in una selva oscura. Non riconosce più la strada giusta.",
    "Spiega perché Dante ha paura.",
    "Explain why Dante is afraid.",
    "Perché ha paura?",
    "Give one cause.",
    "Dante ha paura perché ha perso la strada.",
  ],
  [
    "Literature",
    "Esplicita",
    "La selva rappresenta lo smarrimento morale di Dante.",
    "Esplicita il significato allegorico della selva.",
    "Make the symbolic meaning of the forest explicit.",
    "Che cosa rappresenta la selva?",
    "Name the image and its meaning.",
    "La selva rappresenta lo smarrimento morale di Dante.",
  ],
  [
    "Literature",
    "Tratteggia",
    "Virgilio ascolta Dante, lo rassicura e gli indica un altro cammino.",
    "Tratteggia la figura di Virgilio.",
    "Sketch a brief portrait of Virgil.",
    "Com’è Virgilio? Come aiuta Dante?",
    "Give a defining trait and an action.",
    "Virgilio è una guida. Rassicura Dante e gli indica la strada.",
  ],
  [
    "Literature",
    "Interpreta",
    "Il sole illumina il colle e Dante ritrova un po’ di speranza.",
    "Interpreta il valore del sole in questo passo.",
    "Interpret the sun’s significance in this passage.",
    "Che cosa suggerisce il sole?",
    "Connect an image with evidence from the passage.",
    "Il sole suggerisce speranza perché illumina il cammino.",
  ],
  [
    "History",
    "Confronta",
    "Il re di Francia rafforza il potere centrale. In Inghilterra i baroni ottengono limiti al potere del re.",
    "Confronta i due sviluppi politici descritti.",
    "Compare the two political developments described.",
    "Che cosa cambia nei due paesi?",
    "Mention both countries and a difference.",
    "In Francia il re si rafforza. In Inghilterra il suo potere incontra limiti.",
  ],
  [
    "History",
    "Riassumi",
    "I mercanti si incontrano alla fiera, vendono le merci e stringono accordi per nuovi viaggi.",
    "Riassumi le attività dei mercanti alla fiera.",
    "Summarize the merchants’ activities at the fair.",
    "Che cosa fanno i mercanti?",
    "State the two main activities in one sentence.",
    "I mercanti vendono merci e fanno accordi.",
  ],
  [
    "History",
    "Evidenzia",
    "Il cattivo raccolto riduce il grano disponibile. I prezzi aumentano.",
    "Evidenzia la causa dell’aumento dei prezzi.",
    "Highlight the cause of the price increase.",
    "Perché aumentano i prezzi?",
    "Identify the cause in the source.",
    "Il cattivo raccolto riduce la quantità di grano.",
  ],
  [
    "Mathematics",
    "Giustifica",
    "Nel passaggio da −2x < 6 a x > −3 si divide per −2.",
    "Giustifica il cambiamento del verso della disequazione.",
    "Justify the change in the inequality sign.",
    "Perché cambia il segno della disequazione?",
    "State the rule and connect it to −2.",
    "Il verso cambia perché dividiamo per un numero negativo.",
  ],
  [
    "Mathematics",
    "Descrivi",
    "La retta passa per i punti (0, 1) e (1, 3).",
    "Descrivi come varia y quando x passa da 0 a 1.",
    "Describe how y changes as x goes from 0 to 1.",
    "Quanto aumenta y?",
    "Give the starting and ending values.",
    "Y passa da uno a tre e aumenta di due.",
  ],
  [
    "Electronics",
    "Illustra",
    "In un resistore ohmico vale V = R · I. Con R = 5 Ω e I = 2 A si ha V = 10 V.",
    "Illustra il calcolo della tensione ai capi del resistore.",
    "Explain how to calculate the voltage across the resistor.",
    "Come trovi la tensione?",
    "Name the formula, substitute the values, give the unit.",
    "Uso V = R · I. Moltiplico cinque ohm per due ampere e ottengo dieci volt.",
  ],
  [
    "Electronics",
    "Analizza",
    "Due resistori sono in serie. La corrente è uguale in entrambi.",
    "Analizza il percorso della corrente nel circuito descritto.",
    "Analyze the path of the current in the circuit described.",
    "Quanti percorsi ci sono?",
    "Connect the number of paths to the current.",
    "In serie c’è un solo percorso. La stessa corrente passa nei due resistori.",
  ],
  [
    "Literature",
    "Significato allegorico",
    "Nel racconto il viaggio fisico rappresenta anche un cammino interiore.",
    "Qual è il significato allegorico del viaggio?",
    "What symbolic meaning does the journey have?",
    "Che cosa rappresenta il viaggio oltre al movimento fisico?",
    "Distinguish the literal action from its deeper meaning.",
    "Il viaggio rappresenta anche un cambiamento interiore.",
  ],
  ...extraAcademic,
] as const;
export const readings = [
  [
    "A1",
    "A morning in town",
    "Mi chiamo Luca. La mattina prendo il bus alle otto. Scendo davanti alla biblioteca e studio con Anna. A mezzogiorno torno a casa.",
    "Where does Luca get off?",
    [
      "davanti alla biblioteca",
      "in front of the library",
      "at the library",
      "alla biblioteca",
    ],
    "Davanti alla biblioteca means in front of the library.",
    "Write three sentences about your morning. Include a time, a place and an action.",
  ],
  [
    "A2",
    "A change of plan",
    "Sabato volevo andare al mercato con mia sorella. Quando siamo uscite, pioveva molto. Abbiamo deciso di prendere il bus invece di camminare. Al mercato ho comprato del pane.",
    "What transport did they use?",
    ["bus", "the bus", "il bus", "autobus", "l’autobus"],
    "Hanno preso il bus per la pioggia.",
    "Write four sentences about a plan that changed. Say what you wanted, what happened and what you did.",
  ],
  [
    "B1",
    "A quieter school street",
    "Il comune propone di chiudere la strada davanti alla scuola durante l’ingresso degli studenti. Alcune famiglie temono ritardi, ma gli insegnanti sostengono che il percorso a piedi sarebbe più sicuro. La proposta sarà sperimentata per un mese prima della decisione definitiva.",
    "How long will the trial last?",
    ["one month", "a month", "un mese", "1 month"],
    "Per un mese gives the trial period.",
    "Write a short paragraph giving your view, a reason, one objection and a response.",
  ],
] as const;
export const normalize = (s: string) =>
  s
    .normalize("NFC")
    .toLocaleLowerCase("it")
    .replace(/[‘’]/g, "'")
    .replace(/[.,?!;:«»"]/g, "")
    .replace(/\s+/g, " ")
    .trim();
export const matches = (value: string, answers: readonly string[]) =>
  answers.some((a) => normalize(a) === normalize(value));
export function shuffle<T>(items: readonly T[]): T[] {
  const list = [...items];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

export const followUps = [
  [
    "Lo prende al tavolo o al banco?",
    "Will you have it at a table or at the counter?",
    "Say you will have it at the counter.",
    "Al banco, grazie.",
  ],
  [
    "Paga in contanti o con la carta?",
    "Will you pay in cash or by card?",
    "Say you are paying by card.",
    "Con la carta, grazie.",
  ],
  [
    "Vuole anche una busta?",
    "Would you also like a bag?",
    "Politely decline.",
    "No, grazie.",
  ],
  [
    "Dove sente il dolore?",
    "Where do you feel the pain?",
    "Say that your stomach hurts.",
    "Mi fa male la pancia.",
  ],
  [
    "Fino a quale fermata?",
    "As far as which stop?",
    "Say you need the station stop.",
    "Fino alla fermata della stazione.",
  ],
  [
    "Quale parola è difficile?",
    "Which word is difficult?",
    "Ask what “confronta” means.",
    "Che cosa significa confronta?",
  ],
  [
    "Vuoi che la legga più lentamente?",
    "Would you like me to read it more slowly?",
    "Accept politely and thank your teacher.",
    "Sì, grazie, così capisco meglio.",
  ],
  [
    "Vede la piazza in fondo alla strada?",
    "Can you see the square at the end of the street?",
    "Confirm you see it and ask whether to turn left.",
    "Sì, la vedo. Devo girare a sinistra?",
  ],
  [
    "A che nome?",
    "Under what name?",
    "Give a surname for the booking.",
    "A nome Rossi.",
  ],
  [
    "Quale ingresso vede?",
    "Which entrance can you see?",
    "Identify the main entrance.",
    "Vedo l’ingresso principale.",
  ],
  [
    "E com’è andata la visita?",
    "And how did the visit go?",
    "Say it went well and give a detail.",
    "È andata bene. Abbiamo parlato a lungo.",
  ],
] as const;

export const academicDrills = [
  [
    "Dante ha paura ___ ha perso la strada.",
    ["perché"],
    "Perché introduces the cause of his fear.",
  ],
  [
    "La selva ___ lo smarrimento morale. Use rappresentare.",
    ["rappresenta"],
    "La selva is singular, so the verb is rappresenta.",
  ],
  [
    "Virgilio indica la strada ___ Dante. Which preposition?",
    ["a"],
    "Indicare qualcosa a qualcuno means to point something out to someone.",
  ],
  [
    "Il sole ___ speranza. Use suggerire.",
    ["suggerisce"],
    "Il sole is third-person singular: suggerisce.",
  ],
  [
    "___ Francia il re rafforza il proprio potere. Which preposition?",
    ["In"],
    "Use in before the name of a country.",
  ],
  [
    "I mercanti ___ merci. Use vendere.",
    ["vendono"],
    "I mercanti is plural. The third-person plural ending is -ono.",
  ],
  [
    "Il raccolto scarso è la ___ dell’aumento dei prezzi. Use the Italian word for cause.",
    ["causa"],
    "Causa names the reason for the change.",
  ],
  [
    "Dividiamo per un numero ___. Supply the Italian word for negative.",
    ["negativo"],
    "The adjective agrees with the masculine singular noun numero.",
  ],
  [
    "Y passa ___ uno a tre. Which preposition?",
    ["da"],
    "Da … a … gives the starting and ending values.",
  ],
  [
    "La tensione si misura in ___. Name the unit.",
    ["volt", "V"],
    "Volts measure voltage. The unit symbol is V.",
  ],
  [
    "La stessa corrente ___ nei due resistori. Use passare.",
    ["passa"],
    "Corrente is singular. La corrente passa.",
  ],
  [
    "Il viaggio rappresenta ___ un cambiamento interiore. Supply the Italian word meaning also.",
    ["anche"],
    "Anche adds the symbolic meaning to the literal one.",
  ],
  ...extraAcademicDrills,
] as const;

export const writingModels = [
  "La mattina mi alzo alle sette. Prendo il bus per andare a scuola. Studio con un amico.",
  "Volevo andare al mare. Ha cominciato a piovere. Sono rimasta a casa. Ho letto un libro.",
  "Secondo me la strada dovrebbe essere chiusa perché gli studenti sarebbero più sicuri. Alcune famiglie potrebbero arrivare in ritardo. Per aiutarle, il comune potrebbe organizzare una fermata vicina.",
];
