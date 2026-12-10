"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/**
 * Draws the page again from the server once, a little after `at` (epoch ms):
 * for a part drawn on the server that changes at a set moment, such as the
 * Hijri date at Maghrib. Nothing on the page moves until then.
 */
export function RefreshAt({ at }: { at: number }) {
  const router = useRouter();
  useEffect(() => {
    const wait = at - Date.now() + 20_000;
    if (wait <= 0 || wait > 86_400_000) return;
    const id = window.setTimeout(() => router.refresh(), wait);
    return () => window.clearTimeout(id);
  }, [at, router]);
  return null;
}
