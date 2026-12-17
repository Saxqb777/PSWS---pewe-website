import type { Metadata, Viewport } from "next";
import { Baloo_2, Mukta } from "next/font/google";
import { notFound } from "next/navigation";
import { poll } from "@/lib/meet-poll";
import { POLL_WORDS } from "@/lib/i18n/meet-poll";
import { PollHost } from "@/components/meet/poll";
import m from "@/components/meet/meet.module.css";
import { pollHostLoad, pollHostRemove } from "../actions";

const baloo = Baloo_2({ subsets: ["latin"], weight: ["600", "700", "800"], variable: "--font-baloo", display: "swap" });
const mukta = Mukta({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-mukta", display: "swap" });

export const metadata: Metadata = {
  title: { absolute: "Organiser" },
  applicationName: null,
  keywords: null,
  alternates: null,
  openGraph: null,
  twitter: null,
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#15352b" };

/** The organiser's own page for the date poll: the same organiser link as the meeting page, with its key in the # part. */
export default async function PollHostPage({ searchParams }: { searchParams: Promise<{ l?: string }> }) {
  const p = poll("pses-chiplun");
  if (!p) notFound();
  const lang = (await searchParams).l === "en" ? "en" : "hn";
  const t = POLL_WORDS[lang];
  const days = p.days.map((d) => ({ date: d.date, dd: d.dd, mon: d.mon, day: d.day[lang] }));
  return (
    <main className={`${m.page} ${baloo.variable} ${mukta.variable}`} dir="ltr">
      <div className={m.wrap}>
        <header className={m.top}>
          <p className={m.society}>{p.society}</p>
        </header>
        <h1 className={`${m.h2} ${m.display}`} style={{ fontSize: 30 }}>
          {t.host.title}
          <small>
            {p.short} {p.title[lang]} · 28, 29, 30 Dec
          </small>
        </h1>
        <PollHost
          lang={lang}
          title={`${p.short} ${p.title[lang]}`}
          days={days}
          page={`/meet/chiplun${lang === "en" ? "?l=en" : ""}`}
          api={{ load: pollHostLoad, remove: pollHostRemove }}
        />
      </div>
    </main>
  );
}
