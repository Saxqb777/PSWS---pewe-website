import type { Metadata, Viewport } from "next";
import { redirect } from "next/navigation";
import { isPublicLaunch } from "@/lib/preview";
import { canSeePreview } from "@/lib/front-gate";
import { SOCIETY } from "@/lib/site";
import { officeContacts } from "@/lib/erp/contacts";
import { todayFacts, type TodayFacts } from "@/lib/erp/today";
import { HTML_LANG, RTL, dateIn } from "@/lib/lang";
import { pageLang } from "@/lib/lang-server";
import { HOME } from "@/lib/i18n/home";
import { BOARD_FORM } from "@/lib/i18n/board-form";
import { PLACES_NAV } from "@/lib/nav";
import { Holding } from "@/components/pewe/holding";
import { PLACE_BY_ID } from "@/components/pewe/places";
import { THREE_HEADS } from "@/components/pewe/content";
import { SiteBar, BottomSpace } from "@/components/site/bar";
import { SiteFooter } from "@/components/site/footer";
import { PageTools } from "@/components/site/page-tools";
import { PlaceRedirect } from "@/components/site/place-redirect";
import { fieldText } from "@/components/site/board-post";
import pewe from "@/components/pewe/pewe.module.css";
import h from "@/components/site/home.module.css";

export const dynamic = "force-dynamic";

