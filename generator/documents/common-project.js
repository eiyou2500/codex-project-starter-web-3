import { isClinicalPreset } from "../../project-config.js";
import { GENERATOR_NAME, GENERATOR_VERSION } from "../constants.js";
import { purposeForPath } from "../document-purpose.js";
import { clinicalProtocolPath, resolvedSpecificFiles } from "../file-specs.js";
import { inlineMarkdownText } from "../markdown.js";

export function authorityRows(preset, config, filePaths = []) {
  if (isClinicalPreset(preset)) {
    const protocolPath = clinicalProtocolPath(config);
    const protocolAuthority = config.protocolStatus === "approved"
      ? "組織の文書管理・倫理審査環境にある承認済み版"
      : `承認前は \`${protocolPath}\`。承認後は組織の管理環境にある承認済み版`;
    const protocolRole = config.protocolStatus === "approved"
      ? `\`${protocolPath}\`は版・承認番号・保管場所だけを示す索引`
      : `\`${protocolPath}\`は承認前の作業草案`;

    const rows = [
      ["リポジトリの目的、境界、禁止事項", "`REPOSITORY_CONTEXT.md`", "リポジトリ内の正本"],
      ["研究目的、研究デザイン、対象者、臨床的評価項目", protocolAuthority, protocolRole],
      [
        "解析対象集団、評価項目の解析上の変数化、統計モデル、感度分析",
        "結果を知る前に確定した統計解析計画",
        "`docs/STATISTICAL_ANALYSIS_PLAN.md`で作業版・確定版と参照プロトコルを管理",
      ],
      [
        "倫理審査、同意、個人情報保護、契約",
        "倫理審査・契約・個人情報保護の各正式システム",
        "`docs/RESEARCH_GOVERNANCE.md`は識別子、版、保管場所の索引",
      ],
      [
        "研究データ",
        "組織が承認したデータ保管・解析環境",
        "`data/README.md`は取扱案内のみ。実データは保存しない",
      ],
      [
        "変数名、型、単位、コード、欠測値、派生規則",
        "`docs/DATA_DICTIONARY.md`または組織のデータカタログ",
        "解析コードが参照する定義を管理",
      ],
      ["解析コードと変更履歴", "Gitリポジトリ", "コミットとタグで版を管理"],
      ["主成果物、品質ゲート、検証方法", "`QUALITY_GATES.md`", "完成判定の正本"],
      ["独立レビューの指摘と判定", "`QUALITY_REVIEW.md`", "作成担当とは分けたレビュー記録"],
    ];
    if (config.includeGoalMode && filePaths.includes("GOAL.md")) {
      rows.push([
        "現在の持続目標、完了条件、検証方法、停止条件",
        "`GOAL.md`",
        "Goal mode開始前に人間が確認する目標契約",
      ]);
      rows.push([
        "現在目標のチェックポイントと検証証拠",
        "`EVIDENCE.md`",
        "一般的なタスク一覧ではなく、GOAL-001の短い証拠索引",
      ]);
    }
    if (config.includeDecisions && filePaths.includes("DECISIONS.md")) {
      rows.push(["重要な方法上・設計上の判断と理由", "`DECISIONS.md`", "実質的な判断だけを記録"]);
    }
    rows.push(["タスク、担当者、期限、進捗", "使用する課題管理ツール", "Markdownへ二重転記しない"]);
    return rows;
  }

  const rows = [
    ["目的、スコープ、成功条件", `\`${preset.contextFile}\``, "リポジトリ内の正本"],
    ["主成果物、品質ゲート、検証方法", "`QUALITY_GATES.md`", "完成判定の正本"],
    ["独立レビューの指摘と判定", "`QUALITY_REVIEW.md`", "作成担当とは分けたレビュー記録"],
  ];

  for (const file of resolvedSpecificFiles(preset, config)) {
    if (filePaths.includes(file.path)) {
      rows.push([purposeForPath(file.path, preset), `\`${file.path}\``, "リポジトリ内の正本または案内"]);
    }
  }

  if (config.includeSensitive && filePaths.includes("docs/GOVERNANCE.md")) {
    rows.push([
      "倫理、個人情報、機密データの取扱い",
      "組織の正式規程・契約・承認記録",
      "`docs/GOVERNANCE.md`はプロジェクト固有の案内と所在を管理",
    ]);
  }
  if (config.includeGoalMode && filePaths.includes("GOAL.md")) {
    rows.push([
      "現在の持続目標、完了条件、検証方法、停止条件",
      "`GOAL.md`",
      "Goal mode開始前に人間が確認する目標契約",
    ]);
    rows.push([
      "現在目標のチェックポイントと検証証拠",
      "`EVIDENCE.md`",
      "一般的なタスク一覧ではなく、GOAL-001の短い証拠索引",
    ]);
  }
  if (config.includeDecisions && filePaths.includes("DECISIONS.md")) {
    rows.push(["重要な判断と理由", "`DECISIONS.md`", "実質的な判断だけを記録"]);
  }
  rows.push(["タスク、担当者、期限、進捗", "使用する課題管理ツール", "Markdownへ二重転記しない"]);
  return rows;
}

