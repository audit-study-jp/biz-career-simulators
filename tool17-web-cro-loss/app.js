(function () {
  "use strict";

  var Calc = window.Tool17Calc;

  var QUESTIONS = [
    {
      id: "monthlyPv",
      step: 1,
      title: "自社サイト・LPの月間アクセス数（PV目安）は？",
      help: "現在のアクセス規模から、CVR改善・SEO強化による売上伸びしろを算出します。",
      options: [
        { value: 1000, label: "月間 1,000 PV前後", desc: "立ち上げ期・小規模サービスサイト・特定LP" },
        { value: 5000, label: "月間 5,000 PV前後", desc: "中小企業の標準的なコーポレート・サービスサイト" },
        { value: 15000, label: "月間 15,000 PV前後", desc: "SEO記事や広告運用が回り始めている成長サイト" },
        { value: 50000, label: "月間 50,000 PV以上", desc: "CVR 0.1%改善だけで大きな売上インパクトが出る規模" }
      ]
    },
    {
      id: "currentCvrPct",
      step: 2,
      title: "現在の問い合わせ・資料請求・申込率（CVR目安）は？",
      help: "訪問数に対する問い合わせ・申込の割合（概算）を選んでください。",
      options: [
        { value: 0.3, label: "0.3%前後（ほぼ問い合わせが来ない）", desc: "LP構造・スマホUI・CTA導線に大きな改善余地あり" },
        { value: 0.8, label: "0.8%前後（平均的だが伸ばしたい）", desc: "30秒診断ツールやフォーム改善で1.2%超を狙える水準" },
        { value: 1.5, label: "1.5%前後（一定反応あり）", desc: "SEO/AEO自然流入増と商談化率向上の掛け算が有効" },
        { value: 2.5, label: "2.5%以上（高反応・規模拡大期）", desc: "AI検索対応と診断コンテンツ横展開でリード量を拡大" }
      ]
    },
    {
      id: "dealValueMan",
      step: 3,
      title: "1件成約あたりの平均単価・LTV（万円）は？",
      help: "機会損失額（年間）と投資回収月数を試算する基準になります。",
      options: [
        { value: 3, label: "3万円前後（スポット・小額商品）", desc: "単品サービス・講座・サブスク初期単価" },
        { value: 10, label: "10万円前後（標準B2B/専門サービス）", desc: "定額パッケージ・制作・コンサル・士業案件" },
        { value: 30, label: "30万円前後（法人継続・中規模案件）", desc: "年契約SaaS・法人受託・人材紹介・住宅/不動産" },
        { value: 80, label: "80万円以上（高単価B2B・エンタープライズ）", desc: "年間顧問・システム開発・大型法人契約" }
      ]
    },
    {
      id: "mainIssue",
      step: 4,
      title: "現在いちばん気になっているWeb集客の課題は？",
      help: "課題タイプに応じた標準改善シナリオ（保守・標準・上位）と優先3ステップを提示します。",
      options: [
        { value: "mobile_speed", label: "スマホで見づらい・表示が重くすぐ離脱される", desc: "スマホFV短縮・表示速度1秒以内化が最優先" },
        { value: "lp_form_drop", label: "アクセスはあるのに問い合わせ・申込に至らない", desc: "フォーム摩擦削減・一人称CTA・診断入口導入が有効" },
        { value: "seo_aeo_gap", label: "Google検索やAI検索（ChatGPT/Gemini等）で出てこない", desc: "JSON-LD構造化データ・llms.txt・テクニカルSEO整備" },
        { value: "no_interactive_tool", label: "他社と差別化できる「動く30秒診断ツール」がない", desc: "維持費¥0の診断シミュレーターでリード獲得と商談化を加速" }
      ]
    },
    {
      id: "budgetMan",
      step: 5,
      title: "想定しているWeb改善・ツール導入予算は？",
      help: "タップするとそのまま年間機会損失額・投資回収月数・初年度ROIが表示されます。",
      options: [
        { value: 5, label: "5万円パッケージ（スポット改修・SEO/構造化）", desc: "サイト高速化・JSON-LD・llms.txt・スマホUI改修目安" },
        { value: 8, label: "8万円パッケージ（30秒Web診断ツール開発）", desc: "維持費¥0の静的Web診断＋商談用オフライン単体HTML込み" },
        { value: 15, label: "15万円パッケージ（LP改善＋診断ツール一式）", desc: "CVR改善・計測設計・診断アプリ＋提案スライド一括導入" }
      ]
    }
  ];

  var FALLBACK_CONFIG = {
    schemaVersion: "1.0.0",
    meta: { toolId: "tool17-web-cro-loss", version: "1.0.0", title: "中小企業のWeb集客・LP離脱＆SEO/AEO機会損失 30秒ROI診断", shortTitle: "Web集客・LP離脱＆SEO機会損失ROI診断", updatedAt: "2026-12-17" },
    defaults: { monthlyPv: 5000, currentCvrPct: 0.8, dealValueMan: 10, mainIssue: "lp_form_drop", budgetMan: 8 },
    demoPreset: { monthlyPv: 15000, currentCvrPct: 0.8, dealValueMan: 30, mainIssue: "no_interactive_tool", budgetMan: 8 },
    guides: null
  };

  var params = new URLSearchParams(window.location.search || "");
  var IS_DEMO = window.APP_FORCE_DEMO === true || params.get("mode") === "demo";

  var appConfig = FALLBACK_CONFIG;
  var state = Object.assign({}, FALLBACK_CONFIG.defaults);
  var currentStep = 0, inputMode = "wizard", hasEvaluated = false, lastResult = null;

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
    kpiGrid: document.getElementById("kpiGrid"),
    chartSalesSvg: document.getElementById("chartSalesSvg"),
    chartScenarioSvg: document.getElementById("chartScenarioSvg"),
    chartRadarSvg: document.getElementById("chartRadarSvg"),
    actionsList: document.getElementById("actionsList"),
    liveCtaSlot: document.getElementById("liveCtaSlot"),
    btnCopyMemo: document.getElementById("btnCopyMemo"),
    btnDownloadPng: document.getElementById("btnDownloadPng"),
    btnReset: document.getElementById("btnReset"),
    copyToast: document.getElementById("copyToast"),
    demoConfigSlot: document.getElementById("demoConfigSlot")
  };

  function esc(s) { return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;"); }

  function applyDemoIsolation() {
    if (!IS_DEMO) return;
    if (els.headerBadgeSlot) els.headerBadgeSlot.innerHTML = '<span class="badge-demo">クリーン技術デモモード（B2B法人商談用）</span>';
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
      var opt = q.options[i], sel = String(state[q.id]) === String(opt.value);
      html += '<button type="button" class="option-btn' + (sel ? " selected" : "") + '" data-qid="' + esc(q.id) + '" data-val="' + esc(opt.value) + '" aria-pressed="' + (sel ? "true" : "false") + '"><span class="option-label">' + esc(opt.label) + '</span><span class="option-desc">' + esc(opt.desc) + "</span></button>";
    }
    els.optionsGrid.innerHTML = html;
    els.btnPrev.disabled = currentStep === 0;
    els.btnPrev.style.visibility = currentStep === 0 ? "hidden" : "visible";
    els.btnNext.textContent = currentStep === QUESTIONS.length - 1 ? "ROI診断結果を見る →" : "次の質問へ →";
    var btns = els.optionsGrid.querySelectorAll(".option-btn");
    for (var b = 0; b < btns.length; b += 1) {
      btns[b].addEventListener("click", function (ev) {
        var el = ev.currentTarget, qid = el.getAttribute("data-qid"), v = el.getAttribute("data-val");
        state[qid] = (qid === "mainIssue") ? v : Number(v);
        syncBulkInputs();
        if (currentStep < QUESTIONS.length - 1) { currentStep += 1; renderWizard(); } else { runEvaluation(true); }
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
        var el = ev.currentTarget, qid = el.getAttribute("data-qid");
        state[qid] = (qid === "mainIssue") ? el.value : Number(el.value);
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

  function renderSalesSvg(res) {
    var maxV = Math.max(res.scenarios.stdAfterAnnualMan, 50);
    var items = [
      { label: "現状 年間売上目安", val: res.current.annualSalesMan, color: "#64748b" },
      { label: "改善後（標準）", val: res.scenarios.stdAfterAnnualMan, color: "#0284c7" }
    ];
    var barMax = 195, rows = "";
    for (var i = 0; i < items.length; i += 1) {
      var it = items[i], y = 36 + i * 68;
      var w = Math.max(18, Math.round((it.val / maxV) * barMax));
      rows += '<text x="6" y="' + (y + 18) + '" font-size="12" font-weight="700" fill="#0f172a">' + esc(it.label) + '</text><rect x="132" y="' + y + '" width="' + barMax + '" height="28" rx="7" fill="#e2e8f0" /><rect x="132" y="' + y + '" width="' + w + '" height="28" rx="7" fill="' + it.color + '" /><text x="' + (132 + barMax + 8) + '" y="' + (y + 19) + '" font-size="12" font-weight="800" fill="#0f172a">' + it.val + "万円</text>";
    }
    return '<svg viewBox="0 0 420 194" role="img" aria-label="現状と改善後の年間売上比較グラフ">' + rows + "</svg>";
  }

  function renderScenarioSvg(sc) {
    var maxV = Math.max(sc.highGainAnnualMan, 30);
    var items = [
      { label: "保守シナリオ増収", val: sc.lowGainAnnualMan, color: "#94a3b8" },
      { label: "標準シナリオ増収", val: sc.stdGainAnnualMan, color: "#0284c7" },
      { label: "上位シナリオ増収", val: sc.highGainAnnualMan, color: "#047857" }
    ];
    var barMax = 195, rows = "";
    for (var i = 0; i < items.length; i += 1) {
      var it = items[i], y = 24 + i * 54;
      var w = Math.max(18, Math.round((it.val / maxV) * barMax));
      rows += '<text x="6" y="' + (y + 18) + '" font-size="12" font-weight="700" fill="#0f172a">' + esc(it.label) + '</text><rect x="132" y="' + y + '" width="' + barMax + '" height="26" rx="7" fill="#e2e8f0" /><rect x="132" y="' + y + '" width="' + w + '" height="26" rx="7" fill="' + it.color + '" /><text x="' + (132 + barMax + 8) + '" y="' + (y + 18) + '" font-size="12" font-weight="800" fill="#0f172a">+' + it.val + "万円</text>";
    }
    return '<svg viewBox="0 0 420 194" role="img" aria-label="3シナリオ年間機会損失回収比較グラフ">' + rows + "</svg>";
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
    return '<svg viewBox="0 0 390 228" role="img" aria-label="5軸Web集客改善ROIレーダーチャート">' + grid + axes + '<polygon points="' + pts.join(" ") + '" fill="rgba(2,132,199,0.22)" stroke="#0284c7" stroke-width="2.5" />' + labels + "</svg>";
  }

  function renderLiveCta() {
    if (IS_DEMO || !els.liveCtaSlot) return;
    var g = appConfig && appConfig.guides && appConfig.guides.b2bPortalCta;
    if (!g || !g.url) { els.liveCtaSlot.innerHTML = ""; return; }
    els.liveCtaSlot.innerHTML =
      '<div class="cta-box live-only" data-live-only="true"><span class="cta-pr-tag">' + esc(g.badge) + "</span><h3>" + esc(g.title) + "</h3><p>" + esc(g.desc) + '</p><a class="cta-link-btn" data-testid="primary-portal-cta" href="' + esc(g.url) + '">' + esc(g.ctaLabel) + "</a></div>";
    if (window.SimTelemetry && typeof window.SimTelemetry.decorateLinks === "function") {
      window.SimTelemetry.decorateLinks(els.liveCtaSlot);
    }
  }

  function renderDemoConfigPreview() {
    if (!IS_DEMO || !els.demoConfigSlot) return;
    var sanitized = { schemaVersion: appConfig.schemaVersion, meta: appConfig.meta, mode: "demo_clean_isolated", inputState: state };
    els.demoConfigSlot.classList.remove("hidden");
    els.demoConfigSlot.innerHTML = '<div class="demo-config-box" data-testid="demo-config-preview"><strong>config.json 分離設定プレビュー（法人Web改善・診断ツール受託デモ用／外部URL除外済）</strong><pre>' + esc(JSON.stringify(sanitized, null, 2)) + "</pre></div>";
  }

  function buildMemoText(res) {
    return [
      "【Web集客・LP離脱＆SEO/AEO機会損失 30秒ROI稟議メモ】",
      "・前提: 月間 " + res.input.monthlyPv + "PV / CVR " + res.input.currentCvrPct + "% / 単価 " + res.input.dealValueMan + "万円 / 改善予算 " + res.input.budgetMan + "万円",
      "・優先改善タイプ: " + res.meta.title,
      "・年間機会損失（標準回収見込）: +" + res.scenarios.stdGainAnnualMan + "万円/年（保守 +" + res.scenarios.lowGainAnnualMan + "万〜上位 +" + res.scenarios.highGainAnnualMan + "万円）",
      "・投資回収期間: 約" + res.scenarios.paybackMonths + "ヶ月 / 初年度純効果: +" + res.scenarios.firstYearNetMan + "万円（ROI " + res.scenarios.firstYearRoiPct + "%）",
      "※標準CVR改善モデルによる参考概算であり、成果保証には該当しません。"
    ].join("\n");
  }

  function downloadPng(res) {
    var c = document.createElement("canvas");
    c.width = 1200; c.height = 630;
    var ctx = c.getContext("2d");
    if (!ctx) return;
    var g = ctx.createLinearGradient(0, 0, 1200, 630);
    g.addColorStop(0, "#0f172a"); g.addColorStop(0.6, "#0c4a6e"); g.addColorStop(1, "#0284c7");
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1200, 630);
    ctx.fillStyle = "#fff"; ctx.font = "bold 28px sans-serif";
    ctx.fillText("Web集客・LP離脱＆SEO/AEO機会損失 30秒ROI診断カード", 56, 78);
    ctx.fillStyle = "#7dd3fc"; ctx.font = "bold 36px sans-serif";
    ctx.fillText(res.meta.title, 56, 152);
    ctx.fillStyle = "rgba(255,255,255,0.14)"; ctx.fillRect(56, 206, 1088, 178);
    ctx.fillStyle = "#cbd5e1"; ctx.font = "bold 22px sans-serif";
    ctx.fillText("年間機会損失（標準回収目安）", 86, 256);
    ctx.fillText("投資回収期間", 520, 256);
    ctx.fillText("初年度ROI目安", 840, 256);
    ctx.fillStyle = "#fde047"; ctx.font = "bold 46px sans-serif";
    ctx.fillText("+" + res.scenarios.stdGainAnnualMan + "万円/年", 86, 326);
    ctx.fillStyle = "#fff"; ctx.fillText("約" + res.scenarios.paybackMonths + "ヶ月", 520, 326);
    ctx.fillStyle = "#6ee7b7"; ctx.fillText(res.scenarios.firstYearRoiPct + "%", 840, 326);
    ctx.fillStyle = "#e2e8f0"; ctx.font = "22px sans-serif";
    ctx.fillText("前提: 月間" + res.input.monthlyPv + "PV / CVR " + res.input.currentCvrPct + "% / 単価" + res.input.dealValueMan + "万円 / 予算" + res.input.budgetMan + "万円", 56, 456);
    ctx.fillStyle = "#94a3b8"; ctx.font = "18px sans-serif";
    ctx.fillText("※標準モデルに基づく概算参考値（成果保証には該当しません／ブラウザ内完結生成）", 56, 564);
    var a = document.createElement("a");
    a.download = "web-cro-loss-roi-1200x630.png";
    a.href = c.toDataURL("image/png");
    a.click();
  }

  function runEvaluation(shouldScroll) {
    var res = Calc.evaluate(state);
    lastResult = res;
    hasEvaluated = true;

    els.resultSection.classList.remove("hidden");
    els.resultBadge.textContent = res.meta.badge;
    els.resultTypeTitle.textContent = res.meta.title;
    els.resultHeadline.textContent = res.meta.headline;
    els.resultSummary.textContent = res.meta.summary;

    els.kpiGrid.innerHTML =
      '<div class="kpi-box"><div class="kpi-label">放置している年間機会損失（標準目安）</div><div class="kpi-value num">+' + res.scenarios.stdGainAnnualMan + '万円/年</div><div class="kpi-sub">保守 +' + res.scenarios.lowGainAnnualMan + "万〜上位 +" + res.scenarios.highGainAnnualMan + "万円</div></div>" +
      '<div class="kpi-box"><div class="kpi-label">投資回収期間（予算 ' + res.input.budgetMan + '万円）</div><div class="kpi-value num">約' + res.scenarios.paybackMonths + 'ヶ月</div><div class="kpi-sub">月間増収目安 +' + res.scenarios.stdMonthlyGainMan + "万円/月</div></div>" +
      '<div class="kpi-box"><div class="kpi-label">初年度ROI目安</div><div class="kpi-value num">' + res.scenarios.firstYearRoiPct + '%</div><div class="kpi-sub">初年度純効果目安 +' + res.scenarios.firstYearNetMan + "万円</div></div>";

    els.chartSalesSvg.innerHTML = renderSalesSvg(res);
    els.chartScenarioSvg.innerHTML = renderScenarioSvg(res.scenarios);
    els.chartRadarSvg.innerHTML = renderRadarSvg(res.radar);
    els.actionsList.innerHTML = res.meta.actions.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("");

    renderLiveCta();
    renderDemoConfigPreview();

    if (!IS_DEMO && window.SimTelemetry && typeof window.SimTelemetry.track === "function") {
      window.SimTelemetry.track("sim_result_view", { tool_id: "tool17-web-cro-loss", main_issue: state.mainIssue });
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
        navigator.clipboard.writeText(t).then(function () { els.copyToast.textContent = "社内稟議メモをクリップボードにコピーしました。"; }).catch(function () { els.copyToast.textContent = "稟議メモを作成しました。"; });
      } else { els.copyToast.textContent = "稟議メモを作成しました。"; }
    });
    els.btnDownloadPng.addEventListener("click", function () { if (lastResult) { downloadPng(lastResult); els.copyToast.textContent = "1200×630 稟議カードPNGを生成しました。"; } });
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
