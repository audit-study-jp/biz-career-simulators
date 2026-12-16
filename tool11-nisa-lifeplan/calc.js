(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.Tool11Calc = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var VALID_AGE_BAND = ["20s", "30s", "40s", "50s"];
  var VALID_HOUSEHOLD = ["single", "child1_young", "child2_plus", "child_teen"];
  var VALID_MONTHLY_NISA = ["zero", "1_3", "3_5", "5_10", "10_plus"];
  var VALID_CASH_RESERVE = ["under_100", "100_300", "300_600", "600_plus"];
  var VALID_MONTHLY_SURPLUS = ["under_3", "3_5", "5_8", "8_plus"];
  var VALID_PRIORITY_GOAL = [
    "education_first",
    "nisa_allocation",
    "fixed_cost_first",
    "retirement_gap"
  ];

  var AGE_YEARS_TO_65 = {
    "20s": 35,
    "30s": 28,
    "40s": 20,
    "50s": 12
  };

  var CURRENT_AGE_MID = {
    "20s": 30,
    "30s": 37,
    "40s": 45,
    "50s": 53
  };

  var NISA_MONTHLY_MAN = {
    zero: 0,
    "1_3": 2.0,
    "3_5": 4.0,
    "5_10": 7.5,
    "10_plus": 12.0
  };

  var CASH_RESERVE_MAN = {
    under_100: 60,
    "100_300": 200,
    "300_600": 450,
    "600_plus": 750
  };

  var SURPLUS_MONTHLY_MAN = {
    under_3: 2.0,
    "3_5": 4.0,
    "5_8": 6.5,
    "8_plus": 10.0
  };

  var HOUSEHOLD_PARAMS = {
    single: {
      defenseTargetMan: 150,
      educationTargetMan: 0,
      educationYears: 0,
      retirementTargetMan: 2000,
      fixedCostSavingsMan: 1.4
    },
    child1_young: {
      defenseTargetMan: 240,
      educationTargetMan: 700,
      educationYears: 12,
      retirementTargetMan: 2600,
      fixedCostSavingsMan: 2.0
    },
    child2_plus: {
      defenseTargetMan: 300,
      educationTargetMan: 1300,
      educationYears: 11,
      retirementTargetMan: 3000,
      fixedCostSavingsMan: 2.6
    },
    child_teen: {
      defenseTargetMan: 260,
      educationTargetMan: 550,
      educationYears: 5,
      retirementTargetMan: 2700,
      fixedCostSavingsMan: 2.2
    }
  };

  function clamp(num, min, max) {
    return Math.max(min, Math.min(max, num));
  }

  function round1(num) {
    return Math.round(num * 10) / 10;
  }

  function normalizeInput(raw) {
    var src = raw || {};
    var ageBand = VALID_AGE_BAND.indexOf(src.ageBand) >= 0 ? src.ageBand : "30s";
    var household = VALID_HOUSEHOLD.indexOf(src.household) >= 0 ? src.household : "child1_young";
    var monthlyNisa = VALID_MONTHLY_NISA.indexOf(src.monthlyNisa) >= 0 ? src.monthlyNisa : "1_3";
    var cashReserve = VALID_CASH_RESERVE.indexOf(src.cashReserve) >= 0 ? src.cashReserve : "100_300";
    var monthlySurplus = VALID_MONTHLY_SURPLUS.indexOf(src.monthlySurplus) >= 0 ? src.monthlySurplus : "3_5";
    var priorityGoal = VALID_PRIORITY_GOAL.indexOf(src.priorityGoal) >= 0 ? src.priorityGoal : "education_first";

    return {
      ageBand: ageBand,
      household: household,
      monthlyNisa: monthlyNisa,
      cashReserve: cashReserve,
      monthlySurplus: monthlySurplus,
      priorityGoal: priorityGoal,
      yearsTo65: AGE_YEARS_TO_65[ageBand],
      currentAgeMid: CURRENT_AGE_MID[ageBand],
      nisaMonthlyMan: NISA_MONTHLY_MAN[monthlyNisa],
      cashReserveMan: CASH_RESERVE_MAN[cashReserve],
      surplusMonthlyMan: SURPLUS_MONTHLY_MAN[monthlySurplus]
    };
  }

  /**
   * 毎月積立の複利将来価値（万円単位）
   * - 年率 annualRate（例 0.045）、期間 years 年
   */
  function futureValueMonthly(monthlyMan, annualRate, years) {
    var months = Math.max(0, Math.round(years * 12));
    if (months === 0 || monthlyMan <= 0) return 0;
    var r = annualRate / 12;
    if (r <= 0) return monthlyMan * months;
    return monthlyMan * ((Math.pow(1 + r, months) - 1) / r);
  }

  /**
   * 3バケツ推奨配分（合計100%完全一致）
   * 1. 生活防衛・短期現金
   * 2. 教育費準備（安全資産＋中期積立）
   * 3. 新NISA・老後資金（長期積立）
   */
  function computeRecommendedAllocation(input, hParams) {
    var cashGap = Math.max(0, hParams.defenseTargetMan - input.cashReserveMan);
    var hasKids = hParams.educationTargetMan > 0;

    var cashPct;
    var eduPct;
    var nisaPct;

    if (cashGap >= 150) {
      cashPct = 45;
      eduPct = hasKids ? 25 : 0;
      nisaPct = 100 - cashPct - eduPct;
    } else if (cashGap > 0) {
      cashPct = 25;
      eduPct = hasKids ? (input.household === "child_teen" ? 40 : 30) : 0;
      nisaPct = 100 - cashPct - eduPct;
    } else {
      cashPct = 10;
      if (!hasKids) {
        eduPct = 0;
        nisaPct = 90;
      } else if (input.household === "child_teen") {
        eduPct = 45;
        nisaPct = 45;
      } else if (input.household === "child2_plus") {
        eduPct = 40;
        nisaPct = 50;
      } else {
        eduPct = 35;
        nisaPct = 55;
      }
    }

    if (input.priorityGoal === "education_first" && hasKids && eduPct < 45) {
      var shiftE = Math.min(10, nisaPct - 25);
      if (shiftE > 0) {
        eduPct += shiftE;
        nisaPct -= shiftE;
      }
    } else if (input.priorityGoal === "nisa_allocation" && cashGap <= 50 && nisaPct < 75) {
      var shiftN = Math.min(10, Math.max(0, cashPct - 10));
      if (shiftN > 0) {
        nisaPct += shiftN;
        cashPct -= shiftN;
      }
    } else if (input.priorityGoal === "fixed_cost_first" && cashGap > 0 && cashPct < 50) {
      var shiftC = Math.min(10, nisaPct - 25);
      if (shiftC > 0) {
        cashPct += shiftC;
        nisaPct -= shiftC;
      }
    }

    // 合計100%を保証
    nisaPct = 100 - cashPct - eduPct;

    var totalMonthlyBudget = round1(
      Math.max(input.nisaMonthlyMan, input.surplusMonthlyMan) + hParams.fixedCostSavingsMan * 0.65
    );
    var cashMonthly = round1((totalMonthlyBudget * cashPct) / 100);
    var eduMonthly = round1((totalMonthlyBudget * eduPct) / 100);
    var nisaMonthly = round1(Math.max(0, totalMonthlyBudget - cashMonthly - eduMonthly));

    return {
      totalMonthlyBudgetMan: totalMonthlyBudget,
      fixedCostSavingsMan: hParams.fixedCostSavingsMan,
      cashPct: cashPct,
      eduPct: eduPct,
      nisaPct: nisaPct,
      cashMonthlyMan: cashMonthly,
      eduMonthlyMan: eduMonthly,
      nisaMonthlyMan: nisaMonthly
    };
  }

  /**
   * 資産推移モデル（現在コース vs 最適化コース）
   * - 新NISA非課税上限（元本1,800万円）を意識し、非課税メリット概算（運用益×20.315%）も算出
   */
  function computeProjection(input, hParams, alloc) {
    var years = input.yearsTo65;
    var rateLow = 0.03;
    var rateStd = 0.045;
    var rateHigh = 0.06;

    // 現在コース：現在のNISA月額を年率4.5%で運用＋手元現金（安全資産0.2%想定）
    var curNisaFvStd = futureValueMonthly(input.nisaMonthlyMan, rateStd, years);
    var curCashFv = input.cashReserveMan * Math.pow(1.002, years);
    var currentTotal65 = Math.round(curNisaFvStd + curCashFv);

    // 最適化コース：推奨配分のNISA月額（年率3% / 4.5% / 6%）＋現金・教育費積立の残余
    var optNisaMonthly = Math.max(input.nisaMonthlyMan, alloc.nisaMonthlyMan);
    var optNisaFvLow = futureValueMonthly(optNisaMonthly, rateLow, years);
    var optNisaFvStd = futureValueMonthly(optNisaMonthly, rateStd, years);
    var optNisaFvHigh = futureValueMonthly(optNisaMonthly, rateHigh, years);

    // 現金・教育費枠：教育費支出を差し引いた後の長期残余（安全資産想定）
    var totalCashAndEduSaved =
      input.cashReserveMan +
      (alloc.cashMonthlyMan + alloc.eduMonthlyMan) * 12 * years;
    var residualCash65 = Math.max(
      Math.round(hParams.defenseTargetMan * 0.8),
      Math.round(totalCashAndEduSaved - hParams.educationTargetMan)
    );

    var optimizedLow65 = Math.round(optNisaFvLow + residualCash65);
    var optimizedStd65 = Math.round(optNisaFvStd + residualCash65);
    var optimizedHigh65 = Math.round(optNisaFvHigh + residualCash65);

    var deltaVsCurrentMan = Math.max(0, optimizedStd65 - currentTotal65);

    // 新NISA元本上限1,800万円を上限とした概算非課税メリット（標準年率4.5%ベース）
    var totalPrincipal = Math.min(1800, optNisaMonthly * 12 * years);
    var nisaTaxFreeRatio = optNisaMonthly * 12 * years > 0
      ? Math.min(1, 1800 / (optNisaMonthly * 12 * years))
      : 1;
    var nisaGainStd = Math.max(0, optNisaFvStd * nisaTaxFreeRatio - totalPrincipal);
    var taxBenefitMan = Math.round(nisaGainStd * 0.20315);

    // 5年刻みポイント生成（SVG折れ線用）
    var points = [];
    var stepCount = 5;
    for (var i = 0; i <= stepCount; i++) {
      var y = Math.round((years * i) / stepCount);
      var age = Math.min(65, input.currentAgeMid + y);
      if (i === stepCount) age = 65;
      var cVal = Math.round(
        futureValueMonthly(input.nisaMonthlyMan, rateStd, y) +
        input.cashReserveMan * Math.pow(1.002, y)
      );
      var oNisa = futureValueMonthly(optNisaMonthly, rateStd, y);
      var eduOutflow = (hParams.educationTargetMan > 0 && hParams.educationYears > 0 && y >= hParams.educationYears)
        ? hParams.educationTargetMan
        : 0;
      var oCash = Math.max(
        Math.round(input.cashReserveMan * 0.6),
        input.cashReserveMan + (alloc.cashMonthlyMan + alloc.eduMonthlyMan) * 12 * y - eduOutflow
      );
      var oVal = Math.round(oNisa + oCash);
      points.push({
        yearOffset: y,
        age: age,
        currentMan: cVal,
        optimizedMan: oVal
      });
    }

    var gapVsTargetCurrent = currentTotal65 - hParams.retirementTargetMan;
    var gapVsTargetOptimized = optimizedStd65 - hParams.retirementTargetMan;

    var eduProjectedAtPeak = hParams.educationTargetMan > 0
      ? Math.round(
          Math.max(0, input.cashReserveMan - hParams.defenseTargetMan * 0.5) +
          alloc.eduMonthlyMan * 12 * hParams.educationYears * 1.04
        )
      : 0;
    var eduCoveragePct = hParams.educationTargetMan > 0
      ? clamp(Math.round((eduProjectedAtPeak / hParams.educationTargetMan) * 100), 15, 130)
      : 100;

    return {
      yearsTo65: years,
      retirementTargetMan: hParams.retirementTargetMan,
      educationTargetMan: hParams.educationTargetMan,
      educationYears: hParams.educationYears,
      eduProjectedAtPeakMan: eduProjectedAtPeak,
      eduCoveragePct: eduCoveragePct,
      defenseTargetMan: hParams.defenseTargetMan,
      cashGapMan: Math.max(0, hParams.defenseTargetMan - input.cashReserveMan),
      currentTotal65Man: currentTotal65,
      optimizedLow65Man: optimizedLow65,
      optimizedStd65Man: optimizedStd65,
      optimizedHigh65Man: optimizedHigh65,
      deltaVsCurrentMan: deltaVsCurrentMan,
      taxBenefitMan: taxBenefitMan,
      gapVsTargetCurrentMan: gapVsTargetCurrent,
      gapVsTargetOptimizedMan: gapVsTargetOptimized,
      points: points
    };
  }

  /**
   * 診断ルート判定（R1〜R4）
   */
  function resolveRoute(input, proj) {
    var routeKey;
    if (
      input.priorityGoal === "education_first" ||
      ((input.household === "child2_plus" || input.household === "child_teen") && proj.eduCoveragePct < 85)
    ) {
      routeKey = "R1_EDUCATION_RETIREMENT";
    } else if (input.priorityGoal === "fixed_cost_first" || proj.cashGapMan >= 120) {
      routeKey = "R3_FIXED_COST_BUILDUP";
    } else if (input.priorityGoal === "nisa_allocation") {
      routeKey = "R2_NISA_IDECO_BALANCE";
    } else {
      routeKey = "R4_RETIREMENT_GAP_CHECK";
    }
    return {
      routeKey: routeKey,
      shortCode: routeKey.slice(0, 2)
    };
  }

  /**
   * 5軸家計バランスレーダー（各0〜100整数）
   */
  function computeAxes(input, proj, alloc) {
    var defenseScore = clamp(
      Math.round((input.cashReserveMan / Math.max(100, proj.defenseTargetMan)) * 78 + 14),
      28,
      98
    );

    var nisaScoreMap = { zero: 34, "1_3": 56, "3_5": 72, "5_10": 86, "10_plus": 95 };
    var nisaScore = nisaScoreMap[input.monthlyNisa] || 56;
    if (input.ageBand === "20s" || input.ageBand === "30s") {
      nisaScore = clamp(nisaScore + 4, 30, 98);
    }

    var eduScore = proj.educationTargetMan === 0
      ? 86
      : clamp(Math.round(proj.eduCoveragePct * 0.82 + 12), 32, 98);

    var retireRatio = proj.optimizedStd65Man / Math.max(1000, proj.retirementTargetMan);
    var retireScore = clamp(Math.round(retireRatio * 68 + 18), 32, 98);

    var surplusMap = { under_3: 48, "3_5": 66, "5_8": 80, "8_plus": 92 };
    var flexScore = clamp(
      (surplusMap[input.monthlySurplus] || 66) + (alloc.fixedCostSavingsMan >= 2.0 ? 4 : 0),
      35,
      98
    );

    return [
      { key: "defense", label: "生活防衛余力", score: defenseScore },
      { key: "nisa", label: "新NISA活用度", score: nisaScore },
      { key: "education", label: "教育費準備度", score: eduScore },
      { key: "retirement", label: "老後資金見通し", score: retireScore },
      { key: "flexibility", label: "家計余力・柔軟性", score: flexScore }
    ];
  }

  function buildPlanMemo(result) {
    var p = result.projection;
    var a = result.allocation;
    var lines = [
      "【新NISA・教育費・老後資金 家計バランス診断 相談準備メモ】",
      "■ 診断タイプ：" + result.profile.name + "（" + result.routeInfo.shortCode + " ／ RANK " + result.rank + "・総合スコア " + result.overallScore + "/100）",
      "■ 入力条件：" + result.labels.ageBand + " ／ " + result.labels.household + " ／ 現在の新NISA：" + result.labels.monthlyNisa + " ／ 現金預金：" + result.labels.cashReserve + " ／ 月間余力：" + result.labels.monthlySurplus + " ／ 優先テーマ：" + result.labels.priorityGoal,
      "",
      "■ 推奨3バケツ月額配分（固定費見直し目安 +" + a.fixedCostSavingsMan + "万円/月を考慮・合計 約" + a.totalMonthlyBudgetMan + "万円/月）：",
      "  - 生活防衛・短期現金：" + a.cashPct + "%（約" + a.cashMonthlyMan + "万円/月）",
      "  - 教育費準備枠：" + a.eduPct + "%（約" + a.eduMonthlyMan + "万円/月）",
      "  - 新NISA・老後資金枠：" + a.nisaPct + "%（約" + a.nisaMonthlyMan + "万円/月）",
      "",
      "■ 65歳時点の概算資産見通し（残り約" + p.yearsTo65 + "年・標準年率4.5%想定）：",
      "  - 現在ペース継続目安：約" + p.currentTotal65Man.toLocaleString("ja-JP") + "万円",
      "  - 最適化コース目安：約" + p.optimizedStd65Man.toLocaleString("ja-JP") + "万円（保守3% 約" + p.optimizedLow65Man.toLocaleString("ja-JP") + "万 〜 積極6% 約" + p.optimizedHigh65Man.toLocaleString("ja-JP") + "万）",
      "  - 現在ペース比の改善幅：+" + p.deltaVsCurrentMan.toLocaleString("ja-JP") + "万円 ／ 新NISA非課税メリット概算：約" + p.taxBenefitMan.toLocaleString("ja-JP") + "万円",
      "",
      "■ 5軸家計バランススコア：",
      result.axes.map(function (ax) { return "  - " + ax.label + "：" + ax.score + "/100"; }).join("\n"),
      "",
      "■ 優先実行3ステップ："
    ];

    result.nextSteps.forEach(function (st, idx) {
      lines.push("  [ ] STEP " + (idx + 1) + "（" + st.period + "）" + st.title + "：" + st.detail);
    });

    lines.push("");
    lines.push("※一般公開税率・想定利回りベースの概算試算です。個別のFP相談・投資助言・運用成果保証ではありません。");
    return lines.join("\n");
  }

  function evaluate(rawInput, config) {
    if (!config || !config.profiles || !config.optionLabels) {
      throw new Error("config with profiles and optionLabels is required");
    }

    var input = normalizeInput(rawInput);
    var hParams = HOUSEHOLD_PARAMS[input.household] || HOUSEHOLD_PARAMS.child1_young;
    var allocation = computeRecommendedAllocation(input, hParams);
    var projection = computeProjection(input, hParams, allocation);
    var routeBase = resolveRoute(input, projection);
    var rawRoute = (config.routes && config.routes[routeBase.routeKey]) ? config.routes[routeBase.routeKey] : null;
    var routeInfo = {
      routeKey: routeBase.routeKey,
      shortCode: routeBase.shortCode,
      route: rawRoute
    };

    var profile = config.profiles[routeBase.routeKey] || config.profiles.R1_EDUCATION_RETIREMENT;
    var axes = computeAxes(input, projection, allocation);

    var avgScore = axes.reduce(function (sum, ax) { return sum + ax.score; }, 0) / axes.length;
    var overallScore = clamp(Math.round(avgScore), 38, 98);
    var rank = overallScore >= 82 ? "S" : (overallScore >= 70 ? "A" : (overallScore >= 58 ? "B" : "C"));
    var rankLabel = rank === "S"
      ? "バランス良好・非課税枠最大化フェーズ"
      : (rank === "A" ? "配分微調整で大きく伸びる好機" : (rank === "B" ? "時期整理と固定費見直しが効く段階" : "生活防衛資金と家計棚卸し最優先"));

    var ol = config.optionLabels;
    var labels = {
      ageBand: ol.ageBand[input.ageBand] || input.ageBand,
      household: ol.household[input.household] || input.household,
      monthlyNisa: ol.monthlyNisa[input.monthlyNisa] || input.monthlyNisa,
      cashReserve: ol.cashReserve[input.cashReserve] || input.cashReserve,
      monthlySurplus: ol.monthlySurplus[input.monthlySurplus] || input.monthlySurplus,
      priorityGoal: ol.priorityGoal[input.priorityGoal] || input.priorityGoal
    };

    var summaryComment;
    if (projection.cashGapMan >= 120) {
      summaryComment = "まずは生活防衛資金（目安" + projection.defenseTargetMan + "万円）までの不足約" + projection.cashGapMan + "万円を最優先で確保しつつ、新NISAは無理のない少額から継続する設計が安全です。";
    } else if (projection.educationTargetMan > 0) {
      summaryComment = "教育費ピーク（約" + projection.educationYears + "年後・目安" + projection.educationTargetMan + "万円）と65歳老後資金を色分けし、月" + allocation.totalMonthlyBudgetMan + "万円を3バケツへ自動配分する設計が有効です。";
    } else {
      summaryComment = "教育費負担がない強みを活かし、生活防衛資金を確保したうえで新NISA長期積立（月" + allocation.nisaMonthlyMan + "万円目安）へ集中すると65歳見通しが大きく改善します。";
    }

    var preChecklist = (rawRoute && Array.isArray(rawRoute.preCheckItems) && rawRoute.preCheckItems.length >= 3)
      ? rawRoute.preCheckItems.slice(0, 3)
      : [
          "直近1ヶ月の固定費（住居・保険・通信・サブスク）をざっくり4行でメモしておくこと",
          "教育費・住宅・老後など大きな支出が発生する時期（何年後か）を書き出しておくこと",
          "無理に金融商品を契約せず、まずライフプラン表と現状ギャップの整理から始めること"
        ];

    var result = {
      input: input,
      labels: labels,
      routeKey: routeInfo.routeKey,
      routeInfo: routeInfo,
      profile: profile,
      allocation: allocation,
      projection: projection,
      axes: axes,
      overallScore: overallScore,
      rank: rank,
      rankLabel: rankLabel,
      summaryComment: summaryComment,
      nextSteps: profile.nextSteps,
      preChecklist: preChecklist
    };

    result.planMemo = buildPlanMemo(result);
    return result;
  }

  return {
    VALID_AGE_BAND: VALID_AGE_BAND,
    VALID_HOUSEHOLD: VALID_HOUSEHOLD,
    VALID_MONTHLY_NISA: VALID_MONTHLY_NISA,
    VALID_CASH_RESERVE: VALID_CASH_RESERVE,
    VALID_MONTHLY_SURPLUS: VALID_MONTHLY_SURPLUS,
    VALID_PRIORITY_GOAL: VALID_PRIORITY_GOAL,
    normalizeInput: normalizeInput,
    futureValueMonthly: futureValueMonthly,
    evaluate: evaluate
  };
});
