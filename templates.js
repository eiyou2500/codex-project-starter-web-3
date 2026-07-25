import {
  CLINICAL_SUBTYPES,
  PROTOCOL_STATUSES,
  REVIEW_MODES,
} from "./project-options.js";

export {
  CLINICAL_SUBTYPES,
  PROTOCOL_STATUSES,
  REVIEW_MODES,
} from "./project-options.js";

/**
 * @typedef {object} PresetFileSpec
 * @property {string} path
 * @property {string} template
 */

/**
 * @typedef {object} PresetQuality
 * @property {string} deliverable
 * @property {string} audience
 * @property {string[]} gates
 * @property {string[]} verification
 * @property {string[]} reviewFocus
 */

/**
 * @typedef {object} PresetDefinition
 * @property {string} id
 * @property {number} number
 * @property {string} title
 * @property {string} icon
 * @property {string} tone
 * @property {string} when
 * @property {string} contextFile
 * @property {PresetFileSpec[]} specificFiles
 * @property {string[]} directories
 * @property {string[]} later
 * @property {boolean} decisionsRecommended
 * @property {boolean} reproducibilityRecommended
 * @property {boolean} [sensitiveRecommended]
 * @property {boolean} [mandatorySensitive]
 * @property {string[]} guardrails
 * @property {PresetQuality} quality
 * @property {{pauseConditions: string[]}} goal
 * @property {boolean} goalRecommended
 */

