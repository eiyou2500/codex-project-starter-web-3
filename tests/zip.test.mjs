import test from "node:test";
import assert from "node:assert/strict";
import {
  createZipBlob,
  ZIP_GENERATION_OPTIONS,
  ZipGenerationError,
} from "../zip.js";

class FakeZip {
  static instance;

  constructor() {
    this.entries = [];
    FakeZip.instance = this;
  }

  file(path, content) {
    this.entries.push([path, content]);
  }

  async generateAsync(options, onProgress) {
    this.options = options;
    onProgress({ percent: 42.4 });
    return { kind: "blob" };
  }
}

test("ZIP境界はrootName配下へ全entryを追加し、既存圧縮設定と進捗を維持する", async () => {
  const progress = [];
  const blob = await createZipBlob({
    rootName: "project-root",
    files: { "README.md": "# Project\n", "src/.gitkeep": "" },
  }, FakeZip, (metadata) => progress.push(metadata.percent));

  assert.deepEqual(FakeZip.instance.entries, [
    ["project-root/README.md", "# Project\n"],
    ["project-root/src/.gitkeep", ""],
  ]);
  assert.deepEqual(FakeZip.instance.options, ZIP_GENERATION_OPTIONS);
  assert.deepEqual(progress, [42.4]);
  assert.deepEqual(blob, { kind: "blob" });
});

test("JSZip不在と生成失敗を分類した安全なエラーにする", async () => {
  await assert.rejects(
    createZipBlob({ rootName: "x", files: {} }, undefined),
    (error) => error instanceof ZipGenerationError && error.code === "JSZIP_UNAVAILABLE",
  );

  class BrokenZip extends FakeZip {
    async generateAsync() {
      throw new Error("compression failed");
    }
  }
  await assert.rejects(
    createZipBlob({ rootName: "x", files: { "README.md": "x" } }, BrokenZip),
    (error) => error instanceof ZipGenerationError
      && error.code === "ZIP_GENERATION_FAILED"
      && error.cause?.message === "compression failed",
  );
});
