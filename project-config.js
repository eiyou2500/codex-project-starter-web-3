import {
  CLINICAL_SUBTYPES,
  optionById,
  PROTOCOL_STATUSES,
  REVIEW_MODES,
} from "./project-options.js";

export const TODO_PLACEHOLDER = "[記入してください]";

/**
 * @typedef {object} RawProjectConfig
 * @property {unknown} [name]
 * @property {unknown} [folderName]
 * @property {unknown} [description]
 * @property {unknown} [deliverable]
 * @property {unknown} [audience]
 * @property {unknown} [owner]
 * @property {unknown} [stage]
 * @property {unknown} [qualityGates]
 * @property {unknown} [qualityVerification]
 * @property {unknown} [reviewFocus]
 * @property {unknown} [reviewMode]
 * @property {unknown} [goalObjective]
 * @property {unknown} [goalBoundaries]
 * @property {unknown} [includeCodex]
 * @property {unknown} [includeGoalMode]
 * @property {unknown} [includeSensitive]
 * @property {unknown} [includeCollaboration]
 * @property {unknown} [includeDecisions]
 * @property {unknown} [includeReproducibility]
 * @property {unknown} [includeWorkdirs]
 * @property {unknown} [clinicalSubtype]
 * @property {unknown} [protocolStatus]
 * @property {unknown} [date]
 */

/**
 * @typedef {object} NormalizedProjectConfig
 * @property {string} name
 * @property {string} description
 * @property {string} deliverable
 * @property {string} audience
 * @property {string} owner
 * @property {string} stage
 * @property {boolean} includeCodex
 * @property {boolean} includeGoalMode
 * @property {string[]} qualityGates
 * @property {string[]} qualityVerification
 * @property {string[]} reviewFocus
 * @property {string} reviewMode
 * @property {string} reviewModeLabel
 * @property {string} goalObjective
 * @property {string[]} goalCompletion
 * @property {string[]} goalVerification
 * @property {string[]} goalBoundaries
 * @property {boolean} includeSensitive
 * @property {boolean} includeCollaboration
 * @property {boolean} includeDecisions
 * @property {boolean} includeWorkdirs
 * @property {boolean} includeReproducibility
 * @property {string} clinicalSubtype
 * @property {string} clinicalSubtypeLabel
 * @property {string} protocolStatus
 * @property {string} protocolStatusLabel
 * @property {string} date
 */

function formatLocalDate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function slugifyProjectName(value) {
  const normalized = String(value || "")
    .normalize("NFKC")
    .trim()
    .toLowerCase()
    .replace(/[\\/]+/g, "-")
    .replace(/\.{2,}/g, "-");

  const ascii = normalized
    .replace(/[^\x00-\x7F]+/g, "-")
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/^[._-]+|[._-]+$/g, "")
    .replace(/[-_]{2,}/g, "-")
    .slice(0, 80)
    .replace(/[._-]+$/g, "");

  const reserved = /^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i;
  const safeAscii = reserved.test(ascii) ? `project-${ascii}` : ascii;
  if (/[a-z]/.test(safeAscii)) return safeAscii;
  if (/\d/.test(safeAscii)) return `project-${safeAscii.replace(/^[._-]+|[._-]+$/g, "")}`;
  return `project-${formatLocalDate().replaceAll("-", "")}`;
}

export function cleanSingleLine(value, fallback = TODO_PLACEHOLDER) {
  const result = String(value || "")
    .replace(/[\r\n\t]+/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim();
  return result || fallback;
}

export function cleanParagraph(value, fallback = TODO_PLACEHOLDER) {
  const result = String(value || "")
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .trim();
  return result || fallback;
}

export function parseListInput(value) {
  const source = Array.isArray(value) ? value : String(value || "").split(/\r?\n/);
  return source
    .map((item) => String(item || "")
      .replace(/^\s*(?:[-*+]\s+|\d+[.)]\s*)/, "")
      .trim())
    .filter(Boolean);
}

export function normalizeList(value, fallback = []) {
  const items = parseListInput(value);
  return items.length ? items : [...fallback];
}

export function listToTextarea(items = []) {
  return items.map((item) => `- ${item}`).join("\n");
}

