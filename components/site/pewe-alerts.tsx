"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { peweSettings, testPewe, turnOffPewe, turnOnPewe } from "@/app/(site)/push-actions";
import { HTML_LANG, RTL, type Lang } from "@/lib/lang";
import a from "./pewe-alerts.module.css";

/**
 * Notifications for anyone with the Pewe app, no login: a death, a meeting,
 * a new post on the board, a message from the Society, and a short note each
 * morning. The card on the front page turns them on in one tap; "Notifications"
 * at the foot of every page chooses what to hear, sends a test, or turns them off.
 */

type State = "unknown" | "cannot" | "iphone" | "denied" | "off" | "busy" | "on";
type Posts = "all" | "village" | "none";
interface Prefs {
  posts: Posts;
  morning: boolean;
}
const DEFAULT: Prefs = { posts: "all", morning: true };
const LATER = "psws-alerts-later";
const CHANGED = "psws:alerts";

const WORDS: Record<
  Lang,
  {
    title: string;
    line: string;
    turnOn: string;
    busy: string;
    notNow: string;
    on: string;
    test: string;
    testSent: string;
    testFail: string;
    denied: string;
    cannot: string;
    iphone: string;
    button: string;
    every: string;
    village: string;
    noPosts: string;
    morning: string;
    save: string;
    saved: string;
    off: string;
    offDone: string;
    close: string;
    problem: string;
  }
