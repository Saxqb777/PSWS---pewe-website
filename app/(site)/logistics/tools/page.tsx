import { Go } from "@/components/site/go";
import type { Metadata } from "next";
import { pageLang } from "@/lib/lang-server";
import { LOGISTICS } from "@/lib/i18n/logistics";
import { KIT } from "@/lib/i18n/logistics-kit";
import { CALCS, GROUPS, calcHref, calcsIn } from "@/lib/logistics/calc";
import { HUB } from "@/lib/logistics/hub";
import { PageHead } from "@/components/site/page-head";
import { Disclaimer, sayOf } from "@/components/site/logistics";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";
import dl from "@/components/site/daily.module.css";
import s from "@/components/site/logistics.module.css";
import k from "@/components/site/logistics-kit.module.css";

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ lang?: string }> }): Promise<Metadata> {
  const lang = await pageLang((await searchParams).lang);
  return { title: `${LOGISTICS[lang].nav.tools} · ${LOGISTICS[lang].meta.title}`, description: KIT[lang].c.line };
}

/** Every calculator by group, after the Gulf tools with this week's rates. Each opens on its own page. */
export default async function ToolsPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const lang = await pageLang((await searchParams).lang);
  const t = LOGISTICS[lang];
  const K = KIT[lang];
  const say = sayOf(lang);
  return (
    <>
      <PageHead lang={lang} title={t.nav.tools} lede={K.c.line} guide={t.guide} kicker={t.nav.label} />
      <section className={`${pewe.section} ${p.head} ${dl.head}`}>
        <div {...say}>
          <ul className={s.tiles} style={{ marginTop: 0 }}>
            <li>
              <a className={s.tile} href={`${HUB}/tools/gulf`}>
                <span className={s.count} aria-hidden="true">
                  5
                </span>
                <span className={s.tileName}>{K.nav.gulf}</span>
                <span className={s.tileLine}>{K.c.gulfLine}</span>
              </a>
            </li>
            <li>
              <a className={s.tile} href="#calculators">
                <span className={s.count} aria-hidden="true">
                  {CALCS.length}
                </span>
                <span className={s.tileName}>{K.c.all}</span>
                <span className={s.tileLine}>{GROUPS.map((g) => K.groups[g].name).join(" · ")}</span>
              </a>
            </li>
          </ul>
          <ul className={k.jump} aria-label={K.c.all}>
            {GROUPS.map((g) => (
              <li key={g}>
                <a className={s.chip} href={`#${g}`}>
                  {K.groups[g].name}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="calculators" className={`${pewe.section} ${pewe.sectionAlt}`}>
        <div {...say}>
          <p className={s.note} style={{ marginTop: 0 }}>
            {K.c.inEnglish}
          </p>
          {GROUPS.map((g) => {
            const list = calcsIn(g);
            return (
              <section key={g} id={g} className={k.group} style={{ scrollMarginTop: "calc(var(--l-hdr, 64px) + 16px)" }}>
                <div className={k.groupHead}>
                  <h2 className={k.groupName}>{K.groups[g].name}</h2>
                  <span className={k.groupCount}>{K.c.calcs(list.length)}</span>
                </div>
                <p className={k.groupLine}>{K.groups[g].line}</p>
                <ul className={k.items} lang="en" dir="ltr">
                  {list.map((c) => (
                    <li key={c.slug}>
                      <Go className={`${k.item} ${k.english}`} href={calcHref(c.slug)}>
                        <span className={k.itemName}>{c.title}</span>
                        <span className={k.itemLine}>{c.line}</span>
                      </Go>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
          <Disclaimer lang={lang} />
        </div>
      </section>
    </>
  );
}
