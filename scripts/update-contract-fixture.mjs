import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildProjectFiles } from "../generator.js";
import { PRESETS } from "../templates.js";
import { baseConfig, preset } from "../test-support/project-fixtures.mjs";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const outputPath = resolve(scriptDir, "../tests/fixtures/generator-contract.json");

function sha256(value) {
  return createHash("sha256").update(value, "utf8").digest("hex");
}

function captureProject(project) {
  const paths = Object.keys(project.files);
  return {
    rootName: project.rootName,
    paths,
    hashes: Object.fromEntries(paths.map((path) => [path, sha256(project.files[path])])),
    coreFiles: project.coreFiles,
    futureDocuments: project.futureDocuments,
  };
}

const cases = {};
for (const item of PRESETS) {
  for (const includeGoalMode of [false, true]) {
    const id = `${item.id}:${includeGoalMode ? "goal" : "normal"}`;
    cases[id] = captureProject(buildProjectFiles(item, {
      ...baseConfig,
      includeGoalMode,
    }));
  }
}

const representativeDefinitions = {
  "software:normal": {
    preset: "software",
    config: { ...baseConfig, includeGoalMode: false },
    paths: [
      "README.md",
      "PROJECT_CONTEXT.md",
      "docs/REQUIREMENTS.md",
      "QUALITY_GATES.md",
      "QUALITY_REVIEW.md",
      "AGENTS.md",
      "project-manifest.json",
      ".gitignore",
      ".editorconfig",
    ],
  },
  "software:goal": {
    preset: "software",
    config: { ...baseConfig, includeGoalMode: true },
    paths: ["README.md", "GOAL.md", "EVIDENCE.md", "AGENTS.md", "project-manifest.json"],
  },
  "data-analysis:sensitive": {
    preset: "data-analysis",
    config: { ...baseConfig, includeSensitive: true },
    paths: ["README.md", "docs/GOVERNANCE.md", "data/README.md", ".gitignore", "project-manifest.json"],
  },
  "clinical:regulated-approved": {
    preset: "clinical-research",
    config: {
      ...baseConfig,
      clinicalSubtype: "regulated-trial",
      protocolStatus: "approved",
      includeGoalMode: true,
    },
    paths: [
      "README.md",
      "REPOSITORY_CONTEXT.md",
      "docs/PROTOCOL_INDEX.md",
      "docs/STATISTICAL_ANALYSIS_PLAN.md",
      "docs/DATA_MANAGEMENT_PLAN.md",
      "docs/RESEARCH_GOVERNANCE.md",
      "docs/MONITORING_PLAN.md",
      "docs/SAFETY_MANAGEMENT.md",
      "docs/QUALITY_MANAGEMENT.md",
      "docs/RANDOMIZATION_AND_BLINDING.md",
      "QUALITY_GATES.md",
      "QUALITY_REVIEW.md",
      "GOAL.md",
      "EVIDENCE.md",
      "AGENTS.md",
      "project-manifest.json",
    ],
  },
};

const representativeContents = {};
for (const [id, definition] of Object.entries(representativeDefinitions)) {
  const project = buildProjectFiles(preset(definition.preset), definition.config);
  representativeContents[id] = Object.fromEntries(
    definition.paths.map((path) => {
      if (!Object.hasOwn(project.files, path)) {
        throw new Error(`${id}: representative path is missing: ${path}`);
      }
      return [path, project.files[path]];
    }),
  );
}

const fixture = {
  fixtureVersion: 1,
  generatorVersion: "3.0.0",
  fixedDate: baseConfig.date,
  cases,
  representativeContents,
};

await mkdir(dirname(outputPath), { recursive: true });
await writeFile(outputPath, `${JSON.stringify(fixture, null, 2)}\n`, "utf8");
console.log(`Updated ${outputPath}`);
