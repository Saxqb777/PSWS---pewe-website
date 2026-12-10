import type { ReactNode } from "react";
import { Amiri_Quran } from "next/font/google";
import { HTML_LANG, RTL, dateIn, type Lang } from "@/lib/lang";
import { islamicDayNow, type DayNote } from "@/lib/islamic-day";
import { dayOfYearIST, minutesNowIST, minutesOf, namazTimes } from "@/lib/namaz";
import { RefreshAt } from "./refresh-at";
import { reminderNow, reminderShare } from "@/lib/reminders";
import type { OfficeReminder } from "@/lib/erp/reminder";
import { WaIcon } from "./contact-buttons";
import s from "./islamic-day.module.css";

// the Quran's own letters, for the sign ﷺ and the Arabic month (only fetched when a page uses them)
const quranFont = Amiri_Quran({ weight: "400", subsets: ["arabic"], variable: "--font-quran", display: "swap", preload: false });

/** The Hijri months in each language, as lib/find-intents.ts says them, and in Arabic. */
const MONTHS: Record<Lang, string[]> = {
  en: ["Muharram", "Safar", "Rabi al-Awwal", "Rabi al-Akhir", "Jumada al-Ula", "Jumada al-Akhirah", "Rajab", "Sha'ban", "Ramadan", "Shawwal", "Dhul Qa'dah", "Dhul Hijjah"],
  hn: ["Muharram", "Safar", "Rabi ul Awwal", "Rabi ul Aakhir", "Jamadil Awwal", "Jamadil Aakhir", "Rajab", "Shabaan", "Ramzan", "Shawwal", "Zil Qaada", "Zil Hijja"],
  hi: ["मुहर्रम", "सफ़र", "रबीउल अव्वल", "रबीउल आख़िर", "जमादिल अव्वल", "जमादिल आख़िर", "रजब", "शाबान", "रमज़ान", "शव्वाल", "ज़िलक़ादा", "ज़िलहिज्जा"],
  mr: ["मोहरम", "सफर", "रबीउल अव्वल", "रबीउल आखिर", "जमादिल अव्वल", "जमादिल आखिर", "रजब", "शाबान", "रमजान", "शव्वाल", "जिलकाद", "जिलहिज्जा"],
  ur: ["محرم", "صفر", "ربیع الاول", "ربیع الآخر", "جمادی الاول", "جمادی الآخر", "رجب", "شعبان", "رمضان", "شوال", "ذوالقعدہ", "ذوالحجہ"],
};
/** A month's name in the page's language, "Jumada al-Akhirah" kept whole at its hyphen ("Jumada / al-Akhirah", never "al- / Akhirah"). */
export function monthName(lang: Lang, m: number): ReactNode {
  const words = MONTHS[lang][m - 1].split(" ");
  return words.map((x, i) => (
    <span key={i}>
      {i > 0 && " "}
      {x.includes("-") ? <span style={{ whiteSpace: "nowrap" }}>{x}</span> : x}
    </span>
  ));
}

/** The month's name as plain words, for a line of text (the sky board's note). */
export const monthText = (lang: Lang, m: number) => MONTHS[lang][m - 1];

export const ARABIC_MONTHS = ["محرم", "صفر", "ربيع الأول", "ربيع الآخر", "جمادى الأولى", "جمادى الآخرة", "رجب", "شعبان", "رمضان", "شوال", "ذو القعدة", "ذو الحجة"];

type T = ReactNode;
export const ISLAMIC_W: Record<
  Lang,
  {
    heading: string;
    tonight: (dm: T) => T;
    firstNight: (m: T) => T;
    begins: (t: T) => T;
    began: (dm: T, t: T) => T;
    fastToday: (n: number) => T;
    iftar: (t: T) => T;
    fastTomorrow: (n: number) => T;
    sehri: (t: T) => T;
    ramadanIn: (n: number) => T;
    expected: (d: T) => T;
    reminder: string;
    tonightReminder: string;
    office: string;
    share: string;
    quran: string;
    read: string;
    listen: string;
    kahf: string;
    khatam: string;
    juz: (n: number) => T;
    take: string;
  }