> = {
  en: {
    title: "Pewe news on this phone",
    line: "A death, a meeting, a new post on the board, and a short note each morning: weather, namaz and gold.",
    turnOn: "Turn on notifications",
    busy: "Turning on…",
    notNow: "Not now",
    on: "Notifications are on.",
    test: "Send me a test",
    testSent: "Sent. It shows in a moment.",
    testFail: "It did not reach this phone. Turn notifications off and on again.",
    denied: "This phone blocks notifications from Pewe. Allow them in the phone's settings for this app, then come back.",
    cannot: "This phone or browser cannot take notifications from Pewe. Open Pewe in Chrome, or from the app on the home screen.",
    iphone: "On an iPhone: add Pewe to the Home Screen first (Share, then Add to Home Screen), open it from there, and turn them on.",
    button: "Phone alerts",
    every: "Every new post on the board",
    village: "Only deaths, meetings and Society messages",
    noPosts: "No posts",
    morning: "A morning note around 6 am: weather, namaz and gold",
    save: "Save",
    saved: "Saved.",
    off: "Turn notifications off",
    offDone: "Notifications are off.",
    close: "Close",
    problem: "That did not work just now. Try again in a little while.",
  },
  hn: {
    title: "Pewe ki khabar is phone par",
    line: "Inteqal, meeting, board par nayi post, aur har subah chhota sa note: mausam, namaz aur sona.",
    turnOn: "Notification chalu kariye",
    busy: "Chalu ho raha hai…",
    notNow: "Abhi nahin",
    on: "Notification chalu hain.",
    test: "Mujhe test bhejiye",
    testSent: "Bhej diya. Ek pal mein aayega.",
    testFail: "Is phone tak nahin pahuncha. Notification band karke phir chalu kariye.",
    denied: "Yeh phone Pewe ke notification rok raha hai. Phone ki settings mein is app ke liye allow kariye, phir wapas aaiye.",
    cannot: "Is phone ya browser par Pewe ke notification nahin aa sakte. Pewe ko Chrome mein, ya home screen wale app se kholiye.",
    iphone: "iPhone par: pehle Pewe ko Home Screen par daaliye (Share, phir Add to Home Screen), wahan se kholiye, phir chalu kariye.",
    button: "Phone alerts",
    every: "Board par har nayi post",
    village: "Sirf inteqal, meeting aur Society ke message",
    noPosts: "Koi post nahin",
    morning: "Subah 6 baje ke aas-paas note: mausam, namaz aur sona",
    save: "Save kariye",
    saved: "Save ho gaya.",
    off: "Notification band kariye",
    offDone: "Notification band hain.",
    close: "Band",
    problem: "Abhi nahin hua. Thodi der baad phir try kariye.",
  },
  hi: {
    title: "पेवे की ख़बर इस फ़ोन पर",
    line: "इंतक़ाल, बैठक, बोर्ड पर नई पोस्ट, और हर सुबह एक छोटा नोट: मौसम, नमाज़ और सोना।",
    turnOn: "सूचनाएँ चालू कीजिए",
    busy: "चालू हो रहा है…",
    notNow: "अभी नहीं",
    on: "सूचनाएँ चालू हैं।",
    test: "मुझे टेस्ट भेजिए",
    testSent: "भेज दिया। एक पल में आएगा।",
    testFail: "इस फ़ोन तक नहीं पहुँचा। सूचनाएँ बंद करके फिर चालू कीजिए।",
    denied: "यह फ़ोन पेवे की सूचनाएँ रोक रहा है। फ़ोन की सेटिंग में इस ऐप के लिए अनुमति दीजिए, फिर वापस आइए।",
    cannot: "इस फ़ोन या ब्राउज़र पर पेवे की सूचनाएँ नहीं आ सकतीं। पेवे को क्रोम में, या होम स्क्रीन वाले ऐप से खोलिए।",
    iphone: "आईफ़ोन पर: पहले पेवे को होम स्क्रीन पर डालिए (शेयर, फिर Add to Home Screen), वहाँ से खोलिए, फिर चालू कीजिए।",
    button: "फ़ोन अलर्ट",
    every: "बोर्ड पर हर नई पोस्ट",
    village: "सिर्फ़ इंतक़ाल, बैठक और सोसाइटी के संदेश",
    noPosts: "कोई पोस्ट नहीं",
    morning: "सुबह 6 बजे के आसपास नोट: मौसम, नमाज़ और सोना",
    save: "सेव कीजिए",
    saved: "सेव हो गया।",
    off: "सूचनाएँ बंद कीजिए",
    offDone: "सूचनाएँ बंद हैं।",
    close: "बंद",
    problem: "अभी नहीं हुआ। थोड़ी देर बाद फिर कोशिश कीजिए।",
  },
  mr: {
    title: "पेवेची बातमी या फोनवर",
    line: "निधन, बैठक, फलकावर नवी पोस्ट, आणि रोज सकाळी छोटी नोंद: हवामान, नमाज आणि सोने.",
    turnOn: "सूचना चालू करा",
    busy: "चालू होत आहे…",
    notNow: "आत्ता नको",
    on: "सूचना चालू आहेत.",
    test: "मला चाचणी पाठवा",
    testSent: "पाठवले. क्षणात येईल.",
    testFail: "या फोनपर्यंत पोहोचले नाही. सूचना बंद करून पुन्हा चालू करा.",
    denied: "हा फोन पेवेच्या सूचना अडवत आहे. फोनच्या सेटिंगमध्ये या ॲपसाठी परवानगी द्या, मग परत या.",
    cannot: "या फोनवर किंवा ब्राउझरवर पेवेच्या सूचना येऊ शकत नाहीत. पेवे क्रोममध्ये, किंवा होम स्क्रीनवरच्या ॲपमधून उघडा.",
    iphone: "आयफोनवर: आधी पेवे होम स्क्रीनवर ठेवा (शेअर, मग Add to Home Screen), तिथून उघडा, मग चालू करा.",
    button: "फोन सूचना",
    every: "फलकावरची प्रत्येक नवी पोस्ट",
    village: "फक्त निधन, बैठका आणि संस्थेचे संदेश",
    noPosts: "पोस्ट नको",
    morning: "सकाळी 6 च्या सुमारास नोंद: हवामान, नमाज आणि सोने",
    save: "सेव्ह करा",
    saved: "सेव्ह झाले.",
    off: "सूचना बंद करा",
    offDone: "सूचना बंद आहेत.",
    close: "बंद",
    problem: "आत्ता झाले नाही. थोड्या वेळाने पुन्हा प्रयत्न करा.",
  },
  ur: {
    title: "پیوے کی خبر اس فون پر",
    line: "انتقال، میٹنگ، بورڈ پر نئی پوسٹ، اور ہر صبح ایک مختصر نوٹ: موسم، نماز اور سونا۔",
    turnOn: "اطلاعات چالو کیجیے",
    busy: "چالو ہو رہا ہے…",
    notNow: "ابھی نہیں",
    on: "اطلاعات چالو ہیں۔",
    test: "مجھے ٹیسٹ بھیجیے",
    testSent: "بھیج دیا۔ ایک پل میں آئے گا۔",
    testFail: "اس فون تک نہیں پہنچا۔ اطلاعات بند کر کے پھر چالو کیجیے۔",
    denied: "یہ فون پیوے کی اطلاعات روک رہا ہے۔ فون کی سیٹنگ میں اس ایپ کے لیے اجازت دیجیے، پھر واپس آئیے۔",
    cannot: "اس فون یا براؤزر پر پیوے کی اطلاعات نہیں آ سکتیں۔ پیوے کو کروم میں، یا ہوم اسکرین والی ایپ سے کھولیے۔",
    iphone: "آئی فون پر: پہلے پیوے کو ہوم اسکرین پر رکھیے (شیئر، پھر Add to Home Screen)، وہاں سے کھولیے، پھر چالو کیجیے۔",
    button: "فون الرٹ",
    every: "بورڈ پر ہر نئی پوسٹ",
    village: "صرف انتقال، میٹنگ اور سوسائٹی کے پیغامات",
    noPosts: "کوئی پوسٹ نہیں",
    morning: "صبح 6 بجے کے آس پاس نوٹ: موسم، نماز اور سونا",
    save: "محفوظ کیجیے",
    saved: "محفوظ ہو گیا۔",
    off: "اطلاعات بند کیجیے",
    offDone: "اطلاعات بند ہیں۔",
    close: "بند",
    problem: "ابھی نہیں ہوا۔ تھوڑی دیر بعد پھر کوشش کیجیے۔",
  },
  ar: {
    title: "أخبار بيوي على هذا الهاتف",
    line: "وفاة، اجتماع، منشور جديد على اللوحة، وملاحظة قصيرة كل صباح: الطقس، والصلاة، والذهب.",
    turnOn: "شغّل الإشعارات",
    busy: "جارٍ التشغيل…",
    notNow: "ليس الآن",
    on: "الإشعارات تعمل.",
    test: "أرسل لي تجربة",
    testSent: "أُرسلت. ستظهر بعد لحظة.",
    testFail: "لم تصل إلى هذا الهاتف. أوقف الإشعارات ثم شغّلها مرة أخرى.",
    denied: "هذا الهاتف يمنع إشعارات بيوي. اسمح بها في إعدادات الهاتف لهذا التطبيق، ثم عُد.",
    cannot: "هذا الهاتف أو المتصفح لا يستقبل إشعارات بيوي. افتح بيوي في Chrome، أو من التطبيق على الشاشة الرئيسية.",
    iphone: "على iPhone: أضف بيوي أولًا إلى الشاشة الرئيسية (Share، ثم Add to Home Screen)، وافتحه من هناك، ثم شغّل الإشعارات.",
    button: "تنبيهات الهاتف",
    every: "كل منشور جديد على اللوحة",
    village: "الوفيات والاجتماعات ورسائل الجمعية فقط",
    noPosts: "بلا منشورات",
    morning: "ملاحظة صباحية نحو الساعة 6 صباحًا: الطقس، والصلاة، والذهب",
    save: "احفظ",
    saved: "تم الحفظ.",
    off: "أوقف الإشعارات",
    offDone: "الإشعارات متوقفة.",
    close: "إغلاق",
    problem: "لم ينجح ذلك الآن. حاول مرة أخرى بعد قليل.",
  },
};

