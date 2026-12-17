(function (global) {
  "use strict";

  /**
   * 2026年標準税社保モデル（概算・給与所得者）
   * 一般公開されている所得税・住民税・給与所得控除・社会保険料率の標準モデルに基づく参考値
   */
  function calcNetAnnualMan(grossMan) {
    var gross = Math.max(200, Math.min(2500, Number(grossMan) || 450));
    var socialRate = gross <= 600 ? 0.148 : (gross <= 1000 ? 0.142 : 0.125);
    var social = Math.min(gross * socialRate, 178);

    var salaryDeduction;
    if (gross <= 162.5) salaryDeduction = 55;
    else if (gross <= 180) salaryDeduction = gross * 0.4 - 10;
    else if (gross <= 360) salaryDeduction = gross * 0.3 + 8;
    else if (gross <= 660) salaryDeduction = gross * 0.2 + 44;
    else if (gross <= 850) salaryDeduction = gross * 0.1 + 110;
    else salaryDeduction = 195;

    var taxableIncomeTax = Math.max(0, gross - salaryDeduction - social - 48);
    var incomeTax;
    if (taxableIncomeTax <= 195) incomeTax = taxableIncomeTax * 0.05;
    else if (taxableIncomeTax <= 330) incomeTax = taxableIncomeTax * 0.10 - 9.75;
    else if (taxableIncomeTax <= 695) incomeTax = taxableIncomeTax * 0.20 - 42.75;
    else if (taxableIncomeTax <= 900) incomeTax = taxableIncomeTax * 0.23 - 63.6;
    else if (taxableIncomeTax <= 1800) incomeTax = taxableIncomeTax * 0.33 - 153.6;
    else incomeTax = taxableIncomeTax * 0.40 - 279.6;
    incomeTax = Math.max(0, incomeTax * 1.021);

    var taxableResident = Math.max(0, gross - salaryDeduction - social - 43);
    var residentTax = taxableResident * 0.10 + 0.5;

    var net = Math.max(150, gross - social - incomeTax - residentTax);
    return Math.round(net);
  }

  var TYPE_META = {
    saas_sales: {
      id: "saas_sales",
      shortName: "SaaS・法人営業特化",
      badge: "SaaS・無形商材キャリア型",
      title: "SaaS営業・法人営業 特化エージェント窓口",
      headline: "成長市場のSaaS・IT法人営業で年収と市場価値を伸ばす最適ルート",
      summary: "無形商材・SaaS領域の法人営業、インサイドセールス、カスタマーサクセスに特化した転職支援との相性が最も高い結果です。商材理解と選考対策を専門アドバイザーと進めることで、異業種からの転身や年収アップ交渉を効率化できます。",
      strengths: [
        "SaaS・IT成長企業の非公開ポジションや評価軸に精通",
        "無形営業の成果の言語化・模擬面接による通過率改善",
        "インサイドセールス→フィールドセールス→マネジメントの昇給設計"
      ],
      actions: [
        "現職での定量成果（達成率・担当件数・改善額など）を3つ箇条書きにする",
        "希望するSaaS領域（ホリゾンタル／バーティカル）と働き方を整理する",
        "SaaS特化窓口の比較ポイントを確認し、無料面談で年収レンジを照合する"
      ],
      baseRange: [480, 720],
      growth3yBonus: 140
    },
    ai_tech: {
      id: "ai_tech",
      shortName: "AI・ITエンジニア特化",
      badge: "AI・IT専門スキル評価型",
      title: "AI・ITエンジニア特化エージェント窓口（20代〜50代対応）",
      headline: "AI・データ・IT実務経験を正当評価し、高水準の報酬帯を狙うルート",
      summary: "AI・データ活用・Web/クラウド開発・社内SEなどの専門スキルを的確に評価できるIT特化型窓口が最適です。20代〜50代（59歳以下）まで幅広い年齢帯で技術力・上流経験を活かした年収アップやリモート柔軟性の高い求人を比較できます。",
      strengths: [
        "技術スタック・開発規模・上流工程の経験を正しく言語化・評価",
        "20代〜50代まで幅広いキャリア段階（リード・PM・アーキテクト等）に対応",
        "AI導入企業・自社開発・DX推進ポジションの年収相場を横断比較"
      ],
      actions: [
        "直近3年の担当システム・技術スタック・役割（設計/開発/推進）を1枚にまとめる",
        "年収・リモート頻度・技術裁量の優先順位トップ2を決める",
        "AI・IT特化窓口の特徴を比較し、公式Webフォームから相場確認を進める"
      ],
      baseRange: [560, 880],
      growth3yBonus: 170
    },
    career_coaching: {
      id: "career_coaching",
      shortName: "20代〜30代前半キャリア整理",
      badge: "強み棚卸し・伴走コーチング型",
      title: "20代〜30代前半向け 無料キャリアコーチング・整理窓口",
      headline: "転職を急ぐ前に「強み・適職・働き方の軸」を言語化するルート",
      summary: "求人応募を急ぐ前に、第三者との対話を通じて「自分の強み・譲れない条件・3年後の理想像」を整理する伴走型アプローチが最適です。20代〜34歳のキャリア分岐点でミスマッチを防ぎ、納得感のある次の一手を描けます。",
      strengths: [
        "求人紹介ありきではなく、自己分析・キャリア軸の言語化から着手できる",
        "未経験・異業種転換や第二新卒のポテンシャル整理に強い",
        "転職・現職残留・リスキリングの選択肢をフラットに比較できる"
      ],
      actions: [
        "過去の仕事で「手応えを感じた瞬間」と「ストレスが強かった場面」を3つずつ書き出す",
        "3年後に得たい収入・働き方・スキルの優先順位を仮決めする",
        "無料キャリア相談の比較ガイドを確認し、初回セッションで軸を壁打ちする"
      ],
      baseRange: [380, 560],
      growth3yBonus: 120
    },
    qualification_reskill: {
      id: "qualification_reskill",
      shortName: "オンライン資格・リスキリング",
      badge: "専門資格・スキル資産形成型",
      title: "オンライン難関資格・リスキリング特化窓口",
      headline: "働きながらオンライン学習で「客観的な専門資格」を武器にするルート",
      summary: "今のキャリアに掛け算できる国家資格・難関専門資格をオンラインで体系的に学び、市場価値の土台を強化するルートが最適です。スキマ時間完結の学習計画を立てることで、転職・独立・社内評価のいずれにも効く資産を築けます。",
      strengths: [
        "法律・会計・不動産・IT・ビジネス系など目的に合う資格を体系的に学習",
        "通勤や自宅のスキマ時間で完結するオンライン講義と合格逆算カリキュラム",
        "資格取得＋実務経験の掛け算で中長期の希少性と年収上限を引き上げ"
      ],
      actions: [
        "現職または希望職種と相乗効果が高い資格候補を2〜3個に絞る",
        "週あたり確保できる学習時間（例：平日1h＋休日3h）を現実的に見積もる",
        "オンライン講座の比較ポイントと受講サポート体制をまとめて確認する"
      ],
      baseRange: [440, 680],
      growth3yBonus: 150
    }
  };

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function normalizeInput(raw) {
    var src = raw || {};
    var validAges = ["20s", "30_34", "35_39", "40_49", "50_59"];
    var validRoles = ["it_ai", "sales", "planning_admin", "unexperienced"];
    var validIncomes = [300, 450, 600, 800, 1000];
    var validGoals = ["salary_up", "saas_pivot", "ai_career", "reskill_qual", "axis_design"];
    var validTimelines = ["within_3m", "within_6m", "explore"];

    var ageBand = validAges.indexOf(src.ageBand) !== -1 ? src.ageBand : "30_34";
    var currentRole = validRoles.indexOf(src.currentRole) !== -1 ? src.currentRole : "sales";
    var incNum = Number(src.currentIncome);
    var currentIncome = validIncomes.indexOf(incNum) !== -1 ? incNum : 450;
    var primaryGoal = validGoals.indexOf(src.primaryGoal) !== -1 ? src.primaryGoal : "saas_pivot";
    var timeline = validTimelines.indexOf(src.timeline) !== -1 ? src.timeline : "within_3m";

    return {
      ageBand: ageBand,
      currentRole: currentRole,
      currentIncome: currentIncome,
      primaryGoal: primaryGoal,
      timeline: timeline
    };
  }

  function evaluate(rawInput) {
    var input = normalizeInput(rawInput);

    var scores = {
      saas_sales: 42,
      ai_tech: 42,
      career_coaching: 42,
      qualification_reskill: 42
    };

    // 1. 年齢帯による適性補正（キャリナビ系は20〜34歳重視、AIdea系は20〜59歳広く対応）
    if (input.ageBand === "20s") {
      scores.career_coaching += 22;
      scores.saas_sales += 18;
      scores.ai_tech += 12;
      scores.qualification_reskill += 12;
    } else if (input.ageBand === "30_34") {
      scores.career_coaching += 18;
      scores.saas_sales += 18;
      scores.ai_tech += 16;
      scores.qualification_reskill += 14;
    } else if (input.ageBand === "35_39") {
      scores.saas_sales += 14;
      scores.ai_tech += 20;
      scores.qualification_reskill += 16;
      scores.career_coaching -= 18;
    } else if (input.ageBand === "40_49") {
      scores.ai_tech += 24;
      scores.qualification_reskill += 18;
      scores.saas_sales += 8;
      scores.career_coaching -= 28;
    } else if (input.ageBand === "50_59") {
      scores.ai_tech += 26;
      scores.qualification_reskill += 20;
      scores.saas_sales += 4;
      scores.career_coaching -= 32;
    }

    // 2. 現職種による適性補正
    if (input.currentRole === "it_ai") {
      scores.ai_tech += 28;
      scores.saas_sales += 6;
      scores.qualification_reskill += 10;
    } else if (input.currentRole === "sales") {
      scores.saas_sales += 28;
      scores.career_coaching += 8;
      scores.qualification_reskill += 8;
    } else if (input.currentRole === "planning_admin") {
      scores.saas_sales += 12;
      scores.qualification_reskill += 22;
      scores.career_coaching += 14;
      scores.ai_tech += 8;
    } else if (input.currentRole === "unexperienced") {
      scores.career_coaching += 22;
      scores.saas_sales += 14;
      scores.qualification_reskill += 18;
    }

    // 3. 目的による適性補正（最重要シグナル）
    if (input.primaryGoal === "saas_pivot") {
      scores.saas_sales += 32;
    } else if (input.primaryGoal === "ai_career") {
      scores.ai_tech += 32;
    } else if (input.primaryGoal === "reskill_qual") {
      scores.qualification_reskill += 34;
    } else if (input.primaryGoal === "axis_design") {
      scores.career_coaching += 32;
      if (input.ageBand === "35_39" || input.ageBand === "40_49" || input.ageBand === "50_59") {
        scores.qualification_reskill += 14;
        scores.ai_tech += 10;
      }
    } else if (input.primaryGoal === "salary_up") {
      if (input.currentRole === "it_ai") {
        scores.ai_tech += 22;
      } else if (input.currentRole === "sales") {
        scores.saas_sales += 22;
      } else {
        scores.saas_sales += 14;
        scores.ai_tech += 12;
        scores.qualification_reskill += 12;
      }
    }

    // 4. 温度感・進め方による補正
    if (input.timeline === "within_3m") {
      scores.saas_sales += 8;
      scores.ai_tech += 8;
    } else if (input.timeline === "within_6m") {
      scores.qualification_reskill += 6;
      scores.career_coaching += 6;
    } else if (input.timeline === "explore") {
      scores.career_coaching += 10;
      scores.qualification_reskill += 10;
    }

    // 正規化（15〜98）
    var keys = ["saas_sales", "ai_tech", "career_coaching", "qualification_reskill"];
    var ranking = keys.map(function (k) {
      var s = clamp(Math.round(scores[k]), 15, 98);
      return {
        id: k,
        score: s,
        meta: TYPE_META[k]
      };
    });

    ranking.sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      return keys.indexOf(a.id) - keys.indexOf(b.id);
    });

    var primary = ranking[0];
    var secondary = ranking[1];

    // 想定年収レンジ算出（現在年収・職種・年齢・目的を反映）
    var roleBase = {
      it_ai: 1.12,
      sales: 1.06,
      planning_admin: 1.02,
      unexperienced: 0.94
    }[input.currentRole];

    var ageFactor = {
      "20s": 0.96,
      "30_34": 1.05,
      "35_39": 1.12,
      "40_49": 1.16,
      "50_59": 1.14
    }[input.ageBand];

    var goalLift = {
      salary_up: 1.14,
      saas_pivot: 1.12,
      ai_career: 1.16,
      reskill_qual: 1.08,
      axis_design: 1.06
    }[input.primaryGoal];

    var baseMid = Math.round(((primary.meta.baseRange[0] + primary.meta.baseRange[1]) / 2) * roleBase * ageFactor);
    var anchoredMid = Math.round(Math.max(baseMid, input.currentIncome * goalLift));
    var rangeMin = Math.max(320, Math.round((anchoredMid * 0.88) / 10) * 10);
    var rangeMid = Math.max(rangeMin + 30, Math.round(anchoredMid / 10) * 10);
    var rangeMax = Math.max(rangeMid + 40, Math.round((anchoredMid * 1.18) / 10) * 10);
    var year3Potential = Math.max(rangeMax + 20, Math.round((rangeMid + primary.meta.growth3yBonus) / 10) * 10);

    var currentNetMan = calcNetAnnualMan(input.currentIncome);
    var expectedNetMan = calcNetAnnualMan(rangeMid);
    var netDiffMan = expectedNetMan - currentNetMan;
    var grossDiffMan = rangeMid - input.currentIncome;

    // 5軸キャリア適性レーダー（30〜98）
    var radar = [
      {
        label: "市場需要",
        score: clamp(Math.round(62 + (primary.id === "ai_tech" || primary.id === "saas_sales" ? 24 : 16) + (input.currentRole === "it_ai" || input.currentRole === "sales" ? 8 : 2)), 35, 98)
      },
      {
        label: "年収伸びしろ",
        score: clamp(Math.round(54 + Math.min(34, Math.max(0, grossDiffMan * 0.22)) + (input.primaryGoal === "salary_up" || input.primaryGoal === "ai_career" ? 8 : 2)), 35, 98)
      },
      {
        label: "専門性適合",
        score: clamp(Math.round(primary.score - 4), 35, 98)
      },
      {
        label: "キャリア転換力",
        score: clamp(Math.round(58 + (input.ageBand === "20s" || input.ageBand === "30_34" ? 22 : 12) + (input.primaryGoal === "saas_pivot" || input.primaryGoal === "reskill_qual" ? 10 : 4)), 35, 98)
      },
      {
        label: "行動準備度",
        score: clamp(Math.round(input.timeline === "within_3m" ? 88 : (input.timeline === "within_6m" ? 74 : 60)), 35, 98)
      }
    ];

    var ageGuardNote = "";
    if (input.ageBand === "35_39" || input.ageBand === "40_49" || input.ageBand === "50_59") {
      ageGuardNote = "35歳以上のキャリア段階に合わせて、実務経験の専門評価と資格・スキルの掛け算を重視した窓口配分を適用しています。";
    } else {
      ageGuardNote = "20代〜30代前半のポテンシャル評価とキャリア軸の設計余地を重視した窓口配分を適用しています。";
    }

    return {
      input: input,
      primary: primary,
      secondary: secondary,
      ranking: ranking,
      salary: {
        currentGrossMan: input.currentIncome,
        expectedMinMan: rangeMin,
        expectedMidMan: rangeMid,
        expectedMaxMan: rangeMax,
        year3PotentialMan: year3Potential,
        grossDiffMan: grossDiffMan,
        currentNetMan: currentNetMan,
        expectedNetMan: expectedNetMan,
        netDiffMan: netDiffMan
      },
      radar: radar,
      ageGuardNote: ageGuardNote
    };
  }

  var api = {
    TYPE_META: TYPE_META,
    calcNetAnnualMan: calcNetAnnualMan,
    normalizeInput: normalizeInput,
    evaluate: evaluate
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  global.Tool14Calc = api;
})(typeof window !== "undefined" ? window : globalThis);
