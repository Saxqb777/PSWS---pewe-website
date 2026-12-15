import { Go } from "@/components/site/go";
import { dateIn, type Lang } from "@/lib/lang";
import b from "./board.module.css";

const LOCALE: Record<Lang, string> = { en: "en-GB", hn: "en-GB", hi: "hi-IN", mr: "mr-IN", ur: "ur-IN", ar: "ar-u-nu-latn" };

/** Three months from this one, each a grid of days: taken marriage dates in red, free ones a tap away from the form. */
export function MarriageCalendar({ taken, lang = "en", free }: { taken: { date: string; title: string }[]; lang?: Lang; free: string }) {
  const today = new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);
  const takenOn = new Map(taken.map((t) => [t.date, t.title]));
  const [y, m] = today.split("-").map(Number);
  // Monday to Sunday, in the reader's language (2 Dec 2024 was a Monday)
  const week = Array.from({ length: 7 }, (_, i) =>
    new Date(Date.UTC(2024, 11, 2 + i)).toLocaleDateString(LOCALE[lang], { timeZone: "UTC", weekday: "narrow" }),
  );
  const months = [0, 1, 2].map((i) => {
    const first = new Date(Date.UTC(y, m - 1 + i, 1));
    const days = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
    const lead = (first.getUTCDay() + 6) % 7;
    return { first, days, lead };
  });
  return (
    <div className={b.months}>
      {months.map(({ first, days, lead }) => (
        <div key={first.toISOString()} className={b.month}>
          <p className={b.monthName}>{first.toLocaleDateString(LOCALE[lang], { timeZone: "UTC", month: "long", year: "numeric" })}</p>
          <div className={b.days}>
            {week.map((w, i) => (
              <span key={i} className={b.dayName} aria-hidden="true">
                {w}
              </span>
            ))}
            {Array.from({ length: lead }, (_, i) => (
              <span key={`x${i}`} />
            ))}
            {Array.from({ length: days }, (_, i) => {
              const iso = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth(), i + 1)).toISOString().slice(0, 10);
              const who = takenOn.get(iso);
              if (!who && iso >= today)
                return (
                  <Go key={iso} className={`${b.day} ${b.free}`} href={`/board/send?kind=marriage&date=${iso}`} aria-label={`${dateIn(lang, iso)}: ${free}`}>
                    {i + 1}
                  </Go>
                );
              return (
                <span
                  key={iso}
                  className={`${b.day} ${who ? b.taken : ""} ${iso < today ? b.past : ""}`}
                  title={who ? who : undefined}
                  aria-label={who ? `${dateIn(lang, iso)}: ${who}` : undefined}
                >
                  {i + 1}
                </span>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