function toKey(b64: string): Uint8Array<ArrayBuffer> {
  const s = atob(b64.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(b64.length / 4) * 4, "="));
  const out = new Uint8Array(new ArrayBuffer(s.length));
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
}

const standalone = () =>
  window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;

/** Pewe's own helper on the phone (app/sw.js), awake. */
async function worker(): Promise<ServiceWorkerRegistration> {
  await navigator.serviceWorker.register("/sw.js", { scope: "/" });
  return navigator.serviceWorker.ready;
}

/** Where this phone stands, and its subscription when it has one. */
async function look(publicKey: string | null): Promise<{ state: State; sub: PushSubscription | null }> {
  if (!publicKey) return { state: "cannot", sub: null };
  const iphone = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const can = "Notification" in window && "PushManager" in window && "serviceWorker" in navigator;
  if (!can) return { state: iphone && !standalone() ? "iphone" : "cannot", sub: null };
  if (Notification.permission === "denied") return { state: "denied", sub: null };
  const reg = await worker();
  const sub = await reg.pushManager.getSubscription();
  return { state: sub && Notification.permission === "granted" ? "on" : "off", sub };
}

function useAlerts(lang: Lang, publicKey: string | null) {
  const [state, setState] = useState<State>("unknown");
  const [prefs, setPrefs] = useState<Prefs>(DEFAULT);
  const sub = useRef<PushSubscription | null>(null);

  const refresh = useCallback(async () => {
    try {
      const r = await look(publicKey);
      sub.current = r.sub;
      setState(r.state);
      if (r.state === "on" && r.sub) {
        const kept = await peweSettings(r.sub.endpoint);
        if (kept) setPrefs({ posts: kept.posts, morning: kept.morning });
        // the office lost the address, or the reader changed language: tell it again
        if (!kept || kept.lang !== lang) await turnOnPewe(r.sub.toJSON(), { ...(kept ?? DEFAULT), lang });
      }
    } catch {
      setState("cannot");
    }
  }, [publicKey, lang]);

  useEffect(() => {
    refresh();
    window.addEventListener(CHANGED, refresh);
    return () => window.removeEventListener(CHANGED, refresh);
  }, [refresh]);

  const turnOn = async (p: Prefs): Promise<boolean> => {
    if (!publicKey) return false;
    setState("busy");
    try {
      const perm = await Notification.requestPermission();
      if (perm !== "granted") {
        setState(perm === "denied" ? "denied" : "off");
        return false;
      }
      const reg = await worker();
      const s = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: toKey(publicKey) }));
      const r = await turnOnPewe(s.toJSON(), { ...p, lang });
      if ("error" in r) {
        setState("off");
        return false;
      }
      sub.current = s;
      setPrefs(p);
      setState("on");
      window.dispatchEvent(new Event(CHANGED));
      return true;
    } catch {
      setState("off");
      return false;
    }
  };

  const save = async (p: Prefs): Promise<boolean> => {
    if (!sub.current) return turnOn(p);
    const r = await turnOnPewe(sub.current.toJSON(), { ...p, lang }).catch(() => ({ error: "bad" as const }));
    if ("error" in r) return false;
    setPrefs(p);
    return true;
  };

  const turnOff = async () => {
    const s = sub.current;
    sub.current = null;
    if (s) {
      await turnOffPewe(s.endpoint).catch(() => undefined);
      await s.unsubscribe().catch(() => undefined);
    }
    setState("off");
    window.dispatchEvent(new Event(CHANGED));
  };

  const test = async () => (sub.current ? testPewe(sub.current.endpoint).catch(() => false) : false);

  return { state, prefs, turnOn, save, turnOff, test };
}

