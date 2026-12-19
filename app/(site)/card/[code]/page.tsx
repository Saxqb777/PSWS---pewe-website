import { Go } from "@/components/site/go";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HTML_LANG, RTL } from "@/lib/lang";
import { pageLang } from "@/lib/lang-server";
import { CARD } from "@/lib/i18n/card";
import { LIVE_URL } from "@/lib/site";
import { showMobilePlain } from "@/lib/board";
import { wadiName } from "@/lib/wadis";
import { cardByCode } from "@/lib/erp/cards";
import { qrRowsWithSeal, qrWithSeal } from "@/lib/qr";
import { BizCard, socialLine } from "@/components/site/biz-card";
import { socialOf } from "@/lib/socials";
import { CardTools } from "@/components/site/card-tools";
import pewe from "@/components/pewe/pewe.module.css";
import k from "@/components/site/card-page.module.css";

type Props = { params: Promise<{ code: string }>; searchParams: Promise<{ lang?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const card = await cardByCode((await params).code).catch(() => null);
  return {
    title: card ? `${card.name} · PSWS card` : "PSWS card",
    description: card ? [card.title, card.business, "Pewe Social Welfare Society"].filter(Boolean).join(" · ") : undefined,
    // a person's card is for whoever they send it to, not for search engines
    robots: { index: false, follow: false },
    // WhatsApp shows the card itself when its link is sent, as with the drivers' cards
    ...(card && {
      openGraph: {
        title: `${card.name} · PSWS card`,
        url: `${LIVE_URL}/card/${(await params).code}`,
        images: [{ url: `${LIVE_URL}/card/${(await params).code}/image`, width: 1700, height: 1100, alt: `${card.name}'s PSWS business card` }],
      },
      twitter: { card: "summary_large_image" },
    }),
  };
}

/** One person's PSWS business card, by its own link. */
export default async function OneCard({ params, searchParams }: Props) {
  const [{ code }, sp] = await Promise.all([params, searchParams]);
  const card = await cardByCode(code).catch(() => null);
  if (!card) notFound();
  const lang = await pageLang(sp.lang);
  const t = CARD[lang];
  const url = `${LIVE_URL}/card/${code}`;
  // the QR opens the main site; the card's own link stays for sharing and saving
  // the same code as the office pages, with Pewe's seal in the middle; each face needs its own id
  const qr = { en: qrWithSeal(LIVE_URL, { pad: 0, id: "card-qr-en" }), mr: qrWithSeal(LIVE_URL, { pad: 0, id: "card-qr-mr" }) };
  const rows = qrRowsWithSeal(LIVE_URL);
  const place = (l: "en" | "mr") => [wadiName(card.wadi, l), card.city ? `${l === "mr" ? "राहणे" : "Lives in"} ${card.city}` : null].filter(Boolean).join(" · ");
  return (
    <section className={pewe.section} lang={HTML_LANG[lang]} dir={RTL[lang] ? "rtl" : undefined}>
      <CardTools
        lang={lang}
        code={code}
        url={url}
        qr={rows}
        phone={card.phone}
        wa={card.whatsapp ?? card.phone}
        draw={{
          name: card.name,
          nameMr: card.name_mr ?? card.name,
          role: card.title ?? "",
          roleMr: card.title_mr ?? card.title ?? "",
          company: card.business,
          companyMr: card.business_mr ?? card.business,
          socials: card.socials.length ? socialLine(card.socials) : null,
          phone: showMobilePlain(card.phone),
          whatsapp: card.whatsapp ? showMobilePlain(card.whatsapp) : null,
          email: card.email,
          where: place("en"),
          whereMr: place("mr"),
        }}
        faces={{ en: <BizCard card={card} face="en" qr={qr.en} />, mr: <BizCard card={card} face="mr" qr={qr.mr} /> }}
      />
      {card.socials.length > 0 && (
        <nav className={k.follow} aria-label={t.page.follow}>
          {card.socials.map((x) => {
            const s = socialOf(x.kind)!;
            return (
              <a key={`${x.kind}-${x.handle}`} href={s.link(x.handle)} target="_blank" rel="noopener noreferrer" dir="ltr">
                {s.name} {x.kind === "website" ? x.handle : s.show(x.handle)}
              </a>
            );
          })}
        </nav>
      )}
      <p style={{ textAlign: "center", marginTop: 24 }}>
        <Go className={k.askYours} href="/card">
          {t.page.askYours} <span className="fwd" aria-hidden="true">→</span>
        </Go>
      </p>
      {/* outside the faces: not on the printed card, nor on its picture */}
      <p className={k.mine}>
        <Go href="/card/edit">{t.page.mine}</Go>
      </p>
    </section>
  );
}
