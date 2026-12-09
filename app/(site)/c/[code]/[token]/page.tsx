import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { collectByCode, entryByToken } from "@/lib/erp/collect";
import { pageLang } from "@/lib/lang-server";
import { COLLECT, collectLang, type CollectLang } from "@/lib/i18n/collect";
import { inr } from "@/lib/erp/labels";
import { LIVE_URL } from "@/lib/site";
import { MyLink, PayNowForm } from "@/components/site/collect-form";
import { CollectTop, HowToPay, LangSwitch, day } from "@/components/site/collect-top";
import { payAction } from "../../actions";
import pewe from "@/components/pewe/pewe.module.css";
import s from "@/components/site/collect.module.css";
import d from "@/components/site/door.module.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "My PSWS collection", robots: { index: false, follow: false } };

/**
 * A giver's own link: what they gave or committed, where it stands, and, for
 * a commitment not paid yet, the form to add the payment. It works after the
 * collection closes, so a commitment can always be kept.
 */
export default async function MyCollectPage({
  params,
  searchParams,
}: {
  params: Promise<{ code: string; token: string }>;
  searchParams: Promise<{ lang?: string; new?: string; paid?: string }>;
}) {
  const { code, token } = await params;
  const c = await collectByCode(code);
  const e = c ? await entryByToken(c.id, token) : null;
  if (!c || !e) notFound();
  const sp = await searchParams;
  const lang: CollectLang = sp.lang === "en" || sp.lang === "hn" || sp.lang === "ur" ? sp.lang : collectLang(await pageLang(sp.lang));
  const t = COLLECT[lang];
  const url = `${LIVE_URL}/c/${code}/${token}`;
  const open = e.status === "promised" || e.status === "not_found";
  return (
    <section className={pewe.section} style={{ paddingTop: 28 }}>
      <div className={s.page} lang={lang === "ur" ? "ur" : "en"} dir={lang === "ur" ? "rtl" : undefined}>
        <LangSwitch lang={lang} href={`/c/${code}/${token}`} />
        {(sp.new === "1" || sp.paid === "1") && (
          <p className={s.thanks} role="status">
            {e.status === "promised" ? t.doneLater : t.donePaid}
          </p>
        )}
        <div className={s.card} data-status={e.status}>
          <p className={s.eyebrow}>{t.mine}</p>
          <p className={s.big}>{inr(e.amount_paise)}</p>
          <p>
            <b>{e.name}</b>
            {e.place ? ` · ${e.place}` : ""}
          </p>
          <p className={s.state}>{t.status[e.status]}</p>
          {e.status === "promised" && e.pay_by && <p>{t.f.payBy} {day(e.pay_by)}</p>}
        </div>
        {e.status === "promised" && <MyLink url={url} lang={lang} title={c.title} />}
        <CollectTop c={c} t={t} />
        {open && (
          <>
            <HowToPay c={c} t={t} lang={lang} />
            <div className={s.formBox}>
              <div className={d.plate} style={{ padding: 0 }}>
              <h2 className={s.h2}>{t.payNow}</h2>
              <PayNowForm action={payAction.bind(null, code, token)} lang={lang} amount={e.amount_paise} />
              </div>
            </div>
          </>
        )}
        <p className={s.note}>
          <Link href={`/c/${code}?lang=${lang}`}>← {c.title}</Link>
        </p>
      </div>
    </section>
  );
}
