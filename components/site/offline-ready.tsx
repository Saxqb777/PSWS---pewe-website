"use client";

import { useEffect, useState } from "react";
import type { Lang } from "@/lib/lang";

/**
 * The website on the phone: the helper that keeps the namaz times, the
 * numbers, the Quran and the bus for when there is no internet (app/sw.js),
 * and a button to put Pewe on the home screen like an app.
 */

type Prompt = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
let saved: Prompt | null = null;
const listeners = new Set<() => void>();
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    saved = e as Prompt;
    listeners.forEach((f) => f());
  });
  window.addEventListener("appinstalled", () => {
    saved = null;
    listeners.forEach((f) => f());
  });
}

/** Starts the helper once the page has loaded. Shows nothing. */
export function OfflineReady() {
  useEffect(() => {
    if (!("serviceWorker" in navigator) || window.location.pathname.startsWith("/erp")) return;
    const go = () => navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {});
    if (document.readyState === "complete") go();
    else window.addEventListener("load", go, { once: true });
  }, []);
  return null;
}

const WORDS: Record<Lang, { title: string; line: string; button: string; iphone: string; done: string }> = {
  en: {
    title: "Pewe on your phone",
    line: "It opens like an app, and the namaz times, the numbers and saved Quran surahs work with no internet.",
    button: "Install the Pewe app",
    iphone: "On an iPhone: tap Share in Safari, then Add to Home Screen.",
    done: "Pewe is on this phone.",
  },
  hn: {
    title: "Pewe aapke phone par",
    line: "App ki tarah khulta hai, aur namaz ka waqt, number aur save ki hui Quran surah bina internet ke chalti hain.",
    button: "Pewe app install kariye",
    iphone: "iPhone par: Safari mein Share dabaiye, phir Add to Home Screen.",
    done: "Pewe is phone par hai.",
  },
  hi: {
    title: "पेवे आपके फ़ोन पर",
    line: "ऐप की तरह खुलता है, और नमाज़ का वक़्त, नंबर और सेव की हुई क़ुरआन सूरह बिना इंटरनेट के चलती हैं।",
    button: "पेवे ऐप इंस्टॉल कीजिए",
    iphone: "आईफ़ोन पर: सफ़ारी में शेयर दबाइए, फिर Add to Home Screen।",
    done: "पेवे इस फ़ोन पर है।",
  },
  mr: {
    title: "पेवे तुमच्या फोनवर",
    line: "ॲपसारखे उघडते, आणि नमाजच्या वेळा, नंबर आणि सेव्ह केलेल्या कुरआन सूरा इंटरनेटशिवाय चालतात.",
    button: "पेवे ॲप इन्स्टॉल करा",
    iphone: "आयफोनवर: सफारीमध्ये शेअर दाबा, मग Add to Home Screen.",
    done: "पेवे या फोनवर आहे.",
  },
  ur: {
    title: "پیوے آپ کے فون پر",
    line: "ایپ کی طرح کھلتا ہے، اور نماز کے اوقات، نمبر اور محفوظ قرآن سورتیں بغیر انٹرنیٹ کے چلتی ہیں۔",
    button: "پیوے ایپ انسٹال کیجیے",
    iphone: "آئی فون پر: سفاری میں شیئر دبائیں، پھر Add to Home Screen۔",
    done: "پیوے اس فون پر ہے۔",
  },
  ar: {
    title: "بيوي على هاتفك",
    line: "يفتح مثل التطبيق، ومواقيت الصلاة والأرقام وسور القرآن المحفوظة تعمل دون إنترنت.",
    button: "ثبّت تطبيق بيوي",
    iphone: "على iPhone: اضغط مشاركة في Safari، ثم Add to Home Screen.",
    done: "بيوي على هذا الهاتف.",
  },
};

/** "Install the Pewe app": Android and computers get the button; an iPhone is told the two taps. */
export function InstallPewe({ lang, className }: { lang: Lang; className?: string }) {
  const w = WORDS[lang];
  const [way, setWay] = useState<"button" | "iphone" | "done" | null>(null);
  useEffect(() => {
    const check = () => {
      const home =
        window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
      const iphone = /iphone|ipad|ipod/i.test(navigator.userAgent) && !/crios|fxios/i.test(navigator.userAgent);
      setWay(home ? "done" : saved ? "button" : iphone ? "iphone" : null);
    };
    check();
    listeners.add(check);
    return () => {
      listeners.delete(check);
    };
  }, []);
  if (!way) return null;
  return (
    <aside className={className} aria-label={w.title}>
      {/* eslint-disable-next-line @next/next/no-img-element -- the app's own small icon */}
      <img src="/images/psws-seal.jpg" alt="" width={52} height={52} />
      <div>
        <b>{w.title}</b>
        <p>{way === "done" ? w.done : w.line}</p>
        {way === "button" && (
          <button
            type="button"
            onClick={async () => {
              if (!saved) return;
              await saved.prompt();
              await saved.userChoice.catch(() => null);
              saved = null;
              listeners.forEach((f) => f());
            }}
          >
            {w.button}
          </button>
        )}
        {way === "iphone" && <p>{w.iphone}</p>}
      </div>
    </aside>
  );
}
