// node --experimental-strip-types --test scripts/test/janaza-time.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { janazaTime } from "../../lib/janaza-time.ts";

test("the usual Hindi and Urdu wording keeps its time", () => {
  assert.deepEqual(janazaTime("जनाज़ा ज़ुहर के बाद निकलेगा"), { after: "Zuhr", clock: null });
  assert.deepEqual(janazaTime("جنازہ بعد نماز ظہر نکلے گا"), { after: "Zuhr", clock: null });
});

test("another day named: no time is said", () => {
  assert.deepEqual(janazaTime("जनाज़ा कल ज़ुहर के बाद"), { after: null, clock: null });
  assert.deepEqual(janazaTime("جنازہ کل بعد نماز عصر"), { after: null, clock: null });
  assert.deepEqual(janazaTime("Janaza tomorrow after Asr"), { after: null, clock: null });
  assert.deepEqual(janazaTime("Janaza kal Isha ke baad"), { after: null, clock: null });
});

test("English, Marathi and clock times", () => {
  assert.deepEqual(janazaTime("Janaza after Isha today"), { after: "Isha", clock: null });
  assert.deepEqual(janazaTime("जनाजा जोहरनंतर"), { after: "Zuhr", clock: null });
  assert.deepEqual(janazaTime("Janaza at 4:30 pm"), { after: null, clock: "4:30 pm" });
  assert.deepEqual(janazaTime("Janaza 16:30"), { after: null, clock: "4:30 pm" });
});
