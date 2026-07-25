import {
  CLINICAL_SUBTYPES,
  PRESETS,
  PROTOCOL_STATUSES,
  QUICK_CHOICES,
  REVIEW_MODES,
} from "./templates.js";
import { buildProjectFiles, renderFileTree, slugifyProjectName } from "./generator.js";
import { countDirectories } from "./generator/tree.js";
import { optionById } from "./project-options.js";
import {
  createPresetDefaultDraft,
  markGoalObjectiveManual,
  resetGoalDraft,
  resetQualityDraft,
  updateAutoGoalObjective,
} from "./preset-draft.js";
import { readinessChecks } from "./readiness.js";
import { createZipBlob, ZipGenerationError } from "./zip.js";

const elements = {
  projectName: document.querySelector("#project-name"),
  folderName: document.querySelector("#folder-name"),
  projectDescription: document.querySelector("#project-description"),
  projectOwner: document.querySelector("#project-owner"),
  projectStage: document.querySelector("#project-stage"),
  mainDeliverable: document.querySelector("#main-deliverable"),
  targetAudience: document.querySelector("#target-audience"),
  qualityGates: document.querySelector("#quality-gates"),
  qualityVerification: document.querySelector("#quality-verification"),
  reviewFocus: document.querySelector("#review-focus"),
  reviewMode: document.querySelector("#review-mode"),
  reviewModeDescription: document.querySelector("#review-mode-description"),
  resetQualityDefaults: document.querySelector("#reset-quality-defaults"),
  includeCodex: document.querySelector("#include-codex"),
  includeGoalMode: document.querySelector("#include-goal-mode"),
  goalModeHint: document.querySelector("#goal-mode-hint"),
  goalOptions: document.querySelector("#goal-options"),
  goalObjective: document.querySelector("#goal-objective"),
  goalBoundaries: document.querySelector("#goal-boundaries"),
  resetGoalDefaults: document.querySelector("#reset-goal-defaults"),
  includeSensitive: document.querySelector("#include-sensitive"),
  sensitiveHint: document.querySelector("#sensitive-hint"),
  includeCollaboration: document.querySelector("#include-collaboration"),
  includeDecisions: document.querySelector("#include-decisions"),
  decisionsHint: document.querySelector("#decisions-hint"),
  includeReproducibility: document.querySelector("#include-reproducibility"),
  reproducibilityHint: document.querySelector("#reproducibility-hint"),
  includeWorkdirs: document.querySelector("#include-workdirs"),
  clinicalOptions: document.querySelector("#clinical-options"),
  clinicalSubtype: document.querySelector("#clinical-subtype"),
  clinicalSubtypeDescription: document.querySelector("#clinical-subtype-description"),
  protocolStatus: document.querySelector("#protocol-status"),
  protocolStatusDescription: document.querySelector("#protocol-status-description"),
  readinessBadge: document.querySelector("#readiness-badge"),
  readinessList: document.querySelector("#readiness-list"),
  goalRecommendation: document.querySelector("#goal-recommendation"),
  quickChoices: document.querySelector("#quick-choices"),
  projectGrid: document.querySelector("#project-grid"),
  selectedTitle: document.querySelector("#selected-title"),
  selectedWhen: document.querySelector("#selected-when"),
  selectedMinimum: document.querySelector("#selected-minimum"),
  selectedLater: document.querySelector("#selected-later"),
  fileTree: document.querySelector("#file-tree"),
  fileCount: document.querySelector("#file-count"),
  downloadSelected: document.querySelector("#download-selected"),
  downloadLabel: document.querySelector("#download-label"),
  status: document.querySelector("#status"),
};

let selectedPreset = PRESETS[0];
let folderNameWasEdited = false;
let sensitiveWasEdited = false;
let decisionsWasEdited = false;
let reproducibilityWasEdited = false;
let workdirsWasEdited = false;
let isDownloading = false;
let goalReady = false;
let previewValid = false;
let selectedDraft = createPresetDefaultDraft(selectedPreset);
const presetDrafts = new Map();

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function populateSelect(selectElement, options) {
  selectElement.replaceChildren(
    ...options.map((item) => {
      const option = document.createElement("option");
      option.value = item.id;
      option.textContent = item.label;
      return option;
    }),
  );
}

