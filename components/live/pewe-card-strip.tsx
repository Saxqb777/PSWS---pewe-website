import { Go } from "@/components/site/go";
import { HTML_LANG, RTL, type Lang } from "@/lib/lang";
import { PLACES_NAV } from "@/lib/nav";
import { LIVE } from "@/lib/palette";
import { JoinIcon } from "@/components/site/join-band";
import s from "@/components/site/join-band.module.css";

/** What the Pewe card is, in a line, and the button to ask for one. */
const WORDS: Record<Lang, { line: string; go: string }> = {
  en: { line: "Your own business card, free for people of Pewe", go: "Get yours" },
  hn: { line: "Apna business card, Pewe ke logon ke liye free", go: "Banwaiye" },
  hi: { line: "अपना बिज़नेस कार्ड, पेवे के लोगों के लिए मुफ़्त", go: "बनवाइए" },
  mr: { line: "तुमचे स्वतःचे व्हिजिटिंग कार्ड, पेवेच्या लोकांसाठी मोफत", go: "बनवून घ्या" },
  ur: { line: "اپنا بزنس کارڈ، پیوے کے لوگوں کے لیے مفت", go: "بنوائیے" },
  ar: { line: "بطاقة عمل خاصة بك، مجانًا لأهل بيوي", go: "اطلبها" },
};

/** The Pewe card, near the top of the front page, so no one has to look for it in the menu. */
export function PeweCardStrip({ lang }: { lang: Lang }) {
  const w = WORDS[lang];
  const rtl = RTL[lang];
  return (
    <ul className={s.cards} style={{ marginTop: 14 }} lang={HTML_LANG[lang]} dir={rtl ? "rtl" : undefined}>
      <li>
        <Go className={s.card} href="/card" style={{ "--edge": LIVE.brown } as React.CSSProperties} data-join="card">
          <span className={s.icon} aria-hidden="true">
            <JoinIcon id="card" />
          </span>
          <b className={s.name}>{PLACES_NAV.card.name[lang]}</b>
          <span className={s.line}>{w.line}</span>
          <span className={s.go}>
            {w.go} <span aria-hidden="true">{rtl ? "←" : "→"}</span>
          </span>
        </Go>
      </li>
    </ul>
  );
}
