import type { Lang } from "@/lib/lang";

/**
 * Daily exercises on the Walk & Fitness page: gentle, no equipment (a chair
 * and a wall at most), kind to knees, fine for elders. The order goes from
 * sitting warm-ups to standing ones and ends with slow breathing.
 */

export type ExId = "neck" | "shoulders" | "ankles" | "legs" | "wallpush" | "sitstand" | "heels" | "breath";

export interface Exercise {
  id: ExId;
  /** seconds on the timer */
  secs: number;
  pose: "sit" | "stand";
}

export const EXERCISES: readonly Exercise[] = [
  { id: "neck", secs: 30, pose: "sit" },
  { id: "shoulders", secs: 30, pose: "sit" },
  { id: "ankles", secs: 40, pose: "sit" },
  { id: "legs", secs: 45, pose: "sit" },
  { id: "wallpush", secs: 40, pose: "stand" },
  { id: "sitstand", secs: 45, pose: "sit" },
  { id: "heels", secs: 40, pose: "stand" },
  { id: "breath", secs: 45, pose: "sit" },
];

interface ExWords {
  name: string;
  how: string;
  count: string;
}

export interface FitnessText {
  title: string;
  line: string;
  safetyTitle: string;
  safety: string;
  startAll: string;
  about: (duration: string) => string;
  today: (n: number, of: number) => string;
  allDone: string;
  streak: (n: number) => string;
  ready: string;
  rest: string;
  nextUp: string;
  step: (i: number, n: number) => string;
  seconds: string;
  pause: string;
  resume: string;
  next: string;
  done: string;
  stop: string;
  start: string;
  doneTick: string;
  sit: string;
  stand: string;
  sound: string;
  on: string;
  off: string;
  finishedAll: string;
  finishedOne: (name: string) => string;
  kept: string;
  timer: string;
  secsCount: (s: number, count: string) => string;
  list: string;
  ex: Record<ExId, ExWords>;
}

/** "n days in a row" in Arabic: 1 and 2 as words, 3-10 أيام, 11-99 يومًا, else يوم. */
const arDays = (n: number) => {
  const r = n % 100;
  return n === 1 ? "يوم واحد" : n === 2 ? "يومان" : r >= 3 && r <= 10 ? `${n} أيام` : r >= 11 ? `${n} يومًا` : `${n} يوم`;
};