/** @type {Array<Omit<PresetDefinition, "quality"|"goal"|"goalRecommended">>} */
const BASE_PRESETS = [
  {
    id: "software",
    number: 1,
    title: "ソフトウェア・アプリ開発",
    icon: "</>",
    tone: "blue",
    when: "機能を持つアプリやツールを作る",
    contextFile: "PROJECT_CONTEXT.md",
    specificFiles: [{ path: "docs/REQUIREMENTS.md", template: "requirements" }],
    directories: ["src/.gitkeep", "tests/.gitkeep"],
    later: ["docs/ARCHITECTURE.md", "docs/TESTING.md", "docs/RUNBOOK.md"],
    decisionsRecommended: true,
    reproducibilityRecommended: false,
    guardrails: [
      "既存の動作を変更するときは、要求と受入条件を先に確認する。",
      "変更後は利用可能なテスト、静的解析、ビルドを実行する。",
      "依存関係を追加するときは、採用理由と代替案を記録する。",
    ],
  },
  {
    id: "data-analysis",
    number: 2,
    title: "データ分析",
    icon: "▥",
    tone: "green",
    when: "データから結果や示唆を出す",
    contextFile: "PROJECT_CONTEXT.md",
    specificFiles: [
      { path: "docs/ANALYSIS_PLAN.md", template: "analysisPlan" },
      { path: "docs/DATA_DICTIONARY.md", template: "dataDictionary" },
    ],
    directories: [
      "data/raw/.gitkeep",
      "data/processed/.gitkeep",
      "notebooks/.gitkeep",
      "scripts/.gitkeep",
      "outputs/.gitkeep",
    ],
    later: ["docs/DATA_MANAGEMENT_PLAN.md", "docs/REPRODUCIBILITY.md"],
    decisionsRecommended: false,
    reproducibilityRecommended: true,
    guardrails: [
      "原データを上書きせず、加工データは再生成できるようにする。",
      "変数の意味、単位、欠測値、除外基準を推測で補わない。",
      "解析計画の変更は、結果を確認した後の変更かどうかを明示する。",
    ],
  },
  {
    id: "ai-ml",
    number: 3,
    title: "人工知能・機械学習モデル開発",
    icon: "✦",
    tone: "purple",
    when: "学習・推論モデルを作る",
    contextFile: "PROJECT_CONTEXT.md",
    specificFiles: [
      { path: "docs/EXPERIMENTS.md", template: "experiments" },
    ],
    directories: [
      "data/raw/.gitkeep",
      "data/processed/.gitkeep",
      "notebooks/.gitkeep",
      "src/.gitkeep",
      "models/.gitkeep",
      "tests/.gitkeep",
      "outputs/.gitkeep",
    ],
    later: ["docs/MODEL_EVALUATION.md", "docs/DEPLOYMENT.md", "docs/MONITORING.md"],
    decisionsRecommended: true,
    reproducibilityRecommended: true,
    guardrails: [
      "学習、検証、最終評価のデータを混同しない。",
      "指標の改善だけでなく、データ漏洩、過学習、外的妥当性を確認する。",
      "乱数、環境、データ版、モデル版を再現できる形で記録する。",
    ],
  },
  {
    id: "basic-research",
    number: 4,
    title: "基礎研究",
    icon: "⚗",
    tone: "blue",
    when: "仮説検証、実験、観察を行う",
    contextFile: "PROJECT_CONTEXT.md",
    specificFiles: [
      { path: "docs/RESEARCH_PLAN.md", template: "researchPlan" },
      { path: "docs/METHODS.md", template: "methods" },
    ],
    directories: [
      "data/raw/.gitkeep",
      "data/processed/.gitkeep",
      "experiments/.gitkeep",
      "protocols/.gitkeep",
      "scripts/.gitkeep",
      "outputs/.gitkeep",
    ],
    later: ["docs/ANALYSIS_PLAN.md", "docs/DATA_MANAGEMENT_PLAN.md", "docs/REPRODUCIBILITY.md"],
    decisionsRecommended: true,
    reproducibilityRecommended: true,
    guardrails: [
      "仮説、事前計画、観察結果、事後解釈を区別する。",
      "試薬、機器、ロット、条件、除外、逸脱を追跡できるようにする。",
      "実験記録の正本が電子実験ノートにある場合は、Markdownへ複製しない。",
    ],
  },
  {
    id: "clinical-research",
    number: 5,
    title: "臨床研究",
    icon: "✚",
    tone: "red",
    when: "観察研究、介入研究、患者データを扱う",
    contextFile: "REPOSITORY_CONTEXT.md",
    specificFiles: [],
    directories: [
      "data/schema/.gitkeep",
      "data/synthetic/.gitkeep",
      "scripts/.gitkeep",
      "outputs/.gitkeep",
    ],
    later: [],
    mandatorySensitive: true,
    decisionsRecommended: true,
    reproducibilityRecommended: true,
    guardrails: [
      "患者または研究対象者を識別できる情報を、Codex、GitHub、公開AIサービスへ入力しない。",
      "承認済み文書の正式版は、組織の管理された文書保管環境を正本とする。",
      "結果を見た後に主要評価項目や解析方法を変更するときは、変更理由と時点を明記する。",
      "医学的、統計的、倫理的判断は、資格と権限を持つ人間の確認なしに確定しない。",
    ],
  },
  {
    id: "systematic-review",
    number: 6,
    title: "システマティックレビュー・文献調査",
    icon: "▤",
    tone: "blue",
    when: "文献を体系的に集めて評価する",
    contextFile: "PROJECT_CONTEXT.md",
    specificFiles: [
      { path: "docs/PROTOCOL.md", template: "reviewProtocol" },
      { path: "docs/SOURCE_LOG.md", template: "sourceLog" },
    ],
    directories: ["searches/.gitkeep", "screening/.gitkeep", "extraction/.gitkeep", "outputs/.gitkeep"],
    later: ["docs/RISK_OF_BIAS.md", "docs/ANALYSIS_PLAN.md", "docs/REPRODUCIBILITY.md"],
    decisionsRecommended: true,
    reproducibilityRecommended: true,
    guardrails: [
      "引用、デジタルオブジェクト識別子、書誌情報を原文または信頼できるデータベースで照合する。",
      "架空の文献を追加しない。確認できない文献は未確認として扱う。",
      "検索式、検索日、対象データベース、除外理由を再現できる形で記録する。",
    ],
  },
  {
    id: "healthcare-qi",
    number: 7,
    title: "医療機関の業務改善・品質改善",
    icon: "▦",
    tone: "orange",
    when: "業務フローや指標を改善する",
    contextFile: "PROJECT_CHARTER.md",
    specificFiles: [{ path: "docs/METRICS_DEFINITION.md", template: "metricsDefinition" }],
    directories: ["process-maps/.gitkeep", "reports/.gitkeep"],
    later: ["docs/RISK_REGISTER.md", "docs/STANDARD_OPERATING_PROCEDURE.md"],
    sensitiveRecommended: true,
    decisionsRecommended: true,
    reproducibilityRecommended: false,
    guardrails: [
      "品質改善と研究の位置づけを、組織の基準に従って確認する。",
      "患者情報を扱う場合は、集計、仮名化、アクセス権、保管場所を先に定める。",
      "指標の改善が診療の安全性や公平性を損なっていないか確認する。",
    ],
  },
  {
    id: "education",
    number: 8,
    title: "教育・授業・教材開発",
    icon: "◆",
    tone: "purple",
    when: "授業、教材、学習設計を作る",
    contextFile: "PROJECT_CONTEXT.md",
    specificFiles: [
      { path: "docs/SYLLABUS.md", template: "syllabus" },
      { path: "docs/LEARNING_OBJECTIVES.md", template: "learningObjectives" },
    ],
    directories: ["materials/.gitkeep", "assessments/.gitkeep", "references/.gitkeep"],
    later: ["docs/ASSESSMENT_PLAN.md", "docs/RUBRIC.md", "docs/ACCESSIBILITY.md"],
    decisionsRecommended: false,
    reproducibilityRecommended: false,
    guardrails: [
      "学習目標、学習活動、評価方法を対応させる。",
      "学生の個人情報、成績、未公開試験問題をAIへ入力しない。",
      "生成した教材の事実、引用、著作権、アクセシビリティを確認する。",
    ],
  },
  {
    id: "writing",
    number: 9,
    title: "論文・書籍・報告書・コンテンツ制作",
    icon: "▧",
    tone: "blue",
    when: "書くこと自体が主成果物",
    contextFile: "PROJECT_CONTEXT.md",
    specificFiles: [
      { path: "docs/OUTLINE.md", template: "outline" },
      { path: "docs/EDITORIAL_POLICY.md", template: "editorialPolicy" },
    ],
    directories: ["drafts/.gitkeep", "sources/.gitkeep", "figures/.gitkeep", "exports/.gitkeep"],
    later: ["docs/FACT_CHECK.md", "docs/WRITING_GUIDE.md"],
    decisionsRecommended: false,
    reproducibilityRecommended: false,
    guardrails: [
      "意味、数値、引用、出典を保持し、確認できない内容を事実として補わない。",
      "文章の改善と内容上の変更を区別する。",
      "引用元、図表、著作権、利益相反を追跡できるようにする。",
    ],
  },
  {
    id: "product",
    number: 10,
    title: "製品企画・事業開発",
    icon: "●",
    tone: "teal",
    when: "事業仮説、顧客価値、製品要求を整理する",
    contextFile: "PROJECT_CHARTER.md",
    specificFiles: [{ path: "docs/PRD.md", template: "prd" }],
    directories: ["research/.gitkeep", "prototypes/.gitkeep", "reports/.gitkeep"],
    later: ["docs/ROADMAP.md", "docs/METRICS.md", "docs/RISK_REGISTER.md"],
    decisionsRecommended: true,
    reproducibilityRecommended: false,
    guardrails: [
      "顧客の発言、観察事実、仮説、意思決定を区別する。",
      "要求と実装案を混同せず、受入条件を明示する。",
      "頻繁に変わる進捗や優先順位は課題管理ツールを正本とする。",
    ],
  },
  {
    id: "organization",
    number: 11,
    title: "組織運営・院内プロジェクト",
    icon: "▥",
    tone: "green",
    when: "会議体、役割、意思決定、運用を整理する",
    contextFile: "PROJECT_CHARTER.md",
    specificFiles: [{ path: "docs/RISK_REGISTER.md", template: "riskRegister" }],
    directories: ["meeting-materials/.gitkeep", "reports/.gitkeep"],
    later: ["docs/RUNBOOK.md", "docs/HANDOVER.md", "CONTRIBUTING.md"],
    sensitiveRecommended: true,
    decisionsRecommended: true,
    reproducibilityRecommended: false,
    guardrails: [
      "提案、承認、決定、実行の権限を区別する。",
      "会議録を意思決定記録の代替にせず、確定判断だけを意思決定記録へ残す。",
      "個人情報、職員情報、機密情報を扱う場合は、組織の保管・共有規則を優先する。",
    ],
  },
  {
    id: "personal-knowledge",
    number: 12,
    title: "個人の知識管理・長期プロジェクト",
    icon: "▣",
    tone: "purple",
    when: "自分の知識や計画を育てる",
    contextFile: "PROJECT_CONTEXT.md",
    specificFiles: [],
    directories: ["notes/.gitkeep", "sources/.gitkeep", "archive/.gitkeep"],
    later: ["docs/REVIEW_CADENCE.md", "docs/SOURCE_POLICY.md"],
    decisionsRecommended: false,
    reproducibilityRecommended: false,
    guardrails: [
      "新しい分類やファイルを増やす前に、既存の正本へ統合できないか確認する。",
      "一時的なタスクと長期的な知識を同じ場所で管理しない。",
      "定期的に、利用していない文書を統合または廃止する。",
    ],
  },
];

