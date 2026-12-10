import type { ReactNode } from "react";
import l from "./shell.module.css";

/** "(03) TODAY IN PEWE ........ THU 10 DEC": the section's number (as the header counts it), its name, and what it is right now. */
export function LabelRow({ n, name, status }: { n: number; name: string; status?: ReactNode }) {
  return (
    <p className={l.labelRow} aria-hidden="true">
      <span>
        <span className={l.labelNum} dir="ltr">
          ({String(n).padStart(2, "0")})
        </span>{" "}
        {name}
      </span>
      {status ? <span>{status}</span> : <span />}
    </p>
  );
}

/** A word that rolls up on hover, and the same word after it. */
export function Roll({ children }: { children: string }) {
  return (
    <span className={l.roll} data-text={children}>
      <span>{children}</span>
    </span>
  );
}
