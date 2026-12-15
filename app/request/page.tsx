import { Go } from "@/components/site/go";
import type { Metadata } from "next";
import { closedToday } from "@/lib/erp/enquiry";
import { RTL, TEXT, isLang, type Lang } from "@/lib/request-text";
import { Door } from "@/components/site/door";
import { RequestForm } from "@/components/site/request-form";
import { ZakatSlab } from "@/components/site/zakat-slab";
import { ContactLines, GREETING } from "@/components/site/contact-links";
import { officeContacts } from "@/lib/erp/contacts";
import { pageLang } from "@/lib/lang-server";
import pewe from "@/components/pewe/pewe.module.css";
import d from "@/components/site/door.module.css";

export const metadata: Metadata = {
  title: "Ask for help · Pewe Social Welfare Society",
  description: "Anyone in Pewe can ask the Society for help: medical, education, a monthly stipend, livelihood, an emergency. The office rings back.",
  robots: { index: false, follow: false },
};

/** The ? guide on this page, in the five languages. */
const GUIDE: Record<Lang, { title: string; steps: string[] }> = {
  en: {
    title: "How to ask for help",
    steps: [
      "Pick your language at the top.",
      "Choose what the help is for, and write a few lines about what happened and what is needed.",
      "Give your name and a phone number the office can ring. Add a photo of a bill or letter if you have one.",
      "Tap Send to the office. The office rings you back; the Zakat committee decides.",
    ],
  },
  hn: {
    title: "Madad kaise maangein",
    steps: [
      "Upar apni bhasha chuniye.",
      "Madad kis cheez ke liye hai chuniye, aur do-chaar line likhiye: kya hua aur kya chahiye.",
      "Apna naam aur phone number dijiye jis par office phone kar sake. Bill ya chitthi ho to uski photo lagaiye.",
      "Office ko bhejiye dabaiye. Office aapko phone karega; faisla Zakat committee karegi.",
    ],
  },
  hi: {
    title: "मदद कैसे माँगें",
    steps: [
      "ऊपर अपनी भाषा चुनिए।",
      "मदद किस चीज़ के लिए है चुनिए, और दो-चार पंक्तियाँ लिखिए: क्या हुआ और क्या चाहिए।",
      "अपना नाम और फ़ोन नंबर दीजिए जिस पर दफ़्तर फ़ोन कर सके। बिल या चिट्ठी हो तो उसकी फ़ोटो लगाइए।",
      "दफ़्तर को भेजिए दबाइए। दफ़्तर आपको फ़ोन करेगा; फ़ैसला ज़कात कमेटी करेगी।",
    ],
  },
  mr: {
    title: "मदत कशी मागावी",
    steps: [
      "वर आपली भाषा निवडा.",
      "मदत कशासाठी आहे ते निवडा, आणि काय झाले व काय हवे आहे ते दोन-चार ओळींत लिहा.",
      "आपले नाव आणि ज्या नंबरवर कार्यालय फोन करू शकेल तो फोन नंबर द्या. बिल किंवा पत्र असल्यास त्याचा फोटो जोडा.",
      "कार्यालयाला पाठवा दाबा. कार्यालय तुम्हाला फोन करेल; निर्णय ज़कात समिती घेईल.",
    ],
  },
  ur: {
    title: "مدد کیسے مانگیں",
    steps: [
      "اوپر اپنی زبان چنیے۔",
      "مدد کس چیز کے لیے ہے چنیے، اور دو چار سطریں لکھیے: کیا ہوا اور کیا چاہیے۔",
      "اپنا نام اور فون نمبر دیجیے جس پر دفتر فون کر سکے۔ بل یا خط ہو تو اس کی تصویر لگائیے۔",
      "دفتر کو بھیجیے دبائیے۔ دفتر آپ کو فون کرے گا؛ فیصلہ زکات کمیٹی کرے گی۔",
    ],
  },
  ar: {
    title: "كيف تطلب المساعدة",
    steps: [
      "اختر لغتك في الأعلى.",
      "اختر نوع المساعدة، واكتب بضعة أسطر: ماذا حدث وما المطلوب.",
      "اكتب اسمك ورقم هاتف يتصل بك عليه المكتب. أضف صورة فاتورة أو رسالة إن كانت عندك.",
      "اضغط «أرسل إلى المكتب». سيتصل بك المكتب؛ ولجنة الزكاة هي التي تقرر.",
    ],
  },
};

/** The language tag the browser is told, so it picks its fonts and spelling right. */
const HTML_LANG: Record<Lang, string> = { en: "en", hn: "hi-Latn", hi: "hi", mr: "mr", ur: "ur", ar: "ar" };

/** The request page: anyone in the village asks the office for help, with no login, in the language they read. */
export default async function RequestPage({ searchParams }: { searchParams: Promise<{ sent?: string; lang?: string }> }) {
  const sp = await searchParams;
  const sent = sp.sent === "1";
  // today's three have come in, from everyone together: the form gives way to "closed for today"
  const full = !sent && (await closedToday());
  const lang: Lang = isLang(sp.lang) ? sp.lang : await pageLang();
  const t = TEXT[lang];
  const contacts = officeContacts();
  const hello = `${GREETING}\n\nI want to ask PSWS for help.`;
  const g = GUIDE[lang];
  return (
    <Door
      navLang={lang}
      head={{ lang, title: t.title, em: t.titleEm, guide: g, look: "ask" }}
      lang={HTML_LANG[lang]}
      dir={RTL[lang] ? "rtl" : undefined}
      plate={
        sent ? (
          <div>
            <p className={d.banner}>
              <b>{t.received}</b> {t.receivedLine}
            </p>
            <p className={d.small}>{t.approval}</p>
            <p className={d.small}>
              {t.urgent} <ContactLines contacts={contacts} text={hello} />
            </p>
            <p className={d.small}>
              <a href={`/request?lang=${lang}`}>{t.another}</a> · <Go href="/">{t.back}</Go>
            </p>
          </div>
        ) : full ? (
          <div>
            <p className={d.banner}>
              <b>{t.limitTitle}</b> {t.limitLine}
            </p>
            <p className={d.small}>
              {t.urgent} <ContactLines contacts={contacts} text={hello} />
            </p>
            <p className={d.small}>
              <Go href="/">{t.back}</Go>
            </p>
          </div>
        ) : (
          <>
            <p className={d.approval}>{t.approval}</p>
            <RequestForm lang={lang} />
          </>
        )
      }
    >
      <p className={pewe.text}>{t.lead}</p>
      <dl className={pewe.facts}>
        <div>
          <dt>{t.f0h}</dt>
          <dd>{t.f0}</dd>
        </div>
        <div>
          <dt>{t.f1h}</dt>
          <dd>{t.f1}</dd>
        </div>
        <div>
          <dt>{t.f2h}</dt>
          <dd>{t.f2}</dd>
        </div>
        <div>
          <dt>{t.f3h}</dt>
          <dd>{t.f3}</dd>
        </div>
        <div>
          <dt>{t.f4h}</dt>
          <dd>{t.f4}</dd>
        </div>
      </dl>
      <ZakatSlab lang={lang} style={{ marginTop: 28 }} />
      <p className={d.small}>
        {t.orCall} <ContactLines contacts={contacts} text={hello} />
      </p>
    </Door>
  );
}
