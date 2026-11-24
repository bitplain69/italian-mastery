import {vocabularyExpansion,starterWords} from './vocabularyExpansion';
import { originalVerbs as verbs, verbs as allVerbs } from './lexiconVerbs';
export type Word = {
  it: string; meanings: string[]; example: string; english: string; gloss: string[];
  topic:string; level:'Pre-A1'|'A1'|'A2'|'B1'; pos:string; priority:'Core'|'Build'|'Extend';
  bangla: {meaning:string; example:string};
  article?:string; gender?:string; stress?:string;
};
type Level = Word['level'];
function priority(level:Level):Word['priority'] {return level==='Pre-A1'||level==='A1'?'Core':level==='A2'?'Build':'Extend';}
// Each noun spelling also marks its stressed vowel in capitals. Gender is explicit
// for elided articles, where the spelling alone would be ambiguous.
const nounGroups: [string,Level,string,string][] = [
['At school','A1','where',`
il lIbro:book|বই
il quadErno:notebook;exercise book|খাতা
la pEnna:pen|কলম
la matIta:pencil|পেনসিল
la gOmma:eraser;rubber|রাবার
lo zAino:backpack;rucksack|ব্যাকপ্যাক
la lavAgna:board;blackboard|বোর্ড
il bAnco:school desk;desk|স্কুলের ডেস্ক
la sEdia:chair|চেয়ার
la pOrta:door|দরজা
la finEstra:window|জানালা
la clAsse:class|ক্লাস
la scUola:school|স্কুল
il diArio:diary;school planner|স্কুলের ডায়েরি
la pAgina:page|পৃষ্ঠা
il fOglio:sheet of paper;sheet|কাগজের পাতা
il dizionArio:dictionary|অভিধান
il righEllo:ruler|স্কেল
la cartElla:folder;schoolbag|ফোল্ডার
il compUter:computer|কম্পিউটার
l'Aula~f:classroom|শ্রেণিকক্ষ
la cartIna:map|মানচিত্র
il temperIno:pencil sharpener|পেনসিল কাটার যন্ত্র
la librerIa:bookshop;bookstore|বইয়ের দোকান
il laboratOrio:laboratory;lab|পরীক্ষাগার
la bibliotEca:library|গ্রন্থাগার
la palEstra:gym|ব্যায়ামাগার
il corridOio:corridor;hallway|করিডর
la mEnsa:cafeteria;canteen|ক্যান্টিন
il cortIle:courtyard|উঠান
`],
['Food & shopping','A1','look',`
il pAne:bread|রুটি
il lAtte:milk|দুধ
il rIso:rice|চাল
la pAsta:pasta|পাস্তা
la mEla:apple|আপেল
la pEra:pear|নাশপাতি
la banAna:banana|কলা
la frAgola:strawberry|স্ট্রবেরি
l'arAncia~f:orange|কমলা
l'Uva~f:grapes|আঙুর
il limOne:lemon|লেবু
la pEsca:peach|পিচ ফল
il pomodOro:tomato|টমেটো
la patAta:potato|আলু
la carOta:carrot|গাজর
la cipOlla:onion|পেঁয়াজ
l'insalAta~f:salad|সালাদ
la verdUra:vegetables|সবজি
la frUtta:fruit|ফল
il legUme:legume;pulse|ডালজাতীয় শস্য
il fagiOlo:bean|শিমের বিচি
il pEsce:fish|মাছ
la cArne:meat|মাংস
il pOllo:chicken|মুরগি
il formAggio:cheese|চিজ
l'Uovo~m:egg|ডিম
il bUrro:butter|মাখন
lo zUcchero:sugar|চিনি
il sAle:salt|লবণ
il pEpe:pepper|গোলমরিচ
l'Olio~m:oil|তেল
l'acEto~m:vinegar|ভিনেগার
il biscOtto:biscuit;cookie|বিস্কুট
la tOrta:cake|কেক
il gelAto:ice cream|আইসক্রিম
il panIno:sandwich;bread roll|স্যান্ডউইচ
la pIzza:pizza|পিৎজা
la fArina:flour|ময়দা
l'Acqua~f:water|পানি
il caffÈ:coffee|কফি
il tè:tea|চা
il sUcco:juice|ফলের রস
la bottIglia:bottle|বোতল
il bicchiEre:glass|গ্লাস
la tAzza:cup|কাপ
il piAtto:plate;dish|থালা
il cucchiAio:spoon|চামচ
la forchEtta:fork|কাঁটাচামচ
il coltEllo:knife|ছুরি
il tovagliOlo:napkin|ন্যাপকিন
la pEntola:pot;saucepan|হাঁড়ি
la padElla:frying pan;pan|ফ্রাইপ্যান
la ricEtta:recipe|রেসিপি
il mEnù:menu|মেনু
il cOnto:bill;check|বিল
la cAssa:checkout;cash register|টাকা দেওয়ার কাউন্টার
lo scontrIno:receipt|রসিদ
il cArrello:shopping cart;trolley|বাজারের ট্রলি
il cestIno:basket|ঝুড়ি
il prEzzo:price|দাম
lo scOnto:discount|ছাড়
il rEsto:change|ফেরত টাকা
la monEta:coin|মুদ্রা
la banconOta:banknote|নোট
la tEssera:membership card;card|সদস্যপদ কার্ড
`],
['Around town','A1','where',`
la staziOne:station|স্টেশন
la fermAta:stop|স্টপ
il binArio:platform track;track|রেললাইন
il trEno:train|ট্রেন
l'Autobus~m:bus|বাস
il trAm:tram|ট্রাম
la metropolitAna:subway;metro|মেট্রো
il tAxi:taxi|ট্যাক্সি
la mAcchina:car|গাড়ি
la biciclEtta:bicycle;bike|সাইকেল
il motorIno:scooter;moped|স্কুটার
il bigliEtto:ticket|টিকিট
la biglietterIa:ticket office|টিকিট কাউন্টার
la strAda:road;street|রাস্তা
la pIazza:square|চত্বর
il pOnte:bridge|সেতু
l'incrOcio~m:intersection;crossroads|রাস্তার মোড়
il semAforo:traffic light|ট্রাফিক সংকেত
la vIa:street;way|সড়ক
il quartiEre:neighbourhood;neighborhood|পাড়া
il cEntro:centre;center|কেন্দ্র
il comUne:municipality;town hall|পৌরসভা
la bAnca:bank|ব্যাংক
la pOsta:post office|ডাকঘর
la farmacIa:pharmacy|ফার্মেসি
l'ospedAle~m:hospital|হাসপাতাল
il mercAto:market|বাজার
il supermercAto:supermarket|সুপারমার্কেট
il negOzio:shop;store|দোকান
il ristorAnte:restaurant|রেস্তোরাঁ
il cInema:cinema;movie theatre|সিনেমা হল
il teAtro:theatre;theater|থিয়েটার
il musEo:museum|জাদুঘর
il pArco:park|পার্ক
la spiAggia:beach|সমুদ্রসৈকত
il parchEggio:car park;parking lot|গাড়ি রাখার জায়গা
l'aeropOrto~m:airport|বিমানবন্দর
la chIesa:church|গির্জা
il municIpio:town hall|পৌর ভবন
la questUra:police headquarters|পুলিশ সদর দপ্তর
il panifIcio:bakery|রুটির দোকান
l'edIcola~f:newsstand|খবরের কাগজের দোকান
il bAr:café;bar|কফির দোকান
l'albErgo~m:hotel|হোটেল
l'ostEllo~m:hostel|হোস্টেল
`],
['At home','A1','where',`
la cAsa:house;home|বাড়ি
la stAnza:room|ঘর
la cAmera:bedroom;room|শোবার ঘর
la cucIna:kitchen|রান্নাঘর
il bAgno:bathroom|বাথরুম
il soggiOrno:living room|বসার ঘর
il balcOne:balcony|বারান্দা
il giardIno:garden|বাগান
il tEtto:roof|বাড়ির ছাদ
la scAla:staircase;stairs|সিঁড়ি
l'ascensOre~m:lift;elevator|লিফট
il pIano:floor;storey|তলা
il pavimEnto:floor;flooring|মেঝে
il mUro:wall|দেয়াল
il soffItto:ceiling|ঘরের ছাদ
il tAvolo:table|টেবিল
il lEtto:bed|বিছানা
il cuscIno:pillow|বালিশ
la copErta:blanket|কম্বল
il divAno:sofa;couch|সোফা
il tappEto:rug;carpet|কার্পেট
lo spEcchio:mirror|আয়না
l'armAdio~m:wardrobe;closet|আলমারি
il cassEtto:drawer|ড্রয়ার
la lAmpada:lamp|বাতি
la lUce:light|আলো
la dOccia:shower|শাওয়ার
il sapOne:soap|সাবান
l'asciugamAno~m:towel|তোয়ালে
la lavatrIce:washing machine|কাপড় ধোয়ার মেশিন
il fOrno:oven|ওভেন
il frigorIfero:refrigerator;fridge|ফ্রিজ
la chiAve:key|চাবি
il campanEllo:doorbell|দরজার ঘণ্টা
il telEfono:telephone;phone|টেলিফোন
il caricabattErie:charger|চার্জার
la prEsa:socket;outlet|বিদ্যুতের সকেট
la televisiOne:television|টেলিভিশন
la svEglia:alarm clock|অ্যালার্ম ঘড়ি
la bOrsa:bag|ব্যাগ
il portafOglio:wallet|মানিব্যাগ
l'ombrEllo~m:umbrella|ছাতা
`],
['Clothing','A1','look',`
la maglIetta:T-shirt|টি-শার্ট
la camIcia:shirt|শার্ট
la gOnna:skirt|স্কার্ট
il vestIto:dress;suit|পোশাক বা স্যুট
la giAcca:jacket|জ্যাকেট
il cappOtto:coat|কোট
il magliOne:sweater;jumper|সোয়েটার
la fElpa:sweatshirt|সোয়েটশার্ট
il cappEllo:hat|টুপি
la sciArpa:scarf|স্কার্ফ
il guAnto:glove|দস্তানা
la scArpa:shoe|জুতা
il calzIno:sock|মোজা
la cintUra:belt|বেল্ট
la tAglia:size|মাপ
il colOre:colour;color|রং
il tessUto:fabric|কাপড়
la tAsca:pocket|পকেট
il bottOne:button|বোতাম
lo stivAle:boot|বুটজুতা
`],
['People & family','A1','talk',`
la famIglia:family|পরিবার
la mAdre:mother|মা
il pAdre:father|বাবা
la mAmma:mum;mom|আম্মু
il papÀ:dad|আব্বু
il fratEllo:brother|ভাই
la sorElla:sister|বোন
il fIglio:son|ছেলে
la fIglia:daughter|মেয়ে
il nOnno:grandfather|দাদা বা নানা
la nOnna:grandmother|দাদি বা নানি
lo zIo:uncle|চাচা বা মামা
la zIa:aunt|খালা বা ফুফু
il cugIno:male cousin;cousin|ভাই-সম্পর্কের কাজিন
la cugIna:female cousin;cousin|বোন-সম্পর্কের কাজিন
il marIto:husband|স্বামী
la mOglie:wife|স্ত্রী
il bambIno:boy;child|ছেলে শিশু
la bambIna:girl;child|মেয়ে শিশু
l'amIco~m:male friend;friend|বন্ধু (ছেলে)
l'amIca~f:female friend;friend|বন্ধু (মেয়ে)
il vicIno:male neighbour;neighbor;neighbour|প্রতিবেশী (পুরুষ)
la vicIna:female neighbour;neighbor;neighbour|প্রতিবেশী (নারী)
il professOre:male teacher;teacher;professor|শিক্ষক
la professorEssa:female teacher;teacher;professor|শিক্ষিকা
lo studEnte:male student;student|ছাত্র
la studentEssa:female student;student|ছাত্রী
il mEdico:doctor|চিকিৎসক
la dottorEssa:female doctor;doctor|নারী চিকিৎসক
il farmacIsta:male pharmacist;pharmacist|ফার্মাসিস্ট
il commEsso:male shop assistant;shop assistant|দোকানের সহকারী (পুরুষ)
la commEssa:female shop assistant;shop assistant|দোকানের সহকারী (নারী)
il cuOco:cook;chef|রাঁধুনি
il cameriEre:waiter|ওয়েটার
la cameriEra:waitress|ওয়েট্রেস
l'infermiEre~m:male nurse;nurse|নার্স
l'operaIo~m:worker;factory worker|শ্রমিক
la persOna:person|ব্যক্তি
il cliEnte:male customer;customer|ক্রেতা (পুরুষ)
la cliEnte:female customer;customer|ক্রেতা (নারী)
`],
['Time & weather','A1','talk',`
il giOrno:day|দিন
la nOtte:night|রাত
la mattIna:morning|সকাল
il pomerIggio:afternoon|বিকেল
la sEra:evening|সন্ধ্যা
la settimAna:week|সপ্তাহ
il mEse:month|মাস
l'Anno~m:year|বছর
l'Ora~f:hour|ঘণ্টা
il minUto:minute|মিনিট
il secOndo:second|সেকেন্ড
il calendArio:calendar|ক্যালেন্ডার
la dAta:date|তারিখ
la stagiOne:season|ঋতু
la primavEra:spring|বসন্ত
l'estAte~f:summer|গ্রীষ্ম
l'autUnno~m:autumn;fall|শরৎ
l'invErno~m:winter|শীত
il sOle:sun|সূর্য
la piOggia:rain|বৃষ্টি
la nEve:snow|তুষার
il vEnto:wind|বাতাস
la nUvola:cloud|মেঘ
il ciElo:sky|আকাশ
il cAldo:heat|গরম
il frEddo:cold|ঠান্ডা
`],
['Health & daily life','A2','talk',`
il cOrpo:body|শরীর
la tEsta:head|মাথা
il vIso:face|চেহারা
l'Occhio~m:eye|চোখ
l'orEcchio~m:ear|কান
il nAso:nose|নাক
la bOcca:mouth|মুখ
il dEnte:tooth|দাঁত
il cOllo:neck|ঘাড়
il brAccio:arm|বাহু
la mAno:hand|হাত
il dIto:finger|আঙুল
la gAmba:leg|পা
il pIede:foot|পায়ের পাতা
la schIena:back|পিঠ
la pElle:skin|ত্বক
il cuOre:heart|হৃদয়
la salUte:health|স্বাস্থ্য
il dolOre:pain|ব্যথা
la fEbbre:fever|জ্বর
la tOsse:cough|কাশি
la vIsita:appointment;visit|ডাক্তার দেখানো
la medicIna:medicine|ওষুধ
l'allergIa~f:allergy|অ্যালার্জি
il sIntomo:symptom|উপসর্গ
la pAusa:break|বিরতি
il ripOso:rest|বিশ্রাম
il sOnno:sleep|ঘুম
l'appuntamEnto~m:appointment|সাক্ষাতের সময়
la prenotaziOne:reservation;booking|আগাম বুকিং
il documEnto:document|নথি
la fIrma:signature|স্বাক্ষর
il mOdulo:form|ফর্ম
l'indirIzzo~m:address|ঠিকানা
il cognOme:surname;last name|পদবি
il nOme:name;first name|নাম
la nAscita:birth|জন্ম
il permEsso:permit;permission|অনুমতি
la scadEnza:deadline;expiry date|শেষ সময়সীমা
`],
['Reading & ideas','B1','talk',`
la ragiOne:reason|যুক্তি
la cAusa:cause|কারণ
l'effEtto~m:effect|প্রভাব
la conseguEnza:consequence|পরিণতি
l'opiniOne~f:opinion|মতামত
la scElta:choice|বাছাই
la soluzIone:solution|সমাধান
il problEma:problem|সমস্যা
la difficoltÀ:difficulty|অসুবিধা
il vantAggio:advantage|সুবিধা
lo svantAggio:disadvantage|অসুবিধা
il risultAto:result|ফলাফল
l'esEmpio~m:example|উদাহরণ
il confrOnto:comparison|তুলনা
la differEnza:difference|পার্থক্য
la somigliAnza:similarity|মিল
l'esperiEnza~f:experience|অভিজ্ঞতা
il ricOrdo:memory|স্মৃতি
il raccOnto:story;account|গল্প
la descriziOne:description|বর্ণনা
l'argomEnto~m:topic;subject|বিষয়
il capItolo:chapter|অধ্যায়
la citaziOne:quotation;quote|উদ্ধৃতি
il personAggio:character|চরিত্র
il significAto:meaning|অর্থ
l'obiettIvo~m:objective;goal|লক্ষ্য
la propOsta:proposal|প্রস্তাব
il cambiamEnto:change|পরিবর্তন
il comportamEnto:behaviour;behavior|আচরণ
la condiziOne:condition|শর্ত
`],
];

