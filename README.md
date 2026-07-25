# Codex Project Starter Web v3.0

プロジェクト種別を選び、主成果物、想定利用者、品質ゲート、検証方法を確認すると、ローカルでCodexプロジェクトを開始できるZIPをブラウザ内で生成する個人用の静的Webツールです。

v3の中心はGoal modeではありません。**完成と呼べる条件を先に定義し、作成・検証・独立レビュー・修正・回帰確認を通じて、成果物の完成度を上げること**です。Goal modeは、目標と検証が具体化できた場合だけ任意で追加します。

## v3の設計

### 1. プロジェクト種別を最初に選ぶ

12種類のプリセットから、最終的に何を完成させるかに基づいて選びます。

- ソフトウェア・アプリ開発
- データ分析
- 人工知能・機械学習モデル開発
- 基礎研究
- 臨床研究
- システマティックレビュー・文献調査
- 医療機関の業務改善・品質改善
- 教育・授業・教材開発
- 論文・書籍・報告書・コンテンツ制作
- 製品企画・事業開発
- 組織運営・院内プロジェクト
- 個人の知識管理・長期プロジェクト

### 2. 品質ゲートを全プロジェクトで生成する

すべてのZIPに次を生成します。

- `QUALITY_GATES.md`：主成果物、想定利用者、必須品質基準、検証方法、完成判定
- `QUALITY_REVIEW.md`：作成担当とは分けたレビュー、重大度別の指摘、再レビュー結果

品質ゲートは平均点方式ではありません。必須ゲートが一つでもFAILなら、完成扱いにしません。

### 3. 作成とレビューを分ける

既定では、作成に使ったCodexスレッドとは別のスレッドで成果物をレビューし、利用者が最終承認します。初回レビューでは成果物を直接修正せず、Critical、Major、Minorの欠陥と根拠を報告します。

### 4. Goal modeは初期オフ

Goal modeは、ソフトウェア、データ分析、人工知能・機械学習、システマティックレビューなど、客観的な検証を定義しやすいプロジェクトで有効です。一方、企画初期、探索的研究、組織運営、個人知識管理などでは、人間との対話を優先します。

Goal modeを選択した場合だけ、次を追加します。

- `GOAL.md`：一つの持続目標、完了条件、停止条件
- `EVIDENCE.md`：現在のGoalに対する短い検証証拠の索引

未記入や判定不能な品質基準が残る場合、画面はGoal modeを含むZIPのダウンロードを停止します。通常モードのZIPは生成できます。

### 5. 正式文書と作業文書を分ける

承認済み研究計画書、倫理審査結果、契約、研究データなどが組織の管理環境にある場合、それらを権威ある正本とします。リポジトリ内のMarkdownは、作業草案または正式文書への索引として扱います。

臨床研究では、研究計画書の状態に応じて次を分けます。

- 作成中・未承認：`docs/PROTOCOL_DRAFT.md`
- 承認済み文書が別環境にある：`docs/PROTOCOL_INDEX.md`

臨床研究は4区分に分岐しますが、これはv3全体の中心ではありません。すべてのプロジェクト種別に、それぞれ固有の品質ゲートとレビュー重点を設定しています。

## 主な機能

- 12種類のプロジェクト・プリセット
- 種別固有の主成果物、想定利用者、品質ゲート、検証方法、レビュー重点
- `AGENTS.md`の条件付き生成
- `QUALITY_GATES.md`と`QUALITY_REVIEW.md`の常時生成
- Goal mode利用時の`GOAL.md`と`EVIDENCE.md`
- Goal開始準備の画面内チェック
- 意思決定記録、再現性文書、共同編集規則、作業用フォルダの任意追加
- 4種類の臨床研究区分と2種類の研究計画書状態
- 機密データ領域のGit除外と`data/README.md`
- 生成来歴を記録する`project-manifest.json`
- ブラウザ内ZIP生成
- サーバー側保存、データベース、ビルド工程なし

入力内容を外部へ送信する処理は実装していません。ページを再読み込みすると入力内容は失われます。患者情報、個人情報、認証情報、秘密鍵は画面にも入力しないでください。

## ローカルで確認する

検証にはNode.jsとnpm、機密データ除外試験にはGitを使用します。画面確認には任意の静的HTTPサーバーを使用できます。

```bash
python3 -m http.server 8000
```

ブラウザで`http://localhost:8000`を開きます。ECMAScript Modules（ECMAScriptモジュール）を使用するため、`index.html`を直接開くのではなく、ローカルサーバーを使用してください。

## GitHub Pagesで公開する

