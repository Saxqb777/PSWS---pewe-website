/**
 * A post's words with the useful bits tappable: web links (and Facebook,
 * Instagram, YouTube pages written without https), email addresses and
 * Indian phone numbers. Everything else stays as it was typed. Numbers
 * that are not an Indian mobile (an account number, a pin code) are left
 * alone.
 */

const URL_END = "[^\\s<.,;:!?)\\]'\"]";
const PARTS = new RegExp(
  [
    `https?:\\/\\/[^\\s<]*${URL_END}`,
    `www\\.[^\\s<]*${URL_END}`,
    `(?:m\\.)?(?:facebook|fb|instagram|youtube)\\.com\\/[^\\s<]*${URL_END}`,
    `[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}`,
    `(?<![\\d+])(?:\\+91[\\s-]?|0)?[6-9]\\d{4}[\\s-]?\\d{5}(?!\\d)`,
  ].join("|"),
  "g",
);

function link(part: string, key: number) {
  if (/^https?:\/\//i.test(part) || /^(www\.|(m\.)?(facebook|fb|instagram|youtube)\.com\/)/i.test(part)) {
    const href = /^https?:\/\//i.test(part) ? part : `https://${part}`;
    return (
      <a key={key} href={href} target="_blank" rel="noopener noreferrer nofollow">
        {part}
      </a>
    );
  }
  if (part.includes("@")) {
    return (
      <a key={key} href={`mailto:${part}`}>
        {part}
      </a>
    );
  }
  const digits = part.replace(/\D/g, "").slice(-10);
  return (
    <a key={key} href={`tel:+91${digits}`}>
      {part}
    </a>
  );
}

export function LinkedText({ text }: { text: string }) {
  const out: React.ReactNode[] = [];
  let last = 0;
  let k = 0;
  for (const m of text.matchAll(PARTS)) {
    const at = m.index ?? 0;
    if (at > last) out.push(text.slice(last, at));
    out.push(link(m[0], k++));
    last = at + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return <>{out}</>;
}
