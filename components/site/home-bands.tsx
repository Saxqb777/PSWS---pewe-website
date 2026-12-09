import { GROUP_COLOUR, NAV_GROUPS, PLACES_NAV, type PlaceKey } from "@/lib/nav";
import { HTML_LANG, RTL, type Lang } from "@/lib/lang";
import { PlaceIcon, type IconName } from "./place-icon";
import { ThingIcon } from "./thing-icon";
import q from "./home-bands.module.css";

const BUSINESS: Record<Lang, string> = { en: "Pewe business", hn: "Pewe ke kaarobaar", hi: "पेवे के कारोबार", mr: "पेवेचे व्यवसाय", ur: "پیوے کے کاروبار" };
const SHOPPING: Record<Lang, string> = { en: "Market rates", hn: "Bazaar bhav", hi: "बाज़ार भाव", mr: "बाजारभाव", ur: "بازار بھاؤ" };
const EVERYTHING: Record<Lang, string> = { en: "Everything on Pewe", hn: "Pewe par sab kuch", hi: "पेवे पर सब कुछ", mr: "पेवेवर सर्व काही", ur: "پیوے پر سب کچھ" };
const QUICK: Record<Lang, string> = { en: "Quick links", hn: "Jaldi khole", hi: "जल्दी खोलें", mr: "पटकन उघडा", ur: "فوری لنک" };

type Item = { href: string; label: string; icon: IconName | "shop" };

/**
 * Papa's band near the top of the front page: the pages people open most,
 * each a square button with its picture, in one row that scrolls sideways
 * on a phone. News, the matches, Pewe's businesses, the market, then the tools.
 */
export function QuickBand({ lang }: { lang: Lang }) {
  const n = (k: PlaceKey) => PLACES_NAV[k].name[lang];
  const items: Item[] = [
    { href: "/news", label: n("news"), icon: "news" },
    { href: "/cricket", label: n("cricket"), icon: "cricket" },
    { href: "/board?f=services", label: BUSINESS[lang], icon: "shop" },
    { href: "/rates", label: SHOPPING[lang], icon: "rates" },
    { href: "/numbers", label: n("numbers"), icon: "numbers" },
    { href: "/zakat", label: n("zakat"), icon: "zakat" },
    { href: "/property", label: n("property"), icon: "property" },
    { href: "/gulf", label: n("gulf"), icon: "gulf" },
    { href: "/walk", label: n("walk"), icon: "walk" },
    { href: "/card", label: n("card"), icon: "card" },
    { href: "/learn", label: n("learn"), icon: "learn" },
    { href: "/calendar", label: n("holidays"), icon: "holidays" },
  ];
  return (
    <nav className={q.band} aria-label={QUICK[lang]} lang={HTML_LANG[lang]} dir={RTL[lang] ? "rtl" : undefined}>
      {items.map((x) => (
        <a key={x.href} href={x.href} className={q.item}>
          <span className={q.icon} aria-hidden="true">
            {x.icon === "shop" ? <ThingIcon name="shop" size={20} /> : <PlaceIcon name={x.icon} size={20} />}
          </span>
          {x.label}
        </a>
      ))}
    </nav>
  );
}

/** The end of the front page: every page, in the four groups and their colours, so nothing on Pewe is more than one tap away. */
export function EverythingOnPewe({ lang }: { lang: Lang }) {
  return (
    <section className={q.all} aria-label={EVERYTHING[lang]} lang={HTML_LANG[lang]} dir={RTL[lang] ? "rtl" : undefined}>
      <h2 className={q.allTitle}>{EVERYTHING[lang]}</h2>
      <div className={q.groups}>
        {NAV_GROUPS.map((g) => (
          <div key={g.id} className={q.group} style={{ "--g": GROUP_COLOUR[g.id] } as React.CSSProperties}>
            <h3 className={q.groupName}>
              <span aria-hidden="true" />
              {g.name[lang]}
            </h3>
            <ul>
              {g.places.map((k) => (
                <li key={k}>
                  <a href={PLACES_NAV[k].href}>
                    <PlaceIcon name={k as IconName} size={18} />
                    {PLACES_NAV[k].name[lang]}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
