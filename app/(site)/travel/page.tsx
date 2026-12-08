import type { Metadata } from "next";
import { HTML_LANG, RTL } from "@/lib/lang";
import { pageLang } from "@/lib/lang-server";
import { TRAIN_PLAN, TRAVEL } from "@/lib/i18n/travel";
import { TrainPlanner } from "@/components/site/train-planner";
import { KonkanBus, type BusOffice } from "@/components/site/konkan-bus";
import { KONKAN } from "@/lib/i18n/konkan-bus";
import { livePosts } from "@/lib/erp/board";
import { PageTools } from "@/components/site/page-tools";
import { PlaceIcon, type IconName } from "@/components/site/place-icon";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";
import dl from "@/components/site/daily.module.css";
import z from "@/components/site/zakat-page.module.css";
import s from "@/components/site/travel.module.css";

export const metadata: Metadata = {
  title: "Travel and booking",
  description: "Book Rapido, Ola or Uber, Konkan Railway trains from Chiplun and Khed, ST and private buses, and flights from Mumbai and Goa.",
};

type Btn = { label: string; href: string; own?: boolean; main?: boolean };
type Card = { id: string; icon: IconName; title: string; line: string; fact?: string; buttons: Btn[]; extra?: React.ReactNode; after?: string };

/** Travel: ride, train, bus and flight, each a card of buttons to the company's own app or site. */
export default async function TravelPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const lang = await pageLang((await searchParams).lang);
  const t = TRAVEL[lang];
  const say = { lang: HTML_LANG[lang], dir: RTL[lang] ? ("rtl" as const) : undefined };
  const q = lang === "en" ? "" : `?lang=${lang}`;
  const tp = TRAIN_PLAN[lang];
  const k = KONKAN[lang];
  // the Konkan bus offices on the Pewe numbers list, to ring or WhatsApp
  const offices: BusOffice[] = (await livePosts().catch(() => []))
    .filter((x) => x.kind === "directory" && x.field === "konkanbus" && x.contact)
    .map((x) => ({ id: x.id, name: x.title, digits: x.contact!, line: x.body ?? x.place }));
  const cards: Card[] = [
    {
      id: "ride",
      icon: "ride",
      title: t.ride.title,
      line: t.ride.line,
      buttons: [
        { label: "Rapido", href: "https://www.rapido.bike/", main: true },
        { label: "Ola", href: "https://book.olacabs.com/", main: true },
        { label: "Uber", href: "https://m.uber.com/ul/", main: true },
        { label: t.ride.local, href: `/numbers${q}#travel`, own: true },
      ],
    },
    {
      id: "train",
      icon: "train",
      title: t.train.title,
      line: t.train.line,
      fact: t.train.near,
      // the government's own pages are often slow or shut on phones: ConfirmTkt (an IRCTC partner) opens reliably
      extra: <TrainPlanner w={tp} />,
      buttons: [
        { label: tp.status, href: "https://www.confirmtkt.com/train-running-status" },
        { label: tp.pnr, href: "https://www.confirmtkt.com/pnr-status" },
        { label: tp.irctc, href: "https://www.irctc.co.in/nget/train-search" },
        { label: t.train.kr, href: "https://konkanrailway.com/" },
      ],
    },
    {
      id: "bus",
      icon: "bus",
      title: k.title,
      line: k.line,
      extra: <KonkanBus lang={lang} offices={offices} />,
      // the red ST bus stays, below the Konkan buses
      after: k.st,
      buttons: [
        { label: t.bus.book, href: "https://npublic.msrtcors.com/" },
        { label: t.bus.timings, href: `/bus${q}`, own: true },
      ],
    },
    {
      id: "flight",
      icon: "flight",
      title: t.flight.title,
      line: t.flight.line,
      fact: t.flight.near,
      buttons: [
        { label: t.flight.compare, href: "https://www.google.com/travel/flights", main: true },
        { label: "Air India", href: "https://www.airindia.com/" },
        { label: "IndiGo", href: "https://www.goindigo.in/" },
        { label: "Air India Express", href: "https://www.airindiaexpress.com/" },
        { label: "Akasa Air", href: "https://www.akasaair.com/" },
      ],
    },
  ];
  return (
    <>
      <section className={`${pewe.section} ${p.head} ${dl.head}`}>
        <PageTools lang={lang} guide={t.guide} />
        <div {...say}>
          <p className={pewe.eyebrow}>{t.eyebrow}</p>
          <h1 className={p.title}>
            {t.title} <em>{t.titleEm}</em>
          </h1>
          <p className={z.lead}>{t.lead}</p>
          <nav className={s.jump} aria-label={t.title}>
            {cards.map((c) => (
              <a key={c.id} href={`#${c.id}`}>
                <PlaceIcon name={c.icon} size={20} />
                {c.title}
              </a>
            ))}
          </nav>
        </div>
      </section>
      <section className={`${pewe.section} ${pewe.sectionAlt}`}>
        <div {...say} className={s.cards}>
          {cards.map((c) => (
            <article key={c.id} id={c.id} className={s.card}>
              <h2 className={s.title}>
                <span className={s.mark}>
                  <PlaceIcon name={c.icon} size={22} />
                </span>
                {c.title}
              </h2>
              <p className={s.line}>{c.line}</p>
              {c.fact && <p className={s.fact}>{c.fact}</p>}
              {c.extra}
              {c.after && <p className={s.after}>{c.after}</p>}
              <div className={s.buttons}>
                {c.buttons.map((b) => (
                  <a
                    key={b.href}
                    className={b.main ? s.main : b.own ? s.own : s.other}
                    href={b.href}
                    {...(b.own ? {} : { target: "_blank", rel: "noopener noreferrer" })}
                  >
                    {b.label}
                    {!b.own && <span aria-hidden="true"> ↗</span>}
                  </a>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
