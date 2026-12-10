import { HTML_LANG, RTL, type Lang } from "@/lib/lang";
import { SOCIETY } from "@/lib/site";
import { COMPLETED_WORKS, IMPACT } from "@/lib/record";
import { LIVE } from "@/lib/i18n/live";
import { FindBox } from "@/components/site/find-box";
import { LabelRow, Roll } from "./label-row";
import { Counter } from "./counter";
import l from "./shell.module.css";
import s from "./sections.module.css";

const Arrow = ({ rtl }: { rtl: boolean }) => <span aria-hidden="true">{rtl ? "←" : "→"}</span>;

const ZAKAT: Record<Lang, string> = { en: "Zakat", hn: "Zakat", hi: "ज़कात", mr: "जकात", ur: "زکوٰۃ" };

/** 05, Ask Pewe anything: one huge box on ink, the mic in it, examples under it, the answer right here. */
export function Ask({ lang }: { lang: Lang }) {
  const w = LIVE[lang];
  return (
    <section className={s.section} id="ask" data-section="5" data-name={w.sections[4]} data-tone="ink" aria-labelledby="ask-h" lang={HTML_LANG[lang]} dir={RTL[lang] ? "rtl" : undefined}>
      <div className={l.wrap}>
        <LabelRow n={5} name={w.sections[4]} status="● ● ●" />
        <h2 className={`${s.h2} ${l.rise}`} id="ask-h" data-reveal-rise>
          <span>
            <span>{w.askTitle}</span>
          </span>
        </h2>
        <p className={s.lead}>{w.askLine}</p>
        <div className={s.askBox} data-tour="find">
          <FindBox lang={lang} skin="live" />
        </div>
      </div>
    </section>
  );
}

const Torn = () => (
  <div className={s.torn} aria-hidden="true">
    <svg viewBox="0 0 1200 24" preserveAspectRatio="none">
      <path
        fill="currentColor"
        d="M0 24V14l18-6 14 7 22-9 16 5 20-8 12 9 26-6 18 4 14-8 24 7 16-5 20 6 18-9 22 8 12-4 26 7 14-8 20 5 16-7 24 9 18-6 14 5 22-8 16 7 20-5 14 6 26-9 12 8 22-4 18 6 16-8 20 7 24-5 14 4 18-9 22 8 16-6 20 7 12-5 26 6 14-8 18 7 22-6 16 5 20-7 14 8 24-6 18 5 16-9 20 8 22-5 14 6 18-7 26 8 12-6 20 5 16-8 22 7 18-5 14 6 24-9 16 8 20-6 22 7 14-5 18 6V24Z"
      />
    </svg>
  </div>
);

/**
 * 06, the Society: a torn edge leads in; the numbers (the works done, the
 * families and patients helped, the year it began) in big tall digits that
 * count up; how Zakat reaches a family, one step at a time as the page
 * scrolls (WAIT, then DONE); Donate, and Ask for help in private; the two
 * registrations; and the pages about the Society.
 */
export function Society({ lang }: { lang: Lang }) {
  const w = LIVE[lang];
  const rtl = RTL[lang];
  const stats = [
    { n: String(COMPLETED_WORKS.length), k: w.works },
    { n: IMPACT.families, k: w.families },
    { n: IMPACT.patients, k: w.patients },
    { n: String(SOCIETY.foundedYear), k: w.since },
  ];
  const photos = [
    { ph: "var(--l-lat)", file: "zakat-1-giving.jpg" },
    { ph: "var(--l-gold)", file: "zakat-2-committee.jpg" },
    { ph: "#6fb08f", file: "zakat-3-family.jpg" },
    { ph: "#a9b8c9", file: "zakat-4-accounts.jpg" },
  ];
  return (
    <section className={s.section} id="society" data-section="6" data-name={w.sections[5]} data-tone="paper" data-keep aria-labelledby="society-h" lang={HTML_LANG[lang]} dir={rtl ? "rtl" : undefined}>
      <Torn />
      <div className={l.wrap}>
        <LabelRow n={6} name={w.sections[5]} status={`${w.since} ${SOCIETY.foundedYear}`} />
        <h2 className={`${s.h2} ${l.rise}`} id="society-h" data-reveal-rise>
          <span>
            <span>{w.societyTitle}</span>
          </span>
        </h2>

        <dl className={s.stats}>
          {stats.map((x, i) => (
            <div key={x.k} className={s.stat} data-reveal style={{ ["--i" as string]: i }}>
              <dt className={s.statK}>{x.k}</dt>
              <dd className={s.statN} style={{ margin: 0, order: -1 }}>
                <Counter value={x.n} />
              </dd>
            </div>
          ))}
        </dl>

        <div className={s.zakat} data-zakat>
          <div className={s.zStick}>
            <div>
              <p className={l.mono} style={{ margin: "0 0 14px" }}>
                {ZAKAT[lang]}
              </p>
              <h3 className={`${s.h2}`} style={{ fontSize: "clamp(36px, calc(6 * var(--vw)), 76px)", marginBottom: 22 }}>
                {w.zakatTitle}
              </h3>
              <ol className={s.zSteps}>
                {w.steps.map((step, i) => (
                  <li key={step} className={s.zStep} data-zstep={i} data-state="done">
                    <b>{step}</b>
                    <span className={`${l.pill} ${s.zPill} ${l.pillDone}`} data-pill data-wait={w.waiting} data-done={w.done}>
                      {w.done}
                    </span>
                    <p>{w.stepLines[i]}</p>
                  </li>
                ))}
              </ol>
            </div>
            <div className={s.zPhotos} aria-hidden="true">
              {photos.map((p, i) => (
                <div key={p.file} className={`${l.photo} ${s.zPhoto}`} data-zphoto={i} data-on={i === 3 || undefined} style={{ ["--ph" as string]: p.ph }}>
                  <span className={l.photoTag}>
                    {w.placeholder} · {p.file}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className={s.care}>
          <div className={s.careBtns}>
            <a className={`${l.btn} ${l.lat} ${l.big}`} href="/give">
              <Roll>{w.donate}</Roll>
            </a>
            <a className={`${l.btn} ${l.ink} ${l.big}`} href="/request">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <rect x="5" y="11" width="14" height="10" rx="2" />
                <path d="M8 11V8a4 4 0 0 1 8 0v3" />
              </svg>
              <Roll>{w.askHelp}</Roll>
            </a>
          </div>
          <p>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <rect x="5" y="11" width="14" height="10" rx="2" />
              <path d="M8 11V8a4 4 0 0 1 8 0v3" />
            </svg>
            {w.private}
          </p>
        </div>

        <p className={s.trust}>
          <span>
            {w.trust} <b dir="ltr">{SOCIETY.registrationNo}</b>
          </span>
          <span>
            {w.society} <b dir="ltr">{SOCIETY.societyRegNo}</b>
          </span>
        </p>
        <nav className={s.linksRow} aria-label={w.societyTitle}>
          <a className={s.more} href="/about">
            {w.links.about} <Arrow rtl={rtl} />
          </a>
          <a className={s.more} href="/history">
            {w.links.history} <Arrow rtl={rtl} />
          </a>
          <a className={s.more} href="/works">
            {w.links.works} <Arrow rtl={rtl} />
          </a>
          <a className={s.more} href="/about#committee">
            {w.links.committee} <Arrow rtl={rtl} />
          </a>
          <a className={s.more} href="/minutes">
            {w.links.minutes} <Arrow rtl={rtl} />
          </a>
        </nav>
      </div>
    </section>
  );
}
