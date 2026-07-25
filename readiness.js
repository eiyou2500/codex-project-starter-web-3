import { containsPlaceholder, parseListInput } from "./project-config.js";

export function readinessChecks(rawConfig = {}) {
  const projectName = String(rawConfig.name || "");
  const description = String(rawConfig.description || "");
  const deliverable = String(rawConfig.deliverable || "");
  const audience = String(rawConfig.audience || "");
  const qualityGates = String(rawConfig.qualityGates || "");
  const qualityVerification = String(rawConfig.qualityVerification || "");
  const reviewFocus = String(rawConfig.reviewFocus || "");
  const goalObjective = String(rawConfig.goalObjective || "");
  const goalBoundaries = String(rawConfig.goalBoundaries || "");
  const gates = parseListInput(qualityGates);
  const verification = parseListInput(qualityVerification);
  const boundaries = parseListInput(goalBoundaries);

  return [
    {
      label: "プロジェクト名が仮の名称ではない",
      ok: projectName.trim().length >= 3 && projectName.trim() !== "新しいプロジェクト",
    },
    {
      label: "背景・目的が具体的である",
      ok: description.trim().length >= 20 && !containsPlaceholder(description),
    },
    {
      label: "主成果物と想定利用者が定義されている",
      ok: deliverable.trim().length >= 12
        && audience.trim().length >= 6
        && !containsPlaceholder(`${deliverable} ${audience}`),
    },
    {
      label: "判定可能な品質ゲートが3件以上ある",
      ok: gates.length >= 3 && gates.length <= 12 && !containsPlaceholder(qualityGates),
    },
    {
      label: "具体的な検証方法が2件以上ある",
      ok: verification.length >= 2 && !containsPlaceholder(qualityVerification),
    },
    {
      label: "独立レビュー方式と重点が定義されている",
      ok: Boolean(rawConfig.reviewMode) && parseListInput(reviewFocus).length >= 2,
    },
    {
      label: "Goalの目標と停止条件が定義されている",
      ok: !rawConfig.includeGoalMode || (
        goalObjective.trim().length >= 15
        && boundaries.length >= 2
        && !containsPlaceholder(`${goalObjective} ${goalBoundaries}`)
      ),
    },
  ];
}

export function isReadyToStart(rawConfig = {}) {
  return readinessChecks(rawConfig).every((item) => item.ok);
}
