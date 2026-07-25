import test from "node:test";
import assert from "node:assert/strict";
import { isReadyToStart, readinessChecks } from "../readiness.js";

const validRawConfig = {
  name: "検証プロジェクト",
  description: "明確な背景と目的を含み、利用者が何を達成するかを具体的に説明したプロジェクトです。",
  deliverable: "主要利用者が実務で使用できる検証済みの完成成果物",
  audience: "主要利用者と最終承認者",
  qualityGates: "- 必須条件A\n- 必須条件B\n- 必須条件C",
  qualityVerification: "- 自動試験を実行する\n- 人間が成果物を確認する",
  reviewFocus: "- 重大な欠落\n- 回帰と境界値",
  reviewMode: "separate-codex-human",
  includeGoalMode: true,
  goalObjective: "成果物を品質ゲートと独立レビューに合格する状態まで改善する。",
  goalBoundaries: "- 仕様が曖昧な場合\n- 権限が必要な場合",
};

test("raw入力がすべて具体的なら開始可能になる", () => {
  assert.equal(isReadyToStart(validRawConfig), true);
  assert.equal(readinessChecks(validRawConfig).length, 7);
});

test("normalized fallback相当の既定値をraw未入力へ勝手に適用しない", () => {
  const checks = readinessChecks({ includeGoalMode: false });
  assert.equal(checks.every((item) => item.ok), false);
  assert.equal(checks[0].ok, false);
  assert.equal(checks[1].ok, false);
  assert.equal(checks[2].ok, false);
});

test("GoalオフではGoal項目を必須にせず、Goalオンでは目標と停止条件を要求する", () => {
  const withoutGoalText = { ...validRawConfig, goalObjective: "", goalBoundaries: "" };
  assert.equal(isReadyToStart({ ...withoutGoalText, includeGoalMode: false }), true);
  assert.equal(isReadyToStart({ ...withoutGoalText, includeGoalMode: true }), false);
});

test("品質ゲートは3件以上12件以下、検証は2件以上を要求する", () => {
  assert.equal(isReadyToStart({ ...validRawConfig, qualityGates: "- A\n- B" }), false);
  assert.equal(
    isReadyToStart({
      ...validRawConfig,
      qualityGates: Array.from({ length: 13 }, (_, index) => `- Gate ${index + 1}`).join("\n"),
    }),
    false,
  );
  assert.equal(isReadyToStart({ ...validRawConfig, qualityVerification: "- 一つだけ" }), false);
});

test("仮名とplaceholderを準備完了として扱わない", () => {
  assert.equal(isReadyToStart({ ...validRawConfig, name: "新しいプロジェクト" }), false);
  assert.equal(isReadyToStart({ ...validRawConfig, description: "TODOを記入してください。十分長い仮文です。" }), false);
});
