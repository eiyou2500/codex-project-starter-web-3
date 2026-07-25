import { isClinicalPreset, normalizeProjectConfig, slugifyProjectName } from "../project-config.js";
import { TEMPLATE_BUILDERS } from "./document-builders.js";
import { addFilePlanEntry, materializeFilePlan } from "./file-plan.js";
import { futureDocuments, resolvedSpecificFiles } from "./file-specs.js";
import {
  agentsDocument,
  charterDocument,
  contextDocument,
  contributingDocument,
  decisionLog,
  editorConfigContent,
  evidenceDocument,
  gitignoreContent,
  goalDocument,
  projectManifestDocument,
  qualityGatesDocument,
  qualityReviewDocument,
  readmeDocument,
  repositoryContextDocument,
} from "./documents/common.js";
import { dataReadmeDocument, governanceDocument } from "./documents/domain.js";

/**
 * @typedef {object} GeneratedProject
 * @property {string} rootName
 * @property {object} config 生成に用いる正規化済み設定。
 * @property {Record<string, string>} files 順序付け済みの相対パスと本文。
 * @property {string[]} coreFiles 画面で主要文書として表示する生成済みファイル。
 * @property {string[]} futureDocuments 条件発生時に追加する候補文書。
 */

const INDEX_PATHS = Object.freeze(["README.md", "project-manifest.json"]);

function plannedPaths(filePlan, additionalPaths = []) {
  return filePlan.map((entry) => entry.path).concat(additionalPaths);
}

function addTemplateFile(filePlan, file, config, preset) {
  const builder = TEMPLATE_BUILDERS[file.template];
  if (!builder) {
    throw new Error(`テンプレートが定義されていません: ${file.template}`);
  }
  addFilePlanEntry(filePlan, file.path, () => builder(config, preset));
}

function planDomainAndWorkspaceFiles(filePlan, specificFiles, config, preset) {
  for (const file of specificFiles) addTemplateFile(filePlan, file, config, preset);

  if (
    config.includeSensitive
    && !isClinicalPreset(preset)
    && !plannedPaths(filePlan).some((path) => path.includes("GOVERNANCE"))
  ) {
    addFilePlanEntry(filePlan, "docs/GOVERNANCE.md", () => governanceDocument(config, preset));
  }

  if (config.includeSensitive || isClinicalPreset(preset)) {
    addFilePlanEntry(filePlan, "data/README.md", () => dataReadmeDocument(config, preset));
  }

  if (config.includeCollaboration) {
    addFilePlanEntry(filePlan, "CONTRIBUTING.md", () => contributingDocument(config, preset));
  }

  if (config.includeWorkdirs) {
    for (const path of preset.directories) addFilePlanEntry(filePlan, path, "");
  }
}

function planContextAndQualityFiles(filePlan, config, preset) {
  if (isClinicalPreset(preset)) {
    addFilePlanEntry(filePlan, preset.contextFile, () => repositoryContextDocument(config, preset));
  } else {
    addFilePlanEntry(
      filePlan,
      preset.contextFile,
      () => (preset.contextFile === "PROJECT_CHARTER.md"
        ? charterDocument(config, preset)
        : contextDocument(config, preset)),
    );
  }

  if (config.includeDecisions) {
    addFilePlanEntry(filePlan, "DECISIONS.md", () => decisionLog(config, preset));
  }

  addFilePlanEntry(filePlan, "QUALITY_GATES.md", () => qualityGatesDocument(config, preset));
  addFilePlanEntry(filePlan, "QUALITY_REVIEW.md", () => qualityReviewDocument(config, preset));

  if (config.includeGoalMode) {
    addFilePlanEntry(filePlan, "GOAL.md", () => goalDocument(config, preset));
    addFilePlanEntry(filePlan, "EVIDENCE.md", () => evidenceDocument(config, preset));
  }
}

