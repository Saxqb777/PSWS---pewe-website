import { HTML_LANG, RTL } from "@/lib/lang";
import { pageLang } from "@/lib/lang-server";
import { ABOUT } from "@/lib/i18n/society";
import { PageTools } from "@/components/site/page-tools";
import { Seal } from "@/components/seal";
import { ContactLines } from "@/components/site/contact-links";
import { officeContacts } from "@/lib/erp/contacts";
import { SOCIETY } from "@/lib/site";
import { COMMITTEE, THREE_HEADS } from "@/components/pewe/content";
import { STATEMENT } from "@/lib/record";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";

export const metadata = { title: "Who we are" };

/** Where each head of work is read about in full. */
const HEAD_PAGE: Record<string, string> = { development: "/works", zakat: "/give#zakat", welfare: "/accounts" };

const RULES = [
  {
    head: "Every rupee has a receipt.",
    text: "Money reaches PSWS by UPI, bank transfer, cheque or cash, and the PSWS Accountant enters each gift with a numbered receipt against the fund it is for: Zakat, Donation or Village Work. The receipt goes to the giver on WhatsApp.",
  },
  {
    head: "Nothing is changed quietly.",
    text: "A receipt or a payment, once made, is never edited or deleted by one person. A change needs the written approval of the committee's approvers, and the record of what changed stays.",
  },
  {
    head: "Help is decided by the committee.",
    text: "A family's request for medical, school or monthly help is decided by the Zakat Committee on the need and the bill in front of it. The family's name stays private: the committee sees a code, and only the Accountant and the Head of the Zakat Committee see who it is.",
  },
  {
    head: "Money goes where the need is.",
    text: "Hospital bills are paid to the hospital. School and college fees are paid to the school or college. Monthly help goes by bank transfer to the household's own account.",
  },
  {
    head: "The books are open to members.",
    text: "Every member has a portal with their own receipts and passbook, the appeals that are open, the notices, and the accounts as they stand.",
  },
  {
    head: "Contributions are domestic only.",
    text: "The Society takes money only from Indian bank accounts and UPI, into its own current account. Pewe's people abroad give through family at home, and the receipt is made in their name.",
  },
];

