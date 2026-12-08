import type { Metadata } from "next";
import { HTML_LANG, RTL } from "@/lib/lang";
import { pageLang } from "@/lib/lang-server";
import { SOCIAL } from "@/lib/i18n/social";
import { FACEBOOK } from "@/lib/i18n/facebook";
import { FACEBOOK_URL } from "@/lib/site";
import { PLATFORMS, WA_GROUP_URL, youtubeId, type Platform } from "@/lib/social";
import { wadiName } from "@/lib/wadis";
import { liveSocial } from "@/lib/erp/social";
import { channelId, channelVideos, followedVideos, type Video } from "@/lib/erp/youtube";
import { PageTools } from "@/components/site/page-tools";
import { FacebookIcon } from "@/components/site/facebook-box";
import { PlatformIcon } from "@/components/site/platform-icon";
import { VideoCard } from "@/components/site/video-card";
import { SocialForm } from "@/components/site/social-form";
import { TapFrame } from "@/components/site/tap-frame";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";
import dl from "@/components/site/daily.module.css";
import s from "@/components/site/social.module.css";

export const metadata: Metadata = {
  title: "Social media",
  description: "The PSWS WhatsApp group and Facebook page, the newest videos from the channels PSWS follows, and the pages and groups of Pewe's people, in one place.",
};
export const revalidate = 300;

/** A post's own account, for "see the latest": x.com/name/status/… → x.com/name. */
function accountOf(url: string, platform: Platform): string {
  try {
    const u = new URL(url);
    if (platform === "x") {
      const name = u.pathname.split("/")[1];
      if (name && !["i", "intent", "home", "search"].includes(name)) return `https://x.com/${name}`;
    }
    if (platform === "instagram" && !/^\/(p|reel|tv)\//.test(u.pathname)) return `https://www.instagram.com${u.pathname.split("/").slice(0, 2).join("/")}`;
  } catch {
    // leave it as it is
  }
  return url;
}

/** Social media: PSWS's own pages, the newest videos from followed channels, and Pewe's pages, which anyone can add. */
export default async function SocialPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const lang = await pageLang((await searchParams).lang);
  const t = SOCIAL[lang];
  const say = { lang: HTML_LANG[lang], dir: RTL[lang] ? ("rtl" as const) : undefined };
  const { updates, pages } = await liveSocial();
  // a YouTube link the office put up follows its channel: its newest videos show by themselves
  const isYoutube = (u: { platform: Platform; url: string }) => u.platform === "youtube" || !!youtubeId(u.url);
  const [videos, pageNewest] = await Promise.all([
    followedVideos(updates.filter(isYoutube).map((u) => ({ url: u.url, title: u.title }))),
    Promise.all(
      pages
        .filter((x) => x.platform === "youtube")
        .map(async (x) => {
          const id = await channelId(x.url);
          return [x.id, id ? (await channelVideos(id, 1))[0] : undefined] as [number, Video | undefined];
        }),
    ).then((pairs) => new Map(pairs)),
  ]);
  const posts = updates.filter((u) => !isYoutube(u));
  const now = Date.now();
  const ago = (iso: string) => (iso ? t.ago(Math.max(0, Math.floor((now - Date.parse(iso)) / 3600000))) : "");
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

      {(videos.length > 0 || posts.length > 0) && (
        <section id="videos" className={`${pewe.section} ${pewe.sectionAlt}`}>
          <div {...say}>
            <h2 className={pewe.sectionTitle}>{t.updates}</h2>
            <p className={pewe.text}>{t.updatesLine}</p>
            <ul className={s.videos}>
              {videos.map((v) => (
                <li key={v.id} className={s.update}>
                  <VideoCard id={v.id} title={v.title} play={t.play} />
                  <a className={s.updateTitle} href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noopener noreferrer" dir="auto">
                    {v.title}
                  </a>
                  {(v.channel || v.published) && (
                    <p className={s.byline} dir="auto">
                      {v.channel && (
                        <a href={v.channelUrl} target="_blank" rel="noopener noreferrer">
                          {v.channel}
                        </a>
                      )}
                      {v.channel && v.published && " · "}
                      {ago(v.published)}
                    </p>
                  )}
                </li>
              ))}
              {posts.map((u) => (
                <li key={u.id} className={s.update}>
                  <a className={s.postLink} href={u.url} target="_blank" rel="noopener noreferrer">
                    <span className={`${s.postMark} ${s[u.platform]}`}>
                      <PlatformIcon platform={u.platform} size={30} />
                    </span>
                    <b dir="auto">{u.title}</b>
                  </a>
                  <a className={s.seeLatest} href={accountOf(u.url, u.platform)} target="_blank" rel="noopener noreferrer">
                    {t.seeLatest(PLATFORMS[u.platform].name.replace(/ \(.*\)$/, ""))} ↗
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* side by side on a wide or opened-out screen; one after the other on a phone */}
      <div className={p.sectionPair}>
        <section id="pages" className={pewe.section}>
          <div {...say}>
            <h2 className={pewe.sectionTitle}>{t.pages}</h2>
            <p className={pewe.text}>{t.pagesLine}</p>
            {pages.length ? (
              <ul className={s.pages}>
                {pages.map((x) => {
                  const wadi = x.wadi ? wadiName(x.wadi, lang) : null;
                  const newest = pageNewest.get(x.id);
                  return (
                    <li key={x.id} className={s.pageItem}>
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
                      {newest && (
                        <a className={s.newest} href={`https://www.youtube.com/watch?v=${newest.id}`} target="_blank" rel="noopener noreferrer" dir="auto">
                          <b>{t.newest}:</b> {newest.title} <small>· {ago(newest.published)}</small>
                        </a>
                      )}
                      {x.platform === "facebook" && (
                        <div className={s.fbBox}>
                          <TapFrame
                            src={`https://www.facebook.com/plugins/page.php?${new URLSearchParams({ href: x.url, tabs: "timeline", width: "500", height: "600", small_header: "true", adapt_container_width: "true" })}`}
                            title={x.title}
                            label={t.latestPosts}
                            line="Facebook"
                          />
                        </div>
                      )}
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
      </div>
    </>
  );
}
