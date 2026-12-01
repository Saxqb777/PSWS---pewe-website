/**
 * The app's helper on the phone. It keeps nothing: every page still comes
 * fresh from PSWS, so no one's money or name is stored on a phone. It steps
 * in when there is no signal, with a plain page saying so, and shows the
 * notifications the office sends (lib/erp/push.ts).
 */
const WORKER = `
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
// a word from the office, shown as the phone shows any notification
self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch {}
  const opts = { body: d.body || "", icon: "/erp/icons/icon-192.png", data: { url: d.url || "/erp/me" } };
  if (d.tag) { opts.tag = d.tag; opts.renotify = true; }
  e.waitUntil(self.registration.showNotification(d.title || "PSWS", opts));
});
// a tap opens the page it is about, in the app if it is already open
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || "/erp/me", self.location.origin).href;
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((all) => {
    const open = all.find((c) => "focus" in c);
    if (open) return (open.navigate ? open.navigate(url) : Promise.resolve()).then(() => open.focus());
    return self.clients.openWindow(url);
  }));
});
self.addEventListener("fetch", (e) => {
  if (e.request.mode !== "navigate") return;
  e.respondWith(fetch(e.request).catch(() => new Response(OFFLINE, { headers: { "Content-Type": "text/html; charset=utf-8" } })));
});
const OFFLINE = \`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>No signal · My PSWS</title><style>
body{margin:0;min-height:100vh;display:grid;place-items:center;background:#eef1ef;color:#18201d;font:17px/1.5 Georgia,serif;padding:24px;box-sizing:border-box}
main{max-width:340px;text-align:center}b{display:block;font-size:26px;font-weight:500;margin-bottom:8px}
button{margin-top:18px;min-height:46px;padding:0 22px;font:inherit;color:#fff;background:#1f4d35;border:0;border-radius:4px}
</style></head><body><main><b>No signal</b>The phone is not on the internet right now. My PSWS opens again as soon as it is.
<br><button onclick="location.reload()">Try again</button></main></body></html>\`;
`;

export function GET() {
  return new Response(WORKER, {
    headers: {
      "Content-Type": "text/javascript; charset=utf-8",
      "Cache-Control": "no-cache",
      "Service-Worker-Allowed": "/erp/",
    },
  });
}
