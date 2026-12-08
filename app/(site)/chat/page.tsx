import type { Metadata } from "next";
import { cookies } from "next/headers";
import { HTML_LANG, RTL } from "@/lib/lang";
import { pageLang } from "@/lib/lang-server";
import { CHAT } from "@/lib/i18n/chat";
import { currentUser } from "@/lib/erp/auth";
import { isModerator, listChat, type ChatMessage } from "@/lib/erp/chat";
import { PageTools } from "@/components/site/page-tools";
import { PeweChat } from "@/components/site/pewe-chat";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";
import c from "@/components/site/chat-page.module.css";

export const metadata: Metadata = {
  title: "Pewe chat",
  description: "One open room for everyone from Pewe, at home or far away, with simple rules and committee members looking after it.",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

/** The Pewe chat: the rules, and the room. */
export default async function ChatPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const lang = await pageLang((await searchParams).lang);
  const t = CHAT[lang];
  const say = { lang: HTML_LANG[lang], dir: RTL[lang] ? ("rtl" as const) : undefined };
  const device = (await cookies()).get("psws_chat")?.value ?? "";
  const mod = isModerator(await currentUser());
  // the room as it is now, so it shows at once; it keeps itself fresh after that
  let first: ChatMessage[] = [];
  try {
    first = await listChat(device, mod);
  } catch (e) {
    console.error("chat list", e);
  }

  const rules = (
    <>
      <ol className={c.rules}>
        {t.rules.map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ol>
      <p className={c.looked}>{t.looked}</p>
    </>
  );

  return (
    <>
      <section className={`${pewe.section} ${p.head}`}>
        <PageTools lang={lang} guide={t.guide} />
        <div {...say}>
          <p className={pewe.eyebrow}>{t.eyebrow}</p>
          <h1 className={p.title}>
            {t.title} <em>{t.titleEm}</em>
          </h1>
          <p className={`${pewe.text} ${c.intro}`}>{t.intro}</p>
        </div>
      </section>

      <section className={`${pewe.section} ${c.part}`}>
        <div className={c.pane} {...say}>
          <aside className={c.side}>
            <h2 className={c.sideTitle}>{t.rulesTitle}</h2>
            {rules}
          </aside>
          <div className={c.main}>
            <details className={c.fold}>
              <summary>{t.rulesTitle}</summary>
              {rules}
            </details>
            <PeweChat lang={lang} first={first} firstMod={mod} />
          </div>
        </div>
      </section>
    </>
  );
}
