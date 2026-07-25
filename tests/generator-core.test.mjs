import test from "node:test";
import assert from "node:assert/strict";
import { PRESETS } from "../templates.js";
import { buildProjectFiles, renderFileTree, slugifyProjectName } from "../generator.js";
import { assertSafeProject, baseConfig, manifestOf, preset } from "../test-support/project-fixtures.mjs";

test("通常モードが既定で、全プリセットに品質ゲートと独立レビューを生成する", () => {
  for (const item of PRESETS) {
    const project = buildProjectFiles(item, baseConfig);
    const paths = Object.keys(project.files);

    assert.ok(paths.includes("README.md"), item.id);
    assert.ok(paths.includes(item.contextFile), item.id);
    assert.ok(paths.includes("AGENTS.md"), item.id);
    assert.ok(paths.includes("QUALITY_GATES.md"), item.id);
    assert.ok(paths.includes("QUALITY_REVIEW.md"), item.id);
    assert.ok(paths.includes("project-manifest.json"), item.id);
    assert.ok(paths.includes(".gitignore"), item.id);
    assert.ok(paths.includes(".editorconfig"), item.id);
    assert.equal(paths.includes("GOAL.md"), false, item.id);
    assert.equal(paths.includes("EVIDENCE.md"), false, item.id);
    assert.equal(paths.includes("PROGRESS.md"), false, item.id);
    assert.equal(paths.includes(".codex/config.toml"), false, item.id);
    assertSafeProject(project, item.id);

    assert.match(project.files["QUALITY_GATES.md"], /平均点で相殺せず/);
    assert.match(project.files["QUALITY_GATES.md"], /CriticalまたはMajorの未解決指摘がない/);
    assert.match(project.files["QUALITY_REVIEW.md"], /成果物を編集せずに独立レビュー/);
    assert.match(project.files["AGENTS.md"], /作成とレビューの分離/);
    assert.match(project.files["README.md"], /全品質ゲートPASS＋人間の最終判断/);

    const manifest = manifestOf(project);
    assert.equal(manifest.schema_version, 4, item.id);
    assert.equal(manifest.generator.version, "3.0.0", item.id);
    assert.equal(manifest.project.project_type, item.id, item.id);
    assert.equal(manifest.options.goal_mode, false, item.id);
    assert.equal(manifest.quality.gates, "QUALITY_GATES.md", item.id);
    assert.equal(Object.hasOwn(manifest, "goal"), false, item.id);
  }
});

test("Goal modeは明示的に選んだ場合だけGOAL.mdとEVIDENCE.mdを生成する", () => {
  const normal = buildProjectFiles(preset("software"), baseConfig);
  assert.equal(normal.config.includeGoalMode, false);
  assert.equal(Object.hasOwn(normal.files, "GOAL.md"), false);
  assert.equal(Object.hasOwn(normal.files, "EVIDENCE.md"), false);

  const goal = buildProjectFiles(preset("software"), {
    ...baseConfig,
    includeGoalMode: true,
  });
  assert.equal(goal.config.includeGoalMode, true);
  assert.ok(goal.files["GOAL.md"]);
  assert.ok(goal.files["EVIDENCE.md"]);
  assert.equal(Object.hasOwn(goal.files, "PROGRESS.md"), false);
  assert.equal(Object.hasOwn(goal.files, ".codex/config.toml"), false);
  assert.match(goal.files["GOAL.md"], /QUALITY_GATES\.mdの必須ゲート/);
  assert.match(goal.files["GOAL.md"], /別スレッドまたは人間によるレビュー/);
  assert.match(goal.files["GOAL.md"], /同じ根本原因による実質的に同一の失敗が3回/);
  assert.match(goal.files["EVIDENCE.md"], /一般的なタスク一覧、長いログ、会議録は書きません/);
  assert.match(goal.files["AGENTS.md"], /利用者が `\/goal` を実行した場合だけ/);

  const manifest = manifestOf(goal);
  assert.equal(manifest.options.goal_mode, true);
  assert.equal(manifest.goal.contract, "GOAL.md");
  assert.equal(manifest.goal.evidence_log, "EVIDENCE.md");
});

