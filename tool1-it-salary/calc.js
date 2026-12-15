(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.Tool1Calc = factory();
  }
}(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var ROLE_BASE_MAN = {
    web_app: 560,
    infra_sre: 600,
    data_ai: 640,
    it_consult: 680,
    pm_pdm: 660
  };

  var EXP_FACTOR = {
    "1_2": 0.82,
    "3_5": 1.00,
    "6_9": 1.18,
    "10_plus": 1.32
  };

  var AREA_FACTOR = {
    tokyo: 1.08,
    kansai: 0.98,
    major_local: 0.94,
    remote_other: 1.00
  };

  var STRENGTH_FACTOR = {
    modern_dev: 1.03,
    upstream_mgmt: 1.07,
    biz_consult: 1.08,
    wlb_inhouse: 0.97
  };

  var ROLE_LABELS = {
    web_app: "Web・アプリエンジニア",
    infra_sre: "インフラ・SRE・クラウド",
    data_ai: "データ・AIエンジニア",
    it_consult: "IT・業務コンサルタント",
    pm_pdm: "PM・PdM"
  };

  var AREA_LABELS = {
    tokyo: "東京・首都圏",
    kansai: "大阪・関西",
    major_local: "名古屋・福岡・札幌",
    remote_other: "フルリモート・その他"
  };

  function clamp(num, min, max) {
    return Math.min(Math.max(num, min), max);
  }

  function round10Man(valMan) {
    return Math.round(valMan / 10) * 10;
  }

  /**
   * 給与所得控除（円） - 2026年一般公開基準モデル
   */
  function calcEmploymentDeductionYen(grossYen) {
    if (grossYen <= 1625000) return 550000;
    if (grossYen <= 1800000) return Math.floor(grossYen * 0.4 - 100000);
    if (grossYen <= 3600000) return Math.floor(grossYen * 0.3 + 80000);
    if (grossYen <= 6600000) return Math.floor(grossYen * 0.2 + 440000);
    if (grossYen <= 8500000) return Math.floor(grossYen * 0.1 + 1100000);
    return 1950000;
  }

  /**
   * 累進所得税（復興特別所得税 2.1% 込み・円）
   */
  function calcIncomeTaxYen(taxableYen) {
    var t = Math.floor(Math.max(0, taxableYen) / 1000) * 1000;
    if (t <= 0) return 0;
    var base = 0;
    if (t <= 1949000) base = t * 0.05;
    else if (t <= 3299000) base = t * 0.10 - 97500;
    else if (t <= 6949000) base = t * 0.20 - 427500;
    else if (t <= 8999000) base = t * 0.23 - 636000;
    else if (t <= 17999000) base = t * 0.33 - 1536000;
    else if (t <= 39999000) base = t * 0.40 - 2796000;
    else base = t * 0.45 - 4796000;
    return Math.max(0, Math.floor(base * 1.021));
  }

  /**
   * 給与所得者の社会保険料概算（従業員負担分・円）
   * 協会けんぽ東京目安（4.99% 従業員分）、厚生年金（9.15% 上限月65万円）、雇用保険（0.6%）
   */
  function calcEmployeeSocialInsuranceYen(grossYen) {
    var monthly = grossYen / 12;
    var healthBaseMonthly = Math.min(monthly, 1390000);
    var pensionBaseMonthly = Math.min(monthly, 650000);
    var health = Math.round(healthBaseMonthly * 12 * 0.0499);
    var pension = Math.round(pensionBaseMonthly * 12 * 0.0915);
    var employment = Math.round(grossYen * 0.006);
    return health + pension + employment;
  }

  /**
   * 額面年収（万円）→ 手取り・税金・社保内訳（万円）
   */
  function calcTakeHomeFromGrossMan(grossMan) {
    var safeGrossMan = clamp(Number(grossMan) || 0, 100, 5000);
    var grossYen = Math.round(safeGrossMan * 10000);
    var socialYen = calcEmployeeSocialInsuranceYen(grossYen);
    var empDeductionYen = calcEmploymentDeductionYen(grossYen);
    var earnedIncomeYen = Math.max(0, grossYen - empDeductionYen);

    var taxableIncomeTaxYen = Math.max(0, earnedIncomeYen - socialYen - 480000);
    var incomeTaxYen = calcIncomeTaxYen(taxableIncomeTaxYen);

    var taxableResidentYen = Math.max(0, earnedIncomeYen - socialYen - 430000);
    var residentTaxYen = taxableResidentYen > 0 ? Math.floor(taxableResidentYen * 0.10) + 5000 : 0;

    var takeHomeYen = Math.max(0, grossYen - socialYen - incomeTaxYen - residentTaxYen);

    return {
      grossMan: Math.round(safeGrossMan * 10) / 10,
      takeHomeMan: Math.round((takeHomeYen / 10000) * 10) / 10,
      socialMan: Math.round((socialYen / 10000) * 10) / 10,
      incomeTaxMan: Math.round((incomeTaxYen / 10000) * 10) / 10,
      residentTaxMan: Math.round((residentTaxYen / 10000) * 10) / 10,
      takeHomeRate: Math.round((takeHomeYen / grossYen) * 1000) / 10
    };
  }

  /**
   * 5軸スキル評価（各 35〜96 点）
   */
  function calcRadarAxes(input, marketMedianMan) {
    var expScoreMap = { "1_2": 54, "3_5": 70, "6_9": 84, "10_plus": 94 };
    var expBase = expScoreMap[input.experience] || 70;

    var techScore = expBase
      + (input.role === "data_ai" ? 10 : input.role === "infra_sre" ? 8 : input.role === "web_app" ? 6 : -4)
      + (input.strength === "modern_dev" ? 10 : 0);

    var upstreamScore = expBase
      + (input.role === "it_consult" ? 12 : input.role === "pm_pdm" ? 12 : -4)
      + (input.strength === "upstream_mgmt" ? 10 : input.strength === "biz_consult" ? 12 : 0);

    var rarityScore = 58
      + (input.role === "data_ai" ? 18 : input.role === "it_consult" ? 14 : input.role === "infra_sre" ? 13 : input.role === "pm_pdm" ? 14 : 8)
      + (input.experience === "10_plus" ? 14 : input.experience === "6_9" ? 10 : input.experience === "3_5" ? 5 : 0);

    var gapMan = marketMedianMan - input.currentSalary;
    var upsideScore = clamp(Math.round(62 + gapMan * 0.14), 40, 96);

    var areaDemandMap = { tokyo: 92, kansai: 80, major_local: 72, remote_other: 78 };
    var areaDemand = (areaDemandMap[input.area] || 78) + (input.role === "data_ai" || input.role === "infra_sre" ? 4 : 0);

    return [
      { key: "tech", label: "専門技術力", score: clamp(Math.round(techScore), 35, 96) },
      { key: "upstream", label: "上流・推進力", score: clamp(Math.round(upstreamScore), 35, 96) },
      { key: "rarity", label: "市場希少性", score: clamp(Math.round(rarityScore), 35, 96) },
      { key: "upside", label: "年収伸びしろ", score: clamp(Math.round(upsideScore), 35, 96) },
      { key: "demand", label: "エリア需要", score: clamp(Math.round(areaDemand), 35, 96) }
    ];
  }

  /**
   * 診断結果に基づく Matched-Funnel 送客優先度（通常モードのみUIが参照）
   */
  function selectRecommendationKeys(input, gapMan) {
    var keys = [];
    var isExperienced = input.experience !== "1_2";
    var isTokyoOrKansai = input.area === "tokyo" || input.area === "kansai";
    var isConsultOrUpstream = input.role === "it_consult" || input.role === "pm_pdm" || input.strength === "biz_consult" || input.strength === "upstream_mgmt";
    var isDevRole = input.role === "web_app" || input.role === "infra_sre" || input.role === "data_ai";

    // 最優先ルールの分岐
    if ((input.role === "it_consult" || input.strength === "biz_consult") && input.area !== "remote_other") {
      keys.push("sxars");
    } else if (isExperienced && isDevRole && isTokyoOrKansai && input.strength !== "wlb_inhouse") {
      if (input.strength === "modern_dev" && input.currentSalary >= 550) {
        keys.push("techclips");
        keys.push("meiko");
      } else {
        keys.push("meiko");
        keys.push("techclips");
      }
    } else if (isConsultOrUpstream && (input.area === "kansai" || input.area === "major_local" || input.area === "tokyo")) {
      keys.push("sxars");
    } else if (isExperienced && isDevRole && (input.strength === "modern_dev" || gapMan >= 60)) {
      keys.push("techclips");
    } else if (input.strength === "wlb_inhouse") {
      keys.push("inhouse_se");
    } else if (input.role === "infra_sre" && !isTokyoOrKansai) {
      keys.push("makersjob");
    }

    // サブ候補の補完（重複排除して2件揃える）
    if (isExperienced && isTokyoOrKansai && keys.indexOf("meiko") === -1) {
      keys.push("meiko");
    }
    if (isConsultOrUpstream && keys.indexOf("sxars") === -1) {
      keys.push("sxars");
    }
    if (isDevRole && isExperienced && keys.indexOf("techclips") === -1) {
      keys.push("techclips");
    }
    if (input.role === "infra_sre" && keys.indexOf("makersjob") === -1) {
      keys.push("makersjob");
    }
    if (input.strength === "wlb_inhouse" && keys.indexOf("inhouse_se") === -1) {
      keys.push("inhouse_se");
    }
    if (keys.indexOf("hub_compare") === -1) {
      keys.push("hub_compare");
    }

    return keys.slice(0, 2);
  }

  /**
   * メイン計算関数
   */
  function simulate(rawInput) {
    var input = {
      role: ROLE_BASE_MAN[rawInput.role] ? rawInput.role : "web_app",
      experience: EXP_FACTOR[rawInput.experience] ? rawInput.experience : "3_5",
      currentSalary: clamp(Number(rawInput.currentSalary) || 550, 350, 1500),
      area: AREA_FACTOR[rawInput.area] ? rawInput.area : "tokyo",
      strength: STRENGTH_FACTOR[rawInput.strength] ? rawInput.strength : "modern_dev"
    };

    var rawMedian = ROLE_BASE_MAN[input.role]
      * EXP_FACTOR[input.experience]
      * AREA_FACTOR[input.area]
      * STRENGTH_FACTOR[input.strength];

    // 現在年収が非常に高いハイクラス層に対して、現実離れした低下にならないよう緩やかに上限側を補正
    var marketMedianMan = round10Man(rawMedian);
    var marketMinMan = round10Man(marketMedianMan * 0.88);
    var marketMaxMan = round10Man(marketMedianMan * 1.16);

    if (input.currentSalary > marketMaxMan) {
      // 標準レンジ超過のトップ層
      marketMaxMan = round10Man(Math.max(marketMaxMan, input.currentSalary * 1.06));
    }

    var gapMedianMan = marketMedianMan - input.currentSalary;
    var gapMaxMan = marketMaxMan - input.currentSalary;

    // 転職後の想定年収（比較用：中央値が現年収を上回れば中央値、既に上回っていれば上限レンジを目標値として比較）
    var targetGrossMan = gapMedianMan >= 20 ? marketMedianMan : Math.max(input.currentSalary, marketMaxMan);

    var currentTakeHome = calcTakeHomeFromGrossMan(input.currentSalary);
    var targetTakeHome = calcTakeHomeFromGrossMan(targetGrossMan);
    var takeHomeDiffMan = Math.round((targetTakeHome.takeHomeMan - currentTakeHome.takeHomeMan) * 10) / 10;
    var takeHomeDiffMonthlyMan = Math.round((takeHomeDiffMan / 12) * 10) / 10;

    var segment = "standard";
    var headline = "";
    var comment = "";
    if (gapMedianMan >= 80) {
      segment = "high_upside";
      headline = "年収アップ余地が大きいポジションです（中央値差 +" + gapMedianMan + "万円目安）";
      comment = "同条件（" + ROLE_LABELS[input.role] + "・" + AREA_LABELS[input.area] + "）の市場水準と比較して、現在年収に大きな伸びしろが見込まれます。複数社のレンジ査定で現在地を確かめる価値が高いゾーンです。";
    } else if (gapMedianMan >= 20) {
      segment = "moderate_upside";
      headline = "堅実な年収アップ・環境改善が狙えるレンジです（中央値差 +" + gapMedianMan + "万円目安）";
      comment = "標準市場レンジを上回るオファーを狙える位置にいます。強みを活かせるポジション選定により、額面・手取りの双方を着実に伸ばせる可能性があります。";
    } else if (gapMedianMan >= -40) {
      segment = "fair_market";
      headline = "現在の年収は市場の適正水準にほぼ一致しています";
      comment = "現職の評価は標準相場とよく合致しています。次のステップでは「役割・上流裁量・働き方」を軸に上位レンジ（上限目安 " + marketMaxMan + "万円）を狙う戦略が有効です。";
    } else {
      segment = "above_market";
      headline = "現在の待遇は同条件の標準市場水準を上回っています";
      comment = "現職での評価が非常に高い状態です。無理に動くよりも、ハイクラス・専門特化ポジション（上限目安 " + marketMaxMan + "万円）に絞って情報収集するアプローチが合理的です。";
    }

    var radarAxes = calcRadarAxes(input, marketMedianMan);
    var recommendationKeys = selectRecommendationKeys(input, gapMedianMan);

    return {
      input: input,
      roleLabel: ROLE_LABELS[input.role],
      areaLabel: AREA_LABELS[input.area],
      marketMinMan: marketMinMan,
      marketMedianMan: marketMedianMan,
      marketMaxMan: marketMaxMan,
      gapMedianMan: gapMedianMan,
      gapMaxMan: gapMaxMan,
      targetGrossMan: targetGrossMan,
      currentTakeHome: currentTakeHome,
      targetTakeHome: targetTakeHome,
      takeHomeDiffMan: takeHomeDiffMan,
      takeHomeDiffMonthlyMan: takeHomeDiffMonthlyMan,
      segment: segment,
      headline: headline,
      comment: comment,
      radarAxes: radarAxes,
      recommendationKeys: recommendationKeys
    };
  }

  return {
    simulate: simulate,
    calcTakeHomeFromGrossMan: calcTakeHomeFromGrossMan,
    calcEmploymentDeductionYen: calcEmploymentDeductionYen,
    calcIncomeTaxYen: calcIncomeTaxYen,
    calcEmployeeSocialInsuranceYen: calcEmployeeSocialInsuranceYen
  };
}));
