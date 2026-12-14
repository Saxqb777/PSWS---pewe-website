import { HTML_LANG, RTL, dateIn, type Lang } from "@/lib/lang";
import type { TodayFacts } from "@/lib/erp/today";
import { islamicDayNow } from "@/lib/islamic-day";
import { mealAt, menuOn, peweNow } from "@/lib/food";
import { FOOD } from "@/lib/i18n/food";
import { PLACES_NAV } from "@/lib/nav";
import { LIVE } from "@/lib/i18n/live";
import { HOME2 } from "@/lib/i18n/home2";
import { AIR } from "@/lib/i18n/air";
import { MY_CARDS } from "@/lib/i18n/my-cards";
import { namazName } from "@/lib/i18n/namaz-words";
import { monthText } from "@/components/site/islamic-words";
import { PlaceIcon, type IconName } from "@/components/site/place-icon";
import { ALL_CARDS, DEFAULT_CARDS, LIVE_CARDS, LIVE_CARD_AT, type CardKey, type LiveCard } from "@/lib/my-cards";
import { FindBox } from "@/components/site/find-box";
import { NamazWhere } from "@/components/site/namaz-where";
import { LabelRow } from "./label-row";
import { MyCardsChoose, type ChoiceItem } from "./my-cards-choose";
import { PeweCardStrip } from "./pewe-card-strip";
import l from "./shell.module.css";
import s from "./sections.module.css";

type Face = { label: string; value: string | null; sub?: string | null; live?: boolean; dirLtr?: boolean };

/**
 * 03, My cards: everyone's own front page. Ask Pewe anything on top (one
 * box on ink, the mic in it, the answer right there), then a row of cards, each today's
 * number (the next namaz, the next bus, the dirham, the weather...) or a
 * door to a page, chosen and put in order by the person on their phone.
 * Every card is drawn here with today's facts; the chooser beside it only
 * says which show and in what order, so the cards stay quick and the
 * choice never leaves the phone.
 */
