import { PlaceIcon } from "@/components/site/place-icon";
import type { Lang } from "@/lib/lang";
import { HTML_LANG, RTL } from "@/lib/lang";
import s from "./chat-fab.module.css";

const W: Record<Lang, { chat: string; line: string }> = {
  en: { chat: "Pewe chat", line: "Talk with everyone" },
  hn: { chat: "Pewe chat", line: "Sab se baat kijiye" },
  hi: { chat: "पेवे चैट", line: "सबसे बात कीजिए" },
  mr: { chat: "पेवे चॅट", line: "सर्वांशी बोला" },
  ur: { chat: "پیوے چیٹ", line: "سب سے بات کیجیے" },
};

/** The chat room, always at hand: a big green button bottom right of the front page, there at every scroll. */
export function ChatFab({ lang }: { lang: Lang }) {
  const w = W[lang];
  return (
    <a className={s.fab} href={lang === "en" ? "/chat" : `/chat?lang=${lang}`} lang={HTML_LANG[lang]} dir={RTL[lang] ? "rtl" : undefined} aria-label={`${w.chat}: ${w.line}`}>
      <span className={s.mark} aria-hidden="true">
        <PlaceIcon name="chat" size={26} />
        <i className={s.live} />
      </span>
      <span className={s.words}>
        <b>{w.chat}</b>
        <small>{w.line}</small>
      </span>
    </a>
  );
}
