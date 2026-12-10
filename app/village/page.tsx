import type { Metadata, Viewport } from "next";
import { SOCIETY } from "@/lib/site";
import { isPublicLaunch } from "@/lib/preview";
import { canSeePreview } from "@/lib/front-gate";
import { PeweExperience } from "@/components/pewe/pewe-experience";
import { officeContacts } from "@/lib/erp/contacts";
import { jamaatTimes } from "@/lib/erp/jamaat";
import { boardForFront } from "@/lib/erp/board";
import { market } from "@/lib/erp/rates";
import { indiaToday } from "@/lib/erp/today";
import { rupees } from "@/lib/rates";
import { Holding } from "@/components/pewe/holding";
import { PLACE_BY_ID, type PlaceId } from "@/components/pewe/places";
import { SiteBar, BottomSpace } from "@/components/site/bar";
import { siteHighlights } from "@/lib/erp/notices";
import { pageLang } from "@/lib/lang-server";
import { hijriShift } from "@/lib/erp/hijri-shift";
import pewe from "@/components/pewe/pewe.module.css";
import { THEME_COLOR } from "@/lib/palette";

export const dynamic = "force-dynamic";

export const viewport: Viewport = { themeColor: THEME_COLOR, width: "device-width", initialScale: 1, viewportFit: "cover" };

export const metadata: Metadata = {
  title: `Pewe in 3D · ${SOCIETY.name}`,
  description: "Village Pewe on a living 3D model: the Community Building, the water scheme, the roads, the school and the bus stop. Take the tour, or tap a place.",
  robots: isPublicLaunch() ? undefined : { index: false, follow: false },
};

/** The 3D village, on a page of its own: the tour, the places, and everything that was on the old front page. */
export default async function VillagePage({ searchParams }: { searchParams: Promise<{ p?: string }> }) {
  if (!(await canSeePreview())) return <Holding />;
  const { p } = await searchParams;
  const initial = p && p in PLACE_BY_ID ? (p as PlaceId) : null;
  const lang = await pageLang();
  // the same bars as every other page: the name, the bell, the Menu, and the bottom bar on a phone
  return (
    <div className={pewe.site}>
      <SiteBar lang={lang} notices={await siteHighlights()} />
    <PeweExperience
      siteBar
      initialPlace={initial}
      draft={!isPublicLaunch()}
      contacts={officeContacts()}
      jamaat={await jamaatTimes()}
      board={await boardForFront()}
      dirham={await market().then((m) => (m?.inr.AED ? rupees(m.inr.AED) : null)).catch(() => null)}
      cricketToday={await indiaToday()}
      hijriShift={await hijriShift()}
    />
      <BottomSpace />
    </div>
  );
}
