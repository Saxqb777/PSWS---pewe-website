import { Go } from "@/components/site/go";
import type { Metadata } from "next";
import { livePosts } from "@/lib/erp/board";
import { HTML_LANG, RTL, type Lang } from "@/lib/lang";
import { pageLang } from "@/lib/lang-server";
import { AREAS, AREA_NAME, areaOf } from "@/lib/business-area";
import { isLeadBusiness, takeTurns } from "@/lib/business-first";
import { BUSINESS_PART } from "@/lib/i18n/live-more";
import { showIndian } from "@/lib/board";
import { BUSINESS_PAGE } from "@/lib/i18n/business-page";
import { NUMBERS } from "@/lib/i18n/numbers";
import { GREETING } from "@/components/site/contact-links";
import { ContactButtons } from "@/components/site/contact-buttons";
import { PageHead } from "@/components/site/page-head";
import { PlaceIcon } from "@/components/site/place-icon";
import { ShopCard } from "@/components/site/shop-card";
import { ThingIcon } from "@/components/site/thing-icon";
import { VanCardBlock } from "@/components/site/van-card";
import { vanCards } from "@/lib/erp/van-card";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";
import dl from "@/components/site/daily.module.css";
import s from "@/components/site/business.module.css";

const W: Record<
  Lang,
  {
    eyebrow: string;
    title: string;
    em: string;
    line: string;
    put: string;
    none: string;
    guide: string;
    how: string;
  }
> = {
  en: {
    eyebrow: "Pewe business",
    title: "Businesses of",
    em: "Pewe people",
    line: "Shops, services and trades run by people from Pewe, wherever they are. Call or WhatsApp them straight from here.",
    put: "Put up your business",
    none: "None here yet.",
    how: "How to use this page",
    guide:
      "Each block is a place. Tap Call or WhatsApp on a business. To add yours, tap Put up your business; a committee member checks it first.",
  },
  hn: {
    eyebrow: "Pewe ke kaarobaar",
    title: "Pewe walon ke",
    em: "kaarobaar",
    line: "Pewe ke logon ki dukaanein, sevaayein aur kaam, jahan bhi hon. Yahin se call ya WhatsApp kijiye.",
    put: "Apna kaarobaar daaliye",
    none: "Abhi yahan koi nahin.",
    how: "Yeh page kaise chalayein",
    guide:
      "Har block ek jagah hai. Kaarobaar par Call ya WhatsApp dabaiye. Apna daalne ke liye 'Apna kaarobaar daaliye' dabaiye; committee pehle dekhegi.",
  },
  hi: {
    eyebrow: "पेवे के कारोबार",
    title: "पेवे वालों के",
    em: "कारोबार",
    line: "पेवे के लोगों की दुकानें, सेवाएँ और काम, जहाँ भी हों। यहीं से कॉल या व्हाट्सऐप कीजिए।",
    put: "अपना कारोबार डालिए",
    none: "अभी यहाँ कोई नहीं।",
    how: "यह पन्ना कैसे चलाएँ",
    guide:
      "हर ब्लॉक एक जगह है। कारोबार पर कॉल या व्हाट्सऐप दबाइए। अपना डालने के लिए 'अपना कारोबार डालिए' दबाइए; कमेटी पहले देखेगी।",
  },
  mr: {
    eyebrow: "पेवेचे व्यवसाय",
    title: "पेवेकरांचे",
    em: "व्यवसाय",
    line: "पेवेच्या लोकांची दुकाने, सेवा व धंदे, ते कुठेही असोत. इथूनच कॉल किंवा व्हॉट्सॲप करा.",
    put: "तुमचा व्यवसाय टाका",
    none: "इथे अजून कोणी नाही.",
    how: "हे पान कसे वापरावे",
    guide:
      "प्रत्येक ब्लॉक एक ठिकाण आहे. व्यवसायावर कॉल किंवा व्हॉट्सॲप दाबा. तुमचा टाकण्यासाठी 'तुमचा व्यवसाय टाका' दाबा; समिती आधी पाहील.",
  },
  ur: {
    eyebrow: "پیوے کے کاروبار",
    title: "پیوے والوں کے",
    em: "کاروبار",
    line: "پیوے کے لوگوں کی دکانیں، خدمات اور کام، جہاں بھی ہوں۔ یہیں سے کال یا واٹس ایپ کیجیے۔",
    put: "اپنا کاروبار ڈالیے",
    none: "ابھی یہاں کوئی نہیں۔",
    how: "یہ صفحہ کیسے چلائیں",
    guide:
      "ہر بلاک ایک جگہ ہے۔ کاروبار پر کال یا واٹس ایپ دبائیے۔ اپنا ڈالنے کے لیے 'اپنا کاروبار ڈالیے' دبائیے؛ کمیٹی پہلے دیکھے گی۔",
  },
  ar: {
    eyebrow: "أعمال بيوي",
    title: "أعمال",
    em: "أهل بيوي",
    line: "محلات وخدمات وحِرف يديرها أهل بيوي، أينما كانوا. اتصل بهم أو راسلهم على واتساب من هنا مباشرة.",
    put: "أضف عملك التجاري",
    none: "لا يوجد أحد هنا بعد.",
    how: "كيف تستعمل هذه الصفحة",
    guide:
      "كل قسم مكان. اضغط «اتصال» أو «واتساب» على العمل التجاري. لإضافة عملك، اضغط «أضف عملك التجاري»؛ يراجعه عضو من اللجنة أولًا.",
  },
};

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Pewe business",
    description:
      "Businesses run by people from Pewe: in Pewe and Guhagar, Chiplun, Mumbai, all India and abroad.",
  };
}

