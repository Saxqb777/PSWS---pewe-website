import { Go } from "@/components/site/go";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HTML_LANG, RTL } from "@/lib/lang";
import { pageLang } from "@/lib/lang-server";
import { LIVE_URL } from "@/lib/site";
import { vanCard } from "@/lib/erp/van-card";
import { TRANSPORT } from "@/lib/i18n/transport";
import { DIRECTORY_IN } from "@/lib/i18n/directory";
import { PageHead } from "@/components/site/page-head";
import { NumberRow } from "@/components/site/number-row";
import { VanCardBlock } from "@/components/site/van-card";
import pewe from "@/components/pewe/pewe.module.css";
import n from "@/components/site/numbers.module.css";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ lang?: string }> };

const idOf = (raw: string) => (/^[0-9]{1,9}$/.test(raw) ? Number(raw) : 0);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const id = idOf((await params).id);
  const card = id ? await vanCard(id) : null;
  if (!card) return { title: "Pewe transport", robots: { index: false, follow: false } };
  return {
    title: `${card.post.title} · Vehicle on hire`,
    description: `Local transport, ${card.words.area || "Guhagar"}: ${card.words.places.join(", ")}. Call to book.`,
    // WhatsApp shows the card itself when this link is sent
    openGraph: { images: [{ url: `${LIVE_URL}/transport/card/${id}/image`, width: 2100, height: 1200 }] },
    // the number is a person's own: kept out of search engines, like the Transport page
    robots: { index: false, follow: false },
  };
}

/** A driver's visiting card on its own page: the card, Save and Send, then Call and WhatsApp. */
export default async function VanCardPage({ params, searchParams }: Props) {
  const [{ id: raw }, sp] = await Promise.all([params, searchParams]);
  const id = idOf(raw);
  const card = id ? await vanCard(id) : null;
  if (!card) notFound();
  const lang = await pageLang(sp.lang);
  const t = TRANSPORT[lang];
  const say = { lang: HTML_LANG[lang], dir: RTL[lang] ? ("rtl" as const) : undefined };
  const { post } = card;
  return (
    <>
      <PageHead lang={lang} title={post.title} kicker={t.title} icon="transport" tabs={false} />
      <section className={pewe.section}>
        <div {...say}>
          <VanCardBlock lang={lang} id={post.id} name={post.title} link={false} />
          <ul className={n.rows}>
            <NumberRow name={post.title} kind={DIRECTORY_IN[lang].transport} line={[post.body, post.place].filter(Boolean).join(" · ") || null} digits={post.contact} lang={lang} from={t.hello} />
          </ul>
          <p className={pewe.text} style={{ marginTop: 18 }}>
            <Go href={`/transport${lang === "en" ? "" : `?lang=${lang}`}#card-${post.id}`}>← {t.title}</Go>
          </p>
        </div>
      </section>
    </>
  );
}
