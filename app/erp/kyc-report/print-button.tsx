"use client";

import { printPage } from "@/lib/print-page";

export function PrintButton() {
  return (
    <button type="button" className="rep-print" onClick={printPage}>
      Print / Save PDF
    </button>
  );
}
