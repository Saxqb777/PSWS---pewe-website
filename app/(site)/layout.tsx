import pewe from "@/components/pewe/pewe.module.css";
import { SiteBar, PageTurn } from "@/components/site/bar";
import { SiteFooter } from "@/components/site/footer";

/** The pages of the book share the front page's paper, bar and footer. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={pewe.site}>
      <SiteBar />
      <main>{children}</main>
      <PageTurn />
      <SiteFooter />
    </div>
  );
}
