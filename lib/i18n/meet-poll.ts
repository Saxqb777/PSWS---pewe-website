/** The date poll's words: Hinglish first, as the society writes, and English. Mobile, mohalla and sharing words come from the meeting page. */
import type { MeetLang } from "./meet";

export interface PollWords {
  kicker: string;
  ask: string;
  lead: string;
  placeLater: string;
  map: string;
  you: string;
  stubLabel: string;
  stubEmpty: string;
  people: (n: number) => string;
  unit: (n: number) => string;
  ahead: string;
  tied: string;
  askTitle: string;
  askLine: string;
  canCome: string;
  send: string;
  change: string;
  saved: string;
  errors: { bad: string; phone: string; slow: string; closed: string };
  closed: string;
  raceTitle: string;
  raceLine: string;
  answered: (n: number) => string;
  latest: string;
  whoTitle: string;
  whoLine: string;
  nobody: string;
  shareTitle: string;
  shareText: (title: string) => string;
  host: {
    title: string;
    list: string;
    copyList: string;
    copiedList: string;
    open: string;
  };
}

export const POLL_WORDS: Record<MeetLang, PollWords> = {
  hn: {
    kicker: "Date chunein",
    ask: "Kaunsi date aapke liye theek hai?",
    lead: "PS&ES ki agli meeting Chiplun mein rakhne ka iraada hai. Date abhi tay nahi hui. Jis din sabse zyada log aa sakte hain, usi ko dekh kar date tay hogi.",
    placeLater: "Jagah aur waqt date tay hone ke baad bataya jayega",
    map: "Map",
    you: "aap",
    stubLabel: "Aapka jawab",
    stubEmpty: "Neeche dates chunein, aapka naam yahan chhap jayega",
    people: (n) => (n === 1 ? "1 shakhs" : `${n} log`),
    unit: (n) => (n === 1 ? "shakhs" : "log"),
    ahead: "Sabse aage",
    tied: "Barabar",
    askTitle: "Aap kis din aa sakte hain?",
    askLine: "Jo jo din theek hain, sab chunein. Baad mein badal bhi sakte hain.",
    canCome: "Aa sakta hoon",
    send: "Meri dates bhejo",
    change: "Jawab badlo",
    saved: "Shukriya! Aapka jawab gin liya gaya.",
    errors: {
      bad: "Kam se kam ek date chunein, naam likhein aur apna mohalla chunein.",
      phone: "Mobile number sahi nahi lag raha. Country code chunein, phir poora number likhein.",
      slow: "Is connection se bahut jawab aa chuke hain. Thodi der baad koshish karein.",
      closed: "Jawab band ho chuke hain.",
    },
    closed: "Jawab band ho chuke hain. Tay hui date jald bataayi jayegi.",
    raceTitle: "Kaunsi date aage hai",
    raceLine: "Har jawab yahan turant gin liya jata hai.",
    answered: (n) => (n === 1 ? "1 shakhs ne jawab diya" : `${n} logon ne jawab diya`),
    latest: "Abhi abhi",
    whoTitle: "Kaun kis din aa sakta hai",
    whoLine: "Ek shakhs ek se zyada din chun sakta hai.",
    nobody: "Abhi tak koi jawab nahi. Sabse pehle aap!",
    shareTitle: "Sab tak pahunchao",
    shareText: (t) => `${t}\n28, 29 ya 30 December: aap kis din aa sakte hain? Yahan bataiye:`,
    host: {
      title: "Organiser ka page",
      list: "Saare jawab",
      copyList: "WhatsApp ke liye list copy karo",
      copiedList: "List copy ho gayi",
      open: "Poll ka page kholo",
    },
  },
  en: {
    kicker: "Pick the date",
    ask: "Which date works for you?",
    lead: "The next PS&ES meeting is planned in Chiplun. The date is not fixed yet. It will be set by the day most people can come.",
    placeLater: "The exact place and time will be shared once the date is fixed",
    map: "Map",
    you: "you",
    stubLabel: "Your answer",
    stubEmpty: "Pick your dates below and your name is printed here",
    people: (n) => (n === 1 ? "1 person" : `${n} people`),
    unit: (n) => (n === 1 ? "person" : "people"),
    ahead: "Ahead",
    tied: "Tied",
    askTitle: "Which days can you come?",
    askLine: "Pick every day that works. You can change it later.",
    canCome: "I can come",
    send: "Send my dates",
    change: "Change my answer",
    saved: "Thank you! Your answer is counted.",
    errors: {
      bad: "Pick at least one date, write your name and choose your mohalla.",
      phone: "That mobile number doesn’t look right. Choose the country code, then type the full number.",
      slow: "Too many answers from this connection. Please try again a little later.",
      closed: "Answers are closed.",
    },
    closed: "Answers are closed. The date will be shared soon.",
    raceTitle: "Which date is ahead",
    raceLine: "Every answer is counted here as soon as it is sent.",
    answered: (n) => (n === 1 ? "1 person has answered" : `${n} people have answered`),
    latest: "Just now",
    whoTitle: "Who can come on which day",
    whoLine: "One person can pick more than one day.",
    nobody: "No answers yet. Be the first!",
    shareTitle: "Send it on",
    shareText: (t) => `${t}\n28, 29 or 30 December: which days can you come? Answer here:`,
    host: {
      title: "Organiser's page",
      list: "All answers",
      copyList: "Copy the list for WhatsApp",
      copiedList: "List copied",
      open: "Open the poll page",
    },
  },
};
