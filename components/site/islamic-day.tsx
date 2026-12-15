import { Go } from "@/components/site/go";
import { Amiri_Quran } from "next/font/google";
import { HTML_LANG, RTL, type Lang } from "@/lib/lang";
import { islamicDayNow } from "@/lib/islamic-day";
import { dayOfYearIST, minutesNowIST, minutesOf, namazTimes } from "@/lib/namaz";
import { RefreshAt } from "./refresh-at";
import { reminderNow, reminderShare } from "@/lib/reminders";
import type { OfficeReminder } from "@/lib/erp/reminder";
import { WaIcon } from "./contact-buttons";
import s from "./islamic-day.module.css";

// the Quran's own letters, for the sign ﷺ and the Arabic month (only fetched when a page uses them)
const quranFont = Amiri_Quran({ weight: "400", subsets: ["arabic"], variable: "--font-quran", display: "swap", preload: false });

export { ARABIC_MONTHS, ISLAMIC_W, monthName, monthText, noteWords } from "./islamic-words";
import { ARABIC_MONTHS, ISLAMIC_W, monthName, noteWords } from "./islamic-words";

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
                <Go className={`${s.btn} ${s.solid}`} href="/quran">
                  <Icon d={BOOK} />
                  {w.read}
                </Go>
                <Go className={`${s.btn} ${s.line}`} href="/quran#listen">
                  <svg className={s.play} viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M7 4.5v15l12.5-7.5Z" />
                  </svg>
                  {w.listen}
                </Go>
              </div>
              {friday && (
                <Go className={s.more} href="/quran#18">
                  {w.kahf}
                  <Icon d={ARROW} className={s.flip} />
                </Go>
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
              <Go className={s.more} href="/quran#khatam">
                {w.take}
                <Icon d={ARROW} className={s.flip} />
              </Go>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
