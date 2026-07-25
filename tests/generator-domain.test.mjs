import test from "node:test";
import assert from "node:assert/strict";
import { buildProjectFiles } from "../generator.js";
import { baseConfig, preset } from "../test-support/project-fixtures.mjs";

test("機械学習実験と文献ログは大量ログ・完全書誌の外部正本を明示する", () => {
  const ml = buildProjectFiles(preset("ai-ml"), baseConfig);
  assert.match(ml.files["docs/EXPERIMENTS.md"], /大量の実行ログや指標は、実験管理システムまたは/);

  const review = buildProjectFiles(preset("systematic-review"), baseConfig);
  assert.match(review.files["docs/SOURCE_LOG.md"], /完全な書誌情報は文献管理ソフトを正本/);
});