1. GitHubで新しいリポジトリを作成します。
2. このフォルダの内容を`main`ブランチのルートへpushします。
3. リポジトリの`Settings`から`Pages`を開きます。
4. `Source`で`Deploy from a branch`を選びます。
5. Branchを`main`、Folderを`/(root)`に設定して保存します。

`.nojekyll`を同梱し、CSS、JavaScript、画像、JSZipは相対パスで読み込みます。

## 生成したZIPから始める

```bash
git init
git add .
git commit -m "Initial project setup"
codex
```

通常モードでは、まず生成された`README.md`、`AGENTS.md`、コンテキスト文書、`QUALITY_GATES.md`を確認します。成果物が完成候補になったら、新しいCodexスレッドまたは人間へ`QUALITY_REVIEW.md`に沿った独立レビューを依頼します。

Goal modeを選んだ場合は、`GOAL.md`の開始前チェックを確認してから、対応するCodex環境でGoalを開始します。ファイルがあるだけではGoalを開始しません。

## 生成例

通常モードの主な構成は次のとおりです。

```text
project/
├── README.md
├── PROJECT_CONTEXT.md
├── AGENTS.md
├── QUALITY_GATES.md
├── QUALITY_REVIEW.md
├── project-manifest.json
├── docs/
└── 作業用フォルダ/
```

Goal modeを選択した場合だけ、次が加わります。

```text
├── GOAL.md
└── EVIDENCE.md
```

## ソース構成

```text
codex-project-starter-web/
├── index.html
├── styles.css
├── app.js                    # Document Object Model操作とイベント配線
├── templates.js              # プリセット本文と品質既定値
├── project-options.js        # 選択肢と識別子検索
├── project-config.js         # raw入力の生成用正規化
├── readiness.js              # 開始準備判定
├── preset-draft.js           # 種別別入力とGoal自動・手動状態
├── zip.js                    # JSZip境界
├── generator.js              # 互換ファサード
├── generator/                # file plan、組立、文書builder
│   └── documents/
├── scripts/
├── test-support/
├── tests/
├── assets/
├── vendor/
├── README.md
├── PROJECT_CONTEXT.md
├── AGENTS.md
├── DECISIONS.md
├── QUALITY_GATES.md
├── QUALITY_REVIEW.md
├── .nojekyll
└── package.json
```

## 変更する場所

| 変更内容 | 主な更新箇所 |
|---|---|
| 種別、品質既定値、Goal推奨 | `templates.js` |
| 臨床研究区分、計画書状態、レビュー方式 | `project-options.js` |
| raw入力と生成用設定の正規化 | `project-config.js` |
| 生成ファイルの条件と組立順 | `generator/build-project.js`、`generator/file-specs.js` |
| 生成するMarkdown本文 | `generator/documents/` |
| 画面構造 | `index.html` |
| 表示とレスポンシブ設計 | `styles.css` |
| 入力、描画、イベント配線 | `app.js` |
| 開始準備、種別別draft、ZIP生成 | `readiness.js`、`preset-draft.js`、`zip.js` |
| 期待動作と生成契約 | `tests/`、`tests/fixtures/generator-contract.json` |
| 重要な設計判断 | `DECISIONS.md` |

新しいプリセットや文書builderを追加するときは、定義、builder map、生成条件、契約試験を同じ変更単位で更新します。`generator.js`は既存importを保つ互換ファサードなので、文書本文を置きません。

## テスト

追加パッケージは不要です。Node.js、npm、Gitが利用できる環境で次を実行します。

```bash
npm run verify
```

`npm run verify`は、vendorを除くfirst-party JavaScriptと試験コードの構文確認後に全試験を実行します。個別には次を使用できます。

```bash
npm run check
npm test
```

テストは、全12プリセットの通常・Goal両モード、品質文書、独立レビュー、任意ファイル、臨床研究分岐、機密データ除外、生成来歴、安全なパス、開始準備、Goal draft、ディレクトリ数、ZIP境界を検証します。

生成Markdownを意図的に変更した場合だけ、差分を人間が確認したうえで次を実行し、契約fixtureを更新します。構造整理だけでfixtureを更新してはいけません。

```bash
node scripts/update-contract-fixture.mjs
```

## 制約

- 品質ゲートの既定値は有力な出発点であり、個別プロジェクトの受入条件を代替しません。
- 別のCodexスレッドによるレビューは文脈の分離であり、完全な統計的独立性や専門家査読を保証しません。
- 人間の最終承認を自動化しません。
- GitHub Pagesへ公開したソースは閲覧できます。秘密情報を保存しないでください。
- `.gitignore`はアクセス制御ではありません。
- 生成する研究・業務文書は、組織の正式な承認、法務、倫理、規制、情報セキュリティ手続きを代替しません。
