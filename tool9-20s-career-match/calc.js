(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.CareerMatchCalc = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var VALID_STATUS = ["freeter_grad", "second_newgrad", "career_20s", "other_age"];
  var VALID_INCOME = ["200", "300", "400", "500"];
  var VALID_STRENGTH = ["people_sales", "logic_it", "maker_ops", "unsure"];
  var VALID_PRIORITY = ["stable_seishain", "income_up", "work_life", "skill_it"];
  var VALID_AREA = ["tokyo_metro", "kansai_tokai", "regional_remote"];
  var VALID_READINESS = ["just_looking", "need_prep", "ready_now"];

  function clamp(num, min, max) {
    return Math.max(min, Math.min(max, num));
  }

  function round10(num) {
    return Math.round(num / 10) * 10;
  }

  function normalizeInput(raw) {
    var src = raw || {};
    var status = VALID_STATUS.indexOf(src.status) >= 0 ? src.status : "second_newgrad";
    var incStr = String(src.currentIncome != null ? src.currentIncome : "300");
    var currentIncomeKey = VALID_INCOME.indexOf(incStr) >= 0 ? incStr : "300";
    var strength = VALID_STRENGTH.indexOf(src.strength) >= 0 ? src.strength : "logic_it";
    var priority = VALID_PRIORITY.indexOf(src.priority) >= 0 ? src.priority : "skill_it";
    var area = VALID_AREA.indexOf(src.area) >= 0 ? src.area : "tokyo_metro";
    var readiness = VALID_READINESS.indexOf(src.readiness) >= 0 ? src.readiness : "need_prep";

    return {
      status: status,
      currentIncomeKey: currentIncomeKey,
      currentIncome: Number(currentIncomeKey),
      strength: strength,
      priority: priority,
      area: area,
      readiness: readiness
    };
  }

  /**
   * 6タイプ（R1〜R6）ルート判定
   * - R1: 未経験スタートアップ正社員型（freeter_grad中心＋第二新卒×安心正社員優先）
   * - R2: 20代IT・DXポテンシャル型
   * - R3: 20代法人営業・キャリアアップ型
   * - R4: ものづくり・技術系成長型
   * - R5: ワークライフ安定事務・運用型
   * - R6: 現職比較・棚卸し優先型（30代以上、または模索中×情報収集段階）
   */
  function resolveRouteId(input) {
    if (input.status === "other_age") {
      return "R6";
    }
    if (input.status === "freeter_grad") {
      if (input.strength === "logic_it" && input.priority === "skill_it" && input.readiness === "ready_now") {
        return "R2";
      }
      return "R1";
    }
    if (input.strength === "unsure" && input.readiness === "just_looking" && input.priority !== "stable_seishain") {
      return "R6";
    }
    if (input.priority === "stable_seishain" && (input.status === "second_newgrad" || input.strength === "unsure")) {
      return "R1";
    }
    if (input.priority === "work_life" && input.strength !== "maker_ops") {
      return "R5";
    }
    if (input.strength === "maker_ops") {
      return "R4";
    }
    if (input.strength === "logic_it" || input.priority === "skill_it") {
      return "R2";
    }
    if (input.strength === "people_sales" || input.priority === "income_up") {
      return "R3";
    }
    if (input.priority === "stable_seishain") {
      return "R1";
    }
    if (input.priority === "work_life") {
      return "R5";
    }
    return "R6";
  }

  /**
   * 5軸適性スコア（各0〜100の整数）
   * 1) communication（コミュニケーション）
   * 2) logicIt（論理・IT適性）
   * 3) growthPotential（成長ポテンシャル）
   * 4) stabilityFocus（安定志向）
   * 5) actionReadiness（行動準備度）
   */
  function computeAxes(input, modelParams) {
    var st = modelParams.statusBase[input.status];
    var rd = modelParams.readinessAdjust[input.readiness];

    var communication = 60;
    var logicIt = 58;
    var growthPotential = st.growthPotentialBase;
    var stabilityFocus = st.stabilityBase;
    var actionReadiness = rd.score;

    if (input.strength === "people_sales") {
      communication += 26;
      logicIt += 4;
      growthPotential += 6;
    } else if (input.strength === "logic_it") {
      communication += 6;
      logicIt += 30;
      growthPotential += 8;
    } else if (input.strength === "maker_ops") {
      communication += 10;
      logicIt += 16;
      growthPotential += 5;
      stabilityFocus += 8;
    } else {
      communication += 4;
      logicIt += 4;
      stabilityFocus += 6;
    }

    if (input.priority === "stable_seishain") {
      stabilityFocus += 18;
      growthPotential += 2;
    } else if (input.priority === "income_up") {
      communication += 8;
      growthPotential += 10;
      stabilityFocus -= 6;
    } else if (input.priority === "work_life") {
      stabilityFocus += 20;
      logicIt += 6;
    } else if (input.priority === "skill_it") {
      logicIt += 14;
      growthPotential += 10;
    }

    if (input.area === "tokyo_metro") {
      growthPotential += 5;
      actionReadiness += 4;
    } else if (input.area === "kansai_tokai") {
      growthPotential += 2;
      actionReadiness += 2;
    } else {
      stabilityFocus += 4;
    }

    if (input.currentIncome >= 400) {
      communication += 4;
      logicIt += 4;
    }

    var axes = [
      { key: "communication", label: "コミュニケーション", score: clamp(Math.round(communication), 35, 98) },
      { key: "logicIt", label: "論理・IT適性", score: clamp(Math.round(logicIt), 35, 98) },
      { key: "growthPotential", label: "成長ポテンシャル", score: clamp(Math.round(growthPotential), 35, 98) },
      { key: "stabilityFocus", label: "安定志向", score: clamp(Math.round(stabilityFocus), 35, 98) },
      { key: "actionReadiness", label: "行動準備度", score: clamp(Math.round(actionReadiness), 35, 98) }
    ];

    return axes;
  }

  function computeSalaryProjection(input, routeId, modelParams) {
    var st = modelParams.statusBase[input.status];
    var ar = modelParams.areaMultiplier[input.area];
    var strAdj = modelParams.strengthAdjust[input.strength];
    var priAdj = modelParams.priorityAdjust[input.priority];

    var rawFirstMin = (st.baseFirstMin + strAdj.firstBonus + priAdj.firstBonus) * ar.mult;
    var rawFirstMax = (st.baseFirstMax + strAdj.firstBonus * 1.2 + priAdj.firstBonus * 1.25) * ar.mult;

    // 現在年収アンカーを誠実に反映（高年収者が不当に下がりすぎない／未経験者が過大にならない）
    var current = input.currentIncome;
    var blendedMin = rawFirstMin;
    var blendedMax = rawFirstMax;

    if (current >= 400) {
      blendedMin = Math.max(rawFirstMin, current * 0.98);
      blendedMax = Math.max(rawFirstMax, current + 80);
    } else if (current === 300) {
      blendedMin = Math.max(rawFirstMin, 290);
      blendedMax = Math.max(rawFirstMax, 370);
    } else {
      // 200万円帯（フリーター・既卒等）：正社員化による着実な底上げレンジ
      blendedMin = Math.max(260, rawFirstMin);
      blendedMax = Math.max(blendedMin + 60, rawFirstMax);
    }

    // ルート固有の市場レンジ微調整
    if (routeId === "R2" || routeId === "R3") {
      blendedMax += 20;
    } else if (routeId === "R1" && input.status === "freeter_grad") {
      blendedMin = Math.min(blendedMin, Math.max(260, current + 70));
    }

    var firstYearMin = round10(blendedMin);
    var firstYearMax = round10(blendedMax);

    // レンジ逆転防止・最低幅50万円確保
    if (firstYearMax < firstYearMin + 50) {
      firstYearMax = firstYearMin + 60;
    }
    var firstYearMid = round10((firstYearMin + firstYearMax) / 2);
    // 中央値は現在年収以上を保証（誠実な維持〜上昇レンジ）
    if (firstYearMid < current) {
      var shift = round10(current - firstYearMid + 10);
      firstYearMin += shift;
      firstYearMax += shift;
      firstYearMid = round10((firstYearMin + firstYearMax) / 2);
    }

    // 3年後ポテンシャル年収レンジ
    var raw3yAddMin = (st.growth3yMin + strAdj.growth3yBonus * 0.55 + priAdj.growth3yBonus * 0.5 + ar.growthBonus) * ar.mult;
    var raw3yAddMax = (st.growth3yMax + strAdj.growth3yBonus * 0.9 + priAdj.growth3yBonus * 0.85 + ar.growthBonus * 1.4) * ar.mult;

    var threeYearMin = round10(firstYearMin + Math.max(40, raw3yAddMin));
    var threeYearMax = round10(firstYearMax + Math.max(70, raw3yAddMax));

    if (threeYearMin < firstYearMin + 40) {
      threeYearMin = firstYearMin + 40;
    }
    if (threeYearMax < threeYearMin + 70) {
      threeYearMax = threeYearMin + 80;
    }
    if (threeYearMax < firstYearMax + 60) {
      threeYearMax = firstYearMax + 60;
    }

    var threeYearMid = round10((threeYearMin + threeYearMax) / 2);

    var firstYearUpMin = Math.max(0, firstYearMin - current);
    var firstYearUpMid = Math.max(0, firstYearMid - current);
    var firstYearUpMax = Math.max(10, firstYearMax - current);

    var threeYearUpMin = Math.max(20, threeYearMin - current);
    var threeYearUpMid = Math.max(firstYearUpMid + 30, threeYearMid - current);
    var threeYearUpMax = Math.max(threeYearUpMid + 30, threeYearMax - current);

    return {
      currentIncome: current,
      firstYearMin: firstYearMin,
      firstYearMid: firstYearMid,
      firstYearMax: firstYearMax,
      threeYearMin: threeYearMin,
      threeYearMid: threeYearMid,
      threeYearMax: threeYearMax,
      firstYearUpMin: firstYearUpMin,
      firstYearUpMid: firstYearUpMid,
      firstYearUpMax: firstYearUpMax,
      threeYearUpMin: threeYearUpMin,
      threeYearUpMid: threeYearUpMid,
      threeYearUpMax: threeYearUpMax
    };
  }

  function buildPreChecklist(input, routePreChecks) {
    var base = Array.isArray(routePreChecks) && routePreChecks.length >= 3
      ? routePreChecks.slice(0, 3)
      : [
          "希望エリア・対象年齢など最新条件を事前に確認すること",
          "これまでの経験や工夫を3行のエピソードメモに整理しておくこと",
          "今すぐ転職しない選択肢も含めて、相性と条件をフラットに比較すること"
        ];
    return base;
  }

  function buildPrepMemo(result) {
    var lines = [
      "【20代・第二新卒＆未経験 キャリア適職・年収アップ30秒診断 自己分析メモ】",
      "■ 診断タイプ：" + result.careerType.name + "（" + result.routeId + " / 伸長ポテンシャルランク " + result.rank + "・スコア " + result.overallScore + "/100）",
      "■ 入力条件：",
      "  - 現在の状況：" + result.labels.status,
      "  - 現在の年収目安：約" + result.salary.currentIncome + "万円",
      "  - 得意・好きな動き方：" + result.labels.strength,
      "  - 最優先したい軸：" + result.labels.priority,
      "  - 希望勤務エリア：" + result.labels.area,
      "  - 準備状況：" + result.labels.readiness,
      "",
      "■ 想定年収シミュレーション（概算目安）：",
      "  - 転職・就職 初年度レンジ：" + result.salary.firstYearMin + "〜" + result.salary.firstYearMax + "万円（中央値 " + result.salary.firstYearMid + "万円 ／ 現在比 +" + result.salary.firstYearUpMid + "万円目安）",
      "  - 3年後ポテンシャルレンジ：" + result.salary.threeYearMin + "〜" + result.salary.threeYearMax + "万円（中央値 " + result.salary.threeYearMid + "万円 ／ 現在比 +" + result.salary.threeYearUpMid + "万円目安）",
      "",
      "■ 5軸適性スコア：",
      result.axes.map(function (a) { return "  - " + a.label + "：" + a.score + "/100"; }).join("\n"),
      "",
      "■ 相性の高い職種候補：",
      "  - " + result.careerType.fitJobs.join(" ／ "),
      "",
      "■ 書類通過率を上げる優先準備3ステップ："
    ];

    result.roadmap.forEach(function (item) {
      lines.push("  " + item.step + "（" + item.period + "）" + item.title + "：" + item.detail);
    });

    lines.push("");
    lines.push("■ 面談前チェックリスト3点：");
    result.preChecklist.forEach(function (chk, idx) {
      lines.push("  [ ] " + (idx + 1) + ". " + chk);
    });
    lines.push("");
    lines.push("※一般的な市場傾向に基づく概算シミュレーションであり、採用・年収を保証するものではありません。");

    return lines.join("\n");
  }

  function evaluate(rawInput, config) {
    if (!config || !config.modelParams || !config.careerTypes) {
      throw new Error("config.json is required with modelParams and careerTypes");
    }

    var input = normalizeInput(rawInput);
    var routeId = resolveRouteId(input);
    var careerType = config.careerTypes[routeId] || config.careerTypes.R6;
    var route = (config.routes && config.routes[routeId]) ? config.routes[routeId] : null;
    var axes = computeAxes(input, config.modelParams);
    var salary = computeSalaryProjection(input, routeId, config.modelParams);

    var avgAxis = axes.reduce(function (sum, a) { return sum + a.score; }, 0) / axes.length;
    var upBoost = clamp(Math.round(salary.threeYearUpMid / 18), 0, 12);
    var overallScore = clamp(Math.round(avgAxis * 0.88 + upBoost), 45, 98);
    var rank = overallScore >= 84 ? "S" : (overallScore >= 74 ? "A" : "B");
    var rankLabel = rank === "S"
      ? "伸びしろ大・積極アクション期"
      : (rank === "A" ? "好条件を狙えるバランス期" : "棚卸し＆土台固め優先期");

    var labels = {
      status: config.modelParams.statusBase[input.status].label,
      currentIncome: "約" + input.currentIncome + "万円",
      strength: config.modelParams.strengthAdjust[input.strength].label,
      priority: config.modelParams.priorityAdjust[input.priority].label,
      area: config.modelParams.areaMultiplier[input.area].label,
      readiness: config.modelParams.readinessAdjust[input.readiness].label
    };

    var preChecklist = buildPreChecklist(input, route ? route.preCheckItems : null);

    var result = {
      input: input,
      labels: labels,
      routeId: routeId,
      careerType: careerType,
      route: route,
      axes: axes,
      overallScore: overallScore,
      rank: rank,
      rankLabel: rankLabel,
      salary: salary,
      roadmap: careerType.roadmap,
      preChecklist: preChecklist
    };

    result.prepMemo = buildPrepMemo(result);
    return result;
  }

  return {
    VALID_STATUS: VALID_STATUS,
    VALID_INCOME: VALID_INCOME,
    VALID_STRENGTH: VALID_STRENGTH,
    VALID_PRIORITY: VALID_PRIORITY,
    VALID_AREA: VALID_AREA,
    VALID_READINESS: VALID_READINESS,
    normalizeInput: normalizeInput,
    resolveRouteId: resolveRouteId,
    evaluate: evaluate
  };
});
