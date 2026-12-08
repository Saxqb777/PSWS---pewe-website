import type { Metadata } from "next";
import { closedToday } from "@/lib/erp/enquiry";
import { LANGS, LANG_NAMES, RTL, TEXT, isLang, type Lang } from "@/lib/request-text";
import { Door } from "@/components/site/door";
import { RequestForm } from "@/components/site/request-form";
import { ZakatSlab } from "@/components/site/zakat-slab";
import { ContactLines, GREETING } from "@/components/site/contact-links";
import { officeContacts } from "@/lib/erp/contacts";
import { pageLang } from "@/lib/lang-server";
import pewe from "@/components/pewe/pewe.module.css";
import d from "@/components/site/door.module.css";

export const metadata: Metadata = {
  title: "Ask for help · Pewe Social Welfare Society",
  description: "Anyone in Pewe can ask the Society for help: medical, education, a monthly stipend, livelihood, an emergency. The office rings back.",
  robots: { index: false, follow: false },
};

/** The language tag the browser is told, so it picks its fonts and spelling right. */
const HTML_LANG: Record<Lang, string> = { en: "en", hn: "hi-Latn", hi: "hi", mr: "mr", ur: "ur" };

/** The request page: anyone in the village asks the office for help, with no login, in the language they read. */
export const dynamic = "force-dynamic";

export default async function RequestPage({ searchParams }: { searchParams: Promise<{ sent?: string; lang?: string }> }) {
  const sp = await searchParams;
  const sent = sp.sent === "1";
  // today's three have come in, from everyone together: the form gives way to "closed for today"
  const full = !sent && (await closedToday());
  const lang: Lang = isLang(sp.lang) ? sp.lang : await pageLang();
  const t = TEXT[lang];
  const contacts = officeContacts();
  const hello = `${GREETING}\n\nI want to ask PSWS for help.`;
  const langs = (
    <nav className={d.langs} aria-label="Language">
      {LANGS.map((l) => (
        <a key={l} href={`/request?lang=${l}`} lang={HTML_LANG[l]} aria-current={l === lang ? "page" : undefined}>
          {LANG_NAMES[l]}
        </a>
      ))}
    </nav>
  );
  return (
    <Door
      navLang={lang}
      lang={HTML_LANG[lang]}
      dir={RTL[lang] ? "rtl" : undefined}
      eyebrow={t.eyebrow}
      title={
        <>
          {t.title} <em>{t.titleEm}</em>
        </>
      }
      plate={
        sent ? (
          <div>
            {langs}
            <p className={d.banner}>
              <b>{t.received}</b> {t.receivedLine}
            </p>
            <p className={d.small}>{t.approval}</p>
            <p className={d.small}>
              {t.urgent} <ContactLines contacts={contacts} text={hello} />
            </p>
            <p className={d.small}>
              <a href={`/request?lang=${lang}`}>{t.another}</a> · <a href="/">{t.back}</a>
            </p>
          </div>
        ) : full ? (
          <div>
            {langs}
            <p className={d.banner}>
              <b>{t.limitTitle}</b> {t.limitLine}
            </p>
            <p className={d.small}>
              {t.urgent} <ContactLines contacts={contacts} text={hello} />
            </p>
            <p className={d.small}>
              <a href="/">{t.back}</a>
            </p>
          </div>
        ) : (
          <>
            {langs}
            <p className={d.approval}>{t.approval}</p>
            <RequestForm lang={lang} />
          </>
        )
      }
    >
      <p className={pewe.text}>{t.lead}</p>
      <dl className={pewe.facts}>
        <div>
          <dt>{t.f0h}</dt>
          <dd>{t.f0}</dd>
        </div>
        <div>
          <dt>{t.f1h}</dt>
          <dd>{t.f1}</dd>
        </div>
        <div>
          <dt>{t.f2h}</dt>
          <dd>{t.f2}</dd>
        </div>
        <div>
          <dt>{t.f3h}</dt>
          <dd>{t.f3}</dd>
        </div>
        <div>
          <dt>{t.f4h}</dt>
          <dd>{t.f4}</dd>
        </div>
      </dl>
      <ZakatSlab lang={lang} style={{ marginTop: 28 }} />
      <p className={d.small}>
        {t.orCall} <ContactLines contacts={contacts} text={hello} />
      </p>
    </Door>
  );
}
