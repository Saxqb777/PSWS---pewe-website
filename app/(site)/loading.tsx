import s from "@/components/site/loading.module.css";

/**
 * What shows under the page head the moment a page is tapped, while the page
 * itself is on its way: the shape of a page in soft cream, no words. The
 * gold bar along the top runs with it (components/site/nav-feel.tsx).
 */
export default function Loading() {
  return (
    <div className={s.wait} aria-busy="true" aria-live="polite">
      <div className={s.line} />
      <div className={`${s.line} ${s.short}`} />
      <div className={s.cards}>
        <div className={s.card} />
        <div className={s.card} />
        <div className={s.card} />
        <div className={s.card} />
      </div>
    </div>
  );
}