export function gitignoreContent(config, preset) {
  const lines = [
    "# Operating system",
    ".DS_Store",
    "Thumbs.db",
    "",
    "# Editors",
    ".vscode/",
    ".idea/",
    "*.swp",
    "",
    "# Secrets and local settings",
    ".env",
    ".env.*",
    "!.env.example",
    "*.pem",
    "*.key",
    "*.p12",
    "*.pfx",
    "credentials.*",
    "secrets/",
    "",
    "# Python",
    "__pycache__/",
    "*.py[cod]",
    ".venv/",
    "venv/",
    ".pytest_cache/",
    ".mypy_cache/",
    ".ruff_cache/",
    "",
    "# R",
    ".Rhistory",
    ".RData",
    ".Rproj.user/",
    "renv/library/",
    "",
    "# JavaScript / TypeScript",
    "node_modules/",
    "dist/",
    "build/",
    "coverage/",
    "",
    "# Temporary outputs",
    "tmp/",
    "temp/",
    "*.log",
  ];

  if (config.includeSensitive || isClinicalPreset(preset)) {
    lines.push(
      "",
      "# Sensitive or local-only data",
      ".local-data/",
      "data/**",
      "!data/README.md",
      "!data/schema/",
      "!data/schema/**",
      "!data/synthetic/",
      "!data/synthetic/**",
      "exports/private/",
      "outputs/private/",
      "",
      "# .gitignore only affects untracked files. Do not rely on it as access control.",
    );
  }

  return lines.join("\n") + "\n";
}

export function editorConfigContent() {
  return [
    "root = true",
    "",
    "[*]",
    "charset = utf-8",
    "end_of_line = lf",
    "insert_final_newline = true",
    "trim_trailing_whitespace = true",
    "indent_style = space",
    "indent_size = 2",
    "",
    "[*.md]",
    "trim_trailing_whitespace = false",
    "",
  ].join("\n");
}

export function fileTable(filePaths, preset) {
  return filePaths
    .filter((path) => !path.endsWith(".gitkeep"))
    .sort((a, b) => a.localeCompare(b, "ja"))
    .map((path) => `| \`${path}\` | ${purposeForPath(path, preset)} |`);
}

export function formatFutureItem(item) {
  const [path, condition] = String(item).split("：", 2);
  const pathLike = path.endsWith(".md") || path === "CONTRIBUTING.md";
  if (!pathLike) return item;
  return condition ? `\`${path}\`：${condition}` : `\`${path}\``;
}

