import { pageLang } from "@/lib/lang-server";
import { LostPage } from "@/components/site/lost-page";

export const metadata = { title: "Page not found · Pewe", robots: { index: false } };

/** An address with no page: Pewe's own page, in the reader's language. */
export default async function NotFound() {
  return <LostPage lang={await pageLang()} />;
}