function currentPresetDraft() {
  return {
    deliverable: elements.mainDeliverable.value,
    audience: elements.targetAudience.value,
    qualityGates: elements.qualityGates.value,
    qualityVerification: elements.qualityVerification.value,
    reviewFocus: elements.reviewFocus.value,
    reviewMode: elements.reviewMode.value,
    goalObjective: elements.goalObjective.value,
    goalBoundaries: elements.goalBoundaries.value,
    goalObjectiveMode: selectedDraft.goalObjectiveMode,
  };
}

function savePresetDraft(draft = currentPresetDraft()) {
  if (!selectedPreset) return;
  selectedDraft = { ...draft };
  presetDrafts.set(selectedPreset.id, { ...selectedDraft });
}

function applyDraft(draft) {
  selectedDraft = { ...draft };
  elements.mainDeliverable.value = selectedDraft.deliverable;
  elements.targetAudience.value = selectedDraft.audience;
  elements.qualityGates.value = selectedDraft.qualityGates;
  elements.qualityVerification.value = selectedDraft.qualityVerification;
  elements.reviewFocus.value = selectedDraft.reviewFocus;
  elements.reviewMode.value = selectedDraft.reviewMode;
  elements.goalObjective.value = selectedDraft.goalObjective;
  elements.goalBoundaries.value = selectedDraft.goalBoundaries;
  renderReviewDescription();
}

function getConfig() {
  return {
    name: elements.projectName.value,
    folderName: elements.folderName.value,
    description: elements.projectDescription.value,
    owner: elements.projectOwner.value,
    stage: elements.projectStage.value,
    deliverable: elements.mainDeliverable.value,
    audience: elements.targetAudience.value,
    qualityGates: elements.qualityGates.value,
    qualityVerification: elements.qualityVerification.value,
    reviewFocus: elements.reviewFocus.value,
    reviewMode: elements.reviewMode.value,
    includeCodex: elements.includeCodex.checked,
    includeGoalMode: elements.includeCodex.checked && elements.includeGoalMode.checked,
    goalObjective: elements.goalObjective.value,
    goalBoundaries: elements.goalBoundaries.value,
    includeSensitive: elements.includeSensitive.checked,
    includeCollaboration: elements.includeCollaboration.checked,
    includeDecisions: elements.includeDecisions.checked,
    includeReproducibility: elements.includeReproducibility.checked,
    includeWorkdirs: elements.includeWorkdirs.checked,
    clinicalSubtype: elements.clinicalSubtype.value,
    protocolStatus: elements.protocolStatus.value,
  };
}

function renderReviewDescription() {
  const mode = optionById(REVIEW_MODES, elements.reviewMode.value);
  elements.reviewModeDescription.textContent = mode.description;
}

function renderClinicalDescriptions() {
  const subtype = optionById(CLINICAL_SUBTYPES, elements.clinicalSubtype.value);
  const status = optionById(PROTOCOL_STATUSES, elements.protocolStatus.value);
  elements.clinicalSubtypeDescription.textContent = subtype.description;
  elements.protocolStatusDescription.textContent = status.description;
}

function renderQuickChoices() {
  const fragment = document.createDocumentFragment();
  QUICK_CHOICES.forEach((choice) => {
    const button = createElement("button", "quick-choice", choice.label);
    button.type = "button";
    button.dataset.presetId = choice.presetId;
    button.addEventListener("click", () => selectPreset(choice.presetId, { scroll: true }));
    fragment.appendChild(button);
  });
  elements.quickChoices.replaceChildren(fragment);
}

