import { verbs } from './lexiconVerbs';
export type Word = {
  it: string; meanings: string[]; example: string; english: string; gloss: string[];
  topic:string; level:'A1'|'A2'|'B1'; pos:string; priority:'Core'|'Build'|'Extend';
  article?:string; gender?:string; stress?:string;
};
type Level = Word['level'];
function priority(level:Level):Word['priority'] {return level==='A1'?'Core':level==='A2'?'Build':'Extend';}
// Each noun spelling also marks its stressed vowel in capitals. Gender is explicit
// for elided articles, where the spelling alone would be ambiguous.
const nounGroups: [string,Level,string,string][] = [
['At school','A1','where',`
il lIbro:book
il quadErno:notebook;exercise book
la pEnna:pen
la matIta:pencil
la gOmma:eraser;rubber
lo zAino:backpack;rucksack
la lavAgna:board;blackboard
il bAnco:school desk;desk
la sEdia:chair
la pOrta:door
la finEstra:window
la clAsse:class
la scUola:school
il diArio:diary;school planner
la pAgina:page
il fOglio:sheet of paper;sheet
il dizionArio:dictionary
il righEllo:ruler
la cartElla:folder;schoolbag
il compUter:computer
l'Aula~f:classroom
la cartIna:map
il temperIno:pencil sharpener
la librerIa:bookshop;bookstore
il laboratOrio:laboratory;lab
la bibliotEca:library
la palEstra:gym
il corridOio:corridor;hallway
la mEnsa:cafeteria;canteen
il cortIle:courtyard
`],
['Food & shopping','A1','look',`
il pAne:bread
il lAtte:milk
il rIso:rice
la pAsta:pasta
la mEla:apple
la pEra:pear
la banAna:banana
la frAgola:strawberry
l'arAncia~f:orange
l'Uva~f:grapes
il limOne:lemon
la pEsca:peach
il pomodOro:tomato
la patAta:potato
la carOta:carrot
la cipOlla:onion
l'insalAta~f:salad
la verdUra:vegetables
la frUtta:fruit
il legUme:legume;pulse
il fagiOlo:bean
il pEsce:fish
la cArne:meat
il pOllo:chicken
il formAggio:cheese
l'Uovo~m:egg
il bUrro:butter
lo zUcchero:sugar
il sAle:salt
il pEpe:pepper
l'Olio~m:oil
l'acEto~m:vinegar
il biscOtto:biscuit;cookie
la tOrta:cake
il gelAto:ice cream
il panIno:sandwich;bread roll
la pIzza:pizza
la fArina:flour
l'Acqua~f:water
il caffÈ:coffee
il tè:tea
il sUcco:juice
la bottIglia:bottle
il bicchiEre:glass
la tAzza:cup
il piAtto:plate;dish
il cucchiAio:spoon
la forchEtta:fork
il coltEllo:knife
il tovagliOlo:napkin
la pEntola:pot;saucepan
la padElla:frying pan;pan
la ricEtta:recipe
il mEnù:menu
il cOnto:bill;check
la cAssa:checkout;cash register
lo scontrIno:receipt
il cArrello:shopping cart;trolley
il cestIno:basket
il prEzzo:price
lo scOnto:discount
il rEsto:change
la monEta:coin
la banconOta:banknote
la tEssera:membership card;card
`],
['Around town','A1','where',`
la staziOne:station
la fermAta:stop
il binArio:platform track;track
il trEno:train
l'Autobus~m:bus
il trAm:tram
la metropolitAna:subway;metro
il tAxi:taxi
la mAcchina:car
la biciclEtta:bicycle;bike
il motorIno:scooter;moped
il bigliEtto:ticket
la biglietterIa:ticket office
la strAda:road;street
la pIazza:square
il pOnte:bridge
l'incrOcio~m:intersection;crossroads
il semAforo:traffic light
la vIa:street;way
il quartiEre:neighbourhood;neighborhood
il cEntro:centre;center
il comUne:municipality;town hall
la bAnca:bank
la pOsta:post office
la farmacIa:pharmacy
l'ospedAle~m:hospital
il mercAto:market
il supermercAto:supermarket
il negOzio:shop;store
il ristorAnte:restaurant
il cInema:cinema;movie theatre
il teAtro:theatre;theater
il musEo:museum
il pArco:park
la spiAggia:beach
il parchEggio:car park;parking lot
l'aeropOrto~m:airport
la chIesa:church
il municIpio:town hall
la questUra:police headquarters
il panifIcio:bakery
l'edIcola~f:newsstand
il bAr:café;bar
l'albErgo~m:hotel
l'ostEllo~m:hostel
`],
['At home','A1','where',`
la cAsa:house;home
la stAnza:room
la cAmera:bedroom;room
la cucIna:kitchen
il bAgno:bathroom
il soggiOrno:living room
il balcOne:balcony
il giardIno:garden
il tEtto:roof
la scAla:staircase;stairs
l'ascensOre~m:lift;elevator
il pIano:floor;storey
il pavimEnto:floor;flooring
il mUro:wall
il soffItto:ceiling
il tAvolo:table
il lEtto:bed
il cuscIno:pillow
la copErta:blanket
il divAno:sofa;couch
il tappEto:rug;carpet
lo spEcchio:mirror
l'armAdio~m:wardrobe;closet
il cassEtto:drawer
la lAmpada:lamp
la lUce:light
la dOccia:shower
il sapOne:soap
l'asciugamAno~m:towel
la lavatrIce:washing machine
il fOrno:oven
il frigorIfero:refrigerator;fridge
la chiAve:key
il campanEllo:doorbell
il telEfono:telephone;phone
il caricabattErie:charger
la prEsa:socket;outlet
la televisiOne:television
la svEglia:alarm clock
la bOrsa:bag
il portafOglio:wallet
l'ombrEllo~m:umbrella
`],
['Clothing','A1','look',`
la maglIetta:T-shirt
la camIcia:shirt
la gOnna:skirt
il vestIto:dress;suit
la giAcca:jacket
il cappOtto:coat
il magliOne:sweater;jumper
la fElpa:sweatshirt
il cappEllo:hat
la sciArpa:scarf
il guAnto:glove
la scArpa:shoe
il calzIno:sock
la cintUra:belt
la tAglia:size
il colOre:colour;color
il tessUto:fabric
la tAsca:pocket
il bottOne:button
lo stivAle:boot
`],
['People & family','A1','talk',`
la famIglia:family
la mAdre:mother
il pAdre:father
la mAmma:mum;mom
il papÀ:dad
il fratEllo:brother
la sorElla:sister
il fIglio:son
la fIglia:daughter
il nOnno:grandfather
la nOnna:grandmother
lo zIo:uncle
la zIa:aunt
il cugIno:male cousin;cousin
la cugIna:female cousin;cousin
il marIto:husband
la mOglie:wife
il bambIno:boy;child
la bambIna:girl;child
l'amIco~m:male friend;friend
l'amIca~f:female friend;friend
il vicIno:male neighbour;neighbor;neighbour
la vicIna:female neighbour;neighbor;neighbour
il professOre:male teacher;teacher;professor
la professorEssa:female teacher;teacher;professor
lo studEnte:male student;student
la studentEssa:female student;student
il mEdico:doctor
la dottorEssa:female doctor;doctor
il farmacIsta:male pharmacist;pharmacist
il commEsso:male shop assistant;shop assistant
la commEssa:female shop assistant;shop assistant
il cuOco:cook;chef
il cameriEre:waiter
la cameriEra:waitress
l'infermiEre~m:male nurse;nurse
l'operaIo~m:worker;factory worker
la persOna:person
il cliEnte:male customer;customer
la cliEnte:female customer;customer
`],
['Time & weather','A1','talk',`
il giOrno:day
la nOtte:night
la mattIna:morning
il pomerIggio:afternoon
la sEra:evening
la settimAna:week
il mEse:month
l'Anno~m:year
l'Ora~f:hour
il minUto:minute
il secOndo:second
il calendArio:calendar
la dAta:date
la stagiOne:season
la primavEra:spring
l'estAte~f:summer
l'autUnno~m:autumn;fall
l'invErno~m:winter
il sOle:sun
la piOggia:rain
la nEve:snow
il vEnto:wind
la nUvola:cloud
il ciElo:sky
il cAldo:heat
il frEddo:cold
`],
['Health & daily life','A2','talk',`
il cOrpo:body
la tEsta:head
il vIso:face
l'Occhio~m:eye
l'orEcchio~m:ear
il nAso:nose
la bOcca:mouth
il dEnte:tooth
il cOllo:neck
il brAccio:arm
la mAno:hand
il dIto:finger
la gAmba:leg
il pIede:foot
la schIena:back
la pElle:skin
il cuOre:heart
la salUte:health
il dolOre:pain
la fEbbre:fever
la tOsse:cough
la vIsita:appointment;visit
la medicIna:medicine
l'allergIa~f:allergy
il sIntomo:symptom
la pAusa:break
il ripOso:rest
il sOnno:sleep
l'appuntamEnto~m:appointment
la prenotaziOne:reservation;booking
il documEnto:document
la fIrma:signature
il mOdulo:form
l'indirIzzo~m:address
il cognOme:surname;last name
il nOme:name;first name
la nAscita:birth
il permEsso:permit;permission
la scadEnza:deadline;expiry date
`],
['Reading & ideas','B1','talk',`
la ragiOne:reason
la cAusa:cause
l'effEtto~m:effect
la conseguEnza:consequence
l'opiniOne~f:opinion
la scElta:choice
la soluzIone:solution
il problEma:problem
la difficoltÀ:difficulty
il vantAggio:advantage
lo svantAggio:disadvantage
il risultAto:result
l'esEmpio~m:example
il confrOnto:comparison
la differEnza:difference
la somigliAnza:similarity
l'esperiEnza~f:experience
il ricOrdo:memory
il raccOnto:story;account
la descriziOne:description
l'argomEnto~m:topic;subject
il capItolo:chapter
la citaziOne:quotation;quote
il personAggio:character
il significAto:meaning
l'obiettIvo~m:objective;goal
la propOsta:proposal
il cambiamEnto:change
il comportamEnto:behaviour;behavior
la condiziOne:condition
`],
];

