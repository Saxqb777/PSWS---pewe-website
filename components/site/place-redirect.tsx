"use client";

import { useEffect } from "react";

/** An old link to a place in the village (/#water) now opens the 3D village at that place. */
export function PlaceRedirect({ ids }: { ids: string[] }) {
  useEffect(() => {
    const h = window.location.hash.slice(1);
    if (ids.includes(h)) window.location.replace(`/village#${h}`);
  }, [ids]);
  return null;
}
