// Compact authoring format. A slash separates chunks, :: separates a phrase
// from its English gloss, and ~ separates equally acceptable gap answers.
export interface Lesson {
  day: number;
  level: string;
  title: string;
  objective: string;
  rule: string;
  chunks: { it: string; en: string }[];
  italian: string;
  english: string;
  gap: { text: string; answers: string[]; meaning: string };
  check: { question: string; choices: string[]; correct: string; reason: string };
}

type Entry = readonly [
  title: string, objective: string, rule: string,
  glossedModel: string, naturalEnglish: string,
  gapSentence: string, gapAnswers: string, gapMeaning: string,
  quizQuestion: string, gold: string, distractorOne: string, distractorTwo: string,
  explanation: string
];

export const chapters = [
  { level: 'A1 foundations', title: 'Everyday beginnings', description: 'Introduce yourself and find your way around town.' },
  { level: 'A2 foundations', title: 'Life in Italy', description: 'Describe routines, tell short stories and arrange plans.' },
  { level: 'A2–B1 bridge', title: 'Keeping a conversation going', description: 'Explain problems, connect ideas and support an opinion.' },
  { level: 'B1 development', title: 'Finding your own voice', description: 'Follow longer texts and develop reasons, requests and narratives.' }
] as const;

const entries: Entry[] = [
  [
    'Say hello', 'Greet someone and introduce yourself.',
    'Ciao suits a friend. Use buongiorno as a polite daytime greeting. The letters ch before i or e make a hard k sound, as in chiamo.',
    'Buongiorno,::good morning / mi::myself / chiamo::I call / Sara.::Sara', 'Good morning, my name is Sara.',
    'Ciao, mi ___ Luca.', 'chiamo', 'Hi, my name is Luca.',
    'You walk into a bar in the morning. Which greeting works with a stranger?', 'Buongiorno!', 'Buonanotte!', 'A domani!', 'Buongiorno is a polite daytime greeting. Buonanotte means good night, and a domani means see you tomorrow.'
  ],
  [
    'Where are you from?', 'Say where you live and ask where someone comes from.',
    'Use di with a city of origin after essere. Use a before a city and in before most countries after abitare.',
    'Sono::I am / di::from / Roma,::Rome / ma::but / abito::I live / in Italia.::in Italy', 'I am from Rome, but I live in Italy.',
    'Abito ___ Milano.', 'a', 'I live in Milan.',
    'Which question asks about origin?', 'Di dove sei?', 'Dove abiti?', 'Quanti anni hai?', 'Di dove sei? asks where you are from. Dove abiti? asks where you live now.'
  ],
  [
    'Name what you see', 'Choose articles for common classroom nouns.',
    'Use il with most masculine singular nouns, lo before z and s + consonant, and la with feminine singular nouns beginning with a consonant. Use l’ before a vowel in the singular.',
    'Il libro::the book / è::is / sul banco.::on the desk', 'The book is on the desk.',
    '___ zaino è pesante.', 'Lo', 'The backpack is heavy.',
    'Which phrase means “the door”?', 'la porta', 'il porto', 'le porte', 'Porta is feminine. La porta is singular and le porte is plural.'
  ],
  [
    'One or more?', 'Change common nouns and articles to the plural.',
    'Many nouns ending in -o become -i. Most feminine nouns ending in -a become -e. Nouns ending in -e usually become -i. The article changes too.',
    'Le ragazze::the girls / hanno::have / due::two / libri.::books', 'The girls have two books.',
    'Un quaderno, tre ___.', 'quaderni', 'One notebook, three notebooks.',
    'Choose the plural of “lo studente”.', 'gli studenti', 'i studenti', 'le studente', 'Masculine lo becomes gli. Studente changes its final -e to -i.'
  ],
  [
    'Numbers, clocks and dates', 'Read a timetable and say when class begins.',
    'Say è l’una for one o’clock and sono le for other hours. To say at what time, use all’una or alle. Italian usually writes the day before the month.',
    'La lezione::the lesson / inizia::starts / alle otto::at eight / e mezza.::and a half', 'Class starts at half past eight.',
    'Il treno parte ___ una.', 'all’~all\'', 'The train leaves at one.',
    'A notice reads “12/03, ore 17”. When is the event in Italy?', '12 March at 5 p.m.', '3 December at 5 p.m.', '12 March at 7 p.m.', 'The first number is the day. Seventeen on a 24-hour clock is five in the afternoon.'
  ],
  [
    'Be and have', 'Describe who you are and say your age.',
    'Essere describes identity. Avere expresses possession and age. Italian often drops subject pronouns because the verb identifies the person.',
    'Sono::I am / uno studente::a student / e::and / ho::I have / diciotto anni.::eighteen years', 'I am a student and I am eighteen.',
    'Noi ___ due sorelle.', 'abbiamo', 'We have two sisters.',
    'How do you ask a friend their age?', 'Quanti anni hai?', 'Quanti anni sei?', 'Quanta età sono?', 'Italian asks how many years you have. Hai is the tu form of avere.'
  ],
  [
    'Talk about your day', 'Use present-tense endings with familiar actions.',
    'For regular -are verbs, remove -are and add -o for io, -i for tu and -iamo for noi. Noi also uses -iamo with regular -ere and -ire verbs.',
    'La mattina::in the morning / studio::I study / italiano::Italian / a casa.::at home', 'In the morning I study Italian at home.',
    'Noi ___ italiano ogni giorno. (parlare)', 'parliamo', 'We speak Italian every day.',
    'Which form completes “Tu ___ un libro” (leggere)?', 'leggi', 'leggo', 'leggono', 'The tu form of leggere is leggi. Leggo goes with io and leggono with loro.'
  ],
  [
    'Go, come and do', 'Use three common irregular verbs to talk about activities.',
    'Andare, venire and fare have irregular present forms. Learn vado, vengo and faccio as whole words. Noi uses andiamo, veniamo and facciamo.',
    'Vado::I go / a scuola::to school / e poi::and then / faccio::I do / i compiti.::the homework', 'I go to school and then do my homework.',
    'Tu ___ con me? (venire)', 'vieni', 'Are you coming with me?',
    'Choose “we go”.', 'andiamo', 'vanno', 'veniamo', 'Andiamo is the noi form of andare. Veniamo means we come.'
  ],
  [
    'Ask for help', 'Ask short questions and make statements negative.',
    'Put non directly before the verb to make a statement negative. In speech, a rising voice can turn a statement into a yes/no question. Dove asks where and quando asks when.',
    'Non::not / capisco.::I understand / Puoi::can you / ripetere?::repeat', 'I do not understand. Can you repeat that?',
    '___ inizia la lezione? Alle nove.', 'Quando~A che ora', 'When does class start? At nine.',
    'Which sentence means “I do not speak French”?', 'Non parlo francese.', 'Parlo bene francese.', 'Non parla francese.', 'Non comes before parlo. Parla is the third-person form.'
  ],
  [
    'People in your family', 'Introduce relatives and describe them.',
    'For an unmodified singular family noun, mio/mia usually appears without the article. The possessive agrees with the family noun. Use the article in the plural.',
    'Mia sorella::my sister / è::is / più giovane::younger / di me.::than me', 'My sister is younger than I am.',
    '___ fratello si chiama Marco. (my)', 'Mio', 'My brother is called Marco.',
    'Which phrase means “my parents”?', 'i miei genitori', 'mio genitori', 'le mie genitrici', 'Genitori takes the masculine plural possessive miei and the article i.'
  ],
  [
    'Breakfast at the bar', 'Order a drink politely and ask its price.',
    'Vorrei is a polite way to say I would like. Use un before most masculine nouns and una before feminine nouns beginning with a consonant.',
    'Vorrei::I would like / un caffè::a coffee / e::and / un cornetto,::a croissant / per favore.::please', 'I would like a coffee and a croissant, please.',
    'Quanto ___ un cappuccino?', 'costa', 'How much does a cappuccino cost?',
    'You want a bottle of water. Which order fits?', 'Una bottiglia d’acqua, per favore.', 'Un bottiglia d’acqua, grazie.', 'Una bottiglia di pane, grazie.', 'Bottiglia is feminine. D’acqua tells the listener what is in the bottle.'
  ],
  [
    'At the market', 'Ask for quantities and understand a total.',
    'Use di between a measure and the food, as in un chilo di mele. Costano agrees with a plural item, while costa agrees with a singular item.',
    'Quanto::how much / costano::do they cost / questi::these / pomodori?::tomatoes', 'How much do these tomatoes cost?',
    'Mezzo chilo ___ pesche, per favore.', 'di', 'Half a kilo of peaches, please.',
    'The seller says “Sono quattro euro in tutto”. What do you owe?', 'Four euros altogether', 'Four euros per kilo', 'Four more kilos', 'In tutto means in total. Per chilo gives the price per kilo.'
  ],
  [
    'Find your way', 'Follow basic directions to a stop or a station.',
    'A destra means to the right and a sinistra means to the left. Sempre dritto means straight ahead. Gira is a friendly singular instruction.',
    'Vai::go / sempre dritto::straight ahead / e poi::and then / gira::turn / a destra.::right', 'Go straight ahead and then turn right.',
    'La fermata è ___ sinistra.', 'a', 'The stop is on the left.',
    'Someone says “La farmacia è accanto alla banca”. Where is it?', 'Next to the bank', 'Behind the bank', 'Opposite the bank', 'Accanto a means next to. Di fronte a means opposite.'
  ],
  [
    'Describe a room', 'Say what is present and where things are.',
    'Use c’è for one thing and ci sono for more than one. After introducing it, use è or sono to say where the known item is.',
    'Sul tavolo::on the table / ci sono::there are / due chiavi::two keys / e una penna.::and a pen', 'There are two keys and a pen on the table.',
    'Nella stanza ___ un letto.', 'c’è', 'There is a bed in the room.',
    'Which sentence introduces several chairs?', 'Ci sono tre sedie.', 'C’è tre sedie.', 'Sono una sedia.', 'Tre sedie is plural, so the expression is ci sono.'
  ],
  [
    'Your first school morning', 'Combine an introduction, a timetable and a polite question.',
    'Use posso + infinitive when asking permission. Use scusi with an unfamiliar adult and scusa with a friend. Look for the time and place in a short notice.',
    'Scusi,::excuse me / posso::may I / entrare::enter / in classe?::the classroom', 'Excuse me, may I come into class?',
    'Le lezioni iniziano ___ nove.', 'alle', 'Classes start at nine.',
    'A notice says “Oggi la prima lezione è in aula due”. Where do you go?', 'Classroom two', 'The second lesson', 'The main entrance', 'Aula due names a room. Prima lezione identifies the first lesson.'
  ],
  [
    'Getting ready', 'Describe your routine with reflexive verbs.',
    'Match the reflexive pronoun to the subject. Io mi alzo, tu ti alzi, noi ci alziamo. The pronoun normally goes before the conjugated verb.',
    'Mi sveglio::I wake up / presto::early / e poi::and then / mi preparo.::I get ready', 'I wake up early and then get ready.',
    'Noi ___ laviamo le mani.', 'ci', 'We wash our hands.',
    'Which form fits “Tu ___ alle sette” (alzarsi)?', 'ti alzi', 'mi alzo', 'si alza', 'Tu takes ti and the ending -i.'
  ],
  [
    'Can, must and want', 'Express ability, obligation and a wish.',
    'Potere expresses possibility or permission, dovere expresses obligation and volere expresses desire. Follow the conjugated modal with an infinitive.',
    'Devo::I must / studiare,::study / ma::but / posso::I can / uscire dopo.::go out later', 'I have to study, but I can go out later.',
    'Vuoi ___ un caffè? (to have/drink)', 'prendere~bere', 'Would you like to have a coffee?',
    'You have no choice because class is compulsory. Choose the clearest phrase.', 'Devo andare a lezione.', 'Voglio andare a lezione.', 'Posso andare a lezione.', 'Devo states an obligation. Voglio and posso express a wish and possibility.'
  ],
  [
    'What happened yesterday?', 'Tell someone about a finished action with avere.',
    'Form the passato prossimo with present avere or essere and a past participle. Regular -are verbs form participles in -ato. With avere the basic participle stays unchanged in these examples.',
    'Ieri::yesterday / ho comprato::I bought / un biglietto::a ticket / per Firenze.::for Florence', 'Yesterday I bought a ticket to Florence.',
    'Noi ___ visitato il museo.', 'abbiamo', 'We visited the museum.',
    'Which expression describes a completed visit yesterday?', 'Ieri ho visitato il museo.', 'Ogni giorno visito il museo.', 'Domani visiterò il museo.', 'Ieri and ho visitato anchor the visit as a completed past event.'
  ],
  [
    'Arrivals and departures', 'Describe journeys in the passato prossimo with essere.',
    'Andare, arrivare and partire use essere in the passato prossimo. The participle agrees with the subject in gender and number.',
    'Le mie amiche::my friends (female) / sono arrivate::arrived / ieri sera::last night / in treno.::by train', 'My friends arrived by train last night.',
    'Giulia è ___ a Roma. (andare)', 'andata', 'Giulia went to Rome.',
    'Paolo and Luca say “We left early”. Which form fits?', 'Siamo partiti presto.', 'Abbiamo partito presto.', 'Siamo partite presto.', 'Partire takes essere. Two male speakers use the masculine plural partiti.'
  ],
  [
    'Yesterday’s schoolwork', 'Recognize common irregular past participles.',
    'Learn common irregular participles with their infinitives. Fare becomes fatto, leggere becomes letto, scrivere becomes scritto and prendere becomes preso.',
    'Ho letto::I read / il testo::the text / e::and / ho scritto::I wrote / un riassunto.::a summary', 'I read the text and wrote a summary.',
    'Hai ___ i compiti? (fare)', 'fatto', 'Did you do your homework?',
    'Which infinitive belongs to “preso”?', 'prendere', 'perdere', 'pensare', 'Preso is the past participle of prendere. Perso is a participle of perdere.'
  ],
  [
    'When I was younger', 'Talk about past habits and descriptions.',
    'The imperfetto describes habits, background and states in the past. For parlare use parlavo and parlavi. Essere has special forms such as ero and era.',
    'Da piccolo::as a child (male speaker) / abitavo::I used to live / vicino::near / alla scuola.::the school', 'As a child, I used to live near the school.',
    'Quando ero piccola, ___ ogni sera. (leggere)', 'leggevo', 'When I was little, I used to read every evening.',
    'Which expression most strongly suggests a repeated past habit?', 'Ogni estate andavamo al mare.', 'Ieri siamo partiti alle otto.', 'Domani faremo una gita.', 'Ogni estate and the imperfect andavamo describe a repeated activity.'
  ],
  [
    'Around town', 'Combine prepositions and articles for places.',
    'A + il becomes al, da + il becomes dal, in + la becomes nella and di + il becomes del. Use dal medico when going to see the doctor.',
    'Dopo la scuola::after school / vado::I go / dal medico::to the doctor / con mia madre.::with my mother', 'After school I go to the doctor with my mother.',
    'Domani vado ___ cinema. (a + il)', 'al', 'Tomorrow I am going to the cinema.',
    'Which form means “in the bag” (la borsa)?', 'nella borsa', 'nel borsa', 'alla borsa', 'In joins la to form nella. Nel is in + il.'
  ],
  [
    'Whose things?', 'Identify owners and match possessives to the object.',
    'Mio, tuo, suo and nostro agree with the thing owned. Suo can mean his or her. Use the context or say di + name if ownership is ambiguous.',
    'Questa::this / è::is / la mia penna;::my pen / quello::that / è il tuo libro.::is your book', 'This is my pen and that is your book.',
    'Dove sono le ___ chiavi? (your, one friend)', 'tue', 'Where are your keys?',
    'Anna shows you her backpack. Complete “Questo è ___ zaino”.', 'il suo', 'la sua', 'le sue', 'Zaino is masculine singular. The possessive follows the gender of zaino.'
  ],
  [
    'Avoid repeating the noun', 'Replace a direct object with lo, la, li or le.',
    'Use lo and la for singular direct objects and li and le for plural ones. Put the pronoun before the conjugated verb.',
    'Cerchi::are you looking for / le chiavi?::the keys / Le::them / ho::I have / io.::I (emphatic)', 'Are you looking for the keys? I have them.',
    'Compri il pane? Sì, ___ compro.', 'lo', 'Are you buying the bread? Yes, I am buying it.',
    'You have bought several pens. In “Uso le penne”, replace le penne.', 'Le uso.', 'La uso.', 'Li uso.', 'Penne is feminine plural, so use le.'
  ],
  [
    'Compare two options', 'Compare prices, distances and services.',
    'Use più or meno + adjective + di to compare two people or things on one quality. Match the adjective to the thing described.',
    'Il treno::the train / è::is / più veloce::faster / dell’autobus.::than the bus', 'The train is faster than the bus.',
    'Questa borsa è meno cara ___ quella.', 'di', 'This bag is less expensive than that one.',
    '“La bici è più economica dello scooter.” Which costs less?', 'The bicycle', 'The scooter', 'They cost the same', 'Più economica means cheaper. Dello scooter introduces the item used for comparison.'
  ],
  [
    'Make plans', 'Say what you will do next week.',
    'Future forms use endings such as -ò and -emo. Andare has the stem andr-, fare has far- and essere has sar-. A time expression can also give a present form future meaning.',
    'La prossima settimana::next week / andremo::we will go / al museo::to the museum / con la classe.::with the class', 'Next week we will go to the museum with our class.',
    'Domani io ___ a casa. (essere, future)', 'sarò', 'Tomorrow I will be at home.',
    'Which form expresses “we will do”?', 'faremo', 'facciamo', 'facevamo', 'Faremo is future. Facciamo is present and facevamo is imperfect.'
  ],
  [
    'Connect the reason', 'Join short ideas with cause and result.',
    'Perché introduces a reason after a statement. Quindi introduces a consequence. Però signals a contrast.',
    'Ho perso::I missed / il bus,::the bus / quindi::so / sono arrivato tardi.::I arrived late (male speaker)', 'I missed the bus, so I arrived late.',
    'Resto a casa ___ sono stanca. (because)', 'perché', 'I am staying home because I am tired.',
    '“Piove, ___ prendo l’ombrello.” Choose the result connector.', 'quindi', 'perché', 'mentre', 'Taking the umbrella follows from the rain. Quindi introduces that result.'
  ],
  [
    'Explain a problem', 'Describe a lost object and request assistance.',
    'Use ho perso + object for a loss and non riesco a + infinitive for difficulty doing something. Potrebbe + infinitive makes a polite request.',
    'Ho perso::I lost / il portafoglio.::my wallet / Potrebbe::could you (formal) / aiutarmi?::help me', 'I lost my wallet. Could you help me?',
    'Non riesco ___ trovare lo zaino.', 'a', 'I cannot manage to find my backpack.',
    'Which detail helps staff identify a lost object?', 'È uno zaino blu con una tasca rossa.', 'Vorrei pagare in contanti.', 'Il treno parte domani.', 'Color and a distinguishing feature let staff recognize the backpack.'
  ],
  [
    'Write a short message', 'Explain an absence and offer a next step.',
    'An informal message can follow a simple order. Greet the person, state the problem with a reason, then suggest what happens next.',
    'Oggi::today / non posso venire::I cannot come / perché::because / ho la febbre.::I have a fever', 'I cannot come today because I have a fever.',
    'Ti scrivo ___ avvisarti. (in order to)', 'per', 'I am writing to let you know.',
    'Choose a helpful final line after explaining you cannot attend today.', 'Possiamo incontrarci domani?', 'Ieri era martedì.', 'Sono le sette di sera.', 'The question offers an alternative meeting time.'
  ],
  [
    'Read a travel notice', 'Find the original plan, a change and its consequence.',
    'Look for invece di (instead of), a causa di (because of) and a partire da (starting from). Separate the new information from the original arrangement.',
    'A causa dei lavori,::because of construction / il bus parte::the bus leaves / dalla piazza::from the square / invece che dalla stazione.::instead of from the station', 'Because of construction, the bus leaves from the square instead of the station.',
    'Il museo apre ___ dieci invece che alle nove.', 'alle', 'The museum opens at ten instead of nine.',
    '“Da venerdì il negozio chiude alle 19, un’ora prima del solito.” What was the usual closing time?', '20:00', '18:00', '19:00', 'The new time, 19:00, is one hour earlier than the old time.'
  ],
  [
    'Set the scene', 'Distinguish past background from a completed event.',
    'The imperfetto sets a scene or describes an ongoing action. The passato prossimo moves a story forward with an event.',
    'Pioveva::it was raining / quando::when / è arrivato::arrived / il treno.::the train', 'It was raining when the train arrived.',
    'Mentre studiavo, il telefono ___ squillato.', 'ha', 'While I was studying, the phone rang.',
    '“Mentre aspettavo, ho visto Luca.” Which action was already in progress?', 'Waiting', 'Seeing Luca', 'Leaving the station', 'Aspettavo is the ongoing background. Ho visto is the event during the wait.'
  ],
  [
    'Ask more politely', 'Make a considerate request in a shop or office.',
    'Use the present conditional for courteous requests. Potrei asks about your own action. Potrebbe asks a person addressed as Lei to do something.',
    'Potrebbe::could you (formal) / indicarmi::show me / la strada::the way / per la stazione?::to the station', 'Could you show me the way to the station?',
    'Io ___ prenotare una visita. (volere, conditional)', 'vorrei', 'I would like to book an appointment.',
    'Which request asks an official to repeat something?', 'Potrebbe ripetere, per favore?', 'Potrei ripetere, per favore?', 'Dovrei ripetere, grazie.', 'Potrebbe uses formal third person. Potrei means could I.'
  ],
  [
    'Give a friend advice', 'Suggest an action without making it a command.',
    'Dovresti + infinitive means you should. Potresti makes a softer suggestion. Choose a specific action that addresses the problem.',
    'Se sei stanco,::if you are tired / dovresti::you should / fare::take / una pausa.::a break', 'If you are tired, you should take a break.',
    'Tu ___ chiedere aiuto. (potere, conditional)', 'potresti', 'You could ask for help.',
    'A friend cannot hear in class. Which suggestion addresses the problem?', 'Potresti sederti più vicino.', 'Potresti fare la spesa.', 'Potresti comprare il pane.', 'Sitting closer addresses difficulty hearing what the teacher says.'
  ],
  [
    'Pass a message on', 'Identify the recipient of an action.',
    'A direct object answers what or whom. An indirect object here answers to whom. With scrivere, the message is direct and its recipient is indirect.',
    'Scrivo::I write / a Giulia::to Giulia / e::and / le mando::I send her / il programma.::the schedule', 'I write to Giulia and send her the schedule.',
    'Telefono a Marco. ___ telefono dopo cena.', 'Gli', 'I call Marco. I call him after dinner.',
    'In “Anna mi manda una foto”, who receives the photo?', 'The speaker', 'Anna', 'An unspecified friend', 'Mi refers to me. Anna is the person sending the photo.'
  ],
  [
    'Describe the person you mean', 'Connect a description to a noun with che or cui.',
    'Che can be the subject or direct object in a relative clause. After a preposition, use cui, as in la persona con cui parlo.',
    'La compagna::the classmate / con cui::with whom / studio::I study / abita vicino.::lives nearby', 'The classmate I study with lives nearby.',
    'Questo è il libro ___ ho letto.', 'che', 'This is the book I read.',
    'Complete “Il ragazzo a ___ scrivo abita a Bari”.', 'cui', 'che', 'chi è', 'Scrivere a qualcuno requires a. Before the relative pronoun the preposition stays, producing a cui.'
  ],
  [
    'Give your opinion', 'State a view and give a concrete reason.',
    'Secondo me introduces your own point of view. Follow it with a claim and a reason introduced by perché. An example gives your listener evidence.',
    'Secondo me::in my view / la biblioteca::the library / è utile::is useful / perché è tranquilla.::because it is quiet', 'I think the library is useful because it is quiet.',
    '___ me, studiare insieme aiuta.', 'Secondo', 'In my opinion, studying together helps.',
    'Which detail best supports “Il nuovo orario è comodo”?', 'Posso prendere il bus subito dopo le lezioni.', 'La scuola è gialla.', 'L’orario è scritto in blu.', 'Being able to catch the bus explains why the new timetable is convenient.'
  ],
  [
    'Agree with a reservation', 'Acknowledge someone’s point before adding a contrast.',
    'Sono d’accordo con te agrees with a person. Però or tuttavia introduces a reservation. Put the issue clearly in the second clause.',
    'Sono d’accordo::I agree / con te,::with you / però::but / il corso costa troppo.::the course costs too much', 'I agree with you, but the course is too expensive.',
    'Sono ___ con te. (in agreement)', 'd’accordo', 'I agree with you.',
    '“Il museo è interessante. Tuttavia, è lontano.” What does tuttavia signal?', 'A drawback after a positive point', 'A reason for the museum’s popularity', 'A date for the visit', 'Tuttavia means however. Distance limits the positive assessment.'
  ],
  [
    'Tell a short story', 'Put unexpected events in an understandable sequence.',
    'All’inizio sets the opening situation. A un certo punto introduces a turning point. Alla fine introduces the outcome. Use events to connect the stages.',
    'Stavo tornando::I was returning / a casa::home / quando::when / ho incontrato::I met / un vecchio amico.::an old friend', 'I was going home when I met an old friend.',
    '___ fine abbiamo trovato un taxi. (in the end)', 'Alla', 'In the end we found a taxi.',
    'Which sentence best follows “Ho perso il telefono. Per fortuna, …”?', 'una signora lo ha trovato.', 'ha cominciato a piovere forte.', 'anche la borsa è sparita.', 'Per fortuna introduces a favorable development. Finding the phone solves the initial problem.'
  ],
  [
    'At the pharmacy', 'Describe a duration and ask for clarification.',
    'For a condition continuing now, use the present with da + starting point or duration. Da due giorni means for two days. Due giorni fa describes a past point.',
    'Ho::I have / mal di gola::a sore throat / da::for / due giorni.::two days', 'I have had a sore throat for two days.',
    'Mi fa male la testa ___ ieri.', 'da', 'I have had a headache since yesterday.',
    '“La farmacia è chiusa da lunedì.” Which interpretation fits?', 'It closed on Monday and is still closed.', 'It will close next Monday.', 'It was open only on Monday.', 'The present plus da marks a state continuing from the starting point.'
  ],
  [
    'Report a repair', 'Explain a fault, its effect and the help you need.',
    'Describe what fails with non funziona or non si accende. Specify when the problem began and the effect, then make a clear request.',
    'Da stamattina::since this morning / il computer::the computer / non si accende,::does not turn on / quindi non posso lavorare.::so I cannot work', 'My computer has not turned on since this morning, so I cannot work.',
    'La stampante non ___ più. (funzionare)', 'funziona', 'The printer no longer works.',
    'What missing information would best help after “Il riscaldamento non funziona”?', 'Da quando è guasto e in quale stanza.', 'Qual è il tuo colore preferito.', 'Come si chiama il tuo vicino.', 'Time and location give the repairer details needed to investigate.'
  ],
  [
    'A formal school email', 'Ask a teacher for information in an appropriate register.',
    'Gentile + title opens a formal email. Use Lei forms when addressing a teacher formally. La ringrazio is a conventional closing expression.',
    'Gentile professoressa,::dear teacher / Le scrivo::I am writing to you (formal) / per chiedere::to ask for / un chiarimento.::a clarification', 'Dear Professor, I am writing to ask for clarification.',
    'La ___ per il Suo aiuto. (ringraziare, io)', 'ringrazio', 'Thank you for your help.',
    'Which subject line is clearest for a question about the makeup test date?', 'Richiesta data della prova di recupero', 'Ciao!', 'Un problema', 'A subject line naming the test and requested information lets the teacher identify the purpose.'
  ],
  [
    'Understand a task at work', 'Identify instructions, the deadline and an order of operations.',
    'Prima di + infinitive means before doing something. Dopo aver + past participle means after having done something. Entro gives the deadline.',
    'Prima di uscire,::before going out / controlla::check / il documento::the document / e salvalo.::and save it', 'Before leaving, check the document and save it.',
    'Consegna il modulo ___ venerdì. (by Friday)', 'entro', 'Submit the form by Friday.',
    '“Dopo aver controllato i dati, invia il file.” What happens first?', 'Check the data.', 'Send the file.', 'Delete the data.', 'Dopo aver controllato identifies the action that must already be finished.'
  ],
  [
    'Keep the conversation going', 'Ask for repetition and check your understanding.',
    'Ask for repetition with Può ripetere? in formal settings. Restate what you think you heard with Se ho capito bene to invite confirmation.',
    'Se ho capito bene,::if I understood correctly / dobbiamo::we must / cambiare treno::change trains / a Bologna.::in Bologna', 'If I understood correctly, we have to change trains in Bologna.',
    'Che cosa ___ questa parola? (significare)', 'significa', 'What does this word mean?',
    'You heard a platform number unclearly. Which response checks it directly?', 'Ha detto binario quattro?', 'Dove ha comprato il biglietto?', 'Quanti anni ha?', 'Repeating the specific detail lets the speaker confirm it or correct it.'
  ],
  [
    'Read between the lines', 'Use contrast and details to infer a writer’s attitude.',
    'Underline facts first, then identify evaluative words such as purtroppo and finalmente. Check whether the sentence after ma changes the overall judgment.',
    'La sala era piccola,::the room was small / ma::but / finalmente::at last / tutti potevano sentire.::everyone could hear', 'The room was small, but at last everyone could hear.',
    '___, il negozio era già chiuso. (unfortunately)', 'Purtroppo', 'Unfortunately, the shop was already closed.',
    '“Ci sono pochi autobus, ma almeno arrivano in orario.” What does the writer appreciate?', 'The buses are punctual.', 'There are frequent buses.', 'Tickets are cheaper.', 'Almeno introduces a favorable aspect despite the low frequency.'
  ],
  [
    'Explain a change of plan', 'Connect a problem, a choice and its result in one account.',
    'Combine a past event, a reason and an outcome. Siccome can introduce the reason at the beginning. A comma separates it from the main action.',
    'Siccome il treno era pieno,::because the train was full / abbiamo deciso::we decided / di prendere::to take / il prossimo.::the next one', 'Because the train was full, we decided to take the next one.',
    'Abbiamo deciso ___ aspettare.', 'di', 'We decided to wait.',
    '“Ho cambiato turno perché dovevo accompagnare mia sorella.” What was the reason?', 'The speaker needed to accompany their sister.', 'The new shift was shorter.', 'Their sister worked the same shift.', 'The clause introduced by perché gives the reason for changing shifts.'
  ],
  [
    'Build a longer narrative', 'Place an earlier past event inside a later past story.',
    'The trapassato prossimo uses imperfect avere or essere + participle. It marks an event already completed before another past point.',
    'Quando sono arrivata,::when I arrived (female speaker) / la lezione::the lesson / era già iniziata::had already started / da dieci minuti.::ten minutes earlier', 'When I arrived, the lesson had already been going for ten minutes.',
    'Non sono entrato perché ___ dimenticato il biglietto. (io, trapassato)', 'avevo', 'I did not go in because I had forgotten my ticket.',
    '“Quando Luca ha chiamato, avevo già scritto il messaggio.” What happened first?', 'The speaker wrote the message.', 'Luca called.', 'The speaker sent the message.', 'Avevo già scritto places the writing before the call. The text does not say it was sent.'
  ],
  [
    'Connect a cause and an effect', 'Explain the link between two events using different connectors.',
    'A causa di introduces a noun phrase. Poiché and siccome introduce clauses with a verb. Perciò introduces the consequence.',
    'Poiché mancava la corrente,::since there was no power / la biblioteca::the library / ha chiuso::closed / in anticipo.::early', 'Since there was a power cut, the library closed early.',
    'Il volo è stato cancellato a causa ___ nebbia. (di + la)', 'della', 'The flight was cancelled because of the fog.',
    '“Il ponte è chiuso. Perciò il bus cambia percorso.” Which is the effect?', 'The bus takes a different route.', 'The bridge is closed.', 'The bridge was repaired.', 'Perciò introduces what follows as a result of the closure.'
  ],
  [
    'Defend a choice', 'Support a preference and acknowledge one drawback.',
    'Introduce your preference with preferisco + noun or infinitive. Add a concrete reason and acknowledge a limitation with anche se + indicative for an actual fact.',
    'Preferisco il treno::I prefer the train / perché posso leggere,::because I can read / anche se::even though / costa di più.::it costs more', 'I prefer the train because I can read, even though it costs more.',
    '___ se è lontana, la biblioteca mi piace.', 'Anche', 'Even though it is far away, I like the library.',
    'Which sentence provides evidence for “La bici mi fa risparmiare”?', 'Da quando la uso, spendo meno per i biglietti.', 'La mia bici è blu.', 'Il negozio vende molte bici.', 'Spending less on tickets directly supports the claim about saving money.'
  ],
  [
    'Explain your intentions', 'Distinguish a plan, a hope and a fixed arrangement.',
    'Ho intenzione di expresses an intention. Spero di expresses a hope when the subject stays the same. Ho già prenotato signals a concrete step already taken.',
    'Ho intenzione di::I intend to / iscrivermi::enroll / al corso,::in the course / ma devo controllare gli orari.::but I need to check the times', 'I intend to enroll in the course, but I need to check the schedule.',
    'Spero ___ finire entro giugno.', 'di', 'I hope to finish by June.',
    'Which phrase gives the strongest evidence of a confirmed arrangement?', 'Ho già prenotato una stanza.', 'Forse cercherò una stanza.', 'Mi piacerebbe una stanza.', 'An existing booking is a completed action. The other options express uncertainty or desire.'
  ],
  [
    'Read a public announcement', 'Identify who a notice affects and what exception it allows.',
    'Look for scope words. Solo restricts, tutti includes, tranne marks an exception and dalle … alle gives the time window.',
    'La strada::the street / sarà chiusa::will be closed / a tutti i veicoli::to all vehicles / tranne quelli di soccorso.::except emergency vehicles', 'The street will be closed to all vehicles except emergency vehicles.',
    'Il centro apre tutti i giorni ___ il lunedì. (except)', 'tranne~eccetto~salvo', 'The center opens every day except Monday.',
    '“Accesso gratuito per i residenti fino al 30 aprile, su prenotazione.” What must a resident do?', 'Reserve a place to use the free offer.', 'Pay before 30 April.', 'Bring a visiting friend.', 'Su prenotazione means booking is required. The date limits the offer.'
  ],
  [
    'Follow an announcement', 'Extract a correction from a spoken transport update.',
    'Listen for the changed detail after anziché (instead of). Con un ritardo di + time gives the delay. Do not confuse a route number with a platform number.',
    'Il regionale::the regional train / parte dal binario sei::leaves from platform six / anziché::instead of / dal binario tre.::from platform three', 'The regional train leaves from platform six instead of platform three.',
    'Il treno arriverà con un ___ di dieci minuti.', 'ritardo', 'The train will arrive ten minutes late.',
    '“Il treno per Parma partirà alle 16:20 invece che alle 16:05.” How long is the delay?', 'Fifteen minutes', 'Five minutes', 'Twenty minutes', 'The new departure is 15 minutes after the original time.'
  ],
  [
    'Make a formal complaint', 'Describe a service problem and request a specific remedy.',
    'Name the purchase or service, state what happened, then request a solution. Chiedo il rimborso means I request a refund. Allego introduces an attachment.',
    'Chiedo::I request / il rimborso::the refund / del biglietto::of the ticket / perché la corsa è stata cancellata.::because the service was cancelled', 'I am requesting a ticket refund because the service was cancelled.',
    '___ la ricevuta alla presente email. (I attach)', 'Allego', 'I attach the receipt to this email.',
    'Which phrase requests a concrete solution for a damaged delivery?', 'Chiedo la sostituzione del prodotto.', 'Il prodotto è arrivato ieri.', 'Conosco il nome del negozio.', 'Sostituzione means replacement. The other statements give details without requesting a remedy.'
  ],
  [
    'Compare two accounts', 'Separate shared facts from differing opinions.',
    'Entrambi means both. Mentre can introduce a contrast, as can invece. Attribute each point to its speaker before deciding where they agree.',
    'Entrambi apprezzano::both appreciate / il nuovo orario,::the new schedule / ma solo Anna::but only Anna / lo considera flessibile.::considers it flexible', 'Both appreciate the new schedule, but only Anna considers it flexible.',
    'Luca preferisce il bus. Anna, ___, usa la bici. (in contrast)', 'invece', 'Luca prefers the bus. Anna, in contrast, uses her bike.',
    'Anna says “È caro ma utile”. Omar says “È caro e poco pratico”. What do they agree on?', 'The cost is high.', 'The service is useful.', 'The service is inconvenient.', 'Both use caro. Their opinions on usefulness differ.'
  ],
  [
    'Organize a paragraph', 'Write a topic sentence, supporting detail and conclusion.',
    'Use a first sentence to introduce a claim. Per esempio adds evidence. Per questi motivi can introduce a conclusion supported by the details already given.',
    'Il laboratorio mi aiuta::the lab helps me / a capire la teoria.::to understand theory / Per esempio,::for example / posso misurare la tensione.::I can measure voltage', 'The lab helps me understand theory. For example, I can measure voltage.',
    '___ esempio, controllo il risultato con una misura.', 'Per~Ad', 'For example, I check the result with a measurement.',
    'Which line best closes a paragraph about the advantages of group study?', 'Per questi motivi preferisco studiare in gruppo.', 'Domani il treno parte alle otto.', 'Il mio quaderno è nuovo.', 'The conclusion refers back to the reasons and returns to the original topic.'
  ],
  [
    'Negotiate a solution', 'Offer an alternative that meets a shared constraint.',
    'Che ne dici di + infinitive invites an opinion. Se per te va bene asks for agreement. When changing plans, repeat the new time or place to confirm it.',
    'Che ne dici di::how about / incontrarci::meeting each other / dopo il corso::after class / invece che prima?::rather than before', 'How about meeting after class instead of before?',
    'Se per te ___ bene, ci vediamo alle sei.', 'va', 'If that works for you, we can meet at six.',
    'Your friend says “Alle cinque lavoro ancora; finisco alle sei”. Which reply fits?', 'Allora possiamo vederci alle sei e mezza.', 'Perfetto, allora alle cinque.', 'Ieri alle quattro andava bene.', 'Half past six respects the stated work constraint.'
  ],
  [
    'Explain what a teacher wants', 'Decode formal commands and separate description from interpretation.',
    'Riassumi asks for main points. Confronta requires similarities or differences. Giustifica asks you to support a claim with evidence or reasoning.',
    'Confronta::compare / le due posizioni::the two positions / e giustifica::and justify / la tua scelta.::your choice', 'Compare the two positions and justify your choice.',
    '___ il testo in tre frasi. (summarize, tu)', 'Riassumi', 'Summarize the text in three sentences.',
    'A teacher asks “Evidenzia le cause del cambiamento”. What should your answer focus on?', 'The main reasons for the change', 'A translation of every word', 'Only the date of the change', 'Evidenzia asks you to bring out a point. Le cause specifies which points to identify.'
  ],
  [
    'Report another person’s words', 'Rephrase a simple statement and keep the speaker clear.',
    'With a present reporting verb, introduce a statement using che. Change the pronoun and verb person when the viewpoint changes.',
    'Elena dice::Elena says / che::that / ha bisogno::she needs / di più tempo.::more time', 'Elena says that she needs more time.',
    'Marco dice: “Abito qui”. Marco dice che ___ qui.', 'abita', 'Marco says, “I live here.” Marco says that he lives here.',
    'Luca says “Non posso venire”. Which reports his message accurately?', 'Luca dice che non può venire.', 'Luca dice che posso venire.', 'Luca dice che deve venire.', 'Luca remains the person unable to come. Può is third-person singular.'
  ],
  [
    'Read an article extract', 'Distinguish a main claim, evidence and a qualification.',
    'A number can support a claim without proving every possible explanation. Look for the main change, then read warnings introduced with tuttavia or resta da capire.',
    'Gli ingressi sono aumentati::visits have increased / dopo il cambio di orario.::after the schedule change / Tuttavia,::however / mancano dati sui motivi.::data on the reasons are missing', 'Visits increased after the schedule change. However, there is no data on the reasons.',
    'I dati ___ un aumento delle visite. (mostrare)', 'mostrano', 'The data show an increase in visits.',
    '“Le iscrizioni sono salite da 80 a 100; alcuni citano il prezzo più basso.” Which claim is supported?', 'Twenty more people enrolled.', 'Everyone enrolled because of the price.', 'The price fell by twenty euros.', 'The difference is twenty enrollments. Alcuni means some and does not establish everyone’s reason.'
  ],
  [
    'Prepare an oral account', 'Give a sequence, reaction and explanation in a short spoken answer.',
    'Connect your story with prima, poi and alla fine. Add a feeling and explain its cause. A listener should be able to identify what changed.',
    'All’inizio ero nervosa,::at first I was nervous (female speaker) / ma dopo la prima domanda::but after the first question / mi sono sentita::I felt / più sicura.::more confident', 'At first I was nervous, but after the first question I felt more confident.',
    'Ho superato la prova e mi sono ___ sollevato. (sentire, male speaker)', 'sentito', 'I passed the test and felt relieved.',
    'Which detail explains a change from nervousness to confidence?', 'Ho capito la domanda e ho trovato un esempio.', 'Il tavolo era quadrato.', 'Abito in Italia.', 'Understanding the question and finding an example explains the change in confidence.'
  ],
  [
    'Bring it all together', 'Summarize a change, propose an alternative and justify it.',
    'Identify the audience and purpose. Include the essential facts, connect your proposal to a reason, and end with a clear request. Check tense and register once before sending.',
    'Dato che la biblioteca chiude presto,::since the library closes early / propongo di studiare::I suggest studying / a scuola.::at school / Siete d’accordo?::do you all agree', 'Since the library closes early, I suggest studying at school. Do you agree?',
    'Propongo ___ spostare la riunione a venerdì.', 'di', 'I suggest moving the meeting to Friday.',
    'The task asks you to explain a problem, propose a solution and give a reason. Which reply covers all three?', 'L’aula è occupata. Usiamo la biblioteca perché è libera.', 'L’aula è occupata da stamattina.', 'Possiamo usare la biblioteca o il laboratorio.', 'The room is occupied, the library is the solution and its availability is the reason.'
  ]
];

export const lessons: Lesson[] = entries.map((entry, index) => {
  const [title, objective, rule, glossed, english, text, answers, meaning, question, gold, alt1, alt2, reason] = entry;
  const chunks = glossed.split(' / ').map(part => {
    const [it, en] = part.split('::');
    if (!it?.trim() || !en?.trim()) throw new Error('Invalid gloss in ' + title);
    return { it, en };
  });
  const choices = [gold, alt1, alt2];
  // Rotate the correct option among positions and keep the order stable on refresh.
  const offset = (index + 1) % choices.length;
  const sorted = [...choices.slice(offset), ...choices.slice(0, offset)];
  if (!text.includes('___') || new Set(sorted).size !== 3 || chunks.length < 3) throw new Error('Invalid practice in ' + title);
  return {
    day: index + 1, level: chapters[Math.floor(index / 15)].level, title, objective, rule,
    chunks, italian: chunks.map(chunk => chunk.it).join(' '), english,
    gap: { text, answers: answers.split('~'), meaning },
    check: { question, choices: sorted, correct: gold, reason }
  };
});
if (lessons.length !== 60) throw new Error('The course needs 60 daily lessons.');
