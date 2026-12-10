import { siteHighlights, type Highlight } from "@/lib/erp/notices";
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
import { POST_KINDS } from "@/lib/board";
import { BOARD } from "@/lib/i18n/board";
import { GREETING, waLink } from "@/components/site/contact-links";
import { BOARD_FORM } from "@/lib/i18n/board-form";
import { NowCards } from "@/components/site/now-cards";
import { FindBox } from "@/components/site/find-box";
import { EverythingOnPewe } from "@/components/site/home-bands";
import { Holding } from "@/components/pewe/holding";
import { PLACE_BY_ID } from "@/components/pewe/places";
import { SiteBar, BottomSpace } from "@/components/site/bar";
import { SiteFooter } from "@/components/site/footer";
import { JoinBand } from "@/components/site/join-band";
import { JoinPop } from "@/components/site/join-pop";
import { joinItems, joinOfDay } from "@/lib/join";
import { joinCounts } from "@/lib/erp/join";
import { officeReminder } from "@/lib/erp/reminder";
import { inTime } from "@/lib/in-time";
import { PageTools } from "@/components/site/page-tools";
import { PlaceRedirect } from "@/components/site/place-redirect";
import { IdleVillage } from "@/components/site/idle-village";
import { InstallPewe, OfflineReady } from "@/components/site/offline-ready";
import { fieldText } from "@/components/site/board-post";
import { CallIcon, WaIcon } from "@/components/site/contact-buttons";
import pewe from "@/components/pewe/pewe.module.css";
import h from "@/components/site/home.module.css";
import bn from "@/components/site/board-now.module.css";
import { PlaceIcon } from "@/components/site/place-icon";
import { KIND_ICON, ThingIcon } from "@/components/site/thing-icon";
import { VillageStrip } from "@/components/site/village-strip";
import { IslamicDay, monthText } from "@/components/site/islamic-day";
import { FlashStrip, UrgentLine, deathOnBoard, janazaNotes } from "@/components/site/flash-strip";
import { islamicDayNow } from "@/lib/islamic-day";
import { deathWords } from "@/lib/board";
import { flashNow, type FlashItem } from "@/lib/flash";
import { SkyBoard } from "@/components/site/sky-board";
import { CareBand } from "@/components/site/care-band";
import { RatesStrip } from "@/components/site/rates-strip";
import { DidYouKnow } from "@/components/site/did-you-know";
import { HomeSociety, HomeTiles } from "@/components/site/home-more";
import { minutesNowIST } from "@/lib/namaz";
import { THEME_COLOR } from "@/lib/palette";

/** the sky board's line under Maghrib when a month begins tonight: "1 Rajab begins" */
const MONTH_BEGINS: Record<Lang, (d: number, m: string) => string> = {
  en: (d, m) => `${d} ${m} begins`,
  hn: (d, m) => `${d} ${m} shuru`,
  hi: (d, m) => `${d} ${m} शुरू`,
  mr: (d, m) => `${d} ${m} सुरू`,
  ur: (d, m) => `${d} ${m} شروع`,
};

