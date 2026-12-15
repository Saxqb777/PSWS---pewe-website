import { Go } from "@/components/site/go";
import { ramadan } from "@/lib/namaz";
import { HTML_LANG, RTL, type Lang } from "@/lib/lang";
import { PLACES_NAV } from "@/lib/nav";
import { NAMAZ_WORDS } from "@/lib/i18n/namaz-words";
import { PlaceIcon } from "./place-icon";
import s from "./care-band.module.css";

const W: Record<Lang, { title: string; giveLine: string; giveGo: string; helpLine: string; kept: string; helpGo: string; zakat: string }> = {
  en: {
    title: "Give, or ask the Society for help",
    giveLine: "Give to the village: zakat, sadaqah, village work",
    giveGo: "See how to give",
    helpLine: "Ask the Society for help: medical, education, ration;",
    kept: "kept private",
    helpGo: "Start a request",
    zakat: "Give Zakat",
  },
  hn: {
    title: "Dijiye, ya Society se madad maangiye",
    giveLine: "Gaon ko dijiye: zakat, sadqa, gaon ke kaam",
    giveGo: "Dene ka tareeka dekhiye",
    helpLine: "Society se madad maangiye: ilaaj, padhai, ration;",
    kept: "baat raaz rahegi",
    helpGo: "Darkhwast shuru kijiye",
    zakat: "Zakat dijiye",
  },
  hi: {
    title: "दीजिए, या सोसाइटी से मदद माँगिए",
    giveLine: "गाँव को दीजिए: ज़कात, सदक़ा, गाँव के काम",
    giveGo: "देने का तरीक़ा देखिए",
    helpLine: "सोसाइटी से मदद माँगिए: इलाज, पढ़ाई, राशन;",
    kept: "बात गुप्त रहेगी",
    helpGo: "अर्ज़ी शुरू कीजिए",
    zakat: "ज़कात दीजिए",
  },
  mr: {
    title: "द्या, किंवा संस्थेकडे मदत मागा",
    giveLine: "गावासाठी द्या: जकात, सदका, गावची कामे",
    giveGo: "देण्याची पद्धत पाहा",
    helpLine: "संस्थेकडे मदत मागा: उपचार, शिक्षण, रेशन;",
    kept: "गोपनीय ठेवले जाते",
    helpGo: "अर्ज सुरू करा",
    zakat: "जकात द्या",
  },
  ur: {
    title: "دیجیے، یا سوسائٹی سے مدد مانگیں",
    giveLine: "گاؤں کو دیجیے: زکوٰۃ، صدقہ، گاؤں کے کام",
    giveGo: "دینے کا طریقہ دیکھیں",
    helpLine: "سوسائٹی سے مدد مانگیں: علاج، تعلیم، راشن؛",
    kept: "بات راز رہے گی",
    helpGo: "درخواست شروع کریں",
    zakat: "زکوٰۃ دیجیے",
  },
  ar: {
    title: "تبرّع، أو اطلب المساعدة من الجمعية",
    giveLine: "تبرّع للقرية: الزكاة، الصدقة، أعمال القرية",
    giveGo: "اعرف طريقة التبرع",
    helpLine: "اطلب المساعدة من الجمعية: العلاج، التعليم، المؤونة؛",
    kept: "يبقى الأمر سرًّا",
    helpGo: "ابدأ طلبًا",
    zakat: "أخرج الزكاة",
  },
};

const Arrow = () => (
  <svg className={s.arrow} viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" aria-hidden="true">
    <path d="M4 12h15M13 6l6 6-6 6" />
  </svg>
);

const Lock = () => (
  <svg className={s.lock} viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" aria-hidden="true">
    <path d="M5 10.5h14v10H5Z" />
    <path d="M8 10.5v-3a4 4 0 0 1 8 0v3" />
  </svg>
);

/**
 * The heart of the Society on the front page: Donate (wine, the only place
 * that colour is used) and Ask for help (navy), side by side, each a door to
 * its page. The portal never takes money: no amounts, no pay buttons, only
 * the way to /give, /request and, in Ramadan, Zakat (the same rule as the
 * old "Give Zakat" bar: shown while the Hijri month is Ramadan).
 */
export function CareBand({
  lang,
  hijriShift = 0,
  fasting,
}: {
  lang: Lang;
  /** the office's Hijri switch, -1, 0 or +1 day (todayFacts().hijriShift) */
  hijriShift?: number;
  /** Ramadan now; left out, it is worked out with ramadan() and the shift */
  fasting?: boolean;
}) {
  const w = W[lang];
  const inRamadan = fasting ?? ramadan(new Date(), hijriShift).day !== null;
  const q = lang === "en" ? "" : `?lang=${lang}`;
  return (
    <section className={s.band} aria-labelledby="care-band-h" lang={HTML_LANG[lang]} dir={RTL[lang] ? "rtl" : undefined}>
      <h2 className={s.sr} id="care-band-h">
        {w.title}
      </h2>
      <div className={s.grid}>
        <Go className={`${s.tile} ${s.give}`} href={`/give${q}`}>
          <PlaceIcon name="give" size={34} className={s.ic} />
          <b className={s.name}>{PLACES_NAV.give.name[lang]}</b>
          <span className={s.cp}>{w.giveLine}</span>
          <span className={s.sp} />
          <span className={s.go}>
            {w.giveGo}
            <Arrow />
          </span>
        </Go>
        <Go className={`${s.tile} ${s.help}`} href={`/request${q}`}>
          <PlaceIcon name="request" size={34} className={s.ic} />
          <b className={s.name}>{PLACES_NAV.request.name[lang]}</b>
          <span className={s.cp}>
            {w.helpLine}{" "}
            <span className={s.kept}>
              <Lock />
              {w.kept}
            </span>
          </span>
          <span className={s.sp} />
          <span className={s.go}>
            {w.helpGo}
            <Arrow />
          </span>
        </Go>
      </div>
      {inRamadan && (
        <p className={s.zakat}>
          <b>{NAMAZ_WORDS[lang].ramadan}</b>
          <Go className={s.zGive} href={`/give${q}#zakat`}>
            {w.zakat}
            <Arrow />
          </Go>
          <Go href={`/zakat${q}`}>
            {PLACES_NAV.zakat.name[lang]}
            <Arrow />
          </Go>
        </p>
      )}
    </section>
  );
}
