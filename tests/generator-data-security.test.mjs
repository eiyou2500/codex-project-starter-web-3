import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtemp, mkdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { buildProjectFiles } from "../generator.js";
import { baseConfig, preset } from "../test-support/project-fixtures.mjs";

test("機密情報オプションはデータ領域を除外し、案内・スキーマ・合成例を再許可する", async () => {
  const project = buildProjectFiles(preset("data-analysis"), {
    ...baseConfig,
    includeSensitive: true,
  });
  assert.ok(project.files["docs/GOVERNANCE.md"]);
  assert.ok(project.files["data/README.md"]);
  assert.match(project.files[".gitignore"], /^data\/\*\*$/m);
  assert.match(project.files[".gitignore"], /^!data\/synthetic\/\*\*$/m);
  assert.doesNotMatch(project.files[".gitignore"], /^\*\.csv$/m);

  const root = await mkdtemp(path.join(tmpdir(), "starter-v3-ignore-"));
  await writeFile(path.join(root, ".gitignore"), project.files[".gitignore"]);
  await mkdir(path.join(root, "data", "schema"), { recursive: true });
  await mkdir(path.join(root, "data", "synthetic"), { recursive: true });
  await writeFile(path.join(root, "data", "real.csv"), "id,value\n1,2\n");
  await writeFile(path.join(root, "data", "README.md"), "# Data\n");
  await writeFile(path.join(root, "data", "schema", "schema.json"), "{}\n");
  await writeFile(path.join(root, "data", "synthetic", "example.csv"), "x\n1\n");
  execFileSync("git", ["init", "-q"], { cwd: root });

  assert.equal(
    execFileSync("git", ["check-ignore", "data/real.csv"], { cwd: root, encoding: "utf8" }).trim(),
    "data/real.csv",
  );
  for (const allowed of ["data/README.md", "data/schema/schema.json", "data/synthetic/example.csv"]) {
    let status = 0;
    try {
      execFileSync("git", ["check-ignore", allowed], { cwd: root, stdio: "ignore" });
    } catch (error) {
      status = error.status;
    }
    assert.equal(status, 1, `${allowed} should not be ignored`);
  }
});
