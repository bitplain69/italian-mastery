// Each row supplies the six present forms, past participle, auxiliary, and both
// productive tense stems explicitly. No stems are guessed from an infinitive.
const source = `
essere|be|I|E|stato|*|sar|sono sei è siamo siete sono|Sono a casa.|I am at home.|I am / at / home
avere|have|I|A|avuto|avev|avr|ho hai ha abbiamo avete hanno|Ho un quaderno.|I have a notebook.|I have / a / notebook
andare|go|I|E|andato|andav|andr|vado vai va andiamo andate vanno|Andiamo a scuola.|We go to school.|we go / to / school
fare|do;make|I|A|fatto|facev|far|faccio fai fa facciamo fate fanno|Faccio una domanda.|I ask a question.|I make / a / question
dire|say;tell|I|A|detto|dicev|dir|dico dici dice diciamo dite dicono|Dico la verità.|I tell the truth.|I tell / the / truth
stare|stay;be|I|E|stato|stav|star|sto stai sta stiamo state stanno|Sto bene.|I am well.|I am / well
dare|give|I|A|dato|dav|dar|do dai dà diamo date danno|Do una mano.|I lend a hand.|I give / a / hand
potere|can;be able to|I|A|potuto|potev|potr|posso puoi può possiamo potete possono|Posso entrare?|May I come in?|I can / enter
volere|want|I|A|voluto|volev|vorr|voglio vuoi vuole vogliamo volete vogliono|Voglio imparare.|I want to learn.|I want / to learn
dovere|must;have to|I|A|dovuto|dovev|dovr|devo devi deve dobbiamo dovete devono|Devo studiare.|I have to study.|I must / study
sapere|know a fact;know how to|I|A|saputo|sapev|sapr|so sai sa sappiamo sapete sanno|So nuotare.|I know how to swim.|I know how / to swim
venire|come|I|E|venuto|veniv|verr|vengo vieni viene veniamo venite vengono|Vengo domani.|I am coming tomorrow.|I come / tomorrow
vedere|see|I|A|visto|vedev|vedr|vedo vedi vede vediamo vedete vedono|Vedo la stazione.|I see the station.|I see / the / station
parlare|speak;talk|R|A|parlato|parlav|parler|parlo parli parla parliamo parlate parlano|Parlo italiano.|I speak Italian.|I speak / Italian
capire|understand|R|A|capito|capiv|capir|capisco capisci capisce capiamo capite capiscono|Capisco la domanda.|I understand the question.|I understand / the / question
leggere|read|I|A|letto|leggev|legger|leggo leggi legge leggiamo leggete leggono|Leggo il testo.|I read the text.|I read / the / text
scrivere|write|I|A|scritto|scrivev|scriver|scrivo scrivi scrive scriviamo scrivete scrivono|Scrivo una frase.|I write a sentence.|I write / a / sentence
prendere|take|I|A|preso|prendev|prender|prendo prendi prende prendiamo prendete prendono|Prendo il treno.|I take the train.|I take / the / train
mettere|put|I|A|messo|mettev|metter|metto metti mette mettiamo mettete mettono|Metto il cappotto.|I put on my coat.|I put on / the / coat
bere|drink|I|A|bevuto|bevev|berr|bevo bevi beve beviamo bevete bevono|Bevo acqua.|I drink water.|I drink / water
mangiare|eat|R|A|mangiato|mangiav|manger|mangio mangi mangia mangiamo mangiate mangiano|Mangio una mela.|I eat an apple.|I eat / an / apple
dormire|sleep|R|A|dormito|dormiv|dormir|dormo dormi dorme dormiamo dormite dormono|Dormo otto ore.|I sleep for eight hours.|I sleep / eight / hours
studiare|study|R|A|studiato|studiav|studier|studio studi studia studiamo studiate studiano|Studio ogni giorno.|I study every day.|I study / every / day
lavorare|work|R|A|lavorato|lavorav|lavorer|lavoro lavori lavora lavoriamo lavorate lavorano|Lavoro in ufficio.|I work in an office.|I work / in / an office
abitare|live;reside|R|A|abitato|abitav|abiter|abito abiti abita abitiamo abitate abitano|Abito in Italia.|I live in Italy.|I live / in / Italy
chiamare|call|R|A|chiamato|chiamav|chiamer|chiamo chiami chiama chiamiamo chiamate chiamano|Chiamo mia madre.|I call my mother.|I call / my / mother
ascoltare|listen to;listen|R|A|ascoltato|ascoltav|ascolter|ascolto ascolti ascolta ascoltiamo ascoltate ascoltano|Ascolto la radio.|I listen to the radio.|I listen to / the / radio
chiedere|ask|I|A|chiesto|chiedev|chieder|chiedo chiedi chiede chiediamo chiedete chiedono|Chiedo aiuto.|I ask for help.|I ask for / help
rispondere|answer;reply|I|A|risposto|rispondev|risponder|rispondo rispondi risponde rispondiamo rispondete rispondono|Rispondo al telefono.|I answer the phone.|I answer / to the / phone
conoscere|know someone;be familiar with|I|A|conosciuto|conoscev|conoscer|conosco conosci conosce conosciamo conoscete conoscono|Conosco questa città.|I know this city.|I know / this / city
trovare|find|R|A|trovato|trovav|trover|trovo trovi trova troviamo trovate trovano|Trovo le chiavi.|I find the keys.|I find / the / keys
cercare|look for;search for|R|A|cercato|cercav|cercher|cerco cerchi cerca cerchiamo cercate cercano|Cerco la fermata.|I am looking for the stop.|I look for / the / stop
aspettare|wait for;wait|R|A|aspettato|aspettav|aspetter|aspetto aspetti aspetta aspettiamo aspettate aspettano|Aspetto il medico.|I am waiting for the doctor.|I wait for / the / doctor
arrivare|arrive|R|E|arrivato|arrivav|arriver|arrivo arrivi arriva arriviamo arrivate arrivano|Arrivo alle nove.|I arrive at nine.|I arrive / at / nine
partire|leave;depart|R|E|partito|partiv|partir|parto parti parte partiamo partite partono|Parto lunedì.|I leave on Monday.|I leave / on Monday
entrare|enter;go in|R|E|entrato|entrav|entrer|entro entri entra entriamo entrate entrano|Entro in classe.|I enter the classroom.|I enter / into / class
uscire|go out;exit|I|E|uscito|usciv|uscir|esco esci esce usciamo uscite escono|Esco con Luca.|I go out with Luca.|I go out / with / Luca
tornare|return;come back|R|E|tornato|tornav|torner|torno torni torna torniamo tornate tornano|Torno a casa.|I go home.|I return / to / home
restare|stay;remain|R|E|restato|restav|rester|resto resti resta restiamo restate restano|Resto qui.|I am staying here.|I stay / here
comprare|buy|R|A|comprato|comprav|comprer|compro compri compra compriamo comprate comprano|Compro il pane.|I buy bread.|I buy / the / bread
pagare|pay|R|A|pagato|pagav|pagher|pago paghi paga paghiamo pagate pagano|Pago in contanti.|I pay in cash.|I pay / in / cash
costare|cost|R|E|costato|costav|coster|costo costi costa costiamo costate costano|Costa due euro.|It costs two euros.|it costs / two / euros
portare|carry;bring|R|A|portato|portav|porter|porto porti porta portiamo portate portano|Porto lo zaino.|I carry the backpack.|I carry / the / backpack
usare|use|R|A|usato|usav|user|uso usi usa usiamo usate usano|Uso il dizionario.|I use the dictionary.|I use / the / dictionary
aprire|open|I|A|aperto|apriv|aprir|apro apri apre apriamo aprite aprono|Apro la porta.|I open the door.|I open / the / door
chiudere|close;shut|I|A|chiuso|chiudev|chiuder|chiudo chiudi chiude chiudiamo chiudete chiudono|Chiudo la finestra.|I close the window.|I close / the / window
finire|finish|R|A|finito|finiv|finir|finisco finisci finisce finiamo finite finiscono|Finisco il compito.|I finish the assignment.|I finish / the / assignment
iniziare|start;begin|R|A|iniziato|iniziav|inizier|inizio inizi inizia iniziamo iniziate iniziano|Inizio il corso.|I start the course.|I start / the / course
imparare|learn|R|A|imparato|imparav|imparer|imparo impari impara impariamo imparate imparano|Imparo parole nuove.|I learn new words.|I learn / words / new
insegnare|teach|R|A|insegnato|insegnav|insegner|insegno insegni insegna insegniamo insegnate insegnano|Insegno matematica.|I teach mathematics.|I teach / mathematics
ripetere|repeat|R|A|ripetuto|ripetev|ripeter|ripeto ripeti ripete ripetiamo ripetete ripetono|Ripeto la parola.|I repeat the word.|I repeat / the / word
ricordare|remember|R|A|ricordato|ricordav|ricorder|ricordo ricordi ricorda ricordiamo ricordate ricordano|Ricordo il nome.|I remember the name.|I remember / the / name
dimenticare|forget|R|A|dimenticato|dimenticav|dimenticher|dimentico dimentichi dimentica dimentichiamo dimenticate dimenticano|Dimentico le date.|I forget the dates.|I forget / the / dates
guardare|watch;look at|R|A|guardato|guardav|guarder|guardo guardi guarda guardiamo guardate guardano|Guardo un film.|I watch a film.|I watch / a / film
sentire|hear;feel|R|A|sentito|sentiv|sentir|sento senti sente sentiamo sentite sentono|Sento un rumore.|I hear a noise.|I hear / a / noise
pensare|think|R|A|pensato|pensav|penser|penso pensi pensa pensiamo pensate pensano|Penso alla scuola.|I am thinking about school.|I think / about the / school
credere|believe|R|A|creduto|credev|creder|credo credi crede crediamo credete credono|Credo a Marta.|I believe Marta.|I believe / to / Marta
preferire|prefer|R|A|preferito|preferiv|preferir|preferisco preferisci preferisce preferiamo preferite preferiscono|Preferisco il tè.|I prefer tea.|I prefer / the / tea
scegliere|choose|I|A|scelto|scegliev|sceglier|scelgo scegli sceglie scegliamo scegliete scelgono|Scelgo il riso.|I choose the rice.|I choose / the / rice
ordinare|order|R|A|ordinato|ordinav|ordiner|ordino ordini ordina ordiniamo ordinate ordinano|Ordino una pizza.|I order a pizza.|I order / a / pizza
cucinare|cook|R|A|cucinato|cucinav|cuciner|cucino cucini cucina cuciniamo cucinate cucinano|Cucino la pasta.|I cook the pasta.|I cook / the / pasta
lavare|wash|R|A|lavato|lavav|laver|lavo lavi lava laviamo lavate lavano|Lavo i piatti.|I wash the dishes.|I wash / the / dishes
pulire|clean|R|A|pulito|puliv|pulir|pulisco pulisci pulisce puliamo pulite puliscono|Pulisco il tavolo.|I clean the table.|I clean / the / table
camminare|walk|R|A|camminato|camminav|camminer|cammino cammini cammina camminiamo camminate camminano|Cammino ogni mattina.|I walk every morning.|I walk / every / morning
viaggiare|travel|R|A|viaggiato|viaggiav|viagger|viaggio viaggi viaggia viaggiamo viaggiate viaggiano|Viaggio in treno.|I travel by train.|I travel / by / train
guidare|drive;guide|R|A|guidato|guidav|guider|guido guidi guida guidiamo guidate guidano|Guido con prudenza.|I drive carefully.|I drive / with / caution
giocare|play a game;play|R|A|giocato|giocav|giocher|gioco giochi gioca giochiamo giocate giocano|Gioco a calcio.|I play football.|I play / at / football
suonare|play an instrument;ring|R|A|suonato|suonav|suoner|suono suoni suona suoniamo suonate suonano|Suono il piano.|I play the piano.|I play / the / piano
nuotare|swim|R|A|nuotato|nuotav|nuoter|nuoto nuoti nuota nuotiamo nuotate nuotano|Nuoto in piscina.|I swim in a pool.|I swim / in / a pool
aiutare|help|R|A|aiutato|aiutav|aiuter|aiuto aiuti aiuta aiutiamo aiutate aiutano|Aiuto un amico.|I help a friend.|I help / a / friend
incontrare|meet|R|A|incontrato|incontrav|incontrer|incontro incontri incontra incontriamo incontrate incontrano|Incontro mia sorella.|I meet my sister.|I meet / my / sister
mandare|send|R|A|mandato|mandav|mander|mando mandi manda mandiamo mandate mandano|Mando un messaggio.|I send a message.|I send / a / message
ricevere|receive|R|A|ricevuto|ricevev|ricever|ricevo ricevi riceve riceviamo ricevete ricevono|Ricevo una lettera.|I receive a letter.|I receive / a / letter
telefonare|telephone;phone|R|A|telefonato|telefonav|telefoner|telefono telefoni telefona telefoniamo telefonate telefonano|Telefono a Paolo.|I phone Paolo.|I phone / to / Paolo
prenotare|book;reserve|R|A|prenotato|prenotav|prenoter|prenoto prenoti prenota prenotiamo prenotate prenotano|Prenoto una camera.|I book a room.|I book / a / room
perdere|lose;miss|I|A|perso|perdev|perder|perdo perdi perde perdiamo perdete perdono|Perdo il treno.|I miss the train.|I miss / the / train
vendere|sell|R|A|venduto|vendev|vender|vendo vendi vende vendiamo vendete vendono|Vendo la bicicletta.|I sell the bicycle.|I sell / the / bicycle
spendere|spend money|I|A|speso|spendev|spender|spendo spendi spende spendiamo spendete spendono|Spendo dieci euro.|I spend ten euros.|I spend / ten / euros
vivere|live|I|A|vissuto|vivev|vivr|vivo vivi vive viviamo vivete vivono|Vivo in città.|I live in the city.|I live / in / the city
nascere|be born|I|E|nato|nascev|nascer|nasco nasci nasce nasciamo nascete nascono|Sono nato a Roma.|I was born in Rome.|I am / born / in / Rome
diventare|become|R|E|diventato|diventav|diventer|divento diventi diventa diventiamo diventate diventano|Divento più sicuro.|I am becoming more confident.|I become / more / confident
rimanere|remain;stay|I|E|rimasto|rimanev|rimarr|rimango rimani rimane rimaniamo rimanete rimangono|Rimango a casa.|I stay home.|I remain / at / home
salire|go up;get on|I|E|salito|saliv|salir|salgo sali sale saliamo salite salgono|Salgo sul treno.|I get on the train.|I get on / onto the / train
scendere|go down;get off|I|E|sceso|scendev|scender|scendo scendi scende scendiamo scendete scendono|Scendo alla fermata.|I get off at the stop.|I get off / at the / stop
accendere|turn on;light|I|A|acceso|accendev|accender|accendo accendi accende accendiamo accendete accendono|Accendo la luce.|I turn on the light.|I turn on / the / light
spegnere|turn off;switch off|I|A|spento|spegnev|spegner|spengo spegni spegne spegniamo spegnete spengono|Spengo la luce.|I turn off the light.|I turn off / the / light
decidere|decide|I|A|deciso|decidev|decider|decido decidi decide decidiamo decidete decidono|Decido di partire.|I decide to leave.|I decide / to / leave
spiegare|explain|R|A|spiegato|spiegav|spiegher|spiego spieghi spiega spieghiamo spiegate spiegano|Spiego il problema.|I explain the problem.|I explain / the / problem
descrivere|describe|I|A|descritto|descrivev|descriver|descrivo descrivi descrive descriviamo descrivete descrivono|Descrivo la scena.|I describe the scene.|I describe / the / scene
raccontare|tell a story;recount|R|A|raccontato|raccontav|racconter|racconto racconti racconta raccontiamo raccontate raccontano|Racconto una storia.|I tell a story.|I tell / a / story
riassumere|summarize;summarise|I|A|riassunto|riassumev|riassumer|riassumo riassumi riassume riassumiamo riassumete riassumono|Riassumo il capitolo.|I summarize the chapter.|I summarize / the / chapter
tradurre|translate|I|A|tradotto|traducev|tradurr|traduco traduci traduce traduciamo traducete traducono|Traduco la frase.|I translate the sentence.|I translate / the / sentence
confrontare|compare|R|A|confrontato|confrontav|confronter|confronto confronti confronta confrontiamo confrontate confrontano|Confronto due idee.|I compare two ideas.|I compare / two / ideas
analizzare|analyze;analyse|R|A|analizzato|analizzav|analizzer|analizzo analizzi analizza analizziamo analizzate analizzano|Analizzo il circuito.|I analyze the circuit.|I analyze / the / circuit
misurare|measure|R|A|misurato|misurav|misurer|misuro misuri misura misuriamo misurate misurano|Misuro la tensione.|I measure the voltage.|I measure / the / voltage
calcolare|calculate|R|A|calcolato|calcolav|calcoler|calcolo calcoli calcola calcoliamo calcolate calcolano|Calcolo la potenza.|I calculate the power.|I calculate / the / power
risolvere|solve|I|A|risolto|risolvev|risolver|risolvo risolvi risolve risolviamo risolvete risolvono|Risolvo un problema.|I solve a problem.|I solve / a / problem
sperare|hope|R|A|sperato|sperav|sperer|spero speri spera speriamo sperate sperano|Spero di riuscire.|I hope to succeed.|I hope / to / succeed
riuscire|succeed;manage|I|E|riuscito|riusciv|riuscir|riesco riesci riesce riusciamo riuscite riescono|Riesco a capire.|I manage to understand.|I manage / to / understand
offrire|offer|I|A|offerto|offriv|offrir|offro offri offre offriamo offrite offrono|Offro un caffè.|I buy someone a coffee.|I offer / a / coffee
proporre|propose;suggest|I|A|proposto|proponev|proporr|propongo proponi propone proponiamo proponete propongono|Propongo una soluzione.|I suggest a solution.|I propose / a / solution
permettere|allow;permit|I|A|permesso|permettev|permetter|permetto permetti permette permettiamo permettete permettono|Permetto una pausa.|I allow a break.|I allow / a / break
promettere|promise|I|A|promesso|promettev|prometter|prometto prometti promette promettiamo promettete promettono|Prometto di tornare.|I promise to return.|I promise / to / return
seguire|follow|R|A|seguito|seguiv|seguir|seguo segui segue seguiamo seguite seguono|Seguo le istruzioni.|I follow the instructions.|I follow / the / instructions
lasciare|leave behind;let|R|A|lasciato|lasciav|lascer|lascio lasci lascia lasciamo lasciate lasciano|Lascio qui lo zaino.|I leave my backpack here.|I leave / here / the / backpack
visitare|visit|R|A|visitato|visitav|visiter|visito visiti visita visitiamo visitate visitano|Visito il museo.|I visit the museum.|I visit / the / museum
preparare|prepare|R|A|preparato|preparav|preparer|preparo prepari prepara prepariamo preparate preparano|Preparo la cena.|I prepare dinner.|I prepare / the / dinner
organizzare|organize;organise|R|A|organizzato|organizzav|organizzer|organizzo organizzi organizza organizziamo organizzate organizzano|Organizzo un viaggio.|I organize a trip.|I organize / a / trip
controllare|check|R|A|controllato|controllav|controller|controllo controlli controlla controlliamo controllate controllano|Controllo il risultato.|I check the result.|I check / the / result
consigliare|advise;recommend|R|A|consigliato|consigliav|consiglier|consiglio consigli consiglia consigliamo consigliate consigliano|Consiglio questo libro.|I recommend this book.|I recommend / this / book
accettare|accept|R|A|accettato|accettav|accetter|accetto accetti accetta accettiamo accettate accettano|Accetto la proposta.|I accept the proposal.|I accept / the / proposal
rifiutare|refuse;reject|R|A|rifiutato|rifiutav|rifiuter|rifiuto rifiuti rifiuta rifiutiamo rifiutate rifiutano|Rifiuto l'offerta.|I turn down the offer.|I refuse / the offer
migliorare|improve|R|A|migliorato|migliorav|migliorer|miglioro migliori migliora miglioriamo migliorate migliorano|Miglioro la pronuncia.|I improve my pronunciation.|I improve / the / pronunciation
`.trim();

