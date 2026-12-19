(function () {
  "use strict";

  var Calc = window.CareerMatchCalc;

  function detectDemoMode() {
    if (window.__STANDALONE_DEMO__ === true) return true;
    try {
      var params = new URLSearchParams(window.location.search || "");
      return params.get("mode") === "demo";
    } catch (e) {
      return false;
    }
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function sanitizeConfigForPreview(cfg) {
    return {
      meta: {
        toolId: cfg.meta.toolId,
        version: cfg.meta.version,
        title: cfg.meta.title,
        shortTitle: cfg.meta.shortTitle,
        updatedAt: cfg.meta.updatedAt,
        mode: "demo-sanitized"
      },
      defaults: cfg.defaults,
      questionsCount: cfg.questions.length,
      questions: cfg.questions.map(function (q) {
        return {
          id: q.id,
          step: q.step,
          title: q.title,
          options: q.options.map(function (o) {
            return { value: o.value, label: o.label };
          })
        };
      }),
      modelParams: cfg.modelParams,
      careerTypesCount: Object.keys(cfg.careerTypes || {}).length,
      demoMode: cfg.demoMode
    };
  }

  /**
   * 純粋SVG ①：5軸キャリア適性レーダーチャート
   */
  function buildRadarSvg(axes) {
    var w = 440;
    var h = 320;
    var cx = 220;
    var cy = 166;
    var maxR = 104;
    var n = axes.length;
    var angles = [];
    for (var i = 0; i < n; i++) {
      angles.push(-Math.PI / 2 + (i * 2 * Math.PI) / n);
    }

    function pt(angle, ratio) {
      var r = maxR * ratio;
      return {
        x: +(cx + r * Math.cos(angle)).toFixed(1),
        y: +(cy + r * Math.sin(angle)).toFixed(1)
      };
    }

    var svg = [];
    svg.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="5軸キャリア適性レーダーチャート">');
    svg.push('<rect x="0" y="0" width="' + w + '" height="' + h + '" rx="12" fill="#ffffff"/>');

    // 同心五角形グリッド（20, 40, 60, 80, 100）
    [0.2, 0.4, 0.6, 0.8, 1.0].forEach(function (ratio, idx) {
      var polyPts = angles.map(function (a) {
        var p = pt(a, ratio);
        return p.x + "," + p.y;
      }).join(" ");
      svg.push('<polygon points="' + polyPts + '" fill="' + (idx % 2 === 0 ? "#f8fafc" : "none") + '" stroke="#cbd5e1" stroke-width="' + (ratio === 1 ? "1.4" : "1") + '"/>');
    });

    // 放射軸ライン
    angles.forEach(function (a) {
      var p = pt(a, 1);
      svg.push('<line x1="' + cx + '" y1="' + cy + '" x2="' + p.x + '" y2="' + p.y + '" stroke="#cbd5e1" stroke-width="1"/>');
    });

    // スコアポリゴン
    var dataPts = axes.map(function (ax, idx) {
      var p = pt(angles[idx], ax.score / 100);
      return p.x + "," + p.y;
    }).join(" ");
    svg.push('<polygon points="' + dataPts + '" fill="rgba(16,185,129,0.24)" stroke="#059669" stroke-width="2.8"/>');

    // 頂点ドット＆ラベル
    axes.forEach(function (ax, idx) {
      var p = pt(angles[idx], ax.score / 100);
      svg.push('<circle cx="' + p.x + '" cy="' + p.y + '" r="4.5" fill="#4338ca" stroke="#ffffff" stroke-width="1.8"/>');

      var lp = pt(angles[idx], 1.24);
      var anchor = "middle";
      if (Math.cos(angles[idx]) > 0.25) anchor = "start";
      else if (Math.cos(angles[idx]) < -0.25) anchor = "end";
      var labelY = lp.y;
      if (idx === 0) labelY = lp.y - 6;
      if (idx === 2 || idx === 3) labelY = lp.y + 8;

      var labelX = lp.x;
      if (anchor === "start") labelX = Math.min(lp.x, w - 96);
      if (anchor === "end") labelX = Math.max(lp.x, 96);

      svg.push('<text x="' + labelX.toFixed(1) + '" y="' + labelY.toFixed(1) + '" text-anchor="' + anchor + '" font-size="12" font-weight="700" fill="#0f172a">' + escapeHtml(ax.label) + '</text>');
      svg.push('<text x="' + labelX.toFixed(1) + '" y="' + (labelY + 15).toFixed(1) + '" text-anchor="' + anchor + '" font-size="12" font-weight="800" fill="#059669">' + ax.score + '点</text>');
    });

    svg.push('</svg>');
    return svg.join("");
  }

  /**
   * 純粋SVG ②：現在年収 → 初年度レンジ → 3年後ポテンシャル年収ステップバーチャート
   */
  function buildSalaryStepSvg(salary) {
    var w = 440;
    var h = 320;
    var left = 56;
    var right = 414;
    var top = 40;
    var bottom = 252;
    var chartH = bottom - top;

    var maxScale = Math.max(700, Math.ceil((salary.threeYearMax + 70) / 100) * 100);

    function yOf(val) {
      return +(bottom - (val / maxScale) * chartH).toFixed(1);
    }

    var svg = [];
    svg.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="現在年収から初年度および3年後ポテンシャル年収へのステップバーチャート">');
    svg.push('<rect x="0" y="0" width="' + w + '" height="' + h + '" rx="12" fill="#ffffff"/>');

    // 横グリッド線
    var gridSteps = 4;
    for (var i = 0; i <= gridSteps; i++) {
      var val = Math.round((maxScale / gridSteps) * i);
      var gy = yOf(val);
      svg.push('<line x1="' + left + '" y1="' + gy + '" x2="' + right + '" y2="' + gy + '" stroke="#e2e8f0" stroke-width="1"/>');
      svg.push('<text x="' + (left - 8) + '" y="' + (gy + 4) + '" text-anchor="end" font-size="11" font-weight="700" fill="#64748b">' + val + '万</text>');
    }

    // 現在年収ベースライン（破線）
    var curY = yOf(salary.currentIncome);
    svg.push('<line x1="' + left + '" y1="' + curY + '" x2="' + right + '" y2="' + curY + '" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="5,4"/>');

    var cols = [
      {
        cx: 118,
        title: "現在年収目安",
        min: salary.currentIncome,
        mid: salary.currentIncome,
        max: salary.currentIncome,
        barColor: "#64748b",
        rangeFill: "#cbd5e1",
        sub: "基準値",
        isSingle: true
      },
      {
        cx: 236,
        title: "転職・就職 初年度",
        min: salary.firstYearMin,
        mid: salary.firstYearMid,
        max: salary.firstYearMax,
        barColor: "#059669",
        rangeFill: "rgba(16,185,129,0.28)",
        sub: "+" + salary.firstYearUpMid + "万円目安",
        isSingle: false
      },
      {
        cx: 354,
        title: "3年後ポテンシャル",
        min: salary.threeYearMin,
        mid: salary.threeYearMid,
        max: salary.threeYearMax,
        barColor: "#4338ca",
        rangeFill: "rgba(67,56,202,0.24)",
        sub: "+" + salary.threeYearUpMid + "万円目安",
        isSingle: false
      }
    ];

    var barW = 58;
    cols.forEach(function (col) {
      var x = col.cx - barW / 2;
      if (col.isSingle) {
        var yMid = yOf(col.mid);
        svg.push('<rect x="' + x + '" y="' + yMid + '" width="' + barW + '" height="' + (bottom - yMid).toFixed(1) + '" rx="8" fill="' + col.barColor + '"/>');
        svg.push('<text x="' + col.cx + '" y="' + (yMid - 8) + '" text-anchor="middle" font-size="13" font-weight="800" fill="#334155">' + col.mid + '万円</text>');
      } else {
        var yMin = yOf(col.min);
        var yMax = yOf(col.max);
        var yM = yOf(col.mid);
        // ベース柱（下限まで）
        svg.push('<rect x="' + x + '" y="' + yMin + '" width="' + barW + '" height="' + (bottom - yMin).toFixed(1) + '" rx="6" fill="' + col.barColor + '" opacity="0.88"/>');
        // レンジ帯（下限〜上限）
        svg.push('<rect x="' + (x - 4) + '" y="' + yMax + '" width="' + (barW + 8) + '" height="' + Math.max(8, yMin - yMax).toFixed(1) + '" rx="8" fill="' + col.rangeFill + '" stroke="' + col.barColor + '" stroke-width="2"/>');
        // 中央値ライン＆ドット
        svg.push('<line x1="' + (x - 4) + '" y1="' + yM + '" x2="' + (x + barW + 4) + '" y2="' + yM + '" stroke="' + col.barColor + '" stroke-width="2.5"/>');
        svg.push('<circle cx="' + col.cx + '" cy="' + yM + '" r="4.5" fill="#ffffff" stroke="' + col.barColor + '" stroke-width="2.5"/>');
        // レンジラベル
        svg.push('<text x="' + col.cx + '" y="' + Math.max(18, yMax - 9) + '" text-anchor="middle" font-size="12" font-weight="800" fill="' + col.barColor + '">' + col.min + '〜' + col.max + '万</text>');
      }

      svg.push('<text x="' + col.cx + '" y="' + (bottom + 20) + '" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0f172a">' + col.title + '</text>');
      svg.push('<text x="' + col.cx + '" y="' + (bottom + 36) + '" text-anchor="middle" font-size="11" font-weight="700" fill="' + col.barColor + '">' + col.sub + '</text>');
    });

    // 中央値ステップ連結ライン
    var p0 = { x: cols[0].cx, y: yOf(cols[0].mid) };
    var p1 = { x: cols[1].cx, y: yOf(cols[1].mid) };
    var p2 = { x: cols[2].cx, y: yOf(cols[2].mid) };
    svg.push('<polyline points="' + p0.x + ',' + p0.y + ' ' + p1.x + ',' + p1.y + ' ' + p2.x + ',' + p2.y + '" fill="none" stroke="#f59e0b" stroke-width="2.2" stroke-dasharray="4,3"/>');

    // 下部凡例
    svg.push('<text x="' + left + '" y="308" font-size="10.5" fill="#64748b">※帯グラフ＝想定下限〜上限レンジ／白丸点線＝中央値ステップ目安（単位：万円）</text>');
    svg.push('</svg>');
    return svg.join("");
  }

  /**
   * 1200x630 Canvas PNG 診断結果カード生成
   */
  function drawResultCardPng(result) {
    var canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 630;
    var ctx = canvas.getContext("2d");
    if (!ctx) return "";

    var grad = ctx.createLinearGradient(0, 0, 1200, 630);
    grad.addColorStop(0, "#064e3b");
    grad.addColorStop(0.5, "#0f766e");
    grad.addColorStop(1, "#312e81");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1200, 630);

    // 左アクセントバー
    ctx.fillStyle = "#34d399";
    ctx.fillRect(0, 0, 16, 630);

    // 上部バッジ＆タイトル
    ctx.fillStyle = "rgba(255,255,255,0.14)";
    ctx.fillRect(54, 42, 470, 38);
    ctx.fillStyle = "#ecfdf5";
    ctx.font = "bold 18px sans-serif";
    ctx.fillText("20代・第二新卒＆未経験 適職・年収アップ30秒診断", 70, 67);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 40px sans-serif";
    ctx.fillText(result.careerType.name, 54, 134);

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "20px sans-serif";
    ctx.fillText(result.labels.status + " ／ " + result.labels.area + " ／ RANK " + result.rank + "（" + result.overallScore + "/100）", 54, 174);

    // 左カード3枚（年収ステップ）
    var cards = [
      { x: 54, label: "現在年収目安", val: result.salary.currentIncome + "万円", sub: "スタート基準", accent: "#94a3b8" },
      { x: 294, label: "想定初年度レンジ", val: result.salary.firstYearMin + "〜" + result.salary.firstYearMax + "万", sub: "現在比 +" + result.salary.firstYearUpMid + "万目安", accent: "#34d399" },
      { x: 534, label: "3年後ポテンシャル", val: result.salary.threeYearMin + "〜" + result.salary.threeYearMax + "万", sub: "現在比 +" + result.salary.threeYearUpMid + "万目安", accent: "#a5b4fc" }
    ];
    cards.forEach(function (c) {
      ctx.fillStyle = "rgba(15,23,42,0.52)";
      ctx.fillRect(c.x, 206, 224, 134);
      ctx.strokeStyle = c.accent;
      ctx.lineWidth = 2;
      ctx.strokeRect(c.x, 206, 224, 134);
      ctx.fillStyle = "#cbd5e1";
      ctx.font = "bold 15px sans-serif";
      ctx.fillText(c.label, c.x + 16, 238);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 27px sans-serif";
      ctx.fillText(c.val, c.x + 16, 286);
      ctx.fillStyle = c.accent;
      ctx.font = "bold 15px sans-serif";
      ctx.fillText(c.sub, c.x + 16, 320);
    });

    // 左下：優先準備3ステップ
    ctx.fillStyle = "rgba(255,255,255,0.1)";
    ctx.fillRect(54, 362, 704, 204);
    ctx.fillStyle = "#6ee7b7";
    ctx.font = "bold 18px sans-serif";
    ctx.fillText("書類通過率を上げる優先準備3ステップ", 74, 396);
    result.roadmap.forEach(function (rm, i) {
      var y = 434 + i * 44;
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 17px sans-serif";
      var txt = rm.step + "（" + rm.period + "）" + rm.title;
      ctx.fillText(txt.length > 36 ? txt.slice(0, 35) + "…" : txt, 74, y);
    });

    // 右側：5軸スコアパネル
    ctx.fillStyle = "rgba(15,23,42,0.55)";
    ctx.fillRect(786, 42, 360, 524);
    ctx.strokeStyle = "rgba(255,255,255,0.28)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(786, 42, 360, 524);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 20px sans-serif";
    ctx.fillText("5軸キャリア適性スコア", 812, 86);

    result.axes.forEach(function (ax, idx) {
      var y = 136 + idx * 78;
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "bold 16px sans-serif";
      ctx.fillText(ax.label, 812, y);
      ctx.fillStyle = "#6ee7b7";
      ctx.font = "bold 17px sans-serif";
      ctx.fillText(ax.score + " / 100", 1044, y);

      ctx.fillStyle = "rgba(255,255,255,0.16)";
      ctx.fillRect(812, y + 12, 308, 16);
      ctx.fillStyle = idx % 2 === 0 ? "#10b981" : "#818cf8";
      ctx.fillRect(812, y + 12, Math.round((308 * ax.score) / 100), 16);
    });

    // フッター免責
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "14px sans-serif";
    ctx.fillText("※一般的な市場傾向に基づく概算シミュレーションです（採用・年収を保証するものではありません／ブラウザ内完結）", 54, 602);

    return canvas.toDataURL("image/png");
  }

  function initApp(config) {
    var isDemo = detectDemoMode();
    var state = {
      stepIndex: 0,
      inputMode: "step",
      answers: Object.assign({}, config.defaults),
      lastResult: null
    };

    // デモモード時は LIVE-ONLY DOM（パンくず・他ツール回遊）をDOMレベルで物理除去
    if (isDemo) {
      var liveEls = document.querySelectorAll('[data-live-only="true"], .live-only');
      for (var i = 0; i < liveEls.length; i++) {
        liveEls[i].remove();
      }
      var badgeSlot = document.getElementById("headerBadgeSlot");
      if (badgeSlot) {
        badgeSlot.innerHTML = '<span class="badge-demo">B2B 採用・集客デモ（外部誘導なし）</span>';
      }
    }

    var els = {
      startBtn: document.getElementById("startBtn"),
      jumpBulkBtn: document.getElementById("jumpBulkBtn"),
      inputSection: document.getElementById("inputSection"),
      tabStepMode: document.getElementById("tabStepMode"),
      tabBulkMode: document.getElementById("tabBulkMode"),
      stepModePanel: document.getElementById("stepModePanel"),
      bulkModePanel: document.getElementById("bulkModePanel"),
      livePreviewBadge: document.getElementById("livePreviewBadge"),
      progressStepText: document.getElementById("progressStepText"),
      progressPercentText: document.getElementById("progressPercentText"),
      progressBarTrack: document.getElementById("progressBarTrack"),
      progressBarFill: document.getElementById("progressBarFill"),
      questionHeading: document.getElementById("questionHeading"),
      questionHelp: document.getElementById("questionHelp"),
      questionBody: document.getElementById("questionBody"),
      backBtn: document.getElementById("backBtn"),
      nextBtn: document.getElementById("nextBtn"),
      bulkFormGrid: document.getElementById("bulkFormGrid"),
      bulkCalcBtn: document.getElementById("bulkCalcBtn"),
      resultSection: document.getElementById("resultSection"),
      resultRouteBadge: document.getElementById("resultRouteBadge"),
      resultHeading: document.getElementById("resultHeading"),
      resultSummaryText: document.getElementById("resultSummaryText"),
      heroRankVal: document.getElementById("heroRankVal"),
      heroScoreSub: document.getElementById("heroScoreSub"),
      kpiCurrentIncome: document.getElementById("kpiCurrentIncome"),
      kpiStatusLabel: document.getElementById("kpiStatusLabel"),
      kpiFirstRange: document.getElementById("kpiFirstRange"),
      kpiFirstUp: document.getElementById("kpiFirstUp"),
      kpiThreeRange: document.getElementById("kpiThreeRange"),
      kpiThreeUp: document.getElementById("kpiThreeUp"),
      kpiRankLabel: document.getElementById("kpiRankLabel"),
      kpiAreaLabel: document.getElementById("kpiAreaLabel"),
      conditionsList: document.getElementById("conditionsList"),
      fitJobsPills: document.getElementById("fitJobsPills"),
      strengthCommentText: document.getElementById("strengthCommentText"),
      radarSvgHolder: document.getElementById("radarSvgHolder"),
      radarNote: document.getElementById("radarNote"),
      salarySvgHolder: document.getElementById("salarySvgHolder"),
      salaryNote: document.getElementById("salaryNote"),
      roadmapGrid: document.getElementById("roadmapGrid"),
      preChecklist: document.getElementById("preChecklist"),
      downloadPngBtn: document.getElementById("downloadPngBtn"),
      copyMemoBtn: document.getElementById("copyMemoBtn"),
      retryBtn: document.getElementById("retryBtn"),
      copyStatus: document.getElementById("copyStatus"),
      prepMemoArea: document.getElementById("prepMemoArea"),
      canvasPreview: document.getElementById("canvasPreview"),
      modeDynamicSlot: document.getElementById("modeDynamicSlot")
    };

    function updateLivePreviewBadge() {
      var preview = Calc.evaluate(state.answers, config);
      if (els.livePreviewBadge) {
        els.livePreviewBadge.textContent =
          "想定3年後ポテンシャル目安：" +
          preview.salary.threeYearMin +
          "〜" +
          preview.salary.threeYearMax +
          "万円";
      }
    }

    function switchInputMode(mode) {
      state.inputMode = mode;
      if (mode === "bulk") {
        els.tabStepMode.classList.remove("active");
        els.tabStepMode.setAttribute("aria-selected", "false");
        els.tabBulkMode.classList.add("active");
        els.tabBulkMode.setAttribute("aria-selected", "true");
        els.stepModePanel.classList.add("hidden");
        els.bulkModePanel.classList.remove("hidden");
        renderBulkForm();
      } else {
        els.tabBulkMode.classList.remove("active");
        els.tabBulkMode.setAttribute("aria-selected", "false");
        els.tabStepMode.classList.add("active");
        els.tabStepMode.setAttribute("aria-selected", "true");
        els.bulkModePanel.classList.add("hidden");
        els.stepModePanel.classList.remove("hidden");
        renderStep();
      }
    }

    function renderStep() {
      var total = config.questions.length;
      var q = config.questions[state.stepIndex];
      var pct = Math.round(((state.stepIndex + 1) / total) * 100);

      els.progressStepText.textContent = "質問 " + (state.stepIndex + 1) + " / " + total;
      els.progressPercentText.textContent = pct + "%";
      els.progressBarTrack.setAttribute("aria-valuenow", String(pct));
      els.progressBarFill.style.width = pct + "%";
      els.questionHeading.textContent = "Q" + q.step + ". " + q.title;
      els.questionHelp.textContent = q.help;

      var selectedVal = state.answers[q.id];
      var html = q.options.map(function (opt) {
        var isSel = opt.value === selectedVal;
        return (
          '<button type="button" class="option-card' + (isSel ? " selected" : "") + '"' +
          ' data-qid="' + escapeHtml(q.id) + '" data-value="' + escapeHtml(opt.value) + '"' +
          ' aria-pressed="' + (isSel ? "true" : "false") + '">' +
          '<span class="option-label">' + escapeHtml(opt.label) + '</span>' +
          '<span class="option-desc">' + escapeHtml(opt.desc) + '</span>' +
          '</button>'
        );
      }).join("");

      els.questionBody.innerHTML = html;

      var optionBtns = els.questionBody.querySelectorAll(".option-card");
      for (var i = 0; i < optionBtns.length; i++) {
        (function (btn) {
          btn.addEventListener("click", function () {
            var qid = btn.getAttribute("data-qid");
            var val = btn.getAttribute("data-value");
            state.answers[qid] = val;
            updateLivePreviewBadge();
            if (state.stepIndex < total - 1) {
              state.stepIndex += 1;
              renderStep();
            } else {
              renderStep();
              runDiagnosis(true);
            }
          });
        })(optionBtns[i]);
      }

      if (state.stepIndex === 0) {
        els.backBtn.classList.add("hidden");
      } else {
        els.backBtn.classList.remove("hidden");
      }
      els.nextBtn.textContent = state.stepIndex === total - 1 ? "診断結果を見る →" : "次の質問へ →";
      updateLivePreviewBadge();
    }

    function renderBulkForm() {
      var html = config.questions.map(function (q) {
        var optsHtml = q.options.map(function (opt) {
          var sel = state.answers[q.id] === opt.value ? " selected" : "";
          return '<option value="' + escapeHtml(opt.value) + '"' + sel + '>' + escapeHtml(opt.label) + '</option>';
        }).join("");
        return (
          '<div class="bulk-field">' +
          '<label for="bulk-' + escapeHtml(q.id) + '">Q' + q.step + '. ' + escapeHtml(q.title) + '</label>' +
          '<select id="bulk-' + escapeHtml(q.id) + '" class="bulk-select" data-qid="' + escapeHtml(q.id) + '">' +
          optsHtml +
          '</select>' +
          '</div>'
        );
      }).join("");

      els.bulkFormGrid.innerHTML = html;
      var selects = els.bulkFormGrid.querySelectorAll("select");
      for (var i = 0; i < selects.length; i++) {
        (function (sel) {
          sel.addEventListener("change", function () {
            var qid = sel.getAttribute("data-qid");
            state.answers[qid] = sel.value;
            updateLivePreviewBadge();
          });
        })(selects[i]);
      }
    }

    function renderModeDynamicSlot(result) {
      if (isDemo) {
        var dm = config.demoMode;
        var cleanJsonStr = JSON.stringify(sanitizeConfigForPreview(config), null, 2);
        var benefitsHtml = dm.benefits.map(function (b) {
          return "<li>" + escapeHtml(b) + "</li>";
        }).join("");

        els.modeDynamicSlot.innerHTML =
          '<section class="demo-mode-box" data-testid="demo-mode-box" aria-label="B2B採用・集客デモ案内">' +
          '<span class="demo-mode-badge">' + escapeHtml(dm.badge) + '</span>' +
          '<h3>' + escapeHtml(dm.headline) + '</h3>' +
          '<p>' + escapeHtml(dm.body) + '</p>' +
          '<ul class="demo-benefits">' + benefitsHtml + '</ul>' +
          '<div class="demo-actions-row">' +
          '<button type="button" class="btn demo-cta-disabled" disabled>' + escapeHtml(dm.ctaLabel) + '</button>' +
          '<button id="toggleConfigPreviewBtn" type="button" class="btn btn-secondary" aria-expanded="false">' + escapeHtml(dm.configPreviewTitle) + ' を開く</button>' +
          '</div>' +
          '<pre id="configPreviewPre" class="config-preview-pre hidden">' + escapeHtml(cleanJsonStr) + '</pre>' +
          '</section>';

        var toggleBtn = document.getElementById("toggleConfigPreviewBtn");
        var preEl = document.getElementById("configPreviewPre");
        if (toggleBtn && preEl) {
          toggleBtn.addEventListener("click", function () {
            var isHidden = preEl.classList.contains("hidden");
            if (isHidden) {
              preEl.classList.remove("hidden");
              toggleBtn.setAttribute("aria-expanded", "true");
              toggleBtn.textContent = dm.configPreviewTitle + " を閉じる";
            } else {
              preEl.classList.add("hidden");
              toggleBtn.setAttribute("aria-expanded", "false");
              toggleBtn.textContent = dm.configPreviewTitle + " を開く";
            }
          });
        }
        return;
      }

      // 通常モード：実在公開 note 比較記事（R1〜R6）＋ITP計測保護の標準ブラウザ案内＋PR表記
      var rt = result.route;
      if (!rt) {
        els.modeDynamicSlot.innerHTML = "";
        return;
      }

      var secondaryHtml = (rt.secondary || []).map(function (item) {
        return (
          '<a class="cta-secondary-link" href="' + escapeHtml(item.noteUrl) + '" target="_blank" rel="noopener noreferrer">' +
          '<span>' + escapeHtml(item.ctaLabel) + '</span>' +
          '<span aria-hidden="true">↗</span>' +
          '</a>'
        );
      }).join("");

      var hints = config.commonUxHints || {};
      els.modeDynamicSlot.innerHTML =
        '<section class="cta-route-box" data-testid="live-cta-box" data-route-id="' + escapeHtml(rt.routeId) + '" aria-label="診断タイプ別おすすめ比較ガイド">' +
        '<span class="cta-route-kicker">' + escapeHtml(rt.primary.badge || "診断結果に合う比較ガイド") + '</span>' +
        '<h3>' + escapeHtml(rt.headline) + '</h3>' +
        '<p class="cta-route-summary">' + escapeHtml(rt.summary) + '</p>' +
        '<div class="cta-primary-card">' +
        '<p class="cta-article-title">' + escapeHtml(rt.primary.title) + '</p>' +
        '<a class="btn cta-primary-btn" href="' + escapeHtml(rt.primary.noteUrl) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(rt.primary.ctaLabel) + '</a>' +
        '<p class="cta-micro">' + escapeHtml(rt.primary.microCopy || "") + '</p>' +
        '</div>' +
        (secondaryHtml ? '<div class="cta-secondary-list">' + secondaryHtml + '</div>' : "") +
        '<div class="ux-hints" data-testid="live-ux-hints">' +
        '<div>' + escapeHtml(hints.standardBrowserTip || "") + '</div>' +
        '<div>' + escapeHtml(hints.prDisclosure || "") + '</div>' +
        '</div>' +
        '</section>';
    }

    function runDiagnosis(shouldScroll) {
      var result = Calc.evaluate(state.answers, config);
      state.lastResult = result;

      els.resultRouteBadge.textContent = result.careerType.badge;
      els.resultHeading.textContent = result.careerType.name;
      els.resultSummaryText.textContent = result.careerType.tagline;
      els.heroRankVal.textContent = "RANK " + result.rank;
      els.heroScoreSub.textContent = "総合スコア " + result.overallScore + " / 100";

      els.kpiCurrentIncome.textContent = result.salary.currentIncome + "万円";
      els.kpiStatusLabel.textContent = result.labels.status;
      els.kpiFirstRange.textContent = result.salary.firstYearMin + "〜" + result.salary.firstYearMax + "万円";
      els.kpiFirstUp.textContent = "現在比 +" + result.salary.firstYearUpMid + "万円目安（中央値 " + result.salary.firstYearMid + "万円）";
      els.kpiThreeRange.textContent = result.salary.threeYearMin + "〜" + result.salary.threeYearMax + "万円";
      els.kpiThreeUp.textContent = "現在比 +" + result.salary.threeYearUpMid + "万円目安（中央値 " + result.salary.threeYearMid + "万円）";
      els.kpiRankLabel.textContent = result.rankLabel;
      els.kpiAreaLabel.textContent = result.labels.area + "・" + result.labels.priority;

      els.conditionsList.innerHTML = [
        "状況：" + result.labels.status,
        "現在年収：" + result.labels.currentIncome,
        "強み：" + result.labels.strength,
        "優先軸：" + result.labels.priority,
        "エリア：" + result.labels.area,
        "準備状況：" + result.labels.readiness
      ].map(function (c) {
        return '<span class="cond-chip">' + escapeHtml(c) + '</span>';
      }).join("");

      els.fitJobsPills.innerHTML = result.careerType.fitJobs.map(function (job) {
        return '<span class="fit-job-pill">' + escapeHtml(job) + '</span>';
      }).join("");
      els.strengthCommentText.textContent = result.careerType.strengthComment;

      // SVG 2本描画
      els.radarSvgHolder.innerHTML = buildRadarSvg(result.axes);
      var topAxis = result.axes.slice().sort(function (a, b) { return b.score - a.score; })[0];
      els.radarNote.textContent = "最も高い軸は「" + topAxis.label + "（" + topAxis.score + "点）」。強みの軸から面接エピソードを組み立てると通過率が安定します。";

      els.salarySvgHolder.innerHTML = buildSalaryStepSvg(result.salary);
      els.salaryNote.textContent = "初年度レンジ中央値 " + result.salary.firstYearMid + "万円 → 3年後中央値 " + result.salary.threeYearMid + "万円（現在比 +" + result.salary.threeYearUpMid + "万円目安）。";

      // 優先準備3ステップ
      els.roadmapGrid.innerHTML = result.roadmap.map(function (rm) {
        return (
          '<article class="roadmap-card">' +
          '<div class="roadmap-meta">' +
          '<span class="roadmap-step-tag">' + escapeHtml(rm.step) + '</span>' +
          '<span class="roadmap-period">' + escapeHtml(rm.period) + '</span>' +
          '</div>' +
          '<h4>' + escapeHtml(rm.title) + '</h4>' +
          '<p>' + escapeHtml(rm.detail) + '</p>' +
          '</article>'
        );
      }).join("");

      // 面談前チェックリスト3点
      els.preChecklist.innerHTML = result.preChecklist.map(function (item, idx) {
        var cid = "prechk-" + idx;
        return (
          '<li class="checklist-item">' +
          '<input type="checkbox" id="' + cid + '">' +
          '<label for="' + cid + '">' + escapeHtml(item) + '</label>' +
          '</li>'
        );
      }).join("");

      // 自己分析メモ＆Canvas PNG生成
      els.prepMemoArea.value = result.prepMemo;
      els.copyStatus.textContent = "";

      var pngDataUrl = drawResultCardPng(result);
      if (pngDataUrl) {
        els.downloadPngBtn.setAttribute("href", pngDataUrl);
        els.canvasPreview.innerHTML =
          '<img src="' + pngDataUrl + '" alt="20代・第二新卒＆未経験キャリア適職診断結果カード（1200×630 PNG）">';
      }

      // モード別スロット描画
      renderModeDynamicSlot(result);

      els.resultSection.classList.remove("hidden");
    if (window.SimTelemetry && typeof window.SimTelemetry.track === "function") { window.SimTelemetry.track("sim_result_view", { tool_id: "tool9-20s-career-match" }); }
      if (shouldScroll && typeof els.resultSection.scrollIntoView === "function") {
        els.resultSection.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }

    // イベント配線
    if (els.startBtn) {
      els.startBtn.addEventListener("click", function () {
        state.stepIndex = 0;
        switchInputMode("step");
        if (typeof els.inputSection.scrollIntoView === "function") {
          els.inputSection.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    }

    if (els.jumpBulkBtn) {
      els.jumpBulkBtn.addEventListener("click", function () {
        switchInputMode("bulk");
        if (typeof els.inputSection.scrollIntoView === "function") {
          els.inputSection.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    }

    if (els.tabStepMode) {
      els.tabStepMode.addEventListener("click", function () {
        switchInputMode("step");
      });
    }
    if (els.tabBulkMode) {
      els.tabBulkMode.addEventListener("click", function () {
        switchInputMode("bulk");
      });
    }

    if (els.backBtn) {
      els.backBtn.addEventListener("click", function () {
        if (state.stepIndex > 0) {
          state.stepIndex -= 1;
          renderStep();
        }
      });
    }

    if (els.nextBtn) {
      els.nextBtn.addEventListener("click", function () {
        if (state.stepIndex < config.questions.length - 1) {
          state.stepIndex += 1;
          renderStep();
        } else {
          runDiagnosis(true);
        }
      });
    }

    if (els.bulkCalcBtn) {
      els.bulkCalcBtn.addEventListener("click", function () {
        runDiagnosis(true);
      });
    }

    if (els.retryBtn) {
      els.retryBtn.addEventListener("click", function () {
        state.stepIndex = 0;
        switchInputMode("step");
        if (typeof els.inputSection.scrollIntoView === "function") {
          els.inputSection.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    }

    if (els.copyMemoBtn) {
      els.copyMemoBtn.addEventListener("click", function () {
        var text = els.prepMemoArea.value || "";
        var done = function () {
          els.copyStatus.textContent = "✓ 自己分析・面談準備メモをコピーしました";
        };
        if (navigator && navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
          navigator.clipboard.writeText(text).then(done, function () {
            els.prepMemoArea.select();
            done();
          });
        } else {
          els.prepMemoArea.select();
          try {
            if (typeof document.execCommand === "function") document.execCommand("copy");
          } catch (e) {}
          done();
        }
      });
    }

    // 初期描画（ステップ1表示＋デモ・テスト用API公開）
    renderStep();
    renderBulkForm();
    if (isDemo) {
      runDiagnosis(false);
    }

    window.__CAREER_APP_API__ = {
      isDemo: isDemo,
      getState: function () { return state; },
      setAnswersAndRun: function (partial) {
        state.answers = Object.assign({}, state.answers, partial);
        renderBulkForm();
        runDiagnosis(false);
        return state.lastResult;
      }
    };
  }

  function bootstrap() {
    if (window.__INLINE_CONFIG__) {
      initApp(window.__INLINE_CONFIG__);
      return;
    }
    fetch("./config.json")
      .then(function (res) {
        if (!res.ok) throw new Error("config.json load failed: " + res.status);
        return res.json();
      })
      .then(function (cfg) {
        initApp(cfg);
      })
      .catch(function (err) {
        var h = document.getElementById("questionHeading");
        if (h) h.textContent = "設定の読み込みに失敗しました。ページを再読み込みしてください。";
        if (typeof console !== "undefined" && console.error) console.error(err);
      });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootstrap);
  } else {
    bootstrap();
  }
})();
