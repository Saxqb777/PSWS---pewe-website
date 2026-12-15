import { Go } from "@/components/site/go";
import type { ReactNode } from "react";
import { HTML_LANG, RTL, dateIn, type Lang } from "@/lib/lang";
import type { TodayFacts } from "@/lib/erp/today";
import type { Sky } from "@/lib/erp/weather";
import type { OfficeReminder } from "@/lib/erp/reminder";
import type { Five } from "@/lib/sky-day";
import { islamicDayNow } from "@/lib/islamic-day";
import { ramadan } from "@/lib/namaz";
import { reminderNow, reminderShare } from "@/lib/reminders";
import { HOME2 } from "@/lib/i18n/home2";
import { RATES } from "@/lib/i18n/rates";
import { AIR } from "@/lib/i18n/air";
import { LIVE } from "@/lib/i18n/live";
import { ARABIC_MONTHS, ISLAMIC_W, monthName, noteWords } from "@/components/site/islamic-words";
import { WaIcon } from "@/components/site/contact-buttons";
import { NamazWhere } from "@/components/site/namaz-where";
import { DayLine } from "./day-line";
import { LabelRow } from "./label-row";
import l from "./shell.module.css";
import s from "./sections.module.css";


/** The reminder's words, with the sign ﷺ in the page's Arabic letters (they carry it), so every phone draws it. */
function Words({ text }: { text: string }) {
  const parts = text.split("ﷺ");
  return (
    <>
      {parts.map((p, i) => (
        <span key={i}>
          {p}
          {i < parts.length - 1 && <span className={s.saw}>ﷺ</span>}
        </span>
      ))}
    </>
  );
}

/** "₹0.12" or "₹320", as a rate's move shows it. */
const moveText = (v: number) => {
  const n = Math.abs(v);
  return `₹${n >= 100 ? Math.round(n).toLocaleString("en-IN") : n.toFixed(2)}`;
};

/** The weather drawn, gently moving (still for those who ask for less motion). */
export function WeatherIcon({ sky, className }: { sky: Sky; className?: string }) {
  const sun = (
    <g>
      <g className={s.sunRays} stroke="#cfa24b" strokeWidth="4" strokeLinecap="round">
        {Array.from({ length: 8 }, (_, i) => {
          const a = (i * Math.PI) / 4;
          return <line key={i} x1={42 + Math.cos(a) * 27} y1={42 + Math.sin(a) * 27} x2={42 + Math.cos(a) * 36} y2={42 + Math.sin(a) * 36} />;
        })}
      </g>
      <circle cx="42" cy="42" r="18" fill="#f0a340" />
    </g>
  );
  const cloud = (x = 0, y = 0, fill = "#f7f5ef") => (
    <path className={s.cloudDrift} transform={`translate(${x} ${y})`} d="M22 62h42a13 13 0 0 0 0-26 18 18 0 0 0-34-4 14 14 0 0 0-8 30Z" fill={fill} stroke="#2a1f17" strokeWidth="3" />
  );
  const drops = (
    <g stroke="#5b3a24" strokeWidth="4" strokeLinecap="round">
      <line className={s.drop} x1="30" y1="68" x2="27" y2="76" />
      <line className={s.drop} x1="44" y1="68" x2="41" y2="76" />
      <line className={s.drop} x1="58" y1="68" x2="55" y2="76" />
    </g>
  );
  return (
    <svg className={className} viewBox="0 0 84 84" aria-hidden="true">
      {sky === "clear" && sun}
      {sky === "partly" && (
        <>
          <g transform="translate(-8 -10)">{sun}</g>
          {cloud(4, 4)}
        </>
      )}
      {(sky === "cloudy" || sky === "mist") && (
        <>
          {cloud(-6, -10, "#dcdcd4")}
          {cloud(4, 2)}
        </>
      )}
      {sky === "mist" && <path d="M14 74h56M22 80h40" stroke="#2a1f17" strokeWidth="3" strokeLinecap="round" />}
      {(sky === "drizzle" || sky === "rain") && (
        <>
          {cloud(0, -8)}
          {drops}
        </>
      )}
      {sky === "storm" && (
        <>
          {cloud(0, -10, "#b9bcc0")}
          <path className={s.flash} d="M44 58 36 72h8l-6 12 14-18h-8l6-8Z" fill="#d4a548" />
        </>
      )}
    </svg>
  );
}

const Arrow = ({ rtl }: { rtl: boolean }) => <span aria-hidden="true">{rtl ? "←" : "→"}</span>;

