(function (global) {
  "use strict";

  var Calc = global.B2BAiRoiCalc;

  var FALLBACK_CLEAN_CONFIG = {
    meta: {
      toolId: "tool8-b2b-ai-roi",
      version: "1.0.0",
      title: "法人向け AI業務自動化・工数＆人件費削減ROI 30秒試算シミュレーター",
      shortTitle: "法人向け AI業務自動化 ROI試算"
    },
    disclaimers: {
      hero: "本ツールの試算結果は、ご入力いただいた工数・人件費単価および一般的な業務自動化モデルに基づく概算シミュレーションです。特定の導入効果・コスト削減額・投資回収期間を保証するものではありません。",
      result: "上記は入力条件と標準的な自動化係数に基づく社内検討用の概算試算値です。最終的な投資判断・稟議決裁にあたっては、要件定義に基づく個別見積をご確認ください。",
      footer: "本シミュレーターはブラウザ内のみで計算・グラフ描画・画像生成を完結し、入力データを外部サーバーへ送信・保存することはありません。"
    },
    defaults: {
      category: "accounting",
      headcount: 3,
      monthlyHoursPerPerson: 20,
      hourlyRate: 3000,
      maturity: "manual_high",
      approach: "package"
    },
    questions: [
      {
        id: "category",
        step: 1,
        title: "自動化・AI導入を検討している対象業務は？",
        help: "もっとも工数負担が大きい業務領域を1つお選びください。",
        options: [
          { value: "accounting", label: "経理・領収書突合・仕訳CSV", sub: "請求書・領収書の照合、明細突合、仕訳CSV整備" },
          { value: "secure_ai", label: "社内文書検索・セキュアAI導入", sub: "規程・マニュアル検索、機密を外に出さないAI運用" },
          { value: "sales_dx", label: "集客Web診断・提案スライド・AI検索DX", sub: "Web診断ツール、提案スライド、AI検索対応" },
          { value: "sheet_ops", label: "Excel・スプレッドシート・月次データ集計", sub: "売上・予実レポート統合、定例表の手集計" },
          { value: "cs_faq", label: "問い合わせ対応・社内FAQ自動化", sub: "定型質問への一次回答、社内ヘルプデスク自動化" }
        ]
      },
      {
        id: "headcount",
        step: 2,
        title: "対象業務に関わっている人数は？",
        help: "兼任を含めた対象人数規模をお選びください。",
        options: [
          { value: 1, label: "1名（専任・兼任）", sub: "担当者1名で対応" },
          { value: 3, label: "2〜3名（チーム単位）", sub: "小規模チーム（基準3名）" },
          { value: 7, label: "4〜10名（部署単位）", sub: "1部署・課全体（基準7名）" },
          { value: 15, label: "11名以上（複数部署・全社）", sub: "複数部門（基準15名）" }
        ]
      },
      {
        id: "monthlyHoursPerPerson",
        step: 3,
        title: "1人あたりの月間作業時間はどれくらいですか？",
        help: "手戻りや確認時間を含めた1人あたり月間工数をお選びください。",
        options: [
          { value: 5, label: "月 5時間", sub: "週1時間強" },
          { value: 10, label: "月 10時間", sub: "週2.5時間程度" },
          { value: 20, label: "月 20時間", sub: "1日約1時間" },
          { value: 40, label: "月 40時間", sub: "1日約2時間" },
          { value: 60, label: "月 60時間", sub: "1日約3時間" }
        ]
      },
      {
        id: "hourlyRate",
        step: 4,
        title: "対象メンバーの人件費単価（間接費込目安）は？",
        help: "給与・賞与・法定福利費を含めた時間単価の目安をお選びください。",
        options: [
          { value: 2000, label: "2,000円 / 時間", sub: "事務・オペレーター目安" },
          { value: 3000, label: "3,000円 / 時間", sub: "一般総合職・経理目安" },
          { value: 4000, label: "4,000円 / 時間", sub: "リーダー・専門職目安" },
          { value: 5000, label: "5,000円 / 時間", sub: "管理職・エンジニア目安" },
          { value: 6500, label: "6,500円 / 時間", sub: "役員・高度専門職目安" }
        ]
      },
      {
        id: "maturity",
        step: 5,
        title: "現状の手作業・手戻り度はどの段階ですか？",
        help: "現在の業務プロセスの自動化余地を判定します。",
        options: [
          { value: "manual_high", label: "ほぼ手作業・ミスや手戻りが多発", sub: "目視チェックや手入力が中心" },
          { value: "partial_macro", label: "一部マクロ等はあるが属人化している", sub: "作成者しか保守できない" },
          { value: "tool_silo", label: "複数ツール間の転記・整形が手作業", sub: "CSV変換やコピペが毎月発生" }
        ]
      },
      {
        id: "approach",
        step: 6,
        title: "希望する導入スタイル・進め方は？",
        help: "初期投資規模と回収スピードの目安に合わせて試算します。",
        options: [
          { value: "spot", label: "まずは小規模スポット自動化から着手", sub: "低予算・短納期で早期回収" },
          { value: "package", label: "定額パッケージでスピード導入", sub: "一連フローを定額で一気に自動化" },
          { value: "governance", label: "セキュリティ・ルール整備から段階導入", sub: "ガイドラインと権限設計を先行整備" }
        ]
      }
    ],
    demoMode: {
      badge: "自社導入デモモード（外部誘導なし）",
      headline: "このROIシミュレーターを貴社サイト・営業提案書へ自社ブランドで導入できます",
      description: "設問文言・削減係数・投資目安レンジ・導入ステップを config.json 差し替えのみでカスタマイズ可能な1ソース設計です。",
      highlights: [
        "config.json 差し替えのみで業種別ROI・料金試算へ即カスタマイズ可能",
        "完全ブラウザ完結（試算数値の外部送信ゼロ）で社内稟議に適合",
        "SVGグラフ2本・1200×630 PNG稟議カード生成・稟議メモコピーを標準搭載"
      ]
    }
  };

  function detectDemoMode() {
    if (global.__STANDALONE_DEMO__ === true) {
      return true;
    }
    try {
      var search = global.location && global.location.search ? global.location.search : "";
      var params = new URLSearchParams(search);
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

  function formatNumber(n) {
    var num = Number(n);
    if (!isFinite(num)) return "0";
    return num.toLocaleString("ja-JP");
  }

  function sanitizeConfigForDemo(cfg) {
    var safeMeta = {
      toolId: cfg.meta && cfg.meta.toolId ? cfg.meta.toolId : "tool8-b2b-ai-roi",
      version: cfg.meta && cfg.meta.version ? cfg.meta.version : "1.0.0",
      title: cfg.meta && cfg.meta.title ? cfg.meta.title : "",
      shortTitle: cfg.meta && cfg.meta.shortTitle ? cfg.meta.shortTitle : "",
      mode: "demo-clean (external-links-removed)"
    };
    return {
      meta: safeMeta,
      defaults: cfg.defaults || FALLBACK_CLEAN_CONFIG.defaults,
      questions: (cfg.questions || FALLBACK_CLEAN_CONFIG.questions).map(function (q) {
        return {
          id: q.id,
          step: q.step,
          title: q.title,
          optionCount: q.options ? q.options.length : 0
        };
      }),
      modelParams: cfg.modelParams || Calc.DEFAULT_MODEL_PARAMS,
      disclaimers: cfg.disclaimers || FALLBACK_CLEAN_CONFIG.disclaimers,
      demoMode: cfg.demoMode || FALLBACK_CLEAN_CONFIG.demoMode
    };
  }

  function buildBeforeAfterSvg(result) {
    var cur = result.current;
    var cons = result.scenarios.conservative;
    var std = result.scenarios.standard;
    var opt = result.scenarios.optimistic;

    var w = 540;
    var h = 300;
    var maxCost = Math.max(1, cur.annualCostMan);
    var barLeft = 148;
    var barMaxW = 290;

    var rows = [
      { label: "現状（自動化前）", costMan: cur.annualCostMan, hours: cur.annualHours, fill: "#64748b", note: "基準 100%" },
      { label: "導入後（保守的）", costMan: cons.afterAnnualCostMan, hours: cons.afterAnnualHours, fill: "#0284c7", note: "-" + cons.ratePct + "%" },
      { label: "導入後（標準）", costMan: std.afterAnnualCostMan, hours: std.afterAnnualHours, fill: "#0f766e", note: "-" + std.ratePct + "%" },
      { label: "導入後（上位）", costMan: opt.afterAnnualCostMan, hours: opt.afterAnnualHours, fill: "#059669", note: "-" + opt.ratePct + "%" }
    ];

    var parts = [];
    parts.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="Before After 年間工数および人件費比較バーチャート">');
    parts.push('<rect x="0" y="0" width="' + w + '" height="' + h + '" rx="12" fill="#f8fafc"/>');
    parts.push('<text x="18" y="28" font-size="13" font-weight="800" fill="#0c1a32">年間人件費（万円） ＆ 残存工数（時間/年）の比較</text>');
    parts.push('<text x="18" y="46" font-size="11" fill="#4b5d75">標準シナリオで年間 ' + formatNumber(std.annualSavedMan) + '万円（' + formatNumber(std.annualSavedHours) + '時間）の削減見込</text>');

    var startY = 72;
    var rowGap = 54;
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      var y = startY + i * rowGap;
      var bw = Math.max(8, Math.round((r.costMan / maxCost) * barMaxW));
      var savedW = Math.max(0, barMaxW - bw);

      parts.push('<text x="18" y="' + (y + 15) + '" font-size="12" font-weight="700" fill="#1e293b">' + escapeHtml(r.label) + '</text>');
      parts.push('<text x="18" y="' + (y + 32) + '" font-size="10.5" fill="#64748b">' + formatNumber(r.hours) + 'h / 年</text>');

      // 背景トラック（削減分を淡いティールで可視化）
      parts.push('<rect x="' + barLeft + '" y="' + (y + 4) + '" width="' + barMaxW + '" height="24" rx="6" fill="#e2e8f0"/>');
      if (i > 0 && savedW > 2) {
        parts.push('<rect x="' + (barLeft + bw) + '" y="' + (y + 4) + '" width="' + savedW + '" height="24" rx="4" fill="#ccfbf1" stroke="#5eead4" stroke-dasharray="3 2"/>');
      }
      parts.push('<rect x="' + barLeft + '" y="' + (y + 4) + '" width="' + bw + '" height="24" rx="6" fill="' + r.fill + '"/>');

      var valText = formatNumber(r.costMan) + '万円 (' + r.note + ')';
      parts.push('<text x="' + (barLeft + barMaxW + 8) + '" y="' + (y + 20) + '" font-size="11" font-weight="800" fill="#0c1a32">' + escapeHtml(valText) + '</text>');
    }

    // 凡例
    parts.push('<rect x="18" y="276" width="12" height="10" rx="2" fill="#0f766e"/>');
    parts.push('<text x="35" y="285" font-size="10.5" fill="#475569">自動化後の残存コスト</text>');
    parts.push('<rect x="165" y="276" width="12" height="10" rx="2" fill="#ccfbf1" stroke="#5eead4"/>');
    parts.push('<text x="182" y="285" font-size="10.5" fill="#0f766e">自動化による削減余地</text>');
    parts.push('</svg>');
    return parts.join("");
  }

  function buildBreakevenSvg(result) {
    var tl = result.timeline;
    var std = result.scenarios.standard;
    var inv = result.investment;

    var w = 540;
    var h = 300;
    var padL = 56;
    var padR = 24;
    var padT = 56;
    var padB = 46;
    var plotW = w - padL - padR;
    var plotH = h - padT - padB;

    var maxY = 1;
    for (var i = 0; i < tl.length; i++) {
      maxY = Math.max(maxY, tl[i].cumStdMan, tl[i].cumCostMan, tl[i].cumConsMan);
    }
    maxY = maxY * 1.15;

    function xAt(m) {
      return padL + (m / 12) * plotW;
    }
    function yAt(man) {
      return padT + plotH - (man / maxY) * plotH;
    }

    var costPts = [];
    var stdPts = [];
    var consPts = [];
    for (var m = 0; m < tl.length; m++) {
      costPts.push(xAt(tl[m].month).toFixed(1) + "," + yAt(tl[m].cumCostMan).toFixed(1));
      stdPts.push(xAt(tl[m].month).toFixed(1) + "," + yAt(tl[m].cumStdMan).toFixed(1));
      consPts.push(xAt(tl[m].month).toFixed(1) + "," + yAt(tl[m].cumConsMan).toFixed(1));
    }

    var parts = [];
    parts.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="12ヶ月累積コスト削減と投資回収ブレイクイーブン曲線">');
    parts.push('<rect x="0" y="0" width="' + w + '" height="' + h + '" rx="12" fill="#f8fafc"/>');
    parts.push('<text x="18" y="26" font-size="13" font-weight="800" fill="#0c1a32">12ヶ月累積コスト削減 ＆ 投資回収ブレイクイーブン</text>');
    parts.push('<text x="18" y="43" font-size="11" fill="#4b5d75">標準回収目安：約' + std.paybackMonths + 'ヶ月 ／ 12ヶ月目純効果：' + (std.firstYearNetBenefitMan >= 0 ? '+' : '') + formatNumber(std.firstYearNetBenefitMan) + '万円</text>');

    // 横グリッド線（4本）
    for (var g = 0; g <= 4; g++) {
      var val = (maxY * g) / 4;
      var gy = yAt(val);
      parts.push('<line x1="' + padL + '" y1="' + gy.toFixed(1) + '" x2="' + (w - padR) + '" y2="' + gy.toFixed(1) + '" stroke="#e2e8f0" stroke-width="1"/>');
      parts.push('<text x="' + (padL - 8) + '" y="' + (gy + 4).toFixed(1) + '" text-anchor="end" font-size="10" fill="#64748b">' + Math.round(val) + '万</text>');
    }

    // X軸目盛り（0, 3, 6, 9, 12ヶ月）
    var xTicks = [0, 3, 6, 9, 12];
    for (var t = 0; t < xTicks.length; t++) {
      var tm = xTicks[t];
      var tx = xAt(tm);
      parts.push('<line x1="' + tx.toFixed(1) + '" y1="' + padT + '" x2="' + tx.toFixed(1) + '" y2="' + (padT + plotH) + '" stroke="#edf2f7" stroke-width="1"/>');
      parts.push('<text x="' + tx.toFixed(1) + '" y="' + (padT + plotH + 18) + '" text-anchor="middle" font-size="10.5" fill="#475569">' + tm + 'ヶ月</text>');
    }

    // 保守的累積削減ライン（点線）
    parts.push('<polyline fill="none" stroke="#38bdf8" stroke-width="2" stroke-dasharray="5 4" points="' + consPts.join(" ") + '"/>');
    // 累積投資コストライン
    parts.push('<polyline fill="none" stroke="#d97706" stroke-width="2.5" points="' + costPts.join(" ") + '"/>');
    // 標準累積削減ライン
    parts.push('<polyline fill="none" stroke="#0f766e" stroke-width="3.2" points="' + stdPts.join(" ") + '"/>');

    // ブレイクイーブン点マーカー
    if (std.paybackMonths <= 12) {
      var bx = xAt(std.paybackMonths);
      var bValMan = (inv.initialBaseYen + inv.monthlyOpsYen * std.paybackMonths) / 10000;
      var by = yAt(bValMan);
      parts.push('<line x1="' + bx.toFixed(1) + '" y1="' + padT + '" x2="' + bx.toFixed(1) + '" y2="' + (padT + plotH) + '" stroke="#0f766e" stroke-width="1.2" stroke-dasharray="3 3"/>');
      parts.push('<circle cx="' + bx.toFixed(1) + '" cy="' + by.toFixed(1) + '" r="6" fill="#0f766e" stroke="#ffffff" stroke-width="2"/>');
      var labelX = bx > w - 165 ? bx - 122 : bx + 10;
      var labelY = Math.max(padT + 14, by - 14);
      parts.push('<rect x="' + labelX.toFixed(1) + '" y="' + (labelY - 12).toFixed(1) + '" width="112" height="22" rx="6" fill="#0c1a32"/>');
      parts.push('<text x="' + (labelX + 56).toFixed(1) + '" y="' + (labelY + 3).toFixed(1) + '" text-anchor="middle" font-size="10.5" font-weight="800" fill="#ffffff">回収 ' + std.paybackMonths + 'ヶ月</text>');
    }

    // 凡例
    var ly = h - 10;
    parts.push('<line x1="20" y1="' + (ly - 4) + '" x2="36" y2="' + (ly - 4) + '" stroke="#0f766e" stroke-width="3"/>');
    parts.push('<text x="41" y="' + ly + '" font-size="10.5" fill="#0c1a32">累積削減（標準）</text>');
    parts.push('<line x1="152" y1="' + (ly - 4) + '" x2="168" y2="' + (ly - 4) + '" stroke="#38bdf8" stroke-width="2" stroke-dasharray="4 3"/>');
    parts.push('<text x="173" y="' + ly + '" font-size="10.5" fill="#475569">累積削減（保守的）</text>');
    parts.push('<line x1="296" y1="' + (ly - 4) + '" x2="312" y2="' + (ly - 4) + '" stroke="#d97706" stroke-width="2.5"/>');
    parts.push('<text x="317" y="' + ly + '" font-size="10.5" fill="#b45309">累積投資コスト</text>');
    parts.push('</svg>');
    return parts.join("");
  }

  function renderSummaryCanvas(result, isDemo) {
    var doc = global.document;
    if (!doc || typeof doc.createElement !== "function") {
      return "";
    }
    var canvas = doc.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 630;
    var ctx = canvas.getContext ? canvas.getContext("2d") : null;
    if (!ctx) {
      return "";
    }

    var std = result.scenarios.standard;
    var cons = result.scenarios.conservative;
    var opt = result.scenarios.optimistic;
    var cur = result.current;
    var inv = result.investment;

    // 背景グラデーション
    var grad = ctx.createLinearGradient(0, 0, 1200, 630);
    grad.addColorStop(0, "#0c1a32");
    grad.addColorStop(0.6, "#163056");
    grad.addColorStop(1, "#0f5f64");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1200, 630);

    // 左アクセントバー
    ctx.fillStyle = "#14b8a6";
    ctx.fillRect(0, 0, 14, 630);

    // 上部バッジ＆タイトル
    ctx.fillStyle = "rgba(20, 184, 166, 0.22)";
    ctx.fillRect(54, 42, 430, 38);
    ctx.fillStyle = "#ccfbf1";
    ctx.font = "bold 18px 'Hiragino Sans', sans-serif";
    ctx.fillText(
      "AI業務自動化 ROI試算サマリー ｜ RANK " + result.grade + (isDemo ? "（DEMO）" : ""),
      70,
      67
    );

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 34px 'Hiragino Sans', sans-serif";
    ctx.fillText(result.labels.categoryName, 54, 126);

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "600 18px 'Hiragino Sans', sans-serif";
    ctx.fillText(
      "前提：" + result.labels.headcountLabel + " × 月" + result.input.monthlyHoursPerPerson + "h × " + formatNumber(result.input.hourlyRate) + "円/h（現状年間 " + formatNumber(cur.annualCostMan) + "万円 / " + formatNumber(cur.annualHours) + "h）",
      54,
      160
    );

    // メインKPI 4ボックス
    var cards = [
      { label: "年間削減コスト（標準）", val: formatNumber(std.annualSavedMan) + "万円", sub: "削減率 " + std.ratePct + "% / 月" + formatNumber(std.monthlySavedMan) + "万円", accent: "#2dd4bf" },
      { label: "年間削減時間（標準）", val: formatNumber(std.annualSavedHours) + "時間", sub: "月間 " + formatNumber(std.monthlySavedHours) + "時間削減", accent: "#38bdf8" },
      { label: "投資回収目安", val: "約" + std.paybackMonths + "ヶ月", sub: "初期目安 " + inv.initialMinMan + "〜" + inv.initialMaxMan + "万円", accent: "#fbbf24" },
      { label: "初年度ROI / 純効果", val: std.firstYearRoiPct + "%", sub: "純効果 +" + formatNumber(std.firstYearNetBenefitMan) + "万円", accent: "#34d399" }
    ];

    var cw = 258;
    var gap = 20;
    for (var i = 0; i < cards.length; i++) {
      var cx = 54 + i * (cw + gap);
      var cy = 194;
      ctx.fillStyle = "rgba(255, 255, 255, 0.10)";
      ctx.fillRect(cx, cy, cw, 152);
      ctx.fillStyle = cards[i].accent;
      ctx.fillRect(cx, cy, cw, 6);

      ctx.fillStyle = "#cbd5e1";
      ctx.font = "bold 16px 'Hiragino Sans', sans-serif";
      ctx.fillText(cards[i].label, cx + 18, cy + 38);

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 36px 'Hiragino Sans', sans-serif";
      ctx.fillText(cards[i].val, cx + 18, cy + 94);

      ctx.fillStyle = "#e2e8f0";
      ctx.font = "600 15px 'Hiragino Sans', sans-serif";
      ctx.fillText(cards[i].sub, cx + 18, cy + 130);
    }

    // 3シナリオ比較バー
    ctx.fillStyle = "rgba(15, 23, 42, 0.55)";
    ctx.fillRect(54, 372, 1092, 174);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 19px 'Hiragino Sans', sans-serif";
    ctx.fillText("3シナリオ別 年間削減見込 ＆ 導入優先度：" + result.gradeLabel, 78, 408);

    var scRows = [
      "・保守的（-" + cons.ratePct + "%）：年間 " + formatNumber(cons.annualSavedMan) + "万円 / " + formatNumber(cons.annualSavedHours) + "時間削減 ／ 回収 " + cons.paybackMonths + "ヶ月 ／ 初年度ROI " + cons.firstYearRoiPct + "%",
      "・標準　（-" + std.ratePct + "%）：年間 " + formatNumber(std.annualSavedMan) + "万円 / " + formatNumber(std.annualSavedHours) + "時間削減 ／ 回収 " + std.paybackMonths + "ヶ月 ／ 初年度ROI " + std.firstYearRoiPct + "%",
      "・上位　（-" + opt.ratePct + "%）：年間 " + formatNumber(opt.annualSavedMan) + "万円 / " + formatNumber(opt.annualSavedHours) + "時間削減 ／ 回収 " + opt.paybackMonths + "ヶ月 ／ 初年度ROI " + opt.firstYearRoiPct + "%"
    ];
    ctx.font = "600 17px 'Hiragino Sans', sans-serif";
    for (var s = 0; s < scRows.length; s++) {
      ctx.fillStyle = s === 1 ? "#5eead4" : "#e2e8f0";
      ctx.fillText(scRows[s], 78, 446 + s * 32);
    }

    // フッター免責
    ctx.fillStyle = "#94a3b8";
    ctx.font = "14px 'Hiragino Sans', sans-serif";
    ctx.fillText(
      "※ 本カードは一般的な業務自動化モデルに基づく概算試算であり、導入効果や投資回収を保証するものではありません（ブラウザ内完結生成）。",
      54,
      592
    );

    try {
      return typeof canvas.toDataURL === "function" ? canvas.toDataURL("image/png") : "";
    } catch (e) {
      return "";
    }
  }

  function createApp() {
    var doc = global.document;
    var isDemo = detectDemoMode();
    var config = null;
    var state = {
      stepIndex: 0,
      inputMode: "step",
      answers: {
        category: "accounting",
        headcount: 3,
        monthlyHoursPerPerson: 20,
        hourlyRate: 3000,
        maturity: "manual_high",
        approach: "package"
      },
      lastResult: null,
      configPreviewOpen: false
    };

    function byId(id) {
      return doc.getElementById(id);
    }

    function applyDemoModeDomCleanup() {
      if (!isDemo) return;
      var liveNodes = doc.querySelectorAll('[data-live-only="true"], .live-only');
      for (var i = 0; i < liveNodes.length; i++) {
        if (liveNodes[i] && liveNodes[i].parentNode) {
          liveNodes[i].parentNode.removeChild(liveNodes[i]);
        }
      }
      var badgeSlot = byId("headerBadgeSlot");
      if (badgeSlot) {
        var demoLabel = (config && config.demoMode && config.demoMode.badge)
          ? config.demoMode.badge
          : "自社導入デモモード（外部誘導なし）";
        badgeSlot.innerHTML = '<span class="badge-demo" data-testid="demo-header-badge">' + escapeHtml(demoLabel) + '</span>';
      }
    }

    function updateLiveCostBadge() {
      var badge = byId("liveCostBadge");
      if (!badge || !Calc) return;
      var res = Calc.computeRoi(state.answers, config && config.modelParams);
      badge.textContent = "現状対象コスト目安：年間 " + formatNumber(res.current.annualCostMan) + "万円（" + formatNumber(res.current.annualHours) + "h）";
    }

    function renderStepQuestion() {
      var questions = config.questions;
      var q = questions[state.stepIndex];
      if (!q) return;

      var total = questions.length;
      var pct = Math.round(((state.stepIndex + 1) / total) * 100);

      var stepText = byId("progressStepText");
      var pctText = byId("progressPercentText");
      var barTrack = byId("progressBarTrack");
      var barFill = byId("progressBarFill");
      if (stepText) stepText.textContent = "質問 " + (state.stepIndex + 1) + " / " + total;
      if (pctText) pctText.textContent = pct + "%";
      if (barTrack) barTrack.setAttribute("aria-valuenow", String(pct));
      if (barFill) barFill.style.width = pct + "%";

      var heading = byId("questionHeading");
      var help = byId("questionHelp");
      if (heading) heading.textContent = "Q" + q.step + ". " + q.title;
      if (help) help.textContent = q.help || "";

      var body = byId("questionBody");
      if (body) {
        var currentVal = state.answers[q.id];
        var html = [];
        for (var i = 0; i < q.options.length; i++) {
          var opt = q.options[i];
          var isSelected = String(currentVal) === String(opt.value);
          html.push(
            '<button type="button" class="option-btn' + (isSelected ? ' selected' : '') + '" data-qid="' + escapeHtml(q.id) + '" data-val="' + escapeHtml(opt.value) + '" aria-pressed="' + (isSelected ? 'true' : 'false') + '">' +
              '<span class="option-label">' + escapeHtml(opt.label) + '</span>' +
              '<span class="option-sub">' + escapeHtml(opt.sub || "") + '</span>' +
            '</button>'
          );
        }
        body.innerHTML = html.join("");
        var btns = body.querySelectorAll(".option-btn");
        for (var b = 0; b < btns.length; b++) {
          btns[b].addEventListener("click", onOptionClick);
        }
      }

      var backBtn = byId("backBtn");
      var nextBtn = byId("nextBtn");
      if (backBtn) {
        if (state.stepIndex === 0) {
          backBtn.classList.add("hidden");
        } else {
          backBtn.classList.remove("hidden");
        }
      }
      if (nextBtn) {
        nextBtn.textContent = state.stepIndex === total - 1
          ? "ROI・投資回収期間を試算する →"
          : "次の質問へ →";
      }

      updateLiveCostBadge();
    }

    function onOptionClick(ev) {
      var btn = ev.currentTarget;
      var qid = btn.getAttribute("data-qid");
      var rawVal = btn.getAttribute("data-val");
      var isNumericField = qid === "headcount" || qid === "monthlyHoursPerPerson" || qid === "hourlyRate";
      state.answers[qid] = isNumericField ? Number(rawVal) : rawVal;
      renderStepQuestion();
      renderBulkForm();
    }

    function renderBulkForm() {
      var grid = byId("bulkFormGrid");
      if (!grid) return;
      var questions = config.questions;
      var html = [];
      for (var i = 0; i < questions.length; i++) {
        var q = questions[i];
        var selectId = "bulk_" + q.id;
        var optsHtml = [];
        for (var j = 0; j < q.options.length; j++) {
          var o = q.options[j];
          var sel = String(state.answers[q.id]) === String(o.value) ? ' selected' : '';
          optsHtml.push('<option value="' + escapeHtml(o.value) + '"' + sel + '>' + escapeHtml(o.label) + '</option>');
        }
        html.push(
          '<div class="bulk-field">' +
            '<label for="' + selectId + '">Q' + q.step + '. ' + escapeHtml(q.title) + '</label>' +
            '<select id="' + selectId + '" class="bulk-select" data-qid="' + escapeHtml(q.id) + '">' +
              optsHtml.join("") +
            '</select>' +
          '</div>'
        );
      }
      grid.innerHTML = html.join("");
      var selects = grid.querySelectorAll("select");
      for (var s = 0; s < selects.length; s++) {
        selects[s].addEventListener("change", function (ev) {
          var selEl = ev.currentTarget;
          var qid = selEl.getAttribute("data-qid");
          var isNum = qid === "headcount" || qid === "monthlyHoursPerPerson" || qid === "hourlyRate";
          state.answers[qid] = isNum ? Number(selEl.value) : selEl.value;
          updateLiveCostBadge();
        });
      }
    }

    function switchInputMode(mode) {
      state.inputMode = mode === "bulk" ? "bulk" : "step";
      var stepPanel = byId("stepModePanel");
      var bulkPanel = byId("bulkModePanel");
      var tabStep = byId("tabStepMode");
      var tabBulk = byId("tabBulkMode");

      if (state.inputMode === "bulk") {
        if (stepPanel) stepPanel.classList.add("hidden");
        if (bulkPanel) bulkPanel.classList.remove("hidden");
        if (tabStep) { tabStep.classList.remove("active"); tabStep.setAttribute("aria-selected", "false"); }
        if (tabBulk) { tabBulk.classList.add("active"); tabBulk.setAttribute("aria-selected", "true"); }
        renderBulkForm();
      } else {
        if (bulkPanel) bulkPanel.classList.add("hidden");
        if (stepPanel) stepPanel.classList.remove("hidden");
        if (tabBulk) { tabBulk.classList.remove("active"); tabBulk.setAttribute("aria-selected", "false"); }
        if (tabStep) { tabStep.classList.add("active"); tabStep.setAttribute("aria-selected", "true"); }
        renderStepQuestion();
      }
    }

    function renderModeDynamicSlot(result) {
      var slot = byId("modeDynamicSlot");
      if (!slot) return;

      if (isDemo) {
        var dm = (config && config.demoMode) || FALLBACK_CLEAN_CONFIG.demoMode;
        var safeJsonStr = JSON.stringify(sanitizeConfigForDemo(config), null, 2);
        var liHtml = (dm.highlights || []).map(function (item) {
          return "<li>" + escapeHtml(item) + "</li>";
        }).join("");

        slot.innerHTML =
          '<section class="demo-panel" data-testid="demo-cta-panel" aria-label="自社導入技術デモ案内">' +
            '<span class="demo-panel-badge">' + escapeHtml(dm.badge || "自社導入デモモード（外部誘導なし）") + '</span>' +
            '<h3>' + escapeHtml(dm.headline) + '</h3>' +
            '<p>' + escapeHtml(dm.description) + '</p>' +
            '<ul class="demo-highlights">' + liHtml + '</ul>' +
            '<div>' +
              '<button id="toggleConfigBtn" type="button" class="btn btn-secondary" aria-expanded="' + (state.configPreviewOpen ? 'true' : 'false') + '">' +
                (state.configPreviewOpen ? 'config.json プレビューを閉じる' : 'config.json プレビューを開く（差し替え設定を確認）') +
              '</button>' +
            '</div>' +
            '<pre id="configPreviewBox" class="config-preview-box' + (state.configPreviewOpen ? '' : ' hidden') + '">' + escapeHtml(safeJsonStr) + '</pre>' +
          '</section>';

        var toggleBtn = byId("toggleConfigBtn");
        var previewBox = byId("configPreviewBox");
        if (toggleBtn && previewBox) {
          toggleBtn.addEventListener("click", function () {
            state.configPreviewOpen = !state.configPreviewOpen;
            if (state.configPreviewOpen) {
              previewBox.classList.remove("hidden");
              toggleBtn.setAttribute("aria-expanded", "true");
              toggleBtn.textContent = "config.json プレビューを閉じる";
            } else {
              previewBox.classList.add("hidden");
              toggleBtn.setAttribute("aria-expanded", "false");
              toggleBtn.textContent = "config.json プレビューを開く（差し替え設定を確認）";
            }
          });
        }
        return;
      }

      // 通常モード：実在ココナラB2B出品ルート R1〜R5
      var routes = config && config.routes ? config.routes : {};
      var route = routes[result.routeId] || routes.R1;
      if (!route) {
        slot.innerHTML = "";
        return;
      }

      var secHtml = (route.secondary || []).map(function (svc) {
        return (
          '<article class="route-sub-card">' +
            '<h4>' + escapeHtml(svc.title) + '</h4>' +
            '<p>' + escapeHtml(svc.desc) + '</p>' +
            '<a class="btn btn-secondary" href="' + escapeHtml(svc.url) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(svc.ctaLabel) + ' →</a>' +
          '</article>'
        );
      }).join("");

      var catalog = config.catalogLink;
      var catalogHtml = catalog && catalog.url
        ? '<a class="btn btn-navy" href="' + escapeHtml(catalog.url) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(catalog.label) + ' →</a>'
        : "";

      slot.innerHTML =
        '<section class="route-panel" data-testid="live-b2b-cta" data-route="' + escapeHtml(route.id) + '" aria-label="試算結果に応じた導入相談パッケージ">' +
          '<span class="route-badge">' + escapeHtml(route.badge) + '</span>' +
          '<h3>' + escapeHtml(route.title) + '</h3>' +
          '<p class="route-summary">' + escapeHtml(route.summary) + '</p>' +
          '<div class="route-primary-card">' +
            '<h4>おすすめ主提案：' + escapeHtml(route.primary.title) + '</h4>' +
            '<p>' + escapeHtml(route.primary.desc) + '</p>' +
            '<a class="btn btn-primary" href="' + escapeHtml(route.primary.url) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(route.primary.ctaLabel) + ' →</a>' +
          '</div>' +
          '<div class="route-secondary-grid">' + secHtml + '</div>' +
          '<div class="route-catalog-wrap">' +
            '<p class="route-note">すべて非対面テキスト完結・事前見積相談に対応しています。最新の料金・納期・納品仕様は各サービスページをご確認ください。</p>' +
            catalogHtml +
          '</div>' +
        '</section>';
    }

    function renderResult() {
      var res = Calc.computeRoi(state.answers, config && config.modelParams);
      state.lastResult = res;

      var resultSection = byId("resultSection");
      if (resultSection) resultSection.classList.remove("hidden");
    if (window.SimTelemetry && typeof window.SimTelemetry.track === "function") { window.SimTelemetry.track("sim_result_view", { tool_id: "tool8-b2b-ai-roi" }); }

      var std = res.scenarios.standard;
      var cons = res.scenarios.conservative;
      var opt = res.scenarios.optimistic;
      var cur = res.current;
      var inv = res.investment;

      var routeBadge = byId("resultRouteBadge");
      if (routeBadge) {
        routeBadge.textContent = "導入優先度 RANK " + res.grade + " ｜ " + res.labels.categoryShort;
      }

      var resultHeading = byId("resultHeading");
      if (resultHeading) {
        resultHeading.textContent = "年間 約" + formatNumber(std.annualSavedMan) + "万円・" + formatNumber(std.annualSavedHours) + "時間 の削減が見込めます（標準シナリオ）";
      }

      var resultSummaryText = byId("resultSummaryText");
      if (resultSummaryText) {
        resultSummaryText.textContent = res.gradeLabel + "。現状の年間対象人件費 " + formatNumber(cur.annualCostMan) + "万円に対し、初期投資目安 " + inv.initialMinMan + "〜" + inv.initialMaxMan + "万円で約" + std.paybackMonths + "ヶ月での投資回収が見込まれます。";
      }

      var heroPaybackVal = byId("heroPaybackVal");
      if (heroPaybackVal) heroPaybackVal.textContent = "約" + std.paybackMonths + "ヶ月";
      var heroRoiSub = byId("heroRoiSub");
      if (heroRoiSub) heroRoiSub.textContent = "初年度ROI " + formatNumber(std.firstYearRoiPct) + "%";

      var kpiCurrentCost = byId("kpiCurrentCost");
      if (kpiCurrentCost) kpiCurrentCost.textContent = formatNumber(cur.annualCostMan) + "万円";
      var kpiCurrentHours = byId("kpiCurrentHours");
      if (kpiCurrentHours) kpiCurrentHours.textContent = "月" + formatNumber(cur.monthlyHours) + "h ／ 年間" + formatNumber(cur.annualHours) + "h";

      var kpiSavedCost = byId("kpiSavedCost");
      if (kpiSavedCost) kpiSavedCost.textContent = formatNumber(std.annualSavedMan) + "万円";
      var kpiSavedHours = byId("kpiSavedHours");
      if (kpiSavedHours) kpiSavedHours.textContent = "年間" + formatNumber(std.annualSavedHours) + "h削減（削減率" + std.ratePct + "%）";

      var kpiInvestRange = byId("kpiInvestRange");
      if (kpiInvestRange) kpiInvestRange.textContent = inv.initialMinMan + "〜" + inv.initialMaxMan + "万円";
      var kpiMonthlyOps = byId("kpiMonthlyOps");
      if (kpiMonthlyOps) {
        kpiMonthlyOps.textContent = "試算基準" + inv.initialBaseMan + "万円 ／ 月額運用" + (inv.monthlyOpsYen === 0 ? "0円（買い切り目安）" : inv.monthlyOpsMan + "万円");
      }

      var kpiNetBenefit = byId("kpiNetBenefit");
      if (kpiNetBenefit) kpiNetBenefit.textContent = (std.firstYearNetBenefitMan >= 0 ? "+" : "") + formatNumber(std.firstYearNetBenefitMan) + "万円";
      var kpiRoiRate = byId("kpiRoiRate");
      if (kpiRoiRate) kpiRoiRate.textContent = "初年度ROI " + formatNumber(std.firstYearRoiPct) + "%（回収" + std.paybackMonths + "ヶ月）";

      // 条件チップ
      var condList = byId("conditionsList");
      if (condList) {
        var chips = [
          "業務：" + res.labels.categoryShort,
          "人数：" + res.labels.headcountLabel,
          "月間工数：" + res.input.monthlyHoursPerPerson + "h/人",
          "単価：" + formatNumber(res.input.hourlyRate) + "円/h",
          "現状：" + res.labels.maturityLabel,
          "導入：" + res.labels.approachLabel
        ];
        condList.innerHTML = chips.map(function (c) {
          return '<span class="cond-chip">' + escapeHtml(c) + '</span>';
        }).join("");
      }

      // 3シナリオカード
      var scenarioGrid = byId("scenarioGrid");
      if (scenarioGrid) {
        var list = [cons, std, opt];
        scenarioGrid.innerHTML = list.map(function (sc) {
          var isStd = sc.key === "standard";
          return (
            '<div class="scenario-card' + (isStd ? ' featured' : '') + '">' +
              '<span class="scenario-tag">' + escapeHtml(sc.label) + (isStd ? '（稟議基準）' : '') + '</span>' +
              '<div class="scenario-main num">年間 ' + formatNumber(sc.annualSavedMan) + '万円削減</div>' +
              '<ul class="scenario-metrics num">' +
                '<li>削減率：<strong>' + sc.ratePct + '%</strong>（年間 ' + formatNumber(sc.annualSavedHours) + '時間）</li>' +
                '<li>月額換算削減：約 ' + formatNumber(sc.monthlySavedMan) + '万円 / 月</li>' +
                '<li>投資回収目安：約 <strong>' + sc.paybackMonths + 'ヶ月</strong></li>' +
                '<li>初年度純効果：' + (sc.firstYearNetBenefitMan >= 0 ? '+' : '') + formatNumber(sc.firstYearNetBenefitMan) + '万円（ROI ' + formatNumber(sc.firstYearRoiPct) + '%）</li>' +
              '</ul>' +
            '</div>'
          );
        }).join("");
      }

      // SVG 1: Before / After 比較バー
      var beforeAfterHolder = byId("beforeAfterSvgHolder");
      if (beforeAfterHolder) {
        beforeAfterHolder.innerHTML = buildBeforeAfterSvg(res);
      }
      var beforeAfterNote = byId("beforeAfterNote");
      if (beforeAfterNote) {
        beforeAfterNote.textContent = "現状年間 " + formatNumber(cur.annualHours) + "時間（" + formatNumber(cur.annualCostMan) + "万円）が、標準シナリオでは年間 " + formatNumber(std.afterAnnualHours) + "時間（" + formatNumber(std.afterAnnualCostMan) + "万円）へ圧縮される試算です。";
      }

      // SVG 2: 12ヶ月累積ブレイクイーブン曲線
      var breakevenHolder = byId("breakevenSvgHolder");
      if (breakevenHolder) {
        breakevenHolder.innerHTML = buildBreakevenSvg(res);
      }
      var breakevenNote = byId("breakevenNote");
      if (breakevenNote) {
        breakevenNote.textContent = "初期投資 " + inv.initialBaseMan + "万円＋月額運用費の累積ラインを、標準シナリオでは約" + std.paybackMonths + "ヶ月目で上回る推移です。";
      }

      // 3段階導入ロードマップ
      var roadmapGrid = byId("roadmapGrid");
      if (roadmapGrid) {
        roadmapGrid.innerHTML = res.roadmap.map(function (st) {
          return (
            '<div class="roadmap-card">' +
              '<span class="roadmap-phase">' + escapeHtml(st.phase) + '</span>' +
              '<h4>' + escapeHtml(st.title) + '</h4>' +
              '<p>' + escapeHtml(st.detail) + '</p>' +
              '<div class="roadmap-deliverable">主な成果物：' + escapeHtml(st.deliverable) + '</div>' +
            '</div>'
          );
        }).join("");
      }

      // 稟議メモテキスト
      var memoText = Calc.formatRingiMemo(res, config && config.disclaimers && config.disclaimers.result);
      var memoArea = byId("ringiMemoArea");
      if (memoArea) {
        memoArea.value = memoText;
      }

      // Canvas 1200x630 PNG 生成
      var dataUrl = renderSummaryCanvas(res, isDemo);
      var dlBtn = byId("downloadPngBtn");
      var canvasPreview = byId("canvasPreview");
      if (dlBtn && dataUrl) {
        dlBtn.setAttribute("href", dataUrl);
      }
      if (canvasPreview) {
        if (dataUrl) {
          canvasPreview.innerHTML = '<img src="' + dataUrl + '" alt="社内稟議用 AI業務自動化ROIサマリーカード（1200x630 PNG）">';
        } else {
          canvasPreview.innerHTML = "";
        }
      }

      // 1ソース・2モード動的スロット描画
      renderModeDynamicSlot(res);
    }

    function copyRingiMemo() {
      var memoArea = byId("ringiMemoArea");
      var statusEl = byId("copyStatus");
      if (!memoArea) return;
      var text = memoArea.value || "";

      function done() {
        if (statusEl) statusEl.textContent = "稟議メモをコピーしました ✓";
      }

      if (global.navigator && global.navigator.clipboard && typeof global.navigator.clipboard.writeText === "function") {
        global.navigator.clipboard.writeText(text).then(done).catch(function () {
          try {
            memoArea.select();
            if (typeof doc.execCommand === "function") doc.execCommand("copy");
            done();
          } catch (e) {
            if (statusEl) statusEl.textContent = "テキスト欄を選択してコピーしてください";
          }
        });
      } else {
        try {
          if (typeof memoArea.select === "function") memoArea.select();
          if (typeof doc.execCommand === "function") doc.execCommand("copy");
          done();
        } catch (e) {
          if (statusEl) statusEl.textContent = "テキスト欄を選択してコピーしてください";
        }
      }
    }

    function bindEvents() {
      var startBtn = byId("startBtn");
      if (startBtn) {
        startBtn.addEventListener("click", function () {
          switchInputMode("step");
          var inputSec = byId("inputSection");
          if (inputSec && typeof inputSec.scrollIntoView === "function") {
            inputSec.scrollIntoView({ behavior: "smooth" });
          }
        });
      }

      var jumpBulkBtn = byId("jumpBulkBtn");
      if (jumpBulkBtn) {
        jumpBulkBtn.addEventListener("click", function () {
          switchInputMode("bulk");
          var inputSec = byId("inputSection");
          if (inputSec && typeof inputSec.scrollIntoView === "function") {
            inputSec.scrollIntoView({ behavior: "smooth" });
          }
        });
      }

      var tabStep = byId("tabStepMode");
      if (tabStep) {
        tabStep.addEventListener("click", function () { switchInputMode("step"); });
      }
      var tabBulk = byId("tabBulkMode");
      if (tabBulk) {
        tabBulk.addEventListener("click", function () { switchInputMode("bulk"); });
      }

      var backBtn = byId("backBtn");
      if (backBtn) {
        backBtn.addEventListener("click", function () {
          if (state.stepIndex > 0) {
            state.stepIndex -= 1;
            renderStepQuestion();
          }
        });
      }

      var nextBtn = byId("nextBtn");
      if (nextBtn) {
        nextBtn.addEventListener("click", function () {
          if (state.stepIndex < config.questions.length - 1) {
            state.stepIndex += 1;
            renderStepQuestion();
          } else {
            renderResult();
            var resSec = byId("resultSection");
            if (resSec && typeof resSec.scrollIntoView === "function") {
              resSec.scrollIntoView({ behavior: "smooth" });
            }
          }
        });
      }

      var bulkCalcBtn = byId("bulkCalcBtn");
      if (bulkCalcBtn) {
        bulkCalcBtn.addEventListener("click", function () {
          renderResult();
          var resSec = byId("resultSection");
          if (resSec && typeof resSec.scrollIntoView === "function") {
            resSec.scrollIntoView({ behavior: "smooth" });
          }
        });
      }

      var copyMemoBtn = byId("copyMemoBtn");
      if (copyMemoBtn) {
        copyMemoBtn.addEventListener("click", copyRingiMemo);
      }

      var retryBtn = byId("retryBtn");
      if (retryBtn) {
        retryBtn.addEventListener("click", function () {
          var inputSec = byId("inputSection");
          if (inputSec && typeof inputSec.scrollIntoView === "function") {
            inputSec.scrollIntoView({ behavior: "smooth" });
          }
        });
      }
    }

    function bootWithConfig(loadedConfig) {
      config = loadedConfig || FALLBACK_CLEAN_CONFIG;
      if (config.defaults) {
        state.answers = Object.assign({}, state.answers, config.defaults);
      }
      applyDemoModeDomCleanup();
      bindEvents();
      renderStepQuestion();
      renderBulkForm();
      (function () {
        var _p = new URLSearchParams(window.location.search || "");
        var _isDemo = window.APP_FORCE_DEMO === true || _p.get("mode") === "demo";
        if (!_isDemo) return;
        try { renderResult(); } catch (_e) {}
        var _res = document.getElementById("resultSection");
        if (_res && !_res.querySelector('[data-testid="demo-config-preview"]')) {
          var _raw = config || {};
          var _safe = {
            toolId: "tool8-b2b-ai-roi",
            mode: "demo_clean_isolated",
            schemaVersion: _raw.schemaVersion || "1.0.0",
            title: (_raw.meta && _raw.meta.title) || _raw.title || "tool8-b2b-ai-roi",
            externalLinksDisabled: true
          };
          var _box = document.createElement("div");
          _box.setAttribute("data-testid", "demo-config-preview");
          _box.style.cssText = "margin-top:16px;padding:14px 16px;border-radius:12px;background:#0f172a;color:#e2e8f0;overflow-x:auto;font-size:12px;";
          _box.innerHTML = "<strong style='display:block;margin-bottom:6px;color:#93c5fd;'>config.json 分離設定プレビュー（B2B導入・カスタマイズ実演用／外部URL除外済）</strong><pre style='margin:0;white-space:pre-wrap;word-break:break-word;'></pre>";
          _box.querySelector("pre").textContent = JSON.stringify(_safe, null, 2);
          _res.appendChild(_box);
        }
      })();

      global.__B2B_ROI_APP__ = {
        isDemo: isDemo,
        getState: function () { return state; },
        setAnswers: function (patch) {
          state.answers = Object.assign({}, state.answers, patch || {});
          renderStepQuestion();
          renderBulkForm();
        },
        runSimulation: function () {
          renderResult();
          return state.lastResult;
        },
        renderSummaryCanvas: function () {
          return renderSummaryCanvas(state.lastResult || Calc.computeRoi(state.answers, config.modelParams), isDemo);
        }
      };
    }

    function init() {
      if (global.__INLINE_CONFIG__) {
        bootWithConfig(global.__INLINE_CONFIG__);
        return;
      }
      if (typeof global.fetch === "function") {
        global.fetch("./config.json")
          .then(function (res) {
            if (!res.ok) throw new Error("config load failed");
            return res.json();
          })
          .then(function (json) {
            bootWithConfig(json);
          })
          .catch(function () {
            bootWithConfig(FALLBACK_CLEAN_CONFIG);
          });
      } else {
        bootWithConfig(FALLBACK_CLEAN_CONFIG);
      }
    }

    if (doc.readyState === "loading") {
      doc.addEventListener("DOMContentLoaded", init);
    } else {
      init();
    }
  }

  createApp();
})(typeof window !== "undefined" ? window : globalThis);
