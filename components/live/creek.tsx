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

/** An onion dome on a neck: base centre (cx, b), half-width w, height h. */
const onion = (cx: number, b: number, w: number, h: number) =>
  `M${cx - w * 0.5} ${b} C ${cx - w * 1.2} ${b - h * 0.32}, ${cx - w * 0.95} ${b - h * 0.78}, ${cx} ${b - h} C ${cx + w * 0.95} ${b - h * 0.78}, ${cx + w * 1.2} ${b - h * 0.32}, ${cx + w * 0.5} ${b} Z`;

/** An arched window: left x, top of the arch y, width w, height h. */
const arch = (x: number, y: number, w: number, h: number) => `M${x} ${y + h} V ${y + w / 2} a ${w / 2} ${w / 2} 0 0 1 ${w} 0 V ${y + h} Z`;

/**
 * The Pewe masjid as it stands across the paddy (public/images/hero): a long
 * two-storey hall with a row of arched windows on each floor under a frieze
 * of small arches, a low sheet roof, a square corner tower under an onion
 * dome at each end of the front, and the tall thin minaret rising behind on
 * the left, with its balcony and small dome.
 */
function Masjid({ body, trim, roof, lit }: { body: string; trim: string; roof: string; lit: string }) {
  const xs = [258, 272, 286, 300, 314, 328, 342];
  return (
    <g>
      {/* the minaret behind the hall */}
      <g fill={body}>
        <rect x="267" y="250" width="7" height="38" />
        <rect x="264" y="264" width="13" height="3" />
        <rect x="265" y="252" width="11" height="2.5" />
        <rect x="268" y="244" width="5" height="8" />
        <path d={onion(270.5, 244, 5.6, 11)} />
        <rect x="270" y="224" width="1" height="11" />
      </g>
      {/* the low sheet roof over the terrace */}
      <path d="M252 286 L 258 279 H 342 L 348 286 Z" fill={roof} />
      {/* the hall: two floors, a band between them, a frieze of small arches under the parapet */}
      <rect x="248" y="285" width="104" height="45" fill={body} />
      <g fill={trim}>
        <rect x="248" y="306" width="104" height="1.6" />
        <rect x="248" y="289" width="104" height="1.2" />
        <rect x="246" y="327" width="108" height="3" />
        {xs.map((x) => (
          <path key={`f${x}`} d={arch(x - 2.5, 285.6, 5, 3)} />
        ))}
      </g>
      <g fill={lit}>
        {xs.map((x) => (
          <path key={`u${x}`} d={arch(x - 3, 292.5, 6, 11)} />
        ))}
        {xs.map((x) => (
          <path key={`g${x}`} d={arch(x - 3, 310, 6, 15)} />
        ))}
      </g>
      {/* the corner towers under their onion domes, the left one nearer so a little larger */}
      <g fill={body}>
        <rect x="232" y="276" width="20" height="54" />
        <rect x="229.5" y="273" width="25" height="3.5" />
        <rect x="235.5" y="266" width="13" height="7" />
        <path d={onion(242, 266, 11.5, 25)} />
        <rect x="241.4" y="234" width="1.2" height="8" />
        <circle cx="242" cy="233" r="1.6" />
        <rect x="349" y="278" width="18" height="52" />
        <rect x="346.8" y="275.2" width="22.4" height="3.2" />
        <rect x="352" y="269" width="12" height="6.4" />
        <path d={onion(358, 269, 10.2, 22)} />
        <rect x="357.4" y="240" width="1.2" height="7.5" />
        <circle cx="358" cy="239" r="1.4" />
      </g>
      <g fill={lit}>
        <path d={arch(239, 284, 6, 12)} />
        <path d={arch(239, 304, 6, 18)} />
        <path d={arch(355, 285, 6, 11)} />
        <path d={arch(355, 304, 6, 17)} />
      </g>
    </g>
  );
}

/**
 * Pewe by the Vashishti creek, drawn: the hills, the palms, the masjid with
 * its domes and minaret on the far shore, and a boat on the water, under
 * the sky of this minute (the sun by its real rising and setting, the moon
 * in its real phase). A drawing, so it is light and sharp at any size.
 */
export function Creek({ sky, className, title }: { sky: SkyNow; className?: string; title?: string }) {
  const land = mixHex([10, 28, 24], [34, 86, 62], sky.light);
  const far = mixHex([22, 34, 44], [92, 128, 120], sky.light);
  const shore = mixHex([12, 20, 22], [44, 62, 52], sky.light);
  const glow = sky.night ? "#ffd58a" : "transparent";
  // by day the masjid is in its own colours; at night its walls are floodlit, as after maghrib, so it never sinks into the hills
  const masjid = sky.night ? "rgb(184,170,140)" : mixHex([16, 22, 24], [236, 230, 214], sky.light * 0.9);
  const trim = sky.night ? "rgb(128,96,64)" : mixHex([12, 18, 20], [170, 122, 78], sky.light * 0.9);
  const roof = sky.night ? "rgb(78,80,84)" : mixHex([10, 14, 16], [74, 84, 92], sky.light * 0.9);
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
        <radialGradient id="lv-halo">
          <stop offset="0" stopColor="#ffd58a" stopOpacity="0.26" />
          <stop offset="0.55" stopColor="#ffd58a" stopOpacity="0.08" />
          <stop offset="1" stopColor="#ffd58a" stopOpacity="0" />
        </radialGradient>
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

      {/* at night a warm light around the masjid */}
      {sky.night && <ellipse cx="300" cy="292" rx="125" ry="78" fill="url(#lv-halo)" />}

      {/* the Pewe masjid on the far shore, drawn from the photographs */}
      <Masjid body={masjid} trim={trim} roof={roof} lit={sky.night ? glow : trim} />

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
      {sky.night && (
        <g stroke="#ffcf6e" strokeLinecap="round" strokeWidth="2.6">
          {[262, 279, 296, 313, 330].map((x, i) => (
            <path key={x} d={`M${x - 4} ${H + 16 + (i % 2) * 5} h 8 M${x - 2} ${H + 30 + (i % 3) * 4} h 5 M${x - 1} ${H + 44 + (i % 2) * 4} h 3`} strokeOpacity={0.6 - (i % 2) * 0.15} />
          ))}
        </g>
      )}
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
