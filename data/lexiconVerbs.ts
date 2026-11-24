import {regularVerbEntries} from './verbExpansion';
import {conjugate as formOf, tenses, type Tense} from './verbTenses';
import {verbBangla} from './verbBangla';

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

const added = `
svegliarsi|wake up|R|E|svegliato|svegliav|sveglier|sveglio svegli sveglia svegliamo svegliate svegliano|Mi sveglio alle sette.|I wake up at seven.|myself / I wake / at / seven
alzarsi|get up|R|E|alzato|alzav|alzer|alzo alzi alza alziamo alzate alzano|Mi alzo presto.|I get up early.|myself / I get up / early
lavarsi|wash oneself|R|E|lavato|lavav|laver|lavo lavi lava laviamo lavate lavano|Mi lavo la mattina.|I wash in the morning.|myself / I wash / the / morning
prepararsi|get ready|R|E|preparato|preparav|preparer|preparo prepari prepara prepariamo preparate preparano|Mi preparo per la scuola.|I get ready for school.|myself / I prepare / for / the / school
riposarsi|rest|R|E|riposato|riposav|riposer|riposo riposi riposa riposiamo riposate riposano|Mi riposo dopo pranzo.|I rest after lunch.|myself / I rest / after / lunch
chiamarsi|be called|R|E|chiamato|chiamav|chiamer|chiamo chiami chiama chiamiamo chiamate chiamano|Mi chiamo Sara.|My name is Sara.|myself / I call / Sara
piacere|be pleasing;like|I|E|piaciuto|piacev|piacer|piaccio piaci piace piacciamo piacete piacciono|Mi piace questo libro.|I like this book.|to me / is pleasing / this / book
correre|run|I|A|corso|correv|correr|corro corri corre corriamo correte corrono|Corro al parco.|I run in the park.|I run / at the / park
rompere|break|I|A|rotto|rompev|romper|rompo rompi rompe rompiamo rompete rompono|Rompo il bicchiere per sbaglio.|I break the glass by accident.|I break / the / glass / by / mistake
cambiare|change|R|A|cambiato|cambiav|cambier|cambio cambi cambia cambiamo cambiate cambiano|Cambio idea.|I change my mind.|I change / idea
contare|count|R|A|contato|contav|conter|conto conti conta contiamo contate contano|Conto fino a dieci.|I count to ten.|I count / up / to / ten
passare|spend time;pass|R|A|passato|passav|passer|passo passi passa passiamo passate passano|Passo la serata a casa.|I spend the evening at home.|I spend / the / evening / at / home
tagliare|cut|R|A|tagliato|tagliav|taglier|taglio tagli taglia tagliamo tagliate tagliano|Taglio il pane.|I cut the bread.|I cut / the / bread
firmare|sign|R|A|firmato|firmav|firmer|firmo firmi firma firmiamo firmate firmano|Firmo il modulo.|I sign the form.|I sign / the / form
consegnare|hand in;deliver|R|A|consegnato|consegnav|consegner|consegno consegni consegna consegniamo consegnate consegnano|Consegno il compito.|I hand in the assignment.|I hand in / the / assignment
frequentare|attend|R|A|frequentato|frequentav|frequenter|frequento frequenti frequenta frequentiamo frequentate frequentano|Frequento un corso di italiano.|I attend an Italian course.|I attend / a / course / of / Italian
ottenere|obtain;get|I|A|ottenuto|ottenev|otterr|ottengo ottieni ottiene otteniamo ottenete ottengono|Ottengo un buon risultato.|I get a good result.|I get / a / good / result
condividere|share|I|A|condiviso|condividev|condivider|condivido condividi condivide condividiamo condividete condividono|Condivido gli appunti.|I share the notes.|I share / the / notes
scoprire|discover|I|A|scoperto|scopriv|scoprir|scopro scopri scopre scopriamo scoprite scoprono|Scopro una parola nuova.|I discover a new word.|I discover / a / word / new
accorgersi|notice;realize|I|E|accorto|accorgev|accorger|accorgo accorgi accorge accorgiamo accorgete accorgono|Mi accorgo dell'errore.|I notice the mistake.|myself / I notice / of the mistake
`.trim();

