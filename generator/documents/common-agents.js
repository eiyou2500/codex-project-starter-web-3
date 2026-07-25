

export function readWhenForPath(path) {
  const rules = {
    "QUALITY_GATES.md": "主成果物、品質基準、検証方法、合格判定を確認・変更する作業",
    "QUALITY_REVIEW.md": "独立レビュー、指摘対応、再レビューを行う作業",
    "GOAL.md": "Goal modeの目的、完了条件、停止条件を確認・変更する作業",
    "EVIDENCE.md": "現在のGoalの品質ゲート状態と検証証拠を確認する作業",
    "DECISIONS.md": "既存の判断を変更する、または過去の選択理由を確認する作業",
    "docs/REQUIREMENTS.md": "機能、受入条件、利用者への影響を変更する作業",
    "docs/ANALYSIS_PLAN.md": "解析対象、除外、前処理、統計・可視化方法を変更する作業",
    "docs/DATA_DICTIONARY.md": "変数、単位、コード、欠測値、派生規則を扱う作業",
    "docs/EXPERIMENTS.md": "モデル実験、データ分割、指標、採否判断に関する作業",
    "docs/REPRODUCIBILITY.md": "環境、実行順、再現性、引き継ぎに関する作業",
    "docs/RESEARCH_PLAN.md": "仮説、実験デザイン、対照、除外を変更する作業",
    "docs/METHODS.md": "材料、試薬、機器、手順、品質管理を変更する作業",
    "docs/PROTOCOL.md": "レビュー質問、適格基準、検索・選択方法を変更する作業",
    "docs/PROTOCOL_DRAFT.md": "研究目的、デザイン、対象、評価項目を変更する承認前の作業",
    "docs/PROTOCOL_INDEX.md": "承認済み研究計画書の版、承認番号、保管場所を確認・更新する作業",
    "docs/STATISTICAL_ANALYSIS_PLAN.md": "解析集団、評価項目の変数化、統計モデル、欠測、感度分析に関する作業",
    "docs/DATA_MANAGEMENT_PLAN.md": "データ収集、保管、アクセス、品質管理、保存・廃棄に関する作業",
    "docs/RESEARCH_GOVERNANCE.md": "倫理審査、同意、個人情報、AI利用、契約に関する作業",
    "docs/MONITORING_PLAN.md": "研究実施状況、重要データ、逸脱、モニタリングに関する作業",
    "docs/SAFETY_MANAGEMENT.md": "有害事象、安全性情報、緊急報告に関する作業",
    "docs/QUALITY_MANAGEMENT.md": "重要品質要因、リスク、教育、是正・予防措置に関する作業",
    "docs/RANDOMIZATION_AND_BLINDING.md": "割付、盲検化、緊急開鍵に関する作業",
    "docs/SOURCE_LOG.md": "文献の確認、採用・除外、重複・関連報告を扱う作業",
    "docs/METRICS_DEFINITION.md": "業務改善指標の定義、分母・分子、測定方法を変更する作業",
    "docs/SYLLABUS.md": "授業内容、日程、評価、教材を変更する作業",
    "docs/LEARNING_OBJECTIVES.md": "学習目標と評価の対応を変更する作業",
    "docs/OUTLINE.md": "文章の全体構成、節の役割、論旨を変更する作業",
    "docs/EDITORIAL_POLICY.md": "事実確認、引用、文体、レビュー、AI利用に関する作業",
    "docs/PRD.md": "顧客課題、製品要求、受入条件を変更する作業",
    "docs/RISK_REGISTER.md": "組織上・運用上のリスクと対応を変更する作業",
    "docs/GOVERNANCE.md": "個人情報、機密情報、倫理、契約に関する作業",
    "data/README.md": "データの配置、持込み、出力、合成データに関する作業",
  };
  return rules[path] || "この文書が定義する対象を変更する作業";
}

