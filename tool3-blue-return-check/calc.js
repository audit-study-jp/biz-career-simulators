(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.BlueReturnCalc = factory();
  }
}(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var INCOME_LABELS = {
    side_small: "副業（年間所得 20万〜100万円目安）",
    side_mid: "副業・兼業（年間所得 100万〜300万円目安）",
    freelance_mid: "専業フリーランス（年間所得 300万〜700万円目安）",
    freelance_high: "高所得フリーランス（年間所得 700万円以上）"
  };

  var BLUE_STATUS_SCORES = {
    submitted: 100,
    planning: 65,
    white: 25,
    unknown: 15
  };

  var BOOKKEEPING_SCORES = {
    cloud: 100,
    sheet: 60,
    paper: 25,
    none: 10
  };

  var ACCOUNT_SCORES = {
    full: 100,
    partial: 55,
    mixed: 15
  };

  var FILING_SCORES = {
    etax_mynumber: 100,
    cloud_etax: 75,
    tax_accountant: 80,
    paper: 25
  };

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function resolveDeductionTier(input) {
    var blue = input.blueStatus;
    var book = input.bookkeeping;
    var filing = input.filingMethod;

    var hasBluePath = (blue === "submitted" || blue === "planning");
    var isPendingApplication = (blue === "planning");
    var hasDoubleEntryPath = (book === "cloud" || book === "sheet");
    var hasElectronicPath = (
      filing === "etax_mynumber" ||
      filing === "cloud_etax" ||
      filing === "tax_accountant"
    );

    if (!hasBluePath) {
      return {
        tierKey: "white_0",
        amountMan: 0,
        targetAmountMan: 65,
        gapMan: 65,
        isPendingApplication: false,
        label: "白色申告（特別控除 0万円目安）",
        shortLabel: "白色 0万円",
        note: "青色申告承認申請書が未提出・未確認のため、現時点では白色申告（特別控除なし）の前提になります。"
      };
    }

    if (!hasDoubleEntryPath) {
      return {
        tierKey: "blue_10",
        amountMan: 10,
        targetAmountMan: 65,
        gapMan: 55,
        isPendingApplication: isPendingApplication,
        label: isPendingApplication
          ? "青色10万円区分見込み（申請後・簡易記帳段階）"
          : "青色申告 10万円控除目安（簡易簿記レベル）",
        shortLabel: "青色 10万円",
        note: isPendingApplication
          ? "承認申請書を期限内に提出したうえで、複式簿記（クラウド会計等）へ移行すると最大65万円区分が視野に入ります。"
          : "複式簿記による帳簿整備が未完了のため10万円区分目安です。クラウド会計導入で55万・65万円区分へのステップアップ余地があります。"
      };
    }

    if (!hasElectronicPath) {
      return {
        tierKey: "blue_55",
        amountMan: 55,
        targetAmountMan: 65,
        gapMan: 10,
        isPendingApplication: isPendingApplication,
        label: isPendingApplication
          ? "青色55万円区分見込み（申請後・紙提出想定）"
          : "青色申告 55万円控除目安（複式簿記・紙提出）",
        shortLabel: "青色 55万円",
        note: isPendingApplication
          ? "申請書提出と複式簿記に加えて、e-Tax電子申告へ切り替えると65万円区分（+10万円）に到達できる見込みです。"
          : "複式簿記の準備は整いつつあります。紙提出からe-Tax電子申告（または優良電子帳簿）へ切り替えるだけで65万円区分が目安になります。"
      };
    }

    return {
      tierKey: "blue_65",
      amountMan: 65,
      targetAmountMan: 65,
      gapMan: 0,
      isPendingApplication: isPendingApplication,
      label: isPendingApplication
        ? "青色65万円区分 到達見込み（申請書の期限内提出が必要）"
        : "青色申告 65万円控除目安（複式簿記＋電子申告体制）",
      shortLabel: "青色 65万円",
      note: isPendingApplication
        ? "記帳・電子申告の方向性は65万円区分に適合しています。期限内に開業届・青色申告承認申請書を提出することが最優先です。"
        : "一般公開基準の65万円控除（複式簿記＋e-Tax電子申告）に向けた主要条件が概ね揃っています。期限内申告と証憑保存を継続しましょう。"
    };
  }

  function calcTaxSavingAxis(input, deduction) {
    if (deduction.tierKey === "blue_65") {
      return deduction.isPendingApplication ? 62 : 100;
    }
    if (deduction.tierKey === "blue_55") {
      return deduction.isPendingApplication ? 58 : 74;
    }
    if (deduction.tierKey === "blue_10") {
      return deduction.isPendingApplication ? 32 : 42;
    }
    // 白色0万円の場合、所得規模が高いほど未活用ギャップが大きいため厳しめに採点
    if (input.incomeBand === "freelance_high") return 10;
    if (input.incomeBand === "freelance_mid") return 15;
    if (input.incomeBand === "side_mid") return 20;
    return 25;
  }

  function resolveRank(score) {
    if (score >= 85) {
      return {
        rank: "S",
        badge: "ランク S ｜ 65万円控除・自動化 準備万端レベル",
        headline: "青色申告65万円に向けた体制がしっかり整っています",
        summary: "申請・記帳・口座分離・電子申告のバランスが非常に良好です。期限内申告の徹底と、所得規模に応じた追加の体制最適化を進めましょう。",
        tone: "rank-s"
      };
    }
    if (score >= 65) {
      return {
        rank: "A",
        badge: "ランク A ｜ あと一歩で65万円体制が完成する良好レベル",
        headline: "基礎はできています。残り1〜2点の整備で65万円区分へ",
        summary: "確定申告の土台は進んでいます。未完了のボトルネック（申請書提出・e-Tax切替・口座分離・自動化）を押さえることで負担と控除枠の両面を改善できます。",
        tone: "rank-a"
      };
    }
    if (score >= 40) {
      return {
        rank: "B",
        badge: "ランク B ｜ 仕組み化の伸びしろが大きい見直し推奨レベル",
        headline: "記帳・申請・口座分離の整備で手間と控除枠が大きく改善します",
        summary: "手作業や未整備の工程が残っているため、確定申告直前に負担が集中しやすい状態です。優先順位の高い3ステップから順番に着手するのがおすすめです。",
        tone: "rank-b"
      };
    }
    return {
      rank: "C",
      badge: "ランク C ｜ 早めの着手ほどメリットが大きいスタート段階",
      headline: "今すぐ3ステップで土台を作ると確定申告の負担が激減します",
      summary: "青色申告承認申請や記帳・口座分離がこれからの段階です。まずは事業用口座の分離とクラウド会計ソフトの無料確認から始めると無理なく整えられます。",
      tone: "rank-c"
    };
  }

  function buildNextSteps(input, deduction) {
    var steps = [];

    if (input.blueStatus === "white" || input.blueStatus === "unknown") {
      steps.push({
        priority: "最優先",
        title: "開業届・青色申告承認申請書の提出状況と期限を確認する",
        detail: "青色申告を適用するには、原則として適用したい年の3月15日（新規開業時は開業から2ヶ月以内）までに所轄税務署へ申請書を提出する必要があります。まずは控えの有無と提出期限を確認しましょう。"
      });
    } else if (input.blueStatus === "planning") {
      steps.push({
        priority: "最優先",
        title: "開業届と青色申告承認申請書をセットで期限内に提出する",
        detail: "クラウド会計ソフト付属の開業書類作成機能やe-Taxを使うと、自宅からミスなく申請書類を作成できます。提出控えは必ずPDF・紙で保管しましょう。"
      });
    }

    if (input.accountSeparation !== "full") {
      steps.push({
        priority: steps.length === 0 ? "最優先" : "優先度 高",
        title: "事業専用の銀行口座とクレジットカードを1セット分ける",
        detail: "生活費と事業収支を完全分離すると、毎月の仕訳作業が劇的に軽くなり、経費の計上漏れや私用混在のチェック負担を防げます。"
      });
    }

    if (input.bookkeeping === "none" || input.bookkeeping === "paper") {
      steps.push({
        priority: steps.length === 0 ? "最優先" : "優先度 高",
        title: "クラウド会計ソフトを口座連携し、複式簿記の自動記帳を始める",
        detail: "レシートのスマホ撮影や口座・カード自動取込を使うことで、簿記の専門知識が少なくても青色55万・65万円控除の要件となる複式簿記帳簿を継続しやすくなります。"
      });
    } else if (input.bookkeeping === "sheet") {
      steps.push({
        priority: "効率化",
        title: "スプレッドシート手入力からクラウド会計の自動仕訳へ移行を検討",
        detail: "手入力シートでは貸借対照表の整合チェックや確定申告書転記でミスが起きやすいため、銀行連携対応のクラウド会計へ切り替えると作業時間を大きく削減できます。"
      });
    }

    if (input.filingMethod === "paper") {
      steps.push({
        priority: "控除UP",
        title: "マイナンバーカード＋e-Tax電子申告へ切り替える",
        detail: "紙提出では最大55万円控除が上限となります。マイナンバーカードとスマホ（または会計ソフトの電子申告機能）でe-Tax提出すれば65万円控除の一般要件を満たせます。"
      });
    } else if (input.filingMethod === "cloud_etax") {
      steps.push({
        priority: "事前準備",
        title: "マイナンバーカードの電子証明書有効期限とe-Tax利用者識別番号を確認",
        detail: "確定申告直前は窓口が混雑するため、早めに利用者識別番号の取得とマイナンバーカードの暗証番号・スマホ読取テストを済ませておくと安心です。"
      });
    }

    if (input.incomeBand === "freelance_high" || input.filingMethod === "tax_accountant") {
      steps.push({
        priority: "専門家相談",
        title: "税理士へのスポット相談・顧問依頼（および法人化比較）を検討する",
        detail: "年間所得が大きい段階では、記帳代行の工数削減だけでなく消費税・各種特例・法人化タイミングの個別判断を税理士へ確認するメリットが高まります。"
      });
    }

    // すでに万全（Sランク等）で3件未満になった場合の補完アクション
    var fillers = [
      {
        priority: "維持・強化",
        title: "電子取引データ（PDF請求書・領収書）の保存ルールを毎月運用する",
        detail: "電子帳簿保存法の一般ルールに沿い、メール受領したPDF請求書やEC明細は日付・金額・取引先で検索できる形でクラウド保存する習慣を定着させましょう。"
      },
      {
        priority: "資金管理",
        title: "所得税・住民税・国保の納税用積立口座を毎月自動確保する",
        detail: "確定申告後にまとめて納付資金が不足しないよう、毎月の利益から一定割合を納税専用枠へ取り分けておくと資金繰りが安定します。"
      },
      {
        priority: "年次点検",
        title: "11〜12月の中間棚卸しで経費・控除書類（小規模企業共済・iDeCo等）を確認",
        detail: "年末前に年間利益の見込みと控除証明書（生命保険・国民年金・共済など）の到着状況を確認しておくと、確定申告期を慌てずに乗り切れます。"
      }
    ];

    for (var i = 0; i < fillers.length && steps.length < 3; i++) {
      steps.push(fillers[i]);
    }

    return steps.slice(0, 3);
  }

  function resolveRecommendations(input) {
    var isHighOrTaxPro = (
      input.incomeBand === "freelance_high" ||
      input.filingMethod === "tax_accountant"
    );
    var isSideBusiness = (
      input.incomeBand === "side_small" ||
      input.incomeBand === "side_mid"
    );

    if (isHighOrTaxPro) {
      return {
        segment: "high_income_or_tax_pro",
        primaryKey: "zeirishi",
        orderedKeys: ["zeirishi", "cloud_accounting", "fp_household"],
        reason: "高所得フリーランスまたは税理士相談検討層のため、専門家比較ガイドを最優先に案内しています。"
      };
    }

    if (isSideBusiness) {
      return {
        segment: "side_business_prep",
        primaryKey: "cloud_accounting",
        orderedKeys: ["cloud_accounting", "fp_household", "zeirishi"],
        reason: "副業・兼業の青色申告65万円準備層のため、クラウド会計・開業届ガイドを最優先、家計・FP整理ガイドをサブ枠として案内しています。"
      };
    }

    return {
      segment: "freelance_blue_prep",
      primaryKey: "cloud_accounting",
      orderedKeys: ["cloud_accounting", "zeirishi", "fp_household"],
      reason: "専業フリーランスの青色申告65万円・記帳自動化準備層のため、クラウド会計比較ガイドを最優先に案内しています。"
    };
  }

  function evaluate(rawInput) {
    var input = {
      incomeBand: rawInput && INCOME_LABELS[rawInput.incomeBand] ? rawInput.incomeBand : "side_mid",
      blueStatus: rawInput && BLUE_STATUS_SCORES[rawInput.blueStatus] !== undefined ? rawInput.blueStatus : "planning",
      bookkeeping: rawInput && BOOKKEEPING_SCORES[rawInput.bookkeeping] !== undefined ? rawInput.bookkeeping : "sheet",
      accountSeparation: rawInput && ACCOUNT_SCORES[rawInput.accountSeparation] !== undefined ? rawInput.accountSeparation : "partial",
      filingMethod: rawInput && FILING_SCORES[rawInput.filingMethod] !== undefined ? rawInput.filingMethod : "cloud_etax"
    };

    var deduction = resolveDeductionTier(input);

    var axes = [
      { key: "filingPrep", label: "申請準備", score: BLUE_STATUS_SCORES[input.blueStatus] },
      { key: "bookkeepingAuto", label: "記帳自動化", score: BOOKKEEPING_SCORES[input.bookkeeping] },
      { key: "accountSplit", label: "口座分離", score: ACCOUNT_SCORES[input.accountSeparation] },
      { key: "etaxReady", label: "e-Tax対応", score: FILING_SCORES[input.filingMethod] },
      { key: "taxSavingReadiness", label: "節税活用度", score: calcTaxSavingAxis(input, deduction) }
    ];

    var weighted =
      axes[0].score * 0.25 +
      axes[1].score * 0.25 +
      axes[2].score * 0.15 +
      axes[3].score * 0.20 +
      axes[4].score * 0.15;

    var totalScore = clamp(Math.round(weighted), 0, 100);
    var rankInfo = resolveRank(totalScore);
    var nextSteps = buildNextSteps(input, deduction);
    var recommendation = resolveRecommendations(input);

    // 弱点軸と強み軸の特定
    var sortedAxes = axes.slice().sort(function (a, b) { return a.score - b.score; });
    var weakestAxis = sortedAxes[0];
    var strongestAxis = sortedAxes[sortedAxes.length - 1];

    return {
      input: input,
      incomeLabel: INCOME_LABELS[input.incomeBand],
      totalScore: totalScore,
      rank: rankInfo.rank,
      rankBadge: rankInfo.badge,
      rankHeadline: rankInfo.headline,
      rankSummary: rankInfo.summary,
      rankTone: rankInfo.tone,
      axes: axes,
      weakestAxis: weakestAxis,
      strongestAxis: strongestAxis,
      deduction: deduction,
      nextSteps: nextSteps,
      recommendation: recommendation
    };
  }

  return {
    evaluate: evaluate,
    INCOME_LABELS: INCOME_LABELS
  };
}));