const GOAL_PAUSE_CONDITIONS = Object.freeze({
  "software": [
    "要求または受入条件が曖昧・矛盾しており、実装方針を一意に決められない。",
    "本番配備、外部送信、課金、データ削除など、明示的承認が必要な操作が発生する。"
  ],
  "data-analysis": [
    "変数定義、対象基準、主要評価指標が不明で、解析結果に影響する。",
    "結果を見た後の解析計画変更、個人情報の持込み、外部送信が必要になる。"
  ],
  "ai-ml": [
    "評価指標または成功基準が未定義である。",
    "個人情報、権利未確認データ、外部サービスへのデータ送信が必要になる。"
  ],
  "basic-research": [
    "新たなウェットラボ実験、試料操作、機器操作など、Codexが実行できない作業が必要になる。",
    "仮説・除外・方法の変更に研究責任者の判断が必要になる。"
  ],
  "clinical-research": [
    "研究目的、主要評価項目、estimand、解析対象集団、統計手法、除外基準の変更が必要になる。",
    "患者情報、対応表、未承認データへのアクセス、倫理・医学・統計上の確定判断が必要になる。",
    "承認済み文書との矛盾、承認範囲外の処理、外部システムへの送信が見つかる。"
  ],
  "systematic-review": [
    "適格基準の解釈が曖昧で、採否が結論に影響する。",
    "リスク・オブ・バイアスなど専門的判断を自動確定する必要がある。"
  ],
  "healthcare-qi": [
    "患者対応、診療手順、アクセス権、正式運用を変更する承認が必要になる。",
    "品質改善か研究かの位置づけ、個人情報利用、倫理上の判断が未確定である。"
  ],
  "education": [
    "学生の個人情報、成績、未公開試験問題へのアクセスが必要になる。",
    "最終的な成績判定、教育上の例外措置、著作権許諾の判断が必要になる。"
  ],
  "writing": [
    "根拠を確認できない重要主張を補う必要がある。",
    "著者の見解、法的確認、投稿・公開など、本人の最終判断が必要になる。"
  ],
  "product": [
    "契約、支出、顧客への連絡、公開、価格決定など権限を要する行為が必要になる。",
    "顧客価値や優先順位を一意に決める根拠が不足している。"
  ],
  "organization": [
    "人事、患者情報、契約、予算、組織権限に関する正式決定が必要になる。",
    "院内規程または正式決定と矛盾する可能性がある。"
  ],
  "personal-knowledge": [
    "内容が不明なファイルを削除または大幅に統合する必要がある。",
    "非公開情報を外部サービスへ送る必要がある。"
  ]
});

