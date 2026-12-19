/* tool32-furusato-iryouhi-refund/app.js
 * 1画面完結・リアルタイム判定HUD＆SVG比較グラフ・?mode=demo/?mode=embed完全対応
 */
(function () {
  "use strict";

  var state = {
    salaryMan: 600,
    familyType: "single_dual",
    furusatoMan: 6,
    muniCount: "under5",
    medicalMan: 15,
    extraFiling: "none",
    mode: "live"
  };

  function yen(n) {
    return "¥" + Math.round(Number(n) || 0).toLocaleString("ja-JP");
  }

  function manText(n) {
    var v = (Number(n) || 0) / 10000;
    return (Math.round(v * 10) / 10).toLocaleString("ja-JP") + "万円";
  }

  function detectMode() {
    try {
      var q = (new URLSearchParams(window.location.search).get("mode") || "").toLowerCase();
      if (q === "demo") return "demo";
      if (q === "embed") return "embed";
    } catch (e) {}
    return "live";
  }

  function applyModeIsolation() {
    if (state.mode === "demo") {
      document.body.classList.add("mode-demo");
    } else if (state.mode === "embed") {
      document.body.classList.add("mode-embed");
    }
    if (state.mode === "demo" || state.mode === "embed") {
      document.querySelectorAll('.live-only, [data-live-only="true"]').forEach(function (el) {
        if (el.parentNode) el.parentNode.removeChild(el);
      });
      var badge = document.getElementById("headerModeBadge");
      if (badge) {
        badge.textContent = state.mode === "demo" ? "クリーン技術デモモード（外部誘導なし）" : "埋め込みウィジェットモード";
      }
      var banner = document.getElementById("demoNoticeBanner");
      if (banner) banner.classList.remove("hidden");
    }
  }

  function updateRangeTrack(el) {
    if (!el) return;
    var min = Number(el.min || 0);
    var max = Number(el.max || 100);
    var val = Number(el.value || 0);
    var pct = max > min ? Math.max(0, Math.min(100, ((val - min) / (max - min)) * 100)) : 0;
    el.style.setProperty("--pct", pct.toFixed(1) + "%");
  }

  function renderComparisonSvg(res) {
    var holder = document.getElementById("compareSvgHolder");
    if (!holder) return;
    var maxVal = Math.max(res.filingTotalBenefitYen, res.onestopBenefitYen, res.furusatoLimitYen, 10000);
    var w1 = Math.max(6, Math.round((res.onestopBenefitYen / maxVal) * 260));
    var w2 = Math.max(6, Math.round((res.filingTotalBenefitYen / maxVal) * 260));
    var wF = Math.max(0, Math.round((res.effectiveFurusatoBenefitYen / maxVal) * 260));
    var wM = Math.max(0, Math.round((res.medicalTotalBenefitYen / maxVal) * 260));

    holder.innerHTML =
      '<svg viewBox="0 0 520 148" width="100%" style="height:auto;display:block;" role="img" aria-label="ワンストップ特例のみと確定申告の税軽減額比較グラフ">' +
        '<rect x="0" y="0" width="520" height="148" rx="14" fill="#0f172a"/>' +
        '<text x="18" y="28" fill="#f5df9c" font-size="12" font-weight="700">方式別：合計税軽減目安（所得税還付＋住民税減額）</text>' +
        '<text x="18" y="58" fill="#cbd5e1" font-size="12" font-weight="600">ワンストップのみ</text>' +
        '<rect x="148" y="44" width="260" height="22" rx="6" fill="rgba(255,255,255,0.08)"/>' +
        '<rect x="148" y="44" width="' + w1 + '" height="22" rx="6" fill="#64748b"/>' +
        '<text x="418" y="60" fill="#e2e8f0" font-size="12.5" font-weight="800">' + yen(res.onestopBenefitYen) + '</text>' +
        '<text x="18" y="102" fill="#f8fafc" font-size="12" font-weight="700">確定申告（併用）</text>' +
        '<rect x="148" y="88" width="260" height="22" rx="6" fill="rgba(255,255,255,0.08)"/>' +
        '<rect x="148" y="88" width="' + wF + '" height="22" rx="6" fill="#14b8a6"/>' +
        (wM > 0 ? '<rect x="' + (148 + wF) + '" y="88" width="' + Math.min(260 - wF, wM) + '" height="22" rx="4" fill="#d4af37"/>' : '') +
        '<text x="418" y="104" fill="#f5df9c" font-size="13" font-weight="900">' + yen(res.filingTotalBenefitYen) + '</text>' +
        '<circle cx="24" cy="130" r="5" fill="#14b8a6"/><text x="34" y="134" fill="#94a3b8" font-size="11">ふるさと納税軽減 ' + yen(res.effectiveFurusatoBenefitYen) + '</text>' +
        '<circle cx="235" cy="130" r="5" fill="#d4af37"/><text x="245" y="134" fill="#94a3b8" font-size="11">医療費控除軽減 ' + yen(res.medicalTotalBenefitYen) + '</text>' +
      '</svg>';
  }

  function render() {
    var res = window.Tool32Calc.calculate(state);

    // Sync slider readouts
    var elSalVal = document.getElementById("salaryValText");
    var elFurVal = document.getElementById("furusatoValText");
    var elMedVal = document.getElementById("medicalValText");
    if (elSalVal) elSalVal.textContent = state.salaryMan + "万円";
    if (elFurVal) elFurVal.textContent = state.furusatoMan + "万円";
    if (elMedVal) elMedVal.textContent = state.medicalMan + "万円";

    // LIVE HUD
    var hudVal = document.getElementById("imHudVal");
    var hudSub = document.getElementById("imHudSub");
    var hud = document.getElementById("imLiveHud");
    var nextHudVal = res.filingRequired
      ? ("確定申告で " + yen(res.filingTotalBenefitYen))
      : ("残り枠 " + yen(res.remainingLimitYen));
    if (hudVal && hudVal.textContent !== nextHudVal) {
      hudVal.textContent = nextHudVal;
      if (hud) {
        hud.classList.add("im-pulse");
        setTimeout(function () { hud.classList.remove("im-pulse"); }, 380);
      }
    }
    if (hudSub) {
      hudSub.textContent = res.filingRequired
        ? ("ワンストップ無効化警告｜医療費軽減 " + yen(res.medicalTotalBenefitYen))
        : ("ワンストップOK｜控除上限目安 " + yen(res.furusatoLimitYen));
    }

    // Result Hero
    var badge = document.getElementById("verdictBadge");
    if (badge) {
      badge.textContent = res.verdictBadge;
      badge.className = "verdict-pill " + (res.filingRequired ? "warn" : "ok");
    }
    var head = document.getElementById("verdictHeadline");
    if (head) head.textContent = res.verdictHeadline;

    // KPI Cards
    var kpiLimit = document.getElementById("kpiLimit");
    var kpiLimitSub = document.getElementById("kpiLimitSub");
    if (kpiLimit) kpiLimit.textContent = yen(res.furusatoLimitYen);
    if (kpiLimitSub) {
      kpiLimitSub.textContent = res.overLimitYen > 0
        ? ("上限超過目安: +" + yen(res.overLimitYen) + "（自己負担増に注意）")
        : ("年末残りかけこみ枠: あと " + yen(res.remainingLimitYen));
    }

    var kpiMed = document.getElementById("kpiMedicalBenefit");
    var kpiMedSub = document.getElementById("kpiMedicalSub");
    if (kpiMed) kpiMed.textContent = yen(res.medicalTotalBenefitYen);
    if (kpiMedSub) {
      kpiMedSub.textContent = res.medicalDeductionYen > 0
        ? ("所得税還付 " + yen(res.medicalIncomeTaxRefundYen) + " ＋ 住民税減額 " + yen(res.medicalResidentTaxCutYen))
        : ("医療費控除の足切り（" + yen(res.medicalThresholdYen) + "）未満");
    }

    var kpiTotal = document.getElementById("kpiTotalBenefit");
    var kpiTotalSub = document.getElementById("kpiTotalSub");
    if (kpiTotal) kpiTotal.textContent = yen(res.filingTotalBenefitYen);
    if (kpiTotalSub) {
      kpiTotalSub.textContent = "限界所得税率目安 " + res.taxRatePct + "%（復興込" + res.effIncomeTaxRatePct + "%）＋住民税10%";
    }

    // Invalid reasons list
    var warnBox = document.getElementById("invalidAlertBox");
    var warnList = document.getElementById("invalidReasonList");
    if (warnBox && warnList) {
      if (res.filingRequired) {
        warnBox.classList.remove("hidden");
        warnList.innerHTML = res.invalidReasons.map(function (r) {
          return "<li>" + r + "</li>";
        }).join("") + "<li><strong>重要：</strong>すでにワンストップ特例申請書を出した自治体分も含め、<strong>全自治体分の寄附金受領証明書</strong>を確定申告書へまとめて再計上してください。</li>";
      } else {
        warnBox.classList.add("hidden");
        warnList.innerHTML = "";
      }
    }

    renderComparisonSvg(res);
    window.__TOOL32_LAST__ = res;
  }

  function bindChipGroup(groupId, stateKey) {
    var group = document.getElementById(groupId);
    if (!group) return;
    group.querySelectorAll("button[data-val]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state[stateKey] = btn.getAttribute("data-val");
        group.querySelectorAll("button[data-val]").forEach(function (b) {
          b.classList.toggle("active", b === btn);
          b.setAttribute("aria-pressed", b === btn ? "true" : "false");
        });
        render();
      });
    });
  }

  function init() {
    state.mode = detectMode();
    applyModeIsolation();

    var sSal = document.getElementById("salaryRange");
    var sFur = document.getElementById("furusatoRange");
    var sMed = document.getElementById("medicalRange");

    [
      [sSal, "salaryMan"],
      [sFur, "furusatoMan"],
      [sMed, "medicalMan"]
    ].forEach(function (pair) {
      var el = pair[0];
      var key = pair[1];
      if (!el) return;
      el.value = String(state[key]);
      updateRangeTrack(el);
      el.addEventListener("input", function () {
        state[key] = Number(el.value);
        updateRangeTrack(el);
        render();
      });
    });

    document.querySelectorAll("button[data-preset-salary]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var v = Number(btn.getAttribute("data-preset-salary"));
        state.salaryMan = v;
        if (sSal) {
          sSal.value = String(v);
          updateRangeTrack(sSal);
        }
        render();
      });
    });

    bindChipGroup("familyChips", "familyType");
    bindChipGroup("muniChips", "muniCount");
    bindChipGroup("extraChips", "extraFiling");

    var copyBtn = document.getElementById("btnCopySummary");
    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        var res = window.__TOOL32_LAST__ || window.Tool32Calc.calculate(state);
        var txt = [
          "【ふるさと納税×医療費控除 30秒損得試算メモ】",
          "・年収目安: " + state.salaryMan + "万円（" + res.input.familyLabel + "）",
          "・ふるさと納税 控除上限目安: " + yen(res.furusatoLimitYen) + "（残り枠目安: " + yen(res.remainingLimitYen) + "）",
          "・医療費控除による軽減目安: " + yen(res.medicalTotalBenefitYen),
          "・判定: " + res.verdictBadge,
          "・合計税軽減目安（確定申告併用時）: " + yen(res.filingTotalBenefitYen),
          "※一般公開税率に基づく参考概算（個別税務相談非該当）"
        ].join("\n");
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(txt).then(function () {
            copyBtn.textContent = "コピーしました ✓";
            setTimeout(function () { copyBtn.textContent = "試算メモをコピー"; }, 1800);
          }).catch(function () {});
        }
      });
    }

    render();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
