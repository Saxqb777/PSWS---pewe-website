/** The meeting page's words: Hinglish first, as the society writes, and English. */
export type MeetLang = "hn" | "en";
type A = "in" | "online" | "maybe" | "no";
type M = "varcha" | "madhla" | "sheri" | "bahar";

export interface MeetWords {
  langName: string;
  india: string;
  map: string;
  mapLine: string;
  countLabel: string;
  days: string;
  hours: string;
  mins: string;
  running: string;
  over: string;
  passLabel: string;
  passEmpty: string;
  stamp: Record<A, string>;
  people: (n: number) => string;
  askTitle: string;
  askLine: string;
  answers: Record<A, { label: string; line: string; icon: string }>;
  name: string;
  namePh: string;
  phone: string;
  phonePh: string;
  phoneNote: string;
  phoneBad: string;
  cc: string;
  ccTop: string;
  ccAll: string;
  mohalla: string;
  mohallas: Record<M, string>;
  howMany: string;
  howManyLine: string;
  fewer: string;
  more: string;
  send: string;
  sending: string;
  change: string;
  saved: string;
  errors: { bad: string; phone: string; slow: string; closed: string };
  onlineTitle: string;
  onlineLine: string;
  onlineJoin: string;
  onlineWait: string;
  whoTitle: string;
  whoLine: string;
  tiles: Record<A, string>;
  stage: string;
  seats: (filled: number, total: number) => string;
  byMohalla: string;
  latest: string;
  groups: Record<A, string>;
  nobody: string;
  you: string;
  agenda: string;
  agendaLine: string;
  appeal: string;
  calendar: string;
  calGoogle: string;
  calFile: string;
  share: string;
  shareText: (title: string, when: string) => string;
  copy: string;
  copied: string;
  foot: string;
  host: {
    title: string;
    noKey: string;
    badKey: string;
    loading: string;
    onlineLabel: string;
    onlinePh: string;
    onlineSave: string;
    onlineClear: string;
    onlineSaved: string;
    onlineBad: string;
    list: string;
    remove: string;
    removeAsk: (name: string) => string;
    noPhone: string;
    call: string;
    whatsapp: string;
    copyList: string;
    copiedList: string;
    open: string;
  };
}

