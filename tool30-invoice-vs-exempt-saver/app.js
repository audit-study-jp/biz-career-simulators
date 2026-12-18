(function () {
  "use strict";

  var Calc = window.Tool30InvoiceCalc;
  if (!Calc) return;

  var params = new URLSearchParams(window.location.search || "");
  var mode = (params.get("mode") || "").toLowerCase();
  var isDemo = mode === "demo";
  var isEmbed = mode === "embed";
  var isCleanMode = isDemo || isEmbed;

  var el = {
    topNav: document.getElementById("topNav"),
    portalBackLink: document.getElementById("portalBackLink"),
    demoBanner: document.getElementById("demoBanner"),
    salesSelect: document.getElementById("salesSelect"),
    expenseSelect: document.getElementById("expenseSelect"),
    industrySelect: document.getElementById("industrySelect"),
    discountSelect: document.getElementById("discountSelect"),
    calcBtn: document.getElementById("calcBtn"),
    resBadge: document.getElementById("resBadge"),
    resTitle: document.getElementById("resTitle"),
    resSummary: document.getElementById("resSummary"),
    kpiBestTax: document.getElementById("kpiBestTax"),
    kpiBestMethod: document.getElementById("kpiBestMethod"),
    kpiRegVsExempt: document.getElementById("kpiRegVsExempt"),
    kpiDiscountLoss: document.getElementById("kpiDiscountLoss"),
    kpiTwoVsKanni: document.getElementById("kpiTwoVsKanni"),
    kpiPostSpecial: document.getElementById("kpiPostSpecial"),
    kpiBreakeven: document.getElementById("kpiBreakeven"),
    miniCtaBar: document.getElementById("miniCtaBar"),
    compareTableBody: document.getElementById("compareTableBody"),
    netChartWrap: document.getElementById("netChartWrap"),
    burdenChartWrap: document.getElementById("burdenChartWrap"),
    nextStepsList: document.getElementById("nextStepsList"),
    rationaleList: document.getElementById("rationaleList"),
    ctaSection: document.getElementById("ctaSection"),
    ctaBadge: document.getElementById("ctaBadge"),
    ctaHeading: document.getElementById("ctaHeading"),
    ctaBody: document.getElementById("ctaBody"),
    ctaActions: document.getElementById("ctaActions"),
    ctaNote: document.getElementById("ctaNote"),
    footerLinks: document.getElementById("footerLinks"),
    siteFooter: document.getElementById("siteFooter")
  };

  function applyCleanMode() {
    if (!isCleanMode) return;

    if (el.demoBanner) {
      el.demoBanner.classList.add("is-visible");
      if (isEmbed) {
        el.demoBanner.textContent = "埋め込み表示モード（外部リンク・PR導線を非表示化しています）";
      }
    }
    if (el.portalBackLink) el.portalBackLink.remove();
    if (el.miniCtaBar) el.miniCtaBar.remove();
    if (el.footerLinks) el.footerLinks.remove();
    if (isEmbed && el.siteFooter) el.siteFooter.classList.add("is-hidden");

    if (el.ctaSection) {
      if (isEmbed) {
        el.ctaSection.remove();
      } else {
        if (el.ctaBadge) el.ctaBadge.textContent = "デモモード表示中（社内共有・提案用クリーン画面）";
        if (el.ctaHeading) el.ctaHeading.textContent = "インボイス対応・会計ソフト＆税務整理ガイド（デモ枠）";
        if (el.ctaBody) {
          el.ctaBody.textContent = "※デモモード：通常公開版では、試算結果に合わせてクラウド会計ソフトのインボイス対応比較・FP家計見直しガイド・税理士比較ガイドをご案内します。";
        }
        if (el.ctaActions) {
          el.ctaActions.innerHTML = "";
          var btn = document.createElement("button");
          btn.type = "button";
          btn.className = "btn btn-disabled";
          btn.disabled = true;
          btn.textContent = "インボイス対応・会計ソフトガイドを見る（デモボタン）";
          el.ctaActions.appendChild(btn);
        }
        if (el.ctaNote) el.ctaNote.remove();
      }
    }

    // 念のため残存する外部リンクDOMを完全隔離
    var extLinks = document.querySelectorAll('a[href^="http://"], a[href^="https://"]');
    for (var i = 0; i < extLinks.length; i++) {
      extLinks[i].remove();
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderBarSvg(items, maxVal, unitSuffix, valueFormatter) {
    var width = 420;
    var height = 210;
    var padLeft = 112;
    var padRight = 76;
    var padTop = 18;
    var rowGap = 44;
    var barH = 26;
    var maxBarW = width - padLeft - padRight;
    var safeMax = Math.max(maxVal, 1);

    var svg = [
      '<svg viewBox="0 0 ' + width + " " + height + '" role="img" aria-label="比較グラフ">'
    ];
    for (var i = 0; i < items.length; i++) {
      var item = items[i];
      var y = padTop + i * rowGap;
      var ratio = Math.max(0, Math.min(1, item.value / safeMax));
      var barW = Math.max(4, Math.round(maxBarW * ratio));
      svg.push(
        '<text x="' + (padLeft - 8) + '" y="' + (y + 17) + '" text-anchor="end" font-size="12" font-weight="700" fill="#1e293b">' +
          escapeHtml(item.label) +
        "</text>"
      );
      svg.push(
        '<rect x="' + padLeft + '" y="' + y + '" width="' + maxBarW + '" height="' + barH + '" rx="6" fill="#e2e8f0" />'
      );
      svg.push(
        '<rect x="' + padLeft + '" y="' + y + '" width="' + barW + '" height="' + barH + '" rx="6" fill="' + item.color + '" />'
      );
      svg.push(
        '<text x="' + (padLeft + barW + 6) + '" y="' + (y + 17) + '" font-size="12" font-weight="800" fill="#0f172a">' +
          escapeHtml(valueFormatter(item.value) + unitSuffix) +
        "</text>"
      );
    }
    svg.push("</svg>");
    return svg.join("");
  }

  function renderResult(res) {
    el.resBadge.textContent = res.verdictBadge;
    el.resTitle.textContent = res.verdictTitle;
    el.resSummary.textContent = res.verdictSummary;

    el.kpiBestTax.textContent = Calc.formatMan(res.bestRegistered.tax);
    el.kpiBestMethod.textContent = "最適方式：" + res.bestRegistered.name;

    el.kpiRegVsExempt.textContent = Calc.formatSignedMan(res.regVsExemptDiff);
    el.kpiDiscountLoss.textContent =
      "値引き影響 " + Calc.formatMan(res.discountLossYen) + "（" + res.input.discountRiskPct + "%）";

    if (res.twoWariVsKanniWinner === "twoWari") {
      el.kpiTwoVsKanni.textContent = "2割特例 有利";
    } else if (res.twoWariVsKanniWinner === "kanni") {
      el.kpiTwoVsKanni.textContent = "簡易課税 有利";
    } else {
      el.kpiTwoVsKanni.textContent = "同額（2割手軽）";
    }
    el.kpiPostSpecial.textContent =
      "終了後目安：" + res.postSpecialBest.name + " " + Calc.formatMan(res.postSpecialBest.tax);

    el.kpiBreakeven.textContent = res.breakevenDiscountPct.toFixed(1) + "%";

    // 4パターン比較表
    var rows = [
      {
        label: "免税維持（値引き" + res.input.discountRiskPct + "%想定）",
        tax: 0,
        disc: res.discountLossYen,
        net: res.netExempt,
        best: res.regVsExemptDiff < 0
      },
      {
        label: "インボイス登録：2割特例",
        tax: res.taxTwoWari,
        disc: 0,
        net: res.netTwoWari,
        best: res.regVsExemptDiff >= 0 && res.bestRegistered.key === "twoWari"
      },
      {
        label: "インボイス登録：簡易課税（" + res.input.deemedPct + "%）",
        tax: res.taxKanni,
        disc: 0,
        net: res.netKanni,
        best: res.regVsExemptDiff >= 0 && res.bestRegistered.key === "kanni"
      },
      {
        label: "インボイス登録：原則課税（概算）",
        tax: res.taxGensoku,
        disc: 0,
        net: res.netGensoku,
        best: res.regVsExemptDiff >= 0 && res.bestRegistered.key === "gensoku"
      }
    ];

    el.compareTableBody.innerHTML = rows
      .map(function (r) {
        return (
          '<tr class="' + (r.best ? "is-best" : "") + '">' +
          "<td>" + escapeHtml(r.label) + (r.best ? " ★" : "") + "</td>" +
          "<td>" + escapeHtml(Calc.formatYen(r.tax)) + "</td>" +
          "<td>" + escapeHtml(Calc.formatYen(r.disc)) + "</td>" +
          "<td><strong>" + escapeHtml(Calc.formatYen(r.net)) + "</strong></td>" +
          "</tr>"
        );
      })
      .join("");

    // SVG1: 4パターン年間手元残高
    var netMax = Math.max(res.netExempt, res.netTwoWari, res.netKanni, res.netGensoku, 10000);
    el.netChartWrap.innerHTML = renderBarSvg(
      [
        { label: "免税維持", value: Math.max(0, res.netExempt), color: "#64748b" },
        { label: "2割特例", value: Math.max(0, res.netTwoWari), color: "#0d9488" },
        { label: "簡易課税", value: Math.max(0, res.netKanni), color: "#0f3d5e" },
        { label: "原則課税", value: Math.max(0, res.netGensoku), color: "#3b82f6" }
      ],
      netMax,
      "",
      function (v) {
        return Calc.formatMan(v);
      }
    );

    // SVG2: 年間負担比較（消費税納付額 vs 免税値引き影響）
    var burdenMax = Math.max(res.taxTwoWari, res.taxKanni, res.taxGensoku, res.discountLossYen, 10000);
    el.burdenChartWrap.innerHTML = renderBarSvg(
      [
        { label: "2割特例 納税", value: res.taxTwoWari, color: "#0d9488" },
        { label: "簡易課税 納税", value: res.taxKanni, color: "#0f3d5e" },
        { label: "原則課税 納税", value: res.taxGensoku, color: "#f59e0b" },
        { label: "免税 値引き減", value: res.discountLossYen, color: "#ef4444" }
      ],
      burdenMax,
      "",
      function (v) {
        return Calc.formatMan(v);
      }
    );

    // 準備3ステップ
    el.nextStepsList.innerHTML = res.steps
      .map(function (s) {
        return "<li>" + escapeHtml(s) + "</li>";
      })
      .join("");

    // 算出根拠
    el.rationaleList.innerHTML = res.rationale
      .map(function (r) {
        return "<li>" + escapeHtml(r) + "</li>";
      })
      .join("");

    // テレメトリ計測（CRO統一：SimTelemetry.track("sim_result_view")）
    if (!isCleanMode && window.SimTelemetry && typeof window.SimTelemetry.track === "function") {
      try {
        window.SimTelemetry.track("sim_result_view", {
          toolId: "invoice_vs_exempt_saver_30s",
          salesMan: res.input.salesMan,
          expenseRatePct: res.input.expenseRatePct,
          industryType: res.input.industryType,
          discountRiskPct: res.input.discountRiskPct,
          bestMethod: res.bestRegistered.key,
          recommendCta: res.recommendCta
        });
      } catch (e) {
        // 計測失敗時もUI表示は継続
      }
    }
  }

  function runCalc() {
    var result = Calc.calculate({
      salesMan: Number(el.salesSelect.value),
      expenseRatePct: Number(el.expenseSelect.value),
      industryType: el.industrySelect.value,
      discountRiskPct: Number(el.discountSelect.value)
    });
    renderResult(result);
  }

  applyCleanMode();
  el.calcBtn.addEventListener("click", runCalc);
  el.salesSelect.addEventListener("change", runCalc);
  el.expenseSelect.addEventListener("change", runCalc);
  el.industrySelect.addEventListener("change", runCalc);
  el.discountSelect.addEventListener("change", runCalc);

  runCalc();
})();
