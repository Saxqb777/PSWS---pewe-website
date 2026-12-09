import type { Metadata } from "next";
import { AutoRefresh } from "@/components/site/auto-refresh";
import { livePosts, yearCounts, type Post } from "@/lib/erp/board";
import { officeContacts } from "@/lib/erp/contacts";
import type { PostKind } from "@/lib/board";
import { HTML_LANG, RTL, type Lang } from "@/lib/lang";
import { pageLang } from "@/lib/lang-server";
import { todayInPewe } from "@/lib/holidays";
import { BOARD } from "@/lib/i18n/board";
import { BOARD_FORM } from "@/lib/i18n/board-form";
import { PostCard } from "@/components/site/board-post";
import { PageTools } from "@/components/site/page-tools";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";
import b from "@/components/site/board.module.css";
import dl from "@/components/site/daily.module.css";

export const metadata: Metadata = {
  title: "Pewe notice board",
  description: "What is happening in Pewe: deaths and janaza, marriages, functions, jobs, graduates, things for sale, lost and found, schemes and blood donors.",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

const ALL: Record<Lang, string> = { en: "All", hn: "Sab", hi: "सब", mr: "सर्व", ur: "سب" };
const SOON: Record<Lang, string> = { en: "Today and tomorrow", hn: "Aaj aur kal", hi: "आज और कल", mr: "आज आणि उद्या", ur: "آج اور کل" };
const SERVICES: Record<Lang, string> = { en: "Ration, licence, business", hn: "Ration, licence, kaarobaar", hi: "राशन, लाइसेंस, कारोबार", mr: "रेशन, परवाना, व्यवसाय", ur: "راشن، لائسنس، کاروبار" };
const NEWEST: Record<Lang, string> = { en: "Newest first", hn: "Sabse naye pehle", hi: "सबसे नए पहले", mr: "सर्वात नवे आधी", ur: "سب سے نئے پہلے" };

/** The filter buttons: each a set of kinds. */
const FILTERS: { id: string; kinds: PostKind[]; label: (lang: Lang) => string }[] = [
  { id: "death", kinds: ["death"], label: (l) => BOARD_FORM[l].kinds.death },
  { id: "marriage", kinds: ["marriage"], label: (l) => BOARD_FORM[l].kinds.marriage },
  { id: "function", kinds: ["function", "tournament"], label: (l) => BOARD_FORM[l].kinds.function },
  { id: "jobs", kinds: ["vacancy", "seeking"], label: (l) => BOARD[l].jump.jobs },
  { id: "market", kinds: ["sale", "wanted", "lost"], label: (l) => BOARD[l].jump.market },
  { id: "work", kinds: ["work"], label: (l) => BOARD_FORM[l].kinds.work },
  { id: "help", kinds: ["scheme", "blood"], label: (l) => BOARD[l].jump.help },
  { id: "graduates", kinds: ["graduate"], label: (l) => BOARD[l].jump.graduates },
  { id: "news", kinds: ["news"], label: (l) => BOARD_FORM[l].kinds.news },
  { id: "services", kinds: ["ration", "licence", "business"], label: (l) => SERVICES[l] },
];

/** The Pewe board: what is happening today and tomorrow, then everything newest first, with buttons to narrow it. */
export default async function BoardPage({ searchParams }: { searchParams: Promise<{ f?: string; lang?: string }> }) {
  const sp = await searchParams;
  const lang = await pageLang(sp.lang);
  const t = BOARD[lang];
  const say = { lang: HTML_LANG[lang], dir: RTL[lang] ? ("rtl" as const) : undefined };
  const [all, year] = await Promise.all([livePosts(), yearCounts()]);
  const office = officeContacts();
  const posts = all.filter((x) => x.kind !== "directory");
  const filter = FILTERS.find((f) => f.id === sp.f) ?? null;
  const shown = filter ? posts.filter((x) => filter.kinds.includes(x.kind)) : posts;

  const today = todayInPewe();
  const tomorrow = new Date(Date.parse(`${today}T00:00:00Z`) + 86400000).toISOString().slice(0, 10);
  const recent = new Date(Date.now() - 2 * 86400000).toISOString().slice(0, 10);
  const isSoon = (x: Post) =>
    (x.kind === "death" && (x.decided_at ?? "").slice(0, 10) >= recent) ||
    (["marriage", "function", "tournament"].includes(x.kind) && !!x.event_on && x.event_on >= today && x.event_on <= tomorrow);
  const soon = filter ? [] : shown.filter(isSoon);
  const rest = [...shown.filter((x) => !soon.includes(x))].sort((a, c) => (c.decided_at ?? "").localeCompare(a.decided_at ?? ""));
  const numbers = all.length - posts.length;
  const keep = (f: string | null) => (f ? `/board?f=${f}` : "/board");

  return (
    <>
      <section className={`${pewe.section} ${p.head} ${dl.head}`}>
        <PageTools lang={lang} guide={t.guide} />
        {/* the board keeps itself up to date while it is open: new posts appear without a tap */}
        <AutoRefresh seconds={240} />
        <div {...say}>
          <p className={pewe.eyebrow}>{t.eyebrow}</p>
          <h1 className={p.title}>
            {t.title} <em>{t.titleEm}</em>
          </h1>
          <div className={b.actions}>
            <a className={pewe.primary} href="/board/send">
              {BOARD_FORM[lang].page.title}
            </a>
            <a className={pewe.secondary} href="/board/marriages">
              {t.h2.calendar}
            </a>
          </div>
          <nav className={b.filters} aria-label="Show">
            <a href={keep(null)} aria-current={!filter ? "page" : undefined}>
              {ALL[lang]} <span>{posts.length}</span>
            </a>
            {FILTERS.map((f) => {
              const n = posts.filter((x) => f.kinds.includes(x.kind)).length;
              // a kind with nothing up stays off the row, unless someone came to it by a link
              if (n === 0 && filter?.id !== f.id) return null;
              return (
                <a key={f.id} href={keep(f.id)} aria-current={filter?.id === f.id ? "page" : undefined}>
                  {f.label(lang)} <span>{n}</span>
                </a>
              );
            })}
          </nav>
        </div>
      </section>

      {soon.length > 0 && (
        <section className={`${pewe.section} ${b.part} ${b.soon}`}>
          <div {...say}>
            <h2 className={pewe.sectionTitle}>{SOON[lang]}</h2>
            <ul className={b.cards}>
              {soon.map((post) => (
                <PostCard key={post.id} p={post} office={office} lang={lang} />
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className={`${pewe.section} ${pewe.sectionAlt} ${b.part}`}>
        <div {...say}>
          <h2 className={pewe.sectionTitle}>{filter ? filter.label(lang) : NEWEST[lang]}</h2>
          {filter?.id === "jobs" && <p className={pewe.text}>{t.jobsLine}</p>}
          {rest.length ? (
            <ul className={b.cards}>
              {rest.map((post) => (
                <PostCard key={post.id} p={post} office={office} lang={lang} />
              ))}
            </ul>
          ) : soon.length === 0 ? (
            <p className={b.empty}>
              {t.empty} <a href="/board/send">{BOARD_FORM[lang].page.title}</a>. {t.emptyCheck}
            </p>
          ) : null}
        </div>
      </section>

      <section className={`${pewe.section} ${b.part}`}>
        <div {...say}>
          <h2 className={pewe.sectionTitle}>
            {t.year} · {year.year}
          </h2>
          {/* the counts only once there is something to count: never a row of noughts */}
          {year.marriages + year.deaths + year.graduates + year.doctors > 0 && (
          <dl className={b.year}>
            <div>
              <dt>{t.counts.marriages}</dt>
              <dd>{year.marriages}</dd>
            </div>
            <div>
              <dt>{t.counts.deaths}</dt>
              <dd>{year.deaths}</dd>
            </div>
            <div>
              <dt>{t.counts.graduates}</dt>
              <dd>{year.graduates}</dd>
            </div>
            <div>
              <dt>{t.counts.doctors}</dt>
              <dd>{year.doctors}</dd>
            </div>
          </dl>
          )}
          <p className={pewe.text} style={{ fontSize: 14, marginTop: 10 }}>
            {t.counts.note}
          </p>
          <p className={pewe.text} style={{ marginTop: 24 }}>
            {t.numbersLine(numbers)}
          </p>
          <div className={p.headActions}>
            <a className={pewe.primary} href="/numbers">
              {t.openNumbers}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
