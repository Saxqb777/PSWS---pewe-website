import { siteHighlights } from "@/lib/erp/notices";
import pewe from "@/components/pewe/pewe.module.css";
import daily from "@/components/site/daily.module.css";
import pagesCss from "@/components/site/pages.module.css";
import { SiteBar, BottomSpace } from "@/components/site/bar";
import { SiteFooter } from "@/components/site/footer";
import { pageLang } from "@/lib/lang-server";
import { IdleVillage } from "@/components/site/idle-village";
import { IdleHome } from "@/components/site/idle-home";
import { OfflineReady } from "@/components/site/offline-ready";
import { HeadFrame, PageHead } from "@/components/site/page-head";
import { Related } from "@/components/site/related";
import { CloseLine } from "@/components/site/close-line";

/** The pages share the front page's paper, bars and footer, in the reader's language. */
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const lang = await pageLang();
  return (
    <div className={`${pewe.site} ${pewe.pages} ${daily.pages} ${pagesCss.pages} pewe-frame`}>
      <SiteBar lang={lang} notices={await siteHighlights()} />
      <HeadFrame>
        <PageHead lang={lang} />
        <main>{children}</main>
      </HeadFrame>
      <Related lang={lang} />
      <CloseLine lang={lang} />
      <SiteFooter lang={lang} />
      <BottomSpace />
      <IdleVillage lang={lang} />
      <IdleHome />
      <OfflineReady />
    </div>
  );
}
