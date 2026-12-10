"use client";

import { useEffect, useState } from "react";
import { BOOK, KONKAN, ON_THE_WAY, STOPS, type Stop, type Way } from "@/lib/i18n/konkan-bus";
import { dateIn, type Lang } from "@/lib/lang";
import { GREETING } from "@/lib/site";
import { showIndian } from "@/lib/board";
import { waLink } from "./contact-links";
import { CallIcon, WaIcon } from "./contact-buttons";
import s from "./travel.module.css";

export interface BusOffice {
  id: number;
  name: string;
  digits: string;
  line: string | null;
}

const iso = (d: Date) => new Date(d.getTime() + 330 * 60000).toISOString().slice(0, 10);

/**
 * Mumbai ⇄ Konkan buses: which way, which stop; then the booking sites'
 * page for that route, and the Konkan bus offices to ring or WhatsApp with
 * the route, the date and the seats already in the message.
 */
export function KonkanBus({ lang, offices }: { lang: Lang; offices: BusOffice[] }) {
  const k = KONKAN[lang];
  const [way, setWay] = useState<Way>("to");
  const [stop, setStop] = useState<Stop>("guhagar");
  const [day, setDay] = useState("");
  const [seats, setSeats] = useState(1);
  useEffect(() => setDay(iso(new Date())), []);

  const [from, to] = way === "to" ? [k.borivali, k.stops[stop]] : [k.stops[stop], k.borivali];
  const onTheWay = ON_THE_WAY.includes(stop);
  const message = day ? `${GREETING}\n\n${k.msg(from, to, dateIn(lang, day, { year: false }), seats)}` : GREETING;

  return (
    <div className={`${s.planner} ${s.konkan}`}>
      <div className={s.way} role="group" aria-label={k.title}>
        <button type="button" aria-pressed={way === "to"} onClick={() => setWay("to")}>
          {k.to}
        </button>
        <button type="button" aria-pressed={way === "back"} onClick={() => setWay("back")}>
          {k.back}
        </button>
      </div>

      <p className={s.ask}>{way === "to" ? k.whereTo : k.whereFrom}</p>
      <div className={s.stops} role="group" aria-label={way === "to" ? k.whereTo : k.whereFrom}>
        {STOPS.map((x) => (
          <button key={x} type="button" aria-pressed={stop === x} onClick={() => setStop(x)}>
            {k.stops[x]}
          </button>
        ))}
      </div>

      <div className={s.route} aria-live="polite">
        <p className={s.routeName}>
          <span>{from}</span>
          <span className={`${s.arrow} fwd`} aria-hidden="true">
            →
          </span>
          <span>{to}</span>
        </p>
        <p className={s.routeFacts}>{k.facts}</p>
        {onTheWay && <p className={s.via}>{way === "to" ? k.via(k.stops[stop]) : k.viaBack(k.stops[stop])}</p>}
        <div className={s.book}>
          {BOOK[way][stop].map((b, i) => (
            <a key={b.href} className={i === 0 ? s.main : s.other} href={b.href} target="_blank" rel="noopener noreferrer">
              {k.find(b.site)} <span aria-hidden="true">↗</span>
            </a>
          ))}
        </div>
        <p className={s.small}>{k.dateThere}</p>
      </div>

      {offices.length > 0 && (
        <div className={s.phone}>
          <p className={s.phoneHead}>{k.phone}</p>
          <p className={s.small}>{k.phoneLine}</p>
          <div className={s.phoneAsk}>
            <label className={s.pick}>
              <span>{k.date}</span>
              <input type="date" value={day} min={iso(new Date())} onChange={(e) => e.target.value && setDay(e.target.value)} />
            </label>
            <label className={s.pick}>
              <span>{k.seats}</span>
              <select value={seats} onChange={(e) => setSeats(Number(e.target.value))}>
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <ul className={s.offices}>
            {offices.map((o) => (
              <li key={o.id}>
                <span className={s.officeName}>
                  <b>{o.name}</b>
                  {o.line && <small>{o.line}</small>}
                </span>
                <a className={s.officeCall} href={`tel:+${o.digits}`} aria-label={`${showIndian(o.digits)}, ${o.name}`}>
                  <CallIcon />
                </a>
                {/^91[6-9]/.test(o.digits) && (
                  <a className={s.officeWa} href={waLink(o.digits, message)} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp ${o.name}`}>
                    <WaIcon />
                  </a>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
