import type { Metadata, Viewport } from "next";
import { canSeePreview } from "@/lib/front-gate";
import { Holding } from "@/components/pewe/holding";
import { todayFacts } from "@/lib/erp/today";
import { officeContacts } from "@/lib/erp/contacts";
import { EMERGENCY, SOCIETY } from "@/lib/site";
import { NAV_GROUPS, PLACES_NAV } from "@/lib/nav";
import { HOME2 } from "@/lib/i18n/home2";
import { BOARD_FORM } from "@/lib/i18n/board-form";
import { deathWords } from "@/lib/board";
import { deathOnBoard } from "@/components/site/flash-strip";
import { fieldText } from "@/components/site/board-post";
import { GREETING, waLink } from "@/components/site/contact-links";
import { FindBox } from "@/components/site/find-box";
import { minutesNowIST, minutesOf, namazTimes, todaysFive } from "@/lib/namaz";
import { Stage, type Chapter } from "@/components/look/stage";
import { LookNav } from "@/components/look/nav";
import s from "@/components/look/look.module.css";

/** The new look, as a preview only: not linked from anywhere, kept out of search engines. */
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: { absolute: "Pewe · new look (preview)" }, robots: { index: false, follow: false } };
export const viewport: Viewport = { themeColor: "#f6f1e6", width: "device-width", initialScale: 1, viewportFit: "cover" };

const t = HOME2.en;
const kinds = BOARD_FORM.en.kinds;

/** up or down since yesterday, as a small tag */
function Move({ v }: { v: number | null }) {
  if (v == null || v === 0) return null;
  const n = Math.abs(v);
  const txt = `₹${n >= 100 ? Math.round(n).toLocaleString("en-IN") : n.toFixed(2)}`;
  return (
    <span className={`${s.moveTag} ${v > 0 ? s.up : s.down}`}>
      <span aria-hidden="true">{v > 0 ? "▲" : "▼"}</span> {txt}
      <span style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>{v > 0 ? " up since yesterday" : " down since yesterday"}</span>
    </span>
  );
}
const rupee = (x: string | null) => (x ? x.replace(/^₹\s?/, "₹") : null);

