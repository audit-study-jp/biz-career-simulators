(function (global) {
  "use strict";

  /**
   * 退職所得控除額（2026年一般公開基準・万円単位）
   */
  function calcRetirementDeductionMan(years) {
    var y = Math.max(1, Math.min(45, Math.round(Number(years) || 10)));
    if (y <= 20) {
      return Math.max(80, 40 * y);
    }
    return 800 + 70 * (y - 20);
  }

  /**
   * 課税退職所得金額（一般従業員想定・短期退職手当300万円超ルール反映・万円単位）
   */
  function calcTaxableRetirementMan(grossMan, years) {
    var deduction = calcRetirementDeductionMan(years);
    var diff = Math.max(0, grossMan - deduction);
    if (diff <= 0) return 0;
    if (years <= 5) {
      if (diff <= 300) {
        return Math.floor((diff * 0.5) * 10) / 10;
      }
      return Math.floor((150 + (diff - 300)) * 10) / 10;
    }
    return Math.floor((diff * 0.5) * 10) / 10;
  }

  /**
   * 所得税＋復興特別所得税（2.1%）＋住民税（10%分離課税）概算（万円単位）
   */
  function calcLumpSumTaxMan(taxableMan) {
    var t = Math.max(0, Number(taxableMan) || 0);
    if (t <= 0) return { incomeTaxMan: 0, residentTaxMan: 0, totalTaxMan: 0 };

    var baseIncomeTax;
    if (t <= 195) baseIncomeTax = t * 0.05;
    else if (t <= 330) baseIncomeTax = t * 0.10 - 9.75;
    else if (t <= 695) baseIncomeTax = t * 0.20 - 42.75;
    else if (t <= 900) baseIncomeTax = t * 0.23 - 63.6;
    else if (t <= 1800) baseIncomeTax = t * 0.33 - 153.6;
    else if (t <= 4000) baseIncomeTax = t * 0.40 - 279.6;
    else baseIncomeTax = t * 0.45 - 479.6;

    var incomeTax = Math.max(0, Math.round(baseIncomeTax * 1.021 * 10) / 10);
    var residentTax = Math.max(0, Math.round(t * 0.10 * 10) / 10);
    var totalTax = Math.round((incomeTax + residentTax) * 10) / 10;
    return { incomeTaxMan: incomeTax, residentTaxMan: residentTax, totalTaxMan: totalTax };
  }

  var NEXT_PLAN_META = {
    career_change: {
      id: "career_change",
      badge: "転職×退職金最適化ルート",
      title: "転職キャリアアップ＆退職金手取り最大化タイプ",
      headline: "退職所得控除をフル活用しつつ、次職の年収アップ交渉で資産形成を加速するルート",
      summary: "退職金の一時金控除は給与所得と分離して課税されるため、転職による年収アップと非常に相性が良いのが特徴です。手元に残る資金を生活防衛費と新NISA等へ整理しつつ、転職エージェント比較で市場価値を最大化しましょう。",
      actions: [
        "勤務先へ「退職所得の受給に関する申告書」の提出有無を確認する（未提出だと20.42%源泉徴収となるため要注意）",
        "退職金の一部を生活防衛資金（6ヶ月分）として別口座へ確保し、転職活動の交渉余力を作る",
        "自分の職種・年齢帯に合う特化型転職窓口の比較ガイドで想定年収レンジを照合する"
      ]
    },
    independent: {
      id: "independent",
      badge: "独立・開業×資金防衛ルート",
      title: "フリーランス独立・マイクロ法人 運転資金最適化タイプ",
      headline: "分離課税の優遇で手残りを厚くし、開業初年度の運転資金と社保負担に備えるルート",
      summary: "独立・開業のタイミングでは、退職金を手取り率の高い一時金で確保しつつ、国保・国民年金や青色申告・マイクロ法人化とのバランスを事前設計することが重要です。初年度のキャッシュフロー余裕が事業成功確率を高めます。",
      actions: [
        "「退職所得の受給に関する申告書」を確実に提出し、手元キャッシュの目減りを防ぐ",
        "開業1年目の運転資金・国保・住民税（前年度分）の引当額を別口座で分けて管理する",
        "個人事業主 vs マイクロ法人の社保・手取り比較と青色申告準備ガイドを確認する"
      ]
    },
    asset_build: {
      id: "asset_build",
      badge: "資産形成×受取方式最適化ルート",
      title: "一時金/年金併用＆中長期資産形成タイプ",
      headline: "退職所得控除枠を無駄なく使い切り、受取後の税・社保負担と運用配分を整えるルート",
      summary: "退職金が控除枠を超える場合や定年・早期退職の局面では、控除枠内を一時金で非課税受取し、超過分の受取方式（一時金 vs 年金分割）と国保・介護保険への影響を比較することが手残り最大化の鍵になります。",
      actions: [
        "iDeCo（個人型確定拠出年金）や他社退職金の受取時期が重複しないか（10年・5年ルール）を公式案内で確認する",
        "控除枠超過分について、一時金1/2課税と年金受取（税・社保影響込）の差額を勤務先規程と照合する",
        "手取り確保後の生活防衛資金・新NISA・老後資金の3バケツ配分を家計ガイドで整理する"
      ]
    }
  };

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function normalizeInput(raw) {
    var src = raw || {};
    var validAmounts = [300, 500, 1000, 1500, 2000, 3000];
    var validYears = [3, 5, 10, 15, 20, 25, 30, 35];
    var validReasons = ["voluntary", "company", "retirement"];
    var validPayouts = ["lump_sum", "hybrid", "annuity"];
    var validPlans = ["career_change", "independent", "asset_build"];

    var amountMan = validAmounts.indexOf(Number(src.amountMan)) !== -1 ? Number(src.amountMan) : 1000;
    var years = validYears.indexOf(Number(src.years)) !== -1 ? Number(src.years) : 15;
    var reason = validReasons.indexOf(src.reason) !== -1 ? src.reason : "voluntary";
    var payoutPref = validPayouts.indexOf(src.payoutPref) !== -1 ? src.payoutPref : "lump_sum";
    var nextPlan = validPlans.indexOf(src.nextPlan) !== -1 ? src.nextPlan : "career_change";

    return {
      amountMan: amountMan,
      years: years,
      reason: reason,
      payoutPref: payoutPref,
      nextPlan: nextPlan
    };
  }

  function evaluate(rawInput) {
    var input = normalizeInput(rawInput);
    var meta = NEXT_PLAN_META[input.nextPlan];

    var deductionMan = calcRetirementDeductionMan(input.years);
    var taxableMan = calcTaxableRetirementMan(input.amountMan, input.years);
    var lumpTax = calcLumpSumTaxMan(taxableMan);
    var lumpNetMan = Math.max(0, Math.round((input.amountMan - lumpTax.totalTaxMan) * 10) / 10);

    // 併用モデル（控除枠内を一時金非課税、超過分を10年年金受取［概算実効負担16%想定］）
    var overMan = Math.max(0, input.amountMan - deductionMan);
    var hybridTaxSocialMan = Math.round((overMan * 0.16) * 10) / 10;
    var hybridNetMan = Math.max(0, Math.round((input.amountMan - hybridTaxSocialMan) * 10) / 10);

    // 年金中心モデル（全額10年分割受取時の概算税・国保影響：平均実効負担14%〜22%目安）
    var annuityRate = input.amountMan <= 500 ? 0.12 : (input.amountMan <= 1500 ? 0.16 : 0.21);
    var annuityTaxSocialMan = Math.round((input.amountMan * annuityRate) * 10) / 10;
    var annuityNetMan = Math.max(0, Math.round((input.amountMan - annuityTaxSocialMan) * 10) / 10);

    var bestPayoutLabel = "一時金100%受取が最も手取り優位";
    var bestNetMan = lumpNetMan;
    if (hybridNetMan > lumpNetMan + 2) {
      bestPayoutLabel = "一時金（控除枠内）＋年金併用が最も手取り優位";
      bestNetMan = hybridNetMan;
    }

    var effectiveTaxRatePct = input.amountMan > 0 ? Math.round((lumpTax.totalTaxMan / input.amountMan) * 1000) / 10 : 0;
    var takeHomeRatioPct = Math.round((100 - effectiveTaxRatePct) * 10) / 10;
    var shortServiceNote = input.years <= 5
      ? "勤続5年以下の一般退職（短期退職手当等）は、控除後300万円超の部分に1/2課税が適用されない2022年改正ルールを反映しています。"
      : (input.years >= 21
        ? "勤続20年超は21年目以降の退職所得控除が年70万円へ拡大する優遇基準を反映しています。"
        : "勤続20年以下は年40万円（最低80万円）の退職所得控除および1/2課税ルールを反映しています。");

    var radar = [
      { label: "控除枠活用度", score: clamp(Math.round(Math.min(1, deductionMan / Math.max(1, input.amountMan)) * 96), 35, 98) },
      { label: "手取り残存率", score: clamp(Math.round(takeHomeRatioPct), 40, 99) },
      { label: "受取柔軟性", score: clamp(input.payoutPref === "lump_sum" ? 90 : (input.payoutPref === "hybrid" ? 86 : 72), 40, 96) },
      { label: "次キャリア余力", score: clamp(Math.round(52 + Math.min(44, lumpNetMan * 0.03)), 40, 98) },
      { label: "制度最適化度", score: clamp(overMan === 0 ? 96 : (lumpNetMan >= hybridNetMan ? 88 : 82), 40, 98) }
    ];

    return {
      input: input,
      meta: meta,
      deductionMan: deductionMan,
      taxableMan: taxableMan,
      lumpSum: {
        incomeTaxMan: lumpTax.incomeTaxMan,
        residentTaxMan: lumpTax.residentTaxMan,
        totalTaxMan: lumpTax.totalTaxMan,
        netMan: lumpNetMan,
        effectiveTaxRatePct: effectiveTaxRatePct,
        takeHomeRatioPct: takeHomeRatioPct
      },
      compare: {
        lumpNetMan: lumpNetMan,
        hybridNetMan: hybridNetMan,
        annuityNetMan: annuityNetMan,
        bestPayoutLabel: bestPayoutLabel,
        bestNetMan: bestNetMan,
        lumpVsAnnuityDiffMan: Math.round((lumpNetMan - annuityNetMan) * 10) / 10
      },
      shortServiceNote: shortServiceNote,
      radar: radar
    };
  }

  var api = {
    NEXT_PLAN_META: NEXT_PLAN_META,
    calcRetirementDeductionMan: calcRetirementDeductionMan,
    calcTaxableRetirementMan: calcTaxableRetirementMan,
    calcLumpSumTaxMan: calcLumpSumTaxMan,
    normalizeInput: normalizeInput,
    evaluate: evaluate
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  global.Tool16Calc = api;
})(typeof window !== "undefined" ? window : globalThis);
