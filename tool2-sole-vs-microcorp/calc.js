(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.Tool2Calc = factory();
  }
}(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var ADVISOR_COST_MIN_YEN = 200000;
  var ADVISOR_COST_MID_YEN = 250000;
  var ADVISOR_COST_MAX_YEN = 300000;
  var CORP_PER_CAPITA_TAX_YEN = 70000; // 法人住民税均等割の標準目安

  var HOUSEHOLD_LABELS = {
    single: "単身（扶養なし）",
    spouse_1: "配偶者あり（扶養1人目安）",
    dependents_2plus: "扶養2人以上"
  };

  var AGE_LABELS = {
    under40: "40歳未満（介護保険なし）",
    age40_64: "40〜64歳（介護保険あり）"
  };

  // URLを持たない純粋ルート構造ルール（単体デモ版クリーン保証用）
  var DEFAULT_TAX_ROUTE_RULES = [
    { routeId: "T1_MICROCORP_ADVANTAGE", priority: 10, match: { resultPattern: ["microcorp_advantage"] } },
    { routeId: "T2_SOLE_PROPRIETOR_OPTIMIZE", priority: 20, match: { resultPattern: ["sole_proprietor_optimize"] } },
    { routeId: "T3_PRE_LAUNCH_OPENING", priority: 30, match: { resultPattern: ["pre_launch_opening"] } },
    { routeId: "T4_HOUSEHOLD_CASHFLOW_FP_FIRST", priority: 40, match: { resultPattern: ["household_cashflow_fp_first"] } },
    { routeId: "T5_FIXED_COST_INSURANCE_REVIEW", priority: 50, match: { resultPattern: ["fixed_cost_insurance_review"] } }
  ];

  function clamp(num, min, max) {
    return Math.min(Math.max(num, min), max);
  }

  function toMan1(yen) {
    return Math.round((yen / 10000) * 10) / 10;
  }

  /**
   * 給与所得控除（円） - 2026年一般公開基準モデル
   */
  function calcEmploymentDeductionYen(grossYen) {
    if (grossYen <= 0) return 0;
    if (grossYen <= 1625000) return Math.min(grossYen, 550000);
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
   * 住民税（所得割10% + 均等割5,000円）
   */
  function calcResidentTaxYen(taxableYen) {
    var t = Math.floor(Math.max(0, taxableYen) / 1000) * 1000;
    if (t <= 0) return 0;
    return Math.floor(t * 0.10) + 5000;
  }

  /**
   * 個人事業税目安（標準業種5%・事業主控除290万円）
   */
  function calcBusinessTaxYen(businessProfitBeforeBlueYen) {
    var taxable = Math.max(0, businessProfitBeforeBlueYen - 2900000);
    return Math.floor(taxable * 0.05);
  }

  /**
   * 国民健康保険（標準自治体モデル・2026年賦課限度額キャップ適用）
   */
  function calcNationalHealthInsuranceYen(netIncomeYen, household, ageGroup) {
    var members = household === "single" ? 1 : household === "spouse_1" ? 2 : 3;
    var adultMembers = household === "single" ? 1 : 2;
    var baseIncome = Math.max(0, netIncomeYen - 430000);

    var medical = Math.min(650000, Math.round(baseIncome * 0.077 + members * 47000));
    var support = Math.min(240000, Math.round(baseIncome * 0.025 + members * 17000));
    var care = ageGroup === "age40_64"
      ? Math.min(170000, Math.round(baseIncome * 0.022 + adultMembers * 16000))
      : 0;

    return medical + support + care;
  }

  /**
   * 国民年金（2026年標準目安 月額16,980円×12ヶ月）
   */
  function calcNationalPensionYen(household) {
    var payers = household === "single" ? 1 : 2;
    return payers * 16980 * 12;
  }

  /**
   * 協会けんぽ＋厚生年金の標準報酬月額マッピング（下限・近似等級を反映）
   */
  function getStandardHealthBaseMonthly(monthlyYen) {
    var grades = [58000, 68000, 78000, 88000, 98000, 104000, 110000, 118000, 126000, 134000, 142000, 150000, 160000];
    for (var i = 0; i < grades.length; i++) {
      if (monthlyYen <= grades[i] + 3000) return grades[i];
    }
    return Math.min(1390000, Math.round(monthlyYen / 10000) * 10000);
  }

  function getStandardPensionBaseMonthly(monthlyYen) {
    if (monthlyYen < 93000) return 88000;
    var grades = [98000, 104000, 110000, 118000, 126000, 134000, 142000, 150000, 160000];
    for (var i = 0; i < grades.length; i++) {
      if (monthlyYen <= grades[i] + 3000) return grades[i];
    }
    return Math.min(650000, Math.round(monthlyYen / 10000) * 10000);
  }

  /**
   * マイクロ法人 社会保険料（協会けんぽ東京標準目安 + 厚生年金 + 子ども子育て拠出金）
   */
  function calcCorpSocialInsuranceYen(officerMonthlyYen, ageGroup) {
    var healthBase = getStandardHealthBaseMonthly(officerMonthlyYen);
    var pensionBase = getStandardPensionBaseMonthly(officerMonthlyYen);

    var healthRateTotal = ageGroup === "age40_64" ? 0.1158 : 0.0998;
    var pensionRateTotal = 0.183;
    var childRateEmployer = 0.0036;

    var healthEmployee = Math.round(healthBase * 12 * (healthRateTotal / 2));
    var healthEmployer = Math.round(healthBase * 12 * (healthRateTotal / 2));
    var pensionEmployee = Math.round(pensionBase * 12 * (pensionRateTotal / 2));
    var pensionEmployer = Math.round(pensionBase * 12 * (pensionRateTotal / 2));
    var childEmployer = Math.round(pensionBase * 12 * childRateEmployer);

    return {
      healthBaseMonthlyYen: healthBase,
      pensionBaseMonthlyYen: pensionBase,
      employeeTotalYen: healthEmployee + pensionEmployee,
      employerTotalYen: healthEmployer + pensionEmployer + childEmployer,
      grandTotalYen: healthEmployee + pensionEmployee + healthEmployer + pensionEmployer + childEmployer
    };
  }

  function getFamilyDeductions(household) {
    if (household === "spouse_1") {
      return { incomeTaxYen: 380000, residentTaxYen: 330000 };
    }
    if (household === "dependents_2plus") {
      return { incomeTaxYen: 760000, residentTaxYen: 660000 };
    }
    return { incomeTaxYen: 0, residentTaxYen: 0 };
  }

  /**
   * 試算結果と入力条件から 5つの結果パターン（T1〜T5）を決定
   */
  function determineResultPattern(verdictZone, businessIncomeMan, blueKey, household, ageGroup, netDiffMidYen) {
    var safeNetDiffYen = Number(netDiffMidYen) || 0;
    // 白色申告・開業準備中で所得500万円以下、または法人化メリット非該当かつ青色65万円未適用 → 開業・青色準備フェーズ
    if ((blueKey === "0" && businessIncomeMan <= 500) || (verdictZone !== "microcorp_consider" && blueKey !== "65")) {
      return "pre_launch_opening";
    }
    // 維持費込みで明確なメリット（年+20万円以上、または事業所得600万円以上で法人化検討ゾーン） → マイクロ法人化検討
    if (verdictZone === "microcorp_consider" && (safeNetDiffYen >= 200000 || businessIncomeMan >= 600)) {
      return "microcorp_advantage";
    }
    // 法人化メリットが限定的・見送りゾーンで扶養2人以上、または40歳未満配偶者あり → 家計全体キャッシュフロー点検優先
    if (household === "dependents_2plus" || (household === "spouse_1" && ageGroup === "under40")) {
      return "household_cashflow_fp_first";
    }
    // 法人化メリットが限定的・見送りゾーンで40〜64歳（介護保険加算帯） → 固定費・生命保険点検
    if (ageGroup === "age40_64") {
      return "fixed_cost_insurance_review";
    }
    // その他（単身・青色申告実施中など） → 個人事業主のまま青色申告・経理最適化
    return "sole_proprietor_optimize";
  }

  /**
   * 5ルート決定木（T1〜T5）を priority 昇順で解決
   */
  function resolveTaxRoute(resultPattern, routes) {
    var list = (Array.isArray(routes) && routes.length > 0 ? routes : DEFAULT_TAX_ROUTE_RULES)
      .slice()
      .sort(function (a, b) { return a.priority - b.priority; });

    for (var i = 0; i < list.length; i++) {
      var r = list[i];
      if (r.match && Array.isArray(r.match.resultPattern) && r.match.resultPattern.indexOf(resultPattern) !== -1) {
        return r;
      }
    }
    return list[0];
  }

  /**
   * メイン比較シミュレーション
   */
  function simulate(rawInput, routes) {
    var src = rawInput || {};
    var businessIncomeMan = clamp(Number(src.businessIncome) || 700, 300, 2000);
    var blueKey = String(src.blueDeduction !== undefined ? src.blueDeduction : "65");
    var blueDeductionMan = blueKey === "65" ? 65 : blueKey === "10" ? 10 : 0;
    var household = HOUSEHOLD_LABELS[src.household] ? src.household : "single";
    var ageGroup = AGE_LABELS[src.ageGroup] ? src.ageGroup : "under40";
    var officerMonthlyMan = clamp(Number(src.officerMonthlySalary) || 7, 4.5, 15);

    var businessIncomeYen = Math.round(businessIncomeMan * 10000);
    var blueDeductionYen = blueDeductionMan * 10000;
    var officerMonthlyYen = Math.round(officerMonthlyMan * 10000);
    var famDed = getFamilyDeductions(household);

    // パターンA：個人事業主のみ
    var netBizA = Math.max(0, businessIncomeYen - blueDeductionYen);
    var pensionA = calcNationalPensionYen(household);
    var nhiA = calcNationalHealthInsuranceYen(netBizA, household, ageGroup);
    var socialA = pensionA + nhiA;

    var taxableIncomeA = Math.max(0, netBizA - socialA - 480000 - famDed.incomeTaxYen);
    var incomeTaxA = calcIncomeTaxYen(taxableIncomeA);

    var taxableResidentA = Math.max(0, netBizA - socialA - 430000 - famDed.residentTaxYen);
    var residentTaxA = calcResidentTaxYen(taxableResidentA);

    var bizTaxA = calcBusinessTaxYen(businessIncomeYen);
    var totalTaxA = incomeTaxA + residentTaxA + bizTaxA;
    var takeHomeA = Math.max(0, businessIncomeYen - totalTaxA - socialA);

    // パターンB：個人事業主＋マイクロ法人併用（二刀流モデル）
    var corpSocial = calcCorpSocialInsuranceYen(officerMonthlyYen, ageGroup);
    var salaryAnnualYen = officerMonthlyYen * 12;

    var corpCostNeedYen = salaryAnnualYen + corpSocial.employerTotalYen + CORP_PER_CAPITA_TAX_YEN;
    var corpWarning = false;
    var actualSalaryAnnualYen = salaryAnnualYen;
    if (corpCostNeedYen > businessIncomeYen) {
      corpWarning = true;
      actualSalaryAnnualYen = Math.max(0, businessIncomeYen - corpSocial.employerTotalYen - CORP_PER_CAPITA_TAX_YEN);
    }

    var remainingBizBeforeBlueYen = Math.max(0, businessIncomeYen - actualSalaryAnnualYen - corpSocial.employerTotalYen - CORP_PER_CAPITA_TAX_YEN);
    var remainingBizNetYen = Math.max(0, remainingBizBeforeBlueYen - blueDeductionYen);

    var salaryDeductionYen = calcEmploymentDeductionYen(actualSalaryAnnualYen);
    var earnedIncomeB = Math.max(0, actualSalaryAnnualYen - salaryDeductionYen);
    var totalPersonalIncomeB = remainingBizNetYen + earnedIncomeB;

    var taxableIncomeB = Math.max(0, totalPersonalIncomeB - corpSocial.employeeTotalYen - 480000 - famDed.incomeTaxYen);
    var incomeTaxB = calcIncomeTaxYen(taxableIncomeB);

    var taxableResidentB = Math.max(0, totalPersonalIncomeB - corpSocial.employeeTotalYen - 430000 - famDed.residentTaxYen);
    var residentTaxB = calcResidentTaxYen(taxableResidentB);

    var bizTaxB = calcBusinessTaxYen(remainingBizBeforeBlueYen);
    var totalTaxB = incomeTaxB + residentTaxB + bizTaxB + CORP_PER_CAPITA_TAX_YEN;
    var totalSocialB = corpSocial.grandTotalYen;

    var takeHomeB_beforeAdvisor = Math.max(0, businessIncomeYen - totalTaxB - totalSocialB);
    var takeHomeB_afterAdvisor = Math.max(0, takeHomeB_beforeAdvisor - ADVISOR_COST_MID_YEN);

    var grossDiffYen = takeHomeB_beforeAdvisor - takeHomeA;
    var netDiffMidYen = takeHomeB_afterAdvisor - takeHomeA;
    var netDiffOptimisticYen = (takeHomeB_beforeAdvisor - ADVISOR_COST_MIN_YEN) - takeHomeA;
    var netDiffConservativeYen = (takeHomeB_beforeAdvisor - ADVISOR_COST_MAX_YEN) - takeHomeA;

    var verdictZone = "sole_recommended";
    var verdictBadge = "";
    var verdictTitle = "";
    var verdictComment = "";

    if (netDiffMidYen >= 50000) {
      verdictZone = "microcorp_consider";
      verdictBadge = "法人化検討ゾーン";
      verdictTitle = "維持費目安（年25万円）を差し引いても、年間 約+" + toMan1(netDiffMidYen) + "万円 のメリット見込み";
      verdictComment = "社会保険料と税金の軽減幅（維持費控除前 約+" + toMan1(grossDiffYen) + "万円）が、税理士決算・事務維持コスト目安（年20〜30万円）を上回る試算です。実務上の事業区分や将来の年金額の変化も含め、税理士へ具体条件を確認する価値が高い水準です。";
    } else if (netDiffMidYen >= -50000) {
      verdictZone = "breakeven";
      verdictBadge = "損益分岐ライン付近（慎重検討）";
      verdictTitle = "維持費目安を含めると年間差額は 約" + (netDiffMidYen >= 0 ? "+" : "") + toMan1(netDiffMidYen) + "万円 と拮抗しています";
      verdictComment = "税・社保ベースでは約" + (grossDiffYen >= 0 ? "+" : "") + toMan1(grossDiffYen) + "万円の差が出ますが、税理士決算・事務コスト（年20〜30万円目安）と経理の手間を含めるとほぼ損益分岐ラインです。今後の所得拡大見込みや顧問料水準とあわせて慎重に比較してください。";
    } else {
      verdictZone = "sole_recommended";
      verdictBadge = "個人事業主の継続が有利な可能性";
      verdictTitle = "法人維持費を含めると、個人事業主のままが年間 約" + toMan1(Math.abs(netDiffMidYen)) + "万円 有利な試算";
      verdictComment = "法人住民税均等割（年7万円目安）および税理士決算・法人維持コスト（年20〜30万円目安）を含めると、現時点の所得・条件では個人事業主のまま継続したほうが手取りが残りやすい試算です。まずは青色申告65万円控除や帳簿・経費整理の最適化を優先することをおすすめします。";
    }

    var resultPattern = determineResultPattern(verdictZone, businessIncomeMan, blueKey, household, ageGroup, netDiffMidYen);
    var resolvedRoute = resolveTaxRoute(resultPattern, routes);

    return {
      input: {
        businessIncome: businessIncomeMan,
        blueDeduction: blueKey,
        household: household,
        ageGroup: ageGroup,
        officerMonthlySalary: officerMonthlyMan
      },
      labels: {
        household: HOUSEHOLD_LABELS[household],
        ageGroup: AGE_LABELS[ageGroup]
      },
      patternA: {
        incomeTaxMan: toMan1(incomeTaxA),
        residentTaxMan: toMan1(residentTaxA),
        businessTaxMan: toMan1(bizTaxA),
        totalTaxMan: toMan1(totalTaxA),
        nationalPensionMan: toMan1(pensionA),
        nhiMan: toMan1(nhiA),
        totalSocialMan: toMan1(socialA),
        takeHomeMan: toMan1(takeHomeA)
      },
      patternB: {
        officerAnnualMan: toMan1(actualSalaryAnnualYen),
        healthBaseMonthlyMan: toMan1(corpSocial.healthBaseMonthlyYen),
        pensionBaseMonthlyMan: toMan1(corpSocial.pensionBaseMonthlyYen),
        incomeTaxMan: toMan1(incomeTaxB),
        residentTaxMan: toMan1(residentTaxB),
        businessTaxMan: toMan1(bizTaxB),
        corpPerCapitaTaxMan: toMan1(CORP_PER_CAPITA_TAX_YEN),
        totalTaxMan: toMan1(totalTaxB),
        socialEmployeeMan: toMan1(corpSocial.employeeTotalYen),
        socialEmployerMan: toMan1(corpSocial.employerTotalYen),
        totalSocialMan: toMan1(totalSocialB),
        advisorCostMidMan: toMan1(ADVISOR_COST_MID_YEN),
        advisorCostRangeText: "20〜30万円",
        takeHomeBeforeAdvisorMan: toMan1(takeHomeB_beforeAdvisor),
        takeHomeAfterAdvisorMan: toMan1(takeHomeB_afterAdvisor),
        corpWarning: corpWarning
      },
      diff: {
        grossDiffMan: toMan1(grossDiffYen),
        netDiffMidMan: toMan1(netDiffMidYen),
        netDiffOptimisticMan: toMan1(netDiffOptimisticYen),
        netDiffConservativeMan: toMan1(netDiffConservativeYen),
        socialSavingMan: toMan1(socialA - totalSocialB),
        taxDiffMan: toMan1(totalTaxA - totalTaxB)
      },
      verdict: {
        zone: verdictZone,
        badge: verdictBadge,
        title: verdictTitle,
        comment: verdictComment
      },
      resultPattern: resultPattern,
      routeId: resolvedRoute.routeId,
      resolvedRoute: resolvedRoute
    };
  }

  return {
    simulate: simulate,
    determineResultPattern: determineResultPattern,
    resolveTaxRoute: resolveTaxRoute,
    calcNationalHealthInsuranceYen: calcNationalHealthInsuranceYen,
    calcCorpSocialInsuranceYen: calcCorpSocialInsuranceYen,
    calcIncomeTaxYen: calcIncomeTaxYen,
    calcBusinessTaxYen: calcBusinessTaxYen
  };
}));
