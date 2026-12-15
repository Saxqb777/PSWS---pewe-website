import { Go } from "@/components/site/go";
import { HTML_LANG, RTL } from "@/lib/lang";
import { pageLang } from "@/lib/lang-server";
import { ZAKAT } from "@/lib/i18n/zakat";
import { GIVE } from "@/lib/i18n/society";
import { GIVE_MORE } from "@/lib/i18n/give-more";
import { PageHead } from "@/components/site/page-head";
import { PlaceIcon } from "@/components/site/place-icon";
import { PLACES_NAV } from "@/lib/nav";
import { GREETING } from "@/components/site/contact-links";
import { WhatsAppChooser } from "@/components/site/whatsapp-chooser";
import { officeContacts } from "@/lib/erp/contacts";
import { GiveBox, type GiveFund } from "@/components/site/give-box";
import { IMPACT, STATEMENT } from "@/lib/record";
import { WORKS } from "@/components/pewe/content";
import { ZakatSlab } from "@/components/site/zakat-slab";
import { bankDetails, officeWhatsApp, upiId, upiLinks } from "@/lib/erp/bank";
import { Receipt } from "@/components/site/receipt";
import g from "@/components/site/give.module.css";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";

export const metadata = { title: "Zakat & Donation" };

/** the three funds: where each one's card leads */
const FUND_HREF = { zakat: "#zakat", donation: "/give?for=donation#how", development: "/works" } as const;

export default async function GivePage({ searchParams }: { searchParams: Promise<{ for?: string; lang?: string; amount?: string }> }) {
  const sp = await searchParams;
  const want = sp.for;
  const lang = await pageLang(sp.lang);
  const t = GIVE[lang];
  const m = GIVE_MORE[lang];
  const say = { lang: HTML_LANG[lang], dir: RTL[lang] ? ("rtl" as const) : undefined };
  const initial: GiveFund = want === "donation" || want === "development" ? want : "zakat";
  // the Zakat calculator's sum, whole rupees, when it sent the person here
  const asked = Math.round(Number(sp.amount));
  const amount = initial === "zakat" && Number.isFinite(asked) && asked >= 1 && asked <= 100_000_000 ? asked : undefined;
  const bank = bankDetails();
  const upi = upiId();
  const contacts = officeContacts();
  // the UPI apps open with the fund in the payment note, so the Accountant sees what it was for
  const links = upi
    ? { zakat: upiLinks(upi, "PSWS Zakat", amount), donation: upiLinks(upi, "PSWS Donation"), development: upiLinks(upi, "PSWS Village Work") }
    : null;

  return (
    <>
      <PageHead
        lang={lang}
        title={t.title}
        em={t.titleEm}
        lede={t.lead}
        look="give"
        guide={t.guide}
        action
        side={
          <a className={g.donateNow} href="#how">
            <PlaceIcon name="give" size={20} />
            {PLACES_NAV.give.name[lang]}
          </a>
        }
      />
      {/* ------------------------------------------------ give: the three steps, first */}
      <section id="how" className={pewe.section} style={{ paddingTop: 28 }}>
        <div style={{ minWidth: 0 }} {...say}>
          <GiveBox
            initial={initial}
            amount={amount}
            bank={bank ? { accountName: bank.accountName, bank: bank.bank, accountNo: bank.accountNo, ifsc: bank.ifsc } : null}
            upi={upi}
            links={links}
            wa={officeWhatsApp()}
            contacts={contacts}
            lang={lang}
          />
          <p className={g.rule}>
            <b>{t.ruleBold}</b> {t.rule}
          </p>
          <nav className={g.links} aria-label="More about giving">
            <a href="#funds">{t.links.funds}</a>
            <a href="#zakat">{t.links.zakat}</a>
            <Go href={`/zakat${lang === "en" ? "" : `?lang=${lang}`}`}>
              {ZAKAT[lang].title} {ZAKAT[lang].titleEm}
            </Go>
            <a href="#after">{t.links.receipt}</a>
            <Go href="/accounts">{t.links.accounts}</Go>
            <a href="/erp/login">{t.links.member}</a>
          </nav>
        </div>
      </section>

      {/* ------------------------------------------------ three funds */}
      <section id="funds" className={`${pewe.section} ${pewe.sectionAlt}`}>
        <div>
          <h2 className={pewe.sectionTitle} {...say}>
            {t.h2.funds}
          </h2>
          <ul className={pewe.threeHeads} {...say}>
            {(["zakat", "donation", "development"] as const).map((k) => {
              const f = m.funds[k];
              const n = k === "zakat" ? IMPACT.families : k === "development" ? WORKS.length : 0;
              return (
                <li key={k}>
                  <Go className={pewe.threeHead} href={FUND_HREF[k]}>
                    <p className={pewe.threeHeadHinglish}>{f.sub}</p>
                    <h3 className={pewe.threeHeadTitle}>{f.title}</h3>
                    <p className={pewe.threeHeadLine}>{f.line}</p>
                    <p className={pewe.threeHeadFigure}>{f.figure(n as number)}</p>
                    <p className={pewe.threeHeadLabel}>{f.label({ year: IMPACT.year, students: String(IMPACT.students) })}</p>
                  </Go>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* ------------------------------------------------ zakat */}
      <section id="zakat" className={pewe.section}>
        <div className={pewe.split} style={{ alignItems: "start" }}>
          <div>
            <h2 className={pewe.sectionTitle} {...say}>
              {t.h2.zakat}
            </h2>
            <p className={pewe.text} {...say}>
              {m.zakatP1(STATEMENT.stipendHouseholds)}
            </p>
            <p className={pewe.text} {...say}>
              {m.zakatP2}
            </p>
            <h3 className={p.sectionTitleSm} style={{ marginTop: 40 }} {...say}>
              {t.h2.decided}
            </h3>
            <ol className={p.steps} {...say}>
              {m.steps.map(([b, rest]) => (
                <li key={b}>
                  <span>
                    <b>{b}</b> {rest}
                  </span>
                </li>
              ))}
            </ol>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 28 }}>
              <Go className={pewe.primary} href="/request">
                {m.askHelp}
              </Go>
              <WhatsAppChooser contacts={contacts} text={`${GREETING}\n\nI want to ask PSWS for help.`} className={pewe.secondary} itemClass={pewe.secondary} />
            </div>
          </div>
          <div>
            <ul className={pewe.heads} style={{ marginTop: 0 }} {...say}>
              {m.heads.map((z) => (
                <li key={z.title}>
                  <h3 className={pewe.headTitle}>
                    {z.title} <span>{z.sub}</span>
                  </h3>
                  <p className={pewe.headLine}>{z.line}</p>
                </li>
              ))}
            </ul>
            <ZakatSlab lang={lang} />
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ receipts, ramadan */}
      <section id="after" className={`${pewe.section} ${pewe.sectionAlt}`}>
        <div className={pewe.split} style={{ alignItems: "start" }}>
        <div>
          <h2 className={pewe.sectionTitle} {...say}>
            {t.h2.after}
          </h2>
          <ul className={pewe.heads} style={{ maxWidth: "46em" }} {...say}>
            {m.after.map((x) => (
              <li key={x.title}>
                <h3 className={pewe.headTitle}>
                  {x.title} <span>{x.sub}</span>
                </h3>
                <p className={pewe.headLine}>{x.line}</p>
              </li>
            ))}
          </ul>
          <Go className={p.more} href="/accounts">
            {m.whereWent}
          </Go>
        </div>
        <Receipt />
        </div>
      </section>
    </>
  );
}