> = {
  en: {
    heading: "Today in the Islamic calendar",
    tonight: (dm) => <>Tonight: {dm}</>,
    firstNight: (m) => <>Tonight is the first night of {m}</>,
    begins: (t) => <>An Islamic night begins at Maghrib, {t}</>,
    began: (dm, t) => <>{dm} began at Maghrib, {t}</>,
    fastToday: (n) => <>Ramadan: fast {n} today</>,
    iftar: (t) => <>Iftar at Maghrib, {t}</>,
    fastTomorrow: (n) => <>Ramadan: fast {n} tomorrow</>,
    sehri: (t) => <>Sehri ends at Fajr, {t}</>,
    ramadanIn: (n) => <>Ramadan in about {n} days</>,
    expected: (d) => <>Expected from {d}. The moon decides.</>,
    reminder: "Reminder",
    tonightReminder: "Tonight's reminder",
    office: "Reminder from PSWS",
    share: "Share on WhatsApp",
    quran: "The Quran",
    read: "Read the Quran",
    listen: "Listen",
    kahf: "Friday: read Surah Al-Kahf",
    khatam: "Village Khatam",
    juz: (n) => <><b>{n}</b> of 30 juz read</>,
    take: "Take a juz to read",
  },
  hn: {
    heading: "Aaj Islami calendar mein",
    tonight: (dm) => <>Aaj raat: {dm}</>,
    firstNight: (m) => <>Aaj raat {m} ki pehli raat hai</>,
    begins: (t) => <>Islami raat Maghrib se shuru hoti hai, {t}</>,
    began: (dm, t) => <>{dm} Maghrib se shuru, {t}</>,
    fastToday: (n) => <>Ramzan: aaj {n}va roza</>,
    iftar: (t) => <>Iftar Maghrib par, {t}</>,
    fastTomorrow: (n) => <>Ramzan: kal {n}va roza</>,
    sehri: (t) => <>Sehri Fajr tak, {t}</>,
    ramadanIn: (n) => <>Ramzan qareeb {n} din mein</>,
    expected: (d) => <>{d} se ummeed hai. Chaand se tay hoga.</>,
    reminder: "Yaad-dihaani",
    tonightReminder: "Aaj raat ki yaad-dihaani",
    office: "PSWS ki yaad-dihaani",
    share: "WhatsApp par bhejiye",
    quran: "Quran",
    read: "Quran padhiye",
    listen: "Suniye",
    kahf: "Jumma: Surah Al-Kahf padhiye",
    khatam: "Gaon ka Khatam",
    juz: (n) => <>30 mein se <b>{n}</b> para padhe gaye</>,
    take: "Ek para padhiye",
  },
  hi: {
    heading: "आज इस्लामी कैलेंडर में",
    tonight: (dm) => <>आज रात: {dm}</>,
    firstNight: (m) => <>आज रात {m} की पहली रात है</>,
    begins: (t) => <>इस्लामी रात मग़रिब से शुरू होती है, {t}</>,
    began: (dm, t) => <>{dm} मग़रिब से शुरू, {t}</>,
    fastToday: (n) => <>रमज़ान: आज {n}वाँ रोज़ा</>,
    iftar: (t) => <>इफ़्तार मग़रिब पर, {t}</>,
    fastTomorrow: (n) => <>रमज़ान: कल {n}वाँ रोज़ा</>,
    sehri: (t) => <>सहरी फ़ज्र तक, {t}</>,
    ramadanIn: (n) => <>रमज़ान लगभग {n} दिन में</>,
    expected: (d) => <>{d} से उम्मीद है। चाँद से तय होगा।</>,
    reminder: "याद-दिहानी",
    tonightReminder: "आज रात की याद-दिहानी",
    office: "PSWS की याद-दिहानी",
    share: "WhatsApp पर भेजिए",
    quran: "क़ुरआन",
    read: "क़ुरआन पढ़िए",
    listen: "सुनिए",
    kahf: "जुमा: सूरह अल-कहफ़ पढ़िए",
    khatam: "गाँव का ख़त्म",
    juz: (n) => <>30 में से <b>{n}</b> पारे पढ़े गए</>,
    take: "एक पारा पढ़िए",
  },
  mr: {
    heading: "आज इस्लामी दिनदर्शिकेत",
    tonight: (dm) => <>आज रात्री: {dm}</>,
    firstNight: (m) => <>आज {m}ची पहिली रात्र</>,
    begins: (t) => <>इस्लामी रात्र मगरिबपासून सुरू होते, {t}</>,
    began: (dm, t) => <>{dm} मगरिबपासून सुरू, {t}</>,
    fastToday: (n) => <>रमजान: आज {n}वा रोजा</>,
    iftar: (t) => <>इफ्तार मगरिबला, {t}</>,
    fastTomorrow: (n) => <>रमजान: उद्या {n}वा रोजा</>,
    sehri: (t) => <>सहरी फजरपर्यंत, {t}</>,
    ramadanIn: (n) => <>रमजान सुमारे {n} दिवसांनी</>,
    expected: (d) => <>{d} पासून अपेक्षित. चंद्रदर्शनावर ठरेल.</>,
    reminder: "आठवण",
    tonightReminder: "आज रात्रीची आठवण",
    office: "PSWS कडून आठवण",
    share: "WhatsApp वर पाठवा",
    quran: "कुरआन",
    read: "कुरआन वाचा",
    listen: "ऐका",
    kahf: "जुम्मा: सूरा अल-कहफ वाचा",
    khatam: "गावाचा खतम",
    juz: (n) => <>30 पैकी <b>{n}</b> पारे वाचले</>,
    take: "एक पारा वाचा",
  },
  ur: {
    heading: "آج اسلامی کیلنڈر میں",
    tonight: (dm) => <>آج رات: {dm}</>,
    firstNight: (m) => <>آج رات {m} کی پہلی رات ہے</>,
    begins: (t) => <>اسلامی رات مغرب سے شروع ہوتی ہے، {t}</>,
    began: (dm, t) => <>{dm} مغرب سے شروع، {t}</>,
    fastToday: (n) => <>رمضان: آج {n}واں روزہ</>,
    iftar: (t) => <>افطار مغرب پر، {t}</>,
    fastTomorrow: (n) => <>رمضان: کل {n}واں روزہ</>,
    sehri: (t) => <>سحری فجر تک، {t}</>,
    ramadanIn: (n) => <>رمضان تقریباً {n} دن میں</>,
    expected: (d) => <>{d} سے متوقع۔ چاند سے طے ہوگا۔</>,
    reminder: "یاد دہانی",
    tonightReminder: "آج رات کی یاد دہانی",
    office: "PSWS کی یاد دہانی",
    share: "واٹس ایپ پر بھیجیے",
    quran: "قرآن",
    read: "قرآن پڑھیے",
    listen: "سنیے",
    kahf: "جمعہ: سورۃ الکہف پڑھیے",
    khatam: "گاؤں کا ختم",
    juz: (n) => <>30 میں سے <b>{n}</b> پارے پڑھے گئے</>,
    take: "ایک پارہ پڑھیے",
  },
};

