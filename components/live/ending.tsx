import { Go } from "@/components/site/go";
import type { ReactNode } from "react";
import { HTML_LANG, RTL, type Lang } from "@/lib/lang";
import type { TodayFacts } from "@/lib/erp/today";
import { EMERGENCY, FACEBOOK_URL, SOCIETY } from "@/lib/site";
import { WA_GROUP_URL } from "@/lib/social";
import { officeContacts } from "@/lib/erp/contacts";
import { pushPublicKey } from "@/lib/erp/push";
import { NUMBERS } from "@/lib/i18n/numbers";
import { LIVE, TOGETHER_ALL } from "@/lib/i18n/live";
import { NAV_GROUPS } from "@/lib/nav";
import { GREETING, WA_HELLO, smsLink, waLink } from "@/components/site/contact-links";
import { CallIcon, WaIcon } from "@/components/site/contact-buttons";
import { PeweAlertsSettings } from "@/components/site/pewe-alerts";
import { GreetingChange } from "@/components/site/greeting";
import { InstallPewe } from "@/components/site/offline-ready";
import { UrduGreeting, UrduTogether } from "./urdu-greeting";
import { DirGrid } from "./dir-grid";
import { NewsTabs } from "./news-tabs";
import { LabelRow } from "./label-row";
import { FootClock } from "./foot-clock";
import l from "./shell.module.css";
import s from "./sections.module.css";

const Arrow = ({ rtl }: { rtl: boolean }) => <span aria-hidden="true">{rtl ? "←" : "→"}</span>;
const MAP = "https://www.google.com/maps/search/?api=1&query=17.559,73.2427";

/**
 * 12, everything else: every page on Pewe in its four groups as big icon
 * tiles (this replaces the old "every page" block and the footer's lists),
 * then the news in four tabs, the drivers to call, the WhatsApp group and
 * Facebook, and the map.
 */
