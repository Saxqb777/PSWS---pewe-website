import { Go } from "@/components/site/go";
import { HISTORY } from "@/lib/i18n/history";
import { PLACES_NAV } from "@/lib/nav";
import { RTL, type Lang } from "@/lib/lang";
import { dayNumberIST } from "@/lib/namaz";
import { PlaceIcon } from "./place-icon";
import s from "./did-you-know.module.css";

/** One fact from Pewe's history a day, leading to the History page. */
export function DidYouKnow({ lang }: { lang: Lang }) {
  const d = HISTORY[lang].didYouKnow;
  const fact = d.facts[dayNumberIST(new Date()) % d.facts.length];
  return (
    <section className={s.band} aria-label={d.label}>
      <Go className={s.card} href="/history">
        <span className={s.icon} aria-hidden="true">
          <PlaceIcon name="history" size={26} />
        </span>
        <span className={s.body}>
          <span className={s.label}>{d.label}</span>
          <span className={s.fact}>{fact}</span>
          <span className={s.go}>
            {PLACES_NAV.history.name[lang]} <span aria-hidden="true">{RTL[lang] ? "←" : "→"}</span>
          </span>
        </span>
      </Go>
    </section>
  );
}