export const persons = ['io', 'tu', 'lui/lei', 'noi', 'voi', 'loro'];
export {tenses, type Tense};
export type Verb = {
  it: string; base: string; reflexive: boolean; meanings: string[]; irregular: boolean;
  auxiliary: 'avere' | 'essere'; part: string; imperfect: string; future: string;
  present: string[]; example: string; english: string; gloss: string[];
  bangla: {meaning: string; example: string};
  level?:'A1'|'A2'|'B1';
};

function parseVerbs(text:string):Verb[] {
  return text.split('\n').map(line => {
    const [it, en, pattern, aux, part, imperfect, future, forms, example, english, literal] = line.split('|');
    const reflexive=it.endsWith('rsi');
    return {it,base:reflexive?it.slice(0,-2)+'e':it,reflexive,meanings:en.split(';'),
      irregular:pattern==='I',auxiliary:aux==='E'?'essere':'avere',part,imperfect,future,
      present:forms.split(' '),example,english,gloss:literal.split(' / '),bangla:verbBangla[it]};
  });
}
export const originalVerbs = parseVerbs(source);
export const phaseOneVerbs = [...originalVerbs, ...parseVerbs(added)];

function expandedVerbs():Verb[] {
  let level:NonNullable<Verb['level']>='A1';
  const entries:Verb[]=[];
  for(const row of regularVerbEntries.split('\n')){
    if(row==='A1'||row==='A2'||row==='B1'){level=row;continue;}
    const [it,en,bn,objectIt,objectEn,bnExample,pattern]=row.split('|');
    const reflexive=it.endsWith('rsi');
    const base=reflexive?it.slice(0,-2)+'e':it;
    const group=base.slice(-3);
    if(group!=='are'&&group!=='ire')throw Error('Expected a regular -are or -ire verb: '+it);
    const root=base.slice(0,-3);
    const palate=/[cg]$/.test(root)&&group==='are';
    const beforeI=palate?root+'h':root.endsWith('i')?root.slice(0,-1):root;
    const atTu=pattern==='ii'?root:beforeI;
    const subjAre=palate?root+'h':root;
    const present=group==='are'?[root+'o',atTu+'i',root+'a',beforeI+'iamo',root+'ate',root+'ano']:
      [root+(pattern==='isc'?'isco':'o'),root+(pattern==='isc'?'isci':'i'),root+(pattern==='isc'?'isce':'e'),root+'iamo',root+'ite',root+(pattern==='isc'?'iscono':'ono')];
    const future=group==='ire'?base.slice(0,-1):(/(?:ci|gi|sci)$/.test(root)?root.slice(0,-1):subjAre)+'er';
    const example='Voglio '+it+(objectIt?' '+objectIt:'')+'.';
    const english='I want to '+en+(objectEn?' '+objectEn:'')+'.';
    entries.push({it,base,reflexive,meanings:[en],irregular:false,auxiliary:reflexive||it==='guarire'?'essere':'avere',
      part:root+(group==='are'?'ato':'ito'),imperfect:root+(group==='are'?'av':'iv'),future,present,
      example,english,gloss:['Voglio = I want to',it+' = '+en,...(objectIt?[objectIt+' = '+objectEn]:[])],
      bangla:{meaning:bn,example:bnExample},level});
  }
  return entries;
}
export const verbs = [...phaseOneVerbs,...expandedVerbs()];
const auxiliaries = {essere:verbs[0],avere:verbs[1]};
export function conjugate(verb:Verb,tense:Tense,person:number) {
  return formOf(verb,tense,person,auxiliaries);
}
export function gerund(verb:Verb) {
  const form=verb.it==='essere'?'essendo':verb.imperfect.slice(0,-1)+'ndo';
  return verb.reflexive?form+'si':form;
}
export function groupOf(it:string) {
  if(it==='dire')return '-ire (contracted from dicere; conjugates with -ere verbs)';
  if(it==='fare'||it==='proporre'||it==='tradurre')return 'contracted second conjugation';
  if(it==='essere')return 'auxiliary, irregular';
  if(it.endsWith('rsi'))return '-'+it.slice(-4,-2)+'e';
  return '-'+it.slice(-3);
}

