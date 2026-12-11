import type { Viewport } from "next";
import { pageLang } from "@/lib/lang-server";
import { LIVE } from "@/lib/palette";
import { HeadFrame, PageHead } from "@/components/site/page-head";
import { InnerShell } from "@/components/live/inner-shell";

/** the phone's bar over the pages in Pewe's cream */
export const viewport: Viewport = { themeColor: LIVE.cream };

/** The pages share the front page's header, bottom bar, menu and footer, in the reader's language. */
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const lang = await pageLang();
  return (
    <InnerShell lang={lang}>
      <HeadFrame>
        <PageHead lang={lang} />
        <main>{children}</main>
      </HeadFrame>
    </InnerShell>
  );
}
