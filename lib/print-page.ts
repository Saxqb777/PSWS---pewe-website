"use client";

/**
 * Print the page, or save it as a PDF, wherever it was opened.
 *
 * Inside WhatsApp, an installed app or another app's browser, the print
 * window often never opens: the button looked dead. So: print, and if the
 * print window has not opened a moment later, open the same page in Chrome
 * (on Android), which prints it at once. Elsewhere, say plainly what to do,
 * with the link ready to copy.
 */
export function printPage() {
  let opened = false;
  const mark = () => {
    opened = true;
  };
  window.addEventListener("beforeprint", mark, { once: true });
  try {
    window.print();
  } catch {
    // some app browsers throw instead of doing nothing
  }
  window.setTimeout(() => {
    window.removeEventListener("beforeprint", mark);
    if (!opened) cannotPrintHere();
  }, 900);
}

const PRINT_FLAG = "print";

/** The page's own link, asking it to print itself when it opens. */
function printLink(): URL {
  const u = new URL(window.location.href);
  u.searchParams.set(PRINT_FLAG, "1");
  return u;
}

function cannotPrintHere() {
  const url = printLink();
  if (/Android/i.test(navigator.userAgent)) {
    // Chrome opens the same page and prints it; without Chrome, the phone's own browser does
    const intent = `intent://${url.host}${url.pathname}${url.search}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(url.toString())};end`;
    window.location.href = intent;
    window.setTimeout(() => showHelp(url.toString()), 1500);
    return;
  }
  showHelp(url.toString());
}

/** A small box over the page: this app cannot print, open it in the phone's browser. */
function showHelp(link: string) {
  if (document.getElementById("print-help")) return;
  const box = document.createElement("div");
  box.id = "print-help";
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-label", "Print");
  box.style.cssText =
    "position:fixed;inset:auto 12px 12px 12px;z-index:2147483000;max-width:440px;margin:0 auto;padding:16px 18px;border-radius:14px;background:#fff;color:#111;box-shadow:0 10px 40px rgba(0,0,0,.25);font:15px/1.45 system-ui,sans-serif";
  const p = document.createElement("p");
  p.style.margin = "0 0 10px";
  p.textContent = "This app cannot print. Open the page in Chrome or Safari, then press Print there. (Yeh app print nahin karta: page Chrome mein kholiye.)";
  const row = document.createElement("div");
  row.style.cssText = "display:flex;gap:8px;flex-wrap:wrap";
  const btn = (label: string, run: () => void, main = false) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = label;
    b.style.cssText = `padding:9px 14px;border-radius:10px;border:1px solid #1f5bff;font:inherit;font-weight:600;cursor:pointer;${main ? "background:#1f5bff;color:#fff" : "background:#fff;color:#1f5bff"}`;
    b.onclick = run;
    return b;
  };
  const copy = btn(
    "Copy the link",
    () => {
      navigator.clipboard?.writeText(link).then(
        () => (copy.textContent = "Copied"),
        () => window.prompt("Copy this link", link),
      );
    },
    true,
  );
  row.append(copy, btn("Open", () => window.open(link, "_blank")), btn("Close", () => box.remove()));
  box.append(p, row);
  document.body.append(box);
}

/** On a page opened with ?print=1: print as soon as it has drawn, then drop the flag from the address. */
export function printIfAsked() {
  const u = new URL(window.location.href);
  if (u.searchParams.get(PRINT_FLAG) !== "1") return;
  u.searchParams.delete(PRINT_FLAG);
  window.history.replaceState(window.history.state, "", u.toString());
  const go = () => window.setTimeout(() => window.print(), 400);
  if (document.fonts?.ready) document.fonts.ready.then(go, go);
  else go();
}