function planRepositorySupportFiles(filePlan, config, preset) {
  addFilePlanEntry(filePlan, ".gitignore", () => gitignoreContent(config, preset));
  addFilePlanEntry(filePlan, ".editorconfig", () => editorConfigContent());

  if (config.includeCodex) {
    const pathsVisibleToAgents = plannedPaths(filePlan, INDEX_PATHS).concat(["AGENTS.md"]);
    addFilePlanEntry(
      filePlan,
      "AGENTS.md",
      () => agentsDocument(config, preset, pathsVisibleToAgents),
    );
  }
}

function planIndexDocuments(filePlan, config, preset) {
  const pathsVisibleToReadme = plannedPaths(filePlan, INDEX_PATHS);
  const futureItems = futureDocuments(preset, config, pathsVisibleToReadme);
  addFilePlanEntry(
    filePlan,
    "README.md",
    () => readmeDocument(config, preset, pathsVisibleToReadme, futureItems),
  );

  const manifestPaths = plannedPaths(filePlan, ["project-manifest.json"])
    .sort((left, right) => left.localeCompare(right, "ja"));
  addFilePlanEntry(
    filePlan,
    "project-manifest.json",
    () => projectManifestDocument(config, preset, manifestPaths),
  );
  return futureItems;
}

function orderGeneratedFiles(files, contextFile) {
  const priority = [
    "README.md",
    contextFile,
    "QUALITY_GATES.md",
    "QUALITY_REVIEW.md",
    "GOAL.md",
    "EVIDENCE.md",
    "AGENTS.md",
    "DECISIONS.md",
    "CONTRIBUTING.md",
    "project-manifest.json",
    ".gitignore",
    ".editorconfig",
  ];

  return Object.fromEntries(
    Object.entries(files).sort(([left], [right]) => {
      const leftIndex = priority.indexOf(left);
      const rightIndex = priority.indexOf(right);
      if (leftIndex !== -1 || rightIndex !== -1) {
        if (leftIndex === -1) return 1;
        if (rightIndex === -1) return -1;
        return leftIndex - rightIndex;
      }
      return left.localeCompare(right, "ja");
    }),
  );
}

function deriveCoreFiles(orderedFiles, specificFiles, config, preset) {
  const candidates = [
    "README.md",
    preset.contextFile,
    ...specificFiles.map((file) => file.path),
    ...(config.includeSensitive && !isClinicalPreset(preset) ? ["docs/GOVERNANCE.md", "data/README.md"] : []),
    ...(isClinicalPreset(preset) ? ["data/README.md"] : []),
    ...(config.includeCodex ? ["AGENTS.md"] : []),
    "QUALITY_GATES.md",
    "QUALITY_REVIEW.md",
    ...(config.includeGoalMode ? ["GOAL.md", "EVIDENCE.md"] : []),
    ...(config.includeDecisions ? ["DECISIONS.md"] : []),
  ];
  return [...new Set(candidates)].filter((path) => Object.hasOwn(orderedFiles, path));
}

/**
 * @param {object} preset 完成形のプリセット定義。
 * @param {object} [rawConfig] 画面または呼出し元が渡す未正規化設定。
 * @returns {GeneratedProject}
 */
export function buildProjectFiles(preset, rawConfig = {}) {
  if (!preset || !preset.id) {
    throw new Error("有効なプロジェクト種別が指定されていません。");
  }

  const config = normalizeProjectConfig(preset, rawConfig);
  const rootName = slugifyProjectName(rawConfig.folderName || config.name);
  const filePlan = [];
  const specificFiles = resolvedSpecificFiles(preset, config);

  planDomainAndWorkspaceFiles(filePlan, specificFiles, config, preset);
  planContextAndQualityFiles(filePlan, config, preset);
  planRepositorySupportFiles(filePlan, config, preset);
  const futureItems = planIndexDocuments(filePlan, config, preset);

  const files = materializeFilePlan(filePlan);
  const orderedFiles = orderGeneratedFiles(files, preset.contextFile);
  const coreFiles = deriveCoreFiles(orderedFiles, specificFiles, config, preset);

  return {
    rootName,
    config,
    files: orderedFiles,
    coreFiles,
    futureDocuments: futureItems,
  };
}
