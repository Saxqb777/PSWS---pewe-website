import type { MetadataRoute } from "next";
import { PALETTE } from "@/lib/palette";

/** What a phone needs to keep Pewe on its home screen like an app: it opens on Pewe today. The office has its own (My PSWS). */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Pewe · Pewe Social Welfare Society",
    short_name: "Pewe",
    description: "Pewe today: namaz, the bus, the notice board, the village's numbers, rates, holidays and news; ask the Society for help, or give Zakat.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    // the splash is the ivory page; the app's own bar is the navy lead
    background_color: PALETTE.paper,
    theme_color: PALETTE.lead,
    icons: [
      { src: "/erp/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/erp/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/erp/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
