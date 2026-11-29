import test from "node:test";
import assert from "node:assert/strict";
import { normalizeBasmaAddress } from "./address-domain.js";
test("normalizes required Basma City address fields and optional details", () => {
  assert.deepEqual(normalizeBasmaAddress({ building: "  12  ", block: "  B-4 ", apartment: "  3 ", details: " قرب المدرسة " }), { label: "", building: "12", apartment: "3", block: "B-4", details: "قرب المدرسة" });
});
test("requires building and block identifiers", () => {
  assert.throws(() => normalizeBasmaAddress({ block: "B-4" }), /رقم الدار أو البناية مطلوب/);
  assert.throws(() => normalizeBasmaAddress({ building: "12" }), /المربع مطلوب/);
});
test("validates optional map coordinates", () => {
  assert.deepEqual(normalizeBasmaAddress({ building: "12", block: "B-4", coordinates: { latitude: 33.2, longitude: 44.4 } }).coordinates, { latitude: 33.2, longitude: 44.4 });
  assert.throws(() => normalizeBasmaAddress({ building: "12", block: "B-4", coordinates: { latitude: 100, longitude: 44 } }), /إحداثيات الموقع غير صالحة/);
});
test("rejects oversized or non-text address values", () => {
  assert.throws(() => normalizeBasmaAddress({ building: "12", block: "B-4", details: "x".repeat(301) }));
  assert.throws(() => normalizeBasmaAddress({ building: 12, block: "B-4" }));
});
