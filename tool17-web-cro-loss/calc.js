(function (global) {
  "use strict";

  var ISSUE_META = {
    mobile_speed: {
      id: "mobile_speed",
      badge: "スマホFV・表示速度改善優先型",
      title: "スマホ表示崩れ・初期離脱の改善で即効回収するタイプ",
      liftLow: 0.20,
      liftStd: 0.35,
      liftHigh: 0.55,
      headline: "スマホ初期画面と表示速度のボトルネック解消だけで、広告費を増やさず問い合わせ数を底上げ",
      summary: "モバイル画面でのファーストビュー離脱・タップしづらさ・重い読み込みは最も機会損失が大きいポイントです。LP構造とスマホUI・表示速度をピンポイント改修することで、既存アクセスのまま問い合わせ件数を短期間で伸ばせます。",
      actions: [
        "スマホ（375px幅）でファーストビュー内に価値提案と最初のアクションボタンが収まるか点検する",
        "入力フォームの項目数と文字サイズ（16px以上・ボタン44px以上）を統一し途中離脱を防ぐ",
        "軽量静的パーツ・WebP画像・不要スクリプト削減で1秒以内の初期表示を実現する"
      ]
    },
    lp_form_drop: {
      id: "lp_form_drop",
      badge: "LP導線・フォームCRO優先型",
      title: "LP構成・フォーム摩擦の削減でCVRを引き上げるタイプ",
      liftLow: 0.25,
      liftStd: 0.45,
      liftHigh: 0.70,
      headline: "「読まれて終わり」のLPへ30秒診断と一人称CTAを組み込み、見込み客の取りこぼしを回収",
      summary: "訪問数があるのに問い合わせが少ない場合、フォーム入力の心理ハードルとCTA導線の弱さが主因です。登録不要の30秒セルフ診断や比較ステップを入口に置くことで、検討層の納得度と問い合わせ転換率を同時に改善できます。",
      actions: [
        "問い合わせ前のワンクッションとして30秒でメリットが見える簡易シミュレーターを導入する",
        "CTAボタンを「送信」ではなく「自分の試算結果をもとに相談する」などベネフィット明示へ改善する",
        "GA4・イベント計測（診断完了→CTAクリック）を設置し、改善前後のCVRを定量検証する"
      ]
    },
    seo_aeo_gap: {
      id: "seo_aeo_gap",
      badge: "テクニカルSEO・AEO/llms.txt強化型",
      title: "構造化データ・AI検索対応で自然流入と信頼性を伸ばすタイプ",
      liftLow: 0.20,
      liftStd: 0.40,
      liftHigh: 0.65,
      headline: "JSON-LD構造化データ・llms.txt・FAQ最適化で検索エンジン＆AI検索からの高品質流入を拡大",
      summary: "検索エンジンや生成AI検索（AEO/GEO）に正しく自社サービスが引用されない状態では、検討度の高い法人見込み客を競合へ逃し続けます。テクニカルSEO基盤とFAQ構造化を一括整備することで、広告に依存しない資産型集客を構築できます。",
      actions: [
        "WebApplication / FAQPage / BreadcrumbList 等のJSON-LD構造化データとsitemap.xmlを整備する",
        "AI検索クローラー向けの llms.txt を配置し、サービス特徴・料金目安・FAQを明快に記述する",
        "比較・料金・導入事例の意図別ページを内部リンクで接続し、問い合わせ導線を最短化する"
      ]
    },
    no_interactive_tool: {
      id: "no_interactive_tool",
      badge: "無料診断ツール・インタラクティブ提案導入型",
      title: "動く30秒Web診断ツール導入でリード獲得と商談化を加速するタイプ",
      liftLow: 0.30,
      liftStd: 0.50,
      liftHigh: 0.80,
      headline: "「読むだけLP」から「触って納得する30秒診断ツール」へ進化させ、見込み客の質と商談化率を向上",
      summary: "B2B・高単価商材では、顧客が自分で金額メリットや適性を30秒で試算できる体験（Engineering as Marketing）が圧倒的な差別化になります。維持費¥0の静的HTML/JS構成ならサーバー負担ゼロで既存サイトへ組み込めます。",
      actions: [
        "顧客が商談前に最も気にする数値（削減コスト・ROI・適性）を5問30秒で試算できるツールを設計する",
        "通常Web集客用と商談実演用（?mode=demo・オフライン単体HTML）を1ソースで両立させる",
        "結果カードPNG保存やメモコピー機能を付け、社内稟議・チーム共有からの自然紹介を生む"
      ]
    }
  };

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  function normalizeInput(raw) {
    var src = raw || {};
    var validPvs = [1000, 5000, 15000, 50000];
    var validCvrs = [0.3, 0.8, 1.5, 2.5];
    var validPrices = [3, 10, 30, 80];
    var validIssues = ["mobile_speed", "lp_form_drop", "seo_aeo_gap", "no_interactive_tool"];
    var validBudgets = [5, 8, 15];

    var monthlyPv = validPvs.indexOf(Number(src.monthlyPv)) !== -1 ? Number(src.monthlyPv) : 5000;
    var currentCvrPct = validCvrs.indexOf(Number(src.currentCvrPct)) !== -1 ? Number(src.currentCvrPct) : 0.8;
    var dealValueMan = validPrices.indexOf(Number(src.dealValueMan)) !== -1 ? Number(src.dealValueMan) : 10;
    var mainIssue = validIssues.indexOf(src.mainIssue) !== -1 ? src.mainIssue : "lp_form_drop";
    var budgetMan = validBudgets.indexOf(Number(src.budgetMan)) !== -1 ? Number(src.budgetMan) : 8;

    return {
      monthlyPv: monthlyPv,
      currentCvrPct: currentCvrPct,
      dealValueMan: dealValueMan,
      mainIssue: mainIssue,
      budgetMan: budgetMan
    };
  }

  function evaluate(rawInput) {
    var input = normalizeInput(rawInput);
    var meta = ISSUE_META[input.mainIssue];

    var currentMonthlyLeads = Math.max(0.5, Math.round((input.monthlyPv * (input.currentCvrPct / 100)) * 10) / 10);
    // 問い合わせ→成約率の標準モデル（25%）
    var closeRate = 0.25;
    var currentMonthlySalesMan = Math.round(currentMonthlyLeads * closeRate * input.dealValueMan * 10) / 10;
    var currentAnnualSalesMan = Math.max(10, Math.round(currentMonthlySalesMan * 12));

    var lowGainAnnualMan = Math.max(5, Math.round(currentAnnualSalesMan * meta.liftLow));
    var stdGainAnnualMan = Math.max(lowGainAnnualMan + 5, Math.round(currentAnnualSalesMan * meta.liftStd));
    var highGainAnnualMan = Math.max(stdGainAnnualMan + 10, Math.round(currentAnnualSalesMan * meta.liftHigh));

    var stdMonthlyGainMan = Math.max(0.5, Math.round((stdGainAnnualMan / 12) * 10) / 10);
    var paybackMonths = Math.max(0.3, Math.round((input.budgetMan / stdMonthlyGainMan) * 10) / 10);
    var firstYearNetMan = Math.round(stdGainAnnualMan - input.budgetMan);
    var firstYearRoiPct = Math.round(((stdGainAnnualMan - input.budgetMan) / input.budgetMan) * 100);

    var radar = [
      { label: "改善インパクト", score: clamp(Math.round(58 + meta.liftStd * 75), 40, 98) },
      { label: "回収スピード", score: clamp(Math.round(98 - paybackMonths * 6.5), 35, 98) },
      { label: "導入コスト効率", score: clamp(Math.round(92 - input.budgetMan * 1.6), 55, 96) },
      { label: "自然流入資産性", score: clamp(input.mainIssue === "seo_aeo_gap" || input.mainIssue === "no_interactive_tool" ? 92 : 78, 50, 96) },
      { label: "商談転用性", score: clamp(input.mainIssue === "no_interactive_tool" ? 95 : 82, 50, 96) }
    ];

    return {
      input: input,
      meta: meta,
      current: {
        monthlyLeads: currentMonthlyLeads,
        monthlySalesMan: currentMonthlySalesMan,
        annualSalesMan: currentAnnualSalesMan
      },
      scenarios: {
        lowGainAnnualMan: lowGainAnnualMan,
        stdGainAnnualMan: stdGainAnnualMan,
        highGainAnnualMan: highGainAnnualMan,
        stdAfterAnnualMan: currentAnnualSalesMan + stdGainAnnualMan,
        stdMonthlyGainMan: stdMonthlyGainMan,
        paybackMonths: paybackMonths,
        firstYearNetMan: firstYearNetMan,
        firstYearRoiPct: firstYearRoiPct
      },
      radar: radar
    };
  }

  var api = { ISSUE_META: ISSUE_META, normalizeInput: normalizeInput, evaluate: evaluate };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  global.Tool17Calc = api;
})(typeof window !== "undefined" ? window : globalThis);