export const QUALITY_DEFAULTS = Object.freeze({
  software: {
    deliverable: "主要利用フローが動作し、受入条件と検証証拠がそろったアプリケーションまたはツール",
    audience: "実際に利用するユーザーと保守担当者",
    gates: [
      "P0の受入条件が実装と対応し、未達項目がない。",
      "単体試験、統合試験、静的解析、ビルドのうち利用可能な検証が成功する。",
      "主要利用フロー、空状態、入力エラー、失敗時の表示を実際に確認している。",
      "既存機能に重大な回帰がなく、変更範囲外の挙動を不必要に変えていない。",
      "アクセシビリティ、セキュリティ、性能について対象範囲の重大欠陥がない。",
      "別レビューでCriticalまたはMajorの未解決指摘がない。",
    ],
    verification: [
      "プロジェクトで定義したテスト、静的解析、ビルドを実行する。",
      "受入条件ごとに、操作結果または自動試験を証拠として対応付ける。",
      "主要画面または主要コマンドを実環境で通し、失敗経路も確認する。",
    ],
    reviewFocus: [
      "要求漏れと誤った受入条件解釈",
      "回帰、例外処理、境界値、状態遷移",
      "保守性、不要な複雑性、セキュリティ上の重大欠陥",
      "利用者にとっての分かりにくさとアクセシビリティ",
    ],
  },
  "data-analysis": {
    deliverable: "入力から主要な表・図・結果まで再実行でき、妥当性確認を終えた解析成果物",
    audience: "意思決定者、解析担当者、結果を再利用する研究者または実務担当者",
    gates: [
      "入力データの件数、一意性、欠測、除外件数を説明できる。",
      "データ辞書と実際の型、単位、コード、欠測値、派生規則が一致する。",
      "原データを変更せず、入力から主要出力まで先頭から再実行できる。",
      "主要結果を独立した計算または別経路で照合している。",
      "主要仮定、感度分析、限界が結果の強さに見合って記載されている。",
      "表、図、本文の母数・数値・単位が一致し、別レビューで重大な未解決指摘がない。",
    ],
    verification: [
      "解析をクリーンな状態から再実行し、主要出力を再生成する。",
      "件数、欠測、除外、主要集計を独立した確認コードまたは手計算で照合する。",
      "表・図・本文の数値と解析ログを突合する。",
    ],
    reviewFocus: [
      "対象集団、除外、分母、欠測処理の誤り",
      "変数定義、単位、時間軸、データ結合の不整合",
      "結果から支持されない因果・一般化・過度な断定",
      "再現不能な手作業と結果選択の偏り",
    ],
  },
  "ai-ml": {
    deliverable: "データ漏洩を避けた再現可能なモデル、独立評価、エラー分析、利用上の限界を含む評価パッケージ",
    audience: "モデルを採否判断する担当者、実装者、影響を受ける利用者",
    gates: [
      "学習、検証、最終評価の境界が明確で、データ漏洩がない。",
      "単純なベースラインと比較し、採用理由を説明できる。",
      "未使用の最終評価データで事前定義した指標を評価している。",
      "データ版、コード版、設定、乱数、環境を固定して再実行できる。",
      "主要な失敗例、サブグループ、分布変化、校正または不確実性を確認している。",
      "別レビューで評価設計、漏洩、過学習、限界に重大な未解決指摘がない。",
    ],
    verification: [
      "固定した設定で学習・評価を再実行し、許容範囲内で結果を再現する。",
      "分割前処理、特徴生成、ハイパーパラメータ探索に最終評価データが混入していないか確認する。",
      "ベースライン、候補モデル、主要サブグループの結果を同じ評価コードで比較する。",
    ],
    reviewFocus: [
      "データ漏洩、重複、時間的逆転、不適切な分割",
      "評価指標と実利用目的の不一致",
      "過学習、校正不良、サブグループ性能、外的妥当性",
      "モデルの限界を隠す選択的な報告",
    ],
  },
  "basic-research": {
    deliverable: "仮説、方法、解析、結果、代替説明を追跡でき、次の実験判断に使える再現可能な研究パッケージ",
    audience: "研究責任者、共同研究者、追試または次段階を担当する研究者",
    gates: [
      "仮説、事前計画、観察結果、事後解釈が区別されている。",
      "材料、試薬、機器、条件、対照、ロット、除外、逸脱を追跡できる。",
      "生データから主要結果までの由来と変換手順が明確である。",
      "品質管理、対照、反復、統計的または計算上の妥当性確認を行っている。",
      "結果に対する代替説明、失敗条件、限界が検討されている。",
      "別レビューで方法・解析・解釈に重大な未解決指摘がない。",
    ],
    verification: [
      "利用可能な解析またはシミュレーションを先頭から再実行する。",
      "研究計画、方法、実験記録、解析結果の識別子と条件を突合する。",
      "主要結論が対照、反復、品質管理の結果と矛盾しないか確認する。",
    ],
    reviewFocus: [
      "事後仮説を事前仮説として扱っていないか",
      "対照、反復、除外、バッチ、測定品質の不足",
      "データ処理・図表・統計と結論の不整合",
      "代替説明と再現性上の盲点",
    ],
  },
  "clinical-research": {
    deliverable: "正式文書との版対応、解析計画、変数定義、再現可能なコード、検証証拠が整合した研究解析パッケージ",
    audience: "研究責任者、統計解析担当者、共同研究者、監査または再解析を行う担当者",
    gates: [
      "研究計画書、統計解析計画、データ辞書の目的・評価項目・識別子・版が整合する。",
      "解析対象集団、除外、評価項目の変数化、欠測、多重性、感度分析が事前に明確である。",
      "研究データの保管・アクセス・加工履歴が承認範囲と一致し、識別可能情報をGitへ保存していない。",
      "合成データまたは承認環境で、入力から主要出力まで再実行できる。",
      "計画からの逸脱、結果確認後の変更、未確定事項が明示されている。",
      "統計的・医学的内容を権限ある人間が確認し、重大な未解決指摘がない。",
    ],
    verification: [
      "正式文書の版・承認番号・保管場所とリポジトリ内の索引を照合する。",
      "評価項目識別子、変数定義、解析コード、表・図の対応を突合する。",
      "合成データまたは承認された環境で解析と主要妥当性確認を実行する。",
    ],
    reviewFocus: [
      "プロトコル、統計解析計画、データ辞書の不整合",
      "解析対象、除外、欠測、時間起点、評価項目導出の誤り",
      "結果確認後の変更、選択的報告、過度な因果解釈",
      "個人情報、承認範囲、正式版管理上の問題",
    ],
  },
  "systematic-review": {
    deliverable: "検索、重複除去、選択、抽出、評価、統合を再現でき、結論を根拠へ追跡できるレビュー成果物",
    audience: "レビューの読者、査読者、更新または再解析を行う研究者",
    gates: [
      "レビュー質問、適格基準、主要アウトカムが事前プロトコルと整合する。",
      "データベース、検索式、検索日、エクスポート版を再現できる。",
      "重複除去、採否、除外理由、関連報告の統合を追跡できる。",
      "主要な書誌情報、数値、引用を原文で確認している。",
      "バイアス評価と統合方法が研究デザインとデータに適合する。",
      "フロー図、表、本文の件数と結論が一致し、別レビューで重大な未解決指摘がない。",
    ],
    verification: [
      "保存した検索式と入力から検索履歴・件数を再構成する。",
      "採用・除外記録を標本抽出して原文と照合する。",
      "フロー図、抽出表、統合結果、本文の件数・数値を突合する。",
    ],
    reviewFocus: [
      "検索漏れ、適格基準の一貫しない適用、重複報告",
      "原文未確認の引用、抽出誤り、単位・時点の不整合",
      "バイアス評価・統合手法・異質性の扱い",
      "エビデンスの強さを超えた結論",
    ],
  },
  "healthcare-qi": {
    deliverable: "目的、指標、介入案、安全性、実装条件、評価方法がそろい、責任者が実施判断できる改善パッケージ",
    audience: "実施責任者、現場職員、患者安全・品質管理担当者",
    gates: [
      "改善目的、対象業務、対象集団、基準時点が具体的である。",
      "結果指標、プロセス指標、バランシング指標の定義とデータ品質を確認している。",
      "介入と期待する作用機序が明確で、小規模に検証可能である。",
      "患者安全、公平性、業務負荷、情報管理への影響を評価している。",
      "実施責任、承認経路、停止条件、評価時点が明確である。",
      "現場または別レビューで実行不能・危険な重大指摘がない。",
    ],
    verification: [
      "チャーターと指標定義の対象、分母・分子、期間、責任者を突合する。",
      "想定ワークフローを机上または小規模なテストで確認する。",
      "安全性・公平性・業務負荷のバランシング指標を確認する。",
    ],
    reviewFocus: [
      "指標の操作可能性、分母変更、回帰・季節性などの誤解",
      "患者安全、公平性、現場負荷への意図しない影響",
      "改善活動と研究の位置づけ、承認・責任の曖昧さ",
      "実装不能な計画と持続可能性の不足",
    ],
  },
  education: {
    deliverable: "学習目標、活動、評価、教材が整合し、対象学習者が実際に利用できる授業・教材パッケージ",
    audience: "対象学習者、授業担当者、教材を再利用する教育者",
    gates: [
      "各学習目標に対応する活動と評価があり、難易度が整合する。",
      "主要な事実、数値、引用、図表を信頼できる根拠で確認している。",
      "教材・演習・評価を実際に通し、時間と手順が成立する。",
      "対象学習者の前提知識、認知負荷、用語説明が適切である。",
      "アクセシビリティ、著作権、個人情報、未公開試験問題を確認している。",
      "別レビューまたは試行で重大な誤解・欠落・利用障害がない。",
    ],
    verification: [
      "学習目標と活動・評価の対応表を確認する。",
      "教材のリンク、引用、演習、所要時間を通読・試行する。",
      "対象学習者の視点で理解困難箇所とアクセシビリティを確認する。",
    ],
    reviewFocus: [
      "目標・活動・評価の不整合",
      "誤情報、未定義用語、過剰な認知負荷",
      "評価の妥当性、公平性、採点可能性",
      "アクセシビリティ、著作権、実施時間",
    ],
  },
  writing: {
    deliverable: "想定読者に主要結論が明確に伝わり、主張・根拠・限界・引用を検証した公開または提出可能な原稿",
    audience: "成果物を実際に読む読者、査読者、意思決定者",
    gates: [
      "主要結論と各節の役割が明確で、論旨が一貫している。",
      "重要な主張、数値、引用、図表を原資料へ追跡できる。",
      "主張の強さが根拠の強さに見合い、反論・代替説明・限界を扱っている。",
      "重複、論理の飛躍、不要な前置き、用語不統一がない。",
      "想定読者が主要結論と次の行動を一読で理解できる。",
      "別レビューでCriticalまたはMajorの未解決指摘がなく、人間が最終承認している。",
    ],
    verification: [
      "アウトラインと原稿を照合し、欠落・重複・論理の飛躍を確認する。",
      "主張、数値、引用、図表を原資料と照合する。",
      "別スレッドまたは人間が、内容を編集せず品質ゲートに沿ってレビューする。",
    ],
    reviewFocus: [
      "中心命題、論理構造、反論・限界の不足",
      "根拠が支持しない主張、引用の誤用、数値不一致",
      "読者に伝わらない抽象表現、冗長性、重要情報の埋没",
      "事実変更を伴う編集と著者判断の混同",
    ],
  },
  product: {
    deliverable: "顧客課題、仮説、P0要求、受入条件、検証結果、主要リスクがそろった意思決定可能な製品企画",
    audience: "製品責任者、実装担当者、意思決定者、対象顧客",
    gates: [
      "顧客の観察事実、解釈、仮説、要求、実装案を区別している。",
      "P0要求に対象利用者、価値、受入条件、対象外が定義されている。",
      "重要仮説を実際の顧客情報または検証可能な方法で確認している。",
      "プロトタイプまたは資料を主要利用シナリオに沿って評価している。",
      "成功指標、失敗条件、主要リスク、次の意思決定が明確である。",
      "別レビューで問題設定・優先順位・実現可能性に重大な未解決指摘がない。",
    ],
    verification: [
      "チャーターと製品要求文書の目的、顧客、P0要求、対象外を突合する。",
      "主要シナリオでプロトタイプまたは意思決定資料を確認する。",
      "各重要仮説に証拠、未検証表示、次の検証方法があるか確認する。",
    ],
    reviewFocus: [
      "解く価値のない問題、架空の顧客ニーズ、選択的な証拠",
      "要求と実装案の混同、不明確な受入条件",
      "実現可能性、採用障壁、運用費、法的・セキュリティリスク",
      "成功指標と事業・顧客価値の不一致",
    ],
  },
  organization: {
    deliverable: "目的、役割、意思決定権、リスク、運用、引き継ぎが明確で、責任者が承認できる組織プロジェクト案",
    audience: "承認者、実行責任者、関係部門、引き継ぎ先",
    gates: [
      "目的、成果物、対象外、期限、責任者が具体的である。",
      "提案・承認・決定・実行・エスカレーションの権限が区別されている。",
      "主要リスクに責任者、予防策、発生時対応、見直し時点がある。",
      "現場の業務負荷、依存関係、資源、採用・定着条件を評価している。",
      "運用、停止、引き継ぎ、成果評価の方法が明確である。",
      "関係者または別レビューで実行不能・責任空白の重大指摘がない。",
    ],
    verification: [
      "チャーターとリスク台帳の役割、承認経路、依存関係を突合する。",
      "典型・例外・障害シナリオで意思決定とエスカレーションを確認する。",
      "実行担当者の視点で、必要資源・負荷・引き継ぎ可能性を確認する。",
    ],
    reviewFocus: [
      "責任者不在、権限競合、承認経路の欠落",
      "現場負荷、依存関係、抵抗、持続可能性の過小評価",
      "リスクの責任移転と実行不能な対策",
      "成果指標と組織目的の不一致",
    ],
  },
  "personal-knowledge": {
    deliverable: "主要情報へ迷わず到達でき、出典・正本・見直し時点が分かる重複の少ない個人知識基盤",
    audience: "将来の自分と、必要に応じて引き継ぐ相手",
    gates: [
      "READMEまたは索引から主要な情報群へ到達できる。",
      "同じ情報の正本が複数なく、重複・孤立ファイルが整理されている。",
      "重要な外部情報に出典と確認日がある。",
      "一時的なタスクと長期的な知識が分離されている。",
      "古い情報の見直し・アーカイブ・削除規則がある。",
      "標本確認でリンク切れ、古い索引、意味不明な分類がない。",
    ],
    verification: [
      "READMEから主要情報へ実際にたどり、リンク切れと孤立ファイルを確認する。",
      "重複候補を検索し、正本と参照の関係を確認する。",
      "無作為に選んだ情報の出典・確認日・現在性を点検する。",
    ],
    reviewFocus: [
      "分類の複雑化、重複、孤立、検索不能",
      "出典不明、古い情報、事実と個人メモの混同",
      "タスク管理と知識管理の混在",
      "維持できない見直し規則と過剰な文書化",
    ],
  },
});

