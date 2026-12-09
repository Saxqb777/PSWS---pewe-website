/**
 * A promise's answer if it comes within `ms`, else the fallback: one slow
 * outside site (a price page that does not answer) never holds a page up.
 * The slow call carries on in the background and is simply not waited for.
 */
export function inTime<T>(p: Promise<T>, ms: number, none: T): Promise<T> {
  return new Promise((resolve) => {
    const t = setTimeout(() => resolve(none), ms);
    p.then(
      (v) => {
        clearTimeout(t);
        resolve(v);
      },
      () => {
        clearTimeout(t);
        resolve(none);
      },
    );
  });
}
