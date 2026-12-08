import { SLAB_TEXT } from "@/lib/slab-text";
import type { Lang } from "@/lib/request-text";
import pewe from "@/components/pewe/pewe.module.css";
import p from "./pages.module.css";
import { LtrNumbers } from "./ltr";

/** The hospital-bill slab on a plate: what Zakat pays of a patient's bill, in the page's language. */
export function ZakatSlab({ lang = "en", style }: { lang?: Lang; style?: React.CSSProperties }) {
  const t = SLAB_TEXT[lang];
  return (
    <div className={`${pewe.plate} ${p.plateBody}`} style={style}>
      <p className={p.plateTitle}>{t.title}</p>
      <p className={p.plateText}>{t.line}</p>
      <table className={p.table}>
        <thead>
          <tr>
            <th>{t.bill}</th>
            <th>{t.pays}</th>
          </tr>
        </thead>
        <tbody>
          {t.rows.map(([bill, pays]) => (
            <tr key={bill}>
              <td>
                <LtrNumbers text={bill} />
              </td>
              <td>
                <LtrNumbers text={pays} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
