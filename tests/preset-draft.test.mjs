import test from "node:test";
import assert from "node:assert/strict";
import {
  createPresetDefaultDraft,
  deriveGoalObjective,
  GOAL_OBJECTIVE_MODE,
  markGoalObjectiveManual,
  resetGoalDraft,
  resetQualityDraft,
  updateAutoGoalObjective,
} from "../preset-draft.js";
import { preset } from "../test-support/project-fixtures.mjs";

test("Goal目標は初期状態で主成果物から自動導出され、複数回の入力へ追随する", () => {
  let draft = createPresetDefaultDraft(preset("software"));
  assert.equal(draft.goalObjectiveMode, GOAL_OBJECTIVE_MODE.AUTO);
  draft = updateAutoGoalObjective(draft, "A");
  draft = updateAutoGoalObjective(draft, "AB");
  draft = updateAutoGoalObjective(draft, "ABC");
  assert.equal(draft.goalObjective, deriveGoalObjective("ABC"));
});

test("Goal目標を直接編集すると主成果物変更とquality resetで上書きしない", () => {
  let draft = createPresetDefaultDraft(preset("software"));
  draft = markGoalObjectiveManual(draft, "手動で定義したGoal目標");
  draft = updateAutoGoalObjective(draft, "変更後の主成果物");
  assert.equal(draft.goalObjective, "手動で定義したGoal目標");
  draft = resetQualityDraft(draft, preset("software"));
  assert.equal(draft.goalObjective, "手動で定義したGoal目標");
  assert.equal(draft.goalObjectiveMode, GOAL_OBJECTIVE_MODE.MANUAL);
});

test("Goal resetは現在の主成果物から再導出して自動状態へ戻す", () => {
  let draft = createPresetDefaultDraft(preset("software"));
  draft = markGoalObjectiveManual({ ...draft, deliverable: "現在の成果物" }, "手動目標");
  draft = resetGoalDraft(draft, preset("software"));
  assert.equal(draft.goalObjective, deriveGoalObjective("現在の成果物"));
  assert.equal(draft.goalObjectiveMode, GOAL_OBJECTIVE_MODE.AUTO);
  assert.equal(draft.goalBoundaries, createPresetDefaultDraft(preset("software")).goalBoundaries);
});

test("preset別Mapへ保存すれば値と自動・手動状態を切替後も保持できる", () => {
  const drafts = new Map();
  const software = markGoalObjectiveManual(createPresetDefaultDraft(preset("software")), "software手動目標");
  const writing = updateAutoGoalObjective(createPresetDefaultDraft(preset("writing")), "writing成果物");
  drafts.set("software", software);
  drafts.set("writing", writing);
  assert.equal(drafts.get("software").goalObjectiveMode, GOAL_OBJECTIVE_MODE.MANUAL);
  assert.equal(drafts.get("software").goalObjective, "software手動目標");
  assert.equal(drafts.get("writing").goalObjectiveMode, GOAL_OBJECTIVE_MODE.AUTO);
  assert.equal(drafts.get("writing").goalObjective, deriveGoalObjective("writing成果物"));
});
