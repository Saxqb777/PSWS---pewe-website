import { USEFUL_LINKS } from "@/lib/holidays";
import b from "./board.module.css";

/** Mahavitaran, 7/12, Kalnirnay and the RBI holiday list: each opens its own official site. */
export function UsefulLinks() {
  return (
    <ul className={b.papers}>
      {USEFUL_LINKS.map((l) => (
        <li key={l.href} className={b.paper}>
          <p className={b.paperName}>{l.name}</p>
          <p className={b.paperLang} style={{ textTransform: "none", letterSpacing: 0, fontFamily: "inherit", fontSize: 15 }}>
            {l.line}
          </p>
          <p className={b.paperLinks}>
            <a href={l.href} target="_blank" rel="noopener noreferrer">
              Open ↗
            </a>
          </p>
        </li>
      ))}
    </ul>
  );
}
