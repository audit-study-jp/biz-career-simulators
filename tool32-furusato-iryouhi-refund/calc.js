/* tool32-furusato-iryouhi-refund/calc.js
 * 一般公開されている税率・控除基準に基づく参考概算エンジン（外部依存ゼロ・ブラウザ内完結）
 * 税理士法上の個別税務相談・税務代理には該当しません。
 */
(function (root) {
  "use strict";

  function calcSalaryDeductionYen(salaryYen) {
    if (salaryYen <= 1625000) return 550000;
    if (salaryYen <= 1800000) return Math.round(salaryYen * 0.4 - 100000);
    if (salaryYen <= 3600000) return Math.round(salaryYen * 0.3 + 80000);
    if (salaryYen <= 6600000) return Math.round(salaryYen * 0.2 + 440000);
    if (salaryYen <= 8500000) return Math.round(salaryYen * 0.1 + 1100000);
    return 1950000;
  }

  function getIncomeTaxRate(taxableYen) {
    if (taxableYen <= 1950000) return 0.05;
    if (taxableYen <= 3300000) return 0.10;
    if (taxableYen <= 6950000) return 0.20;
    if (taxableYen <= 9000000) return 0.23;
    if (taxableYen <= 18000000) return 0.33;
    if (taxableYen <= 40000000) return 0.40;
    return 0.45;
  }

  function getFamilyDeductions(familyType) {
    switch (familyType) {
      case "spouse":
        return { it: 380000, rt: 330000, label: "配偶者控除あり（扶養なし）" };
      case "child_high":
        return { it: 760000, rt: 660000, label: "夫婦＋高校生1人" };
      case "child_uni":
        return { it: 1010000, rt: 780000, label: "夫婦＋大学生1人" };
      case "single_dual":
      default:
        return { it: 0, rt: 0, label: "独身または共働き（扶養なし）" };
    }
  }

  function clamp(num, min, max, fallback) {
    var n = Number(num);
    if (!isFinite(n)) return fallback;
    return Math.max(min, Math.min(max, n));
  }

  function calculate(input) {
    var salaryMan = clamp(input && input.salaryMan, 200, 2000, 600);
    var furusatoMan = clamp(input && input.furusatoMan, 0, 30, 6);
    var medicalMan = clamp(input && input.medicalMan, 0, 60, 15);
    var familyType = (input && input.familyType) || "single_dual";
    var muniCount = (input && input.muniCount) || "under5";
    var extraFiling = (input && input.extraFiling) || "none";

    var salaryYen = Math.round(salaryMan * 10000);
    var furusatoYen = Math.round(furusatoMan * 10000);
    var medicalYen = Math.round(medicalMan * 10000);

    var salaryDedYen = calcSalaryDeductionYen(salaryYen);
    var totalIncomeYen = Math.max(0, salaryYen - salaryDedYen);
    var socialInsYen = Math.min(Math.round(salaryYen * 0.145), 1850000);
    var fam = getFamilyDeductions(familyType);

    var taxableIncomeIT = Math.max(0, Math.floor((totalIncomeYen - socialInsYen - 480000 - fam.it) / 1000) * 1000);
    var taxableIncomeRT = Math.max(0, Math.floor((totalIncomeYen - socialInsYen - 430000 - fam.rt) / 1000) * 1000);

    var baseTaxRate = getIncomeTaxRate(taxableIncomeIT);
    var effIncomeTaxRate = baseTaxRate * 1.021;

    // 医療費控除（一般公開基準：10万円または総所得金額等5%のいずれか低い額を超過する部分、上限200万円）
    var medicalThreshold = Math.min(100000, Math.round(totalIncomeYen * 0.05));
    var medicalDeductionYen = Math.min(2000000, Math.max(0, medicalYen - medicalThreshold));
    var medicalIncomeTaxRefundYen = Math.round(medicalDeductionYen * effIncomeTaxRate);
    var medicalResidentTaxCutYen = Math.round(medicalDeductionYen * 0.10);
    var medicalTotalBenefitYen = medicalIncomeTaxRefundYen + medicalResidentTaxCutYen;

    // 医療費控除反映後の住民税所得割からふるさと納税控除上限目安を算出
    var rtTaxableAfterMed = Math.max(0, taxableIncomeRT - medicalDeductionYen);
    var residentTaxIncomeLevy = Math.round(rtTaxableAfterMed * 0.10);
    var denom = Math.max(0.35, 0.90 - effIncomeTaxRate);
    var rawLimitYen = Math.round((residentTaxIncomeLevy * 0.20) / denom + 2000);
    var furusatoLimitYen = Math.max(2000, Math.floor(rawLimitYen / 1000) * 1000);

    var remainingLimitYen = Math.max(0, furusatoLimitYen - furusatoYen);
    var overLimitYen = Math.max(0, furusatoYen - furusatoLimitYen);

    var effectiveFurusatoBase = Math.max(0, Math.min(furusatoYen, furusatoLimitYen) - 2000);
    var furusatoITRefundYen = Math.round(effectiveFurusatoBase * effIncomeTaxRate);
    var furusatoRTCutYen = Math.max(0, effectiveFurusatoBase - furusatoITRefundYen);

    // ワンストップ特例 無効化リスク判定
    var invalidReasons = [];
    if (muniCount === "over6") {
      invalidReasons.push("寄附先が6自治体以上（ワンストップ特例の上限5自治体を超過）");
    }
    if (medicalDeductionYen > 0) {
      invalidReasons.push("医療費控除の申告あり（確定申告を行うとワンストップ申請はすべて無効化）");
    }
    if (extraFiling === "sidejob20") {
      invalidReasons.push("副業所得20万円超（確定申告義務あり・ワンストップ特例は無効化）");
    } else if (extraFiling === "housing_stock") {
      invalidReasons.push("住宅ローン控除初年度・株の損益通算等あり（確定申告のためワンストップ無効化）");
    }

    var filingRequired = invalidReasons.length > 0;

    // ワンストップ特例のみ vs 確定申告 の総税軽減比較
    var onestopBenefitYen = (muniCount === "under5" && extraFiling === "none") ? effectiveFurusatoBase : 0;
    var filingTotalBenefitYen = effectiveFurusatoBase + medicalTotalBenefitYen;
    var filingAdvantageYen = Math.max(0, filingTotalBenefitYen - onestopBenefitYen);

    var verdictCode = filingRequired ? "FILING_REQUIRED" : "ONESTOP_OK";
    var verdictBadge = filingRequired
      ? "確定申告が必要（ワンストップ特例は無効化）"
      : "ワンストップ特例で完結OK（1/10必着）";
    var verdictHeadline = filingRequired
      ? (medicalTotalBenefitYen > 0
          ? "確定申告で医療費控除＋ふるさと納税の合計 約" + Math.round(filingTotalBenefitYen / 1000) / 10 + "万円 軽減目安"
          : "ワンストップ特例は無効化されるため、全自治体分を確定申告へ再計上が必要です")
      : (remainingLimitYen >= 5000
          ? "ワンストップ特例で完結OK｜年末までにあと約" + Math.floor(remainingLimitYen / 1000) / 10 + "万円の枠余りあり"
          : "ワンストップ特例で完結OK｜ふるさと納税上限ラインを効率よく活用できています");

    return {
      input: {
        salaryMan: salaryMan,
        familyType: familyType,
        familyLabel: fam.label,
        furusatoMan: furusatoMan,
        muniCount: muniCount,
        medicalMan: medicalMan,
        extraFiling: extraFiling
      },
      taxRatePct: Math.round(baseTaxRate * 100),
      effIncomeTaxRatePct: Math.round(effIncomeTaxRate * 1000) / 10,
      furusatoLimitYen: furusatoLimitYen,
      remainingLimitYen: remainingLimitYen,
      overLimitYen: overLimitYen,
      effectiveFurusatoBenefitYen: effectiveFurusatoBase,
      furusatoITRefundYen: furusatoITRefundYen,
      furusatoRTCutYen: furusatoRTCutYen,
      medicalThresholdYen: medicalThreshold,
      medicalDeductionYen: medicalDeductionYen,
      medicalIncomeTaxRefundYen: medicalIncomeTaxRefundYen,
      medicalResidentTaxCutYen: medicalResidentTaxCutYen,
      medicalTotalBenefitYen: medicalTotalBenefitYen,
      onestopBenefitYen: onestopBenefitYen,
      filingTotalBenefitYen: filingTotalBenefitYen,
      filingAdvantageYen: filingAdvantageYen,
      filingRequired: filingRequired,
      invalidReasons: invalidReasons,
      verdictCode: verdictCode,
      verdictBadge: verdictBadge,
      verdictHeadline: verdictHeadline
    };
  }

  root.Tool32Calc = {
    calculate: calculate
  };
})(typeof window !== "undefined" ? window : globalThis);
