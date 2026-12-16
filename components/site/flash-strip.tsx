import { Go } from "@/components/site/go";
import type { ReactNode } from "react";
import { DEATH_WORDS, type DeathWords } from "@/lib/board";
import { HTML_LANG, RTL, dateIn, type Lang } from "@/lib/lang";
import { namazName } from "@/lib/i18n/namaz-words";
import { PEWE_ONLY } from "@/lib/i18n/pewe-only";
import type { AfterNamaz, FlashItem } from "@/lib/flash";
import { FlashCarousel, type FlashCarouselWords, type FlashSlide } from "./flash-carousel";
import s from "./flash-strip.module.css";

type Time = { after: AfterNamaz | null; clock: string | null };

const W: Record<
  Lang,
  FlashCarouselWords & {
    urgent: string;
    news: string;
    live: string;
    notice: string;
    janaza: string;
    /** "A death in Pewe." (muslim words, other words) */
    died: [string, string];
    /** the janaza or funeral, and when */
    when: (word: string, t: Time, namaz: string | null) => ReactNode;
    /** no time to say: there is a notice on the board */
    onBoard: [string, string];
    posted: (x: string) => string;
    /** the live score: when it was read */
    updated: (x: string) => string;
    score: (b: { team: string; r: number; w: number; o: number | null }, against: string | null) => ReactNode;
  }
