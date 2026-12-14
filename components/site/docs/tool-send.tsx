"use client";

import { useState } from "react";
import { DOCS } from "@/lib/i18n/docs";
import type { Lang } from "@/lib/lang";
import { isImage } from "@/lib/docs/files";
import { Note, Picker, ResultCard, useUrls } from "./parts";

/** Any file from the phone, straight to WhatsApp, Gmail or Downloads. */
export function SendTool({ lang }: { lang: Lang }) {
  const t = DOCS[lang];
  const urls = useUrls();
  const [file, setFile] = useState<{ f: File; preview?: string } | null>(null);
  return (
    <div>
      {file ? (
        <ResultCard
          key={`${file.f.name}${file.f.size}`}
          t={t}
          file={file.f}
          preview={file.preview}
          lines={<Note>{t.sendTool.limits}</Note>}
          onAgain={() => {
            urls.drop(file.preview);
            setFile(null);
          }}
          againLabel={t.pickAny}
        />
      ) : (
        <>
          <Note>{t.sendTool.tip}</Note>
          <Picker onFiles={(f) => setFile({ f: f[0], preview: isImage(f[0]) ? urls.make(f[0]) : undefined })} pick="any">
            {t.pickAny}
          </Picker>
        </>
      )}
    </div>
  );
}