/** The words, with the sign ﷺ set in the Quran font so every phone draws it. */
export function Words({ text }: { text: string }) {
  const parts = text.split("ﷺ");
  return (
    <>
      {parts.map((p, i) => (
        <span key={i}>
          {p}
          {i < parts.length - 1 && <span className={s.saw}>ﷺ</span>}
        </span>
      ))}
    </>
  );
}

const Icon = ({ d, className }: { d: string; className?: string }) => (
  <svg className={`${s.ic} ${className ?? ""}`} viewBox="0 0 24 24" aria-hidden="true">
    <path d={d} />
  </svg>
);
const MOON = "M15.2 3.4a8.6 8.6 0 1 0 5.4 13.8A7 7 0 0 1 15.2 3.4Z";
const BOOK = "M2.8 5.2h6.7L12 7.2l2.5-2h6.7V18h-6.7L12 20l-2.5-2H2.8ZM12 7.2V20";
const ARROW = "M4 12h15M13 6l6 6-6 6";

/** The note's words: what tonight or today is. */
export function noteWords(lang: Lang, n: DayNote): { b: T; s: T } {
  const w = ISLAMIC_W[lang];
  const name = (m: number) => monthName(lang, m);
  const at = (x: string) => <bdi>{x}</bdi>;
  switch (n.kind) {
    case "tonight":
      return { b: w.tonight(<>{n.day} {name(n.month)}</>), s: w.begins(at(n.maghrib)) };
    case "firstNight":
      return { b: w.firstNight(name(n.month)), s: w.began(<>{n.day} {name(n.month)}</>, at(n.maghrib)) };
    case "fastToday":
      return { b: w.fastToday(n.n), s: w.iftar(at(n.maghrib)) };
    case "fastTomorrow":
      return { b: w.fastTomorrow(n.n), s: w.sehri(at(n.fajr)) };
    case "ramadanIn":
      return { b: w.ramadanIn(n.n), s: w.expected(<bdi>{dateIn(lang, n.startsOn, { year: false })}</bdi>) };
  }
}

/**
 * The Islamic day on the front page, the Quran first in spirit: the Hijri
 * date (turning at Maghrib, as an Islamic day does) with the month in Arabic,
 * what tonight or today is when there is something (a new month, a day of
 * Ramadan, Ramadan coming), the reminder (the office's own on its days, else
 * the fixed list in lib/reminders.ts) to send on WhatsApp, and the Quran:
 * read, listen, the village's Khatam, and Surah Al-Kahf on a Friday.
 */
