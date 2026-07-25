import test from "node:test";
import assert from "node:assert/strict";
import { collectDirectoryPaths, countDirectories, renderFileTree } from "../generator/tree.js";

test(".gitkeepの親と中間ディレクトリを一度だけ数える", () => {
  const paths = [
    "README.md",
    "src/.gitkeep",
    "tests/.gitkeep",
    "data/raw/.gitkeep",
    "data/raw/input.csv",
    "data/processed/output.csv",
  ];
  assert.deepEqual(
    [...collectDirectoryPaths(paths)].sort(),
    ["data", "data/processed", "data/raw", "src", "tests"],
  );
  assert.equal(countDirectories(paths), 5);
});

test("tree表示とdirectory集合は.gitkeepを隠しながら同じディレクトリを表す", () => {
  const paths = ["README.md", "src/.gitkeep", "data/raw/.gitkeep", "data/processed/result.csv"];
  const tree = renderFileTree("project", paths);
  assert.match(tree, /src\//);
  assert.match(tree, /data\//);
  assert.match(tree, /raw\//);
  assert.match(tree, /processed\//);
  assert.doesNotMatch(tree, /\.gitkeep/);
  assert.equal(countDirectories(paths), 4);
});
