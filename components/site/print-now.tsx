"use client";

/** A Print button for a page made to be printed; it does not print itself. */
export function PrintNow({ label, className }: { label: string; className?: string }) {
  return (
    <button type="button" className={className} onClick={() => window.print()}>
      {label}
    </button>
  );
}
