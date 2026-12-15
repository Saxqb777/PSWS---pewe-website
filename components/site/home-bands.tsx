import { Go } from "@/components/site/go";
import { NAV_GROUPS, PLACES_NAV, type PlaceKey } from "@/lib/nav";
import { HTML_LANG, RTL, type Lang } from "@/lib/lang";
import { PlaceIcon, type IconName } from "./place-icon";
import { ThingIcon } from "./thing-icon";
import q from "./home-bands.module.css";

const BUSINESS: Record<Lang, string> = { en: "Pewe business", hn: "Pewe ke kaarobaar", hi: "पेवे के कारोबार", mr: "पेवेचे व्यवसाय", ur: "پیوے کے کاروبار", ar: "أعمال بيوي" };
const SHOPPING: Record<Lang, string> = { en: "Market rates", hn: "Bazaar bhav", hi: "बाज़ार भाव", mr: "बाजारभाव", ur: "بازار بھاؤ", ar: "أسعار السوق" };
const EVERYTHING: Record<Lang, string> = { en: "Every page on Pewe", hn: "Pewe ke saare panne", hi: "पेवे के सभी पन्ने", mr: "पेवेची सर्व पाने", ur: "پیوے کے سب صفحے", ar: "كل صفحات بيوي" };
const WHOLE: Record<Lang, string> = { en: "The whole site, one tap away.", hn: "Poori site, bas ek tap door.", hi: "पूरी साइट, बस एक टैप दूर।", mr: "संपूर्ण साइट, फक्त एका टॅपवर.", ur: "پوری سائٹ، بس ایک ٹیپ دور۔", ar: "الموقع كله، على بُعد لمسة واحدة." };
/** Pages the menu keeps out of its groups, shown here after their nearest neighbour so this list is every page. */
const AFTER: Partial<Record<PlaceKey, PlaceKey>> = { gulf: "world", board: "marriages", news: "social", give: "work" };
const withNeighbours = (places: PlaceKey[]): PlaceKey[] => places.flatMap((k) => [k, ...(AFTER[k] ? [AFTER[k]] : [])]);
const QUICK: Record<Lang, string> = { en: "Quick links", hn: "Jaldi khole", hi: "जल्दी खोलें", mr: "पटकन उघडा", ur: "فوری لنک", ar: "روابط سريعة" };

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
    { href: "/business", label: BUSINESS[lang], icon: "business" },
    { href: "/rates", label: SHOPPING[lang], icon: "rates" },
    { href: "/numbers", label: n("numbers"), icon: "numbers" },
    { href: "/zakat", label: n("zakat"), icon: "zakat" },
    { href: "/property", label: n("property"), icon: "property" },
    { href: "/logistics", label: n("gulf"), icon: "gulf" },
    { href: "/walk", label: n("walk"), icon: "walk" },
    { href: "/card", label: n("card"), icon: "card" },
    { href: "/learn", label: n("learn"), icon: "learn" },
    { href: "/calendar", label: n("holidays"), icon: "holidays" },
  ];
  return (
    <nav className={q.band} aria-label={QUICK[lang]} lang={HTML_LANG[lang]} dir={RTL[lang] ? "rtl" : undefined}>
      {items.map((x) => (
        <Go key={x.href} href={x.href} className={q.item}>
          <span className={q.icon} aria-hidden="true">
            {x.icon === "shop" ? <ThingIcon name="shop" size={20} /> : <PlaceIcon name={x.icon} size={20} />}
          </span>
          {x.label}
        </Go>
      ))}
    </nav>
  );
}

/**
 * The end of the front page (design E v2): every page on Pewe in the menu's
 * groups, each a white card with its name in navy over a fine brass double
 * rule, and every page with its icon. Ask for help is navy and Donate wine,
 * as everywhere. The pages the menu keeps out of its groups (the
 * world clock, marriage dates, social media, village work) sit beside their
 * neighbours, so nothing on Pewe is more than one tap away.
 */
export function EverythingOnPewe({ lang }: { lang: Lang }) {
  return (
    <section id="all" className={q.all} aria-labelledby="all-pages-h" lang={HTML_LANG[lang]} dir={RTL[lang] ? "rtl" : undefined}>
      <h2 className={q.allTitle} id="all-pages-h">
        {EVERYTHING[lang]}
      </h2>
      <p className={q.lede}>{WHOLE[lang]}</p>
      <div className={q.groups}>
        {NAV_GROUPS.map((g) => (
          <div key={g.id} className={q.group}>
            <h3 className={q.groupName}>{g.name[lang]}</h3>
            <ul>
              {withNeighbours(g.places).map((k) => (
                <li key={k}>
                  <Go href={PLACES_NAV[k].href} className={k === "request" ? q.help : k === "give" ? q.give : undefined}>
                    <PlaceIcon name={k as IconName} size={22} />
                    <span className={q.nm}>{PLACES_NAV[k].name[lang]}</span>
                  </Go>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
