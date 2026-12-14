/**
 * The PDF reader's worker: the heavy part of reading a PDF runs here, away
 * from the page, so taps and scrolling stay smooth. Loaded only by
 * lib/docs/render.ts, the first time a tool draws a page.
 */
import "pdfjs-dist/legacy/build/pdf.worker.mjs";
