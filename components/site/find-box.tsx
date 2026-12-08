"use client";

import { useId, useMemo, useRef, useState } from "react";
import { HTML_LANG, RTL, type Lang } from "@/lib/lang";
import { findLocally } from "@/lib/find-places";
import { PlaceIcon } from "./place-icon";
import s from "./find-box.module.css";

type Result = { places: { id: string; href: string; name: string }[]; answer: string | null; busy?: boolean };

const W: Record<Lang, { title: string; hint: string; find: string; looking: string; inShort: string; note: string; nothing: string; busy: string }> = {
  en: { title: "Find anything on Pewe", hint: "Type anything: gold rate, bus to Chiplun, Zakat…", find: "Find", looking: "Looking…", inShort: "In short", note: "A quick guide. For anything important, ask the office.", nothing: "Nothing found. Try other words, or open the Menu.", busy: "Too many questions just now. Try again in a little while." },
  hn: { title: "Pewe par kuch bhi dhoondhiye", hint: "Kuch bhi likhiye: sona bhaav, Chiplun bus, Zakat…", find: "Dhoondhiye", looking: "Dhoondh rahe hain…", inShort: "Seedhi baat", note: "Ek jaldi jawaab. Zaroori baat office se poochhiye.", nothing: "Kuch nahin mila. Doosre shabd likhiye, ya Menu kholiye.", busy: "Abhi bahut sawaal aa rahe hain. Thodi der baad koshish kariye." },
  hi: { title: "पेवे पर कुछ भी खोजिए", hint: "कुछ भी लिखिए: सोने का भाव, चिपलून बस, ज़कात…", find: "खोजिए", looking: "खोज रहे हैं…", inShort: "सीधी बात", note: "एक छोटा जवाब। ज़रूरी बात दफ़्तर से पूछिए।", nothing: "कुछ नहीं मिला। दूसरे शब्द लिखिए, या मेन्यू खोलिए।", busy: "अभी बहुत सवाल आ रहे हैं। थोड़ी देर बाद कोशिश कीजिए।" },
  mr: { title: "पेवेवर काहीही शोधा", hint: "काहीही लिहा: सोन्याचा भाव, चिपळूण बस, जकात…", find: "शोधा", looking: "शोधत आहे…", inShort: "थोडक्यात", note: "छोटे उत्तर. महत्त्वाचे असल्यास कार्यालयाला विचारा.", nothing: "काही सापडले नाही. दुसरे शब्द लिहा, किंवा मेनू उघडा.", busy: "आत्ता खूप प्रश्न येत आहेत. थोड्या वेळाने पुन्हा प्रयत्न करा." },
  ur: { title: "پیوے پر کچھ بھی تلاش کیجیے", hint: "کچھ بھی لکھیے: سونے کا بھاؤ، چپلون بس، زکوٰۃ…", find: "تلاش", looking: "تلاش ہو رہی ہے…", inShort: "مختصر جواب", note: "ایک مختصر جواب۔ ضروری بات دفتر سے پوچھیے۔", nothing: "کچھ نہیں ملا۔ دوسرے الفاظ لکھیے، یا مینو کھولیے۔", busy: "ابھی بہت سوال آ رہے ہیں۔ تھوڑی دیر بعد کوشش کیجیے۔" },
};

/**
 * The search box: type anything, in any of the five languages or in one's
 * own words, and it shows where on the site to go, as you type. "Find" asks
 * the site for a smarter answer: the right pages, and a short reply when the
 * question is about something the site does not have.
 */
export function FindBox({ lang, onGo, autoFocus = false }: { lang: Lang; onGo?: () => void; autoFocus?: boolean }) {
  const w = W[lang];
  const [q, setQ] = useState("");
  const [res, setRes] = useState<Result | null>(null);
  const [asked, setAsked] = useState("");
  const [working, setWorking] = useState(false);
  const box = useRef<HTMLInputElement>(null);
  const id = useId();
  // as you type: the places the words point to, at once, on the phone
  const quick = useMemo(() => (q.trim().length >= 2 ? findLocally(q).slice(0, 3) : []), [q]);
  const showQuick = !res || asked !== q.trim();

  const ask = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const text = q.trim();
    if (text.length < 2 || working) return;
    setWorking(true);
    setAsked(text);
    try {
      const r = await fetch("/api/find", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ q: text, lang }) });
      setRes((await r.json()) as Result);
    } catch {
      setRes({ places: quick.map((x) => ({ id: x.place.id, href: x.place.href, name: x.place.name[lang] })), answer: null });
    } finally {
      setWorking(false);
    }
  };

  const places = showQuick ? quick.map((x) => ({ id: x.place.id, href: x.place.href, name: x.place.name[lang] })) : res?.places ?? [];

  return (
    <div className={s.box} lang={HTML_LANG[lang]} dir={RTL[lang] ? "rtl" : undefined}>
      <form className={s.form} role="search" onSubmit={ask}>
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
          <button className={s.go} type="submit" disabled={working || q.trim().length < 2}>
            {working ? w.looking : w.find}
          </button>
        </div>
      </form>
      {places.length > 0 && (
        <div className={s.places}>
          {places.map((p) => (
            <a key={p.id} className={s.place} href={p.href} onClick={onGo}>
              {p.name} <span aria-hidden="true">{RTL[lang] ? "←" : "→"}</span>
            </a>
          ))}
        </div>
      )}
      {!showQuick && res?.answer && (
        <div className={s.answer} aria-live="polite">
          <p className={s.answerHead}>{w.inShort}</p>
          <p className={s.answerText}>{res.answer}</p>
          <p className={s.note}>{w.note}</p>
        </div>
      )}
      {!showQuick && res && !res.answer && !res.places.length && <p className={s.none}>{res.busy ? w.busy : w.nothing}</p>}
    </div>
  );
}
