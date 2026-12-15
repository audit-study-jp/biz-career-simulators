(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.FpHouseholdCalc = factory();
  }
}(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var AGE_BANDS = {
    under_29: {
      label: "20代",
      repAge: 27,
      yearsTo65: 38,
      initialAssetMan: 120,
      milestones: [27, 35, 42, 50, 58, 65]
    },
    age_30s: {
      label: "30代",
      repAge: 35,
      yearsTo65: 30,
      initialAssetMan: 350,
      milestones: [35, 40, 45, 50, 55, 60, 65]
    },
    age_40s: {
      label: "40代",
      repAge: 45,
      yearsTo65: 20,
      initialAssetMan: 650,
      milestones: [45, 49, 53, 57, 61, 65]
    },
    age_50s: {
      label: "50代",
      repAge: 54,
      yearsTo65: 11,
      initialAssetMan: 1000,
      milestones: [54, 56, 58, 60, 62, 65]
    },
    age_60plus: {
      label: "60歳〜",
      repAge: 62,
      yearsTo65: 3,
      initialAssetMan: 1400,
      milestones: [62, 62.5, 63, 63.5, 64, 65]
    }
  };

  var HOUSEHOLD_TYPES = {
    single: {
      label: "単身世帯",
      targetMan: 1500
    },
    couple: {
      label: "夫婦2人世帯",
      targetMan: 2200
    },
    family_young: {
      label: "子どもあり・未就学〜小学生",
      targetMan: 2800
    },
    family_student: {
      label: "子どもあり・中高大進学控え",
      targetMan: 3000
    }
  };

  var FIXED_COST_BANDS = {
    lean: {
      label: "手取り40%未満",
      ratio: 0.36,
      cutRate: 0.04,
      axisScore: 95
    },
    standard: {
      label: "手取り40〜55%前後",
      ratio: 0.48,
      cutRate: 0.09,
      axisScore: 70
    },
    heavy: {
      label: "手取り55〜70%前後",
      ratio: 0.62,
      cutRate: 0.15,
      axisScore: 42
    },
    very_heavy: {
      label: "手取り70%超",
      ratio: 0.75,
      cutRate: 0.20,
      axisScore: 18
    }
  };

  var INVEST_GOALS = {
    none_fix_first: {
      label: "月0〜1万円｜固定費削減から余力を作りたい",
      shortLabel: "月0〜1万円（固定費優先）",
      baseSavings: 0.5,
      currentRate: 0.005,
      savingsScore: 20,
      investScore: 15
    },
    low_nisa_start: {
      label: "月2〜4万円・預貯金中心｜新NISA・iDeCoや保険見直しが気になる",
      shortLabel: "月2〜4万円（預貯金中心）",
      baseSavings: 3.0,
      currentRate: 0.01,
      savingsScore: 52,
      investScore: 40
    },
    mid_edu_retire: {
      label: "月5〜9万円｜教育費・住宅・老後資金の優先順位を整理したい",
      shortLabel: "月5〜9万円（積立継続中）",
      baseSavings: 7.0,
      currentRate: 0.03,
      savingsScore: 78,
      investScore: 75
    },
    high_optimize: {
      label: "月10万円以上｜老後余裕度や税制優遇も最適化したい",
      shortLabel: "月10万円以上（最適化段階）",
      baseSavings: 12.0,
      currentRate: 0.035,
      savingsScore: 95,
      investScore: 92
    }
  };

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function round1(val) {
    return Math.round(val * 10) / 10;
  }

  function sanitizeTakeHome(val) {
    var num = Number(val);
    if (!Number.isFinite(num) || num <= 0) {
      return 40;
    }
    return clamp(Math.round(num), 15, 120);
  }

  function compoundBalance(initialMan, monthlyMan, annualRate, years) {
    var months = Math.max(0, Math.round(years * 12));
    var bal = initialMan;
    var r = annualRate / 12;
    for (var m = 0; m < months; m++) {
      bal = bal * (1 + r) + monthlyMan;
    }
    return bal;
  }

  function buildFixedCostBreakdown(monthlyCutPotentialMan, annualCutPotentialMan) {
    var mIns = round1(monthlyCutPotentialMan * 0.40);
    var mCom = round1(monthlyCutPotentialMan * 0.25);
    var mUtil = round1(monthlyCutPotentialMan * 0.25);
    var mOther = round1(Math.max(0, monthlyCutPotentialMan - mIns - mCom - mUtil));

    var aIns = Math.round(annualCutPotentialMan * 0.40);
    var aCom = Math.round(annualCutPotentialMan * 0.25);
    var aUtil = Math.round(annualCutPotentialMan * 0.25);
    var aOther = Math.max(0, annualCutPotentialMan - aIns - aCom - aUtil);

    return [
      {
        key: "insurance",
        label: "保険料の見直し目安",
        sharePct: 40,
        monthlyMan: mIns,
        annualMan: aIns,
        hint: "重複保障・更新型特約・公的保障とのバランスを証券で棚卸し"
      },
      {
        key: "telecom_sub",
        label: "通信費・サブスク見直し目安",
        sharePct: 25,
        monthlyMan: mCom,
        annualMan: aCom,
        hint: "格安プラン切替・光回線セット整理・未利用サブスクの棚卸し"
      },
      {
        key: "utilities",
        label: "光熱費（電気・ガス・プロパン）目安",
        sharePct: 25,
        monthlyMan: mUtil,
        annualMan: aUtil,
        hint: "契約アンペア・基本料金・プロパン単価やプランの比較確認"
      },
      {
        key: "other_fixed",
        label: "その他固定支出の整理目安",
        sharePct: 10,
        monthlyMan: mOther,
        annualMan: aOther,
        hint: "年会費・口座引落・使っていない定期サービスの整理"
      }
    ];
  }

  function resolveRank(score) {
    if (score >= 85) {
      return {
        rank: "S",
        badge: "ランク S ｜ 家計体質・老後準備ともに非常に安定した優良バランス",
        headline: "固定費と資産形成の土台がしっかり整っています",
        summary: "家計のスリム度と積立習慣がハイレベルで両立できています。税制優遇（新NISA・iDeCo・ふるさと納税等）やライフイベントごとの資金配分を点検し、ゆとりをさらに高めましょう。",
        tone: "rank-s"
      };
    }
    if (score >= 65) {
      return {
        rank: "A",
        badge: "ランク A ｜ 良好な土台あり・あと一歩の最適化で大きく伸びる段階",
        headline: "家計の軸は良好。固定費と積立配分の微調整で65歳資産がさらに伸長",
        summary: "一定の貯蓄余力と家計コントロールができています。固定費の引き締め分を積立へ回し、新NISA・iDeCo・教育費との優先順位を整理すると老後余裕度が着実に上がります。",
        tone: "rank-a"
      };
    }
    if (score >= 40) {
      return {
        rank: "B",
        badge: "ランク B ｜ 固定費見直しと積立仕組み化の伸びしろが大きい段階",
        headline: "固定費4大項目の見直しで、無理なく毎月の積立余力を作れます",
        summary: "固定費の比率や運用・積立の仕組みに改善余地が残っています。食費など変動費を削る前に、保険・通信・光熱費を一度整理すると効果が毎月自動で続きます。",
        tone: "rank-b"
      };
    }
    return {
      rank: "C",
      badge: "ランク C ｜ 今すぐ固定費棚卸しから始めると改善効果が最大化する段階",
      headline: "まずは固定費の棚卸し3ステップで家計の余力づくりからスタート",
      summary: "固定費の負担が重く、将来の老後・教育資金へ回す余力が圧迫されやすい状態です。最初は1枚の表に固定費4項目を書き出し、負担の大きい項目から順に見直すのが近道です。",
      tone: "rank-c"
    };
  }

  function buildNextSteps(input, weakestAxis, breakdown, finalDiffMan, monthlyCutPotentialMan) {
    var steps = [];

    if (input.fixedCostBand === "heavy" || input.fixedCostBand === "very_heavy" || weakestAxis.key === "fixedCostAxis" || weakestAxis.key === "bufferAxis") {
      steps.push({
        priority: "最優先",
        title: "保険・通信・光熱費・サブスクの4大固定費を1枚の表に棚卸しする",
        detail: "毎月自動で引き落とされる固定費から見直すと、我慢せず月" + monthlyCutPotentialMan + "万円（年" + Math.round(monthlyCutPotentialMan * 12) + "万円）目安の余力が生まれやすくなります。まず引き落とし明細を4項目に分類しましょう。"
      });
    }

    if (input.householdType === "family_young" || input.householdType === "family_student") {
      steps.push({
        priority: steps.length === 0 ? "最優先" : "優先度 高",
        title: "教育費のピーク時期と老後資金の優先順位を3枚の表に書き出す",
        detail: "子どもの進学時期と重なるキャッシュアウトを年表で可視化しておくと、無理な投資や保障の過不足を防ぎ、必要な時期に手元資金を残せます。"
      });
    }

    if (input.investAndGoal === "none_fix_first" || input.investAndGoal === "low_nisa_start" || weakestAxis.key === "investAxis" || weakestAxis.key === "savingsAxis") {
      steps.push({
        priority: steps.length === 0 ? "最優先" : "優先度 高",
        title: "生活防衛資金を確保したうえで、先取り積立（新NISA・iDeCo等）の仕組みを作る",
        detail: "固定費の見直し余地の約7割を毎月の積立へ回す想定にすると、65歳時点の概算資産に+" + finalDiffMan.toLocaleString("ja-JP") + "万円規模の差が生まれる試算です（元本非保証の概算）。"
      });
    }

    if (input.ageBand === "age_50s" || input.ageBand === "age_60plus" || weakestAxis.key === "goalReachAxis") {
      steps.push({
        priority: steps.length === 0 ? "最優先" : "重要点検",
        title: "ねんきんネット・退職金見込み・65歳以降の生活費を突き合わせる",
        detail: "公的年金の受給見込額と住宅ローン・保険の払込満了時期を確認することで、老後に実際に必要な不足額と安全な取り崩しペースが明確になります。"
      });
    }

    var fillers = [
      {
        priority: "保険点検",
        title: "加入中の保険証券を並べて公的保障（高額療養費・遺族年金等）との重複を確認",
        detail: "保険料は固定費見直し余地の約40%（月" + breakdown[0].monthlyMan + "万円目安）を占めやすい領域です。必要保障額を家族構成に合わせて整理しましょう。"
      },
      {
        priority: "税制・制度",
        title: "ふるさと納税・iDeCo・生命保険料控除など年間の税制優遇枠を棚卸しする",
        detail: "年末前に控除枠の活用漏れをチェックしておくと、手取りを底上げしながら長期の資産形成効率を高められます。"
      },
      {
        priority: "専門家活用",
        title: "家計メモ（収入・固定費・預貯金）を整理して中立的なFP相談で客観チェック",
        detail: "自分だけで抱え込まず、ライフプラン表の第三者チェックを受けることで見落としやすい固定費や資金配分の偏りに気づけます。"
      }
    ];

    for (var i = 0; i < fillers.length && steps.length < 3; i++) {
      steps.push(fillers[i]);
    }

    return steps.slice(0, 3);
  }

  function resolveRouteId(input) {
    if (input.householdType === "family_young" || input.householdType === "family_student") {
      return "FP1_EDU_AND_RETIREMENT";
    }
    if (input.fixedCostBand === "heavy" || input.fixedCostBand === "very_heavy" || input.investAndGoal === "none_fix_first") {
      return "FP2_FIXED_COST_OVERHAUL";
    }
    if (input.investAndGoal === "low_nisa_start" || input.investAndGoal === "mid_edu_retire") {
      return "FP3_NISA_IDECO_PLAN";
    }
    return "FP4_HIGH_SAVING_OPTIMIZE";
  }

  function evaluate(rawInput, routesConfig) {
    var safeRaw = rawInput && typeof rawInput === "object" ? rawInput : {};
    var input = {
      ageBand: AGE_BANDS[safeRaw.ageBand] ? safeRaw.ageBand : "age_30s",
      householdType: HOUSEHOLD_TYPES[safeRaw.householdType] ? safeRaw.householdType : "couple",
      monthlyTakeHome: sanitizeTakeHome(safeRaw.monthlyTakeHome),
      fixedCostBand: FIXED_COST_BANDS[safeRaw.fixedCostBand] ? safeRaw.fixedCostBand : "standard",
      investAndGoal: INVEST_GOALS[safeRaw.investAndGoal] ? safeRaw.investAndGoal : "low_nisa_start"
    };

    var ageCfg = AGE_BANDS[input.ageBand];
    var hhCfg = HOUSEHOLD_TYPES[input.householdType];
    var fixedCfg = FIXED_COST_BANDS[input.fixedCostBand];
    var invCfg = INVEST_GOALS[input.investAndGoal];

    // 現状月積立額安全キャップ（手取りの45%上限）
    var monthlySavingsCurrentMan = Math.min(invCfg.baseSavings, round1(input.monthlyTakeHome * 0.45));

    // 固定費＆見直し余地
    var monthlyFixedCostMan = round1(input.monthlyTakeHome * fixedCfg.ratio);
    var monthlyCutPotentialMan = round1(Math.max(0.5, monthlyFixedCostMan * fixedCfg.cutRate));
    var annualCutPotentialMan = Math.round(monthlyCutPotentialMan * 12);
    var fixedCostBreakdown = buildFixedCostBreakdown(monthlyCutPotentialMan, annualCutPotentialMan);

    // 改善後コース設定（固定費見直し余地の70%を積立へ回す・想定年利は現状以上かつ最低3.5%概算）
    var monthlyAddFromCutMan = round1(monthlyCutPotentialMan * 0.7);
    var monthlySavingsImprovedMan = round1(monthlySavingsCurrentMan + monthlyAddFromCutMan);
    var currentRate = invCfg.currentRate;
    var improvedRate = Math.max(currentRate, 0.035);

    // 年次推移配列（5〜7点、開始＝代表年齢、終点＝65歳）
    var projectionSeries = ageCfg.milestones.map(function (agePoint) {
      var elapsedYears = Math.max(0, agePoint - ageCfg.repAge);
      var curBal = Math.round(compoundBalance(ageCfg.initialAssetMan, monthlySavingsCurrentMan, currentRate, elapsedYears));
      var impBal = Math.round(compoundBalance(ageCfg.initialAssetMan, monthlySavingsImprovedMan, improvedRate, elapsedYears));
      if (impBal < curBal) {
        impBal = curBal;
      }
      return {
        age: agePoint,
        currentMan: curBal,
        improvedMan: impBal,
        targetMan: hhCfg.targetMan
      };
    });

    var lastPoint = projectionSeries[projectionSeries.length - 1];
    var finalCurrentMan = lastPoint.currentMan;
    var finalImprovedMan = lastPoint.improvedMan;
    var finalDiffMan = Math.max(0, finalImprovedMan - finalCurrentMan);

    // 5軸スコア算出
    var fixedCostAxis = fixedCfg.axisScore;
    var savingsRate = monthlySavingsCurrentMan / input.monthlyTakeHome;
    var savingsAxis = clamp(
      Math.round(invCfg.savingsScore * 0.85 + Math.min(1, savingsRate / 0.25) * 15),
      10,
      100
    );
    var investAxis = invCfg.investScore;

    var curReachRatio = Math.min(1, finalCurrentMan / hhCfg.targetMan);
    var impReachRatio = Math.min(1, finalImprovedMan / hhCfg.targetMan);
    var goalReachAxis = clamp(
      Math.round(curReachRatio * 90 + impReachRatio * 10),
      5,
      100
    );

    var freeRatio = 1 - fixedCfg.ratio;
    var bufferAxis = clamp(
      Math.round(((freeRatio - 0.20) / 0.46) * 82 + Math.min(1, input.monthlyTakeHome / 60) * 18),
      10,
      100
    );

    var axes = [
      { key: "fixedCostAxis", label: "固定費スリム度", score: fixedCostAxis },
      { key: "savingsAxis", label: "貯蓄・積立力", score: savingsAxis },
      { key: "investAxis", label: "資産形成・運用度", score: investAxis },
      { key: "goalReachAxis", label: "老後目標到達度", score: goalReachAxis },
      { key: "bufferAxis", label: "家計余力・防衛度", score: bufferAxis }
    ];

    var weighted =
      fixedCostAxis * 0.25 +
      savingsAxis * 0.20 +
      investAxis * 0.20 +
      goalReachAxis * 0.15 +
      bufferAxis * 0.20;

    var totalScore = clamp(Math.round(weighted), 0, 100);
    var rankInfo = resolveRank(totalScore);

    var sortedAxes = axes.slice().sort(function (a, b) {
      return a.score - b.score;
    });
    var weakestAxis = sortedAxes[0];
    var strongestAxis = sortedAxes[sortedAxes.length - 1];

    var nextSteps = buildNextSteps(input, weakestAxis, fixedCostBreakdown, finalDiffMan, monthlyCutPotentialMan);
    var routeId = resolveRouteId(input);

    var resolvedRoute = null;
    if (Array.isArray(routesConfig)) {
      for (var rIdx = 0; rIdx < routesConfig.length; rIdx++) {
        if (routesConfig[rIdx] && routesConfig[rIdx].routeId === routeId) {
          resolvedRoute = routesConfig[rIdx];
          break;
        }
      }
    }

    return {
      input: input,
      labels: {
        ageBand: ageCfg.label,
        householdType: hhCfg.label,
        fixedCostBand: fixedCfg.label,
        investAndGoal: invCfg.shortLabel
      },
      assumptions: {
        repAge: ageCfg.repAge,
        yearsTo65: ageCfg.yearsTo65,
        initialAssetMan: ageCfg.initialAssetMan,
        targetMan: hhCfg.targetMan,
        fixedCostRatioPct: Math.round(fixedCfg.ratio * 100),
        currentRatePct: round1(currentRate * 100),
        improvedRatePct: round1(improvedRate * 100)
      },
      cashflow: {
        monthlyTakeHomeMan: input.monthlyTakeHome,
        monthlyFixedCostMan: monthlyFixedCostMan,
        monthlyCutPotentialMan: monthlyCutPotentialMan,
        annualCutPotentialMan: annualCutPotentialMan,
        monthlySavingsCurrentMan: monthlySavingsCurrentMan,
        monthlyAddFromCutMan: monthlyAddFromCutMan,
        monthlySavingsImprovedMan: monthlySavingsImprovedMan
      },
      fixedCostBreakdown: fixedCostBreakdown,
      projection: {
        targetMan: hhCfg.targetMan,
        finalCurrentMan: finalCurrentMan,
        finalImprovedMan: finalImprovedMan,
        finalDiffMan: finalDiffMan,
        gapCurrentToTargetMan: Math.max(0, hhCfg.targetMan - finalCurrentMan),
        gapImprovedToTargetMan: Math.max(0, hhCfg.targetMan - finalImprovedMan),
        currentReachPct: Math.round((finalCurrentMan / hhCfg.targetMan) * 100),
        improvedReachPct: Math.round((finalImprovedMan / hhCfg.targetMan) * 100),
        series: projectionSeries
      },
      projectionSeries: projectionSeries,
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
    evaluate: evaluate,
    resolveRouteId: resolveRouteId,
    AGE_BANDS: AGE_BANDS,
    HOUSEHOLD_TYPES: HOUSEHOLD_TYPES,
    FIXED_COST_BANDS: FIXED_COST_BANDS,
    INVEST_GOALS: INVEST_GOALS
  };
}));