/** the board's services filter, as on the board page */
const SERVICES: Record<Lang, string> = { en: "Ration, licence, business", hn: "Ration, licence, kaarobaar", hi: "राशन, लाइसेंस, कारोबार", mr: "रेशन, परवाना, व्यवसाय", ur: "راشن، لائسنس، کاروبار" };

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
 * The front page, in the owner's order (design E v2, "Ink and brass"):
 * Ask Pewe at the very top with the language, text size and guide; the
 * village from above (the 3D opens from it); the Islamic day (the Hijri
 * date, tonight, the reminder, and the Quran: read, listen, the Khatam);
 * the flash (urgent, a janaza, India's live score, news), with an urgent
 * message also as a slim red line over the top bar; the sky board (the
 * namaz, the sun, the clock with Dubai and Riyadh, the next ST buses);
 * Donate and Ask for help; the weather and the air; the notice board; the
 * rates; Join in; every page on Pewe; and keeping Pewe on the phone.
 *
 * Every outside read has its own time limit, so one slow source never holds
 * the page: it is simply left out.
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
  const [f, ownReminder, counts, flash, notices] = await Promise.all([
    todayFacts(),
    inTime(officeReminder(), 2500, null),
    joinCounts(),
    inTime(flashNow(), 2500, [] as FlashItem[]),
    inTime(siteHighlights(), 2500, [] as Highlight[]),
  ]);
  // the minute the page is drawn at, so the sky board arrives already right
  const at = minutesNowIST();
  // the things Pewe does together, for the "Join in" band and the day's note
  const join = joinItems(lang, { guessOpen: f.guessOpen, ...counts });
  // the day's Guhagar stories are gathered again after the page has gone out, when a day old
  after(() => ensureGuhagarNews());
  // the urgent message shows once here: on the flash and its red line, not again as the red bar under the top bar
  const ownFlash = flash.length > 0 && (flash.some((x) => x.kind === "urgent") || !notices.some((x) => x.kind === "urgent"));
  // what the flash shows, by the bell's ids, so the five-second note does not say it again
  const onFlash = flash.map((x) => x.id.replace(/^(news|death)-/, "post-"));
  // the sky board's lines: a janaza after a namaz today (never a name), and a month that begins tonight (under Maghrib)
  const skyNotes: Partial<Record<"Fajr" | "Zuhr" | "Asr" | "Maghrib" | "Isha", string>> = janazaNotes(lang, flash);
  const dayNote = islamicDayNow(new Date(), f.hijriShift).note;
  if (dayNote?.kind === "tonight") {
    const begins = MONTH_BEGINS[lang](dayNote.day, monthText(lang, dayNote.month));
    skyNotes.Maghrib = skyNotes.Maghrib ? `${skyNotes.Maghrib} · ${begins}` : begins;
  }
  // the Khatam is in the Islamic day on this page: not again in Join in
  const joinHere = join.filter((x) => x.id !== "khatam");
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
      {/* the office's urgent message: a slim red line over everything, while it is up */}
      <UrgentLine lang={lang} items={flash} />
      <SiteBar lang={lang} notices={notices} flash={ownFlash} skip={onFlash} />
      <main>
        {/* Ask Pewe: the first thing, with the language, text size and guide in the same band */}
        <section className={h.ask}>
          <div className={h.askIn}>
            <PageTools lang={lang} guide={t.guide} band />
            <div data-tour="find">
              <FindBox lang={lang} band />
            </div>
          </div>
        </section>

        {/* the village from above; a tap opens the 3D village */}
        <VillageStrip name={SOCIETY.name} alt={SOCIETY.nameMarathi} go={t.village} />

        {/* the Islamic day: the Hijri date, tonight, the reminder, and the Quran */}
        <IslamicDay lang={lang} office={ownReminder} khatamDone={counts.khatamDone} hijriShift={f.hijriShift} />

        {/* the flash: what must be seen now, one at a time (nothing when there is nothing) */}
        <FlashStrip lang={lang} items={flash} />

        <div className={h.day}>
          <div className={`${h.wrap} ${h.dayGrid}`}>
            {/* the day as a sky: the namaz, the sun, the clock with Dubai and Riyadh, the next ST buses */}
            <div className={h.skyCol}>
              <SkyBoard lang={lang} iso={f.date} at={at} jamaat={f.jamaat} notes={skyNotes} />
            </div>

            <div className={h.side}>
              {/* the heart of the Society: Donate and Ask for help */}
              <CareBand lang={lang} hijriShift={f.hijriShift} />

              {/* the weather and the air (the bus is on the sky board, Zakat in the band above) */}
              <NowCards lang={lang} weather={nowWeather} money={[]} bus={false} zakat={false} hijriShift={f.hijriShift} />

              {/* the notice board */}
              <section className={h.boardCard} aria-labelledby="board-now-h" {...say}>
                <div className={bn.head}>
                  <h2 className={h.boardTitle} id="board-now-h">
                    <PlaceIcon name="board" size={24} />
                    {t.boardNow}
                  </h2>
                  <a className={bn.all} href="/board">
                    {t.seeBoard} <span aria-hidden="true">{RTL[lang] ? "←" : "→"}</span>
                  </a>
                </div>
                <nav className={`${bn.chips} ${h.boardChips}`} aria-label={t.boardNow}>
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
                  <ul className={`${bn.cards} ${h.boardCards}`}>
                    {f.boardNow.map((x) => {
                      // a death is told without the name: only that its notice is on the board
                      if (x.kind === "death")
                        return (
                          <li key={x.id} className={`${bn.card} ${bn.death}`} data-section={POST_KINDS[x.kind].section}>
                            <a href={`/board#post-${x.id}`} className={bn.body}>
                              <span className={bn.kind}>
                                <ThingIcon name={KIND_ICON[x.kind] ?? "paper"} size={15} />
                                {kinds[x.kind]}
                              </span>
                              <b>{deathOnBoard(lang, deathWords(x.words))}</b>
                            </a>
                          </li>
                        );
                      const line = fieldText(x, lang);
                      return (
                        <li key={x.id} className={bn.card} data-section={POST_KINDS[x.kind].section}>
                          <a href={`/board#post-${x.id}`} className={bn.body}>
                            <span className={bn.kind}>
                              <ThingIcon name={KIND_ICON[x.kind] ?? "paper"} size={15} />
                              {kinds[x.kind]}
                              {x.event_on ? ` · ${day(x.event_on)}` : ""}
                            </span>
                            <b>{x.title}</b>
                            {line && <span className={`${bn.line} ${h.boardLine}`}>{line}</span>}
                          </a>
                          {x.contact && (
                            <span className={`${bn.buttons} ${h.boardButtons}`}>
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
                <div className={`${bn.actions} ${h.boardActions}`}>
                  <a className={bn.put} href="/board/send">
                    {t.putUp}
                  </a>
                  <a href="/board/marriages">{t.marriages}</a>
                </div>
              </section>

              {/* this morning's rates, each with its move since yesterday */}
              <RatesStrip lang={lang} facts={f} />
            </div>
          </div>
        </div>

        {/* the fuller half the front page had before the redesign: the Quran, numbers, news, chat, tools, holidays, the papers */}
        <HomeTiles lang={lang} f={f} />

        {/* one fact from Pewe's history a day, leading to the History page */}
        <DidYouKnow lang={lang} />

        {/* Join in: the things Pewe does together, all in sight */}
        <section className={h.part}>
          <div className={h.wrap}>
            <JoinBand lang={lang} items={joinHere} />
          </div>
        </section>

        {/* the WhatsApp group and Facebook, local transport, the Society in figures, the map */}
        <HomeSociety lang={lang} f={f} />

        {/* every page on Pewe, with its icon */}
        <div className={h.part}>
          <div className={h.wrap}>
            <EverythingOnPewe lang={lang} />
          </div>
        </div>

        <section className={`${h.part} ${h.installPart}`}>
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
