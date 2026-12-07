"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Fetches the page again every so often while it is on screen, so a live score moves without a tap. */
export function AutoRefresh({ seconds }: { seconds: number }) {
  const router = useRouter();
  useEffect(() => {
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, seconds * 1000);
    return () => window.clearInterval(id);
  }, [router, seconds]);
  return null;
}
