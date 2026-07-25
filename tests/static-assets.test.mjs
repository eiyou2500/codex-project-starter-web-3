import test from "node:test";
import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const syntheticBase = new URL("https://example.test/repository/subpath/index.html");

function htmlAssetReferences(html) {
  return [...html.matchAll(/\b(?:href|src)=["']([^"']+)["']/gi)].map((match) => match[1]);
}

function cssAssetReferences(css) {
  return [...css.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/gi)].map((match) => match[1]);
}

function isLocalAsset(reference) {
  return !/^(?:[a-z]+:|\/\/|#)/i.test(reference);
}

async function assertLocalReference(reference, sourceName) {
  assert.ok(!reference.startsWith("/"), `${sourceName}: root-absolute path is not subpath-safe: ${reference}`);
  const resolvedUrl = new URL(reference, syntheticBase);
  assert.ok(
    resolvedUrl.pathname.startsWith("/repository/subpath/"),
    `${sourceName}: asset escaped the synthetic GitHub Pages subpath: ${reference}`,
  );
  const diskPath = path.resolve(root, reference.split(/[?#]/, 1)[0]);
  assert.ok(diskPath.startsWith(`${root}${path.sep}`), `${sourceName}: asset escaped the repository: ${reference}`);
  await access(diskPath);
}

test("index.htmlのCSS、JavaScript、画像は外部通信なしで相対サブパスから解決できる", async () => {
  const html = await readFile(path.join(root, "index.html"), "utf8");
  const references = htmlAssetReferences(html).filter(isLocalAsset);
  assert.ok(references.includes("styles.css"));
  assert.ok(references.includes("vendor/jszip.min.js"));
  assert.ok(references.includes("app.js"));
  assert.ok(references.includes("assets/project-type-guide.png"));

  for (const reference of references) await assertLocalReference(reference, "index.html");

  const externalReferences = htmlAssetReferences(html).filter((reference) => /^(?:https?:|\/\/)/i.test(reference));
  assert.deepEqual(externalReferences, []);
});

test("styles.css内の画像参照もリポジトリ内の相対pathとして解決できる", async () => {
  const css = await readFile(path.join(root, "styles.css"), "utf8");
  const references = cssAssetReferences(css).filter(isLocalAsset);
  for (const reference of references) await assertLocalReference(reference, "styles.css");
});

test("GitHub Pages用.nojekyllと主要静的entryが存在する", async () => {
  for (const relativePath of [".nojekyll", "index.html", "app.js", "styles.css", "vendor/jszip.min.js"]) {
    await access(path.join(root, relativePath));
  }
});