export const persons = ['io', 'tu', 'lui/lei', 'noi', 'voi', 'loro'];
export const tenses = ['Presente', 'Passato prossimo', 'Imperfetto', 'Futuro semplice', 'Condizionale presente'] as const;
export type Tense = typeof tenses[number];
export type Verb = {
  it: string; meanings: string[]; irregular: boolean; auxiliary: 'avere' | 'essere'; part: string;
  imperfect: string; future: string; present: string[]; example: string; english: string; gloss: string[];
};
export const verbs: Verb[] = source.split('\n').map(line => {
  const [it, en, pattern, aux, part, imperfect, future, forms, example, english, literal] = line.split('|');
  return {it, meanings:en.split(';'), irregular:pattern==='I', auxiliary:aux==='E'?'essere':'avere',part,imperfect,future,
    present:forms.split(' '),example,english,gloss:literal.split(' / ')};
});
const auxiliaryForms = { avere: ['ho','hai','ha','abbiamo','avete','hanno'], essere: ['sono','sei','è','siamo','siete','sono'] };
export function conjugate(v: Verb, tense: Tense, p: number): string[] {
  switch (tense) {
    case 'Presente': return [v.present[p]];
    case 'Imperfetto': return [v.it==='essere' ? ['ero','eri','era','eravamo','eravate','erano'][p] : v.imperfect+['o','i','a','amo','ate','ano'][p]];
    case 'Futuro semplice': return [v.future + ['ò','ai','à','emo','ete','anno'][p]];
    case 'Condizionale presente': return [v.future + ['ei','esti','ebbe','emmo','este','ebbero'][p]];
    case 'Passato prossimo': {
      const prefix = auxiliaryForms[v.auxiliary][p] + ' ';
      if(v.auxiliary==='avere') return [prefix+v.part,...(v.it==='perdere'?[prefix+'perduto']:v.it==='vedere'?[prefix+'veduto']:[])];
      const stem = v.part.slice(0,-1);
      return (p<3?['o','a']:['i','e']).map(ending=>prefix+stem+ending);
    }
  }
}
export function groupOf(it:string) {
  if(it==='dire')return '-ire (contracted from dicere; conjugates with -ere verbs)';
  if(it==='fare'||it==='proporre'||it==='tradurre')return 'contracted second conjugation';
  if(it==='essere')return 'auxiliary, irregular';
  return '-'+it.slice(-3);
}
