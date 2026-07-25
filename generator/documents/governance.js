import { TODO_PLACEHOLDER as TODO, isClinicalPreset } from "../../project-config.js";
import { mdMetadata } from "../markdown.js";

export function governanceDocument(config, preset) {
  const lines = mdMetadata("倫理・プライバシー・データガバナンス", config, preset);
  lines.push(
    "> この文書は、組織の正式な規程、倫理審査文書、契約、法令上の記録を置き換えません。正本への案内と、このプロジェクト固有の取扱いを記録します。",
    "",
    "## 1. 対象となる情報",
    "",
    "| 情報 | 機密区分 | 個人識別性 | 正本・保管場所 |",
    "|---|---|---|---|",
    `| ${TODO} | ${TODO} | あり／なし | ${TODO} |`,
    "",
    "## 2. 利用目的と許容範囲",
    "",
    "- 利用目的：" + TODO,
    "- 禁止される利用：" + TODO,
    "- 二次利用条件：" + TODO,
    "",
    "## 3. アクセス",
    "",
    "| 役割 | アクセスできる情報 | 承認者 | 記録方法 |",
    "|---|---|---|---|",
    `| ${TODO} | ${TODO} | ${TODO} | ${TODO} |`,
    "",
    "## 4. 保管、共有、削除",
    "",
    "- 承認された保管場所：" + TODO,
    "- 共有方法：" + TODO,
    "- 保存期間：" + TODO,
    "- 削除方法：" + TODO,
    "",
    "## 5. AI利用",
    "",
    "- AIへ入力してよい情報：" + TODO,
    "- 入力してはいけない情報：個人を識別できる情報、患者情報、認証情報、契約上禁止された情報",
    "- AI出力の確認者：" + TODO,
    "",
    "## 6. 正式文書へのリンク",
    "",
    "| 文書 | 識別子・版 | 保管場所 |",
    "|---|---|---|",
    `| ${TODO} | ${TODO} | ${TODO} |`,
    "",
    "## 7. 情報事故",
    "",
    "- 初動：" + TODO,
    "- 報告先：" + TODO,
    "- 記録方法：" + TODO,
  );
  return lines.join("\n") + "\n";
}

export function filePathForDataDictionary(preset) {
  return ["clinical-research", "data-analysis"].includes(preset.id)
    ? "`docs/DATA_DICTIONARY.md`"
    : "該当するデータ定義またはスキーマ";
}

export function dataReadmeDocument(config, preset) {
  const lines = [
    "# Data directory",
    "",
    "> このディレクトリには、患者・研究対象者・職員・顧客などを識別できる実データを保存しません。`.gitignore`は誤操作を減らす補助であり、アクセス制御や承認済み保管環境の代替ではありません。",
    "",
    "## 1. 権威あるデータの保管場所",
    "",
    "- 保管環境：" + TODO,
    "- データ管理責任者：" + TODO,
    "- アクセス申請先：" + TODO,
    "- 解析時の読込・マウント方法：" + TODO,
    "",
    "## 2. このディレクトリへ保存してよいもの",
    "",
    "- `README.md`などの案内",
    "- `schema/`内の機密情報を含まないスキーマ・検証規則",
    "- `synthetic/`内の再識別不能で、公開・共有が許可された合成データ",
    "",
    "## 3. 保存してはいけないもの",
    "",
    "- 実患者・実研究対象者の行単位データ",
    "- 対応表、再識別鍵、直接識別子、自由記載原文",
    "- 契約または組織規程でGit管理が禁止されたデータ",
    "- 認証情報、秘密鍵、接続文字列",
    "",
    "## 4. 合成・公開データを置く前の確認",
    "",
    "- 個人を再識別できないこと。",
    "- 元データの値を単に置換しただけではないこと。",
    "- 公開・共有条件を確認したこと。",
    "- ファイル内にパス、識別子、コメントなどの機密情報が残っていないこと。",
    "",
    "## 5. 関連文書",
    "",
    `- ${isClinicalPreset(preset) ? "`docs/DATA_MANAGEMENT_PLAN.md`" : "`docs/GOVERNANCE.md`"}`,
    `- ${filePathForDataDictionary(preset)}`,
  ];
  return lines.join("\n") + "\n";
}