/**
 * 06, Today in Pewe: the day's bento. The big tile is the day (the next
 * jamaat counting down, the sky bar, the namaz and the buses); then the
 * Islamic calendar with the reminder to send on WhatsApp (the Quran and
 * the village Khatam have their own part, after the 3D village), this morning's rates, the weather and the air, and
 * three small ones: holidays, cricket, music and radio. The same sources
 * as before (todayFacts and the Islamic day).
 */
export function Today({
  lang,
  f,
  nowMs,
  notes,
  office,
}: {
  lang: Lang;
  f: TodayFacts;
  nowMs: number;
  notes: Partial<Record<Five, string>>;
  office: OfficeReminder | null;
}) {
  const w = LIVE[lang];
  const iw = ISLAMIC_W[lang];
  const h2 = HOME2[lang];
  const rtl = RTL[lang];
  const say = { lang: HTML_LANG[lang], dir: rtl ? ("rtl" as const) : undefined };
  const now = new Date(nowMs);
  const q = lang === "en" ? "" : `?lang=${lang}`;

  // the Islamic day: the date turns at Maghrib
  const { hijri: hj, note: dayNote } = islamicDayNow(now, f.hijriShift);
  const note = dayNote ? noteWords(lang, dayNote) : null;
  const rm = ramadan(now, f.hijriShift);
  const r = office
    ? { label: iw.office, title: office.title, text: office.text, ref: undefined as string | undefined }
    : (() => {
        const x = reminderNow(now, f.hijriShift);
        return { label: x.tonight ? iw.tonightReminder : iw.reminder, title: x.title[lang], text: x.text[lang], ref: x.ref };
      })();
  const share = `https://wa.me/?text=${encodeURIComponent(reminderShare(r))}`;

  const rates: { k: string; v: string | null; m: number | null }[] = [
    { k: h2.dirham, v: f.dirham, m: f.moves.aed },
    { k: RATES[lang].sar, v: f.riyal, m: f.moves.sar },
    { k: h2.gold, v: f.gold10, m: f.moves.gold10 },
    { k: h2.dollar, v: f.dollar, m: f.moves.usd },
    { k: h2.petrol, v: f.petrol, m: null },
  ];
  const wx = f.weather;
  const dateLine = dateIn(lang, f.date, { year: false });
  const day = (iso: string) => dateIn(lang, iso, { year: false });

  const tileHead = (title: ReactNode, link?: ReactNode) => (
    <div className={s.tileHead}>
      <h3 className={l.mono}>{title}</h3>
      {link}
    </div>
  );

  return (
    <section className={s.section} id="today" data-section="6" data-name={w.sections[2]} data-tone="paper" aria-labelledby="today-h" {...say}>
      <div className={l.wrap}>
        <LabelRow n={6} name={w.sections[2]} status={dateLine} />
        <h2 className={`${s.h2} ${l.rise}`} id="today-h" data-reveal-rise>
          <span>
            <span>{w.sections[2]}</span>
          </span>
        </h2>

        <div className={s.bento}>
          {/* the day */}
          <div className={`${s.tile} ${s.tDay}`} data-reveal>
            <DayLine lang={lang} nowMs={nowMs} jamaat={f.jamaat} notes={notes} />
          </div>

          {/* the Islamic calendar */}
          <div className={`${s.tile} ${s.tCal}`} data-reveal style={{ ["--i" as string]: 1 }}>
            {tileHead(w.calendar)}
            <div className={s.cal}>
              <span className={s.calDay}>{hj.day}</span>
              <span className={s.calMonth}>
                <b>{monthName(lang, hj.month)}</b>
                <span className={s.calAr} lang="ar" dir="rtl">
                  {ARABIC_MONTHS[hj.month - 1]}
                </span>
                <span>{hj.year}</span>
              </span>
            </div>
            {note && (
              <p className={s.calNote}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path d="M15.2 3.4a8.6 8.6 0 1 0 5.4 13.8A7 7 0 0 1 15.2 3.4Z" />
                </svg>
                <span>
                  <b>{note.b}</b>
                  {note.s}
                  {/* every note but "Ramadan in n days" gives a Maghrib, Iftar or Sehri time: whose clock it is */}
                  {dayNote?.kind !== "ramadanIn" && <NamazWhere lang={lang} style={{ marginTop: 4 }} />}
                </span>
              </p>
            )}
            {rm.day ? <span className={s.ramadan}>{w.ramadanNow(rm.day)}</span> : rm.daysToGo ? <span className={s.ramadan}>{w.ramadanIn(rm.daysToGo)}</span> : null}
            <div className={s.reminder}>
              <span className={l.mono}>{r.label}</span>
              <blockquote lang={office ? undefined : HTML_LANG[lang]} dir={office ? "auto" : undefined}>
                <b style={{ fontStyle: "normal", fontFamily: "var(--l-body)", fontWeight: 600, fontSize: 19, display: "block", marginBottom: 6 }}>{r.title}</b>
                <Words text={r.text} />
                {r.ref && <cite>{r.ref}</cite>}
              </blockquote>
              <a className={`${l.btn} ${l.paper}`} href={share} target="_blank" rel="noopener noreferrer">
                <WaIcon size={20} />
                {iw.share}
              </a>
            </div>
          </div>

          {/* this morning's rates */}
          <div className={`${s.tile} ${s.tRates}`} data-reveal style={{ ["--i" as string]: 1 }}>
            {tileHead(
              w.rates,
              <Go className={s.more} href={`/rates${q}`}>
                {w.allRates} <Arrow rtl={rtl} />
              </Go>,
            )}
            <dl className={s.ledger}>
              {rates
                .filter((x) => x.v)
                .map((x) => (
                  <div key={x.k}>
                    <dt>{x.k}</dt>
                    <dd>
                      {x.v}
                      {x.m ? (
                        <span className={`${s.mv} ${x.m > 0 ? s.mvUp : s.mvDown}`}>
                          {x.m > 0 ? "▲" : "▼"} {moveText(x.m)}
                        </span>
                      ) : null}
                    </dd>
                  </div>
                ))}
            </dl>
          </div>

          {/* the weather and the air */}
          <div className={`${s.tile} ${s.tWeather}`} data-reveal style={{ ["--i" as string]: 2 }}>
            {tileHead(
              w.weather,
              <Go className={s.more} href={`/weather${q}`}>
                {w.forecast} <Arrow rtl={rtl} />
              </Go>,
            )}
            {wx ? (
              <>
                <div className={s.wx}>
                  <WeatherIcon sky={wx.now.sky} className={s.wxIcon} />
                  <div>
                    <span className={s.wxT} dir="ltr">
                      {wx.now.temp}°
                    </span>
                    <p className={s.wxSky}>{h2.sky[wx.now.sky]}</p>
                  </div>
                </div>
                {wx.days[0] && (
                  <p className={s.wxSub}>
                    {h2.today} {wx.days[0].max}° / {wx.days[0].min}° · {h2.rain} {wx.days[0].rain}%
                  </p>
                )}
                {wx.now.air && (
                  <Go className={s.aqi} href={`/air${q}`}>
                    <span>
                      <span className={l.mono} style={{ display: "block" }}>
                        AQI
                      </span>
                      <span className={s.aqiLevel}>{AIR[lang].level[wx.now.air.level]}</span>
                    </span>
                    <b dir="ltr">{wx.now.air.aqi}</b>
                  </Go>
                )}
              </>
            ) : (
              <Go className={s.more} href={`/weather${q}`}>
                {w.forecast}
              </Go>
            )}
          </div>

          {/* holidays, cricket, music */}
          <div className={s.smalls}>
            <Go className={s.small} href="/calendar" data-reveal style={{ ["--i" as string]: 1 }}>
              <span className={l.mono}>{w.holidays}</span>
              {f.holiday ? (
                <>
                  <b>{f.holiday.name}</b>
                  <span>{f.holiday.date === f.date ? h2.today : day(f.holiday.date)}</span>
                </>
              ) : (
                <b>{w.noHoliday}</b>
              )}
              {f.bankShut && !f.bankShut.saturday && f.bankShut.date !== f.holiday?.date && (
                <span>
                  {w.banksShut}: {day(f.bankShut.date)}
                </span>
              )}
            </Go>
            <Go className={s.small} href="/cricket" data-reveal style={{ ["--i" as string]: 2 }}>
              <span className={l.mono}>
                {f.cricket?.score ? (
                  <span className={s.liveTag}>
                    <i className={l.liveDot} /> {w.cricket} · {h2.live}
                  </span>
                ) : (
                  w.cricket
                )}
              </span>
              <b>
                <bdi>{f.cricket ? (f.cricket.score ?? f.cricket.teams) : "—"}</bdi>
              </b>
              <span>{f.guessOpen ? h2.guess : f.cricket ? (f.cricket.score ? f.cricket.teams : f.cricket.today ? h2.today : day(f.cricket.date)) : ""}</span>
            </Go>
            <Go className={s.small} href="/music" data-reveal style={{ ["--i" as string]: 3 }}>
              <span className={l.mono}>{w.music}</span>
              <b>{w.musicLine}</b>
              <span>{h2.radioLine}</span>
            </Go>
          </div>
        </div>
      </div>
    </section>
  );
}
