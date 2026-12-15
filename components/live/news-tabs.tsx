"use client";

import { Go } from "@/components/site/go";
import { useState } from "react";
import s from "./sections.module.css";

export interface NewsTab {
  id: string;
  name: string;
  items: { title: string; url: string }[];
  more: string;
  urdu?: boolean;
}

/** The news in four tabs: Guhagar's own, the Times of India, Kokan Katta and Inquilab, each line opening the story. */
export function NewsTabs({ tabs, label }: { tabs: NewsTab[]; label: string }) {
  const [on, setOn] = useState(tabs[0]?.id ?? "");
  const tab = tabs.find((t) => t.id === on) ?? tabs[0];
  if (!tab) return null;
  return (
    <div>
      <div className={s.tabs} role="tablist" aria-label={label}>
        {tabs.map((t) => (
          <button key={t.id} type="button" role="tab" id={`nt-${t.id}`} aria-selected={t.id === tab.id} aria-controls="nt-panel" className={s.tab} onClick={() => setOn(t.id)}>
            {t.name}
          </button>
        ))}
      </div>
      <div id="nt-panel" role="tabpanel" aria-labelledby={`nt-${tab.id}`}>
        <ul className={s.heads}>
          {tab.items.slice(0, 4).map((x) => (
            <li key={x.url + x.title}>
              <a href={x.url} target={x.url.startsWith("/") ? undefined : "_blank"} rel={x.url.startsWith("/") ? undefined : "noopener noreferrer"} className={tab.urdu ? s.urduHead : undefined} lang={tab.urdu ? "ur" : undefined} dir={tab.urdu ? "rtl" : undefined}>
                {x.title}
              </a>
            </li>
          ))}
        </ul>
        <Go className={s.more} href={tab.more}>
          {tab.name} <span aria-hidden="true">→</span>
        </Go>
      </div>
    </div>
  );
}
