(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.DoctorHighclassCalc = factory();
  }
}(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var ROLE_TYPES = {
    fulltime_doctor: {
      label: "常勤勤務医（病院・クリニック・管理職含む）",
      shortLabel: "常勤勤務医",
      isDoctor: true,
      scenarioCTitle: "週4日時短常勤＋定期非常勤併用",
      scenarioCSub: "週4日常勤（約80%相当）＋週1日定期非常勤の外勤モデル"
    },
    hybrid_doctor: {
      label: "常勤＋非常勤/スポット併用・定期非常勤メインの医師",
      shortLabel: "非常勤・併用医師",
      isDoctor: true,
      scenarioCTitle: "週4日時短常勤＋定期非常勤最適化",
      scenarioCSub: "単価と勤務曜日を最適化した定期非常勤・併用モデル"
    },
    highclass_exec: {
      label: "ハイクラス総合職・管理職・専門職",
      shortLabel: "ハイクラス総合職",
      isDoctor: false,
      scenarioCTitle: "ハイクラス常勤＋専門顧問・副業併用",
      scenarioCSub: "本業常勤の条件見直し＋専門アドバイザリー/副業併用モデル"
    }
  };

  var DUTY_WORKLOADS = {
    light_qol: {
      label: "週4日相当・当直なし（目安 34h/週）",
      shortLabel: "週4日・当直なし（34h/週）",
      weeklyHours: 34,
      qolScore: 94,
      flexBase: 84
    },
    spot_parallel: {
      label: "定期非常勤・外勤/スポット月4〜8回併用（目安 42h/週）",
      shortLabel: "定期非常勤・併用（42h/週）",
      weeklyHours: 42,
      qolScore: 78,
      flexBase: 90
    },
    standard_full: {
      label: "週4.5〜5日・当直月1〜2回（目安 45h/週）",
      shortLabel: "標準常勤・当直月1〜2回（45h/週）",
      weeklyHours: 45,
      qolScore: 60,
      flexBase: 64
    },
    heavy_duty: {
      label: "週5日＋当直/オンコール月3〜4回（目安 56h/週）",
      shortLabel: "高負荷常勤・当直月3〜4回（56h/週）",
      weeklyHours: 56,
      qolScore: 28,
      flexBase: 40
    }
  };

  var TARGET_AREAS = {
    tokyo_kanto: {
      label: "首都圏（東京・神奈川・埼玉・千葉）",
      shortLabel: "首都圏",
      doctorMult: 1.04,
      execMult: 1.12,
      doctorPartTimeAnnualMan: 430,
      execSideAnnualMan: 260,
      doctorDemand: 76,
      execDemand: 92
    },
    kansai: {
      label: "関西圏（大阪・京都・兵庫等）",
      shortLabel: "関西圏",
      doctorMult: 1.06,
      execMult: 1.09,
      doctorPartTimeAnnualMan: 450,
      execSideAnnualMan: 230,
      doctorDemand: 80,
      execDemand: 84
    },
    major_metro: {
      label: "主要都市圏（東海・福岡・札幌・仙台等）",
      shortLabel: "主要都市圏",
      doctorMult: 1.09,
      execMult: 1.07,
      doctorPartTimeAnnualMan: 460,
      execSideAnnualMan: 210,
      doctorDemand: 84,
      execDemand: 78
    },
    regional_high: {
      label: "地方エリア・地域中核病院・広域対応",
      shortLabel: "地方・広域エリア",
      doctorMult: 1.16,
      execMult: 1.04,
      doctorPartTimeAnnualMan: 510,
      execSideAnnualMan: 190,
      doctorDemand: 94,
      execDemand: 70
    }
  };

  var PRIORITY_AXES = {
    income_up: {
      label: "年収・手取り最大化を重視",
      shortLabel: "年収・手取り重視",
      grossDelta: 0.08,
      bWeeklyHours: 45,
      cWeeklyHours: 44,
      demandBonus: 4
    },
    qol_no_night: {
      label: "QOL・当直なし・週4日勤務を重視",
      shortLabel: "QOL・週4日重視",
      grossDelta: -0.04,
      bWeeklyHours: 36,
      cWeeklyHours: 38,
      demandBonus: 2
    },
    specialty_step: {
      label: "専門性・症例/マネジメント・在宅訪問診療等を重視",
      shortLabel: "専門性・キャリア重視",
      grossDelta: 0.04,
      bWeeklyHours: 42,
      cWeeklyHours: 41,
      demandBonus: 6
    }
  };

  var WEEKS_PER_YEAR = 48;

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function round1(val) {
    return Math.round(val * 10) / 10;
  }

  function round10Man(val) {
    return Math.round(val / 10) * 10;
  }

  function sanitizeIncomeMan(val) {
    var num = Number(val);
    if (!Number.isFinite(num) || num <= 0) {
      return 1400;
    }
    return clamp(Math.round(num), 700, 3500);
  }

  function calcSalaryDeductionMan(grossMan) {
    if (grossMan <= 162.5) return 55;
    if (grossMan <= 180) return grossMan * 0.4 - 10;
    if (grossMan <= 360) return grossMan * 0.3 + 8;
    if (grossMan <= 660) return grossMan * 0.2 + 44;
    if (grossMan <= 850) return grossMan * 0.1 + 110;
    return 195;
  }

  function calcBasicDeductionIncomeTaxMan(totalIncomeMan) {
    if (totalIncomeMan <= 2400) return 48;
    if (totalIncomeMan <= 2450) return 32;
    if (totalIncomeMan <= 2500) return 16;
    return 0;
  }

  function calcBasicDeductionResidentTaxMan(totalIncomeMan) {
    if (totalIncomeMan <= 2400) return 43;
    if (totalIncomeMan <= 2450) return 29;
    if (totalIncomeMan <= 2500) return 15;
    return 0;
  }

  function calcProgressiveIncomeTax(taxableMan) {
    if (taxableMan <= 0) {
      return { baseTaxMan: 0, bracketRate: 0.05 };
    }
    if (taxableMan <= 195) {
      return { baseTaxMan: taxableMan * 0.05, bracketRate: 0.05 };
    }
    if (taxableMan <= 330) {
      return { baseTaxMan: taxableMan * 0.10 - 9.75, bracketRate: 0.10 };
    }
    if (taxableMan <= 695) {
      return { baseTaxMan: taxableMan * 0.20 - 42.75, bracketRate: 0.20 };
    }
    if (taxableMan <= 900) {
      return { baseTaxMan: taxableMan * 0.23 - 63.6, bracketRate: 0.23 };
    }
    if (taxableMan <= 1800) {
      return { baseTaxMan: taxableMan * 0.33 - 153.6, bracketRate: 0.33 };
    }
    if (taxableMan <= 4000) {
      return { baseTaxMan: taxableMan * 0.40 - 279.6, bracketRate: 0.40 };
    }
    return { baseTaxMan: taxableMan * 0.45 - 479.6, bracketRate: 0.45 };
  }

  /**
   * 2026年一般公開基準ベースの税社保概算モデル
   * - 給与所得控除：850万円超は上限195万円
   * - 社会保険料（本人負担）：健康保険（標準報酬月額上限139万円/月・健保+介護目安5.75%）、
   *   厚生年金（標準報酬月額上限65万円/月・9.15%）、雇用保険（0.6%）
   * - 基礎控除：合計所得2,400万以下48万→2,450万以下32万→2,500万以下16万→2,500万超0円（住民税43→29→15→0）
   * - 所得税：超過累進5%〜45%×復興特別所得税1.021
   * - 住民税：課税所得×10%＋均等割0.5万円
   */
  function calcNetIncomeMan(rawGrossMan) {
    var grossMan = Number(rawGrossMan);
    if (!Number.isFinite(grossMan) || grossMan <= 0) {
      grossMan = 1400;
    }
    grossMan = clamp(grossMan, 100, 10000);

    var salaryDeductionMan = calcSalaryDeductionMan(grossMan);
    var totalIncomeMan = Math.max(0, grossMan - salaryDeductionMan);

    var monthlyGrossMan = grossMan / 12;
    var healthBaseMonthly = Math.min(monthlyGrossMan, 139);
    var pensionBaseMonthly = Math.min(monthlyGrossMan, 65);

    var healthInsMan = healthBaseMonthly * 12 * 0.0575;
    var pensionInsMan = pensionBaseMonthly * 12 * 0.0915;
    var empInsMan = grossMan * 0.006;
    var socialInsMan = healthInsMan + pensionInsMan + empInsMan;

    var basicDeductionIncomeTaxMan = calcBasicDeductionIncomeTaxMan(totalIncomeMan);
    var basicDeductionResidentTaxMan = calcBasicDeductionResidentTaxMan(totalIncomeMan);

    var taxableIncomeMan = Math.max(0, Math.floor((totalIncomeMan - socialInsMan - basicDeductionIncomeTaxMan) * 10) / 10);
    var prog = calcProgressiveIncomeTax(taxableIncomeMan);
    var incomeTaxMan = Math.max(0, prog.baseTaxMan * 1.021);

    var taxableResidentMan = Math.max(0, Math.floor((totalIncomeMan - socialInsMan - basicDeductionResidentTaxMan) * 10) / 10);
    var residentTaxMan = taxableResidentMan > 0 ? (taxableResidentMan * 0.10 + 0.5) : 0;

    var netMan = Math.max(0, grossMan - socialInsMan - incomeTaxMan - residentTaxMan);
    var effectiveTakeHomeRatePct = grossMan > 0 ? (netMan / grossMan) * 100 : 0;
    var marginalTaxRatePct = prog.bracketRate * 100 * 1.021 + 10;

    return {
      grossMan: round1(grossMan),
      salaryDeductionMan: round1(salaryDeductionMan),
      totalIncomeMan: round1(totalIncomeMan),
      basicDeductionIncomeTaxMan: basicDeductionIncomeTaxMan,
      basicDeductionResidentTaxMan: basicDeductionResidentTaxMan,
      socialInsMan: round1(socialInsMan),
      incomeTaxMan: round1(incomeTaxMan),
      residentTaxMan: round1(residentTaxMan),
      netMan: round1(netMan),
      effectiveTakeHomeRatePct: round1(effectiveTakeHomeRatePct),
      marginalTaxRatePct: round1(marginalTaxRatePct),
      incomeTaxBracketPct: Math.round(prog.bracketRate * 100)
    };
  }

  function buildScenario(key, label, subtitle, grossMan, weeklyHours, baseNetMan, baseHourlyYen, extraMeta) {
    var tax = calcNetIncomeMan(grossMan);
    var annualHours = Math.round(weeklyHours * WEEKS_PER_YEAR);
    var effectiveHourlyYen = annualHours > 0 ? Math.round((tax.netMan * 10000) / annualHours) : 0;
    var netDiffMan = round1(tax.netMan - baseNetMan);
    var hourlyDiffYen = effectiveHourlyYen - baseHourlyYen;

    return Object.assign({
      key: key,
      label: label,
      subtitle: subtitle,
      grossMan: tax.grossMan,
      socialInsMan: tax.socialInsMan,
      incomeTaxMan: tax.incomeTaxMan,
      residentTaxMan: tax.residentTaxMan,
      netMan: tax.netMan,
      effectiveTakeHomeRatePct: tax.effectiveTakeHomeRatePct,
      marginalTaxRatePct: tax.marginalTaxRatePct,
      weeklyHours: weeklyHours,
      annualHours: annualHours,
      effectiveHourlyYen: effectiveHourlyYen,
      netDiffMan: netDiffMan,
      hourlyDiffYen: hourlyDiffYen
    }, extraMeta || {});
  }

  function resolveRank(score) {
    if (score >= 85) {
      return {
        rank: "S",
        badge: "ランク S ｜ 高水準の手取り効率とQOL・働き方柔軟性を両立",
        headline: "現在の時間単価・働き方バランスは非常に高水準です",
        summary: "手取り水準・稼働余力・市場需要のバランスが極めて良好です。今後は限界税率帯と標準報酬月額上限を踏まえ、非常勤・専門ポジション・資産防衛の微調整でさらなる余裕度を高めましょう。",
        tone: "rank-s"
      };
    }
    if (score >= 65) {
      return {
        rank: "A",
        badge: "ランク A ｜ 良好な土台あり・条件交渉や併用設計で一段伸びる段階",
        headline: "市場価値の土台は堅実。勤務形態とエリア条件の見直しで時間単価が伸長",
        summary: "一定の年収水準や稼働バランスを確保できています。常勤条件の引き上げ、または週4日＋定期非常勤・専門顧問併用を比較することで、手取りと余力の両立余地が広がります。",
        tone: "rank-a"
      };
    }
    if (score >= 40) {
      return {
        rank: "B",
        badge: "ランク B ｜ 稼働負荷の割に実効手取り時給を伸ばせる余地が大きい段階",
        headline: "当直・稼働負荷と年収条件のミスマッチ見直しで実効時給が大幅改善",
        summary: "現在の勤務負荷や条件設定に対し、手取り効率・時間単価またはQOL余力に明確な改善余地があります。常勤条件見直しと非常勤/副業併用の3シナリオを並べて優先軸を決めましょう。",
        tone: "rank-b"
      };
    }
    return {
      rank: "C",
      badge: "ランク C ｜ 高負荷・条件見直し余地が極めて大きい要棚卸し段階",
      headline: "まずは稼働時間と当直条件の棚卸しから着手すると改善効果が最大",
      summary: "稼働時間・当直負荷に対して手取り時給やQOL余力が圧迫されやすい状態です。現職の条件整理とあわせて、非公開求人・非常勤相場・税社保の仕組みを確認することをおすすめします。",
      tone: "rank-c"
    };
  }

  function buildNextSteps(input, weakestAxis, scenarios, taxBase) {
    var steps = [];
    var isDoctor = ROLE_TYPES[input.roleType].isDoctor;
    var scenB = scenarios[1];
    var scenC = scenarios[2];

    if (input.dutyWorkload === "heavy_duty" || weakestAxis.key === "qolBalanceAxis") {
      steps.push({
        priority: "最優先",
        title: isDoctor
          ? "当直・オンコール回数と週あたり実稼働時間を棚卸しし、時給換算で比較する"
          : "残業・休日対応を含む実質稼働時間を棚卸しし、実効手取り時給を基準化する",
        detail: "現状の実効手取り時給は概算 " + scenarios[0].effectiveHourlyYen.toLocaleString("ja-JP") + "円/h です。週4日相当や当直なし条件（シナリオB/C）と比較することで、年収額面だけで見落としやすい負荷差が明確になります。"
      });
    }

    if (weakestAxis.key === "hourlyValueAxis" || weakestAxis.key === "takeHomeEfficiencyAxis" || input.priorityAxis === "income_up") {
      var bestNet = scenB.netMan >= scenC.netMan ? scenB : scenC;
      steps.push({
        priority: steps.length === 0 ? "最優先" : "優先度 高",
        title: "限界税率（概算 " + taxBase.marginalTaxRatePct + "%）を踏まえ、額面ではなく手取り差分でオファー比較する",
        detail: "高所得帯は給与所得控除上限（195万円）や基礎控除縮小の影響で額面増と手取り増に差が出ます。モデル試算では「" + bestNet.label + "」で概算手取り " + bestNet.netMan.toLocaleString("ja-JP") + "万円（現状比 " + (bestNet.netDiffMan >= 0 ? "+" : "") + bestNet.netDiffMan + "万円）が目安です。"
      });
    }

    if (isDoctor) {
      steps.push({
        priority: steps.length === 0 ? "最優先" : "重要確認",
        title: "週4日＋定期非常勤併用を検討する場合、兼業規定と2か所以上給与の確定申告を確認する",
        detail: "複数医療機関から給与を受け取る場合は原則確定申告（合算申告）が必要になり、主たる給与先以外では乙欄源泉徴収が適用されます。事前に勤務先の兼業規定・社会保険の適用区分・税理士等の確認を済ませましょう。"
      });
    } else {
      steps.push({
        priority: steps.length === 0 ? "最優先" : "重要確認",
        title: "ハイクラス転職の非公開ポジションと、兼業・専門顧問の就業規則を並行確認する",
        detail: "年収帯が上がるほど非公開求人・スカウト比率が高まります。常勤条件の引き上げと同時に、副業・顧問併用時の就業規則および給与外所得20万円超の確定申告要件を確認しておきましょう。"
      });
    }

    var fillers = [
      {
        priority: "相場把握",
        title: isDoctor
          ? "希望エリア（" + TARGET_AREAS[input.targetArea].shortLabel + "）の常勤・定期非常勤・在宅訪問診療の相場を3件以上比較する"
          : "希望エリア（" + TARGET_AREAS[input.targetArea].shortLabel + "）の同職種・マネジメント帯のオファーレンジを複数チャネルで確認する",
        detail: "1件の条件だけで判断せず、常勤専念と併用型の実効手取り時給（シナリオB：" + scenB.effectiveHourlyYen.toLocaleString("ja-JP") + "円/h vs シナリオC：" + scenC.effectiveHourlyYen.toLocaleString("ja-JP") + "円/h）を軸に条件表を作ると交渉精度が上がります。"
      },
      {
        priority: "家計・税制",
        title: "手取り増加分・既存所得に対するiDeCo・新NISA・ふるさと納税等の控除枠を点検する",
        detail: "高所得帯ほど所得税・住民税の負担率が上がるため、転職・勤務形態見直しとあわせて手取り防衛と長期資産配分の整理をセットで行うと効果的です。"
      },
      {
        priority: "交渉準備",
        title: "譲れない3条件（最低手取り・週稼働上限・専門/役職要件）をメモにして専門窓口へ共有する",
        detail: "面談やスカウト対応の前に優先順位を言語化しておくと、条件のミスマッチや不要な選考工数を防ぎやすくなります。"
      }
    ];

    for (var i = 0; i < fillers.length && steps.length < 3; i++) {
      steps.push(fillers[i]);
    }

    return steps.slice(0, 3);
  }

  function resolveRouteId(input) {
    if (input.roleType === "fulltime_doctor") {
      return "DH1_DOCTOR_FULLTIME_CAREER";
    }
    if (input.roleType === "hybrid_doctor") {
      return "DH2_DOCTOR_HYBRID_PARTTIME";
    }
    if (input.roleType === "highclass_exec" && input.targetArea === "kansai") {
      return "DH3_HIGHCLASS_KANSAI";
    }
    return "DH4_HIGHCLASS_GENERAL";
  }

  function evaluate(rawInput, routesConfig) {
    var safeRaw = rawInput && typeof rawInput === "object" ? rawInput : {};
    var input = {
      roleType: ROLE_TYPES[safeRaw.roleType] ? safeRaw.roleType : "fulltime_doctor",
      currentIncome: sanitizeIncomeMan(safeRaw.currentIncome),
      dutyWorkload: DUTY_WORKLOADS[safeRaw.dutyWorkload] ? safeRaw.dutyWorkload : "standard_full",
      targetArea: TARGET_AREAS[safeRaw.targetArea] ? safeRaw.targetArea : "tokyo_kanto",
      priorityAxis: PRIORITY_AXES[safeRaw.priorityAxis] ? safeRaw.priorityAxis : "income_up"
    };

    var roleCfg = ROLE_TYPES[input.roleType];
    var workCfg = DUTY_WORKLOADS[input.dutyWorkload];
    var areaCfg = TARGET_AREAS[input.targetArea];
    var prioCfg = PRIORITY_AXES[input.priorityAxis];

    var taxBase = calcNetIncomeMan(input.currentIncome);
    var baseAnnualHours = Math.round(workCfg.weeklyHours * WEEKS_PER_YEAR);
    var baseHourlyYen = Math.round((taxBase.netMan * 10000) / baseAnnualHours);

    // シナリオA：現状ペース
    var scenarioA = buildScenario(
      "scenario_a",
      "シナリオA：現状ペース",
      roleCfg.shortLabel + "・" + workCfg.shortLabel,
      input.currentIncome,
      workCfg.weeklyHours,
      taxBase.netMan,
      baseHourlyYen,
      {
        taxFilingNote: input.roleType === "hybrid_doctor"
          ? "複数勤務先から給与を受給している場合は、原則として2か所以上給与の合算確定申告が必要です。"
          : "給与所得1か所・年収2,000万円超の場合は年末調整の対象外となり確定申告が必要です。"
      }
    );

    // シナリオB：常勤専念・条件見直しモデル
    var areaMult = roleCfg.isDoctor ? areaCfg.doctorMult : areaCfg.execMult;
    var roleBAdjust = input.roleType === "hybrid_doctor" ? -0.02 : 0;
    var rawBGross = input.currentIncome * (areaMult + prioCfg.grossDelta + roleBAdjust);
    var bGrossMan = clamp(round10Man(rawBGross), 700, 4200);
    var bWeeklyHours = prioCfg.bWeeklyHours;
    if (input.dutyWorkload === "light_qol" && input.priorityAxis === "qol_no_night") {
      bWeeklyHours = 34;
    }

    var scenarioB = buildScenario(
      "scenario_b",
      "シナリオB：常勤専念・条件見直し",
      areaCfg.shortLabel + "・" + prioCfg.shortLabel + "で常勤条件を再設計",
      bGrossMan,
      bWeeklyHours,
      taxBase.netMan,
      baseHourlyYen,
      {
        taxFilingNote: bGrossMan > 2000
          ? "常勤1か所でも年収2,000万円超は確定申告が必要です。福利厚生・当直免除・研究日条件とあわせて確認してください。"
          : "常勤1か所専念のため、給与所得の年末調整手続きはシンプルに完結しやすい構成です。"
      }
    );

    // シナリオC：週4日＋定期非常勤併用（医師）／ ハイクラス＋専門顧問・副業併用（総合職）
    var cGrossMan;
    var cMainGrossMan;
    var cSideGrossMan;
    var cWeeklyHours = prioCfg.cWeeklyHours;
    var cTaxNote;

    if (roleCfg.isDoctor) {
      var partTimeBase = areaCfg.doctorPartTimeAnnualMan;
      if (input.priorityAxis === "income_up") partTimeBase += 60;
      if (input.priorityAxis === "qol_no_night") partTimeBase -= 30;
      cMainGrossMan = round10Man(input.currentIncome * (input.roleType === "hybrid_doctor" ? 0.78 : 0.80));
      cSideGrossMan = round10Man(partTimeBase);
      cGrossMan = clamp(cMainGrossMan + cSideGrossMan, 800, 4500);
      cTaxNote = "【確定申告・兼業注意】常勤先＋非常勤先の2か所以上から給与を受給する場合、原則として合算での確定申告が必要（従たる給与は乙欄源泉徴収）。勤務先の兼業規定および社会保険の適用要件を事前確認してください。";
    } else {
      var sideBase = areaCfg.execSideAnnualMan + Math.round((input.currentIncome - 700) * 0.04);
      if (input.priorityAxis === "income_up") sideBase += 60;
      if (input.priorityAxis === "qol_no_night") sideBase -= 40;
      cMainGrossMan = round10Man(input.currentIncome * (input.priorityAxis === "qol_no_night" ? 0.96 : 1.04));
      cSideGrossMan = clamp(round10Man(sideBase), 120, 600);
      cGrossMan = clamp(cMainGrossMan + cSideGrossMan, 800, 4500);
      cTaxNote = "【確定申告・兼業注意】給与所得以外の専門顧問・副業所得が年間20万円を超える場合は確定申告が必要です。本業の就業規則（兼業・競業避止規定）および住民税徴収方法の確認を行ってください。";
    }

    var scenarioC = buildScenario(
      "scenario_c",
      "シナリオC：" + roleCfg.scenarioCTitle,
      roleCfg.scenarioCSub + "（主 " + cMainGrossMan.toLocaleString("ja-JP") + "万＋併用 " + cSideGrossMan.toLocaleString("ja-JP") + "万目安）",
      cGrossMan,
      cWeeklyHours,
      taxBase.netMan,
      baseHourlyYen,
      {
        mainGrossMan: cMainGrossMan,
        sideGrossMan: cSideGrossMan,
        taxFilingNote: cTaxNote
      }
    );

    var scenarios = [scenarioA, scenarioB, scenarioC];

    var bestNetScenario = scenarios.slice().sort(function (a, b) {
      return b.netMan - a.netMan;
    })[0];
    var bestHourlyScenario = scenarios.slice().sort(function (a, b) {
      return b.effectiveHourlyYen - a.effectiveHourlyYen;
    })[0];

    // 5軸バランス算出（0〜100点）
    // ① 手取り効率：実効手取り率（55%〜80%レンジ）＋社保頭打ち恩恵の加味
    var takeHomeEfficiencyAxis = clamp(
      Math.round(((taxBase.effectiveTakeHomeRatePct - 50) / 30) * 65 + (input.currentIncome >= 1700 ? 18 : 10) + (workCfg.qolScore >= 75 ? 10 : 0)),
      25,
      98
    );

    // ② 実効時間単価：現状の手取り時給（2,500円〜11,000円/hレンジをマップ）
    var hourlyValueAxis = clamp(
      Math.round(20 + ((baseHourlyYen - 2200) / 8500) * 78),
      15,
      98
    );

    // ③ QOL・稼働余力：稼働区分に直結
    var qolBalanceAxis = workCfg.qolScore;

    // ④ エリア・専門需要度
    var baseDemand = roleCfg.isDoctor ? areaCfg.doctorDemand : areaCfg.execDemand;
    var marketDemandAxis = clamp(baseDemand + prioCfg.demandBonus, 45, 98);

    // ⑤ 働き方柔軟性
    var roleFlexBonus = input.roleType === "hybrid_doctor" ? 8 : (input.roleType === "highclass_exec" ? 4 : 0);
    var prioFlexBonus = input.priorityAxis === "qol_no_night" ? 6 : 2;
    var flexibilityAxis = clamp(workCfg.flexBase + roleFlexBonus + prioFlexBonus, 30, 98);

    var axes = [
      { key: "takeHomeEfficiencyAxis", label: "手取り効率", score: takeHomeEfficiencyAxis },
      { key: "hourlyValueAxis", label: "実効時間単価", score: hourlyValueAxis },
      { key: "qolBalanceAxis", label: "QOL・稼働余力", score: qolBalanceAxis },
      { key: "marketDemandAxis", label: "エリア・専門需要度", score: marketDemandAxis },
      { key: "flexibilityAxis", label: "働き方柔軟性", score: flexibilityAxis }
    ];

    var totalScore = clamp(
      Math.round(
        takeHomeEfficiencyAxis * 0.20 +
        hourlyValueAxis * 0.25 +
        qolBalanceAxis * 0.25 +
        marketDemandAxis * 0.15 +
        flexibilityAxis * 0.15
      ),
      0,
      100
    );

    var rankInfo = resolveRank(totalScore);
    var sortedAxes = axes.slice().sort(function (a, b) {
      return a.score - b.score;
    });
    var weakestAxis = sortedAxes[0];
    var strongestAxis = sortedAxes[sortedAxes.length - 1];

    var nextSteps = buildNextSteps(input, weakestAxis, scenarios, taxBase);
    var routeId = resolveRouteId(input);

    var resolvedRoute = null;
    if (Array.isArray(routesConfig)) {
      for (var i = 0; i < routesConfig.length; i++) {
        if (routesConfig[i] && routesConfig[i].routeId === routeId) {
          resolvedRoute = routesConfig[i];
          break;
        }
      }
    }

    return {
      input: input,
      isDoctor: roleCfg.isDoctor,
      labels: {
        roleType: roleCfg.shortLabel,
        roleTypeFull: roleCfg.label,
        dutyWorkload: workCfg.shortLabel,
        targetArea: areaCfg.shortLabel,
        priorityAxis: prioCfg.shortLabel
      },
      taxSummary: taxBase,
      scenarios: scenarios,
      bestNetScenario: bestNetScenario,
      bestHourlyScenario: bestHourlyScenario,
      totalScore: totalScore,
      rank: rankInfo.rank,
      rankBadge: rankInfo.badge,
      rankHeadline: rankInfo.headline,
      rankSummary: rankInfo.summary,
      rankTone: rankInfo.tone,
      axes: axes,
      weakestAxis: weakestAxis,
      strongestAxis: strongestAxis,
      nextSteps: nextSteps,
      routeId: routeId,
      resolvedRoute: resolvedRoute
    };
  }

  return {
    calcNetIncomeMan: calcNetIncomeMan,
    evaluate: evaluate,
    resolveRouteId: resolveRouteId,
    ROLE_TYPES: ROLE_TYPES,
    DUTY_WORKLOADS: DUTY_WORKLOADS,
    TARGET_AREAS: TARGET_AREAS,
    PRIORITY_AXES: PRIORITY_AXES
  };
}));
