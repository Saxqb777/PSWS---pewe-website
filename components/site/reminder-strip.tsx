import type { Lang } from "@/lib/lang";
import { HTML_LANG, RTL } from "@/lib/lang";
import { reminderNow, reminderShare } from "@/lib/reminders";
import type { OfficeReminder } from "@/lib/erp/reminder";
import s from "./reminder-strip.module.css";

const W: Record<Lang, { label: string; office: string; share: string }> = {
  en: { label: "Reminder", office: "Reminder from PSWS", share: "Share on WhatsApp" },
  hn: { label: "Yaad-dihaani", office: "PSWS ki yaad-dihaani", share: "WhatsApp par bhejiye" },
  hi: { label: "याद-दिहानी", office: "PSWS की याद-दिहानी", share: "WhatsApp पर भेजिए" },
  mr: { label: "आठवण", office: "PSWS कडून आठवण", share: "WhatsApp वर पाठवा" },
  ur: { label: "یاد دہانی", office: "PSWS کی یاد دہانی", share: "واٹس ایپ پر بھیجیے" },
  ar: { label: "تذكير", office: "تذكير من PSWS", share: "شارك على واتساب" },
};

/** The Islamic reminder of the day on the front page: the office's own when it has set one, else the one for today's date. */
/** The words, with the sign ﷺ set in the Quran font so every phone draws it. */
function Words({ text }: { text: string }) {
  const parts = text.split("ﷺ");
  return (
    <>
      {parts.map((p, i) => (
        <span key={i}>
          {p}
          {i < parts.length - 1 && <span className={s.saw}>ﷺ</span>}
        </span>
      ))}
    </>
  );
}

export function ReminderStrip({ lang, office, fontClass }: { lang: Lang; office: OfficeReminder | null; fontClass?: string }) {
  const w = W[lang];
  const r = office
    ? { id: `office-${office.at}`, label: w.office, title: office.title, text: office.text, ref: undefined as string | undefined }
    : (() => {
        const x = reminderNow();
        return { id: x.id, label: w.label, title: x.title[lang], text: x.text[lang], ref: x.ref };
      })();
  const wa = `https://wa.me/?text=${encodeURIComponent(reminderShare(r))}`;
  return (
    <aside className={`${s.strip} ${fontClass ?? ""}`} lang={office ? undefined : HTML_LANG[lang]} dir={!office && RTL[lang] ? "rtl" : undefined} data-reminder={r.id}>
      <span className={s.mark} aria-hidden="true">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />
        </svg>
      </span>
      <div className={s.body}>
        <p className={s.label}>{r.label}</p>
        <h2 className={s.title}>{r.title}</h2>
        <p className={s.text}>
          <Words text={r.text} />
        </p>
        <p className={s.foot}>
          {r.ref && <span className={s.ref}>{r.ref}</span>}
          <a className={s.share} href={wa} target="_blank" rel="noopener noreferrer">
            {w.share}
          </a>
        </p>
      </div>
    </aside>
  );
}