export const MEET_WORDS: Record<MeetLang, MeetWords> = {
  hn: {
    langName: "Hinglish",
    india: "India time",
    map: "Raasta",
    mapLine: "Google Maps par kholo",
    countLabel: "Meeting mein baaki",
    days: "din",
    hours: "ghante",
    mins: "minute",
    running: "Meeting abhi chal rahi hai",
    over: "Meeting ho chuki hai. Shirkat ka shukriya.",
    passLabel: "Meeting pass",
    passEmpty: "Neeche jawab dein, aapka naam yahan chhap jayega",
    stamp: { in: "Aa rahe hain", online: "Online", maybe: "Shayad", no: "Nahi aa payenge" },
    people: (n) => (n === 1 ? "1 shakhs" : `${n} log`),
    askTitle: "Kya aap aa rahe hain?",
    askLine: "Ek tap mein bataiye. Baad mein jawab badal bhi sakte hain.",
    answers: {
      in: { label: "Haan, aa raha hoon", line: "Meeting mein khud aaunga", icon: "✋" },
      online: { label: "Online judunga", line: "Phone ya laptop se", icon: "📱" },
      maybe: { label: "Shayad", line: "Abhi pakka nahi", icon: "🤔" },
      no: { label: "Nahi aa paunga", line: "Is baar mushkil hai", icon: "🙏" },
    },
    name: "Aapka naam",
    namePh: "Apna poora naam likhein",
    phone: "Mobile number",
    phonePh: "Apna mobile number",
    phoneNote: "Number sirf organiser dekh sakte hain. Page par kisi ko nahi dikhega.",
    phoneBad: "Mobile number sahi nahi lag raha. Country code chunein, phir poora number likhein.",
    cc: "Country code",
    ccTop: "Zyada tar",
    ccAll: "Sab desh",
    mohalla: "Aapka mohalla",
    mohallas: { varcha: "Varcha Mohalla", madhla: "Madhla Mohalla", sheri: "Sheri Mohalla", bahar: "Bahar se" },
    howMany: "Kitne log?",
    howManyLine: "Aapko mila kar",
    fewer: "Ek kam",
    more: "Ek zyada",
    send: "Mera jawab bhejo",
    sending: "Bhej rahe hain…",
    change: "Jawab badlo",
    saved: "Shukriya! Aapka jawab list mein aa gaya.",
    errors: {
      bad: "Naam likhein aur apna mohalla chunein.",
      phone: "Mobile number sahi nahi lag raha. Country code chunein, phir poora number likhein.",
      slow: "Is connection se bahut jawab aa chuke hain. Thodi der baad koshish karein.",
      closed: "Meeting ho chuki hai, ab jawab band hain.",
    },
    onlineTitle: "Online judna hai?",
    onlineLine: "Meeting zyada tar khud aakar hai, lekin jo bahar hain woh online jud sakte hain.",
    onlineJoin: "Online meeting join karo",
    onlineWait: "Online link meeting se pehle yahan aa jayega. Meeting ke din yeh page dobara kholein.",
    whoTitle: "Kaun kaun aa raha hai",
    whoLine: "Jaise hi koi jawab deta hai, yahan dikh jata hai.",
    tiles: { in: "log aa rahe hain", online: "online", maybe: "shayad", no: "nahi aa payenge" },
    stage: "Manch",
    seats: (f, t) => `${t} kursiyan · ${f} bhar gayi`,
    byMohalla: "Mohalle ke hisaab se (aane wale)",
    latest: "Abhi abhi",
    groups: { in: "Aa rahe hain", online: "Online judenge", maybe: "Shayad", no: "Nahi aa payenge" },
    nobody: "Abhi tak koi jawab nahi. Sabse pehle aap!",
    you: "aap",
    agenda: "Meeting ka Agenda",
    agendaLine: "In 6 baaton par baat hogi",
    appeal: "Tamam Members Se Guzarish",
    calendar: "Calendar mein yaad rakho",
    calGoogle: "Google Calendar",
    calFile: "iPhone / doosra calendar",
    share: "WhatsApp par bhejo",
    shareText: (t, w) => `${t}\n${w}\nAap aa rahe hain? Yahan ek tap mein bataiye:`,
    copy: "Link copy karo",
    copied: "Link copy ho gaya",
    foot: "Yeh page sirf link se khulta hai. Google par nahi dikhta.",
    host: {
      title: "Organiser ka page",
      noKey: "Yeh page organiser ke apne link se hi khulta hai.",
      badKey: "Yeh link sahi nahi hai.",
      loading: "Khul raha hai…",
      onlineLabel: "Online meeting ka link (Google Meet, Zoom ya Teams)",
      onlinePh: "https://meet.google.com/…",
      onlineSave: "Link lagao",
      onlineClear: "Link hatao",
      onlineSaved: "Ho gaya. Sab ko page par dikh raha hai.",
      onlineBad: "Sirf Google Meet, Zoom ya Teams ka https link chalega.",
      list: "Saare jawab",
      remove: "Hatao",
      removeAsk: (n) => `"${n}" ka jawab hata dein?`,
      noPhone: "Number nahi diya",
      call: "Call",
      whatsapp: "WhatsApp",
      copyList: "WhatsApp ke liye list copy karo",
      copiedList: "List copy ho gayi",
      open: "Meeting ka page kholo",
    },
  },
  en: {
    langName: "English",
    india: "India time",
    map: "Directions",
    mapLine: "Open in Google Maps",
    countLabel: "Meeting starts in",
    days: "days",
    hours: "hours",
    mins: "min",
    running: "The meeting is on now",
    over: "The meeting is over. Thank you for coming.",
    passLabel: "Meeting pass",
    passEmpty: "Answer below and your name is printed here",
    stamp: { in: "Coming", online: "Online", maybe: "Maybe", no: "Can't come" },
    people: (n) => (n === 1 ? "1 person" : `${n} people`),
    askTitle: "Are you coming?",
    askLine: "One tap to answer. You can change it later.",
    answers: {
      in: { label: "Yes, I'm coming", line: "In person, at the venue", icon: "✋" },
      online: { label: "I'll join online", line: "From a phone or laptop", icon: "📱" },
      maybe: { label: "Maybe", line: "Not sure yet", icon: "🤔" },
      no: { label: "Can't come", line: "Not this time", icon: "🙏" },
    },
    name: "Your name",
    namePh: "Your full name",
    phone: "Mobile number",
    phonePh: "Your mobile number",
    phoneNote: "Only the organiser sees your number. It never shows on the page.",
    phoneBad: "That mobile number doesn’t look right. Choose the country code, then type the full number.",
    cc: "Country code",
    ccTop: "Most used",
    ccAll: "All countries",
    mohalla: "Your mohalla",
    mohallas: { varcha: "Varcha Mohalla", madhla: "Madhla Mohalla", sheri: "Sheri Mohalla", bahar: "From outside" },
    howMany: "How many people?",
    howManyLine: "Including you",
    fewer: "One fewer",
    more: "One more",
    send: "Send my answer",
    sending: "Sending…",
    change: "Change my answer",
    saved: "Thank you! Your answer is on the list.",
    errors: {
      bad: "Write your name and choose your mohalla.",
      phone: "That mobile number doesn’t look right. Choose the country code, then type the full number.",
      slow: "Too many answers from this connection. Please try again a little later.",
      closed: "The meeting is over; answers are closed.",
    },
    onlineTitle: "Joining online?",
    onlineLine: "The meeting is mainly in person, but members who are away can join online.",
    onlineJoin: "Join the online meeting",
    onlineWait: "The online link will appear here before the meeting. Open this page again on the day.",
    whoTitle: "Who is coming",
    whoLine: "Every answer shows up here as soon as it is sent.",
    tiles: { in: "people coming", online: "online", maybe: "maybe", no: "can't come" },
    stage: "Stage",
    seats: (f, t) => `${t} seats · ${f} filled`,
    byMohalla: "By mohalla (coming in person)",
    latest: "Just now",
    groups: { in: "Coming", online: "Joining online", maybe: "Maybe", no: "Can't come" },
    nobody: "No answers yet. Be the first!",
    you: "you",
    agenda: "Agenda",
    agendaLine: "The 6 points for the meeting",
    appeal: "A request to all members",
    calendar: "Add to your calendar",
    calGoogle: "Google Calendar",
    calFile: "iPhone / other calendar",
    share: "Share on WhatsApp",
    shareText: (t, w) => `${t}\n${w}\nAre you coming? Answer with one tap here:`,
    copy: "Copy the link",
    copied: "Link copied",
    foot: "This page opens only by its link. It is not on Google.",
    host: {
      title: "Organiser's page",
      noKey: "This page opens only from the organiser's own link.",
      badKey: "This link is not right.",
      loading: "Opening…",
      onlineLabel: "Online meeting link (Google Meet, Zoom or Teams)",
      onlinePh: "https://meet.google.com/…",
      onlineSave: "Put the link up",
      onlineClear: "Take the link down",
      onlineSaved: "Done. Everyone sees it on the page now.",
      onlineBad: "Only a Google Meet, Zoom or Teams https link works.",
      list: "All answers",
      remove: "Remove",
      removeAsk: (n) => `Remove the answer from "${n}"?`,
      noPhone: "No number given",
      call: "Call",
      whatsapp: "WhatsApp",
      copyList: "Copy the list for WhatsApp",
      copiedList: "List copied",
      open: "Open the meeting page",
    },
  },
};
