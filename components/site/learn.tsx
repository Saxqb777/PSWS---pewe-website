"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ARABIC_LETTERS, ENGLISH_LETTERS, PICTURES, WORDS, type Word } from "@/lib/learn";
import { LEARN } from "@/lib/i18n/learn";
import type { Lang } from "@/lib/lang";
import l from "./learn.module.css";

/** Say a word out loud in English or Arabic, with the phone's own voice; false if the phone has none. */
function useSpeak() {
  const [ok, setOk] = useState(true);
  const speak = useCallback((text: string, lang: "en" | "ar") => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setOk(false);
      return;
    }
    const s = window.speechSynthesis;
    s.cancel();
    const u = new SpeechSynthesisUtterance(text.replace("…", ""));
    u.lang = lang === "ar" ? "ar-SA" : "en-IN";
    const voice = s.getVoices().find((v) => v.lang.toLowerCase().startsWith(lang));
    if (voice) u.voice = voice;
    else if (lang === "ar" && s.getVoices().length) setOk(false);
    u.rate = 0.85;
    s.speak(u);
  }, []);
  return { speak, ok };
}

const meaning = (x: Word, lang: Lang, tab: "en" | "ar") =>
  // in Arabic: an English word means its Arabic, an Arabic word is told in English
  lang === "ar" ? (tab === "ar" ? x.en : x.ar) : tab === "ar" && lang === "en" ? x.en : lang === "en" ? x.m.hn : x.m[lang];