function renderCards() {
  const fragment = document.createDocumentFragment();

  PRESETS.forEach((preset) => {
    const article = createElement("article", `project-card tone-${preset.tone}`);
    article.dataset.presetId = preset.id;

    const headingRow = createElement("div", "card-heading-row");
    const number = createElement("span", "card-number", String(preset.number));
    const icon = createElement("span", "card-icon", preset.icon);
    icon.setAttribute("aria-hidden", "true");
    const title = createElement("h3", "card-title", preset.title);
    headingRow.append(number, icon, title);

    const whenLabel = createElement("p", "card-kicker", "向いている場合");
    const when = createElement("p", "card-when", preset.when);
    const qualityLabel = createElement("p", "card-kicker", "完成判定");
    const quality = createElement("p", "card-quality", `${preset.quality.gates.length}個の品質ゲート＋独立レビュー`);
    const goal = createElement(
      "span",
      preset.goalRecommended ? "goal-tag is-recommended" : "goal-tag",
      preset.goalRecommended ? "Goal mode推奨候補" : "Goal modeは条件付き",
    );

    const action = createElement("button", "card-select", "この種別を選ぶ");
    action.type = "button";
    action.setAttribute("aria-pressed", preset.id === selectedPreset.id ? "true" : "false");
    action.setAttribute("aria-label", `${preset.title}を選択`);
    action.addEventListener("click", () => selectPreset(preset.id, { scroll: true }));

    article.append(headingRow, whenLabel, when, qualityLabel, quality, goal, action);
    fragment.appendChild(article);
  });

  elements.projectGrid.replaceChildren(fragment);
}

function updateFolderName() {
  if (!folderNameWasEdited) {
    elements.folderName.value = slugifyProjectName(elements.projectName.value);
  }
}

function updateGoalControls() {
  const codexEnabled = elements.includeCodex.checked;
  elements.includeGoalMode.disabled = !codexEnabled;
  if (!codexEnabled) elements.includeGoalMode.checked = false;
  elements.goalOptions.hidden = !codexEnabled || !elements.includeGoalMode.checked;
  elements.goalModeHint.textContent = selectedPreset.goalRecommended
    ? "この種別では、客観的な検証を具体化できる場合にGoal modeが有効です。初期状態はオフです。"
    : "人間の価値判断や探索が中心なら通常モードを推奨します。初期状態はオフです。";
}

function updateSensitiveControl() {
  if (selectedPreset.mandatorySensitive) {
    elements.includeSensitive.checked = true;
    elements.includeSensitive.disabled = true;
    elements.sensitiveHint.textContent = "この種別では必須です。実データはZIPに含めません。";
    return;
  }
  elements.includeSensitive.disabled = false;
  if (!sensitiveWasEdited) {
    elements.includeSensitive.checked = Boolean(selectedPreset.sensitiveRecommended);
  }
  elements.sensitiveHint.textContent = selectedPreset.sensitiveRecommended
    ? "この種別では追加を推奨します。"
    : "該当する場合だけガバナンス文書を追加します。";
}

function updateDecisionControl() {
  if (!decisionsWasEdited) {
    elements.includeDecisions.checked = Boolean(selectedPreset.decisionsRecommended);
  }
  elements.decisionsHint.textContent = selectedPreset.decisionsRecommended
    ? "この種別では重要判断の追跡を推奨します。"
    : "複数の妥当な選択肢が生じる場合だけ追加します。";
}

function updateReproducibilityControl() {
  if (!reproducibilityWasEdited) {
    elements.includeReproducibility.checked = Boolean(selectedPreset.reproducibilityRecommended);
  }
  elements.reproducibilityHint.textContent = selectedPreset.reproducibilityRecommended
    ? "この種別では環境・入力・実行順の記録を推奨します。"
    : "長期運用、引き継ぎ、再実行が必要な場合だけ追加します。";
}

function updateWorkdirsControl() {
  if (!workdirsWasEdited) elements.includeWorkdirs.checked = true;
}

function updateClinicalControls() {
  const isClinical = selectedPreset.id === "clinical-research";
  elements.clinicalOptions.hidden = !isClinical;
  if (isClinical) renderClinicalDescriptions();
}