test("Codexを使わない場合はAGENTS.mdとGoal関連文書を生成しない", () => {
  const project = buildProjectFiles(preset("software"), {
    ...baseConfig,
    includeCodex: false,
    includeGoalMode: true,
  });
  for (const filePath of ["AGENTS.md", "GOAL.md", "EVIDENCE.md", ".codex/config.toml"]) {
    assert.equal(Object.hasOwn(project.files, filePath), false, filePath);
  }
  assert.equal(project.config.includeGoalMode, false);
  assert.doesNotMatch(project.files["README.md"], /\/goal/);
  assert.ok(project.files["QUALITY_GATES.md"]);
  assert.ok(project.files["QUALITY_REVIEW.md"]);
});

test("利用者が指定した主成果物、品質基準、検証、レビュー重点を正本へ反映する", () => {
  const project = buildProjectFiles(preset("writing"), {
    ...baseConfig,
    deliverable: "経営会議が意思決定に使える15ページ以内の最終報告書",
    audience: "経営会議の意思決定者",
    qualityGates: "- 結論を1分で説明できる。\n- 全数値を原データへ追跡できる。\n- 重要な反論を扱っている。",
    qualityVerification: "1. 数値を原データと照合する。\n2. 別の読者が一読して要点を再述する。",
    reviewFocus: "* 根拠のない断定\n* 意思決定に不要な冗長性",
    reviewMode: "human",
  });
  const gates = project.files["QUALITY_GATES.md"];
  const review = project.files["QUALITY_REVIEW.md"];
  assert.match(gates, /15ページ以内の最終報告書/);
  assert.match(gates, /経営会議の意思決定者/);
  assert.match(gates, /QG-01 \| 結論を1分で説明できる/);
  assert.match(gates, /QV-02：別の読者が一読して要点を再述する/);
  assert.match(gates, /レビュー方式：自分または共同者がレビュー/);
  assert.match(review, /根拠のない断定/);
  assert.doesNotMatch(review, /新しいCodexスレッドで/);

  const manifest = manifestOf(project);
  assert.equal(manifest.quality.deliverable, "経営会議が意思決定に使える15ページ以内の最終報告書");
  assert.equal(manifest.options.quality_review_mode, "human");
});

test("品質ゲートは平均点ではなく必須ゲート方式で、人間の最終判断を要求する", () => {
  const project = buildProjectFiles(preset("data-analysis"), baseConfig);
  const gates = project.files["QUALITY_GATES.md"];
  assert.match(gates, /必須ゲートが一つでもFAILなら完成扱いにしません/);
  assert.match(gates, /第三者が再確認できる証拠/);
  assert.match(gates, /形式上のチェックが通っても、目的適合性、正確性、利用可能性/);
  assert.match(gates, /人間が成果物と証拠を確認し、最終判断/);
  assert.doesNotMatch(gates, /総合点|平均点.*合格/);
});

test("独立レビューは初回に編集せず、欠陥を重大度別に報告する", () => {
  const project = buildProjectFiles(preset("software"), baseConfig);
  const review = project.files["QUALITY_REVIEW.md"];
  assert.match(review, /成果物を編集せずに独立レビュー/);
  assert.match(review, /Critical：/);
  assert.match(review, /Major：/);
  assert.match(review, /Minor：/);
  assert.match(review, /レビュー担当は最終承認者ではない/);
  assert.match(review, /回帰確認/);
});

test("AGENTS.mdは品質ゲートを常読し、無関係な全読込と自己合格を禁じる", () => {
  const project = buildProjectFiles(preset("data-analysis"), baseConfig);
  const agents = project.files["AGENTS.md"];
  assert.match(agents, /QUALITY_GATES\.md.*必須品質基準/s);
  assert.match(agents, /無関係な文書を機械的にすべて読まない/);
  assert.match(agents, /自己点検を行ってよいが、それだけで最終合格を宣言しない/);
  assert.match(agents, /形式チェックの成功を、内容の正確性/);
  assert.match(agents, /すべての必須ゲートが証拠付きでPASS/);
});

