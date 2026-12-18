/* assets/js/immersive-hud.js
 * 非破壊のスティッキー・ダークグラス LIVE判定HUD ＋ スライダートラック連動スクリプト
 * 既存ツールの計算ロジック・DOMイベント・?mode=demo/?mode=embed動作を一切改変しない
 */
(function () {
  "use strict";

  function updateRangeTrack(el) {
    if (!el) return;
    var min = Number(el.min || 0);
    var max = Number(el.max || 100);
    var val = Number(el.value || 0);
    var pct = max > min ? Math.max(0, Math.min(100, ((val - min) / (max - min)) * 100)) : 0;
    el.style.setProperty("--pct", pct.toFixed(1) + "%");
  }

  function bindAllRanges() {
    document.querySelectorAll('input[type="range"]').forEach(function (r) {
      updateRangeTrack(r);
      r.addEventListener("input", function () { updateRangeTrack(r); });
      r.addEventListener("change", function () { updateRangeTrack(r); });
    });
  }

  function detectHudConfig() {
    if (document.getElementById("kpiAnnualSaving")) {
      return {
        kicker: "LIVE 節税シミュレーション",
        label: "青色65万円控除 年間節税インパクト",
        valId: "kpiAnnualSaving",
        subId: "kpiFiveYear",
        subPrefix: "5年累積目安: ",
      };
    }
    if (document.getElementById("kpiAnnualLift")) {
      return {
        kicker: "LIVE 増益シミュレーション",
        label: "直予約シフト 年間純利益増分",
        valId: "kpiAnnualLift",
        subId: "kpiThreeYear",
        subPrefix: "3年累積目安: ",
      };
    }
    if (document.getElementById("kpiCorrectionYen")) {
      return {
        kicker: "LIVE 証憑突合エンジン",
        label: "自動補正対象額（不備・重複抽出）",
        valId: "kpiCorrectionYen",
        subId: "kpiAlertRows",
        subPrefix: "要確認検知: ",
      };
    }
    if (document.getElementById("kpiBestTax")) {
      return {
        kicker: "LIVE インボイス試算",
        label: "最適方式の年間消費税目安",
        valId: "kpiBestTax",
        subId: "kpiRegVsExempt",
        subPrefix: "免税比差額: ",
      };
    }
    if (document.getElementById("kpiMonthlyYen")) {
      return {
        kicker: "LIVE AI開発ROI試算",
        label: "月間工数価値換算",
        valId: "kpiMonthlyYen",
        subId: "kpiSavedHours",
        subPrefix: "月間削減目安: ",
      };
    }
    if (document.getElementById("kpiScore")) {
      return {
        kicker: "LIVE 冬旅＆サウナ診断",
        label: "冬旅コスパ総合スコア",
        valId: "kpiScore",
        subId: "kpiStayPerPerson",
        subPrefix: "1人宿泊目安: ",
      };
    }
    if (document.getElementById("resRange")) {
      return {
        kicker: "LIVE IT市場価値診断",
        label: "想定市場価値レンジ",
        valId: "resRange",
        subId: "kpiGap",
        subPrefix: "中央値ギャップ: ",
        emptyFallback: "30秒で即時算出",
      };
    }
    if (document.getElementById("kpiNetDiff")) {
      return {
        kicker: "LIVE マイクロ法人比較",
        label: "維持費込み年間手取り差額",
        valId: "kpiNetDiff",
        subId: "kpiSocialSaving",
        subPrefix: "社保概算差: ",
        emptyFallback: "30秒で即時比較",
      };
    }
    return null;
  }

  function mountHud() {
    var cfg = detectHudConfig();
    if (!cfg) return;
    var header = document.querySelector("header.site-header") || document.querySelector("header");
    if (!header || document.getElementById("imLiveHud")) return;

    var hud = document.createElement("div");
    hud.id = "imLiveHud";
    hud.className = "im-live-hud";
    hud.setAttribute("aria-live", "polite");
    hud.innerHTML =
      '<div class="im-hud-left">' +
        '<div class="im-hud-kicker"><span class="im-hud-dot" aria-hidden="true"></span>' + cfg.kicker + '</div>' +
        '<div class="im-hud-label">' + cfg.label + '</div>' +
      '</div>' +
      '<div class="im-hud-right">' +
        '<div class="im-hud-val" id="imHudVal">-</div>' +
        '<div class="im-hud-sub" id="imHudSub">リアルタイム連動中</div>' +
      '</div>';

    header.insertAdjacentElement("afterend", hud);

    var valEl = document.getElementById(cfg.valId);
    var subEl = document.getElementById(cfg.subId);
    var hudVal = document.getElementById("imHudVal");
    var hudSub = document.getElementById("imHudSub");
    var pulseTimer = null;

    function syncHud() {
      if (!valEl || !hudVal) return;
      var rawVal = (valEl.textContent || "").trim();
      var nextVal = rawVal || cfg.emptyFallback || "-";
      var rawSub = subEl ? (subEl.textContent || "").trim() : "";
      var nextSub = rawSub ? (cfg.subPrefix + rawSub) : "条件入力でリアルタイム更新";
      if (hudVal.textContent !== nextVal) {
        hudVal.textContent = nextVal;
        hud.classList.add("im-pulse");
        clearTimeout(pulseTimer);
        pulseTimer = setTimeout(function () { hud.classList.remove("im-pulse"); }, 420);
      }
      if (hudSub) hudSub.textContent = nextSub;
    }

    syncHud();
    if (window.MutationObserver) {
      var obs = new MutationObserver(syncHud);
      if (valEl) obs.observe(valEl, { childList: true, characterData: true, subtree: true });
      if (subEl) obs.observe(subEl, { childList: true, characterData: true, subtree: true });
    }
    setInterval(syncHud, 800);
  }

  function init() {
    try {
      var mode = (new URLSearchParams(window.location.search).get("mode") || "").toLowerCase();
      if (mode === "embed") document.body.classList.add("mode-embed");
      else if (mode === "demo") document.body.classList.add("mode-demo");
    } catch (e) {}
    bindAllRanges();
    mountHud();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
