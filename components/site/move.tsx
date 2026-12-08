/** Up or down since yesterday, small, after a rate: ▲ ₹0.12 or ▼ ₹320. Nothing when unknown or unchanged. */
export function Move({ v, className }: { v: number | null | undefined; className?: string }) {
  if (v == null || v === 0) return null;
  const up = v > 0;
  const n = Math.abs(v);
  const text = n >= 100 ? Math.round(n).toLocaleString("en-IN") : n.toFixed(2);
  return (
    <span className={className} data-move={up ? "up" : "down"} dir="ltr" title={up ? "Up since yesterday" : "Down since yesterday"}>
      {up ? "▲" : "▼"} ₹{text}
    </span>
  );
}
