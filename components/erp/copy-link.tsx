"use client";

import { useState } from "react";

/** One tap to copy a link; says so when it is done. */
export function CopyLink({ text, className, label = "Copy the link" }: { text: string; className?: string; label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className={className}
      onClick={() =>
        navigator.clipboard?.writeText(text).then(
          () => {
            setDone(true);
            setTimeout(() => setDone(false), 1800);
          },
          () => setDone(false),
        )
      }
    >
      {done ? "Copied" : label}
    </button>
  );
}