export const viewport: Viewport = {
  themeColor: "#eef1ef",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const DESCRIPTION =
  "Pewe Social Welfare Society, the public trust of Village Pewe, Taluka Guhagar, District Ratnagiri: water, roads, Zakat and help for families, shown on a living 3D model of the village.";

export async function generateMetadata(): Promise<Metadata> {
  // what a link shows when it is shared on WhatsApp: the Society's own photograph card, well under 300 KB
  const image = {
    url: "/og.jpg",
    width: 1200,
    height: 630,
    alt: `${SOCIETY.name}, Pewe, Taluka Guhagar, District Ratnagiri`,
  };
  return {
    title: { absolute: `Pewe · ${SOCIETY.name}` },
    description: DESCRIPTION,
    openGraph: {
      type: "website",
      siteName: SOCIETY.name,
      title: `Pewe · ${SOCIETY.name}`,
      description: DESCRIPTION,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: `Pewe · ${SOCIETY.name}`,
      description: DESCRIPTION,
      images: [image.url],
    },
    // stays out of search engines until the committee opens it
    robots: isPublicLaunch() ? undefined : { index: false, follow: false },
  };
}

/** Tells search engines and AI assistants plainly what the Society is. Only once the site is public. */
/** What search engines are told: which Pewe this is (Guhagar taluka, Ratnagiri, PIN 415703, the spot on the map) and whom to ring. */
function Structured() {
  const data = {
    "@context": "https://schema.org",
    "@type": "NGO",
    name: SOCIETY.name,
    alternateName: [SOCIETY.shortName, SOCIETY.nameMarathi],
    foundingDate: String(SOCIETY.foundedYear),
    telephone: officeContacts().map((c) => c.tel.replace("tel:", "")),
    address: {
      "@type": "PostalAddress",
      streetAddress: SOCIETY.address.line1,
      addressLocality: "Pewe, Taluka Guhagar, District Ratnagiri",
      addressRegion: SOCIETY.address.state,
      postalCode: SOCIETY.address.pin,
      addressCountry: "IN",
    },
    geo: { "@type": "GeoCoordinates", latitude: 17.559, longitude: 73.2427 },
    identifier: [
      { "@type": "PropertyValue", name: "Public Trust Registration", value: SOCIETY.registrationNo },
      { "@type": "PropertyValue", name: "Society Registration", value: SOCIETY.societyRegNo },
    ],
    areaServed: "Pewe, Guhagar, Ratnagiri, Maharashtra",
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}

/** One tile on the front page: what it is, the answer itself, a line under it, and where it leads. */
function Tile({ href, label, value, sub, strong = false }: { href: string; label: string; value: string; sub?: string | null; strong?: boolean }) {
  return (
    <a className={`${h.tile} ${strong ? h.tileStrong : ""}`} href={href}>
      <span className={h.tileLabel}>{label}</span>
      <span className={h.tileValue}>{value}</span>
      {sub && <span className={h.tileSub}>{sub}</span>}
      <span className={h.tileGo} aria-hidden="true">
        →
      </span>
    </a>
  );
}

/**
 * The front page, "Pewe today": a strip of the village that opens the 3D,
 * then the answers people come for, each a tile that opens its page; the
 * newest posts; and the Society's two doors. The 3D village has its own page.
 */
export default async function HomePage({ searchParams }: { searchParams: Promise<{ p?: string; lang?: string }> }) {
  if (!(await canSeePreview())) return <Holding />;
  const { p, lang: fromLink } = await searchParams;
  // an old link to a place in the village opens it in the 3D village
  if (p && p in PLACE_BY_ID) redirect(`/village?p=${encodeURIComponent(p)}`);
  const lang = await pageLang(fromLink);
  const t = HOME[lang];
  const kinds = BOARD_FORM[lang].kinds;
  const f = await todayFacts();
  const say = { lang: HTML_LANG[lang], dir: RTL[lang] ? ("rtl" as const) : undefined };
  const day = (iso: string) => dateIn(lang, iso, { year: false });
  const bus = (b: TodayFacts["buses"][number]) => `${b.to} ${b.time}${b.tomorrow ? `, ${t.tomorrow}` : ""}`;

  return (
    <div className={pewe.site}>
      {isPublicLaunch() && <Structured />}
      <PlaceRedirect ids={Object.keys(PLACE_BY_ID)} />
      <SiteBar lang={lang} />
      <main>
        <a className={h.strip} href="/village">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/hero/hero.jpg" alt="" className={h.stripImg} />
          <span className={h.stripText}>
            <b>{SOCIETY.name}</b>
            <span>{SOCIETY.nameMarathi}</span>
          </span>
          <span className={h.stripGo} {...say}>
            ▶ {t.village}
          </span>
        </a>

        <section className={h.today}>
          <div className={h.wrap}>
            <div className={h.dateRow}>
              <p className={h.date} {...say}>
                <b>{dateIn(lang, f.date, { long: true, year: false })}</b>
                <span>{f.hijri}</span>
              </p>
              <PageTools lang={lang} guide={t.guide} />
            </div>
            <div className={h.tiles} {...say}>
              <Tile href="/namaz" label={t.tiles.namaz} value={`${f.namaz.name} ${f.namaz.at}`} />
              <Tile href="/bus" label={t.tiles.bus} value={f.buses[0] ? bus(f.buses[0]) : "—"} sub={f.buses[1] ? bus(f.buses[1]) : null} />
              <Tile href="/board" label={t.tiles.board} value={f.boardUp ? t.postsUp(f.boardUp) : t.noPosts} sub={f.boardNow[0]?.title} />
              <Tile href="/numbers" label={t.tiles.numbers} value={t.callOrWa} sub={t.numbersLine} strong />
              <Tile href="/rates" label={t.tiles.dirham} value={f.dirham ?? t.noRate} sub={f.gold10 ? `${t.gold10}: ${f.gold10}` : null} />
              <Tile
                href="/calendar"
                label={t.tiles.holiday}
                value={f.holiday ? (f.holiday.date === f.date ? t.today : day(f.holiday.date)) : "—"}
                sub={f.holiday?.name}
              />
              <Tile
                href="/cricket"
                label={t.tiles.cricket}
                value={f.cricket ? f.cricket.teams : t.cricketNone}
                sub={f.cricket ? (f.cricket.today ? t.today : day(f.cricket.date)) : null}
              />
              <Tile href="/news" label={t.tiles.news} value={f.news ?? t.newsNone} />
            </div>
          </div>
        </section>

        <section className={h.part}>
          <div className={h.wrap} {...say}>
            <h2 className={h.title}>{t.boardNow}</h2>
            {f.boardNow.length ? (
              <ul className={h.posts}>
                {f.boardNow.map((x) => {
                  const line = fieldText(x);
                  return (
                    <li key={x.id}>
                      <a href="/board" className={`${h.post} ${x.kind === "death" ? h.postDeath : ""}`}>
                        <span className={h.postKind}>
                          {kinds[x.kind]}
                          {x.event_on ? ` · ${day(x.event_on)}` : ""}
                        </span>
                        <b>{x.title}</b>
                        {line && <span className={h.postLine}>{line}</span>}
                      </a>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className={h.empty}>{t.nothing}</p>
            )}
            <a className={h.bigInk} href="/board">
              {t.seeBoard} <span aria-hidden="true">→</span>
            </a>
            <div className={h.pair}>
              <a href="/board/send">{t.putUp}</a>
              <a href="/board/marriages">{t.marriages}</a>
            </div>
          </div>
        </section>

        <section className={`${h.part} ${h.alt}`}>
          <div className={h.wrap} {...say}>
            <h2 className={h.title}>{t.society}</h2>
            <div className={h.doors}>
              <a className={h.doorHelp} href="/request">
                <b>{t.help}</b>
                <span>{t.helpLine}</span>
              </a>
              <a className={h.doorGive} href="/give">
                <b>{t.donate}</b>
                <span>{t.donateLine}</span>
              </a>
            </div>
          </div>
        </section>

        <section className={h.part}>
          <div className={h.wrap} {...say}>
            <h2 className={h.title}>{t.about}</h2>
            <p className={h.aboutLine}>{t.aboutLine}</p>
            <ul className={h.figures}>
              {THREE_HEADS.map((x) => (
                <li key={x.key}>
                  <b>{x.figure}</b>
                  <span>{x.title}</span>
                </li>
              ))}
            </ul>
            <p className={h.links}>
              {(["about", "works", "accounts", "members", "village"] as const).map((k) => (
                <a key={k} href={PLACES_NAV[k].href}>
                  {PLACES_NAV[k].name[lang]} →
                </a>
              ))}
            </p>
          </div>
        </section>
      </main>
      <SiteFooter lang={lang} />
      <BottomSpace />
    </div>
  );
}
