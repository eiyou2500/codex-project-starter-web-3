export const ZIP_GENERATION_OPTIONS = Object.freeze({
  type: "blob",
  compression: "DEFLATE",
  compressionOptions: Object.freeze({ level: 6 }),
  platform: "UNIX",
});

export class ZipGenerationError extends Error {
  constructor(code, message, cause) {
    super(message, cause ? { cause } : undefined);
    this.name = "ZipGenerationError";
    this.code = code;
  }
}

/**
 * @param {{rootName: string, files: Record<string, string>}} project
 * @param {Function|undefined} JSZipConstructor
 * @param {(metadata: {percent: number}) => void} [onProgress]
 * @returns {Promise<Blob>}
 */
export async function createZipBlob(project, JSZipConstructor, onProgress = () => {}) {
  if (typeof JSZipConstructor !== "function") {
    throw new ZipGenerationError("JSZIP_UNAVAILABLE", "ZIP生成ライブラリを読み込めませんでした。");
  }
  if (!project || typeof project.rootName !== "string" || !project.files) {
    throw new ZipGenerationError("INVALID_PROJECT", "ZIPへ追加するプロジェクトが不正です。");
  }

  try {
    const zip = new JSZipConstructor();
    for (const [path, content] of Object.entries(project.files)) {
      zip.file(`${project.rootName}/${path}`, content);
    }
    return await zip.generateAsync(ZIP_GENERATION_OPTIONS, onProgress);
  } catch (error) {
    if (error instanceof ZipGenerationError) throw error;
    throw new ZipGenerationError("ZIP_GENERATION_FAILED", "ZIPの生成に失敗しました。", error);
  }
}