export function readmeDocument(config, preset, filePaths, futureItems) {
  const contextLabel = preset.contextFile === "PROJECT_CHARTER.md"
    ? "プロジェクト・チャーター"
    : preset.contextFile === "REPOSITORY_CONTEXT.md"
      ? "リポジトリ・コンテキスト"
      : "プロジェクト・コンテキスト";
  const lines = [
    `# ${config.name}`,
    "",
    `> ${config.description}`,
    "",
    `- プロジェクト種別：${preset.title}`,
    ...(isClinicalPreset(preset) ? [
      `- 臨床研究の区分：${config.clinicalSubtypeLabel}`,
      `- 研究計画書の状態：${config.protocolStatusLabel}`,
    ] : []),
    `- 状態：${config.stage}`,
    `- 責任者：${config.owner}`,
    `- 作成日：${config.date}`,
    "",
    "## 1. 主成果物と利用者",
    "",
    `- 主成果物：${inlineMarkdownText(config.deliverable)}`,
    `- 想定利用者：${inlineMarkdownText(config.audience)}`,
    "- 完成判定：`QUALITY_GATES.md`の必須ゲートと`QUALITY_REVIEW.md`を使用する。",
    "",
    `詳細な目的、境界、対象外は [${contextLabel}](${preset.contextFile}) を確認する。README.mdは入口であり、詳細本文を複製しない。`,
    "",
    "## 2. ローカルで開始する",
    "",
    "1. ZIPを展開し、ターミナルでこのフォルダへ移動する。",
    "2. Gitを使用する場合は、次を実行する。",
    "",
    "```bash",
    "git init",
    "git add .",
    'git commit -m "Initial project setup"',
    "```",
    "",
  ];

  if (config.includeCodex) {
    lines.push(
      "3. Codex Command Line Interface（Codexコマンドライン・インターフェース）を利用できる環境で、プロジェクトのルートから次を実行する。",
      "",
      "```bash",
      "codex",
      "```",
      "",
      "4. まず開始準備を点検する。",
      "",
      "```text",
      `README.md、AGENTS.md、${preset.contextFile}、QUALITY_GATES.mdを読み、主成果物、想定利用者、正本、品質ゲート、検証方法に矛盾・未記入・判定不能な項目がないか確認してください。まだ成果物を変更せず、不足項目だけを優先順に報告してください。`,
      "```",
      "",
    );

    if (config.includeGoalMode) {
      lines.push(
        "5. 開始準備が整った後、Goal modeの計画を確認する。",
        "",
        "```text",
        "/plan README.md、GOAL.md、QUALITY_GATES.md、AGENTS.mdを読み、主成果物、品質ゲート、検証方法、独立レビュー、停止条件に矛盾や未記入がないか点検してください。開始準備が不十分なら、まだ変更せず不足項目だけを報告してください。",
        "```",
        "",
        "6. 内容を確認した後、品質改善ループを開始する。",
        "",
        "```text",
        "/goal GOAL.mdの一つの目標を完了してください。QUALITY_GATES.mdを合否基準とし、未達ゲートの選択→最小変更→検証→EVIDENCE.md更新を反復してください。節目ではQUALITY_REVIEW.mdの手順に従う独立レビューを要求し、CriticalまたはMajorの未解決指摘、または停止条件があれば完成扱いにしないでください。",
        "```",
        "",
      );
    } else {
      lines.push(
        "5. 作業は、最も重大な未達ゲートを一つずつ修正し、検証して進める。完成候補になったら、新しいCodexスレッドまたは人間に`QUALITY_REVIEW.md`の独立レビューを依頼する。",
        "",
      );
    }
  } else {
    lines.push("3. 文書の未記入項目を埋め、`QUALITY_GATES.md`に沿って成果物と検証証拠を作成する。", "");
  }

  lines.push(
    "## 3. 品質判定の流れ",
    "",
    "```text",
    "成果物を作成",
    "  ↓",
    "機械的・再現可能な検証",
    "  ↓",
    "独立レビュー（最初は編集せず欠陥を報告）",
    "  ↓",
    "Critical・Majorを修正",
    "  ↓",
    "回帰確認と再レビュー",
    "  ↓",
    "全品質ゲートPASS＋人間の最終判断",
    "```",
    "",
    "反復回数、文章量、ファイル数は完成の証拠ではない。品質ゲートと検証証拠で判断する。",
    "",
    "## 4. 文書と権威ある正本の関係",
    "",
    "| 情報 | 権威ある正本 | リポジトリ内の役割 |",
    "|---|---|---|",
    ...authorityRows(preset, config, filePaths).map(([information, authority, repository]) => `| ${information} | ${authority} | ${repository} |`),
    "",
    "## 5. ファイル構成",
    "",
    "| ファイル | 目的 |",
    "|---|---|",
    ...fileTable(filePaths, preset),
    "",
    "`project-manifest.json`は生成時のプリセットとオプションを記録する来歴であり、要求・研究計画・品質判定・意思決定の正本ではない。",
    "",
    "## 6. 条件が発生したら追加する文書",
    "",
    ...(futureItems.length ? futureItems.map((item) => `- ${formatFutureItem(item)}`) : ["- 現在の設定で追加候補はない。"]),
    "",
    "## 7. 重要な注意",
    "",
    "- タスク、担当者、期限、日々の進捗は、原則として課題管理ツールを正本とする。",
    "- 個人情報、患者情報、認証情報、秘密鍵をリポジトリへ保存しない。",
    "- `.gitignore`は誤操作を減らす補助であり、アクセス制御や承認済み保管環境の代替ではない。",
    "- 承認済み文書が別の管理環境にある場合、その正式版を正本とする。",
    "- 作成担当の自己評価だけで公開・提出・配備を決めない。",
  );

  return lines.join("\n") + "\n";
}

export function projectManifestDocument(config, preset, generatedFiles) {
  const manifest = {
    schema_version: 4,
    generator: {
      name: GENERATOR_NAME,
      version: GENERATOR_VERSION,
      generated_on: config.date,
    },
    project: {
      name: config.name,
      project_type: preset.id,
      project_type_label: preset.title,
      stage: config.stage,
      owner: config.owner,
      ...(isClinicalPreset(preset) ? {
        clinical_subtype: config.clinicalSubtype,
        clinical_subtype_label: config.clinicalSubtypeLabel,
        protocol_status: config.protocolStatus,
        protocol_status_label: config.protocolStatusLabel,
      } : {}),
    },
    options: {
      codex: config.includeCodex,
      goal_mode: config.includeGoalMode,
      sensitive_or_confidential_data: config.includeSensitive,
      collaboration: config.includeCollaboration,
      decision_log: config.includeDecisions,
      work_directories: config.includeWorkdirs,
      reproducibility_guide: config.includeReproducibility,
      quality_review_mode: config.reviewMode,
    },
    quality: {
      deliverable: config.deliverable,
      audience: config.audience,
      gates: "QUALITY_GATES.md",
      review: "QUALITY_REVIEW.md",
    },
    ...(config.includeGoalMode ? {
      goal: {
        contract: "GOAL.md",
        evidence_log: "EVIDENCE.md",
        status: "requires_human_review_before_start",
      },
    } : {}),
    generated_files: generatedFiles,
    note: "This manifest records generator provenance. It is not the source of truth for project requirements, research approvals, or decisions.",
  };
  return JSON.stringify(manifest, null, 2) + "\n";
}
