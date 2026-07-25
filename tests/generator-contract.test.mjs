import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildProjectFiles } from "../generator.js";
import {
  CLINICAL_SUBTYPES,
  PRESETS,
  PROTOCOL_STATUSES,
  QUALITY_DEFAULTS,
  REVIEW_MODES,
} from "../templates.js";
import { baseConfig, preset } from "../test-support/project-fixtures.mjs";

const fixturePath = fileURLToPath(new URL("./fixtures/generator-contract.json", import.meta.url));
const fixture = JSON.parse(await readFile(fixturePath, "utf8"));

function sha256(value) {
  return createHash("sha256").update(value, "utf8").digest("hex");
}

function captureProject(project) {
  const paths = Object.keys(project.files);
  return {
    rootName: project.rootName,
    paths,
    hashes: Object.fromEntries(paths.map((filePath) => [filePath, sha256(project.files[filePath])])),
    coreFiles: project.coreFiles,
    futureDocuments: project.futureDocuments,
  };
}

function extractReadmeTablePaths(readme) {
  const section = readme.match(/## 5\. ファイル構成\n\n([\s\S]*?)(?=\n## 6\.)/);
  assert.ok(section, "README file table section is missing");
  return [...section[1].matchAll(/^\| `([^`]+)` \|/gm)].map((match) => match[1]);
}

function localMarkdownTargets(fromPath, content) {
  const targets = [];
  const pattern = /!?\[[^\]]*\]\(([^)]+)\)/g;
  for (const match of content.matchAll(pattern)) {
    const raw = match[1].trim().replace(/^<|>$/g, "");
    const withoutAnchor = raw.split("#", 1)[0];
    if (!withoutAnchor || /^[a-z][a-z0-9+.-]*:/i.test(withoutAnchor)) continue;
    targets.push(path.posix.normalize(path.posix.join(path.posix.dirname(fromPath), decodeURI(withoutAnchor))));
  }
  return targets;
}

test("全12プリセットの通常・Goal生成契約が固定fixtureと一致する", () => {
  assert.equal(fixture.fixtureVersion, 1);
  assert.equal(fixture.generatorVersion, "3.0.0");
  assert.equal(fixture.fixedDate, baseConfig.date);

  const expectedCaseIds = PRESETS.flatMap((item) => [
    `${item.id}:normal`,
    `${item.id}:goal`,
  ]);
  assert.deepEqual(Object.keys(fixture.cases), expectedCaseIds);

  for (const item of PRESETS) {
    for (const includeGoalMode of [false, true]) {
      const caseId = `${item.id}:${includeGoalMode ? "goal" : "normal"}`;
      const project = buildProjectFiles(item, { ...baseConfig, includeGoalMode });
      assert.deepEqual(captureProject(project), fixture.cases[caseId], caseId);
    }
  }
});

test("代表構成の重要文書本文が固定fixtureと完全一致する", () => {
  const definitions = {
    "software:normal": {
      project: buildProjectFiles(preset("software"), { ...baseConfig, includeGoalMode: false }),
    },
    "software:goal": {
      project: buildProjectFiles(preset("software"), { ...baseConfig, includeGoalMode: true }),
    },
    "data-analysis:sensitive": {
      project: buildProjectFiles(preset("data-analysis"), { ...baseConfig, includeSensitive: true }),
    },
    "clinical:regulated-approved": {
      project: buildProjectFiles(preset("clinical-research"), {
        ...baseConfig,
        clinicalSubtype: "regulated-trial",
        protocolStatus: "approved",
        includeGoalMode: true,
      }),
    },
  };

  assert.deepEqual(Object.keys(fixture.representativeContents), Object.keys(definitions));
  for (const [caseId, expectedFiles] of Object.entries(fixture.representativeContents)) {
    const project = definitions[caseId].project;
    const actualFiles = Object.fromEntries(
      Object.keys(expectedFiles).map((filePath) => [filePath, project.files[filePath]]),
    );
    assert.deepEqual(actualFiles, expectedFiles, caseId);
  }
});

test("manifest、READMEファイル表、ローカルMarkdownリンクが生成物と一致する", () => {
  for (const item of PRESETS) {
    for (const includeGoalMode of [false, true]) {
      const caseId = `${item.id}:${includeGoalMode ? "goal" : "normal"}`;
      const project = buildProjectFiles(item, { ...baseConfig, includeGoalMode });
      const paths = Object.keys(project.files);
      const pathSet = new Set(paths);
      const manifest = JSON.parse(project.files["project-manifest.json"]);

      assert.equal(manifest.schema_version, 4, caseId);
      assert.deepEqual(
        manifest.generated_files,
        [...paths].sort((a, b) => a.localeCompare(b, "ja")),
        `${caseId}: manifest files`,
      );
      assert.deepEqual(
        extractReadmeTablePaths(project.files["README.md"]),
        [...paths].filter((filePath) => !filePath.endsWith(".gitkeep")).sort((a, b) => a.localeCompare(b, "ja")),
        `${caseId}: README file table`,
      );

      for (const [fromPath, content] of Object.entries(project.files)) {
        if (!fromPath.endsWith(".md")) continue;
        for (const target of localMarkdownTargets(fromPath, content)) {
          assert.ok(pathSet.has(target), `${caseId}: ${fromPath} -> ${target}`);
        }
      }
    }
  }
});

test("preset定義の識別子、番号、品質、Goal停止条件、builder pathが整合する", () => {
  assert.equal(PRESETS.length, 12);
  assert.equal(new Set(PRESETS.map((item) => item.id)).size, PRESETS.length);
  assert.deepEqual(PRESETS.map((item) => item.number), Array.from({ length: 12 }, (_, index) => index + 1));
  assert.deepEqual(Object.keys(QUALITY_DEFAULTS), PRESETS.map((item) => item.id));
  assert.equal(new Set(REVIEW_MODES.map((item) => item.id)).size, REVIEW_MODES.length);
  assert.equal(new Set(CLINICAL_SUBTYPES.map((item) => item.id)).size, CLINICAL_SUBTYPES.length);
  assert.equal(new Set(PROTOCOL_STATUSES.map((item) => item.id)).size, PROTOCOL_STATUSES.length);

  for (const item of PRESETS) {
    assert.equal(item.quality, QUALITY_DEFAULTS[item.id], item.id);
    assert.ok(Array.isArray(item.goal.pauseConditions) && item.goal.pauseConditions.length >= 2, item.id);
    assert.equal(typeof item.goalRecommended, "boolean", item.id);
    assert.equal(new Set(item.specificFiles.map((file) => file.path)).size, item.specificFiles.length, item.id);
    for (const file of item.specificFiles) {
      assert.ok(file.path && file.template, `${item.id}: incomplete specific file definition`);
    }
  }
});
