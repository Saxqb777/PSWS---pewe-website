import type { Metadata } from "next";
import { HTML_LANG, RTL, type Lang } from "@/lib/lang";
import { pageLang } from "@/lib/lang-server";
import { DISHES, MEALS, WEEK, mealAt, peweNow, type DishKind, type Meal } from "@/lib/food";
import { DAY_NAMES, FOOD } from "@/lib/i18n/food";
import { PageHead } from "@/components/site/page-head";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";
import dl from "@/components/site/daily.module.css";
import s from "@/components/site/food.module.css";

export const metadata: Metadata = {
  title: "Kokani khana",
  description:
    "Kokani home food for every day of the week: breakfast, lunch, evening chai and dinner ideas, and Konkan dishes from ghavan and fish saalan to satpadi and kharvas.",
};

// today's meals follow the clock in Pewe
export const dynamic = "force-dynamic";

/** Marathi and Hindi readers also see a dish's Marathi name; Marathi readers its Marathi note too. */
const showsMr = (lang: Lang) => lang === "mr" || lang === "hi";

/** Kokani khana: today's four meals, the week, and the dishes of the Konkan. */
export default async function FoodPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const lang = await pageLang((await searchParams).lang);
  const t = FOOD[lang];
  const say = { lang: HTML_LANG[lang], dir: RTL[lang] ? ("rtl" as const) : undefined };
  const { day, hour } = peweNow(Date.now());
  const now = mealAt(hour);
  const today = WEEK.find((d) => d.day === day) ?? WEEK[0];
  // the week starts from today
  const week = [...WEEK.slice(WEEK.indexOf(today)), ...WEEK.slice(0, WEEK.indexOf(today))];
  const name = (m: Meal) => (lang === "mr" ? m.mr : m.en);
  const kinds: DishKind[] = ["breakfast", "main", "sweet"];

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
        </div>
      </section>

      <section id="week" className={`${pewe.section} ${pewe.sectionAlt}`}>
        <div {...say}>
          <h2 className={pewe.sectionTitle}>{t.week}</h2>
          <p className={s.desc}>{t.weekLead}</p>
          <ol className={s.week}>
            {week.map((d) => (
              <li key={d.day} className={d.day === today.day ? `${s.day} ${s.dayToday}` : s.day}>
                <h3 className={s.dayHead}>
                  {DAY_NAMES[lang][d.day]}
                  <span className={s.kokani}>{d.kokani}</span>
                  {d.day === today.day && <span className={s.todayTag}>{t.todayTag}</span>}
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
            ))}
          </ol>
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