> = {
  en: {
    region: "Flash: to see now",
    prev: "Previous",
    next: "Next",
    close: "Put this away for today",
    count: "{i} of {n}",
    gone: "Put away for today.",
    back: "Show again",
    urgent: "Urgent",
    news: "News",
    live: "Live",
    notice: "From PSWS",
    janaza: "Janaza",
    died: ["A death in Pewe.", "A death in Pewe."],
    when: (word, t, namaz) => (
      <>
        {word} {namaz ? `after ${namaz}` : "at"}
        {t.clock && (
          <>
            {namaz ? ", " : " "}
            <bdi>{t.clock}</bdi>
          </>
        )}
        .
      </>
    ),
    onBoard: ["A janaza notice is on the board.", "A death notice is on the board."],
    posted: (x) => `Posted ${x}`,
    updated: (x) => `Updated ${x}`,
    score: (b, against) => (
      <>
        {b.team} <Sc>{b.r}</Sc> for <Sc>{b.w}</Sc>{b.o != null && <> <Sep /> <Sc>{b.o}</Sc> overs</>}{against && <> <Sep /> v {against}</>}
      </>
    ),
  },
  hn: {
    region: "Flash: abhi dekhiye",
    prev: "Pichhla",
    next: "Agla",
    close: "Aaj ke liye hataiye",
    count: "{n} mein se {i}",
    gone: "Aaj ke liye hata diya.",
    back: "Phir dikhaiye",
    urgent: "Zaroori",
    news: "Khabar",
    live: "Live",
    notice: "PSWS se",
    janaza: "Janaza",
    died: ["Pewe mein inteqal.", "Pewe mein nidhan."],
    when: (word, t, namaz) => (
      <>
        {word} {namaz ? `${namaz} ke baad` : ""}
        {t.clock && (
          <>
            {namaz ? ", " : ""}
            <bdi>{t.clock}</bdi>
            {namaz ? "" : " par"}
          </>
        )}
        .
      </>
    ),
    onBoard: ["Board par janaze ki khabar hai.", "Board par nidhan ki khabar hai."],
    posted: (x) => `${x} par lagaya`,
    updated: (x) => `${x} par update`,
    score: (b, against) => (
      <>
        {b.team} <Sc>{`${b.r}/${b.w}`}</Sc>{b.o != null && <> <Sep /> <Sc>{b.o}</Sc> over</>}{against && <> <Sep /> {against} ke khilaaf</>}
      </>
    ),
  },
  hi: {
    region: "फ़्लैश: अभी देखिए",
    prev: "पिछला",
    next: "अगला",
    close: "आज के लिए हटाइए",
    count: "{n} में से {i}",
    gone: "आज के लिए हटा दिया।",
    back: "फिर दिखाइए",
    urgent: "ज़रूरी",
    news: "ख़बर",
    live: "लाइव",
    notice: "PSWS से",
    janaza: "जनाज़ा",
    died: ["पेवे में इंतक़ाल।", "पेवे में निधन।"],
    when: (word, t, namaz) => (
      <>
        {word} {namaz ? `${namaz} के बाद` : ""}
        {t.clock && (
          <>
            {namaz ? ", " : ""}
            <bdi>{t.clock}</bdi>
            {namaz ? "" : " पर"}
          </>
        )}
        ।
      </>
    ),
    onBoard: ["बोर्ड पर जनाज़े की सूचना है।", "बोर्ड पर निधन की सूचना है।"],
    posted: (x) => `${x} पर लगाया`,
    updated: (x) => `${x} पर अपडेट`,
    score: (b, against) => (
      <>
        {b.team} <Sc>{`${b.r}/${b.w}`}</Sc>{b.o != null && <> <Sep /> <Sc>{b.o}</Sc> ओवर</>}{against && <> <Sep /> {against} के ख़िलाफ़</>}
      </>
    ),
  },
  mr: {
    region: "फ्लॅश: आत्ता पाहा",
    prev: "मागील",
    next: "पुढील",
    close: "आजसाठी बाजूला ठेवा",
    count: "{n} पैकी {i}",
    gone: "आजसाठी बाजूला ठेवले.",
    back: "पुन्हा दाखवा",
    urgent: "तातडीचे",
    news: "बातमी",
    live: "लाइव्ह",
    notice: "PSWS कडून",
    janaza: "जनाजा",
    died: ["पेवेत निधन.", "पेवेत निधन."],
    when: (word, t, namaz) => (
      <>
        {word} {namaz ? `${namaz}नंतर` : ""}
        {t.clock && (
          <>
            {namaz ? ", " : ""}
            <bdi>{t.clock}</bdi>
            {namaz ? "" : " वाजता"}
          </>
        )}
        .
      </>
    ),
    onBoard: ["बोर्डवर जनाजाची सूचना आहे.", "बोर्डवर निधनाची सूचना आहे."],
    posted: (x) => `${x} ला लावले`,
    updated: (x) => `${x} ला अपडेट`,
    score: (b, against) => (
      <>
        {b.team} <Sc>{`${b.r}/${b.w}`}</Sc>{b.o != null && <> <Sep /> <Sc>{b.o}</Sc> षटके</>}{against && <> <Sep /> {against} विरुद्ध</>}
      </>
    ),
  },
  ur: {
    region: "فلیش: ابھی دیکھیے",
    prev: "پچھلا",
    next: "اگلا",
    close: "آج کے لیے ہٹائیے",
    count: "{n} میں سے {i}",
    gone: "آج کے لیے ہٹا دیا۔",
    back: "پھر دکھائیے",
    urgent: "ضروری",
    news: "خبر",
    live: "لائیو",
    notice: "PSWS سے",
    janaza: "جنازہ",
    died: ["پیوے میں انتقال۔", "پیوے میں انتقال۔"],
    when: (word, t, namaz) => (
      <>
        {word} {namaz ? `${namaz} کے بعد` : ""}
        {t.clock && (
          <>
            {namaz ? "، " : ""}
            <bdi>{t.clock}</bdi>
            {namaz ? "" : " پر"}
          </>
        )}
        ۔
      </>
    ),
    onBoard: ["بورڈ پر جنازے کی اطلاع ہے۔", "بورڈ پر انتقال کی اطلاع ہے۔"],
    posted: (x) => `${x} پر لگایا`,
    updated: (x) => `${x} پر اپڈیٹ`,
    score: (b, against) => (
      <>
        <bdi>{b.team}</bdi> <Sc>{`${b.r}/${b.w}`}</Sc>{b.o != null && <> <Sep /> <Sc>{b.o}</Sc> اوور</>}{against && <> <Sep /> <bdi>{against}</bdi> کے خلاف</>}
      </>
    ),
  },
  ar: {
    region: "تنبيهات: انظر الآن",
    prev: "السابق",
    next: "التالي",
    close: "أخفِه لهذا اليوم",
    count: "{i} من {n}",
    gone: "أُخفي لهذا اليوم.",
    back: "أظهره مرة أخرى",
    urgent: "عاجل",
    news: "خبر",
    live: "مباشر",
    notice: "من PSWS",
    janaza: "صلاة الجنازة",
    died: ["وفاة في بيوي.", "وفاة في بيوي."],
    when: (word, t, namaz) => (
      <>
        {word} {namaz ? `بعد ${namaz}` : t.clock ? "الساعة" : ""}
        {t.clock && (
          <>
            {namaz ? "، " : " "}
            <bdi>{t.clock}</bdi>
          </>
        )}
        .
      </>
    ),
    onBoard: ["يوجد إعلان جنازة على اللوحة.", "يوجد إعلان وفاة على اللوحة."],
    posted: (x) => `نُشر ${x}`,
    updated: (x) => `حُدّث ${x}`,
    score: (b, against) => (
      <>
        <bdi>{b.team}</bdi> <Sc>{`${b.r}/${b.w}`}</Sc>{b.o != null && <> <Sep /> <Sc>{b.o}</Sc> أوفر</>}{against && <> <Sep /> ضد <bdi>{against}</bdi></>}
      </>
    ),
  },
};

