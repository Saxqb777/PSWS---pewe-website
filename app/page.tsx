import { siteHighlights } from "@/lib/erp/notices";
import type { Metadata, Viewport } from "next";
import { redirect } from "next/navigation";
import { isPublicLaunch } from "@/lib/preview";
import { canSeePreview } from "@/lib/front-gate";
import { FACEBOOK_URL, SOCIETY } from "@/lib/site";
import { officeContacts } from "@/lib/erp/contacts";
import { todayFacts, type TodayFacts } from "@/lib/erp/today";
import { after } from "next/server";
import { ensureGuhagarNews, guhagarNews } from "@/lib/erp/guhagar-news";
import { GN_WORDS, GuhagarNewsList } from "@/components/site/guhagar-news";
import { HTML_LANG, RTL, dateIn, type Lang } from "@/lib/lang";
import { pageLang } from "@/lib/lang-server";
import { HOME } from "@/lib/i18n/home";
import { HOME2 } from "@/lib/i18n/home2";
import { POST_KINDS, deathWords, showIndian } from "@/lib/board";
import { BOARD } from "@/lib/i18n/board";
import { GREETING, waLink } from "@/components/site/contact-links";
import { BOARD_FORM } from "@/lib/i18n/board-form";
import { PLACES_NAV } from "@/lib/nav";
import { namazName } from "@/lib/i18n/namaz-words";
import { NamazBoard, TodayHead } from "@/components/site/today";
import { NowCards } from "@/components/site/now-cards";
import { QuranHub } from "@/components/site/quran-hub";
import { ayahOfDay } from "@/lib/ayah-of-day";
import { FindBox } from "@/components/site/find-box";
import { SinceLast } from "@/components/site/since-last";
import { Move } from "@/components/site/move";

/** the home page's tools tile */
const TOOLS: Record<Lang, string> = { en: "Tools", hn: "Tools", hi: "उपयोगी साधन", mr: "उपयोगी साधने", ur: "کارآمد اوزار" };
/** the board's services filter, as on the board page */
const SERVICES: Record<Lang, string> = { en: "Ration, licence, business", hn: "Ration, licence, kaarobaar", hi: "राशन, लाइसेंस, कारोबार", mr: "रेशन, परवाना, व्यवसाय", ur: "راشن، لائسنس، کاروبار" };
/** the riyal, beside the dirham on the rates tile */
const RIYAL: Record<Lang, string> = { en: "1 Saudi riyal", hn: "1 Saudi riyal", hi: "1 सऊदी रियाल", mr: "1 सौदी रियाल", ur: "1 سعودی ریال" };
/** the Pewe chat tile */
const CHAT: Record<Lang, { label: string; value: string; sub: string }> = {
  en: { label: "Pewe chat", value: "Talk with everyone", sub: "Kind words only" },
  hn: { label: "Pewe chat", value: "Sab se baat kariye", sub: "Sirf achhi baatein" },
  hi: { label: "पेवे चैट", value: "सबसे बात कीजिए", sub: "सिर्फ़ अच्छी बातें" },
  mr: { label: "पेवे चॅट", value: "सर्वांशी बोला", sub: "फक्त चांगले शब्द" },
  ur: { label: "پیوے چیٹ", value: "سب سے بات کیجیے", sub: "صرف اچھی باتیں" },
};
import { Holding } from "@/components/pewe/holding";
import { PLACE_BY_ID } from "@/components/pewe/places";
import { THREE_HEADS } from "@/components/pewe/content";
import { SiteBar, BottomSpace } from "@/components/site/bar";
import { SiteFooter } from "@/components/site/footer";
import { PageTools } from "@/components/site/page-tools";
import { PlaceRedirect } from "@/components/site/place-redirect";
import { VillageStrip } from "@/components/site/village-strip";
import { IdleVillage } from "@/components/site/idle-village";
import { InstallPewe, OfflineReady } from "@/components/site/offline-ready";
import { DeathLine, fieldText } from "@/components/site/board-post";
import { CallIcon, WaIcon } from "@/components/site/contact-buttons";
import { PeweAlertsCard } from "@/components/site/pewe-alerts";
import { pushPublicKey } from "@/lib/erp/push";
import { walkerOfTheMonth } from "@/lib/erp/walk";
import { WALK_GROUPS } from "@/lib/i18n/walk-groups";

