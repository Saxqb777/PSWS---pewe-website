import { pageLang } from "@/lib/lang-server";
import type { Lang } from "@/lib/lang";
import pewe from "@/components/pewe/pewe.module.css";
import pg from "@/components/site/pages.module.css";
import { HeadFrame, PageHead, type Guide } from "@/components/site/page-head";
import type { IconName } from "@/components/site/place-icon";
import { InnerShell } from "@/components/live/inner-shell";
import d from "./door.module.css";

/** What the page head says: the title (the part in em in gold), one line under it, and the ? guide. */
export interface DoorHead {
  lang: Lang;
  title: string;
  em?: string;
  lede?: React.ReactNode;
  guide?: Guide;
  look?: "ask" | "give";
  /** the small line over the title, when the page is not in the menu */
  kicker?: string;
  icon?: IconName;
}

/**
 * The door: signing in, asking to join, the members' Pewe account and Ask
 * for help, all in the website's own look (the same header, page head,
 * footer and bottom bar as every page). The form sits on a plate; on a
 * phone the words come after it.
 */
export async function Door({
  head,
  children,
  plate,
  lang,
  dir,
  navLang,
}: {
  head: DoorHead;
  /** the page's language and writing direction, when not the site's English */
  lang?: string;
  dir?: "ltr" | "rtl";
  /** what the page says, beside the plate */
  children?: React.ReactNode;
  /** the form, on the plate */
  plate: React.ReactNode;
  /** the frame's language: the page's own, else the reader's last choice */
  navLang?: Lang;
}) {
  const frame = navLang ?? (await pageLang());
  return (
    <InnerShell lang={frame} className={d.door}>
      <HeadFrame>
        <main>
          <PageHead
            lang={head.lang}
            title={head.title}
            em={head.em}
            lede={head.lede}
            guide={head.guide}
            look={head.look}
            kicker={head.kicker}
            icon={head.icon}
          />
          <section className={`${pewe.section} ${pg.head} ${d.head}`}>
            <div className={`${pg.headGrid} ${d.grid}`} lang={lang} dir={dir}>
              <div className={`${pewe.plate} ${d.plate}`}>{plate}</div>
              <div className={d.lead}>{children}</div>
            </div>
          </section>
        </main>
      </HeadFrame>
    </InnerShell>
  );
}
