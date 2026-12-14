"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { DOCS, DOC_TOOLS, type DocTool } from "@/lib/i18n/docs";
import { HTML_LANG, RTL, type Lang } from "@/lib/lang";
import { Ic } from "./parts";
import s from "./docs.module.css";

/* Each tool's code is fetched only when it is opened; the heavy PDF code even later, when it is first used. */
const TOOLS: Record<DocTool, React.ComponentType<{ lang: Lang; go: (t: DocTool) => void }>> = {
  photos: dynamic(() => import("./tool-photos").then((m) => m.PhotosTool)),
  merge: dynamic(() => import("./tool-merge").then((m) => m.MergeTool)),
  pages: dynamic(() => import("./tool-pages").then((m) => m.PagesTool)),
  compress: dynamic(() => import("./tool-compress").then((m) => m.CompressTool)),
  form: dynamic(() => import("./tool-form").then((m) => m.FormTool)),
  images: dynamic(() => import("./tool-images").then((m) => m.ImagesTool)),
  lock: dynamic(() => import("./tool-lock").then((m) => m.LockTool)),
  send: dynamic(() => import("./tool-send").then((m) => m.SendTool)),
};

/** The tiles' own pictures, in the site's thin line. */
const PICS: Record<DocTool, React.ReactNode> = {
  // a photo becoming a page
  photos: (
    <>
      <rect x="2.5" y="6" width="10" height="8" rx="1" />
      <path d="m3.5 13 3-3 2.5 2.5 1.5-1.5 2 2" />
      <path d="M14 10h3M15.5 8.5 17 10l-1.5 1.5" />
      <path d="M18 3.5h3.5v17H13v-4" />
    </>
  ),
  // two pages joined into one
  merge: (
    <>
      <path d="M3 3.5h7v9H3zM3 14.5h7v6H3" />
      <path d="M10 8h3.5v8H10M13.5 12H16" />
      <path d="M16 5h5v14h-5z" />
    </>
  ),
  // pages in a row, one being moved
  pages: (
    <>
      <path d="M3 4h6v8H3zM3 15h6v5H3zM14 4h6v8h-6z" />
      <path d="M17 15v6M14.5 18.5 17 21l2.5-2.5" />
    </>
  ),
  // a page pressed smaller
  compress: (
    <>
      <path d="M7 6h10v13H7z" />
      <path d="M12 1.5v3M10.5 3 12 4.5 13.5 3M12 22.5v-2.5M10.5 21 12 19.5 13.5 21M2 12.5h3M3.5 11l1.5 1.5L3.5 14M22 12.5h-3M20.5 11 19 12.5l1.5 1.5" />
    </>
  ),
  // a face in a frame, and a signature line
  form: (
    <>
      <rect x="3" y="2.5" width="11" height="13" rx="1" />
      <circle cx="8.5" cy="7.5" r="2.3" />
      <path d="M5 14c.6-2 2-3 3.5-3s2.9 1 3.5 3" />
      <path d="M3 20.5c2-2.5 3-2.5 4 0s2 2.5 4-1 3.5-1 4.5.5c.8 1 2 1 5-.5" />
    </>
  ),
  // a page becoming photos
  images: (
    <>
      <path d="M3 3h8l3 3v8H3z" />
      <path d="M6 7.5h5M6 10.5h5" />
      <rect x="10.5" y="12" width="11" height="9" rx="1" />
      <path d="m11.5 20 3.5-3.5 2.5 2.5 1.5-1.5 2 2" />
    </>
  ),
  // a padlock on a page
  lock: (
    <>
      <path d="M5 2.5h9l4 4V10M5 2.5v19h6" />
      <rect x="12.5" y="15" width="9" height="6.5" rx="1" />
      <path d="M14.5 15v-2a2.5 2.5 0 0 1 5 0v2" />
    </>
  ),
  // a paper plane
  send: <path d="M21.5 2.5 10 14M21.5 2.5 14.5 21.5l-4.5-7.5-7.5-4.5Z" />,
};

export function ToolPic({ tool, size = 30 }: { tool: DocTool; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" strokeLinejoin="round" aria-hidden="true">
      {PICS[tool]}
    </svg>
  );
}

const isTool = (x: string): x is DocTool => (DOC_TOOLS as readonly string[]).includes(x);
const fromHash = () => {
  const h = typeof window === "undefined" ? "" : window.location.hash.slice(1);
  return isTool(h) ? h : null;
};

/**
 * The Document helper: eight big tiles; a tap opens that tool in their place
 * (one at a time), with All tools above it to come back. The tool's name goes
 * into the address (#compress), so the phone's own Back button closes it and
 * a link can open a tool straight away.
 */
export function DocHelper({ lang }: { lang: Lang }) {
  const t = DOCS[lang];
  const [tool, setTool] = useState<DocTool | null>(null);
  const pushed = useRef(false);
  const top = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setTool(fromHash());
    const sync = () => setTool(fromHash());
    window.addEventListener("popstate", sync);
    window.addEventListener("hashchange", sync);
    return () => {
      window.removeEventListener("popstate", sync);
      window.removeEventListener("hashchange", sync);
    };
  }, []);

  // a tool opened or closed: its top (or the tiles) in view
  useEffect(() => {
    const el = top.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.top < 0 || r.top > window.innerHeight * 0.6) el.scrollIntoView({ block: "start" });
  }, [tool]);

  const open = useCallback((id: DocTool) => {
    const url = `${window.location.pathname}${window.location.search}#${id}`;
    // from one tool to another: the same step in the phone's history
    if (fromHash()) window.history.replaceState(window.history.state, "", url);
    else {
      window.history.pushState(window.history.state, "", url);
      pushed.current = true;
    }
    setTool(id);
  }, []);

  const close = useCallback(() => {
    if (pushed.current) {
      pushed.current = false;
      window.history.back();
    } else {
      window.history.replaceState(window.history.state, "", `${window.location.pathname}${window.location.search}`);
    }
    setTool(null);
  }, []);

  const Tool = tool ? TOOLS[tool] : null;
  return (
    <div ref={top} className={s.helper} lang={HTML_LANG[lang]} dir={RTL[lang] ? "rtl" : undefined}>
      {tool && Tool ? (
        <div className={s.panel} data-tool={tool}>
          <button type="button" className={s.back} onClick={close}>
            <span className="fwd">
              <Ic.back />
            </span>
            <span>{t.back}</span>
          </button>
          <div className={s.panelHead}>
            <span className={s.panelPic}>
              <ToolPic tool={tool} size={28} />
            </span>
            <div>
              <h2 className={s.panelTitle}>{t.tools[tool].name}</h2>
              <p className={s.panelLine}>{t.tools[tool].line}</p>
            </div>
          </div>
          <Suspense
            fallback={
              <div className={s.busy} role="status">
                <span className={s.spin} aria-hidden="true" />
                <span>{t.opening}</span>
              </div>
            }
          >
            <Tool key={tool} lang={lang} go={open} />
          </Suspense>
        </div>
      ) : (
        <ul className={s.tiles}>
          {DOC_TOOLS.map((id) => (
            <li key={id}>
              <button type="button" className={s.tile} onClick={() => open(id)} data-open={id}>
                <ToolPic tool={id} />
                <b>{t.tools[id].name}</b>
                <small>{t.tools[id].line}</small>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
