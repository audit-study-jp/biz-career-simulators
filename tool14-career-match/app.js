(function () {
  "use strict";

  var Calc = window.Tool14Calc;

  var QUESTIONS = [
    {
      id: "ageBand",
      step: 1,
      title: "現在の年齢帯を選んでください",
      help: "20代〜50代まで、年齢帯ごとの採用市場と特化窓口の適合度を反映します。",
      options: [
        { value: "20s", label: "20代（20〜29歳）", desc: "ポテンシャル・キャリア軸設計・SaaS/IT転身の選択肢が広い時期" },
        { value: "30_34", label: "30代前半（30〜34歳）", desc: "実務経験＋専門領域へのピボットやキャリア整理の分岐点" },
        { value: "35_39", label: "30代後半（35〜39歳）", desc: "専門スキル・マネジメント経験の市場評価が伸びやすい時期" },
        { value: "40_49", label: "40代（40〜49歳）", desc: "AI/IT専門性や難関資格など希少性の高い武器が活きる時期" },
        { value: "50_59", label: "50代（50〜59歳）", desc: "上流経験・専門知見を正当評価する特化型窓口の選定が鍵" }
      ]
    },
    {
      id: "currentRole",
      step: 2,
      title: "現在の主な職種・経験領域はどれですか？",
      help: "現職のベース経験から、最も評価されやすい特化窓口と想定年収レンジを算出します。",
      options: [
        { value: "it_ai", label: "ITエンジニア・AI/データ・Web開発・社内SE", desc: "開発・インフラ・データ・DX推進などの技術系キャリア" },
        { value: "sales", label: "法人営業・個人営業・SaaS営業・CS", desc: "新規開拓・既存深耕・無形商材・カスタマーサクセス等" },
        { value: "planning_admin", label: "企画・マーケ・事務・バックオフィス・管理部門", desc: "事業企画・経理・人事・法務・営業事務など" },
        { value: "unexperienced", label: "未経験・異業種・第二新卒・販売/サービス等", desc: "これからの軸づくりや成長職種へのキャリア転換を検討" }
      ]
    },
    {
      id: "currentIncome",
      step: 3,
      title: "現在の年収目安（額面）はどのあたりですか？",
      help: "想定市場価値レンジとのギャップおよび2026年基準の概算手取り差額を試算します。",
      options: [
        { value: 300, label: "〜350万円（目安300万円）", desc: "初期キャリア・未経験・年収底上げを重視したいレンジ" },
        { value: 450, label: "400万〜500万円（目安450万円）", desc: "実務経験をベースに500〜650万円帯を狙うレンジ" },
        { value: 600, label: "550万〜650万円（目安600万円）", desc: "専門性・無形商材・IT領域でハイクラス入りを狙うレンジ" },
        { value: 800, label: "700万〜900万円（目安800万円）", desc: "リード・PM・上流営業でさらなる報酬最適化を図るレンジ" },
        { value: 1000, label: "1,000万円以上（目安1,000万円）", desc: "高専門性・マネジメント領域での厳選比較レンジ" }
      ]
    },
    {
      id: "primaryGoal",
      step: 4,
      title: "今回いちばん実現したい目的はどれですか？",
      help: "目的に応じて、4つの特化窓口（SaaS営業・AI/IT・キャリア整理・オンライン資格）の優先度を判定します。",
      options: [
        { value: "salary_up", label: "現職の経験を活かして年収アップを狙いたい", desc: "市場価値の再評価と条件交渉で手取りを最大化" },
        { value: "saas_pivot", label: "SaaS営業・法人営業へ転身して市場価値を上げたい", desc: "成長中のSaaS/IT無形営業でキャリアの伸びしろを作る" },
        { value: "ai_career", label: "AI・ITエンジニア領域で専門キャリアを伸ばしたい", desc: "AI・DX・自社開発など技術力を正当評価される環境へ" },
        { value: "reskill_qual", label: "オンライン難関資格・リスキリングで専門武器を作りたい", desc: "働きながら体系的に学び、資格×実務の掛け算を狙う" },
        { value: "axis_design", label: "まずは強み棚卸し・キャリアの軸整理から始めたい", desc: "求人応募の前に、自分に合う方向性を第三者と整理" }
      ]
    },
    {
      id: "timeline",
      step: 5,
      title: "転職・学習の進め方と温度感に近いものは？",
      help: "回答をタップすると、そのまま30秒診断結果と4窓口比較が表示されます。",
      options: [
        { value: "within_3m", label: "3ヶ月以内に動きたい・具体的な比較を進めたい", desc: "特化窓口で相場確認と選考・学習計画をすぐ着手" },
        { value: "within_6m", label: "半年〜1年以内にベストな選択をしたい", desc: "準備と情報比較を並行し、納得度の高い判断を目指す" },
        { value: "explore", label: "まずは情報収集・相場と選択肢の整理から始めたい", desc: "今の市場価値と自分に合う窓口タイプを把握したい" }
      ]
    }
  ];

  var FALLBACK_CONFIG = {
    schemaVersion: "1.0.0",
    meta: {
      toolId: "tool14-career-match",
      version: "1.0.0",
      title: "SaaS営業・AIエンジニア・キャリア特化窓口 30秒適性＆年収シミュレーター",
      shortTitle: "特化型キャリア窓口 30秒適性＆年収診断",
      updatedAt: "2026-12-17"
    },
    defaults: {
      ageBand: "30_34",
      currentRole: "sales",
      currentIncome: 450,
      primaryGoal: "saas_pivot",
      timeline: "within_3m"
    },
    demoPreset: {
      ageBand: "30_34",
      currentRole: "it_ai",
      currentIncome: 600,
      primaryGoal: "ai_career",
      timeline: "within_3m"
    },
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
    ageGuardNote: document.getElementById("ageGuardNote"),
    kpiGrid: document.getElementById("kpiGrid"),
    chartMatchSvg: document.getElementById("chartMatchSvg"),
    chartSalarySvg: document.getElementById("chartSalarySvg"),
    chartRadarSvg: document.getElementById("chartRadarSvg"),
    strengthsList: document.getElementById("strengthsList"),
    actionsList: document.getElementById("actionsList"),
    liveCtaSlot: document.getElementById("liveCtaSlot"),
    btnCopyMemo: document.getElementById("btnCopyMemo"),
    btnDownloadPng: document.getElementById("btnDownloadPng"),
    btnReset: document.getElementById("btnReset"),
    copyToast: document.getElementById("copyToast"),
    demoConfigSlot: document.getElementById("demoConfigSlot")
  };

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function applyDemoIsolation() {
    if (!IS_DEMO) return;
    if (els.headerBadgeSlot) {
      els.headerBadgeSlot.innerHTML = '<span class="badge-demo">クリーン技術デモモード（B2B実演用）</span>';
    }
    if (els.demoBanner) {
      els.demoBanner.classList.remove("hidden");
    }
    var liveNodes = document.querySelectorAll(".live-only, [data-live-only='true']");
    for (var i = 0; i < liveNodes.length; i += 1) {
      liveNodes[i].remove();
    }
  }

  function getOptionLabel(qId, val) {
    for (var i = 0; i < QUESTIONS.length; i += 1) {
      if (QUESTIONS[i].id === qId) {
        var opts = QUESTIONS[i].options;
        for (var j = 0; j < opts.length; j += 1) {
          if (String(opts[j].value) === String(val)) return opts[j].label;
        }
      }
    }
    return String(val);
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
      var isSelected = String(state[q.id]) === String(opt.value);
      html +=
        '<button type="button" class="option-btn' + (isSelected ? " selected" : "") + '"' +
        ' data-qid="' + escapeHtml(q.id) + '" data-val="' + escapeHtml(opt.value) + '"' +
        ' aria-pressed="' + (isSelected ? "true" : "false") + '">' +
        '<span class="option-label">' + escapeHtml(opt.label) + "</span>" +
        '<span class="option-desc">' + escapeHtml(opt.desc) + "</span>" +
        "</button>";
    }
    els.optionsGrid.innerHTML = html;

    els.btnPrev.disabled = currentStep === 0;
    els.btnPrev.style.visibility = currentStep === 0 ? "hidden" : "visible";
    els.btnNext.textContent = currentStep === QUESTIONS.length - 1 ? "診断結果を見る →" : "次の質問へ →";

    var buttons = els.optionsGrid.querySelectorAll(".option-btn");
    for (var b = 0; b < buttons.length; b += 1) {
      buttons[b].addEventListener("click", function (ev) {
        var btn = ev.currentTarget;
        var qid = btn.getAttribute("data-qid");
        var rawVal = btn.getAttribute("data-val");
        state[qid] = qid === "currentIncome" ? Number(rawVal) : rawVal;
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
      html += '<div class="field-group">';
      html += '<label for="bulk_' + escapeHtml(q.id) + '">Q' + q.step + ". " + escapeHtml(q.title) + "</label>";
      html += '<select id="bulk_' + escapeHtml(q.id) + '" class="field-select" data-qid="' + escapeHtml(q.id) + '">';
      for (var j = 0; j < q.options.length; j += 1) {
        var opt = q.options[j];
        var sel = String(state[q.id]) === String(opt.value) ? " selected" : "";
        html += '<option value="' + escapeHtml(opt.value) + '"' + sel + ">" + escapeHtml(opt.label) + "</option>";
      }
      html += "</select></div>";
    }
    els.bulkFields.innerHTML = html;

    var selects = els.bulkFields.querySelectorAll("select");
    for (var s = 0; s < selects.length; s += 1) {
      selects[s].addEventListener("change", function (ev) {
        var selEl = ev.currentTarget;
        var qid = selEl.getAttribute("data-qid");
        state[qid] = qid === "currentIncome" ? Number(selEl.value) : selEl.value;
        if (hasEvaluated) {
          runEvaluation(false);
        }
      });
    }
  }

  function syncBulkInputs() {
    var selects = els.bulkFields.querySelectorAll("select");
    for (var s = 0; s < selects.length; s += 1) {
      var qid = selects[s].getAttribute("data-qid");
      if (state[qid] !== undefined) {
        selects[s].value = String(state[qid]);
      }
    }
  }

  function setInputMode(mode) {
    inputMode = mode === "bulk" ? "bulk" : "wizard";
    var isBulk = inputMode === "bulk";
    els.tabWizard.classList.toggle("active", !isBulk);
    els.tabBulk.classList.toggle("active", isBulk);
    els.wizardPanel.classList.toggle("hidden", isBulk);
    els.bulkPanel.classList.toggle("hidden", !isBulk);
    if (isBulk) {
      syncBulkInputs();
    } else {
      renderWizard();
    }
  }

  function renderMatchChartSvg(ranking) {
    var rows = "";
    var barMax = 210;
    for (var i = 0; i < ranking.length; i += 1) {
      var item = ranking[i];
      var y = 18 + i * 44;
      var w = Math.max(24, Math.round((item.score / 100) * barMax));
      var fill = i === 0 ? "#1d4ed8" : (i === 1 ? "#0ea5e9" : "#94a3b8");
      rows +=
        '<text x="8" y="' + (y + 15) + '" font-size="12" font-weight="700" fill="#0f172a">' + escapeHtml(item.meta.shortName) + "</text>" +
        '<rect x="160" y="' + y + '" width="' + barMax + '" height="22" rx="6" fill="#e2e8f0" />' +
        '<rect x="160" y="' + y + '" width="' + w + '" height="22" rx="6" fill="' + fill + '" />' +
        '<text x="' + (160 + barMax + 10) + '" y="' + (y + 16) + '" font-size="12" font-weight="800" fill="#0f172a">' + item.score + "点</text>";
    }
    return '<svg viewBox="0 0 430 198" role="img" aria-label="4特化窓口の適性マッチ度比較グラフ">' + rows + "</svg>";
  }

  function renderSalaryChartSvg(salary) {
    var maxVal = Math.max(salary.year3PotentialMan, salary.expectedMaxMan, salary.currentGrossMan, 500);
    var items = [
      { label: "現在年収目安", val: salary.currentGrossMan, color: "#64748b" },
      { label: "想定レンジ中央", val: salary.expectedMidMan, color: "#1d4ed8" },
      { label: "3年後ポテンシャル", val: salary.year3PotentialMan, color: "#047857" }
    ];
    var barMax = 210;
    var rows = "";
    for (var i = 0; i < items.length; i += 1) {
      var it = items[i];
      var y = 26 + i * 54;
      var w = Math.max(28, Math.round((it.val / maxVal) * barMax));
      rows +=
        '<text x="8" y="' + (y + 18) + '" font-size="12" font-weight="700" fill="#0f172a">' + escapeHtml(it.label) + "</text>" +
        '<rect x="136" y="' + y + '" width="' + barMax + '" height="26" rx="7" fill="#e2e8f0" />' +
        '<rect x="136" y="' + y + '" width="' + w + '" height="26" rx="7" fill="' + it.color + '" />' +
        '<text x="' + (136 + barMax + 10) + '" y="' + (y + 18) + '" font-size="13" font-weight="800" fill="#0f172a">' + it.val + "万円</text>";
    }
    return '<svg viewBox="0 0 430 198" role="img" aria-label="現在年収・想定年収・3年後ポテンシャル比較グラフ">' + rows + "</svg>";
  }

  function renderRadarSvg(radar) {
    var cx = 195;
    var cy = 112;
    var rMax = 76;
    var rings = [0.33, 0.66, 1.0];
    var grid = "";
    var axes = "";
    var pts = [];
    var labels = "";

    for (var ri = 0; ri < rings.length; ri += 1) {
      var r = rMax * rings[ri];
      var rPts = [];
      for (var k = 0; k < 5; k += 1) {
        var ang = -Math.PI / 2 + (k * 2 * Math.PI) / 5;
        rPts.push((cx + r * Math.cos(ang)).toFixed(1) + "," + (cy + r * Math.sin(ang)).toFixed(1));
      }
      grid += '<polygon points="' + rPts.join(" ") + '" fill="none" stroke="#cbd5e1" stroke-width="1" />';
    }

    for (var i = 0; i < radar.length; i += 1) {
      var angle = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
      var ax = cx + rMax * Math.cos(angle);
      var ay = cy + rMax * Math.sin(angle);
      axes += '<line x1="' + cx + '" y1="' + cy + '" x2="' + ax.toFixed(1) + '" y2="' + ay.toFixed(1) + '" stroke="#cbd5e1" stroke-width="1" />';

      var valR = (radar[i].score / 100) * rMax;
      pts.push((cx + valR * Math.cos(angle)).toFixed(1) + "," + (cy + valR * Math.sin(angle)).toFixed(1));

      var lx = cx + (rMax + 24) * Math.cos(angle);
      var ly = cy + (rMax + 20) * Math.sin(angle);
      var anchor = Math.abs(Math.cos(angle)) < 0.2 ? "middle" : (Math.cos(angle) > 0 ? "start" : "end");
      labels +=
        '<text x="' + lx.toFixed(1) + '" y="' + ly.toFixed(1) + '" text-anchor="' + anchor + '" font-size="11" font-weight="700" fill="#1e293b">' +
        escapeHtml(radar[i].label) + " (" + radar[i].score + ")</text>";
    }

    return (
      '<svg viewBox="0 0 390 228" role="img" aria-label="5軸キャリア適性レーダーチャート">' +
      grid +
      axes +
      '<polygon points="' + pts.join(" ") + '" fill="rgba(29, 78, 216, 0.22)" stroke="#1d4ed8" stroke-width="2.5" />' +
      labels +
      "</svg>"
    );
  }

  function renderLiveCta(res) {
    if (IS_DEMO || !els.liveCtaSlot) return;
    var guide = appConfig && appConfig.guides && appConfig.guides.primaryNote;
    if (!guide || !guide.url) {
      els.liveCtaSlot.innerHTML = "";
      return;
    }
    var byType = (appConfig.guides.byType && appConfig.guides.byType[res.primary.id]) || {};
    var ctaLabel = byType.ctaLabel || guide.ctaLabel;
    var hint = byType.noteHint || guide.desc;

    els.liveCtaSlot.innerHTML =
      '<div class="cta-box live-only" data-live-only="true">' +
      '<span class="cta-pr-tag">' + escapeHtml(guide.badge || "PR・比較ガイド") + "</span>" +
      "<h3>" + escapeHtml(guide.title) + "</h3>" +
      "<p>" + escapeHtml(hint) + "</p>" +
      '<a class="cta-link-btn" data-testid="primary-note-cta" href="' + escapeHtml(guide.url) + '" target="_blank" rel="noopener noreferrer">' +
      escapeHtml(ctaLabel) +
      "</a>" +
      "</div>";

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
      supportedWindows: ["saas_sales", "ai_tech", "career_coaching", "qualification_reskill"]
    };
    els.demoConfigSlot.classList.remove("hidden");
    els.demoConfigSlot.innerHTML =
      '<div class="demo-config-box" data-testid="demo-config-preview">' +
      "<strong>config.json 分離設定プレビュー（B2B導入・カスタマイズ検証用／外部URL除外済）</strong>" +
      "<pre>" + escapeHtml(JSON.stringify(sanitized, null, 2)) + "</pre>" +
      "</div>";
  }

  function buildMemoText(res) {
    var lines = [
      "【特化型キャリア窓口 30秒適性＆年収診断メモ】",
      "・最適窓口タイプ: " + res.primary.meta.title + "（適合度 " + res.primary.score + "点）",
      "・第2候補タイプ: " + res.secondary.meta.title + "（適合度 " + res.secondary.score + "点）",
      "・想定年収レンジ: " + res.salary.expectedMinMan + "万〜" + res.salary.expectedMaxMan + "万円（中央値 " + res.salary.expectedMidMan + "万円）",
      "・現在比 概算差額: 額面 +" + Math.max(0, res.salary.grossDiffMan) + "万円 / 概算手取り +" + Math.max(0, res.salary.netDiffMan) + "万円",
      "・3年後ポテンシャル目安: " + res.salary.year3PotentialMan + "万円",
      "・入力条件: " +
        getOptionLabel("ageBand", state.ageBand) + " / " +
        getOptionLabel("currentRole", state.currentRole) + " / " +
        "現在" + state.currentIncome + "万円 / " +
        getOptionLabel("primaryGoal", state.primaryGoal),
      "・優先アクション:",
      "  1) " + res.primary.meta.actions[0],
      "  2) " + res.primary.meta.actions[1],
      "  3) " + res.primary.meta.actions[2],
      "※一般公開統計・2026年標準税社保モデルに基づく参考概算です。"
    ];
    return lines.join("\n");
  }

  function downloadResultPng(res) {
    var canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 630;
    var ctx = canvas.getContext("2d");
    if (!ctx) return;

    var grad = ctx.createLinearGradient(0, 0, 1200, 630);
    grad.addColorStop(0, "#0f172a");
    grad.addColorStop(0.6, "#1e3a8a");
    grad.addColorStop(1, "#1d4ed8");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1200, 630);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 28px sans-serif";
    ctx.fillText("特化型キャリア窓口 30秒適性＆年収診断 結果カード", 56, 78);

    ctx.fillStyle = "#fbbf24";
    ctx.font = "bold 24px sans-serif";
    ctx.fillText("最適タイプ（適合度 " + res.primary.score + "点）", 56, 146);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 42px sans-serif";
    ctx.fillText(res.primary.meta.title, 56, 206);

    ctx.fillStyle = "rgba(255,255,255,0.14)";
    ctx.fillRect(56, 250, 1088, 170);

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "bold 22px sans-serif";
    ctx.fillText("想定年収レンジ（目安）", 86, 300);
    ctx.fillText("概算手取りアップ目安", 480, 300);
    ctx.fillText("3年後ポテンシャル", 840, 300);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 44px sans-serif";
    ctx.fillText(res.salary.expectedMinMan + "〜" + res.salary.expectedMaxMan + "万円", 86, 366);
    ctx.fillStyle = "#6ee7b7";
    ctx.fillText("+" + Math.max(0, res.salary.netDiffMan) + "万円/年", 480, 366);
    ctx.fillStyle = "#93c5fd";
    ctx.fillText(res.salary.year3PotentialMan + "万円", 840, 366);

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "22px sans-serif";
    ctx.fillText("第2候補: " + res.secondary.meta.shortName + "（" + res.secondary.score + "点）", 56, 482);
    ctx.font = "18px sans-serif";
    ctx.fillStyle = "#94a3b8";
    ctx.fillText("※一般公開統計・2026年標準税社保モデルによる概算参考値（ブラウザ内完結生成）", 56, 568);

    var link = document.createElement("a");
    link.download = "career-match-result-1200x630.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  }

  function runEvaluation(shouldScroll) {
    var res = Calc.evaluate(state);
    lastResult = res;
    hasEvaluated = true;

    els.resultSection.classList.remove("hidden");
    els.resultBadge.textContent = res.primary.meta.badge + "（適合度 " + res.primary.score + "点）";
    els.resultTypeTitle.textContent = res.primary.meta.title;
    els.resultHeadline.textContent = res.primary.meta.headline;
    els.resultSummary.textContent = res.primary.meta.summary;
    els.ageGuardNote.textContent = res.ageGuardNote;

    els.kpiGrid.innerHTML =
      '<div class="kpi-box">' +
        '<div class="kpi-label">想定年収レンジ（額面目安）</div>' +
        '<div class="kpi-value num">' + res.salary.expectedMinMan + "〜" + res.salary.expectedMaxMan + "万円</div>" +
        '<div class="kpi-sub">中央値 ' + res.salary.expectedMidMan + "万円</div>" +
      "</div>" +
      '<div class="kpi-box">' +
        '<div class="kpi-label">現在比 概算手取り差額</div>' +
        '<div class="kpi-value num">+' + Math.max(0, res.salary.netDiffMan) + "万円/年</div>" +
        '<div class="kpi-sub">現在手取り ' + res.salary.currentNetMan + "万 → " + res.salary.expectedNetMan + "万円</div>" +
      "</div>" +
      '<div class="kpi-box">' +
        '<div class="kpi-label">3年後ポテンシャル年収</div>' +
        '<div class="kpi-value num">' + res.salary.year3PotentialMan + "万円</div>" +
        '<div class="kpi-sub">第2候補：' + escapeHtml(res.secondary.meta.shortName) + "（" + res.secondary.score + "点）</div>" +
      "</div>";

    els.chartMatchSvg.innerHTML = renderMatchChartSvg(res.ranking);
    els.chartSalarySvg.innerHTML = renderSalaryChartSvg(res.salary);
    els.chartRadarSvg.innerHTML = renderRadarSvg(res.radar);

    els.strengthsList.innerHTML = res.primary.meta.strengths.map(function (s) {
      return "<li>" + escapeHtml(s) + "</li>";
    }).join("");
    els.actionsList.innerHTML = res.primary.meta.actions.map(function (a) {
      return "<li>" + escapeHtml(a) + "</li>";
    }).join("");

    renderLiveCta(res);
    renderDemoConfigPreview();

    if (!IS_DEMO && window.SimTelemetry && typeof window.SimTelemetry.track === "function") {
      window.SimTelemetry.track("sim_result_view", {
        primary_type: res.primary.id,
        secondary_type: res.secondary.id,
        age_band: state.ageBand
      });
    }

    if (shouldScroll && typeof els.resultSection.scrollIntoView === "function") {
      els.resultSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function wireEvents() {
    els.tabWizard.addEventListener("click", function () { setInputMode("wizard"); });
    els.tabBulk.addEventListener("click", function () { setInputMode("bulk"); });

    els.btnPrev.addEventListener("click", function () {
      if (currentStep > 0) {
        currentStep -= 1;
        renderWizard();
      }
    });

    els.btnNext.addEventListener("click", function () {
      if (currentStep < QUESTIONS.length - 1) {
        currentStep += 1;
        renderWizard();
      } else {
        runEvaluation(true);
      }
    });

    els.btnRunBulk.addEventListener("click", function () {
      runEvaluation(true);
    });

    els.btnCopyMemo.addEventListener("click", function () {
      if (!lastResult) return;
      var text = buildMemoText(lastResult);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          els.copyToast.textContent = "診断メモをクリップボードにコピーしました。";
        }).catch(function () {
          els.copyToast.textContent = "コピーに対応していない環境のため、画面内容をご確認ください。";
        });
      } else {
        els.copyToast.textContent = "診断メモを作成しました。";
      }
    });

    els.btnDownloadPng.addEventListener("click", function () {
      if (!lastResult) return;
      downloadResultPng(lastResult);
      els.copyToast.textContent = "1200×630 結果カードPNGを生成しました。";
    });

    els.btnReset.addEventListener("click", function () {
      state = Object.assign({}, IS_DEMO ? appConfig.demoPreset : appConfig.defaults);
      currentStep = 0;
      hasEvaluated = false;
      els.resultSection.classList.add("hidden");
      els.copyToast.textContent = "";
      setInputMode("wizard");
    });
  }

  function init() {
    applyDemoIsolation();
    wireEvents();

    function startUi() {
      if (IS_DEMO && appConfig.demoPreset) {
        state = Object.assign({}, appConfig.demoPreset);
      } else if (appConfig.defaults) {
        state = Object.assign({}, appConfig.defaults);
      }
      renderBulkForm();
      renderWizard();
      if (IS_DEMO) {
        runEvaluation(false);
      }
    }

    if (IS_DEMO || window.location.protocol === "file:") {
      startUi();
      return;
    }

    fetch("./config.json", { cache: "no-store" })
      .then(function (resp) { return resp.ok ? resp.json() : null; })
      .then(function (json) {
        if (json && json.meta) {
          appConfig = json;
        }
        startUi();
      })
      .catch(function () {
        startUi();
      });
  }

  init();
})();
