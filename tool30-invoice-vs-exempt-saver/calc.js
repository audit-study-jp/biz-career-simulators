(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.Tool30InvoiceCalc = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var SALES_MAN_OPTIONS = [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000];
  var EXPENSE_RATE_OPTIONS = [10, 20, 30, 40, 50, 60];
  var DISCOUNT_RISK_OPTIONS = [0, 2, 5, 10];

  var INDUSTRY_MAP = {
    type1: { code: "type1", label: "第1種（卸売業）", deemedRate: 0.90, deemedPct: 90 },
    type2: { code: "type2", label: "第2種（小売業）", deemedRate: 0.80, deemedPct: 80 },
    type3: { code: "type3", label: "第3種（製造・建設・農業等）", deemedRate: 0.70, deemedPct: 70 },
    type4: { code: "type4", label: "第4種（飲食・その他）", deemedRate: 0.60, deemedPct: 60 },
    type5: { code: "type5", label: "第5種（IT・コンサル・Web・サービス・ライター）", deemedRate: 0.50, deemedPct: 50 },
    type6: { code: "type6", label: "第6種（不動産業）", deemedRate: 0.40, deemedPct: 40 }
  };

  // 原則課税モデルで経費のうち課税仕入に該当する標準目安（80%）
  var TAXABLE_EXPENSE_RATIO = 0.80;

  function toYen(man) {
    return Math.round(man * 10000);
  }

  function formatYen(yen) {
    var sign = yen < 0 ? "-" : "";
    var abs = Math.abs(Math.round(yen));
    return sign + "¥" + abs.toLocaleString("ja-JP");
  }

  function formatMan(yen) {
    var sign = yen < 0 ? "-" : "";
    var man = Math.abs(yen) / 10000;
    return sign + man.toFixed(1) + "万円";
  }

  function formatSignedMan(yen) {
    if (Math.abs(yen) < 500) return "±0.0万円";
    var sign = yen > 0 ? "+" : "-";
    var man = Math.abs(yen) / 10000;
    return sign + man.toFixed(1) + "万円";
  }

  function calculate(input) {
    var salesMan = Number(input && input.salesMan);
    if (SALES_MAN_OPTIONS.indexOf(salesMan) === -1) salesMan = 500;

    var expenseRatePct = Number(input && input.expenseRatePct);
    if (EXPENSE_RATE_OPTIONS.indexOf(expenseRatePct) === -1) expenseRatePct = 30;

    var industryKey = (input && input.industryType) || "type5";
    var industry = INDUSTRY_MAP[industryKey] || INDUSTRY_MAP.type5;

    var discountRiskPct = Number(input && input.discountRiskPct);
    if (DISCOUNT_RISK_OPTIONS.indexOf(discountRiskPct) === -1) discountRiskPct = 5;

    var salesYen = toYen(salesMan);
    var expenseYen = Math.round(salesYen * (expenseRatePct / 100));

    // 税込売上に対する売上消費税相当額（標準税率10%：10/110）
    var outputTaxYen = Math.floor((salesYen * 10) / 110);

    // 1) 2割特例（売上税額の20%を納付・整数演算で誤差防止）
    var taxTwoWari = Math.floor((outputTaxYen * 20) / 100);
    var netTwoWari = salesYen - expenseYen - taxTwoWari;

    // 2) 簡易課税（業種別みなし仕入率・整数演算で誤差防止）
    var taxKanni = Math.floor((outputTaxYen * (100 - industry.deemedPct)) / 100);
    var netKanni = salesYen - expenseYen - taxKanni;

    // 3) 原則課税（経費の80%を課税仕入と仮定した概算）
    var taxableExpenseYen = Math.round(expenseYen * TAXABLE_EXPENSE_RATIO);
    var inputTaxYen = Math.floor((taxableExpenseYen * 10) / 110);
    var taxGensoku = Math.max(0, outputTaxYen - inputTaxYen);
    var netGensoku = salesYen - expenseYen - taxGensoku;

    // 4) 免税事業者（現状維持・値引き交渉リスク反映）
    var discountLossYen = Math.round(salesYen * (discountRiskPct / 100));
    var netExempt = salesYen - discountLossYen - expenseYen;

    // インボイス登録時の最安税額方式を判定（同額なら届出不要の2割特例を優先）
    var methods = [
      { key: "twoWari", name: "2割特例", tax: taxTwoWari, net: netTwoWari },
      { key: "kanni", name: "簡易課税（" + industry.deemedPct + "%）", tax: taxKanni, net: netKanni },
      { key: "gensoku", name: "原則課税（概算）", tax: taxGensoku, net: netGensoku }
    ];
    var bestRegistered = methods[0];
    for (var i = 1; i < methods.length; i++) {
      if (methods[i].tax < bestRegistered.tax) {
        bestRegistered = methods[i];
      }
    }

    // 2割特例 vs 簡易課税の有利判定
    var twoWariVsKanniDiff = taxKanni - taxTwoWari; // 正なら2割特例が安い
    var twoWariVsKanniLabel = "";
    var twoWariVsKanniWinner = "";
    if (twoWariVsKanniDiff > 0) {
      twoWariVsKanniWinner = "twoWari";
      twoWariVsKanniLabel = "2割特例が約" + formatMan(twoWariVsKanniDiff) + "有利";
    } else if (twoWariVsKanniDiff < 0) {
      twoWariVsKanniWinner = "kanni";
      twoWariVsKanniLabel = "簡易課税が約" + formatMan(Math.abs(twoWariVsKanniDiff)) + "有利";
    } else {
      twoWariVsKanniWinner = "tie";
      twoWariVsKanniLabel = "同額（届出不要の2割特例が手軽）";
    }

    // 登録（最適方式）vs 免税維持（値引き反映後）の手取り差額
    var regVsExemptDiff = bestRegistered.net - netExempt; // 正ならインボイス登録が有利
    var breakevenDiscountPct = Number(((bestRegistered.tax / salesYen) * 100).toFixed(2));

    // 2割特例終了後の有利方式（簡易課税 vs 原則課税）
    var postSpecialBest = taxKanni <= taxGensoku ? methods[1] : methods[2];

    var verdictBadge = "";
    var verdictTitle = "";
    var verdictSummary = "";
    if (regVsExemptDiff > 0) {
      verdictBadge = "インボイス登録＋" + bestRegistered.name + " が有利目安";
      verdictTitle = "免税維持（値引き" + discountRiskPct + "%想定）より 年間 " + formatSignedMan(regVsExemptDiff) + " 手取りが残る試算";
      verdictSummary = "値引き率が " + breakevenDiscountPct.toFixed(1) + "% を超える場合、免税維持よりインボイス登録（" + bestRegistered.name + "）の方が手元残高が多くなる計算です。";
    } else if (regVsExemptDiff < 0) {
      verdictBadge = "免税維持（値引き" + discountRiskPct + "%以内）が有利目安";
      verdictTitle = "インボイス登録（" + bestRegistered.name + "）より 年間 " + formatMan(Math.abs(regVsExemptDiff)) + " 手取りが多い試算";
      verdictSummary = "取引先からの値引き交渉が " + breakevenDiscountPct.toFixed(1) + "% 未満に収まる前提では、免税維持の方が手元残高が多く残ります。";
    } else {
      verdictBadge = "登録と免税維持がほぼ同水準";
      verdictTitle = "手取り差額はほぼ同水準（損益分岐値引き率 約" + breakevenDiscountPct.toFixed(1) + "%）";
      verdictSummary = "今後の法人取引の拡大見込みや事務コストを踏まえて検討するのが目安です。";
    }

    var steps = [];
    if (regVsExemptDiff > 0) {
      steps.push("取引先へインボイス登録予定・請求書形式を事前共有し、値引き交渉を回避する。");
      if (bestRegistered.key === "twoWari") {
        steps.push("2割特例（事前届出不要・申告時に適用選択）で記帳負担と納付額を抑えつつ、特例終了後の「" + postSpecialBest.name + "」移行も把握する。");
      } else if (bestRegistered.key === "kanni") {
        steps.push("簡易課税（みなし仕入率" + industry.deemedPct + "%）が最安目安のため、適用したい課税期間の開始前日までに「消費税簡易課税制度選択届出書」の提出期限を確認する。");
      } else {
        steps.push("原則課税が最安目安のため、仕入先からの適格請求書（インボイス）保存をクラウド会計ソフトで自動化する。");
      }
      steps.push("消費税の納税資金（年約" + formatMan(bestRegistered.tax) + "）を専用口座へ毎月積立し、確定申告・青色65万円控除とセットで手取りを守る。");
    } else {
      steps.push("主要取引先が免税事業者との取引継続・価格維持に応じるか（値引き率" + breakevenDiscountPct.toFixed(1) + "%未満に収まるか）を事前に確認する。");
      steps.push("もし将来的に法人案件の受注条件で登録が必要になった場合は、" + bestRegistered.name + "（納付目安 " + formatMan(bestRegistered.tax) + "）の活用を想定して単価設計を見直す。");
      steps.push("インボイス以外の節税余地として、青色申告65万円控除やクラウド会計での経費漏れ防止を先に整える。");
    }

    var rationale = [
      "税込売上 " + salesMan + "万円（標準税率10%想定）の売上消費税相当額は " + formatYen(outputTaxYen) + "（税込×10/110・円未満切捨て）。",
      "2割特例：売上税額×20% ＝ 納付目安 " + formatYen(taxTwoWari) + "／手元残高（所得税等控除前）" + formatYen(netTwoWari) + "。",
      "簡易課税（" + industry.label + "・みなし仕入率" + industry.deemedPct + "%）：納付目安 " + formatYen(taxKanni) + "／手元残高 " + formatYen(netKanni) + "。",
      "原則課税（経費" + expenseRatePct + "%のうち課税仕入80%仮定）：控除仕入税額目安 " + formatYen(inputTaxYen) + " → 納付目安 " + formatYen(taxGensoku) + "／手元残高 " + formatYen(netGensoku) + "。",
      "免税維持（値引きリスク" + discountRiskPct + "%＝" + formatYen(discountLossYen) + "減額想定）：消費税納付 ¥0／手元残高 " + formatYen(netExempt) + "。"
    ];

    var recommendCta = salesMan >= 700 ? "taxProGuide" : (regVsExemptDiff > 0 ? "accountingGuide" : "fpGuide");

    return {
      input: {
        salesMan: salesMan,
        expenseRatePct: expenseRatePct,
        industryType: industry.code,
        industryLabel: industry.label,
        deemedPct: industry.deemedPct,
        discountRiskPct: discountRiskPct
      },
      salesYen: salesYen,
      expenseYen: expenseYen,
      outputTaxYen: outputTaxYen,
      discountLossYen: discountLossYen,
      taxTwoWari: taxTwoWari,
      taxKanni: taxKanni,
      taxGensoku: taxGensoku,
      netTwoWari: netTwoWari,
      netKanni: netKanni,
      netGensoku: netGensoku,
      netExempt: netExempt,
      bestRegistered: bestRegistered,
      postSpecialBest: postSpecialBest,
      twoWariVsKanniWinner: twoWariVsKanniWinner,
      twoWariVsKanniDiff: twoWariVsKanniDiff,
      twoWariVsKanniLabel: twoWariVsKanniLabel,
      regVsExemptDiff: regVsExemptDiff,
      breakevenDiscountPct: breakevenDiscountPct,
      verdictBadge: verdictBadge,
      verdictTitle: verdictTitle,
      verdictSummary: verdictSummary,
      steps: steps,
      rationale: rationale,
      recommendCta: recommendCta
    };
  }

  return {
    SALES_MAN_OPTIONS: SALES_MAN_OPTIONS,
    EXPENSE_RATE_OPTIONS: EXPENSE_RATE_OPTIONS,
    DISCOUNT_RISK_OPTIONS: DISCOUNT_RISK_OPTIONS,
    INDUSTRY_MAP: INDUSTRY_MAP,
    calculate: calculate,
    formatYen: formatYen,
    formatMan: formatMan,
    formatSignedMan: formatSignedMan
  };
});
