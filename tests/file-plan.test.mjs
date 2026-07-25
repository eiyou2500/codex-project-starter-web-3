import test from "node:test";
import assert from "node:assert/strict";
import {
  FilePlanError,
  addFilePlanEntry,
  materializeFilePlan,
  validateProjectFilePath,
} from "../generator/file-plan.js";

function assertPlanError(fn, code) {
  assert.throws(fn, (error) => error instanceof FilePlanError && error.code === code);
}

test("file planは安全な相対POSIXパスだけを受け入れる", () => {
  assert.equal(validateProjectFilePath("docs/PLAN.md"), "docs/PLAN.md");
  assertPlanError(() => validateProjectFilePath(""), "EMPTY_PATH");
  assertPlanError(() => validateProjectFilePath("/absolute.md"), "ABSOLUTE_PATH");
  assertPlanError(() => validateProjectFilePath("C:/absolute.md"), "ABSOLUTE_PATH");
  assertPlanError(() => validateProjectFilePath("../outside.md"), "UNSAFE_SEGMENT");
  assertPlanError(() => validateProjectFilePath("docs/./PLAN.md"), "UNSAFE_SEGMENT");
  assertPlanError(() => validateProjectFilePath("docs//PLAN.md"), "UNSAFE_SEGMENT");
  assertPlanError(() => validateProjectFilePath("docs\\PLAN.md"), "BACKSLASH_PATH");
  assertPlanError(() => validateProjectFilePath("docs/PLAN\0.md"), "NUL_IN_PATH");
});

test("file planは完全重複、大小文字衝突、file-directory衝突を上書き前に拒否する", () => {
  const exact = [];
  addFilePlanEntry(exact, "docs/PLAN.md", "first\n");
  assertPlanError(() => addFilePlanEntry(exact, "docs/PLAN.md", "second\n"), "DUPLICATE_PATH");

  const caseCollision = [];
  addFilePlanEntry(caseCollision, "docs/Plan.md", "first\n");
  assertPlanError(() => addFilePlanEntry(caseCollision, "docs/PLAN.md", "second\n"), "CASE_COLLISION");

  const fileDirectory = [];
  addFilePlanEntry(fileDirectory, "docs", "file\n");
  assertPlanError(() => addFilePlanEntry(fileDirectory, "docs/PLAN.md", "nested\n"), "FILE_DIRECTORY_COLLISION");
});

test("file planは.gitkeepだけ空本文を許可し、検証後にobjectへ変換する", () => {
  const entries = [];
  addFilePlanEntry(entries, "README.md", "# Project\n");
  addFilePlanEntry(entries, "src/.gitkeep", "");
  assert.deepEqual(materializeFilePlan(entries), {
    "README.md": "# Project\n",
    "src/.gitkeep": "",
  });
  assertPlanError(() => addFilePlanEntry([], "EMPTY.md", ""), "EMPTY_CONTENT");
});

import { buildProjectFiles } from "../generator.js";
import { baseConfig, preset } from "../test-support/project-fixtures.mjs";

function syntheticPreset(specificFiles) {
  return {
    ...preset("software"),
    id: "synthetic-file-plan-test",
    specificFiles,
    directories: [],
    later: [],
  };
}

test("buildProjectFilesはunsafe pathと衝突を本文上書き前に拒否する", () => {
  const cases = [
    {
      code: "DUPLICATE_PATH",
      files: [
        { path: "docs/PLAN.md", template: "requirements" },
        { path: "docs/PLAN.md", template: "requirements" },
      ],
    },
    {
      code: "CASE_COLLISION",
      files: [
        { path: "docs/Plan.md", template: "requirements" },
        { path: "docs/PLAN.md", template: "requirements" },
      ],
    },
    {
      code: "FILE_DIRECTORY_COLLISION",
      files: [
        { path: "docs", template: "requirements" },
        { path: "docs/PLAN.md", template: "requirements" },
      ],
    },
    { code: "ABSOLUTE_PATH", files: [{ path: "/outside.md", template: "requirements" }] },
    { code: "UNSAFE_SEGMENT", files: [{ path: "../outside.md", template: "requirements" }] },
    { code: "BACKSLASH_PATH", files: [{ path: "docs\\PLAN.md", template: "requirements" }] },
  ];

  for (const item of cases) {
    assertPlanError(() => buildProjectFiles(syntheticPreset(item.files), baseConfig), item.code);
  }
});
