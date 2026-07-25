import { spawnSync } from "node:child_process";
import { readdir } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const root = process.cwd();
const excludedDirectories = new Set([".git", "node_modules", "vendor"]);

async function collectJavaScriptFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    if (entry.isDirectory() && excludedDirectories.has(entry.name)) continue;
    const absolutePath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...await collectJavaScriptFiles(absolutePath));
    } else if (entry.isFile() && /\.(?:js|mjs)$/.test(entry.name)) {
      files.push(absolutePath);
    }
  }

  return files;
}

const files = (await collectJavaScriptFiles(root)).sort((left, right) => left.localeCompare(right, "en"));
if (files.length === 0) {
  console.error("構文確認対象のJavaScriptファイルがありません。");
  process.exitCode = 1;
} else {
  for (const file of files) {
    const relativePath = path.relative(root, file);
    const result = spawnSync(process.execPath, ["--check", relativePath], {
      cwd: root,
      encoding: "utf8",
    });
    if (result.stdout) process.stdout.write(result.stdout);
    if (result.stderr) process.stderr.write(result.stderr);
    if (result.status !== 0) {
      console.error(`構文確認に失敗しました: ${relativePath}`);
      process.exitCode = result.status || 1;
      break;
    }
  }

  if (!process.exitCode) {
    console.log(`構文確認に成功しました: ${files.length}ファイル`);
  }
}
