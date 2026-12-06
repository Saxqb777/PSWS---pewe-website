import { SOCIETY } from "@/lib/site";
import pewe from "@/components/pewe/pewe.module.css";

/** Pewe's spot, as Google Maps has it. Only the place: the map carries no other name. */
const LAT = 17.5585948;
const LNG = 73.2425469;
const AT = `${LAT},${LNG}`;

/**
 * Pewe on Google Maps: the map itself, loaded only when it scrolls into
 * view, with a tap to open it in the Maps app and a tap for directions.
 */
export function PeweMap({ className }: { className?: string }) {
  return (
    <div className={`${pewe.mapCard} ${className ?? ""}`}>
      <iframe
        className={pewe.mapFrame}
        title="Pewe on Google Maps"
        src={`https://www.google.com/maps?q=${AT}&z=15&hl=en&output=embed`}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
      />
      <p style={{ margin: "10px 0 0", fontSize: 15, lineHeight: 1.5 }}>
        Pewe, {SOCIETY.address.line2}, {SOCIETY.address.line3}, {SOCIETY.address.state} · <b>PIN {SOCIETY.address.pin}</b>
      </p>
      <div className={pewe.mapLinks}>
        <a className={pewe.secondary} href={`https://www.google.com/maps/search/?api=1&query=${AT}`} target="_blank" rel="noopener noreferrer">
          Open in Google Maps
        </a>
        <a className={pewe.secondary} href={`https://www.google.com/maps/dir/?api=1&destination=${AT}`} target="_blank" rel="noopener noreferrer">
          Directions to Pewe
        </a>
      </div>
    </div>
  );
}
