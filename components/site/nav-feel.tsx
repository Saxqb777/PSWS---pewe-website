"use client";

import { Suspense, useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { NAV_START, isPagePath } from "./go";
import s from "./nav-feel.module.css";

/** the longest the bar runs before it gives up on a page that never came */
const GIVE_UP_MS = 12000;

/**
 * What a tap feels like on every page: a thin gold bar runs along the top
 * from the moment a page is asked for until it is there; a menu or a help
 * sheet closes the moment one of its links is tapped; and an iPhone shows the
 * pressed look of buttons and cards (Safari draws it only when the page
 * listens for touches).
 */
export function NavFeel() {
  return (
    <Suspense fallback={null}>
      <Feel />
    </Suspense>
  );
}

/** the same page as now, or only a jump to a part of it */
function samePage(href: string) {
  const to = new URL(href, location.href);
  return to.pathname === location.pathname && to.search === location.search;
}

/** a menu or help sheet open over the page, around this link */
function closeSheetAround(el: EventTarget | null) {
  const sheet = el instanceof Element ? el.closest("dialog") : null;
  if (sheet?.open && sheet.matches(":modal")) sheet.close();
}

function Feel() {
  const bar = useRef<HTMLDivElement>(null);
  const giveUp = useRef<number | undefined>(undefined);
  const pathname = usePathname();
  const search = useSearchParams()?.toString() ?? "";

  // the new page is here: the bar finishes and fades
  useEffect(() => {
    window.clearTimeout(giveUp.current);
    const b = bar.current;
    if (b?.dataset.state === "run") b.dataset.state = "done";
  }, [pathname, search]);

  // another page altogether: no sheet from the last one is left open over it
  useEffect(() => {
    for (const d of document.querySelectorAll("dialog")) if (d.open && d.matches(":modal")) d.close();
  }, [pathname]);

  useEffect(() => {
    const stop = () => {
      window.clearTimeout(giveUp.current);
      const b = bar.current;
      if (b?.dataset.state === "run") b.dataset.state = "done";
    };
    const start = () => {
      const b = bar.current;
      if (!b) return;
      b.dataset.state = "";
      void b.offsetWidth; // run again from nothing
      b.dataset.state = "run";
      window.clearTimeout(giveUp.current);
      giveUp.current = window.setTimeout(stop, GIVE_UP_MS);
    };

    // a page of the site opening in place (a link made by Go)
    const onNav = (e: Event) => {
      closeSheetAround(e.target);
      const href = (e as CustomEvent<unknown>).detail;
      if (typeof href === "string" && !samePage(href)) start();
    };

    // an ordinary link to a page of the site: the whole page loads again, the bar runs until it goes
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]");
      if (!(a instanceof HTMLAnchorElement)) return;
      if (a.hasAttribute("download") || (a.target && a.target !== "_self")) return;
      const to = new URL(a.href, location.href);
      if (to.origin !== location.origin || !isPagePath(to.pathname + to.search)) return;
      if (!samePage(a.href)) start();
    };

    // back to a page kept by the browser: nothing left running
    const onShow = () => stop();
    const noop = () => {};

    document.addEventListener(NAV_START, onNav);
    document.addEventListener("click", onClick);
    document.addEventListener("touchstart", noop, { passive: true });
    window.addEventListener("pageshow", onShow);
    return () => {
      document.removeEventListener(NAV_START, onNav);
      document.removeEventListener("click", onClick);
      document.removeEventListener("touchstart", noop);
      window.removeEventListener("pageshow", onShow);
      window.clearTimeout(giveUp.current);
    };
  }, []);

  return <div ref={bar} className={s.bar} data-navbar="" aria-hidden="true" />;
}
