import type { Lang } from "@/lib/lang";

/**
 * A collection link's page, in the three languages the village reads it in:
 * English, Hinglish and Urdu. Hindi and Marathi readers get Hinglish.
 */
export type CollectLang = "en" | "hn" | "ur";
export const collectLang = (l: Lang): CollectLang => (l === "en" || l === "ur" ? l : l === "ar" ? "en" : "hn");
export const COLLECT_LANGS: { id: CollectLang; label: string }[] = [
  { id: "en", label: "English" },
  { id: "hn", label: "Hinglish" },
  { id: "ur", label: "اردو" },
];

export interface CollectText {
  eyebrow: string;
  each: (amt: string) => string;
  lastDay: (d: string) => string;
  raised: (got: string, target: string) => string;
  raisedNoTarget: (got: string) => string;
  counts: (paid: number, promised: number) => string;
  closed: { date: string; full: string; office: string };
  closedYours: string;
  how: string;
  howText: string;
  upi: string;
  upiOpen: (app: string) => string;
  upiPay: (app: string) => string;
  upiHint: string;
  bank: string;
  copy: string;
  copied: string;
  choose: string;
  paid: string;
  later: string;
  f: {
    name: string;
    phone: string;
    phoneHint: string;
    place: string;
    optional: string;
    amount: string;
    amountHint: string;
    method: string;
    methods: { upi: string; bank: string; cash: string };
    shot: string;
    shotHint: string;
    reference: string;
    paidOn: string;
    payBy: string;
  };
  sendPaid: string;
  sendLater: string;
  sending: string;
  donePaid: string;
  doneLater: string;
  yourLink: string;
  copyLink: string;
  toWa: string;
  waText: (title: string, url: string) => string;
  mine: string;
  status: { promised: string; paid: string; found: string; not_found: string; dropped: string };
  payNow: string;
  sendNow: string;
  privacy: string;
  e: { name: string; phone: string; amount: string; shot: string; payBy: string; paidOn: string; tooMany: string; closed: string; check: string; fail: string; file: { add: string; another: string; remove: string; readying: string; bad: string; big: string } };
}

