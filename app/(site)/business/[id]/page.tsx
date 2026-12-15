import { Go } from "@/components/site/go";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { businessPhotos, livePosts } from "@/lib/erp/board";
import { showIndian } from "@/lib/board";
import { HTML_LANG, RTL, dateIn, type Lang } from "@/lib/lang";
import { pageLang } from "@/lib/lang-server";
import { LIVE_URL } from "@/lib/site";
import { BUSINESS_PART } from "@/lib/i18n/live-more";
import { NUMBERS } from "@/lib/i18n/numbers";
import { GREETING } from "@/components/site/contact-links";
import { ContactButtons } from "@/components/site/contact-buttons";
import { LinkedText } from "@/components/site/linked-text";
import { PageHead } from "@/components/site/page-head";
import { fieldText } from "@/components/site/board-field";
import { initials, splitTitle } from "@/components/site/shop-card";
import { ThingIcon } from "@/components/site/thing-icon";
import pewe from "@/components/pewe/pewe.module.css";
import s from "@/components/site/business-one.module.css";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ lang?: string }> };

const W: Record<Lang, { back: string; photos: string; photo: (n: number) => string; checked: string; until: (d: string) => string; share: string; pdf: string; put: string }> = {
  en: { back: "All Pewe businesses", photos: "Photos", photo: (n) => `Photo ${n}`, checked: "Checked by the PSWS committee", until: (d) => `Listed until ${d}`, share: "Share on WhatsApp", pdf: "Open the PDF", put: "Put up your own business" },
  hn: { back: "Pewe ke saare kaarobaar", photos: "Photo", photo: (n) => `Photo ${n}`, checked: "PSWS committee ne dekha", until: (d) => `${d} tak laga rahega`, share: "WhatsApp par bhejo", pdf: "PDF kholo", put: "Apna kaarobaar lagaiye" },
  hi: { back: "पेवे के सारे कारोबार", photos: "फ़ोटो", photo: (n) => `फ़ोटो ${n}`, checked: "PSWS कमेटी ने जाँचा", until: (d) => `${d} तक लगा रहेगा`, share: "WhatsApp पर भेजें", pdf: "PDF खोलें", put: "अपना कारोबार लगाइए" },
  mr: { back: "पेवेचे सर्व व्यवसाय", photos: "फोटो", photo: (n) => `फोटो ${n}`, checked: "PSWS समितीने तपासले", until: (d) => `${d} पर्यंत लागलेले`, share: "WhatsApp वर पाठवा", pdf: "PDF उघडा", put: "तुमचा व्यवसाय लावा" },
  ur: { back: "پیوے کے سارے کاروبار", photos: "تصویریں", photo: (n) => `تصویر ${n}`, checked: "PSWS کمیٹی نے جانچا", until: (d) => `${d} تک لگا رہے گا`, share: "WhatsApp پر بھیجیں", pdf: "PDF کھولیں", put: "اپنا کاروبار لگائیے" },
  ar: { back: "كل أعمال بيوي التجارية", photos: "الصور", photo: (n) => `صورة ${n}`, checked: "راجعته لجنة PSWS", until: (d) => `معروض حتى ${d}`, share: "أرسل على WhatsApp", pdf: "افتح ملف PDF", put: "اعرض عملك التجاري" },
};

/** The business, only while it is up on the board. */
async function liveBusiness(raw: string) {
  const id = /^[0-9]{1,9}$/.test(raw) ? Number(raw) : 0;
  if (!id) return null;
  const live = await livePosts().catch(() => []);
  return live.find((x) => x.id === id && x.kind === "business") ?? null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await liveBusiness((await params).id);
  if (!p) return { title: "Pewe business" };
  const { name } = splitTitle(p.title);
  const photos = await businessPhotos(p.id).catch(() => []);
  const first = photos.find((x) => !x.pdf);
  return {
    title: `${name} · Pewe business`,
    description: (p.body ?? fieldText(p) ?? "A business run by people from Pewe.").slice(0, 160),
    openGraph: first ? { images: [{ url: `${LIVE_URL}/board/file/${first.id}` }] } : undefined,
  };
}