export default async function NewLook() {
  if (!(await canSeePreview())) return <Holding />;
  const f = await todayFacts();
  const minute = minutesNowIST();
  const five = todaysFive(namazTimes(), f.jamaat);
  const next = five.find((x) => minutesOf(x.at) > minute) ?? five[0];
  const day = new Date(`${f.date}T00:00:00Z`);
  const dateLine = day.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  const w = f.weather;
  const bus = f.buses[0];

  // one list of rates, the same names and order everywhere
  const rates = [
    { k: t.dirham, v: f.dirham, m: f.moves.aed },
    { k: "1 Saudi riyal", v: f.riyal, m: f.moves.sar },
    { k: t.dollar, v: f.dollar, m: f.moves.usd },
    { k: t.gold, v: f.gold10, m: f.moves.gold10 },
    { k: t.petrol, v: f.petrol, m: null },
    { k: t.diesel, v: f.diesel, m: null },
    { k: t.cng, v: f.cng, m: null },
    { k: t.lpg, v: f.lpg, m: null },
    { k: t.onion, v: f.onion, m: null },
    { k: t.tomato, v: f.tomato, m: null },
  ].filter((r) => r.v);

  const chapters: Chapter[] = [
    {
      place: "home",
      label: "Today",
      card: (
        <>
          <p className={s.cardTag}>Next namaz</p>
          <p className={s.big}>
            {next.name} {next.at}
            {next.jamaat && <small>jamaat</small>}
          </p>
          <ul className={s.row}>
            {five.map((x) => (
              <li key={x.name} className={x.name === next.name ? s.on : undefined}>
                {x.name}
                <b>{x.at.replace(/\s?[ap]m$/i, "")}</b>
              </li>
            ))}
          </ul>
          <div className={s.btns}>
            <a className={s.btn} href="/namaz">
              All namaz times
            </a>
          </div>
        </>
      ),
    },
    {
      place: "fields",
      label: "Weather",
      card: w ? (
        <>
          <p className={s.cardTag}>Weather in Pewe</p>
          <p className={s.big}>
            {Math.round(w.now.temp)}°<small>{t.sky[w.now.sky]}</small>
          </p>
          <p className={s.cardP}>
            {w.days[0] && `Today ${w.days[0].max}° / ${w.days[0].min}° · rain ${w.days[0].rain}%`}
            {w.now.air && ` · air ${w.now.air.aqi}`}
          </p>
          <div className={s.btns}>
            <a className={s.btn} href="/weather">
              Next days
            </a>
            <a className={s.btnGhost} href="/air">
              Air
            </a>
          </div>
        </>
      ) : (
        <>
          <p className={s.cardTag}>Weather in Pewe</p>
          <h3 className={s.cardH}>The forecast for the next days</h3>
          <a className={s.btn} href="/weather">
            Open the weather
          </a>
        </>
      ),
    },
    {
      place: "busstop",
      label: "Bus",
      card: (
        <>
          <p className={s.cardTag}>Next ST bus from Pewe</p>
          {bus && (
            <p className={s.big}>
              {bus.time}
              <small>
                to {bus.to}
                {bus.tomorrow ? " · tomorrow" : ""}
              </small>
            </p>
          )}
          <ul className={s.row}>
            {f.buses.slice(1).map((b, i) => (
              <li key={i}>
                {b.to}
                <b>{b.time}</b>
              </li>
            ))}
          </ul>
          <a className={s.btn} href="/bus">
            Bus, train and flight
          </a>
        </>
      ),
    },
    {
      place: "world",
      label: "Gulf",
      card: (
        <>
          <p className={s.cardTag}>Pewe and the Gulf · rates this morning</p>
          {f.dirham && (
            <p className={s.big}>
              {rupee(f.dirham)}
              <small>
                {t.dirham} <Move v={f.moves.aed} />
              </small>
            </p>
          )}
          <ul className={s.row}>
            {f.riyal && (
              <li>
                Riyal<b>{rupee(f.riyal)}</b>
              </li>
            )}
            {f.gold10 && (
              <li>
                Gold 10 g<b>{rupee(f.gold10)}</b>
              </li>
            )}
          </ul>
          <a className={s.btn} href="/rates">
            All rates
          </a>
        </>
      ),
    },
    {
      place: "building",
      label: "The Society",
      card: (
        <>
          <p className={s.cardTag}>{SOCIETY.name}</p>
          <h3 className={s.cardH}>Water, roads, Zakat and help for families, since 2016.</h3>
          <p className={s.cardP}>The public trust of Village Pewe. Every rupee is in the Society&apos;s books.</p>
          <div className={s.btns}>
            <a className={`${s.btn} ${s.btnRed}`} href="/give">
              Donate
            </a>
            <a className={s.btnGhost} href="/request">
              Ask for help
            </a>
          </div>
        </>
      ),
    },
  ];

  const words = ["Namaz", "Rates", "Bus", "Board", "News", "Zakat", "Jobs", "Cricket", "Weather"];
  const marquee = (
    <>
      {words.map((x) => (
        <span key={x}>
          {x}
          <i>✱</i>
        </span>
      ))}
    </>
  );
  const papers = [
    { name: "Kokan", items: f.papers.kokan },
    { name: "Times of India", items: f.papers.toi },
    { name: "Inquilab", items: f.papers.inquilab },
  ].filter((p) => p.items.length);

  return (
    <div className={s.look}>
      <LookNav />
      <main>
        {/* the thesis: Pewe, every day, with the answers right there */}
        <section className={s.hero}>
          <div className={`${s.wrap} ${s.heroGrid}`}>
            <div>
              <p className={s.eyebrow}>
                <span>{dateLine}</span>
                <i>{f.hijri}</i>
                <span>Pewe · Guhagar</span>
              </p>
              <h1 className={s.h1}>
                Our village, <em>every day.</em>
              </h1>
              <p className={s.lede}>Namaz, rates, buses, the board and the news of Pewe, in one place.</p>
              <div className={s.ask}>
                <FindBox lang="en" />
              </div>
            </div>
            <ul className={s.now}>
              <li>
                <a href="/namaz">
                  <span className={s.k}>
                    Next namaz<small>{next.jamaat ? "jamaat" : "starts"}</small>
                  </span>
                  <span className={s.v}>
                    {next.name} {next.at}
                  </span>
                </a>
              </li>
              {f.dirham && (
                <li>
                  <a href="/rates">
                    <span className={s.k}>
                      {t.dirham}
                      <small>
                        this morning <Move v={f.moves.aed} />
                      </small>
                    </span>
                    <span className={s.v}>{rupee(f.dirham)}</span>
                  </a>
                </li>
              )}
              {bus && (
                <li>
                  <a href="/bus">
                    <span className={s.k}>
                      Next bus<small>to {bus.to}</small>
                    </span>
                    <span className={s.v}>{bus.time}</span>
                  </a>
                </li>
              )}
              {w && (
                <li>
                  <a href="/weather">
                    <span className={s.k}>
                      Weather<small>{t.sky[w.now.sky]}</small>
                    </span>
                    <span className={s.v}>{Math.round(w.now.temp)}°</span>
                  </a>
                </li>
              )}
            </ul>
          </div>
          <div className={s.wrap}>
            <p className={s.hint}>
              <span aria-hidden="true">↓</span>Scroll · see Pewe from above
            </p>
          </div>
        </section>

        {/* Pewe from above: the village stays put, the chapters change in its place */}
        <Stage chapters={chapters} />

        <div className={s.marquee} aria-hidden="true">
          <div className={s.marqueeTrack}>
            {marquee}
            {marquee}
          </div>
        </div>

        {/* the five namaz, big */}
        <section className={s.part}>
          <div className={`${s.wrap} ${s.twoCol}`}>
            <div>
              <div className={s.partHead}>
                <div>
                  <span className={s.idx}>(01) Every day</span>
                  <h2 className={s.h2}>
                    Namaz <em>today</em>
                  </h2>
                </div>
                <a className={s.all} href="/namaz">
                  All →
                </a>
              </div>
              <ul className={s.five}>
                {five.map((x) => (
                  <li key={x.name} className={x.name === next.name ? s.next : undefined}>
                    <span className={s.n}>
                      {x.name}
                      <small>{x.name === next.name ? "Next" : x.jamaat ? "Jamaat" : "Starts"}</small>
                    </span>
                    <span className={s.t}>{x.at}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <div className={s.partHead}>
                <div>
                  <span className={s.idx}>(02) Around Pewe</span>
                  <h2 className={s.h2}>Today</h2>
                </div>
              </div>
              <div className={s.tiles}>
                {w && (
                  <a className={s.tile} href="/weather">
                    <span className={s.k}>Weather</span>
                    <span className={s.v}>{Math.round(w.now.temp)}°</span>
                    <span className={s.s}>
                      {t.sky[w.now.sky]}
                      {w.days[0] && ` · rain ${w.days[0].rain}%`}
                    </span>
                  </a>
                )}
                {w?.now.air && (
                  <a className={s.tile} href="/air">
                    <span className={s.k}>Air</span>
                    <span className={s.v}>{w.now.air.aqi}</span>
                    <span className={s.s}>{w.now.air.level}</span>
                  </a>
                )}
                {bus && (
                  <a className={`${s.tile} ${s.tileWide}`} href="/bus">
                    <span className={s.k}>ST bus</span>
                    <span className={s.v}>{bus.time}</span>
                    <span className={s.s}>
                      to {bus.to}
                      {f.buses[1] && ` · then ${f.buses[1].time} to ${f.buses[1].to}`}
                    </span>
                  </a>
                )}
                {f.bankShut && (
                  <a className={s.tile} href="/calendar">
                    <span className={s.k}>Banks shut</span>
                    <span className={s.v}>{new Date(`${f.bankShut.date}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" })}</span>
                    <span className={s.s}>{f.bankShut.saturday ? "Bank Saturday" : f.bankShut.name}</span>
                  </a>
                )}
                {f.cricket && (
                  <a className={s.tile} href="/cricket">
                    <span className={s.k}>Cricket</span>
                    <span className={s.s} style={{ fontSize: 17, fontWeight: 600, color: "var(--lk-ink)" }}>
                      {f.cricket.teams}
                    </span>
                    <span className={s.s}>{f.cricket.score ?? (f.cricket.today ? "Today" : f.cricket.date)}</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* the rates: one list */}
        <section className={`${s.part} ${s.sand}`}>
          <div className={s.wrap}>
            <div className={s.partHead}>
              <div>
                <span className={s.idx}>(03) This morning</span>
                <h2 className={s.h2}>
                  Today&apos;s <em>rates</em>
                </h2>
              </div>
              <a className={s.all} href="/rates">
                All rates →
              </a>
            </div>
            <ul className={s.rates}>
              {rates.map((r) => (
                <li key={r.k}>
                  <span className={s.k}>{r.k}</span>
                  <span className={s.v}>
                    {rupee(r.v)}
                    <Move v={r.m} />
                  </span>
                </li>
              ))}
            </ul>
            <p className={s.note}>In rupees. The arrow shows the move since yesterday.</p>
          </div>
        </section>

        {/* the notice board */}
        <section className={s.part}>
          <div className={s.wrap}>
            <div className={s.partHead}>
              <div>
                <span className={s.idx}>(04) {f.boardUp} up now</span>
                <h2 className={s.h2}>
                  On the <em>board</em>
                </h2>
              </div>
              <a className={s.all} href="/board">
                Board →
              </a>
            </div>
            {f.boardNow.length ? (
              <ul className={s.posts}>
                {f.boardNow.map((x) =>
                  x.kind === "death" ? (
                    <li key={x.id} className={`${s.post} ${s.death}`}>
                      <a className={s.pl} href={`/board#post-${x.id}`}>
                        <span className={s.kind}>{kinds[x.kind]}</span>
                        <b>{deathOnBoard("en", deathWords(x.words))}</b>
                      </a>
                    </li>
                  ) : (
                    <li key={x.id} className={s.post}>
                      <a className={s.pl} href={`/board#post-${x.id}`}>
                        <span className={s.kind}>{kinds[x.kind]}</span>
                        <b>{x.title}</b>
                        {fieldText(x, "en") && <span className={s.line}>{fieldText(x, "en")}</span>}
                      </a>
                      {x.contact && (
                        <div className={s.btns}>
                          <a className={s.btn} href={`tel:+${x.contact}`}>
                            Call
                          </a>
                          {/^91[6-9]/.test(x.contact) && (
                            <a className={s.btnGhost} href={waLink(x.contact, `${GREETING}\n\nI saw this on the Pewe board: ${x.title}`)} target="_blank" rel="noopener noreferrer">
                              WhatsApp
                            </a>
                          )}
                        </div>
                      )}
                    </li>
                  ),
                )}
              </ul>
            ) : (
              <p className={s.note}>Nothing on the board right now.</p>
            )}
            <div className={s.btns} style={{ marginTop: 16 }}>
              <a className={s.btn} href="/board/send">
                Put something up
              </a>
              <a className={s.btnGhost} href="/board/marriages">
                Marriage dates
              </a>
            </div>
          </div>
        </section>

        {/* the news */}
        {papers.length > 0 && (
          <section className={s.part}>
            <div className={s.wrap}>
              <div className={s.partHead}>
                <div>
                  <span className={s.idx}>(05) The papers</span>
                  <h2 className={s.h2}>
                    <em>News</em> today
                  </h2>
                </div>
                <a className={s.all} href="/news">
                  News →
                </a>
              </div>
              <div className={s.papers}>
                {papers.map((p) => (
                  <div key={p.name} className={s.paper}>
                    <h3>{p.name}</h3>
                    <ul>
                      {p.items.slice(0, 3).map((h) => (
                        <li key={h.url}>
                          <a href={h.url} target="_blank" rel="noopener noreferrer">
                            {h.title}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* every page, as one big index */}
        <section className={`${s.part} ${s.sand}`}>
          <div className={s.wrap}>
            <div className={s.partHead}>
              <div>
                <span className={s.idx}>(06) All of it</span>
                <h2 className={s.h2}>
                  Everything on <em>Pewe</em>
                </h2>
              </div>
            </div>
            <div className={s.groups}>
              {NAV_GROUPS.map((g) => (
                <div key={g.id} className={s.group}>
                  <h3>{g.name.en}</h3>
                  <ul>
                    {g.places.map((k) => {
                      const p: { href: string; name: { en: string }; line?: string } = PLACES_NAV[k];
                      return (
                        <li key={k}>
                          <a href={p.href}>
                            <b>{p.name.en}</b>
                            {p.line && <span>{p.line}</span>}
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className={s.foot}>
        <div className={`${s.wrap} ${s.footGrid}`}>
          <div>
            <h3>Emergency</h3>
            <div className={s.sos}>
              {EMERGENCY.map((e) => (
                <a key={e.number} href={`tel:${e.number}`}>
                  {e.name} <b>{e.number}</b>
                </a>
              ))}
            </div>
          </div>
          <div>
            <h3>PSWS office</h3>
            <ul>
              {officeContacts().map((c) => (
                <li key={c.tel}>
                  <a href={c.tel}>{c.shown}</a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3>{SOCIETY.name}</h3>
            <p>
              Pewe, Taluka Guhagar, District Ratnagiri
              <br />
              Public Trust Reg. {SOCIETY.registrationNo}
            </p>
          </div>
        </div>
        <p className={s.word} aria-hidden="true">
          PEWE
        </p>
      </footer>
    </div>
  );
}