export const FITNESS: Record<Lang, FitnessText> = {
  en: {
    title: "Daily exercises",
    line: "Eight gentle exercises with no equipment, only a chair and a wall. Kind to knees and fine for elders.",
    safetyTitle: "Safety first",
    safety:
      "Go slowly and only as far as is comfortable. Stop if there is pain, dizziness or breathlessness. If you have heart trouble, had an operation recently or are pregnant, ask your doctor first.",
    startAll: "Start the routine",
    about: (d) => `about ${d}`,
    today: (n, of) => `Today: ${n} of ${of} done`,
    allDone: "All done today. Well done!",
    streak: (n) => (n === 1 ? "1 day in a row" : `${n} days in a row`),
    ready: "Get ready",
    rest: "Rest",
    nextUp: "Next:",
    step: (i, n) => `${i} of ${n}`,
    seconds: "seconds",
    pause: "Pause",
    resume: "Resume",
    next: "Next",
    done: "Done",
    stop: "Stop",
    start: "Start",
    doneTick: "Done today",
    sit: "Sitting",
    stand: "Standing",
    sound: "Beep and buzz",
    on: "On",
    off: "Off",
    finishedAll: "Routine done. Well done! Drink some water and rest a little.",
    finishedOne: (name) => `${name}: done.`,
    kept: "What you do here stays on this phone.",
    timer: "Exercise timer",
    secsCount: (s, c) => `${s} seconds · ${c}`,
    list: "The exercises",
    ex: {
      neck: { name: "Neck turns", how: "Sit tall. Slowly turn your head to look over one shoulder, back to the middle, then the other side. Do not roll the head back.", count: "5 each side" },
      shoulders: { name: "Shoulder rolls", how: "Lift your shoulders up towards your ears, then roll them back and down, slowly. Breathe out as they drop.", count: "10 times" },
      ankles: { name: "Ankle circles", how: "Sitting, lift one foot a little off the floor and draw slow circles with your toes, 5 each way. Then the other foot.", count: "5 each way, each foot" },
      legs: { name: "Leg straightening", how: "Sit back in the chair. Slowly straighten one knee until the leg is out in front, hold for 3, then lower. A strong thigh helps the knee.", count: "5 each leg" },
      wallpush: { name: "Wall push-ups", how: "Stand an arm's length from a wall, hands flat on it at shoulder height. Bend your elbows to bring your chest near the wall, then push back.", count: "10 times" },
      sitstand: { name: "Sit to stand", how: "From a firm chair (no wheels), feet flat, lean forward and stand up, then sit down slowly. Use the armrests or your hands on your knees if you need.", count: "5 to 10 times" },
      heels: { name: "Heel raises", how: "Stand behind a chair and hold its back. Rise slowly onto your toes, then lower your heels slowly.", count: "10 times" },
      breath: { name: "Deep breathing", how: "Sit easy with one hand on your belly. Breathe in slowly through the nose for 4, and out through the mouth for 6.", count: "5 slow breaths" },
    },
  },
  hn: {
    title: "Roz ki kasrat",
    line: "Bina saaman ki aath halki kasrat; bas ek kursi aur ek deewar. Ghutnon par halki, buzurgon ke liye bhi theek.",
    safetyTitle: "Pehle hifazat",
    safety:
      "Dheere kijiye, jitna aaram se ho utna hi. Dard, chakkar ya saans phoolne lage to ruk jaiye. Dil ki bimari ho, haal mein operation hua ho ya pregnancy ho to pehle doctor se poochhiye.",
    startAll: "Kasrat shuru kariye",
    about: (d) => `lagbhag ${d}`,
    today: (n, of) => `Aaj: ${of} mein se ${n} ho gayi`,
    allDone: "Aaj ki kasrat poori. Shabaash!",
    streak: (n) => `${n} din lagaataar`,
    ready: "Taiyaar ho jaiye",
    rest: "Aaram",
    nextUp: "Agli:",
    step: (i, n) => `${n} mein se ${i}`,
    seconds: "second",
    pause: "Ruko",
    resume: "Phir chalao",
    next: "Agli",
    done: "Ho gaya",
    stop: "Band karo",
    start: "Shuru",
    doneTick: "Aaj ho gayi",
    sit: "Baith kar",
    stand: "Khade ho kar",
    sound: "Awaaz aur vibration",
    on: "On",
    off: "Off",
    finishedAll: "Kasrat poori. Shabaash! Thoda paani pijiye aur aaram kijiye.",
    finishedOne: (name) => `${name}: ho gayi.`,
    kept: "Jo aap yahan karte hain, woh isi phone mein rehta hai.",
    timer: "Kasrat ka timer",
    secsCount: (s, c) => `${s} second · ${c}`,
    list: "Kasratein",
    ex: {
      neck: { name: "Gardan ghumana", how: "Seedhe baithiye. Dheere se sar ghuma kar ek kandhe ki taraf dekhiye, beech mein laaiye, phir doosri taraf. Sar peechhe mat ghumaiye.", count: "Har taraf 5 baar" },
      shoulders: { name: "Kandhe ghumana", how: "Kandhe kaan ki taraf uthaiye, phir dheere se peechhe aur neeche ghumaiye. Neeche aate waqt saans chhodiye.", count: "10 baar" },
      ankles: { name: "Takhne ghumana", how: "Baithe baithe ek pair zameen se thoda uthaiye aur ungliyon se dheere gol ghumaiye, har taraf 5 baar. Phir doosra pair.", count: "Har pair, har taraf 5 baar" },
      legs: { name: "Pair seedha karna", how: "Kursi par peechhe tik kar baithiye. Ek ghutna dheere se seedha kijiye, 3 tak rokiye, phir neeche. Mazboot jaangh ghutne ko sahara deti hai.", count: "Har pair 5 baar" },
      wallpush: { name: "Deewar push-up", how: "Deewar se ek haath door khade hoiye, hatheliyan kandhe ki oonchai par deewar par. Kohni mod kar seena deewar ke paas laaiye, phir wapas dhakeliye.", count: "10 baar" },
      sitstand: { name: "Baith kar khade hona", how: "Mazboot kursi par (pahiye wali nahin), pair zameen par. Aage jhuk kar khade hoiye, phir dheere se baithiye. Zaroorat ho to haththe ya ghutnon par haath ka sahara lijiye.", count: "5 se 10 baar" },
      heels: { name: "Panjon par uthna", how: "Kursi ke peechhe khade ho kar uski peeth pakadiye. Dheere se panjon par uthiye, phir dheere se aedi neeche laaiye.", count: "10 baar" },
      breath: { name: "Gehri saans", how: "Aaram se baithiye, ek haath pet par. Naak se 4 tak dheere saans lijiye, munh se 6 tak chhodiye.", count: "5 dheemi saansein" },
    },
  },
  hi: {
    title: "रोज़ की कसरत",
    line: "बिना सामान की आठ हल्की कसरतें; बस एक कुर्सी और एक दीवार। घुटनों पर हल्की, बुज़ुर्गों के लिए भी ठीक।",
    safetyTitle: "पहले सुरक्षा",
    safety:
      "धीरे कीजिए, जितना आराम से हो उतना ही। दर्द, चक्कर या साँस फूलने लगे तो रुक जाइए। दिल की बीमारी हो, हाल में ऑपरेशन हुआ हो या गर्भावस्था हो तो पहले डॉक्टर से पूछिए।",
    startAll: "कसरत शुरू कीजिए",
    about: (d) => `लगभग ${d}`,
    today: (n, of) => `आज: ${of} में से ${n} हो गईं`,
    allDone: "आज की कसरत पूरी। शाबाश!",
    streak: (n) => `लगातार ${n} दिन`,
    ready: "तैयार हो जाइए",
    rest: "आराम",
    nextUp: "अगली:",
    step: (i, n) => `${n} में से ${i}`,
    seconds: "सेकंड",
    pause: "रोकिए",
    resume: "फिर चलाइए",
    next: "अगली",
    done: "हो गया",
    stop: "बंद कीजिए",
    start: "शुरू",
    doneTick: "आज हो गई",
    sit: "बैठकर",
    stand: "खड़े होकर",
    sound: "आवाज़ और वाइब्रेशन",
    on: "चालू",
    off: "बंद",
    finishedAll: "कसरत पूरी। शाबाश! थोड़ा पानी पीजिए और आराम कीजिए।",
    finishedOne: (name) => `${name}: हो गई।`,
    kept: "जो आप यहाँ करते हैं, वह इसी फ़ोन में रहता है।",
    timer: "कसरत का टाइमर",
    secsCount: (s, c) => `${s} सेकंड · ${c}`,
    list: "कसरतें",
    ex: {
      neck: { name: "गर्दन घुमाना", how: "सीधे बैठिए। धीरे से सिर घुमाकर एक कंधे की ओर देखिए, बीच में लाइए, फिर दूसरी ओर। सिर पीछे मत घुमाइए।", count: "हर ओर 5 बार" },
      shoulders: { name: "कंधे घुमाना", how: "कंधे कान की ओर उठाइए, फिर धीरे से पीछे और नीचे घुमाइए। नीचे आते समय साँस छोड़िए।", count: "10 बार" },
      ankles: { name: "टखने घुमाना", how: "बैठे-बैठे एक पैर ज़मीन से थोड़ा उठाइए और उँगलियों से धीरे-धीरे गोल घुमाइए, हर ओर 5 बार। फिर दूसरा पैर।", count: "हर पैर, हर ओर 5 बार" },
      legs: { name: "पैर सीधा करना", how: "कुर्सी पर पीछे टिककर बैठिए। एक घुटना धीरे से सीधा कीजिए, 3 तक रोकिए, फिर नीचे। मज़बूत जाँघ घुटने को सहारा देती है।", count: "हर पैर 5 बार" },
      wallpush: { name: "दीवार पुश-अप", how: "दीवार से एक हाथ दूर खड़े होइए, हथेलियाँ कंधे की ऊँचाई पर दीवार पर। कोहनी मोड़कर छाती दीवार के पास लाइए, फिर वापस धकेलिए।", count: "10 बार" },
      sitstand: { name: "बैठकर खड़े होना", how: "मज़बूत कुर्सी पर (पहियों वाली नहीं), पैर ज़मीन पर। आगे झुककर खड़े होइए, फिर धीरे से बैठिए। ज़रूरत हो तो हत्थे या घुटनों पर हाथ का सहारा लीजिए।", count: "5 से 10 बार" },
      heels: { name: "पंजों पर उठना", how: "कुर्सी के पीछे खड़े होकर उसकी पीठ पकड़िए। धीरे से पंजों पर उठिए, फिर धीरे से एड़ी नीचे लाइए।", count: "10 बार" },
      breath: { name: "गहरी साँस", how: "आराम से बैठिए, एक हाथ पेट पर। नाक से 4 तक धीरे साँस लीजिए, मुँह से 6 तक छोड़िए।", count: "5 धीमी साँसें" },
    },
  },
  mr: {
    title: "रोजचा व्यायाम",
    line: "साहित्याशिवाय आठ हलके व्यायाम; फक्त एक खुर्ची आणि एक भिंत. गुडघ्यांना सोपे, ज्येष्ठांसाठीही योग्य.",
    safetyTitle: "आधी सुरक्षितता",
    safety:
      "हळू करा, जेवढे आरामात जमेल तेवढेच. दुखणे, चक्कर किंवा धाप लागली तर थांबा. हृदयाचा त्रास असेल, नुकतीच शस्त्रक्रिया झाली असेल किंवा गरोदर असाल तर आधी डॉक्टरांना विचारा.",
    startAll: "व्यायाम सुरू करा",
    about: (d) => `सुमारे ${d}`,
    today: (n, of) => `आज: ${of} पैकी ${n} झाले`,
    allDone: "आजचा व्यायाम पूर्ण. शाब्बास!",
    streak: (n) => `सलग ${n} दिवस`,
    ready: "तयार व्हा",
    rest: "विश्रांती",
    nextUp: "पुढचा:",
    step: (i, n) => `${n} पैकी ${i}`,
    seconds: "सेकंद",
    pause: "थांबवा",
    resume: "पुन्हा सुरू",
    next: "पुढचा",
    done: "झाले",
    stop: "बंद करा",
    start: "सुरू",
    doneTick: "आज झाले",
    sit: "बसून",
    stand: "उभे राहून",
    sound: "आवाज आणि व्हायब्रेशन",
    on: "चालू",
    off: "बंद",
    finishedAll: "व्यायाम पूर्ण. शाब्बास! थोडे पाणी प्या आणि विश्रांती घ्या.",
    finishedOne: (name) => `${name}: झाले.`,
    kept: "तुम्ही इथे जे करता ते याच फोनमध्ये राहते.",
    timer: "व्यायामाचा टायमर",
    secsCount: (s, c) => `${s} सेकंद · ${c}`,
    list: "व्यायाम",
    ex: {
      neck: { name: "मान वळवणे", how: "ताठ बसा. हळूच डोके वळवून एका खांद्याकडे पाहा, मध्ये आणा, मग दुसऱ्या बाजूला. डोके मागे फिरवू नका.", count: "प्रत्येक बाजूला 5 वेळा" },
      shoulders: { name: "खांदे फिरवणे", how: "खांदे कानाकडे उचला, मग हळूच मागे आणि खाली फिरवा. खाली येताना श्वास सोडा.", count: "10 वेळा" },
      ankles: { name: "घोटे फिरवणे", how: "बसल्या बसल्या एक पाय जमिनीपासून थोडा उचला आणि बोटांनी हळूहळू गोल फिरवा, प्रत्येक दिशेने 5 वेळा. मग दुसरा पाय.", count: "प्रत्येक पाय, प्रत्येक दिशेने 5 वेळा" },
      legs: { name: "पाय सरळ करणे", how: "खुर्चीत मागे टेकून बसा. एक गुडघा हळूच सरळ करा, 3 पर्यंत थांबा, मग खाली. मजबूत मांडी गुडघ्याला आधार देते.", count: "प्रत्येक पाय 5 वेळा" },
      wallpush: { name: "भिंत पुश-अप", how: "भिंतीपासून एक हात अंतरावर उभे राहा, तळवे खांद्याच्या उंचीवर भिंतीवर. कोपर वाकवून छाती भिंतीजवळ आणा, मग परत ढकला.", count: "10 वेळा" },
      sitstand: { name: "बसून उभे राहणे", how: "मजबूत खुर्चीवर (चाकांची नको), पाय जमिनीवर. पुढे वाकून उभे राहा, मग हळूच बसा. गरज असल्यास खुर्चीच्या हातांचा किंवा गुडघ्यांवर हातांचा आधार घ्या.", count: "5 ते 10 वेळा" },
      heels: { name: "चवड्यांवर उभे राहणे", how: "खुर्चीच्या मागे उभे राहून तिची पाठ धरा. हळूच चवड्यांवर उठा, मग हळूच टाच खाली आणा.", count: "10 वेळा" },
      breath: { name: "दीर्घ श्वास", how: "आरामात बसा, एक हात पोटावर. नाकाने 4 पर्यंत हळू श्वास घ्या, तोंडाने 6 पर्यंत सोडा.", count: "5 सावकाश श्वास" },
    },
  },
  ur: {
    title: "روز کی ورزش",
    line: "بغیر سامان کی آٹھ ہلکی ورزشیں؛ بس ایک کرسی اور ایک دیوار۔ گھٹنوں پر ہلکی، بزرگوں کے لیے بھی ٹھیک۔",
    safetyTitle: "پہلے حفاظت",
    safety:
      "آہستہ کیجیے، جتنا آرام سے ہو اتنا ہی۔ درد، چکر یا سانس پھولنے لگے تو رک جائیے۔ دل کی بیماری ہو، حال میں آپریشن ہوا ہو یا حمل ہو تو پہلے ڈاکٹر سے پوچھیے۔",
    startAll: "ورزش شروع کیجیے",
    about: (d) => `تقریباً ${d}`,
    today: (n, of) => `آج: ${of} میں سے ${n} ہو گئیں`,
    allDone: "آج کی ورزش پوری۔ شاباش!",
    streak: (n) => `مسلسل ${n} دن`,
    ready: "تیار ہو جائیے",
    rest: "آرام",
    nextUp: "اگلی:",
    step: (i, n) => `${n} میں سے ${i}`,
    seconds: "سیکنڈ",
    pause: "روکیے",
    resume: "پھر چلائیے",
    next: "اگلی",
    done: "ہو گیا",
    stop: "بند کیجیے",
    start: "شروع",
    doneTick: "آج ہو گئی",
    sit: "بیٹھ کر",
    stand: "کھڑے ہو کر",
    sound: "آواز اور وائبریشن",
    on: "آن",
    off: "بند",
    finishedAll: "ورزش پوری۔ شاباش! تھوڑا پانی پیجیے اور آرام کیجیے۔",
    finishedOne: (name) => `${name}: ہو گئی۔`,
    kept: "جو آپ یہاں کرتے ہیں، وہ اسی فون میں رہتا ہے۔",
    timer: "ورزش کا ٹائمر",
    secsCount: (s, c) => `${s} سیکنڈ · ${c}`,
    list: "ورزشیں",
    ex: {
      neck: { name: "گردن گھمانا", how: "سیدھے بیٹھیے۔ آہستہ سے سر گھما کر ایک کندھے کی طرف دیکھیے، بیچ میں لائیے، پھر دوسری طرف۔ سر پیچھے مت گھمائیے۔", count: "ہر طرف 5 بار" },
      shoulders: { name: "کندھے گھمانا", how: "کندھے کان کی طرف اٹھائیے، پھر آہستہ سے پیچھے اور نیچے گھمائیے۔ نیچے آتے وقت سانس چھوڑیے۔", count: "10 بار" },
      ankles: { name: "ٹخنے گھمانا", how: "بیٹھے بیٹھے ایک پاؤں زمین سے تھوڑا اٹھائیے اور انگلیوں سے آہستہ آہستہ گول گھمائیے، ہر طرف 5 بار۔ پھر دوسرا پاؤں۔", count: "ہر پاؤں، ہر طرف 5 بار" },
      legs: { name: "ٹانگ سیدھی کرنا", how: "کرسی پر پیچھے ٹیک لگا کر بیٹھیے۔ ایک گھٹنا آہستہ سے سیدھا کیجیے، 3 تک روکیے، پھر نیچے۔ مضبوط ران گھٹنے کو سہارا دیتی ہے۔", count: "ہر ٹانگ 5 بار" },
      wallpush: { name: "دیوار پُش اپ", how: "دیوار سے ایک ہاتھ دور کھڑے ہوئیے، ہتھیلیاں کندھے کی اونچائی پر دیوار پر۔ کہنیاں موڑ کر سینہ دیوار کے پاس لائیے، پھر واپس دھکیلیے۔", count: "10 بار" },
      sitstand: { name: "بیٹھ کر کھڑے ہونا", how: "مضبوط کرسی پر (پہیوں والی نہیں)، پاؤں زمین پر۔ آگے جھک کر کھڑے ہوئیے، پھر آہستہ سے بیٹھیے۔ ضرورت ہو تو کرسی کے ہتھے یا گھٹنوں پر ہاتھ کا سہارا لیجیے۔", count: "5 سے 10 بار" },
      heels: { name: "پنجوں پر اٹھنا", how: "کرسی کے پیچھے کھڑے ہو کر اس کی پشت پکڑیے۔ آہستہ سے پنجوں پر اٹھیے، پھر آہستہ سے ایڑیاں نیچے لائیے۔", count: "10 بار" },
      breath: { name: "گہری سانس", how: "آرام سے بیٹھیے، ایک ہاتھ پیٹ پر۔ ناک سے 4 تک آہستہ سانس لیجیے، منہ سے 6 تک چھوڑیے۔", count: "5 آہستہ سانسیں" },
    },
  },
  ar: {
    title: "تمارين يومية",
    line: "ثمانية تمارين خفيفة بلا أدوات؛ فقط كرسي وجدار. لطيفة على الركبتين ومناسبة لكبار السن.",
    safetyTitle: "السلامة أولًا",
    safety:
      "تحرّك ببطء وبالقدر المريح فقط. توقف إذا شعرت بألم أو دوخة أو ضيق في التنفس. إذا كان عندك مرض في القلب، أو أُجريت لك عملية حديثًا، أو في حالة الحمل، فاسأل طبيبك أولًا.",
    startAll: "ابدأ التمارين",
    about: (d) => `حوالي ${d}`,
    today: (n, of) => `اليوم: تم ${n} من ${of}`,
    allDone: "انتهت تمارين اليوم. أحسنت!",
    streak: (n) => `${arDays(n)} على التوالي`,
    ready: "استعد",
    rest: "استراحة",
    nextUp: "التالي:",
    step: (i, n) => `${i} من ${n}`,
    seconds: "ثانية",
    pause: "إيقاف مؤقت",
    resume: "متابعة",
    next: "التالي",
    done: "تم",
    stop: "إيقاف",
    start: "ابدأ",
    doneTick: "تم اليوم",
    sit: "جلوسًا",
    stand: "وقوفًا",
    sound: "صوت واهتزاز",
    on: "تشغيل",
    off: "إيقاف",
    finishedAll: "انتهت التمارين. أحسنت! اشرب قليلًا من الماء واسترح قليلًا.",
    finishedOne: (name) => `${name}: تم.`,
    kept: "ما تفعله هنا يبقى على هذا الهاتف.",
    timer: "مؤقّت التمارين",
    secsCount: (s, c) => `${s} ثانية · ${c}`,
    list: "التمارين",
    ex: {
      neck: { name: "تدوير الرقبة", how: "اجلس مستقيمًا. أدِر رأسك ببطء لتنظر فوق أحد كتفيك، ثم عُد إلى المنتصف، ثم إلى الجهة الأخرى. لا تُدِر رأسك إلى الخلف.", count: "5 مرات لكل جهة" },
      shoulders: { name: "تدوير الكتفين", how: "ارفع كتفيك نحو أذنيك، ثم أدِرهما إلى الخلف وإلى الأسفل، ببطء. أخرِج النفَس وهما ينزلان.", count: "10 مرات" },
      ankles: { name: "تدوير الكاحلين", how: "وأنت جالس، ارفع قدمًا قليلًا عن الأرض وارسم دوائر بطيئة بأصابع قدمك، 5 في كل اتجاه. ثم القدم الأخرى.", count: "5 في كل اتجاه، لكل قدم" },
      legs: { name: "فرد الساق", how: "اجلس مستندًا إلى ظهر الكرسي. افرد ركبة واحدة ببطء حتى تمتد الساق أمامك، اثبت حتى 3، ثم أنزلها. الفخذ القوي يساعد الركبة.", count: "5 مرات لكل ساق" },
      wallpush: { name: "الضغط على الجدار", how: "قف على بُعد ذراع من الجدار، وكفّاك عليه بارتفاع الكتفين. اثنِ مرفقيك لتقرّب صدرك من الجدار، ثم ادفع للخلف.", count: "10 مرات" },
      sitstand: { name: "من الجلوس إلى الوقوف", how: "على كرسي ثابت (بلا عجلات)، والقدمان على الأرض، مِل إلى الأمام وقف، ثم اجلس ببطء. استعن بمسندي الذراعين أو بيديك على ركبتيك إذا احتجت.", count: "من 5 إلى 10 مرات" },
      heels: { name: "رفع الكعبين", how: "قف خلف كرسي وأمسك ظهره. ارتفع ببطء على أصابع قدميك، ثم أنزل كعبيك ببطء.", count: "10 مرات" },
      breath: { name: "التنفس العميق", how: "اجلس براحة ويدك على بطنك. استنشق ببطء من الأنف حتى 4، وأخرِج النفَس من الفم حتى 6.", count: "5 أنفاس بطيئة" },
    },
  },
};
