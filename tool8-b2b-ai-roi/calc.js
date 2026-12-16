(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.B2BAiRoiCalc = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  var VALID_CATEGORIES = ["accounting", "secure_ai", "sales_dx", "sheet_ops", "cs_faq"];
  var VALID_HEADCOUNTS = [1, 3, 7, 15];
  var VALID_HOURS = [5, 10, 20, 40, 60];
  var VALID_RATES = [2000, 3000, 4000, 5000, 6500];
  var VALID_MATURITIES = ["manual_high", "partial_macro", "tool_silo"];
  var VALID_APPROACHES = ["spot", "package", "governance"];

  var DEFAULT_MODEL_PARAMS = {
    categories: {
      accounting: {
        name: "経理・領収書突合・仕訳CSV",
        shortName: "経理・仕訳自動化",
        baseRate: 0.56,
        costFactor: 1.0,
        routeId: "R1"
      },
      secure_ai: {
        name: "社内文書検索・セキュアAI導入",
        shortName: "セキュアAI・文書検索",
        baseRate: 0.42,
        costFactor: 1.15,
        routeId: "R2"
      },
      sales_dx: {
        name: "集客Web診断・提案スライド・AI検索DX",
        shortName: "集客・営業DX",
        baseRate: 0.45,
        costFactor: 1.05,
        routeId: "R3"
      },
      sheet_ops: {
        name: "Excel・スプレッドシート・月次データ集計",
        shortName: "Excel・月次集計",
        baseRate: 0.60,
        costFactor: 0.92,
        routeId: "R4"
      },
      cs_faq: {
        name: "問い合わせ対応・社内FAQ自動化",
        shortName: "FAQ・問い合わせ自動化",
        baseRate: 0.52,
        costFactor: 1.08,
        routeId: "R5"
      }
    },
    maturityAdjust: {
      manual_high: { rateDelta: 0.08, label: "ほぼ手作業・ミス手戻り多発" },
      tool_silo: { rateDelta: 0.04, label: "複数ツール間の転記が手作業" },
      partial_macro: { rateDelta: -0.04, label: "一部マクロ等あるが属人化" }
    },
    approachConfig: {
      spot: {
        label: "まずは小規模スポット自動化",
        rateDelta: -0.04,
        baseInitialYen: 60000,
        minFactor: 0.75,
        maxFactor: 1.35,
        baseMonthlyOpsYen: 3000
      },
      package: {
        label: "定額パッケージでスピード導入",
        rateDelta: 0.02,
        baseInitialYen: 150000,
        minFactor: 0.78,
        maxFactor: 1.35,
        baseMonthlyOpsYen: 6000
      },
      governance: {
        label: "セキュリティ・ルール整備から段階導入",
        rateDelta: -0.02,
        baseInitialYen: 240000,
        minFactor: 0.80,
        maxFactor: 1.40,
        baseMonthlyOpsYen: 10000
      }
    },
    headcountScale: {
      "1": { rateDelta: 0.0, costMultiplier: 0.85, label: "1名" },
      "3": { rateDelta: 0.01, costMultiplier: 1.0, label: "2〜3名（基準3名）" },
      "7": { rateDelta: 0.02, costMultiplier: 1.2, label: "4〜10名（基準7名）" },
      "15": { rateDelta: 0.03, costMultiplier: 1.45, label: "11名以上（基準15名）" }
    }
  };

  function round1(n) {
    return Math.round(n * 10) / 10;
  }

  function round2(n) {
    return Math.round(n * 100) / 100;
  }

  function clamp(n, min, max) {
    return Math.max(min, Math.min(max, n));
  }

  function roundToThousand(n) {
    return Math.max(15000, Math.round(n / 1000) * 1000);
  }

  function normalizeInput(raw) {
    var src = raw && typeof raw === "object" ? raw : {};
    var category = VALID_CATEGORIES.indexOf(src.category) >= 0 ? src.category : "accounting";
    var headcountNum = Number(src.headcount);
    var headcount = VALID_HEADCOUNTS.indexOf(headcountNum) >= 0 ? headcountNum : 3;
    var hoursNum = Number(src.monthlyHoursPerPerson);
    var monthlyHoursPerPerson = VALID_HOURS.indexOf(hoursNum) >= 0 ? hoursNum : 20;
    var rateNum = Number(src.hourlyRate);
    var hourlyRate = VALID_RATES.indexOf(rateNum) >= 0 ? rateNum : 3000;
    var maturity = VALID_MATURITIES.indexOf(src.maturity) >= 0 ? src.maturity : "manual_high";
    var approach = VALID_APPROACHES.indexOf(src.approach) >= 0 ? src.approach : "package";

    return {
      category: category,
      headcount: headcount,
      monthlyHoursPerPerson: monthlyHoursPerPerson,
      hourlyRate: hourlyRate,
      maturity: maturity,
      approach: approach
    };
  }

  function buildRoadmap(input, catMeta, approachMeta) {
    var phase1Map = {
      accounting: "現行の領収書・請求書フォーマットと会計ソフトCSV仕様を整理し、テストデータ20件で自動突合精度を検証",
      secure_ai: "社外持ち出し不可情報の範囲と対象文書（規程・マニュアル等）を分類し、閉域／学習オフ構成を選定",
      sales_dx: "商談でよく受ける質問・比較軸を5〜6問へ整理し、Web診断ツールまたは単体HTML提案書の試作版を構築",
      sheet_ops: "散在するExcel・CSVの入力規則と転記箇所を一覧化し、自動化スクリプトの入出力仕様を確定",
      cs_faq: "直近3ヶ月の問い合わせ履歴から頻出トップ30件を抽出し、個人情報マスキング方針とFAQ正本を整備"
    };
    var phase2Map = {
      accounting: "月次締め1サイクルで並行運用テストを実施し、例外仕訳の目視確認ルールとチェックリストを定着",
      secure_ai: "先行チームで社内文書検索AIを試験運用し、回答引用元の確認ルールと利用ガイドラインを適用",
      sales_dx: "自社サイト・営業メールへ診断ツール／提案書を組み込み、商談化率と初回ヒアリング短縮時間を計測",
      sheet_ops: "本番データで月次集計を自動実行し、既存集計結果と1円単位で突合して属人マクロからの切替を完了",
      cs_faq: "一次回答ボットを限定公開し、回答精度のチューニングと有人エスカレーション導線を定着"
    };
    var phase3Map = {
      accounting: "部門別集計・予実管理や他拠点の証憑処理へ横展開し、削減工数を分析・資金繰り業務へシフト",
      secure_ai: "全社展開・アクセス権限の定期棚卸しを仕組み化し、新着ドキュメントの自動更新フローを運用",
      sales_dx: "診断ログの傾向から営業トーク・LP訴求・構造化データ（AI検索対応）を継続改善",
      sheet_ops: "週次ダッシュボード化や関連部署の定例レポートへ横展開し、月次報告のリードタイムを短縮",
      cs_faq: "未回答ログからFAQを月次更新する仕組みを回し、顧客対応と社内ヘルプデスク双方へ展開"
    };

    var p1Title = input.approach === "governance"
      ? "Phase 1（1〜2週目）：規定整理・安全設計"
      : "Phase 1（1〜2週目）：業務棚卸し・プロトタイプ検証";
    var p2Title = input.approach === "spot"
      ? "Phase 2（3〜4週目）：スポット本番稼働・検証"
      : "Phase 2（3〜4週目）：パイロット導入・現場定着";
    var p3Title = "Phase 3（2ヶ月目〜）：横展開・ROI定着";

    return [
      {
        phase: "STEP 1",
        title: p1Title,
        detail: phase1Map[input.category],
        deliverable: input.approach === "governance" ? "利用方針・セキュリティ要件メモ" : "自動化プロトタイプ＆精度確認表"
      },
      {
        phase: "STEP 2",
        title: p2Title,
        detail: phase2Map[input.category],
        deliverable: "本番運用フロー＆担当者向け手順書（" + catMeta.shortName + "）"
      },
      {
        phase: "STEP 3",
        title: p3Title,
        detail: phase3Map[input.category],
        deliverable: "月次削減工数レポート＆次期自動化候補リスト（" + approachMeta.label + "）"
      }
    ];
  }

  function buildScenario(name, label, rate, current, initialYen, monthlyOpsYen) {
    var monthlySavedHours = round1(current.monthlyHours * rate);
    var annualSavedHours = Math.round(current.annualHours * rate);
    var monthlySavedYen = Math.round(current.monthlyCostYen * rate);
    var annualSavedYen = Math.round(current.annualCostYen * rate);
    var afterAnnualHours = Math.max(0, current.annualHours - annualSavedHours);
    var afterAnnualCostYen = Math.max(0, current.annualCostYen - annualSavedYen);

    var netMonthlyBenefitYen = Math.max(1000, monthlySavedYen - monthlyOpsYen);
    var paybackMonths = round1(initialYen / netMonthlyBenefitYen);
    if (paybackMonths < 0.2) paybackMonths = 0.2;

    var firstYearInvestmentYen = initialYen + monthlyOpsYen * 12;
    var firstYearNetBenefitYen = annualSavedYen - firstYearInvestmentYen;
    var firstYearRoiPct = Math.round((firstYearNetBenefitYen / firstYearInvestmentYen) * 100);
    var paybackMultiple = round2(annualSavedYen / firstYearInvestmentYen);

    return {
      key: name,
      label: label,
      rate: round2(rate),
      ratePct: Math.round(rate * 100),
      monthlySavedHours: monthlySavedHours,
      annualSavedHours: annualSavedHours,
      monthlySavedYen: monthlySavedYen,
      annualSavedYen: annualSavedYen,
      monthlySavedMan: round1(monthlySavedYen / 10000),
      annualSavedMan: round1(annualSavedYen / 10000),
      afterAnnualHours: afterAnnualHours,
      afterAnnualCostYen: afterAnnualCostYen,
      afterAnnualCostMan: round1(afterAnnualCostYen / 10000),
      netMonthlyBenefitYen: netMonthlyBenefitYen,
      paybackMonths: paybackMonths,
      firstYearInvestmentYen: firstYearInvestmentYen,
      firstYearInvestmentMan: round1(firstYearInvestmentYen / 10000),
      firstYearNetBenefitYen: firstYearNetBenefitYen,
      firstYearNetBenefitMan: round1(firstYearNetBenefitYen / 10000),
      firstYearRoiPct: firstYearRoiPct,
      paybackMultiple: paybackMultiple
    };
  }

  function computeRoi(rawInput, customParams) {
    var input = normalizeInput(rawInput);
    var params = customParams && customParams.categories ? customParams : DEFAULT_MODEL_PARAMS;

    var catMeta = params.categories[input.category] || DEFAULT_MODEL_PARAMS.categories[input.category];
    var matMeta = params.maturityAdjust[input.maturity] || DEFAULT_MODEL_PARAMS.maturityAdjust[input.maturity];
    var appMeta = params.approachConfig[input.approach] || DEFAULT_MODEL_PARAMS.approachConfig[input.approach];
    var hcMeta = params.headcountScale[String(input.headcount)] || DEFAULT_MODEL_PARAMS.headcountScale[String(input.headcount)];

    var currentMonthlyHours = input.headcount * input.monthlyHoursPerPerson;
    var currentAnnualHours = currentMonthlyHours * 12;
    var currentMonthlyCostYen = currentMonthlyHours * input.hourlyRate;
    var currentAnnualCostYen = currentAnnualHours * input.hourlyRate;

    var current = {
      monthlyHours: currentMonthlyHours,
      annualHours: currentAnnualHours,
      monthlyCostYen: currentMonthlyCostYen,
      annualCostYen: currentAnnualCostYen,
      monthlyCostMan: round1(currentMonthlyCostYen / 10000),
      annualCostMan: round1(currentAnnualCostYen / 10000)
    };

    var stdRate = clamp(
      round2(catMeta.baseRate + matMeta.rateDelta + appMeta.rateDelta + hcMeta.rateDelta),
      0.28,
      0.76
    );
    var consRate = clamp(round2(stdRate * 0.72), 0.20, round2(stdRate - 0.06));
    var optRate = clamp(round2(stdRate * 1.22), round2(stdRate + 0.06), 0.84);

    // 規模と年間削減ポテンシャルに応じた現実的導入投資目安
    // 小規模は買い切りスポット枠へスケーリングし、中〜大規模はシステム連携・権限設計・社内展開費を滑らかに加味
    var baseInitialYen = appMeta.baseInitialYen * catMeta.costFactor * hcMeta.costMultiplier;
    var annualPotentialStdYen = currentAnnualCostYen * stdRate;
    var scaleAddYen = annualPotentialStdYen > 600000
      ? (annualPotentialStdYen - 600000) * 0.085
      : 0;
    var rawInitialYen = baseInitialYen + scaleAddYen;
    var scopedInitialCap = Math.max(18000, annualPotentialStdYen * 0.55);
    var effectiveInitialYen = roundToThousand(Math.min(rawInitialYen, scopedInitialCap));

    var initialMinYen = roundToThousand(effectiveInitialYen * appMeta.minFactor);
    var initialMaxYen = roundToThousand(effectiveInitialYen * appMeta.maxFactor);
    if (initialMinYen > effectiveInitialYen) initialMinYen = effectiveInitialYen;
    if (initialMaxYen < effectiveInitialYen) initialMaxYen = effectiveInitialYen;

    // 月額API・ツール実費目安（極小規模はローカル/無料枠の買い切り運用＝0円、中〜大規模は利用量連動）
    var consMonthlySavedPreview = Math.round(currentMonthlyCostYen * consRate);
    var monthlyOpsYen = 0;
    if (currentMonthlyCostYen >= 40000) {
      var rawMonthlyOps = Math.round(appMeta.baseMonthlyOpsYen * hcMeta.costMultiplier + scaleAddYen * 0.028);
      var maxOpsCap = Math.floor(consMonthlySavedPreview * 0.14);
      monthlyOpsYen = Math.max(0, Math.round(Math.min(rawMonthlyOps, maxOpsCap) / 500) * 500);
    }

    var investment = {
      initialBaseYen: effectiveInitialYen,
      initialBaseMan: round1(effectiveInitialYen / 10000),
      initialMinYen: initialMinYen,
      initialMinMan: round1(initialMinYen / 10000),
      initialMaxYen: initialMaxYen,
      initialMaxMan: round1(initialMaxYen / 10000),
      monthlyOpsYen: monthlyOpsYen,
      monthlyOpsMan: round1(monthlyOpsYen / 10000),
      firstYearTotalYen: effectiveInitialYen + monthlyOpsYen * 12,
      firstYearTotalMan: round1((effectiveInitialYen + monthlyOpsYen * 12) / 10000),
      isRightSized: rawInitialYen > scopedInitialCap
    };

    var conservative = buildScenario("conservative", "保守的シナリオ", consRate, current, effectiveInitialYen, monthlyOpsYen);
    var standard = buildScenario("standard", "標準シナリオ", stdRate, current, effectiveInitialYen, monthlyOpsYen);
    var optimistic = buildScenario("optimistic", "上位シナリオ", optRate, current, effectiveInitialYen, monthlyOpsYen);

    // 12ヶ月累積推移（ブレイクイーブン曲線用）
    var timeline = [];
    for (var m = 0; m <= 12; m++) {
      var cumCostYen = effectiveInitialYen + monthlyOpsYen * m;
      var cumStdYen = standard.monthlySavedYen * m;
      var cumConsYen = conservative.monthlySavedYen * m;
      var cumOptYen = optimistic.monthlySavedYen * m;
      timeline.push({
        month: m,
        cumCostYen: cumCostYen,
        cumCostMan: round1(cumCostYen / 10000),
        cumStdYen: cumStdYen,
        cumStdMan: round1(cumStdYen / 10000),
        cumConsYen: cumConsYen,
        cumConsMan: round1(cumConsYen / 10000),
        cumOptYen: cumOptYen,
        cumOptMan: round1(cumOptYen / 10000),
        netStdYen: cumStdYen - cumCostYen,
        netStdMan: round1((cumStdYen - cumCostYen) / 10000)
      });
    }

    // 稟議優先度ランク判定（標準回収期間と年間削減額に基づく）
    var grade = "B";
    var gradeLabel = "着実改善（スモールスタート推奨）";
    if (standard.paybackMonths <= 3.0 && standard.annualSavedYen >= 500000) {
      grade = "S";
      gradeLabel = "最優先で導入推奨（短期回収・高ROI）";
    } else if (standard.paybackMonths <= 6.0 && standard.annualSavedYen >= 250000) {
      grade = "A";
      gradeLabel = "導入効果が高い優先領域（半年以内回収目安）";
    } else if (standard.paybackMonths <= 10.0) {
      grade = "B";
      gradeLabel = "着実な費用対効果（初年度回収目安）";
    } else {
      grade = "C";
      gradeLabel = "小規模スポット着手から効果検証を推奨";
    }

    // 最適パッケージルート判定（R1〜R5）
    var routeId = catMeta.routeId;

    var roadmap = buildRoadmap(input, catMeta, appMeta);

    return {
      input: input,
      labels: {
        categoryName: catMeta.name,
        categoryShort: catMeta.shortName,
        headcountLabel: hcMeta.label,
        maturityLabel: matMeta.label,
        approachLabel: appMeta.label
      },
      current: current,
      investment: investment,
      scenarios: {
        conservative: conservative,
        standard: standard,
        optimistic: optimistic
      },
      timeline: timeline,
      grade: grade,
      gradeLabel: gradeLabel,
      routeId: routeId,
      roadmap: roadmap
    };
  }

  function formatRingiMemo(result, disclaimerText) {
    var std = result.scenarios.standard;
    var cons = result.scenarios.conservative;
    var opt = result.scenarios.optimistic;
    var cur = result.current;
    var inv = result.investment;

    var lines = [
      "【AI業務自動化・工数＆人件費削減 ROI概算メモ】",
      "■ 試算前提",
      "・対象業務：" + result.labels.categoryName,
      "・対象規模：" + result.labels.headcountLabel + " ／ 1人あたり月 " + result.input.monthlyHoursPerPerson + "時間 ／ 人件費単価 " + result.input.hourlyRate.toLocaleString("ja-JP") + "円/h",
      "・現状プロセス：" + result.labels.maturityLabel,
      "・希望導入スタイル：" + result.labels.approachLabel,
      "",
      "■ 現状の対象工数・コスト（年間）",
      "・月間工数：" + cur.monthlyHours.toLocaleString("ja-JP") + "時間（年間 " + cur.annualHours.toLocaleString("ja-JP") + "時間）",
      "・年間対象人件費：約 " + cur.annualCostMan.toLocaleString("ja-JP") + "万円（月額 約" + cur.monthlyCostMan.toLocaleString("ja-JP") + "万円）",
      "",
      "■ 自動化による削減見込（3シナリオ）",
      "・標準シナリオ（削減率 " + std.ratePct + "%）：年間 " + std.annualSavedHours.toLocaleString("ja-JP") + "時間 ／ 約 " + std.annualSavedMan.toLocaleString("ja-JP") + "万円削減（月額 約" + std.monthlySavedMan + "万円）",
      "・保守的シナリオ（削減率 " + cons.ratePct + "%）：年間 " + cons.annualSavedHours.toLocaleString("ja-JP") + "時間 ／ 約 " + cons.annualSavedMan.toLocaleString("ja-JP") + "万円削減",
      "・上位シナリオ（削減率 " + opt.ratePct + "%）：年間 " + opt.annualSavedHours.toLocaleString("ja-JP") + "時間 ／ 約 " + opt.annualSavedMan.toLocaleString("ja-JP") + "万円削減",
      "",
      "■ 投資対効果（標準シナリオ試算）",
      "・初期導入投資目安：" + inv.initialMinMan + "万〜" + inv.initialMaxMan + "万円（試算基準：" + inv.initialBaseMan + "万円／月額運用費目安：" + inv.monthlyOpsMan + "万円）",
      "・投資回収期間目安：約 " + std.paybackMonths + "ヶ月",
      "・初年度純効果：約 " + std.firstYearNetBenefitMan.toLocaleString("ja-JP") + "万円（初年度ROI：" + std.firstYearRoiPct + "%）",
      "・導入優先度評価：RANK " + result.grade + "（" + result.gradeLabel + "）",
      "",
      "■ 推奨3段階導入ステップ"
    ];

    for (var i = 0; i < result.roadmap.length; i++) {
      var st = result.roadmap[i];
      lines.push("・" + st.title + "：" + st.detail);
    }

    lines.push("");
    lines.push("※注記：" + (disclaimerText || "本数値は一般的な自動化モデルによる概算試算であり、導入効果を保証するものではありません。"));
    return lines.join("\n");
  }

  return {
    VALID_CATEGORIES: VALID_CATEGORIES,
    VALID_HEADCOUNTS: VALID_HEADCOUNTS,
    VALID_HOURS: VALID_HOURS,
    VALID_RATES: VALID_RATES,
    VALID_MATURITIES: VALID_MATURITIES,
    VALID_APPROACHES: VALID_APPROACHES,
    DEFAULT_MODEL_PARAMS: DEFAULT_MODEL_PARAMS,
    normalizeInput: normalizeInput,
    computeRoi: computeRoi,
    formatRingiMemo: formatRingiMemo
  };
});