export function Everything({ lang, f, children }: { lang: Lang; f: TodayFacts; children?: ReactNode }) {
  const w = LIVE[lang];
  const rtl = RTL[lang];
  const pages = NAV_GROUPS.reduce((n, g) => n + g.places.length, 0);
  /** drivers only: the driving school and RTO work have their own place on the transport page */
  const drivers = f.transport.filter((x) => x.field === "transport");
  const tabs = [
    { id: "local", name: "Guhagar", items: f.news ? [{ title: f.news, url: "/news#guhagar" }] : [], more: "/news#guhagar" },
    { id: "toi", name: "Times of India", items: f.papers.toi, more: "/news#papers" },
    { id: "kokan", name: "Kokan Katta", items: f.papers.kokan, more: "/news#papers" },
    { id: "inquilab", name: "Inquilab", items: f.papers.inquilab, more: "/news#papers", urdu: true },
  ].filter((t) => t.items.length);
  return (
    <section className={s.section} id="everything" data-section="12" data-name={w.sections[8]} data-tone="paper" aria-labelledby="everything-h" lang={HTML_LANG[lang]} dir={rtl ? "rtl" : undefined}>
      <div className={l.wrap}>
        <LabelRow n={12} name={w.sections[8]} status={<span dir="ltr">{pages}</span>} />
        <h2 className={`${s.h2} ${l.rise}`} id="everything-h" data-reveal-rise>
          <span>
            <span>{w.everything}</span>
          </span>
        </h2>
        <DirGrid lang={lang} />

        <div className={s.extras}>
          <div className={s.box} data-reveal>
            <h3 className={l.mono}>{w.newsTabs}</h3>
            {tabs.length ? (
              <NewsTabs tabs={tabs} label={w.newsTabs} />
            ) : (
              <Go className={s.more} href="/news">
                {w.newsTabs} <Arrow rtl={rtl} />
              </Go>
            )}
          </div>
          <div style={{ display: "grid", gap: 12 }}>
            {drivers.length > 0 && (
              <div className={s.box} data-reveal style={{ ["--i" as string]: 1 }}>
                <h3 className={l.mono}>{w.drivers}</h3>
                <ul className={s.people}>
                  {drivers.map((x) => (
                    <li key={x.id}>
                      <span>{x.title}</span>
                      {x.contact && (
                        <span style={{ display: "flex", gap: 6 }}>
                          <a className={`${l.btn} ${l.ink}`} href={`tel:+${x.contact}`} aria-label={`${w.call}: ${x.title}`}>
                            <CallIcon size={16} />
                            {w.call}
                          </a>
                          {/^91[6-9]/.test(x.contact) && (
                            <a
                              className={`${l.btn} ${s.wa}`}
                              href={waLink(x.contact, `${GREETING}\n\nI need a vehicle.`)}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`${w.wa}: ${x.title}`}
                            >
                              <WaIcon size={16} />
                              {w.wa}
                            </a>
                          )}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className={s.box} data-reveal style={{ ["--i" as string]: 2 }}>
              <h3 className={l.mono}>{w.together}</h3>
              <div className={s.socials}>
                <a className={`${l.btn} ${s.wa}`} href={WA_GROUP_URL} target="_blank" rel="noopener noreferrer">
                  <WaIcon size={18} />
                  {w.waGroup}
                </a>
                <a className={`${l.btn} ${l.ink}`} href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer">
                  {w.facebook}
                </a>
                <a className={`${l.btn} ${l.ghost}`} href={MAP} target="_blank" rel="noopener noreferrer">
                  {w.map}
                </a>
                <Go className={`${l.btn} ${l.ghost}`} href="/village">
                  {w.village3d}
                </Go>
              </div>
            </div>
          </div>
        </div>
        {/* Join in: the things Pewe does together */}
        {children && (
          <div className={s.join} data-reveal>
            {children}
          </div>
        )}
      </div>
    </section>
  );
}

const Star = () => (
  <svg className={s.star} viewBox="0 0 24 24" aria-hidden="true">
    <path fill="currentColor" d="M12 0l2.6 8.4L23 12l-8.4 2.6L12 24l-2.6-8.4L1 12l8.4-3.6z" />
  </svg>
);

/**
 * 13, together: "Pewe, together" in the five; an endless outlined line of
 * the greeting in five scripts with a gold star between; and the three
 * ways to stay close: alerts on the phone, the WhatsApp group, Donate.
 */
export function Closing({ lang }: { lang: Lang }) {
  const w = LIVE[lang];
  const greet = (
    <>
      <span className={s.oItem}>
        Welcome to Pewe <Star />
      </span>
      <span className={s.oItem} lang="hi">
        पेवे में आपका स्वागत है <Star />
      </span>
      <span className={s.oItem}>
        <UrduGreeting className={s.ur} /> <Star />
      </span>
      {/* Arabic in the phone's own Arabic letters: no extra font fetched for this one line */}
      <span className={s.oItem} lang="ar" dir="rtl" style={{ fontFamily: '"Noto Naskh Arabic", "Geeza Pro", "Arabic Typesetting", serif' }}>
        مرحبًا بكم في بيوي <Star />
      </span>
      <span className={s.oItem} lang="mr">
        पेवेत आपले स्वागत आहे <Star />
      </span>
      <span className={s.oItem}>
        Pewe mein aapka swagat hai <Star />
      </span>
    </>
  );
  return (
    <section className={`${s.section} ${s.closing}`} id="together" data-section="13" data-name={w.sections[9]} data-tone="ink" aria-labelledby="together-h" lang={HTML_LANG[lang]} dir={RTL[lang] ? "rtl" : undefined}>
      <div className={l.wrap}>
        <LabelRow n={13} name={w.sections[9]} status="5 ●" />
        <h2 className={s.together} id="together-h">
          {TOGETHER_ALL.map((x) =>
            x.lang === "ur" ? (
              <span key={x.lang} lang="ur" data-reveal>
                <UrduTogether />
                <span className={l.sr}>{x.text}</span>
              </span>
            ) : (
              <span key={x.lang} lang={x.lang === "hn" ? "hi-Latn" : x.lang} data-reveal>
                {x.text}
              </span>
            ),
          )}
        </h2>
        <div className={s.acts}>
          <PeweAlertsSettings lang={lang} publicKey={pushPublicKey()} className={`${l.btn} ${l.acc} ${l.big}`} />
          <a className={`${l.btn} ${l.paper} ${l.big}`} href={WA_GROUP_URL} target="_blank" rel="noopener noreferrer">
            <WaIcon size={22} />
            {w.waGroup}
          </a>
          <Go className={`${l.btn} ${l.ghost} ${l.big}`} href="/give">
            {w.donate}
          </Go>
        </div>
      </div>
      <div className={s.outline} aria-hidden="true">
        <div className={s.oTrack}>
          <span style={{ display: "inline-flex" }}>{greet}</span>
          <span style={{ display: "inline-flex" }} aria-hidden="true">
            {greet}
          </span>
        </div>
      </div>
    </section>
  );
}

/**
 * The footer, over the creek at dusk (a drawing until the photograph
 * comes): 108, 112 and 101 as big buttons; the office by call, WhatsApp
 * and SMS; the address, the map and Pewe's clock; and the sign-ins and the
 * phone's own settings (alerts, the greeting in messages, the app).
 */
export function Foot({ lang }: { lang: Lang }) {
  const w = LIVE[lang];
  const sos = NUMBERS[lang].sos;
  const rtl = RTL[lang];
  const a = SOCIETY.address;
  return (
    <footer className={l.foot} lang={HTML_LANG[lang]} dir={rtl ? "rtl" : undefined}>
      <div className={l.footSky} aria-hidden="true">
        <svg viewBox="0 0 1200 120" preserveAspectRatio="none">
          <path fill="currentColor" d="M0 60 C 60 30, 120 40, 180 52 S 300 20, 380 44 S 520 50, 600 30 S 760 40, 840 50 S 1000 24, 1080 40 S 1160 50, 1200 44 V 120 H 0 Z" />
        </svg>
      </div>
      <div className={`${l.wrap} ${l.footIn}`}>
        <div>
          <h2 className={l.mono} style={{ margin: "0 0 14px" }}>
            {w.emergency}
          </h2>
          <div className={l.sos}>
            {EMERGENCY.map((x) => (
              <a key={x.number} className={l.sosBtn} href={`tel:${x.number}`}>
                <b dir="ltr">{x.number}</b>
                <span>{sos[x.number] ?? x.name}</span>
              </a>
            ))}
          </div>
        </div>

        <div className={l.footGrid}>
          <div>
            <h3 className={l.mono}>{w.office}</h3>
            <div style={{ display: "grid", gap: 10 }}>
              {officeContacts().map((c) => (
                <div key={c.tel} className={l.footRow}>
                  <Go className={`${l.btn} ${l.paper}`} href={c.tel}>
                    <CallIcon size={18} />
                    <span dir="ltr">{c.shown}</span>
                  </Go>
                  {c.wa && (
                    <a className={`${l.btn} ${s.wa}`} href={waLink(c.wa, WA_HELLO)} target="_blank" rel="noopener noreferrer" aria-label={`${w.wa} ${c.shown}`}>
                      <WaIcon size={18} />
                      {w.wa}
                    </a>
                  )}
                  {c.wa && (
                    <Go className={`${l.btn} ${l.ghost}`} href={smsLink(c.wa, WA_HELLO)} aria-label={`${w.sms} ${c.shown}`}>
                      {w.sms}
                    </Go>
                  )}
                </div>
              ))}
            </div>
          </div>
          <div>
            <h3 className={l.mono}>{w.address}</h3>
            <address className={l.addr}>
              {SOCIETY.name}
              <br />
              {a.line1}
              <br />
              Pewe, Taluka Guhagar, District Ratnagiri, {a.state} {a.pin}
            </address>
            <div className={l.footRow} style={{ marginTop: 14 }}>
              <a className={`${l.btn} ${l.ghost}`} href={MAP} target="_blank" rel="noopener noreferrer">
                {w.map}
              </a>
            </div>
            <p className={l.mono} style={{ margin: "18px 0 6px" }}>
              {w.peweTime}
            </p>
            <FootClock />
          </div>
          <div>
            <h3 className={l.mono}>{w.account}</h3>
            <div className={l.footRow}>
              <a className={`${l.btn} ${l.paper}`} href="/erp/login">
                {w.membersIn}
              </a>
              <a className={`${l.btn} ${l.ghost}`} href="/erp/login">
                {w.officeIn}
              </a>
              <PeweAlertsSettings lang={lang} publicKey={pushPublicKey()} className={l.setting} />
              <GreetingChange className={l.setting} />
              <InstallPewe lang={lang} className={l.install} />
            </div>
          </div>
        </div>

        <div className={l.footBase}>
          <span>
            {SOCIETY.name} · {w.trust} <span dir="ltr">{SOCIETY.registrationNo}</span> · {w.society} <span dir="ltr">{SOCIETY.societyRegNo}</span>
            <br />
            <span dir="ltr">© {new Date(Date.now() + 330 * 60000).getUTCFullYear()}</span> {SOCIETY.name}. {w.rights}
          </span>
          <span style={{ display: "flex", gap: 18 }}>
            <Go href="/about#committee">{w.links.committee}</Go>
            <Go href="/privacy">{w.links.privacy}</Go>
            <a href="#gate">
              {w.top} <span aria-hidden="true">↑</span>
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}
