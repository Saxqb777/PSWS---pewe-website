import { pageLang } from "@/lib/lang-server";
import { CheckFirst } from "@/components/site/logistics";

/** Every page of Shipping & Clearance opens with the guide's warning in one line; the full box is at each page's foot. */
export default async function LogisticsLayout({ children }: { children: React.ReactNode }) {
  const lang = await pageLang();
  return (
    <>
      <CheckFirst lang={lang} />
      {children}
    </>
  );
}
