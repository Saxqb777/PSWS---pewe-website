import { Go } from "@/components/site/go";
import { EMERGENCY, FACEBOOK_URL, SOCIETY } from "@/lib/site";
import { Seal } from "@/components/seal";
import { ContactLines } from "@/components/site/contact-links";
import { GreetingChange } from "@/components/site/greeting";
import { PeweAlertsSettings } from "@/components/site/pewe-alerts";
import { pushPublicKey } from "@/lib/erp/push";
import { officeContacts } from "@/lib/erp/contacts";
import { HTML_LANG, RTL, type Lang } from "@/lib/lang";
import { BAR_WORDS, GROUP_COLOUR, NAV_GROUPS, PLACES_NAV, type Place } from "@/lib/nav";
import { PlaceIcon, type IconName } from "./place-icon";
import { NUMBERS } from "@/lib/i18n/numbers";
import pewe from "@/components/pewe/pewe.module.css";
import f from "./footer.module.css";

const WORDS: Record<Lang, { office: string; reg: string; follow: string; facebook: string; whatsapp: string; phone: string; committee: string }> = {
  en: { office: "PSWS office", reg: "Public Trust Reg.", follow: "Follow us", facebook: "PSWS on Facebook", whatsapp: "PSWS WhatsApp group", phone: "On this phone", committee: "The committee" },
  hn: { office: "PSWS office", reg: "Public Trust Reg.", follow: "Humein follow kariye", facebook: "Facebook par PSWS", whatsapp: "PSWS WhatsApp group", phone: "Is phone par", committee: "Committee" },
  hi: { office: "PSWS दफ़्तर", reg: "पब्लिक ट्रस्ट रजि.", follow: "हमें फ़ॉलो कीजिए", facebook: "फ़ेसबुक पर PSWS", whatsapp: "PSWS व्हाट्सएप ग्रुप", phone: "इस फ़ोन पर", committee: "कमेटी" },
  mr: { office: "PSWS कार्यालय", reg: "सार्वजनिक न्यास नों.", follow: "आम्हाला फॉलो करा", facebook: "फेसबुकवर PSWS", whatsapp: "PSWS व्हॉट्सॲप ग्रुप", phone: "या फोनवर", committee: "समिती" },
  ur: { office: "PSWS دفتر", reg: "پبلک ٹرسٹ رجسٹریشن", follow: "ہمیں فالو کیجیے", facebook: "فیس بک پر PSWS", whatsapp: "PSWS واٹس ایپ گروپ", phone: "اس فون پر", committee: "کمیٹی" },
  ar: { office: "مكتب PSWS", reg: "تسجيل بابليك ترست", follow: "تابعنا", facebook: "PSWS على فيسبوك", whatsapp: "مجموعة PSWS على واتساب", phone: "على هذا الهاتف", committee: "اللجنة" },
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
          <p className={`${pewe.footerSmall} ${f.officeLine}`}>
            <ContactLines contacts={officeContacts()} />
            <br />
            {SOCIETY.address.line1}, {SOCIETY.address.line2}, {SOCIETY.address.line3}, {SOCIETY.address.state}, PIN {SOCIETY.address.pin}
          </p>
          <p className={f.head}>{w.follow}</p>
          <div className={f.follows}>
            <a className={f.social} href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer">
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="currentColor">
                <path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H8v3h2.5V21h3Z" />
              </svg>
              {w.facebook}
            </a>
            {/* through the Social media page, so the "only for Pewe" note is read before joining */}
            <Go className={`${f.social} ${f.wa}`} href="/social#psws">
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 20.5 5.3 16A8.5 8.5 0 1 1 8.4 19.2Z" />
                <path d="M9 8.5c0 3.5 2.8 6.5 6.5 6.5l.8-1.6-2-1-1 1a4 4 0 0 1-2.7-2.7l1-1-1-2Z" />
              </svg>
              {w.whatsapp}
            </Go>
          </div>
          <p className={f.head}>{w.phone}</p>
          <div className={f.phone}>
            <PeweAlertsSettings lang={lang} publicKey={pushPublicKey()} className={f.setting} />
            <GreetingChange className={f.setting} />
          </div>
          <p className={pewe.footerSmall}>
            {w.reg} {SOCIETY.registrationNo} · Society Reg. {SOCIETY.societyRegNo} · Est. {SOCIETY.foundedYear}
          </p>
        </div>
        <nav className={`${pewe.footerCols} ${f.cols}`} aria-label="More">
          {NAV_GROUPS.map((g) => (
            <div key={g.id} className={f.group} style={{ "--g": GROUP_COLOUR[g.id] } as React.CSSProperties}>
              {/* Papa's look: each group in its colour, each page with its picture */}
              <p className={`${pewe.footerHead} ${f.groupHead}`}>
                <span aria-hidden="true" className={f.groupMark} />
                {g.name[lang]}
              </p>
              {g.places.map((k) => {
                const x: Place = PLACES_NAV[k];
                return (
                  <Go key={k} href={x.href} className={f.iconLink}>
                    <PlaceIcon name={k as IconName} size={17} />
                    {x.name[lang]}
                  </Go>
                );
              })}
            </div>
          ))}
          <div>
            <p className={pewe.footerHead}>{t.signIn}</p>
            <Go href="/">{t.home}</Go>
            <Go href="/about#committee">{w.committee}</Go>
            <a href="/erp/login">{t.signIn}</a>
          </div>
        </nav>
      </div>
    </footer>
  );
}