function noun(line:string,topic:string,level:Level,template:string):Word {
  const [entry, bengali] = line.split('|');
  const banglaMeaning=bengali.replaceAll(';',', ');
  const exampleMeaning=bengali.split(';')[0];
  const [label, en] = entry.split(':');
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
    bangla:{meaning:banglaMeaning,example:template==='where'?exampleMeaning+' কোথায়?':template==='look'?'আমি '+exampleMeaning+' খুঁজছি।':'আমরা '+exampleMeaning+' নিয়ে কথা বলছি।'},
    example:details[0] as string,english:details[1] as string,gloss:details[2] as string[]};
}
// A gloss keeps a contraction as one written unit; idiomatic English is separate.
const phrases = `
ciao|hello;hi;bye|Ciao, Anna!|Hi, Anna!|hello / Anna|Greetings|হ্যালো, বিদায়|হ্যালো, আন্না!
grazie|thank you;thanks|Grazie per tutto.|Thank you for everything.|thanks / for / everything|Greetings|ধন্যবাদ|সবকিছুর জন্য ধন্যবাদ।
prego|you're welcome;you are welcome|Prego, si accomodi.|Please, take a seat.|please / yourself / make comfortable|Greetings|স্বাগতম, অনুগ্রহ করে|দয়া করে বসুন।
buongiorno|good morning;good day;hello|Buongiorno, professore.|Good morning, sir.|good morning / teacher|Greetings|সুপ্রভাত, নমস্কার|সুপ্রভাত, স্যার।
buonasera|good evening|Buonasera a tutti.|Good evening, everyone.|good evening / to / everyone|Greetings|শুভ সন্ধ্যা|সবাইকে শুভ সন্ধ্যা।
buonanotte|good night;goodnight|Buonanotte, mamma.|Good night, Mum.|good night / mum|Greetings|শুভরাত্রি|শুভরাত্রি, মা।
arrivederci|goodbye;good bye|Arrivederci a domani!|Goodbye, see you tomorrow!|goodbye / until / tomorrow|Greetings|বিদায়, আবার দেখা হবে|বিদায়, কাল দেখা হবে!
per favore|please|Un caffè, per favore.|A coffee, please.|a / coffee / for / favour|At the bar|দয়া করে|দয়া করে এক কাপ কফি দিন।
mi scusi|excuse me;pardon me|Mi scusi, dov'è la stazione?|Excuse me, where is the station?|me / excuse / where is / the / station|Around town|মাফ করবেন|মাফ করবেন, স্টেশনটা কোথায়?
a presto|see you soon|Grazie e a presto.|Thanks and see you soon.|thanks / and / until / soon|Greetings|শিগগিরই দেখা হবে|ধন্যবাদ, শিগগিরই দেখা হবে।
non capisco|I don't understand;I do not understand|Non capisco questa parola.|I don't understand this word.|not / I understand / this / word|At school|আমি বুঝি না|আমি এই শব্দটা বুঝি না।
come si dice|how do you say|Come si dice in italiano?|How do you say it in Italian?|how / one / says / in / Italian|At school|কীভাবে বলতে হয়|এটা ইতালীয় ভাষায় কীভাবে বলে?
che cosa significa|what does it mean;what does this mean|Che cosa significa questa frase?|What does this sentence mean?|what / thing / means / this / sentence|At school|এর মানে কী|এই বাক্যটির মানে কী?
ho bisogno di aiuto|I need help|Ho bisogno di aiuto.|I need help.|I have / need / of / help|At school|আমার সাহায্য দরকার|আমার সাহায্য দরকার।
puoi ripetere|can you repeat;can you repeat that|Puoi ripetere la domanda?|Can you repeat the question?|you can / repeat / the / question|At school|আবার বলতে পারো?|প্রশ্নটি আবার বলতে পারো?
oggi|today|Oggi studio italiano.|Today I am studying Italian.|today / I study / Italian|Time & weather|আজ|আজ আমি ইতালীয় ভাষা পড়ছি।
domani|tomorrow|Domani vado a scuola.|Tomorrow I am going to school.|tomorrow / I go / to / school|Time & weather|আগামীকাল|আগামীকাল আমি স্কুলে যাব।
ieri|yesterday|Ieri ero a casa.|Yesterday I was at home.|yesterday / I was / at / home|Time & weather|গতকাল|গতকাল আমি বাড়িতে ছিলাম।
adesso|now|Adesso ho tempo.|I have time now.|now / I have / time|Time & weather|এখন|এখন আমার সময় আছে।
sempre|always|Prendo sempre il treno.|I always take the train.|I take / always / the / train|Time & weather|সবসময়|আমি সবসময় ট্রেনে যাই।
spesso|often|Leggo spesso.|I read often.|I read / often|Time & weather|প্রায়ই|আমি প্রায়ই পড়ি।
mai|ever;never|Non arrivo mai tardi.|I never arrive late.|not / I arrive / ever / late|Time & weather|কখনো, কখনোই না|আমার কখনোই দেরি হয় না।
prima|before;earlier;first|Prima leggo la domanda.|First I read the question.|first / I read / the / question|Time & weather|আগে, প্রথমে|প্রথমে আমি প্রশ্নটি পড়ি।
dopo|after;later|Ti chiamo dopo.|I will call you later.|you / I call / later|Time & weather|পরে|আমি তোমাকে পরে ফোন করব।
qui|here|Aspetto qui.|I will wait here.|I wait / here|Around town|এখানে|আমি এখানে অপেক্ষা করব।
lì|there|Il bagno è lì.|The bathroom is there.|the / bathroom / is / there|Around town|সেখানে|বাথরুমটা ওখানে।
a destra|to the right;on the right;right|Gira a destra.|Turn right.|turn / to / right|Around town|ডান দিকে|ডান দিকে ঘোরো।
a sinistra|to the left;on the left;left|Gira a sinistra.|Turn left.|turn / to / left|Around town|বাঁ দিকে|বাঁ দিকে ঘোরো।
dritto|straight;straight ahead|Vai dritto.|Go straight ahead.|go / straight|Around town|সোজা|সোজা যাও।
perché|why;because|Perché studi italiano?|Why do you study Italian?|why / you study / Italian|Asking questions|কেন, কারণ|তুমি কেন ইতালীয় ভাষা পড়ো?
quando|when|Quando parte il treno?|When does the train leave?|when / leaves / the / train|Asking questions|কখন|ট্রেন কখন ছাড়বে?
dove|where|Dove abiti?|Where do you live?|where / you live|Asking questions|কোথায়|তুমি কোথায় থাকো?
quanto|how much|Quanto costa?|How much does it cost?|how much / it costs|Asking questions|কত|দাম কত?
chi|who|Chi viene domani?|Who is coming tomorrow?|who / comes / tomorrow|Asking questions|কে|আগামীকাল কে আসবে?
ma|but|Studio ma sono stanco.|I study but I am tired.|I study / but / I am / tired|Linking ideas|কিন্তু|আমি পড়ি, কিন্তু আমি ক্লান্ত।
anche|also;too|Parlo anche inglese.|I also speak English.|I speak / also / English|Linking ideas|এছাড়াও, ও|আমি ইংরেজিতেও কথা বলি।
quindi|so;therefore|Piove, quindi resto qui.|It is raining, so I am staying here.|it rains / therefore / I stay / here|Linking ideas|তাই|বৃষ্টি হচ্ছে, তাই আমি এখানেই থাকছি।
invece|instead;on the other hand|Io invece prendo il treno.|I, on the other hand, take the train.|I / instead / take / the / train|Linking ideas|বরং, অন্যদিকে|অন্যদিকে আমি ট্রেনে যাই।
per esempio|for example;for instance|Prendi, per esempio, questa frase.|Take this sentence, for example.|take / for / example / this / sentence|Linking ideas|যেমন, উদাহরণ হিসেবে|উদাহরণ হিসেবে এই বাক্যটি ধরো।
secondo me|in my opinion;I think|Secondo me è utile.|In my opinion it is useful.|according to / me / it is / useful|Linking ideas|আমার মতে|আমার মতে এটা কাজে লাগে।
`.trim();
function glossSentence(example:string,gloss:string[]){
  const tokens=example.replace(/[.,!?;:«»]/g,'').split(/\s+/);
  if(tokens.length!==gloss.length)throw new Error('Check the gloss for '+example);
  return tokens.map((t,i)=>t+' = '+gloss[i]);
}
const phraseWords:Word[]=phrases.split('\n').map(row=>{
  const [it,en,example,english,literal,topic,meaning,banglaExample]=row.split('|');
  const level:Level=topic==='Linking ideas'?'A2':'A1';
  const pos=it.includes(' ')?'expression':['oggi','domani','ieri','adesso','sempre','spesso','mai','prima','dopo','qui','lì','dritto','anche','invece'].includes(it)?'adverb':topic==='Greetings'?'greeting':topic==='Asking questions'?'question word':'connector';
  return {it,meanings:en.split(';'),example,english,bangla:{meaning,example:banglaExample},gloss:glossSentence(example,literal.split(' / ')),topic,level,pos,priority:priority(level)};
});
const verbWords:Word[]=verbs.map((v,i)=>{
  const level:Level=i<48?'A1':i<86?'A2':'B1';
  return {it:v.it,meanings:v.meanings,example:v.example,english:v.english,bangla:v.bangla,gloss:glossSentence(v.example,v.gloss),topic:'Everyday verbs',level,pos:'verb',priority:priority(level)};
});
export const originalWords:Word[]=[...phraseWords,...nounGroups.flatMap(([topic,level,template,rows])=>rows.trim().split('\n').map(row=>noun(row,topic,level,template))),...verbWords];
const additionalVerbs:Word[]=allVerbs.slice(verbs.length).map(v=>{
  const level=v.level??'A2';
  return {it:v.it,meanings:v.meanings,example:v.example,english:v.english,bangla:v.bangla,
    gloss:v.level?v.gloss:glossSentence(v.example,v.gloss),topic:'Everyday verbs',level,pos:'verb',priority:priority(level)};
});
const starters:Word[]=starterWords.split('\n').map(row=>{
  const [it,english,bn,pos,example,translation,bnExample]=row.split('|');
  const meanings=english.split(';');
  return {it,meanings,pos,example,english:translation,bangla:{meaning:bn.replaceAll(';',', '),example:bnExample},
    gloss:[it+' = '+meanings[0]],level:'Pre-A1',topic:'Essential words',priority:'Core'};
});
const expanded=[...originalWords,...starters,
  ...vocabularyExpansion.flatMap(([topic,level,template,rows])=>rows.trim().split('\n').map(row=>noun(row,topic,level,template))),
  ...additionalVerbs];
const unique=new Map<string,Word>();
for(const word of expanded)if(!unique.has(word.it))unique.set(word.it,word);
export const words:Word[]=[...unique.values()];
export const topics=[...new Set(words.map(w=>w.topic))];
