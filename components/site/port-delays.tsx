import { dateIn, type Lang } from "@/lib/lang";
import { PORT_DELAYS } from "@/lib/i18n/port-delays";
import type { PortDelays } from "@/lib/erp/sea-lanes";
import { INDIA_PORTS, type IndiaDelay, type IndiaPort } from "@/lib/erp/shipping-check";
import s from "./gulf.module.css";
import d from "./port-delays.module.css";

/**
 * Port and berthing delays, on Gulf & Shipping (/gulf#ports): the Gulf's container
 * ports with ships waiting, longest waits first, each with the wait now against the
 * usual one; the ports with no queue on one line; then Nhava Sheva and Mundra from
 * the weekly check, when it found a recent figure. Port names stay in English.
 */
export function PortDelaysPart({
  lang,
  ports,
  india,
  first = false,
}: {
  lang: Lang;
  ports: PortDelays | null;
  india: Record<IndiaPort, IndiaDelay> | null;
  /** nothing above it in the section: no rule on top */
  first?: boolean;
}) {
  const t = PORT_DELAYS[lang];
  const queued = ports?.ports.filter((p) => p.status !== "clear") ?? [];
  const clear = ports?.ports.filter((p) => p.status === "clear") ?? [];
  // a port shows with its days when the report gave a number, or with the report's line alone
  const indiaRows = india ? INDIA_PORTS.filter((p) => india[p].days != null || !!india[p].line) : [];
  if (!ports && !indiaRows.length) return null;
  const time = (iso: string) => new Date(iso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
  return (
    <div id="ports" className={`${d.part} ${first ? d.first : ""}`}>
      <h2 className={`${s.h2} ${d.title}`}>{t.title}</h2>
      <p className={s.small}>{t.line}</p>

      {queued.length > 0 && (
        <ul className={d.list}>
          {queued.map((p) => (
            <li key={p.slug} className={p.status === "long" ? d.long : d.some}>
              <div className={d.head}>
                <b lang="en" dir="ltr">
                  {p.name}
                  {p.country && <small>{p.country}</small>}
                </b>
                <span className={d.pill}>{t.status[p.status]}</span>
              </div>
              <dl className={d.nums}>
                <div>
                  <dt>{t.cols.waiting}</dt>
                  <dd dir="ltr">{p.waiting}</dd>
                </div>
                <div>
                  <dt>{t.cols.now}</dt>
                  <dd>{p.waitHours != null ? t.wait(p.waitHours) : "–"}</dd>
                </div>
                <div>
                  <dt>{t.cols.usual}</dt>
                  <dd>{p.usualHours != null ? t.wait(p.usualHours) : "–"}</dd>
                </div>
              </dl>
              {p.callsPct != null && <p className={d.calls}>{t.calls(p.callsPct)}</p>}
            </li>
          ))}
        </ul>
      )}

      {clear.length > 0 && (
        <p className={d.clear}>
          <b>{t.clear}</b>{" "}
          <span lang="en" dir="ltr">
            {clear.map((p) => p.name).join(", ")}
          </span>
        </p>
      )}

      {ports && (
        <p className={s.small}>
          {t.updated(time(ports.at))} {ports.callsOn && queued.some((p) => p.callsPct != null) ? t.callsOn(dateIn(lang, ports.callsOn)) : ""}
          <br />
          {t.from}
        </p>
      )}

      {india && indiaRows.length > 0 && (
        <div className={d.india}>
          <h3 className={d.h3}>{t.india}</h3>
          <ul className={d.indiaList}>
            {indiaRows.map((p) => (
              <li key={p}>
                <b lang="en" dir="ltr">
                  {t.indiaPort[p]}
                </b>
                <span>
                  {[india[p].days != null ? t.indiaDays(india[p].days as number, india[p].max) : null, india[p].on ? t.indiaOn(dateIn(lang, india[p].on as string)) : null]
                    .filter(Boolean)
                    .join(" · ")}
                </span>
                {india[p].line && (
                  <small lang="en" dir="ltr">
                    {india[p].line}
                  </small>
                )}
              </li>
            ))}
          </ul>
          <p className={s.small}>{t.indiaLine}</p>
        </div>
      )}
    </div>
  );
}
