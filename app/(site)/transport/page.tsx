import { Go } from "@/components/site/go";
import type { Metadata } from "next";
import { Fragment } from "react";
import { vanCards } from "@/lib/erp/van-card";
import { VanCardBlock } from "@/components/site/van-card";
import { livePosts, type Post } from "@/lib/erp/board";
import { HTML_LANG, RTL } from "@/lib/lang";
import { pageLang } from "@/lib/lang-server";
import { TRANSPORT } from "@/lib/i18n/transport";
import { DIRECTORY_IN } from "@/lib/i18n/directory";
import { PageHead } from "@/components/site/page-head";
import { NumberRow } from "@/components/site/number-row";
import { takeTurns } from "@/lib/business-first";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";
import n from "@/components/site/numbers.module.css";

export const metadata: Metadata = {
  title: "Pewe transport",
  description: "Vehicles run by Pewe people, for local trips and trips anywhere in India, and the driving school: call or WhatsApp them.",
  // the numbers are people's own: kept out of search engines, like the numbers page
  robots: { index: false, follow: false },
};

/** Pewe transport: the vehicles Pewe people run (each takes a turn at the top, 2 hours at a time), apart from travel and booking. */
export default async function TransportPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const lang = await pageLang((await searchParams).lang);
  const t = TRANSPORT[lang];
  const q = lang === "en" ? "" : `?lang=${lang}`;
  const say = { lang: HTML_LANG[lang], dir: RTL[lang] ? ("rtl" as const) : undefined };
  const cards = await vanCards();
  const all = (await livePosts().catch(() => [] as Post[])).filter((x) => x.kind === "directory").sort((a, b) => a.id - b.id);
  const parts = [
    { id: "vehicles", title: t.local, line: t.localLine, list: takeTurns(all.filter((x) => x.field === "transport")) },
    { id: "school", title: t.school, line: t.schoolLine, list: all.filter((x) => x.field === "rto") },
  ].filter((g) => g.list.length);

  return (
    <>
      <PageHead lang={lang} title={t.title} em={t.titleEm} guide={t.guide} />
      <section className={`${pewe.section} ${p.head}`}>
        <div className={p.headGrid} {...say}>
          <div style={{ minWidth: 0 }}>
            <p className={pewe.text}>{t.lead}</p>
            {parts.length > 1 && (
              <nav className={n.jump} aria-label="Groups">
                {parts.map((g) => (
                  <a key={g.id} href={`#${g.id}`}>
                    {g.title} <span>{g.list.length}</span>
                  </a>
                ))}
              </nav>
            )}
          </div>
          <div className={`${pewe.plate} ${p.plateBody}`}>
            <p className={p.plateTitle}>{t.travelTitle}</p>
            <p className={pewe.text}>{t.travelLine}</p>
            <div className={p.headActions}>
              <Go className={pewe.primary} href={`/travel${q}`}>
                {t.travel}
              </Go>
              <Go className={pewe.secondary} href={`/bus${q}`}>
                {t.bus}
              </Go>
            </div>
          </div>
        </div>
      </section>

      {parts.map((g, i) => (
        <section key={g.id} id={g.id} className={`${pewe.section} ${i % 2 === 0 ? pewe.sectionAlt : ""} ${n.part}`}>
          <div {...say}>
            <h2 className={pewe.sectionTitle}>{g.title}</h2>
            <p className={pewe.text}>{g.line}</p>
            <ul className={n.rows}>
              {g.list.map((x) => (
                <Fragment key={x.id}>
                  <NumberRow
                    name={x.title}
                    kind={g.id === "school" ? DIRECTORY_IN[lang].rto : DIRECTORY_IN[lang].transport}
                    line={[x.body, x.place].filter(Boolean).join(" · ") || null}
                    digits={x.contact}
                    lang={lang}
                    from={t.hello}
                  />
                  {g.id === "vehicles" && cards[x.id] && x.contact && (
                    <li id={`card-${x.id}`}>
                      <VanCardBlock lang={lang} id={x.id} name={x.title} />
                    </li>
                  )}
                </Fragment>
              ))}
            </ul>
          </div>
        </section>
      ))}

      {parts.length === 0 && (
        <section className={pewe.section}>
          <div {...say}>
            <p className={pewe.text}>{t.empty}</p>
          </div>
        </section>
      )}

      <section className={`${pewe.section} ${n.part}`}>
        <div {...say}>
          <div className={p.headActions}>
            <Go className={pewe.primary} href="/board/send?kind=directory">
              {t.send}
            </Go>
          </div>
        </div>
      </section>
    </>
  );
}