const GOAL_RECOMMENDED_PRESETS = new Set([
  "software",
  "data-analysis",
  "ai-ml",
  "systematic-review",
]);

/** @type {PresetDefinition[]} */
export const PRESETS = BASE_PRESETS.map((preset) => ({
  ...preset,
  goal: { pauseConditions: GOAL_PAUSE_CONDITIONS[preset.id] },
  quality: QUALITY_DEFAULTS[preset.id],
  goalRecommended: GOAL_RECOMMENDED_PRESETS.has(preset.id),
}));

export const QUICK_CHOICES = [
  { label: "動くもの", presetId: "software" },
  { label: "解析結果", presetId: "data-analysis" },
  { label: "学習・予測モデル", presetId: "ai-ml" },
  { label: "実験・研究知見", presetId: "basic-research" },
  { label: "患者データを含む研究", presetId: "clinical-research" },
  { label: "文献を体系的に評価", presetId: "systematic-review" },
  { label: "医療業務を改善", presetId: "healthcare-qi" },
  { label: "授業・教材", presetId: "education" },
  { label: "文章が成果物", presetId: "writing" },
  { label: "製品・事業の構想", presetId: "product" },
  { label: "院内・組織運営", presetId: "organization" },
  { label: "自分用の蓄積", presetId: "personal-knowledge" },
];
