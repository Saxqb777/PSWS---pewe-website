"use client";

import { useEffect, useState } from "react";
import { LANG_COOKIE, isLang, type Lang } from "@/lib/lang";
import { LostPage } from "@/components/site/lost-page";

/** A page that failed to open: Pewe's own page, with Try again. */
export default function PageError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const [lang, setLang] = useState<Lang>("en");
  useEffect(() => {
    const kept = document.cookie.match(new RegExp(`(?:^|; )${LANG_COOKIE}=([^;]+)`))?.[1];
    if (isLang(kept)) setLang(kept);
  }, []);
  return <LostPage lang={lang} broken onAgain={reset} />;
}
