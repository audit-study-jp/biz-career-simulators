(function () {
  "use strict";

  var Calc = window.Tool15Calc;

  var QUESTIONS = [
    {
      id: "tuitionYen",
      step: 1,
      title: "検討中のIT・AIスクール／講座の受講料目安（定価）は？",
      help: "補助金・給付金適用前の定価レンジを選ぶと、実質自己負担と回収月数を試算します。",
      options: [
        { value: 300000, label: "30万円前後（コンパクト・単科コース）", desc: "AI活用・Web基礎・デザイン等の短期〜中期講座目安" },
        { value: 450000, label: "45万円前後（標準エンジニア・DXコース）", desc: "実践課題・転職支援付きの標準的なリスキリング講座目安" },
        { value: 600000, label: "60万円前後（AI・データ・本格転職コース）", desc: "ポートフォリオ制作・伴走支援を含む本格講座目安" },
        { value: 800000, label: "80万円前後（長期・専門実践上位コース）", desc: "6ヶ月〜1年規模のハイレベル開発・AI専門講座目安" }
      ]
    },
    {
      id: "scheme",
      step: 2,
      title: "利用を想定している補助・給付制度はどれですか？",
      help: "経済産業省リスキリング通過支援（最大70%）と専門実践教育訓練給付金（最大80%）の公的上限を反映します。",
      options: [
        { value: "meti_70", label: "リスキリング通過支援（最大70%・上限56万円）", desc: "修了50%＋転職・1年継続で+20%（在職中の転職検討者向け）" },
        { value: "mhlw_80", label: "専門実践教育訓練給付金（最大80%・上限64万円/年）", desc: "修了50%＋資格就職70%＋賃金5%上昇で最大80%（雇用保険要件あり）" },
        { value: "self_only", label: "補助金・給付金は対象外（全額自己投資で試算）", desc: "制度を使わずに定価ベースで回収月数を保守的に試算" }
      ]
    },
    {
      id: "currentIncome",
      step: 3,
      title: "現在の年収目安（額面）はどのあたりですか？",
      help: "2026年標準税社保モデルで、年収アップ後の概算手取り増加額と回収スピードを算出します。",
      options: [
        { value: 350, label: "〜350万円（目安350万円）", desc: "異業種・未経験からIT/AI職種でベースアップを狙うレンジ" },
        { value: 450, label: "400万〜500万円（目安450万円）", desc: "実務経験＋ITスキル掛け算で550万円超を狙うレンジ" },
        { value: 600, label: "550万〜650万円（目安600万円）", desc: "AI・開発・DX専門性でハイクラス帯を狙うレンジ" },
        { value: 800, label: "700万円以上（目安800万円）", desc: "上流・AI推進・専門職として希少性を高めるレンジ" }
      ]
    },
    {
      id: "targetTrack",
      step: 4,
      title: "身につけたいスキル・目指すキャリア領域は？",
      help: "領域ごとの一般的な年収伸び幅と市場需要をモデル計算に反映します。",
      options: [
        { value: "ai_data", label: "AI・データエンジニア／生成AI実装", desc: "需要と年収伸び幅が最も大きい高回収領域" },
        { value: "web_cloud", label: "Web・クラウド開発エンジニア", desc: "実務直結のアプリ・バックエンド・インフラ開発領域" },
        { value: "it_saas_career", label: "IT・SaaSキャリア転身（営業/PM/DX推進）", desc: "現職ビジネス経験×ITリテラシーの掛け算領域" },
        { value: "design_dx", label: "Webデザイン・UI/UX・DX企画", desc: "転職と副業の両輪で柔軟な働き方を狙う領域" }
      ]
    },
    {
      id: "timeline",
      step: 5,
      title: "学習開始〜キャリアアップの目標時期は？",
      help: "タップするとそのまま30秒試算結果・回収月数グラフが表示されます。",
      options: [
        { value: "within_6m", label: "6ヶ月以内に学習完了・転職/昇給を狙いたい", desc: "短期集中で補助要件と回収スピードを最大化" },
        { value: "within_1y", label: "1年以内に着実にスキル習得して動きたい", desc: "働きながら無理なくポートフォリオと転職準備を両立" },
        { value: "explore", label: "まずは実質負担と回収見込みの相場を把握したい", desc: "制度条件とスクール比較の基準づくりからスタート" }
      ]
    }
  ];

  var FALLBACK_CONFIG = {
    schemaVersion: "1.0.0",
    meta: {
      toolId: "tool15-reskill-roi",
      version: "1.0.0",
      title: "IT・AIリスキリング補助金（最大70〜80%）＆年収回収30秒シミュレーター",
      shortTitle: "IT・AIリスキリング補助金＆回収試算",
      updatedAt: "2026-12-17"
    },
    defaults: { tuitionYen: 450000, scheme: "meti_70", currentIncome: 450, targetTrack: "ai_data", timeline: "within_6m" },
    demoPreset: { tuitionYen: 600000, scheme: "mhlw_80", currentIncome: 450, targetTrack: "ai_data", timeline: "within_6m" },
    guides: null
  };

  var params = new URLSearchParams(window.location.search || "");
  var IS_DEMO = window.APP_FORCE_DEMO === true || params.get("mode") === "demo";

  var appConfig = FALLBACK_CONFIG;
  var state = Object.assign({}, FALLBACK_CONFIG.defaults);
  var currentStep = 0;
  var inputMode = "wizard";
  var hasEvaluated = false;
  var lastResult = null;

  var els = {
    headerBadgeSlot: document.getElementById("headerBadgeSlot"),
    demoBanner: document.getElementById("demoBanner"),
    tabWizard: document.getElementById("tabWizard"),
    tabBulk: document.getElementById("tabBulk"),
    wizardPanel: document.getElementById("wizardPanel"),
    bulkPanel: document.getElementById("bulkPanel"),
    progressMeta: document.getElementById("progressMeta"),
    progressFill: document.getElementById("progressFill"),
    questionTitle: document.getElementById("questionTitle"),
    questionHelp: document.getElementById("questionHelp"),
    optionsGrid: document.getElementById("optionsGrid"),
    btnPrev: document.getElementById("btnPrev"),
    btnNext: document.getElementById("btnNext"),
    btnRunBulk: document.getElementById("btnRunBulk"),
    bulkFields: document.getElementById("bulkFields"),
    resultSection: document.getElementById("resultSection"),
    resultBadge: document.getElementById("resultBadge"),
    resultTypeTitle: document.getElementById("resultTypeTitle"),
    resultHeadline: document.getElementById("resultHeadline"),
    resultSummary: document.getElementById("resultSummary"),
    schemeNote: document.getElementById("schemeNote"),
    kpiGrid: document.getElementById("kpiGrid"),
    chartCostSvg: document.getElementById("chartCostSvg"),
    chartPaybackSvg: document.getElementById("chartPaybackSvg"),
    chartRadarSvg: document.getElementById("chartRadarSvg"),
    actionsList: document.getElementById("actionsList"),
    liveCtaSlot: document.getElementById("liveCtaSlot"),
    btnCopyMemo: document.getElementById("btnCopyMemo"),
    btnDownloadPng: document.getElementById("btnDownloadPng"),
    btnReset: document.getElementById("btnReset"),
    copyToast: document.getElementById("copyToast"),
    demoConfigSlot: document.getElementById("demoConfigSlot")
  };

  function esc(s) {
    return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function yenMan(yen) {
    return (Math.round(yen / 1000) / 10).toLocaleString("ja-JP") + "万円";
  }

  function applyDemoIsolation() {
    if (!IS_DEMO) return;
    if (els.headerBadgeSlot) {
      els.headerBadgeSlot.innerHTML = '<span class="badge-demo">クリーン技術デモモード（B2B実演用）</span>';
    }
    if (els.demoBanner) els.demoBanner.classList.remove("hidden");
    var nodes = document.querySelectorAll(".live-only, [data-live-only='true']");
    for (var i = 0; i < nodes.length; i += 1) nodes[i].remove();
  }

  function renderWizard() {
    var q = QUESTIONS[currentStep];
    var pct = Math.round(((currentStep + 1) / QUESTIONS.length) * 100);
    els.progressMeta.textContent = "ステップ " + (currentStep + 1) + " / " + QUESTIONS.length + "（約30秒・選択で自動遷移）";
    els.progressFill.style.width = pct + "%";
    els.questionTitle.textContent = "Q" + q.step + ". " + q.title;
    els.questionHelp.textContent = q.help;

    var html = "";
    for (var i = 0; i < q.options.length; i += 1) {
      var opt = q.options[i];
      var sel = String(state[q.id]) === String(opt.value);
      html +=
        '<button type="button" class="option-btn' + (sel ? " selected" : "") + '" data-qid="' + esc(q.id) + '" data-val="' + esc(opt.value) + '" aria-pressed="' + (sel ? "true" : "false") + '">' +
        '<span class="option-label">' + esc(opt.label) + "</span>" +
        '<span class="option-desc">' + esc(opt.desc) + "</span></button>";
    }
    els.optionsGrid.innerHTML = html;
    els.btnPrev.disabled = currentStep === 0;
    els.btnPrev.style.visibility = currentStep === 0 ? "hidden" : "visible";
    els.btnNext.textContent = currentStep === QUESTIONS.length - 1 ? "試算結果を見る →" : "次の質問へ →";

    var btns = els.optionsGrid.querySelectorAll(".option-btn");
    for (var b = 0; b < btns.length; b += 1) {
      btns[b].addEventListener("click", function (ev) {
        var el = ev.currentTarget;
        var qid = el.getAttribute("data-qid");
        var v = el.getAttribute("data-val");
        state[qid] = (qid === "tuitionYen" || qid === "currentIncome") ? Number(v) : v;
        syncBulkInputs();
        if (currentStep < QUESTIONS.length - 1) {
          currentStep += 1;
          renderWizard();
        } else {
          runEvaluation(true);
        }
      });
    }
  }

  function renderBulkForm() {
    var html = "";
    for (var i = 0; i < QUESTIONS.length; i += 1) {
      var q = QUESTIONS[i];
      html += '<div class="field-group"><label for="bulk_' + esc(q.id) + '">Q' + q.step + ". " + esc(q.title) + '</label><select id="bulk_' + esc(q.id) + '" class="field-select" data-qid="' + esc(q.id) + '">';
      for (var j = 0; j < q.options.length; j += 1) {
        var opt = q.options[j];
        html += '<option value="' + esc(opt.value) + '"' + (String(state[q.id]) === String(opt.value) ? " selected" : "") + ">" + esc(opt.label) + "</option>";
      }
      html += "</select></div>";
    }
    els.bulkFields.innerHTML = html;
    var sels = els.bulkFields.querySelectorAll("select");
    for (var s = 0; s < sels.length; s += 1) {
      sels[s].addEventListener("change", function (ev) {
        var el = ev.currentTarget;
        var qid = el.getAttribute("data-qid");
        state[qid] = (qid === "tuitionYen" || qid === "currentIncome") ? Number(el.value) : el.value;
        if (hasEvaluated) runEvaluation(false);
      });
    }
  }

  function syncBulkInputs() {
    var sels = els.bulkFields.querySelectorAll("select");
    for (var s = 0; s < sels.length; s += 1) {
      var qid = sels[s].getAttribute("data-qid");
      if (state[qid] !== undefined) sels[s].value = String(state[qid]);
    }
  }

  function setInputMode(mode) {
    inputMode = mode === "bulk" ? "bulk" : "wizard";
    var isBulk = inputMode === "bulk";
    els.tabWizard.classList.toggle("active", !isBulk);
    els.tabBulk.classList.toggle("active", isBulk);
    els.wizardPanel.classList.toggle("hidden", isBulk);
    els.bulkPanel.classList.toggle("hidden", !isBulk);
    if (isBulk) syncBulkInputs(); else renderWizard();
  }

  function renderCostSvg(c) {
    var maxV = Math.max(c.listTuitionYen, 100000);
    var items = [
      { label: "定価受講料", val: c.listTuitionYen, color: "#64748b" },
      { label: "修了50%後 実質", val: c.netCostBaseYen, color: "#0ea5e9" },
      { label: "最大補助後 実質", val: c.netCostMaxYen, color: "#0f766e" }
    ];
    var barMax = 195;
    var rows = "";
    for (var i = 0; i < items.length; i += 1) {
      var it = items[i];
      var y = 24 + i * 54;
      var w = Math.max(16, Math.round((it.val / maxV) * barMax));
      rows +=
        '<text x="6" y="' + (y + 18) + '" font-size="12" font-weight="700" fill="#0f172a">' + esc(it.label) + "</text>" +
        '<rect x="132" y="' + y + '" width="' + barMax + '" height="26" rx="7" fill="#e2e8f0" />' +
        '<rect x="132" y="' + y + '" width="' + w + '" height="26" rx="7" fill="' + it.color + '" />' +
        '<text x="' + (132 + barMax + 8) + '" y="' + (y + 18) + '" font-size="12" font-weight="800" fill="#0f172a">' + esc(yenMan(it.val)) + "</text>";
    }
    return '<svg viewBox="0 0 420 194" role="img" aria-label="定価と補助金適用後の実質自己負担比較グラフ">' + rows + "</svg>";
  }

  function renderPaybackSvg(roi) {
    var maxM = Math.max(roi.paybackListMonths, roi.paybackNetMonths, 6);
    var items = [
      { label: "定価ベース回収", val: roi.paybackListMonths, color: "#94a3b8" },
      { label: "最大補助後回収", val: roi.paybackNetMonths, color: "#0f766e" }
    ];
    var barMax = 195;
    var rows = "";
    for (var i = 0; i < items.length; i += 1) {
      var it = items[i];
      var y = 36 + i * 68;
      var w = Math.max(18, Math.round((it.val / maxM) * barMax));
      rows +=
        '<text x="6" y="' + (y + 18) + '" font-size="12" font-weight="700" fill="#0f172a">' + esc(it.label) + "</text>" +
        '<rect x="132" y="' + y + '" width="' + barMax + '" height="28" rx="7" fill="#e2e8f0" />' +
        '<rect x="132" y="' + y + '" width="' + w + '" height="28" rx="7" fill="' + it.color + '" />' +
        '<text x="' + (132 + barMax + 8) + '" y="' + (y + 19) + '" font-size="13" font-weight="800" fill="#0f172a">約' + it.val + "ヶ月</text>";
    }
    return '<svg viewBox="0 0 420 194" role="img" aria-label="受講費回収月数比較グラフ">' + rows + "</svg>";
  }

  function renderRadarSvg(radar) {
    var cx = 195;
    var cy = 114;
    var rMax = 74;
    var grid = "", axes = "", pts = [], labels = "";
    var rings = [0.33, 0.66, 1.0];
    for (var ri = 0; ri < rings.length; ri += 1) {
      var r = rMax * rings[ri], rp = [];
      for (var k = 0; k < 5; k += 1) {
        var ang = -Math.PI / 2 + (k * 2 * Math.PI) / 5;
        rp.push((cx + r * Math.cos(ang)).toFixed(1) + "," + (cy + r * Math.sin(ang)).toFixed(1));
      }
      grid += '<polygon points="' + rp.join(" ") + '" fill="none" stroke="#cbd5e1" stroke-width="1" />';
    }
    for (var i = 0; i < radar.length; i += 1) {
      var angle = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
      axes += '<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + rMax * Math.cos(angle)).toFixed(1) + '" y2="' + (cy + rMax * Math.sin(angle)).toFixed(1) + '" stroke="#cbd5e1" stroke-width="1" />';
      var vr = (radar[i].score / 100) * rMax;
      pts.push((cx + vr * Math.cos(angle)).toFixed(1) + "," + (cy + vr * Math.sin(angle)).toFixed(1));
      var lx = cx + (rMax + 22) * Math.cos(angle);
      var ly = cy + (rMax + 20) * Math.sin(angle);
      var anchor = Math.abs(Math.cos(angle)) < 0.2 ? "middle" : (Math.cos(angle) > 0 ? "start" : "end");
      labels += '<text x="' + lx.toFixed(1) + '" y="' + ly.toFixed(1) + '" text-anchor="' + anchor + '" font-size="11" font-weight="700" fill="#1e293b">' + esc(radar[i].label) + " (" + radar[i].score + ")</text>";
    }
    return '<svg viewBox="0 0 390 228" role="img" aria-label="5軸リスキリングROIレーダーチャート">' + grid + axes + '<polygon points="' + pts.join(" ") + '" fill="rgba(15,118,110,0.22)" stroke="#0f766e" stroke-width="2.5" />' + labels + "</svg>";
  }

  function renderLiveCta() {
    if (IS_DEMO || !els.liveCtaSlot) return;
    var guide = appConfig && appConfig.guides && appConfig.guides.primaryNote;
    if (!guide || !guide.url) { els.liveCtaSlot.innerHTML = ""; return; }
    els.liveCtaSlot.innerHTML =
      '<div class="cta-box live-only" data-live-only="true">' +
      '<span class="cta-pr-tag">' + esc(guide.badge || "PR・比較ガイド") + "</span>" +
      "<h3>" + esc(guide.title) + "</h3>" +
      "<p>" + esc(guide.desc) + "</p>" +
      '<a class="cta-link-btn" data-testid="primary-note-cta" href="' + esc(guide.url) + '" target="_blank" rel="noopener noreferrer">' + esc(guide.ctaLabel) + "</a></div>";
    if (window.SimTelemetry && typeof window.SimTelemetry.decorateLinks === "function") {
      window.SimTelemetry.decorateLinks(els.liveCtaSlot);
    }
  }

  function renderDemoConfigPreview() {
    if (!IS_DEMO || !els.demoConfigSlot) return;
    var sanitized = {
      schemaVersion: appConfig.schemaVersion,
      meta: appConfig.meta,
      mode: "demo_clean_isolated",
      inputState: state,
      supportedSchemes: ["meti_70", "mhlw_80", "self_only"]
    };
    els.demoConfigSlot.classList.remove("hidden");
    els.demoConfigSlot.innerHTML =
      '<div class="demo-config-box" data-testid="demo-config-preview"><strong>config.json 分離設定プレビュー（EdTech・研修B2B導入検証用／外部URL除外済）</strong><pre>' + esc(JSON.stringify(sanitized, null, 2)) + "</pre></div>";
  }

  function buildMemoText(res) {
    return [
      "【IT・AIリスキリング補助金＆年収回収30秒試算メモ】",
      "・対象ルート: " + res.meta.title,
      "・適用制度目安: " + res.schemeLabel,
      "・定価受講料: " + yenMan(res.costs.listTuitionYen) + " → 最大補助後 実質自己負担: " + yenMan(res.costs.netCostMaxYen) + "（補助概算 " + yenMan(res.costs.maxBenefitYen) + "）",
      "・想定年収アップ目安: +" + res.roi.expectedLiftMan + "万円（概算手取り +" + res.roi.netLiftMan + "万円/年）",
      "・実質負担の回収月数: 約" + res.roi.paybackNetMonths + "ヶ月（定価ベース 約" + res.roi.paybackListMonths + "ヶ月）",
      "・3年累積純リターン目安: +" + res.roi.threeYearNetReturnMan + "万円",
      "※一般公開制度・2026年標準税社保モデルによる概算参考値です。"
    ].join("\n");
  }

  function downloadPng(res) {
    var c = document.createElement("canvas");
    c.width = 1200; c.height = 630;
    var ctx = c.getContext("2d");
    if (!ctx) return;
    var g = ctx.createLinearGradient(0, 0, 1200, 630);
    g.addColorStop(0, "#0f172a"); g.addColorStop(0.6, "#134e4a"); g.addColorStop(1, "#0f766e");
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1200, 630);
    ctx.fillStyle = "#fff"; ctx.font = "bold 28px sans-serif";
    ctx.fillText("IT・AIリスキリング補助金＆年収回収 30秒試算カード", 56, 78);
    ctx.fillStyle = "#5eead4"; ctx.font = "bold 40px sans-serif";
    ctx.fillText(res.meta.title, 56, 154);
    ctx.fillStyle = "rgba(255,255,255,0.14)"; ctx.fillRect(56, 206, 1088, 178);
    ctx.fillStyle = "#cbd5e1"; ctx.font = "bold 22px sans-serif";
    ctx.fillText("最大補助後 実質負担", 86, 256);
    ctx.fillText("実質負担の回収月数", 468, 256);
    ctx.fillText("3年累積純リターン", 840, 256);
    ctx.fillStyle = "#fff"; ctx.font = "bold 46px sans-serif";
    ctx.fillText(yenMan(res.costs.netCostMaxYen), 86, 326);
    ctx.fillStyle = "#fde047"; ctx.fillText("約" + res.roi.paybackNetMonths + "ヶ月", 468, 326);
    ctx.fillStyle = "#6ee7b7"; ctx.fillText("+" + res.roi.threeYearNetReturnMan + "万円", 840, 326);
    ctx.fillStyle = "#e2e8f0"; ctx.font = "22px sans-serif";
    ctx.fillText("定価 " + yenMan(res.costs.listTuitionYen) + " ／ 補助概算 " + yenMan(res.costs.maxBenefitYen) + "（最大" + res.maxRatePct + "%）", 56, 456);
    ctx.fillStyle = "#94a3b8"; ctx.font = "18px sans-serif";
    ctx.fillText("※一般公開制度・2026年標準税社保モデルに基づく参考概算（ブラウザ内完結生成）", 56, 564);
    var a = document.createElement("a");
    a.download = "reskill-roi-result-1200x630.png";
    a.href = c.toDataURL("image/png");
    a.click();
  }

  function runEvaluation(shouldScroll) {
    var res = Calc.evaluate(state);
    lastResult = res;
    hasEvaluated = true;

    els.resultSection.classList.remove("hidden");
    els.resultBadge.textContent = res.meta.badge + "（最大補助 " + res.maxRatePct + "%）";
    els.resultTypeTitle.textContent = res.meta.title;
    els.resultHeadline.textContent = res.meta.headline;
    els.resultSummary.textContent = res.meta.summary;
    els.schemeNote.textContent = "適用想定制度：" + res.schemeLabel;

    els.kpiGrid.innerHTML =
      '<div class="kpi-box"><div class="kpi-label">最大補助適用後の実質自己負担</div><div class="kpi-value num">' + esc(yenMan(res.costs.netCostMaxYen)) + '</div><div class="kpi-sub">定価 ' + esc(yenMan(res.costs.listTuitionYen)) + " − 補助 " + esc(yenMan(res.costs.maxBenefitYen)) + "</div></div>" +
      '<div class="kpi-box"><div class="kpi-label">受講費の回収月数（実質負担ベース）</div><div class="kpi-value num">約' + res.roi.paybackNetMonths + 'ヶ月</div><div class="kpi-sub">定価ベース約' + res.roi.paybackListMonths + "ヶ月から短縮</div></div>" +
      '<div class="kpi-box"><div class="kpi-label">3年累積純リターン（概算手取り）</div><div class="kpi-value num">+' + res.roi.threeYearNetReturnMan + '万円</div><div class="kpi-sub">年間手取り増目安 +' + res.roi.netLiftMan + "万円/年</div></div>";

    els.chartCostSvg.innerHTML = renderCostSvg(res.costs);
    els.chartPaybackSvg.innerHTML = renderPaybackSvg(res.roi);
    els.chartRadarSvg.innerHTML = renderRadarSvg(res.radar);
    els.actionsList.innerHTML = res.meta.actions.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("");

    renderLiveCta();
    renderDemoConfigPreview();

    if (!IS_DEMO && window.SimTelemetry && typeof window.SimTelemetry.track === "function") {
      window.SimTelemetry.track("sim_result_view", { tool_id: "tool15-reskill-roi", track: res.meta.id, scheme: state.scheme });
    }
    if (shouldScroll && typeof els.resultSection.scrollIntoView === "function") {
      els.resultSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function wireEvents() {
    els.tabWizard.addEventListener("click", function () { setInputMode("wizard"); });
    els.tabBulk.addEventListener("click", function () { setInputMode("bulk"); });
    els.btnPrev.addEventListener("click", function () { if (currentStep > 0) { currentStep -= 1; renderWizard(); } });
    els.btnNext.addEventListener("click", function () { if (currentStep < QUESTIONS.length - 1) { currentStep += 1; renderWizard(); } else { runEvaluation(true); } });
    els.btnRunBulk.addEventListener("click", function () { runEvaluation(true); });
    els.btnCopyMemo.addEventListener("click", function () {
      if (!lastResult) return;
      var t = buildMemoText(lastResult);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(t).then(function () { els.copyToast.textContent = "試算メモをクリップボードにコピーしました。"; }).catch(function () { els.copyToast.textContent = "試算メモを作成しました。"; });
      } else { els.copyToast.textContent = "試算メモを作成しました。"; }
    });
    els.btnDownloadPng.addEventListener("click", function () { if (lastResult) { downloadPng(lastResult); els.copyToast.textContent = "1200×630 結果カードPNGを生成しました。"; } });
    els.btnReset.addEventListener("click", function () {
      state = Object.assign({}, IS_DEMO ? appConfig.demoPreset : appConfig.defaults);
      currentStep = 0; hasEvaluated = false;
      els.resultSection.classList.add("hidden"); els.copyToast.textContent = "";
      setInputMode("wizard");
    });
  }

  function init() {
    applyDemoIsolation();
    wireEvents();
    function startUi() {
      state = Object.assign({}, IS_DEMO && appConfig.demoPreset ? appConfig.demoPreset : appConfig.defaults);
      renderBulkForm(); renderWizard();
      if (IS_DEMO) runEvaluation(false);
    }
    if (IS_DEMO || window.location.protocol === "file:") { startUi(); return; }
    fetch("./config.json", { cache: "no-store" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { if (j && j.meta) appConfig = j; startUi(); })
      .catch(function () { startUi(); });
  }
  init();
})();
