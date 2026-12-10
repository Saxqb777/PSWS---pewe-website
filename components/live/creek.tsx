import type { SkyNow } from "./sky";

const mixHex = (a: [number, number, number], b: [number, number, number], f: number) =>
  `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * f)).join(",")})`;

/* the scene is 600 wide and 500 tall; the creek's far shore is at y = 330 */
const H = 330;

function Palm({ x, y, s = 1, flip = false }: { x: number; y: number; s?: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <path d="M0 0 C 2 -18, 6 -34, 12 -50" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M12 -50 c -10 -4 -20 -2 -26 6 M12 -50 c -4 -10 -14 -14 -22 -12 M12 -50 c 4 -10 14 -12 22 -8 M12 -50 c 10 -2 18 4 22 12 M12 -50 c 2 6 2 14 -2 20" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </g>
  );
}

/**
 * Pewe by the Vashishti creek, drawn: the hills, the palms, the masjid with
 * its domes and minarets on the far shore, and a boat on the water, under
 * the sky of this minute (the sun by its real rising and setting, the moon
 * in its real phase). A drawing, so it is light and sharp at any size.
 */
export function Creek({ sky, className, title }: { sky: SkyNow; className?: string; title?: string }) {
  const land = mixHex([10, 28, 24], [34, 86, 62], sky.light);
  const far = mixHex([22, 34, 44], [92, 128, 120], sky.light);
  const shore = mixHex([12, 20, 22], [44, 62, 52], sky.light);
  const masjid = mixHex([16, 22, 24], [236, 230, 214], sky.light * 0.9);
  const glow = sky.night ? "#ffd58a" : "transparent";
  const sun = sky.sun ? { cx: 40 + sky.sun.x * 520, cy: H - 10 - sky.sun.y * 250 } : null;
  const moon = sky.moon ? { cx: 40 + sky.moon.x * 520, cy: H - 40 - sky.moon.y * 220, p: sky.moon.phase } : null;
  // the moon's shadow slides across it: none at full, all at new; from the right while it grows, from the left while it wanes
  const r = 13;
  const shift = moon ? 2 * r * (1 - Math.abs(moon.p - 0.5) * 2) * (moon.p < 0.5 ? -1 : 1) : 0;
  return (
    <svg className={className} viewBox="0 0 600 500" preserveAspectRatio="xMidYMax slice" role="img" aria-label={title}>
      <defs>
        <linearGradient id="lv-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sky.top} />
          <stop offset="1" stopColor={sky.horizon} />
        </linearGradient>
        <linearGradient id="lv-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sky.horizon} stopOpacity="0.85" />
          <stop offset="0.25" stopColor={sky.water} />
          <stop offset="1" stopColor={sky.water} />
        </linearGradient>
        <radialGradient id="lv-sun">
          <stop offset="0" stopColor="#fff6d6" />
          <stop offset="0.45" stopColor="#ffe3a0" stopOpacity="0.9" />
          <stop offset="1" stopColor="#ffd27a" stopOpacity="0" />
        </radialGradient>
        {moon && (
          <mask id="lv-moon">
            <circle cx={moon.cx} cy={moon.cy} r={r} fill="#fff" />
            <circle cx={moon.cx + shift} cy={moon.cy} r={r + 0.5} fill="#000" />
          </mask>
        )}
      </defs>

      <rect width="600" height={H + 2} fill="url(#lv-sky)" />

      {sky.night && (
        <g fill="#fff" opacity="0.8">
          {[
            [40, 40], [110, 90], [170, 30], [240, 70], [300, 24], [360, 96], [420, 50], [500, 80], [560, 34], [80, 150], [460, 140], [210, 140], [530, 170], [140, 200],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={i % 3 ? 1 : 1.6} />
          ))}
        </g>
      )}

      {sun && (
        <g>
          <circle cx={sun.cx} cy={sun.cy} r="58" fill="url(#lv-sun)" />
          <circle cx={sun.cx} cy={sun.cy} r="17" fill="#fff4cf" />
        </g>
      )}
      {moon && (
        <g>
          <circle cx={moon.cx} cy={moon.cy} r="30" fill="#f4efe0" opacity="0.12" />
          <circle cx={moon.cx} cy={moon.cy} r={r} fill="#f4efe0" mask="url(#lv-moon)" />
        </g>
      )}

      {/* the Sahyadri behind, then the near hills */}
      <path d="M0 268 C 60 232, 110 250, 160 226 S 260 214, 320 236 S 430 206, 490 228 S 570 220, 600 236 V 331 H 0 Z" fill={far} />
      <path d="M0 300 C 40 270, 90 262, 140 284 S 200 306, 230 300 L 230 331 H 0 Z" fill={land} />
      <path d="M380 304 C 430 274, 480 262, 530 278 S 590 290, 600 282 V 331 H 380 Z" fill={land} />

      {/* the masjid on the far shore: a hall, a dome, two minarets */}
      <g fill={masjid}>
        <rect x="262" y="290" width="78" height="40" />
        <path d="M276 290 a 25 25 0 0 1 50 0 Z" />
        <rect x="299" y="258" width="4" height="10" />
        <rect x="250" y="246" width="9" height="84" />
        <path d="M248 248 a 6.5 8 0 0 1 13 0 Z" />
        <rect x="343" y="246" width="9" height="84" />
        <path d="M341 248 a 6.5 8 0 0 1 13 0 Z" />
        <path d="M268 306 h 8 v 24 h -8 Z M286 306 h 8 v 24 h -8 Z M308 306 h 8 v 24 h -8 Z M326 306 h 8 v 24 h -8 Z" fill={glow} />
      </g>

      {/* palms along the shore */}
      <g color={land}>
        <Palm x={70} y={300} s={1.3} />
        <Palm x={118} y={296} s={1.05} flip />
        <Palm x={200} y={304} s={0.9} />
        <Palm x={402} y={304} s={1.1} flip />
        <Palm x={470} y={292} s={1.35} />
        <Palm x={548} y={290} s={1} flip />
      </g>

      <rect y={H} width="600" height="6" fill={shore} />

      {/* the creek */}
      <rect y={H + 6} width="600" height={500 - H - 6} fill="url(#lv-water)" />
      <g stroke="#fff" strokeOpacity={sky.night ? 0.25 : 0.4} strokeWidth="2" strokeLinecap="round">
        <path d="M60 372 h 60 M180 392 h 40 M300 368 h 70 M420 400 h 50 M520 380 h 40 M110 430 h 50 M250 446 h 80 M400 460 h 60" />
      </g>
      {sun && <path d={`M${sun.cx - 30} ${H + 30} h 60 M${sun.cx - 20} ${H + 48} h 40 M${sun.cx - 12} ${H + 64} h 24`} stroke="#fff4cf" strokeOpacity="0.7" strokeWidth="3" strokeLinecap="round" />}

      {/* a boat, as Pewe was reached until the 1970s */}
      <g transform="translate(150 392)" fill={shore}>
        <path d="M0 0 h 86 l -12 16 h -62 Z" />
        <path d="M40 0 V -46 L 70 -6 Z" fill={masjid} opacity="0.9" />
        <rect x="39" y="-48" width="2.5" height="48" />
      </g>
    </svg>
  );
}
