import { INQUILAB_HOME, TOI_HOME, type Headline } from "@/lib/erp/papers";
import h from "./home.module.css";
import { PlaceIcon } from "./place-icon";
import p from "./papers.module.css";

/**
 * Today's news on the front page: three headlines from the Times of India
 * and three from Inquilab, each under its own masthead, each opening the
 * paper. A paper that could not be read shows a button to it instead.
 */
export function PapersBox({
  toi,
  inquilab,
  words,
  toiFont,
  urduFont,
}: {
  toi: Headline[];
  inquilab: Headline[];
  words: { title: string; all: string; read: string };
  toiFont: string;
  urduFont: string;
}) {
  return (
    <div className={`${h.tile} ${h.tileWide} ${p.box}`}>
      <a className={p.head} href="/news">
        <span className={h.tileLabel}>
          <PlaceIcon name="papers" />
          {words.title}
        </span>
        <span className={h.tileGo} aria-hidden="true">
          →
        </span>
      </a>
      <div className={p.papers}>
        <section className={p.paper} lang="en" dir="ltr">
          <a className={`${p.masthead} ${toiFont}`} href={TOI_HOME} target="_blank" rel="noopener noreferrer">
            The Times of India
          </a>
          {toi.length ? (
            <ol className={p.lines}>
              {toi.map((x) => (
                <li key={x.url}>
                  <a href={x.url} target="_blank" rel="noopener noreferrer">
                    {x.title}
                  </a>
                </li>
              ))}
            </ol>
          ) : (
            <a className={p.read} href={TOI_HOME} target="_blank" rel="noopener noreferrer">
              {words.read} ↗
            </a>
          )}
        </section>
        <section className={`${p.paper} ${p.urdu}`} lang="ur" dir="rtl">
          <a className={`${p.masthead} ${p.mastUrdu} ${urduFont}`} href={INQUILAB_HOME} target="_blank" rel="noopener noreferrer">
            انقلاب
            <small dir="ltr" lang="en">
              Inquilab
            </small>
          </a>
          {inquilab.length ? (
            <ol className={`${p.lines} ${urduFont}`}>
              {inquilab.map((x) => (
                <li key={x.url}>
                  <a href={x.url} target="_blank" rel="noopener noreferrer">
                    {x.title}
                  </a>
                </li>
              ))}
            </ol>
          ) : (
            <a className={p.read} href={INQUILAB_HOME} target="_blank" rel="noopener noreferrer" lang="en" dir="ltr">
              {words.read} ↗
            </a>
          )}
        </section>
      </div>
      <a className={p.all} href="/news">
        {words.all} →
      </a>
    </div>
  );
}