export function containsPlaceholder(value) {
  const text = String(value || "");
  return /\[記入してください\]|記入してください|TODO|TBD/i.test(text);
}

export function isClinicalPreset(preset) {
  return preset.id === "clinical-research";
}

function hasOwn(object, key) {
  return Object.prototype.hasOwnProperty.call(object, key);
}

/**
 * raw inputへ生成用fallbackを適用する。開始準備判定には使用しない。
 * @param {object} preset
 * @param {RawProjectConfig} rawConfig
 * @returns {NormalizedProjectConfig}
 */
export function normalizeProjectConfig(preset, rawConfig = {}) {
  const clinicalSubtype = optionById(CLINICAL_SUBTYPES, rawConfig.clinicalSubtype);
  const protocolStatus = optionById(PROTOCOL_STATUSES, rawConfig.protocolStatus);
  const reviewMode = optionById(REVIEW_MODES, rawConfig.reviewMode);
  const includeCodex = rawConfig.includeCodex !== false;
  const includeGoalMode = includeCodex && Boolean(rawConfig.includeGoalMode);
  const qualityDefaults = preset.quality || {
    deliverable: "検証可能な主要成果物",
    audience: "成果物を利用・確認する人",
    gates: ["主要成果物が目的と受入条件を満たす。"],
    verification: ["成果物と品質基準を照合する。"],
    reviewFocus: ["重大な欠落、誤り、利用不能な点"],
  };
  const goalDefaults = preset.goal || {
    pauseConditions: ["目的または完了条件を一意に解釈できない。"],
  };
  const qualityGates = normalizeList(rawConfig.qualityGates, qualityDefaults.gates);
  const qualityVerification = normalizeList(rawConfig.qualityVerification, qualityDefaults.verification);

  return {
    name: cleanSingleLine(rawConfig.name, "My Project"),
    description: cleanParagraph(rawConfig.description, "このプロジェクトの目的を記入してください。"),
    deliverable: cleanParagraph(rawConfig.deliverable, qualityDefaults.deliverable),
    audience: cleanParagraph(rawConfig.audience, qualityDefaults.audience),
    owner: cleanSingleLine(rawConfig.owner, "プロジェクト責任者"),
    stage: cleanSingleLine(rawConfig.stage, "企画中"),
    includeCodex,
    includeGoalMode,
    qualityGates,
    qualityVerification,
    reviewFocus: normalizeList(rawConfig.reviewFocus, qualityDefaults.reviewFocus),
    reviewMode: reviewMode.id,
    reviewModeLabel: reviewMode.label,
    goalObjective: cleanParagraph(
      rawConfig.goalObjective,
      `「${cleanParagraph(rawConfig.deliverable, qualityDefaults.deliverable)}」を、QUALITY_GATES.mdの必須ゲートと独立レビューに合格する状態まで改善する。`,
    ),
    goalCompletion: [
      "QUALITY_GATES.mdの必須ゲートが、再現可能な証拠付きでPASSになっている。",
      "QUALITY_REVIEW.mdでCriticalおよびMajorの未解決指摘がない。",
      "成果物、検証証拠、既知の限界を人間が確認し、最終判断を記録している。",
    ],
    goalVerification: qualityVerification,
    goalBoundaries: normalizeList(rawConfig.goalBoundaries, goalDefaults.pauseConditions),
    includeSensitive: Boolean(rawConfig.includeSensitive || preset.mandatorySensitive),
    includeCollaboration: Boolean(rawConfig.includeCollaboration),
    includeDecisions: hasOwn(rawConfig, "includeDecisions")
      ? Boolean(rawConfig.includeDecisions)
      : Boolean(preset.decisionsRecommended),
    includeWorkdirs: hasOwn(rawConfig, "includeWorkdirs")
      ? Boolean(rawConfig.includeWorkdirs)
      : true,
    includeReproducibility: hasOwn(rawConfig, "includeReproducibility")
      ? Boolean(rawConfig.includeReproducibility)
      : Boolean(preset.reproducibilityRecommended),
    clinicalSubtype: clinicalSubtype.id,
    clinicalSubtypeLabel: clinicalSubtype.label,
    protocolStatus: protocolStatus.id,
    protocolStatusLabel: protocolStatus.label,
    date: rawConfig.date || formatLocalDate(),
  };
}
