import { Go } from "@/components/site/go";
import type { Lang } from "@/lib/lang";
import { PlaceIcon, type IconName } from "./place-icon";
import s from "./see-also.module.css";

const ALSO: Record<Lang, string> = {
  en: "Also useful",
  hn: "Yeh bhi kaam ka",
  hi: "यह भी काम का",
  mr: "हेही उपयोगी",
  ur: "یہ بھی کام کا",
  ar: "مفيد أيضًا",
};

/** A short row of the pages that go with this one: the bus with travel, gold with Zakat, rates with land. */
export function SeeAlso({ lang, items }: { lang: Lang; items: { href: string; label: string; icon: IconName }[] }) {
  return (
    <nav className={s.also} aria-label={ALSO[lang]}>
      <span className={s.head}>{ALSO[lang]}</span>
      {items.map((x) => (
        <Go key={x.href} href={x.href}>
          <PlaceIcon name={x.icon} size={20} />
          {x.label}
          <span className="fwd" aria-hidden="true">→</span>
        </Go>
      ))}
    </nav>
  );
}
