import l from "./shell.module.css";

/**
 * A live number in even slots. The big numbers use the tall caps face
 * (Teko), whose digits are not all one width, so a clock ticking every
 * second would wobble without this: each digit sits in a slot of its own.
 */
export function Digits({ text }: { text: string }) {
  return (
    <>
      {Array.from(text, (ch, i) =>
        ch >= "0" && ch <= "9" ? (
          <span key={i} className={l.dg}>
            {ch}
          </span>
        ) : (
          ch
        ),
      )}
    </>
  );
}
