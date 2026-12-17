(function (global) {
  "use strict";

  /**
   * 2026年標準税社保モデル（概算・給与所得者）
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

    return Math.round(Math.max(150, gross - social - incomeTax - residentTax));
  }

  var TRACK_META = {
    ai_data: {
      id: "ai_data",
      title: "AI・データエンジニア特化リスキリング型",
      badge: "高回収・AI専門人材ルート",
      liftBaseMan: 135,
      headline: "補助金で実質負担を圧縮しつつ、AI・データ領域の高単価帯へ早期回収するルート",
      summary: "生成AI・機械学習・データ基盤の実装スキルは求人需要と年収伸び幅が大きく、リスキリング補助金（最大70%）または専門実践教育訓練給付金（最大80%）と組み合わせることで、極めて短い回収期間が狙える領域です。",
      actions: [
        "検討スクールの対象講座が経済産業省リスキリング通過支援・専門実践のどちらに該当するか確認する",
        "ポートフォリオ1本（業務自動化やAIアプリ）を修了前までに公開できるカリキュラムを比較する",
        "修了後のキャリア相談・転職支援の実績と受講条件を比較ガイドで確認する"
      ]
    },
    web_cloud: {
      id: "web_cloud",
      title: "Web・クラウド開発エンジニア転身型",
      badge: "実務直結・開発キャリア型",
      liftBaseMan: 110,
      headline: "実務水準のWeb・クラウド開発力を補助金活用で身につけ、年収底上げを狙うルート",
      summary: "フロントエンド・バックエンド・クラウド設計の体系的な習得は、異業種からのエンジニア転身や社内DX推進の王道ルートです。補助制度の活用で初期の自己負担を大きく抑えながら実務案件レベルのスキルを固められます。",
      actions: [
        "現役エンジニアによるコードレビュー・質問回数制限の有無を比較チェックする",
        "補助金の支給タイミング（受講修了時50%＋転職・継続後追加）と初期立替額を確認する",
        "複数スクール・転職支援窓口の特徴を比較ガイドで横断確認する"
      ]
    },
    it_saas_career: {
      id: "it_saas_career",
      title: "IT・SaaSキャリア転身＆リスキリング型",
      badge: "営業・企画×IT掛け算型",
      liftBaseMan: 95,
      headline: "現職のビジネス経験にIT・AIリテラシーを掛け合わせ、SaaS・DX職種へ転身するルート",
      summary: "コード実装専門だけでなく、IT基礎・AI活用・プロダクト理解を掛け合わせてSaaS営業・PM・DX推進へ転身するキャリアは、未経験からのハードルが低く年収回収スピードも安定しやすいのが特徴です。",
      actions: [
        "現職の業務成果（営業・企画・運用）とIT学習テーマの接点を3行で整理する",
        "転職支援（書類添削・模擬面接・求人紹介）まで一体で受けられる窓口を優先比較する",
        "補助金対象講座と特化型キャリア窓口の比較ガイドで最適ルートを選ぶ"
      ]
    },
    design_dx: {
      id: "design_dx",
      title: "Webデザイン・UI/UX・DX企画スキル型",
      badge: "柔軟な働き方・副業両立型",
      liftBaseMan: 80,
      headline: "Web制作・UI/UX・DX企画力を補助金で習得し、転職と副業の両輪で回収するルート",
      summary: "Webデザイン・UI/UX設計・ノーコード/AI制作スキルは、リモート勤務や副業案件との親和性が高く、中長期のキャリアの柔軟性を高めたい層に適しています。補助制度を使うことで投資回収ラインを大きく下げられます。",
      actions: [
        "デザインツール操作だけでなく、実案件ベースの課題制作・添削があるか確認する",
        "受講期間中に週10〜15時間の学習時間を確保できるスケジュールを組む",
        "対象制度の要件と主要スクールの比較ポイントをガイドで確認する"
      ]
    }
  };

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function normalizeInput(raw) {
    var src = raw || {};
    var validTuitions = [300000, 450000, 600000, 800000];
    var validSchemes = ["meti_70", "mhlw_80", "self_only"];
    var validIncomes = [350, 450, 600, 800];
    var validTracks = ["ai_data", "web_cloud", "it_saas_career", "design_dx"];
    var validTimelines = ["within_6m", "within_1y", "explore"];

    var tuitionYen = validTuitions.indexOf(Number(src.tuitionYen)) !== -1 ? Number(src.tuitionYen) : 450000;
    var scheme = validSchemes.indexOf(src.scheme) !== -1 ? src.scheme : "meti_70";
    var currentIncome = validIncomes.indexOf(Number(src.currentIncome)) !== -1 ? Number(src.currentIncome) : 450;
    var targetTrack = validTracks.indexOf(src.targetTrack) !== -1 ? src.targetTrack : "ai_data";
    var timeline = validTimelines.indexOf(src.timeline) !== -1 ? src.timeline : "within_6m";

    return {
      tuitionYen: tuitionYen,
      scheme: scheme,
      currentIncome: currentIncome,
      targetTrack: targetTrack,
      timeline: timeline
    };
  }

  function evaluate(rawInput) {
    var input = normalizeInput(rawInput);
    var meta = TRACK_META[input.targetTrack];

    // 補助金・給付金計算（一般公開基準の概算）
    // meti_70: 経産省リスキリング通過支援（税抜相当ベース目安：修了50% 上限40万 / 転職+1年継続70% 上限56万）
    // mhlw_80: 専門実践教育訓練給付金（修了50% 上限40万 / 資格就職70% 上限56万 / 賃金5%上昇80% 上限64万）
    // self_only: 補助なし（0%）
    var baseBenefitYen = 0;
    var step2BenefitYen = 0;
    var maxBenefitYen = 0;
    var maxRatePct = 0;
    var schemeLabel = "";

    if (input.scheme === "meti_70") {
      schemeLabel = "経済産業省リスキリングを通じたキャリアアップ支援（最大70%・上限56万円目安）";
      baseBenefitYen = Math.min(Math.round(input.tuitionYen * 0.5), 400000);
      step2BenefitYen = Math.min(Math.round(input.tuitionYen * 0.7), 560000);
      maxBenefitYen = step2BenefitYen;
      maxRatePct = 70;
    } else if (input.scheme === "mhlw_80") {
      schemeLabel = "専門実践教育訓練給付金（最大80%・上限64万円/年目安）";
      baseBenefitYen = Math.min(Math.round(input.tuitionYen * 0.5), 400000);
      step2BenefitYen = Math.min(Math.round(input.tuitionYen * 0.7), 560000);
      maxBenefitYen = Math.min(Math.round(input.tuitionYen * 0.8), 640000);
      maxRatePct = 80;
    } else {
      schemeLabel = "補助金・給付金対象外（全額自己投資モデル）";
      baseBenefitYen = 0;
      step2BenefitYen = 0;
      maxBenefitYen = 0;
      maxRatePct = 0;
    }

    var netCostBaseYen = Math.max(0, input.tuitionYen - baseBenefitYen);
    var netCostMaxYen = Math.max(0, input.tuitionYen - maxBenefitYen);

    // 想定年収アップ幅（現在年収・領域・時期を反映）
    var incScale = input.currentIncome <= 350 ? 1.05 : (input.currentIncome <= 450 ? 1.0 : (input.currentIncome <= 600 ? 0.92 : 0.85));
    var timeScale = input.timeline === "within_6m" ? 1.05 : (input.timeline === "within_1y" ? 1.0 : 0.9);
    var expectedLiftMan = Math.max(40, Math.round((meta.liftBaseMan * incScale * timeScale) / 10) * 10);
    var afterGrossMan = input.currentIncome + expectedLiftMan;

    var curNetMan = calcNetAnnualMan(input.currentIncome);
    var afterNetMan = calcNetAnnualMan(afterGrossMan);
    var netLiftMan = Math.max(25, afterNetMan - curNetMan);
    var monthlyNetLiftYen = Math.round((netLiftMan * 10000) / 12);

    // 受講費回収月数（実質手取りアップベース）
    var paybackListMonths = Math.max(1, Math.round((input.tuitionYen / monthlyNetLiftYen) * 10) / 10);
    var paybackNetMonths = Math.max(0.5, Math.round((netCostMaxYen / monthlyNetLiftYen) * 10) / 10);
    var threeYearNetReturnMan = Math.round(netLiftMan * 3 - netCostMaxYen / 10000);

    var radar = [
      { label: "実質負担軽減", score: clamp(input.scheme === "mhlw_80" ? 94 : (input.scheme === "meti_70" ? 86 : 40), 35, 98) },
      { label: "回収スピード", score: clamp(Math.round(98 - paybackNetMonths * 4.2), 38, 98) },
      { label: "年収伸びしろ", score: clamp(Math.round(58 + expectedLiftMan * 0.28), 40, 98) },
      { label: "市場需要", score: clamp(input.targetTrack === "ai_data" ? 95 : (input.targetTrack === "web_cloud" ? 88 : (input.targetTrack === "it_saas_career" ? 84 : 76)), 40, 98) },
      { label: "行動準備度", score: clamp(input.timeline === "within_6m" ? 90 : (input.timeline === "within_1y" ? 76 : 62), 40, 98) }
    ];

    return {
      input: input,
      meta: meta,
      schemeLabel: schemeLabel,
      maxRatePct: maxRatePct,
      costs: {
        listTuitionYen: input.tuitionYen,
        baseBenefitYen: baseBenefitYen,
        step2BenefitYen: step2BenefitYen,
        maxBenefitYen: maxBenefitYen,
        netCostBaseYen: netCostBaseYen,
        netCostMaxYen: netCostMaxYen
      },
      roi: {
        currentGrossMan: input.currentIncome,
        afterGrossMan: afterGrossMan,
        expectedLiftMan: expectedLiftMan,
        curNetMan: curNetMan,
        afterNetMan: afterNetMan,
        netLiftMan: netLiftMan,
        monthlyNetLiftYen: monthlyNetLiftYen,
        paybackListMonths: paybackListMonths,
        paybackNetMonths: paybackNetMonths,
        threeYearNetReturnMan: threeYearNetReturnMan
      },
      radar: radar
    };
  }

  var api = {
    TRACK_META: TRACK_META,
    calcNetAnnualMan: calcNetAnnualMan,
    normalizeInput: normalizeInput,
    evaluate: evaluate
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  global.Tool15Calc = api;
})(typeof window !== "undefined" ? window : globalThis);
