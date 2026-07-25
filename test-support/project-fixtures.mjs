import assert from "node:assert/strict";
import { PRESETS } from "../templates.js";

export const FIXED_DATE = "2026-07-21";

export const baseConfig = Object.freeze({
  name: "検証用プロジェクト",
  folderName: "verification-project",
  description: "明確な利用者に対して検証可能な主要成果物を完成させるための検証用プロジェクトです。",
  deliverable: "主要利用者が実際に使え、品質ゲートに証拠付きで合格した完成成果物",
  audience: "主要利用者、保守担当者、最終承認者",
  owner: "テスト担当者",
  stage: "設計中",
  reviewMode: "separate-codex-human",
  includeCodex: true,
  includeSensitive: false,
  includeCollaboration: false,
  includeDecisions: true,
  includeWorkdirs: true,
  includeReproducibility: true,
  clinicalSubtype: "retrospective-observational",
  protocolStatus: "draft",
  date: FIXED_DATE,
});

export function preset(id) {
  const result = PRESETS.find((item) => item.id === id);
  assert.ok(result, `preset not found: ${id}`);
  return result;
}

export function assertSafeProject(project, label) {
  const paths = Object.keys(project.files);
  const lowerPaths = paths.map((item) => item.toLowerCase());
  assert.equal(new Set(lowerPaths).size, lowerPaths.length, `${label}: duplicate path`);

  for (const filePath of paths) {
    assert.equal(filePath.startsWith("/"), false, `${label}: absolute path`);
    assert.equal(filePath.includes(".."), false, `${label}: traversal path`);
    assert.doesNotMatch(project.files[filePath], /\bundefined\b|\[object Object\]/, `${label}: invalid text in ${filePath}`);
    if (!filePath.endsWith(".gitkeep")) {
      assert.ok(project.files[filePath].trim().length > 0, `${label}: empty ${filePath}`);
    }
  }
}

export function manifestOf(project) {
  return JSON.parse(project.files["project-manifest.json"]);
}
