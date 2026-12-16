import { siteHighlights, type Highlight } from "@/lib/erp/notices";
import { peweMember } from "@/lib/erp/readers";
import { PEWE_ONLY } from "@/lib/i18n/pewe-only";
import type { Metadata, Viewport } from "next";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { preload } from "react-dom";
import { isPublicLaunch } from "@/lib/preview";
import { canSeePreview } from "@/lib/front-gate";
import { SOCIETY } from "@/lib/site";
import { officeContacts } from "@/lib/erp/contacts";
import { todayFacts } from "@/lib/erp/today";
import { vanCards } from "@/lib/erp/van-card";
import { ensureGuhagarNews } from "@/lib/erp/guhagar-news";
import { HTML_LANG, RTL, type Lang } from "@/lib/lang";
import { pageLang } from "@/lib/lang-server";
import { HOME } from "@/lib/i18n/home";
import { HOME2 } from "@/lib/i18n/home2";
import { AIR } from "@/lib/i18n/air";
import { BOARD_FORM } from "@/lib/i18n/board-form";
import { LIVE, LIVE_GUIDE_STEPS } from "@/lib/i18n/live";
import { joinItems, joinOfDay } from "@/lib/join";
import { joinCounts } from "@/lib/erp/join";
import { officeReminder } from "@/lib/erp/reminder";
import { inTime } from "@/lib/in-time";
import { minutesNowIST, ramadan } from "@/lib/namaz";
import { todayInPewe } from "@/lib/holidays";
import { EXAM_WORDS, sscNow } from "@/lib/exams";
import { islamicDayNow } from "@/lib/islamic-day";
import { deathWords } from "@/lib/board";
import { flashNow, type FlashItem } from "@/lib/flash";
import { PLACE, type Five } from "@/lib/sky-day";
import { nextBuses } from "@/components/pewe/content";
import { Holding } from "@/components/pewe/holding";
import { PLACE_BY_ID } from "@/components/pewe/places";
import { JoinPop } from "@/components/site/join-pop";
import { JoinBand } from "@/components/site/join-band";
import { PlaceRedirect } from "@/components/site/place-redirect";
import { IdleVillage } from "@/components/site/idle-village";
import { VillageBand } from "@/components/live/village-band";
import { VillageCorner } from "@/components/live/village-corner";
import { OfflineReady } from "@/components/site/offline-ready";
import { monthText } from "@/components/site/islamic-words";
import { deathOnBoard, janazaNotes } from "@/components/site/flash-strip";
import { Intro, INTRO_BOOT } from "@/components/live/intro";
import { LiveHeader } from "@/components/live/header";
import { Gate } from "@/components/live/gate";
import { Ticker, type TickItem } from "@/components/live/ticker";
import { RamadanBand } from "@/components/live/ramadan-band";
import { Today } from "@/components/live/today";
import { QuranPart } from "@/components/live/quran-part";
import { BusinessPart } from "@/components/live/business-part";
import { MyCards } from "@/components/live/my-cards";
import { Board } from "@/components/live/board";
import { Society } from "@/components/live/society";
import { OneByOne } from "@/components/live/one-by-one";
import { Story } from "@/components/live/story";
import { Closing, Everything, Foot } from "@/components/live/ending";
import { AskBand } from "@/components/live/ask-band";
import { Dock } from "@/components/live/dock";
import { DirGrid } from "@/components/live/dir-grid";
import { Motion } from "@/components/live/motion";
import l from "@/components/live/shell.module.css";
import "../app/live-fonts.css";

/** the sky board's line under Maghrib when a month begins tonight: "1 Rajab begins" */
const MONTH_BEGINS: Record<Lang, (d: number, m: string) => string> = {
  en: (d, m) => `${d} ${m} begins`,
  hn: (d, m) => `${d} ${m} shuru`,
  hi: (d, m) => `${d} ${m} शुरू`,
  mr: (d, m) => `${d} ${m} सुरू`,
  ur: (d, m) => `${d} ${m} شروع`,
  ar: (d, m) => `يبدأ ${d} ${m}`,
};