/** English and Arabic words: the word of the day, then all of them by group. */
export function LearnWords({ lang }: { lang: Lang }) {
  const t = LEARN[lang];
  const [tab, setTab] = useState<"en" | "ar">("en");
  const { speak, ok } = useSpeak();
  // the word of the day changes at midnight in India
  const day = Math.floor((Date.now() + 330 * 60000) / 86400000);
  const pick = WORDS[day % WORDS.length];
  const groups = (["greet", "number", "family", "every"] as const).map((g) => ({ g, words: WORDS.filter((x) => x.group === g) }));
  const say = (x: Word) => speak(tab === "ar" ? x.ar : x.en, tab);
  return (
    <>
      <div className={l.tabs} role="tablist">
        {(["en", "ar"] as const).map((k) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} className={tab === k ? l.tabOn : l.tab} onClick={() => setTab(k)}>
            {k === "en" ? t.english : t.arabic}
          </button>
        ))}
      </div>
      <div className={l.today}>
        <small>{t.today}</small>
        <span className={l.pic} aria-hidden="true">
          {pick.pic}
        </span>
        <b dir={tab === "ar" ? "rtl" : undefined} lang={tab} className={tab === "ar" ? l.arabicBig : undefined}>
          {tab === "ar" ? pick.ar : pick.en}
        </b>
        {tab === "ar" && <span className={l.sayIt}>{pick.say}</span>}
        <span className={l.mean}>{meaning(pick, lang, tab)}</span>
        <button type="button" className={l.listen} onClick={() => say(pick)}>
          🔊 {t.listen}
        </button>
      </div>
      {!ok && <p className={l.note}>{t.noVoice}</p>}
      {groups.map(({ g, words }) => (
        <div key={g} className={l.group}>
          <h3 className={l.groupName}>{t.groups[g]}</h3>
          <ul className={l.words}>
            {words.map((x) => (
              <li key={x.en}>
                <button type="button" onClick={() => say(x)} aria-label={`${t.listen}: ${tab === "ar" ? x.say : x.en}`}>
                  <span className={l.picSmall} aria-hidden="true">
                    {x.pic}
                  </span>
                  <span className={l.wordCol}>
                    <b dir={tab === "ar" ? "rtl" : undefined} lang={tab} className={tab === "ar" ? l.arabic : undefined}>
                      {tab === "ar" ? x.ar : x.en}
                    </b>
                    {tab === "ar" && <small>{x.say}</small>}
                    <span>{meaning(x, lang, tab)}</span>
                  </span>
                  <span className={l.speaker} aria-hidden="true">
                    🔊
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </>
  );
}

const shuffle = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5);

/** The things to count, drawn: an apple, a mango, a fish, a flower. No emoji. */
const PICS = {
  apple: (
    <svg viewBox="0 0 40 40" width="38" height="38" aria-hidden="true">
      <path d="M20 12c-3-3-11-3-12 6-1 8 4 17 8 17 2 0 2.5-1 4-1s2 1 4 1c4 0 9-9 8-17-1-9-9-9-12-6Z" fill="#c0262d" />
      <path d="M20 12c0-3 1-6 3-8" stroke="#6b4a2a" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <path d="M22 8c3-3 7-3 9-1-2 3-6 3-9 1Z" fill="#1f5b3a" />
      <ellipse cx="14" cy="19" rx="2" ry="4" fill="#fff" opacity="0.35" />
    </svg>
  ),
  mango: (
    <svg viewBox="0 0 40 40" width="38" height="38" aria-hidden="true">
      <path d="M12 14c5-8 20-6 20 8 0 9-8 14-15 12-6-2-9-13-5-20Z" fill="#e9a23b" />
      <path d="M12 14c5-8 20-6 20 8" fill="none" stroke="#c9831f" strokeWidth="1.2" />
      <path d="M17 9c-1-3 0-5 2-6" stroke="#6b4a2a" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M19 6c4-3 9-2 11 1-4 2-8 2-11-1Z" fill="#1f5b3a" />
    </svg>
  ),
  fish: (
    <svg viewBox="0 0 40 40" width="38" height="38" aria-hidden="true">
      <path d="M5 20c6-9 19-10 26 0-7 10-20 9-26 0Z" fill="#2d4f8e" />
      <path d="M29 20l8-7v14Z" fill="#2d4f8e" />
      <circle cx="12" cy="18" r="2" fill="#fff" />
      <path d="M18 14c2 4 2 8 0 12" stroke="#fff" strokeWidth="1.4" fill="none" opacity="0.5" />
    </svg>
  ),
  flower: (
    <svg viewBox="0 0 40 40" width="38" height="38" aria-hidden="true">
      {[0, 72, 144, 216, 288].map((a) => (
        <circle key={a} cx={20 + 8 * Math.cos((a * Math.PI) / 180)} cy={18 + 8 * Math.sin((a * Math.PI) / 180)} r="6.5" fill="#d9577a" />
      ))}
      <circle cx="20" cy="18" r="5" fill="#e9b53b" />
      <path d="M20 26v12" stroke="#1f5b3a" strokeWidth="2.2" />
    </svg>
  ),
};
type Pic = keyof typeof PICS;

/** Counting: how many pictures? Four numbers to choose from. */
export function CountGame({ lang }: { lang: Lang }) {
  const t = LEARN[lang];
  const { speak } = useSpeak();
  const make = () => {
    const n = 1 + Math.floor(Math.random() * 10);
    const pic = (["apple", "apple", "mango", "fish", "flower"] as Pic[])[Math.floor(Math.random() * 5)];
    const opts = shuffle([n, ...shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter((x) => x !== n)).slice(0, 3)]);
    return { n, pic, opts };
  };
  const [q, setQ] = useState<{ n: number; pic: Pic; opts: number[] } | null>(null);
  const [said, setSaid] = useState<"right" | "wrong" | null>(null);
  const [score, setScore] = useState(0);
  // made on the phone, so the server's page and the phone's agree
  useEffect(() => setQ(make()), []);
  if (!q) return null;
  return (
    <div className={l.game}>
      <h3 className={l.groupName}>{t.count}</h3>
      <p className={l.q}>{t.countQ}</p>
      <div className={l.counted} aria-label={`${q.n}`}>
        {Array.from({ length: q.n }, (_, i) => (
          <span key={i}>{PICS[q.pic]}</span>
        ))}
      </div>
      <div className={l.options}>
        {q.opts.map((o) => (
          <button
            key={o}
            type="button"
            onClick={() => {
              if (o === q.n) {
                setSaid("right");
                setScore((s) => s + 1);
                speak(String(o), "en");
              } else setSaid("wrong");
            }}
          >
            {o}
          </button>
        ))}
      </div>
      {said && <p className={said === "right" ? l.right : l.wrong}>{said === "right" ? `✓ ${t.right}` : t.again}</p>}
      <div className={l.row}>
        <span className={l.score}>{t.score(score)}</span>
        <button
          type="button"
          className={l.nextBtn}
          onClick={() => {
            setQ(make());
            setSaid(null);
          }}
        >
          {t.next} ›
        </button>
      </div>
    </div>
  );
}

/** The letters: A for Apple, and the Arabic letters by name. Tap to hear. */
export function Letters({ lang }: { lang: Lang }) {
  const t = LEARN[lang];
  const { speak } = useSpeak();
  const [tab, setTab] = useState<"en" | "ar">("en");
  return (
    <div className={l.game}>
      <h3 className={l.groupName}>{t.letters}</h3>
      <p className={l.q}>{t.lettersLine}</p>
      <div className={l.tabs} role="tablist">
        {(["en", "ar"] as const).map((k) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} className={tab === k ? l.tabOn : l.tab} onClick={() => setTab(k)}>
            {k === "en" ? "A B C" : "ا ب ت"}
          </button>
        ))}
      </div>
      {tab === "en" ? (
        <div className={l.letters}>
          {ENGLISH_LETTERS.map(([c, word, pic]) => (
            <button key={c} type="button" onClick={() => speak(`${c}. ${c} for ${word}`, "en")}>
              <b>{c}</b>
              <span aria-hidden="true">{pic}</span>
              <small>{word}</small>
            </button>
          ))}
        </div>
      ) : (
        <div className={l.letters} dir="rtl">
          {ARABIC_LETTERS.map(([c, name], i) => (
            <button key={i} type="button" onClick={() => speak(c, "ar")}>
              <b lang="ar" className={l.arabic}>
                {c}
              </b>
              <small dir="ltr">{name}</small>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** What is this? A picture and three words. */
export function PictureQuiz({ lang }: { lang: Lang }) {
  const t = LEARN[lang];
  const { speak } = useSpeak();
  const make = useCallback(() => {
    const [pic, word] = PICTURES[Math.floor(Math.random() * PICTURES.length)];
    const opts = shuffle([word, ...shuffle(PICTURES.filter((p) => p[1] !== word)).slice(0, 2).map((p) => p[1])]);
    return { pic, word, opts };
  }, []);
  const [q, setQ] = useState<{ pic: string; word: string; opts: string[] } | null>(null);
  const [said, setSaid] = useState<"right" | "wrong" | null>(null);
  const [score, setScore] = useState(0);
  useEffect(() => setQ(make()), [make]);
  const big = useMemo(() => q?.pic, [q]);
  if (!q) return null;
  return (
    <div className={l.game}>
      <h3 className={l.groupName}>{t.quiz}</h3>
      <p className={l.q}>{t.quizQ}</p>
      <div className={l.quizPic} aria-hidden="true">
        {big}
      </div>
      <div className={l.options}>
        {q.opts.map((o) => (
          <button
            key={o}
            type="button"
            onClick={() => {
              if (o === q.word) {
                setSaid("right");
                setScore((s) => s + 1);
                speak(o, "en");
              } else setSaid("wrong");
            }}
          >
            {o}
          </button>
        ))}
      </div>
      {said && <p className={said === "right" ? l.right : l.wrong}>{said === "right" ? `✓ ${t.right}` : t.again}</p>}
      <div className={l.row}>
        <span className={l.score}>{t.score(score)}</span>
        <button
          type="button"
          className={l.nextBtn}
          onClick={() => {
            setQ(make());
            setSaid(null);
          }}
        >
          {t.next} ›
        </button>
      </div>
    </div>
  );
}
