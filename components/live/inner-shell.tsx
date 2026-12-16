import type { ReactNode } from "react";
import { siteHighlights, type Highlight } from "@/lib/erp/notices";
import { peweMember } from "@/lib/erp/readers";
import type { Lang } from "@/lib/lang";
import { HOME } from "@/lib/i18n/home";
import { minutesNowIST } from "@/lib/namaz";
import { inTime } from "@/lib/in-time";
import { IdleVillage } from "@/components/site/idle-village";
import { IdleHome } from "@/components/site/idle-home";
import { OfflineReady } from "@/components/site/offline-ready";
import { Related } from "@/components/site/related";
import { CloseLine } from "@/components/site/close-line";
import pewe from "@/components/pewe/pewe.module.css";
import daily from "@/components/site/daily.module.css";
import pagesCss from "@/components/site/pages.module.css";
import { LiveHeader } from "./header";
import { Foot } from "./ending";
import { Dock } from "./dock";
import { DirGrid } from "./dir-grid";
import { Motion } from "./motion";
import { InnerMotion } from "./inner-motion";
import l from "./shell.module.css";
import i from "./inner.module.css";
import "../../app/live-fonts.css";

/**
 * The frame of every page but the front one, in the front page's look: the
 * same header (the page's name where the part counter is), the bottom bar
 * and menu on a phone, and the same footer. The page's own head and body go
 * in between; then the other pages of its group and the day's ayah.
 */
export async function InnerShell({ lang, children, className = "" }: { lang: Lang; children: ReactNode; className?: string }) {
  const notices = await inTime(peweMember().then(siteHighlights), 2500, [] as Highlight[]);
  return (
    <div className={`${l.live} ${i.inner} ${pewe.site} ${pewe.pages} ${daily.pages} ${pagesCss.pages} ${className} pewe-frame`} data-live data-inner>
      <LiveHeader lang={lang} at={minutesNowIST()} weather={null} notices={notices} guide={HOME[lang].guide} inner />
      <div className={i.top}>{children}</div>
      <Related lang={lang} />
      <CloseLine lang={lang} />
      <Foot lang={lang} />
      <Dock lang={lang}>
        <DirGrid lang={lang} />
      </Dock>
      <Motion />
      <InnerMotion />
      <IdleVillage lang={lang} />
      <IdleHome />
      <OfflineReady />
    </div>
  );
}
