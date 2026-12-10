import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { collectByCode, entryByToken } from "@/lib/erp/collect";
import { pageLang } from "@/lib/lang-server";
import { COLLECT, collectLang, type CollectLang } from "@/lib/i18n/collect";
import { inr } from "@/lib/erp/labels";
import { CollectForm } from "@/components/site/collect-form";
import { CollectTop, HowToPay, LangSwitch } from "@/components/site/collect-top";
import { giveAction } from "../actions";
import pewe from "@/components/pewe/pewe.module.css";
import s from "@/components/site/collect.module.css";
import d from "@/components/site/door.module.css";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ code: string }> }): Promise<Metadata> {
  const c = await collectByCode((await params).code);
  return { title: c ? `${c.title} · PSWS collection` : "PSWS collection", robots: { index: false, follow: false } };
}

/**
 * A collection link, as shared on WhatsApp: what it is for, how far it has
 * got, where to pay, and the form: "I have paid" with the screenshot, or
 * "I will pay later". Names are never shown here.
 */
export default async function CollectPage({ params, searchParams }: { params: Promise<{ code: string }>; searchParams: Promise<{ lang?: string }> }) {
  const { code } = await params;
  const c = await collectByCode(code);
  if (!c) notFound();
  const sp = await searchParams;
  const lang: CollectLang = sp.lang === "en" || sp.lang === "hn" || sp.lang === "ur" ? sp.lang : collectLang(await pageLang(sp.lang));
  const t = COLLECT[lang];
  // their own commitment, remembered on this phone
  const kept = (await cookies()).get(`psws_c_${code}`)?.value;
  const mine = kept ? await entryByToken(c.id, kept) : null;
  return (
    <section className={pewe.section} style={{ paddingTop: 28 }}>
      <div className={s.page} lang={lang === "ur" ? "ur" : "en"} dir={lang === "ur" ? "rtl" : undefined}>
        <LangSwitch lang={lang} href={`/c/${code}`} />
        <CollectTop c={c} t={t} />
        {mine && (
          <p className={s.yours}>
            <b>{t.mine}:</b> <span className="ltr">{inr(mine.amount_paise)}</span> · {t.status[mine.status]}{" "}
            <Link href={`/c/${code}/${mine.token}?lang=${lang}`} aria-label={t.mine}><span className="fwd" aria-hidden="true">→</span></Link>
          </p>
        )}
        {c.status === "open" ? (
          <>
            <HowToPay c={c} t={t} lang={lang} />
            <div className={s.formBox}>
              <div className={d.plate} style={{ padding: 0 }}>
              <CollectForm action={giveAction.bind(null, code)} lang={lang} each={c.each_paise} />
              </div>
            </div>
          </>
        ) : (
          <p className={s.note}>{t.closedYours}</p>
        )}
        <p className={s.note}>{t.privacy}</p>
      </div>
    </section>
  );
}
