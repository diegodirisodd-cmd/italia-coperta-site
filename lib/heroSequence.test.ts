import { test } from "node:test";
import assert from "node:assert/strict";
import { frameForProgress, loadOrder, nearestLoaded, coverRect, frameUrl, decodeWindow, reducedFrames, canvasBacking } from "./heroSequence.ts";

test("frameForProgress agli estremi e con clamp", () => {
  assert.equal(frameForProgress(0, 150), 1);
  assert.equal(frameForProgress(1, 150), 150);
  assert.equal(frameForProgress(0.5, 150), 75);
  assert.equal(frameForProgress(-0.2, 150), 1);
  assert.equal(frameForProgress(1.7, 150), 150);
  assert.equal(frameForProgress(Number.NaN, 150), 1);
});

test("loadOrder: prima un fotogramma ogni 8, poi tutti, senza duplicati", () => {
  const o = loadOrder(150);
  assert.deepEqual(o.slice(0, 3), [1, 9, 17]);
  assert.equal(o.length, 150);
  assert.equal(new Set(o).size, 150);
  assert.ok(o.includes(150));
});

test("nearestLoaded: mai vuoto se qualcosa è caricato", () => {
  assert.equal(nearestLoaded(50, new Set([1, 49, 57])), 49);
  assert.equal(nearestLoaded(53, new Set([49, 57])), 49);
  assert.equal(nearestLoaded(57, new Set([49, 57])), 57);
  assert.equal(nearestLoaded(10, new Set()), null);
});

test("coverRect ritaglia centrato per schermi più stretti o più larghi", () => {
  assert.deepEqual(coverRect(1920, 1080, 1080, 1080), { sx: 420, sy: 0, sw: 1080, sh: 1080 });
  assert.deepEqual(coverRect(1920, 1080, 1920, 1080), { sx: 0, sy: 0, sw: 1920, sh: 1080 });
  assert.deepEqual(coverRect(1080, 1440, 1080, 720), { sx: 0, sy: 360, sw: 1080, sh: 720 });
});

test("frameUrl a 4 cifre", () => {
  assert.equal(frameUrl("mobile", 7), "/sequenze/hero/mobile/0007.webp");
  assert.equal(frameUrl("desktop", 150), "/sequenze/hero/desktop/0150.webp");
});

test("decodeWindow: vicini per primi, solo i disponibili, verso dello scroll", () => {
  const all = new Set(Array.from({ length: 150 }, (_, k) => k + 1));
  assert.deepEqual(decodeWindow(10, 2, all, 1), [10, 11, 9, 12, 8]);
  assert.deepEqual(decodeWindow(10, 2, all, -1), [10, 9, 11, 8, 12]);
  assert.deepEqual(decodeWindow(1, 2, all), [1, 2, 3]);
  assert.deepEqual(decodeWindow(50, 3, new Set([48, 53, 60])), [48, 53]);
});

test("reducedFrames: uno ogni step, ultimo incluso", () => {
  const r = reducedFrames(150, 3);
  assert.deepEqual(r.slice(0, 3), [1, 4, 7]);
  assert.equal(r[r.length - 1], 150);
  assert.equal(r.length, 51);
});

test("canvasBacking: mai oltre i pixel della sorgente", () => {
  // 1440x900 a DPR 2 su 1920x1080: cover = max(0.75, 0.833) css/px -> al massimo 1.2x
  assert.deepEqual(canvasBacking(1440, 900, 2, 1920, 1080), { w: 1728, h: 1080 });
  assert.deepEqual(canvasBacking(1440, 900, 1, 1920, 1080), { w: 1440, h: 900 });
  // iPhone 390x844 a DPR 3 su 1080x1440: cover = max(390/1080, 844/1440)=0.586 -> max 1.706x
  const b = canvasBacking(390, 844, 3, 1080, 1440);
  assert.ok(b.h <= 1440 + 1 && b.w <= 1080);
});

test("frameUrl con formato", () => {
  assert.equal(frameUrl("desktop", 3, "avif"), "/sequenze/hero/desktop/0003.avif");
});