export const verbNotes:Record<string,readonly [string,string,string]>={
  andare:['Use andare a with a city or with a scuola and a casa. In compound tenses, use essere.','শহর, স্কুল বা বাড়ির দিকে যাওয়ার কথা বলতে andare a বসে। যৌগিক কালে essere ব্যবহার করো।','Usa andare a con una città, a scuola e a casa. Nei tempi composti usa essere.'],
  potere:['Use potere + infinitive to express ability or permission. In compound tenses, the auxiliary can depend on the whole construction.','সামর্থ্য বা অনুমতি বোঝাতে potere-এর পরে মূল ক্রিয়া বসাও। যৌগিক কালে সহায়ক ক্রিয়া পুরো বাক্যের ওপর নির্ভর করতে পারে।','Potere + infinito indica possibilità o permesso. Nei tempi composti l’ausiliare può dipendere dalla costruzione.'],
  volere:['Use volere + infinitive to express what you want to do. Vorrei makes a request more polite.','কী করতে চাও বলতে volere-এর পরে মূল ক্রিয়া বসাও। vorrei দিয়ে আরও ভদ্রভাবে চাইতে পারো।','Volere + infinito indica un desiderio. Vorrei rende una richiesta più cortese.'],
  dovere:['Dovere + infinitive expresses an obligation. Devo studiare means I have to study.','বাধ্যবাধকতা বোঝাতে dovere-এর পরে মূল ক্রিয়া বসে। devo studiare মানে আমাকে পড়তে হবে।','Dovere + infinito indica un obbligo. Esempio: devo studiare.'],
  sapere:['Use sapere + infinitive for a skill and sapere che for a fact. Use conoscere when you are familiar with a person or place.','দক্ষতার জন্য sapere-এর পরে মূল ক্রিয়া বসে। তথ্যের জন্য sapere che। মানুষ বা জায়গা চেনার জন্য conoscere।','Usa sapere + infinito per un’abilità e sapere che per un fatto. Usa conoscere per la familiarità.'],
  piacere:['The thing you like is the subject. Use mi piace with one thing and mi piacciono with several.','যা ভালো লাগে সেটিই বাক্যের কর্তা। একটিতে mi piace, একাধিক হলে mi piacciono।','La cosa che piace è il soggetto. Usa mi piace con il singolare e mi piacciono con il plurale.'],
  passare:['Use avere for spending time, as in ho passato la serata. Use essere in sono passato da casa.','সময় কাটানোর অর্থে avere বসে, যেমন ho passato la serata। sono passato da casa-তে essere বসে।','Per trascorrere del tempo usa avere, come in ho passato la serata. In sono passato da casa usa essere.'],
  finire:['Use avere when you finish something. Use essere when that thing ends, as in la lezione è finita.','তুমি কিছু শেষ করলে avere বসে। কোনো কিছু নিজেই শেষ হলে essere বসে, যেমন la lezione è finita।','Usa avere se finisci qualcosa. Usa essere se la cosa finisce, come in la lezione è finita.'],
  cambiare:['Use avere when you change something, as in ho cambiato idea. Use essere when the subject itself changes, as in il tempo è cambiato.','কিছু বদলালে avere বসে, যেমন ho cambiato idea। কর্তা নিজে বদলালে essere বসে, যেমন il tempo è cambiato।','Usa avere se cambi qualcosa. Usa essere se cambia il soggetto, come in il tempo è cambiato.'],
  riuscire:['Use riuscire a + infinitive to mean manage to do something.','কোনো কাজ করতে পারা বোঝাতে riuscire a-এর পরে মূল ক্রিয়া বসে।','Riuscire a + infinito indica che si è capaci di fare qualcosa.'],
  accorgersi:['Use accorgersi di before a noun or infinitive, and accorgersi che before a clause.','বিশেষ্য বা মূল ক্রিয়ার আগে accorgersi di, আর পূর্ণ বাক্যের আগে accorgersi che বসে।','Usa accorgersi di con un nome o un infinito, e accorgersi che con una frase.'],
};
