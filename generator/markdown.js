

export function escapeMarkdownTableCell(value) {
  return String(value || "")
    .replace(/\r?\n/g, " ")
    .replace(/\|/g, "\\|")
    .trim();
}

export function inlineMarkdownText(value) {
  return String(value || "")
    .replace(/\r?\n+/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim();
}

export function mdMetadata(title, config, preset) {
  return [
    `# ${title}`,
    "",
    `- プロジェクト：${config.name}`,
    `- プロジェクト種別：${preset.title}`,
    `- 文書責任者：${config.owner}`,
    `- 作成日：${config.date}`,
    `- 最終確認日：${config.date}`,
    "",
  ];
}
