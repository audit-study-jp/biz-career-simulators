(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.Tool10Calc = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var VALID_ROLE_TRACK = [
    "mfg_rd_design",
    "mfg_prod_qa_chem",
    "tech_sales_hybrid",
    "b2b_sales",
    "b2c_retail_sales",
    "planning_biz_other"
  ];
  var VALID_EXPERIENCE = ["1_2y", "3_5y", "6_10y", "11y_plus"];
  var VALID_AGE_BAND = ["20s", "30s", "40_44", "45_plus"];
  var VALID_TARGET_AREA = ["kanto", "tokai", "kansai", "nationwide"];
  var VALID_CURRENT_SALARY = [
    "under_400",
    "400_500",
    "500_650",
    "650_800",
    "800_1000",
    "1000_plus"
  ];
  var VALID_PRIORITY_AXIS = [
    "salary_up",
    "growth_industry",
    "consulting_mgmt",
    "balance_stability"
  ];

  var SALARY_ANCHOR_MAN = {
    under_400: 360,
    "400_500": 450,
    "500_650": 575,
    "650_800": 725,
    "800_1000": 900,
    "1000_plus": 1100
  };

  var ROLE_BASE_MID = {
    mfg_rd_design: 560,
    mfg_prod_qa_chem: 525,
    tech_sales_hybrid: 615,
    b2b_sales: 555,
    b2c_retail_sales: 475,
    planning_biz_other: 585
  };

  var EXP_FACTOR = {
    "1_2y": 0.84,
    "3_5y": 1.0,
    "6_10y": 1.16,
    "11y_plus": 1.29
  };

  var AGE_FACTOR = {
    "20s": 0.94,
    "30s": 1.04,
    "40_44": 1.08,
    "45_plus": 1.06
  };

  var AREA_FACTOR = {
    kanto: 1.08,
    tokai: 1.02,
    kansai: 1.0,
    nationwide: 0.93
  };

  var PRIORITY_ADJUST = {
    salary_up: 1.05,
    growth_industry: 1.06,
    consulting_mgmt: 1.08,
    balance_stability: 0.96
  };

  function clamp(num, min, max) {
    return Math.max(min, Math.min(max, num));
  }

  function round10(num) {
    return Math.round(num / 10) * 10;
  }

  function normalizeInput(raw) {
    var src = raw || {};
    var roleTrack = VALID_ROLE_TRACK.indexOf(src.roleTrack) >= 0 ? src.roleTrack : "mfg_rd_design";
    var experienceYears = VALID_EXPERIENCE.indexOf(src.experienceYears) >= 0 ? src.experienceYears : "3_5y";
    var ageBand = VALID_AGE_BAND.indexOf(src.ageBand) >= 0 ? src.ageBand : "30s";
    var targetArea = VALID_TARGET_AREA.indexOf(src.targetArea) >= 0 ? src.targetArea : "kanto";
    var currentSalary = VALID_CURRENT_SALARY.indexOf(src.currentSalary) >= 0 ? src.currentSalary : "500_650";
    var priorityAxis = VALID_PRIORITY_AXIS.indexOf(src.priorityAxis) >= 0 ? src.priorityAxis : "salary_up";

    return {
      roleTrack: roleTrack,
      experienceYears: experienceYears,
      ageBand: ageBand,
      targetArea: targetArea,
      currentSalary: currentSalary,
      currentSalaryMan: SALARY_ANCHOR_MAN[currentSalary],
      priorityAxis: priorityAxis
    };
  }

  /**
   * 2026年一般公開税社保基準による概算手取り年収試算
   * - 給与所得控除（850万円超上限195万円）
   * - 基礎控除48万円（所得税）／43万円（住民税）
   * - 社会保険標準率 約14.8%
   * - 復興特別所得税（2.1%）含む累進所得税 ＋ 住民税（10%＋均等割5,000円）
   */
  function estimateTakeHome2026(grossManYen) {
    var safeMan = Math.max(100, Number(grossManYen) || 360);
    var gross = Math.round(safeMan * 10000);

    var empDeduction;
    if (gross <= 1625000) {
      empDeduction = 550000;
    } else if (gross <= 1800000) {
      empDeduction = Math.round(gross * 0.4 - 100000);
    } else if (gross <= 3600000) {
      empDeduction = Math.round(gross * 0.3 + 80000);
    } else if (gross <= 6600000) {
      empDeduction = Math.round(gross * 0.2 + 440000);
    } else if (gross <= 8500000) {
      empDeduction = Math.round(gross * 0.1 + 1100000);
    } else {
      empDeduction = 1950000;
    }

    var socialInsurance = Math.round(gross * 0.148);
    var taxableIncome = Math.max(0, Math.floor((gross - empDeduction - socialInsurance - 480000) / 1000) * 1000);

    var baseIncomeTax;
    if (taxableIncome <= 1950000) {
      baseIncomeTax = taxableIncome * 0.05;
    } else if (taxableIncome <= 3300000) {
      baseIncomeTax = taxableIncome * 0.1 - 97500;
    } else if (taxableIncome <= 6950000) {
      baseIncomeTax = taxableIncome * 0.2 - 427500;
    } else if (taxableIncome <= 9000000) {
      baseIncomeTax = taxableIncome * 0.23 - 636000;
    } else if (taxableIncome <= 18000000) {
      baseIncomeTax = taxableIncome * 0.33 - 1536000;
    } else if (taxableIncome <= 40000000) {
      baseIncomeTax = taxableIncome * 0.4 - 2796000;
    } else {
      baseIncomeTax = taxableIncome * 0.45 - 4796000;
    }
    var incomeTax = Math.max(0, Math.round(baseIncomeTax * 1.021));

    var resTaxable = Math.max(0, Math.floor((gross - empDeduction - socialInsurance - 430000) / 1000) * 1000);
    var residentTax = Math.max(0, Math.round(resTaxable * 0.1 + 5000));

    var netYen = Math.max(0, gross - socialInsurance - incomeTax - residentTax);
    var netMan = Math.round(netYen / 10000);
    var takeHomeRate = Math.round((netYen / gross) * 1000) / 10;

    return {
      grossMan: Math.round(safeMan),
      netMan: netMan,
      socialInsuranceMan: Math.round(socialInsurance / 10000),
      incomeTaxMan: Math.round(incomeTax / 10000),
      residentTaxMan: Math.round(residentTax / 10000),
      takeHomeRate: takeHomeRate
    };
  }

  /**
   * 職種・地域・年齢別の優先ルーティング（R1〜R6）
   */
  function resolveRoute(input, config) {
    var routeKey;
    if (input.roleTrack === "mfg_rd_design" || input.roleTrack === "mfg_prod_qa_chem") {
      routeKey = "R1_MAKER_TECH_PRIORITY";
    } else if (input.roleTrack === "tech_sales_hybrid") {
      routeKey = "R3_TECH_SALES_HYBRID";
    } else if (
      input.targetArea === "kansai" &&
      input.ageBand !== "45_plus" &&
      (input.roleTrack === "planning_biz_other" ||
        ((input.roleTrack === "b2b_sales" || input.roleTrack === "b2c_retail_sales") &&
          input.priorityAxis === "consulting_mgmt"))
    ) {
      routeKey = "R4_KANSAI_CONSULTING";
    } else if (input.roleTrack === "b2b_sales" || input.roleTrack === "b2c_retail_sales") {
      routeKey = "R2_SALES_UPGRADE_PRIORITY";
    } else if (
      input.roleTrack === "planning_biz_other" &&
      (input.ageBand === "20s" || input.ageBand === "30s")
    ) {
      routeKey = "R5_HIGHCLASS_6DOMAINS";
    } else {
      routeKey = "R6_COMPARE_INVENTORY_FALLBACK";
    }

    var shortCode = routeKey.slice(0, 2);
    var rawRoute = (config && config.routes && config.routes[routeKey]) ? config.routes[routeKey] : null;
    if (!rawRoute) {
      return {
        routeKey: routeKey,
        shortCode: shortCode,
        route: null,
        visibleSecondary: []
      };
    }

    var filteredSecondary = (rawRoute.secondary || []).filter(function (item) {
      if (Array.isArray(item.visibleAgeBands) && item.visibleAgeBands.length > 0) {
        return item.visibleAgeBands.indexOf(input.ageBand) >= 0;
      }
      return true;
    });

    return {
      routeKey: routeKey,
      shortCode: shortCode,
      route: rawRoute,
      visibleSecondary: filteredSecondary
    };
  }

  /**
   * 5軸市場価値レーダー（各0〜100整数）
   * 1. 職種専門希少性
   * 2. 市場成長需要
   * 3. 給与伸びしろ
   * 4. 再現実績アピール力
   * 5. 働き方持続性
   */
  function computeAxes(input, marketMid) {
    var rarity = 62;
    var demand = 64;
    var upside = 60;
    var proof = 58;
    var sustainability = 64;

    if (input.roleTrack === "mfg_rd_design") {
      rarity += 22;
      demand += 18;
      upside += 10;
      sustainability += 10;
    } else if (input.roleTrack === "mfg_prod_qa_chem") {
      rarity += 18;
      demand += 16;
      upside += 8;
      sustainability += 14;
    } else if (input.roleTrack === "tech_sales_hybrid") {
      rarity += 24;
      demand += 20;
      upside += 16;
      proof += 8;
    } else if (input.roleTrack === "b2b_sales") {
      rarity += 10;
      demand += 22;
      upside += 18;
      proof += 12;
    } else if (input.roleTrack === "b2c_retail_sales") {
      rarity += 4;
      demand += 14;
      upside += 14;
      proof += 10;
      sustainability -= 4;
    } else {
      rarity += 14;
      demand += 14;
      upside += 12;
      proof += 10;
      sustainability += 8;
    }

    if (input.experienceYears === "1_2y") {
      proof += 2;
      upside += 12;
    } else if (input.experienceYears === "3_5y") {
      rarity += 6;
      proof += 12;
      upside += 10;
    } else if (input.experienceYears === "6_10y") {
      rarity += 12;
      proof += 20;
      upside += 6;
    } else {
      rarity += 14;
      proof += 24;
      sustainability += 6;
    }

    if (input.targetArea === "kanto") {
      demand += 10;
      upside += 6;
    } else if (input.targetArea === "tokai") {
      demand += (input.roleTrack === "mfg_rd_design" || input.roleTrack === "mfg_prod_qa_chem" || input.roleTrack === "tech_sales_hybrid") ? 12 : 4;
      sustainability += 6;
    } else if (input.targetArea === "kansai") {
      demand += 7;
      sustainability += 4;
    } else {
      sustainability += 10;
    }

    if (input.priorityAxis === "salary_up") {
      upside += 10;
    } else if (input.priorityAxis === "growth_industry") {
      demand += 10;
      rarity += 6;
    } else if (input.priorityAxis === "consulting_mgmt") {
      proof += 8;
      upside += 8;
    } else if (input.priorityAxis === "balance_stability") {
      sustainability += 16;
      upside -= 4;
    }

    var gap = marketMid - input.currentSalaryMan;
    if (gap >= 100) {
      upside += 10;
    } else if (gap >= 40) {
      upside += 5;
    } else if (gap < 0) {
      proof += 6;
      upside -= 6;
    }

    return [
      { key: "rarity", label: "職種専門希少性", score: clamp(Math.round(rarity), 38, 98) },
      { key: "demand", label: "市場成長需要", score: clamp(Math.round(demand), 38, 98) },
      { key: "upside", label: "給与伸びしろ", score: clamp(Math.round(upside), 38, 98) },
      { key: "proof", label: "再現実績アピール力", score: clamp(Math.round(proof), 38, 98) },
      { key: "sustainability", label: "働き方持続性", score: clamp(Math.round(sustainability), 38, 98) }
    ];
  }

  function computeSalaryModel(input) {
    var base = ROLE_BASE_MID[input.roleTrack];
    var expF = EXP_FACTOR[input.experienceYears];
    var ageF = AGE_FACTOR[input.ageBand];
    var areaF = AREA_FACTOR[input.targetArea];
    var priF = PRIORITY_ADJUST[input.priorityAxis];

    // 東海エリアの製造メーカー技術職は半導体・自動車・FA集積のため補正
    var tokaiMfgBonus =
      input.targetArea === "tokai" &&
      (input.roleTrack === "mfg_rd_design" || input.roleTrack === "mfg_prod_qa_chem")
        ? 1.05
        : 1.0;

    var pureMarketMid = base * expF * ageF * areaF * priF * tokaiMfgBonus;

    // 経験と現職実力の緩やかな反映（市場水準から極端に乖離しない範囲で補正）
    var current = input.currentSalaryMan;
    var blendedMid = pureMarketMid * 0.72 + current * 0.28;

    // 市場標準が現在年収を大きく下回る場合は、市場標準寄りの誠実レンジを維持
    var marketMid = round10(clamp(blendedMid, 360, 1400));
    var halfWidth = round10(clamp(marketMid * 0.14, 50, 170));
    var marketMin = Math.max(300, marketMid - halfWidth);
    var marketMax = marketMid + halfWidth;

    if (marketMin >= marketMid) marketMin = marketMid - 40;
    if (marketMax <= marketMid) marketMax = marketMid + 40;

    var diffMid = marketMid - current;
    var isAboveMarket = current > marketMid;

    // 3年後ポテンシャル年収（現在水準と市場中央値の大きい方を起点に3年成長幅を加算）
    var anchor3y = Math.max(current, marketMid);
    var growthRate3y =
      input.priorityAxis === "balance_stability"
        ? 0.14
        : input.priorityAxis === "consulting_mgmt"
          ? 0.24
          : 0.2;
    if (input.ageBand === "45_plus") {
      growthRate3y *= 0.72;
    } else if (input.ageBand === "40_44") {
      growthRate3y *= 0.85;
    }

    var threeYearMid = round10(Math.max(marketMid + 60, anchor3y * (1 + growthRate3y)));
    var threeHalf = round10(clamp(threeYearMid * 0.13, 60, 190));
    var threeYearMin = Math.max(marketMin + 40, threeYearMid - threeHalf);
    var threeYearMax = Math.max(marketMax + 60, threeYearMid + threeHalf);
    if (threeYearMin >= threeYearMid) threeYearMin = threeYearMid - 50;
    if (threeYearMax <= threeYearMid) threeYearMax = threeYearMid + 50;

    var currentTakeHome = estimateTakeHome2026(current);
    var marketTakeHome = estimateTakeHome2026(marketMid);
    var takeHomeDiffMan = marketTakeHome.netMan - currentTakeHome.netMan;

    var marketComment = isAboveMarket
      ? "現在の待遇が市場標準を上回っています。同水準以上を維持・拡張するハイクラス比較や現職交渉の観点を整理します。"
      : diffMid >= 80
        ? "現在の年収帯に対して市場価値中央値に大きな伸びしろがあります。職種専門性と定量実績の整理で好条件オファーを狙いやすい水準です。"
        : diffMid >= 20
          ? "市場標準との差分から着実な年収アップが見込める水準です。伸びる業界・評価制度の強い企業選定が鍵になります。"
          : "現在年収は市場標準とほぼ同水準です。基本給ベース・賞与比率・残業時間を含めた実質条件と成長領域の比較が有効です。";

    return {
      currentGrossMan: current,
      marketMin: marketMin,
      marketMid: marketMid,
      marketMax: marketMax,
      diffMid: diffMid,
      isAboveMarket: isAboveMarket,
      marketComment: marketComment,
      threeYearMin: threeYearMin,
      threeYearMid: threeYearMid,
      threeYearMax: threeYearMax,
      currentTakeHome: currentTakeHome,
      marketTakeHome: marketTakeHome,
      takeHomeDiffMan: takeHomeDiffMan
    };
  }

  /**
   * 職務経歴アピールメモ（定量成果テンプレート＋スキル整理）生成
   */
  function buildCareerPitchMemo(result) {
    var track = result.input.roleTrack;
    var templatesByTrack = {
      mfg_rd_design: [
        "・担当製品／領域：［例：車載・半導体製造装置・産業機器の機構／回路／組込設計］",
        "・定量成果（コスト・品質・納期）：［例：部品点数 18% 削減・試作リードタイム 3週間短縮・不具合発生率 0.4%→0.1%改善］",
        "・設計標準化／量産移管：［例：量産立ち上げ工程を3機種主導、3D CAD／CAE解析による手戻り削減］"
      ],
      mfg_prod_qa_chem: [
        "・担当工程／ライン：［例：量産ラインの生産技術・設備保全・品質保証（ISO/IATF）・材料評価］",
        "・定量成果（歩留まり・稼働率）：［例：歩留まり率 92.5%→97.2%改善・ライン停止時間 月14時間削減・不良流出0件継続］",
        "・技術標準化／自動化：［例：検査工程の省人化・SOP標準化により年間コスト 約480万円削減］"
      ],
      tech_sales_hybrid: [
        "・担当領域／技術商材：［例：FA装置・組込ソフト・産業DX・B2B技術ソリューションのプリセールス／技術営業］",
        "・定量成果（受注・粗利）：［例：年間受注額 1.8億円（目標達成率 124%）・技術提案経由の粗利率 +6.5pt改善］",
        "・部門連携実績：［例：顧客要件を設計・開発部門へ構造化翻訳し、大型案件の立ち上げリードタイムを25%短縮］"
      ],
      b2b_sales: [
        "・担当商材／顧客層：［例：法人向けSaaS・ITソリューション・メーカー法人営業（新規開拓＋既存深耕）］",
        "・定量成果（売上・達成率）：［例：通期予算達成率 118%（3期連続達成）・年間新規契約 24社・既存アップセル率 135%］",
        "・再現性プロセス：［例：商談フェーズ管理と提案テンプレート標準化により、チーム受注率を 22%→31%へ向上］"
      ],
      b2c_retail_sales: [
        "・担当商材／顧客規模：［例：個人向け高単価商材・店舗/エリア統括・金融/不動産・インサイドセールス］",
        "・定量成果（成約・粗利）：［例：月間成約率 38%（拠点内上位10%）・年間粗利貢献 4,200万円・紹介比率 28%］",
        "・再現性・育成：［例：ヒアリングシートと初回クロージング手順を言語化し、後輩3名の立ち上がりを半減］"
      ],
      planning_biz_other: [
        "・担当ミッション：［例：事業企画・営業企画・業務改善プロジェクト推進・KPI管理・管理部門高度化］",
        "・定量成果（利益・工数）：［例：部門粗利率 +4.2pt改善・月次管理工数 65時間/月削減・新規施策ROI 240%達成］",
        "・横断推進力：［例：営業・開発・製造など複数部門の合意形成を主導し、全社導入プロジェクトを予定通り完遂］"
      ]
    };

    var bullets = templatesByTrack[track] || templatesByTrack.mfg_rd_design;
    var diffStr = result.salary.diffMid >= 0
      ? "+" + result.salary.diffMid + "万円"
      : result.salary.diffMid + "万円";
    var netDiffStr = result.salary.takeHomeDiffMan >= 0
      ? "+" + result.salary.takeHomeDiffMan + "万円"
      : result.salary.takeHomeDiffMan + "万円";

    var lines = [
      "【営業職・メーカー技術職 市場価値診断 職務経歴アピールメモ】",
      "■ 診断タイプ：" + result.profile.name + "（" + result.routeInfo.shortCode + " ／ RANK " + result.rank + "・総合スコア " + result.overallScore + "/100）",
      "■ 入力条件：" + result.labels.roleTrack + " ／ 経験 " + result.labels.experienceYears + " ／ " + result.labels.ageBand + " ／ " + result.labels.targetArea + " ／ 現在 " + result.labels.currentSalary + " ／ 優先軸：" + result.labels.priorityAxis,
      "",
      "■ 市場価値・手取り試算サマリー（2026年標準概算）：",
      "  - 想定市場価値レンジ：" + result.salary.marketMin + "〜" + result.salary.marketMax + "万円（中央値 " + result.salary.marketMid + "万円 ／ 現在比 " + diffStr + "）",
      "  - 概算手取り年収（2026年基準）：現在 約" + result.salary.currentTakeHome.netMan + "万円 → 想定中央値 約" + result.salary.marketTakeHome.netMan + "万円（差額 " + netDiffStr + "）",
      "  - 3年後ポテンシャル年収：" + result.salary.threeYearMin + "〜" + result.salary.threeYearMax + "万円（中央値 " + result.salary.threeYearMid + "万円）",
      "  - 評価所見：" + result.salary.marketComment,
      "",
      "■ 5軸市場価値スコア：",
      result.axes.map(function (a) { return "  - " + a.label + "：" + a.score + "/100"; }).join("\n"),
      "",
      "■ 職務経歴書・面談用 定量成果アピールテンプレート（数値を差し替えて活用）：",
      bullets.join("\n"),
      "",
      "■ 優先準備3ステップ："
    ];

    result.nextSteps.forEach(function (st, idx) {
      lines.push("  [ ] STEP " + (idx + 1) + "（" + st.period + "）" + st.title + "：" + st.detail);
    });

    lines.push("");
    lines.push("※本メモは一般公開基準・採用市場傾向に基づく概算シミュレーションです。内定・提示年収を保証するものではありません。");
    return lines.join("\n");
  }

  function evaluate(rawInput, config) {
    if (!config || !config.profiles || !config.optionLabels) {
      throw new Error("config with profiles and optionLabels is required");
    }

    var input = normalizeInput(rawInput);
    var routeInfo = resolveRoute(input, config);
    var profile = config.profiles[routeInfo.routeKey] || config.profiles.R6_COMPARE_INVENTORY_FALLBACK;
    var salary = computeSalaryModel(input);
    var axes = computeAxes(input, salary.marketMid);

    var avgAxis = axes.reduce(function (s, a) { return s + a.score; }, 0) / axes.length;
    var upsideBoost = salary.isAboveMarket ? 6 : clamp(Math.round(Math.max(0, salary.diffMid) / 22), 0, 10);
    var overallScore = clamp(Math.round(avgAxis * 0.9 + upsideBoost), 48, 98);
    var rank = overallScore >= 84 ? "S" : (overallScore >= 73 ? "A" : "B");
    var rankLabel = rank === "S"
      ? "高市場価値・条件向上チャンス期"
      : (rank === "A" ? "専門性評価が伸びやすい好機" : "実績棚卸し＆比較設計優先期");

    var ol = config.optionLabels;
    var labels = {
      roleTrack: ol.roleTrack[input.roleTrack] || input.roleTrack,
      experienceYears: ol.experienceYears[input.experienceYears] || input.experienceYears,
      ageBand: ol.ageBand[input.ageBand] || input.ageBand,
      targetArea: ol.targetArea[input.targetArea] || input.targetArea,
      currentSalary: ol.currentSalary[input.currentSalary] || (input.currentSalaryMan + "万円"),
      priorityAxis: ol.priorityAxis[input.priorityAxis] || input.priorityAxis
    };

    var preChecklist = (routeInfo.route && Array.isArray(routeInfo.route.preCheckItems) && routeInfo.route.preCheckItems.length >= 3)
      ? routeInfo.route.preCheckItems.slice(0, 3)
      : [
          "直近3年の定量実績（売上・粗利・歩留まり・工数削減等）を3行で整理しておくこと",
          "希望勤務エリア・職種区分が各窓口の対象範囲と合致しているか公式サイトで確認すること",
          "今すぐ転職しない選択肢も含め、現職条件と市場評価を数字でフラットに比べること"
        ];

    var result = {
      input: input,
      labels: labels,
      routeKey: routeInfo.routeKey,
      routeInfo: routeInfo,
      profile: profile,
      salary: salary,
      axes: axes,
      overallScore: overallScore,
      rank: rank,
      rankLabel: rankLabel,
      nextSteps: profile.nextSteps,
      preChecklist: preChecklist
    };

    result.careerPitchMemo = buildCareerPitchMemo(result);
    return result;
  }

  return {
    VALID_ROLE_TRACK: VALID_ROLE_TRACK,
    VALID_EXPERIENCE: VALID_EXPERIENCE,
    VALID_AGE_BAND: VALID_AGE_BAND,
    VALID_TARGET_AREA: VALID_TARGET_AREA,
    VALID_CURRENT_SALARY: VALID_CURRENT_SALARY,
    VALID_PRIORITY_AXIS: VALID_PRIORITY_AXIS,
    SALARY_ANCHOR_MAN: SALARY_ANCHOR_MAN,
    normalizeInput: normalizeInput,
    estimateTakeHome2026: estimateTakeHome2026,
    resolveRoute: resolveRoute,
    buildCareerPitchMemo: buildCareerPitchMemo,
    evaluate: evaluate
  };
});
