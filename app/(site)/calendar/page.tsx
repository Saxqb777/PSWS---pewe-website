import type { Metadata } from "next";
import { HOLIDAYS, RBI_HOLIDAYS_URL, holidayDate, nextHolidays, todayInPewe } from "@/lib/holidays";
import { ramadan } from "@/lib/namaz";
import { UsefulLinks } from "@/components/site/useful-links";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";
import c from "@/components/site/calendar.module.css";

export const metadata: Metadata = {
  title: "Calendar and holidays",
  description: "Today's date with the Islamic date, Ramadan, and the bank and public holidays in Maharashtra and the Konkan, with useful links: Mahavitaran, 7/12, Kalnirnay.",
};
export const dynamic = "force-dynamic";

/** Today in Pewe, Ramadan, the next holidays, and the year's bank and public holidays month by month. */
export default function CalendarPage() {
  const today = todayInPewe();
  const r = ramadan();
  const { bank, holiday } = nextHolidays(today);
  const ramadanLine = r.day
    ? `Day ${r.day} today`
    : r.daysToGo !== null && r.startsOn
      ? `Starts about ${holidayDate(r.startsOn.toISOString().slice(0, 10))}, in ${r.daysToGo} days, by the moon`
      : null;
  // a week ahead is "soon"
  const soon = new Date(new Date(`${today}T00:00:00Z`).getTime() + 7 * 86400000).toISOString().slice(0, 10);
  const months = [...new Set(HOLIDAYS.map((h) => h.date.slice(0, 7)))];

  return (
    <>
      <section className={`${pewe.section} ${p.head}`}>
        <div className={p.headGrid}>
          <div style={{ minWidth: 0 }}>
            <p className={pewe.eyebrow}>Calendar · Taareekh aur chhuttiyan</p>
            <h1 className={p.title}>
              Today, <em>and the holidays ahead.</em>
            </h1>
            <p className={pewe.text}>
              Bank and public holidays for Maharashtra, Mumbai and the Konkan, with Ramadan and Eid. Banks are also shut
              every Sunday and on the 2nd and 4th Saturday.
            </p>
            <div className={p.headActions}>
              <a className={pewe.primary} href="#holidays">
                The holidays
              </a>
              <a className={pewe.secondary} href="#links">
                Mahavitaran, 7/12, Kalnirnay
              </a>
            </div>
          </div>
          <div className={`${pewe.plate} ${p.plateBody}`}>
            <p className={p.plateTitle}>Today in Pewe</p>
            <p className={c.today}>{holidayDate(today, true)}</p>
            <p className={c.hijri}>{r.hijri}</p>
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

      <section id="holidays" className={`${pewe.section} ${pewe.sectionAlt}`}>
        <div>
          <p className={pewe.eyebrow}>Holidays · Chhuttiyan</p>
          <h2 className={pewe.sectionTitle}>December 2026 to December 2027.</h2>
          <p className={c.note}>
            Grey rows are the 2nd and 4th Saturdays, when only banks are shut. &ldquo;Moon&rdquo; means the day depends on
            the moon being sighted. Check the{" "}
            <a href={RBI_HOLIDAYS_URL} target="_blank" rel="noopener noreferrer">
              official RBI list ↗
            </a>{" "}
            before planning a bank visit.
          </p>
          <div className={c.months}>
            {months.map((m) => (
              <div key={m} className={c.month}>
                <h3 className={c.monthName}>
                  {new Date(`${m}-01T00:00:00Z`).toLocaleDateString("en-GB", { timeZone: "UTC", month: "long", year: "numeric" })}
                </h3>
                <ul className={c.rows}>
                  {HOLIDAYS.filter((h) => h.date.startsWith(m)).map((h) => (
                    <li
                      key={h.date}
                      className={`${c.row} ${h.saturday ? c.sat : ""} ${h.date < today ? c.past : ""} ${h.date >= today && h.date <= soon ? c.soon : ""}`}
                    >
                      <span className={c.day}>{holidayDate(h.date).replace(/ \d{4}$/, "")}</span>
                      <span>
                        {h.saturday ? `Banks shut (${h.name})` : h.name}
                        {h.moon && <span className={c.tag}>Moon</span>}
                        {h.tentative && <span className={c.tag}>Tentative</span>}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="links" className={pewe.section}>
        <div>
          <p className={pewe.eyebrow}>Useful links · Kaam ki links</p>
          <h2 className={pewe.sectionTitle}>Light bill, 7/12, Kalnirnay.</h2>
          <p className={c.note}>Each opens the official site in a new tab.</p>
          <UsefulLinks />
        </div>
      </section>
    </>
  );
}
