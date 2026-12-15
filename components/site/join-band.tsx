import { Go } from "@/components/site/go";
import { HTML_LANG, RTL, type Lang } from "@/lib/lang";
import { JOIN, type JoinId, type JoinItem } from "@/lib/join";
import { PlaceIcon, type IconName } from "./place-icon";
import { ThingIcon } from "./thing-icon";
import s from "./join-band.module.css";

const ICON: Record<JoinId, { place?: IconName; thing?: "khatam" }> = {
  cricket: { place: "cricket" },
  khatam: { thing: "khatam" },
  chat: { place: "chat" },
  learn: { place: "learn" },
  walk: { place: "walk" },
  card: { place: "card" },
};

export function JoinIcon({ id, size = 22 }: { id: JoinId; size?: number }) {
  const i = ICON[id];
  return i.thing ? <ThingIcon name={i.thing} size={size} /> : <PlaceIcon name={i.place!} size={size} />;
}

/**
 * Papa's "Join in" on the front page: the things Pewe does together, each a
 * square card with its live count and what to do, two across on a phone and
 * three on a wide screen, all in sight, nothing to go looking for.
 */
export function JoinBand({ lang, items }: { lang: Lang; items: JoinItem[] }) {
  const w = JOIN[lang];
  const arrow = RTL[lang] ? "←" : "→";
  return (
    <section id="join" className={s.band} aria-labelledby="join-title" lang={HTML_LANG[lang]} dir={RTL[lang] ? "rtl" : undefined}>
      <h2 id="join-title" className={s.title}>
        {w.title}
      </h2>
      <p className={s.lead}>{w.lead}</p>
      <ul className={s.cards}>
        {items.map((x) => (
          <li key={x.id}>
            <Go className={s.card} href={x.href} style={{ "--edge": x.colour } as React.CSSProperties} data-join={x.id}>
              <span className={s.icon} aria-hidden="true">
                <JoinIcon id={x.id} />
              </span>
              <b className={s.name}>{x.title}</b>
              <span className={s.line}>{x.line}</span>
              <span className={s.go}>
                {x.go} <span aria-hidden="true">{arrow}</span>
              </span>
            </Go>
          </li>
        ))}
      </ul>
    </section>
  );
}
