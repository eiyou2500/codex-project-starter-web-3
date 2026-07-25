import test from "node:test";
import assert from "node:assert/strict";
import { CLINICAL_SUBTYPES } from "../templates.js";
import { buildProjectFiles } from "../generator.js";
import { baseConfig, preset } from "../test-support/project-fixtures.mjs";

test("臨床研究でも品質文書が中心で、正式文書・草案・索引の権威関係を分ける", () => {
  const draft = buildProjectFiles(preset("clinical-research"), {
    ...baseConfig,
    protocolStatus: "draft",
  });
  assert.ok(draft.files["REPOSITORY_CONTEXT.md"]);
  assert.ok(draft.files["docs/PROTOCOL_DRAFT.md"]);
  assert.ok(draft.files["QUALITY_GATES.md"]);
  assert.ok(draft.files["QUALITY_REVIEW.md"]);
  assert.match(draft.files["README.md"], /研究内容の権威ある正本|権威ある正本/);
  assert.match(draft.files["docs/PROTOCOL_DRAFT.md"], /承認済み研究計画書ではありません/);

  const approved = buildProjectFiles(preset("clinical-research"), {
    ...baseConfig,
    protocolStatus: "approved",
  });
  assert.ok(approved.files["docs/PROTOCOL_INDEX.md"]);
  assert.equal(Object.hasOwn(approved.files, "docs/PROTOCOL_DRAFT.md"), false);
  assert.match(approved.files["docs/PROTOCOL_INDEX.md"], /内容を複製しません/);
});

test("臨床研究区分に応じて追加文書を生成するが、全区分の品質ゲートは共通である", () => {
  const expected = {
    "retrospective-observational": [],
    "prospective-observational": [],
    "non-drug-interventional": ["docs/MONITORING_PLAN.md", "docs/SAFETY_MANAGEMENT.md"],
    "regulated-trial": [
      "docs/MONITORING_PLAN.md",
      "docs/SAFETY_MANAGEMENT.md",
      "docs/QUALITY_MANAGEMENT.md",
      "docs/RANDOMIZATION_AND_BLINDING.md",
    ],
  };

  for (const subtype of CLINICAL_SUBTYPES) {
    const project = buildProjectFiles(preset("clinical-research"), {
      ...baseConfig,
      clinicalSubtype: subtype.id,
    });
    assert.ok(project.files["QUALITY_GATES.md"], subtype.id);
    for (const filePath of expected[subtype.id]) assert.ok(project.files[filePath], `${subtype.id}: ${filePath}`);
  }
});
