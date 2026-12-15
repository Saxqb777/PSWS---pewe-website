import { Go } from "@/components/site/go";
import type { Metadata } from "next";
import type { Lang } from "@/lib/lang";
import { HTML_LANG, RTL } from "@/lib/lang";
import { pageLang } from "@/lib/lang-server";
import { PageHead } from "@/components/site/page-head";
import { SOCIETY } from "@/lib/site";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";

export const metadata: Metadata = {
  title: "Privacy",
  description:
    "What pewe-psws.com keeps about you, what Google sign-in shares with it, who sees it, and how to have your details removed.",
};

const HEAD: Record<Lang, { title: string; em: string }> = {
  en: { title: "Your", em: "privacy" },
  hn: { title: "Aapki", em: "privacy" },
  hi: { title: "आपकी", em: "गोपनीयता" },
  mr: { title: "तुमची", em: "गोपनीयता" },
  ur: { title: "آپ کی", em: "رازداری" },
  ar: { title: "خصوصيتك", em: "" },
};

/** When this page last changed: say so at the top, and change it with the words. */
const UPDATED = "13 December 2026";

const PARTS: { head: string; lines: string[] }[] = [
  {
    head: "Reading the site needs no account.",
    lines: [
      "Anyone can read every page and use every form without signing in. The site has no advertising and no tracking tools.",
      "Your phone keeps a few small settings so the site remembers them: your language, the text size, the daily cards you chose. They stay on your phone, and clearing the browser's data removes them.",
      "If you turn on Pewe's phone notifications, the site keeps the address your browser gives for sending them, and nothing else. Turn them off in your browser at any time.",
    ],
  },
  {
    head: "What you type in a form goes to the PSWS office, for that one thing.",
    lines: [
      "When you ask for help, make a Pewe card, list a business, send a notice or answer a meeting invite, what you type goes to the PSWS office and is used only for what you asked.",
      "A family's request for help stays private: the committee decides on a code, and only the Accountant and the Head of the Zakat Committee see who it is.",
      "Some tools use a trusted outside service to do their work, for example to read a payment screenshot or to write a business card in Marathi. Only what that tool needs is sent: a phone number never is.",
      "The Gram Panchayat letters are made on your own phone. The site does not send or save them. If you press Correct my English or Write it in proper Marathi, only the letter's subject and details are sent to that outside service to tidy the words: never your name, wadi or mobile, and nothing is kept.",
    ],
  },
  {
    head: "Signing in with Google: only your name and email.",
    lines: [
      "Members and the committee can sign in with Google. Google tells the site your name and your email address, and that the email is really yours. The site never sees your Google password, your contacts, your photos or anything else in your Google account.",
      "The email is used only to know who you are: a committee member goes to their office account, and a member's request to join is shown to the committee, who say yes or no.",
      "To stop the site getting your Google sign-in, remove pewe-psws.com in your Google Account under Security, then Your connections to third-party apps and services.",
    ],
  },
  {
    head: "Who sees it, and where it is kept.",
    lines: [
      "Only the PSWS office and committee, and each person only what their work needs. Your details are never sold, and never given to anyone else unless the law requires it.",
      "The site and its records are kept with the website's hosting and database services, over secure connections.",
    ],
  },
  {
    head: "Seeing, correcting or removing your details.",
    lines: [
      "Ask the PSWS office, through the contacts on the Who we are page, to show you what the site holds about you, to correct it, or to remove it. Receipts for money given are part of the Society's accounts, and the law asks the Society to keep those.",
    ],
  },
];

/** The privacy page: plain words on what the site keeps, what Google sign-in shares, and who sees it. */
export default async function PrivacyPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const lang = await pageLang((await searchParams).lang);
  const say = { lang: HTML_LANG[lang], dir: RTL[lang] ? ("rtl" as const) : undefined };
  // the body is in English: in Urdu it keeps its own direction, so a full stop stays at the end
  const en = { lang: "en", dir: "ltr" as const };
  const h = HEAD[lang];
  return (
    <>
      <PageHead lang={lang} title={h.title} em={h.em} />
      <section className={`${pewe.section} ${p.head}`}>
        <div {...say}>
          <p className={pewe.text} {...en}>
            pewe-psws.com is the website of {SOCIETY.name}, a public trust of Village Pewe, Taluka Guhagar, District
            Ratnagiri. This page says, in plain words, what the website keeps about you and why.
          </p>
          <p className={pewe.text} {...en}>
            <small>Last changed {UPDATED}.</small>
          </p>
        </div>
      </section>
      {PARTS.map((x, i) => (
        <section key={x.head} className={`${pewe.section} ${i % 2 === 0 ? pewe.sectionAlt : ""}`}>
          <div {...en}>
            <h2 className={pewe.sectionTitle}>{x.head}</h2>
            {x.lines.map((line) => (
              <p key={line} className={pewe.text}>
                {line}
              </p>
            ))}
          </div>
        </section>
      ))}
      <section className={pewe.section}>
        <div {...en}>
          <p className={pewe.text}>
            <Go href="/about#contact">Contact the PSWS office</Go>
          </p>
        </div>
      </section>
    </>
  );
}
