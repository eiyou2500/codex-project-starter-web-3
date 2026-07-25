/**
 * @typedef {object} FilePlanEntry
 * @property {string} path POSIX形式のプロジェクト内相対パス。
 * @property {string} content 生成するファイル本文。
 */

export class FilePlanError extends Error {
  constructor(code, message, filePath = "") {
    super(message);
    this.name = "FilePlanError";
    this.code = code;
    this.path = filePath;
  }
}

function pathKey(filePath) {
  return filePath.normalize("NFKC").toLowerCase();
}

export function validateProjectFilePath(filePath) {
  if (typeof filePath !== "string" || filePath.length === 0) {
    throw new FilePlanError("EMPTY_PATH", "生成ファイルのパスが空です。", String(filePath || ""));
  }
  if (filePath.includes("\0")) {
    throw new FilePlanError("NUL_IN_PATH", `生成ファイルのパスにNUL文字を使用できません: ${filePath}`, filePath);
  }
  if (filePath.includes("\\")) {
    throw new FilePlanError("BACKSLASH_PATH", `生成ファイルのパスにはPOSIX形式を使用してください: ${filePath}`, filePath);
  }
  if (filePath.startsWith("/") || /^[A-Za-z]:\//.test(filePath)) {
    throw new FilePlanError("ABSOLUTE_PATH", `生成ファイルに絶対パスを使用できません: ${filePath}`, filePath);
  }

  const segments = filePath.split("/");
  if (segments.some((segment) => segment === "" || segment === "." || segment === "..")) {
    throw new FilePlanError("UNSAFE_SEGMENT", `生成ファイルのパスに空要素、.、..を使用できません: ${filePath}`, filePath);
  }
  return filePath;
}

function collidesAsFileAndDirectory(left, right) {
  return left.startsWith(`${right}/`) || right.startsWith(`${left}/`);
}

export function validateNextFilePlanPath(entries, filePath) {
  validateProjectFilePath(filePath);
  const nextKey = pathKey(filePath);

  for (const entry of entries) {
    if (entry.path === filePath) {
      throw new FilePlanError("DUPLICATE_PATH", `同じ生成ファイルパスが重複しています: ${filePath}`, filePath);
    }
    if (pathKey(entry.path) === nextKey) {
      throw new FilePlanError(
        "CASE_COLLISION",
        `大小文字またはUnicode正規化だけが異なる生成ファイルパスが衝突しています: ${entry.path} / ${filePath}`,
        filePath,
      );
    }
    if (collidesAsFileAndDirectory(entry.path, filePath)) {
      throw new FilePlanError(
        "FILE_DIRECTORY_COLLISION",
        `生成ファイルとディレクトリのパスが衝突しています: ${entry.path} / ${filePath}`,
        filePath,
      );
    }
  }
}

/**
 * パスを検証してから本文を生成し、計画へ追加する。
 * @param {FilePlanEntry[]} entries
 * @param {string} filePath
 * @param {string|(() => string)} contentOrFactory
 * @returns {FilePlanEntry}
 */
export function addFilePlanEntry(entries, filePath, contentOrFactory) {
  validateNextFilePlanPath(entries, filePath);
  const content = typeof contentOrFactory === "function" ? contentOrFactory() : contentOrFactory;
  if (typeof content !== "string") {
    throw new FilePlanError("INVALID_CONTENT", `生成ファイル本文は文字列である必要があります: ${filePath}`, filePath);
  }
  if (content.length === 0 && !filePath.endsWith(".gitkeep")) {
    throw new FilePlanError("EMPTY_CONTENT", `.gitkeep以外の生成ファイルを空にできません: ${filePath}`, filePath);
  }
  const entry = { path: filePath, content };
  entries.push(entry);
  return entry;
}

/**
 * @param {FilePlanEntry[]} entries
 * @returns {Record<string, string>}
 */
export function materializeFilePlan(entries) {
  const validated = [];
  for (const entry of entries) {
    addFilePlanEntry(validated, entry.path, entry.content);
  }
  return Object.fromEntries(validated.map((entry) => [entry.path, entry.content]));
}
