import { EMERGENCY, SOCIETY } from "@/lib/site";
import { Seal } from "@/components/seal";
import { ContactLines } from "@/components/site/contact-links";
import { officeContacts } from "@/lib/erp/contacts";
import { HTML_LANG, RTL, type Lang } from "@/lib/lang";
import { BAR_WORDS, NAV_GROUPS, PLACES_NAV, type Place } from "@/lib/nav";
import { NUMBERS } from "@/lib/i18n/numbers";
import pewe from "@/components/pewe/pewe.module.css";
import f from "./footer.module.css";

const WORDS: Record<Lang, { office: string; reg: string }> = {
  en: { office: "PSWS office", reg: "Public Trust Reg." },
  hn: { office: "PSWS office", reg: "Public Trust Reg." },
  hi: { office: "PSWS दफ़्तर", reg: "पब्लिक ट्रस्ट रजि." },
  mr: { office: "PSWS कार्यालय", reg: "सार्वजनिक न्यास नों." },
  ur: { office: "PSWS دفتر", reg: "پبلک ٹرسٹ رجسٹریشن" },
};

/** Every page's footer: the emergency numbers to call, the office, and the same three groups as the menu. */
export function SiteFooter({ lang = "en" }: { lang?: Lang }) {
  const t = BAR_WORDS[lang];
  const w = WORDS[lang];
  const sos = NUMBERS[lang].sos;
  return (
    <footer className={pewe.footer} lang={HTML_LANG[lang]} dir={RTL[lang] ? "rtl" : undefined}>
      <div className={pewe.footerInner}>
        <div>
          <div className={pewe.footerId}>
            <Seal size={56} />
            <div>
              <p className={pewe.footerName}>{SOCIETY.name}</p>
              <p className={pewe.footerAlt}>{SOCIETY.nameMarathi}</p>
              <p className={pewe.footerAlt} dir="rtl" lang="ur">
                {SOCIETY.nameUrdu}
              </p>
            </div>
          </div>
          <p className={f.head}>{t.emergency}</p>
          <div className={f.sos}>
            {EMERGENCY.map((x) => (
              <a key={x.number} href={`tel:${x.number}`}>
                <b>{x.number}</b> {sos[x.number] ?? x.name}
              </a>
            ))}
          </div>
          <p className={f.head}>{w.office}</p>
          <p className={pewe.footerSmall}>
            <ContactLines contacts={officeContacts()} />
            <br />
            {SOCIETY.address.line1}, {SOCIETY.address.line2}, {SOCIETY.address.line3}, {SOCIETY.address.state}, PIN {SOCIETY.address.pin}
          </p>
          <p className={pewe.footerSmall}>
            {w.reg} {SOCIETY.registrationNo} · Society Reg. {SOCIETY.societyRegNo} · Est. {SOCIETY.foundedYear}
          </p>
        </div>
        <nav className={pewe.footerCols} aria-label="More">
          {NAV_GROUPS.map((g) => (
            <div key={g.id}>
              <p className={pewe.footerHead}>
                {g.name[lang]} {lang === "en" && <span>{g.line}</span>}
              </p>
              {g.places.map((k) => {
                const x: Place = PLACES_NAV[k];
                return (
                  <a key={k} href={x.href}>
                    {x.name[lang]}
                  </a>
                );
              })}
            </div>
          ))}
          <div>
            <p className={pewe.footerHead}>{t.signIn}</p>
            <a href="/">{t.home}</a>
            <a href="/about#committee">The committee</a>
            <a href="/minutes">Minutes</a>
            <a href="/erp/login">{t.signIn}</a>
          </div>
        </nav>
      </div>
    </footer>
  );
}
