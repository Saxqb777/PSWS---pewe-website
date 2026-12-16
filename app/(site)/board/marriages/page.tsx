import { Go } from "@/components/site/go";
import type { Metadata } from "next";
import { marriageDates } from "@/lib/erp/board";
import { peweMember } from "@/lib/erp/readers";
import { PEWE_ONLY } from "@/lib/i18n/pewe-only";
import { PeweOnlyLine } from "@/components/site/pewe-only";
import { HTML_LANG, RTL, dateIn, type Lang } from "@/lib/lang";
import { pageLang } from "@/lib/lang-server";
import { BOARD } from "@/lib/i18n/board";
import { MarriageCalendar } from "@/components/site/marriage-calendar";
import { PageHead } from "@/components/site/page-head";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";
import b from "@/components/site/board.module.css";
import dl from "@/components/site/daily.module.css";

export const metadata: Metadata = {
  title: "Marriage dates · Pewe board",
  description: "Pewe's marriage dates: one marriage a day, so dates do not clash. Tap a free date to put up a marriage.",
  robots: { index: false, follow: false },
};

const GUIDE: Record<Lang, { title: string; steps: string[] }> = {
  en: { title: "How to put up a marriage", steps: ["Red dates are already taken. Only one marriage is put up for each day.", "Tap a free date, or the Put up a marriage button.", "Write the names of the bride and groom, your name and your mobile.", "Tap Send to the committee. A committee member checks it and puts it up."] },
  hn: { title: "Shaadi kaise lagayein", steps: ["Laal tareekhen le li gayi hain. Ek din mein ek hi shaadi lagti hai.", "Khaali tareekh dabaiye, ya 'Shaadi lagaiye' dabaiye.", "Dulhan aur dulhe ke naam, apna naam aur mobile likhiye.", "'Committee ko bhejiye' dabaiye. Committee ka ek member dekh kar lagayega."] },
  hi: { title: "शादी कैसे लगाएँ", steps: ["लाल तारीख़ें ली जा चुकी हैं। एक दिन में एक ही शादी लगाई जाती है।", "ख़ाली तारीख़ दबाइए, या 'शादी लगाइए' दबाइए।", "दुल्हन और दूल्हे के नाम, अपना नाम और मोबाइल लिखिए।", "'कमेटी को भेजिए' दबाइए। कमेटी का एक सदस्य देखकर लगाएगा।"] },
  mr: { title: "लग्न कसे लावावे", steps: ["लाल तारखा आधीच घेतल्या आहेत. एका दिवशी एकच लग्न लावले जाते.", "रिकामी तारीख दाबा, किंवा 'लग्न लावा' दाबा.", "वधू आणि वराची नावे, तुमचे नाव आणि मोबाइल लिहा.", "'समितीकडे पाठवा' दाबा. समितीचा एक सदस्य तपासून लावेल."] },
  ur: { title: "شادی کیسے لگائیں", steps: ["لال تاریخیں لی جا چکی ہیں۔ ایک دن میں ایک ہی شادی لگائی جاتی ہے۔", "خالی تاریخ دبائیں، یا 'شادی لگائیں' دبائیں۔", "دلہن اور دولہا کے نام، اپنا نام اور موبائل لکھیں۔", "'کمیٹی کو بھیجیں' دبائیں۔ کمیٹی کا ایک رکن دیکھ کر لگائے گا۔"] },
  ar: { title: "كيف تنشر زواجًا", steps: ["التواريخ الحمراء محجوزة. يُنشر زواج واحد فقط في كل يوم.", "اضغط على تاريخ فارغ، أو على زر «أضف عرسًا».", "اكتب اسمي العروس والعريس، واسمك ورقم جوالك.", "اضغط «أرسل إلى اللجنة». يراجعه أحد أعضاء اللجنة ثم ينشره."] },
};

/** Marriage dates: the button, then three months with the taken days in red and the free days a tap from the form. */
export default async function MarriagesPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const lang = await pageLang((await searchParams).lang);
  const t = BOARD[lang];
  // the days taken are for everyone (so two marriages do not take one day); whose they are, for members
  const [dates, member] = await Promise.all([marriageDates(), peweMember()]);
  const taken = member ? dates : dates.map((x) => ({ date: x.date, title: PEWE_ONLY[lang].taken }));
  const say = { lang: HTML_LANG[lang], dir: RTL[lang] ? ("rtl" as const) : undefined };
  return (
    <>
      <PageHead lang={lang} title={t.h2.calendar} guide={GUIDE[lang]} />
      <section className={`${pewe.section} ${p.head} ${dl.head}`}>
        <div {...say}>
          <p className={pewe.text}>{t.calendarLine}</p>
          <div className={b.actions}>
            <Go className={pewe.primary} href="/board/send?kind=marriage">
              {t.putUp}
            </Go>
          </div>
        </div>
      </section>
      <section className={`${pewe.section} ${pewe.sectionAlt} ${b.part}`}>
        <div {...say}>
          <MarriageCalendar taken={taken} lang={lang} free={t.card.free} />
          {!member && taken.length > 0 && <PeweOnlyLine lang={lang} n={taken.length} />}
          {taken.length > 0 && (
            <ul className={b.takenList}>
              {taken.map((x) => (
                <li key={x.date}>
                  <b>{dateIn(lang, x.date)}</b> · {x.title}
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </>
  );
}
