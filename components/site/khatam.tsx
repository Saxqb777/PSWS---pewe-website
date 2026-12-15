"use client";

import { Go } from "@/components/site/go";
import { useCallback, useEffect, useState } from "react";
import { JUZ_NAME } from "@/lib/quran";
import type { Lang } from "@/lib/lang";
import type { JuzState, KhatamState } from "@/lib/erp/khatam";
import { GROUP_OPEN, GROUP_WORDS } from "@/lib/khatam-groups";
import { ThingIcon } from "./thing-icon";
import s from "./quran-hub.module.css";

type Why = "busy" | "taken" | "full" | "slow" | "not-yours" | "net";

export const KHATAM_WORDS: Record<
  Lang,
  {
    title: string;
    line: string;
    round: (n: number) => string;
    read: (n: number) => string;
    reading: (n: number) => string;
    month: (n: number) => string;
    take: string;
    yours: (j: number) => string;
    open: string;
    done: string;
    back: string;
    thanks: string;
    finished: string;
    seeAll: string;
    counts: string;
    legend: { done: string; reading: string; free: string };
    pick: string;
    why: Record<Why, string>;
  }
> = {
  en: {
    title: "Pewe's Khatam",
    line: "Read one juz; the village finishes the Quran together.",
    round: (n) => `Khatam no. ${n}`,
    read: (n) => `${n} of 30 juz read`,
    reading: (n) => `${n} being read now`,
    month: (n) => (n === 1 ? "1 khatam completed this month" : `${n} khatams completed this month`),
    take: "Read a juz",
    yours: (j) => `Your juz: ${j}`,
    open: "Open it",
    done: "I have read it",
    back: "Give it back",
    thanks: "JazakAllah. Your juz is counted.",
    finished: "Alhamdulillah, Pewe has finished the Quran together.",
    seeAll: "See all 30",
    counts: "Only counts are kept, never names. A juz not read in three days is free again.",
    legend: { done: "read", reading: "being read", free: "free" },
    pick: "Tap a free juz to read it",
    why: { busy: "You are reading two already. Finish one first.", taken: "Someone just took that one. Pick another.", full: "All 30 are being read. Look again soon.", slow: "Too many from here today. Try tomorrow.", "not-yours": "That juz is not yours.", net: "No internet. Try again." },
  },
  hn: {
    title: "Pewe ka Khatam",
    line: "Ek para padhiye; poora gaon milkar Quran khatam karta hai.",
    round: (n) => `Khatam number ${n}`,
    read: (n) => `30 mein se ${n} para padhe gaye`,
    reading: (n) => `${n} abhi padhe ja rahe hain`,
    month: (n) => `Is mahine ${n} khatam`,
    take: "Ek para padhiye",
    yours: (j) => `Aapka para: ${j}`,
    open: "Kholiye",
    done: "Padh liya",
    back: "Wapas dijiye",
    thanks: "JazakAllah. Aapka para gin liya gaya.",
    finished: "Alhamdulillah, Pewe ne milkar Quran khatam kiya.",
    seeAll: "Sab 30 dekhiye",
    counts: "Sirf ginti rakhi jaati hai, naam kabhi nahin. Teen din mein na padha gaya para phir khaali ho jaata hai.",
    legend: { done: "padha gaya", reading: "padha ja raha", free: "khaali" },
    pick: "Padhne ke liye khaali para dabaiye",
    why: { busy: "Aap pehle se do padh rahe hain. Pehle ek poora kijiye.", taken: "Woh abhi kisi ne le liya. Doosra chuniye.", full: "Sab 30 padhe ja rahe hain. Thodi der mein dekhiye.", slow: "Yahan se aaj bahut ho gaye. Kal koshish kijiye.", "not-yours": "Yeh para aapka nahin hai.", net: "Internet nahin hai. Phir koshish kijiye." },
  },
  hi: {
    title: "पेवे का ख़त्म",
    line: "एक पारा पढ़िए; पूरा गाँव मिलकर क़ुरआन ख़त्म करता है।",
    round: (n) => `ख़त्म नंबर ${n}`,
    read: (n) => `30 में से ${n} पारे पढ़े गए`,
    reading: (n) => `${n} अभी पढ़े जा रहे हैं`,
    month: (n) => `इस महीने ${n} ख़त्म`,
    take: "एक पारा पढ़िए",
    yours: (j) => `आपका पारा: ${j}`,
    open: "खोलिए",
    done: "पढ़ लिया",
    back: "वापस दीजिए",
    thanks: "जज़ाकल्लाह। आपका पारा गिन लिया गया।",
    finished: "अल्हम्दुलिल्लाह, पेवे ने मिलकर क़ुरआन ख़त्म किया।",
    seeAll: "सभी 30 देखिए",
    counts: "सिर्फ़ गिनती रखी जाती है, नाम कभी नहीं। तीन दिन में न पढ़ा गया पारा फिर ख़ाली हो जाता है।",
    legend: { done: "पढ़ा गया", reading: "पढ़ा जा रहा", free: "ख़ाली" },
    pick: "पढ़ने के लिए ख़ाली पारा दबाइए",
    why: { busy: "आप पहले से दो पढ़ रहे हैं। पहले एक पूरा कीजिए।", taken: "वह अभी किसी ने ले लिया। दूसरा चुनिए।", full: "सभी 30 पढ़े जा रहे हैं। थोड़ी देर में देखिए।", slow: "यहाँ से आज बहुत हो गए। कल कोशिश कीजिए।", "not-yours": "यह पारा आपका नहीं है।", net: "इंटरनेट नहीं है। फिर कोशिश कीजिए।" },
  },
  mr: {
    title: "पेवेचा खतम",
    line: "एक पारा वाचा; संपूर्ण गाव मिळून कुरआन खतम करते.",
    round: (n) => `खतम क्रमांक ${n}`,
    read: (n) => `30 पैकी ${n} पारे वाचले`,
    reading: (n) => `${n} आत्ता वाचले जात आहेत`,
    month: (n) => `या महिन्यात ${n} खतम`,
    take: "एक पारा वाचा",
    yours: (j) => `तुमचा पारा: ${j}`,
    open: "उघडा",
    done: "वाचून झाला",
    back: "परत द्या",
    thanks: "जजाकल्लाह. तुमचा पारा मोजला गेला.",
    finished: "अल्हम्दुलिल्लाह, पेवेने मिळून कुरआन खतम केले.",
    seeAll: "सर्व 30 पाहा",
    counts: "फक्त मोजणी ठेवली जाते, नाव कधीच नाही. तीन दिवसांत न वाचलेला पारा पुन्हा मोकळा होतो.",
    legend: { done: "वाचला", reading: "वाचला जात आहे", free: "मोकळा" },
    pick: "वाचण्यासाठी मोकळा पारा दाबा",
    why: { busy: "तुम्ही आधीच दोन वाचत आहात. आधी एक पूर्ण करा.", taken: "तो आत्ताच कोणी घेतला. दुसरा निवडा.", full: "सर्व 30 वाचले जात आहेत. थोड्या वेळाने पाहा.", slow: "इथून आज खूप झाले. उद्या प्रयत्न करा.", "not-yours": "हा पारा तुमचा नाही.", net: "इंटरनेट नाही. पुन्हा प्रयत्न करा." },
  },
  ur: {
    title: "پیوے کا ختم",
    line: "ایک پارہ پڑھیے؛ پورا گاؤں مل کر قرآن ختم کرتا ہے۔",
    round: (n) => `ختم نمبر ${n}`,
    read: (n) => `30 میں سے ${n} پارے پڑھے گئے`,
    reading: (n) => `${n} ابھی پڑھے جا رہے ہیں`,
    month: (n) => `اس مہینے ${n} ختم`,
    take: "ایک پارہ پڑھیے",
    yours: (j) => `آپ کا پارہ: ${j}`,
    open: "کھولیے",
    done: "پڑھ لیا",
    back: "واپس دیجیے",
    thanks: "جزاک اللہ۔ آپ کا پارہ شامل ہو گیا۔",
    finished: "الحمدللہ، پیوے نے مل کر قرآن ختم کیا۔",
    seeAll: "سب 30 دیکھیے",
    counts: "صرف گنتی رکھی جاتی ہے، نام کبھی نہیں۔ تین دن میں نہ پڑھا گیا پارہ پھر خالی ہو جاتا ہے۔",
    legend: { done: "پڑھا گیا", reading: "پڑھا جا رہا", free: "خالی" },
    pick: "پڑھنے کے لیے خالی پارہ دبائیے",
    why: { busy: "آپ پہلے سے دو پڑھ رہے ہیں۔ پہلے ایک پورا کیجیے۔", taken: "وہ ابھی کسی نے لے لیا۔ دوسرا چنیے۔", full: "سب 30 پڑھے جا رہے ہیں۔ تھوڑی دیر میں دیکھیے۔", slow: "یہاں سے آج بہت ہو گئے۔ کل کوشش کیجیے۔", "not-yours": "یہ پارہ آپ کا نہیں۔", net: "انٹرنیٹ نہیں ہے۔ پھر کوشش کیجیے۔" },
  },
  ar: {
    title: "ختمة بيوي",
    line: "اقرأ جزءًا واحدًا؛ وتختم القرية القرآن معًا.",
    round: (n) => `الختمة رقم ${n}`,
    read: (n) => `قُرئ ${n} من 30 جزءًا`,
    reading: (n) => `يُقرأ الآن: ${n}`,
    month: (n) => (n === 1 ? "اكتملت ختمة واحدة هذا الشهر" : n === 2 ? "اكتملت ختمتان هذا الشهر" : n >= 3 && n <= 10 ? `اكتملت ${n} ختمات هذا الشهر` : `اكتملت ${n} ختمة هذا الشهر`),
    take: "اقرأ جزءًا",
    yours: (j) => `جزؤك: ${j}`,
    open: "افتحه",
    done: "قرأته",
    back: "أرجِعه",
    thanks: "جزاك الله. تم احتساب جزئك.",
    finished: "الحمد لله، ختم أهل بيوي القرآن معًا.",
    seeAll: "اعرض الأجزاء الـ30",
    counts: "نحفظ الأعداد فقط، ولا نحفظ الأسماء أبدًا. الجزء الذي لا يُقرأ خلال ثلاثة أيام يعود متاحًا.",
    legend: { done: "مقروء", reading: "يُقرأ الآن", free: "متاح" },
    pick: "اضغط على جزء متاح لتقرأه",
    why: { busy: "أنت تقرأ جزأين الآن. أكمل واحدًا أولًا.", taken: "أخذه شخص آخر للتو. اختر غيره.", full: "الأجزاء الـ30 كلها تُقرأ الآن. عُد بعد قليل.", slow: "وصل الكثير من هنا اليوم. حاول غدًا.", "not-yours": "هذا الجزء ليس لك.", net: "لا يوجد إنترنت. حاول مرة أخرى." },
  },
};

