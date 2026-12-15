"use client";

import { Go } from "@/components/site/go";
import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { HTML_LANG, RTL, type Lang } from "@/lib/lang";
import type { findLocally as FindLocally } from "@/lib/find-places";
import type { FindResult } from "@/lib/find-intents";
import { PlaceIcon } from "./place-icon";
import { NamazWhere } from "./namaz-where";
import s from "./find-box.module.css";

type Result = FindResult;

interface Words {
  title: string;
  hint: string;
  find: string;
  looking: string;
  note: string;
  nothing: string;
  busy: string;
  open: (page: string) => string;
  more: string;
  try: string;
  examples: string[];
  mic: string;
  stop: string;
  stopShort: string;
  listening: string;
  blocked: string;
  silent: string;
  failed: string;
}

const W: Record<Lang, Words> = {
  en: {
    title: "Ask Pewe anything",
    hint: "Gold rate, next bus…",
    find: "Ask",
    looking: "Looking…",
    note: "A quick guide. For anything important, ask the office.",
    nothing: "Nothing found. Try other words, or open the Menu.",
    busy: "Too many questions just now. Try again in a little while.",
    open: (p) => `Open ${p}`,
    more: "Also see",
    try: "Try asking",
    examples: ["Gold rate", "Next bus to Chiplun", "Isha jamaat", "Dirham rate", "Will it rain today?", "Next bank holiday", "Petrol price", "Next namaz", "Cricket today"],
    mic: "Ask by speaking",
    stop: "Stop listening",
    stopShort: "Stop",
    listening: "Listening… speak now",
    blocked: "The microphone is blocked. Allow it for this site, or type instead.",
    silent: "Didn't hear anything. Tap the mic and speak again.",
    failed: "Couldn't listen just now. Please type your question.",
  },
  hn: {
    title: "Pewe se kuch bhi poochhiye",
    hint: "Sona bhaav, agli bus…",
    find: "Poochhiye",
    looking: "Dekh rahe hain…",
    note: "Ek jaldi jawaab. Zaroori baat office se poochhiye.",
    nothing: "Kuch nahin mila. Doosre shabd likhiye, ya Menu kholiye.",
    busy: "Abhi bahut sawaal aa rahe hain. Thodi der baad koshish kariye.",
    open: (p) => `${p} kholiye`,
    more: "Yeh bhi dekhiye",
    try: "Aise poochhiye",
    examples: ["Sone ka bhaav", "Chiplun ki agli bus", "Isha ki jamaat", "Dirham ka rate", "Aaj baarish hogi?", "Bank chhutti kab hai", "Petrol ka bhaav", "Agli namaz", "Aaj ka match"],
    mic: "Bolkar poochhiye",
    stop: "Sunna band kariye",
    stopShort: "Band",
    listening: "Sun rahe hain… boliye",
    blocked: "Mic band hai. Is site ke liye mic allow kariye, ya likhiye.",
    silent: "Kuch sunaai nahin diya. Mic dabaakar phir boliye.",
    failed: "Abhi sun nahin paaye. Sawaal likh dijiye.",
  },
  hi: {
    title: "पेवे से कुछ भी पूछिए",
    hint: "सोने का भाव, अगली बस…",
    find: "पूछिए",
    looking: "देख रहे हैं…",
    note: "एक छोटा जवाब। ज़रूरी बात दफ़्तर से पूछिए।",
    nothing: "कुछ नहीं मिला। दूसरे शब्द लिखिए, या मेन्यू खोलिए।",
    busy: "अभी बहुत सवाल आ रहे हैं। थोड़ी देर बाद कोशिश कीजिए।",
    open: (p) => `${p} खोलिए`,
    more: "यह भी देखिए",
    try: "ऐसे पूछिए",
    examples: ["सोने का भाव", "चिपलून की अगली बस", "इशा की जमात", "दिरहम का रेट", "आज बारिश होगी?", "बैंक की छुट्टी कब है", "पेट्रोल का भाव", "अगली नमाज़", "आज का मैच"],
    mic: "बोलकर पूछिए",
    stop: "सुनना बंद कीजिए",
    stopShort: "रोकिए",
    listening: "सुन रहे हैं… बोलिए",
    blocked: "माइक बंद है। इस साइट के लिए माइक की अनुमति दीजिए, या लिखिए।",
    silent: "कुछ सुनाई नहीं दिया। माइक दबाकर फिर बोलिए।",
    failed: "अभी सुन नहीं पाए। सवाल लिख दीजिए।",
  },
  mr: {
    title: "पेवेला काहीही विचारा",
    hint: "सोन्याचा भाव, पुढची बस…",
    find: "विचारा",
    looking: "पाहत आहे…",
    note: "छोटे उत्तर. महत्त्वाचे असल्यास कार्यालयाला विचारा.",
    nothing: "काही सापडले नाही. दुसरे शब्द लिहा, किंवा मेनू उघडा.",
    busy: "आत्ता खूप प्रश्न येत आहेत. थोड्या वेळाने पुन्हा प्रयत्न करा.",
    open: (p) => `${p} उघडा`,
    more: "हेही पाहा",
    try: "असे विचारा",
    examples: ["सोन्याचा भाव", "चिपळूणची पुढची बस", "ईशाची जमात", "दिरहमचा दर", "आज पाऊस पडेल का?", "बँकेला सुट्टी कधी", "पेट्रोलचा भाव", "पुढची नमाज", "आजचा सामना"],
    mic: "बोलून विचारा",
    stop: "ऐकणे थांबवा",
    stopShort: "थांबवा",
    listening: "ऐकत आहे… बोला",
    blocked: "माइक बंद आहे. या साइटसाठी माइकला परवानगी द्या, किंवा लिहा.",
    silent: "काही ऐकू आले नाही. माइक दाबून पुन्हा बोला.",
    failed: "आत्ता ऐकता आले नाही. प्रश्न लिहा.",
  },
  ur: {
    title: "پیوے سے کچھ بھی پوچھیے",
    hint: "سونے کا بھاؤ، اگلی بس…",
    find: "پوچھیے",
    looking: "دیکھ رہے ہیں…",
    note: "ایک مختصر جواب۔ ضروری بات دفتر سے پوچھیے۔",
    nothing: "کچھ نہیں ملا۔ دوسرے الفاظ لکھیے، یا مینو کھولیے۔",
    busy: "ابھی بہت سوال آ رہے ہیں۔ تھوڑی دیر بعد کوشش کیجیے۔",
    open: (p) => `${p} کھولیے`,
    more: "یہ بھی دیکھیے",
    try: "ایسے پوچھیے",
    examples: ["سونے کا بھاؤ", "چپلون کی اگلی بس", "عشاء کی جماعت", "درہم کا ریٹ", "آج بارش ہوگی؟", "بینک کی چھٹی کب ہے", "پیٹرول کا بھاؤ", "اگلی نماز", "آج کا میچ"],
    mic: "بول کر پوچھیے",
    stop: "سننا بند کیجیے",
    stopShort: "روکیے",
    listening: "سن رہے ہیں… بولیے",
    blocked: "مائیک بند ہے۔ اس سائٹ کے لیے مائیک کی اجازت دیجیے، یا لکھیے۔",
    silent: "کچھ سنائی نہیں دیا۔ مائیک دبا کر پھر بولیے۔",
    failed: "ابھی سن نہیں سکے۔ سوال لکھ دیجیے۔",
  },
  ar: {
    title: "اسأل بيوي أي شيء",
    hint: "سعر الذهب، الحافلة التالية…",
    find: "اسأل",
    looking: "نبحث…",
    note: "دليل سريع. لأي أمر مهم، اسأل المكتب.",
    nothing: "لم نجد شيئًا. جرّب كلمات أخرى، أو افتح القائمة.",
    busy: "أسئلة كثيرة الآن. حاول مرة أخرى بعد قليل.",
    open: (p) => `افتح ${p}`,
    more: "انظر أيضًا",
    try: "جرّب أن تسأل",
    examples: ["سعر الذهب", "الحافلة التالية إلى تشيبلون", "جماعة العشاء", "سعر الدرهم", "هل ستمطر اليوم؟", "عطلة البنك القادمة", "سعر البنزين", "الصلاة القادمة", "كريكيت اليوم"],
    mic: "اسأل بصوتك",
    stop: "أوقف الاستماع",
    stopShort: "إيقاف",
    listening: "نستمع… تكلّم الآن",
    blocked: "الميكروفون محظور. اسمح به لهذا الموقع، أو اكتب بدلًا من ذلك.",
    silent: "لم نسمع شيئًا. اضغط على الميكروفون وتكلّم مرة أخرى.",
    failed: "لم نتمكن من الاستماع الآن. من فضلك اكتب سؤالك.",
  },
};