export const viewport: Viewport = {
  themeColor: "#ede6d6",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const DESCRIPTION =
  "Pewe Social Welfare Society, the public trust of Village Pewe, Taluka Guhagar, District Ratnagiri: today's namaz and jamaat, the ST bus, rates and weather, the village board, and Zakat and help for families.";

export async function generateMetadata(): Promise<Metadata> {
  // what a link shows when it is shared on WhatsApp: the Society's own photograph card, well under 300 KB
  const image = {
    url: "/og.jpg",
    width: 1200,
    height: 630,
    alt: `${SOCIETY.name}, Pewe, Taluka Guhagar, District Ratnagiri`,
  };
  return {
    // what Google shows: the village and the district, the way people search for it
    title: { absolute: `Pewe, Guhagar, Ratnagiri · ${SOCIETY.name} (PSWS)` },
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

/** What search engines are told: which Pewe this is (Guhagar taluka, Ratnagiri, PIN 415719, the spot on the map) and whom to ring. */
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

const dir = (v: number | null): TickItem["move"] => (v ? (v > 0 ? "up" : "down") : null);

/**
 * The front page, "Pewe, live": 00 the intro once a day; 01 the gate (a
 * tunnel of greetings, Pewe by the creek at the far end with the next jamaat
 * counting down); 02 the live line; 03 My cards with Ask Pewe anything (each
 * person's own cards, in their order, kept on their phone); 04 the 3D village;
 * 05 the Quran; 06 Today in Pewe; 07 one by one (every place, a card at a
 * time); 08 Pewe business (taking turns at the top); 09 the board; 10 the
 * Society; 11 Pewe's story; 12 everything else; 13 together; then the footer. The office's urgent
 * message shows only on the live line and the board.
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
  const w = LIVE[lang];
  const h2 = HOME2[lang];

  // only the hero's letters are fetched ahead: the walls and the big numbers
  preload("/fonts/live/display-latin-600.woff2", { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  preload("/fonts/live/display-deva-600.woff2", { as: "font", type: "font/woff2", crossOrigin: "anonymous" });

  // Pewe's notices are for its members: anyone else sees the open ones and how many more are up
  const member = await peweMember();
  const [facts, ownReminder, counts, flash, notices, vans] = await Promise.all([
    todayFacts(),
    inTime(officeReminder(), 2500, null),
    joinCounts(),
    inTime(flashNow(member), 2500, [] as FlashItem[]),
    inTime(siteHighlights(member), 2500, [] as Highlight[]),
    inTime(vanCards(), 2500, {} as Awaited<ReturnType<typeof vanCards>>),
  ]);
  // the newest Pewe news headline is a members' notice too
  const f = member ? { ...facts, boardHidden: 0 } : { ...facts, boardNow: facts.boardOpen, news: null };
  const nowMs = Date.now();
  const at = minutesNowIST();
  const join = joinItems(lang, { guessOpen: f.guessOpen, ...counts });
  // the day's Guhagar stories are gathered again after the page has gone out, when a day old
  after(() => ensureGuhagarNews());

  // the day's lines: a janaza after a namaz today (never a name), and a month that begins tonight (under Maghrib)
  const notes: Partial<Record<Five, string>> = janazaNotes(lang, flash);
  const dayNote = islamicDayNow(new Date(nowMs), f.hijriShift).note;
  if (dayNote?.kind === "tonight") {
    const begins = MONTH_BEGINS[lang](dayNote.day, monthText(lang, dayNote.month));
    notes.Maghrib = notes.Maghrib ? `${notes.Maghrib} · ${begins}` : begins;
  }

  // the office's urgent message: on the live line and pinned on the board, nowhere else
  const uf = flash.find((x) => x.kind === "urgent" && x.text);
  const un = notices.find((x) => x.kind === "urgent");
  const urgent = uf ? { id: uf.id, text: uf.text!, href: uf.href } : un ? { id: un.id, text: un.text, href: un.href } : null;

  // the live line: the numbers on the first line, the words on the second
  const items: TickItem[] = [];
  const news: TickItem[] = [];
  const kinds = BOARD_FORM[lang].kinds;
  for (const x of flash) {
    if (x.kind === "death" && x.death) news.push({ key: x.id, label: kinds.death, value: deathOnBoard(lang, x.death.words ?? deathWords(null)), href: x.href ?? "/board" });
    else if (x.kind === "live" && x.score) {
      const b = x.score.batting;
      news.push({ key: x.id, label: h2.live, value: b ? `${b.team} ${b.r}/${b.w}${b.o != null ? ` (${b.o})` : ""}` : x.score.title, href: x.href ?? "/cricket" });
    } else if ((x.kind === "news" || x.kind === "notice") && x.text) news.push({ key: x.id, label: w.newsTabs, value: x.text, href: x.href ?? "/news" });
    // members' notices, for anyone not signed in: how many are new, and the sign-in
    else if (x.kind === "locked" && x.text) news.push({ key: x.id, label: PEWE_ONLY[lang].chip, value: `${PEWE_ONLY[lang].fresh(Number(x.text))} · ${PEWE_ONLY[lang].read}`, href: "/board" });
  }
  // the match today or the next one, when nothing is live
  if (f.cricket && !flash.some((x) => x.kind === "live" && x.score)) {
    const when = f.cricket.today ? w.today : `${f.cricket.date.slice(8, 10)}/${f.cricket.date.slice(5, 7)}`;
    news.push({ key: "match", label: w.cricket, value: f.cricket.score ? `${f.cricket.teams} · ${f.cricket.score}` : `${f.cricket.teams} · ${when}`, href: "/cricket" });
  }
  // the office's messages (the urgent one is pinned already); people's own posts stay on the board, so no name moves across the home page
  for (const x of notices) if (x.kind === "message" && x.text && x.id !== urgent?.id) news.push({ key: x.id, label: w.office, value: x.text });
  if (f.news && !flash.some((x) => x.kind === "news" && x.text)) news.push({ key: "guhagar", label: "Guhagar", value: f.news, href: "/news#guhagar" });
  // two headlines from each paper (Inquilab only for those who read Urdu)
  const papers: [string, { title: string }[]][] = [
    ["Inquilab", lang === "ur" ? f.papers.inquilab : []],
    ["Kokan Katta", f.papers.kokan],
    ["Times of India", f.papers.toi],
  ];
  const said = new Set<string>();
  for (const [k, list] of papers)
    list
      .filter((x) => !said.has(x.title) && said.add(x.title))
      .slice(0, 2)
      .forEach((x, i) => news.push({ key: `paper-${k}-${i}`, label: k, value: x.title, href: "/news" }));
  if (f.gold10) items.push({ key: "gold", label: w.gold, value: f.gold10, move: dir(f.moves.gold10), href: "/rates" });
  if (f.dirham) items.push({ key: "aed", label: "AED", value: f.dirham, move: dir(f.moves.aed), href: "/rates" });
  if (f.riyal) items.push({ key: "sar", label: "SAR", value: f.riyal, move: dir(f.moves.sar), href: "/rates" });
  if (f.dollar) items.push({ key: "usd", label: "USD", value: f.dollar, move: dir(f.moves.usd), href: "/rates" });
  if (f.petrol) items.push({ key: "petrol", label: h2.petrol, value: f.petrol, href: "/rates" });
  if (f.weather) {
    items.push({ key: "wx", label: w.weather, value: `${f.weather.now.temp}° · ${h2.sky[f.weather.now.sky]}`, href: "/weather" });
    if (f.weather.now.air) items.push({ key: "aqi", label: `${w.air} · AQI`, value: `${f.weather.now.air.aqi} · ${AIR[lang].level[f.weather.now.air.level]}`, href: "/air" });
  }
  for (const b of nextBuses(at)) items.push({ key: `bus-${b.to}`, label: w.busTo(PLACE[b.to]?.[lang] ?? b.to), value: b.time, href: "/bus" });
  const rm = ramadan(new Date(nowMs), f.hijriShift);
  if (rm.day) items.push({ key: "ramadan", label: "Ramadan", value: w.ramadanNow(rm.day), href: "/calendar" });
  else if (rm.daysToGo) items.push({ key: "ramadan", label: "Ramadan", value: w.ramadanIn(rm.daysToGo), href: "/calendar" });
  // the 10th Board exam, from a month before the first paper to the last one
  const exam = sscNow(lang, todayInPewe(), minutesNowIST());
  if (exam) items.push({ key: "ssc", label: EXAM_WORDS[lang].label, value: exam.value, href: "/calendar#ssc" });

  const say = { lang: HTML_LANG[lang], dir: RTL[lang] ? ("rtl" as const) : undefined };
  // "How to use", with the steps that changed for this page
  const guide = { ...HOME[lang].guide, steps: HOME[lang].guide.steps.map((x, i) => LIVE_GUIDE_STEPS[lang][i] ?? x) };

  return (
    <div className={l.live} data-live {...say}>
      {/* the intro is decided before anything is drawn, so it never flashes for those who saw it today */}
      <script dangerouslySetInnerHTML={{ __html: INTRO_BOOT }} />
      {isPublicLaunch() && <Structured />}
      <PlaceRedirect ids={Object.keys(PLACE_BY_ID)} />
      <Intro lang={lang} />
      <LiveHeader lang={lang} at={at} weather={f.weather ? { temp: f.weather.now.temp, sky: h2.sky[f.weather.now.sky] } : null} notices={notices} guide={guide} />
      <main>
        <Gate lang={lang} nowMs={nowMs} jamaat={f.jamaat} />
        <Ticker lang={lang} items={items} news={news.slice(0, 12)} urgent={urgent} />
        <AskBand lang={lang} />
        <RamadanBand lang={lang} nowMs={nowMs} shift={f.hijriShift} />
        <VillageCorner lang={lang} />
        <MyCards lang={lang} f={f} nowMs={nowMs} khatamDone={counts.khatamDone} />
        <VillageBand lang={lang} />
        <QuranPart lang={lang} f={f} nowMs={nowMs} khatamDone={counts.khatamDone} />
        <Today lang={lang} f={f} nowMs={nowMs} notes={notes} office={ownReminder} />
        <OneByOne lang={lang} f={f} flash={flash} notices={notices} />
        <BusinessPart lang={lang} f={f} cards={Object.keys(vans).map(Number)} />
        <Board lang={lang} posts={f.boardNow} urgent={urgent} hidden={f.boardHidden} />
        <Society lang={lang} />
        <Story lang={lang} />
        <Everything lang={lang} f={f}>
          {/* the Khatam is in Today's Quran tile: not again in Join in */}
          <JoinBand lang={lang} items={join.filter((x) => x.id !== "khatam")} />
        </Everything>
        <Closing lang={lang} />
      </main>
      <Foot lang={lang} />
      <Dock lang={lang}>
        <DirGrid lang={lang} />
      </Dock>
      <Motion />
      <JoinPop lang={lang} item={joinOfDay(join)} />
      <IdleVillage lang={lang} />
      <OfflineReady />
    </div>
  );
}
