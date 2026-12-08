import type { Metadata } from "next";
import { marriageDates } from "@/lib/erp/board";
import { officeContacts } from "@/lib/erp/contacts";
import { BoardForm } from "@/components/site/board-form";
import { isPostKind } from "@/lib/board";
import { HTML_LANG, RTL } from "@/lib/lang";
import { pageLang } from "@/lib/lang-server";
import { BOARD_FORM } from "@/lib/i18n/board-form";
import { PageTools } from "@/components/site/page-tools";
import { ContactLines, GREETING } from "@/components/site/contact-links";
import { sendPost } from "../actions";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";
import d from "@/components/site/door.module.css";

export const metadata: Metadata = {
  title: "Send a post · Pewe board",
  description: "Send a marriage, a death, a function, news, a job, a CV, a graduate, something for sale or a number to the Pewe board.",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

/** Anyone sends a post to the Pewe board, with no login, in the language they read; one of the committee puts it up. */
export default async function SendPostPage({ searchParams }: { searchParams: Promise<{ sent?: string; kind?: string; date?: string; lang?: string }> }) {
  const sp = await searchParams;
  const lang = await pageLang(sp.lang);
  const t = BOARD_FORM[lang].page;
  const sent = sp.sent === "1";
  const taken = sent ? [] : await marriageDates();
  // from "Put up a marriage" or a free day on the board's calendar
  const kind = isPostKind(sp.kind) ? sp.kind : undefined;
  const date = kind && sp.date && /^\d{4}-\d{2}-\d{2}$/.test(sp.date) ? sp.date : undefined;
  return (
    <div className={d.door} style={{ minHeight: 0 }}>
      <section className={`${pewe.section} ${p.head} ${d.head}`}>
        <PageTools lang={lang} guide={t.guide} />
        <div className={`${p.headGrid} ${d.grid}`} lang={HTML_LANG[lang]} dir={RTL[lang] ? "rtl" : undefined}>
          <div className={d.titleBlock}>
            <p className={pewe.eyebrow}>{t.eyebrow}</p>
            <h1 className={p.title}>
              {t.title} <em>{t.titleEm}</em>
            </h1>
          </div>
          <div className={`${pewe.plate} ${d.plate}`}>
            {sent ? (
              <div>
                <p className={d.banner}>
                  <b>{t.received}</b> {t.receivedLine}
                </p>
                <p className={d.small}>
                  <a href="/board/send">{t.another}</a> · <a href="/board">{t.board}</a> · <a href="/">{t.home}</a>
                </p>
              </div>
            ) : (
              <BoardForm action={sendPost} taken={taken} initialKind={kind} initialDate={date} lang={lang} />
            )}
          </div>
          <div className={d.lead}>
            <dl className={pewe.facts}>
              {t.facts.map(([dt, dd]) => (
                <div key={dt}>
                  <dt>{dt}</dt>
                  <dd>{dd}</dd>
                </div>
              ))}
            </dl>
            <p className={d.small}>
              {t.office} <ContactLines contacts={officeContacts()} text={`${GREETING}\n\nI want to put this on the Pewe board:`} />
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