/**
 * One business on its own page: up to 4 photos the committee checked, what it
 * does and where, its lines, Call and WhatsApp, and how long it stays up.
 * Only the business's own number shows; never who sent it.
 */
export default async function OneBusinessPage({ params, searchParams }: Props) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const p = await liveBusiness(id);
  if (!p) notFound();
  const lang = await pageLang(sp.lang);
  const w = W[lang];
  const say = { lang: HTML_LANG[lang], dir: RTL[lang] ? ("rtl" as const) : undefined };
  const q = lang === "en" ? "" : `?lang=${lang}`;
  const { name, owner } = splitTitle(p.title);
  const field = fieldText(p, lang);
  const files = await businessPhotos(p.id).catch(() => []);
  const photos = files.filter((x) => !x.pdf);
  const pdf = files.find((x) => x.pdf) ?? null;
  const share = `https://wa.me/?text=${encodeURIComponent(`${name}\n${LIVE_URL}/business/${p.id}`)}`;

  return (
    <>
      <PageHead lang={lang} title={name} tabs={false} />
      <section className={pewe.section}>
        <div {...say}>
          <Go className={s.back} href={`/business${q}`}>
            ← {w.back}
          </Go>
          <div className={s.layout}>
            <div className={s.gallery}>
              {photos.length ? (
                <>
                  <a className={s.main} href={`/board/file/${photos[0].id}`} target="_blank" rel="noopener noreferrer">
                    {/* eslint-disable-next-line @next/next/no-img-element -- the photo as the committee checked it */}
                    <img src={`/board/file/${photos[0].id}`} alt={`${name}: ${w.photo(1)}`} />
                  </a>
                  {photos.length > 1 && (
                    <ul className={s.thumbs} aria-label={w.photos}>
                      {photos.slice(1).map((f, i) => (
                        <li key={f.id}>
                          <a href={`/board/file/${f.id}`} target="_blank" rel="noopener noreferrer">
                            {/* eslint-disable-next-line @next/next/no-img-element -- a photo as sent */}
                            <img src={`/board/file/${f.id}`} alt={`${name}: ${w.photo(i + 2)}`} loading="lazy" />
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                </>
              ) : (
                <span className={s.painted} aria-hidden="true">
                  <b>{initials(name)}</b>
                </span>
              )}
            </div>
            <div className={s.text}>
              {field && (
                <p className={s.what} dir="auto">
                  {field}
                </p>
              )}
              <h2 className={s.name} dir="auto">
                {name}
              </h2>
              {owner && (
                <p className={s.owner}>
                  <ThingIcon name="people" size={16} />
                  <span dir="auto">{owner}</span>
                </p>
              )}
              {p.place && (
                <p className={s.place} dir="auto">
                  📍 {p.place}
                </p>
              )}
              {p.body && (
                <p className={s.body} dir="auto">
                  <LinkedText text={p.body} />
                </p>
              )}
              {pdf && (
                <a className={s.pdf} href={`/board/file/${pdf.id}`} target="_blank" rel="noopener noreferrer">
                  {w.pdf}
                </a>
              )}
              <div className={s.acts}>
                {p.contact && (
                  <ContactButtons
                    digits={p.contact}
                    shown={showIndian(p.contact)}
                    text={`${GREETING}\n\n${BUSINESS_PART[lang].hello}`}
                    call={NUMBERS[lang].call}
                    wa={NUMBERS[lang].wa}
                    who={name}
                  />
                )}
                <a className={s.share} href={share} target="_blank" rel="noopener noreferrer">
                  {w.share}
                </a>
              </div>
              <p className={s.checked}>
                ✓ {w.checked}
                {p.ends_on ? ` · ${w.until(dateIn(lang, p.ends_on))}` : ""}
              </p>
            </div>
          </div>
          <Go className={pewe.primary} href={`/board/send?kind=business${lang === "en" ? "" : `&lang=${lang}`}`}>
            {w.put}
          </Go>
        </div>
      </section>
    </>
  );
}