export function MyCards({ lang, f, nowMs, khatamDone }: { lang: Lang; f: TodayFacts; nowMs: number; khatamDone: number | null }) {
  const w = LIVE[lang];
  const m = MY_CARDS[lang];
  const h2 = HOME2[lang];
  const rtl = RTL[lang];
  const q = lang === "en" ? "" : `?lang=${lang}`;
  const day = (iso: string) => dateIn(lang, iso, { year: false });
  const move = (v: number | null) => (v ? (v > 0 ? "▲" : "▼") : null);

  const bus = f.buses[0];
  const hj = islamicDayNow(new Date(nowMs), f.hijriShift).hijri;
  const air = f.weather?.now.air;
  const vehicles = f.transport.filter((x) => x.field === "transport").length;
  const news = f.news ?? f.papers.toi[0]?.title ?? null;
  // Kokani khana: the meal of this hour, from today's menu in the four weeks
  const pn = peweNow(nowMs);
  const meal = mealAt(pn.hour);
  const dish = menuOn(pn.date).day[meal];

  const face: Record<LiveCard, Face> = {
    namaz: { label: m.label.namaz, value: f.namaz.at, sub: namazName(lang, f.namaz.name), dirLtr: true },
    bus: bus ? { label: m.label.bus, value: bus.time, sub: `${m.to(bus.to)}${bus.tomorrow ? ` · ${m.tomorrow}` : ""}`, dirLtr: true } : { label: m.label.bus, value: null },
    weather: f.weather ? { label: m.label.weather, value: `${f.weather.now.temp}°`, sub: h2.sky[f.weather.now.sky], dirLtr: true } : { label: m.label.weather, value: null },
    air: air ? { label: m.label.air, value: `AQI ${air.aqi}`, sub: AIR[lang].level[air.level], dirLtr: true } : { label: m.label.air, value: null },
    dirham: { label: m.label.dirham, value: f.dirham, sub: move(f.moves.aed), dirLtr: true },
    riyal: { label: m.label.riyal, value: f.riyal, sub: move(f.moves.sar), dirLtr: true },
    gold: { label: m.label.gold, value: f.gold10, sub: move(f.moves.gold10), dirLtr: true },
    petrol: { label: m.label.petrol, value: f.petrol, dirLtr: true },
    cricket: f.cricket
      ? { label: m.label.cricket, value: f.cricket.score ?? f.cricket.teams, sub: f.cricket.score ? f.cricket.teams : f.cricket.today ? m.today : day(f.cricket.date), live: !!f.cricket.score }
      : { label: m.label.cricket, value: null },
    board: { label: m.label.board, value: m.posts(f.boardUp) },
    holiday: f.holiday ? { label: m.label.holiday, value: f.holiday.name, sub: f.holiday.date === f.date ? m.today : day(f.holiday.date) } : { label: m.label.holiday, value: null },
    hijri: { label: m.label.hijri, value: `${hj.day} ${monthText(lang, hj.month)}`, sub: String(hj.year) },
    quran: { label: m.label.quran, value: khatamDone === null ? null : `${Math.max(0, Math.min(30, khatamDone))} / 30`, sub: khatamDone === null ? null : m.juz(Math.max(0, Math.min(30, khatamDone))), dirLtr: true },
    news: { label: m.label.news, value: news },
    business: { label: m.label.business, value: String(f.business.length), sub: m.count(f.business.length), dirLtr: true },
    transport: { label: m.label.transport, value: String(vehicles), sub: m.count(vehicles), dirLtr: true },
    numbers: { label: m.label.numbers, value: String(f.numbers), sub: m.count(f.numbers), dirLtr: true },
    food: { label: m.label.food, value: lang === "mr" ? dish.mr : dish.en, sub: FOOD[lang].meal[meal] },
  };

  const isLive = (k: CardKey): k is LiveCard => (LIVE_CARDS as readonly string[]).includes(k);
  const iconOf = (k: CardKey): IconName => (isLive(k) ? LIVE_CARD_AT[k].icon : (k as IconName));
  const hrefOf = (k: CardKey) => (isLive(k) ? LIVE_CARD_AT[k].href : PLACES_NAV[k].href);
  const nameOf = (k: CardKey) => (isLive(k) ? m.label[k] : PLACES_NAV[k].name[lang]);
  const withLang = (href: string) => (q && href.startsWith("/") ? href.replace(/^([^#]*)/, `$1${q}`) : href);

  const items: ChoiceItem[] = ALL_CARDS.map((k) => ({ key: k, name: nameOf(k), icon: iconOf(k), live: isLive(k) }));

  return (
    <section className={s.section} id="mine" data-section="3" data-name={w.sections[12]} data-tone="paper" aria-labelledby="mine-h" lang={HTML_LANG[lang]} dir={rtl ? "rtl" : undefined}>
      <div className={l.wrap}>
        <LabelRow n={3} name={w.sections[12]} status={m.saved} />
        <div className={s.mcHead}>
          <div>
            <h2 className={`${s.h2} ${l.rise}`} id="mine-h" data-reveal-rise>
              <span>
                <span>{w.sections[12]}</span>
              </span>
            </h2>
            <p className={s.lead}>{m.lead}</p>
          </div>
        </div>

        <div className={s.mcAsk} id="ask" data-tour="find" data-tone="ink" data-keep>
          <h3 className={s.mcAskTitle}>{w.askTitle}</h3>
          <p className={s.mcAskLine}>{w.askLine}</p>
          <FindBox lang={lang} skin="live" />
        </div>

        <ul className={s.mcGrid} data-mcgrid>
          {ALL_CARDS.map((k) => {
            const fc = isLive(k) ? face[k] : null;
            const off = !DEFAULT_CARDS.includes(k);
            return (
              <li key={k} className={s.mcItem} data-mc={k} data-off={off || undefined}>
                <a className={`${s.mcCard} ${fc ? "" : s.mcDoor}`} href={withLang(hrefOf(k))}>
                  <span className={s.mcTop}>
                    <PlaceIcon name={iconOf(k)} size={22} />
                    {fc && <span className={l.mono}>{fc.label}</span>}
                    {fc?.live && <i className={l.liveDot} aria-hidden="true" />}
                  </span>
                  {fc ? (
                    <>
                      <b className={s.mcValue} dir={fc.dirLtr && fc.value ? "ltr" : undefined}>
                        <bdi>{fc.value ?? m.noneYet}</bdi>
                      </b>
                      {fc.sub && <span className={s.mcSub}>{fc.sub}</span>}
                      {/* the namaz card's time is Pewe's: said small, for those reading from the Gulf */}
                      {k === "namaz" && fc.value && <NamazWhere lang={lang} />}
                    </>
                  ) : (
                    <>
                      <b className={s.mcValue}>{nameOf(k)}</b>
                      <span className={s.mcSub}>
                        {m.open} <span aria-hidden="true">{rtl ? "←" : "→"}</span>
                      </span>
                    </>
                  )}
                </a>
              </li>
            );
          })}
        </ul>

        <MyCardsChoose lang={lang} items={items} rtl={rtl} />
        <PeweCardStrip lang={lang} />
      </div>
    </section>
  );
}