/**
 * Papa's business page, as a street of shops: the places that have a business
 * (with how many), then the one on top now (everyone takes a 2-hour turn
 * there, Khalid's transport too), then one block for each place with a
 * business in it (in turns as well) (a place with none gets no empty
 * block; it is named at the foot instead), then how to put up your own.
 */
export default async function BusinessPage({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string }>;
}) {
  const lang = await pageLang((await searchParams).lang);
  const w = W[lang];
  const bw = BUSINESS_PAGE[lang];
  const say = {
    lang: HTML_LANG[lang],
    dir: RTL[lang] ? ("rtl" as const) : undefined,
  };
  const [live, cards] = await Promise.all([livePosts(), vanCards()]);
  const posts = live.filter((x) => x.kind === "business");
  // on top now: every business and Khalid's transport (from the Pewe numbers list) take turns, 2 hours each
  const lead = live.find(isLeadBusiness) ?? null;
  // his visiting card (the one he chose), with Save and Send, when the office has made it
  const leadCard = lead && lead.contact && cards[lead.id] ? lead : null;
  const top = takeTurns(lead ? [lead, ...posts] : posts)[0] ?? null;
  const transport = live.filter(
    (x) => x.kind === "directory" && x.field === "transport",
  ).length;
  const hello = BUSINESS_PART[lang].hello;
  const q = lang === "en" ? "" : `?lang=${lang}`;
  const blocks = AREAS.map((a) => ({
    a,
    here: takeTurns(posts.filter((x) => areaOf(x.place, x.field) === a)),
  }));
  const full = blocks.filter((x) => x.here.length > 0);
  const empty = blocks
    .filter((x) => x.here.length === 0)
    .map((x) => AREA_NAME[x.a][lang]);
  // Khalid's transport: on top in its turn, and further down the rest of the time
  const leadBoard = (onTop: boolean) =>
    lead && (
      <section id={onTop ? "first" : "transport"} className={pewe.section}>
        <div {...say}>
          <article className={s.lead}>
            <div className={s.leadHead}>
              <span className={s.leadMark} aria-hidden="true">
                <PlaceIcon name="transport" size={28} />
              </span>
              <div>
                <p className={s.leadTag}>
                  {onTop ? bw.firstTag : BUSINESS_PART[lang].transport}
                </p>
                <h2 className={s.leadName} dir="auto">
                  {lead.title}
                </h2>
                {lead.body && (
                  <p className={s.leadLine} dir="auto">
                    {lead.body}
                  </p>
                )}
              </div>
            </div>
            <div className={s.leadActs}>
              {lead.contact && (
                <ContactButtons
                  digits={lead.contact}
                  shown={showIndian(lead.contact)}
                  text={`${GREETING}\n\n${hello}`}
                  call={NUMBERS[lang].call}
                  wa={NUMBERS[lang].wa}
                  who={lead.title}
                />
              )}
              <Go className={s.leadMore} href={`/transport${q}`}>
                {bw.allTransport(transport)} {RTL[lang] ? "←" : "→"}
              </Go>
            </div>
            {leadCard && (
              <div className={s.leadCard}>
                <VanCardBlock lang={lang} id={leadCard.id} name={leadCard.title} />
              </div>
            )}
          </article>
        </div>
      </section>
    );
  return (
    <>
      <PageHead
        lang={lang}
        title={w.title}
        em={w.em}
        guide={{
          title: w.how,
          steps: w.guide.split(/(?<=[.।۔])\s+/).filter(Boolean),
        }}
      />
      <section className={`${pewe.section} ${p.head} ${dl.head}`}>
        <div {...say}>
          <p className={s.line}>{w.line}</p>
          {full.length > 0 && (
            <>
              <span className={s.whereLabel}>{bw.where}</span>
              <nav className={s.jump} aria-label={bw.where}>
                {full.map(({ a, here }) => (
                  <a key={a} href={`#${a}`}>
                    {AREA_NAME[a][lang]} <span>{here.length}</span>
                  </a>
                ))}
              </nav>
            </>
          )}
          <Go className={pewe.primary} href="/board/send?kind=business">
            {bw.put}
          </Go>
        </div>
      </section>
      {top && top !== lead && (
        <section id="first" className={pewe.section}>
          <div {...say}>
            <p className={s.whereLabel}>{bw.firstTag}</p>
            <ul className={`${s.grid} ${s.solo}`}>
              <ShopCard p={top} lang={lang} hello={hello} solo />
            </ul>
          </div>
        </section>
      )}
      {lead && top === lead && leadBoard(true)}
      {full.map(({ a, here }, i) => (
        <section
          key={a}
          id={a}
          className={`${pewe.section} ${i % 2 === 0 ? pewe.sectionAlt : ""}`}
        >
          <div {...say}>
            <h2 className={s.areaTitle}>
              <span className={s.areaMark} aria-hidden="true">
                <ThingIcon name="shop" size={20} />
              </span>
              <span>{AREA_NAME[a][lang]}</span>
              <span className={s.areaCount}>{here.length}</span>
            </h2>
            <ul className={`${s.grid} ${here.length === 1 ? s.solo : ""}`}>
              {here.map((x) => (
                <ShopCard
                  key={x.id}
                  p={x}
                  lang={lang}
                  hello={hello}
                  solo={here.length === 1}
                />
              ))}
            </ul>
          </div>
        </section>
      ))}
      {lead && top !== lead && leadBoard(false)}
      <section id="put" className={pewe.section}>
        <div {...say} className={s.put}>
          <h2>{bw.putTitle}</h2>
          {empty.length > 0 && (
            <p className={s.empty}>
              {bw.emptyFrom}: {empty.join(" · ")}
            </p>
          )}
          <ol className={s.steps}>
            {bw.steps.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ol>
          <Go className={pewe.primary} href="/board/send?kind=business">
            {bw.put}
          </Go>
        </div>
      </section>
    </>
  );
}