/** The language the phone listens for. Chrome writes Hindi in Devanagari, which the search reads as well as Roman letters. */
const SPEECH: Record<Lang, string> = { en: "en-IN", hn: "hi-IN", hi: "hi-IN", mr: "mr-IN", ur: "ur-IN", ar: "ar-SA" };

/* The browser's own speech recognition (Chrome, Edge, Safari; not Firefox). Not in every TypeScript DOM library, so its few parts are named here. */
interface Heard {
  isFinal: boolean;
  0: { transcript: string };
}
interface Recognition {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((e: { results: ArrayLike<Heard> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
}
type RecognitionCtor = new () => Recognition;
const speechCtor = (): RecognitionCtor | null => {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
};
const never = () => () => {};

type MicNote = "" | "blocked" | "silent" | "failed";

/**
 * In Urdu, written right to left, a number with its sign ("₹7,250", "25°", "7:45 pm", "62%") is kept
 * together and left to right, so the rupee sign and the degree stay on the number's own side.
 */
const NUMBER_RUN = /(?:₹\s?)?\d[\d,.:]*(?:\s?[–-]\s?\d[\d,.:]*)?(?:\s?(?:°C?|%|am|pm|AM|PM))?/g;
function ltrNumbers(text: string): string {
  return text.replace(NUMBER_RUN, (m) => `\u2066${m}\u2069`);
}

/**
 * The search box: type or speak anything, in any of the five languages or in
 * one's own words. As you type it shows where on the site to go. "Ask" gets
 * the answer itself where the site has it today (the gold rate, the next
 * bus, the jamaat, the rain) in big numbers, with the page to open; and a
 * short reply for anything else.
 */
export function FindBox({ lang, onGo, autoFocus = false, band = false, skin }: { lang: Lang; onGo?: () => void; autoFocus?: boolean; /** on the front page's navy band at the top */ band?: boolean; /** "live": the new front page's big box on ink */ skin?: "live" }) {
  const w = W[lang];
  const [q, setQ] = useState("");
  const [res, setRes] = useState<Result | null>(null);
  const [asked, setAsked] = useState("");
  const [working, setWorking] = useState(false);
  const [listening, setListening] = useState(false);
  const [micNote, setMicNote] = useState<MicNote>("");
  const [set, setSet] = useState(0);
  const [still, setStill] = useState(false);
  const box = useRef<HTMLInputElement>(null);
  const busy = useRef(false);
  const rec = useRef<Recognition | null>(null);
  const id = useId();
  // the mic only where the browser can listen; the server's page never has it
  const canSpeak = useSyncExternalStore(never, () => !!speechCtor(), () => false);
  // the list of places is fetched when the person comes to the box (pointer, focus or typing), not with the page
  const [finder, setFinder] = useState<typeof FindLocally | null>(null);
  const loadFinder = () => {
    if (finder) return Promise.resolve(finder);
    return import("@/lib/find-places").then((m) => {
      setFinder(() => m.findLocally);
      return m.findLocally;
    });
  };
  // as you type: the places the words point to, at once, on the phone
  const quick = useMemo(() => (finder && q.trim().length >= 2 ? finder(q).slice(0, 3) : []), [finder, q]);
  const showQuick = !res || asked !== q.trim();

  // three examples at a time, changing every few seconds until the person starts (and not at all for those who ask for less motion)
  useEffect(() => {
    if (still || typeof window === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => setSet((x) => (x + 1) % 3), 6000);
    return () => window.clearInterval(t);
  }, [still]);
  useEffect(() => () => rec.current?.abort(), []);

  const ask = async (text0?: string) => {
    const text = (text0 ?? q).trim().slice(0, 200);
    if (text.length < 2 || busy.current) return;
    busy.current = true;
    setWorking(true);
    setStill(true);
    setAsked(text);
    try {
      const r = await fetch("/api/find", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ q: text, lang }) });
      setRes((await r.json()) as Result);
    } catch {
      const findLocally = await loadFinder().catch(() => null);
      setRes({ places: (findLocally ? findLocally(text).slice(0, 3) : []).map((x) => ({ id: x.place.id, href: x.place.href, name: x.place.name[lang] })), answer: null });
    } finally {
      busy.current = false;
      setWorking(false);
    }
  };

