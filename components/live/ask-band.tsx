import { HTML_LANG, RTL, type Lang } from "@/lib/lang";
import { LIVE } from "@/lib/i18n/live";
import { FindBox } from "@/components/site/find-box";
import l from "./shell.module.css";
import s from "./sections.module.css";

/**
 * Ask Pewe anything, near the top of the front page: right under the first
 * screen and the moving news line, so the one box that answers everything is
 * a single scroll away (the mic and the answer are in it, as before).
 */
export function AskBand({ lang }: { lang: Lang }) {
  const w = LIVE[lang];
  return (
    <section className={`${s.section} ${s.askBand}`} id="ask-pewe" data-tone="paper" aria-labelledby="ask-h" lang={HTML_LANG[lang]} dir={RTL[lang] ? "rtl" : undefined}>
      <div className={l.wrap}>
        <div className={s.mcAsk} id="ask" data-tour="find" data-tone="ink" data-keep>
          <h2 className={s.mcAskTitle} id="ask-h">
            {w.askTitle}
          </h2>
          <p className={s.mcAskLine}>{w.askLine}</p>
          <FindBox lang={lang} skin="live" />
        </div>
      </div>
    </section>
  );
}
