import { GRANT_VILLAGES } from "@/lib/i18n/history";
import s from "./history.module.css";

/**
 * The villages of the 1497 grant on both banks of the Vashishti creek, as a
 * drawing (not to scale): the sea to the west, Dabhol at the creek's mouth on
 * the north bank, Pewe across from it on the south bank.
 */
export function CreekMap({ words }: { words: { north: string; south: string; sea: string; creek: string; dabhol: string } }) {
  const north = GRANT_VILLAGES.north.map((name, i) => ({ name, x: 150 + i * 56, up: i % 2 === 0 }));
  const south = GRANT_VILLAGES.south.map((name, i) => ({ name, x: 92 + i * 56, down: i % 2 === 1, pewe: i === 0 }));
  return (
    <svg className={s.map} viewBox="0 0 440 330" role="img" aria-label={`${words.creek}: ${[...GRANT_VILLAGES.north, ...GRANT_VILLAGES.south].join(", ")}`}>
      {/* the sea, to the west */}
      <rect x="0" y="0" width="44" height="330" className={s.water} />
      <text x="22" y="165" className={s.sea} transform="rotate(-90 22 165)" textAnchor="middle">
        {words.sea}
      </text>
      {/* the creek, wide at its mouth and narrowing inland */}
      <path className={s.water} d="M40 138 C120 128 170 150 240 146 S350 150 440 158 L440 170 C360 168 300 176 240 180 S120 196 40 192 Z" />
      <text x="300" y="168" className={s.creekName} textAnchor="middle">
        {words.creek}
      </text>
      {/* the banks */}
      <text x="56" y="22" className={s.bank}>
        {words.north}
      </text>
      <text x="56" y="318" className={s.bank}>
        {words.south}
      </text>
      {/* Dabhol, the old port, at the mouth */}
      <g className={s.dabhol}>
        <circle cx="72" cy="122" r="5" />
        <text x="72" y="106" textAnchor="middle">
          ⚓ {words.dabhol}
        </text>
      </g>
      {north.map((v) => (
        <g key={v.name} className={s.village}>
          <line x1={v.x} y1={v.up ? 62 : 92} x2={v.x} y2="134" />
          <circle cx={v.x} cy="136" r="3.5" />
          <text x={v.x} y={v.up ? 56 : 86} textAnchor="middle">
            {v.name}
          </text>
        </g>
      ))}
      {south.map((v) => (
        <g key={v.name} className={v.pewe ? s.pewe : s.village}>
          <line x1={v.x} y1="200" x2={v.x} y2={v.down ? 262 : 232} />
          <circle cx={v.x} cy="198" r={v.pewe ? 6 : 3.5} />
          <text x={v.x} y={v.down ? 278 : 248} textAnchor="middle">
            {v.name}
          </text>
        </g>
      ))}
    </svg>
  );
}
