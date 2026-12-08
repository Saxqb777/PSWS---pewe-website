import { siteHighlights } from "@/lib/erp/notices";
import pewe from "@/components/pewe/pewe.module.css";
import { SiteBar, PageTurn, BottomSpace } from "@/components/site/bar";
import { SiteFooter } from "@/components/site/footer";
import { pageLang } from "@/lib/lang-server";
import { IdleVillage } from "@/components/site/idle-village";
import { IdleHome } from "@/components/site/idle-home";
import { OfflineReady } from "@/components/site/offline-ready";
import { FamilyTabs } from "@/components/site/family-tabs";

/** The pages share the front page's paper, bars and footer, in the reader's language. */
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const lang = await pageLang();
  return (
    <div className={pewe.site}>
      <SiteBar lang={lang} notices={await siteHighlights()} />
      <FamilyTabs lang={lang} />
      <main>{children}</main>
      <PageTurn />
      <SiteFooter lang={lang} />
      <BottomSpace />
      <IdleVillage lang={lang} />
      <IdleHome />
      <OfflineReady />
    </div>
  );
}
