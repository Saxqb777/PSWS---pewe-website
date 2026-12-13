import type { Metadata, Viewport } from "next";
import { Baloo_2, Mukta } from "next/font/google";
import { notFound } from "next/navigation";
import { meeting } from "@/lib/meet";
import { MEET_WORDS } from "@/lib/i18n/meet";
import { HostPanel } from "@/components/meet/live";
import m from "@/components/meet/meet.module.css";
import { hostLoad, hostRemove, hostSetOnline } from "../actions";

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

/** The organiser's own page: the online link, and taking down a wrong answer. Its key is in the link's # part. */
export default async function HostPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ l?: string }> }) {
  const { slug } = await params;
  const x = meeting(slug);
  if (!x) notFound();
  const lang = (await searchParams).l === "en" ? "en" : "hn";
  const w = MEET_WORDS[lang];
  return (
    <main className={`${m.page} ${baloo.variable} ${mukta.variable}`} dir="ltr">
      <div className={m.wrap}>
        <header className={m.top}>
          <p className={m.society}>{x.society}</p>
        </header>
        <h1 className={`${m.h2} ${m.display}`} style={{ fontSize: 30 }}>
          {w.host.title}
          <small>
            {x.short} {x.title[lang]} · 30 Dec
          </small>
        </h1>
        <HostPanel lang={lang} slug={slug} title={`${x.short} ${x.title[lang]}`} api={{ load: hostLoad, setOnline: hostSetOnline, remove: hostRemove }} />
      </div>
    </main>
  );
}
