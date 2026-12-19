"use client";

import { useEffect } from "react";
import { WORDS, type OfficeLang } from "./office-words";

const KEY = "psws-office-view";
const COL: Record<Exclude<OfficeLang, "en">, number> = { hn: 0, hi: 1, mr: 2 };
const ATTRS = ["aria-label", "placeholder", "title"] as const;
const SKIP = "script,style,textarea,input,select option,[translate='no'],[contenteditable='true']";

export const LANG_EVENT = "psws-office-lang";

export function readOfficeLang(): OfficeLang {
  try {
    const l = JSON.parse(localStorage.getItem(KEY) || "{}").lang;
    return l === "hn" || l === "hi" || l === "mr" ? l : "en";
  } catch {
    return "en";
  }
}

/**
 * Puts the office's labels in the chosen language. Only a label that is
 * whole and known is changed; anything typed, any name or amount, stays.
 * The page is drawn in English and changed here, so each page keeps
 * working the same in every language.
 */
export function OfficeLang() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>("[data-office]");
    if (!root) return;
    const textOrig = new Map<Text, string>();
    const attrOrig = new Map<Element, Record<string, string>>();
    let lang: OfficeLang = readOfficeLang();

    const say = (en: string): string | null => {
      if (lang === "en") return null;
      const w = WORDS[en];
      return w ? w[COL[lang]] : null;
    };
    const skipped = (el: Element | null) => !el || !!el.closest(SKIP);

    const doText = (t: Text) => {
      if (skipped(t.parentElement)) return;
      const now = t.nodeValue ?? "";
      const had = textOrig.get(t);
      // React wrote new English into it: that is the one to translate
      const en = had !== undefined && now === (say(had) ?? had) ? had : now;
      const core = en.trim();
      if (!core) return;
      const out = say(core);
      if (out === null) {
        if (had !== undefined && now !== had && lang === "en") t.nodeValue = had;
        if (lang === "en") textOrig.delete(t);
        return;
      }
      textOrig.set(t, en);
      const next = en.replace(core, out);
      if (now !== next) t.nodeValue = next;
    };
    const doAttrs = (el: Element) => {
      if (skipped(el) && !(el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement)) return;
      for (const a of ATTRS) {
        const v = el.getAttribute(a);
        if (v === null) continue;
        const saved = attrOrig.get(el) ?? {};
        const en = saved[a] !== undefined && v === (say(saved[a]) ?? saved[a]) ? saved[a] : v;
        const out = say(en.trim());
        if (out === null) {
          if (lang === "en" && saved[a] !== undefined) el.setAttribute(a, saved[a]);
          continue;
        }
        saved[a] = en;
        attrOrig.set(el, saved);
        if (v !== out) el.setAttribute(a, out);
      }
    };
    const walk = (n: Node) => {
      if (n.nodeType === Node.TEXT_NODE) return doText(n as Text);
      if (n.nodeType !== Node.ELEMENT_NODE) return;
      const el = n as Element;
      doAttrs(el);
      const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
      for (let c = tw.nextNode(); c; c = tw.nextNode()) {
        if (c.nodeType === Node.TEXT_NODE) doText(c as Text);
        else doAttrs(c as Element);
      }
    };
    const all = () => {
      if (lang === "en") {
        textOrig.forEach((en, t) => {
          if (t.isConnected) t.nodeValue = en;
        });
        textOrig.clear();
        attrOrig.forEach((saved, el) => Object.entries(saved).forEach(([a, v]) => el.setAttribute(a, v)));
        attrOrig.clear();
      } else walk(root);
      root.setAttribute("data-lang", lang);
    };

    const mo = new MutationObserver((list) => {
      if (lang === "en") return;
      for (const m of list) {
        if (m.type === "characterData") doText(m.target as Text);
        else if (m.type === "attributes") doAttrs(m.target as Element);
        else m.addedNodes.forEach(walk);
      }
    });
    mo.observe(root, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: [...ATTRS] });
    const onLang = () => {
      lang = readOfficeLang();
      all();
    };
    window.addEventListener(LANG_EVENT, onLang);
    all();
    return () => {
      mo.disconnect();
      window.removeEventListener(LANG_EVENT, onLang);
    };
  }, []);
  return null;
}
