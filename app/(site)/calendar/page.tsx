import { HTML_LANG, RTL } from "@/lib/lang";
import { pageLang } from "@/lib/lang-server";
import { CALENDAR, CRICKET, NEWS } from "@/lib/i18n/pages";
import { PageHead } from "@/components/site/page-head";
import { ShareWA } from "@/components/site/share-wa";
import type { Metadata } from "next";
import { HOLIDAYS, RBI_HOLIDAYS_URL, holidayDate, nextHolidays, todayInPewe } from "@/lib/holidays";
import { ramadan } from "@/lib/namaz";
import { hijriShift } from "@/lib/erp/hijri-shift";
import { UsefulLinks } from "@/components/site/useful-links";
import { MonthGrid } from "@/components/site/month-grid";
import { PANCHANG_PDFS, panchangMonth } from "@/lib/panchang";
import { EXAM_WORDS, SSC_2027, examDate, examTime, sscText, type ExamDay } from "@/lib/exams";
import type { Lang } from "@/lib/lang";

/** The panchang part of the page, in each language. */
const PANCHANG_WORDS: Record<Lang, { title: string; note: string; holiday: string; pdfs: string; month: (ym: string) => string }> = {
  en: { title: "Marathi panchang: festivals and vrats", note: "From the panchang the office keeps. Dates by Indian sunrise; * means by the moon being seen.", holiday: "Holiday", pdfs: "The full calendar (PDF)", month: (ym) => new Date(`${ym}-01T00:00:00Z`).toLocaleDateString("en-GB", { timeZone: "UTC", month: "long", year: "numeric" }) },
  hn: { title: "Marathi panchang: tyohaar aur vrat", note: "Office ke panchang se. Tareekhen Bharat ke suraj nikalne ke hisaab se; * matlab chaand dekhne par.", holiday: "Chhutti", pdfs: "Poora calendar (PDF)", month: (ym) => new Date(`${ym}-01T00:00:00Z`).toLocaleDateString("en-GB", { timeZone: "UTC", month: "long", year: "numeric" }) },
  hi: { title: "मराठी पंचांग: त्योहार और व्रत", note: "दफ़्तर के पंचांग से। तारीख़ें भारत के सूर्योदय के अनुसार; * मतलब चाँद दिखने पर।", holiday: "छुट्टी", pdfs: "पूरा कैलेंडर (PDF)", month: (ym) => new Date(`${ym}-01T00:00:00Z`).toLocaleDateString("hi-IN", { timeZone: "UTC", month: "long", year: "numeric" }) },
  mr: { title: "मराठी पंचांग: सण व व्रत", note: "कार्यालयाच्या पंचांगानुसार. तिथी भारतीय सूर्योदयानुसार; * म्हणजे चंद्रदर्शनानुसार.", holiday: "सुट्टी", pdfs: "संपूर्ण दिनदर्शिका (PDF)", month: (ym) => new Date(`${ym}-01T00:00:00Z`).toLocaleDateString("mr-IN", { timeZone: "UTC", month: "long", year: "numeric" }) },
  ur: { title: "مراٹھی پنچانگ: تہوار اور ورت", note: "دفتر کے پنچانگ سے۔ تاریخیں بھارت کے طلوعِ آفتاب کے مطابق؛ * یعنی چاند دیکھنے پر۔", holiday: "چھٹی", pdfs: "پورا کیلنڈر (PDF)", month: (ym) => new Date(`${ym}-01T00:00:00Z`).toLocaleDateString("ur-IN", { timeZone: "UTC", month: "long", year: "numeric" }) },
  ar: { title: "التقويم الماراثي (بانتشانغ): الأعياد وأيام الصيام", note: "من تقويم المكتب. التواريخ حسب شروق الشمس في الهند؛ * تعني حسب رؤية القمر.", holiday: "عطلة", pdfs: "التقويم الكامل (PDF)", month: (ym) => new Date(`${ym}-01T00:00:00Z`).toLocaleDateString("ar-u-nu-latn", { timeZone: "UTC", month: "long", year: "numeric" }) },
};
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";
import c from "@/components/site/calendar.module.css";