function Bell() {
  return (
    <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
      <path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15L6 16Z" />
      <path d="M10 20a2 2 0 0 0 4 0" strokeLinecap="round" />
    </svg>
  );
}

/** The front page's card: turn notifications on in one tap, then send a test. Gone once they are on, or put away for two weeks. */
export function PeweAlertsCard({ lang, publicKey }: { lang: Lang; publicKey: string | null }) {
  const w = WORDS[lang];
  const { state, turnOn, test } = useAlerts(lang, publicKey);
  const [later, setLater] = useState(true);
  const [justOn, setJustOn] = useState(false);
  const [said, setSaid] = useState<string | null>(null);

  useEffect(() => {
    try {
      setLater(Number(localStorage.getItem(LATER) || 0) > Date.now());
    } catch {
      setLater(false);
    }
  }, []);

  const show = justOn || (!later && (state === "off" || state === "busy" || state === "iphone"));
  if (!show) return null;

  return (
    <aside className={a.card} aria-label={w.title} lang={HTML_LANG[lang]} dir={RTL[lang] ? "rtl" : undefined}>
      <span className={a.bell}>
        <Bell />
      </span>
      <div className={a.body}>
        <b>{justOn ? w.on : w.title}</b>
        {!justOn && <p>{state === "iphone" ? w.iphone : w.line}</p>}
        {said && (
          <p className={a.said} role="status">
            {said}
          </p>
        )}
        <div className={a.row}>
          {justOn ? (
            <button
              type="button"
              className={a.main}
              onClick={async () => {
                setSaid(null);
                setSaid((await test()) ? w.testSent : w.testFail);
              }}
            >
              {w.test}
            </button>
          ) : (
            state !== "iphone" && (
              <button
                type="button"
                className={a.main}
                disabled={state === "busy"}
                onClick={async () => {
                  setSaid(null);
                  if (await turnOn(DEFAULT)) setJustOn(true);
                  else setSaid(Notification.permission === "denied" ? w.denied : w.problem);
                }}
              >
                {state === "busy" ? w.busy : w.turnOn}
              </button>
            )
          )}
          {!justOn && (
            <button
              type="button"
              className={a.quiet}
              onClick={() => {
                setLater(true);
                try {
                  localStorage.setItem(LATER, String(Date.now() + 14 * 864e5));
                } catch {
                  // shown again next time
                }
              }}
            >
              {w.notNow}
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}

/** "Notifications" at the foot of every page: what to hear, a test, or off. */
export function PeweAlertsSettings({ lang, publicKey, className }: { lang: Lang; publicKey: string | null; className?: string }) {
  const w = WORDS[lang];
  const { state, prefs, turnOn, save, turnOff, test } = useAlerts(lang, publicKey);
  const dialog = useRef<HTMLDialogElement>(null);
  // its own id, so the alerts can be offered twice on one page
  const titleId = useId();
  const [draft, setDraft] = useState<Prefs>(prefs);
  const [said, setSaid] = useState<string | null>(null);

  const open = () => {
    setDraft(prefs);
    setSaid(null);
    dialog.current?.showModal();
  };

  return (
    <>
      <button type="button" className={className} onClick={open}>
        {w.button}
        {state === "on" ? " ✓" : ""}
      </button>
      <dialog
        ref={dialog}
        className={a.dialog}
        aria-labelledby={titleId}
        lang={HTML_LANG[lang]}
        dir={RTL[lang] ? "rtl" : undefined}
        onClick={(e) => e.target === dialog.current && dialog.current?.close()}
      >
        <div className={a.dialogHead}>
          <h2 id={titleId}>{w.button}</h2>
          <button type="button" className={a.close} onClick={() => dialog.current?.close()}>
            {w.close}
          </button>
        </div>
        {state === "cannot" || state === "iphone" || state === "denied" ? (
          <p className={a.note}>{state === "iphone" ? w.iphone : state === "denied" ? w.denied : w.cannot}</p>
        ) : (
          <>
            <p className={a.note}>{state === "on" ? w.on : w.line}</p>
            <fieldset className={a.choices}>
              {(["all", "village", "none"] as Posts[]).map((p) => (
                <label key={p}>
                  <input type="radio" name="alerts-posts" checked={draft.posts === p} onChange={() => setDraft({ ...draft, posts: p })} />
                  <span>{p === "all" ? w.every : p === "village" ? w.village : w.noPosts}</span>
                </label>
              ))}
              <label>
                <input type="checkbox" checked={draft.morning} onChange={(e) => setDraft({ ...draft, morning: e.target.checked })} />
                <span>{w.morning}</span>
              </label>
            </fieldset>
            {said && (
              <p className={a.said} role="status">
                {said}
              </p>
            )}
            <div className={a.row}>
              <button
                type="button"
                className={a.main}
                disabled={state === "busy"}
                onClick={async () => {
                  setSaid(null);
                  const ok = state === "on" ? await save(draft) : await turnOn(draft);
                  setSaid(ok ? (state === "on" ? w.saved : w.on) : Notification.permission === "denied" ? w.denied : w.problem);
                }}
              >
                {state === "on" ? w.save : state === "busy" ? w.busy : w.turnOn}
              </button>
              {state === "on" && (
                <>
                  <button
                    type="button"
                    className={a.quiet}
                    onClick={async () => {
                      setSaid(null);
                      setSaid((await test()) ? w.testSent : w.testFail);
                    }}
                  >
                    {w.test}
                  </button>
                  <button
                    type="button"
                    className={a.quiet}
                    onClick={async () => {
                      await turnOff();
                      setSaid(w.offDone);
                    }}
                  >
                    {w.off}
                  </button>
                </>
              )}
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