export default async function AboutPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const lang = await pageLang((await searchParams).lang);
  const say = { lang: HTML_LANG[lang], dir: RTL[lang] ? ("rtl" as const) : undefined };
  const t = ABOUT[lang];
  const contacts = officeContacts();
  return (
    <>
      <section className={`${pewe.section} ${p.head}`}>
        <PageTools lang={lang} guide={t.guide} />
        <div className={p.headGrid}>
          <div>
            <p className={pewe.eyebrow} {...say}>
              {t.eyebrow}
            </p>
            <h1 className={p.title} {...say}>
              {t.title} <em>{t.titleEm}</em>
            </h1>
            <p className={pewe.text}>
              A public trust of Village Pewe, Taluka Guhagar, District Ratnagiri, registered under the Maharashtra Public
              Trusts Act, 1950. Since {SOCIETY.foundedYear} it has collected Zakat and donations from Pewe&rsquo;s people at
              home and abroad, stood behind families in need, and carried the village&rsquo;s own works: water, roads,
              lights and wells.
            </p>
            <p className={pewe.text}>
              Pewe&rsquo;s people work in Mumbai, Dubai, Riyadh and beyond, and they still give at home. The Society
              gives that money one door and one book.
            </p>
            <div className={p.headActions}>
              <a className={pewe.primary} href="#committee">
                {t.buttons!.committee}
              </a>
              <a className={pewe.secondary} href="/accounts">
                {t.buttons!.accounts}
              </a>
            </div>
          </div>
          <div className={`${pewe.plate} ${p.nameplate}`}>
            <div className={p.nameplateSeal}>
              <Seal size={72} />
              <div>
                <p className={p.nameEn}>{SOCIETY.name}</p>
                <p className={p.nameMr}>{SOCIETY.nameMarathi}</p>
                <p className={p.nameUr} dir="rtl" lang="ur">
                  {SOCIETY.nameUrdu}
                </p>
              </div>
            </div>
            <dl className={pewe.facts}>
              <div>
                <dt>Public Trust Reg.</dt>
                <dd>{SOCIETY.registrationNo}</dd>
              </div>
              <div>
                <dt>Society Reg.</dt>
                <dd>{SOCIETY.societyRegNo}</dd>
              </div>
              <div>
                <dt>Established</dt>
                <dd>{SOCIETY.foundedYear}</dd>
              </div>
              <div>
                <dt>Registered office</dt>
                <dd>
                  {SOCIETY.address.line1}, {SOCIETY.address.line2}, {SOCIETY.address.line3}, {SOCIETY.address.state}, PIN {SOCIETY.address.pin}
                </dd>
              </div>
              <div>
                <dt>Office</dt>
                <dd>
                  <ContactLines contacts={contacts} />
                </dd>
              </div>
              <div>
                <dt>Contributions</dt>
                <dd>Domestic only</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ what it is for */}
      <section className={`${pewe.section} ${pewe.sectionAlt}`}>
        <div>
          <h2 className={pewe.sectionTitle} {...say}>
            {t.h2.what}
          </h2>
          <p className={pewe.text}>
            The trust was set up for three things: to develop the village, to collect and distribute Zakat, and to carry
            out welfare projects. Everything the Society does falls under one of them.
          </p>
          <ul className={pewe.threeHeads}>
            {THREE_HEADS.map((h) => (
              <li key={h.key}>
                <a className={pewe.threeHead} href={HEAD_PAGE[h.key] ?? "/"}>
                  <p className={pewe.threeHeadHinglish}>{h.hinglish}</p>
                  <h3 className={pewe.threeHeadTitle}>{h.title}</h3>
                  <p className={pewe.threeHeadLine}>{h.line}</p>
                  <p className={pewe.threeHeadFigure}>{h.figure}</p>
                  <p className={pewe.threeHeadLabel}>{h.figureLabel}</p>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ------------------------------------------------ how it runs */}
      <section className={pewe.section}>
        <div>
          <h2 className={pewe.sectionTitle} {...say}>
            {t.h2.runs}
          </h2>
          <p className={pewe.text}>
            The Society keeps its record in its own office system, built on these rules. Right now{" "}
            {STATEMENT.stipendHouseholds} households receive monthly help through it, paid straight to their own bank
            account.
          </p>
          <ul className={p.rules}>
            {RULES.map((r) => (
              <li key={r.head}>
                <h3 className={p.ruleHead}>{r.head}</h3>
                <p className={p.ruleText}>{r.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ------------------------------------------------ the committee */}
      <section id="committee" className={`${pewe.section} ${pewe.sectionAlt}`}>
        <div>
          <h2 className={pewe.sectionTitle} {...say}>
            {t.h2.committee}
          </h2>
          <p className={pewe.text}>
            The general election for Pewe was held on {COMMITTEE.electionDate}. {COMMITTEE.voted} of the{" "}
            {COMMITTEE.registered} registered members voted, and {COMMITTEE.elected} were returned. On{" "}
            {COMMITTEE.meetingDate} they appointed six office bearers, for two years.
          </p>
          <dl className={pewe.electionStats}>
            {COMMITTEE.stats.map((s) => (
              <div key={s.l}>
                <dd>{s.v}</dd>
                <dt>{s.l}</dt>
              </div>
            ))}
          </dl>
          <h3 className={pewe.subTitle}>Office bearers</h3>
          <ul className={pewe.officers}>
            {COMMITTEE.officers.map((o) => (
              <li key={o.post}>
                <p className={pewe.officerPost}>{o.post}</p>
                <p className={pewe.officerName}>{o.name}</p>
              </li>
            ))}
          </ul>
          <h3 className={pewe.subTitle}>The three committees</h3>
          <ul className={pewe.committees}>
            {COMMITTEE.committees.map((c) => (
              <li key={c.name}>
                <p className={pewe.committeeName}>{c.name}</p>
                <p className={pewe.committeeLead}>Led by {c.lead}</p>
                {c.does && <p className={pewe.committeeDoes}>{c.does}</p>}
              </li>
            ))}
          </ul>
          <div className={pewe.members}>
            <p className={pewe.officerPost}>Members of the committee</p>
            <p className={pewe.membersNames}>{COMMITTEE.members.join(" · ")}</p>
          </div>
          <p className={pewe.committeeNote}>
            Every committee head and member reports to the President. Office bearers serve two years, with a review of the
            work after the first. From the minutes of the meeting of {COMMITTEE.meetingDate}.{" "}
            <a href="/minutes">Read the minutes →</a>
          </p>
        </div>
      </section>

      {/* ------------------------------------------------ contact */}
      <section id="contact" className={pewe.section}>
        <div className={pewe.split}>
          <div>
            <h2 className={pewe.sectionTitle} {...say}>
              {t.h2.contact}
            </h2>
            <p className={pewe.text}>
              The office&rsquo;s numbers, WhatsApp, the map, namaz and the bus are all on one place:{" "}
              <a href="/#today">Pewe today →</a>
            </p>
            <dl className={pewe.facts}>
              <div>
                <dt>Address</dt>
                <dd>
                  {SOCIETY.address.line1}, {SOCIETY.address.line2}, {SOCIETY.address.line3}, {SOCIETY.address.state}, PIN {SOCIETY.address.pin}
                </dd>
              </div>
              <div>
                <dt>Members</dt>
                <dd>
                  <a href="/members">The members&rsquo; portal →</a>
                </dd>
              </div>
            </dl>
          </div>
          <figure className={pewe.figure}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/hero/hero.jpg"
              alt="The Community Building across the paddy, with the forested hill behind, in the monsoon"
              loading="lazy"
            />
            <figcaption>Pewe in the monsoon: the Community Building across the paddy.</figcaption>
          </figure>
        </div>
      </section>
    </>
  );
}
