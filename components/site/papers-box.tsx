import { Go } from "@/components/site/go";
import { INQUILAB_HOME, KOKAN_HOME, TOI_HOME, type Headline } from "@/lib/erp/papers";
import h from "./home.module.css";
import { PlaceIcon } from "./place-icon";
import p from "./papers.module.css";

/**
 * Today's news on the front page: three headlines each from the Times of
 * India, Kokan Katta News (the Konkan, in Marathi) and Inquilab, each under its own masthead, each opening the
 * paper. A paper that could not be read shows a button to it instead.
 */
export function PapersBox({
  toi,
  inquilab,
  kokan,
  words,
  toiFont,
  urduFont,
}: {
  toi: Headline[];
  inquilab: Headline[];
  kokan: Headline[];
  words: { title: string; all: string; read: string };
  toiFont: string;
  urduFont: string;
}) {
  return (
    <div className={`${h.tile} ${h.tileWide} ${p.box}`}>
      <Go className={p.head} href="/news">
        <span className={h.tileLabel}>
          <PlaceIcon name="papers" />
          {words.title}
        </span>
        <span className={h.tileGo} aria-hidden="true">
          →
        </span>
      </Go>
      {/* on a phone, one paper at a time: three tabs, no script needed */}
      <div className={p.tabs} role="radiogroup" aria-label={words.title}>
        <label>
          <input type="radio" name="pewe-paper" value="toi" defaultChecked />
          <span lang="en">Times of India</span>
        </label>
        <label>
          <input type="radio" name="pewe-paper" value="kokan" />
          <span lang="mr">कोकण कट्टा</span>
        </label>
        <label>
          <input type="radio" name="pewe-paper" value="inquilab" />
          <span lang="ur">انقلاب</span>
        </label>
      </div>
      <div className={p.papers}>
        <section className={`${p.paper} ${p.toi}`} lang="en" dir="ltr">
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
        <section className={`${p.paper} ${p.marathi} ${p.kokan}`} lang="mr" dir="ltr">
          <a className={`${p.masthead} ${p.mastMarathi}`} href={KOKAN_HOME} target="_blank" rel="noopener noreferrer">
            कोकण कट्टा
            <small lang="en">Kokan Katta News</small>
          </a>
          {kokan.length ? (
            <ol className={p.lines}>
              {kokan.map((x) => (
                <li key={x.url}>
                  <a href={x.url} target="_blank" rel="noopener noreferrer">
                    {x.title}
                  </a>
                </li>
              ))}
            </ol>
          ) : (
            <a className={p.read} href={KOKAN_HOME} target="_blank" rel="noopener noreferrer" lang="en">
              {words.read} ↗
            </a>
          )}
        </section>
        <section className={`${p.paper} ${p.urdu} ${p.inquilab}`} lang="ur" dir="rtl">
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
      <Go className={p.all} href="/news">
        {words.all} →
      </Go>
    </div>
  );
}
