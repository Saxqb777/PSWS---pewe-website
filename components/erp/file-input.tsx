"use client";

import { useRef, useState } from "react";
import styles from "./erp.module.css";
import { useFieldError } from "./form";

/**
 * A paper from the phone: a photo, which is made small before it is sent,
 * or a PDF, which goes as it is. The words come from the page, so the box
 * reads in the page's language.
 */
export function FileInput({
  name,
  label,
  hint,
  words,
  onPicked,
  photosOnly = false,
}: {
  name: string;
  label: string;
  hint: string;
  words: { add: string; another: string; remove: string; readying: string; bad: string; big: string };
  onPicked?: (file: File | null) => void;
  /** only a photo, no PDF: the extra photos of a business */
  photosOnly?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const serverProblem = useFieldError(name);
  const [preview, setPreview] = useState<{ url: string | null; name: string } | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const clear = () => {
    if (input.current) input.current.value = "";
    if (preview?.url) URL.revokeObjectURL(preview.url);
    setPreview(null);
    onPicked?.(null);
  };

  return (
    <div className={styles.field}>
      <span className={styles.label}>
        {label}
        <span className={styles.hint}>{hint}</span>
      </span>
      {preview && (
        <span className={styles.picPreview}>
          {preview.url ? (
            // eslint-disable-next-line @next/next/no-img-element -- a picture on this phone, not yet sent
            <img src={preview.url} alt="" />
          ) : (
            <span style={{ display: "inline-block", padding: "10px 12px", border: "1px solid currentColor", borderRadius: 4, fontSize: 14 }}>
              PDF · {preview.name}
            </span>
          )}
          <button type="button" className={styles.textBtn} onClick={clear}>
            {words.remove}
          </button>
        </span>
      )}
      <label className={styles.picPick} aria-busy={busy}>
        <input
          ref={input}
          name={name}
          type="file"
          accept={photosOnly ? "image/*" : "image/*,application/pdf"}
          onChange={async (e) => {
            const file = e.target.files?.[0];
            setProblem(null);
            if (!file) return clear();
            const isPdf = file.type === "application/pdf" || /\.pdf$/i.test(file.name);
            if (!isPdf && !file.type.startsWith("image/")) {
              setProblem(words.bad);
              return clear();
            }
            // a photo is made small first; a PDF goes as it is
            if (file.size > (isPdf ? MOST_SENT : 40 * 1024 * 1024)) {
              setProblem(words.big);
              return clear();
            }
            setBusy(true);
            const ready = isPdf ? file : await shrink(file).catch(() => file);
            if (ready.size > MOST_SENT) {
              setBusy(false);
              setProblem(words.big);
              return clear();
            }
            if (input.current && ready !== file) {
              const box = new DataTransfer();
              box.items.add(ready);
              input.current.files = box.files;
            }
            if (preview?.url) URL.revokeObjectURL(preview.url);
            setPreview({ url: isPdf ? null : URL.createObjectURL(ready), name: file.name });
            setBusy(false);
            onPicked?.(ready);
          }}
        />
        <span>{busy ? words.readying : preview ? words.another : words.add}</span>
      </label>
      {(problem ?? serverProblem) && <span className={styles.err}>{problem ?? serverProblem}</span>}
    </div>
  );
}

/** The most one file can be: the website carries about 4 MB with a form, all files together. */
export const MOST_SENT = 3 * 1024 * 1024;

/**
 * At most 1600 pixels on the long side, as a JPEG: a photo of a letter stays readable and goes quickly.
 * Every photo is drawn again, the right way up, which leaves behind what the phone hid in the file
 * (where it was taken, the phone, the time). Only a small PNG, a screenshot, goes as it is so its
 * writing stays sharp; the server takes anything hidden out of that (lib/picture-clean).
 */
async function shrink(file: File): Promise<File> {
  // "from-image" turns a sideways photo upright. Phones older than Chrome 112, iOS 16 and Firefox 111
  // refuse that word with an error, so there ask again without it: the photo still shrinks and is
  // still drawn again, as it was before (those draw it the way the file stores it).
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" }).catch(() => createImageBitmap(file));
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  if (scale === 1 && file.size < 600_000 && file.type === "image/png") {
    bitmap.close();
    return file;
  }
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    bitmap.close();
    return file;
  }
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", 0.82));
  return blob ? new File([blob], "picture.jpg", { type: "image/jpeg" }) : file;
}
