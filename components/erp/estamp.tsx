import { SOCIETY } from "@/lib/site";

/**
 * The society's round stamp, as the rubber stamp looks on paper: the name
 * round the top, the place round the bottom, the registration number in the
 * middle, in stamp-pad violet, a little turned. Goes on a letter once it is
 * signed; the date it was stamped sits in the middle.
 */
export function EStamp({ size = 132, date }: { size?: number; date?: string }) {
  const ink = "#3d3a8c";
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" role="img" aria-label={`${SOCIETY.name} e-stamp`} style={{ transform: "rotate(-11deg)", opacity: 0.92 }}>
      <defs>
        {/* the name runs round the top, past the sides; the place along the bottom, the right way up */}
        <path id="es-top" d="M 34.75 130.43 A 72 72 0 1 1 165.25 130.43" />
        <path id="es-bot" d="M 39.06 154.87 A 82 82 0 0 0 160.94 154.87" />
      </defs>
      <circle cx="100" cy="100" r="96" fill="none" stroke={ink} strokeWidth="4" />
      <circle cx="100" cy="100" r="89" fill="none" stroke={ink} strokeWidth="1.5" />
      <circle cx="100" cy="100" r="54" fill="none" stroke={ink} strokeWidth="1.5" />
      <text fill={ink} fontFamily="Arial, Helvetica, sans-serif" fontWeight="700" fontSize="14.5" letterSpacing="0.6">
        <textPath href="#es-top" startOffset="50%" textAnchor="middle">
          {SOCIETY.name.toUpperCase()}
        </textPath>
      </text>
      <text fill={ink} fontFamily="Arial, Helvetica, sans-serif" fontWeight="700" fontSize="12" letterSpacing="0.8">
        <textPath href="#es-bot" startOffset="50%" textAnchor="middle">
          PEWE · GUHAGAR
        </textPath>
      </text>
      <text x="100" y="86" textAnchor="middle" fill={ink} fontFamily="Arial, Helvetica, sans-serif" fontWeight="700" fontSize="12">
        REG. NO.
      </text>
      <text x="100" y="103" textAnchor="middle" fill={ink} fontFamily="Arial, Helvetica, sans-serif" fontWeight="700" fontSize="13.5">
        {SOCIETY.societyRegNo}
      </text>
      {date && (
        <text x="100" y="122" textAnchor="middle" fill={ink} fontFamily="Arial, Helvetica, sans-serif" fontSize="10.5">
          {date}
        </text>
      )}
      <circle cx="36.9" cy="144.2" r="2.6" fill={ink} />
      <circle cx="163.1" cy="144.2" r="2.6" fill={ink} />
    </svg>
  );
}