/** The round as a strip of 30, the juz in order: gold when read, green while someone reads it; this phone's own marked. */
export function KhatamStrip({ juz, mine }: { juz: JuzState[]; mine: number[] }) {
  return (
    <ol className={s.strip} aria-hidden="true">
      {juz.map((st, i) => (
        <li key={i} className={`${st === "done" ? s.segDone : st === "reading" ? s.segReading : ""} ${mine.includes(i + 1) ? s.segMine : ""}`}>
          {(i === 0 || (i + 1) % 10 === 0) && <span>{i + 1}</span>}
        </li>
      ))}
    </ol>
  );
}

/**
 * The Community Khatam: where this round stands, and this phone's part in
 * it. On the front page the strip of 30 and one button; on the Quran page (full) the
 * 30 juz by name, each free one ready to take. With `group`, the same for a
 * khatam group (its own name, a week to read a juz, up to ten juz a phone).
 */
export function Khatam({ lang, full = false, group }: { lang: Lang; full?: boolean; group?: { code: string; name: string } }) {
  const w = KHATAM_WORDS[lang];
  const gw = GROUP_WORDS[lang];
  const api = group ? `/api/khatam/g/${group.code}` : "/api/khatam";
  const most = group ? GROUP_OPEN : 2;
  const [state, setState] = useState<KhatamState | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let gone = false;
    fetch(api, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((v) => !gone && v && setState(v))
      .catch(() => {});
    return () => {
      gone = true;
    };
  }, [api]);

  const act = useCallback(
    async (action: "take" | "done" | "back", juz?: number) => {
      setBusy(true);
      setNote(null);
      try {
        const r = await fetch(api, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, juz }) });
        const v = (await r.json()) as { ok: boolean; why?: Why; finished?: boolean; state?: KhatamState };
        if (v.state) setState(v.state);
        if (!v.ok) setNote(group && v.why === "busy" ? gw.busy : w.why[v.why ?? "net"]);
        else if (action === "done") setNote(v.finished ? w.finished : w.thanks);
      } catch {
        setNote(w.why.net);
      }
      setBusy(false);
    },
    [w, gw, api, group],
  );

  const open = state?.mine.filter((m) => !m.done) ?? [];
  const juzHref = (j: number) => `/quran?juz=${j}#j${j}`;

  return (
    <div className={`${s.khatam} ${full ? s.khatamFull : ""}`} id={full ? "khatam" : undefined}>
      <p className={s.khatamTitle}>
        <b>
          <ThingIcon name="khatam" size={20} />
          <span dir="auto">{group ? group.name : w.title}</span>
        </b>
        {state && <span>{w.round(state.round)}</span>}
      </p>
      <KhatamStrip juz={state?.juz ?? Array(30).fill("free")} mine={state?.mine.map((m) => m.juz) ?? []} />
      {state ? (
        <p className={s.khatamStat}>
          <b>{w.read(state.done)}</b>
          {state.reading > 0 && <span>{w.reading(state.reading)}</span>}
          {!group && state.thisMonth > 0 && <span className={s.khatamMonth}>{w.month(state.thisMonth)}</span>}
          {group && state.total > 0 && <span className={s.khatamMonth}>{gw.finishedN(state.total)}</span>}
        </p>
      ) : (
        <p className={s.khatamStat}>{w.line}</p>
      )}

      {open.map((m) => (
        <div key={m.juz} className={s.mine}>
          <span className={s.mineName}>
            {w.yours(m.juz)} <span lang="ar">{JUZ_NAME[m.juz - 1]}</span>
          </span>
          <Go className={s.mineOpen} href={juzHref(m.juz)}>
            {w.open} <span aria-hidden="true">{lang === "ur" || lang === "ar" ? "←" : "→"}</span>
          </Go>
          <button type="button" className={s.mineDone} disabled={busy} onClick={() => act("done", m.juz)}>
            ✓ {w.done}
          </button>
          <button type="button" className={s.mineBack} disabled={busy} onClick={() => act("back", m.juz)}>
            {w.back}
          </button>
        </div>
      ))}

      {!full && (
        <div className={s.khatamActions}>
          {open.length < most && (
            <button type="button" className={s.take} disabled={busy || !state} onClick={() => act("take")} aria-busy={busy}>
              {busy ? "…" : w.take}
            </button>
          )}
          <Go className={s.seeAll} href="/quran#khatam">
            {w.seeAll} <span aria-hidden="true">{lang === "ur" || lang === "ar" ? "←" : "→"}</span>
          </Go>
        </div>
      )}

      {note && (
        <p className={s.khatamNote} role="status">
          {note}
        </p>
      )}

      {full && state && (
        <>
          <p className={s.pick}>{w.pick}</p>
          <ol className={s.grid}>
            {state.juz.map((st, i) => {
              const j = i + 1;
              const me = state.mine.some((m) => m.juz === j);
              return (
                <li key={j}>
                  <button
                    type="button"
                    className={`${s.cell} ${st === "done" ? s.cellDone : st === "reading" ? s.cellReading : ""} ${me ? s.cellMine : ""}`}
                    disabled={busy || st !== "free" || open.length >= most}
                    onClick={() => act("take", j)}
                    aria-label={`${j} ${JUZ_NAME[i]} · ${w.legend[st]}`}
                  >
                    <b>{j}</b>
                    <span lang="ar" dir="rtl">
                      {JUZ_NAME[i]}
                    </span>
                    <small>{w.legend[st]}</small>
                  </button>
                </li>
              );
            })}
          </ol>
        </>
      )}
      <p className={s.counts}>{group ? gw.counts : w.counts}</p>
    </div>
  );
}
