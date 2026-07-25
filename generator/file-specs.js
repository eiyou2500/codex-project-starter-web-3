import { isClinicalPreset } from "../project-config.js";

export function clinicalProtocolPath(config) {
  return config.protocolStatus === "approved"
    ? "docs/PROTOCOL_INDEX.md"
    : "docs/PROTOCOL_DRAFT.md";
}

export function clinicalFileSpecs(config) {
  const files = [
    {
      path: clinicalProtocolPath(config),
      template: config.protocolStatus === "approved" ? "protocolIndex" : "protocolDraft",
    },
    { path: "docs/STATISTICAL_ANALYSIS_PLAN.md", template: "statisticalAnalysisPlan" },
    { path: "docs/DATA_MANAGEMENT_PLAN.md", template: "dataManagementPlan" },
    { path: "docs/DATA_DICTIONARY.md", template: "dataDictionary" },
    { path: "docs/RESEARCH_GOVERNANCE.md", template: "researchGovernance" },
  ];

  if (["non-drug-interventional", "regulated-trial"].includes(config.clinicalSubtype)) {
    files.push(
      { path: "docs/MONITORING_PLAN.md", template: "monitoringPlan" },
      { path: "docs/SAFETY_MANAGEMENT.md", template: "safetyManagement" },
    );
  }

  if (config.clinicalSubtype === "regulated-trial") {
    files.push(
      { path: "docs/QUALITY_MANAGEMENT.md", template: "qualityManagement" },
      { path: "docs/RANDOMIZATION_AND_BLINDING.md", template: "randomizationBlinding" },
    );
  }

  return files;
}

export function resolvedSpecificFiles(preset, config) {
  const files = isClinicalPreset(preset)
    ? clinicalFileSpecs(config)
    : preset.specificFiles.map((file) => ({ ...file }));

  if (
    config.includeReproducibility
    && !files.some((file) => file.path === "docs/REPRODUCIBILITY.md")
  ) {
    files.push({ path: "docs/REPRODUCIBILITY.md", template: "reproducibility" });
  }

  return files;
}

export function futureDocuments(preset, config, generatedPaths = []) {
  const generated = new Set(generatedPaths);
  const candidates = [...preset.later];

  if (!config.includeReproducibility) {
    candidates.push("docs/REPRODUCIBILITY.md");
  }

  if (isClinicalPreset(preset)) {
    if (config.protocolStatus === "draft") {
      candidates.push("docs/PROTOCOL_INDEX.md：研究計画書が承認され、正式な保管環境へ移行したとき");
    }
    if (config.clinicalSubtype === "retrospective-observational") {
      candidates.push("docs/VALIDATION_PLAN.md：複雑なデータ抽出・変換を独立検証する場合");
    }
    if (config.clinicalSubtype === "prospective-observational") {
      candidates.push("docs/MONITORING_PLAN.md：前向き収集の品質リスクが高い場合");
    }
    if (config.clinicalSubtype === "non-drug-interventional") {
      candidates.push("docs/QUALITY_MANAGEMENT.md：多施設または高リスクの介入研究の場合");
    }
    if (config.clinicalSubtype === "regulated-trial") {
      candidates.push("docs/REGULATORY_SUBMISSION_INDEX.md：規制当局提出物を管理する場合");
    }
  }

  const unique = [];
  for (const item of candidates) {
    const pathOnly = item.split("：")[0];
    if (!generated.has(pathOnly) && !unique.includes(item)) unique.push(item);
  }
  return unique;
}