test("意思決定記録、再現性、共同編集、作業フォルダは任意で切り替えられる", () => {
  const full = buildProjectFiles(preset("data-analysis"), {
    ...baseConfig,
    includeCollaboration: true,
    includeDecisions: true,
    includeReproducibility: true,
    includeWorkdirs: true,
  });
  assert.ok(full.files["CONTRIBUTING.md"]);
  assert.ok(full.files["DECISIONS.md"]);
  assert.ok(full.files["docs/REPRODUCIBILITY.md"]);
  assert.ok(Object.keys(full.files).some((item) => item.endsWith(".gitkeep")));

  const minimal = buildProjectFiles(preset("data-analysis"), {
    ...baseConfig,
    includeCollaboration: false,
    includeDecisions: false,
    includeReproducibility: false,
    includeWorkdirs: false,
  });
  assert.equal(Object.hasOwn(minimal.files, "CONTRIBUTING.md"), false);
  assert.equal(Object.hasOwn(minimal.files, "DECISIONS.md"), false);
  assert.equal(Object.hasOwn(minimal.files, "docs/REPRODUCIBILITY.md"), false);
  assert.equal(Object.keys(minimal.files).some((item) => item.endsWith(".gitkeep")), false);
});

test("project-manifest.jsonは生成来歴であり、品質・判断の正本ではない", () => {
  const project = buildProjectFiles(preset("product"), {
    ...baseConfig,
    includeGoalMode: true,
  });
  const manifest = manifestOf(project);
  assert.equal(manifest.schema_version, 4);
  assert.equal(manifest.generator.version, "3.0.0");
  assert.equal(manifest.quality.gates, "QUALITY_GATES.md");
  assert.equal(manifest.quality.review, "QUALITY_REVIEW.md");
  assert.match(manifest.note, /not the source of truth/i);
  assert.deepEqual(
    manifest.generated_files,
    [...manifest.generated_files].sort((a, b) => a.localeCompare(b, "ja")),
  );
});

test("品質ゲート内のパイプ記号をMarkdown表で安全にエスケープする", () => {
  const project = buildProjectFiles(preset("software"), {
    ...baseConfig,
    qualityGates: "- A | B を比較できる。\n- 検証が成功する。\n- 独立レビューを通過する。",
  });
  assert.match(project.files["QUALITY_GATES.md"], /A \\| B/);
});

test("プロジェクト名を安全なZIPルート名へ変換する", () => {
  assert.equal(slugifyProjectName("Cancer 研究 2026"), "cancer-2026");
  assert.equal(slugifyProjectName("癌 研究 / 解析 .. 2026"), "project-2026");
  assert.match(slugifyProjectName("../"), /^project-\d{8}$/);
  assert.equal(slugifyProjectName("../../etc/passwd"), "etc-passwd");
  assert.equal(slugifyProjectName("CON"), "project-con");
  assert.ok(slugifyProjectName("a".repeat(120)).length <= 80);
});

test("ファイルツリーは作業フォルダを表示し.gitkeepを隠す", () => {
  const project = buildProjectFiles(preset("data-analysis"), baseConfig);
  const tree = renderFileTree(project.rootName, Object.keys(project.files));
  assert.match(tree, /data\//);
  assert.match(tree, /raw\//);
  assert.doesNotMatch(tree, /\.gitkeep/);
});

test("全プリセットを通常・Goal両モードで生成して安全性を確認する", () => {
  for (const item of PRESETS) {
    for (const includeGoalMode of [false, true]) {
      const project = buildProjectFiles(item, {
        ...baseConfig,
        includeGoalMode,
      });
      assertSafeProject(project, `${item.id}:${includeGoalMode ? "goal" : "normal"}`);
      assert.equal(Boolean(project.files["GOAL.md"]), includeGoalMode, item.id);
      assert.equal(Boolean(project.files["EVIDENCE.md"]), includeGoalMode, item.id);
      assert.equal(Object.hasOwn(project.files, ".codex/config.toml"), false, item.id);
    }
  }
});
