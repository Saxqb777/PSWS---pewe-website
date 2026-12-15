import type { GuhagarNews } from "@/lib/erp/guhagar-news";
import { dateIn, type Lang } from "@/lib/lang";
import { paperName, readsAsNews } from "@/lib/news-clean";
import { ShareWA, shareRow } from "./share-wa";
import s from "./guhagar-news.module.css";

export const GN_WORDS: Record<Lang, { title: string; line: string; empty: string; read: string; more: string }> = {
  en: { title: "Guhagar and Ratnagiri in the papers", line: "The day's main stories from the leading papers, in short. Tap one to read it in full.", empty: "Today's stories are being gathered. Look again in a little while.", read: "Read", more: "All the news" },
  hn: { title: "Guhagar aur Ratnagiri ki khabar", line: "Bade akhbaaron se aaj ki khaas khabrein, chhote mein. Poori padhne ke liye tap kariye.", empty: "Aaj ki khabrein jama ho rahi hain. Thodi der baad dekhiye.", read: "Padhiye", more: "Saari khabrein" },
  hi: { title: "गुहागर और रत्नागिरी की ख़बरें", line: "बड़े अख़बारों से आज की ख़ास ख़बरें, छोटे में। पूरी पढ़ने के लिए टैप कीजिए।", empty: "आज की ख़बरें जमा हो रही हैं। थोड़ी देर बाद देखिए।", read: "पढ़िए", more: "सारी ख़बरें" },
  mr: { title: "गुहागर आणि रत्नागिरीच्या बातम्या", line: "मोठ्या वर्तमानपत्रांतील आजच्या मुख्य बातम्या, थोडक्यात. पूर्ण वाचण्यासाठी टॅप करा.", empty: "आजच्या बातम्या गोळा होत आहेत. थोड्या वेळाने पहा.", read: "वाचा", more: "सर्व बातम्या" },
  ur: { title: "گوہاگر اور رتناگیری کی خبریں", line: "بڑے اخباروں سے آج کی خاص خبریں، مختصر میں۔ پوری پڑھنے کے لیے ٹیپ کیجیے۔", empty: "آج کی خبریں جمع ہو رہی ہیں۔ تھوڑی دیر بعد دیکھیے۔", read: "پڑھیے", more: "ساری خبریں" },
  ar: { title: "غوهاغار وراتناغيري في الصحف", line: "أهم أخبار اليوم من كبرى الصحف، باختصار. اضغط على الخبر لتقرأه كاملًا.", empty: "يجري جمع أخبار اليوم. عُد بعد قليل.", read: "اقرأ", more: "كل الأخبار" },
};

/** The day's Guhagar and Ratnagiri stories: headline, one line, the paper and a link. `max` keeps the front page short. */
export function GuhagarNewsList({ news, lang, max = 6 }: { news: GuhagarNews | null; lang: Lang; max?: number }) {
  const w = GN_WORDS[lang];
  // only the news itself, under the paper's name alone, also for stories kept before this rule
  const items = (news?.items ?? []).filter(readsAsNews);
  if (!items.length) return <p className={s.empty}>{w.empty}</p>;
  return (
    <ol className={s.list}>
      {items.slice(0, max).map((x) => (
        <li key={x.url}>
          <a className={s.item} href={x.url} target="_blank" rel="noopener noreferrer">
            <b className={s.headline}>{x.headline[lang] || x.headline.en}</b>
            <span className={s.line}>{x.line[lang] || x.line.en}</span>
            <span className={s.source}>
              {paperName(x.paper)}
              {/^\d{4}-\d{2}-\d{2}$/.test(x.date) ? ` · ${dateIn(lang, x.date, { year: false })}` : ""} · {w.read} ↗
            </span>
          </a>
          <div className={shareRow}>
            <ShareWA
              lang={lang}
              text={`${x.headline[lang] || x.headline.en}\n\n${x.line[lang] || x.line.en}\n\n${paperName(x.paper)}: ${x.url}`}
              label={x.headline[lang] || x.headline.en}
            />
          </div>
        </li>
      ))}
    </ol>
  );
}
