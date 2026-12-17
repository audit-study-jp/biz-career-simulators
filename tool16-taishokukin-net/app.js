(function () {
  "use strict";

  var Calc = window.Tool16Calc;

  var QUESTIONS = [
    {
      id: "amountMan",
      step: 1,
      title: "退職金の支給見込額（額面）を選んでください",
      help: "2026年一般公開の退職所得控除・分離課税モデルで概算手取りと税額を算出します。",
      options: [
        { value: 300, label: "300万円前後", desc: "勤続3〜10年前後の転職・中途退職の目安" },
        { value: 500, label: "500万円前後", desc: "勤続10〜15年前後の退職金・企業型DC一時金目安" },
        { value: 1000, label: "1,000万円前後", desc: "中堅〜ベテラン転職・早期退職の標準レンジ" },
        { value: 1500, label: "1,500万円前後", desc: "勤続20〜25年・中堅〜大手企業の標準レンジ" },
        { value: 2000, label: "2,000万円前後", desc: "勤続25〜30年・大手企業定年・早期優遇レンジ" },
        { value: 3000, label: "3,000万円前後", desc: "長期勤続・管理職・企業年金合算の上位レンジ" }
      ]
    },
    {
      id: "years",
      step: 2,
      title: "勤続年数（1年未満は切り上げ）はどのくらいですか？",
      help: "勤続20年以下は年40万円（最低80万円）、21年目以降は年70万円へ退職所得控除が拡大します。",
      options: [
        { value: 3, label: "3年（短期・5年以下）", desc: "控除120万円（控除後300万超は1/2特例なし）" },
        { value: 5, label: "5年（短期・5年以下）", desc: "控除200万円（短期退職手当ルール適用）" },
        { value: 10, label: "10年", desc: "退職所得控除 400万円・1/2課税適用" },
        { value: 15, label: "15年", desc: "退職所得控除 600万円・1/2課税適用" },
        { value: 20, label: "20年", desc: "退職所得控除 800万円・1/2課税適用" },
        { value: 25, label: "25年（20年超）", desc: "退職所得控除 1,150万円（年70万拡大）" },
        { value: 30, label: "30年（20年超）", desc: "退職所得控除 1,500万円（年70万拡大）" },
        { value: 35, label: "35年（20年超）", desc: "退職所得控除 1,850万円（年70万拡大）" }
      ]
    },
    {
      id: "reason",
      step: 3,
      title: "退職の理由・タイミングに近いものは？",
      help: "退職後のキャッシュ防衛と次キャリア準備のアドバイスを出し分けます。",
      options: [
        { value: "voluntary", label: "キャリアアップ・自己都合退職（転職・独立）", desc: "退職金を交渉余力や運転資金として活かすフェーズ" },
        { value: "company", label: "早期退職優遇・会社都合退職", desc: "割増退職金と失業給付・再就職支援を並行検討" },
        { value: "retirement", label: "定年退職・セカンドキャリア移行", desc: "一時金と年金の受取バランスと資産寿命設計が鍵" }
      ]
    },
    {
      id: "payoutPref",
      step: 4,
      title: "現在検討している受取方式に近いものは？",
      help: "一時金100%・控除枠内一時金＋年金併用・年金中心の3パターンを手取り額で横並び比較します。",
      options: [
        { value: "lump_sum", label: "一時金でまとめて受け取りたい", desc: "退職所得控除と1/2分離課税の優遇を最大活用" },
        { value: "hybrid", label: "一時金と年金の併用を検討中", desc: "非課税枠内を一時金・超過分を分割する折衷案" },
        { value: "annuity", label: "年金形式（分割）での受取を検討中", desc: "毎年の公的年金等控除や国保・介護保険影響も比較" }
      ]
    },
    {
      id: "nextPlan",
      step: 5,
      title: "退職後の主な進路・優先テーマはどれですか？",
      help: "タップするとそのまま30秒試算結果・3受取方式比較グラフが表示されます。",
      options: [
        { value: "career_change", label: "年収アップ転職・専門キャリアへのステップアップ", desc: "手残り資金を生活防衛費にしつつ市場価値を最大化" },
        { value: "independent", label: "フリーランス独立・マイクロ法人・開業準備", desc: "初年度の運転資金・国保・青色申告設計を優先" },
        { value: "asset_build", label: "新NISA・老後資金など中長期の資産形成", desc: "退職金の3バケツ配分と受取方式の最適化を優先" }
      ]
    }
  ];

  var FALLBACK_CONFIG = {
    schemaVersion: "1.0.0",
    meta: {
      toolId: "tool16-taishokukin-net",
      version: "1.0.0",
      title: "退職金手取り＆一時金/年金受取 最適比較30秒シミュレーター",
      shortTitle: "退職金手取り＆受取方式30秒試算",
      updatedAt: "2026-12-17"
    },
    defaults: { amountMan: 1000, years: 15, reason: "voluntary", payoutPref: "lump_sum", nextPlan: "career_change" },
    demoPreset: { amountMan: 1500, years: 25, reason: "retirement", payoutPref: "hybrid", nextPlan: "asset_build" },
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
    ruleNote: document.getElementById("ruleNote"),
    kpiGrid: document.getElementById("kpiGrid"),
    chartBreakdownSvg: document.getElementById("chartBreakdownSvg"),
    chartPayoutSvg: document.getElementById("chartPayoutSvg"),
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

  function applyDemoIsolation() {
    if (!IS_DEMO) return;
    if (els.headerBadgeSlot) els.headerBadgeSlot.innerHTML = '<span class="badge-demo">クリーン技術デモモード（B2B実演用）</span>';
    if (els.demoBanner) els.demoBanner.classList.remove("hidden");
    var nodes = document.querySelectorAll(".live-only, [data-live-only='true']");
    for (var i = 0; i < nodes.length; i += 1) nodes[i].remove();
  }

  function renderWizard() {
    var q = QUESTIONS[currentStep];
    els.progressMeta.textContent = "ステップ " + (currentStep + 1) + " / " + QUESTIONS.length + "（約30秒・選択で自動遷移）";
    els.progressFill.style.width = Math.round(((currentStep + 1) / QUESTIONS.length) * 100) + "%";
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
    els.btnNext.textContent = currentStep === QUESTIONS.length - 1 ? "手取り試算結果を見る →" : "次の質問へ →";

    var btns = els.optionsGrid.querySelectorAll(".option-btn");
    for (var b = 0; b < btns.length; b += 1) {
      btns[b].addEventListener("click", function (ev) {
        var el = ev.currentTarget;
        var qid = el.getAttribute("data-qid");
        var v = el.getAttribute("data-val");
        state[qid] = (qid === "amountMan" || qid === "years") ? Number(v) : v;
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
        state[qid] = (qid === "amountMan" || qid === "years") ? Number(el.value) : el.value;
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

  function renderBreakdownSvg(res) {
    var maxV = Math.max(res.input.amountMan, res.deductionMan, 300);
    var items = [
      { label: "退職金 支給額", val: res.input.amountMan, color: "#64748b" },
      { label: "退職所得控除枠", val: res.deductionMan, color: "#0ea5e9" },
      { label: "一時金 概算手取り", val: res.lumpSum.netMan, color: "#4338ca" }
    ];
    var barMax = 195, rows = "";
    for (var i = 0; i < items.length; i += 1) {
      var it = items[i], y = 24 + i * 54;
      var w = Math.max(16, Math.round((it.val / maxV) * barMax));
      rows +=
        '<text x="6" y="' + (y + 18) + '" font-size="12" font-weight="700" fill="#0f172a">' + esc(it.label) + "</text>" +
        '<rect x="132" y="' + y + '" width="' + barMax + '" height="26" rx="7" fill="#e2e8f0" />' +
        '<rect x="132" y="' + y + '" width="' + w + '" height="26" rx="7" fill="' + it.color + '" />' +
        '<text x="' + (132 + barMax + 8) + '" y="' + (y + 18) + '" font-size="12" font-weight="800" fill="#0f172a">' + it.val + "万円</text>";
    }
    return '<svg viewBox="0 0 420 194" role="img" aria-label="退職金支給額・控除枠・手取り額比較グラフ">' + rows + "</svg>";
  }

  function renderPayoutSvg(cmp, gross) {
    var maxV = Math.max(gross, 300);
    var items = [
      { label: "一時金100%", val: cmp.lumpNetMan, color: "#4338ca" },
      { label: "一時金＋年金併用", val: cmp.hybridNetMan, color: "#047857" },
      { label: "年金中心受取", val: cmp.annuityNetMan, color: "#94a3b8" }
    ];
    var barMax = 195, rows = "";
    for (var i = 0; i < items.length; i += 1) {
      var it = items[i], y = 24 + i * 54;
      var w = Math.max(16, Math.round((it.val / maxV) * barMax));
      rows +=
        '<text x="6" y="' + (y + 18) + '" font-size="12" font-weight="700" fill="#0f172a">' + esc(it.label) + "</text>" +
        '<rect x="132" y="' + y + '" width="' + barMax + '" height="26" rx="7" fill="#e2e8f0" />' +
        '<rect x="132" y="' + y + '" width="' + w + '" height="26" rx="7" fill="' + it.color + '" />' +
        '<text x="' + (132 + barMax + 8) + '" y="' + (y + 18) + '" font-size="12" font-weight="800" fill="#0f172a">' + it.val + "万円</text>";
    }
    return '<svg viewBox="0 0 420 194" role="img" aria-label="一時金・併用・年金受取の手取り比較グラフ">' + rows + "</svg>";
  }

  function renderRadarSvg(radar) {
    var cx = 195, cy = 114, rMax = 74, grid = "", axes = "", pts = [], labels = "";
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
      var lx = cx + (rMax + 22) * Math.cos(angle), ly = cy + (rMax + 20) * Math.sin(angle);
      var anchor = Math.abs(Math.cos(angle)) < 0.2 ? "middle" : (Math.cos(angle) > 0 ? "start" : "end");
      labels += '<text x="' + lx.toFixed(1) + '" y="' + ly.toFixed(1) + '" text-anchor="' + anchor + '" font-size="11" font-weight="700" fill="#1e293b">' + esc(radar[i].label) + " (" + radar[i].score + ")</text>";
    }
    return '<svg viewBox="0 0 390 228" role="img" aria-label="5軸退職金最適化レーダーチャート">' + grid + axes + '<polygon points="' + pts.join(" ") + '" fill="rgba(67,56,202,0.22)" stroke="#4338ca" stroke-width="2.5" />' + labels + "</svg>";
  }

  function renderLiveCta(res) {
    if (IS_DEMO || !els.liveCtaSlot) return;
    var guide = appConfig && appConfig.guides && appConfig.guides.byPlan && appConfig.guides.byPlan[res.meta.id];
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
      supportedPlans: ["career_change", "independent", "asset_build"]
    };
    els.demoConfigSlot.classList.remove("hidden");
    els.demoConfigSlot.innerHTML =
      '<div class="demo-config-box" data-testid="demo-config-preview"><strong>config.json 分離設定プレビュー（金融・FP・人材B2B導入検証用／外部URL除外済）</strong><pre>' + esc(JSON.stringify(sanitized, null, 2)) + "</pre></div>";
  }

  function buildMemoText(res) {
    return [
      "【退職金手取り＆一時金/年金受取 30秒試算メモ】",
      "・支給見込額: " + res.input.amountMan + "万円（勤続 " + res.input.years + "年）",
      "・退職所得控除額: " + res.deductionMan + "万円 / 課税退職所得: " + res.taxableMan + "万円",
      "・一時金 概算手取り: " + res.lumpSum.netMan + "万円（手取り率 " + res.lumpSum.takeHomeRatioPct + "% / 税計 " + res.lumpSum.totalTaxMan + "万円）",
      "・3方式手取り比較: 一時金 " + res.compare.lumpNetMan + "万 / 併用 " + res.compare.hybridNetMan + "万 / 年金中心 " + res.compare.annuityNetMan + "万円",
      "・判定: " + res.compare.bestPayoutLabel,
      "※2026年一般公開税制に基づく参考概算です（個別税務相談には該当しません）。"
    ].join("\n");
  }

  function downloadPng(res) {
    var c = document.createElement("canvas");
    c.width = 1200; c.height = 630;
    var ctx = c.getContext("2d");
    if (!ctx) return;
    var g = ctx.createLinearGradient(0, 0, 1200, 630);
    g.addColorStop(0, "#0f172a"); g.addColorStop(0.6, "#312e81"); g.addColorStop(1, "#4338ca");
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1200, 630);
    ctx.fillStyle = "#fff"; ctx.font = "bold 28px sans-serif";
    ctx.fillText("退職金手取り＆一時金/年金受取 30秒試算カード", 56, 78);
    ctx.fillStyle = "#c7d2fe"; ctx.font = "bold 38px sans-serif";
    ctx.fillText(res.compare.bestPayoutLabel, 56, 154);
    ctx.fillStyle = "rgba(255,255,255,0.14)"; ctx.fillRect(56, 206, 1088, 178);
    ctx.fillStyle = "#cbd5e1"; ctx.font = "bold 22px sans-serif";
    ctx.fillText("一時金 概算手取り", 86, 256);
    ctx.fillText("退職所得控除額", 468, 256);
    ctx.fillText("所得税＋住民税 合計", 840, 256);
    ctx.fillStyle = "#fff"; ctx.font = "bold 46px sans-serif";
    ctx.fillText(res.lumpSum.netMan + "万円", 86, 326);
    ctx.fillStyle = "#93c5fd"; ctx.fillText(res.deductionMan + "万円", 468, 326);
    ctx.fillStyle = "#fde047"; ctx.fillText(res.lumpSum.totalTaxMan + "万円", 840, 326);
    ctx.fillStyle = "#e2e8f0"; ctx.font = "22px sans-serif";
    ctx.fillText("支給額 " + res.input.amountMan + "万円（勤続" + res.input.years + "年）／ 手取り率 " + res.lumpSum.takeHomeRatioPct + "%", 56, 456);
    ctx.fillStyle = "#94a3b8"; ctx.font = "18px sans-serif";
    ctx.fillText("※2026年一般公開税制に基づく概算参考値（個別税務相談には該当しません）", 56, 564);
    var a = document.createElement("a");
    a.download = "taishokukin-net-result-1200x630.png";
    a.href = c.toDataURL("image/png");
    a.click();
  }

  function runEvaluation(shouldScroll) {
    var res = Calc.evaluate(state);
    lastResult = res;
    hasEvaluated = true;

    els.resultSection.classList.remove("hidden");
    els.resultBadge.textContent = res.meta.badge + "（手取り率 " + res.lumpSum.takeHomeRatioPct + "%）";
    els.resultTypeTitle.textContent = res.compare.bestPayoutLabel;
    els.resultHeadline.textContent = res.meta.headline;
    els.resultSummary.textContent = res.meta.summary;
    els.ruleNote.textContent = res.shortServiceNote;

    els.kpiGrid.innerHTML =
      '<div class="kpi-box"><div class="kpi-label">一時金 概算手取り額</div><div class="kpi-value num">' + res.lumpSum.netMan + '万円</div><div class="kpi-sub">手取り率 ' + res.lumpSum.takeHomeRatioPct + "%（支給 " + res.input.amountMan + "万円）</div></div>" +
      '<div class="kpi-box"><div class="kpi-label">退職所得控除額（非課税枠）</div><div class="kpi-value num">' + res.deductionMan + '万円</div><div class="kpi-sub">課税退職所得 ' + res.taxableMan + "万円（勤続" + res.input.years + "年）</div></div>" +
      '<div class="kpi-box"><div class="kpi-label">概算税額（所得税＋住民税）</div><div class="kpi-value num">' + res.lumpSum.totalTaxMan + '万円</div><div class="kpi-sub">所得税 ' + res.lumpSum.incomeTaxMan + "万 / 住民税 " + res.lumpSum.residentTaxMan + "万</div></div>";

    els.chartBreakdownSvg.innerHTML = renderBreakdownSvg(res);
    els.chartPayoutSvg.innerHTML = renderPayoutSvg(res.compare, res.input.amountMan);
    els.chartRadarSvg.innerHTML = renderRadarSvg(res.radar);
    els.actionsList.innerHTML = res.meta.actions.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("");

    renderLiveCta(res);
    renderDemoConfigPreview();

    if (!IS_DEMO && window.SimTelemetry && typeof window.SimTelemetry.track === "function") {
      window.SimTelemetry.track("sim_result_view", { tool_id: "tool16-taishokukin-net", next_plan: res.meta.id, years: state.years });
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
