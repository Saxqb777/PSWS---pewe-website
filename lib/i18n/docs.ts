import type { Lang } from "@/lib/lang";
import type { Guide } from "@/components/site/page-tools";

/**
 * The Document helper page (/docs), in five languages: its tiles, every tool's
 * buttons and messages, and the line that files never leave the phone.
 */

export const DOC_TOOLS = ["photos", "merge", "pages", "compress", "form", "images", "lock", "send"] as const;
export type DocTool = (typeof DOC_TOOLS)[number];

/** "200 × 230 px, 20–50 KB": the same in every language. */
/** "200 × 230 px, 20–50 KB", kept in one left-to-right piece inside Urdu text (the marks around it are invisible) */
export const formSize = (x: { w: number; h: number; min: number; max: number }) => `\u2066${x.w} × ${x.h} px, ${x.min}–${x.max} KB\u2069`;

export interface DocsText {
  title: string;
  titleEm: string;
  lead: string;
  /** files never leave the phone: said plainly, once, near the top */
  stays: string;
  free: string;
  toolsTitle: string;
  tools: Record<DocTool, { name: string; line: string }>;
  back: string;
  opening: string;
  guide: Guide;

  pickPhotos: string;
  pickPhoto: string;
  takePhoto: string;
  pickPdf: string;
  pickPdfOrPhoto: string;
  pickFiles: string;
  pickAny: string;
  addMore: string;
  clearAll: string;
  /** back from the finished file to change something */
  edit: string;
  again: string;

  up: string;
  down: string;
  turn: string;
  remove: string;
  restore: string;
  photoN: (n: number) => string;
  pageN: (n: number) => string;
  pagesN: (n: number) => string;
  photo: string;

  working: string;
  checking: string;

  ready: string;
  fileName: string;
  download: string;
  send: string;
  sendHint: string;
  noShare: string;
  saved: string;
  sendAll: string;
  zipAll: string;
  filesN: (n: number) => string;

  err: {
    notImage: string;
    notPdf: string;
    notPdfOrPhoto: string;
    badPhoto: (name: string) => string;
    badPdf: string;
    tooBig: (mb: number) => string;
    tooMany: (n: number) => string;
    tooManyPages: (n: number) => string;
    failed: string;
    offline: string;
  };

  lockedTitle: string;
  lockedLine: string;
  password: string;
  show: string;
  hide: string;
  openIt: string;
  wrongPassword: string;
  hasPassword: string;

  photos: { order: string; clear: string; clearNone: string; clearGrey: string; clearBw: string; clearLine: string; size: string; a4: string; same: string; make: string; tip: string };
  merge: { tip: string; make: string; needTwo: string };
  pages: {
    tip: string;
    chosen: (n: number) => string;
    all: string;
    none: string;
    save: string;
    extract: string;
    each: string;
    willGo: string;
    keepOne: string;
    pickSome: string;
    tapToChoose: string;
  };
  compress: {
    target: string;
    other: string;
    kb: string;
    make: string;
    warnText: string;
    already: (size: string) => string;
    done: (from: string, to: string) => string;
    couldNot: (size: string) => string;
    keptText: string;
    badTarget: string;
  };
  form: {
    kind: string;
    photo: string;
    sign: string;
    custom: string;
    check: string;
    width: string;
    height: string;
    minKb: string;
    maxKb: string;
    frame: string;
    zoom: string;
    white: string;
    make: string;
    fits: (min: number, max: number) => string;
    notFit: string;
    padded: string;
    badSize: string;
  };
  images: {
    tip: string;
    format: string;
    jpg: string;
    jpgLine: string;
    png: string;
    pngLine: string;
    quality: string;
    small: string;
    normal: string;
    high: string;
    make: string;
    firstOnly: (n: number, total: number) => string;
  };
  lock: {
    add: string;
    take: string;
    addLine: string;
    takeLine: string;
    newPw: string;
    again: string;
    mismatch: string;
    short: string;
    latin: string;
    makeLock: string;
    makeOpen: string;
    notLocked: string;
    restricted: string;
    alreadyLocked: string;
    remember: string;
    cleared: string;
  };
  sendTool: { tip: string; limits: string };
}

/** An Arabic count: 1 and 2 as words, 3-10 with the plural, 11-99 with the singular, else the plain singular. */
const arCount = (n: number, [one, two, few, many, sing]: [string, string, string, string, string]) => {
  const r = n % 100;
  return n === 1 ? one : n === 2 ? two : r >= 3 && r <= 10 ? `${n} ${few}` : r >= 11 ? `${n} ${many}` : `${n} ${sing}`;
};
const arPages = (n: number) => arCount(n, ["صفحة واحدة", "صفحتان", "صفحات", "صفحة", "صفحة"]);
const arFiles = (n: number) => arCount(n, ["ملف واحد", "ملفان", "ملفات", "ملفًا", "ملف"]);

