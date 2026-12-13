"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/** A minute with nobody at the screen, on any page but the front one: back to the front page. */
const IDLE_MS = 60000;

/** Never from a page being filled in or listened to, or the 3D village. */
const NEVER = ["/", "/request", "/chat", "/board/send", "/give", "/village", "/music", "/quran", "/learn", "/history", "/social", "/zakat", "/property", "/world", "/walk", "/members", "/login", "/card", "/erp/login", "/erp/join", "/erp/pewe", "/erp/welcome"];

/**
 * Papa's rule: if the website stands still for a minute, the front page
 * comes back by itself. Not while typing, with a guide or menu open, or with
 * something playing; never off a form or the Music and Quran pages.
 */
/** Whether a page goes back to the front page after a still minute (the 3D village then waits for the front page). */
export function goesHome(pathname: string): boolean {
  return !(NEVER.includes(pathname) || pathname.startsWith("/card/"));
}

export function IdleHome() {
  const pathname = usePathname() ?? "/";
  const off = !goesHome(pathname);
  useEffect(() => {
    if (off) return;
    let timer = 0;
    const busy = () =>
      document.visibilityState !== "visible" ||
      document.body.style.overflow === "hidden" ||
      !!document.querySelector("dialog[open]") ||
      [...document.querySelectorAll("audio, video")].some((m) => !(m as HTMLMediaElement).paused) ||
      (document.activeElement instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName));
    const arm = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (busy()) arm();
        else window.location.assign("/");
      }, IDLE_MS);
    };
    // a person: a touch, a key or a scroll; the mouse only when it really moves (the browser "moves" a resting
    // mouse when something, like the 3D village, comes up under it)
    let x = -1;
    let y = -1;
    const moved = (e: PointerEvent) => {
      if (Math.abs(e.clientX - x) + Math.abs(e.clientY - y) < 3) return;
      x = e.clientX;
      y = e.clientY;
      arm();
    };
    const events = ["pointerdown", "keydown", "wheel", "touchstart", "scroll"] as const;
    for (const e of events) window.addEventListener(e, arm, { passive: true });
    window.addEventListener("pointermove", moved, { passive: true });
    document.addEventListener("visibilitychange", arm);
    arm();
    return () => {
      window.clearTimeout(timer);
      for (const e of events) window.removeEventListener(e, arm);
      window.removeEventListener("pointermove", moved);
      document.removeEventListener("visibilitychange", arm);
    };
  }, [off, pathname]);
  return null;
}
