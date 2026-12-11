import type { Metadata } from "next";
import { livePosts } from "@/lib/erp/board";
import { officeContacts } from "@/lib/erp/contacts";
import { HTML_LANG, RTL, type Lang } from "@/lib/lang";
import { pageLang } from "@/lib/lang-server";
import { AREAS, AREA_NAME, areaOf } from "@/lib/business-area";
import { isLeadBusiness } from "@/lib/business-first";
import { BUSINESS_PART } from "@/lib/i18n/live-more";
import { PostCard } from "@/components/site/board-post";
import { PageHead } from "@/components/site/page-head";
import { ThingIcon } from "@/components/site/thing-icon";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";
import b from "@/components/site/board.module.css";
import dl from "@/components/site/daily.module.css";
import s from "@/components/site/business.module.css";

export const dynamic = "force-dynamic";

const W: Record<Lang, { eyebrow: string; title: string; em: string; line: string; put: string; none: string; guide: string; how: string }> = {
  en: { eyebrow: "Pewe business", title: "Businesses of", em: "Pewe people", line: "Shops, services and trades run by people from Pewe, wherever they are. Call or WhatsApp them straight from here.", put: "Put up your business", none: "None here yet.", how: "How to use this page", guide: "Each block is a place. Tap Call or WhatsApp on a business. To add yours, tap Put up your business; a committee member checks it first." },
  hn: { eyebrow: "Pewe ke kaarobaar", title: "Pewe walon ke", em: "kaarobaar", line: "Pewe ke logon ki dukaanein, sevaayein aur kaam, jahan bhi hon. Yahin se call ya WhatsApp kijiye.", put: "Apna kaarobaar daaliye", none: "Abhi yahan koi nahin.", how: "Yeh page kaise chalayein", guide: "Har block ek jagah hai. Kaarobaar par Call ya WhatsApp dabaiye. Apna daalne ke liye 'Apna kaarobaar daaliye' dabaiye; committee pehle dekhegi." },
  hi: { eyebrow: "पेवे के कारोबार", title: "पेवे वालों के", em: "कारोबार", line: "पेवे के लोगों की दुकानें, सेवाएँ और काम, जहाँ भी हों। यहीं से कॉल या व्हाट्सऐप कीजिए।", put: "अपना कारोबार डालिए", none: "अभी यहाँ कोई नहीं।", how: "यह पन्ना कैसे चलाएँ", guide: "हर ब्लॉक एक जगह है। कारोबार पर कॉल या व्हाट्सऐप दबाइए। अपना डालने के लिए 'अपना कारोबार डालिए' दबाइए; कमेटी पहले देखेगी।" },
  mr: { eyebrow: "पेवेचे व्यवसाय", title: "पेवेकरांचे", em: "व्यवसाय", line: "पेवेच्या लोकांची दुकाने, सेवा व धंदे, ते कुठेही असोत. इथूनच कॉल किंवा व्हॉट्सॲप करा.", put: "तुमचा व्यवसाय टाका", none: "इथे अजून कोणी नाही.", how: "हे पान कसे वापरावे", guide: "प्रत्येक ब्लॉक एक ठिकाण आहे. व्यवसायावर कॉल किंवा व्हॉट्सॲप दाबा. तुमचा टाकण्यासाठी 'तुमचा व्यवसाय टाका' दाबा; समिती आधी पाहील." },
  ur: { eyebrow: "پیوے کے کاروبار", title: "پیوے والوں کے", em: "کاروبار", line: "پیوے کے لوگوں کی دکانیں، خدمات اور کام، جہاں بھی ہوں۔ یہیں سے کال یا واٹس ایپ کیجیے۔", put: "اپنا کاروبار ڈالیے", none: "ابھی یہاں کوئی نہیں۔", how: "یہ صفحہ کیسے چلائیں", guide: "ہر بلاک ایک جگہ ہے۔ کاروبار پر کال یا واٹس ایپ دبائیے۔ اپنا ڈالنے کے لیے 'اپنا کاروبار ڈالیے' دبائیے؛ کمیٹی پہلے دیکھے گی۔" },
};

export async function generateMetadata(): Promise<Metadata> {
  return { title: "Pewe business", description: "Businesses run by people from Pewe: in Pewe and Guhagar, Chiplun, Mumbai, all India and abroad." };
}

/** Papa's business page: every business of Pewe people, in blocks by where it is. */
export default async function BusinessPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const lang = await pageLang((await searchParams).lang);
  const w = W[lang];
  const say = { lang: HTML_LANG[lang], dir: RTL[lang] ? ("rtl" as const) : undefined };
  const live = await livePosts();
  const posts = live.filter((x) => x.kind === "business");
  // Khalid's transport, first on the page (from the Pewe numbers list), as the committee asked
  const lead = live.find(isLeadBusiness) ?? null;
  const bp = BUSINESS_PART[lang];
  const q = lang === "en" ? "" : `?lang=${lang}`;
  const office = officeContacts();
  return (
    <>
      <PageHead lang={lang} title={w.title} em={w.em} guide={{ title: w.how, steps: w.guide.split(/(?<=[.।۔])\s+/).filter(Boolean) }} />
      <section className={`${pewe.section} ${p.head} ${dl.head}`}>
        <div {...say}>
          <p className={s.line}>{w.line}</p>
          <nav className={s.jump} aria-label={w.eyebrow}>
            {AREAS.map((a) => (
              <a key={a} href={`#${a}`}>
                {AREA_NAME[a][lang]} <span>{posts.filter((x) => areaOf(x.place, x.field) === a).length}</span>
              </a>
            ))}
          </nav>
          <a className={pewe.primary} href="/board/send?kind=business">
            {w.put}
          </a>
        </div>
      </section>
      {lead && (
        <section id="first" className={`${pewe.section} ${pewe.sectionAlt} ${b.part}`}>
          <div {...say}>
            <h2 className={s.areaTitle}>
              <span className={s.areaMark} aria-hidden="true">
                <ThingIcon name="shop" size={20} />
              </span>
              <span>
                {bp.lead} · {bp.transport}
              </span>
            </h2>
            <ul className={b.cards}>
              <PostCard p={lead} office={office} lang={lang} />
            </ul>
            <p className={s.line}>
              <a href={`/transport${q}`}>{bp.allTransport} →</a>
            </p>
          </div>
        </section>
      )}
      {AREAS.map((a, i) => {
        const here = posts.filter((x) => areaOf(x.place, x.field) === a);
        return (
          <section key={a} id={a} className={`${pewe.section} ${i % 2 ? pewe.sectionAlt : ""} ${b.part}`}>
            <div {...say}>
              <h2 className={s.areaTitle}>
                <span className={s.areaMark} aria-hidden="true">
                  <ThingIcon name="shop" size={20} />
                </span>
                <span>
                  {AREA_NAME[a][lang]} <small>{here.length}</small>
                </span>
              </h2>
              {here.length ? (
                <ul className={b.cards}>
                  {here.map((x) => (
                    <PostCard key={x.id} p={x} office={office} lang={lang} />
                  ))}
                </ul>
              ) : (
                <p className={s.none}>
                  {w.none} <a href="/board/send?kind=business">{w.put}</a>
                </p>
              )}
            </div>
          </section>
        );
      })}
    </>
  );
}
