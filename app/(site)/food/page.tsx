import type { Metadata } from "next";
import { HTML_LANG, RTL, dateIn, type Lang } from "@/lib/lang";
import { pageLang } from "@/lib/lang-server";
import { DISHES, MEALS, WEEKS, isoOf, mealAt, menuOn, mondayOf, nextOnMenu, peweNow, type DishKind, type Meal } from "@/lib/food";
import { DAY_NAMES, FOOD } from "@/lib/i18n/food";
import { PageHead } from "@/components/site/page-head";
import { ShareWA } from "@/components/site/share-wa";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";
import dl from "@/components/site/daily.module.css";
import s from "@/components/site/food.module.css";

export const metadata: Metadata = {
  title: "Kokani khana",
  description:
    "Four weeks of Kokani home food: breakfast, lunch, evening chai and dinner for every day, and Konkan dishes from ghavan and fish saalan to satpadi and kharvas.",
};

// today's meals follow the clock in Pewe
export const dynamic = "force-dynamic";

/** Marathi and Hindi readers also see a dish's Marathi name; Marathi readers its Marathi note too. */
const showsMr = (lang: Lang) => lang === "mr" || lang === "hi";

/** Kokani khana: today's four meals, the four weeks of menus, and the dishes of the Konkan. */
export default async function FoodPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const lang = await pageLang((await searchParams).lang);
  const t = FOOD[lang];
  const say = { lang: HTML_LANG[lang], dir: RTL[lang] ? ("rtl" as const) : undefined };
  const { hour, date } = peweNow(Date.now());
  const now = mealAt(hour);
  const { week: thisWeek, day: today } = menuOn(date);
  // the four weeks in the order they come, from this one: each with its Monday
  const monday = mondayOf(date);
  const weeks = [0, 1, 2, 3].map((i) => ({ i, week: (thisWeek + i) % 4, start: monday + 7 * i }));
  const name = (m: Meal) => (lang === "mr" ? m.mr : m.en);
  const kinds: DishKind[] = ["breakfast", "main", "sweet"];
  const dayMonth = (n: number) => dateIn(lang, isoOf(n), { year: false, weekday: false });
  // "Today", "Tomorrow" or "Thu, 17 Dec"
  const when = (n: number) => (n === date ? t.todayTag : n === date + 1 ? t.tomorrow : dateIn(lang, isoOf(n), { year: false }));

  return (
    <>
      <PageHead lang={lang} title={t.title} em={t.titleEm} guide={t.guide} />
      <section className={`${pewe.section} ${p.head} ${dl.head}`}>
        <div {...say}>
          <p className={s.lead}>{t.lead}</p>
        </div>
      </section>

      <section id="today" className={pewe.section}>
        <div {...say}>
          <h2 className={pewe.sectionTitle}>{t.today(DAY_NAMES[lang][today.day])}</h2>
          <p className={s.weekOf}>{t.weekOf(thisWeek + 1)}</p>
          <ul className={s.today}>
            {MEALS.map((k) => {
              const m = today[k];
              return (
                <li key={k} className={k === now ? `${s.meal} ${s.mealNow}` : s.meal}>
                  <p className={s.mealKind}>{t.meal[k]}</p>
                  {k === now && <span className={s.nowTag}>{t.now}</span>}
                  <h3 className={s.mealName} lang={lang === "mr" ? "mr" : "en"}>
                    {name(m)}
                  </h3>
                  {showsMr(lang) && lang !== "mr" && (
                    <p className={s.mr} lang="mr">
                      {m.mr}
                    </p>
                  )}
                  <p className={s.desc} lang="en" dir="ltr">
                    {m.desc}
                  </p>
                </li>
              );
            })}
          </ul>
          <ShareWA
            lang={lang}
            big
            text={[`${t.today(DAY_NAMES[lang][today.day])} · Pewe`, ...MEALS.map((k) => `${t.meal[k]}: ${name(today[k])}`)].join("\n")}
            path="/food#today"
            label={t.today(DAY_NAMES[lang][today.day])}
          />
        </div>
      </section>

      <section id="week" className={`${pewe.section} ${pewe.sectionAlt}`}>
        <div {...say}>
          <h2 className={pewe.sectionTitle}>{t.week}</h2>
          <p className={s.desc}>{t.weekLead}</p>
          {weeks.map((b) => (
            <details key={b.i} className={s.weekBlock} open={b.i === 0}>
              <summary className={s.weekSum}>
                <span className={s.weekName}>{t.weekN(b.week + 1)}</span>
                <span className={s.weekRange}>
                  {dayMonth(b.start)} – {dayMonth(b.start + 6)}
                </span>
                {b.i === 0 && <span className={s.todayTag}>{t.thisWeek}</span>}
                {b.i === 1 && <span className={s.nextTag}>{t.nextWeek}</span>}
              </summary>
              <ol className={s.week}>
                {WEEKS[b.week].map((d, j) => {
                  const on = b.start + j;
                  const cls = on === date ? `${s.day} ${s.dayToday}` : on < date ? `${s.day} ${s.dayPast}` : s.day;
                  return (
                    <li key={d.day} className={cls}>
                      <h3 className={s.dayHead}>
                        {DAY_NAMES[lang][d.day]}
                        <span className={s.date}>{dayMonth(on)}</span>
                        <span className={s.kokani}>{d.kokani}</span>
                        {on === date && <span className={s.todayTag}>{t.todayTag}</span>}
                      </h3>
                      <dl className={s.dayMeals}>
                        {MEALS.map((k) => (
                          <div key={k}>
                            <dt>{t.meal[k]}</dt>
                            <dd lang={lang === "mr" ? "mr" : "en"}>{name(d[k])}</dd>
                          </div>
                        ))}
                      </dl>
                    </li>
                  );
                })}
              </ol>
            </details>
          ))}
        </div>
      </section>

      <section id="dishes" className={pewe.section}>
        <div {...say}>
          <h2 className={pewe.sectionTitle}>{t.dishes}</h2>
          <p className={s.desc}>{t.dishesLead}</p>
          {kinds.map((k) => (
            <div key={k}>
              <h3 className={s.kindTitle}>{t.kind[k]}</h3>
              <ul className={s.dishes}>
                {DISHES.filter((x) => x.cat === k).map((x) => (
                  <li key={x.en} className={s.dish}>
                    <p className={s.dishName}>
                      <bdi lang="en">{x.en}</bdi>
                      {showsMr(lang) && (
                        <>
                          {" · "}
                          <span lang="mr">{x.mr}</span>
                        </>
                      )}
                    </p>
                    <p lang={lang === "mr" ? "mr" : "en"} dir={lang === "mr" ? undefined : "ltr"}>
                      {lang === "mr" ? x.descMr : x.desc}
                    </p>
                    {(() => {
                      const next = nextOnMenu(x, date, now);
                      return next ? (
                        <p className={s.next}>
                          {t.nextOn}: {when(next.date)} · {t.meal[next.meal]}
                        </p>
                      ) : null;
                    })()}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
