import { listToTextarea } from "./project-config.js";

/**
 * @typedef {object} PresetDraft
 * @property {string} deliverable
 * @property {string} audience
 * @property {string} qualityGates
 * @property {string} qualityVerification
 * @property {string} reviewFocus
 * @property {string} reviewMode
 * @property {string} goalObjective
 * @property {string} goalBoundaries
 * @property {"auto"|"manual"} goalObjectiveMode
 */

export const GOAL_OBJECTIVE_MODE = Object.freeze({
  AUTO: "auto",
  MANUAL: "manual",
});

export function deriveGoalObjective(deliverable) {
  return `「${String(deliverable || "").trim()}」を、QUALITY_GATES.mdの必須ゲートと独立レビューに合格する状態まで改善する。`;
}

/** @returns {PresetDraft} */
export function createPresetDefaultDraft(preset) {
  return {
    deliverable: preset.quality.deliverable,
    audience: preset.quality.audience,
    qualityGates: listToTextarea(preset.quality.gates),
    qualityVerification: listToTextarea(preset.quality.verification),
    reviewFocus: listToTextarea(preset.quality.reviewFocus),
    reviewMode: "separate-codex-human",
    goalObjective: deriveGoalObjective(preset.quality.deliverable),
    goalBoundaries: listToTextarea(preset.goal.pauseConditions),
    goalObjectiveMode: GOAL_OBJECTIVE_MODE.AUTO,
  };
}

export function updateAutoGoalObjective(draft, deliverable = draft.deliverable) {
  const next = { ...draft, deliverable };
  if (draft.goalObjectiveMode === GOAL_OBJECTIVE_MODE.AUTO) {
    next.goalObjective = deriveGoalObjective(deliverable);
  }
  return next;
}

export function markGoalObjectiveManual(draft, goalObjective) {
  return {
    ...draft,
    goalObjective,
    goalObjectiveMode: GOAL_OBJECTIVE_MODE.MANUAL,
  };
}

export function resetQualityDraft(draft, preset) {
  const defaults = createPresetDefaultDraft(preset);
  const reset = {
    ...draft,
    deliverable: defaults.deliverable,
    audience: defaults.audience,
    qualityGates: defaults.qualityGates,
    qualityVerification: defaults.qualityVerification,
    reviewFocus: defaults.reviewFocus,
    reviewMode: defaults.reviewMode,
  };
  return draft.goalObjectiveMode === GOAL_OBJECTIVE_MODE.AUTO
    ? updateAutoGoalObjective(reset, defaults.deliverable)
    : reset;
}

export function resetGoalDraft(draft, preset) {
  const defaults = createPresetDefaultDraft(preset);
  return {
    ...draft,
    goalObjective: deriveGoalObjective(draft.deliverable || defaults.deliverable),
    goalBoundaries: defaults.goalBoundaries,
    goalObjectiveMode: GOAL_OBJECTIVE_MODE.AUTO,
  };
}
