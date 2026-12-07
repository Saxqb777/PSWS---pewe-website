import type { Metadata } from "next";
import { HTML_LANG, RTL } from "@/lib/lang";
import { pageLang } from "@/lib/lang-server";
import { SOCIAL } from "@/lib/i18n/social";
import { FACEBOOK } from "@/lib/i18n/facebook";
import { FACEBOOK_URL } from "@/lib/site";
import { PLATFORMS, WA_GROUP_URL, youtubeId } from "@/lib/social";
import { wadiName } from "@/lib/wadis";
import { liveSocial } from "@/lib/erp/social";
import { PageTools } from "@/components/site/page-tools";
import { FacebookIcon } from "@/components/site/facebook-box";
import { PlatformIcon } from "@/components/site/platform-icon";
import { VideoCard } from "@/components/site/video-card";
import { SocialForm } from "@/components/site/social-form";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";
import dl from "@/components/site/daily.module.css";
import s from "@/components/site/social.module.css";

export const metadata: Metadata = {
  title: "Social media",
  description: "The PSWS WhatsApp group and Facebook page, the latest videos, and the pages and groups of Pewe's people, in one place.",
};
export const revalidate = 300;

/** Social media: PSWS's own pages, the office's chosen videos, and Pewe's pages, which anyone can add (the office checks them). */
export default async function SocialPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const lang = await pageLang((await searchParams).lang);
  const t = SOCIAL[lang];
  const say = { lang: HTML_LANG[lang], dir: RTL[lang] ? ("rtl" as const) : undefined };
  const { updates, pages } = await liveSocial();
  return (
    <>
      <section className={`${pewe.section} ${p.head} ${dl.head}`}>
        <PageTools lang={lang} guide={t.guide} />
        <div {...say}>
          <p className={pewe.eyebrow}>{t.eyebrow}</p>
          <h1 className={p.title}>
            {t.title} <em>{t.titleEm}</em>
          </h1>
          <p className={s.lead}>{t.lead}</p>
        </div>
      </section>

      <section id="psws" className={pewe.section}>
        <div {...say} className={s.official}>
          <article className={s.wa}>
            <h2 className={s.cardTitle}>
              <span className={s.waMark}>
                <PlatformIcon platform="whatsapp" size={22} />
              </span>
              {t.waTitle}
            </h2>
            <p className={s.waNote}>{t.waNote}</p>
            <a className={s.waJoin} href={WA_GROUP_URL} target="_blank" rel="noopener noreferrer">
              <PlatformIcon platform="whatsapp" size={20} />
              {t.waJoin}
            </a>
          </article>
          <article className={s.fb}>
            <h2 className={s.cardTitle}>
              <span className={s.fbMark}>
                <FacebookIcon size={20} />
              </span>
              {FACEBOOK[lang].title}
            </h2>
            <p className={s.cardLine}>{t.fbLine}</p>
            <a className={s.fbFollow} href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer">
              <FacebookIcon size={20} />
              {t.fbFollow}
            </a>
          </article>
        </div>
      </section>

      {updates.length > 0 && (
        <section id="videos" className={`${pewe.section} ${pewe.sectionAlt}`}>
          <div {...say}>
            <h2 className={pewe.sectionTitle}>{t.updates}</h2>
            <p className={pewe.text}>{t.updatesLine}</p>
            <ul className={s.videos}>
              {updates.map((u) => {
                const id = youtubeId(u.url);
                return (
                  <li key={u.id} className={s.update}>
                    {id ? (
                      <VideoCard id={id} title={u.title} play={t.play} />
                    ) : (
                      <a className={s.postLink} href={u.url} target="_blank" rel="noopener noreferrer">
                        <PlatformIcon platform={u.platform} size={30} />
                        <span>{PLATFORMS[u.platform].name}</span>
                      </a>
                    )}
                    <a className={s.updateTitle} href={u.url} target="_blank" rel="noopener noreferrer" dir="auto">
                      {u.title}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      )}

      <section id="pages" className={pewe.section}>
        <div {...say}>
          <h2 className={pewe.sectionTitle}>{t.pages}</h2>
          <p className={pewe.text}>{t.pagesLine}</p>
          {pages.length ? (
            <ul className={s.pages}>
              {pages.map((x) => {
                const wadi = x.wadi ? wadiName(x.wadi, lang) : null;
                return (
                  <li key={x.id}>
                    <a className={s.page} href={x.url} target="_blank" rel="noopener noreferrer">
                      <span className={`${s.badge} ${s[x.platform]}`}>
                        <PlatformIcon platform={x.platform} size={20} />
                      </span>
                      <span className={s.pageText}>
                        <b dir="auto">{x.title}</b>
                        <small>
                          {PLATFORMS[x.platform].name}
                          {wadi ? ` · ${wadi}` : ""}
                        </small>
                      </span>
                      <span className={s.open}>{t.open} ↗</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className={s.none}>
              {t.pagesNone} <a href="#add">{t.add} ↓</a>
            </p>
          )}
        </div>
      </section>

      <section id="add" className={`${pewe.section} ${pewe.sectionAlt}`}>
        <div {...say}>
          <h2 className={pewe.sectionTitle}>{t.add}</h2>
          <p className={pewe.text}>{t.addLine}</p>
          <SocialForm lang={lang} />
        </div>
      </section>
    </>
  );
}
