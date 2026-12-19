"use client";

import { useEffect } from "react";
import { printIfAsked } from "@/lib/print-page";

/** A page opened with ?print=1 (sent here from an app that cannot print) prints itself. */
export function PrintIfAsked() {
  useEffect(() => printIfAsked(), []);
  return null;
}