export const metadata: Metadata = {
  title: "Calendar and holidays",
  description: "Today's date with the Islamic date, Ramadan, and the bank and public holidays in Maharashtra and the Konkan, with useful links: Mahavitaran, Kalnirnay.",
};
export const dynamic = "force-dynamic";

/** Today in Pewe, Ramadan, the next holidays, and the year's bank and public holidays month by month. */
export default async function CalendarPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const lang = await pageLang((await searchParams).lang);
  const tx = CALENDAR[lang];
  const say = { lang: HTML_LANG[lang], dir: RTL[lang] ? ("rtl" as const) : undefined };
  const today = todayInPewe();
  const r = ramadan(new Date(), await hijriShift());
  const { bank, holiday } = nextHolidays(today);
  const ramadanLine = r.day
    ? `Day ${r.day} today`
    : r.daysToGo !== null && r.startsOn
      ? `Starts about ${holidayDate(r.startsOn.toISOString().slice(0, 10))}, in ${r.daysToGo} days, by the moon`
      : null;
  // a week ahead is "soon"
  const soon = new Date(new Date(`${today}T00:00:00Z`).getTime() + 7 * 86400000).toISOString().slice(0, 10);
  // the panchang: this month and the next, in Marathi for Marathi and Hindi readers
  const pw = PANCHANG_WORDS[lang];
  // the next exam day from today, marked like the coming festivals
  const nextExam = (SSC_2027.days as ExamDay[]).find((d) => d.date >= today)?.date;
  const marathi = lang === "mr" || lang === "hi";
  const thisMonth = today.slice(0, 7);
  const nextMonth = new Date(Date.UTC(Number(today.slice(0, 4)), Number(today.slice(5, 7)), 1)).toISOString().slice(0, 7);
  const panchangMonths = [thisMonth, nextMonth].filter((m) => panchangMonth(m).length);
  // today's and the coming days' festivals and vrats as one WhatsApp message (the next three if the week is quiet)
  const ahead = panchangMonths.flatMap((m) => panchangMonth(m)).filter((d) => d.date >= today);
  const coming = ahead.filter((d) => d.date <= soon).length ? ahead.filter((d) => d.date <= soon) : ahead.slice(0, 3);
  const dayOf = (iso: string) =>
    marathi
      ? new Date(`${iso}T00:00:00Z`).toLocaleDateString(lang === "hi" ? "hi-IN" : "mr-IN", { timeZone: "UTC", weekday: "short", day: "numeric", month: "short" })
      : holidayDate(iso).replace(/ \d{4}$/, "");
  const comingText = coming.length
    ? [`${pw.title} · Pewe`, ...coming.map((d) => `${d.date === today ? `${dayOf(d.date)} ★` : dayOf(d.date)} · ${marathi ? d.mr : d.en}`)].join("\n")
    : "";

  return (
    <>
      <PageHead lang={lang} title={tx.title} em={tx.titleEm} guide={tx.guide} />
      <section className={`${pewe.section} ${p.head}`}>
        <div className={p.headGrid}>
          <div style={{ minWidth: 0 }} {...say}>
            <p className={pewe.text}>{tx.lead}</p>
          </div>
          <div className={`${pewe.plate} ${p.plateBody}`}>
            <p className={p.plateTitle}>Today in Pewe</p>
            <p className={c.today}>{holidayDate(today, true)}</p>
            <p className={`${c.hijri} ltr`} lang="en">{r.hijri}</p>
            <ul className={c.next}>
              {bank && (
                <li>
                  <b>Banks next shut</b>
                  {bank.date === today ? "Today" : holidayDate(bank.date)} · {bank.name}
                </li>
              )}
              {holiday && holiday.date !== bank?.date && (
                <li>
                  <b>Next holiday</b>
                  {holiday.date === today ? "Today" : holidayDate(holiday.date)} · {holiday.name}
                </li>
              )}
              {ramadanLine && (
                <li>
                  <b>Ramadan</b>
                  {ramadanLine}
                </li>
              )}
            </ul>
          </div>
        </div>
      </section>

      {today <= SSC_2027.end && (
        <section id="ssc" className={pewe.section}>
          <div {...say}>
            <h2 className={pewe.sectionTitle}>{SSC_2027.name[lang]}</h2>
            <p className={c.note}>{EXAM_WORDS[lang].line}</p>
            <ul className={`${c.rows} ${c.exams}`}>
              {(SSC_2027.days as ExamDay[]).map((d) => (
                <li key={d.date} className={`${c.row} ${d.date < today ? c.past : ""} ${d.date === nextExam ? c.soon : ""}`}>
                  <span className={c.day}>{examDate(lang, d.date)}</span>
                  <span>
                    <span className={c.festival}>{d.subject[lang]}</span>
                    <span className={c.examTime}>{examTime(lang, d.from, d.to)}</span>
                    {d.also && (
                      <span className={c.examAlso}>
                        + {examTime(lang, d.also.from, d.also.to)} · {d.also.subject[lang]}
                      </span>
                    )}
                  </span>
                </li>
              ))}
            </ul>
            <p className={c.note}>{EXAM_WORDS[lang].final}</p>
            <ShareWA lang={lang} big text={sscText(lang)} path="/calendar#ssc" label={EXAM_WORDS[lang].share} />
            <div className={c.pdfs}>
              <a href={SSC_2027.pdf} target="_blank" rel="noopener">
                {EXAM_WORDS[lang].pdf} ↓
              </a>
            </div>
          </div>
        </section>
      )}

      <section id="holidays" className={`${pewe.section} ${pewe.sectionAlt}`}>
        <div>
          <h2 className={pewe.sectionTitle}>{tx.h2.holidays}</h2>
          <p className={c.note}>
            Red days are holidays and Sundays; grey days are the 2nd and 4th Saturdays, when only banks are shut. Today is the red square. &ldquo;Moon&rdquo; means the day depends on
            the moon being sighted. Check the{" "}
            <a href={RBI_HOLIDAYS_URL} target="_blank" rel="noopener noreferrer">
              official RBI list ↗
            </a>{" "}
            before planning a bank visit.
          </p>
          <MonthGrid holidays={HOLIDAYS} today={today} lang={lang} />
        </div>
      </section>

      <section id="panchang" className={pewe.section}>
        <div {...say}>
          <h2 className={pewe.sectionTitle}>{pw.title}</h2>
          <p className={c.note}>{pw.note}</p>
          {comingText && <ShareWA lang={lang} big text={comingText} path="/calendar#panchang" label={pw.title} />}
          <div className={c.months}>
            {panchangMonths.map((m) => (
              <div key={m} className={c.month}>
                <h3 className={c.monthName}>{pw.month(m)}</h3>
                <ul className={c.rows}>
                  {panchangMonth(m).map((d) => (
                    <li
                      key={d.date + d.en}
                      className={`${c.row} ${d.kind === "v" ? c.vrat : ""} ${d.date < today ? c.past : ""} ${d.date >= today && d.date <= soon ? c.soon : ""}`}
                    >
                      <span className={c.day}>
                        {marathi
                          ? new Date(`${d.date}T00:00:00Z`).toLocaleDateString(lang === "hi" ? "hi-IN" : "mr-IN", { timeZone: "UTC", weekday: "short", day: "numeric", month: "short" })
                          : holidayDate(d.date).replace(/ \d{4}$/, "")}
                      </span>
                      <span className={d.kind === "v" ? "" : c.festival}>
                        {marathi ? d.mr : d.en}
                        {d.kind === "h" && <span className={c.tag}>{pw.holiday}</span>}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className={c.monthName} style={{ marginTop: 24 }}>
            {pw.pdfs}
          </p>
          <div className={c.pdfs}>
            {PANCHANG_PDFS.map((f) => (
              <a key={f.href} href={f.href} target="_blank" rel="noopener">
                {marathi ? f.mr : f.en} ↓
              </a>
            ))}
          </div>
        </div>
      </section>

      <section id="links" className={pewe.section}>
        <div>
          <h2 className={pewe.sectionTitle}>{tx.h2.links}</h2>
          <p className={c.note}>Each opens the official site in a new tab.</p>
          <UsefulLinks />
        </div>
      </section>
    </>
  );
}