/** The front page's Walker of the month, in five languages. */
const WALKER: Record<Lang, string> = {
  en: "Walker of the month",
  hn: "Is mahine sabse zyada chale",
  hi: "इस महीने सबसे ज़्यादा चले",
  mr: "या महिन्यात सर्वाधिक चालले",
  ur: "اس مہینے سب سے زیادہ چلے",
};
import pewe from "@/components/pewe/pewe.module.css";
import h from "@/components/site/home.module.css";
import bn from "@/components/site/board-now.module.css";
import fbs from "@/components/site/facebook.module.css";
import { FacebookBox, FacebookIcon } from "@/components/site/facebook-box";
import { FACEBOOK } from "@/lib/i18n/facebook";
import { SOCIAL } from "@/lib/i18n/social";
import { WA_GROUP_URL } from "@/lib/social";
import { PlatformIcon } from "@/components/site/platform-icon";
import { PapersBox } from "@/components/site/papers-box";
import { HISTORY } from "@/lib/i18n/history";
import { PlaceIcon, type IconName } from "@/components/site/place-icon";
import { KIND_ICON, ThingIcon } from "@/components/site/thing-icon";
import { Amiri_Quran, Noto_Nastaliq_Urdu, UnifrakturMaguntia } from "next/font/google";

// the two papers' own feel: an old masthead for the Times of India, Nastaliq for Inquilab
const toiFont = UnifrakturMaguntia({ weight: "400", subsets: ["latin"], display: "swap", preload: false });
const urduFont = Noto_Nastaliq_Urdu({ weight: ["400", "700"], subsets: ["arabic"], display: "swap", preload: false });
// the Quran's own letters, for the ayah of the day
const quranFont = Amiri_Quran({ weight: "400", subsets: ["arabic"], variable: "--font-quran", display: "swap", preload: false });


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
function Tile({ href, icon, label, value, sub, strong = false }: { href: string; icon: IconName; label: string; value: string; sub?: string | null; strong?: boolean }) {
  return (
    <a className={`${h.tile} ${strong ? h.tileStrong : ""}`} href={href}>
      <span className={h.tileLabel}>
        <PlaceIcon name={icon} />
        {label}
      </span>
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
  const t2 = HOME2[lang];
  const kinds = BOARD_FORM[lang].kinds;
  const [f, walker, gn, ayah] = await Promise.all([todayFacts(), walkerOfTheMonth(), guhagarNews().catch(() => null), ayahOfDay(lang)]);
  // the day's Guhagar stories are gathered again after the page has gone out, when a day old
  after(() => ensureGuhagarNews());
  // one line over every death notice when they all carry the same words
  const oneWords = new Set(f.deaths.slice(0, 3).map((x) => deathWords(x.words))).size <= 1;
  // the day in India, for the fact of the day
  const dayNumber = Math.floor((Date.now() + 330 * 60000) / 86400000);
  const say = { lang: HTML_LANG[lang], dir: RTL[lang] ? ("rtl" as const) : undefined };
  const day = (iso: string) => dateIn(lang, iso, { year: false });
  const weekday = (iso: string) =>
    new Date(`${iso}T00:00:00Z`).toLocaleDateString(lang === "hi" ? "hi-IN" : lang === "mr" ? "mr-IN" : lang === "ur" ? "ur-IN" : "en-GB", { weekday: "short", timeZone: "UTC" });
  // the weather for the band at the top: now, today's high and low, and the next two days
  const nowWeather = f.weather
    ? {
        icon: f.weather.now.sky,
        temp: f.weather.now.temp,
        sky: t2.sky[f.weather.now.sky],
        humidity: f.weather.now.humidity,
        wind: f.weather.now.wind,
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
          <div className={h.wrap}>
            <PageTools lang={lang} guide={t.guide} />
            {/* the day as Pewe's walls show it (the calendar leaf, the clock), and beside it the Quran, on the first screen of every phone */}
            <div className={h.top}>
              <TodayHead lang={lang} iso={f.date} hijri={f.hijri} worldLabel={PLACES_NAV.world.name[lang]} />
              <QuranHub lang={lang} ayah={ayah} fontClass={quranFont.variable} />
            </div>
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
            <div data-tour="find" className={h.find}>
              <FindBox lang={lang} />
            </div>
            {/* Pewe now: the namaz board of the masjid, and beside it the bus, the weather, the Gulf */}
            <div className={h.now}>
              <NamazBoard lang={lang} jamaat={f.jamaat} />
              <NowCards
                lang={lang}
                weather={nowWeather}
                money={[
                  { label: t2.dirham, value: f.dirham, move: f.moves.aed },
                  { label: RIYAL[lang], value: f.riyal, move: f.moves.sar },
                  { label: t2.gold, value: f.gold10, move: f.moves.gold10 },
                ]}
              />
            </div>
            <SinceLast lang={lang} aed={f.raw.aed} gold10={f.raw.gold10} posts={f.raw.posts} />
            <PeweAlertsCard lang={lang} publicKey={pushPublicKey()} />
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

        <section className={`${h.part} ${h.alt}`}>
          <div className={h.wrap} {...say}>
            <h2 className={h.title}>
              <ThingIcon name="society" size={28} />
              {t.society}
            </h2>
            <div className={h.doors}>
              <a className={h.doorHelp} href="/request">
                <PlaceIcon name="request" size={34} className={h.doorIcon} />
                <b>{t.help}</b>
                <span>{t.helpLine}</span>
              </a>
              <a className={h.doorGive} href="/give">
                <PlaceIcon name="give" size={34} className={h.doorIcon} />
                <b>{t.donate}</b>
                <span>{t.donateLine}</span>
              </a>
            </div>
          </div>
        </section>

        <section className={`${h.part} ${h.tilesPart}`}>
          <div className={h.wrap}>
            <div className={h.tiles} {...say}>
              <Tile href="/quran" icon="quran" label={t2.quran} value={t2.quranLine} />
              <Tile href="/numbers" icon="numbers" label={t.tiles.numbers} value={t.callOrWa} sub={t.numbersLine} strong />
              <Tile href="/news" icon="news" label={t.tiles.news} value={f.news ?? t.newsNone} />
              <Tile href="/chat" icon="chat" label={CHAT[lang].label} value={CHAT[lang].value} sub={CHAT[lang].sub} />
              <a className={h.rates} href="/rates">
                <span className={h.tileLabel}>
                  <PlaceIcon name="rates" />
                  {t2.rates}
                </span>
                <span className={h.tileGo} aria-hidden="true">
                  →
                </span>
                <span className={h.rateCells}>
                  <span>
                    <small>{t2.dirham}</small>
                    <b>{f.dirham ?? "—"}</b>
                    <Move v={f.moves.aed} className={h.move} />
                  </span>
                  {f.riyal && (
                    <span>
                      <small>{RIYAL[lang]}</small>
                      <b>{f.riyal}</b>
                      <Move v={f.moves.sar} className={h.move} />
                    </span>
                  )}
                  <span>
                    <small>{t2.dollar}</small>
                    <b>{f.dollar ?? "—"}</b>
                    <Move v={f.moves.usd} className={h.move} />
                  </span>
                  <span>
                    <small>{t2.gold}</small>
                    <b>{f.gold10 ?? "—"}</b>
                    <Move v={f.moves.gold10} className={h.move} />
                  </span>
                  {f.petrol && (
                    <span>
                      <small>{t2.petrol}</small>
                      <b>{f.petrol}</b>
                    </span>
                  )}
                  {f.diesel && (
                    <span>
                      <small>{t2.diesel}</small>
                      <b>{f.diesel}</b>
                    </span>
                  )}
                  {f.cng && (
                    <span>
                      <small>{t2.cng}</small>
                      <b>{f.cng}</b>
                    </span>
                  )}
                  {f.lpg && (
                    <span>
                      <small>{t2.lpg}</small>
                      <b>{f.lpg}</b>
                    </span>
                  )}
                  {f.onion && (
                    <span>
                      <small>{t2.onion}</small>
                      <b>{f.onion}</b>
                    </span>
                  )}
                  {f.tomato && (
                    <span>
                      <small>{t2.tomato}</small>
                      <b>{f.tomato}</b>
                    </span>
                  )}
                </span>
              </a>
              {/* the tools: Zakat, land, the Gulf and world time, a walk, the business card, learning */}
              <nav className={`${h.tile} ${h.tileWide} ${h.tools}`} aria-label={TOOLS[lang]}>
                <span className={h.tileLabel}>
                  <PlaceIcon name="property" />
                  {TOOLS[lang]}
                </span>
                <span className={h.toolRow}>
                  {(["zakat", "property", "gulf", "walk", "card", "learn"] as const).map((k) => (
                    <a key={k} href={PLACES_NAV[k].href}>
                      <PlaceIcon name={k} size={22} />
                      {PLACES_NAV[k].name[lang]}
                    </a>
                  ))}
                </span>
                {walker && (
                  <a className={h.walker} href="/walk#together">
                    <span>{WALKER[lang]}</span>
                    <b>{walker.name}</b>
                    <span className={h.walkerSteps}>
                      {walker.steps.toLocaleString("en-IN")} {WALK_GROUPS[lang].steps}
                    </span>
                  </a>
                )}
              </nav>
              <a className={`${h.tile} ${h.tileWide} ${h.tilePhoneFull}`} href="/calendar">
                <span className={h.tileLabel}>
                  <PlaceIcon name="holidays" />
                  {t2.holidays}
                </span>
                <span className={h.tileGo} aria-hidden="true">
                  →
                </span>
                <span className={h.holidayRows}>
                  {f.bankShut && (
                    <span>
                      <small>{t2.bankShut}</small>
                      <b>{f.bankShut.date === f.date ? t.today : day(f.bankShut.date)}</b>
                      <em>{f.bankShut.saturday ? `${f.bankShut.name}: ${t2.bankOnly}` : f.bankShut.name}</em>
                    </span>
                  )}
                  {f.holiday && (
                    <span>
                      <small>{t2.publicHoliday}</small>
                      <b>{f.holiday.date === f.date ? t.today : day(f.holiday.date)}</b>
                      <em>{f.holiday.name}</em>
                    </span>
                  )}
                  {f.festival && (
                    <span>
                      <small>{t2.festival}</small>
                      <b>{f.festival.date === f.date ? t.today : day(f.festival.date)}</b>
                      <em>{lang === "mr" || lang === "hi" ? f.festival.mr : f.festival.en}</em>
                    </span>
                  )}
                </span>
              </a>
              <Tile
                href="/cricket"
                icon="cricket"
                label={f.cricket?.score ? `${t.tiles.cricket} · ${t2.live}` : t.tiles.cricket}
                value={f.cricket ? (f.cricket.score ?? f.cricket.teams) : t.cricketNone}
                sub={f.guessOpen ? `🏆 ${t2.guess}` : f.cricket ? (f.cricket.score ? f.cricket.teams : f.cricket.today ? t.today : day(f.cricket.date)) : null}
              />
              <Tile href="/music" icon="music" label={t2.music} value={t2.musicLine} sub={t2.radioLine} />
              <div className={`${h.tile} ${h.tileWide} ${h.guhagar}`}>
                <a className={h.tileLabel} href="/news#guhagar">
                  <PlaceIcon name="news" />
                  {GN_WORDS[lang].title}
                </a>
                <GuhagarNewsList news={gn} lang={lang} max={3} />
              </div>
              <PapersBox toi={f.papers.toi} inquilab={f.papers.inquilab} kokan={f.papers.kokan} words={t2.papers} toiFont={toiFont.className} urduFont={urduFont.className} />
              <a className={`${h.tile} ${h.tileWide}`} href="/board/send?kind=work">
                <span className={h.tileLabel}>
                  <PlaceIcon name="work" />
                  {t2.work}
                </span>
                <span className={h.tileGo} aria-hidden="true">
                  →
                </span>
                <span className={h.workLine}>{t2.workLine}</span>
              </a>
              <a className={`${h.tile} ${h.tileWide}`} href="/learn">
                <span className={h.tileLabel}>
                  <PlaceIcon name="learn" />
                  {t2.learn}
                </span>
                <span className={h.tileGo} aria-hidden="true">
                  →
                </span>
                <span className={h.workLine}>{t2.learnLine}</span>
              </a>
              {/* one fact from Pewe's history a day, leading to the History page */}
              <a className={`${h.tile} ${h.tileWide} ${h.history}`} href="/history">
                <span className={h.tileLabel}>
                  <PlaceIcon name="history" />
                  {HISTORY[lang].didYouKnow.label}
                </span>
                <span className={h.tileGo} aria-hidden="true">
                  →
                </span>
                <span className={h.historyFact}>{HISTORY[lang].didYouKnow.facts[dayNumber % HISTORY[lang].didYouKnow.facts.length]}</span>
                <span className={h.tileSub}>{PLACES_NAV.history.name[lang]}</span>
              </a>
            </div>
          </div>
        </section>

        <section id="facebook" className={f.transport.length ? h.part : `${h.part} ${h.alt}`}>
          <div className={`${h.wrap} ${fbs.grid}`} {...say}>
            <div>
              {/* the PSWS WhatsApp group first, where most of Pewe already is; then Facebook */}
              <div className={fbs.wa}>
                <b>
                  <PlatformIcon platform="whatsapp" size={20} /> {SOCIAL[lang].waTitle}
                </b>
                <p>{SOCIAL[lang].waNote}</p>
                <a className={fbs.waJoin} href={WA_GROUP_URL} target="_blank" rel="noopener noreferrer">
                  {SOCIAL[lang].waJoin} <span aria-hidden="true">↗</span>
                </a>
              </div>
              <h2 className={`${h.title} ${fbs.title}`}>
                <FacebookIcon size={34} />
                {FACEBOOK[lang].title}
              </h2>
              {/* Facebook's box already shows the bio in English */}
              {lang !== "en" && <p className={fbs.bio}>{FACEBOOK[lang].bio}</p>}
              <p className={fbs.line}>{FACEBOOK[lang].line}</p>
              <div className={fbs.buttons}>
                <a className={fbs.follow} href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer">
                  <FacebookIcon /> {FACEBOOK[lang].follow} <span aria-hidden="true">↗</span>
                </a>
                <a className={fbs.photos} href={`${FACEBOOK_URL}/photos`} target="_blank" rel="noopener noreferrer">
                  {FACEBOOK[lang].photos} <span aria-hidden="true">↗</span>
                </a>
              </div>
              <a className={fbs.more} href="/social">
                {SOCIAL[lang].allSocial} →
              </a>
            </div>
            <FacebookBox lang={lang} />
          </div>
        </section>

        {f.transport.length > 0 && (
          <section className={`${h.part} ${h.alt}`}>
            <div className={h.wrap} {...say}>
              <h2 className={h.title}>
                <PlaceIcon name="ride" size={28} />
                {t2.transport}
              </h2>
              <p className={h.empty}>{t2.transportLine}</p>
              <ul className={h.transport}>
                {f.transport.map((x) => (
                  <li key={x.id}>
                    <span>
                      <b>{x.title}</b>
                      <small>{showIndian(x.contact)}</small>
                    </span>
                    <a className={h.callBtn} href={`tel:+${x.contact}`}>
                      <CallIcon />
                      {t2.call}
                    </a>
                    <a className={h.waBtn} href={waLink(x.contact!, `${GREETING}\n\n${x.field === "rto" ? "I need help with driving school or RTO work." : "I need a vehicle."}`)} target="_blank" rel="noopener noreferrer">
                      <WaIcon />
                      {t2.wa}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}



        <section className={h.part}>
          <div className={h.wrap} {...say}>
            <h2 className={h.title}>
              <PlaceIcon name="about" size={28} />
              {t.about}
            </h2>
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
              {(["about", "history", "works", "accounts", "members", "village"] as const).map((k) => (
                <a key={k} href={PLACES_NAV[k].href}>
                  {PLACES_NAV[k].name[lang]} →
                </a>
              ))}
            </p>
          </div>
        </section>
        <section className={`${h.part} ${h.alt}`}>
          <div className={h.wrap} {...say}>
            <h2 className={h.title}>
              <PlaceIcon name="village" size={28} />
              {t2.map}
            </h2>
            <div className={h.map}>
              <iframe
                title={t2.map}
                src="https://www.google.com/maps?q=17.559,73.2427&z=14&output=embed"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
            <a className={h.bigInk} href="https://www.google.com/maps/search/?api=1&query=17.559,73.2427" target="_blank" rel="noopener noreferrer">
              {t2.openMap} <span aria-hidden="true">↗</span>
            </a>
            <InstallPewe lang={lang} className={h.install} />
          </div>
        </section>
      </main>
      <SiteFooter lang={lang} />
      <BottomSpace />
      <IdleVillage lang={lang} />
      <OfflineReady />
    </div>
  );
}
