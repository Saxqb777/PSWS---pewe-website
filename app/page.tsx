import { siteHighlights } from "@/lib/erp/notices";
import type { Metadata, Viewport } from "next";
import { redirect } from "next/navigation";
import { isPublicLaunch } from "@/lib/preview";
import { canSeePreview } from "@/lib/front-gate";
import { SOCIETY } from "@/lib/site";
import { officeContacts } from "@/lib/erp/contacts";
import { todayFacts } from "@/lib/erp/today";
import { after } from "next/server";
import { ensureGuhagarNews } from "@/lib/erp/guhagar-news";
import { HTML_LANG, RTL, dateIn, type Lang } from "@/lib/lang";
import { pageLang } from "@/lib/lang-server";
import { HOME } from "@/lib/i18n/home";
import { HOME2 } from "@/lib/i18n/home2";
import { POST_KINDS, deathWords } from "@/lib/board";
import { BOARD } from "@/lib/i18n/board";
import { GREETING, waLink } from "@/components/site/contact-links";
import { BOARD_FORM } from "@/lib/i18n/board-form";
import { PLACES_NAV } from "@/lib/nav";
import { DayRow, NamazCard } from "@/components/site/today";
import { NowCards } from "@/components/site/now-cards";
import { QuranHub } from "@/components/site/quran-hub";
import { ayahOfDay } from "@/lib/ayah-of-day";
import { FindBox } from "@/components/site/find-box";
import { SunLine } from "@/components/site/sun-line";
import { QuickBand } from "@/components/site/home-bands";

/** Papa's label over the three cards */
const NOW_TITLE: Record<Lang, string> = { en: "Pewe now", hn: "Pewe abhi", hi: "पेवे अभी", mr: "पेवे आत्ता", ur: "پیوے ابھی" };
/** the board's services filter, as on the board page */
const SERVICES: Record<Lang, string> = { en: "Ration, licence, business", hn: "Ration, licence, kaarobaar", hi: "राशन, लाइसेंस, कारोबार", mr: "रेशन, परवाना, व्यवसाय", ur: "راشن، لائسنس، کاروبار" };
import { Holding } from "@/components/pewe/holding";
import { PLACE_BY_ID } from "@/components/pewe/places";
import { SiteBar, BottomSpace } from "@/components/site/bar";
import { SiteFooter } from "@/components/site/footer";
import { JoinBand } from "@/components/site/join-band";
import { JoinPop } from "@/components/site/join-pop";
import { joinItems, joinOfDay } from "@/lib/join";
import { joinCounts } from "@/lib/erp/join";
import { ReminderStrip } from "@/components/site/reminder-strip";
import { officeReminder } from "@/lib/erp/reminder";
import { inTime } from "@/lib/in-time";
import { PageTools } from "@/components/site/page-tools";
import { PlaceRedirect } from "@/components/site/place-redirect";
import { IdleVillage } from "@/components/site/idle-village";
import { InstallPewe, OfflineReady } from "@/components/site/offline-ready";
import { DeathLine, fieldText } from "@/components/site/board-post";
import { CallIcon, WaIcon } from "@/components/site/contact-buttons";
import pewe from "@/components/pewe/pewe.module.css";
import h from "@/components/site/home.module.css";
import bn from "@/components/site/board-now.module.css";
import { PlaceIcon } from "@/components/site/place-icon";
import { KIND_ICON, ThingIcon } from "@/components/site/thing-icon";

import { Amiri_Quran } from "next/font/google";
import { VillageStrip } from "@/components/site/village-strip";
import { THEME_COLOR } from "@/lib/palette";
// the Quran's own letters, for the ayah of the day
const quranFont = Amiri_Quran({ weight: "400", subsets: ["arabic"], variable: "--font-quran", display: "swap", preload: false });


export const dynamic = "force-dynamic";

