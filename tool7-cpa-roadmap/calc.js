(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.CpaRoadmapCalc = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var VALID_STAGES = [
    "tantou_passed_first",
    "ronbun_revenge_none",
    "ronbun_revenge_partial",
    "parallel_beginner"
  ];
  var VALID_FOCUS = [
    "tax",
    "accounting",
    "audit_law",
    "elective_balance"
  ];
  var VALID_OUTPUT = [
    "input_only",
    "mock_plateau",
    "time_shortage",
    "final_polish"
  ];
  var VALID_REMAINING = [
    "over_6m",
    "m3_to_5",
    "m1_to_2",
    "next_year"
  ];

  var SUBJECT_DEFS = [
    { key: "zaimu", name: "財務会計論", shortName: "財務会計", color: "#1d4ed8", baseWeight: 28, examPoints: 200 },
    { key: "kanri", name: "管理会計論", shortName: "管理会計", color: "#0284c7", baseWeight: 16, examPoints: 100 },
    { key: "kansa", name: "監査論", shortName: "監査論", color: "#0f766e", baseWeight: 13, examPoints: 100 },
    { key: "kigyoho", name: "企業法", shortName: "企業法", color: "#7c3aed", baseWeight: 13, examPoints: 100 },
    { key: "sozei", name: "租税法", shortName: "租税法", color: "#d97706", baseWeight: 19, examPoints: 100 },
    { key: "sentaku", name: "選択科目（経営学等）", shortName: "選択科目", color: "#db2777", baseWeight: 11, examPoints: 100 }
  ];

  var STAGE_LABELS = {
    tantou_passed_first: "短答合格直後・初学論文チャレンジ",
    ronbun_revenge_none: "論文リベンジ（科目合格なし）",
    ronbun_revenge_partial: "論文リベンジ（一部科目合格あり）",
    parallel_beginner: "短答＋論文並行・これから本格始動"
  };

  var FOCUS_LABELS = {
    tax: "租税法（計算×理論の得点源化）",
    accounting: "財務会計論・管理会計論（計算＆理論論証）",
    audit_law: "監査論・企業法（典型論点の規範・あてはめ）",
    elective_balance: "選択科目（経営学等）・全科目バランス"
  };

  var OUTPUT_LABELS = {
    input_only: "インプット中心・答案未着手",
    mock_plateau: "模試・答練で偏差値50前後伸び悩み",
    time_shortage: "論証記憶あり・時間内記述不足",
    final_polish: "直前期の総仕上げ・弱点潰し"
  };

  var REMAINING_LABELS = {
    over_6m: "6か月以上（基礎〜応用じっくり期）",
    m3_to_5: "3〜5か月（答練＆論証仕上げ期）",
    m1_to_2: "1〜2か月（直前総まとめ期）",
    next_year: "次年度以降（長期計画）"
  };

  var REMAINING_WEEKS = {
    over_6m: 32,
    m3_to_5: 17,
    m1_to_2: 7,
    next_year: 52
  };

  var TYPE_PROFILES = {
    TYPE_OUTPUT_JUMP: {
      code: "TYPE 01",
      name: "答案アウトプット即戦力化タイプ",
      shortName: "答案アウトプット即戦力化型",
      routeId: "ROUTE_OUTPUT_AI",
      summary: "インプット知識を「採点官に伝わる答案の型（問題提起→規範→あてはめ）」へ変換する演習量が合否の分岐点です。早めに書いて客観フィードバックを回すことで偏差値50の壁を突破できます。",
      highlights: [
        "1問30分でも白紙から答案構成を作る習慣化",
        "採点講評で「論点ズレ・あてはめ不足」を即修正",
        "重点科目の典型A論点から優先的に書き切る"
      ]
    },
    TYPE_TIME_STRATEGY: {
      code: "TYPE 02",
      name: "答案構成＆時間配分・突破タイプ",
      shortName: "答案構成＆時間配分突破型",
      routeId: "ROUTE_OUTPUT_AI",
      summary: "論証ストック自体は戦える水準に達しています。残る課題は「答案構成の時間短縮」と「コンパクトに結論＋規範＋あてはめを書き切る表現圧縮力」です。",
      highlights: [
        "答案構成メモを5〜8分以内に制限する時間管理",
        "長文論証をキーワード3点へ圧縮する添削訓練",
        "計算と理論の切替ラインを事前にルール化"
      ]
    },
    TYPE_TAX_SYSTEMATIC: {
      code: "TYPE 03",
      name: "租税法＆全科目体系化ブーストタイプ",
      shortName: "租税法＆全科目体系化型",
      routeId: "ROUTE_FULL_SET",
      summary: "論文式の新規・重量級科目である租税法を軸に、6科目全体の論証集と過去問対応マップを一気通貫で整理することで、短期間で総合偏差値を安定ゾーンへ引き上げられます。",
      highlights: [
        "租税法（法人・所得・消費）の計算パターン高速回転",
        "論証集×過去問マップでA・Bランク論点の抜け漏れを一掃",
        "計算の取りこぼしゼロと理論の条文根拠明示を両立"
      ]
    },
    TYPE_THEORY_CORE: {
      code: "TYPE 04",
      name: "主力科目集中・論証＆過去問仕上げタイプ",
      shortName: "主力科目集中仕上げ型",
      routeId: "ROUTE_FULL_SET",
      summary: "配点・難度の高い主力科目（会計学・監査論・企業法・選択科目）を体系教材と過去問マップで縦断整理し、弱点単元の取りこぼしを潰すことで合格安全圏へ押し上げます。",
      highlights: [
        "配点比率の高い主力科目へ週間学習時間を戦略集中",
        "テキスト本文→論証集→過去問対応の3点セット反復",
        "弱点論点リストを作成し直前2週間で総復習"
      ]
    },
    TYPE_FOUNDATION_ROADMAP: {
      code: "TYPE 05",
      name: "基礎固め＆長期ロードマップ設計タイプ",
      shortName: "基礎固め＆長期ロードマップ型",
      routeId: "ROUTE_SAMPLE_START",
      summary: "本試験まで十分な準備期間があるため、まず無料見本と科目別ロードマップで「論文答案の完成形」を掴み、会計学の計算土台＋租税法・理論の計画的な積み上げを行うのが王道です。",
      highlights: [
        "最初に論文式の全体像と答案の型を無料見本で確認",
        "財務・管理の計算ルーティンを毎日欠かさず維持",
        "早めに1問ずつ答案を書くリズムを作り直前期の焦りを防止"
      ]
    }
  };

  function clamp(num, min, max) {
    if (typeof num !== "number" || !isFinite(num)) return min;
    return Math.min(max, Math.max(min, num));
  }

  function sanitizeInput(raw) {
    var src = raw && typeof raw === "object" ? raw : {};
    var stage = VALID_STAGES.indexOf(src.stage) >= 0 ? src.stage : "tantou_passed_first";
    var focusSubject = VALID_FOCUS.indexOf(src.focusSubject) >= 0 ? src.focusSubject : "tax";
    var outputStatus = VALID_OUTPUT.indexOf(src.outputStatus) >= 0 ? src.outputStatus : "mock_plateau";
    var remainingMonths = VALID_REMAINING.indexOf(src.remainingMonths) >= 0 ? src.remainingMonths : "m3_to_5";

    var hoursNum = Number(src.weeklyHours);
    if (!isFinite(hoursNum)) hoursNum = 35;
    hoursNum = Math.round(clamp(hoursNum, 15, 60));

    return {
      stage: stage,
      weeklyHours: hoursNum,
      focusSubject: focusSubject,
      outputStatus: outputStatus,
      remainingMonths: remainingMonths
    };
  }

  /**
   * 2027-01-01 00:00:00 JST 境界判定ヘルパー（純粋日時ロジック）
   * 焼き付き防止のため、日付に依存した古い価格を表示しない
   */
  function getOfferWindow(nowDate) {
    var d = nowDate instanceof Date && isFinite(nowDate.getTime()) ? nowDate : new Date();
    // 2027-01-01 00:00:00 +09:00 === 2026-12-31T15:00:00.000Z
    var switchUtcMs = Date.UTC(2026, 11, 31, 15, 0, 0);
    var isBefore2027Jst = d.getTime() < switchUtcMs;
    return {
      phase: isBefore2027Jst ? "launch_campaign" : "regular",
      isBefore2027Jst: isBefore2027Jst
    };
  }

  /**
   * 6科目別の週間推奨学習配分を算出
   * - 整数%の合計が厳密に 100%
   * - 小数第1位時間（0.1h単位）の合計が厳密に weeklyHours と一致
   */
  function computeSubjectAllocation(input) {
    var w = {
      zaimu: 28,
      kanri: 16,
      kansa: 13,
      kigyoho: 13,
      sozei: 19,
      sentaku: 11
    };

    // 1. 受験ステージによる補正
    if (input.stage === "tantou_passed_first") {
      w.sozei += 6;
      w.sentaku += 3;
      w.zaimu -= 4;
      w.kanri -= 2;
      w.kansa -= 1.5;
      w.kigyoho -= 1.5;
    } else if (input.stage === "ronbun_revenge_none") {
      w.zaimu += 2;
      w.kansa += 1.5;
      w.kigyoho += 1.5;
      w.sozei -= 2;
      w.sentaku -= 3;
    } else if (input.stage === "ronbun_revenge_partial") {
      // 一部科目合格あり：残り重点科目と租税/会計の決定力へ集中
      w.zaimu += 2;
      w.sozei += 2;
      w.kansa -= 1;
      w.kigyoho -= 1;
      w.sentaku -= 2;
    } else if (input.stage === "parallel_beginner") {
      w.zaimu += 6;
      w.kanri += 4;
      w.sozei -= 5;
      w.sentaku -= 5;
    }

    // 2. 不安が大きい主力科目による重点シフト
    if (input.focusSubject === "tax") {
      w.sozei += 9;
      w.zaimu -= 3;
      w.kanri -= 2;
      w.kansa -= 1.5;
      w.kigyoho -= 1.5;
      w.sentaku -= 1;
    } else if (input.focusSubject === "accounting") {
      w.zaimu += 7;
      w.kanri += 5;
      w.sozei -= 4;
      w.kansa -= 3;
      w.kigyoho -= 3;
      w.sentaku -= 2;
    } else if (input.focusSubject === "audit_law") {
      w.kansa += 6.5;
      w.kigyoho += 6.5;
      w.zaimu -= 5;
      w.kanri -= 3;
      w.sozei -= 3;
      w.sentaku -= 2;
    } else if (input.focusSubject === "elective_balance") {
      w.sentaku += 6;
      w.sozei += 1;
      w.zaimu -= 3;
      w.kanri -= 2;
      w.kansa -= 1;
      w.kigyoho -= 1;
    }

    // 3. 答案アウトプット現在地・残り期間による微調整
    if (input.outputStatus === "time_shortage") {
      w.zaimu += 2;
      w.kigyoho += 1.5;
      w.kansa += 1;
      w.sentaku -= 2;
      w.sozei -= 1.5;
      w.kanri -= 1;
    } else if (input.outputStatus === "final_polish") {
      w.sozei += 2;
      w.kansa += 1;
      w.kigyoho += 1;
      w.zaimu -= 2;
      w.kanri -= 1;
      w.sentaku -= 1;
    }

    if (input.remainingMonths === "m1_to_2") {
      w.sozei += 2;
      w.kansa += 1;
      w.kigyoho += 1;
      w.zaimu -= 2;
      w.kanri -= 1;
      w.sentaku -= 1;
    } else if (input.remainingMonths === "next_year") {
      w.zaimu += 3;
      w.kanri += 2;
      w.sozei -= 3;
      w.sentaku -= 2;
    }

    // 最小フロア保証（全6科目最低 5% 以上）
    var keys = SUBJECT_DEFS.map(function (s) { return s.key; });
    var rawList = keys.map(function (k) {
      return { key: k, raw: Math.max(5, w[k]) };
    });
    var sumRaw = rawList.reduce(function (acc, item) { return acc + item.raw; }, 0);

    // 最大剰余法で整数%合計を厳密に 100 に揃える
    var exactPcts = rawList.map(function (item, idx) {
      var exact = (item.raw / sumRaw) * 100;
      var fl = Math.floor(exact);
      return { idx: idx, key: item.key, floorVal: fl, rem: exact - fl, pct: fl };
    });
    var pctRemainder = 100 - exactPcts.reduce(function (acc, item) { return acc + item.floorVal; }, 0);
    exactPcts
      .slice()
      .sort(function (a, b) {
        if (b.rem !== a.rem) return b.rem - a.rem;
        return a.idx - b.idx;
      })
      .slice(0, pctRemainder)
      .forEach(function (item) {
        exactPcts[item.idx].pct += 1;
      });

    // 0.1時間単位（tenths）でも最大剰余法により合計を厳密に weeklyHours * 10 に揃える
    var totalTenths = input.weeklyHours * 10;
    var exactTenths = exactPcts.map(function (item) {
      var exactT = (item.pct / 100) * totalTenths;
      var flT = Math.floor(exactT);
      return { idx: item.idx, floorVal: flT, rem: exactT - flT, tenths: flT };
    });
    var tenthsRem = totalTenths - exactTenths.reduce(function (acc, item) { return acc + item.floorVal; }, 0);
    exactTenths
      .slice()
      .sort(function (a, b) {
        if (b.rem !== a.rem) return b.rem - a.rem;
        return a.idx - b.idx;
      })
      .slice(0, tenthsRem)
      .forEach(function (item) {
        exactTenths[item.idx].tenths += 1;
      });

    return SUBJECT_DEFS.map(function (def, idx) {
      var pct = exactPcts[idx].pct;
      var hours = Number((exactTenths[idx].tenths / 10).toFixed(1));
      return {
        key: def.key,
        name: def.name,
        shortName: def.shortName,
        color: def.color,
        examPoints: def.examPoints,
        percent: pct,
        hours: hours
      };
    });
  }

  /**
   * 5軸論文力バランスを算出（各20〜98点整数）
   */
  function computeRadarAxes(input) {
    var calcStability = 56;
    var ronshoPrecision = 54;
    var answerStructure = 52;
    var timeControl = 50;
    var volumeBalance = Math.round(clamp(34 + ((input.weeklyHours - 15) / 45) * 58, 30, 96));

    // 受験ステージ補正
    if (input.stage === "tantou_passed_first") {
      calcStability += 10;
      ronshoPrecision -= 2;
      answerStructure -= 6;
      timeControl -= 4;
    } else if (input.stage === "ronbun_revenge_none") {
      calcStability += 6;
      ronshoPrecision += 8;
      answerStructure += 6;
      timeControl += 4;
    } else if (input.stage === "ronbun_revenge_partial") {
      calcStability += 12;
      ronshoPrecision += 12;
      answerStructure += 10;
      timeControl += 8;
      volumeBalance += 4;
    } else if (input.stage === "parallel_beginner") {
      calcStability -= 10;
      ronshoPrecision -= 14;
      answerStructure -= 14;
      timeControl -= 12;
    }

    // 不安科目補正
    if (input.focusSubject === "tax") {
      calcStability -= 6;
      ronshoPrecision += 2;
    } else if (input.focusSubject === "accounting") {
      calcStability -= 10;
      timeControl -= 4;
    } else if (input.focusSubject === "audit_law") {
      ronshoPrecision -= 10;
      answerStructure -= 6;
    } else if (input.focusSubject === "elective_balance") {
      volumeBalance -= 4;
      calcStability += 4;
    }

    // 答案アウトプット現在地補正
    if (input.outputStatus === "input_only") {
      answerStructure -= 18;
      timeControl -= 16;
      ronshoPrecision -= 6;
    } else if (input.outputStatus === "mock_plateau") {
      answerStructure -= 4;
      ronshoPrecision -= 2;
      timeControl += 2;
    } else if (input.outputStatus === "time_shortage") {
      ronshoPrecision += 14;
      answerStructure += 4;
      timeControl -= 18;
    } else if (input.outputStatus === "final_polish") {
      calcStability += 12;
      ronshoPrecision += 14;
      answerStructure += 16;
      timeControl += 14;
    }

    // 残り期間補正
    if (input.remainingMonths === "m1_to_2") {
      timeControl += 4;
      if (input.weeklyHours < 30) volumeBalance -= 8;
    } else if (input.remainingMonths === "over_6m" || input.remainingMonths === "next_year") {
      volumeBalance += 4;
    }

    return [
      { key: "calcStability", label: "計算安定度", score: Math.round(clamp(calcStability, 20, 98)) },
      { key: "ronshoPrecision", label: "論証精度", score: Math.round(clamp(ronshoPrecision, 20, 98)) },
      { key: "answerStructure", label: "答案構成力", score: Math.round(clamp(answerStructure, 20, 98)) },
      { key: "timeControl", label: "時間配分力", score: Math.round(clamp(timeControl, 20, 98)) },
      { key: "volumeBalance", label: "学習量バランス", score: Math.round(clamp(volumeBalance, 20, 98)) }
    ];
  }

  /**
   * 学習タイプ判定（全5タイプ網羅・3 Matched-Funnel ルート対応）
   */
  function determineTypeKey(input) {
    // 初学・長期計画層 → 無料見本から開始
    if (
      input.stage === "parallel_beginner" ||
      input.remainingMonths === "next_year" ||
      (input.stage === "tantou_passed_first" && input.remainingMonths === "over_6m" && input.outputStatus === "input_only")
    ) {
      return "TYPE_FOUNDATION_ROADMAP";
    }

    // 論証記憶あり・時間内記述不足 → Mirai AI添削優先
    if (input.outputStatus === "time_shortage") {
      return "TYPE_TIME_STRATEGY";
    }

    // インプット中心または偏差値50前後伸び悩み → Mirai AI添削優先
    // ただし租税法不安＋リベンジで体系化が最優先の層は租税法・全科目体系化へ分岐
    if (input.outputStatus === "input_only") {
      return "TYPE_OUTPUT_JUMP";
    }
    if (input.outputStatus === "mock_plateau") {
      if (input.focusSubject === "tax" && (input.stage === "ronbun_revenge_none" || input.stage === "ronbun_revenge_partial")) {
        return "TYPE_TAX_SYSTEMATIC";
      }
      return "TYPE_OUTPUT_JUMP";
    }

    // 直前仕上げ・弱点潰し段階（final_polish）
    if (input.focusSubject === "tax") {
      return "TYPE_TAX_SYSTEMATIC";
    }
    return "TYPE_THEORY_CORE";
  }

  /**
   * 総合合格準備度スコア（0〜100点）および S/A/B/C ランク
   */
  function computeOverallScore(input, axes) {
    var avg = axes.reduce(function (acc, a) { return acc + a.score; }, 0) / axes.length;
    var weeks = REMAINING_WEEKS[input.remainingMonths] || 17;
    var totalHours = input.weeklyHours * weeks;

    var timeBonus = 0;
    if (totalHours >= 900) timeBonus = 6;
    else if (totalHours >= 600) timeBonus = 3;
    else if (totalHours < 250 && input.outputStatus !== "final_polish") timeBonus = -6;

    var score = Math.round(clamp(avg + timeBonus, 24, 96));
    var rank = "C";
    var rankLabel = "土台づくり優先";
    if (score >= 82) {
      rank = "S";
      rankLabel = "合格安全圏ペース";
    } else if (score >= 68) {
      rank = "A";
      rankLabel = "合格圏へ順調ペース";
    } else if (score >= 52) {
      rank = "B";
      rankLabel = "配分最適化で伸びしろ大";
    }
    return {
      score: score,
      rank: rank,
      rankLabel: rankLabel,
      estimatedTotalHours: totalHours,
      remainingWeeks: weeks
    };
  }

  /**
   * 3フェーズ合格ロードマップ生成
   */
  function buildRoadmapPhases(input, allocation) {
    var topSubject = allocation.slice().sort(function (a, b) { return b.hours - a.hours; })[0];
    var focusName = FOCUS_LABELS[input.focusSubject];

    var periodLabels;
    if (input.remainingMonths === "m1_to_2") {
      periodLabels = ["第1〜2週（弱点特定）", "第3〜5週（答練・過去問回転）", "直前1〜2週（総仕上げ）"];
    } else if (input.remainingMonths === "m3_to_5") {
      periodLabels = ["1か月目（主力科目・型固め）", "2〜3か月目（論証定着・答練高速回転）", "直前1か月（時間配分＆総復習）"];
    } else if (input.remainingMonths === "over_6m") {
      periodLabels = ["前半2〜3か月（計算土台＆租税・選択立上げ）", "中盤2〜3か月（6科目論証＆答案構成演習）", "直前2か月（過去問網羅＆模試本番化）"];
    } else {
      periodLabels = ["第1期・今〜3か月（全体設計＆会計計算土台）", "第2期・4〜8か月（6科目インプット＆初級答練）", "第3期・本試験前年〜直前（論証定着＆総仕上げ）"];
    }

    var p1Action = input.outputStatus === "input_only"
      ? "まず週2問ペースで「問題提起→規範→あてはめ」の答案を実際に書き、客観添削で採点目線を掴む。"
      : topSubject.name + "（週" + topSubject.hours.toFixed(1) + "h）を軸に、答練・模試の失点原因を「知識不足／論点ズレ／時間不足」の3種に分類する。";

    var p2Action = "最重点の「" + focusName + "」を中心に、A・Bランク論点の論証集反復と過去問対応マップの網羅チェックを毎週回す。";

    var p3Action = input.outputStatus === "time_shortage"
      ? "全科目で「答案構成5〜8分・見直し5分」のタイムラインを固定し、途中答案ゼロで書き切るリハーサルを反復する。"
      : "新規論点へ手を広げず、計算の毎日ルーティン＋弱点論証リストの高速総復習で6科目の足切りリスクをゼロ化する。";

    return [
      { phase: "PHASE 1", period: periodLabels[0], title: "ボトルネック特定と学習リズム確立", detail: p1Action },
      { phase: "PHASE 2", period: periodLabels[1], title: "主力科目ブースト＆論証・答練サイクル化", detail: p2Action },
      { phase: "PHASE 3", period: periodLabels[2], title: "本番時間配分固定と6科目総仕上げ", detail: p3Action }
    ];
  }

  /**
   * チェック可能3ステップ生成
   */
  function buildNextSteps(input, allocation, weakestAxis) {
    var topSub = allocation.slice().sort(function (a, b) { return b.hours - a.hours; })[0];
    var sozeiItem = allocation.filter(function (s) { return s.key === "sozei"; })[0];

    var step1 = "今週の学習予定表（計" + input.weeklyHours + "h）に、最優先の「" + topSub.name + "（週" + topSub.hours.toFixed(1) + "h・" + topSub.percent + "%）」を最先にブロック確保する";

    var step2;
    if (input.outputStatus === "input_only" || input.outputStatus === "mock_plateau") {
      step2 = "今週中に論文問題を最低1〜2問解き、答案添削・採点基準チェックで「規範とあてはめのズレ」を言語化する";
    } else if (input.outputStatus === "time_shortage") {
      step2 = "次回の答練・演習で「答案構成は8分以内」とタイマー設定し、結論と必須キーワードだけで時間内に全問書き切る練習をする";
    } else {
      step2 = "過去問対応マップと直近模試の誤答リストを照合し、Aランク頻出論点の取りこぼし単元を3つ以内に絞って潰す";
    }

    var step3 = "最も伸びしろが大きい軸「" + weakestAxis.label + "（現在" + weakestAxis.score + "点）」を底上げするため、租税法（週" + sozeiItem.hours.toFixed(1) + "h）と計算科目を毎日30分以上触れる習慣を固定する";

    return [
      { id: "step1", title: "週間スケジュールへ最優先科目を先取り配置", detail: step1 },
      { id: "step2", title: "答案アウトプット精度のボトルネック修正", detail: step2 },
      { id: "step3", title: "弱点軸（" + weakestAxis.label + "）と毎日計算ルーティンの固定", detail: step3 }
    ];
  }

  function evaluate(rawInput, options) {
    var input = sanitizeInput(rawInput);
    var allocation = computeSubjectAllocation(input);
    var radarAxes = computeRadarAxes(input);
    var typeKey = determineTypeKey(input);
    var profile = TYPE_PROFILES[typeKey];
    var scoreMeta = computeOverallScore(input, radarAxes);

    var sortedAxes = radarAxes.slice().sort(function (a, b) { return a.score - b.score; });
    var weakestAxis = sortedAxes[0];
    var strongestAxis = sortedAxes[sortedAxes.length - 1];

    var roadmapPhases = buildRoadmapPhases(input, allocation);
    var nextSteps = buildNextSteps(input, allocation, weakestAxis);
    var nowDate = options && options.now instanceof Date ? options.now : new Date();
    var offerWindow = getOfferWindow(nowDate);

    // 合計検証用の数値
    var totalPercent = allocation.reduce(function (acc, item) { return acc + item.percent; }, 0);
    var totalHoursRounded = Number(
      allocation.reduce(function (acc, item) { return acc + item.hours; }, 0).toFixed(1)
    );
    var topSubject = allocation.slice().sort(function (a, b) { return b.hours - a.hours; })[0];

    return {
      input: input,
      conditionsSummary: [
        { label: "受験ステージ", value: STAGE_LABELS[input.stage] },
        { label: "週間学習時間", value: input.weeklyHours + "時間 / 週" },
        { label: "重点・不安科目", value: FOCUS_LABELS[input.focusSubject] },
        { label: "答案現在地", value: OUTPUT_LABELS[input.outputStatus] },
        { label: "残り期間", value: REMAINING_LABELS[input.remainingMonths] }
      ],
      typeKey: typeKey,
      typeCode: profile.code,
      typeName: profile.name,
      typeShortName: profile.shortName,
      typeSummary: profile.summary,
      highlights: profile.highlights.slice(),
      routeId: profile.routeId,
      overallScore: scoreMeta.score,
      rank: scoreMeta.rank,
      rankLabel: scoreMeta.rankLabel,
      estimatedTotalHours: scoreMeta.estimatedTotalHours,
      remainingWeeks: scoreMeta.remainingWeeks,
      subjectAllocation: allocation,
      totalPercent: totalPercent,
      totalHours: totalHoursRounded,
      topSubject: topSubject,
      radarAxes: radarAxes,
      weakestAxis: weakestAxis,
      strongestAxis: strongestAxis,
      roadmapPhases: roadmapPhases,
      nextSteps: nextSteps,
      offerWindow: offerWindow
    };
  }

  return {
    VALID_STAGES: VALID_STAGES,
    VALID_FOCUS: VALID_FOCUS,
    VALID_OUTPUT: VALID_OUTPUT,
    VALID_REMAINING: VALID_REMAINING,
    SUBJECT_DEFS: SUBJECT_DEFS,
    TYPE_PROFILES: TYPE_PROFILES,
    sanitizeInput: sanitizeInput,
    getOfferWindow: getOfferWindow,
    computeSubjectAllocation: computeSubjectAllocation,
    computeRadarAxes: computeRadarAxes,
    evaluate: evaluate
  };
});
