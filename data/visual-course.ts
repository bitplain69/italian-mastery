export const scenes = {
  station:{title:"la stazione",en:"the station",bn:"স্টেশন",alt:"A regional train waiting beside a railway platform"},
  school:{title:"la scuola",en:"the school",bn:"স্কুল",alt:"Desks facing a chalkboard in a school classroom"},
  market:{title:"il mercato",en:"the market",bn:"বাজার",alt:"A market stall displaying oranges and other produce"},
  cafe:{title:"il bar",en:"the café",bn:"ক্যাফে",alt:"Espresso cups on a café counter"},
  home:{title:"la cucina",en:"the kitchen",bn:"রান্নাঘর",alt:"A dining table and a plant inside an apartment kitchen"},
  clinic:{title:"l’ambulatorio",en:"the clinic",bn:"চিকিৎসাকেন্দ্র",alt:"A clinic waiting area near the reception desk"},
} as const;
export type Scene = keyof typeof scenes;
type Pair = readonly [string,string,string];
interface VisualLesson {
  id:string; level:"a1"|"a2"|"b1"; scene:Scene; title:string; objective:string;
  words:readonly Pair[]; dialogue:readonly Pair[]; rule:Pair;
  question:string; answers:readonly [string,string,string]; correct:0|1|2; feedback:string; writing:string;
}
export const visualLessons = [
  {id:"cafe-order",level:"a1",scene:"cafe",title:"Order at a café",objective:"Make a polite request and name what you want.",
    words:[["il caffè","coffee / an espresso","কফি / এসপ্রেসো"],["al banco","at the counter","কাউন্টারে"],["da portare via","to take away","নিয়ে যাওয়ার জন্য"]],
    dialogue:[["Buongiorno, vorrei un caffè, per favore.","Good morning, I’d like an espresso, please.","সুপ্রভাত, একটা এসপ্রেসো চাই, দয়া করে।"],["Al banco o da portare via?","At the counter or to take away?","কাউন্টারে খাবেন, নাকি নিয়ে যাবেন?"],["Al banco, grazie.","At the counter, thank you.","কাউন্টারে, ধন্যবাদ।"]],
    rule:["Vorrei + un nome: Vorrei un caffè.","Vorrei softens a request. Follow it with the item you would like.","নম্রভাবে কিছু চাইতে vorrei-এর পরে জিনিসটির নাম বলো।"],
    question:"Where will the customer drink the coffee?",answers:["At a table","At the counter","At home"],correct:1,feedback:"Al banco means at the counter.",writing:"Order a drink politely, then say whether you will have it there or take it away."},
  {id:"school-request",level:"a1",scene:"school",title:"Ask for help in class",objective:"Ask a teacher to repeat an instruction.",
    words:[["ripetere","to repeat","আবার বলা"],["più lentamente","more slowly","আরও ধীরে"],["la consegna","the task instruction","কাজের নির্দেশনা"]],
    dialogue:[["Scusi, può ripetere la consegna?","Excuse me, could you repeat the instruction?","মাফ করবেন, নির্দেশটা আবার বলবেন?"],["Sì. Scrivete due frasi sul quaderno.","Yes. Write two sentences in your notebook.","হ্যাঁ। খাতায় দুটি বাক্য লেখো।"],["Grazie, adesso ho capito.","Thanks, I understand now.","ধন্যবাদ, এখন বুঝেছি।"]],
    rule:["Può + infinito: Può ripetere?","Use può with an infinitive when addressing a teacher politely.","শিক্ষককে নম্রভাবে অনুরোধ করতে può-এর পরে ক্রিয়ার মূল রূপ বলো।"],
    question:"What must the class write?",answers:["Two sentences","A long essay","One question"],correct:0,feedback:"Due frasi means two sentences.",writing:"Ask a teacher to repeat the explanation more slowly."},
  {id:"rail-platform",level:"a2",scene:"station",title:"Confirm a platform change",objective:"Report a change and ask where to go.",
    words:[["il binario","platform / track","প্ল্যাটফর্ম / রেললাইন"],["il sottopassaggio","the underpass","ভূগর্ভস্থ পথ"],["in fondo","at the far end","একেবারে শেষে"]],
    dialogue:[["Hanno cambiato il binario del treno per Pisa.","They’ve changed the platform for the train to Pisa.","পিসার ট্রেনের প্ল্যাটফর্ম বদলেছে।"],["Dove devo andare?","Where do I need to go?","আমাকে কোথায় যেতে হবে?"],["Al cinque. Prenda il sottopassaggio in fondo.","To platform five. Take the underpass at the far end.","পাঁচ নম্বরে। শেষের ভূগর্ভস্থ পথ দিয়ে যান।"]],
    rule:["Dovere + infinito: Devo andare al cinque.","Use devo plus the infinitive to say what you need to do.","নিজের করণীয় বলতে devo-এর পরে ক্রিয়ার মূল রূপ বসাও।"],
    question:"What should the traveller take to reach platform five?",answers:["A taxi","The underpass","The lift near the entrance"],correct:1,feedback:"The employee says Prenda il sottopassaggio in fondo.",writing:"Tell a friend the train changed platforms and explain how to reach the new one."},
  {id:"market-quantity",level:"a2",scene:"market",title:"Buy fruit by weight",objective:"Ask a price, specify a quantity, and check availability.",
    words:[["un chilo","one kilogram","এক কেজি"],["mezzo chilo","half a kilogram","আধা কেজি"],["le arance","oranges","কমলা"]],
    dialogue:[["Quanto costano le arance?","How much are the oranges?","কমলা কত দামে?"],["Due euro al chilo. Quante ne vuole?","Two euros a kilo. How many would you like?","কেজি দুই ইউরো। কতটা চান?"],["Ne prendo mezzo chilo, grazie.","I’ll take half a kilo, thanks.","আধা কেজি নেব, ধন্যবাদ।"]],
    rule:["Ne riprende la cosa di cui si indica la quantità.","Ne stands for ‘of them’. The quantity still follows the verb.","ne আগে উল্লেখ করা জিনিস বোঝায়। পরিমাণটি ক্রিয়ার পরে বলো।"],
    question:"How much fruit does the customer order?",answers:["Two kilos","One kilo","Half a kilo"],correct:2,feedback:"Mezzo chilo is half a kilo.",writing:"Ask the price of some fruit and buy one kilo using ne."},
  {id:"home-agreement",level:"b1",scene:"home",title:"Negotiate a household routine",objective:"Acknowledge a problem, propose a compromise, and check agreement.",
    words:[["a turno","taking turns","পালা করে"],["venirsi incontro","meet each other halfway","পারস্পরিক সমঝোতা করা"],["il disordine","mess / untidiness","অগোছালো অবস্থা"]],
    dialogue:[["Capisco che torni tardi, ma in cucina resta spesso disordine.","I understand you get home late, but the kitchen often stays messy.","বুঝি তুমি দেরিতে ফেরো, কিন্তু রান্নাঘর প্রায়ই অগোছালো থাকে।"],["Potremmo pulire a turno, così non tocca sempre alla stessa persona.","We could take turns cleaning, so it isn’t always the same person’s job.","আমরা পালা করে পরিষ্কার করতে পারি, যাতে একই ব্যক্তির ওপর সব সময় না পড়ে।"],["Va bene. Proviamo per una settimana?","All right. Shall we try for a week?","ঠিক আছে। এক সপ্তাহ চেষ্টা করি?" ]],
    rule:["Il condizionale attenua una proposta: potremmo…","Potremmo introduces an option for discussion. Possiamo expresses a more direct possibility.","potremmo দিয়ে আলোচনার জন্য নম্র প্রস্তাব দাও। possiamo আরও সরাসরি সম্ভাবনা বোঝায়।"],
    question:"What compromise do they agree to try?",answers:["Hire a cleaner","Clean in turns for a week","Stop cooking at home"],correct:1,feedback:"A turno and per una settimana identify the plan and its duration.",writing:"Write a compromise for a shared kitchen. Acknowledge the problem and propose one concrete change."},
  {id:"clinic-reschedule",level:"b1",scene:"clinic",title:"Reschedule an appointment",objective:"Explain a scheduling conflict and confirm a replacement date.",
    words:[["l’appuntamento","appointment","অ্যাপয়েন্টমেন্ট"],["spostare","to move / reschedule","সময় বদলানো"],["la disponibilità","availability","খালি সময়"]],
    dialogue:[["Dovrei spostare l’appuntamento di martedì perché ho un esame.","I need to move Tuesday’s appointment because I have an exam.","পরীক্ষা আছে বলে মঙ্গলবারের অ্যাপয়েন্টমেন্ট বদলাতে হবে।"],["Avremmo disponibilità venerdì mattina.","We have a slot on Friday morning.","শুক্রবার সকালে খালি সময় আছে।"],["Va bene. Me lo può confermare per messaggio?","That works. Could you confirm it by message?","ঠিক আছে। বার্তায় নিশ্চিত করবেন?" ]],
    rule:["Confermare qualcosa a qualcuno: me lo può confermare?","Lo refers to the appointment, and me means to me before lo.","lo অ্যাপয়েন্টমেন্ট বোঝায়। lo-এর আগে me মানে আমাকে।"],
    question:"Why does the caller want to reschedule?",answers:["The clinic is closed","They forgot the address","They have an exam"],correct:2,feedback:"The reason is perché ho un esame.",writing:"Ask to reschedule an appointment, give a reason, propose a new day, and ask for confirmation."},
] as const satisfies readonly VisualLesson[];
