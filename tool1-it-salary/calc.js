(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.Tool1Calc = factory();
  }
}(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  // 6職種カテゴリの基準年収（万円・一般公開統計ベースの標準中央値モデル）
  var EXPERIENCE_BASE_MAN = {
    it_engineer: 600,
    maker_engineer: 560,
    hybrid_it_sales: 640,
    sales: 550,
    consulting_biz: 680,
    inexperienced_young: 380
  };

  // 実務経験年数係数
  var CAREER_YEARS_FACTOR = {
    "0_2": 0.84,
    "1_2": 0.84,
    "3_5": 1.00,
    "6_9": 1.16,
    "10_plus": 1.28
  };

  // 年齢帯の緩やかな相場補正
  var AGE_BAND_FACTOR = {
    under_29: 0.94,
    "30_39": 1.02,
    "40_44": 1.06,
    "45_49": 1.07,
    "50_plus": 1.05
  };

  // 希望エリア係数
  var TARGET_AREA_FACTOR = {
    tokyo_osaka: 1.08,
    kansai: 0.99,
    major_metro: 0.96,
    regional_remote: 0.98
  };

  // キャリア志向係数
  var WORK_STYLE_GOAL_FACTOR = {
    income_up: 1.04,
    inhouse_se: 0.98,
    consulting_dx: 1.08,
    sales_upgrade: 1.05,
    freelance: 1.12
  };

  var EXPERIENCE_LABELS = {
    it_engineer: "IT・Webエンジニア",
    maker_engineer: "製造業・メーカー系エンジニア",
    hybrid_it_sales: "ITエンジニア×営業ハイブリッド",
    sales: "営業・法人営業・事業開発",
    consulting_biz: "コンサル・企画・会計・管理部門",
    inexperienced_young: "実務未経験・若手・第二新卒"
  };

  var AGE_BAND_LABELS = {
    under_29: "〜29歳",
    "30_39": "30〜39歳",
    "40_44": "40〜44歳",
    "45_49": "45〜49歳",
    "50_plus": "50歳〜"
  };

  var TARGET_AREA_LABELS = {
    tokyo_osaka: "東京・大阪エリア",
    kansai: "関西圏（大阪・京都・兵庫）",
    major_metro: "首都圏・東海・福岡・札幌など主要都市",
    regional_remote: "地方エリア・フルリモート中心"
  };

  var WORK_STYLE_GOAL_LABELS = {
    income_up: "年収アップ・好条件転職",
    inhouse_se: "社内SE・情シス・WLB重視",
    consulting_dx: "コンサル・DX企画・ハイクラス",
    sales_upgrade: "営業ハイクラス・成長業界転向",
    freelance: "フリーランス独立・案件ベース"
  };

  // 公開URLを一切持たない純粋ルート構造ルール（単体デモ版クリーン保証用）
  var DEFAULT_ROUTE_RULES = [
    {
      routeId: "R1_IT_TOKYO_OSAKA_INCOME",
      priority: 10,
      match: {
        experience: ["it_engineer"],
        ageBand: ["under_29", "30_39", "40_44", "45_49", "50_plus"],
        targetArea: ["tokyo_osaka"],
        workStyleGoal: ["income_up"]
      }
    },
    {
      routeId: "R2_HYBRID_IT_SALES",
      priority: 20,
      match: {
        experience: ["hybrid_it_sales"],
        ageBand: ["under_29", "30_39", "40_44", "45_49"],
        targetArea: ["tokyo_osaka", "kansai", "major_metro"],
        workStyleGoal: ["income_up", "sales_upgrade", "consulting_dx"]
      }
    },
    {
      routeId: "R3_MAKER_ENGINEER",
      priority: 25,
      match: {
        experience: ["maker_engineer"],
        ageBand: ["under_29", "30_39", "40_44", "45_49"],
        targetArea: ["tokyo_osaka", "kansai", "major_metro", "regional_remote"],
        workStyleGoal: ["income_up", "inhouse_se", "consulting_dx"]
      }
    },
    {
      routeId: "R4_KANSAI_CONSULTING",
      priority: 30,
      match: {
        experience: ["it_engineer", "maker_engineer", "hybrid_it_sales", "sales", "consulting_biz"],
        ageBand: ["under_29", "30_39", "40_44"],
        targetArea: ["kansai"],
        workStyleGoal: ["consulting_dx", "income_up"]
      },
      secondaryVisibleAgeBands: ["under_29", "30_39"]
    },
    {
      routeId: "R5_SALES_CAREER_UPGRADE",
      priority: 35,
      match: {
        experience: ["sales"],
        ageBand: ["under_29", "30_39", "40_44"],
        targetArea: ["tokyo_osaka", "kansai", "major_metro"],
        workStyleGoal: ["sales_upgrade", "income_up", "consulting_dx"]
      },
      secondaryVisibleAgeBands: ["under_29", "30_39"]
    },
    {
      routeId: "R6_IT_INHOUSE_SE",
      priority: 40,
      match: {
        experience: ["it_engineer", "hybrid_it_sales"],
        ageBand: ["under_29", "30_39", "40_44", "45_49", "50_plus"],
        targetArea: ["tokyo_osaka", "kansai", "major_metro", "regional_remote"],
        workStyleGoal: ["inhouse_se"]
      }
    },
    {
      routeId: "R7_IT_FREELANCE",
      priority: 45,
      match: {
        experience: ["it_engineer", "maker_engineer", "hybrid_it_sales"],
        ageBand: ["under_29", "30_39", "40_44", "45_49", "50_plus"],
        targetArea: ["tokyo_osaka", "kansai", "major_metro", "regional_remote"],
        workStyleGoal: ["freelance"]
      }
    },
    {
      routeId: "R8_HIGHCLASS_6DOMAINS_24_39",
      priority: 50,
      match: {
        experience: ["consulting_biz", "sales", "it_engineer", "maker_engineer"],
        ageBand: ["under_29", "30_39"],
        targetArea: ["tokyo_osaka", "kansai", "major_metro", "regional_remote"],
        workStyleGoal: ["consulting_dx", "income_up", "sales_upgrade"]
      }
    },
    {
      routeId: "R9_IT_REGIONAL_REMOTE_OR_40PLUS",
      priority: 60,
      match: {
        experience: ["it_engineer"],
        ageBand: ["under_29", "30_39", "40_44", "45_49", "50_plus"],
        targetArea: ["kansai", "major_metro", "regional_remote"],
        workStyleGoal: ["income_up", "consulting_dx"]
      }
    },
    {
      routeId: "R10_YOUNG_INEXPERIENCED",
      priority: 70,
      match: {
        experience: ["inexperienced_young"],
        ageBand: ["under_29", "30_39"],
        targetArea: ["tokyo_osaka", "kansai", "major_metro", "regional_remote"],
        workStyleGoal: ["income_up", "inhouse_se", "sales_upgrade", "consulting_dx", "freelance"]
      }
    },
    {
      routeId: "R11_FALLBACK_40PLUS_OR_OTHER",
      priority: 999,
      match: {
        fallback: true
      }
    }
  ];

  function clamp(num, min, max) {
    return Math.min(Math.max(num, min), max);
  }

  function round10Man(valMan) {
    return Math.round(valMan / 10) * 10;
  }

  /**
   * 入力正規化（v1.1 6軸 + v1.0 旧キー互換マッピング）
   */
  function normalizeInput(rawInput) {
    var src = rawInput || {};

    var experience = src.experience;
    var careerYears = src.careerYears;

    // v1.0 旧キー互換: experience に "3_5" 等が入っていた場合は careerYears へ振り替え
    if (!EXPERIENCE_BASE_MAN[experience]) {
      if (CAREER_YEARS_FACTOR[experience] && !careerYears) {
        careerYears = experience;
      }
      if (src.role === "it_consult" || src.role === "pm_pdm") {
        experience = "consulting_biz";
      } else {
        experience = "it_engineer";
      }
    }

    if (!CAREER_YEARS_FACTOR[careerYears]) {
      careerYears = experience === "inexperienced_young" ? "0_2" : "3_5";
    }

    var ageBand = AGE_BAND_FACTOR[src.ageBand] ? src.ageBand : "30_39";

    var targetArea = src.targetArea;
    if (!TARGET_AREA_FACTOR[targetArea]) {
      if (src.area === "tokyo") targetArea = "tokyo_osaka";
      else if (src.area === "kansai") targetArea = "kansai";
      else if (src.area === "major_local") targetArea = "major_metro";
      else if (src.area === "remote_other") targetArea = "regional_remote";
      else targetArea = "tokyo_osaka";
    }

    var workStyleGoal = src.workStyleGoal;
    if (!WORK_STYLE_GOAL_FACTOR[workStyleGoal]) {
      if (src.strength === "wlb_inhouse") workStyleGoal = "inhouse_se";
      else if (src.strength === "biz_consult") workStyleGoal = "consulting_dx";
      else workStyleGoal = "income_up";
    }

    var currentSalary = clamp(Number(src.currentSalary) || 550, 250, 1500);

    return {
      experience: experience,
      careerYears: careerYears,
      ageBand: ageBand,
      currentSalary: currentSalary,
      targetArea: targetArea,
      workStyleGoal: workStyleGoal
    };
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
   * 5軸スキル評価（各 35〜96 点） - 全6職種カテゴリ対応
   */
  function calcRadarAxes(input, marketMedianMan) {
    var yearsScoreMap = { "0_2": 52, "1_2": 52, "3_5": 68, "6_9": 82, "10_plus": 92 };
    var yearsBase = yearsScoreMap[input.careerYears] || 68;
    if (input.experience === "inexperienced_young") {
      yearsBase = Math.min(yearsBase, 56);
    }

    var techBonus = {
      it_engineer: 12,
      maker_engineer: 11,
      hybrid_it_sales: 8,
      sales: -6,
      consulting_biz: 2,
      inexperienced_young: -10
    }[input.experience] || 0;

    var upstreamBonus = {
      it_engineer: 2,
      maker_engineer: 4,
      hybrid_it_sales: 12,
      sales: 11,
      consulting_biz: 14,
      inexperienced_young: -8
    }[input.experience] || 0;

    var goalTechAdj = input.workStyleGoal === "freelance" ? 6 : input.workStyleGoal === "inhouse_se" ? 3 : 0;
    var goalUpstreamAdj = input.workStyleGoal === "consulting_dx" ? 10 : input.workStyleGoal === "sales_upgrade" ? 8 : 0;

    var techScore = yearsBase + techBonus + goalTechAdj;
    var upstreamScore = yearsBase + upstreamBonus + goalUpstreamAdj;

    var rarityBase = {
      it_engineer: 72,
      maker_engineer: 74,
      hybrid_it_sales: 82,
      sales: 66,
      consulting_biz: 78,
      inexperienced_young: 52
    }[input.experience] || 66;
    var rarityScore = rarityBase
      + (input.careerYears === "10_plus" ? 12 : input.careerYears === "6_9" ? 8 : input.careerYears === "3_5" ? 4 : 0)
      + (input.ageBand === "30_39" ? 4 : 0);

    var gapMan = marketMedianMan - input.currentSalary;
    var upsideScore = clamp(Math.round(62 + gapMan * 0.14), 40, 96);

    var areaDemandMap = {
      tokyo_osaka: 92,
      kansai: 82,
      major_metro: 76,
      regional_remote: 74
    };
    var areaDemand = (areaDemandMap[input.targetArea] || 76)
      + (input.experience === "it_engineer" || input.experience === "maker_engineer" || input.experience === "hybrid_it_sales" ? 4 : 0);

    return [
      { key: "tech", label: "専門実務力", score: clamp(Math.round(techScore), 35, 96) },
      { key: "upstream", label: "上流・折衝力", score: clamp(Math.round(upstreamScore), 35, 96) },
      { key: "rarity", label: "市場希少性", score: clamp(Math.round(rarityScore), 35, 96) },
      { key: "upside", label: "年収伸びしろ", score: clamp(Math.round(upsideScore), 35, 96) },
      { key: "demand", label: "エリア需要", score: clamp(Math.round(areaDemand), 35, 96) }
    ];
  }

  /**
   * 11ルート決定木（priority昇順）＋ secondary.visibleAgeBands ガード
   * - routes が渡された場合は routes（config.json由来）を解決して完全オブジェクトを返す
   * - routes 未指定時は URL を含まない DEFAULT_ROUTE_RULES で routeId / showSecondary を解決
   */
  function resolveCareerRoute(rawInput, routes) {
    var input = normalizeInput(rawInput);
    var list = (Array.isArray(routes) && routes.length > 0 ? routes : DEFAULT_ROUTE_RULES)
      .slice()
      .sort(function (a, b) { return a.priority - b.priority; });

    var matched = null;
    for (var i = 0; i < list.length; i++) {
      var r = list[i];
      var m = r.match || {};
      if (m.fallback === true) {
        matched = r;
        break;
      }
      var expOk = !Array.isArray(m.experience) || m.experience.indexOf(input.experience) !== -1;
      var ageOk = !Array.isArray(m.ageBand) || m.ageBand.indexOf(input.ageBand) !== -1;
      var areaOk = !Array.isArray(m.targetArea) || m.targetArea.indexOf(input.targetArea) !== -1;
      var goalOk = !Array.isArray(m.workStyleGoal) || m.workStyleGoal.indexOf(input.workStyleGoal) !== -1;
      if (expOk && ageOk && areaOk && goalOk) {
        matched = r;
        break;
      }
    }

    if (!matched) {
      matched = list[list.length - 1];
    }

    var secondary = matched.secondary || null;
    var visibleAgeBands = secondary && Array.isArray(secondary.visibleAgeBands)
      ? secondary.visibleAgeBands
      : Array.isArray(matched.secondaryVisibleAgeBands)
        ? matched.secondaryVisibleAgeBands
        : null;

    var showSecondary = true;
    if (visibleAgeBands && visibleAgeBands.indexOf(input.ageBand) === -1) {
      showSecondary = false;
    }

    var resolved = {};
    for (var k in matched) {
      if (Object.prototype.hasOwnProperty.call(matched, k)) {
        resolved[k] = matched[k];
      }
    }
    resolved.showSecondary = Boolean(secondary ? showSecondary : showSecondary);
    resolved.secondary = secondary && showSecondary ? secondary : null;
    return resolved;
  }

  /**
   * メイン計算関数
   */
  function simulate(rawInput, routes) {
    var input = normalizeInput(rawInput);

    var yearsFactor = CAREER_YEARS_FACTOR[input.careerYears] || 1.00;
    // 未経験・若手カテゴリは経験年数係数が過大にならないよう現実レンジへ調整
    if (input.experience === "inexperienced_young") {
      yearsFactor = Math.min(yearsFactor, 1.04);
    }

    var rawMedian = EXPERIENCE_BASE_MAN[input.experience]
      * yearsFactor
      * AGE_BAND_FACTOR[input.ageBand]
      * TARGET_AREA_FACTOR[input.targetArea]
      * WORK_STYLE_GOAL_FACTOR[input.workStyleGoal];

    var marketMedianMan = Math.max(300, round10Man(rawMedian));
    var marketMinMan = Math.max(260, round10Man(marketMedianMan * 0.88));
    var marketMaxMan = round10Man(marketMedianMan * 1.16);
    if (marketMinMan >= marketMedianMan) {
      marketMinMan = marketMedianMan - 30;
    }
    if (marketMaxMan <= marketMedianMan) {
      marketMaxMan = marketMedianMan + 40;
    }

    if (input.currentSalary > marketMaxMan) {
      marketMaxMan = round10Man(Math.max(marketMaxMan, input.currentSalary * 1.06));
    }

    var gapMedianMan = marketMedianMan - input.currentSalary;
    var gapMaxMan = marketMaxMan - input.currentSalary;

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
      comment = "同条件（" + EXPERIENCE_LABELS[input.experience] + "・" + TARGET_AREA_LABELS[input.targetArea] + "）の市場水準と比較して、現在年収に大きな伸びしろが見込まれます。複数社のレンジ査定で現在地を確かめる価値が高いゾーンです。";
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
    var resolvedRoute = resolveCareerRoute(input, routes);

    return {
      input: input,
      roleLabel: EXPERIENCE_LABELS[input.experience],
      ageBandLabel: AGE_BAND_LABELS[input.ageBand],
      areaLabel: TARGET_AREA_LABELS[input.targetArea],
      goalLabel: WORK_STYLE_GOAL_LABELS[input.workStyleGoal],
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
      routeId: resolvedRoute.routeId,
      resolvedRoute: resolvedRoute
    };
  }

  return {
    simulate: simulate,
    resolveCareerRoute: resolveCareerRoute,
    normalizeInput: normalizeInput,
    calcTakeHomeFromGrossMan: calcTakeHomeFromGrossMan,
    calcEmploymentDeductionYen: calcEmploymentDeductionYen,
    calcIncomeTaxYen: calcIncomeTaxYen,
    calcEmployeeSocialInsuranceYen: calcEmployeeSocialInsuranceYen
  };
}));