  const listen = () => {
    if (listening) {
      rec.current?.stop();
      return;
    }
    const Ctor = speechCtor();
    if (!Ctor) return;
    let heard = "";
    let tries = 0;
    const start = (code: string) => {
      const r = new Ctor();
      r.lang = code;
      r.interimResults = true;
      r.maxAlternatives = 1;
      r.continuous = false;
      let retry = false;
      r.onresult = (e) => {
        let text = "";
        for (let i = 0; i < e.results.length; i++) text += e.results[i][0].transcript;
        heard = text.slice(0, 200);
        setQ(heard);
      };
      r.onerror = (e) => {
        // Urdu: some phones know it only as Pakistan's
        if (e.error === "language-not-supported" && code === "ur-IN" && tries === 0) retry = true;
        else if (e.error === "not-allowed" || e.error === "service-not-allowed") setMicNote("blocked");
        else if (e.error === "no-speech") setMicNote("silent");
        else if (e.error !== "aborted") setMicNote("failed");
      };
      r.onend = () => {
        rec.current = null;
        if (retry) {
          tries++;
          start("ur-PK");
          return;
        }
        setListening(false);
        if (heard.trim().length >= 2) void ask(heard);
      };
      try {
        r.start();
        rec.current = r;
        setListening(true);
        setMicNote("");
        setStill(true);
      } catch {
        setListening(false);
        setMicNote("failed");
      }
    };
    start(SPEECH[lang]);
  };

