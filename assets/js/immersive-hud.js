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
    if (document.getElementById("kpiDeduction")) {
      return {
        kicker: "LIVE 青色申告65万診断",
        label: "青色申告 特別控除目安",
        valId: "kpiDeduction",
        subId: "kpiGap",
        subPrefix: "到達見込み: ",
        hiddenCheckId: "resultSection",
        progressId: "progressStepText",
        emptyFallback: "全5問・30秒で即時判定",
      };
    }
    if (document.getElementById("kpiAnnualCut")) {
      return {
        kicker: "LIVE 家計・老後資金診断",
        label: "年間 固定費見直し余地",
        valId: "kpiAnnualCut",
        subId: "kpiImprovedFinal",
        subPrefix: "65歳時資産目安: ",
        hiddenCheckId: "resultSection",
        progressId: "progressStepText",
        emptyFallback: "全5問・30秒で即時試算",
      };
    }
    if (document.getElementById("kpiOpt65")) {
      return {
        kicker: "LIVE 新NISA・家計バランス診断",
        label: "最適化後 65歳時資産目安",
        valId: "kpiOpt65",
        subId: "kpiDeltaCurrent",
        subPrefix: "現在継続比: ",
        hiddenCheckId: "resultSection",
        progressId: "progressStepText",
        emptyFallback: "全6問・30秒で即時試算",
      };
    }
    if (document.getElementById("kpiRateRange")) {
      return {
        kicker: "LIVE フリーランス単価診断",
        label: "想定月単価レンジ",
        valId: "kpiRateRange",
        subId: "kpiFreelanceNet",
        subPrefix: "独立後手取り目安: ",
        hiddenCheckId: "resultSection",
        progressId: "progressStepText",
        emptyFallback: "全6問・30秒で即時算出",
      };
    }
    if (document.getElementById("kpiCurrentNet")) {
      return {
        kicker: "LIVE 医師・ハイクラス手取り診断",
        label: "現在 概算手取り年収",
        valId: "kpiCurrentNet",
        subId: "kpiBestHourly",
        subPrefix: "最適実効時給目安: ",
        hiddenCheckId: "resultSection",
        progressId: "progressStepText",
        emptyFallback: "全5問・30秒で即時試算",
      };
    }
    if (document.getElementById("kpiMarketRange")) {
      return {
        kicker: "LIVE 営業・技術 市場価値診断",
        label: "想定市場価値レンジ",
        valId: "kpiMarketRange",
        subId: "kpiTakeHomeDiff",
        subPrefix: "想定手取り増目安: ",
        hiddenCheckId: "resultSection",
        progressId: "progressStepText",
        emptyFallback: "全6問・30秒で即時算出",
      };
    }
    if (document.getElementById("kpiBenefitRate")) {
      return {
        kicker: "LIVE 教育訓練給付金シミュレーター",
        label: "想定給付率・給付額目安",
        valId: "kpiBenefitRate",
        subId: "kpiNetCost",
        subPrefix: "実質自己負担目安: ",
        hiddenCheckId: "resultSection",
        progressId: "progressStepText",
        emptyFallback: "全6問・30秒で即時試算",
      };
    }
    if (document.getElementById("kpi-range")) {
      return {
        kicker: "LIVE 会計士・税理士 市場価値診断",
        label: "推定市場価値レンジ",
        valId: "kpi-range",
        subId: "kpi-diff",
        subPrefix: "現年収との差分目安: ",
        hiddenCheckId: "result-panel",
        progressId: "progress-label",
        emptyFallback: "全6問・30秒で即時算出",
      };
    }
    if (document.getElementById("kpiPriceRange")) {
      return {
        kicker: "LIVE プライベート宿タイプ診断",
        label: "おすすめ価格帯目安",
        valId: "kpiPriceRange",
        subId: "kpiBudgetFit",
        subPrefix: "予算フィット度: ",
        hiddenCheckId: "resultSection",
        progressId: "progressStepText",
        emptyFallback: "全5問・30秒で即時診断",
      };
    }
    if (document.getElementById("kpiTopSubject")) {
      return {
        kicker: "LIVE 公認会計士 論文式診断",
        label: "最優先配分科目",
        valId: "kpiTopSubject",
        subId: "kpiTotalHours",
        subPrefix: "週間推奨学習時間: ",
        hiddenCheckId: "resultSection",
        progressId: "progressStepText",
        emptyFallback: "全5問・30秒で即時配分",
      };
    }
    if (document.getElementById("kpiSavedCost")) {
      return {
        kicker: "LIVE 法人AI業務自動化ROI",
        label: "年間 削減コスト目安（標準）",
        valId: "kpiSavedCost",
        subId: "kpiSavedHours",
        subPrefix: "年間削減工数: ",
        hiddenCheckId: "resultSection",
        progressId: "progressStepText",
        emptyFallback: "全6問・30秒で即時試算",
      };
    }
    if (document.getElementById("kpiFirstRange")) {
      return {
        kicker: "LIVE 20代キャリア適職＆年収診断",
        label: "想定初年度 年収レンジ",
        valId: "kpiFirstRange",
        subId: "kpiThreeRange",
        subPrefix: "3年後ポテンシャル: ",
        hiddenCheckId: "resultSection",
        progressId: "progressStepText",
        emptyFallback: "全6問・30秒で即時診断",
      };
    }
    if (document.getElementById("kpi-readiness")) {
      return {
        kicker: "LIVE 税理士試験 AI添削適性診断",
        label: "合格準備度スコア",
        valId: "kpi-readiness",
        subId: "kpi-aifit",
        subPrefix: "AI添削フィット度: ",
        hiddenCheckId: "result-panel",
        progressId: "progress-label",
        emptyFallback: "全6問・30秒で即時診断",
      };
    }
    if (document.getElementById("kpi-overall")) {
      return {
        kicker: "LIVE 診断士2次 弱点診断",
        label: "4軸総合スコア",
        valId: "kpi-overall",
        subId: "kpi-weakcase",
        subPrefix: "最優先修復事例: ",
        hiddenCheckId: "result-panel",
        progressId: "progress-label",
        emptyFallback: "全6問・30秒で即時診断",
      };
    }
    if (document.getElementById("kpi-score")) {
      return {
        kicker: "LIVE AI検索(LLMO/GEO)診断",
        label: "AI検索対応度スコア",
        valId: "kpi-score",
        subId: "kpi-risk",
        subPrefix: "引用リスク評価: ",
        hiddenCheckId: "result-panel",
        progressId: "progress-label",
        emptyFallback: "全6問・30秒で即時診断",
      };
    }
    if (document.getElementById("kpi-cost")) {
      var p2 = window.location.pathname || "";
      if (p2.indexOf("tool22-") !== -1) {
        return {
          kicker: "LIVE 帳票→CSVローカルAIデモ",
          label: "年間 削減コスト目安",
          valId: "kpi-cost",
          subId: "kpi-hours",
          subPrefix: "年間削減工数: ",
          hiddenCheckId: "result-panel",
          progressId: "progress-label",
          emptyFallback: "全4問・30秒で即時試算",
        };
      }
      return {
        kicker: "LIVE AIコンシェルジュ 30秒デモ",
        label: "年間 削減コスト目安",
        valId: "kpi-cost",
        subId: "kpi-hours",
        subPrefix: "年間削減工数: ",
        hiddenCheckId: "result-panel",
        progressId: "progress-label",
        emptyFallback: "全4問・30秒で即時試算",
      };
    }
    if (document.getElementById("kpi-profit")) {
      return {
        kicker: "LIVE お宿DX・直予約ROI試算",
        label: "年間 営業利益アップ目安",
        valId: "kpi-profit",
        subId: "kpi-ota-fee",
        subPrefix: "OTA手数料削減: ",
        hiddenCheckId: "result-panel",
        emptyFallback: "プリセット選択で即時試算",
      };
    }
    if (document.getElementById("kpiGrid") && document.getElementById("resultTypeTitle")) {
      var path = window.location.pathname || "";
      if (path.indexOf("tool17-") !== -1) {
        return {
          kicker: "LIVE Web集客・CRO機会損失診断",
          label: "放置している年間機会損失",
          observeId: "kpiGrid",
          valSelector: "#kpiGrid .kpi-box:first-child .kpi-value",
          subSelector: "#kpiGrid .kpi-box:nth-child(3) .kpi-value",
          subPrefix: "初年度ROI目安: ",
          hiddenCheckId: "resultSection",
          progressId: "progressMeta",
          emptyFallback: "全5問・30秒で即時試算",
        };
      }
      if (path.indexOf("tool14-") !== -1) {
        return {
          kicker: "LIVE キャリア適性＆年収診断",
          label: "想定年収レンジ（額面目安）",
          observeId: "kpiGrid",
          valSelector: "#kpiGrid .kpi-box:first-child .kpi-value",
          subSelector: "#kpiGrid .kpi-box:first-child .kpi-sub",
          subPrefix: "",
          hiddenCheckId: "resultSection",
          progressId: "progressMeta",
          emptyFallback: "全5問・30秒で即時算出",
        };
      }
      if (path.indexOf("tool16-") !== -1) {
        return {
          kicker: "LIVE 退職金手取りシミュレーター",
          label: "一時金 概算手取り額",
          observeId: "kpiGrid",
          valSelector: "#kpiGrid .kpi-box:first-child .kpi-value",
          subSelector: "#kpiGrid .kpi-box:nth-child(2) .kpi-value",
          subPrefix: "退職所得控除（非課税枠）: ",
          hiddenCheckId: "resultSection",
          progressId: "progressMeta",
          emptyFallback: "全5問・30秒で即時試算",
        };
      }
      return {
        kicker: "LIVE リスキリング補助金ROI",
        label: "最大補助後 実質自己負担",
        observeId: "kpiGrid",
        valSelector: "#kpiGrid .kpi-box:first-child .kpi-value",
        subSelector: "#kpiGrid .kpi-box:nth-child(3) .kpi-value",
        subPrefix: "3年累積純リターン: ",
        hiddenCheckId: "resultSection",
        progressId: "progressMeta",
        emptyFallback: "全5問・30秒で即時試算",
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

    var valEl = cfg.valId ? document.getElementById(cfg.valId) : null;
    var subEl = cfg.subId ? document.getElementById(cfg.subId) : null;
    var obsEl = cfg.observeId ? document.getElementById(cfg.observeId) : null;
    var hiddenEl = cfg.hiddenCheckId ? document.getElementById(cfg.hiddenCheckId) : null;
    var progEl = cfg.progressId ? document.getElementById(cfg.progressId) : null;
    var hudVal = document.getElementById("imHudVal");
    var hudSub = document.getElementById("imHudSub");
    var pulseTimer = null;

    function syncHud() {
      if (!hudVal) return;
      var isHidden = hiddenEl && hiddenEl.classList.contains("hidden");
      var nextVal = "";
      var nextSub = "";
      if (isHidden) {
        nextVal = cfg.emptyFallback || "30秒で即時算出";
        var progTxt = progEl ? (progEl.textContent || "").trim() : "";
        nextSub = progTxt ? ("診断進行中: " + progTxt) : "回答に合わせてリアルタイム算出";
      } else {
        var curValEl = valEl || (cfg.valSelector ? document.querySelector(cfg.valSelector) : null);
        var curSubEl = subEl || (cfg.subSelector ? document.querySelector(cfg.subSelector) : null);
        var rawVal = curValEl ? (curValEl.textContent || "").trim() : "";
        nextVal = rawVal || cfg.emptyFallback || "-";
        var rawSub = curSubEl ? (curSubEl.textContent || "").trim() : "";
        nextSub = rawSub ? (cfg.subPrefix + rawSub) : "条件入力でリアルタイム更新";
      }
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
      if (obsEl) obs.observe(obsEl, { childList: true, characterData: true, subtree: true });
      if (progEl) obs.observe(progEl, { childList: true, characterData: true, subtree: true });
      if (hiddenEl) obs.observe(hiddenEl, { attributes: true, attributeFilter: ["class"] });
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
