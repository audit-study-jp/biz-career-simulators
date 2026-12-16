(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.Tool12Calc = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var VALID_ROLE_TRACK = [
    "strategy_dx_cons",
    "pm_pmo",
    "backend_cloud_eng",
    "frontend_product",
    "data_ai_bi",
    "bizdev_saas"
  ];
  var VALID_EXPERIENCE = ["2_3y", "4_6y", "7_10y", "11y_plus"];
  var VALID_CURRENT_STYLE = [
    "employee_first",
    "employee_side",
    "freelance_under80",
    "freelance_80plus"
  ];
  var VALID_CURRENT_INCOME = [
    "500_700",
    "700_900",
    "900_1200",
    "1200_1500",
    "1500_plus"
  ];
  var VALID_WORK_PREF = [
    "high_rate_freelance",
    "dx_consul_startup",
    "remote_flex",
    "hybrid_compare"
  ];
  var VALID_SKILL_ASSET = [
    "upstream_design",
    "pm_stakeholder",
    "hands_on_dev",
    "biz_growth"
  ];

  var INCOME_ANCHOR_MAN = {
    "500_700": 600,
    "700_900": 800,
    "900_1200": 1050,
    "1200_1500": 1350,
    "1500_plus": 1650
  };

  // 想定フリーランス月単価の標準ベース（万円/月・税別換算目安）
  var ROLE_BASE_RATE = {
    strategy_dx_cons: 118,
    pm_pmo: 105,
    backend_cloud_eng: 92,
    frontend_product: 84,
    data_ai_bi: 100,
    bizdev_saas: 90
  };

  // ハイクラス転職（DXコンサル・成長スタートアップ正社員）想定年収ベース（万円）
  var ROLE_BASE_PERM = {
    strategy_dx_cons: 960,
    pm_pmo: 880,
    backend_cloud_eng: 820,
    frontend_product: 750,
    data_ai_bi: 870,
    bizdev_saas: 810
  };

  var EXP_FACTOR = {
    "2_3y": 0.84,
    "4_6y": 1.0,
    "7_10y": 1.15,
    "11y_plus": 1.26
  };

  var SKILL_RATE_BONUS = {
    upstream_design: 1.08,
    pm_stakeholder: 1.07,
    hands_on_dev: 1.03,
    biz_growth: 1.05
  };

  var WORK_PREF_UTILIZATION = {
    high_rate_freelance: 10.8, // 稼働率90%
    dx_consul_startup: 10.8,
    remote_flex: 9.6,          // 週4・柔軟稼働相当（80%）
    hybrid_compare: 10.8
  };

  function clamp(num, min, max) {
    return Math.max(min, Math.min(max, num));
  }

  function round5(num) {
    return Math.round(num / 5) * 5;
  }

  function round10(num) {
    return Math.round(num / 10) * 10;
  }

  function normalizeInput(raw) {
    var src = raw || {};
    var roleTrack = VALID_ROLE_TRACK.indexOf(src.roleTrack) >= 0 ? src.roleTrack : "strategy_dx_cons";
    var experienceYears = VALID_EXPERIENCE.indexOf(src.experienceYears) >= 0 ? src.experienceYears : "4_6y";
    var currentStyle = VALID_CURRENT_STYLE.indexOf(src.currentStyle) >= 0 ? src.currentStyle : "employee_first";
    var currentIncome = VALID_CURRENT_INCOME.indexOf(src.currentIncome) >= 0 ? src.currentIncome : "700_900";
    var workPreference = VALID_WORK_PREF.indexOf(src.workPreference) >= 0 ? src.workPreference : "hybrid_compare";
    var skillAsset = VALID_SKILL_ASSET.indexOf(src.skillAsset) >= 0 ? src.skillAsset : "upstream_design";

    return {
      roleTrack: roleTrack,
      experienceYears: experienceYears,
      currentStyle: currentStyle,
      currentIncome: currentIncome,
      currentIncomeMan: INCOME_ANCHOR_MAN[currentIncome],
      workPreference: workPreference,
      skillAsset: skillAsset
    };
  }

  function progressiveIncomeTax(taxableYen) {
    var t = Math.max(0, Math.floor(taxableYen / 1000) * 1000);
    var base;
    if (t <= 1950000) base = t * 0.05;
    else if (t <= 3300000) base = t * 0.1 - 97500;
    else if (t <= 6950000) base = t * 0.2 - 427500;
    else if (t <= 9000000) base = t * 0.23 - 636000;
    else if (t <= 18000000) base = t * 0.33 - 1536000;
    else if (t <= 40000000) base = t * 0.4 - 2796000;
    else base = t * 0.45 - 4796000;
    return Math.max(0, Math.round(base * 1.021));
  }

  /**
   * 2026年標準モデルによる給与所得者（正社員）概算手取り年収
   */
  function estimateEmployeeNet2026(grossManYen) {
    var safeMan = Math.max(200, Number(grossManYen) || 700);
    var gross = Math.round(safeMan * 10000);

    var empDeduction;
    if (gross <= 1625000) empDeduction = 550000;
    else if (gross <= 1800000) empDeduction = Math.round(gross * 0.4 - 100000);
    else if (gross <= 3600000) empDeduction = Math.round(gross * 0.3 + 80000);
    else if (gross <= 6600000) empDeduction = Math.round(gross * 0.2 + 440000);
    else if (gross <= 8500000) empDeduction = Math.round(gross * 0.1 + 1100000);
    else empDeduction = 1950000;

    // 社会保険料（標準報酬上限を考慮し概算上限約195万円で頭打ち近似）
    var socialIns = Math.min(1950000, Math.round(gross * 0.148));
    var taxable = Math.max(0, gross - empDeduction - socialIns - 480000);
    var incomeTax = progressiveIncomeTax(taxable);
    var resTaxable = Math.max(0, gross - empDeduction - socialIns - 430000);
    var residentTax = Math.max(0, Math.round(resTaxable * 0.1 + 5000));

    var netYen = Math.max(0, gross - socialIns - incomeTax - residentTax);
    return {
      grossMan: Math.round(safeMan),
      netMan: Math.round(netYen / 10000),
      socialInsMan: Math.round(socialIns / 10000),
      taxMan: Math.round((incomeTax + residentTax) / 10000),
      takeHomeRate: Math.round((netYen / gross) * 1000) / 10
    };
  }

  /**
   * 2026年標準モデルによるフリーランス（青色申告65万円控除・経費15%・国保/国民年金）実質手取り試算
   */
  function estimateFreelanceNet2026(monthlyRateMan, utilMonths) {
    var revenueMan = Math.round(monthlyRateMan * utilMonths);
    var revenue = revenueMan * 10000;
    var expenses = Math.min(2400000, Math.round(revenue * 0.15));
    var blueDeduction = 650000;
    var businessIncome = Math.max(0, revenue - expenses - blueDeduction);

    // 国民年金 約21万円 ＋ 国民健康保険（所得割約10.5%＋均等割、上限106万円目安）
    var pension = 210000;
    var nhi = Math.min(1060000, Math.round(Math.max(0, businessIncome - 430000) * 0.105 + 65000));
    var socialIns = pension + nhi;

    var taxable = Math.max(0, businessIncome - socialIns - 480000);
    var incomeTax = progressiveIncomeTax(taxable);
    var resTaxable = Math.max(0, businessIncome - socialIns - 430000);
    var residentTax = Math.max(0, Math.round(resTaxable * 0.1 + 5000));

    // 個人事業税（業種区分により非課税/5%差があるため参考控除外・注記）
    var netYen = Math.max(0, revenue - expenses - socialIns - incomeTax - residentTax);
    var netMan = Math.round(netYen / 10000);

    return {
      monthlyRateMan: monthlyRateMan,
      utilMonths: utilMonths,
      revenueMan: revenueMan,
      expensesMan: Math.round(expenses / 10000),
      socialInsMan: Math.round(socialIns / 10000),
      taxMan: Math.round((incomeTax + residentTax) / 10000),
      netMan: netMan,
      effectiveHourlyYen: Math.round((netYen / Math.max(1, utilMonths * 160)) / 100) * 100
    };
  }

  function computeCareerModel(input) {
    var baseRate = ROLE_BASE_RATE[input.roleTrack] || 95;
    var basePerm = ROLE_BASE_PERM[input.roleTrack] || 840;
    var expF = EXP_FACTOR[input.experienceYears] || 1.0;
    var skillF = SKILL_RATE_BONUS[input.skillAsset] || 1.05;
    var styleBoost = (input.currentStyle === "freelance_80plus" || input.currentStyle === "employee_side") ? 1.04 : 1.0;

    var rawRateMid = baseRate * expF * skillF * styleBoost;
    var currentHintRate = input.currentIncomeMan / 10.8;
    var blendedRate = rawRateMid * 0.78 + currentHintRate * 0.22;

    var rateMid = round5(clamp(blendedRate, 60, 180));
    var rateHalf = round5(clamp(rateMid * 0.15, 10, 30));
    var rateMin = Math.max(55, rateMid - rateHalf);
    var rateMax = rateMid + rateHalf;

    // ハイクラス転職（DXコンサル・成長スタートアップ正社員）想定年収
    var rawPermMid = basePerm * expF * skillF;
    var permMid = round10(clamp(rawPermMid * 0.72 + input.currentIncomeMan * 0.28, 600, 1800));
    var permHalf = round10(clamp(permMid * 0.14, 70, 220));
    var permMin = Math.max(520, permMid - permHalf);
    var permMax = permMid + permHalf;

    var utilMonths = WORK_PREF_UTILIZATION[input.workPreference] || 10.8;
    var isCurrentFreelance =
      input.currentStyle === "freelance_under80" || input.currentStyle === "freelance_80plus";

    var currentNet = isCurrentFreelance
      ? estimateFreelanceNet2026(round5(input.currentIncomeMan / 10.8), 10.8)
      : estimateEmployeeNet2026(input.currentIncomeMan);

    var permNet = estimateEmployeeNet2026(permMid);
    var freelanceNet = estimateFreelanceNet2026(rateMid, utilMonths);

    // 正社員バッファ（有給・賞与安定・退職金・厚生年金/労使折半の安心価値 約12%）を加味した比較
    var employeeBufferMan = Math.round(currentNet.netMan * 0.12);
    var freelanceDiffVsCurrent = freelanceNet.netMan - currentNet.netMan;
    var permDiffVsCurrent = permNet.netMan - currentNet.netMan;

    // 損益分岐月単価（正社員手取り＋バッファ12%を上回る目安月単価）
    var targetNetWithBuffer = currentNet.netMan + employeeBufferMan;
    var breakEvenRate = 60;
    for (var r = 55; r <= 200; r += 5) {
      if (estimateFreelanceNet2026(r, utilMonths).netMan >= targetNetWithBuffer) {
        breakEvenRate = r;
        break;
      }
    }

    var verdictComment;
    if (input.workPreference === "dx_consul_startup" || permNet.netMan >= freelanceNet.netMan - employeeBufferMan) {
      verdictComment =
        "フリーランス単価（中央値 月" + rateMid + "万円）だけでなく、DXコンサル・成長スタートアップ正社員（想定" +
        permMin + "〜" + permMax + "万円）の実質待遇が非常に拮抗しています。両軸の条件比較が最適です。";
    } else if (freelanceDiffVsCurrent >= employeeBufferMan + 80) {
      verdictComment =
        "稼働率" + Math.round((utilMonths / 12) * 100) + "%・経費15%・国保/国民年金を見込んでも、フリーランス実質手取りが現在比 +" +
        freelanceDiffVsCurrent + "万円/年の優位水準です（損益分岐単価：月" + breakEvenRate + "万円目安）。";
    } else {
      verdictComment =
        "フリーランス独立の損益分岐は月" + breakEvenRate + "万円前後です。焦って独立せず、まずハイクラス正社員の相場比較や副業実績づくりを並行すると手取りと安定性を両立できます。";
    }

    return {
      isCurrentFreelance: isCurrentFreelance,
      currentGrossMan: input.currentIncomeMan,
      currentNetMan: currentNet.netMan,
      rateMin: rateMin,
      rateMid: rateMid,
      rateMax: rateMax,
      utilMonths: utilMonths,
      permMin: permMin,
      permMid: permMid,
      permMax: permMax,
      permNet: permNet,
      freelanceNet: freelanceNet,
      employeeBufferMan: employeeBufferMan,
      breakEvenRateMan: breakEvenRate,
      freelanceDiffVsCurrent: freelanceDiffVsCurrent,
      permDiffVsCurrent: permDiffVsCurrent,
      verdictComment: verdictComment
    };
  }

  function resolveRoute(input) {
    var routeKey;
    if (input.workPreference === "dx_consul_startup" || input.roleTrack === "strategy_dx_cons") {
      routeKey = "R1_DX_CONSUL_GROOVEMENT";
    } else if (input.roleTrack === "pm_pmo" || input.skillAsset === "pm_stakeholder") {
      routeKey = "R2_PM_UPSTREAM_RATEUP";
    } else if (
      input.roleTrack === "backend_cloud_eng" ||
      input.roleTrack === "data_ai_bi" ||
      input.roleTrack === "frontend_product"
    ) {
      routeKey = "R3_TECH_ARCHITECT_FREELANCE";
    } else {
      routeKey = "R4_HYBRID_COMPARE_STRATEGY";
    }
    return {
      routeKey: routeKey,
      shortCode: routeKey.slice(0, 2)
    };
  }

  function computeAxes(input, model) {
    var upside = 62;
    var upstream = 60;
    var continuity = 64;
    var flexibility = 66;
    var resilience = 60;

    if (input.roleTrack === "strategy_dx_cons") {
      upstream += 24;
      upside += 18;
      continuity += 10;
    } else if (input.roleTrack === "pm_pmo") {
      upstream += 20;
      continuity += 18;
      upside += 14;
    } else if (input.roleTrack === "backend_cloud_eng" || input.roleTrack === "data_ai_bi") {
      upside += 16;
      continuity += 16;
      flexibility += 14;
    } else if (input.roleTrack === "frontend_product") {
      flexibility += 16;
      continuity += 12;
      upside += 10;
    } else {
      upstream += 14;
      upside += 12;
      continuity += 10;
    }

    if (input.experienceYears === "2_3y") {
      upside += 10;
      resilience -= 4;
    } else if (input.experienceYears === "4_6y") {
      continuity += 8;
      resilience += 8;
    } else if (input.experienceYears === "7_10y") {
      upstream += 10;
      continuity += 14;
      resilience += 16;
    } else {
      upstream += 14;
      continuity += 16;
      resilience += 22;
    }

    if (input.currentStyle === "employee_side" || input.currentStyle === "freelance_80plus") {
      resilience += 12;
      continuity += 8;
    }

    if (input.workPreference === "remote_flex") {
      flexibility += 14;
    } else if (input.workPreference === "high_rate_freelance") {
      upside += 10;
    } else if (input.workPreference === "dx_consul_startup") {
      upstream += 8;
      resilience += 8;
    }

    if (model.freelanceDiffVsCurrent >= 150) {
      upside += 8;
    }

    return [
      { key: "upside", label: "単価・年収伸びしろ", score: clamp(Math.round(upside), 40, 98) },
      { key: "upstream", label: "上流・希少専門性", score: clamp(Math.round(upstream), 40, 98) },
      { key: "continuity", label: "案件継続・再現性", score: clamp(Math.round(continuity), 40, 98) },
      { key: "flexibility", label: "リモート・稼働柔軟性", score: clamp(Math.round(flexibility), 40, 98) },
      { key: "resilience", label: "独立リスク耐性", score: clamp(Math.round(resilience), 40, 98) }
    ];
  }

  function buildCareerCompareMemo(result) {
    var m = result.model;
    var fDiff = m.freelanceDiffVsCurrent >= 0 ? "+" + m.freelanceDiffVsCurrent + "万円" : m.freelanceDiffVsCurrent + "万円";
    var pDiff = m.permDiffVsCurrent >= 0 ? "+" + m.permDiffVsCurrent + "万円" : m.permDiffVsCurrent + "万円";

    var lines = [
      "【IT・コンサル・PM フリーランス独立＆単価アップ診断 比較メモ】",
      "■ 診断タイプ：" + result.profile.name + "（" + result.routeInfo.shortCode + " ／ RANK " + result.rank + "・総合スコア " + result.overallScore + "/100）",
      "■ 入力条件：" + result.labels.roleTrack + " ／ 経験 " + result.labels.experienceYears + " ／ " + result.labels.currentStyle + " ／ 現在 " + result.labels.currentIncome + " ／ 志向：" + result.labels.workPreference + " ／ 強み：" + result.labels.skillAsset,
      "",
      "■ 3キャリア実質手取り比較（2026年標準税社保モデル概算）：",
      "  1. 現在ベース：額面/年商目安 " + m.currentGrossMan + "万円 → 概算手取り 約" + m.currentNetMan + "万円/年",
      "  2. DXコンサル・スタートアップ正社員：想定 " + m.permMin + "〜" + m.permMax + "万円（中央値 " + m.permMid + "万円）→ 概算手取り 約" + m.permNet.netMan + "万円/年（現在比 " + pDiff + "）",
      "  3. フリーランス独立（月単価 " + m.rateMin + "〜" + m.rateMax + "万円・中央値 " + m.rateMid + "万円／年" + m.utilMonths + "ヶ月稼働）：年商目安 " + m.freelanceNet.revenueMan + "万円 → 経費15%・青色65万・国保年金差引後 実質手取り 約" + m.freelanceNet.netMan + "万円/年（現在比 " + fDiff + "）",
      "  - 正社員バッファ（+12%相当 約" + m.employeeBufferMan + "万円）込み損益分岐月単価：月 " + m.breakEvenRateMan + "万円目安",
      "",
      "■ 5軸市場価値スコア：",
      result.axes.map(function (a) { return "  - " + a.label + "：" + a.score + "/100"; }).join("\n"),
      "",
      "■ 単価交渉・キャリア比較 優先3ステップ："
    ];

    result.nextSteps.forEach(function (st, idx) {
      lines.push("  [ ] STEP " + (idx + 1) + "（" + st.period + "）" + st.title + "：" + st.detail);
    });

    lines.push("");
    lines.push("※2026年一般公開税社保基準・標準稼働モデルによる概算です。単価・年収・成約保証や個別税務相談には該当しません。");
    return lines.join("\n");
  }

  function evaluate(rawInput, config) {
    if (!config || !config.profiles || !config.optionLabels) {
      throw new Error("config with profiles and optionLabels is required");
    }

    var input = normalizeInput(rawInput);
    var model = computeCareerModel(input);
    var routeBase = resolveRoute(input);
    var rawRoute = (config.routes && config.routes[routeBase.routeKey]) ? config.routes[routeBase.routeKey] : null;
    var routeInfo = {
      routeKey: routeBase.routeKey,
      shortCode: routeBase.shortCode,
      route: rawRoute
    };

    var profile = config.profiles[routeBase.routeKey] || config.profiles.R1_DX_CONSUL_GROOVEMENT;
    var axes = computeAxes(input, model);
    var avgScore = axes.reduce(function (s, a) { return s + a.score; }, 0) / axes.length;
    var overallScore = clamp(Math.round(avgScore), 45, 98);
    var rank = overallScore >= 84 ? "S" : (overallScore >= 73 ? "A" : "B");
    var rankLabel = rank === "S"
      ? "高単価独立＆ハイクラス双方で強気交渉可"
      : (rank === "A" ? "単価・年収レンジ引き上げ好機" : "上流実績の言語化＆比較設計フェーズ");

    var ol = config.optionLabels;
    var labels = {
      roleTrack: ol.roleTrack[input.roleTrack] || input.roleTrack,
      experienceYears: ol.experienceYears[input.experienceYears] || input.experienceYears,
      currentStyle: ol.currentStyle[input.currentStyle] || input.currentStyle,
      currentIncome: ol.currentIncome[input.currentIncome] || (input.currentIncomeMan + "万円"),
      workPreference: ol.workPreference[input.workPreference] || input.workPreference,
      skillAsset: ol.skillAsset[input.skillAsset] || input.skillAsset
    };

    var preChecklist = (rawRoute && Array.isArray(rawRoute.preCheckItems) && rawRoute.preCheckItems.length >= 3)
      ? rawRoute.preCheckItems.slice(0, 3)
      : [
          "担当フェーズ（構想策定・要件定義・PMO・実装）と直近の定量成果を3行で整理しておくこと",
          "フリーランス稼働時の手取り（経費・国保・稼働率90%）と正社員ハイクラス条件を並べて比べること",
          "コンサル・スタートアップ・独立の選択肢をフラットに相談できる窓口で現在地相場を確認すること"
        ];

    var result = {
      input: input,
      labels: labels,
      routeKey: routeInfo.routeKey,
      routeInfo: routeInfo,
      profile: profile,
      model: model,
      axes: axes,
      overallScore: overallScore,
      rank: rank,
      rankLabel: rankLabel,
      nextSteps: profile.nextSteps,
      preChecklist: preChecklist
    };

    result.compareMemo = buildCareerCompareMemo(result);
    return result;
  }

  return {
    VALID_ROLE_TRACK: VALID_ROLE_TRACK,
    VALID_EXPERIENCE: VALID_EXPERIENCE,
    VALID_CURRENT_STYLE: VALID_CURRENT_STYLE,
    VALID_CURRENT_INCOME: VALID_CURRENT_INCOME,
    VALID_WORK_PREF: VALID_WORK_PREF,
    VALID_SKILL_ASSET: VALID_SKILL_ASSET,
    normalizeInput: normalizeInput,
    estimateEmployeeNet2026: estimateEmployeeNet2026,
    estimateFreelanceNet2026: estimateFreelanceNet2026,
    evaluate: evaluate
  };
});
