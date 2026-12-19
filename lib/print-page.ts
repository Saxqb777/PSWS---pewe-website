"use client";

/**
 * Print the page, or save it as a PDF, wherever it was opened.
 *
 * On a computer and in Chrome on Android the browser's own print window
 * opens. An iPhone or iPad often will not print at all (the site opened
 * from its home-screen icon, or inside WhatsApp), so there the site makes
 * the PDF itself (/erp/pdf) and hands it to the phone: print it, save it,
 * or send it on WhatsApp. The same is done anywhere else the print window
 * never opened. If even the PDF cannot be made, say plainly what to do,
 * with the link ready to copy.
 */
export function printPage() {
  if (isIOS()) {
    pdfSheet(herePath(), document.title, undefined, printLink().toString());
    return;
  }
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

/**
 * A page of the site as a PDF, ready to print, save or send: the office's
 * "Send receipt". The sheet at the foot of the screen makes the PDF first,
 * so the tap that sends it has nothing left to wait for.
 */
export function sharePagePdf(path: string, fileName: string, text?: string) {
  pdfSheet(path, fileName, text, new URL(path, window.location.origin).toString());
}

const PRINT_FLAG = "print";
const VIEW_KEY = "psws-office-view";

/** An iPhone or an iPad; a new iPad calls itself a Mac, but a Mac has no touch screen. */
function isIOS(): boolean {
  const ua = navigator.userAgent;
  return /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

/** This page's address on the site, without the flag that makes it print itself. */
function herePath(): string {
  const u = new URL(window.location.href);
  u.searchParams.delete(PRINT_FLAG);
  return u.pathname + u.search;
}

/** The page's own link, asking it to print itself when it opens. */
function printLink(): URL {
  const u = new URL(window.location.href);
  u.searchParams.set(PRINT_FLAG, "1");
  return u;
}

/** A file name from a page's title: letters, figures and "-" only. */
function pdfName(title: string): string {
  const n = title
    .replace(/\.pdf$/i, "")
    .replace(/[^A-Za-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return n || "PSWS";
}

/** Where the site makes the PDF of a page; the office's chosen language goes with it. */
function pdfUrl(path: string, name: string): string {
  const q = new URLSearchParams({ path, name });
  try {
    const lang = JSON.parse(localStorage.getItem(VIEW_KEY) || "{}").lang;
    if (lang === "en" || lang === "hn" || lang === "hi" || lang === "mr") q.set("lang", lang);
  } catch {
    // no storage here: the page comes in English
  }
  return `/erp/pdf?${q.toString()}`;
}

function cannotPrintHere() {
  const url = printLink();
  const sheet = () => pdfSheet(herePath(), document.title, undefined, url.toString());
  if (/Android/i.test(navigator.userAgent)) {
    // Chrome opens the same page and prints it; without Chrome, the phone's own browser does
    const intent = `intent://${url.host}${url.pathname}${url.search}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(url.toString())};end`;
    window.location.href = intent;
    // still here a moment later: Chrome did not take it, so make the PDF instead
    window.setTimeout(() => {
      if (document.visibilityState === "visible") sheet();
    }, 1500);
    return;
  }
  sheet();
}

const BOX =
  "position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom, 0px));z-index:2147483000;max-width:440px;margin:0 auto;padding:16px 18px;border-radius:16px;background:#fff;color:#111;box-shadow:0 10px 40px rgba(0,0,0,.28);font:16px/1.45 system-ui,sans-serif;text-align:left";
const BTN =
  "display:flex;align-items:center;justify-content:center;box-sizing:border-box;min-height:48px;padding:6px 10px;border-radius:12px;border:1.5px solid #1f5bff;font:inherit;font-weight:600;line-height:1.2;text-align:center;text-decoration:none;cursor:pointer;-webkit-tap-highlight-color:transparent;";
const MAIN = `${BTN}width:100%;min-height:54px;background:#1f5bff;color:#fff;font-size:17px;`;
const SIDE = `${BTN}flex:1 1 0;min-width:0;background:#fff;color:#1f5bff;font-size:15px;`;

function button(label: string, css: string, run: () => void): HTMLButtonElement {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = label;
  b.style.cssText = css;
  b.onclick = run;
  return b;
}

function link(label: string, css: string, href: string): HTMLAnchorElement {
  const a = document.createElement("a");
  a.textContent = label;
  a.style.cssText = css;
  a.href = href;
  a.target = "_blank";
  a.rel = "noopener";
  return a;
}

/** One box at a time at the foot of the screen; never on paper. */
function openBox(label: string): HTMLDivElement {
  document.getElementById("print-help")?.remove();
  const box = document.createElement("div");
  box.id = "print-help";
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-label", label);
  box.style.cssText = BOX;
  const off = document.createElement("style");
  off.textContent = "@media print{#print-help{display:none!important}}";
  box.append(off);
  document.body.append(box);
  return box;
}

/**
 * The sheet at the foot of the screen: "Making the PDF…", then the buttons.
 * A phone lets a page hand over a file only during a tap, so the PDF is
 * fetched first and each button hands it over at once, waiting for nothing.
 */
function pdfSheet(path: string, title: string, text: string | undefined, pageLink: string) {
  const name = pdfName(title);
  const url = pdfUrl(path, name);
  const box = openBox("PDF");
  const stop = new AbortController();
  let fileLink = "";
  const close = () => {
    stop.abort();
    box.remove();
    if (fileLink) window.setTimeout(() => URL.revokeObjectURL(fileLink), 60_000);
  };

  const says = document.createElement("p");
  says.style.cssText = "margin:0 0 12px;font-weight:600";
  says.setAttribute("aria-live", "polite");
  says.textContent = "Making the PDF…";
  const note = document.createElement("p");
  note.style.cssText = "margin:10px 0 0;font-size:14px;color:#555";
  note.hidden = true;
  const row = document.createElement("div");
  row.style.cssText = "display:flex;gap:8px;margin-top:8px";
  row.append(button("Close", SIDE, close));
  box.append(says, row, note);

  const timer = window.setTimeout(() => stop.abort(), 75_000);
  fetch(url, { signal: stop.signal, credentials: "same-origin", cache: "no-store" })
    .then(async (res) => {
      if (!res.ok || !(res.headers.get("content-type") ?? "").includes("pdf")) throw new Error(String(res.status));
      return new File([await res.blob()], `${name}.pdf`, { type: "application/pdf" });
    })
    .then(
      (file) => {
        window.clearTimeout(timer);
        if (!box.isConnected) return;
        let can = false;
        try {
          can = !!navigator.share && !!navigator.canShare?.({ files: [file] });
        } catch {
          can = false;
        }
        says.textContent = "The PDF is ready.";
        row.replaceChildren();
        if (!can) {
          // nothing here takes a file: open it, or keep it, and print or send it from there
          fileLink = URL.createObjectURL(file);
          const keep = link("Save the PDF", SIDE, fileLink);
          keep.download = file.name;
          keep.removeAttribute("target");
          box.insertBefore(link("Open the PDF", MAIN, url), row);
          row.append(keep, button("Close", SIDE, close));
          return;
        }
        // the caption goes with the file on Android; an iPhone given both often sends only the words
        const withWords: ShareData = text && !isIOS() ? { files: [file], text } : { files: [file] };
        /** Called straight from the tap: nothing may be waited for before share(). */
        const hand = (data: ShareData) => () => {
          note.hidden = true;
          let going: Promise<void>;
          try {
            going = navigator.share(data);
          } catch (e) {
            going = Promise.reject(e);
          }
          going.catch((e: unknown) => {
            // closed without choosing: nothing more to do
            if (e instanceof DOMException && e.name === "AbortError") return;
            note.textContent = "This phone did not open its share list. Press Open the PDF, then print or send it from there.";
            note.hidden = false;
          });
        };
        box.insertBefore(button("Print or save", MAIN, hand({ files: [file] })), row);
        row.append(button("Send on WhatsApp", SIDE, hand(withWords)), link("Open the PDF", SIDE, url), button("Close", SIDE, close));
        note.textContent = "Print or save: choose Print, or Save to Files, in the list that opens.";
        note.hidden = false;
      },
      () => {
        window.clearTimeout(timer);
        // closed while it was being made: nothing to say
        if (!box.isConnected) return;
        showHelp(pageLink);
      },
    );
}

/** A small box over the page: this app cannot print, open it in the phone's browser. */
function showHelp(link: string) {
  const box = openBox("Print");
  const p = document.createElement("p");
  p.style.margin = "0 0 12px";
  p.textContent = "This app cannot print. Open the page in Chrome or Safari, then press Print there. (Yeh app print nahin karta: page Chrome mein kholiye.)";
  const row = document.createElement("div");
  row.style.cssText = "display:flex;gap:8px;margin-top:8px";
  const copy = button("Copy the link", MAIN, () => {
    navigator.clipboard?.writeText(link).then(
      () => (copy.textContent = "Copied"),
      () => window.prompt("Copy this link", link),
    );
  });
  row.append(
    button("Open", SIDE, () => window.open(link, "_blank")),
    button("Close", SIDE, () => box.remove()),
  );
  box.append(p, copy, row);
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
