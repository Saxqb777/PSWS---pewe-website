/**
 * The website's helper on the phone, for when there is no internet. It
 * keeps a copy of the pages people need most (the front page, namaz times,
 * the numbers, the Quran, the bus) with what they need to show, and opens
 * that copy when the internet is gone; a plain page for anything else.
 * Every page still comes fresh whenever there is internet. Nobody's name or
 * money is on these pages. The office (/erp) keeps its own helper.
 * Saved Quran surahs live in their own store (lib/quran.ts), which this
 * never clears. It also shows what Pewe is told (a death, a meeting, a new
 * post, the morning note: lib/erp/push.ts), and a tap opens that page.
 */

import { PALETTE } from "@/lib/palette";

/** The pages kept on the phone. */
const KEEP = ["/", "/namaz", "/numbers", "/quran", "/bus"];

const worker = (version: string) => `
const PAGES = "pewe-site-${version}";
const KEEP = ${JSON.stringify(KEEP)};
const OFFLINE = ${JSON.stringify(OFFLINE)};

// what a kept page needs to show: its scripts, styles and fonts
async function keepPage(cache, path) {
  const res = await fetch(path, { credentials: "same-origin", cache: "no-store" });
  if (!res.ok || res.redirected) return;
  const html = await res.clone().text();
  await cache.put(path, res);
  const assets = new Set(html.match(/\\/_next\\/static\\/[^"'\\s)\\\\]+/g) || []);
  for (const a of [...assets]) {
    if (!a.endsWith(".css")) continue;
    try {
      const css = await (await fetch(a)).text();
      for (const f of css.match(/\\/_next\\/static\\/media\\/[^"'\\s)]+/g) || []) assets.add(f);
    } catch {}
  }
  await Promise.all([...assets].map((a) => cache.match(a).then((hit) => hit || cache.add(a).catch(() => {}))));
}

self.addEventListener("install", (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(PAGES).then((c) => Promise.all(KEEP.map((p) => keepPage(c, p).catch(() => {})))));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((names) => Promise.all(names.filter((n) => n.startsWith("pewe-site-") && n !== PAGES).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

// what Pewe is told, shown as the phone shows any notification
self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch {}
  const opts = { body: d.body || "", icon: "/erp/icons/icon-192.png", badge: "/erp/icons/icon-192.png", data: { url: d.url || "/" } };
  if (d.tag) { opts.tag = d.tag; opts.renotify = true; }
  e.waitUntil(self.registration.showNotification(d.title || "Pewe", opts));
});

// a tap opens the page it is about, in the app if it is already open
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || "/", self.location.origin).href;
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((all) => {
    const open = all.find((c) => "focus" in c && new URL(c.url).origin === self.location.origin);
    if (open) return (open.navigate ? open.navigate(url) : Promise.resolve()).then(() => open.focus());
    return self.clients.openWindow(url);
  }));
});

self.addEventListener("fetch", (e) => {
  const r = e.request;
  if (r.method !== "GET") return;
  const url = new URL(r.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname === "/erp" || url.pathname.startsWith("/erp/") || url.pathname.startsWith("/api/")) return;
  if (r.headers.get("RSC") || url.searchParams.has("_rsc")) return;

  // scripts, styles, fonts and pictures never change under one name: the copy, else the internet (and keep it)
  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/images/")) {
    e.respondWith(
      caches.open(PAGES).then((c) =>
        c.match(r).then((hit) => hit || fetch(r).then((res) => {
          if (res.ok) c.put(r, res.clone());
          return res;
        })),
      ),
    );
    return;
  }

  if (r.mode !== "navigate") return;
  // a page: fresh from the internet, and a kept page's copy brought up to date; with no internet, the copy
  e.respondWith(
    fetch(r)
      .then((res) => {
        if (res.ok && !res.redirected && KEEP.includes(url.pathname)) {
          const copy = res.clone();
          caches.open(PAGES).then((c) => c.put(url.pathname, copy));
        }
        return res;
      })
      .catch(() =>
        caches.open(PAGES).then((c) =>
          c.match(url.pathname).then((hit) => hit || new Response(OFFLINE, { headers: { "Content-Type": "text/html; charset=utf-8" } })),
        ),
      ),
  );
});
`;

/** With no internet, for a page that is not kept: what does work. */
const OFFLINE = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>No internet · Pewe</title><style>
body{margin:0;font:17px/1.5 system-ui,sans-serif;background:${PALETTE.paper};color:${PALETTE.ink}}
main{max-width:480px;margin:0 auto;padding:40px 20px}
h1{font-size:26px;margin:0 0 6px}p{margin:0 0 14px}
a{display:block;margin:10px 0;padding:14px 16px;border:1.5px solid ${PALETTE.ink};background:${PALETTE.card};color:${PALETTE.ink};font-weight:600;text-decoration:none}
</style></head><body><main>
<h1>No internet</h1>
<p>Bina internet ke yeh chalte hain · These work with no internet:</p>
<a href="/namaz">Namaz times · Namaz ka waqt</a>
<a href="/numbers">Pewe numbers · Zaroori number</a>
<a href="/quran">Quran (saved surahs) · Quran Shareef</a>
<a href="/bus">Bus timings · ST bus ka time</a>
<a href="/">Home · Front page</a>
<p style="margin-top:20px">Emergency: 112 · Ambulance 108 · Fire 101</p>
</main></body></html>`;

export function GET() {
  const version = (process.env.VERCEL_GIT_COMMIT_SHA || "dev").slice(0, 12);
  return new Response(worker(version), {
    headers: {
      "Content-Type": "application/javascript; charset=utf-8",
      "Cache-Control": "no-cache, no-store, must-revalidate",
      "Service-Worker-Allowed": "/",
    },
  });
}