function noun(line:string,topic:string,level:Level,template:string):Word {
  const [label, en] = line.split(':');
  const [marked, explicitGender] = label.split('~');
  const it=marked.toLowerCase();
  const article=it.startsWith("l'")?"l'":it.split(' ')[0];
  const gender=explicitGender==='f'||article==='la'?'feminine':'masculine';
  const meanings=en.split(';'), meaning=meanings[0];
  const name=it.slice(article.length).trim();
  const ofArticle:Record<string,string>={il:'del',lo:'dello',la:'della',"l'":"dell'"};
  const phrase=ofArticle[article]+(article==="l'"?'':' ')+name;
  const details=template==='where'?
    ["Dov'è "+it+'?', 'Where is the '+meaning+'?',["Dov'è = where is",article+' = the',name+' = '+meaning]]:
    template==='look'?
      ['Cerco '+it+'.','I am looking for the '+meaning+'.',['Cerco = I am looking for',article+' = the',name+' = '+meaning]]:
      ['Parliamo '+phrase+'.','We are talking about the '+meaning+'.',['Parliamo = we are talking',ofArticle[article]+' = about the',name+' = '+meaning]];
  return {it,meanings,article,gender,pos:'noun',stress:marked,topic,level,priority:priority(level),
    example:details[0] as string,english:details[1] as string,gloss:details[2] as string[]};
}
// A gloss keeps a contraction as one written unit; idiomatic English is separate.
const phrases = `
ciao|hello;hi;bye|Ciao, Anna!|Hi, Anna!|hello / Anna|Greetings
grazie|thank you;thanks|Grazie per tutto.|Thank you for everything.|thanks / for / everything|Greetings
prego|you're welcome;you are welcome|Prego, si accomodi.|Please, take a seat.|please / yourself / make comfortable|Greetings
buongiorno|good morning;good day;hello|Buongiorno, professore.|Good morning, sir.|good morning / teacher|Greetings
buonasera|good evening|Buonasera a tutti.|Good evening, everyone.|good evening / to / everyone|Greetings
buonanotte|good night;goodnight|Buonanotte, mamma.|Good night, Mum.|good night / mum|Greetings
arrivederci|goodbye;good bye|Arrivederci a domani!|Goodbye, see you tomorrow!|goodbye / until / tomorrow|Greetings
per favore|please|Un caffè, per favore.|A coffee, please.|a / coffee / for / favour|At the bar
mi scusi|excuse me;pardon me|Mi scusi, dov'è la stazione?|Excuse me, where is the station?|me / excuse / where is / the / station|Around town
a presto|see you soon|Grazie e a presto.|Thanks and see you soon.|thanks / and / until / soon|Greetings
non capisco|I don't understand;I do not understand|Non capisco questa parola.|I don't understand this word.|not / I understand / this / word|At school
come si dice|how do you say|Come si dice in italiano?|How do you say it in Italian?|how / one / says / in / Italian|At school
che cosa significa|what does it mean;what does this mean|Che cosa significa questa frase?|What does this sentence mean?|what / thing / means / this / sentence|At school
ho bisogno di aiuto|I need help|Ho bisogno di aiuto.|I need help.|I have / need / of / help|At school
puoi ripetere|can you repeat;can you repeat that|Puoi ripetere la domanda?|Can you repeat the question?|you can / repeat / the / question|At school
oggi|today|Oggi studio italiano.|Today I am studying Italian.|today / I study / Italian|Time & weather
domani|tomorrow|Domani vado a scuola.|Tomorrow I am going to school.|tomorrow / I go / to / school|Time & weather
ieri|yesterday|Ieri ero a casa.|Yesterday I was at home.|yesterday / I was / at / home|Time & weather
adesso|now|Adesso ho tempo.|I have time now.|now / I have / time|Time & weather
sempre|always|Prendo sempre il treno.|I always take the train.|I take / always / the / train|Time & weather
spesso|often|Leggo spesso.|I read often.|I read / often|Time & weather
mai|ever;never|Non arrivo mai tardi.|I never arrive late.|not / I arrive / ever / late|Time & weather
prima|before;earlier;first|Prima leggo la domanda.|First I read the question.|first / I read / the / question|Time & weather
dopo|after;later|Ti chiamo dopo.|I will call you later.|you / I call / later|Time & weather
qui|here|Aspetto qui.|I will wait here.|I wait / here|Around town
lì|there|Il bagno è lì.|The bathroom is there.|the / bathroom / is / there|Around town
a destra|to the right;on the right;right|Gira a destra.|Turn right.|turn / to / right|Around town
a sinistra|to the left;on the left;left|Gira a sinistra.|Turn left.|turn / to / left|Around town
dritto|straight;straight ahead|Vai dritto.|Go straight ahead.|go / straight|Around town
perché|why;because|Perché studi italiano?|Why do you study Italian?|why / you study / Italian|Asking questions
quando|when|Quando parte il treno?|When does the train leave?|when / leaves / the / train|Asking questions
dove|where|Dove abiti?|Where do you live?|where / you live|Asking questions
quanto|how much|Quanto costa?|How much does it cost?|how much / it costs|Asking questions
chi|who|Chi viene domani?|Who is coming tomorrow?|who / comes / tomorrow|Asking questions
ma|but|Studio ma sono stanco.|I study but I am tired.|I study / but / I am / tired|Linking ideas
anche|also;too|Parlo anche inglese.|I also speak English.|I speak / also / English|Linking ideas
quindi|so;therefore|Piove, quindi resto qui.|It is raining, so I am staying here.|it rains / therefore / I stay / here|Linking ideas
invece|instead;on the other hand|Io invece prendo il treno.|I, on the other hand, take the train.|I / instead / take / the / train|Linking ideas
per esempio|for example;for instance|Prendi, per esempio, questa frase.|Take this sentence, for example.|take / for / example / this / sentence|Linking ideas
secondo me|in my opinion;I think|Secondo me è utile.|In my opinion it is useful.|according to / me / it is / useful|Linking ideas
`.trim();
function glossSentence(example:string,gloss:string[]){
  const tokens=example.replace(/[.,!?;:«»]/g,'').split(/\s+/);
  if(tokens.length!==gloss.length)throw new Error('Check the gloss for '+example);
  return tokens.map((t,i)=>t+' = '+gloss[i]);
}
const phraseWords:Word[]=phrases.split('\n').map(row=>{
  const [it,en,example,english,literal,topic]=row.split('|');
  const level:Level=topic==='Linking ideas'?'A2':'A1';
  const pos=it.includes(' ')?'expression':['oggi','domani','ieri','adesso','sempre','spesso','mai','prima','dopo','qui','lì','dritto','anche','invece'].includes(it)?'adverb':topic==='Greetings'?'greeting':topic==='Asking questions'?'question word':'connector';
  return {it,meanings:en.split(';'),example,english,gloss:glossSentence(example,literal.split(' / ')),topic,level,pos,priority:priority(level)};
});
const verbWords:Word[]=verbs.map((v,i)=>{
  const level:Level=i<48?'A1':i<86?'A2':'B1';
  return {it:v.it,meanings:v.meanings,example:v.example,english:v.english,gloss:glossSentence(v.example,v.gloss),topic:'Everyday verbs',level,pos:'verb',priority:priority(level)};
});
export const words:Word[]=[...phraseWords,...nounGroups.flatMap(([topic,level,template,rows])=>rows.trim().split('\n').map(row=>noun(row,topic,level,template))),...verbWords];
export const topics=[...new Set(words.map(w=>w.topic))];
