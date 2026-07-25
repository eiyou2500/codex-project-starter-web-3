# AGENTS.md

この指示は、Codex Project Starter Web v3のリポジトリ全体に適用する。変更量ではなく、`QUALITY_GATES.md`と検証証拠で完成を判断する。

## 1. 常に確認する文書

1. `README.md`
2. `PROJECT_CONTEXT.md`
3. `QUALITY_GATES.md`

## 2. 作業内容に応じて確認する文書

- プリセット、品質既定値、Goal推奨：`templates.js`
- 臨床研究区分、計画書状態、レビュー方式：`project-options.js`
- raw入力と生成用設定：`project-config.js`
- 生成条件と組立順：`generator/build-project.js`、`generator/file-specs.js`
- 生成するMarkdownと正本関係：`generator/documents/`
- 画面構造と入力順：`index.html`
- 表示とレスポンシブ設計：`styles.css`
- 入力と描画：`app.js`。開始準備、種別別draft、ZIP境界：`readiness.js`、`preset-draft.js`、`zip.js`
- 重要な設計判断：`DECISIONS.md`
- 期待動作と生成契約：`tests/`、`tests/fixtures/generator-contract.json`
- 独立レビューと未解決指摘：`QUALITY_REVIEW.md`

無関係なファイルを機械的にすべて読まない。

## 3. 情報の正本

| 情報 | 正本 |
|---|---|
| 目的、スコープ、成功条件 | `PROJECT_CONTEXT.md` |
| 種別、品質既定値、Goal推奨 | `templates.js` |
| 臨床研究区分、計画書状態、レビュー方式 | `project-options.js` |
| Markdown本文 | `generator/documents/` |
| 生成条件と組立順 | `generator/build-project.js`、`generator/file-specs.js` |
| 画面構造 | `index.html` |
| 表示 | `styles.css` |
| 画面操作 | `app.js` |
| 開始準備、種別別draft、ZIP生成 | `readiness.js`、`preset-draft.js`、`zip.js` |
| 期待動作と生成契約 | `tests/`、`tests/fixtures/generator-contract.json` |
| このWebツールの品質判定 | `QUALITY_GATES.md` |
| 独立レビュー | `QUALITY_REVIEW.md` |
| 重要判断 | `DECISIONS.md` |

## 4. 実装原則

- v1の開始しやすさと、v2.1の堅牢な生成ロジックを両立する。
- Goal modeを初期オンにしない。
- Goal modeは、明確な成果物、3件以上の判定可能なゲート、2件以上の具体的検証、停止条件がある場合だけ開始可能にする。
- `QUALITY_GATES.md`と`QUALITY_REVIEW.md`は全プロジェクトで生成する。
- 作成とレビューを同じ文脈で混ぜない。レビューは初回に成果物を直接編集せず、欠陥と根拠を報告する。
- ビルド工程、フレームワーク、サーバー側処理を追加しない。
- GitHub Pagesのサブパスで動くよう相対パスを維持する。
- 外部コンテンツ配信ネットワーク、解析タグ、入力送信を追加しない。
- 利用者入力を`innerHTML`へ直接代入しない。
- ZIPパスに絶対パス、親ディレクトリ参照、危険な区切り文字を許さない。
- Goal mode選択時も、未確認の`.codex/config.toml`設定を生成しない。
- 文書数を増やすことを成果としない。
- 正式文書、作業草案、索引を混同しない。
- 患者情報、個人情報、認証情報、秘密鍵をコード、テスト、プレビューへ入れない。

## 5. 変更時の整合性

新しいプリセット、オプション、文書builderを追加する場合、次を同じ変更単位で更新する。

1. `templates.js`または`project-options.js`
2. `generator/document-builders.js`と該当する`generator/documents/`
3. `generator/build-project.js`または`generator/file-specs.js`
4. 必要な場合だけ`index.html`と`app.js`
5. プレビュー表示
6. 該当する`tests/*.test.mjs`と生成契約試験
7. `README.md`

`generator.js`は互換ファサードとして保ち、文書本文や条件分岐を戻さない。構造整理だけを理由に生成契約fixtureを更新しない。

Goal modeを変更する場合は、`GOAL.md`、`EVIDENCE.md`、`AGENTS.md`、READMEの開始手順、manifest、開始準備チェックを同時に確認する。

## 6. 検証

```bash
npm run verify
```

加えて、ブラウザで次を確認する。

- 12カードが一度だけ表示される。
- 種別変更時に、種別ごとの入力内容を不必要に失わない。
- Goal modeは初期オフである。
- Goal modeを選び、開始準備が不足する場合はダウンロードできない。
- 通常モードでは、準備不足の注意を表示しつつZIPを生成できる。
- 臨床研究以外では臨床設定が隠れる。
- 画面入力がプレビューとZIPへ一致して反映される。
- 通常モードでは`GOAL.md`と`EVIDENCE.md`を生成しない。
- Goal modeでは`GOAL.md`と`EVIDENCE.md`を生成し、`PROGRESS.md`と`.codex/config.toml`を生成しない。
- モバイル幅で横スクロールがない。
- GitHub PagesのサブパスでCSS、JavaScript、画像、JSZipを読み込める。

## 7. 完了条件

- `QUALITY_GATES.md`の必須ゲートが証拠付きでPASSである。
- `QUALITY_REVIEW.md`にCriticalまたはMajorの未解決指摘がない。
- 自動テスト、構文確認、画面操作、ZIP展開確認が成功する。
- READMEと実装が一致する。
- 残る制約を明示する。