export const COLLECT: Record<CollectLang, CollectText> = {
  en: {
    eyebrow: "PSWS collection",
    each: (a) => `Each person: ${a}`,
    lastDay: (d) => `Last date: ${d}`,
    raised: (g, t) => `${g} of ${t}`,
    raisedNoTarget: (g) => `${g} so far`,
    counts: (p, c) => `${p} paid · ${c} committed`,
    closed: {
      date: "This collection has closed: the last date has passed.",
      full: "This collection is complete: the target is reached. Thank you!",
      office: "This collection is closed.",
    },
    closedYours: "If you committed earlier, open your own link to add your payment.",
    how: "How to pay",
    howText: "Pay to the PSWS bank account or by UPI. Then fill the form below.",
    upi: "Pay by UPI",
    upiOpen: (a) => `Open ${a}`,
    upiPay: (a) => `Pay with ${a}`,
    upiHint: "Opens the app on your phone. Pay to the PSWS account shown below, then fill the form.",
    bank: "Bank account",
    copy: "Copy",
    copied: "Copied",
    choose: "Have you paid?",
    paid: "I have paid",
    later: "I will pay later",
    f: {
      name: "Your name",
      phone: "Your mobile",
      phoneHint: "With WhatsApp. Only the office sees it.",
      place: "Wadi or city",
      optional: "optional",
      amount: "Amount",
      amountHint: "In rupees",
      method: "How did you pay?",
      methods: { upi: "UPI", bank: "Bank transfer", cash: "Cash to a committee member" },
      shot: "Payment screenshot",
      shotHint: "So the Accountant can find it",
      reference: "UPI reference or UTR",
      paidOn: "The day you paid",
      payBy: "When will you pay?",
    },
    sendPaid: "Send",
    sendLater: "Save my commitment",
    sending: "Sending…",
    donePaid: "Thank you! The Accountant will find it in the bank and send your receipt.",
    doneLater: "Thank you! Your commitment is saved.",
    yourLink: "This is your own link. Keep it. When you pay, open it and add the screenshot.",
    copyLink: "Copy my link",
    toWa: "Send it to my WhatsApp",
    waText: (t, u) => `My commitment for ${t} (PSWS). When I pay, I open this link and add the screenshot: ${u}`,
    mine: "Your commitment",
    status: {
      promised: "Committed, not paid yet",
      paid: "Paid. The Accountant is checking it.",
      found: "Received. Thank you!",
      not_found: "The Accountant could not find this payment. Please add the screenshot again, or call the office.",
      dropped: "Cancelled",
    },
    payNow: "Paid now? Add the screenshot",
    sendNow: "Send the payment",
    privacy: "No names are shown here, only how many have given.",
    e: {
      name: "Write your name.",
      phone: "Your 10-digit mobile number.",
      amount: "The amount, in rupees.",
      shot: "Add the payment screenshot.",
      payBy: "A day from today on.",
      paidOn: "The day you paid: today or a day before.",
      tooMany: "Too many have come from here today. Please send it on WhatsApp instead.",
      closed: "This collection is closed.",
      check: "Please check the boxes marked in red.",
      fail: "It did not go. Check your internet and send again. If the screenshot is very big, take a new one.",
      file: { add: "Add the screenshot", another: "Choose another", remove: "Remove", readying: "Getting it ready…", bad: "Choose a photo or a PDF.", big: "This file is too big (3 MB at most)." },
    },
  },
  hn: {
    eyebrow: "PSWS collection",
    each: (a) => `Har ek se: ${a}`,
    lastDay: (d) => `Aakhri tareekh: ${d}`,
    raised: (g, t) => `${g} jama · target ${t}`,
    raisedNoTarget: (g) => `Ab tak ${g} jama`,
    counts: (p, c) => `${p} ne diya · ${c} ne wada kiya`,
    closed: {
      date: "Yeh collection band ho gaya: aakhri tareekh nikal gayi.",
      full: "Yeh collection poora ho gaya: target pahunch gaya. Shukriya!",
      office: "Yeh collection band hai.",
    },
    closedYours: "Agar aapne pehle wada kiya tha, to apna link kholiye aur payment daaliye.",
    how: "Kaise dein",
    howText: "PSWS ke bank account mein ya UPI se bhejiye. Phir neeche form bhariye.",
    upi: "UPI se dein",
    upiOpen: (a) => `${a} kholiye`,
    upiPay: (a) => `${a} se dijiye`,
    upiHint: "Phone mein app khulega. Neeche diye PSWS account mein bhejiye, phir form bhariye.",
    bank: "Bank account",
    copy: "Copy",
    copied: "Copy ho gaya",
    choose: "Aapne de diya?",
    paid: "Maine de diya",
    later: "Baad mein dunga",
    f: {
      name: "Aapka naam",
      phone: "Aapka mobile",
      phoneHint: "WhatsApp wala. Sirf office dekhega.",
      place: "Wadi ya shehar",
      optional: "zaroori nahin",
      amount: "Kitna",
      amountHint: "Rupaye mein",
      method: "Kaise diya?",
      methods: { upi: "UPI", bank: "Bank transfer", cash: "Cash, committee member ko" },
      shot: "Payment ka screenshot",
      shotHint: "Taaki Accountant dhoondh sake",
      reference: "UPI reference ya UTR",
      paidOn: "Kis din diya",
      payBy: "Kab tak denge?",
    },
    sendPaid: "Bhejiye",
    sendLater: "Mera wada save kijiye",
    sending: "Bhej rahe hain…",
    donePaid: "Shukriya! Accountant bank mein dekhkar aapki receipt bhejenge.",
    doneLater: "Shukriya! Aapka wada save ho gaya.",
    yourLink: "Yeh aapka apna link hai. Sambhal kar rakhiye. Jab dein, ise kholkar screenshot daaliye.",
    copyLink: "Mera link copy kijiye",
    toWa: "Apne WhatsApp par bhejiye",
    waText: (t, u) => `${t} (PSWS) ke liye mera wada. Dene ke baad yeh link kholkar screenshot daalna hai: ${u}`,
    mine: "Aapka wada",
    status: {
      promised: "Wada kiya, abhi diya nahin",
      paid: "De diya. Accountant check kar rahe hain.",
      found: "Mil gaya. Shukriya!",
      not_found: "Accountant ko yeh payment nahin mila. Screenshot phir daaliye, ya office ko call kijiye.",
      dropped: "Cancel",
    },
    payNow: "De diya? Screenshot daaliye",
    sendNow: "Payment bhejiye",
    privacy: "Yahan kisi ka naam nahin dikhta, sirf ginti.",
    e: {
      name: "Apna naam likhiye.",
      phone: "10 ank ka mobile number.",
      amount: "Kitna, rupaye mein.",
      shot: "Payment ka screenshot daaliye.",
      payBy: "Aaj ya aage ki tareekh.",
      paidOn: "Jis din diya: aaj ya pehle.",
      tooMany: "Yahan se aaj bahut aa gaye. WhatsApp par bhejiye.",
      closed: "Yeh collection band hai.",
      check: "Laal wale box dekhiye.",
      fail: "Nahin gaya. Internet dekhkar phir bhejiye. Screenshot bahut bada ho to naya lijiye.",
      file: { add: "Screenshot daaliye", another: "Doosra chuniye", remove: "Hataiye", readying: "Taiyaar ho raha hai…", bad: "Photo ya PDF chuniye.", big: "File bahut badi hai (3 MB tak)." },
    },
  },
  ur: {
    eyebrow: "PSWS چندہ",
    each: (a) => `ہر ایک سے: ${a}`,
    lastDay: (d) => `آخری تاریخ: ${d}`,
    raised: (g, t) => `${g} جمع · ہدف ${t}`,
    raisedNoTarget: (g) => `اب تک ${g} جمع`,
    counts: (p, c) => `${p} نے دیا · ${c} نے وعدہ کیا`,
    closed: {
      date: "یہ چندہ بند ہو گیا: آخری تاریخ گزر گئی۔",
      full: "یہ چندہ پورا ہو گیا: ہدف پورا ہوا۔ شکریہ!",
      office: "یہ چندہ بند ہے۔",
    },
    closedYours: "اگر آپ نے پہلے وعدہ کیا تھا تو اپنا لنک کھولیں اور ادائیگی ڈالیں۔",
    how: "کیسے دیں",
    howText: "PSWS کے بینک اکاؤنٹ میں یا UPI سے بھیجیں۔ پھر نیچے فارم بھریں۔",
    upi: "UPI سے دیں",
    upiOpen: (a) => `${a} کھولیں`,
    upiPay: (a) => `${a} سے دیں`,
    upiHint: "فون میں ایپ کھلے گی۔ نیچے دیے PSWS اکاؤنٹ میں بھیجیں، پھر فارم بھریں۔",
    bank: "بینک اکاؤنٹ",
    copy: "کاپی",
    copied: "کاپی ہو گیا",
    choose: "کیا آپ نے دے دیا؟",
    paid: "میں نے دے دیا",
    later: "بعد میں دوں گا",
    f: {
      name: "آپ کا نام",
      phone: "آپ کا موبائل",
      phoneHint: "واٹس ایپ والا۔ صرف دفتر دیکھے گا۔",
      place: "واڑی یا شہر",
      optional: "ضروری نہیں",
      amount: "رقم",
      amountHint: "روپے میں",
      method: "کیسے دیا؟",
      methods: { upi: "UPI", bank: "بینک ٹرانسفر", cash: "نقد، کمیٹی ممبر کو" },
      shot: "ادائیگی کا اسکرین شاٹ",
      shotHint: "تاکہ اکاؤنٹنٹ تلاش کر سکیں",
      reference: "UPI ریفرنس یا UTR",
      paidOn: "کس دن دیا",
      payBy: "کب تک دیں گے؟",
    },
    sendPaid: "بھیجیں",
    sendLater: "میرا وعدہ محفوظ کریں",
    sending: "بھیج رہے ہیں…",
    donePaid: "شکریہ! اکاؤنٹنٹ بینک میں دیکھ کر آپ کی رسید بھیجیں گے۔",
    doneLater: "شکریہ! آپ کا وعدہ محفوظ ہو گیا۔",
    yourLink: "یہ آپ کا اپنا لنک ہے۔ سنبھال کر رکھیں۔ جب دیں، اسے کھول کر اسکرین شاٹ ڈالیں۔",
    copyLink: "میرا لنک کاپی کریں",
    toWa: "اپنے واٹس ایپ پر بھیجیں",
    waText: (t, u) => `${t} (PSWS) کے لیے میرا وعدہ۔ دینے کے بعد یہ لنک کھول کر اسکرین شاٹ ڈالنا ہے: ${u}`,
    mine: "آپ کا وعدہ",
    status: {
      promised: "وعدہ کیا، ابھی دیا نہیں",
      paid: "دے دیا۔ اکاؤنٹنٹ دیکھ رہے ہیں۔",
      found: "مل گیا۔ شکریہ!",
      not_found: "اکاؤنٹنٹ کو یہ ادائیگی نہیں ملی۔ اسکرین شاٹ دوبارہ ڈالیں یا دفتر کو فون کریں۔",
      dropped: "منسوخ",
    },
    payNow: "دے دیا؟ اسکرین شاٹ ڈالیں",
    sendNow: "ادائیگی بھیجیں",
    privacy: "یہاں کسی کا نام نہیں دکھتا، صرف گنتی۔",
    e: {
      name: "اپنا نام لکھیں۔",
      phone: "10 ہندسوں کا موبائل نمبر۔",
      amount: "رقم، روپے میں۔",
      shot: "ادائیگی کا اسکرین شاٹ ڈالیں۔",
      payBy: "آج یا آگے کی تاریخ۔",
      paidOn: "جس دن دیا: آج یا پہلے۔",
      tooMany: "یہاں سے آج بہت آ گئے۔ واٹس ایپ پر بھیجیں۔",
      closed: "یہ چندہ بند ہے۔",
      check: "سرخ والے خانے دیکھیں۔",
      fail: "نہیں گیا۔ انٹرنیٹ دیکھ کر دوبارہ بھیجیں۔ اسکرین شاٹ بہت بڑا ہو تو نیا لیں۔",
      file: { add: "اسکرین شاٹ ڈالیں", another: "دوسرا چنیں", remove: "ہٹائیں", readying: "تیار ہو رہا ہے…", bad: "تصویر یا PDF چنیں۔", big: "فائل بہت بڑی ہے (3 MB تک)۔" },
    },
  },
};