function selectPreset(presetId, options = {}) {
  const next = PRESETS.find((preset) => preset.id === presetId);
  if (!next) return;
  if (selectedPreset && selectedPreset.id !== presetId) savePresetDraft();
  selectedPreset = next;

  document.querySelectorAll(".project-card").forEach((card) => {
    const selected = card.dataset.presetId === presetId;
    card.classList.toggle("is-selected", selected);
    card.querySelector(".card-select")?.setAttribute("aria-pressed", selected ? "true" : "false");
  });
  document.querySelectorAll(".quick-choice").forEach((button) => {
    button.classList.toggle("is-selected", button.dataset.presetId === presetId);
  });

  applyDraft(presetDrafts.get(presetId) || createPresetDefaultDraft(next));
  updateGoalControls();
  updateSensitiveControl();
  updateDecisionControl();
  updateReproducibilityControl();
  updateWorkdirsControl();
  updateClinicalControls();
  updatePreview();

  if (options.scroll) {
    document.querySelector("#setup-title")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

function selectedWhenText(project) {
  if (selectedPreset.id !== "clinical-research") return selectedPreset.when;
  return `${project.config.clinicalSubtypeLabel}／研究計画書：${project.config.protocolStatusLabel}`;
}

function updateReadiness({ updateStatus = true } = {}) {
  const checks = readinessChecks(getConfig());
  goalReady = checks.every((item) => item.ok);
  elements.readinessList.replaceChildren(
    ...checks.map((item) => {
      const li = createElement("li", item.ok ? "is-ready" : "is-missing");
      li.append(
        createElement("span", "readiness-icon", item.ok ? "✓" : "!"),
        createElement("span", "", item.label),
      );
      return li;
    }),
  );
  elements.readinessBadge.textContent = goalReady ? "開始可能" : "要入力";
  elements.readinessBadge.className = `readiness-badge ${goalReady ? "is-ready" : "is-missing"}`;
  elements.goalRecommendation.textContent = selectedPreset.goalRecommended
    ? "この種別は、客観的な検証を定義できればGoal modeと相性がよいです。"
    : "この種別は人間の判断や探索が中心です。通常モードを第一候補にし、完了条件が固まった段階でGoal modeを使ってください。";

  const blocked = elements.includeGoalMode.checked && !goalReady;
  elements.downloadSelected.disabled = blocked || isDownloading || !previewValid;
  if (!updateStatus) return;
  if (blocked) {
    setStatus("Goal modeを含むZIPを作るには、開始準備の未完了項目を埋めてください。通常モードならGoal modeを外してください。", "warning");
  } else if (
    !isDownloading
    && ["warning", "error"].includes(elements.status.dataset.type)
  ) {
    setStatus("設定内容を確認し、ZIPを作成してください。", "info");
  }
}

function updatePreview() {
  try {
    const project = buildProjectFiles(selectedPreset, getConfig());
    const paths = Object.keys(project.files);
    const visiblePaths = paths.filter((path) => !path.endsWith(".gitkeep"));

    elements.selectedTitle.textContent = `${selectedPreset.number}. ${selectedPreset.title}`;
    elements.selectedWhen.textContent = selectedWhenText(project);
    elements.selectedMinimum.replaceChildren(
      ...project.coreFiles.map((path) => createElement("li", "", path)),
    );
    elements.selectedLater.replaceChildren(
      ...(project.futureDocuments.length
        ? project.futureDocuments.map((path) => createElement("li", "", path))
        : [createElement("li", "", "現在の設定で追加候補はありません。")]),
    );
    elements.fileTree.textContent = renderFileTree(project.rootName, paths);
    elements.fileCount.textContent = `${visiblePaths.length}ファイル＋${countDirectories(paths)}作業フォルダ`;
    elements.downloadLabel.textContent = `${selectedPreset.title}のZIPを作成`;
    previewValid = true;
    updateReadiness();
  } catch (error) {
    previewValid = false;
    elements.fileCount.textContent = "プレビューを生成できません";
    elements.fileTree.textContent = "入力または生成設定を確認してください。";
    updateReadiness({ updateStatus: false });
    setStatus(error instanceof Error ? error.message : "プレビューを生成できませんでした。", "error");
  }
}

function setStatus(message, type = "info") {
  elements.status.textContent = message;
  elements.status.dataset.type = type;
}

function setDownloadingState(active) {
  isDownloading = active;
  elements.downloadSelected.disabled = active
    || !previewValid
    || (elements.includeGoalMode.checked && !goalReady);
  elements.downloadSelected.classList.toggle("is-loading", active);
}

async function downloadPreset() {
  if (isDownloading) return;
  updatePreview();
  if (!previewValid) return;
  if (elements.includeGoalMode.checked && !goalReady) {
    setStatus("品質ループの開始準備が未完了です。未完了項目を埋めるか、Goal modeを外してください。", "error");
    return;
  }

  setDownloadingState(true);
  setStatus("ZIPを作成しています。", "progress");

  try {
    const project = buildProjectFiles(selectedPreset, getConfig());
    const blob = await createZipBlob(
      project,
      window.JSZip,
      (metadata) => setStatus(`ZIPを作成しています：${Math.round(metadata.percent)}%`, "progress"),
    );

    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${project.rootName}-codex-starter-v3.zip`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
    setStatus(`「${project.rootName}-codex-starter-v3.zip」を作成しました。`, "success");
  } catch (error) {
    console.error(error);
    const message = error instanceof ZipGenerationError && error.code === "JSZIP_UNAVAILABLE"
      ? "ZIP生成ライブラリを読み込めませんでした。ページを再読み込みしてください。"
      : `ZIPを作成できませんでした：${error instanceof Error ? error.message : "不明なエラー"}`;
    setStatus(message, "error");
  } finally {
    setDownloadingState(false);
  }
}

function updateDraftAndPreview(transform = (draft) => draft) {
  savePresetDraft(transform(currentPresetDraft()));
  updatePreview();
}

function bindEvents() {
  elements.projectName.addEventListener("input", () => {
    updateFolderName();
    updatePreview();
  });
  elements.folderName.addEventListener("input", () => {
    folderNameWasEdited = elements.folderName.value.trim().length > 0;
    updatePreview();
  });
  for (const field of [elements.projectDescription, elements.projectOwner]) {
    field.addEventListener("input", updatePreview);
  }
  elements.mainDeliverable.addEventListener("input", () => {
    const draft = updateAutoGoalObjective(currentPresetDraft(), elements.mainDeliverable.value);
    elements.goalObjective.value = draft.goalObjective;
    savePresetDraft(draft);
    updatePreview();
  });
  for (const field of [
    elements.targetAudience,
    elements.qualityGates,
    elements.qualityVerification,
    elements.reviewFocus,
    elements.goalBoundaries,
  ]) {
    field.addEventListener("input", () => updateDraftAndPreview());
  }
  elements.goalObjective.addEventListener("input", () => {
    updateDraftAndPreview((draft) => markGoalObjectiveManual(draft, elements.goalObjective.value));
  });
  elements.projectStage.addEventListener("change", updatePreview);
  elements.reviewMode.addEventListener("change", () => {
    renderReviewDescription();
    updateDraftAndPreview();
  });
  elements.resetQualityDefaults.addEventListener("click", () => {
    applyDraft(resetQualityDraft(currentPresetDraft(), selectedPreset));
    savePresetDraft(selectedDraft);
    updatePreview();
  });
  elements.resetGoalDefaults.addEventListener("click", () => {
    applyDraft(resetGoalDraft(currentPresetDraft(), selectedPreset));
    savePresetDraft(selectedDraft);
    updatePreview();
  });
  elements.includeCodex.addEventListener("change", () => {
    updateGoalControls();
    updatePreview();
  });
  elements.includeGoalMode.addEventListener("change", () => {
    updateGoalControls();
    updatePreview();
  });
  elements.includeSensitive.addEventListener("change", () => {
    sensitiveWasEdited = true;
    updatePreview();
  });
  elements.includeCollaboration.addEventListener("change", updatePreview);
  elements.includeDecisions.addEventListener("change", () => {
    decisionsWasEdited = true;
    updatePreview();
  });
  elements.includeReproducibility.addEventListener("change", () => {
    reproducibilityWasEdited = true;
    updatePreview();
  });
  elements.includeWorkdirs.addEventListener("change", () => {
    workdirsWasEdited = true;
    updatePreview();
  });
  elements.clinicalSubtype.addEventListener("change", () => {
    renderClinicalDescriptions();
    updatePreview();
  });
  elements.protocolStatus.addEventListener("change", () => {
    renderClinicalDescriptions();
    updatePreview();
  });
  elements.downloadSelected.addEventListener("click", downloadPreset);
}

populateSelect(elements.clinicalSubtype, CLINICAL_SUBTYPES);
populateSelect(elements.protocolStatus, PROTOCOL_STATUSES);
populateSelect(elements.reviewMode, REVIEW_MODES);
renderQuickChoices();
renderCards();
bindEvents();
updateFolderName();
applyDraft(createPresetDefaultDraft(selectedPreset));
selectPreset(selectedPreset.id, { scroll: false });
setStatus("プロジェクト種別、成果物、品質基準を確認してZIPを作成してください。", "info");
