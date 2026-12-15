import { Go } from "@/components/site/go";
import { Noto_Nastaliq_Urdu, UnifrakturMaguntia } from "next/font/google";
import { HTML_LANG, RTL, dateIn, type Lang } from "@/lib/lang";
import { HOME } from "@/lib/i18n/home";
import { HOME2 } from "@/lib/i18n/home2";
import { PLACES_NAV } from "@/lib/nav";
import { FACEBOOK_URL } from "@/lib/site";
import { WA_GROUP_URL } from "@/lib/social";
import { SOCIAL } from "@/lib/i18n/social";
import { FACEBOOK } from "@/lib/i18n/facebook";
import { WALK_GROUPS } from "@/lib/i18n/walk-groups";
import { showIndian } from "@/lib/board";
import { inTime } from "@/lib/in-time";
import type { TodayFacts } from "@/lib/erp/today";
import { guhagarNews, type GuhagarNews } from "@/lib/erp/guhagar-news";
import { walkerOfTheMonth } from "@/lib/erp/walk";
import { THREE_HEADS } from "@/components/pewe/content";
import { GN_WORDS, GuhagarNewsList } from "./guhagar-news";
import { PapersBox } from "./papers-box";
import { FacebookBox, FacebookIcon } from "./facebook-box";
import { PlatformIcon } from "./platform-icon";
import { CallIcon, WaIcon } from "./contact-buttons";
import { GREETING, waLink } from "./contact-links";
import { PlaceIcon, type IconName } from "./place-icon";
import fbs from "./facebook.module.css";
import s from "./home-more.module.css";

/*
 * The front page's fuller half, as it was before the redesign: the Quran,
 * Pewe numbers, Pewe news and the chat; the tools; the holidays, cricket and
 * music; Guhagar in the papers and today's newspapers; village work and
 * learning; then the WhatsApp group and Facebook, local transport, the
 * Society in figures and the map. Drawn in the present look.
 */

// the two papers' own feel: an old masthead for the Times of India, Nastaliq for Inquilab
const toiFont = UnifrakturMaguntia({ weight: "400", subsets: ["latin"], display: "swap", preload: false });
const urduFont = Noto_Nastaliq_Urdu({ weight: ["400", "700"], subsets: ["arabic"], display: "swap", preload: false });

const MORE: Record<Lang, { title: string; lead: string }> = {
  en: { title: "More on Pewe today", lead: "The news, the tools and the Society, each a tap away." },
  hn: { title: "Aaj Pewe mein aur", lead: "Khabar, kaam ki cheezein aur Society, sab ek tap par." },
  hi: { title: "आज पेवे में और", lead: "ख़बरें, काम की चीज़ें और सोसाइटी, सब एक टैप पर।" },
  mr: { title: "आज पेवेत आणखी", lead: "बातम्या, उपयोगी साधने आणि सोसायटी, सर्व एका टॅपवर." },
  ur: { title: "آج پیوے میں اور", lead: "خبریں، کام کی چیزیں اور سوسائٹی، سب ایک ٹیپ پر۔" },
  ar: { title: "المزيد عن بيوي اليوم", lead: "الأخبار والأدوات والجمعية، كلها بلمسة واحدة." },
};

const TOOLS: Record<Lang, string> = { en: "Tools", hn: "Tools", hi: "उपयोगी साधन", mr: "उपयोगी साधने", ur: "کارآمد اوزار", ar: "الأدوات" };

const CHAT: Record<Lang, { label: string; value: string; sub: string }> = {
  en: { label: "Pewe chat", value: "Talk with everyone", sub: "Kind words only" },
  hn: { label: "Pewe chat", value: "Sab se baat kariye", sub: "Sirf achhi baatein" },
  hi: { label: "पेवे चैट", value: "सबसे बात कीजिए", sub: "सिर्फ़ अच्छी बातें" },
  mr: { label: "पेवे चॅट", value: "सर्वांशी बोला", sub: "फक्त चांगले शब्द" },
  ur: { label: "پیوے چیٹ", value: "سب سے بات کیجیے", sub: "صرف اچھی باتیں" },
  ar: { label: "دردشة بيوي", value: "تحدّث مع الجميع", sub: "الكلام الطيب فقط" },
};

const WALKER: Record<Lang, string> = {
  en: "Walker of the month",
  hn: "Is mahine sabse zyada chale",
  hi: "इस महीने सबसे ज़्यादा चले",
  mr: "या महिन्यात सर्वाधिक चालले",
  ur: "اس مہینے سب سے زیادہ چلے",
  ar: "أكثر من مشى هذا الشهر",
};

const GoArrow = ({ lang }: { lang: Lang }) => (
  <span className={s.go} aria-hidden="true">
    {RTL[lang] ? "←" : "→"}
  </span>
);

