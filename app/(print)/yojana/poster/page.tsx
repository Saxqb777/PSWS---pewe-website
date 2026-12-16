import type { Metadata } from "next";
import { pageLang } from "@/lib/lang-server";
import { qrWithSeal } from "@/lib/qr";
import { SOCIETY } from "@/lib/site";
import { YOJANAS, YOJANA_GROUPS, type YojanaGroup } from "@/lib/yojana";
import { YOJANA } from "@/lib/i18n/yojana";
import { PrintNow } from "@/components/site/print-now";
import s from "./poster.module.css";

export const metadata: Metadata = {
  title: "Sarkari yojana poster",
  robots: { index: false, follow: true },
};

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://pewe-psws.com";

/** Each group's name on the poster: Marathi first, for the notice board in the village. */
const GROUP_MR: Record<YojanaGroup, string> = {
  pension: "पेन्शन आणि विमा", home: "घर आणि गॅस", farm: "शेतकरी", fish: "मासेमारी", women: "महिला आणि मुली",
  students: "विद्यार्थी", health: "आरोग्य", work: "काम आणि कारागीर", papers: "दाखले",
};

/** The Sarkari yojana poster: one A4 sheet with every scheme by name and a code to scan for the details. */
export default async function YojanaPoster({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const lang = await pageLang((await searchParams).lang);
  const t = YOJANA[lang];
  const en = YOJANA.en;
  const link = `${SITE}/yojana`;
  // the same code as the office pages, with Pewe's seal in the middle
  const qr = qrWithSeal(link, { pad: 0, id: "poster-qr" });
  const groups = YOJANA_GROUPS.filter((g) => YOJANAS.some((y) => y.group === g));
  return (
    <main className={s.page}>
      <div className={s.tools}>
        <PrintNow label={t.print} />
        <a href={`/yojana${lang === "en" ? "" : `?lang=${lang}`}`}>← {t.title} {t.titleEm}</a>
      </div>
      <article className={s.sheet} lang="mr">
        <p className={s.org}>{SOCIETY.name} · पेवे, ता. गुहागर, जि. रत्नागिरी</p>
        <h1 className={s.title}>सरकारी योजना</h1>
        <p className={s.titleEn} lang="en">Sarkari yojana: government schemes for Pewe families</p>
        <div className={s.top}>
          <div className={s.qr} role="img" aria-label={link} dangerouslySetInnerHTML={{ __html: qr }} />
          <div>
            <p className={s.scan}>{YOJANA.mr.scan}</p>
            <p className={s.scanEn} lang="en">{en.scan}</p>
            <p className={s.url} lang="en">{link.replace(/^https?:\/\//, "")}</p>
          </div>
        </div>
        <div className={s.groups}>
          {groups.map((g) => (
            <section key={g} className={s.group}>
              <h2>
                {GROUP_MR[g]} <span lang="en">· {en.group[g]}</span>
              </h2>
              <ul>
                {YOJANAS.filter((y) => y.group === g).map((y) => (
                  <li key={y.id}>
                    {y.mr}
                    <span lang="en">{y.en}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        <p className={s.foot}>
          {YOJANA.mr.noMoney}
          <span className={s.footEn} lang="en">{en.noMoney}</span>
        </p>
      </article>
    </main>
  );
}