  const pick = (text: string) => {
    setQ(text);
    void ask(text);
  };

  const shown = !showQuick && res ? res : null;
  const open = shown?.open ?? null;
  const places = showQuick
    ? quick.map((x) => ({ id: x.place.id, href: x.place.href, name: x.place.name[lang] }))
    : (res?.places ?? []).filter((p) => !open || p.href !== open.href);
  const hasCard = !!shown && (!!shown.answer || !!shown.facts?.length || !!open);
  // the answer and its facts are in the language the question was typed in, which may not be the site's (and may run the other way)
  const said = shown?.lang ?? lang;
  const saidIn = { lang: HTML_LANG[said], dir: RTL[said] ? "rtl" : "ltr" } as const;
  const keep = (text: string) => (RTL[said] ? ltrNumbers(text) : text);
  const examples = w.examples.slice(set * 3, set * 3 + 3);
  const arrow = RTL[lang] ? "←" : "→";

  return (
    <div className={`${s.box} ${band ? s.band : ""} ${skin === "live" ? s.live : ""}`} lang={HTML_LANG[lang]} dir={RTL[lang] ? "rtl" : undefined} onPointerEnter={() => {
        setStill(true);
        void loadFinder().catch(() => {});
      }} onFocus={() => {
        setStill(true);
        void loadFinder().catch(() => {});
      }}>
      <form
        className={s.form}
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          void ask();
        }}
      >
        <label className={s.label} htmlFor={id}>
          {w.title}
        </label>
        <div className={s.row}>
          <span className={s.icon} aria-hidden="true">
            <PlaceIcon name="search" size={20} />
          </span>
          <input
            ref={box}
            id={id}
            className={s.input}
            type="search"
            enterKeyHint="search"
            autoComplete="off"
            autoFocus={autoFocus}
            maxLength={200}
            placeholder={w.hint}
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          {canSpeak && (
            <button
              type="button"
              className={`${s.mic} ${listening ? s.micOn : ""}`}
              onClick={listen}
              aria-label={listening ? w.stop : w.mic}
              aria-pressed={listening}
              title={listening ? w.stop : w.mic}
            >
              {listening ? (
                <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
                  <rect x="3" y="3" width="12" height="12" fill="currentColor" />
                </svg>
              ) : (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" aria-hidden="true">
                  <rect x="9" y="3" width="6" height="11" />
                  <path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8" />
                </svg>
              )}
            </button>
          )}
          <button className={s.go} type="submit" disabled={working || q.trim().length < 2} aria-label={working ? w.looking : w.find}>
            {/* on the smallest phones the word gives way to an arrow, so the field keeps its room */}
            <span className={s.goWord}>{working ? w.looking : w.find}</span>
            <span className={s.goArrow} aria-hidden="true">
              {working ? "…" : arrow}
            </span>
          </button>
        </div>
      </form>

      {listening && (
        <p className={s.listening} role="status">
          <span className={s.dot} aria-hidden="true" />
          {w.listening}
          <button type="button" className={s.stop} onClick={() => rec.current?.stop()}>
            {w.stopShort}
          </button>
        </p>
      )}
      {!listening && micNote && (
        <p className={s.micNote} role="status">
          {w[micNote]}
        </p>
      )}

      {!q.trim() && !listening && (
        <div className={s.chips} role="group" aria-label={w.try}>
          <span className={s.try}>{w.try}:</span>
          {examples.map((x) => (
            <button key={x} type="button" className={s.chip} onClick={() => pick(x)}>
              {x}
            </button>
          ))}
        </div>
      )}

      <div aria-live="polite">
        {hasCard && shown && (
          <div className={s.card}>
            {shown.answer && (
              <p className={s.say} {...saidIn}>
                {keep(shown.answer)}
              </p>
            )}
            {!!shown.facts?.length && (
              <dl className={s.facts} {...saidIn}>
                {shown.facts.map((f, i) => (
                  <div key={i} className={s.fact}>
                    <dt>{f.label}</dt>
                    <dd className={[...f.value].length > 11 ? s.long : undefined}>
                      <bdi>{keep(f.value)}</bdi>
                    </dd>
                  </div>
                ))}
              </dl>
            )}
            {/* namaz, Sehri or Iftar times: small, whose clock they are (for those asking from the Gulf) */}
            {shown.namazTimes && <NamazWhere lang={said} className={s.note} />}
            {open && (
              <Go className={s.open} href={open.href} onClick={onGo}>
                {w.open(open.name)} <span aria-hidden="true">{arrow}</span>
              </Go>
            )}
            {shown.kind === "guide" && shown.answer && <p className={s.note}>{w.note}</p>}
          </div>
        )}
        {shown && !hasCard && !shown.places.length && <p className={s.none}>{shown.busy ? w.busy : w.nothing}</p>}
      </div>
      {places.length > 0 && (
        <div className={s.places}>
          {hasCard && <p className={s.more}>{w.more}</p>}
          {places.map((p) => (
            <Go key={p.id} className={s.place} href={p.href} onClick={onGo}>
              {p.name} <span aria-hidden="true">{arrow}</span>
            </Go>
          ))}
        </div>
      )}
    </div>
  );
}
