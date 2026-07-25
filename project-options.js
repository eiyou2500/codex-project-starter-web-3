export const CLINICAL_SUBTYPES = [
  {
    id: "retrospective-observational",
    label: "既存データを用いる観察研究",
    description: "電子カルテ、レジストリ、請求情報など、すでに存在するデータを用いる研究。",
  },
  {
    id: "prospective-observational",
    label: "前向き観察研究",
    description: "研究開始後に対象者を登録し、介入せずに観察・追跡する研究。",
  },
  {
    id: "non-drug-interventional",
    label: "非薬物を含む介入研究",
    description: "栄養、教育、ケア手順などの介入を研究目的で割り付ける研究。",
  },
  {
    id: "regulated-trial",
    label: "医薬品・医療機器などの臨床試験",
    description: "医薬品、医療機器などについて、規制・品質管理・安全性管理を伴う臨床試験。",
  },
];

export const PROTOCOL_STATUSES = [
  {
    id: "draft",
    label: "作成中・未承認",
    description: "リポジトリ内に作業草案を置き、承認後は正式保管環境を正本に切り替えます。",
  },
  {
    id: "approved",
    label: "承認済み文書が別の管理環境にある",
    description: "内容を複製せず、版・承認番号・保管場所を示す索引だけを生成します。",
  },
];

export const REVIEW_MODES = [
  {
    id: "separate-codex-human",
    label: "別のCodexスレッドでレビューし、自分が最終承認",
    description: "作成スレッドとレビュー文脈を分け、レビュー側は編集せず欠陥だけを報告します。個人利用の推奨設定です。",
  },
  {
    id: "human",
    label: "自分または共同者がレビュー",
    description: "人工知能による独立レビューを使わず、人間が品質ゲートと成果物を確認します。",
  },
  {
    id: "separate-codex",
    label: "別のCodexスレッドでレビュー",
    description: "別スレッドが品質ゲートに照らして欠陥を報告します。最終的な公開・提出判断は人間が行います。",
  },
];

export function optionById(options, id) {
  return options.find((option) => option.id === id) || options[0];
}