/** the numbers of a score, in the scoreboard face */
function Sc({ children }: { children: ReactNode }) {
  return (
    <bdi className={s.sc} dir="ltr">
      {children}
    </bdi>
  );
}
function Sep() {
  return (
    <span className={s.sep} aria-hidden="true">
      ·
    </span>
  );
}

/** "3:50 pm" in Pewe, from an ISO time. */
const clockIST = (iso: string) => {
  const d = new Date(Date.parse(iso) + 330 * 60000);
  const h = d.getUTCHours();
  return `${h % 12 || 12}:${String(d.getUTCMinutes()).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
};

/** A muslim notice says janaza; any other says the funeral in the family's words. */
const isJanaza = (w: DeathWords) => w === "muslim";

/** A death told without the name, for anywhere the front page lists one: "A janaza notice is on the board." */
export const deathOnBoard = (lang: Lang, words: DeathWords) => W[lang].onBoard[isJanaza(words) ? 0 : 1];

/** The sky board's line under the namaz a janaza is after: "Janaza after the jamaat" (never a name). */
const AFTER_JAMAAT: Record<Lang, (word: string) => string> = {
  en: (x) => `${x} after the jamaat`,
  hn: (x) => `Jamaat ke baad ${x.toLowerCase()}`,
  hi: (x) => `जमात के बाद ${x}`,
  mr: (x) => `जमातनंतर ${x}`,
  ur: (x) => `جماعت کے بعد ${x}`,
  ar: (x) => `${x} بعد الجماعة`,
};

/** The lines for the sky board from the flash: a janaza today after a namaz, under that namaz. */
export function janazaNotes(lang: Lang, items: FlashItem[]): Partial<Record<AfterNamaz, string>> {
  const out: Partial<Record<AfterNamaz, string>> = {};
  for (const f of items) {
    const d = f.kind === "death" ? f.death : undefined;
    if (!d?.after || out[d.after]) continue;
    const line = AFTER_JAMAAT[lang](isJanaza(d.words) ? W[lang].janaza : DEATH_WORDS[d.words].funeral[lang]);
    // the clock time when the notice gives one, so nobody comes at the jamaat and finds it later
    out[d.after] = d.clock ? `${line}, ${d.clock}` : line;
  }
  return out;
}

function slideOf(f: FlashItem, lang: Lang): FlashSlide {
  const w = W[lang];
  const when = f.at ? w.posted(f.today ? clockIST(f.at) : dateIn(lang, new Date(Date.parse(f.at) + 330 * 60000).toISOString(), { year: false })) : null;
  if (f.kind === "death" && f.death) {
    const d = f.death;
    const j = isJanaza(d.words);
    const word = j ? w.janaza : DEATH_WORDS[d.words].funeral[lang];
    const k = j ? 0 : 1;
    const body =
      d.after || d.clock ? (
        <>
          {w.died[k]} {w.when(word, d, d.after ? namazName(lang, d.after) : null)}
        </>
      ) : (
        w.onBoard[k]
      );
    return { id: f.id, kind: f.kind, chip: word, body, href: f.href, when };
  }
  if (f.kind === "live" && f.score) {
    const sc = f.score;
    const chip = (
      <>
        <i className={s.dot} aria-hidden="true" />
        {w.live}
      </>
    );
    return { id: f.id, kind: f.kind, chip, body: sc.batting ? w.score(sc.batting, sc.against) : <bdi>{sc.title}</bdi>, href: f.href, when: f.at ? w.updated(clockIST(f.at)) : null };
  }
  if (f.kind === "locked") {
    const t = PEWE_ONLY[lang];
    return { id: f.id, kind: f.kind, chip: t.chip, body: `${t.fresh(Number(f.text))} · ${t.read}`, href: f.href, when };
  }
  const chip = f.kind === "urgent" ? w.urgent : f.kind === "news" ? w.news : w.notice;
  // the office's own words, in whatever language they were typed
  return { id: f.id, kind: f.kind, chip, body: <bdi dir="auto">{f.text}</bdi>, href: f.href, when };
}

/** Where the phone keeps what was put away today: the same key as in flash-carousel.tsx (a client file, so it cannot share the constant with this one). */
const AWAY_KEY = "pewe-flash-away";

/** Hides the strip before the page is drawn when this phone put every one of these away today, so nothing jumps. */
function awayScript(ids: string[]) {
  const list = JSON.stringify(ids).replace(/</g, "\\u003c");
  return `try{var a=JSON.parse(localStorage.getItem(${JSON.stringify(AWAY_KEY)})||"null"),d=new Date(Date.now()+198e5).toISOString().slice(0,10);if(a&&a.day===d&&a.ids&&${list}.every(function(i){return a.ids.indexOf(i)>=0}))document.documentElement.setAttribute("data-flash-away","")}catch(e){}`;
}

/**
 * The flash strip for the front page: what flashNow() found, one at a time,
 * most urgent first. Nothing at all when there is nothing to flash.
 */
export function FlashStrip({ lang, items }: { lang: Lang; items: FlashItem[] }) {
  if (!items.length) return null;
  const w = W[lang];
  const slides = items.map((f) => slideOf(f, lang));
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: awayScript(items.map((f) => f.id)) }} />
      <FlashCarousel
        slides={slides}
        lang={HTML_LANG[lang]}
        dir={RTL[lang] ? "rtl" : undefined}
        words={{ region: w.region, prev: w.prev, next: w.next, close: w.close, count: w.count, gone: w.gone, back: w.back }}
      />
    </>
  );
}

/**
 * The slim red line for the very top of the page while the office's urgent
 * message is up. It always shows (putting the flash away does not hide it):
 * it is urgent. Nothing when there is no urgent message.
 */
export function UrgentLine({ lang, items }: { lang: Lang; items: FlashItem[] }) {
  const u = items.find((f) => f.kind === "urgent");
  if (!u) return null;
  const text = <bdi dir="auto">{u.text}</bdi>;
  return (
    <div className={s.urgent} lang={HTML_LANG[lang]} dir={RTL[lang] ? "rtl" : undefined}>
      <p className={s.uIn}>
        <span className={s.uTag}>{W[lang].urgent}</span>
        <span className={s.uText}>
          {u.href ? (
            <Go className={s.uLink} href={u.href}>
              {text}
            </Go>
          ) : (
            text
          )}
        </span>
      </p>
    </div>
  );
}