export const DOCS: Record<Lang, DocsText> = {
  en: {
    title: "Document",
    titleEm: "helper",
    lead: "Turn photos of papers into a PDF, make a file small enough for a form, cut a photo and a signature to size, and send it all on WhatsApp.",
    stays: "Your files stay on your phone. Nothing is uploaded.",
    free: "Free, with no sign-in and no app to install.",
    toolsTitle: "What do you want to do?",
    tools: {
      photos: { name: "Photos to PDF", line: "Photos of papers into one PDF, like a scan" },
      merge: { name: "Join files", line: "Several PDFs and photos into one PDF" },
      pages: { name: "Arrange pages", line: "Move, turn, delete or take out pages" },
      compress: { name: "Make a file smaller", line: "Under 100 KB, 200 KB or 1 MB for a form" },
      form: { name: "Photo and signature for forms", line: "Cut to the size a form asks for" },
      images: { name: "PDF to photos", line: "Each page as a photo" },
      lock: { name: "Lock or unlock a PDF", line: "Add a password, or remove one you know" },
      send: { name: "Send a file", line: "Any file to WhatsApp or email" },
    },
    back: "All tools",
    opening: "Opening…",
    guide: {
      title: "How to use the Document helper",
      steps: [
        "Tap a tool. It opens here; tap All tools to go back.",
        "Choose files from your phone, or take a photo with the camera.",
        "When the file is ready, tap Download to keep it, or Send to share it on WhatsApp or email.",
        "Your files never leave your phone: all the work is done on it.",
      ],
    },

    pickPhotos: "Choose photos",
    pickPhoto: "Choose a photo",
    takePhoto: "Take a photo",
    pickPdf: "Choose a PDF",
    pickPdfOrPhoto: "Choose a PDF or a photo",
    pickFiles: "Choose PDFs or photos",
    pickAny: "Choose a file",
    addMore: "Add more",
    clearAll: "Remove all",
    edit: "Change something",
    again: "Start again",

    up: "Move up",
    down: "Move down",
    turn: "Turn",
    remove: "Remove",
    restore: "Put back",
    photoN: (n) => `Photo ${n}`,
    pageN: (n) => `Page ${n}`,
    pagesN: (n) => (n === 1 ? "1 page" : `${n} pages`),
    photo: "Photo",

    working: "Working…",
    checking: "Checking…",

    ready: "Ready",
    fileName: "File name",
    download: "Download",
    send: "Send",
    sendHint: "Send opens WhatsApp, Gmail and your other apps.",
    noShare: "This phone cannot send files straight from the browser. Tap Download, then in WhatsApp tap Attach, then Document, and choose the file from Downloads.",
    saved: "Saved. It is in your Downloads.",
    sendAll: "Send all",
    zipAll: "Download all as one .zip",
    filesN: (n) => (n === 1 ? "1 file" : `${n} files`),

    err: {
      notImage: "Only photos here (JPG or PNG). Other files were left out.",
      notPdf: "That is not a PDF file.",
      notPdfOrPhoto: "Only PDFs and photos here. Other files were left out.",
      badPhoto: (name) => `This photo could not be opened: ${name}. Try a JPG photo, or take a new one with the camera.`,
      badPdf: "This PDF could not be opened. It may be damaged, or not a real PDF.",
      tooBig: (mb) => `Too big to work on in a phone (more than ${mb} MB).`,
      tooMany: (n) => `Up to ${n} files at a time. The rest were left out.`,
      tooManyPages: (n) => `This PDF has more than ${n} pages, too many for a phone. Take out fewer pages first.`,
      failed: "Something went wrong. Try again, or with fewer or smaller files.",
      offline: "The tool could not load. Check the internet and try again.",
    },

    lockedTitle: "This PDF has a password",
    lockedLine: "Type its password to open it. The password stays on this phone.",
    password: "Password",
    show: "Show",
    hide: "Hide",
    openIt: "Open",
    wrongPassword: "That password did not open it. Check small and capital letters and try again.",
    hasPassword: "Has a password",

    photos: {
      order: "The pages come out in this order. Use the arrows to move a photo.",
      clear: "Make it clear",
      clearNone: "As it is",
      clearGrey: "Clear",
      clearBw: "Black and white",
      clearLine: "Clear and Black and white work like a scanner: the paper turns white and the writing dark.",
      size: "Page size",
      a4: "A4, with a margin",
      same: "Same as the photo",
      make: "Make PDF",
      tip: "For a good scan: lay the paper flat in daylight and hold the phone straight above it.",
    },
    merge: {
      tip: "The files join in this order. Photos go on A4 pages.",
      make: "Join into one PDF",
      needTwo: "Add at least two files.",
    },
    pages: {
      tip: "Move, turn or delete pages, then save. To take some pages out as a new PDF, tap them to choose them.",
      chosen: (n) => `${n} chosen`,
      all: "Choose all",
      none: "Choose none",
      save: "Save PDF",
      extract: "New PDF of the chosen pages",
      each: "Every page as its own PDF",
      willGo: "Will be deleted",
      keepOne: "Keep at least one page.",
      pickSome: "Choose pages first: tap on them.",
      tapToChoose: "tap to choose",
    },
    compress: {
      target: "Make it smaller than",
      other: "Other",
      kb: "KB",
      make: "Make smaller",
      warnText: "To make a PDF small, each page is turned into a picture: after this, its words cannot be copied or searched.",
      already: (size) => `It is already small enough (${size}), so it is kept as it is.`,
      done: (from, to) => `From ${from} to ${to}.`,
      couldNot: (size) => `It could not be made that small. This is the smallest it gets: ${size}. Try with fewer pages.`,
      keptText: "Its words are still words: they can be copied and searched.",
      badTarget: "Type a size from 10 to 50,000 KB.",
    },
    form: {
      kind: "What is it for?",
      photo: "Photo",
      sign: "Signature",
      custom: "Other size",
      check: "These are common sizes. Check your form: it says the size it wants.",
      width: "Width (px)",
      height: "Height (px)",
      minKb: "At least (KB)",
      maxKb: "At most (KB)",
      frame: "Drag the box onto the face or the signature. The slider makes the box bigger or smaller.",
      zoom: "Box size",
      white: "Make the background white",
      make: "Make it",
      fits: (min, max) => `Fits ${min}–${max} KB`,
      notFit: "It could not fit the KB limit. Make the box smaller, or the KB limit bigger.",
      padded: "Blank space was added inside the file to reach the smallest size the form asks for. The picture is the same.",
      badSize: "Width and height must be 20 to 2,000 px, and At most must be more than At least.",
    },
    images: {
      tip: "Each page becomes a photo. Send them all at once, or one by one.",
      format: "Kind of photo",
      jpg: "JPG",
      jpgLine: "smaller files",
      png: "PNG",
      pngLine: "sharpest writing",
      quality: "Quality",
      small: "Small",
      normal: "Normal",
      high: "High",
      make: "Make photos",
      firstOnly: (n, total) => `This PDF has ${total} pages; photos were made of the first ${n}.`,
    },
    lock: {
      add: "Add a password",
      take: "Remove a password",
      addLine: "The PDF will open only with this password.",
      takeLine: "You need to know the password: this does not break passwords.",
      newPw: "New password",
      again: "Type it again",
      mismatch: "The two passwords are not the same.",
      short: "Use at least 4 letters or numbers.",
      latin: "Use English letters, numbers and simple marks only (a–z, 0–9).",
      makeLock: "Lock the PDF",
      makeOpen: "Remove the password",
      notLocked: "This PDF has no password: anyone can already open it.",
      restricted: "This PDF opened without a password, but it was locked against printing or copying. Those locks are now removed.",
      alreadyLocked: "This PDF already has a password. Remove it first, then add a new one.",
      remember: "Keep the password safe. Without it nobody can open the file, not even us.",
      cleared: "The password was used on this phone and then forgotten. It is not kept anywhere.",
    },
    sendTool: {
      tip: "Choose any file on your phone (a PDF, a photo, a Word file…) to send it on WhatsApp or by email.",
      limits: "Gmail takes files up to 25 MB. WhatsApp takes much bigger ones.",
    },
  },

  hn: {
    title: "Document",
    titleEm: "helper",
    lead: "Kaagazon ki photo se PDF banaiye, form ke liye file chhoti kijiye, photo aur signature sahi size mein kaatiye, aur sab WhatsApp par bhejiye.",
    stays: "Aapki files aapke phone mein hi rehti hain. Kuch bhi upload nahi hota.",
    free: "Free hai: na sign-in, na koi app daalni.",
    toolsTitle: "Kya karna hai?",
    tools: {
      photos: { name: "Photo se PDF", line: "Kaagaz ki photo se ek PDF, scan jaisi" },
      merge: { name: "Files jodiye", line: "Kai PDF aur photo, ek PDF mein" },
      pages: { name: "Page sambhaliye", line: "Page aage-peechhe, ghumaiye, hataiye, alag kijiye" },
      compress: { name: "File chhoti kijiye", line: "Form ke liye 100 KB, 200 KB ya 1 MB se kam" },
      form: { name: "Form ke liye photo aur signature", line: "Form jo size maange, usi size mein" },
      images: { name: "PDF se photo", line: "Har page ek photo" },
      lock: { name: "PDF par password", line: "Password lagaiye, ya jaana hua password hataiye" },
      send: { name: "File bhejiye", line: "Koi bhi file WhatsApp ya email par" },
    },
    back: "Saare tools",
    opening: "Khul raha hai…",
    guide: {
      title: "Document helper kaise chalayein",
      steps: [
        "Koi tool dabaiye. Woh yahin khulega; wapas jaane ke liye Saare tools dabaiye.",
        "Phone se file chuniye, ya camera se photo lijiye.",
        "File taiyaar hone par rakhne ke liye Download dabaiye, ya WhatsApp ya email par bhejne ke liye Bhejiye dabaiye.",
        "Aapki files phone se bahar nahi jaatin: saara kaam phone par hi hota hai.",
      ],
    },

    pickPhotos: "Photo chuniye",
    pickPhoto: "Photo chuniye",
    takePhoto: "Photo lijiye",
    pickPdf: "PDF chuniye",
    pickPdfOrPhoto: "PDF ya photo chuniye",
    pickFiles: "PDF ya photo chuniye",
    pickAny: "File chuniye",
    addMore: "Aur jodiye",
    clearAll: "Sab hataiye",
    edit: "Kuch badliye",
    again: "Phir se shuru",

    up: "Upar",
    down: "Neeche",
    turn: "Ghumaiye",
    remove: "Hataiye",
    restore: "Wapas rakhiye",
    photoN: (n) => `Photo ${n}`,
    pageN: (n) => `Page ${n}`,
    pagesN: (n) => `${n} page`,
    photo: "Photo",

    working: "Kaam ho raha hai…",
    checking: "Dekh rahe hain…",

    ready: "Taiyaar hai",
    fileName: "File ka naam",
    download: "Download",
    send: "Bhejiye",
    sendHint: "Bhejiye dabane par WhatsApp, Gmail aur doosre apps khulte hain.",
    noShare: "Is phone se browser se seedha file nahi bhej sakte. Download dabaiye, phir WhatsApp mein Attach, phir Document dabakar Downloads se file chuniye.",
    saved: "Save ho gayi. Downloads mein hai.",
    sendAll: "Sab bhejiye",
    zipAll: "Sab ek .zip mein download",
    filesN: (n) => `${n} file`,

    err: {
      notImage: "Yahan sirf photo (JPG ya PNG). Baaki files chhod di gayin.",
      notPdf: "Yeh PDF file nahi hai.",
      notPdfOrPhoto: "Yahan sirf PDF aur photo. Baaki files chhod di gayin.",
      badPhoto: (name) => `Yeh photo nahi khuli: ${name}. JPG photo try kijiye, ya camera se nayi photo lijiye.`,
      badPdf: "Yeh PDF nahi khuli. Shayad kharab hai, ya asli PDF nahi hai.",
      tooBig: (mb) => `Phone par kaam ke liye bahut badi hai (${mb} MB se zyada).`,
      tooMany: (n) => `Ek baar mein ${n} files tak. Baaki chhod di gayin.`,
      tooManyPages: (n) => `Is PDF mein ${n} se zyada page hain, phone ke liye bahut zyada. Pehle kam page alag kijiye.`,
      failed: "Kuch gadbad ho gayi. Phir try kijiye, ya kam aur chhoti files ke saath.",
      offline: "Tool load nahi hua. Internet check karke phir try kijiye.",
    },

    lockedTitle: "Is PDF par password hai",
    lockedLine: "Kholne ke liye password likhiye. Password isi phone par rehta hai.",
    password: "Password",
    show: "Dikhaiye",
    hide: "Chhupaiye",
    openIt: "Kholiye",
    wrongPassword: "Is password se nahi khuli. Chhote-bade akshar dekhkar phir try kijiye.",
    hasPassword: "Password laga hai",

    photos: {
      order: "Page isi kram mein banenge. Photo aage-peechhe karne ke liye teer dabaiye.",
      clear: "Saaf banaiye",
      clearNone: "Jaisi hai",
      clearGrey: "Saaf",
      clearBw: "Kaala-safed",
      clearLine: "Saaf aur Kaala-safed scanner jaisa kaam karte hain: kaagaz safed aur likhaai gehri.",
      size: "Page ka size",
      a4: "A4, kinaare ke saath",
      same: "Photo jitna",
      make: "PDF banaiye",
      tip: "Achhe scan ke liye: kaagaz ko din ki roshni mein seedha rakhiye aur phone uske theek upar pakadiye.",
    },
    merge: {
      tip: "Files isi kram mein judengi. Photo A4 page par lagengi.",
      make: "Ek PDF mein jodiye",
      needTwo: "Kam se kam do files daaliye.",
    },
    pages: {
      tip: "Page aage-peechhe kijiye, ghumaiye ya hataiye, phir save kijiye. Kuch page nayi PDF mein nikaalne ke liye unhe dabakar chuniye.",
      chosen: (n) => `${n} chune`,
      all: "Sab chuniye",
      none: "Koi nahi",
      save: "PDF save kijiye",
      extract: "Chune hue page ki nayi PDF",
      each: "Har page alag PDF",
      willGo: "Hat jaayega",
      keepOne: "Kam se kam ek page rakhiye.",
      pickSome: "Pehle page chuniye: unhe dabaiye.",
      tapToChoose: "chunne ke liye dabaiye",
    },
    compress: {
      target: "Isse chhoti banaiye",
      other: "Doosra",
      kb: "KB",
      make: "Chhoti kijiye",
      warnText: "PDF chhoti karne ke liye har page tasveer ban jaata hai: iske baad likhaai copy ya search nahi hogi.",
      already: (size) => `Yeh pehle se kaafi chhoti hai (${size}), isliye jaisi thi waisi rakhi.`,
      done: (from, to) => `${from} se ${to}.`,
      couldNot: (size) => `Itni chhoti nahi ho payi. Sabse chhoti yeh hai: ${size}. Kam page ke saath try kijiye.`,
      keptText: "Likhaai abhi bhi likhaai hai: copy aur search ho sakti hai.",
      badTarget: "10 se 50,000 KB ke beech size likhiye.",
    },
    form: {
      kind: "Kis ke liye?",
      photo: "Photo",
      sign: "Signature",
      custom: "Doosra size",
      check: "Yeh aam size hain. Apna form dekhiye: usme likha hota hai kaunsa size chahiye.",
      width: "Chaudaai (px)",
      height: "Unchaai (px)",
      minKb: "Kam se kam (KB)",
      maxKb: "Zyada se zyada (KB)",
      frame: "Dabba chehre ya signature par khiskaiye. Slider se dabba bada ya chhota hota hai.",
      zoom: "Dabbe ka size",
      white: "Peechhe ka rang safed kijiye",
      make: "Banaiye",
      fits: (min, max) => `${min}–${max} KB mein theek`,
      notFit: "KB ki seema mein nahi aaya. Dabba chhota kijiye, ya KB ki seema badhaiye.",
      padded: "Form jitna kam se kam size maangta hai, utna karne ke liye file mein khaali jagah jodi gayi. Tasveer wahi hai.",
      badSize: "Chaudaai aur unchaai 20 se 2,000 px ho, aur Zyada se zyada, Kam se kam se bada ho.",
    },
    images: {
      tip: "Har page ek photo banega. Sab ek saath bhejiye, ya ek-ek karke.",
      format: "Photo ka prakaar",
      jpg: "JPG",
      jpgLine: "chhoti files",
      png: "PNG",
      pngLine: "sabse saaf likhaai",
      quality: "Quality",
      small: "Chhoti",
      normal: "Theek",
      high: "Oonchi",
      make: "Photo banaiye",
      firstOnly: (n, total) => `Is PDF mein ${total} page hain; pehle ${n} ki photo bani.`,
    },
    lock: {
      add: "Password lagaiye",
      take: "Password hataiye",
      addLine: "PDF sirf isi password se khulegi.",
      takeLine: "Password aapko pata hona chahiye: yeh password todta nahi.",
      newPw: "Naya password",
      again: "Phir se likhiye",
      mismatch: "Dono password ek jaise nahi hain.",
      short: "Kam se kam 4 akshar ya number rakhiye.",
      latin: "Sirf English akshar, number aur saade nishaan (a–z, 0–9).",
      makeLock: "PDF lock kijiye",
      makeOpen: "Password hataiye",
      notLocked: "Is PDF par password nahi hai: koi bhi khol sakta hai.",
      restricted: "Yeh PDF bina password khuli, par print ya copy par rok thi. Woh rok hata di gayi.",
      alreadyLocked: "Is PDF par pehle se password hai. Pehle use hataiye, phir naya lagaiye.",
      remember: "Password sambhal kar rakhiye. Uske bina koi file nahi khol sakta, hum bhi nahi.",
      cleared: "Password isi phone par istemaal hua aur phir bhula diya gaya. Woh kahin rakha nahi gaya.",
    },
    sendTool: {
      tip: "Phone ki koi bhi file chuniye (PDF, photo, Word file…) aur WhatsApp ya email par bhejiye.",
      limits: "Gmail 25 MB tak ki file leta hai. WhatsApp kaafi badi file le leta hai.",
    },
  },

  hi: {
    title: "दस्तावेज़",
    titleEm: "सहायक",
    lead: "काग़ज़ों की फ़ोटो से PDF बनाइए, फ़ॉर्म के लिए फ़ाइल छोटी कीजिए, फ़ोटो और हस्ताक्षर सही नाप में काटिए, और सब WhatsApp पर भेजिए।",
    stays: "आपकी फ़ाइलें आपके फ़ोन में ही रहती हैं। कुछ भी अपलोड नहीं होता।",
    free: "मुफ़्त है: न साइन-इन, न कोई ऐप डालना।",
    toolsTitle: "क्या करना है?",
    tools: {
      photos: { name: "फ़ोटो से PDF", line: "काग़ज़ की फ़ोटो से एक PDF, स्कैन जैसी" },
      merge: { name: "फ़ाइलें जोड़िए", line: "कई PDF और फ़ोटो, एक PDF में" },
      pages: { name: "पन्ने सँभालिए", line: "पन्ने आगे-पीछे, घुमाइए, हटाइए, अलग कीजिए" },
      compress: { name: "फ़ाइल छोटी कीजिए", line: "फ़ॉर्म के लिए 100 KB, 200 KB या 1 MB से कम" },
      form: { name: "फ़ॉर्म के लिए फ़ोटो और हस्ताक्षर", line: "फ़ॉर्म जो नाप माँगे, उसी नाप में" },
      images: { name: "PDF से फ़ोटो", line: "हर पन्ना एक फ़ोटो" },
      lock: { name: "PDF पर पासवर्ड", line: "पासवर्ड लगाइए, या जाना हुआ पासवर्ड हटाइए" },
      send: { name: "फ़ाइल भेजिए", line: "कोई भी फ़ाइल WhatsApp या ईमेल पर" },
    },
    back: "सारे साधन",
    opening: "खुल रहा है…",
    guide: {
      title: "दस्तावेज़ सहायक कैसे चलाएँ",
      steps: [
        "कोई साधन दबाइए। वह यहीं खुलेगा; वापस जाने के लिए सारे साधन दबाइए।",
        "फ़ोन से फ़ाइल चुनिए, या कैमरे से फ़ोटो लीजिए।",
        "फ़ाइल तैयार होने पर रखने के लिए डाउनलोड दबाइए, या WhatsApp या ईमेल पर भेजने के लिए भेजिए दबाइए।",
        "आपकी फ़ाइलें फ़ोन से बाहर नहीं जातीं: सारा काम फ़ोन पर ही होता है।",
      ],
    },

    pickPhotos: "फ़ोटो चुनिए",
    pickPhoto: "फ़ोटो चुनिए",
    takePhoto: "फ़ोटो लीजिए",
    pickPdf: "PDF चुनिए",
    pickPdfOrPhoto: "PDF या फ़ोटो चुनिए",
    pickFiles: "PDF या फ़ोटो चुनिए",
    pickAny: "फ़ाइल चुनिए",
    addMore: "और जोड़िए",
    clearAll: "सब हटाइए",
    edit: "कुछ बदलिए",
    again: "फिर से शुरू",

    up: "ऊपर",
    down: "नीचे",
    turn: "घुमाइए",
    remove: "हटाइए",
    restore: "वापस रखिए",
    photoN: (n) => `फ़ोटो ${n}`,
    pageN: (n) => `पन्ना ${n}`,
    pagesN: (n) => (n === 1 ? "1 पन्ना" : `${n} पन्ने`),
    photo: "फ़ोटो",

    working: "काम हो रहा है…",
    checking: "देख रहे हैं…",

    ready: "तैयार है",
    fileName: "फ़ाइल का नाम",
    download: "डाउनलोड",
    send: "भेजिए",
    sendHint: "भेजिए दबाने पर WhatsApp, Gmail और दूसरे ऐप खुलते हैं।",
    noShare: "इस फ़ोन से ब्राउज़र से सीधे फ़ाइल नहीं भेज सकते। डाउनलोड दबाइए, फिर WhatsApp में अटैच, फिर डॉक्यूमेंट दबाकर Downloads से फ़ाइल चुनिए।",
    saved: "सेव हो गई। Downloads में है।",
    sendAll: "सब भेजिए",
    zipAll: "सब एक .zip में डाउनलोड",
    filesN: (n) => (n === 1 ? "1 फ़ाइल" : `${n} फ़ाइलें`),

    err: {
      notImage: "यहाँ सिर्फ़ फ़ोटो (JPG या PNG)। बाक़ी फ़ाइलें छोड़ दी गईं।",
      notPdf: "यह PDF फ़ाइल नहीं है।",
      notPdfOrPhoto: "यहाँ सिर्फ़ PDF और फ़ोटो। बाक़ी फ़ाइलें छोड़ दी गईं।",
      badPhoto: (name) => `यह फ़ोटो नहीं खुली: ${name}। JPG फ़ोटो आज़माइए, या कैमरे से नई फ़ोटो लीजिए।`,
      badPdf: "यह PDF नहीं खुली। शायद ख़राब है, या असली PDF नहीं है।",
      tooBig: (mb) => `फ़ोन पर काम के लिए बहुत बड़ी है (${mb} MB से ज़्यादा)।`,
      tooMany: (n) => `एक बार में ${n} फ़ाइलों तक। बाक़ी छोड़ दी गईं।`,
      tooManyPages: (n) => `इस PDF में ${n} से ज़्यादा पन्ने हैं, फ़ोन के लिए बहुत ज़्यादा। पहले कम पन्ने अलग कीजिए।`,
      failed: "कुछ गड़बड़ हो गई। फिर आज़माइए, या कम और छोटी फ़ाइलों के साथ।",
      offline: "साधन लोड नहीं हुआ। इंटरनेट देखकर फिर आज़माइए।",
    },

    lockedTitle: "इस PDF पर पासवर्ड है",
    lockedLine: "खोलने के लिए पासवर्ड लिखिए। पासवर्ड इसी फ़ोन पर रहता है।",
    password: "पासवर्ड",
    show: "दिखाइए",
    hide: "छिपाइए",
    openIt: "खोलिए",
    wrongPassword: "इस पासवर्ड से नहीं खुली। छोटे-बड़े अक्षर देखकर फिर आज़माइए।",
    hasPassword: "पासवर्ड लगा है",

    photos: {
      order: "पन्ने इसी क्रम में बनेंगे। फ़ोटो आगे-पीछे करने के लिए तीर दबाइए।",
      clear: "साफ़ बनाइए",
      clearNone: "जैसी है",
      clearGrey: "साफ़",
      clearBw: "काला-सफ़ेद",
      clearLine: "साफ़ और काला-सफ़ेद स्कैनर जैसा काम करते हैं: काग़ज़ सफ़ेद और लिखाई गहरी।",
      size: "पन्ने का नाप",
      a4: "A4, किनारे के साथ",
      same: "फ़ोटो जितना",
      make: "PDF बनाइए",
      tip: "अच्छे स्कैन के लिए: काग़ज़ को दिन की रोशनी में सीधा रखिए और फ़ोन उसके ठीक ऊपर पकड़िए।",
    },
    merge: {
      tip: "फ़ाइलें इसी क्रम में जुड़ेंगी। फ़ोटो A4 पन्ने पर लगेंगी।",
      make: "एक PDF में जोड़िए",
      needTwo: "कम से कम दो फ़ाइलें डालिए।",
    },
    pages: {
      tip: "पन्ने आगे-पीछे कीजिए, घुमाइए या हटाइए, फिर सेव कीजिए। कुछ पन्ने नई PDF में निकालने के लिए उन्हें दबाकर चुनिए।",
      chosen: (n) => `${n} चुने`,
      all: "सब चुनिए",
      none: "कोई नहीं",
      save: "PDF सेव कीजिए",
      extract: "चुने हुए पन्नों की नई PDF",
      each: "हर पन्ना अलग PDF",
      willGo: "हट जाएगा",
      keepOne: "कम से कम एक पन्ना रखिए।",
      pickSome: "पहले पन्ने चुनिए: उन्हें दबाइए।",
      tapToChoose: "चुनने के लिए दबाइए",
    },
    compress: {
      target: "इससे छोटी बनाइए",
      other: "दूसरा",
      kb: "KB",
      make: "छोटी कीजिए",
      warnText: "PDF छोटी करने के लिए हर पन्ना तस्वीर बन जाता है: इसके बाद लिखाई कॉपी या खोजी नहीं जा सकेगी।",
      already: (size) => `यह पहले से काफ़ी छोटी है (${size}), इसलिए जैसी थी वैसी रखी।`,
      done: (from, to) => `${from} से ${to}।`,
      couldNot: (size) => `इतनी छोटी नहीं हो पाई। सबसे छोटी यह है: ${size}। कम पन्नों के साथ आज़माइए।`,
      keptText: "लिखाई अभी भी लिखाई है: कॉपी और खोजी जा सकती है।",
      badTarget: "10 से 50,000 KB के बीच नाप लिखिए।",
    },
    form: {
      kind: "किसके लिए?",
      photo: "फ़ोटो",
      sign: "हस्ताक्षर",
      custom: "दूसरा नाप",
      check: "ये आम नाप हैं। अपना फ़ॉर्म देखिए: उसमें लिखा होता है कौन-सा नाप चाहिए।",
      width: "चौड़ाई (px)",
      height: "ऊँचाई (px)",
      minKb: "कम से कम (KB)",
      maxKb: "ज़्यादा से ज़्यादा (KB)",
      frame: "डिब्बा चेहरे या हस्ताक्षर पर खिसकाइए। स्लाइडर से डिब्बा बड़ा या छोटा होता है।",
      zoom: "डिब्बे का नाप",
      white: "पीछे का रंग सफ़ेद कीजिए",
      make: "बनाइए",
      fits: (min, max) => `${min}–${max} KB में ठीक`,
      notFit: "KB की सीमा में नहीं आया। डिब्बा छोटा कीजिए, या KB की सीमा बढ़ाइए।",
      padded: "फ़ॉर्म जितना कम से कम नाप माँगता है, उतना करने के लिए फ़ाइल में ख़ाली जगह जोड़ी गई। तस्वीर वही है।",
      badSize: "चौड़ाई और ऊँचाई 20 से 2,000 px हो, और ज़्यादा से ज़्यादा, कम से कम से बड़ा हो।",
    },
    images: {
      tip: "हर पन्ना एक फ़ोटो बनेगा। सब एक साथ भेजिए, या एक-एक करके।",
      format: "फ़ोटो का प्रकार",
      jpg: "JPG",
      jpgLine: "छोटी फ़ाइलें",
      png: "PNG",
      pngLine: "सबसे साफ़ लिखाई",
      quality: "क्वालिटी",
      small: "छोटी",
      normal: "ठीक",
      high: "ऊँची",
      make: "फ़ोटो बनाइए",
      firstOnly: (n, total) => `इस PDF में ${total} पन्ने हैं; पहले ${n} की फ़ोटो बनीं।`,
    },
    lock: {
      add: "पासवर्ड लगाइए",
      take: "पासवर्ड हटाइए",
      addLine: "PDF सिर्फ़ इसी पासवर्ड से खुलेगी।",
      takeLine: "पासवर्ड आपको पता होना चाहिए: यह पासवर्ड तोड़ता नहीं।",
      newPw: "नया पासवर्ड",
      again: "फिर से लिखिए",
      mismatch: "दोनों पासवर्ड एक जैसे नहीं हैं।",
      short: "कम से कम 4 अक्षर या अंक रखिए।",
      latin: "सिर्फ़ अंग्रेज़ी अक्षर, अंक और सादे चिह्न (a–z, 0–9)।",
      makeLock: "PDF लॉक कीजिए",
      makeOpen: "पासवर्ड हटाइए",
      notLocked: "इस PDF पर पासवर्ड नहीं है: कोई भी खोल सकता है।",
      restricted: "यह PDF बिना पासवर्ड खुली, पर प्रिंट या कॉपी पर रोक थी। वह रोक हटा दी गई।",
      alreadyLocked: "इस PDF पर पहले से पासवर्ड है। पहले उसे हटाइए, फिर नया लगाइए।",
      remember: "पासवर्ड सँभालकर रखिए। उसके बिना कोई फ़ाइल नहीं खोल सकता, हम भी नहीं।",
      cleared: "पासवर्ड इसी फ़ोन पर इस्तेमाल हुआ और फिर भुला दिया गया। वह कहीं रखा नहीं गया।",
    },
    sendTool: {
      tip: "फ़ोन की कोई भी फ़ाइल चुनिए (PDF, फ़ोटो, Word फ़ाइल…) और WhatsApp या ईमेल पर भेजिए।",
      limits: "Gmail 25 MB तक की फ़ाइल लेता है। WhatsApp काफ़ी बड़ी फ़ाइल ले लेता है।",
    },
  },

  mr: {
    title: "कागदपत्र",
    titleEm: "मदतनीस",
    lead: "कागदांच्या फोटोंची PDF बनवा, फॉर्मसाठी फाइल लहान करा, फोटो आणि सही योग्य मापात कापा, आणि सगळे WhatsApp वर पाठवा.",
    stays: "तुमच्या फाइल्स तुमच्या फोनमध्येच राहतात. काहीही अपलोड होत नाही.",
    free: "मोफत: साइन-इन नाही, कोणतेही ॲप टाकायची गरज नाही.",
    toolsTitle: "काय करायचे आहे?",
    tools: {
      photos: { name: "फोटोंची PDF", line: "कागदांच्या फोटोंची एक PDF, स्कॅनसारखी" },
      merge: { name: "फाइल्स जोडा", line: "अनेक PDF आणि फोटो, एका PDF मध्ये" },
      pages: { name: "पाने सांभाळा", line: "पाने पुढे-मागे, फिरवा, काढा, वेगळी करा" },
      compress: { name: "फाइल लहान करा", line: "फॉर्मसाठी 100 KB, 200 KB किंवा 1 MB पेक्षा कमी" },
      form: { name: "फॉर्मसाठी फोटो आणि सही", line: "फॉर्म जे माप मागतो, त्याच मापात" },
      images: { name: "PDF चे फोटो", line: "प्रत्येक पान एक फोटो" },
      lock: { name: "PDF ला पासवर्ड", line: "पासवर्ड लावा, किंवा माहीत असलेला पासवर्ड काढा" },
      send: { name: "फाइल पाठवा", line: "कोणतीही फाइल WhatsApp किंवा ईमेलवर" },
    },
    back: "सर्व साधने",
    opening: "उघडत आहे…",
    guide: {
      title: "कागदपत्र मदतनीस कसा वापरावा",
      steps: [
        "एखादे साधन दाबा. ते इथेच उघडेल; मागे जाण्यासाठी सर्व साधने दाबा.",
        "फोनमधून फाइल निवडा, किंवा कॅमेऱ्याने फोटो काढा.",
        "फाइल तयार झाल्यावर ठेवण्यासाठी डाउनलोड दाबा, किंवा WhatsApp किंवा ईमेलवर पाठवण्यासाठी पाठवा दाबा.",
        "तुमच्या फाइल्स फोनबाहेर जात नाहीत: सगळे काम फोनवरच होते.",
      ],
    },

    pickPhotos: "फोटो निवडा",
    pickPhoto: "फोटो निवडा",
    takePhoto: "फोटो काढा",
    pickPdf: "PDF निवडा",
    pickPdfOrPhoto: "PDF किंवा फोटो निवडा",
    pickFiles: "PDF किंवा फोटो निवडा",
    pickAny: "फाइल निवडा",
    addMore: "आणखी जोडा",
    clearAll: "सर्व काढा",
    edit: "काही बदला",
    again: "पुन्हा सुरू करा",

    up: "वर",
    down: "खाली",
    turn: "फिरवा",
    remove: "काढा",
    restore: "परत ठेवा",
    photoN: (n) => `फोटो ${n}`,
    pageN: (n) => `पान ${n}`,
    pagesN: (n) => (n === 1 ? "1 पान" : `${n} पाने`),
    photo: "फोटो",

    working: "काम चालू आहे…",
    checking: "पाहत आहोत…",

    ready: "तयार आहे",
    fileName: "फाइलचे नाव",
    download: "डाउनलोड",
    send: "पाठवा",
    sendHint: "पाठवा दाबल्यावर WhatsApp, Gmail आणि इतर ॲप्स उघडतात.",
    noShare: "या फोनवरून ब्राउझरमधून थेट फाइल पाठवता येत नाही. डाउनलोड दाबा, मग WhatsApp मध्ये अटॅच, मग डॉक्युमेंट दाबून Downloads मधून फाइल निवडा.",
    saved: "सेव्ह झाली. Downloads मध्ये आहे.",
    sendAll: "सर्व पाठवा",
    zipAll: "सर्व एका .zip मध्ये डाउनलोड",
    filesN: (n) => (n === 1 ? "1 फाइल" : `${n} फाइल्स`),

    err: {
      notImage: "इथे फक्त फोटो (JPG किंवा PNG). बाकीच्या फाइल्स सोडल्या.",
      notPdf: "ही PDF फाइल नाही.",
      notPdfOrPhoto: "इथे फक्त PDF आणि फोटो. बाकीच्या फाइल्स सोडल्या.",
      badPhoto: (name) => `हा फोटो उघडला नाही: ${name}. JPG फोटो वापरून पाहा, किंवा कॅमेऱ्याने नवीन फोटो काढा.`,
      badPdf: "ही PDF उघडली नाही. कदाचित खराब आहे, किंवा खरी PDF नाही.",
      tooBig: (mb) => `फोनवर काम करण्यासाठी खूप मोठी आहे (${mb} MB पेक्षा जास्त).`,
      tooMany: (n) => `एका वेळी ${n} फाइल्सपर्यंत. बाकीच्या सोडल्या.`,
      tooManyPages: (n) => `या PDF मध्ये ${n} पेक्षा जास्त पाने आहेत, फोनसाठी खूप जास्त. आधी कमी पाने वेगळी करा.`,
      failed: "काहीतरी चुकले. पुन्हा प्रयत्न करा, किंवा कमी आणि लहान फाइल्ससह.",
      offline: "साधन लोड झाले नाही. इंटरनेट तपासून पुन्हा प्रयत्न करा.",
    },

    lockedTitle: "या PDF ला पासवर्ड आहे",
    lockedLine: "उघडण्यासाठी पासवर्ड लिहा. पासवर्ड याच फोनवर राहतो.",
    password: "पासवर्ड",
    show: "दाखवा",
    hide: "लपवा",
    openIt: "उघडा",
    wrongPassword: "या पासवर्डने उघडली नाही. लहान-मोठी अक्षरे तपासून पुन्हा प्रयत्न करा.",
    hasPassword: "पासवर्ड आहे",

    photos: {
      order: "पाने याच क्रमाने बनतील. फोटो पुढे-मागे करण्यासाठी बाण दाबा.",
      clear: "स्वच्छ करा",
      clearNone: "आहे तसा",
      clearGrey: "स्वच्छ",
      clearBw: "काळा-पांढरा",
      clearLine: "स्वच्छ आणि काळा-पांढरा स्कॅनरसारखे काम करतात: कागद पांढरा आणि अक्षरे गडद.",
      size: "पानाचे माप",
      a4: "A4, कडेला जागा ठेवून",
      same: "फोटोइतके",
      make: "PDF बनवा",
      tip: "चांगल्या स्कॅनसाठी: कागद दिवसाच्या उजेडात सपाट ठेवा आणि फोन त्याच्या बरोबर वर धरा.",
    },
    merge: {
      tip: "फाइल्स याच क्रमाने जोडल्या जातील. फोटो A4 पानावर लागतील.",
      make: "एका PDF मध्ये जोडा",
      needTwo: "किमान दोन फाइल्स टाका.",
    },
    pages: {
      tip: "पाने पुढे-मागे करा, फिरवा किंवा काढा, मग सेव्ह करा. काही पाने नव्या PDF मध्ये काढण्यासाठी ती दाबून निवडा.",
      chosen: (n) => `${n} निवडली`,
      all: "सर्व निवडा",
      none: "एकही नाही",
      save: "PDF सेव्ह करा",
      extract: "निवडलेल्या पानांची नवी PDF",
      each: "प्रत्येक पान वेगळी PDF",
      willGo: "काढले जाईल",
      keepOne: "किमान एक पान ठेवा.",
      pickSome: "आधी पाने निवडा: त्यांवर दाबा.",
      tapToChoose: "निवडण्यासाठी दाबा",
    },
    compress: {
      target: "यापेक्षा लहान करा",
      other: "दुसरे",
      kb: "KB",
      make: "लहान करा",
      warnText: "PDF लहान करण्यासाठी प्रत्येक पान चित्र बनते: यानंतर अक्षरे कॉपी किंवा शोधता येणार नाहीत.",
      already: (size) => `ही आधीच पुरेशी लहान आहे (${size}), म्हणून आहे तशीच ठेवली.`,
      done: (from, to) => `${from} वरून ${to}.`,
      couldNot: (size) => `इतकी लहान झाली नाही. सर्वात लहान ही आहे: ${size}. कमी पानांसह प्रयत्न करा.`,
      keptText: "अक्षरे अजूनही अक्षरेच आहेत: कॉपी आणि शोधता येतात.",
      badTarget: "10 ते 50,000 KB मधील माप लिहा.",
    },
    form: {
      kind: "कशासाठी?",
      photo: "फोटो",
      sign: "सही",
      custom: "दुसरे माप",
      check: "ही नेहमीची मापे आहेत. तुमचा फॉर्म पाहा: त्यात कोणते माप हवे ते लिहिलेले असते.",
      width: "रुंदी (px)",
      height: "उंची (px)",
      minKb: "किमान (KB)",
      maxKb: "कमाल (KB)",
      frame: "चौकट चेहऱ्यावर किंवा सहीवर सरकवा. स्लायडरने चौकट मोठी किंवा लहान होते.",
      zoom: "चौकटीचे माप",
      white: "मागचा रंग पांढरा करा",
      make: "बनवा",
      fits: (min, max) => `${min}–${max} KB मध्ये बसते`,
      notFit: "KB मर्यादेत बसले नाही. चौकट लहान करा, किंवा KB मर्यादा वाढवा.",
      padded: "फॉर्म मागतो तेवढे किमान माप होण्यासाठी फाइलमध्ये रिकामी जागा जोडली. चित्र तेच आहे.",
      badSize: "रुंदी आणि उंची 20 ते 2,000 px असावी, आणि कमाल हे किमानपेक्षा जास्त असावे.",
    },
    images: {
      tip: "प्रत्येक पानाचा एक फोटो बनेल. सगळे एकदम पाठवा, किंवा एकेक करून.",
      format: "फोटोचा प्रकार",
      jpg: "JPG",
      jpgLine: "लहान फाइल्स",
      png: "PNG",
      pngLine: "सर्वात स्पष्ट अक्षरे",
      quality: "दर्जा",
      small: "लहान",
      normal: "साधारण",
      high: "उच्च",
      make: "फोटो बनवा",
      firstOnly: (n, total) => `या PDF मध्ये ${total} पाने आहेत; पहिल्या ${n} पानांचे फोटो बनले.`,
    },
    lock: {
      add: "पासवर्ड लावा",
      take: "पासवर्ड काढा",
      addLine: "PDF फक्त याच पासवर्डने उघडेल.",
      takeLine: "पासवर्ड तुम्हाला माहीत असायला हवा: हे पासवर्ड तोडत नाही.",
      newPw: "नवीन पासवर्ड",
      again: "पुन्हा लिहा",
      mismatch: "दोन्ही पासवर्ड सारखे नाहीत.",
      short: "किमान 4 अक्षरे किंवा अंक ठेवा.",
      latin: "फक्त इंग्रजी अक्षरे, अंक आणि साधी चिन्हे (a–z, 0–9).",
      makeLock: "PDF लॉक करा",
      makeOpen: "पासवर्ड काढा",
      notLocked: "या PDF ला पासवर्ड नाही: कोणीही उघडू शकतो.",
      restricted: "ही PDF पासवर्डशिवाय उघडली, पण प्रिंट किंवा कॉपीवर बंदी होती. ती बंदी काढली.",
      alreadyLocked: "या PDF ला आधीच पासवर्ड आहे. आधी तो काढा, मग नवीन लावा.",
      remember: "पासवर्ड जपून ठेवा. त्याशिवाय कोणीही फाइल उघडू शकत नाही, आम्हीसुद्धा नाही.",
      cleared: "पासवर्ड याच फोनवर वापरला आणि मग विसरला गेला. तो कुठेही ठेवलेला नाही.",
    },
    sendTool: {
      tip: "फोनमधील कोणतीही फाइल निवडा (PDF, फोटो, Word फाइल…) आणि WhatsApp किंवा ईमेलवर पाठवा.",
      limits: "Gmail 25 MB पर्यंतची फाइल घेते. WhatsApp खूप मोठी फाइलही घेते.",
    },
  },

  ur: {
    title: "دستاویز",
    titleEm: "مددگار",
    lead: "کاغذات کی تصویروں سے PDF بنائیے، فارم کے لیے فائل چھوٹی کیجیے، تصویر اور دستخط صحیح ناپ میں کاٹیے، اور سب واٹس ایپ پر بھیجیے۔",
    stays: "آپ کی فائلیں آپ کے فون میں ہی رہتی ہیں۔ کچھ بھی اپ لوڈ نہیں ہوتا۔",
    free: "مفت ہے: نہ سائن اِن، نہ کوئی ایپ ڈالنی۔",
    toolsTitle: "کیا کرنا ہے؟",
    tools: {
      photos: { name: "تصویروں سے PDF", line: "کاغذ کی تصویروں سے ایک PDF، اسکین جیسی" },
      merge: { name: "فائلیں جوڑیے", line: "کئی PDF اور تصویریں، ایک PDF میں" },
      pages: { name: "صفحے سنبھالیے", line: "صفحے آگے پیچھے، گھمائیے، ہٹائیے، الگ کیجیے" },
      compress: { name: "فائل چھوٹی کیجیے", line: "فارم کے لیے \u2066100 KB\u2069، \u2066200 KB\u2069 یا \u20661 MB\u2069 سے کم" },
      form: { name: "فارم کے لیے تصویر اور دستخط", line: "فارم جو ناپ مانگے، اسی ناپ میں" },
      images: { name: "PDF سے تصویریں", line: "ہر صفحہ ایک تصویر" },
      lock: { name: "PDF پر پاس ورڈ", line: "پاس ورڈ لگائیے، یا معلوم پاس ورڈ ہٹائیے" },
      send: { name: "فائل بھیجیے", line: "کوئی بھی فائل واٹس ایپ یا ای میل پر" },
    },
    back: "سارے اوزار",
    opening: "کھل رہا ہے…",
    guide: {
      title: "دستاویز مددگار کیسے چلائیں",
      steps: [
        "کوئی اوزار دبائیے۔ وہ یہیں کھلے گا؛ واپس جانے کے لیے سارے اوزار دبائیے۔",
        "فون سے فائل چنیے، یا کیمرے سے تصویر لیجیے۔",
        "فائل تیار ہونے پر رکھنے کے لیے ڈاؤن لوڈ دبائیے، یا واٹس ایپ یا ای میل پر بھیجنے کے لیے بھیجیے دبائیے۔",
        "آپ کی فائلیں فون سے باہر نہیں جاتیں: سارا کام فون پر ہی ہوتا ہے۔",
      ],
    },

    pickPhotos: "تصویریں چنیے",
    pickPhoto: "تصویر چنیے",
    takePhoto: "تصویر لیجیے",
    pickPdf: "PDF چنیے",
    pickPdfOrPhoto: "PDF یا تصویر چنیے",
    pickFiles: "PDF یا تصویریں چنیے",
    pickAny: "فائل چنیے",
    addMore: "اور جوڑیے",
    clearAll: "سب ہٹائیے",
    edit: "کچھ بدلیے",
    again: "پھر سے شروع",

    up: "اوپر",
    down: "نیچے",
    turn: "گھمائیے",
    remove: "ہٹائیے",
    restore: "واپس رکھیے",
    photoN: (n) => `تصویر ${n}`,
    pageN: (n) => `صفحہ ${n}`,
    pagesN: (n) => (n === 1 ? "1 صفحہ" : `${n} صفحے`),
    photo: "تصویر",

    working: "کام ہو رہا ہے…",
    checking: "دیکھ رہے ہیں…",

    ready: "تیار ہے",
    fileName: "فائل کا نام",
    download: "ڈاؤن لوڈ",
    send: "بھیجیے",
    sendHint: "بھیجیے دبانے پر واٹس ایپ، جی میل اور دوسری ایپس کھلتی ہیں۔",
    noShare: "اس فون سے براؤزر سے سیدھے فائل نہیں بھیج سکتے۔ ڈاؤن لوڈ دبائیے، پھر واٹس ایپ میں اٹیچ، پھر ڈاکیومنٹ دبا کر Downloads سے فائل چنیے۔",
    saved: "محفوظ ہو گئی۔ Downloads میں ہے۔",
    sendAll: "سب بھیجیے",
    zipAll: "سب ایک \u200e.zip\u200e میں ڈاؤن لوڈ",
    filesN: (n) => (n === 1 ? "1 فائل" : `${n} فائلیں`),

    err: {
      notImage: "یہاں صرف تصویریں (JPG یا PNG)۔ باقی فائلیں چھوڑ دی گئیں۔",
      notPdf: "یہ PDF فائل نہیں ہے۔",
      notPdfOrPhoto: "یہاں صرف PDF اور تصویریں۔ باقی فائلیں چھوڑ دی گئیں۔",
      badPhoto: (name) => `یہ تصویر نہیں کھلی: ${name}۔ JPG تصویر آزمائیے، یا کیمرے سے نئی تصویر لیجیے۔`,
      badPdf: "یہ PDF نہیں کھلی۔ شاید خراب ہے، یا اصلی PDF نہیں ہے۔",
      tooBig: (mb) => `فون پر کام کے لیے بہت بڑی ہے (\u2066${mb} MB\u2069 سے زیادہ)۔`,
      tooMany: (n) => `ایک بار میں ${n} فائلوں تک۔ باقی چھوڑ دی گئیں۔`,
      tooManyPages: (n) => `اس PDF میں ${n} سے زیادہ صفحے ہیں، فون کے لیے بہت زیادہ۔ پہلے کم صفحے الگ کیجیے۔`,
      failed: "کچھ گڑبڑ ہو گئی۔ پھر آزمائیے، یا کم اور چھوٹی فائلوں کے ساتھ۔",
      offline: "اوزار لوڈ نہیں ہوا۔ انٹرنیٹ دیکھ کر پھر آزمائیے۔",
    },

    lockedTitle: "اس PDF پر پاس ورڈ ہے",
    lockedLine: "کھولنے کے لیے پاس ورڈ لکھیے۔ پاس ورڈ اسی فون پر رہتا ہے۔",
    password: "پاس ورڈ",
    show: "دکھائیے",
    hide: "چھپائیے",
    openIt: "کھولیے",
    wrongPassword: "اس پاس ورڈ سے نہیں کھلی۔ چھوٹے بڑے حروف دیکھ کر پھر آزمائیے۔",
    hasPassword: "پاس ورڈ لگا ہے",

    photos: {
      order: "صفحے اسی ترتیب میں بنیں گے۔ تصویر آگے پیچھے کرنے کے لیے تیر دبائیے۔",
      clear: "صاف بنائیے",
      clearNone: "جیسی ہے",
      clearGrey: "صاف",
      clearBw: "کالا سفید",
      clearLine: "صاف اور کالا سفید اسکینر جیسا کام کرتے ہیں: کاغذ سفید اور لکھائی گہری۔",
      size: "صفحے کا ناپ",
      a4: "A4، کنارے کے ساتھ",
      same: "تصویر جتنا",
      make: "PDF بنائیے",
      tip: "اچھے اسکین کے لیے: کاغذ کو دن کی روشنی میں سیدھا رکھیے اور فون اس کے ٹھیک اوپر پکڑیے۔",
    },
    merge: {
      tip: "فائلیں اسی ترتیب میں جڑیں گی۔ تصویریں A4 صفحے پر لگیں گی۔",
      make: "ایک PDF میں جوڑیے",
      needTwo: "کم از کم دو فائلیں ڈالیے۔",
    },
    pages: {
      tip: "صفحے آگے پیچھے کیجیے، گھمائیے یا ہٹائیے، پھر محفوظ کیجیے۔ کچھ صفحے نئی PDF میں نکالنے کے لیے انھیں دبا کر چنیے۔",
      chosen: (n) => `${n} چنے`,
      all: "سب چنیے",
      none: "کوئی نہیں",
      save: "PDF محفوظ کیجیے",
      extract: "چنے ہوئے صفحوں کی نئی PDF",
      each: "ہر صفحہ الگ PDF",
      willGo: "ہٹ جائے گا",
      keepOne: "کم از کم ایک صفحہ رکھیے۔",
      pickSome: "پہلے صفحے چنیے: انھیں دبائیے۔",
      tapToChoose: "چننے کے لیے دبائیے",
    },
    compress: {
      target: "اس سے چھوٹی بنائیے",
      other: "دوسرا",
      kb: "KB",
      make: "چھوٹی کیجیے",
      warnText: "PDF چھوٹی کرنے کے لیے ہر صفحہ تصویر بن جاتا ہے: اس کے بعد لکھائی کاپی یا تلاش نہیں ہو سکے گی۔",
      already: (size) => `یہ پہلے سے کافی چھوٹی ہے (${size})، اس لیے جیسی تھی ویسی رکھی۔`,
      done: (from, to) => `${from} سے ${to}۔`,
      couldNot: (size) => `اتنی چھوٹی نہیں ہو پائی۔ سب سے چھوٹی یہ ہے: ${size}۔ کم صفحوں کے ساتھ آزمائیے۔`,
      keptText: "لکھائی اب بھی لکھائی ہے: کاپی اور تلاش ہو سکتی ہے۔",
      badTarget: "\u206610\u2069 سے \u206650,000 KB\u2069 کے بیچ ناپ لکھیے۔",
    },
    form: {
      kind: "کس کے لیے؟",
      photo: "تصویر",
      sign: "دستخط",
      custom: "دوسرا ناپ",
      check: "یہ عام ناپ ہیں۔ اپنا فارم دیکھیے: اس میں لکھا ہوتا ہے کون سا ناپ چاہیے۔",
      width: "چوڑائی (px)",
      height: "اونچائی (px)",
      minKb: "کم از کم (KB)",
      maxKb: "زیادہ سے زیادہ (KB)",
      frame: "ڈبا چہرے یا دستخط پر کھسکائیے۔ سلائیڈر سے ڈبا بڑا یا چھوٹا ہوتا ہے۔",
      zoom: "ڈبے کا ناپ",
      white: "پیچھے کا رنگ سفید کیجیے",
      make: "بنائیے",
      fits: (min, max) => `\u2066${min}–${max} KB\u2069 میں ٹھیک`,
      notFit: "KB کی حد میں نہیں آیا۔ ڈبا چھوٹا کیجیے، یا KB کی حد بڑھائیے۔",
      padded: "فارم جتنا کم از کم ناپ مانگتا ہے، اتنا کرنے کے لیے فائل میں خالی جگہ جوڑی گئی۔ تصویر وہی ہے۔",
      badSize: "چوڑائی اور اونچائی \u206620\u2069 سے \u20662,000 px\u2069 ہو، اور زیادہ سے زیادہ، کم از کم سے بڑا ہو۔",
    },
    images: {
      tip: "ہر صفحہ ایک تصویر بنے گا۔ سب ایک ساتھ بھیجیے، یا ایک ایک کر کے۔",
      format: "تصویر کی قسم",
      jpg: "JPG",
      jpgLine: "چھوٹی فائلیں",
      png: "PNG",
      pngLine: "سب سے صاف لکھائی",
      quality: "معیار",
      small: "چھوٹا",
      normal: "ٹھیک",
      high: "اونچا",
      make: "تصویریں بنائیے",
      firstOnly: (n, total) => `اس PDF میں ${total} صفحے ہیں؛ پہلے ${n} صفحوں کی تصویریں بنیں۔`,
    },
    lock: {
      add: "پاس ورڈ لگائیے",
      take: "پاس ورڈ ہٹائیے",
      addLine: "PDF صرف اسی پاس ورڈ سے کھلے گی۔",
      takeLine: "پاس ورڈ آپ کو معلوم ہونا چاہیے: یہ پاس ورڈ توڑتا نہیں۔",
      newPw: "نیا پاس ورڈ",
      again: "پھر سے لکھیے",
      mismatch: "دونوں پاس ورڈ ایک جیسے نہیں ہیں۔",
      short: "کم از کم 4 حروف یا ہندسے رکھیے۔",
      latin: "صرف انگریزی حروف، ہندسے اور سادہ نشان (a–z، 0–9)۔",
      makeLock: "PDF لاک کیجیے",
      makeOpen: "پاس ورڈ ہٹائیے",
      notLocked: "اس PDF پر پاس ورڈ نہیں ہے: کوئی بھی کھول سکتا ہے۔",
      restricted: "یہ PDF بغیر پاس ورڈ کھلی، مگر پرنٹ یا کاپی پر روک تھی۔ وہ روک ہٹا دی گئی۔",
      alreadyLocked: "اس PDF پر پہلے سے پاس ورڈ ہے۔ پہلے اسے ہٹائیے، پھر نیا لگائیے۔",
      remember: "پاس ورڈ سنبھال کر رکھیے۔ اس کے بغیر کوئی فائل نہیں کھول سکتا، ہم بھی نہیں۔",
      cleared: "پاس ورڈ اسی فون پر استعمال ہوا اور پھر بھلا دیا گیا۔ وہ کہیں رکھا نہیں گیا۔",
    },
    sendTool: {
      tip: "فون کی کوئی بھی فائل چنیے (PDF، تصویر، Word فائل…) اور واٹس ایپ یا ای میل پر بھیجیے۔",
      limits: "جی میل \u206625 MB\u2069 تک کی فائل لیتا ہے۔ واٹس ایپ کافی بڑی فائل لے لیتا ہے۔",
    },
  },
  ar: {
    title: "مساعد",
    titleEm: "المستندات",
    lead: "حوّل صور الأوراق إلى PDF، وصغّر الملف بما يكفي للاستمارة، وقُصّ الصورة والتوقيع بالمقاس المطلوب، وأرسل كل ذلك عبر واتساب.",
    stays: "ملفاتك تبقى على هاتفك. لا يُرفَع أي شيء.",
    free: "مجاني، بلا تسجيل دخول ولا تطبيق تحتاج إلى تثبيته.",
    toolsTitle: "ماذا تريد أن تفعل؟",
    tools: {
      photos: { name: "من الصور إلى PDF", line: "صور الأوراق في ملف PDF واحد، مثل الماسح الضوئي" },
      merge: { name: "دمج الملفات", line: "عدة ملفات PDF وصور في PDF واحد" },
      pages: { name: "ترتيب الصفحات", line: "انقل الصفحات أو أدِرها أو احذفها أو استخرجها" },
      compress: { name: "تصغير ملف", line: "أقل من \u2066100 KB\u2069 أو \u2066200 KB\u2069 أو \u20661 MB\u2069 للاستمارة" },
      form: { name: "صورة وتوقيع للاستمارات", line: "بالمقاس الذي تطلبه الاستمارة" },
      images: { name: "من PDF إلى صور", line: "كل صفحة صورة" },
      lock: { name: "قفل PDF أو فتحه", line: "أضف كلمة مرور، أو أزِل كلمة تعرفها" },
      send: { name: "إرسال ملف", line: "أي ملف إلى واتساب أو البريد الإلكتروني" },
    },
    back: "كل الأدوات",
    opening: "جارٍ الفتح…",
    guide: {
      title: "كيف تستخدم مساعد المستندات",
      steps: [
        "اضغط على أداة. تُفتح هنا؛ اضغط 'كل الأدوات' للعودة.",
        "اختر ملفات من هاتفك، أو التقط صورة بالكاميرا.",
        "عندما يجهز الملف، اضغط 'تنزيل' لحفظه، أو 'إرسال' لمشاركته عبر واتساب أو البريد الإلكتروني.",
        "ملفاتك لا تغادر هاتفك أبدًا: كل العمل يتم عليه.",
      ],
    },

    pickPhotos: "اختر صورًا",
    pickPhoto: "اختر صورة",
    takePhoto: "التقط صورة",
    pickPdf: "اختر ملف PDF",
    pickPdfOrPhoto: "اختر PDF أو صورة",
    pickFiles: "اختر ملفات PDF أو صورًا",
    pickAny: "اختر ملفًا",
    addMore: "أضف المزيد",
    clearAll: "إزالة الكل",
    edit: "غيّر شيئًا",
    again: "ابدأ من جديد",

    up: "إلى الأعلى",
    down: "إلى الأسفل",
    turn: "تدوير",
    remove: "إزالة",
    restore: "إرجاع",
    photoN: (n) => `الصورة ${n}`,
    pageN: (n) => `الصفحة ${n}`,
    pagesN: (n) => arPages(n),
    photo: "صورة",

    working: "جارٍ العمل…",
    checking: "جارٍ الفحص…",

    ready: "جاهز",
    fileName: "اسم الملف",
    download: "تنزيل",
    send: "إرسال",
    sendHint: "زر الإرسال يفتح واتساب وجيميل وتطبيقاتك الأخرى.",
    noShare: "هذا الهاتف لا يستطيع إرسال الملفات مباشرة من المتصفح. اضغط 'تنزيل'، ثم في واتساب اضغط 'إرفاق'، ثم 'مستند'، واختر الملف من Downloads.",
    saved: "تم الحفظ. الملف في Downloads.",
    sendAll: "أرسل الكل",
    zipAll: "نزّل الكل في ملف \u200e.zip\u200e واحد",
    filesN: (n) => arFiles(n),

    err: {
      notImage: "الصور فقط هنا (JPG أو PNG). تُركت الملفات الأخرى.",
      notPdf: "هذا ليس ملف PDF.",
      notPdfOrPhoto: "ملفات PDF والصور فقط هنا. تُركت الملفات الأخرى.",
      badPhoto: (name) => `تعذّر فتح هذه الصورة: ${name}. جرّب صورة JPG، أو التقط صورة جديدة بالكاميرا.`,
      badPdf: "تعذّر فتح ملف PDF هذا. قد يكون تالفًا، أو ليس PDF حقيقيًا.",
      tooBig: (mb) => `كبير جدًا للعمل عليه في الهاتف (أكثر من \u2066${mb} MB\u2069).`,
      tooMany: (n) => `حتى ${arFiles(n)} في المرة الواحدة. تُركت البقية.`,
      tooManyPages: (n) => `في ملف PDF هذا أكثر من ${arPages(n)}، وهذا كثير على الهاتف. استخرج صفحات أقل أولًا.`,
      failed: "حدث خطأ ما. حاول مرة أخرى، أو بملفات أقل أو أصغر.",
      offline: "تعذّر تحميل الأداة. تحقق من الإنترنت وحاول مرة أخرى.",
    },

    lockedTitle: "لملف PDF هذا كلمة مرور",
    lockedLine: "اكتب كلمة المرور لفتحه. كلمة المرور تبقى على هذا الهاتف.",
    password: "كلمة المرور",
    show: "إظهار",
    hide: "إخفاء",
    openIt: "افتح",
    wrongPassword: "كلمة المرور هذه لم تفتحه. تحقق من الأحرف الصغيرة والكبيرة وحاول مرة أخرى.",
    hasPassword: "عليه كلمة مرور",

    photos: {
      order: "تخرج الصفحات بهذا الترتيب. استخدم الأسهم لنقل صورة.",
      clear: "اجعلها واضحة",
      clearNone: "كما هي",
      clearGrey: "واضحة",
      clearBw: "أبيض وأسود",
      clearLine: "'واضحة' و'أبيض وأسود' تعملان مثل الماسح الضوئي: تصبح الورقة بيضاء والكتابة داكنة.",
      size: "مقاس الصفحة",
      a4: "A4، مع هامش",
      same: "مثل الصورة",
      make: "اصنع PDF",
      tip: "لمسح جيد: ضع الورقة مستوية في ضوء النهار، وأمسك الهاتف مستقيمًا فوقها.",
    },
    merge: {
      tip: "تُدمَج الملفات بهذا الترتيب. توضع الصور على صفحات A4.",
      make: "ادمج في PDF واحد",
      needTwo: "أضف ملفين على الأقل.",
    },
    pages: {
      tip: "انقل الصفحات أو أدِرها أو احذفها، ثم احفظ. لاستخراج بعض الصفحات في PDF جديد، اضغط عليها لاختيارها.",
      chosen: (n) => `المختار: ${n}`,
      all: "اختر الكل",
      none: "إلغاء الاختيار",
      save: "احفظ PDF",
      extract: "PDF جديد من الصفحات المختارة",
      each: "كل صفحة في PDF مستقل",
      willGo: "ستُحذف",
      keepOne: "أبقِ صفحة واحدة على الأقل.",
      pickSome: "اختر الصفحات أولًا: اضغط عليها.",
      tapToChoose: "اضغط للاختيار",
    },
    compress: {
      target: "اجعله أصغر من",
      other: "غير ذلك",
      kb: "KB",
      make: "صغّره",
      warnText: "لتصغير PDF، تتحول كل صفحة إلى صورة: بعد ذلك لا يمكن نسخ كلماته أو البحث فيها.",
      already: (size) => `إنه صغير بما يكفي من قبل (${size})، لذلك بقي كما هو.`,
      done: (from, to) => `من ${from} إلى ${to}.`,
      couldNot: (size) => `تعذّر تصغيره إلى هذا الحد. هذا أصغر ما يصل إليه: ${size}. جرّب بصفحات أقل.`,
      keptText: "كلماته ما زالت كلمات: يمكن نسخها والبحث فيها.",
      badTarget: "اكتب مقاسًا من \u206610\u2069 إلى \u206650,000 KB\u2069.",
    },
    form: {
      kind: "لأي غرض؟",
      photo: "صورة",
      sign: "توقيع",
      custom: "مقاس آخر",
      check: "هذه مقاسات شائعة. راجع استمارتك: فيها المقاس المطلوب.",
      width: "العرض (px)",
      height: "الارتفاع (px)",
      minKb: "على الأقل (KB)",
      maxKb: "على الأكثر (KB)",
      frame: "اسحب المربع إلى الوجه أو التوقيع. شريط التمرير يكبّر المربع أو يصغّره.",
      zoom: "حجم المربع",
      white: "اجعل الخلفية بيضاء",
      make: "اصنعها",
      fits: (min, max) => `ضمن \u2066${min}–${max} KB\u2069`,
      notFit: "تعذّر البقاء ضمن حد KB. صغّر المربع، أو كبّر حد KB.",
      padded: "أُضيفت مساحة فارغة داخل الملف للوصول إلى أصغر مقاس تطلبه الاستمارة. الصورة نفسها لم تتغير.",
      badSize: "يجب أن يكون العرض والارتفاع من \u206620\u2069 إلى \u20662,000 px\u2069، وأن يكون 'على الأكثر' أكبر من 'على الأقل'.",
    },
    images: {
      tip: "تصبح كل صفحة صورة. أرسلها كلها مرة واحدة، أو واحدة واحدة.",
      format: "نوع الصورة",
      jpg: "JPG",
      jpgLine: "ملفات أصغر",
      png: "PNG",
      pngLine: "أوضح كتابة",
      quality: "الجودة",
      small: "صغيرة",
      normal: "عادية",
      high: "عالية",
      make: "اصنع الصور",
      firstOnly: (n, total) => `في ملف PDF هذا ${arPages(total)}؛ صُنعت الصور لأول ${n} منها.`,
    },
    lock: {
      add: "أضف كلمة مرور",
      take: "أزِل كلمة المرور",
      addLine: "لن يُفتح ملف PDF إلا بكلمة المرور هذه.",
      takeLine: "يجب أن تعرف كلمة المرور: هذه الأداة لا تكسر كلمات المرور.",
      newPw: "كلمة مرور جديدة",
      again: "اكتبها مرة أخرى",
      mismatch: "كلمتا المرور غير متطابقتين.",
      short: "استخدم 4 أحرف أو أرقام على الأقل.",
      latin: "استخدم الأحرف الإنجليزية والأرقام والعلامات البسيطة فقط (a–z، 0–9).",
      makeLock: "اقفل ملف PDF",
      makeOpen: "أزِل كلمة المرور",
      notLocked: "ليس لملف PDF هذا كلمة مرور: يستطيع أي شخص فتحه.",
      restricted: "فُتح ملف PDF هذا بلا كلمة مرور، لكنه كان مقفلًا ضد الطباعة أو النسخ. أُزيلت هذه الأقفال الآن.",
      alreadyLocked: "لملف PDF هذا كلمة مرور من قبل. أزِلها أولًا، ثم أضف كلمة جديدة.",
      remember: "احفظ كلمة المرور جيدًا. بدونها لا يستطيع أحد فتح الملف، ولا حتى نحن.",
      cleared: "استُخدمت كلمة المرور على هذا الهاتف ثم نُسيت. لا تُحفظ في أي مكان.",
    },
    sendTool: {
      tip: "اختر أي ملف على هاتفك (PDF، صورة، ملف Word…) لإرساله عبر واتساب أو البريد الإلكتروني.",
      limits: "يقبل جيميل ملفات حتى \u206625 MB\u2069. ويقبل واتساب ملفات أكبر بكثير.",
    },
  },
};