export function agentsDocument(config, preset, filePaths) {
  const excluded = new Set(["QUALITY_GATES.md", "QUALITY_REVIEW.md", "GOAL.md", "EVIDENCE.md"]);
  const conditionalPaths = filePaths
    .filter((path) => (
      path === "DECISIONS.md"
      || path === "data/README.md"
      || path.startsWith("docs/")
    ))
    .filter((path) => !path.endsWith(".gitkeep") && !excluded.has(path))
    .sort((a, b) => a.localeCompare(b, "ja"));

  const lines = [
    "# AGENTS.md",
    "",
    `この指示は、プロジェクト「${config.name}」のリポジトリ全体に適用する。成果物の量や作業時間ではなく、品質ゲートと検証証拠で完成を判断する。`,
    "",
    "## 1. 常に確認する文書",
    "",
    "1. `README.md`：入口、権威ある正本、開始方法を確認する。",
    "2. `" + preset.contextFile + "`：目的、境界、対象外を確認する。",
    "3. `QUALITY_GATES.md`：主成果物、想定利用者、必須品質基準、検証方法を確認する。",
  ];

  if (config.includeGoalMode) {
    lines.push(
      "4. `GOAL.md`：現在の一つの持続目標と停止条件を確認する。",
      "5. `EVIDENCE.md`：未達ゲートと既存の検証証拠を確認する。",
    );
  }

  lines.push(
    "",
    "## 2. 作業内容に応じて確認する文書",
    "",
    ...conditionalPaths.map((path) => "- `" + path + "`：" + readWhenForPath(path)),
    "- `QUALITY_REVIEW.md`：独立レビューの実施、指摘対応、再レビューを行う場合。",
    "",
    "無関係な文書を機械的にすべて読まない。必要な正本が不明な場合は、README.mdの正本表を優先する。",
    "",
    "## 3. 品質優先の作業規則",
    "",
    "- 主成果物、想定利用者、品質ゲートが曖昧なまま実装・解析・執筆を始めない。",
    "- 一度に一つの欠陥または未達ゲートを扱い、最小限の変更と検証を同じ単位で行う。",
    "- 形式チェックの成功を、内容の正確性、目的適合性、利用可能性の合格と混同しない。",
    "- 同じ根本原因に対して同じ操作を繰り返さない。失敗後は原因仮説または検証方法を変える。",
    "- 品質ゲートを結果確認後に都合よく緩めない。変更が必要なら人間へ戻す。",
    "- 未確認事項、既知の限界、検証失敗を隠して完成扱いにしない。",
    "",
    "## 4. 作成とレビューの分離",
    "",
    `- レビュー方式：${config.reviewModeLabel}`,
    "- 作成担当は自己点検を行ってよいが、それだけで最終合格を宣言しない。",
    "- 独立レビューは、可能な限り別のCodexスレッドまたは別の人間が行う。",
    "- レビュー担当は最初のレビューでは成果物を編集せず、Critical、Major、Minorの欠陥と根拠だけを `QUALITY_REVIEW.md` に記録する。",
    "- CriticalまたはMajorの指摘を修正した後は、関連ゲートと影響範囲を再検証する。",
    "- 公開、提出、配備、正式運用の最終判断は人間が行う。",
    "",
  );

  let section = 5;
  if (config.includeGoalMode) {
    lines.push(
      `## ${section}. Goal modeでの品質改善ループ`,
      "",
      "- ファイルが存在するだけではGoal modeを開始しない。利用者が `/goal` を実行した場合だけ継続作業を開始する。",
      "- 一つのGoalに無関係なバックログを混ぜない。",
      "- 未達ゲートの選択、最小変更、検証、`EVIDENCE.md`更新を一単位として反復する。",
      "- 節目では作成スレッドを止め、`QUALITY_REVIEW.md`の手順に従う独立レビューを要求する。",
      "- CriticalまたはMajorの未解決指摘があれば完成を宣言しない。",
      "- `GOAL.md`の停止条件に該当したら、変更を続けず、必要な判断と証拠を報告する。",
      "",
    );
    section += 1;
  }

  lines.push(
    `## ${section}. 権威ある正本と矛盾の扱い`,
    "",
    "- 一つの情報には一つの権威ある正本だけを置く。ほかの文書では識別子、版、リンクで参照する。",
    "- 承認済み文書、組織の正式規程、契約、倫理審査記録がリポジトリ外にある場合、それらを優先する。",
    "- 文書間の矛盾を推測で統合しない。矛盾箇所、影響、確認責任者を変更前に示す。",
    "",
    `## ${section + 1}. 基本方針`,
    "",
    "- 既存の意味、数値、単位、引用、識別子を保持し、確認できない情報を事実として追加しない。",
    "- 静的な方針と、頻繁に変化するタスク・進捗を同じ文書に混在させない。",
    "- 新しいMarkdownファイルは、独立した読者、責任者、更新契機がある場合だけ作成する。",
    "- 認証情報、秘密鍵、個人を識別できる情報、患者情報をリポジトリへ保存しない。",
    "- 変更範囲を依頼内容または現在のGoalに限定し、無関係な全面改稿を行わない。",
    "",
    `## ${section + 2}. このプロジェクト固有の注意`,
    "",
    ...preset.guardrails.map((item) => `- ${item}`),
    "",
    `## ${section + 3}. 標準作業手順`,
    "",
    "1. 主成果物、利用者、対象範囲、品質ゲートを確認する。",
    "2. 権威ある正本と必要な文書だけを読む。",
    "3. 最も重大な欠陥または未達ゲートを一つ選ぶ。",
    "4. 必要最小限の変更を行う。",
    "5. 対応する検証を実行し、証拠を残す。",
    "6. 独立レビューで欠陥を分類する。",
    "7. Critical・Majorを修正し、回帰確認を行う。",
    "8. すべての必須ゲートが証拠付きでPASSになった場合だけ完成候補と報告する。",
    "",
    `## ${section + 4}. 完了条件`,
    "",
    "- `QUALITY_GATES.md`の必須ゲートが証拠付きでPASSである。",
    "- `QUALITY_REVIEW.md`にCriticalまたはMajorの未解決指摘がない。",
    "- 権威ある正本と成果物の整合性が確認されている。",
    "- 仮定、制約、未確認事項、既知の限界を明示している。",
    "- 人間が最終判断を行うための成果物と証拠がそろっている。",
  );

  return lines.join("\n") + "\n";
}
