import test from "node:test";
import assert from "node:assert/strict";
import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const excludedDirectories = new Set([".git", "node_modules", "vendor"]);

async function collectModules(directory = root) {
  const modules = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (entry.isDirectory() && excludedDirectories.has(entry.name)) continue;
    const absolutePath = path.join(directory, entry.name);
    if (entry.isDirectory()) modules.push(...await collectModules(absolutePath));
    else if (entry.isFile() && /\.(?:js|mjs)$/.test(entry.name)) modules.push(absolutePath);
  }
  return modules.sort();
}

function staticSpecifiers(source) {
  const results = [];
  const pattern = /^\s*(?:import|export)\s+(?:[\s\S]*?\s+from\s+)?["']([^"']+)["']\s*;?/gm;
  for (const match of source.matchAll(pattern)) results.push(match[1]);
  return results;
}

async function resolveRelativeImport(importer, specifier) {
  const candidate = path.resolve(path.dirname(importer), specifier);
  const candidates = path.extname(candidate)
    ? [candidate]
    : [candidate, `${candidate}.js`, `${candidate}.mjs`, path.join(candidate, "index.js")];

  for (const item of candidates) {
    try {
      if ((await stat(item)).isFile()) return item;
    } catch {
      // Try the next conventional module path.
    }
  }
  return null;
}

async function buildGraph() {
  const modules = await collectModules();
  const graph = new Map();
  const missing = [];

  for (const modulePath of modules) {
    const source = await readFile(modulePath, "utf8");
    const dependencies = [];
    for (const specifier of staticSpecifiers(source)) {
      if (!specifier.startsWith(".")) continue;
      const resolved = await resolveRelativeImport(modulePath, specifier);
      if (!resolved) {
        missing.push(`${path.relative(root, modulePath)} -> ${specifier}`);
      } else {
        dependencies.push(resolved);
      }
    }
    graph.set(modulePath, dependencies);
  }

  return { graph, missing };
}

function findCycles(graph) {
  const visiting = new Set();
  const visited = new Set();
  const stack = [];
  const cycles = [];

  function visit(modulePath) {
    if (visiting.has(modulePath)) {
      const start = stack.indexOf(modulePath);
      cycles.push([...stack.slice(start), modulePath]);
      return;
    }
    if (visited.has(modulePath)) return;

    visiting.add(modulePath);
    stack.push(modulePath);
    for (const dependency of graph.get(modulePath) || []) visit(dependency);
    stack.pop();
    visiting.delete(modulePath);
    visited.add(modulePath);
  }

  for (const modulePath of graph.keys()) visit(modulePath);
  return cycles;
}

test("first-partyの相対importはすべて解決し、循環依存を作らない", async () => {
  const { graph, missing } = await buildGraph();
  assert.deepEqual(missing, []);
  assert.deepEqual(
    findCycles(graph).map((cycle) => cycle.map((item) => path.relative(root, item))),
    [],
  );
});

test("generator document層はbrowser orchestrationとZIP境界へ依存しない", async () => {
  const { graph } = await buildGraph();
  const documentRoot = path.join(root, "generator", "documents") + path.sep;
  const forbidden = new Set([path.join(root, "app.js"), path.join(root, "zip.js")]);
  const violations = [];

  for (const [modulePath, dependencies] of graph.entries()) {
    if (!modulePath.startsWith(documentRoot)) continue;
    for (const dependency of dependencies) {
      if (forbidden.has(dependency)) {
        violations.push(`${path.relative(root, modulePath)} -> ${path.relative(root, dependency)}`);
      }
    }
    const source = await readFile(modulePath, "utf8");
    if (/\b(?:document|window)\s*\.|\bJSZip\s*(?:\.|\()/.test(source)) {
      violations.push(`${path.relative(root, modulePath)} contains a browser-only global`);
    }
  }

  assert.deepEqual(violations, []);
});

test("generator.jsは既存app向けの薄い互換ファサードに留まる", async () => {
  const source = await readFile(path.join(root, "generator.js"), "utf8");
  const meaningfulLines = source.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  assert.deepEqual(meaningfulLines, [
    'export { buildProjectFiles } from "./generator/build-project.js";',
    'export { renderFileTree } from "./generator/tree.js";',
    'export { slugifyProjectName } from "./project-config.js";',
  ]);
});
