/**
 * Keeps numbers whole inside right-to-left text: in an Urdu line, "₹30,001"
 * or "6:05 pm" is read left to right on its own, so amounts and times never
 * swap places with the words around them.
 */
const NUMBERISH = /(₹\s?[\d][\d,.]*|[\d][\d,.:]*\s?(?:%|am|pm)?)/g;

export function LtrNumbers({ text }: { text: string }) {
  const parts = text.split(NUMBERISH);
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <bdi key={i} dir="ltr">
            {part}
          </bdi>
        ) : (
          part
        ),
      )}
    </>
  );
}
