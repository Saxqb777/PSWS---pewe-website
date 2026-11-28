import pewe from "@/components/pewe/pewe.module.css";
import { SiteBar, PageTurn } from "@/components/site/bar";
import { SiteFooter } from "@/components/site/footer";
import { officeWhatsApp } from "@/lib/erp/bank";
import p from "@/components/site/pages.module.css";

/** The pages of the book share the front page's paper, bar and footer. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${pewe.site} ${p.docked}`}>
      <SiteBar whatsapp={officeWhatsApp()} />
      <main>{children}</main>
      <PageTurn />
      <SiteFooter />
    </div>
  );
}
