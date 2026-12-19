"use client";

import { useEffect } from "react";
import { WORDS, type OfficeLang } from "./office-words";
import { EN, HINGLISH_TAIL } from "./office-words-en";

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

    // English: the Hinglish labels in English. Other languages: the word
    // list, and a Hinglish label is looked up by its English.
    const say = (src: string): string | null => {
      if (lang === "en") {
        if (src in EN) return EN[src];
        return HINGLISH_TAIL.test(src) ? src.replace(HINGLISH_TAIL, "") : null;
      }
      if (lang !== "hn" && EN[src] === "") return "";
      const w = WORDS[src] ?? (EN[src] ? WORDS[EN[src]] : undefined);
      return w ? w[COL[lang]] : null;
    };
    // a Hinglish helper line with nothing left in English is hidden
    const hide = (t: Text, on: boolean) => {
      const el = t.parentElement;
      if (!el) return;
      if (on && (el.textContent ?? "").trim() === "") el.setAttribute("data-lang-hide", "");
      else el.removeAttribute("data-lang-hide");
    };
    // the whole text in the chosen language, spaces around it kept
    const tr = (s: string): string | null => {
      const core = s.trim();
      const out = core ? say(core) : null;
      return out === null ? null : out === "" ? "" : s.replace(core, out);
    };
    const skipped = (el: Element | null) => !el || !!el.closest(SKIP);

    const doText = (t: Text) => {
      if (skipped(t.parentElement)) return;
      const now = t.nodeValue ?? "";
      const had = textOrig.get(t);
      // React wrote new English into it: that is the one to translate
      const en = had !== undefined && now === (tr(had) ?? had) ? had : now;
      const core = en.trim();
      if (!core) return;
      const out = say(core);
      if (out === null) {
        if (had !== undefined) {
          textOrig.delete(t);
          hide(t, false);
        }
        return;
      }
      textOrig.set(t, en);
      const next = out === "" ? "" : en.replace(core, out);
      if (now !== next) t.nodeValue = next;
      hide(t, out === "");
    };
    const doAttrs = (el: Element) => {
      if (skipped(el) && !(el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement)) return;
      for (const a of ATTRS) {
        const v = el.getAttribute(a);
        if (v === null) continue;
        const saved = attrOrig.get(el) ?? {};
        const en = saved[a] !== undefined && v === (tr(saved[a]) ?? saved[a]) ? saved[a] : v;
        const out = say(en.trim());
        if (out === null || out === "") {
          if (saved[a] !== undefined && v !== saved[a]) el.setAttribute(a, saved[a]);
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
      // put every label back as drawn, then into the chosen language
      textOrig.forEach((src, t) => {
        if (t.isConnected) {
          t.nodeValue = src;
          hide(t, false);
        }
      });
      textOrig.clear();
      attrOrig.forEach((saved, el) => Object.entries(saved).forEach(([a, v]) => el.setAttribute(a, v)));
      attrOrig.clear();
      walk(root);
      root.setAttribute("data-lang", lang);
    };

    const mo = new MutationObserver((list) => {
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
