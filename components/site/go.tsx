"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef } from "react";
import type { ComponentProps, FocusEvent, MouseEvent, PointerEvent, TouchEvent } from "react";

/** what a link says, from where it was tapped, when a page of the site starts opening in place (components/site/nav-feel.tsx) */
export const NAV_START = "pewe:nav";

/**
 * Addresses that are files, feeds, sign-ins or language switches: these load
 * the ordinary way, as a whole new page or a download.
 */
const NOT_A_PAGE =
  /^\/(api|erp|kyc|enter|login|preview|sw\.js|og|icon|apple-icon|manifest|robots|sitemap|fonts)(\/|$|\.|\?|#)|\.(xlsx|docx|pdf|vcf|ics|png|jpe?g|webp|gif|svg|csv|zip|mp3|txt|json|xml)(\?|#|$)|[?&]lang=|\/(vcf|ics|image)(\?|#|$)|\/downloads\/file\/|\/board\/file\//;

/** A page of this site, opened in place: "/namaz", "/logistics/tools/cbm", "/quran#juz-1". */
export function isPagePath(href: unknown): href is string {
  return typeof href === "string" && href.startsWith("/") && !href.startsWith("//") && !NOT_A_PAGE.test(href);
}

/**
 * A link, as <a> is: a page of the site opens in place, without the whole
 * page loading again, and starts loading the moment a finger touches it (or
 * the mouse comes over it). Anything else (a phone number, an e-mail, another
 * site, a file to download, a new tab) stays an ordinary link.
 */
export function Go({ href, onPointerEnter, onTouchStart, onFocus, onClick, ...rest }: ComponentProps<"a">) {
  const router = useRouter();
  // the link that was tapped, so the page can answer from that place (the gold bar starts, a menu closes)
  const tapped = useRef<HTMLAnchorElement | null>(null);
  if (!isPagePath(href) || rest.download !== undefined || (rest.target && rest.target !== "_self")) {
    return <a href={href} onPointerEnter={onPointerEnter} onTouchStart={onTouchStart} onFocus={onFocus} onClick={onClick} {...rest} />;
  }
  // only what the reader is about to open is fetched ahead, never every link on the page
  const warm = () => {
    try {
      router.prefetch(href);
    } catch {
      // fetching ahead is only a help
    }
  };
  return (
    <Link
      href={href}
      prefetch={false}
      onClick={(e: MouseEvent<HTMLAnchorElement>) => {
        tapped.current = e.currentTarget;
        onClick?.(e);
      }}
      onNavigate={() => {
        const from = tapped.current?.isConnected ? tapped.current : document;
        from.dispatchEvent(new CustomEvent(NAV_START, { bubbles: true, detail: href }));
      }}
      onPointerEnter={(e: PointerEvent<HTMLAnchorElement>) => {
        onPointerEnter?.(e);
        if (e.pointerType === "mouse") warm();
      }}
      onTouchStart={(e: TouchEvent<HTMLAnchorElement>) => {
        onTouchStart?.(e);
        warm();
      }}
      onFocus={(e: FocusEvent<HTMLAnchorElement>) => {
        onFocus?.(e);
        warm();
      }}
      {...rest}
    />
  );
}
