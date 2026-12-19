(function () {
  "use strict";

  var Calc = window.Tool13Calc;

  /**
   * file:// 直開きや config.json 取得不可時でも動作するクリーン内蔵フォールバック設定
   * ※外部URL・PR文言を含めない構成。通常配信時は ./config.json で公開ガイドルートを読み込む
   */
  var FALLBACK_CONFIG = {
    schemaVersion: "1.0.0",
    meta: {
      toolId: "tool13-kyufukin-career",
      version: "1.0.0",
      title: "教育訓練給付金＆国家資格キャリアコンサルタント実質負担30秒シミュレーター",
      shortTitle: "教育訓練給付金＆キャリコン実質負担試算",
      tagline: "受講料（標準385,000円税込・任意入力対応）と雇用保険加入期間・資格取得＆就職・賃金上昇見込みの6問30秒で、専門実践教育訓練給付金（50%／70%／最大80%）の受給概算額と実質自己負担額を即時比較します。",
      updatedAt: "2026-12-17"
    },
    tuitionPresets: {
      model_385k: { label: "385,000円（標準・キャリコン養成講習モデル）", amountYen: 385000, desc: "主要スクールの標準的な税込受講料目安（最大80%適用で実質77,000円相当）" },
      model_330k: { label: "330,000円（オンライン中心・コンパクトモデル）", amountYen: 330000, desc: "通学費を抑えたオンライン中心講座の税込受講料目安" },
      model_440k: { label: "440,000円（試験対策・実践演習込みモデル）", amountYen: 440000, desc: "論述・面接ロープレ直前対策を含めた充実カリキュラム目安" },
      model_550k: { label: "550,000円（専門実践・中長期リスキリング講座）", amountYen: 550000, desc: "専門実践教育訓練指定の上位・長期コース税込受講料目安" }
    },
    benefitRules: {
      baseRate: 0.5,
      qualifyBonusRate: 0.2,
      wageUpBonusRate: 0.1,
      annualCapBaseYen: 400000,
      annualCapQualifyYen: 560000,
      annualCapMaxYen: 640000,
      minTuitionYen: 50000,
      maxTuitionYen: 2000000,
      preCheckDeadlineDays: 14
    },
    defaults: {
      tuitionPreset: "model_385k",
      customTuitionYen: 385000,
      insuranceStatus: "first_2y_plus",
      qualifyPlan: "cert_and_employed",
      wageOutlook: "wage_up_5pct",
      startTiming: "over_1month",
      goalFocus: "career_pivot_hr"
    },
    optionLabels: {
      tuitionPreset: {
        model_385k: "385,000円（標準モデル）",
        model_330k: "330,000円（コンパクト）",
        model_440k: "440,000円（対策込み）",
        model_550k: "550,000円（長期・上位）",
        custom: "任意金額入力"
      },
      insuranceStatus: {
        first_2y_plus: "初回利用・雇用保険加入2年以上",
        repeat_3y_plus: "2回目以降・前回から3年以上かつ加入3年以上",
        retired_within1y: "離職後1年以内・加入2年以上",
        under_2y: "雇用保険加入2年未満（到達予定）",
        not_insured: "雇用保険未加入（自営業・公務員・学生等）"
      },
      qualifyPlan: {
        cert_and_employed: "修了後1年以内に資格取得＋就職／継続雇用予定（+20%見込）",
        finish_only: "まずは受講修了を優先（資格試験・就職時期は未定）",
        undecided: "学習ペースを見て検討（50%と70%を比較したい）"
      },
      wageOutlook: {
        wage_up_5pct: "転職・昇給等で修了後の賃金5%以上アップを狙う（+10%→最大80%）",
        wage_flat: "現職維持など賃金水準は横ばい想定（70%ラインで堅実試算）",
        wage_unknown: "まだ分からない（70%と80%の両方の差額を見たい）"
      },
      startTiming: {
        over_1month: "受講開始まで1ヶ月以上あり（事前手続に余裕あり）",
        within_1month: "1ヶ月以内に開講予定（原則2週間前期限に要注意）",
        info_gathering: "情報収集・比較検討段階（次期開講に向けて準備）"
      },
      goalFocus: {
        career_pivot_hr: "人事・人材業界・キャリア支援職への転職／年収アップ",
        current_role_plus: "現職（マネジメント・1on1・労務・営業）の専門性強化",
        side_independent: "将来の副業・独立・キャリア相談活動の基盤づくり",
        cost_min_check: "給付金の最大活用と実質自己負担の最小化を確認したい"
      }
    },
    questions: [
      {
        id: "tuitionPreset",
        step: 1,
        title: "検討中の講座・受講料モデル（税込）を選んでください",
        help: "プリセット選択のほか、下の入力欄から任意の受講料（5万円〜200万円）を直接入力して試算できます。",
        allowCustomTuition: true,
        options: [
          { value: "model_385k", label: "385,000円（標準・キャリコン養成講習モデル）", desc: "主要スクールの標準的な税込受講料目安（最大80%適用で実質77,000円相当）" },
          { value: "model_330k", label: "330,000円（オンライン中心・コンパクトモデル）", desc: "通学費を抑えたオンライン中心講座の税込受講料目安" },
          { value: "model_440k", label: "440,000円（試験対策・実践演習込みモデル）", desc: "論述・面接ロープレ直前対策を含めた充実カリキュラム目安" },
          { value: "model_550k", label: "550,000円（専門実践・中長期リスキリング講座）", desc: "専門実践教育訓練指定の上位・長期コース税込受講料目安" }
        ]
      },
      {
        id: "insuranceStatus",
        step: 2,
        title: "雇用保険の通算加入期間・現在の状況はどれですか？",
        help: "専門実践教育訓練給付金の受給要件（原則：初回2年以上／2回目以降3年以上／離職後1年以内）を判定します。",
        options: [
          { value: "first_2y_plus", label: "初回利用・雇用保険加入2年以上（在職中）", desc: "専門実践教育訓練給付金の初回受給要件を満たす標準パターン" },
          { value: "repeat_3y_plus", label: "2回目以降・前回受給から3年以上かつ加入3年以上", desc: "過去に給付金を利用済みでも3年要件を満たせば再受給対象" },
          { value: "retired_within1y", label: "離職中（離職後1年以内・加入期間2年以上）", desc: "原則離職日の翌日から1年以内の受講開始が対象（延長特例あり）" },
          { value: "under_2y", label: "雇用保険加入2年未満（今後2年に到達予定）", desc: "現時点は対象外だが、加入2年到達後に受講開始すれば対象化可能" },
          { value: "not_insured", label: "雇用保険未加入（個人事業主・公務員・学生等）", desc: "教育訓練給付金は原則対象外（他制度・経費計上等の比較が必要）" }
        ]
      },
      {
        id: "qualifyPlan",
        step: 3,
        title: "受講修了後、資格取得と就職（または継続雇用）の予定は？",
        help: "修了日の翌日から1年以内の国家資格取得＋雇用保険被保険者としての就職・継続雇用で追加+20%（計70%）になります。",
        options: [
          { value: "cert_and_employed", label: "1年以内に資格取得＋就職／現職で継続雇用予定", desc: "基本50%＋追加20%＝70%給付の対象見込み" },
          { value: "finish_only", label: "まずは受講修了を優先（資格試験・就職時期は未定）", desc: "受講修了時の基本給付50%を堅実にベース試算" },
          { value: "undecided", label: "学習ペースや試験日程を見てから判断したい", desc: "基本50%と資格取得後70%の両方の負担差を並べて確認" }
        ]
      },
      {
        id: "wageOutlook",
        step: 4,
        title: "受講修了後の賃金（年収）5%以上アップの見込みは？",
        help: "70%要件に加え、受講開始前より修了後の賃金が5%以上上昇するとさらに+10%（最大80%）の追加給付対象になります。",
        options: [
          { value: "wage_up_5pct", label: "転職・昇給・資格手当等で5%以上の賃金上昇を狙う", desc: "最大80%（基本50%＋資格就職20%＋賃金上昇10%）で試算" },
          { value: "wage_flat", label: "現職維持など賃金水準は横ばい想定", desc: "賃金上昇要件は含めず、70%ライン（または50%）で堅実試算" },
          { value: "wage_unknown", label: "まだ分からない（70%と最大80%の差額を見たい）", desc: "堅実ラインと最大80%ラインをグラフで横並び比較" }
        ]
      },
      {
        id: "startTiming",
        step: 5,
        title: "受講開始の希望時期と事前手続の余裕はどのくらいですか？",
        help: "専門実践教育訓練給付金は原則「受講開始日の2週間前まで」にハローワークでの事前手続が必要です。",
        options: [
          { value: "over_1month", label: "受講開始まで1ヶ月以上ある（余裕あり）", desc: "無料説明会比較→ジョブ・カード作成→ハローワーク手続を計画進行可能" },
          { value: "within_1month", label: "1ヶ月以内に開講予定（期限ギリギリ要注意）", desc: "原則「開講2週間前まで」の手続期限を最優先で確認すべきタイミング" },
          { value: "info_gathering", label: "まずは情報収集・比較検討段階（次期開講向け）", desc: "複数スクールの開講日程・振替制度・給付指定番号を冷静比較" }
        ]
      },
      {
        id: "goalFocus",
        step: 6,
        title: "資格取得・受講を通じて一番実現したい目的はどれですか？",
        help: "目的に合わせた優先3ステップ・キャリア活用ポイント・準備メモの重点項目を最適化します。",
        options: [
          { value: "career_pivot_hr", label: "人事・人材業界・キャリア支援職への転職／年収アップ", desc: "資格取得＋転職による賃金5%以上上昇（最大80%給付）と相性◎" },
          { value: "current_role_plus", label: "現職（マネジメント・1on1・労務・営業）の専門性強化", desc: "継続雇用で70%ラインを堅実確保しつつ、社内の評価・昇給を狙う" },
          { value: "side_independent", label: "将来の副業・独立・キャリア相談活動の基盤づくり", desc: "在職中に給付要件を満たして負担を抑え、段階的に実践実績を構築" },
          { value: "cost_min_check", label: "まず給付金の最大活用と実質負担の最小化を整理したい", desc: "手続ミスによる失効を防ぎ、初期立替〜還付までの資金計画を明確化" }
        ]
      }
    ],
    profiles: {
      R1_MAX_80_CAREER_UP: {
        badge: "ROUTE R1 ｜ 専門実践 最大80%活用・キャリア転換推進型",
        name: "給付率最大80%狙い・実質負担最小化＆キャリアアップ型",
        tagline: "受給要件を満たしつつ、国家資格取得・就職（継続雇用）・賃金5%上昇まで見据えることで最大80%軽減を狙える高効率ルートです。",
        fitPoints: [
          "基本50% → 資格取得＆就職で70% → 賃金5%上昇で最大80%",
          "原則「受講開始2週間前まで」のハローワーク事前手続が必須",
          "初期費用は一旦立替→修了後還付のキャッシュフローを事前確保",
          "指定講座番号・開講日・振替ルールを申込前に確認"
        ],
        strengthComment: "標準385,000円モデルの場合、最大80%適用なら実質約77,000円相当まで圧縮可能です。開講日から逆算して1ヶ月前までに動くのが鉄則です。",
        nextSteps: [
          { step: "STEP 1", period: "今週中（30分）", title: "専門実践指定番号と次回開講日・総額を確認", detail: "教材費・受験料の別払い有無と振替ルールを確認します。" },
          { step: "STEP 2", period: "開講2週間前まで", title: "訓練前キャリアコンサルティング予約＆受給資格確認", detail: "ジョブ・カード作成とハローワーク事前手続を完了させます。" },
          { step: "STEP 3", period: "修了〜1年以内", title: "50%→70%→80%の各申請期限をカレンダー管理", detail: "修了後1ヶ月以内の基本給付と資格・就職・賃金上昇後の追加申請を進めます。" }
        ]
      },
      R2_STANDARD_70_QUALIFY: {
        badge: "ROUTE R2 ｜ 給付率70%堅実確保・資格＆専門性強化型",
        name: "給付率70%堅実確保・国家資格＆現職キャリア強化型",
        tagline: "現職継続雇用＋資格取得で70%給付を確実に狙う堅実ルートです。昇給や転職で賃金5%上昇が実現すれば80%への上振れ余地もあります。",
        fitPoints: [
          "現職継続雇用＋1年以内の資格取得でも70%ラインの対象見込み",
          "70%時点の実質負担額で堅実に資金計画を設計",
          "仕事と両立しやすいオンライン・週末振替制度を確認",
          "昇給・手当等で5%上昇すれば+10%追加還付の上振れ余地"
        ],
        strengthComment: "70%給付を堅実な基準として予算を組みつつ、資格活用による評価・年収アップで80%上振れを狙うのが無理のない戦略です。",
        nextSteps: [
          { step: "STEP 1", period: "今週中（30分）", title: "通学・オンライン日程と欠席振替ルールを比較", detail: "修了要件（出席率・課題）を仕事と両立できる講座を選びます。" },
          { step: "STEP 2", period: "開講2週間前まで", title: "ハローワークで受給資格確認を完了", detail: "支給要件照会票とジョブ・カード提出を期限内に完了します。" },
          { step: "STEP 3", period: "修了〜1年以内", title: "年3回の国家試験日程から逆算して合格・登録", detail: "修了後1年以内の資格取得・継続雇用で70%追加給付を申請します。" }
        ]
      },
      R3_URGENT_PREP_50: {
        badge: "ROUTE R3 ｜ 開講直前・事前手続優先＆50%基準確認型",
        name: "ハローワーク事前手続最優先・50%〜段階確認型",
        tagline: "受給要件は満たしていますが、原則「開講2週間前まで」の事前手続期限に間に合うかの確認が最優先です。",
        fitPoints: [
          "開講2週間前手続を逃すと給付対象外になる点に要注意",
          "間に合わない場合は次期開講へ回すだけで給付枠を守れる",
          "基本50%をベースラインとしつつ70%・80%への上乗せを設計",
          "ハローワークの相談予約枠を最速確認"
        ],
        strengthComment: "焦って直近クラスへ申し込むより、確実に事前手続が間に合う開講日を選ぶ方が数十万円単位で有利になります。",
        nextSteps: [
          { step: "STEP 1", period: "今日〜3日以内", title: "管轄ハローワークの予約空き状況を確認", detail: "開講2週間前までに受給資格確認が終わるか確認します。" },
          { step: "STEP 2", period: "今週中", title: "間に合わない場合は次期開講クラスへ調整", detail: "1〜2ヶ月ずらすだけで給付金50%〜80%枠を確実に確保できます。" },
          { step: "STEP 3", period: "受講開始前", title: "初期立替資金と資格試験目標を設計", detail: "基本50%還付までの資金繰りと70%・80%要件を整理します。" }
        ]
      },
      R4_ELIGIBILITY_BUILD: {
        badge: "ROUTE R4 ｜ 受給要件クリア準備・代替支援比較型",
        name: "受給要件クリア時期設計＆代替キャリア支援比較型",
        tagline: "現時点は雇用保険要件の対象外見込みですが、加入2年到達待ちや代替支援・キャリア棚卸しから比較することで無理な全額負担を避けられます。",
        fitPoints: [
          "加入2年未満は到達日以降の開講を狙えば最大80%対象化可能",
          "前職加入期間の通算可否をハローワークの支給要件照会で確認",
          "自治体リスキリング補助・企業資格支援・経費計上を比較",
          "資格投資の前にキャリア目標との優先度を棚卸し"
        ],
        strengthComment: "まずは支給要件照会で正確な通算期間を確認し、数ヶ月待って80%対象化できるかを見極めるのが合理的です。",
        nextSteps: [
          { step: "STEP 1", period: "今週中（20分）", title: "ハローワークの支給要件照会で通算期間を確認", detail: "前職の加入期間合算や適用対象期間延長の有無を確認します。" },
          { step: "STEP 2", period: "1〜2週間目", title: "2年到達待ち vs 代替補助・転職先行を比較", detail: "到達時期と他制度の補助額を比較します。" },
          { step: "STEP 3", period: "2〜4週間目", title: "キャリア棚卸しで資格投資の優先順位を確定", detail: "希望キャリアに直結する最短ルートを整理します。" }
        ]
      }
    },
    modeConfig: {
      demoQueryParam: "mode",
      demoQueryValue: "demo",
      hideExternalCtaInDemoMode: true,
      demoFallbackNotice: {
        badge: "B2B 資格スクール・人材教育デモモード（外部誘導なし）",
        headline: "資格スクール・リスキリング講座向け 給付金試算連動CTAスロット（導入サンプル）",
        body: "※デモモード表示中：本番導入時は、給付金受給要件・適用見込み率（50%／70%／80%）の診断結果に合わせて、貴社の無料ガイダンス予約、講座資料請求、公式LINE、個別説明会フォームへ自動で導線を出し分けられます。",
        benefits: [
          "受講料・雇用保険要件・開講時期から実質自己負担額を30秒で可視化し、申込前の費用不安を解消",
          "受講料プリセット・給付率上限・設問・誘導先は config.json で分離管理し、制度改正や講座改定へ迅速対応",
          "外部CDN・DB不要の軽量静的HTML構成で個人情報送信リスクゼロ。既存スクールLPへそのまま設置可能"
        ],
        ctaLabel: "貴社の無料ガイダンス予約・資料請求へ誘導（デモボタン）",
        ctaDisabled: true,
        configPreviewTitle: "設定分離プレビュー（サニタイズ済み config.json）"
      }
    }
  };

  function detectDemoMode() {
    if (window.APP_FORCE_DEMO === true) return true;
    try {
      var params = new URLSearchParams(window.location.search || "");
      return params.get("mode") === "demo";
    } catch (e) {
      return false;
    }
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function sanitizeConfigForPreview(cfg) {
    return {
      schemaVersion: cfg.schemaVersion || "1.0.0",
      meta: {
        toolId: cfg.meta.toolId,
        version: cfg.meta.version,
        title: cfg.meta.title,
        shortTitle: cfg.meta.shortTitle,
        updatedAt: cfg.meta.updatedAt,
        mode: "demo-sanitized"
      },
      tuitionPresets: cfg.tuitionPresets || FALLBACK_CONFIG.tuitionPresets,
      benefitRules: cfg.benefitRules || FALLBACK_CONFIG.benefitRules,
      defaults: cfg.defaults,
      questionsCount: cfg.questions.length,
      questions: cfg.questions.map(function (q) {
        return {
          id: q.id,
          step: q.step,
          title: q.title,
          options: q.options.map(function (o) {
            return { value: o.value, label: o.label };
          })
        };
      }),
      profilesCount: Object.keys(cfg.profiles || {}).length,
      modeConfig: cfg.modeConfig
    };
  }

  /**
   * 純粋SVG ①：専門実践教育訓練給付金 4段階（0% / 50% / 70% / 80%）実質負担 vs 給付額 比較バー
   */
  function buildStageCompareSvg(model) {
    var w = 460;
    var h = 320;
    var left = 64;
    var right = 434;
    var top = 46;
    var bottom = 238;
    var chartH = bottom - top;

    var maxScale = Math.ceil((Math.max(model.tuitionYen, 100000) * 1.18) / 50000) * 50000;
    function yOf(val) {
      return +(bottom - (Math.max(0, val) / maxScale) * chartH).toFixed(1);
    }

    var svg = [];
    svg.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="専門実践教育訓練給付金4段階の実質自己負担と給付額比較バーチャート">');
    svg.push('<rect x="0" y="0" width="' + w + '" height="' + h + '" rx="12" fill="#ffffff"/>');

    // 凡例
    svg.push('<rect x="' + left + '" y="14" width="12" height="12" rx="3" fill="#0f172a"/>');
    svg.push('<text x="' + (left + 17) + '" y="24" font-size="10.8" font-weight="800" fill="#1e293b">実質自己負担額</text>');
    svg.push('<rect x="' + (left + 112) + '" y="14" width="12" height="12" rx="3" fill="#10b981"/>');
    svg.push('<text x="' + (left + 129) + '" y="24" font-size="10.8" font-weight="800" fill="#065f46">給付金還元（概算）</text>');

    for (var i = 0; i <= 4; i++) {
      var v = Math.round((maxScale / 4) * i);
      var gy = yOf(v);
      var labelTxt = Math.round(v / 10000) + "万";
      svg.push('<line x1="' + left + '" y1="' + gy + '" x2="' + right + '" y2="' + gy + '" stroke="#e2e8f0" stroke-width="1"/>');
      svg.push('<text x="' + (left - 8) + '" y="' + (gy + 4) + '" text-anchor="end" font-size="10.8" font-weight="700" fill="#64748b">' + labelTxt + '</text>');
    }

    var slotW = (right - left) / 4;
    var barW = 54;

    model.stages.forEach(function (st, idx) {
      var cx = left + slotW * idx + slotW / 2;
      var bx = +(cx - barW / 2).toFixed(1);
      var isAct = idx === model.activeStageIndex;

      var netTopY = yOf(st.netCostYen);
      var netH = Math.max(0, +(bottom - netTopY).toFixed(1));
      var totalTopY = yOf(model.tuitionYen);
      var benH = Math.max(0, +(netTopY - totalTopY).toFixed(1));

      if (isAct) {
        svg.push('<rect x="' + (bx - 6) + '" y="' + (top - 4) + '" width="' + (barW + 12) + '" height="' + (chartH + 10) + '" rx="10" fill="#ecfdf5" stroke="#10b981" stroke-width="1.5"/>');
      }

      // 給付還元分（上段・エメラルド）
      if (benH > 0) {
        svg.push('<rect x="' + bx + '" y="' + totalTopY + '" width="' + barW + '" height="' + benH + '" rx="6" fill="' + (isAct ? "#059669" : "#34d399") + '"/>');
      }
      // 実質自己負担分（下段・ネイビー／アンバー）
      if (netH > 0) {
        svg.push('<rect x="' + bx + '" y="' + netTopY + '" width="' + barW + '" height="' + netH + '" rx="6" fill="' + (idx === 0 ? "#475569" : isAct ? "#0f172a" : "#334155") + '"/>');
      }

      // バー上部に実質自己負担額を大きく表示
      var netManTxt = Calc.formatYen(st.netCostYen);
      svg.push('<text x="' + cx + '" y="' + Math.max(38, totalTopY - 8) + '" text-anchor="middle" font-size="10.6" font-weight="900" fill="' + (isAct ? "#065f46" : "#0f172a") + '">負担 ' + netManTxt + '</text>');

      if (isAct) {
        svg.push('<rect x="' + (cx - 28) + '" y="' + (bottom + 5) + '" width="56" height="17" rx="8.5" fill="#047857"/>');
        svg.push('<text x="' + cx + '" y="' + (bottom + 17) + '" text-anchor="middle" font-size="9.5" font-weight="800" fill="#ffffff">あなたの目安</text>');
      }

      svg.push('<text x="' + cx + '" y="' + (bottom + (isAct ? 36 : 22)) + '" text-anchor="middle" font-size="11" font-weight="800" fill="#0f172a">' + escapeHtml(st.shortLabel) + '</text>');
      svg.push('<text x="' + cx + '" y="' + (bottom + (isAct ? 51 : 38)) + '" text-anchor="middle" font-size="9.6" font-weight="700" fill="#047857">給付 ' + Calc.formatYen(st.benefitYen) + '</text>');
    });

    svg.push('<text x="' + (w / 2) + '" y="308" text-anchor="middle" font-size="10" font-weight="700" fill="#64748b">税込受講料 ' + Calc.formatYen(model.tuitionYen) + ' 基準（1年区分公的上限定義を自動反映）</text>');
    svg.push('</svg>');
    return svg.join("");
  }

  /**
   * 純粋SVG ②：5軸 給付金活用＆キャリコン受講準備度レーダーチャート
   */
  function buildRadarSvg(axes) {
    var size = 340;
    var cx = 170;
    var cy = 170;
    var rMax = 104;
    var count = axes.length;

    function polar(idx, ratio) {
      var angle = -Math.PI / 2 + (Math.PI * 2 * idx) / count;
      return {
        x: +(cx + Math.cos(angle) * rMax * ratio).toFixed(1),
        y: +(cy + Math.sin(angle) * rMax * ratio).toFixed(1)
      };
    }

    var svg = [];
    svg.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + size + ' ' + size + '" role="img" aria-label="5軸給付金活用と受講準備度レーダーチャート">');
    svg.push('<rect x="0" y="0" width="' + size + '" height="' + size + '" rx="12" fill="#ffffff"/>');

    [0.25, 0.5, 0.75, 1].forEach(function (ring) {
      var pts = [];
      for (var i = 0; i < count; i++) {
        var p = polar(i, ring);
        pts.push(p.x + "," + p.y);
      }
      svg.push('<polygon points="' + pts.join(" ") + '" fill="none" stroke="#dbe7e2" stroke-width="1"/>');
    });

    for (var j = 0; j < count; j++) {
      var ep = polar(j, 1);
      svg.push('<line x1="' + cx + '" y1="' + cy + '" x2="' + ep.x + '" y2="' + ep.y + '" stroke="#cbd5e1" stroke-width="1"/>');
    }

    var dataPts = [];
    for (var k = 0; k < count; k++) {
      var dp = polar(k, axes[k].score / 100);
      dataPts.push(dp.x + "," + dp.y);
    }
    svg.push('<polygon points="' + dataPts.join(" ") + '" fill="rgba(4, 120, 87, 0.22)" stroke="#047857" stroke-width="2.5"/>');

    for (var m = 0; m < count; m++) {
      var pt = polar(m, axes[m].score / 100);
      svg.push('<circle cx="' + pt.x + '" cy="' + pt.y + '" r="4.2" fill="#047857" stroke="#ffffff" stroke-width="1.5"/>');
      var lp = polar(m, 1.24);
      var anchor = lp.x < cx - 18 ? "end" : lp.x > cx + 18 ? "start" : "middle";
      svg.push('<text x="' + lp.x + '" y="' + lp.y + '" text-anchor="' + anchor + '" font-size="10.8" font-weight="800" fill="#1e293b">' + escapeHtml(axes[m].label) + '</text>');
      svg.push('<text x="' + lp.x + '" y="' + (lp.y + 14) + '" text-anchor="' + anchor + '" font-size="10.5" font-weight="800" fill="#047857">' + axes[m].score + '点</text>');
    }

    svg.push('</svg>');
    return svg.join("");
  }

  /**
   * Canvas API 1200×630 PNG結果カード生成（外部依存ゼロ）
   */
  function drawResultCardPng(result) {
    var canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 630;
    var ctx = canvas.getContext("2d");
    if (!ctx) return "";

    var m = result.model;
    var grad = ctx.createLinearGradient(0, 0, 1200, 630);
    grad.addColorStop(0, "#0f172a");
    grad.addColorStop(0.58, "#064e3b");
    grad.addColorStop(1, "#0c4a6e");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1200, 630);

    ctx.fillStyle = "#10b981";
    ctx.fillRect(0, 0, 16, 630);

    ctx.fillStyle = "rgba(16, 185, 129, 0.25)";
    ctx.fillRect(54, 42, 470, 38);
    ctx.strokeStyle = "rgba(110, 231, 183, 0.6)";
    ctx.strokeRect(54, 42, 470, 38);
    ctx.fillStyle = "#d1fae5";
    ctx.font = "bold 17px sans-serif";
    ctx.fillText("教育訓練給付金＆キャリコン実質負担 30秒試算", 72, 67);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 36px sans-serif";
    ctx.fillText(result.profile.name.slice(0, 28), 54, 132);

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "bold 19px sans-serif";
    ctx.fillText("準備度ランク：" + result.rank + "（" + result.overallScore + "/100点）｜ 税込受講料 " + Calc.formatYen(m.tuitionYen), 54, 170);

    var cards = [
      {
        label: "適用見込み 給付率・給付額",
        val: m.activeStage.ratePct + "%（" + Calc.formatYen(m.activeStage.benefitYen) + "）",
        sub: m.activeStage.title,
        color: "#6ee7b7"
      },
      {
        label: "実質自己負担額（目安）",
        val: Calc.formatYen(m.activeStage.netCostYen),
        sub: "通常 " + Calc.formatYen(m.tuitionYen) + " から軽減",
        color: "#fde68a"
      },
      {
        label: "最大80%適用時の最安負担",
        val: Calc.formatYen(m.maxStage.netCostYen),
        sub: "給付最大 " + Calc.formatYen(m.maxStage.benefitYen),
        color: "#7dd3fc"
      }
    ];

    cards.forEach(function (c, idx) {
      var x = 54 + idx * 370;
      ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
      ctx.fillRect(x, 204, 348, 134);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
      ctx.strokeRect(x, 204, 348, 134);

      ctx.fillStyle = "#cbd5e1";
      ctx.font = "bold 16px sans-serif";
      ctx.fillText(c.label, x + 20, 236);

      ctx.fillStyle = c.color;
      ctx.font = "bold 30px sans-serif";
      ctx.fillText(c.val, x + 20, 286);

      ctx.fillStyle = "#e2e8f0";
      ctx.font = "15px sans-serif";
      ctx.fillText(c.sub, x + 20, 318);
    });

    // 左下：4段階比較サマリー
    ctx.fillStyle = "rgba(255, 255, 255, 0.07)";
    ctx.fillRect(54, 366, 700, 200);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.18)";
    ctx.strokeRect(54, 366, 700, 200);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 19px sans-serif";
    ctx.fillText("専門実践教育訓練給付金 4段階比較（0% / 50% / 70% / 80%）", 76, 402);

    m.stages.forEach(function (st, idx) {
      var y = 440 + idx * 31;
      var isAct = idx === m.activeStageIndex;
      ctx.fillStyle = isAct ? "#6ee7b7" : "#e2e8f0";
      ctx.font = isAct ? "bold 17px sans-serif" : "16px sans-serif";
      var prefix = isAct ? "▶ " : "・ ";
      ctx.fillText(prefix + st.title, 76, y);
      ctx.fillText("給付 " + Calc.formatYen(st.benefitYen), 360, y);
      ctx.fillText("実質負担 " + Calc.formatYen(st.netCostYen), 535, y);
    });

    // 右下：5軸スコアバー
    ctx.fillStyle = "rgba(255, 255, 255, 0.07)";
    ctx.fillRect(782, 366, 364, 200);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.18)";
    ctx.strokeRect(782, 366, 364, 200);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 17px sans-serif";
    ctx.fillText("5軸 給付金＆受講準備スコア", 802, 398);

    result.axes.forEach(function (ax, idx) {
      var y = 426 + idx * 28;
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "bold 13px sans-serif";
      ctx.fillText(ax.label, 802, y);
      ctx.fillStyle = "#6ee7b7";
      ctx.fillText(ax.score + "点", 1094, y);
      ctx.fillStyle = "rgba(255,255,255,0.16)";
      ctx.fillRect(946, y - 10, 138, 10);
      ctx.fillStyle = idx % 2 === 0 ? "#10b981" : "#38bdf8";
      ctx.fillRect(946, y - 10, Math.round((138 * ax.score) / 100), 10);
    });

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "14px sans-serif";
    ctx.fillText("※厚生労働省 専門実践教育訓練給付金の一般公開制度に基づく概算試算（個別相談・受給保証非該当／ブラウザ完結）", 54, 602);

    return canvas.toDataURL("image/png");
  }

  function initApp(config) {
    var isDemo = detectDemoMode();

    if (isDemo) {
      var liveEls = document.querySelectorAll('[data-live-only="true"], .live-only, .breadcrumb, .cross-tool-section');
      for (var i = 0; i < liveEls.length; i++) {
        liveEls[i].remove();
      }
      var badgeSlot = document.getElementById("headerBadgeSlot");
      if (badgeSlot) {
        badgeSlot.innerHTML = '<span class="badge-demo">B2B 資格スクール・教育デモ（外部誘導なし）</span>';
      }
    }

    var state = {
      stepIndex: 0,
      inputMode: "step",
      answers: Object.assign({}, config.defaults),
      lastResult: null
    };

    var els = {
      startBtn: document.getElementById("startBtn"),
      jumpBulkBtn: document.getElementById("jumpBulkBtn"),
      wizardCard: document.getElementById("wizardCard"),
      tabStepMode: document.getElementById("tabStepMode"),
      tabBulkMode: document.getElementById("tabBulkMode"),
      stepModePanel: document.getElementById("stepModePanel"),
      bulkModePanel: document.getElementById("bulkModePanel"),
      livePreviewBadge: document.getElementById("livePreviewBadge"),
      progressStepText: document.getElementById("progressStepText"),
      progressPercentText: document.getElementById("progressPercentText"),
      progressBarTrack: document.getElementById("progressBarTrack"),
      progressBarFill: document.getElementById("progressBarFill"),
      questionHeading: document.getElementById("questionHeading"),
      questionHelp: document.getElementById("questionHelp"),
      questionBody: document.getElementById("questionBody"),
      customTuitionSlot: document.getElementById("customTuitionSlot"),
      backBtn: document.getElementById("backBtn"),
      nextBtn: document.getElementById("nextBtn"),
      bulkFormGrid: document.getElementById("bulkFormGrid"),
      bulkCalcBtn: document.getElementById("bulkCalcBtn"),
      resultSection: document.getElementById("resultSection"),
      resultRouteBadge: document.getElementById("resultRouteBadge"),
      resultHeading: document.getElementById("resultHeading"),
      resultSummaryText: document.getElementById("resultSummaryText"),
      heroRankVal: document.getElementById("heroRankVal"),
      heroScoreSub: document.getElementById("heroScoreSub"),
      verdictCommentBanner: document.getElementById("verdictCommentBanner"),
      kpiBenefitRate: document.getElementById("kpiBenefitRate"),
      kpiBenefitSub: document.getElementById("kpiBenefitSub"),
      kpiNetCost: document.getElementById("kpiNetCost"),
      kpiNetCostSub: document.getElementById("kpiNetCostSub"),
      kpiMax80Net: document.getElementById("kpiMax80Net"),
      kpiMax80Sub: document.getElementById("kpiMax80Sub"),
      stageCompareGrid: document.getElementById("stageCompareGrid"),
      conditionsList: document.getElementById("conditionsList"),
      fitPositionsPills: document.getElementById("fitPositionsPills"),
      strengthCommentText: document.getElementById("strengthCommentText"),
      compareSvgHolder: document.getElementById("compareSvgHolder"),
      compareNote: document.getElementById("compareNote"),
      radarSvgHolder: document.getElementById("radarSvgHolder"),
      radarNote: document.getElementById("radarNote"),
      nextStepsList: document.getElementById("nextStepsList"),
      preChecklist: document.getElementById("preChecklist"),
      copyMemoBtn: document.getElementById("copyMemoBtn"),
      downloadPngBtn: document.getElementById("downloadPngBtn"),
      retryBtn: document.getElementById("retryBtn"),
      copyStatus: document.getElementById("copyStatus"),
      prepMemoArea: document.getElementById("prepMemoArea"),
      canvasPreview: document.getElementById("canvasPreview"),
      modeDynamicSlot: document.getElementById("modeDynamicSlot")
    };

    function updateLivePreviewBadge() {
      var preview = Calc.evaluate(state.answers, config);
      var m = preview.model;
      if (els.livePreviewBadge) {
        if (m.isEligibleNow) {
          els.livePreviewBadge.textContent =
            "実質負担目安：" + Calc.formatYen(m.activeStage.netCostYen) + "（" + m.activeStage.ratePct + "%適用）";
        } else {
          els.livePreviewBadge.textContent =
            "最大80%到達時目安：" + Calc.formatYen(m.maxStage.netCostYen) + "（現在対象外）";
        }
      }
    }

    function switchInputMode(mode) {
      state.inputMode = mode;
      if (mode === "bulk") {
        els.tabStepMode.classList.remove("active");
        els.tabStepMode.setAttribute("aria-selected", "false");
        els.tabBulkMode.classList.add("active");
        els.tabBulkMode.setAttribute("aria-selected", "true");
        els.stepModePanel.classList.add("hidden");
        els.bulkModePanel.classList.remove("hidden");
        renderBulkForm();
      } else {
        els.tabBulkMode.classList.remove("active");
        els.tabBulkMode.setAttribute("aria-selected", "false");
        els.tabStepMode.classList.add("active");
        els.tabStepMode.setAttribute("aria-selected", "true");
        els.bulkModePanel.classList.add("hidden");
        els.stepModePanel.classList.remove("hidden");
        renderStep();
      }
    }

    function renderCustomTuitionBox(q) {
      if (!els.customTuitionSlot) return;
      if (!q.allowCustomTuition) {
        els.customTuitionSlot.innerHTML = "";
        els.customTuitionSlot.classList.add("hidden");
        return;
      }
      var currentYen = Calc.sanitizeTuitionYen(state.answers.customTuitionYen, 385000, config.benefitRules);
      els.customTuitionSlot.classList.remove("hidden");
      els.customTuitionSlot.innerHTML =
        '<div class="custom-tuition-box">' +
        '<label for="stepCustomTuitionInput">または任意の受講料（税込・円）を直接入力</label>' +
        '<div class="custom-tuition-row">' +
        '<div class="tuition-input-wrap">' +
        '<input id="stepCustomTuitionInput" class="tuition-number-input num" type="number" inputmode="numeric" min="50000" max="2000000" step="1000" value="' + currentYen + '" aria-label="任意の税込受講料（円）">' +
        '<span class="tuition-unit">円（税込）</span>' +
        '</div>' +
        '<button id="applyCustomTuitionBtn" type="button" class="btn btn-primary">この受講料で次へ →</button>' +
        '</div>' +
        '<p class="custom-tuition-note">※50,000円〜2,000,000円の範囲で試算可。専門実践の1年区分公的上限（50%上限40万円／70%上限56万円／80%上限64万円）を自動反映します。</p>' +
        '</div>';

      var inputEl = document.getElementById("stepCustomTuitionInput");
      var applyBtn = document.getElementById("applyCustomTuitionBtn");
      if (inputEl) {
        inputEl.addEventListener("input", function () {
          var v = Number(inputEl.value);
          if (Number.isFinite(v) && v >= 50000) {
            state.answers.tuitionPreset = "custom";
            state.answers.customTuitionYen = Calc.sanitizeTuitionYen(v, 385000, config.benefitRules);
            updateLivePreviewBadge();
          }
        });
      }
      if (applyBtn) {
        applyBtn.addEventListener("click", function () {
          var v = inputEl ? Number(inputEl.value) : 385000;
          state.answers.tuitionPreset = "custom";
          state.answers.customTuitionYen = Calc.sanitizeTuitionYen(v, 385000, config.benefitRules);
          updateLivePreviewBadge();
          if (state.stepIndex < config.questions.length - 1) {
            state.stepIndex += 1;
            renderStep();
          } else {
            runDiagnosis(true);
          }
        });
      }
    }

    function renderStep() {
      var total = config.questions.length;
      var q = config.questions[state.stepIndex];
      var pct = Math.round(((state.stepIndex + 1) / total) * 100);

      els.progressStepText.textContent = "質問 " + (state.stepIndex + 1) + " / " + total;
      els.progressPercentText.textContent = pct + "%";
      els.progressBarTrack.setAttribute("aria-valuenow", String(pct));
      els.progressBarFill.style.width = pct + "%";
      els.questionHeading.textContent = "Q" + q.step + ". " + q.title;
      els.questionHelp.textContent = q.help;

      var selectedVal = state.answers[q.id];
      els.questionBody.innerHTML = q.options.map(function (opt) {
        var isSel = opt.value === selectedVal;
        return (
          '<button type="button" class="option-card' + (isSel ? " selected" : "") + '"' +
          ' data-qid="' + escapeHtml(q.id) + '" data-value="' + escapeHtml(opt.value) + '"' +
          ' aria-pressed="' + (isSel ? "true" : "false") + '">' +
          '<span class="option-label">' + escapeHtml(opt.label) + '</span>' +
          '<span class="option-desc">' + escapeHtml(opt.desc) + '</span>' +
          '</button>'
        );
      }).join("");

      var optionBtns = els.questionBody.querySelectorAll(".option-card");
      for (var i = 0; i < optionBtns.length; i++) {
        (function (btn) {
          btn.addEventListener("click", function () {
            var qid = btn.getAttribute("data-qid");
            var val = btn.getAttribute("data-value");
            state.answers[qid] = val;
            if (qid === "tuitionPreset") {
              var presetMap = (config.tuitionPresets && config.tuitionPresets[val]) || null;
              state.answers.customTuitionYen = (presetMap && presetMap.amountYen) || Calc.PRESET_AMOUNTS[val] || 385000;
            }
            updateLivePreviewBadge();
            if (state.stepIndex < total - 1) {
              state.stepIndex += 1;
              renderStep();
            } else {
              renderStep();
              runDiagnosis(true);
            }
          });
        })(optionBtns[i]);
      }

      renderCustomTuitionBox(q);

      if (state.stepIndex === 0) els.backBtn.classList.add("hidden");
      else els.backBtn.classList.remove("hidden");
      els.nextBtn.textContent = state.stepIndex === total - 1 ? "実質負担額を試算する →" : "次の質問へ →";
      updateLivePreviewBadge();
    }

    function renderBulkForm() {
      var currentYen = Calc.sanitizeTuitionYen(state.answers.customTuitionYen, 385000, config.benefitRules);
      var html = config.questions.map(function (q) {
        if (q.id === "tuitionPreset") {
          var optsHtml = q.options.map(function (opt) {
            var sel = state.answers.tuitionPreset === opt.value ? " selected" : "";
            return '<option value="' + escapeHtml(opt.value) + '"' + sel + '>' + escapeHtml(opt.label) + '</option>';
          }).join("");
          var customSel = state.answers.tuitionPreset === "custom" ? " selected" : "";
          optsHtml += '<option value="custom"' + customSel + '>任意の受講料を入力（下の金額を使用）</option>';

          return (
            '<div class="bulk-field">' +
            '<label for="bulk-tuitionPreset">Q1. ' + escapeHtml(q.title) + '</label>' +
            '<select id="bulk-tuitionPreset" class="bulk-select" data-qid="tuitionPreset">' + optsHtml + '</select>' +
            '<label for="bulk-customTuitionYen" style="margin-top:6px;">受講料（税込・円：50,000〜2,000,000）</label>' +
            '<input id="bulk-customTuitionYen" class="tuition-number-input num" type="number" inputmode="numeric" min="50000" max="2000000" step="1000" value="' + currentYen + '">' +
            '</div>'
          );
        }

        var opts = q.options.map(function (opt) {
          var sel = state.answers[q.id] === opt.value ? " selected" : "";
          return '<option value="' + escapeHtml(opt.value) + '"' + sel + '>' + escapeHtml(opt.label) + '</option>';
        }).join("");
        return (
          '<div class="bulk-field">' +
          '<label for="bulk-' + escapeHtml(q.id) + '">Q' + q.step + '. ' + escapeHtml(q.title) + '</label>' +
          '<select id="bulk-' + escapeHtml(q.id) + '" class="bulk-select" data-qid="' + escapeHtml(q.id) + '">' +
          opts +
          '</select>' +
          '</div>'
        );
      }).join("");

      els.bulkFormGrid.innerHTML = html;

      var bulkTuitionInput = document.getElementById("bulk-customTuitionYen");
      var selects = els.bulkFormGrid.querySelectorAll("select");
      for (var i = 0; i < selects.length; i++) {
        (function (sel) {
          sel.addEventListener("change", function () {
            var qid = sel.getAttribute("data-qid");
            state.answers[qid] = sel.value;
            if (qid === "tuitionPreset" && sel.value !== "custom") {
              var presetMap = (config.tuitionPresets && config.tuitionPresets[sel.value]) || null;
              var amt = (presetMap && presetMap.amountYen) || Calc.PRESET_AMOUNTS[sel.value] || 385000;
              state.answers.customTuitionYen = amt;
              if (bulkTuitionInput) bulkTuitionInput.value = String(amt);
            }
            updateLivePreviewBadge();
          });
        })(selects[i]);
      }

      if (bulkTuitionInput) {
        bulkTuitionInput.addEventListener("input", function () {
          var v = Number(bulkTuitionInput.value);
          if (Number.isFinite(v) && v >= 50000) {
            state.answers.tuitionPreset = "custom";
            state.answers.customTuitionYen = Calc.sanitizeTuitionYen(v, 385000, config.benefitRules);
            var presetSel = document.getElementById("bulk-tuitionPreset");
            if (presetSel) presetSel.value = "custom";
            updateLivePreviewBadge();
          }
        });
      }
    }

    function renderModeDynamicSlot(result) {
      if (isDemo) {
        var dm = (config.modeConfig && config.modeConfig.demoFallbackNotice) || FALLBACK_CONFIG.modeConfig.demoFallbackNotice;
        var cleanJsonStr = JSON.stringify(sanitizeConfigForPreview(config), null, 2);
        var benefitsHtml = (dm.benefits || []).map(function (b) {
          return "<li>" + escapeHtml(b) + "</li>";
        }).join("");

        els.modeDynamicSlot.innerHTML =
          '<section class="demo-mode-box" data-testid="demo-mode-box" aria-label="B2B資格スクール・教育デモ案内">' +
          '<span class="demo-mode-badge">' + escapeHtml(dm.badge) + '</span>' +
          '<h3>' + escapeHtml(dm.headline) + '</h3>' +
          '<p>' + escapeHtml(dm.body) + '</p>' +
          '<ul class="demo-benefits">' + benefitsHtml + '</ul>' +
          '<div class="demo-actions-row">' +
          '<button type="button" class="btn demo-cta-disabled" disabled>' + escapeHtml(dm.ctaLabel) + '</button>' +
          '<button id="toggleConfigPreviewBtn" type="button" class="btn btn-secondary" aria-expanded="false">' + escapeHtml(dm.configPreviewTitle) + ' を開く</button>' +
          '</div>' +
          '<pre id="configPreviewPre" class="config-preview-pre hidden">' + escapeHtml(cleanJsonStr) + '</pre>' +
          '</section>';

        var toggleBtn = document.getElementById("toggleConfigPreviewBtn");
        var preEl = document.getElementById("configPreviewPre");
        if (toggleBtn && preEl) {
          toggleBtn.addEventListener("click", function () {
            var isHidden = preEl.classList.contains("hidden");
            if (isHidden) {
              preEl.classList.remove("hidden");
              toggleBtn.setAttribute("aria-expanded", "true");
              toggleBtn.textContent = dm.configPreviewTitle + " を閉じる";
            } else {
              preEl.classList.add("hidden");
              toggleBtn.setAttribute("aria-expanded", "false");
              toggleBtn.textContent = dm.configPreviewTitle + " を開く";
            }
          });
        }
        return;
      }

      var rt = result.routeInfo ? result.routeInfo.route : null;
      if (!rt || !rt.primary || !rt.primary.noteUrl) {
        els.modeDynamicSlot.innerHTML =
          '<section class="demo-mode-box" data-testid="offline-fallback-notice">' +
          '<h3>オフラインフォールバック動作中</h3>' +
          '<p>現在ローカル設定で試算結果を表示しています。公開Webページ上で開くと診断タイプ別の比較ガイドも併せて確認できます。</p>' +
          '</section>';
        return;
      }

      var secondaryHtml = (rt.secondary || []).map(function (item) {
        return (
          '<a class="cta-secondary-link" href="' + escapeHtml(item.noteUrl) + '" target="_blank" rel="noopener noreferrer">' +
          '<span>' + escapeHtml(item.ctaLabel) + '</span>' +
          '<span aria-hidden="true">↗</span>' +
          '</a>'
        );
      }).join("");

      var hints = config.commonUxHints || {};
      var tagHtml = hints.prTag ? '<span class="pr-tag">' + escapeHtml(hints.prTag) + '</span>' : "";
      els.modeDynamicSlot.innerHTML =
        '<section class="cta-route-box" data-testid="live-cta-box" data-route-id="' + escapeHtml(rt.routeId) + '" aria-label="診断タイプ別おすすめ比較ガイド">' +
        '<div class="cta-top-tags">' +
        '<span class="cta-route-kicker">' + escapeHtml(rt.primary.badge || "診断結果に合う比較ガイド") + '</span>' +
        tagHtml +
        '</div>' +
        '<h3>' + escapeHtml(rt.headline) + '</h3>' +
        '<p class="cta-route-summary">' + escapeHtml(rt.summary) + '</p>' +
        '<div class="cta-primary-card">' +
        '<p class="cta-article-title">' + escapeHtml(rt.primary.title) + '</p>' +
        '<a class="btn cta-primary-btn" data-testid="primary-cta-link" href="' + escapeHtml(rt.primary.noteUrl) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(rt.primary.ctaLabel) + '</a>' +
        '<p class="cta-micro">' + escapeHtml(rt.primary.microCopy || "") + '</p>' +
        '</div>' +
        (secondaryHtml ? '<div class="cta-secondary-list">' + secondaryHtml + '</div>' : "") +
        '<div class="ux-hints" data-testid="live-ux-hints">' +
        '<div>' + escapeHtml(hints.standardBrowserTip || "") + '</div>' +
        '<div>' + escapeHtml(hints.prDisclosure || "") + '</div>' +
        '</div>' +
        '</section>';
    }

    function runDiagnosis(shouldScroll) {
      var result = Calc.evaluate(state.answers, config);
      state.lastResult = result;
      var m = result.model;

      els.resultRouteBadge.textContent = result.profile.badge;
      els.resultHeading.textContent = result.profile.name;
      els.resultSummaryText.textContent = result.profile.tagline;
      els.heroRankVal.textContent = "RANK " + result.rank;
      els.heroScoreSub.textContent = "準備度スコア " + result.overallScore + " / 100";
      els.verdictCommentBanner.textContent = m.verdictComment;

      els.kpiBenefitRate.textContent = m.activeStage.ratePct + "%（" + Calc.formatYen(m.activeStage.benefitYen) + "）";
      els.kpiBenefitSub.textContent = m.isEligibleNow
        ? m.activeStage.title + (m.activeStage.capped ? " ※1年公的上限適用" : "")
        : "現時点は雇用保険要件未達（条件クリア後に最大80%対象）";

      els.kpiNetCost.textContent = Calc.formatYen(m.activeStage.netCostYen);
      els.kpiNetCostSub.textContent =
        "通常受講料 " + Calc.formatYen(m.tuitionYen) + " から " + Calc.formatYen(m.savingsVsFullYen) + " 軽減";

      els.kpiMax80Net.textContent = Calc.formatYen(m.maxStage.netCostYen);
      els.kpiMax80Sub.textContent =
        "最大80%給付 " + Calc.formatYen(m.maxStage.benefitYen) +
        (m.potentialExtraTo80Yen > 0 ? "（現在目安よりさらに -" + Calc.formatYen(m.potentialExtraTo80Yen) + "）" : "（最大軽減ライン到達）");

      els.stageCompareGrid.innerHTML = m.stages.map(function (st, idx) {
        var isAct = idx === m.activeStageIndex;
        return (
          '<div class="stage-card' + (isAct ? " active" : "") + '">' +
          '<div class="stage-card-top">' +
          '<span class="stage-rate num">' + escapeHtml(st.title) + '</span>' +
          (isAct ? '<span class="stage-you-badge">あなた</span>' : "") +
          '</div>' +
          '<div class="stage-net num">実質 ' + Calc.formatYen(st.netCostYen) + '</div>' +
          '<div class="stage-benefit num">給付概算：' + Calc.formatYen(st.benefitYen) + '</div>' +
          '<div class="stage-cond">' + escapeHtml(st.condition) + '</div>' +
          '</div>'
        );
      }).join("");

      els.conditionsList.innerHTML = [
        "受講料：" + result.labels.tuitionPreset,
        "雇用保険：" + result.labels.insuranceStatus,
        "資格・就職：" + result.labels.qualifyPlan,
        "賃金見込：" + result.labels.wageOutlook,
        "開始時期：" + result.labels.startTiming,
        "目的：" + result.labels.goalFocus
      ].map(function (c) {
        return '<span class="cond-chip">' + escapeHtml(c) + '</span>';
      }).join("");

      els.fitPositionsPills.innerHTML = (result.profile.fitPoints || []).map(function (pt) {
        return '<span class="fit-pos-pill">' + escapeHtml(pt) + '</span>';
      }).join("");
      els.strengthCommentText.textContent = result.profile.strengthComment;

      els.compareSvgHolder.innerHTML = buildStageCompareSvg(m);
      els.compareNote.textContent =
        "専門実践教育訓練給付金の1年区分公的上限（50%上限40万円・70%上限56万円・80%上限64万円）を反映した概算比較です。初期費用は一旦支払い→修了後還付となります。";

      els.radarSvgHolder.innerHTML = buildRadarSvg(result.axes);
      var minAxis = result.axes.slice().sort(function (a, b) { return a.score - b.score; })[0];
      els.radarNote.textContent =
        "最優先で点検すべき軸は「" + minAxis.label + "（" + minAxis.score + "点）」。事前手続期限や初期立替計画を押さえることで取りこぼしを防げます。";

      els.nextStepsList.innerHTML = result.nextSteps.map(function (st, idx) {
        var sid = "next-step-chk-" + idx;
        return (
          '<li class="step-check-item">' +
          '<input type="checkbox" id="' + sid + '">' +
          '<div class="step-check-body">' +
          '<div class="step-check-meta">' +
          '<span class="step-tag">' + escapeHtml(st.step) + '</span>' +
          '<span class="step-period">' + escapeHtml(st.period) + '</span>' +
          '</div>' +
          '<label for="' + sid + '">' + escapeHtml(st.title) + '</label>' +
          '<p>' + escapeHtml(st.detail) + '</p>' +
          '</div>' +
          '</li>'
        );
      }).join("");

      els.preChecklist.innerHTML = result.preChecklist.map(function (item, idx) {
        var cid = "prechk-" + idx;
        return (
          '<li class="checklist-item">' +
          '<input type="checkbox" id="' + cid + '">' +
          '<label for="' + cid + '">' + escapeHtml(item) + '</label>' +
          '</li>'
        );
      }).join("");

      els.prepMemoArea.value = result.prepMemo;
      els.copyStatus.textContent = "";

      var pngDataUrl = drawResultCardPng(result);
      if (pngDataUrl) {
        els.downloadPngBtn.setAttribute("href", pngDataUrl);
        els.canvasPreview.innerHTML =
          '<img src="' + pngDataUrl + '" alt="教育訓練給付金＆キャリコン実質負担30秒試算結果カード（1200×630 PNG）">';
      }

      renderModeDynamicSlot(result);
      if (!isDemo && window.SimTelemetry && typeof window.SimTelemetry.decorateLinks === "function") {
        window.SimTelemetry.decorateLinks(els.modeDynamicSlot);
      }

      els.resultSection.classList.remove("hidden");
      if (shouldScroll && typeof els.resultSection.scrollIntoView === "function") {
        els.resultSection.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }

    if (els.startBtn) {
      els.startBtn.addEventListener("click", function () {
        state.stepIndex = 0;
        switchInputMode("step");
        if (typeof els.wizardCard.scrollIntoView === "function") {
          els.wizardCard.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    }
    if (els.jumpBulkBtn) {
      els.jumpBulkBtn.addEventListener("click", function () {
        switchInputMode("bulk");
        if (typeof els.wizardCard.scrollIntoView === "function") {
          els.wizardCard.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    }
    if (els.tabStepMode) els.tabStepMode.addEventListener("click", function () { switchInputMode("step"); });
    if (els.tabBulkMode) els.tabBulkMode.addEventListener("click", function () { switchInputMode("bulk"); });
    if (els.backBtn) {
      els.backBtn.addEventListener("click", function () {
        if (state.stepIndex > 0) {
          state.stepIndex -= 1;
          renderStep();
        }
      });
    }
    if (els.nextBtn) {
      els.nextBtn.addEventListener("click", function () {
        if (state.stepIndex < config.questions.length - 1) {
          state.stepIndex += 1;
          renderStep();
        } else {
          runDiagnosis(true);
        }
      });
    }
    if (els.bulkCalcBtn) els.bulkCalcBtn.addEventListener("click", function () { runDiagnosis(true); });
    if (els.retryBtn) {
      els.retryBtn.addEventListener("click", function () {
        state.stepIndex = 0;
        switchInputMode("step");
        if (typeof els.wizardCard.scrollIntoView === "function") {
          els.wizardCard.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    }

    if (els.copyMemoBtn) {
      els.copyMemoBtn.addEventListener("click", function () {
        var text = els.prepMemoArea.value || "";
        var done = function () {
          els.copyStatus.textContent = "✓ 給付金試算＆事前手続メモをコピーしました";
        };
        if (navigator && navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
          navigator.clipboard.writeText(text).then(done, function () {
            els.prepMemoArea.select();
            done();
          });
        } else {
          els.prepMemoArea.select();
          try {
            if (typeof document.execCommand === "function") document.execCommand("copy");
          } catch (e) {}
          done();
        }
      });
    }

    renderStep();
    renderBulkForm();
    if (isDemo) {
      runDiagnosis(false);
    }

    window.__TOOL13_APP_API__ = {
      isDemo: isDemo,
      getState: function () { return state; },
      setAnswersAndRun: function (partial) {
        state.answers = Object.assign({}, state.answers, partial);
        renderBulkForm();
        runDiagnosis(false);
        return state.lastResult;
      }
    };
  }

  function bootstrap() {
    if (window.INLINE_CONFIG) {
      initApp(window.INLINE_CONFIG);
      return;
    }
    if (typeof fetch !== "function") {
      initApp(FALLBACK_CONFIG);
      return;
    }
    fetch("./config.json")
      .then(function (res) {
        if (!res.ok) throw new Error("config.json load failed: " + res.status);
        return res.json();
      })
      .then(function (cfg) {
        initApp(cfg);
      })
      .catch(function () {
        initApp(FALLBACK_CONFIG);
      });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootstrap);
  } else {
    bootstrap();
  }
})();