/** One card: what it is, the answer itself, a line under it, and where it leads. */
function Tile({ lang, href, icon, label, value, sub, strong = false }: { lang: Lang; href: string; icon: IconName; label: string; value: string; sub?: string | null; strong?: boolean }) {
  return (
    <Go className={`${s.tile} ${strong ? s.strong : ""}`} href={href}>
      <span className={s.label}>
        <span className={s.icon}>
          <PlaceIcon name={icon} size={18} />
        </span>
        {label}
      </span>
      <span className={s.value}>{value}</span>
      {sub && <span className={s.sub}>{sub}</span>}
      <GoArrow lang={lang} />
    </Go>
  );
}

/** The cards: the Quran, numbers, news and chat; the tools; holidays, cricket, music; the papers; village work and learning. */
export async function HomeTiles({ lang, f }: { lang: Lang; f: TodayFacts }) {
  const t = HOME[lang];
  const t2 = HOME2[lang];
  const [gn, walker] = await Promise.all([inTime(guhagarNews().catch(() => null), 2000, null as GuhagarNews | null), inTime(walkerOfTheMonth(), 2000, null)]);
  const say = { lang: HTML_LANG[lang], dir: RTL[lang] ? ("rtl" as const) : undefined };
  const day = (iso: string) => dateIn(lang, iso, { year: false });
  return (
    <section className={s.part} aria-labelledby="home-more-h">
      <div className={s.wrap} {...say}>
        <h2 className={s.title} id="home-more-h">
          {MORE[lang].title}
        </h2>
        <p className={s.lead}>{MORE[lang].lead}</p>

        <div className={s.four}>
          <Tile lang={lang} href="/quran" icon="quran" label={t2.quran} value={t2.quranLine} />
          <Tile lang={lang} href="/numbers" icon="numbers" label={t.tiles.numbers} value={t.callOrWa} sub={t.numbersLine} strong />
          <Tile lang={lang} href="/news" icon="news" label={t.tiles.news} value={f.news ?? t.newsNone} />
          <Tile lang={lang} href="/chat" icon="chat" label={CHAT[lang].label} value={CHAT[lang].value} sub={CHAT[lang].sub} />
        </div>

        {/* the tools: Zakat, land, the Gulf and world time, a walk, the business card, learning */}
        <nav className={`${s.tile} ${s.tools}`} aria-label={TOOLS[lang]}>
          <span className={s.label}>
            <span className={s.icon}>
              <PlaceIcon name="property" size={18} />
            </span>
            {TOOLS[lang]}
          </span>
          <span className={s.toolRow}>
            {(["zakat", "property", "gulf", "walk", "card", "learn"] as const).map((k) => (
              <Go key={k} href={PLACES_NAV[k].href}>
                <PlaceIcon name={k} size={20} />
                {PLACES_NAV[k].name[lang]}
              </Go>
            ))}
          </span>
          {walker && (
            <Go className={s.walker} href="/walk#together">
              <span>{WALKER[lang]}</span>
              <b>{walker.name}</b>
              <span className={s.sub}>
                {walker.steps.toLocaleString("en-IN")} {WALK_GROUPS[lang].steps}
              </span>
            </Go>
          )}
        </nav>

        <div className={s.three}>
          <Go className={`${s.tile} ${s.holidays}`} href="/calendar">
            <span className={s.label}>
              <span className={s.icon}>
                <PlaceIcon name="holidays" size={18} />
              </span>
              {t2.holidays}
            </span>
            <span className={s.rows}>
              {f.bankShut && (
                <span>
                  <small>{t2.bankShut}</small>
                  <b>{f.bankShut.date === f.date ? t.today : day(f.bankShut.date)}</b>
                  <em>{f.bankShut.saturday ? `${f.bankShut.name}: ${t2.bankOnly}` : f.bankShut.name}</em>
                </span>
              )}
              {f.holiday && (
                <span>
                  <small>{t2.publicHoliday}</small>
                  <b>{f.holiday.date === f.date ? t.today : day(f.holiday.date)}</b>
                  <em>{f.holiday.name}</em>
                </span>
              )}
              {f.festival && (
                <span>
                  <small>{t2.festival}</small>
                  <b>{f.festival.date === f.date ? t.today : day(f.festival.date)}</b>
                  <em>{lang === "mr" || lang === "hi" ? f.festival.mr : f.festival.en}</em>
                </span>
              )}
            </span>
            <GoArrow lang={lang} />
          </Go>
          <Tile
            lang={lang}
            href="/cricket"
            icon="cricket"
            label={f.cricket?.score ? `${t.tiles.cricket} · ${t2.live}` : t.tiles.cricket}
            value={f.cricket ? (f.cricket.score ?? f.cricket.teams) : t.cricketNone}
            sub={f.guessOpen ? t2.guess : f.cricket ? (f.cricket.score ? f.cricket.teams : f.cricket.today ? t.today : day(f.cricket.date)) : null}
          />
          <Tile lang={lang} href="/music" icon="music" label={t2.music} value={t2.musicLine} sub={t2.radioLine} />
        </div>

        <div className={`${s.tile} ${s.guhagar}`}>
          <Go className={s.label} href="/news#guhagar">
            <span className={s.icon}>
              <PlaceIcon name="news" size={18} />
            </span>
            {GN_WORDS[lang].title}
          </Go>
          <GuhagarNewsList news={gn} lang={lang} max={3} />
        </div>

        <div className={s.papers}>
          <PapersBox toi={f.papers.toi} inquilab={f.papers.inquilab} kokan={f.papers.kokan} words={t2.papers} toiFont={toiFont.className} urduFont={urduFont.className} />
        </div>

        <div className={s.two}>
          <Tile lang={lang} href="/board/send?kind=work" icon="work" label={t2.work} value={t2.workLine} />
          <Tile lang={lang} href="/learn" icon="learn" label={t2.learn} value={t2.learnLine} />
        </div>
      </div>
    </section>
  );
}

