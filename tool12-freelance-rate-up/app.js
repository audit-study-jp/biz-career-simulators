(function () {
  "use strict";

  var Calc = window.Tool12Calc;

  /**
   * file:// 直開きや config.json 取得不可時でも動作するクリーン内蔵フォールバック設定
   * ※外部URLを含めない構成。通常配信時は ./config.json で実在ガイドルートを読み込む
   */
  var FALLBACK_CONFIG = {
    schemaVersion: "1.0.0",
    meta: {
      toolId: "tool12-freelance-rate-up",
      version: "1.0.0",
      title: "IT・コンサル・PM フリーランス独立＆単価アップ30秒診断シミュレーター",
      shortTitle: "IT・コンサル・PM 独立＆単価アップ診断",
      tagline: "6問30秒で想定フリーランス月単価・稼働率90%実質手取り・ハイクラス転職手取り・損益分岐単価を比較します。",
      updatedAt: "2026-12-16"
    },
    defaults: {
      roleTrack: "strategy_dx_cons",
      experienceYears: "4_6y",
      currentStyle: "employee_first",
      currentIncome: "700_900",
      workPreference: "hybrid_compare",
      skillAsset: "upstream_design"
    },
    optionLabels: {
      roleTrack: {
        strategy_dx_cons: "DX・IT戦略・業務改革コンサルタント",
        pm_pmo: "PM・PMO・プロジェクト推進リーダー",
        backend_cloud_eng: "バックエンド・クラウド・アーキテクト・AIエンジニア",
        frontend_product: "フロントエンド・プロダクト開発・UI/UX",
        data_ai_bi: "データ基盤・BI・データサイエンス・生成AI活用",
        bizdev_saas: "スタートアップ事業開発・企画・SaaS導入推進"
      },
      experienceYears: {
        "2_3y": "2〜3年",
        "4_6y": "4〜6年",
        "7_10y": "7〜10年",
        "11y_plus": "11年以上"
      },
      currentStyle: {
        employee_first: "正社員（独立やハイクラス転職を検討中）",
        employee_side: "正社員＋副業稼働中",
        freelance_under80: "フリーランス稼働中（月単価〜80万円）",
        freelance_80plus: "フリーランス稼働中（月単価80万円〜）"
      },
      currentIncome: {
        "500_700": "500〜700万円",
        "700_900": "700〜900万円",
        "900_1200": "900〜1,200万円",
        "1200_1500": "1,200〜1,500万円",
        "1500_plus": "1,500万円以上"
      },
      workPreference: {
        high_rate_freelance: "高単価フリーランス独立・月単価アップ重視",
        dx_consul_startup: "DXコンサル／成長スタートアップ正社員で年収・裁量アップ",
        remote_flex: "フルリモート・週3〜4稼働など柔軟性重視",
        hybrid_compare: "フリーランス独立 vs ハイクラス転職を数字で冷静比較"
      },
      skillAsset: {
        upstream_design: "上流要件定義・アーキテクチャ設計・DX構想策定",
        pm_stakeholder: "部門横断PMO・ベンダーコントロール・役員折衝",
        hands_on_dev: "実装力・クラウド構築・AI/データパイプライン",
        biz_growth: "KPI改善・新規事業立ち上げ・収益インパクト創出"
      }
    },
    questions: [
      {
        id: "roleTrack",
        step: 1,
        title: "現在・直近のメイン専門領域はどれですか？",
        help: "専門領域ごとの高単価フリーランス相場とDX・ハイクラス正社員の年収テーブルを反映します。",
        options: [
          { value: "strategy_dx_cons", label: "DX・IT戦略・業務改革コンサルタント", desc: "構想策定・BPR・SAP/クラウド刷新・新規事業コンサルなど" },
          { value: "pm_pmo", label: "PM・PMO・プロジェクト推進リーダー", desc: "大規模刷新PMO・開発ディレクション・部門横断プロジェクト推進" },
          { value: "backend_cloud_eng", label: "バックエンド・クラウド・アーキテクト・AIエンジニア", desc: "Go/TypeScript/Python・AWS/GCP設計・生成AIシステム実装" },
          { value: "frontend_product", label: "フロントエンド・プロダクト開発・UI/UX", desc: "React/Next.js・PdM・デザインシステム・SaaSプロダクト開発" },
          { value: "data_ai_bi", label: "データ基盤・BI・データサイエンス・生成AI活用", desc: "BigQuery/Snowflake・機械学習・LLM業務実装・分析基盤" },
          { value: "bizdev_saas", label: "スタートアップ事業開発・企画・SaaS導入推進", desc: "エンタープライズ導入・BizDev・RevOps・事業グロース推進" }
        ]
      },
      {
        id: "experienceYears",
        step: 2,
        title: "専門領域での実務経験年数はどのくらいですか？",
        help: "単価レンジと即戦力評価の係数・案件継続耐性に反映します。",
        options: [
          { value: "2_3y", label: "2〜3年", desc: "実装・実務の独り立ち期。コンサル/スタートアップでの伸びしろ大" },
          { value: "4_6y", label: "4〜6年", desc: "即戦力リーダー・上流案件への単価ジャンプが起きやすい中心帯" },
          { value: "7_10y", label: "7〜10年", desc: "月100万円超のPM/アーキテクト案件・ハイクラス正社員の主力帯" },
          { value: "11y_plus", label: "11年以上", desc: "顧問・CxO補佐・大規模DX統括クラスとして高単価・好待遇比較" }
        ]
      },
      {
        id: "currentStyle",
        step: 3,
        title: "現在の働き方・ステータスを選択してください",
        help: "現在の手取り計算ベース（給与所得 vs 事業所得）と独立リスク耐性を調整します。",
        options: [
          { value: "employee_first", label: "正社員（独立やハイクラス転職を検討中）", desc: "現職の安定メリット込みで、独立 vs ハイクラス転職を客観比較" },
          { value: "employee_side", label: "正社員＋副業稼働中", desc: "すでに外部案件の相場観あり。本格独立か上位正社員かの分岐点" },
          { value: "freelance_under80", label: "フリーランス稼働中（月単価〜80万円）", desc: "商流見直し・上流シフトで月10〜25万円の単価アップ余地を試算" },
          { value: "freelance_80plus", label: "フリーランス稼働中（月単価80万円〜）", desc: "月100〜150万円帯への上振れ・正社員復帰条件との比較を整理" }
        ]
      },
      {
        id: "currentIncome",
        step: 4,
        title: "現在の額面年収（またはフリーランス年商）目安は？",
        help: "現在手取りを起点に、独立・ハイクラス転職それぞれの実質手取り差額を算出します。",
        options: [
          { value: "500_700", label: "500〜700万円", desc: "基準目安：約600万円から上振れ幅・損益分岐単価を試算" },
          { value: "700_900", label: "700〜900万円", desc: "基準目安：約800万円。独立かコンサル/スタートアップ転職かの分岐帯" },
          { value: "900_1200", label: "900〜1,200万円", desc: "基準目安：約1,050万円。月100万超単価やハイクラス正社員を比較" },
          { value: "1200_1500", label: "1,200〜1,500万円", desc: "基準目安：約1,350万円。高単価上流案件・管理職待遇と緻密比較" },
          { value: "1500_plus", label: "1,500万円以上", desc: "基準目安：約1,650万円。エグゼクティブ・独立顧問クラスで比較" }
        ]
      },
      {
        id: "workPreference",
        step: 5,
        title: "次のキャリアで最も重視したい働き方はどれですか？",
        help: "稼働率前提（90%フル相当 vs 週4柔軟80%）と優先ルートの出し分けに使います。",
        options: [
          { value: "high_rate_freelance", label: "高単価フリーランス独立・月単価アップ重視", desc: "直請け・上流案件で手取りキャッシュフローを最大化したい" },
          { value: "dx_consul_startup", label: "DXコンサル／成長スタートアップ正社員で年収・裁量アップ", desc: "正社員の信用・ストックオプション・大規模DX実績を取りたい" },
          { value: "remote_flex", label: "フルリモート・週3〜4稼働など柔軟性重視", desc: "稼働率80%前提でも手取りを維持できる高時給スタイルを狙いたい" },
          { value: "hybrid_compare", label: "フリーランス独立 vs ハイクラス転職を数字で冷静比較", desc: "どちらが得か決め打ちせず、税社保・安定性込みで判断したい" }
        ]
      },
      {
        id: "skillAsset",
        step: 6,
        title: "単価・年収交渉で最も強みとして語れる実績軸は？",
        help: "市場で単価プレミアムがつきやすい実績軸を評価し、交渉メモに反映します。",
        options: [
          { value: "upstream_design", label: "上流要件定義・アーキテクチャ設計・DX構想策定", desc: "課題の構造化から技術・業務設計まで一気通貫で描ける強み" },
          { value: "pm_stakeholder", label: "部門横断PMO・ベンダーコントロール・役員折衝", desc: "遅延リスクを抑え複雑な利害関係を収束させてきた推進実績" },
          { value: "hands_on_dev", label: "実装力・クラウド構築・AI/データパイプライン", desc: "自ら手を動かして本番稼働・性能改善まで完遂できる技術力" },
          { value: "biz_growth", label: "KPI改善・新規事業立ち上げ・収益インパクト創出", desc: "売上・粗利・工数削減など事業KPIへ直結させた成果実績" }
        ]
      }
    ],
    profiles: {
      R1_DX_CONSUL_GROOVEMENT: {
        badge: "ROUTE R1 ｜ DXコンサル×スタートアップ＆高単価独立 比較最適型",
        name: "DXコンサル・スタートアップ戦略キャリア比較型",
        tagline: "高単価フリーランス案件とDXコンサル／成長スタートアップ正社員の双方で高い評価がつく領域です。",
        fitPositions: ["DX・IT戦略コンサルタント", "成長スタートアップ 事業推進・DXリード", "上流DXフリーランス（月100万〜）", "大規模刷新プロジェクト推進"],
        strengthComment: "コンサル・スタートアップ・独立の3選択肢を同じ物差しで相場確認すると納得度の高い決断ができます。",
        nextSteps: [
          { step: "STEP 1", period: "今週中（30分）", title: "代表プロジェクト2件を定量成果で整理", detail: "経営課題→施策→金額・工数インパクトを3行で言語化します。" },
          { step: "STEP 2", period: "1〜2週間目", title: "DX正社員と独立手取りを並べて比較", detail: "損益分岐月単価を基準に年収・裁量・稼働負荷を整理します。" },
          { step: "STEP 3", period: "2〜4週間目", title: "DX・ハイクラス特化窓口で非公開レンジ確認", detail: "コンサルとスタートアップのリアルな評価テーブルを比較します。" }
        ]
      },
      R2_PM_UPSTREAM_RATEUP: {
        badge: "ROUTE R2 ｜ PM・PMO・上流推進 高単価最大化型",
        name: "PM・PMO上流シフト＆高単価最大化型",
        tagline: "エンド直・プライム直下の高単価案件でもコンサル・事業会社正社員でも引き合いが強いポジションです。",
        fitPositions: ["大規模DX PMOリード", "コンサル IT/業務PMO", "事業会社 開発PM", "スタートアップ BizOpsリード"],
        strengthComment: "予算規模・体制人数・リスク収束策を数値で語れると月単価・提示年収が大きく上振れします。",
        nextSteps: [
          { step: "STEP 1", period: "今週中（30分）", title: "担当案件の予算規模と体制人数を棚卸し", detail: "商流ポジションと責任範囲を明確に書き出します。" },
          { step: "STEP 2", period: "1〜2週間目", title: "商流チェックと正社員相場の同時比較", detail: "独立単価と正社員PMレンジを並べて交渉基準を作ります。" },
          { step: "STEP 3", period: "2〜4週間目", title: "初回相談で上流PM評価の現在地を確認", detail: "最高評価される業界・フェーズを客観検証します。" }
        ]
      },
      R3_TECH_ARCHITECT_FREELANCE: {
        badge: "ROUTE R3 ｜ IT・クラウド・AI技術軸 独立＆高単価比較型",
        name: "クラウド・AI・プロダクト技術 高単価＆キャリア拡張型",
        tagline: "実装力でフリーランス単価を伸ばす道と、技術リードとして成長企業・DXコンサルへ入る道の双方を比較できます。",
        fitPositions: ["クラウドアーキテクト", "生成AI・データ基盤エンジニア", "シニアソフトウェアエンジニア", "DXコンサル テックリード"],
        strengthComment: "技術選定の根拠とビジネス成果を添えることで作業者単価の天井を超えられます。",
        nextSteps: [
          { step: "STEP 1", period: "今週中（30分）", title: "技術スタック×ビジネス成果の対応表を作成", detail: "性能改善・コスト削減・開発速度向上を3件整理します。" },
          { step: "STEP 2", period: "1〜2週間目", title: "稼働率90%実質手取りと正社員条件を比較", detail: "正社員バッファ込みで損益分岐を確認します。" },
          { step: "STEP 3", period: "2〜4週間目", title: "DX・スタートアップ領域のハイクラス相場を確認", detail: "独立一本に絞る前に正社員・コンサル選択肢も並べて判断します。" }
        ]
      },
      R4_HYBRID_COMPARE_STRATEGY: {
        badge: "ROUTE R4 ｜ 独立 vs ハイクラス転職 冷静比較戦略型",
        name: "フリーランス独立 × ハイクラス転職 冷静比較型",
        tagline: "独立の手取りアップと正社員ハイクラスの信用・キャリア資産を同じ物差しで比べるフェーズです。",
        fitPositions: ["DX・事業開発（BizDev）", "スタートアップ 事業企画", "コンサル アソシエイト〜マネージャー", "週3〜5稼働 事業推進フリーランス"],
        strengthComment: "損益分岐月単価と正社員想定年収の2つの数字を基準にフラットに比較するのが確実です。",
        nextSteps: [
          { step: "STEP 1", period: "今週中（30分）", title: "3年後に欲しいキャリア資産を1行で言語化", detail: "キャッシュ・大規模実績・裁量の優先順位を決めます。" },
          { step: "STEP 2", period: "1〜2週間目", title: "正社員バッファ込み損益分岐単価を基準表化", detail: "稼働率90%・国保年金・経費込みで公平に比較します。" },
          { step: "STEP 3", period: "2〜4週間目", title: "専門比較ガイドで相談先を選定", detail: "今すぐ動かない前提も含めて現在地を確認します。" }
        ]
      }
    },
    modeConfig: {
      demoQueryParam: "mode",
      demoQueryValue: "demo",
      hideExternalCtaInDemoMode: true,
      demoFallbackNotice: {
        badge: "B2B 人材・フリーランス支援デモモード（外部誘導なし）",
        headline: "DX人材紹介・フリーランスエージェント向け 診断結果連動CTAスロット（導入サンプル）",
        body: "※デモモード表示中：本番導入時は、IT・コンサル・PMの診断結果タイプに合わせて貴社の案件紹介エントリー、ハイクラス面談予約、公式LINE、スカウト登録ページへ自動で導線を出し分けられます。",
        benefits: [
          "専門領域×経験年数×志向（独立 vs 正社員）で登録前にリードを自動セグメント化",
          "設問・単価係数・税社保モデル・誘導先は config.json で分離管理し、迅速なチューニングに対応",
          "外部CDN・DB不要の軽量静的HTML構成で既存採用LP・集客記事へそのまま設置可能"
        ],
        ctaLabel: "貴社の高単価案件相談・ハイクラス面談へ誘導（デモボタン）",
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
   * 純粋SVG ①：3キャリア概算手取り比較バー（現在 vs DXハイクラス転職 vs フリーランス独立）
   */
  function buildCompareSvg(model) {
    var w = 460;
    var h = 320;
    var left = 58;
    var right = 432;
    var top = 42;
    var bottom = 244;
    var chartH = bottom - top;

    var maxVal = Math.max(model.currentNetMan, model.permNet.netMan, model.freelanceNet.netMan, 600);
    var maxScale = Math.ceil((maxVal + 140) / 200) * 200;

    function yOf(val) {
      return +(bottom - (Math.max(0, val) / maxScale) * chartH).toFixed(1);
    }

    var svg = [];
    svg.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="3キャリア概算手取り比較バーチャート">');
    svg.push('<rect x="0" y="0" width="' + w + '" height="' + h + '" rx="12" fill="#ffffff"/>');

    for (var i = 0; i <= 4; i++) {
      var v = Math.round((maxScale / 4) * i);
      var gy = yOf(v);
      svg.push('<line x1="' + left + '" y1="' + gy + '" x2="' + right + '" y2="' + gy + '" stroke="#e2e8f0" stroke-width="1"/>');
      svg.push('<text x="' + (left - 8) + '" y="' + (gy + 4) + '" text-anchor="end" font-size="11" font-weight="700" fill="#64748b">' + v + '万</text>');
    }

    var bufLineY = yOf(model.currentNetMan + model.employeeBufferMan);
    svg.push('<line x1="' + left + '" y1="' + bufLineY + '" x2="' + right + '" y2="' + bufLineY + '" stroke="#0284c7" stroke-width="1.5" stroke-dasharray="5,4"/>');
    svg.push('<text x="' + (right - 4) + '" y="' + Math.max(18, bufLineY - 6) + '" text-anchor="end" font-size="10.2" font-weight="800" fill="#0369a1">正社員バッファ込目安 ' + (model.currentNetMan + model.employeeBufferMan) + '万円</text>');

    var pDiff = model.permDiffVsCurrent >= 0 ? "+" + model.permDiffVsCurrent + "万" : model.permDiffVsCurrent + "万";
    var fDiff = model.freelanceDiffVsCurrent >= 0 ? "+" + model.freelanceDiffVsCurrent + "万" : model.freelanceDiffVsCurrent + "万";
    var cols = [
      {
        cx: 124,
        title: "現在手取り目安",
        val: model.currentNetMan,
        color: "#475569",
        sub: "額面/年商 " + model.currentGrossMan + "万"
      },
      {
        cx: 246,
        title: "DX/スタートアップ正社員",
        val: model.permNet.netMan,
        color: "#4338ca",
        sub: "現在比 " + pDiff + "（額面" + model.permMid + "万）"
      },
      {
        cx: 368,
        title: "フリーランス独立",
        val: model.freelanceNet.netMan,
        color: "#0284c7",
        sub: "現在比 " + fDiff + "（月" + model.rateMid + "万）"
      }
    ];

    var barW = 64;
    cols.forEach(function (col) {
      var x = col.cx - barW / 2;
      var y = yOf(col.val);
      svg.push('<rect x="' + x + '" y="' + y + '" width="' + barW + '" height="' + (bottom - y).toFixed(1) + '" rx="8" fill="' + col.color + '"/>');
      svg.push('<text x="' + col.cx + '" y="' + Math.max(20, y - 8) + '" text-anchor="middle" font-size="12.5" font-weight="800" fill="' + col.color + '">' + col.val + '万円</text>');
      svg.push('<text x="' + col.cx + '" y="' + (bottom + 20) + '" text-anchor="middle" font-size="11" font-weight="800" fill="#0f172a">' + col.title + '</text>');
      svg.push('<text x="' + col.cx + '" y="' + (bottom + 36) + '" text-anchor="middle" font-size="10" font-weight="700" fill="' + col.color + '">' + col.sub + '</text>');
    });

    svg.push('<text x="' + left + '" y="306" font-size="10" fill="#64748b">※独立＝稼働' + Math.round((model.utilMonths / 12) * 100) + '%・経費15%・青色65万控除・国保年金差引後の年間概算手取り</text>');
    svg.push('</svg>');
    return svg.join("");
  }

  /**
   * 純粋SVG ②：5軸市場価値レーダーチャート
   */
  function buildRadarSvg(axes) {
    var w = 460;
    var h = 320;
    var cx = 230;
    var cy = 166;
    var maxR = 102;
    var n = axes.length;
    var angles = [];
    for (var i = 0; i < n; i++) {
      angles.push(-Math.PI / 2 + (i * 2 * Math.PI) / n);
    }

    function pt(angle, ratio) {
      var r = maxR * ratio;
      return {
        x: +(cx + r * Math.cos(angle)).toFixed(1),
        y: +(cy + r * Math.sin(angle)).toFixed(1)
      };
    }

    var svg = [];
    svg.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="5軸市場価値レーダーチャート">');
    svg.push('<rect x="0" y="0" width="' + w + '" height="' + h + '" rx="12" fill="#ffffff"/>');

    [0.2, 0.4, 0.6, 0.8, 1.0].forEach(function (ratio, idx) {
      var polyPts = angles.map(function (a) {
        var p = pt(a, ratio);
        return p.x + "," + p.y;
      }).join(" ");
      svg.push('<polygon points="' + polyPts + '" fill="' + (idx % 2 === 0 ? "#f8fafc" : "none") + '" stroke="#cbd5e1" stroke-width="' + (ratio === 1 ? "1.4" : "1") + '"/>');
    });

    angles.forEach(function (a) {
      var p = pt(a, 1);
      svg.push('<line x1="' + cx + '" y1="' + cy + '" x2="' + p.x + '" y2="' + p.y + '" stroke="#cbd5e1" stroke-width="1"/>');
    });

    var dataPts = axes.map(function (ax, idx) {
      var p = pt(angles[idx], ax.score / 100);
      return p.x + "," + p.y;
    }).join(" ");
    svg.push('<polygon points="' + dataPts + '" fill="rgba(67,56,202,0.22)" stroke="#4338ca" stroke-width="2.8"/>');

    axes.forEach(function (ax, idx) {
      var p = pt(angles[idx], ax.score / 100);
      svg.push('<circle cx="' + p.x + '" cy="' + p.y + '" r="4.5" fill="#0284c7" stroke="#ffffff" stroke-width="1.8"/>');

      var lp = pt(angles[idx], 1.24);
      var anchor = "middle";
      if (Math.cos(angles[idx]) > 0.25) anchor = "start";
      else if (Math.cos(angles[idx]) < -0.25) anchor = "end";
      var labelY = lp.y;
      if (idx === 0) labelY = lp.y - 6;
      if (idx === 2 || idx === 3) labelY = lp.y + 8;

      var labelX = lp.x;
      if (anchor === "start") labelX = Math.min(lp.x, w - 108);
      if (anchor === "end") labelX = Math.max(lp.x, 108);

      svg.push('<text x="' + labelX.toFixed(1) + '" y="' + labelY.toFixed(1) + '" text-anchor="' + anchor + '" font-size="11.5" font-weight="700" fill="#0f172a">' + escapeHtml(ax.label) + '</text>');
      svg.push('<text x="' + labelX.toFixed(1) + '" y="' + (labelY + 15).toFixed(1) + '" text-anchor="' + anchor + '" font-size="12" font-weight="800" fill="#4338ca">' + ax.score + '点</text>');
    });

    svg.push('</svg>');
    return svg.join("");
  }

  /**
   * 1200x630 Canvas PNG 結果カード生成
   */
  function drawResultCardPng(result) {
    var canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 630;
    var ctx = canvas.getContext("2d");
    if (!ctx) return "";

    var grad = ctx.createLinearGradient(0, 0, 1200, 630);
    grad.addColorStop(0, "#0f172a");
    grad.addColorStop(0.55, "#1e1b4b");
    grad.addColorStop(1, "#0c4a6e");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1200, 630);

    ctx.fillStyle = "#6366f1";
    ctx.fillRect(0, 0, 16, 630);

    ctx.fillStyle = "rgba(255,255,255,0.12)";
    ctx.fillRect(54, 42, 560, 38);
    ctx.fillStyle = "#e0e7ff";
    ctx.font = "bold 18px sans-serif";
    ctx.fillText("IT・コンサル・PM フリーランス独立＆単価アップ30秒診断", 70, 67);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 34px sans-serif";
    ctx.fillText(result.profile.name, 54, 132);

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "18px sans-serif";
    ctx.fillText(result.labels.experienceYears + " ／ " + result.labels.currentIncome + " ／ RANK " + result.rank + "（" + result.overallScore + "/100）", 54, 168);

    var m = result.model;
    var fDiff = m.freelanceDiffVsCurrent >= 0 ? "+" + m.freelanceDiffVsCurrent + "万" : m.freelanceDiffVsCurrent + "万";
    var cards = [
      {
        x: 54,
        label: "想定フリーランス月単価",
        val: m.rateMin + "〜" + m.rateMax + "万/月",
        sub: "中央値 " + m.rateMid + "万（損益分岐 " + m.breakEvenRateMan + "万）",
        accent: "#a5b4fc"
      },
      {
        x: 294,
        label: "独立実質手取り（稼働" + Math.round((m.utilMonths / 12) * 100) + "%）",
        val: "約" + m.freelanceNet.netMan + "万円/年",
        sub: "現在手取り比 " + fDiff + " / 年",
        accent: "#38bdf8"
      },
      {
        x: 534,
        label: "DX/スタートアップ正社員",
        val: m.permMin + "〜" + m.permMax + "万",
        sub: "概算手取り 約" + m.permNet.netMan + "万円/年",
        accent: "#cbd5e1"
      }
    ];

    cards.forEach(function (c) {
      ctx.fillStyle = "rgba(15,23,42,0.62)";
      ctx.fillRect(c.x, 200, 224, 134);
      ctx.strokeStyle = c.accent;
      ctx.lineWidth = 2;
      ctx.strokeRect(c.x, 200, 224, 134);
      ctx.fillStyle = "#cbd5e1";
      ctx.font = "bold 14px sans-serif";
      ctx.fillText(c.label, c.x + 14, 232);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 24px sans-serif";
      ctx.fillText(c.val, c.x + 14, 280);
      ctx.fillStyle = c.accent;
      ctx.font = "bold 13.5px sans-serif";
      ctx.fillText(c.sub, c.x + 14, 314);
    });

    ctx.fillStyle = "rgba(255,255,255,0.09)";
    ctx.fillRect(54, 356, 704, 208);
    ctx.fillStyle = "#a5b4fc";
    ctx.font = "bold 18px sans-serif";
    ctx.fillText("単価交渉・キャリア比較 優先3ステップ", 74, 390);
    result.nextSteps.forEach(function (st, idx) {
      var y = 430 + idx * 44;
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 17px sans-serif";
      var txt = st.step + "（" + st.period + "）" + st.title;
      ctx.fillText(txt.length > 36 ? txt.slice(0, 35) + "…" : txt, 74, y);
    });

    ctx.fillStyle = "rgba(15,23,42,0.62)";
    ctx.fillRect(786, 42, 360, 524);
    ctx.strokeStyle = "rgba(255,255,255,0.28)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(786, 42, 360, 524);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 20px sans-serif";
    ctx.fillText("5軸市場価値スコア", 812, 86);

    result.axes.forEach(function (ax, idx) {
      var y = 136 + idx * 78;
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "bold 16px sans-serif";
      ctx.fillText(ax.label, 812, y);
      ctx.fillStyle = "#a5b4fc";
      ctx.font = "bold 17px sans-serif";
      ctx.fillText(ax.score + " / 100", 1044, y);

      ctx.fillStyle = "rgba(255,255,255,0.16)";
      ctx.fillRect(812, y + 12, 308, 16);
      ctx.fillStyle = idx % 2 === 0 ? "#6366f1" : "#38bdf8";
      ctx.fillRect(812, y + 12, Math.round((308 * ax.score) / 100), 16);
    });

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "14px sans-serif";
    ctx.fillText("※2026年一般公開税社保基準・稼働相場モデルの概算試算です（単価・年収保証なし／ブラウザ完結）", 54, 602);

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
        badgeSlot.innerHTML = '<span class="badge-demo">B2B 人材・DXデモ（外部誘導なし）</span>';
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
      kpiRateRange: document.getElementById("kpiRateRange"),
      kpiRateSub: document.getElementById("kpiRateSub"),
      kpiFreelanceNet: document.getElementById("kpiFreelanceNet"),
      kpiFreelanceDiff: document.getElementById("kpiFreelanceDiff"),
      kpiPermRange: document.getElementById("kpiPermRange"),
      kpiPermNetSub: document.getElementById("kpiPermNetSub"),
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
      compareMemoArea: document.getElementById("compareMemoArea"),
      canvasPreview: document.getElementById("canvasPreview"),
      modeDynamicSlot: document.getElementById("modeDynamicSlot")
    };

    function updateLivePreviewBadge() {
      var preview = Calc.evaluate(state.answers, config);
      if (els.livePreviewBadge) {
        els.livePreviewBadge.textContent =
          "想定月単価目安：" + preview.model.rateMin + "〜" + preview.model.rateMax + "万円";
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
            state.answers[btn.getAttribute("data-qid")] = btn.getAttribute("data-value");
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

      if (state.stepIndex === 0) els.backBtn.classList.add("hidden");
      else els.backBtn.classList.remove("hidden");
      els.nextBtn.textContent = state.stepIndex === total - 1 ? "診断結果を見る →" : "次の質問へ →";
      updateLivePreviewBadge();
    }

    function renderBulkForm() {
      els.bulkFormGrid.innerHTML = config.questions.map(function (q) {
        var optsHtml = q.options.map(function (opt) {
          var sel = state.answers[q.id] === opt.value ? " selected" : "";
          return '<option value="' + escapeHtml(opt.value) + '"' + sel + '>' + escapeHtml(opt.label) + '</option>';
        }).join("");
        return (
          '<div class="bulk-field">' +
          '<label for="bulk-' + escapeHtml(q.id) + '">Q' + q.step + '. ' + escapeHtml(q.title) + '</label>' +
          '<select id="bulk-' + escapeHtml(q.id) + '" class="bulk-select" data-qid="' + escapeHtml(q.id) + '">' +
          optsHtml +
          '</select>' +
          '</div>'
        );
      }).join("");

      var selects = els.bulkFormGrid.querySelectorAll("select");
      for (var i = 0; i < selects.length; i++) {
        (function (sel) {
          sel.addEventListener("change", function () {
            state.answers[sel.getAttribute("data-qid")] = sel.value;
            updateLivePreviewBadge();
          });
        })(selects[i]);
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
          '<section class="demo-mode-box" data-testid="demo-mode-box" aria-label="B2B人材・DXデモ案内">' +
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
      if (!rt) {
        els.modeDynamicSlot.innerHTML =
          '<section class="demo-mode-box" data-testid="offline-fallback-notice">' +
          '<h3>オフラインフォールバック動作中</h3>' +
          '<p>現在ローカル設定で診断結果を表示しています。公開Webページ上で開くと診断タイプ別の比較ガイドも併せて確認できます。</p>' +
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
        '<a class="btn cta-primary-btn" href="' + escapeHtml(rt.primary.noteUrl) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(rt.primary.ctaLabel) + '</a>' +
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
      els.heroScoreSub.textContent = "総合スコア " + result.overallScore + " / 100";
      els.verdictCommentBanner.textContent = m.verdictComment;

      els.kpiRateRange.textContent = m.rateMin + "〜" + m.rateMax + "万円 / 月";
      els.kpiRateSub.textContent =
        "中央値 " + m.rateMid + "万円（稼働" + Math.round((m.utilMonths / 12) * 100) + "%年商 約" + m.freelanceNet.revenueMan.toLocaleString("ja-JP") + "万円）";

      var fSign = m.freelanceDiffVsCurrent >= 0 ? "+" : "";
      els.kpiFreelanceNet.textContent = "約" + m.freelanceNet.netMan.toLocaleString("ja-JP") + "万円 / 年";
      els.kpiFreelanceDiff.textContent =
        "現在手取り比 " + fSign + m.freelanceDiffVsCurrent + "万円（損益分岐：月" + m.breakEvenRateMan + "万円）";

      els.kpiPermRange.textContent = m.permMin + "〜" + m.permMax + "万円";
      els.kpiPermNetSub.textContent =
        "中央値 " + m.permMid + "万円（概算手取り 約" + m.permNet.netMan.toLocaleString("ja-JP") + "万円/年）";

      els.conditionsList.innerHTML = [
        "領域：" + result.labels.roleTrack,
        "経験：" + result.labels.experienceYears,
        "現在：" + result.labels.currentStyle,
        "水準：" + result.labels.currentIncome,
        "志向：" + result.labels.workPreference,
        "強み：" + result.labels.skillAsset
      ].map(function (c) {
        return '<span class="cond-chip">' + escapeHtml(c) + '</span>';
      }).join("");

      els.fitPositionsPills.innerHTML = (result.profile.fitPositions || []).map(function (pos) {
        return '<span class="fit-pos-pill">' + escapeHtml(pos) + '</span>';
      }).join("");
      els.strengthCommentText.textContent = result.profile.strengthComment;

      els.compareSvgHolder.innerHTML = buildCompareSvg(m);
      els.compareNote.textContent =
        "正社員バッファ（+12%相当 約" + m.employeeBufferMan + "万円）を加えた目安 " + (m.currentNetMan + m.employeeBufferMan) +
        "万円を点線で表示しています。見かけの単価ではなく税社保・経費控除後の手取りで比較しています。";

      els.radarSvgHolder.innerHTML = buildRadarSvg(result.axes);
      var topAxis = result.axes.slice().sort(function (a, b) { return b.score - a.score; })[0];
      els.radarNote.textContent =
        "最高スコア軸は「" + topAxis.label + "（" + topAxis.score + "点）」。単価交渉・初回面談の冒頭で前面に出すべき強みです。";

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

      els.compareMemoArea.value = result.compareMemo;
      els.copyStatus.textContent = "";

      var pngDataUrl = drawResultCardPng(result);
      if (pngDataUrl) {
        els.downloadPngBtn.setAttribute("href", pngDataUrl);
        els.canvasPreview.innerHTML =
          '<img src="' + pngDataUrl + '" alt="IT・コンサル・PM フリーランス独立＆単価アップ診断結果カード（1200×630 PNG）">';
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
        var text = els.compareMemoArea.value || "";
        var done = function () {
          els.copyStatus.textContent = "✓ キャリア比較メモをコピーしました";
        };
        if (navigator && navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
          navigator.clipboard.writeText(text).then(done, function () {
            els.compareMemoArea.select();
            done();
          });
        } else {
          els.compareMemoArea.select();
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

    window.__TOOL12_APP_API__ = {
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