export function IslamicDay({
  lang,
  office,
  khatamDone,
  hijriShift = 0,
}: {
  lang: Lang;
  /** officeReminder(): the office's own reminder on its days, else null */
  office: OfficeReminder | null;
  /** joinCounts().khatamDone: juz read in this round; null when it could not be read */
  khatamDone: number | null;
  /** the office's Hijri switch, -1, 0 or +1 day (todayFacts().hijriShift or hijriShift()) */
  hijriShift?: number;
}) {
  const w = ISLAMIC_W[lang];
  const now = new Date();
  // the date turns at Maghrib; Surah Al-Kahf from Thursday's Maghrib until Friday's
  const { hijri: h, friday, note: dayNote } = islamicDayNow(now, hijriShift);
  const note = dayNote ? noteWords(lang, dayNote) : null;

  const r = office
    ? { label: w.office, title: office.title, text: office.text, ref: undefined as string | undefined }
    : (() => {
        const x = reminderNow(now, hijriShift);
        return { label: x.tonight ? w.tonightReminder : w.reminder, title: x.title[lang], text: x.text[lang], ref: x.ref };
      })();
  const wa = `https://wa.me/?text=${encodeURIComponent(reminderShare(r))}`;
  const done = khatamDone === null ? null : Math.max(0, Math.min(30, khatamDone));
  const say = { lang: HTML_LANG[lang], dir: RTL[lang] ? ("rtl" as const) : undefined };
  // drawn on the server: a page left open is drawn again when the day turns (3 pm, a night's reminder; Maghrib, the date; midnight)
  const minute = minutesNowIST(now);
  const turn = [15 * 60, minutesOf(namazTimes(dayOfYearIST(now)).maghrib), 24 * 60].find((x) => x > minute) ?? 24 * 60;
  const refreshAt = now.getTime() - (now.getTime() % 60000) + (turn - minute) * 60000;

  return (
    <section className={`${s.iday} ${quranFont.variable}`} id="islamic-day" aria-labelledby="islamic-day-h" {...say}>
      <RefreshAt at={refreshAt} />
      <div className={s.folio}>
        <span className={s.orn} aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3">
            <path d="M5.6 5.6h12.8v12.8H5.6Z" />
            <path d="M12 2.9 21.1 12 12 21.1 2.9 12Z" />
            <path d="M10.6 10.6h2.8v2.8h-2.8Z" fill="currentColor" />
          </svg>
        </span>
        <div className={s.grid}>
          <div className={s.day}>
            <h2 className={s.k} id="islamic-day-h">
              {w.heading}
            </h2>
            <p className={s.hijri}>
              <span className={s.hd}>{h.day}</span>
              <span>
                <span className={s.hm}>{monthName(lang, h.month)}</span>
                <span className={s.hy}>{h.year}</span>
              </span>
            </p>
            <p className={s.har}>
              <span lang="ar" dir="rtl">
                {ARABIC_MONTHS[h.month - 1]}
              </span>
            </p>
            {note && (
              <p className={s.tonight}>
                <Icon d={MOON} />
                <span>
                  <b>{note.b}</b>
                  <span>{note.s}</span>
                </span>
              </p>
            )}
          </div>

          {/* the office's own words carry no language of the page: they may be typed in any */}
          <div className={s.rem} lang={office ? undefined : HTML_LANG[lang]} dir={office ? "auto" : say.dir}>
            <p className={s.remK}>{r.label}</p>
            <h3 className={s.remT}>{r.title}</h3>
            <p className={s.remX}>
              <Words text={r.text} />
            </p>
            <div className={s.remF}>
              {r.ref && <span className={s.ref}>{r.ref}</span>}
              <a className={s.wa} href={wa} target="_blank" rel="noopener noreferrer">
                <WaIcon size={20} />
                {w.share}
              </a>
            </div>
          </div>

          <div className={s.q}>
            <div>
              <p className={s.qLab}>{w.quran}</p>
              <div className={s.qAct}>
                <a className={`${s.btn} ${s.solid}`} href="/quran">
                  <Icon d={BOOK} />
                  {w.read}
                </a>
                <a className={`${s.btn} ${s.line}`} href="/quran#listen">
                  <svg className={s.play} viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M7 4.5v15l12.5-7.5Z" />
                  </svg>
                  {w.listen}
                </a>
              </div>
              {friday && (
                <a className={s.more} href="/quran#18">
                  {w.kahf}
                  <Icon d={ARROW} className={s.flip} />
                </a>
              )}
            </div>
            <div className={s.khatam}>
              <div className={s.khTop}>
                <h3>{w.khatam}</h3>
                {done !== null && <p>{w.juz(done)}</p>}
              </div>
              {done !== null && (
                <ol className={s.juz} aria-hidden="true">
                  {Array.from({ length: 30 }, (_, i) => (
                    <li key={i} className={i < done ? s.read : undefined} />
                  ))}
                </ol>
              )}
              <a className={s.more} href="/quran#khatam">
                {w.take}
                <Icon d={ARROW} className={s.flip} />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
