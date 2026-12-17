(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.Tool13Calc = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var PRESET_AMOUNTS = {
    model_385k: 385000,
    model_330k: 330000,
    model_440k: 440000,
    model_550k: 550000
  };

  var DEFAULT_RULES = {
    baseRate: 0.5,
    qualifyBonusRate: 0.2,
    wageUpBonusRate: 0.1,
    annualCapBaseYen: 400000,
    annualCapQualifyYen: 560000,
    annualCapMaxYen: 640000,
    minTuitionYen: 50000,
    maxTuitionYen: 2000000
  };

  function clamp(num, min, max) {
    return Math.max(min, Math.min(max, num));
  }

  function sanitizeTuitionYen(raw, fallbackYen, rules) {
    var r = rules || DEFAULT_RULES;
    var minY = r.minTuitionYen || DEFAULT_RULES.minTuitionYen;
    var maxY = r.maxTuitionYen || DEFAULT_RULES.maxTuitionYen;
    var n = Number(raw);
    if (!Number.isFinite(n) || n <= 0) {
      return clamp(Math.round(fallbackYen || 385000), minY, maxY);
    }
    return clamp(Math.round(n), minY, maxY);
  }

  function formatYen(yen) {
    var v = Math.max(0, Math.round(Number(yen) || 0));
    return "¥" + v.toLocaleString("ja-JP");
  }

  function formatYenJa(yen) {
    var v = Math.max(0, Math.round(Number(yen) || 0));
    return v.toLocaleString("ja-JP") + "円";
  }

  /**
   * 専門実践教育訓練給付金の4段階（0% / 50% / 70% / 80%）概算テーブルを算出
   * 1年区分公的上限定義: 50%上限40万円 / 70%上限56万円 / 80%上限64万円
   */
  function calcStageBreakdown(tuitionYen, rules) {
    var r = Object.assign({}, DEFAULT_RULES, rules || {});
    var t = sanitizeTuitionYen(tuitionYen, 385000, r);

    var pct50 = Math.round(r.baseRate * 100);
    var pct70 = Math.round((r.baseRate + r.qualifyBonusRate) * 100);
    var pct80 = Math.round((r.baseRate + r.qualifyBonusRate + r.wageUpBonusRate) * 100);

    var raw50 = Math.floor((t * pct50) / 100);
    var raw70 = Math.floor((t * pct70) / 100);
    var raw80 = Math.floor((t * pct80) / 100);

    var b50 = Math.min(raw50, r.annualCapBaseYen);
    var b70 = Math.min(raw70, r.annualCapQualifyYen);
    var b80 = Math.min(raw80, r.annualCapMaxYen);

    return [
      {
        stageId: "none_0",
        ratePct: 0,
        shortLabel: "給付なし",
        title: "通常受講（0%）",
        condition: "給付金未利用・要件対象外",
        benefitYen: 0,
        netCostYen: t,
        capped: false
      },
      {
        stageId: "base_50",
        ratePct: pct50,
        shortLabel: "基本50%",
        title: "受講修了（50%）",
        condition: "専門実践指定講座の修了（上限40万円/年）",
        benefitYen: b50,
        netCostYen: Math.max(0, t - b50),
        capped: raw50 > r.annualCapBaseYen
      },
      {
        stageId: "qualify_70",
        ratePct: pct70,
        shortLabel: "資格+就職70%",
        title: "資格取得＆就職（70%）",
        condition: "修了後1年以内の資格取得＋就職/継続雇用（上限56万円/年）",
        benefitYen: b70,
        netCostYen: Math.max(0, t - b70),
        capped: raw70 > r.annualCapQualifyYen
      },
      {
        stageId: "max_80",
        ratePct: pct80,
        shortLabel: "賃金+5%で80%",
        title: "賃金5%上昇（最大80%）",
        condition: "70%要件＋受講前比で賃金5%以上上昇（上限64万円/年）",
        benefitYen: b80,
        netCostYen: Math.max(0, t - b80),
        capped: raw80 > r.annualCapMaxYen
      }
    ];
  }

  function resolveEffectiveTuition(answers, config) {
    var rules = (config && config.benefitRules) || DEFAULT_RULES;
    var preset = answers.tuitionPreset || "model_385k";
    if (preset === "custom") {
      return sanitizeTuitionYen(answers.customTuitionYen, 385000, rules);
    }
    var presetCfg = config && config.tuitionPresets && config.tuitionPresets[preset];
    var presetAmount = (presetCfg && presetCfg.amountYen) || PRESET_AMOUNTS[preset] || 385000;
    if (answers.customTuitionYen != null && answers.customTuitionYen !== "") {
      var customVal = Number(answers.customTuitionYen);
      if (Number.isFinite(customVal) && customVal >= rules.minTuitionYen && customVal <= rules.maxTuitionYen && customVal !== presetAmount) {
        return Math.round(customVal);
      }
    }
    return sanitizeTuitionYen(presetAmount, 385000, rules);
  }

  function resolveAnswers(rawAnswers, config) {
    var defaults = (config && config.defaults) || {
      tuitionPreset: "model_385k",
      customTuitionYen: 385000,
      insuranceStatus: "first_2y_plus",
      qualifyPlan: "cert_and_employed",
      wageOutlook: "wage_up_5pct",
      startTiming: "over_1month",
      goalFocus: "career_pivot_hr"
    };
    var merged = Object.assign({}, defaults, rawAnswers || {});
    var validPresets = ["model_385k", "model_330k", "model_440k", "model_550k", "custom"];
    var validIns = ["first_2y_plus", "repeat_3y_plus", "retired_within1y", "under_2y", "not_insured"];
    var validQual = ["cert_and_employed", "finish_only", "undecided"];
    var validWage = ["wage_up_5pct", "wage_flat", "wage_unknown"];
    var validStart = ["over_1month", "within_1month", "info_gathering"];
    var validGoal = ["career_pivot_hr", "current_role_plus", "side_independent", "cost_min_check"];

    if (validPresets.indexOf(merged.tuitionPreset) === -1) merged.tuitionPreset = defaults.tuitionPreset;
    if (validIns.indexOf(merged.insuranceStatus) === -1) merged.insuranceStatus = defaults.insuranceStatus;
    if (validQual.indexOf(merged.qualifyPlan) === -1) merged.qualifyPlan = defaults.qualifyPlan;
    if (validWage.indexOf(merged.wageOutlook) === -1) merged.wageOutlook = defaults.wageOutlook;
    if (validStart.indexOf(merged.startTiming) === -1) merged.startTiming = defaults.startTiming;
    if (validGoal.indexOf(merged.goalFocus) === -1) merged.goalFocus = defaults.goalFocus;

    var rules = (config && config.benefitRules) || DEFAULT_RULES;
    merged.customTuitionYen = resolveEffectiveTuition(merged, config);
    merged.customTuitionYen = sanitizeTuitionYen(merged.customTuitionYen, 385000, rules);
    return merged;
  }

  function evaluateBenefitModel(answers, config) {
    var rules = (config && config.benefitRules) || DEFAULT_RULES;
    var tuitionYen = sanitizeTuitionYen(answers.customTuitionYen, 385000, rules);
    var stages = calcStageBreakdown(tuitionYen, rules);

    var isEligibleNow =
      answers.insuranceStatus === "first_2y_plus" ||
      answers.insuranceStatus === "repeat_3y_plus" ||
      answers.insuranceStatus === "retired_within1y";

    var activeStageIndex = 0;
    if (isEligibleNow) {
      if (answers.qualifyPlan === "cert_and_employed") {
        activeStageIndex = answers.wageOutlook === "wage_up_5pct" ? 3 : 2;
      } else if (answers.qualifyPlan === "undecided") {
        activeStageIndex = answers.wageOutlook === "wage_up_5pct" ? 2 : 1;
      } else {
        activeStageIndex = 1;
      }
    }

    var activeStage = stages[activeStageIndex];
    var baseStage = stages[1];
    var qualifyStage = stages[2];
    var maxStage = stages[3];

    var savingsVsFullYen = activeStage.benefitYen;
    var effectiveRatePct = tuitionYen > 0 ? Math.round((activeStage.benefitYen / tuitionYen) * 100) : 0;
    var potentialExtraTo80Yen = Math.max(0, maxStage.benefitYen - activeStage.benefitYen);

    // 受講料立替と月あたり実質負担目安（6ヶ月養成講習＋受験期目安で割った参考値）
    var monthlyAmortized6mYen = Math.round(activeStage.netCostYen / 6);

    // 5軸 給付金活用＆キャリコン受講準備度スコア
    var eligibilityScore =
      answers.insuranceStatus === "first_2y_plus" ? 96 :
      answers.insuranceStatus === "repeat_3y_plus" ? 92 :
      answers.insuranceStatus === "retired_within1y" ? 84 :
      answers.insuranceStatus === "under_2y" ? 48 : 26;

    var ratePotentialScore = !isEligibleNow
      ? (answers.insuranceStatus === "under_2y" ? 64 : 34)
      : (activeStage.ratePct === 80 ? 96 : activeStage.ratePct === 70 ? 84 : 68);

    var scheduleScore =
      answers.startTiming === "over_1month" ? 94 :
      answers.startTiming === "info_gathering" ? 88 : 54;
    if (answers.insuranceStatus === "retired_within1y" && answers.startTiming === "within_1month") {
      scheduleScore = 48;
    }

    // 初期立替キャッシュ耐性（受講料規模に応じた計画性評価）
    var cashPlanScore = tuitionYen <= 350000 ? 88 : tuitionYen <= 420000 ? 82 : tuitionYen <= 500000 ? 74 : 66;
    if (!isEligibleNow) cashPlanScore = clamp(cashPlanScore - 16, 38, 90);
    if (answers.goalFocus === "cost_min_check") cashPlanScore = clamp(cashPlanScore + 6, 40, 95);

    var careerRoiScore =
      answers.goalFocus === "career_pivot_hr" ? 90 :
      answers.goalFocus === "current_role_plus" ? 84 :
      answers.goalFocus === "side_independent" ? 80 : 78;
    if (answers.qualifyPlan === "cert_and_employed") careerRoiScore = clamp(careerRoiScore + 5, 50, 96);
    if (answers.wageOutlook === "wage_up_5pct") careerRoiScore = clamp(careerRoiScore + 4, 50, 98);

    var axes = [
      { key: "eligibility", label: "受給要件の適合度", score: clamp(Math.round(eligibilityScore), 25, 98) },
      { key: "rateMax", label: "給付率最大化余地", score: clamp(Math.round(ratePotentialScore), 30, 98) },
      { key: "schedule", label: "事前手続の余裕度", score: clamp(Math.round(scheduleScore), 35, 98) },
      { key: "cashPlan", label: "初期立替の計画性", score: clamp(Math.round(cashPlanScore), 35, 96) },
      { key: "careerRoi", label: "資格×キャリア回収力", score: clamp(Math.round(careerRoiScore), 45, 98) }
    ];

    var overallScore = Math.round(
      axes.reduce(function (acc, a) { return acc + a.score; }, 0) / axes.length
    );

    var rank = overallScore >= 84 ? "S" : overallScore >= 72 ? "A" : overallScore >= 58 ? "B" : "C";

    var routeId = "R2_STANDARD_70_QUALIFY";
    if (!isEligibleNow) {
      routeId = "R4_ELIGIBILITY_BUILD";
    } else if (answers.startTiming === "within_1month" || activeStage.ratePct === 50) {
      routeId = "R3_URGENT_PREP_50";
    } else if (activeStage.ratePct === 80) {
      routeId = "R1_MAX_80_CAREER_UP";
    } else {
      routeId = "R2_STANDARD_70_QUALIFY";
    }

    var verdictComment = "";
    if (!isEligibleNow) {
      if (answers.insuranceStatus === "under_2y") {
        verdictComment =
          "現時点は加入2年未満のため給付対象外（実質 " + formatYen(tuitionYen) +
          "）ですが、加入2年到達後に受講開始すれば最大80%適用で実質 " + formatYen(maxStage.netCostYen) +
          "（最大 " + formatYen(maxStage.benefitYen) + " 軽減）まで圧縮できる可能性があります。";
      } else {
        verdictComment =
          "雇用保険未加入のため教育訓練給付金は原則対象外（全額自己負担目安 " + formatYen(tuitionYen) +
          "）です。自治体のリスキリング支援・企業補助・キャリア優先度の比較から検討するのが安全です。";
      }
    } else if (answers.startTiming === "within_1month") {
      verdictComment =
        "適用見込み " + activeStage.ratePct + "%（給付概算 " + formatYen(activeStage.benefitYen) +
        "／実質負担目安 " + formatYen(activeStage.netCostYen) +
        "）ですが、原則「受講開始日の2週間前まで」のハローワーク手続が必須です。間に合わない場合は次期開講への切替を最優先で検討してください。";
    } else if (activeStage.ratePct === 80) {
      verdictComment =
        "専門実践教育訓練給付金の最大80%ライン狙いが可能！税込 " + formatYen(tuitionYen) +
        " の受講料に対し、給付概算 " + formatYen(activeStage.benefitYen) +
        " で実質自己負担目安は " + formatYen(activeStage.netCostYen) +
        "（6ヶ月換算 月約" + formatYen(monthlyAmortized6mYen) + "）まで軽減できる試算です。";
    } else if (activeStage.ratePct === 70) {
      verdictComment =
        "資格取得＋継続雇用/就職の70%ライン（給付概算 " + formatYen(activeStage.benefitYen) +
        "／実質負担目安 " + formatYen(activeStage.netCostYen) +
        "）が堅実ターゲット。修了後の賃金5%以上上昇を達成すれば、さらに " + formatYen(potentialExtraTo80Yen) +
        " 上乗せ（最大80%・実質 " + formatYen(maxStage.netCostYen) + "）も視野に入ります。";
    } else {
      verdictComment =
        "受講修了の基本50%ラインで給付概算 " + formatYen(activeStage.benefitYen) +
        "（実質負担目安 " + formatYen(activeStage.netCostYen) +
        "）。修了後1年以内に資格取得＋就職（継続雇用）まで進めば70%（実質 " + formatYen(qualifyStage.netCostYen) +
        "）、賃金5%上昇で最大80%（実質 " + formatYen(maxStage.netCostYen) + "）までさらに負担を抑えられます。";
    }

    return {
      tuitionYen: tuitionYen,
      isEligibleNow: isEligibleNow,
      stages: stages,
      activeStageIndex: activeStageIndex,
      activeStage: activeStage,
      baseStage: baseStage,
      qualifyStage: qualifyStage,
      maxStage: maxStage,
      savingsVsFullYen: savingsVsFullYen,
      effectiveRatePct: effectiveRatePct,
      potentialExtraTo80Yen: potentialExtraTo80Yen,
      monthlyAmortized6mYen: monthlyAmortized6mYen,
      axes: axes,
      overallScore: overallScore,
      rank: rank,
      routeId: routeId,
      verdictComment: verdictComment
    };
  }

  function resolveRouteUrl(config, route) {
    if (config && typeof config.pasonaNoteUrl === "string" && config.pasonaNoteUrl.trim().indexOf("https://") === 0) {
      return config.pasonaNoteUrl.trim();
    }
    if (route && route.primary && typeof route.primary.noteUrl === "string" && route.primary.noteUrl.trim().indexOf("https://") === 0) {
      return route.primary.noteUrl.trim();
    }
    if (config && typeof config.defaultFallbackNoteUrl === "string" && config.defaultFallbackNoteUrl.trim().indexOf("https://") === 0) {
      return config.defaultFallbackNoteUrl.trim();
    }
    return "";
  }

  function buildPrepMemo(answers, labels, model, profile) {
    var lines = [
      "【教育訓練給付金＆キャリコン実質負担30秒試算メモ】",
      "■ 診断タイプ：" + profile.name + "（準備度ランク " + model.rank + " ／ " + model.overallScore + "/100点）",
      "■ 入力条件：",
      "  ・対象受講料（税込）：" + formatYenJa(model.tuitionYen),
      "  ・雇用保険ステータス：" + labels.insuranceStatus,
      "  ・資格取得＆就職予定：" + labels.qualifyPlan,
      "  ・賃金上昇見込み　　：" + labels.wageOutlook,
      "  ・受講開始タイミング：" + labels.startTiming,
      "  ・主な受講目的　　　：" + labels.goalFocus,
      "",
      "■ 専門実践教育訓練給付金 4段階試算（1年区分公的上限反映・概算）：",
      "  ・通常（0%）　　　 ：給付 0円 ／ 実質負担 " + formatYenJa(model.stages[0].netCostYen),
      "  ・基本修了（50%）  ：給付 " + formatYenJa(model.stages[1].benefitYen) + " ／ 実質負担 " + formatYenJa(model.stages[1].netCostYen),
      "  ・資格＋就職（70%）：給付 " + formatYenJa(model.stages[2].benefitYen) + " ／ 実質負担 " + formatYenJa(model.stages[2].netCostYen),
      "  ・賃金+5%（80%）  ：給付 " + formatYenJa(model.stages[3].benefitYen) + " ／ 実質負担 " + formatYenJa(model.stages[3].netCostYen),
      "  ★ 今回の適用見込み ：" + model.activeStage.title + " → 給付概算 " + formatYenJa(model.activeStage.benefitYen) + " ／ 実質負担目安 " + formatYenJa(model.activeStage.netCostYen),
      "",
      "■ ハローワーク事前手続＆受講前チェック：",
      "  1) 支給要件照会で雇用保険の通算加入期間を確定する",
      "  2) 原則「受講開始日の2週間前まで」に訓練前キャリアコンサルティング＆ジョブ・カード提出を完了する",
      "  3) 初期立替額（" + formatYenJa(model.tuitionYen) + "）と別途必要な国家試験受験料・登録費を含めた資金計画を確認する",
      "",
      "■ 優先3ステップ：",
      "  1. " + profile.nextSteps[0].title + "（" + profile.nextSteps[0].period + "）",
      "  2. " + profile.nextSteps[1].title + "（" + profile.nextSteps[1].period + "）",
      "  3. " + profile.nextSteps[2].title + "（" + profile.nextSteps[2].period + "）",
      "",
      "※一般公開制度（専門実践教育訓練給付金）に基づく概算試算です。最終的な受給可否・支給額は管轄ハローワークおよび各実施機関の公式案内をご確認ください。"
    ];
    return lines.join("\n");
  }

  function evaluate(rawAnswers, config) {
    var answers = resolveAnswers(rawAnswers, config);
    var model = evaluateBenefitModel(answers, config);
    var optLabels = (config && config.optionLabels) || {};

    var labels = {
      tuitionPreset: formatYenJa(model.tuitionYen),
      insuranceStatus: (optLabels.insuranceStatus && optLabels.insuranceStatus[answers.insuranceStatus]) || answers.insuranceStatus,
      qualifyPlan: (optLabels.qualifyPlan && optLabels.qualifyPlan[answers.qualifyPlan]) || answers.qualifyPlan,
      wageOutlook: (optLabels.wageOutlook && optLabels.wageOutlook[answers.wageOutlook]) || answers.wageOutlook,
      startTiming: (optLabels.startTiming && optLabels.startTiming[answers.startTiming]) || answers.startTiming,
      goalFocus: (optLabels.goalFocus && optLabels.goalFocus[answers.goalFocus]) || answers.goalFocus
    };

    var profiles = (config && config.profiles) || {};
    var profile = profiles[model.routeId] || profiles.R2_STANDARD_70_QUALIFY || {
      badge: "ROUTE R2 ｜ 給付率70%堅実確保型",
      name: "教育訓練給付金 実質負担試算結果",
      tagline: "入力条件に基づく給付概算額と実質自己負担額のシミュレーション結果です。",
      fitPoints: [],
      strengthComment: "",
      nextSteps: [
        { step: "STEP 1", period: "今週中", title: "指定講座番号と開講日を確認", detail: "公式案内で専門実践対象講座かを確認します。" },
        { step: "STEP 2", period: "開講2週間前まで", title: "ハローワーク事前手続を完了", detail: "訓練前キャリアコンサルティングと受給資格確認を済ませます。" },
        { step: "STEP 3", period: "修了後", title: "50%・70%・80%の申請期限を管理", detail: "修了後1ヶ月以内・資格取得後1ヶ月以内の申請期限を管理します。" }
      ]
    };

    var routes = (config && config.routes) || {};
    var baseRoute = routes[model.routeId] || null;
    var resolvedRoute = null;
    if (baseRoute) {
      var hasCustomPasona =
        config && typeof config.pasonaNoteUrl === "string" && config.pasonaNoteUrl.trim().indexOf("https://") === 0;
      var override = (hasCustomPasona && config.pasonaCtaOverride) ? config.pasonaCtaOverride : null;
      var primaryUrl = resolveRouteUrl(config, baseRoute);
      resolvedRoute = Object.assign({}, baseRoute, {
        usingPasonaOverride: Boolean(hasCustomPasona),
        primary: Object.assign({}, baseRoute.primary, override || {}, {
          noteUrl: primaryUrl
        })
      });
    }

    var preChecklist = (baseRoute && baseRoute.preCheckItems) || [
      "管轄ハローワークで「支給要件照会」を行い、雇用保険の通算加入期間を確認しておくこと",
      "原則「受講開始日の2週間前まで」に訓練前キャリアコンサルティング＆ジョブ・カード提出を完了すること",
      "初期立替額と還付タイミング、および別途必要な国家試験受験料・教材費の有無を事前確認すること"
    ];

    var prepMemo = buildPrepMemo(answers, labels, model, profile);

    return {
      answers: answers,
      labels: labels,
      model: model,
      profile: profile,
      axes: model.axes,
      overallScore: model.overallScore,
      rank: model.rank,
      routeId: model.routeId,
      routeInfo: resolvedRoute ? { route: resolvedRoute } : null,
      nextSteps: profile.nextSteps || [],
      preChecklist: preChecklist,
      prepMemo: prepMemo
    };
  }

  return {
    PRESET_AMOUNTS: PRESET_AMOUNTS,
    DEFAULT_RULES: DEFAULT_RULES,
    sanitizeTuitionYen: sanitizeTuitionYen,
    formatYen: formatYen,
    formatYenJa: formatYenJa,
    calcStageBreakdown: calcStageBreakdown,
    resolveRouteUrl: resolveRouteUrl,
    evaluate: evaluate
  };
});