export const viewport: Viewport = {
  themeColor: THEME_COLOR,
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

/**
 * The front page, in Papa's order and Papa's look (square, green and gold):
 * the village, the day and the clock, Ask Pewe, the notices of a death, the
 * quick band, the Quran, Pewe now (the next namaz, the bus, the weather, the
 * air), the line of the namaz through the day, Join in, and the board. The
 * rest (rates, the papers, Facebook, transport, about, the map) is one tap
 * away on its own page.
 */
export default async function HomePage({ searchParams }: { searchParams: Promise<{ p?: string; lang?: string }> }) {
  if (!(await canSeePreview())) return <Holding />;
  const { p, lang: fromLink } = await searchParams;
  // an old link to a place in the village opens it in the 3D village
  if (p && p in PLACE_BY_ID) redirect(`/village?p=${encodeURIComponent(p)}`);
  const lang = await pageLang(fromLink);
  const t = HOME[lang];
  const t2 = HOME2[lang];
  const kinds = BOARD_FORM[lang].kinds;
  const [f, ayah, ownReminder, counts] = await Promise.all([todayFacts(), ayahOfDay(lang), inTime(officeReminder(), 2500, null), joinCounts()]);
  // the things Pewe does together, for the "Join in" band and the day's note
  const join = joinItems(lang, { guessOpen: f.guessOpen, ...counts });
  // the day's Guhagar stories are gathered again after the page has gone out, when a day old
  after(() => ensureGuhagarNews());
  // one line over every death notice when they all carry the same words
  const oneWords = new Set(f.deaths.slice(0, 3).map((x) => deathWords(x.words))).size <= 1;
  const say = { lang: HTML_LANG[lang], dir: RTL[lang] ? ("rtl" as const) : undefined };
  const day = (iso: string) => dateIn(lang, iso, { year: false });
  const weekday = (iso: string) =>
    new Date(`${iso}T00:00:00Z`).toLocaleDateString(lang === "hi" ? "hi-IN" : lang === "mr" ? "mr-IN" : lang === "ur" ? "ur-IN" : "en-GB", { weekday: "short", timeZone: "UTC" });
  const nowWeather = f.weather
    ? {
        icon: f.weather.now.sky,
        temp: f.weather.now.temp,
        sky: t2.sky[f.weather.now.sky],
        humidity: f.weather.now.humidity,
        wind: f.weather.now.wind,
        air: f.weather.now.air,
        today: f.weather.days[0] ? `${t2.today} ${f.weather.days[0].max}° / ${f.weather.days[0].min}° · ${t2.rain} ${f.weather.days[0].rain}%` : undefined,
        days: f.weather.days.slice(1, 3).map((d) => ({ label: weekday(d.date), icon: d.sky, hi: d.max, lo: d.min })),
      }
    : null;

  return (
    <div className={pewe.site}>
      {isPublicLaunch() && <Structured />}
      <PlaceRedirect ids={Object.keys(PLACE_BY_ID)} />
      <SiteBar lang={lang} notices={await siteHighlights()} />
      <main>
        <VillageStrip name={SOCIETY.name} alt={SOCIETY.nameMarathi} go={t.village} />

        <section className={h.today}>
          <div className={`${h.wrap} ${h.stack}`}>
            {/* the day: the date and the Hijri date, the clock with Dubai and Riyadh, and the page's tools */}
            <DayRow lang={lang} iso={f.date} hijri={f.hijri} worldLabel={PLACES_NAV.world.name[lang]}>
              <PageTools lang={lang} guide={t.guide} />
            </DayRow>
            {/* Ask Pewe: near the top, the first thing to try */}
            <div data-tour="find" className={h.find}>
              <FindBox lang={lang} />
            </div>
            {/* the Islamic reminder of the day, by the Hijri date (or the office's own) */}
            <ReminderStrip lang={lang} office={ownReminder} fontClass={quranFont.variable} />
            {f.deaths.length > 0 && (
              <a className={h.deaths} href="/board?f=death" {...say}>
                <ThingIcon name="dua" size={24} className={h.deathsIcon} />
                {oneWords && <DeathLine words={f.deaths[0].words} lang={lang} className={h.deathsDua} />}
                {f.deaths.slice(0, 3).map((x) => (
                  <span key={x.id} className={h.deathsRow}>
                    {!oneWords && <DeathLine words={x.words} lang={lang} className={h.deathsDua} />}
                    <b>{x.title}</b>
                    {fieldText(x, lang) && <span>{fieldText(x, lang)}</span>}
                  </span>
                ))}
              </a>
            )}
            <QuickBand lang={lang} />
            <QuranHub lang={lang} ayah={ayah} fontClass={quranFont.variable} />
            {/* Pewe now: the next namaz, the next bus, the weather */}
            <div>
              <p className={h.nowLabel} {...say}>
                <span aria-hidden="true" />
                {NOW_TITLE[lang]}
              </p>
              <NowCards lang={lang} weather={nowWeather} money={[]} lead={<NamazCard lang={lang} jamaat={f.jamaat} />} />
            </div>
            <SunLine lang={lang} />
          </div>
        </section>

        {/* Join in: the things Pewe does together, all in sight */}
        <section className={h.part}>
          <div className={h.wrap}>
            <JoinBand lang={lang} items={join} />
          </div>
        </section>

        <section className={h.part}>
          <div className={h.wrap} {...say}>
            <div className={bn.head}>
              <h2 className={h.title}>
                <PlaceIcon name="board" size={28} />
                {t.boardNow}
              </h2>
              <a className={bn.all} href="/board">
                {t.seeBoard} <span aria-hidden="true">{RTL[lang] ? "←" : "→"}</span>
              </a>
            </div>
            <nav className={bn.chips} aria-label={t.boardNow}>
              {[
                { f: "services", label: SERVICES[lang] },
                { f: "market", label: BOARD[lang].jump.market },
                { f: "jobs", label: BOARD[lang].jump.jobs },
                { f: "function", label: kinds.function },
                { f: "help", label: BOARD[lang].jump.help },
              ].map((x) => (
                <a key={x.f} href={`/board?f=${x.f}`}>
                  {x.label}
                </a>
              ))}
            </nav>
            {f.boardNow.length ? (
              <ul className={bn.cards}>
                {f.boardNow.map((x) => {
                  const line = fieldText(x, lang);
                  return (
                    <li key={x.id} className={`${bn.card} ${x.kind === "death" ? bn.death : ""}`} data-section={POST_KINDS[x.kind].section}>
                      <a href={`/board#post-${x.id}`} className={bn.body}>
                        <span className={bn.kind}>
                          <ThingIcon name={KIND_ICON[x.kind] ?? "paper"} size={15} />
                          {kinds[x.kind]}
                          {x.event_on ? ` · ${day(x.event_on)}` : ""}
                        </span>
                        <b>{x.title}</b>
                        {line && <span className={bn.line}>{line}</span>}
                      </a>
                      {x.contact && (
                        <span className={bn.buttons}>
                          <a className={bn.call} href={`tel:+${x.contact}`} aria-label={`${t2.call} ${x.title}`}>
                            <CallIcon size={18} />
                            {t2.call}
                          </a>
                          {/^91[6-9]/.test(x.contact) && (
                            <a className={bn.wa} href={waLink(x.contact, `${GREETING}\n\nI saw this on the Pewe board: ${x.title}`)} target="_blank" rel="noopener noreferrer" aria-label={`${t2.wa} ${x.title}`}>
                              <WaIcon size={18} />
                              {t2.wa}
                            </a>
                          )}
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className={h.empty}>{t.nothing}</p>
            )}
            <div className={bn.actions}>
              <a className={bn.put} href="/board/send">
                {t.putUp}
              </a>
              <a href="/board/marriages">{t.marriages}</a>
            </div>
          </div>
        </section>

        <section className={h.part}>
          <div className={h.wrap}>
            <InstallPewe lang={lang} className={h.install} />
          </div>
        </section>
      </main>
      <SiteFooter lang={lang} />
      <JoinPop lang={lang} item={joinOfDay(join)} />
      <BottomSpace />
      <IdleVillage lang={lang} />
      <OfflineReady />
    </div>
  );
}
