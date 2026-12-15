import { Go } from "@/components/site/go";
import { HTML_LANG, RTL, type Lang } from "@/lib/lang";
import { HISTORY } from "@/lib/i18n/history";
import { dayNumberIST } from "@/lib/namaz";
import { LIVE } from "@/lib/i18n/live";
import { LabelRow } from "./label-row";
import l from "./shell.module.css";
import s from "./sections.module.css";

/**
 * 11, Pewe's story: until the 1970s Pewe was reached by boat across the
 * Vashishti creek. The words come into focus as they are reached, a boat
 * crosses the creek as the page scrolls (--boat), and one fact from the
 * history a day leads to the History page and the 3D village.
 */
export function Story({ lang }: { lang: Lang }) {
  const w = LIVE[lang];
  const rtl = RTL[lang];
  const d = HISTORY[lang].didYouKnow;
  const fact = d.facts[dayNumberIST(new Date()) % d.facts.length];
  return (
    <section className={`${s.section} ${s.story}`} id="story" data-section="11" data-name={w.sections[7]} data-tone="brown" aria-labelledby="story-h" lang={HTML_LANG[lang]} dir={rtl ? "rtl" : undefined} data-story>
      <div className={l.wrap}>
        <LabelRow n={11} name={w.sections[7]} status="1970 → 2026" />
        <h2 className={l.sr} id="story-h">
          {w.storyTitle}
        </h2>
        <p className={s.storyLine} data-blur>
          {w.story[0]}
        </p>
        <p className={s.storyText} data-blur>
          {w.story[1]}
        </p>
      </div>

      <div className={s.creek} aria-hidden="true">
        <svg className={s.water} viewBox="0 0 1200 90" preserveAspectRatio="none">
          <path d="M0 22 C 150 8, 300 34, 450 20 S 750 8, 900 22 S 1100 34, 1200 18 V 90 H 0 Z" fill="#d3c29e" />
          <path d="M0 40 C 200 30, 400 52, 600 40 S 1000 30, 1200 42" stroke="#7a4e2d" strokeOpacity="0.35" strokeWidth="2" fill="none" />
          <path d="M80 62h90M380 70h120M760 60h80M980 72h110" stroke="#7a4e2d" strokeOpacity="0.3" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <svg className={s.boat} viewBox="0 0 120 70">
          <path d="M6 48h108l-16 18H22Z" fill="#2a1f17" />
          <path d="M58 48V6l40 38Z" fill="#f7f3ea" />
          <path d="M56 48V10L26 44Z" fill="#cfa24b" />
          <rect x="56" y="4" width="3" height="44" fill="#2a1f17" />
        </svg>
      </div>

      <div className={l.wrap}>
        <p className={s.storyText} data-blur style={{ marginBottom: 36 }}>
          {w.story[2]}
        </p>
        <div className={s.storyGrid}>
          <div className={s.fact} data-reveal>
            <span className={l.mono}>{w.didYouKnow}</span>
            <p>{fact}</p>
            <div className={s.tileLinks}>
              <Go className={`${l.btn} ${l.ink}`} href="/history">
                {w.historyLink}
              </Go>
              <Go className={`${l.btn} ${l.ghost}`} href="/village">
                {w.village3d}
              </Go>
            </div>
          </div>
          <div className={`${l.photo} ${s.storyPhoto}`} data-reveal style={{ ["--i" as string]: 1 }} aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element -- a real photograph of Pewe, the same one the About page shows */}
            <img src="/images/hero/hero.jpg" alt="" loading="lazy" className={s.storyImg} />
          </div>
        </div>
      </div>
    </section>
  );
}
