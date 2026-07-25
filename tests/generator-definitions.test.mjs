import test from "node:test";
import assert from "node:assert/strict";
import { CLINICAL_SUBTYPES, PRESETS, PROTOCOL_STATUSES, QUALITY_DEFAULTS, REVIEW_MODES } from "../templates.js";

test("12種類のプリセット、品質定義、レビュー方式、臨床研究区分が定義されている", () => {
  assert.equal(PRESETS.length, 12);
  assert.equal(new Set(PRESETS.map((item) => item.id)).size, 12);
  assert.deepEqual(PRESETS.map((item) => item.number), Array.from({ length: 12 }, (_, index) => index + 1));
  assert.equal(Object.keys(QUALITY_DEFAULTS).length, 12);
  assert.equal(REVIEW_MODES.length, 3);
  assert.equal(CLINICAL_SUBTYPES.length, 4);
  assert.equal(PROTOCOL_STATUSES.length, 2);

  for (const item of PRESETS) {
    assert.equal(item.quality, QUALITY_DEFAULTS[item.id], item.id);
    assert.ok(item.quality.deliverable.length > 20, item.id);
    assert.ok(item.quality.audience.length > 5, item.id);
    assert.ok(item.quality.gates.length >= 5, item.id);
    assert.ok(item.quality.verification.length >= 3, item.id);
    assert.ok(item.quality.reviewFocus.length >= 3, item.id);
    assert.equal(typeof item.goalRecommended, "boolean", item.id);
  }
});
