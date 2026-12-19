/* tool31-sidejob-20man-check/app.js */
(function () {
  "use strict";

  var params = new URLSearchParams(window.location.search);
  var mode = (params.get("mode") || "live").toLowerCase();
  var isDemo = mode === "demo";
  var isEmbed = mode === "embed";
  var isCleanMode = isDemo || isEmbed;

  if (isCleanMode) {
    document.body.classList.add(isDemo ? "mode-demo" : "mode-embed");
    document.querySelectorAll(".live-only, [data-live-only='true']").forEach(function (el) {
      el.style.display = "none";
      el.setAttribute("aria-hidden", "true");
    });
  }

  var els = {
    demoBanner: document.getElementById("demoBanner"),
    liveHud: document.getElementById("liveHud"),
    hudStatus: document.getElementById("hudStatus"),
    hudAmount: document.getElementById("hudAmount"),
    hudSub: document.getElementById("hudSub"),
    mainJob: document.getElementById("mainJob"),
    sideType: document.getElementById("sideType"),
    revenueRange: document.getElementById("revenueRange"),
    revenueNum: document.getElementById("revenueNum"),
    revBadge: document.getElementById("revBadge"),
    expenseRow: document.getElementById("expenseRow"),
    expenseRange: document.getElementById("expenseRange"),
    expenseNum: document.getElementById("expenseNum"),
    expBadge: document.getElementById("expBadge"),
    otherFiling: document.getElementById("otherFiling"),
    residentTaxPref: document.getElementById("residentTaxPref"),
    btnReset: document.getElementById("btnReset"),
    btnCopyMemo: document.getElementById("btnCopyMemo"),
    copyStatus: document.getElementById("copyStatus"),
    resultShell: document.getElementById("resultShell"),
    resBadge: document.getElementById("resBadge"),
    resHeadline: document.getElementById("resHeadline"),
    resSummary: document.getElementById("resSummary"),
    kpiIncome: document.getElementById("kpiIncome"),
    kpiWallDiff: document.getElementById("kpiWallDiff"),
    kpiEstTax: document.getElementById("kpiEstTax"),
    gaugeFill: document.getElementById("gaugeFill"),
    gaugePctLabel: document.getElementById("gaugePctLabel"),
    privacyBox: document.getElementById("privacyBox"),
    privacyTitle: document.getElementById("privacyTitle"),
    privacyDetail: document.getElementById("privacyDetail"),
    svgBar: document.getElementById("svgBar"),
    checklist: document.getElementById("checklist"),
  };

  if (isDemo && els.demoBanner) {
    els.demoBanner.classList.remove("hidden");
  }

  var lastResult = null;

  function formatYen(n) {
    return "¥" + Number(n || 0).toLocaleString("ja-JP");
  }

  function updateSliderTrack(rangeEl) {
    if (!rangeEl) return;
    var min = Number(rangeEl.min || 0);
    var max = Number(rangeEl.max || 100);
    var val = Number(rangeEl.value || 0);
    var pct = max > min ? Math.max(0, Math.min(100, ((val - min) / (max - min)) * 100)) : 0;
    rangeEl.style.setProperty("--pct", pct.toFixed(1) + "%");
  }

  function renderSvgBar(res) {
    var maxVal = Math.max(400000, res.revenueYen, res.sideIncomeYen, 250000);
    var w = 480;
    var barX = 110;
    var barMaxW = 326;
    var revW = Math.round((res.revenueYen / maxVal) * barMaxW);
    var expW = Math.round((res.effectiveExpenseYen / maxVal) * barMaxW);
    var incW = Math.round((res.sideIncomeYen / maxVal) * barMaxW);
    var wallX = barX + Math.round((res.wallYen / maxVal) * barMaxW);
    var incColor = res.sideIncomeYen > res.wallYen ? "#e11d48" : "#0f766e";

    var svg = ''
      + '<svg viewBox="0 0 ' + w + ' 138" width="100%" style="height:auto;" role="img" aria-label="副業売上・経費・副業所得と20万円ラインの比較グラフ">'
      + '<rect x="0" y="0" width="' + w + '" height="138" rx="12" fill="#f8fafc" stroke="#e2e8f0"/>'
      + '<line x1="' + wallX + '" y1="12" x2="' + wallX + '" y2="122" stroke="#e11d48" stroke-width="2" stroke-dasharray="4 3"/>'
      + '<text x="' + Math.min(w - 86, wallX + 5) + '" y="22" font-size="11" font-weight="800" fill="#be123c">20万円の壁</text>'
      + '<text x="14" y="48" font-size="12" font-weight="700" fill="#334155">副業売上</text>'
      + '<rect x="' + barX + '" y="35" width="' + Math.max(4, revW) + '" height="18" rx="6" fill="#94a3b8"/>'
      + '<text x="' + Math.min(w - 54, barX + revW + 6) + '" y="48" font-size="11" font-weight="700" fill="#334155">' + Math.round(res.revenueYen / 10000) + '万円</text>'
      + '<text x="14" y="79" font-size="12" font-weight="700" fill="#334155">必要経費</text>'
      + '<rect x="' + barX + '" y="66" width="' + Math.max(4, expW) + '" height="18" rx="6" fill="#cbd5e1"/>'
      + '<text x="' + Math.min(w - 54, barX + expW + 6) + '" y="79" font-size="11" font-weight="700" fill="#475569">' + Math.round(res.effectiveExpenseYen / 10000) + '万円</text>'
      + '<text x="14" y="110" font-size="12" font-weight="800" fill="#0f172a">副業所得</text>'
      + '<rect x="' + barX + '" y="97" width="' + Math.max(4, incW) + '" height="18" rx="6" fill="' + incColor + '"/>'
      + '<text x="' + Math.min(w - 54, barX + incW + 6) + '" y="110" font-size="11.5" font-weight="900" fill="' + incColor + '">' + Math.round(res.sideIncomeYen / 10000) + '万円</text>'
      + '</svg>';
    els.svgBar.innerHTML = svg;
  }

  function update() {
    var sideType = els.sideType.value;
    if (els.expenseRow) {
      els.expenseRow.style.opacity = sideType === "part_time" ? "0.45" : "1";
      els.expenseRange.disabled = sideType === "part_time";
      els.expenseNum.disabled = sideType === "part_time";
    }
    updateSliderTrack(els.revenueRange);
    updateSliderTrack(els.expenseRange);
    if (els.revBadge) els.revBadge.textContent = els.revenueNum.value + "万円";
    if (els.expBadge) els.expBadge.textContent = (sideType === "part_time" ? "0" : els.expenseNum.value) + "万円";

    var res = window.Tool31Calc.evaluate({
      mainJob: els.mainJob.value,
      sideType: sideType,
      revenueMan: els.revenueNum.value,
      expenseMan: els.expenseNum.value,
      otherFiling: els.otherFiling.value,
      residentTaxPref: els.residentTaxPref.value,
    });
    lastResult = res;

    // スティッキーHUD更新
    if (els.liveHud) {
      els.liveHud.className = "live-hud tone-" + res.tone;
      els.hudStatus.textContent = res.badge;
      els.hudAmount.textContent = formatYen(res.sideIncomeYen);
      els.hudSub.textContent = res.diffFromWallYen > 0
        ? ("20万ライン +" + Math.round(res.diffFromWallYen / 10000) + "万円超過")
        : ("20万ラインまであと" + Math.round(Math.abs(res.diffFromWallYen) / 10000) + "万円");
    }

    if (els.resultShell) els.resultShell.className = "result-shell tone-" + res.tone;
    els.resBadge.textContent = res.badge;
    els.resBadge.className = "result-badge tone-" + res.tone;
    els.resHeadline.textContent = res.headline;
    els.resSummary.textContent = res.summary;

    els.kpiIncome.textContent = formatYen(res.sideIncomeYen);
    if (res.diffFromWallYen > 0) {
      els.kpiWallDiff.textContent = "+" + formatYen(res.diffFromWallYen) + " 超過";
      els.kpiWallDiff.style.color = "#be123c";
    } else {
      els.kpiWallDiff.textContent = "あと " + formatYen(Math.abs(res.diffFromWallYen));
      els.kpiWallDiff.style.color = "#0f766e";
    }
    els.kpiEstTax.textContent = formatYen(res.estTotalTaxYen) + " / 年目安";

    // 20万円ゲージアニメーション
    var pctRaw = Math.round((res.sideIncomeYen / res.wallYen) * 100);
    var barWidth = Math.min(100, Math.max(2, pctRaw));
    if (els.gaugeFill) {
      els.gaugeFill.style.width = barWidth + "%";
      els.gaugeFill.classList.toggle("over", res.sideIncomeYen > res.wallYen);
    }
    if (els.gaugePctLabel) {
      els.gaugePctLabel.textContent = pctRaw + "%（20万円基準）";
    }

    els.privacyBox.className = "privacy-box level-" + res.privacyLevel;
    els.privacyTitle.textContent = res.privacyTitle;
    els.privacyDetail.textContent = res.privacyDetail;

    renderSvgBar(res);

    els.checklist.textContent = "";
    res.checklist.forEach(function (item) {
      var li = document.createElement("li");
      li.textContent = item;
      els.checklist.appendChild(li);
    });
  }

  // タクタイル・セグメントボタン制御
  document.querySelectorAll("[data-seg-target]").forEach(function (group) {
    var targetId = group.getAttribute("data-seg-target");
    var hiddenEl = document.getElementById(targetId);
    group.querySelectorAll(".seg-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        group.querySelectorAll(".seg-btn").forEach(function (b) {
          b.classList.remove("active");
          b.setAttribute("aria-pressed", "false");
        });
        btn.classList.add("active");
        btn.setAttribute("aria-pressed", "true");
        if (hiddenEl) hiddenEl.value = btn.getAttribute("data-val") || "";
        update();
      });
    });
  });

  // プリセットチップ制御
  document.querySelectorAll("[data-preset-target]").forEach(function (wrap) {
    var kind = wrap.getAttribute("data-preset-target");
    wrap.querySelectorAll(".preset-chip").forEach(function (chip) {
      chip.addEventListener("click", function () {
        var v = chip.getAttribute("data-val") || "0";
        if (kind === "revenue") {
          els.revenueRange.value = v;
          els.revenueNum.value = v;
        } else if (kind === "expense" && !els.expenseNum.disabled) {
          els.expenseRange.value = v;
          els.expenseNum.value = v;
        }
        update();
      });
    });
  });

  function syncPair(rangeEl, numEl) {
    rangeEl.addEventListener("input", function () {
      numEl.value = rangeEl.value;
      update();
    });
    numEl.addEventListener("input", function () {
      var v = Math.max(Number(rangeEl.min), Math.min(Number(rangeEl.max), Number(numEl.value) || 0));
      rangeEl.value = String(v);
      update();
    });
  }

  syncPair(els.revenueRange, els.revenueNum);
  syncPair(els.expenseRange, els.expenseNum);

  function setSegmentValue(targetId, val) {
    var hiddenEl = document.getElementById(targetId);
    if (hiddenEl) hiddenEl.value = val;
    var grp = document.querySelector('[data-seg-target="' + targetId + '"]');
    if (!grp) return;
    grp.querySelectorAll(".seg-btn").forEach(function (b) {
      var match = b.getAttribute("data-val") === val;
      b.classList.toggle("active", match);
      b.setAttribute("aria-pressed", match ? "true" : "false");
    });
  }

  if (els.btnReset) {
    els.btnReset.addEventListener("click", function () {
      setSegmentValue("mainJob", "salaried_one");
      setSegmentValue("sideType", "misc_biz");
      setSegmentValue("otherFiling", "no");
      setSegmentValue("residentTaxPref", "self");
      els.revenueRange.value = "35";
      els.revenueNum.value = "35";
      els.expenseRange.value = "8";
      els.expenseNum.value = "8";
      if (els.copyStatus) els.copyStatus.textContent = "";
      update();
    });
  }

  if (els.btnCopyMemo) {
    els.btnCopyMemo.addEventListener("click", function () {
      if (!lastResult) return;
      var lines = [
        "【副業20万円の壁＆確定申告30秒判定メモ】",
        "判定: " + lastResult.badge,
        "副業所得目安: " + formatYen(lastResult.sideIncomeYen) + "（売上 " + formatYen(lastResult.revenueYen) + " − 経費 " + formatYen(lastResult.effectiveExpenseYen) + "）",
        "概算税額目安: " + formatYen(lastResult.estTotalTaxYen) + "（所得税目安 " + formatYen(lastResult.estIncomeTaxYen) + " ＋ 住民税目安 " + formatYen(lastResult.estResidentTaxYen) + "）",
        "住民税対策: " + lastResult.privacyTitle,
        "※一般公開基準による参考目安です。最終判断は税理士・税務署・自治体窓口へご確認ください。",
      ];
      var text = lines.join("\n");
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          els.copyStatus.textContent = "判定メモをコピーしました！";
        }).catch(function () {
          els.copyStatus.textContent = "コピーできませんでした";
        });
      } else {
        els.copyStatus.textContent = "このブラウザでは自動コピー非対応です";
      }
    });
  }

  update();
})();