/** The Society's own corner: the WhatsApp group and Facebook, local transport, the Society in figures, and Pewe on the map. */
export function HomeSociety({ lang, f }: { lang: Lang; f: TodayFacts }) {
  const t = HOME[lang];
  const t2 = HOME2[lang];
  const say = { lang: HTML_LANG[lang], dir: RTL[lang] ? ("rtl" as const) : undefined };
  return (
    <>
      <section id="facebook" className={s.part}>
        <div className={`${s.wrap} ${fbs.grid}`} {...say}>
          <div>
            {/* the PSWS WhatsApp group first, where most of Pewe already is; then Facebook */}
            <div className={fbs.wa}>
              <b>
                <PlatformIcon platform="whatsapp" size={20} /> {SOCIAL[lang].waTitle}
              </b>
              <p>{SOCIAL[lang].waNote}</p>
              <a className={fbs.waJoin} href={WA_GROUP_URL} target="_blank" rel="noopener noreferrer">
                {SOCIAL[lang].waJoin} <span aria-hidden="true">↗</span>
              </a>
            </div>
            <h2 className={`${s.title} ${fbs.title}`}>
              <FacebookIcon size={30} />
              {FACEBOOK[lang].title}
            </h2>
            {/* Facebook's box already shows the bio in English */}
            {lang !== "en" && <p className={fbs.bio}>{FACEBOOK[lang].bio}</p>}
            <p className={fbs.line}>{FACEBOOK[lang].line}</p>
            <div className={fbs.buttons}>
              <a className={fbs.follow} href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer">
                <FacebookIcon /> {FACEBOOK[lang].follow} <span aria-hidden="true">↗</span>
              </a>
              <a className={fbs.photos} href={`${FACEBOOK_URL}/photos`} target="_blank" rel="noopener noreferrer">
                {FACEBOOK[lang].photos} <span aria-hidden="true">↗</span>
              </a>
            </div>
            <Go className={fbs.more} href="/social">
              {SOCIAL[lang].allSocial} <span className="fwd">→</span>
            </Go>
          </div>
          <FacebookBox lang={lang} />
        </div>
      </section>

      {f.transport.length > 0 && (
        <section className={s.part}>
          <div className={s.wrap} {...say}>
            <h2 className={s.title}>{t2.transport}</h2>
            <p className={s.lead}>{t2.transportLine}</p>
            <ul className={s.transport}>
              {f.transport.map((x) => (
                <li key={x.id}>
                  <span>
                    <b>{x.title}</b>
                    <small className="ltr">{showIndian(x.contact)}</small>
                  </span>
                  <a className={s.call} href={`tel:+${x.contact}`}>
                    <CallIcon />
                    {t2.call}
                  </a>
                  <a className={s.wa} href={waLink(x.contact!, `${GREETING}\n\n${x.field === "rto" ? "I need help with driving school or RTO work." : "I need a vehicle."}`)} target="_blank" rel="noopener noreferrer">
                    <WaIcon />
                    {t2.wa}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className={s.part}>
        <div className={s.wrap} {...say}>
          <h2 className={s.title}>{t.about}</h2>
          <p className={s.lead}>{t.aboutLine}</p>
          <ul className={s.figures}>
            {THREE_HEADS.map((x) => (
              <li key={x.key}>
                <b>{x.figure}</b>
                <span>{x.title}</span>
              </li>
            ))}
          </ul>
          <p className={s.links}>
            {(["about", "history", "works", "accounts", "members", "village"] as const).map((k) => (
              <Go key={k} href={PLACES_NAV[k].href}>
                {PLACES_NAV[k].name[lang]} <span className="fwd">→</span>
              </Go>
            ))}
          </p>
        </div>
      </section>

      <section className={s.part}>
        <div className={s.wrap} {...say}>
          <h2 className={s.title}>{t2.map}</h2>
          <div className={s.map}>
            <iframe title={t2.map} src="https://www.google.com/maps?q=17.559,73.2427&z=14&output=embed" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          </div>
          <a className={s.mapBtn} href="https://www.google.com/maps/search/?api=1&query=17.559,73.2427" target="_blank" rel="noopener noreferrer">
            {t2.openMap} <span aria-hidden="true">↗</span>
          </a>
        </div>
      </section>
    </>
  );
}
