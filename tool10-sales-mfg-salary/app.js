(function () {
  "use strict";

  var Calc = window.Tool10Calc;

  /**
   * file:// 直開きや config.json 取得不可時でも完全動作する内蔵フォールバック設定
   * ※外部URLを含めないクリーン構造とし、通常配信時は ./config.json でガイドルートを読み込む
   */
  var FALLBACK_CONFIG = {
    schemaVersion: "1.0.0",
    meta: {
      toolId: "tool10-sales-mfg-salary",
      version: "1.0.0",
      title: "営業職・メーカー技術職 市場価値＆年収アップ30秒診断シミュレーター",
      shortTitle: "営業・メーカー技術 市場価値＆年収30秒診断",
      tagline: "製造業・メーカー技術職と法人/個人営業職に特化。6問30秒・登録不要で市場価値レンジ・2026年基準手取り差額・5軸レーダー・職務経歴アピールメモを即時算出します。",
      updatedAt: "2026-12-16"
    },
    defaults: {
      roleTrack: "mfg_rd_design",
      experienceYears: "3_5y",
      ageBand: "30s",
      targetArea: "kanto",
      currentSalary: "500_650",
      priorityAxis: "salary_up"
    },
    optionLabels: {
      roleTrack: {
        mfg_rd_design: "機械・電気電子・組込・設計開発（製造メーカー技術）",
        mfg_prod_qa_chem: "生産技術・品質管理・設備保全・化学/素材エンジニア",
        tech_sales_hybrid: "技術営業・セールスエンジニア・プリセールス",
        b2b_sales: "法人営業（SaaS・IT・メーカー・無形/有形ソリューション）",
        b2c_retail_sales: "個人営業・店舗/エリア・不動産・金融・インサイドセールス",
        planning_biz_other: "事業企画・マーケ・コンサル・管理部門・その他専門職"
      },
      experienceYears: {
        "1_2y": "1〜2年",
        "3_5y": "3〜5年",
        "6_10y": "6〜10年",
        "11y_plus": "11年以上"
      },
      ageBand: {
        "20s": "20代",
        "30s": "30代",
        "40_44": "40〜44歳",
        "45_plus": "45歳以上"
      },
      targetArea: {
        kanto: "首都圏（東京・神奈川・埼玉・千葉）",
        tokai: "東海・中部（愛知・静岡・三重・岐阜）",
        kansai: "関西圏（大阪・京都・兵庫）",
        nationwide: "全国主要都市・地方中核・リモート併用"
      },
      currentSalary: {
        under_400: "〜400万円未満",
        "400_500": "400〜500万円",
        "500_650": "500〜650万円",
        "650_800": "650〜800万円",
        "800_1000": "800〜1,000万円",
        "1000_plus": "1,000万円以上"
      },
      priorityAxis: {
        salary_up: "年収・インセンティブ向上",
        growth_industry: "成長領域・半導体/DX/FA/GX・大手メーカー",
        consulting_mgmt: "コンサル・事業企画・マネジメント昇格",
        balance_stability: "残業抑制・休日数・福利厚生安定"
      }
    },
    questions: [
      {
        id: "roleTrack",
        step: 1,
        title: "現在・直近のメイン職種トラックはどれですか？",
        help: "最も実務比重が高い職種区分を選ぶと、市場価値レンジと定量アピール項目が最適化されます。",
        options: [
          { value: "mfg_rd_design", label: "機械・電気電子・組込・設計開発（製造メーカー技術）", desc: "機構設計・回路設計・制御/組込・研究開発・CAE解析など" },
          { value: "mfg_prod_qa_chem", label: "生産技術・品質管理・設備保全・化学/素材エンジニア", desc: "ライン立ち上げ・歩留まり改善・品質保証・プラント/化学プロセス" },
          { value: "tech_sales_hybrid", label: "技術営業・セールスエンジニア・プリセールス", desc: "技術仕様の提案・顧客要件定義・製品導入支援と営業折衝の両立" },
          { value: "b2b_sales", label: "法人営業（SaaS・IT・メーカー・無形/有形ソリューション）", desc: "B2B新規開拓・アカウント深耕・エンタープライズ提案営業" },
          { value: "b2c_retail_sales", label: "個人営業・店舗/エリア・不動産・金融・インサイドセールス", desc: "個人向け高単価提案・エリア統括・インサイド/反響営業" },
          { value: "planning_biz_other", label: "事業企画・マーケ・コンサル・管理部門・その他専門職", desc: "営業企画・経営企画・DX推進・コンサル・管理部門など" }
        ]
      },
      {
        id: "experienceYears",
        step: 2,
        title: "現職・関連領域での実務経験年数はどのくらいですか？",
        help: "担当工程の独り立ち期間や再現実績の積み上げ度合いを反映します。",
        options: [
          { value: "1_2y", label: "1〜2年", desc: "基礎実務の習得・ポテンシャル評価も効く若手フェーズ" },
          { value: "3_5y", label: "3〜5年", desc: "即戦力としての評価と伸びしろの両方が最も高く評価される層" },
          { value: "6_10y", label: "6〜10年", desc: "中核プレイヤー・プロジェクト主導・リーダー候補として好条件帯" },
          { value: "11y_plus", label: "11年以上", desc: "高度な専門知見・標準化・マネジメント経験でハイクラス比較" }
        ]
      },
      {
        id: "ageBand",
        step: 3,
        title: "現在の年齢帯を選択してください",
        help: "年齢帯ごとの採用市場ニーズとキャリア拡張パターンの整理に使います。",
        options: [
          { value: "20s", label: "20代", desc: "成長業界へのシフト・ポテンシャル上乗せが効きやすい時期" },
          { value: "30s", label: "30代", desc: "即戦力実績×専門性で年収レンジが大きく跳ねやすい中心帯" },
          { value: "40_44", label: "40〜44歳", desc: "専門技術・大型顧客担当・組織推進力でポジション選定が重要" },
          { value: "45_plus", label: "45歳以上", desc: "現職条件との緻密な比較と希少スキル直結ポジションの選定" }
        ]
      },
      {
        id: "targetArea",
        step: 4,
        title: "希望する勤務エリアはどこですか？",
        help: "首都圏・東海ものづくり集積地・関西圏・全国中核エリアの求人水準を反映します。",
        options: [
          { value: "kanto", label: "首都圏（東京・神奈川・埼玉・千葉）", desc: "本社企画・SaaS/IT営業・研究開発拠点が集中する最大市場" },
          { value: "tokai", label: "東海・中部（愛知・静岡・三重・岐阜）", desc: "自動車・半導体・FA・工作機械など大手製造業の中核エリア" },
          { value: "kansai", label: "関西圏（大阪・京都・兵庫）", desc: "電子部品・素材・化学・メーカー本社と関西コンサル案件が豊富" },
          { value: "nationwide", label: "全国主要都市・地方中核・リモート併用", desc: "福岡・札幌・東北・九州半導体拠点やハイブリッド勤務を含む広域" }
        ]
      },
      {
        id: "currentSalary",
        step: 5,
        title: "現在の額面年収帯（税込・賞与込み）はどのくらいですか？",
        help: "市場価値中央値との差額および2026年基準の概算手取り差額を算出します。",
        options: [
          { value: "under_400", label: "〜400万円未満", desc: "基準目安：約360万円で現在手取りと伸びしろを算出" },
          { value: "400_500", label: "400〜500万円", desc: "基準目安：約450万円で現在手取りと伸びしろを算出" },
          { value: "500_650", label: "500〜650万円", desc: "基準目安：約575万円で現在手取りと伸びしろを算出" },
          { value: "650_800", label: "650〜800万円", desc: "基準目安：約725万円で現在手取りと伸びしろを算出" },
          { value: "800_1000", label: "800〜1,000万円", desc: "基準目安：約900万円でハイクラス比較＆現職交渉観点を算出" },
          { value: "1000_plus", label: "1,000万円以上", desc: "基準目安：約1,100万円で上位維持・拡張ポジションを整理" }
        ]
      },
      {
        id: "priorityAxis",
        step: 6,
        title: "次のキャリアで最も重視したい軸はどれですか？",
        help: "優先軸に合わせて3年後ポテンシャル幅と準備ステップの優先順位を調整します。",
        options: [
          { value: "salary_up", label: "年収・インセンティブ向上", desc: "ベース年収の引き上げや成果連動の報酬水準を最優先" },
          { value: "growth_industry", label: "成長領域・半導体/DX/FA/GX・大手メーカー", desc: "構造的に伸びる産業・グローバル大手や高利益率企業へのシフト" },
          { value: "consulting_mgmt", label: "コンサル・事業企画・マネジメント昇格", desc: "上流の課題解決・事業推進・組織マネジメントへのキャリア拡張" },
          { value: "balance_stability", label: "残業抑制・休日数・福利厚生安定", desc: "年間休日・労働時間・転勤有無など持続的な働きやすさを重視" }
        ]
      }
    ],
    profiles: {
      R1_MAKER_TECH_PRIORITY: {
        badge: "ROUTE R1 ｜ 製造・メーカー技術 専門評価最大化タイプ",
        name: "製造・メーカー技術スペシャリスト成長型",
        tagline: "設計開発・生産技術・品質管理・設備保全・化学素材の現場経験は、メーカー技術特化の評価軸で年収レンジが大きく伸びやすい領域です。",
        fitPositions: ["機構・回路・組込設計", "生産技術・量産立ち上げ", "品質保証・材料評価", "設備自動化エンジニア"],
        strengthComment: "担当製品・工程・歩留まりやコスト改善の定量実績を1枚に整理すると、専門評価レンジの上位提示を引き出しやすくなります。",
        nextSteps: [
          { step: "STEP 1", period: "今週中（30分）", title: "担当工程と技術スタックを棚卸し", detail: "担当製品・フェーズと使用CAD・解析・規格を箇条書きにします。" },
          { step: "STEP 2", period: "1〜2週間目", title: "歩留まり・工数・原価の定量成果を数値化", detail: "現場貢献を割合・金額・時間で3件書き出します。" },
          { step: "STEP 3", period: "2〜4週間目", title: "メーカー技術特化の相場比較と条件整理", detail: "基本給・賞与・残業見込み・勤務地を並べ客観比較します。" }
        ]
      },
      R2_SALES_UPGRADE_PRIORITY: {
        badge: "ROUTE R2 ｜ 営業実績×成長業界 年収レンジ引き上げタイプ",
        name: "営業キャリア・成長市場シフト型",
        tagline: "営業実績を利益率の高い成長領域へ翻訳することで年収レンジを一段引き上げやすいタイプです。",
        fitPositions: ["法人ソリューション営業", "成長SaaS・IT営業", "大手メーカー法人営業", "営業企画・マネージャー候補"],
        strengthComment: "商材単価・達成率の継続性・再現した営業プロセスを構造化すると好待遇企業で高く評価されます。",
        nextSteps: [
          { step: "STEP 1", period: "今週中（30分）", title: "直近3期の営業実績を指標分解", detail: "予算達成率・受注単価・新規/既存比率を一覧化します。" },
          { step: "STEP 2", period: "1〜2週間目", title: "高利益率セクターの報酬設計を比較", detail: "固定給と歩合比率の最適バランスを決めます。" },
          { step: "STEP 3", period: "2〜4週間目", title: "再現性エピソードを面接用に3本整備", detail: "受注率改善の実例を「課題→仮説→実行→結果」で言語化します。" }
        ]
      },
      R3_TECH_SALES_HYBRID: {
        badge: "ROUTE R3 ｜ 技術理解×顧客折衝 希少ハイブリッドタイプ",
        name: "技術営業・プリセールス希少ハイブリッド型",
        tagline: "技術仕様の理解と顧客折衝の両方を担える希少人材として、技術軸・営業軸双方から好条件を比較できます。",
        fitPositions: ["FA・半導体 セールスエンジニア", "B2B DX プリセールス", "大手メーカー技術営業", "事業開発（BizDev）"],
        strengthComment: "顧客要件の技術翻訳力と開発・製造側との折衝完遂実績を両面で示すのが鍵です。",
        nextSteps: [
          { step: "STEP 1", period: "今週中（30分）", title: "技術比重と営業比重の希望バランスを仮決め", detail: "技術提案寄りかアカウント主導寄りかの比率を決めます。" },
          { step: "STEP 2", period: "1〜2週間目", title: "技術提案が受注・粗利につながった案件を抽出", detail: "代表案件2〜3件の金額規模と役割を明記します。" },
          { step: "STEP 3", period: "2〜4週間目", title: "ハイブリッド軸と単軸求人の条件を横断比較", detail: "最も評価が高い評価テーブルを比較します。" }
        ]
      },
      R4_KANSAI_CONSULTING: {
        badge: "ROUTE R4 ｜ 関西圏×コンサル・事業企画 上流拡張タイプ",
        name: "関西コンサル・DX事業企画ステップアップ型",
        tagline: "関西圏を拠点に、実務経験を活かしてコンサル・DX企画・マネジメント上流へ広げやすいタイプです。",
        fitPositions: ["関西拠点 DX・業務改革コンサル", "大手メーカー本社 事業企画", "課題解決PM", "経営企画リーダー"],
        strengthComment: "現場実態に基づく課題構造化の実績を前面に出すことで関西の上流案件で高評価につながります。",
        nextSteps: [
          { step: "STEP 1", period: "今週中（30分）", title: "課題解決プロジェクトをSTAR形式で整理", detail: "背景・課題・施策・定量効果の4段で言語化します。" },
          { step: "STEP 2", period: "1〜2週間目", title: "関西拠点の勤務形態・出張頻度を確認", detail: "ハイブリッド勤務可否や常駐比率の条件を整理します。" },
          { step: "STEP 3", period: "2〜4週間目", title: "関西特化ポジションと現職条件を数字比較", detail: "評価テーブルと稼働負荷を比較します。" }
        ]
      },
      R5_HIGHCLASS_6DOMAINS: {
        badge: "ROUTE R5 ｜ 20〜30代 隣接6領域横断ハイクラス比較タイプ",
        name: "隣接ハイクラス領域・横断ポテンシャル型",
        tagline: "20〜30代の機動力で複数領域の年収上限を同じ物差しで比較できるタイプです。",
        fitPositions: ["事業企画・経営企画", "DX推進・BizDev", "マーケティング・RevOps", "コンサルティング"],
        strengthComment: "複数領域を横断比較することでポータブルスキルが最高評価される市場を見極めやすくなります。",
        nextSteps: [
          { step: "STEP 1", period: "今週中（30分）", title: "業界を超えて通用するスキルを3つ抽出", detail: "KPI設計・推進力・数値分析などの強みを整理します。" },
          { step: "STEP 2", period: "1〜2週間目", title: "現行業界と隣接領域の年収テーブルを並べる", detail: "初年度・3年後の期待レンジを2軸比較します。" },
          { step: "STEP 3", period: "2〜4週間目", title: "初回相談で現在地確認の3質問を準備", detail: "強みが最も活きる領域と不足要件を検証します。" }
        ]
      },
      R6_COMPARE_INVENTORY_FALLBACK: {
        badge: "ROUTE R6 ｜ 現職比較・市場価値棚卸し優先タイプ",
        name: "現職条件比較・戦略的棚卸し優先型",
        tagline: "現在の実質待遇と外部評価を数字で並べて、動くか残るかを冷静に見極めるフェーズです。",
        fitPositions: ["現職交渉＋相場ベンチマーク", "事業推進・部門マネジメント", "業務改善リーダー", "条件厳選ハイクラス枠"],
        strengthComment: "実質時給・福利厚生・3年後のキャリア資産を含めたトータル比較が判断の精度を高めます。",
        nextSteps: [
          { step: "STEP 1", period: "今週中（30分）", title: "現職の実質条件を4項目で数値化", detail: "額面/手取り・残業・福利厚生・昇給見込みを整理します。" },
          { step: "STEP 2", period: "1〜2週間目", title: "外部市場で評価される代表実績を3件厳選", detail: "意思決定規模・改善額・組織規模を簡潔にまとめます。" },
          { step: "STEP 3", period: "2〜4週間目", title: "現職維持案と転職案を定量比較", detail: "3年後の持続性を含めて最適解を判断します。" }
        ]
      }
    },
    modeConfig: {
      demoQueryParam: "mode",
      demoQueryValue: "demo",
      hideExternalCtaInDemoMode: true,
      demoFallbackNotice: {
        badge: "B2B 採用・人材紹介デモモード（外部誘導なし）",
        headline: "採用企業・人材紹介会社向け 診断結果連動CTAスロット（導入サンプル）",
        body: "※デモモード表示中：本番導入時は、営業職・メーカー技術職の診断結果タイプに合わせて貴社の採用エントリーフォーム、カジュアル面談予約、公式LINE、サービス案内ページへ自動で誘導を出し分けられます。",
        benefits: [
          "職種トラック×経験年数×希望エリアでリード属性を自動分類し、面談予約率を向上",
          "設問・年収係数・表示文言・誘導先は config.json で分離管理し、エンジニア不要で更新可能",
          "外部CDN・DB不要の軽量静的HTML構成で、既存採用サイトやLPへそのまま設置・オフライン商談実演に対応"
        ],
        ctaLabel: "貴社のカジュアル面談・採用エントリーへ誘導（デモボタン）",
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
   * 純粋SVG ①：現在年収 vs 想定市場価値レンジ＆3年後ポテンシャル比較バー
   */
  function buildRangeSvg(salary) {
    var w = 460;
    var h = 320;
    var left = 58;
    var right = 432;
    var top = 42;
    var bottom = 248;
    var chartH = bottom - top;

    var maxVal = Math.max(salary.currentGrossMan, salary.marketMax, salary.threeYearMax);
    var maxScale = Math.max(800, Math.ceil((maxVal + 120) / 200) * 200);

    function yOf(val) {
      return +(bottom - (val / maxScale) * chartH).toFixed(1);
    }

    var svg = [];
    svg.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="現在年収と想定市場価値レンジおよび3年後ポテンシャル比較バー">');
    svg.push('<rect x="0" y="0" width="' + w + '" height="' + h + '" rx="12" fill="#ffffff"/>');

    for (var i = 0; i <= 4; i++) {
      var v = Math.round((maxScale / 4) * i);
      var gy = yOf(v);
      svg.push('<line x1="' + left + '" y1="' + gy + '" x2="' + right + '" y2="' + gy + '" stroke="#e2e8f0" stroke-width="1"/>');
      svg.push('<text x="' + (left - 8) + '" y="' + (gy + 4) + '" text-anchor="end" font-size="11" font-weight="700" fill="#64748b">' + v + '万</text>');
    }

    var curY = yOf(salary.currentGrossMan);
    svg.push('<line x1="' + left + '" y1="' + curY + '" x2="' + right + '" y2="' + curY + '" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="5,4"/>');

    var diffLabel = salary.diffMid >= 0 ? "+" + salary.diffMid + "万円" : salary.diffMid + "万円";
    var cols = [
      {
        cx: 124,
        title: "現在年収目安",
        min: salary.currentGrossMan,
        mid: salary.currentGrossMan,
        max: salary.currentGrossMan,
        color: "#475569",
        bandFill: "#cbd5e1",
        sub: "手取り約" + salary.currentTakeHome.netMan + "万",
        single: true
      },
      {
        cx: 246,
        title: "想定市場価値レンジ",
        min: salary.marketMin,
        mid: salary.marketMid,
        max: salary.marketMax,
        color: "#c2410c",
        bandFill: "rgba(194,65,12,0.22)",
        sub: "中央値 " + salary.marketMid + "万 (" + diffLabel + ")",
        single: false
      },
      {
        cx: 368,
        title: "3年後ポテンシャル",
        min: salary.threeYearMin,
        mid: salary.threeYearMid,
        max: salary.threeYearMax,
        color: "#1d4ed8",
        bandFill: "rgba(29,78,216,0.20)",
        sub: "中央値 " + salary.threeYearMid + "万円",
        single: false
      }
    ];

    var barW = 58;
    cols.forEach(function (col) {
      var x = col.cx - barW / 2;
      if (col.single) {
        var yMid = yOf(col.mid);
        svg.push('<rect x="' + x + '" y="' + yMid + '" width="' + barW + '" height="' + (bottom - yMid).toFixed(1) + '" rx="8" fill="' + col.color + '"/>');
        svg.push('<text x="' + col.cx + '" y="' + Math.max(20, yMid - 8) + '" text-anchor="middle" font-size="12.5" font-weight="800" fill="#1e293b">' + col.mid + '万円</text>');
      } else {
        var yMin = yOf(col.min);
        var yMax = yOf(col.max);
        var yM = yOf(col.mid);
        svg.push('<rect x="' + x + '" y="' + yMin + '" width="' + barW + '" height="' + (bottom - yMin).toFixed(1) + '" rx="6" fill="' + col.color + '" opacity="0.88"/>');
        svg.push('<rect x="' + (x - 4) + '" y="' + yMax + '" width="' + (barW + 8) + '" height="' + Math.max(10, yMin - yMax).toFixed(1) + '" rx="8" fill="' + col.bandFill + '" stroke="' + col.color + '" stroke-width="2"/>');
        svg.push('<line x1="' + (x - 4) + '" y1="' + yM + '" x2="' + (x + barW + 4) + '" y2="' + yM + '" stroke="' + col.color + '" stroke-width="2.5"/>');
        svg.push('<circle cx="' + col.cx + '" cy="' + yM + '" r="4.5" fill="#ffffff" stroke="' + col.color + '" stroke-width="2.5"/>');
        svg.push('<text x="' + col.cx + '" y="' + Math.max(18, yMax - 9) + '" text-anchor="middle" font-size="11.5" font-weight="800" fill="' + col.color + '">' + col.min + '〜' + col.max + '万</text>');
      }
      svg.push('<text x="' + col.cx + '" y="' + (bottom + 20) + '" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0f172a">' + col.title + '</text>');
      svg.push('<text x="' + col.cx + '" y="' + (bottom + 36) + '" text-anchor="middle" font-size="10.5" font-weight="700" fill="' + col.color + '">' + col.sub + '</text>');
    });

    var p0 = cols[0].cx + "," + yOf(cols[0].mid);
    var p1 = cols[1].cx + "," + yOf(cols[1].mid);
    var p2 = cols[2].cx + "," + yOf(cols[2].mid);
    svg.push('<polyline points="' + p0 + ' ' + p1 + ' ' + p2 + '" fill="none" stroke="#b45309" stroke-width="2.2" stroke-dasharray="4,3"/>');
    svg.push('<text x="' + left + '" y="308" font-size="10.5" fill="#64748b">※帯グラフ＝下限〜上限レンジ／白丸点線＝中央値推移（単位：万円・額面）</text>');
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
    svg.push('<polygon points="' + dataPts + '" fill="rgba(194,65,12,0.22)" stroke="#c2410c" stroke-width="2.8"/>');

    axes.forEach(function (ax, idx) {
      var p = pt(angles[idx], ax.score / 100);
      svg.push('<circle cx="' + p.x + '" cy="' + p.y + '" r="4.5" fill="#1d4ed8" stroke="#ffffff" stroke-width="1.8"/>');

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
      svg.push('<text x="' + labelX.toFixed(1) + '" y="' + (labelY + 15).toFixed(1) + '" text-anchor="' + anchor + '" font-size="12" font-weight="800" fill="#c2410c">' + ax.score + '点</text>');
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
    grad.addColorStop(0.58, "#1e293b");
    grad.addColorStop(1, "#431407");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1200, 630);

    ctx.fillStyle = "#c2410c";
    ctx.fillRect(0, 0, 16, 630);

    ctx.fillStyle = "rgba(255,255,255,0.12)";
    ctx.fillRect(54, 42, 520, 38);
    ctx.fillStyle = "#ffedd5";
    ctx.font = "bold 18px sans-serif";
    ctx.fillText("営業職・メーカー技術職 市場価値＆年収アップ30秒診断", 70, 67);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 36px sans-serif";
    ctx.fillText(result.profile.name, 54, 132);

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "19px sans-serif";
    ctx.fillText(result.labels.experienceYears + " ／ " + result.labels.ageBand + " ／ " + result.labels.targetArea + " ／ RANK " + result.rank + "（" + result.overallScore + "/100）", 54, 170);

    var diffStr = result.salary.diffMid >= 0 ? "+" + result.salary.diffMid + "万" : result.salary.diffMid + "万";
    var netDiffStr = result.salary.takeHomeDiffMan >= 0 ? "+" + result.salary.takeHomeDiffMan + "万" : result.salary.takeHomeDiffMan + "万";
    var cards = [
      {
        x: 54,
        label: "想定市場価値レンジ",
        val: result.salary.marketMin + "〜" + result.salary.marketMax + "万",
        sub: "中央値 " + result.salary.marketMid + "万（現在比 " + diffStr + "）",
        accent: "#fb923c"
      },
      {
        x: 294,
        label: "2026年 概算手取り差額",
        val: netDiffStr + " / 年",
        sub: "約" + result.salary.currentTakeHome.netMan + "万 → 約" + result.salary.marketTakeHome.netMan + "万",
        accent: "#60a5fa"
      },
      {
        x: 534,
        label: "3年後ポテンシャル",
        val: result.salary.threeYearMin + "〜" + result.salary.threeYearMax + "万",
        sub: "中央値 " + result.salary.threeYearMid + "万円目安",
        accent: "#cbd5e1"
      }
    ];

    cards.forEach(function (c) {
      ctx.fillStyle = "rgba(15,23,42,0.62)";
      ctx.fillRect(c.x, 202, 224, 134);
      ctx.strokeStyle = c.accent;
      ctx.lineWidth = 2;
      ctx.strokeRect(c.x, 202, 224, 134);
      ctx.fillStyle = "#cbd5e1";
      ctx.font = "bold 15px sans-serif";
      ctx.fillText(c.label, c.x + 14, 234);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 25px sans-serif";
      ctx.fillText(c.val, c.x + 14, 282);
      ctx.fillStyle = c.accent;
      ctx.font = "bold 14px sans-serif";
      ctx.fillText(c.sub, c.x + 14, 316);
    });

    ctx.fillStyle = "rgba(255,255,255,0.09)";
    ctx.fillRect(54, 358, 704, 208);
    ctx.fillStyle = "#fdba74";
    ctx.font = "bold 18px sans-serif";
    ctx.fillText("優先準備3ステップ", 74, 392);
    result.nextSteps.forEach(function (st, idx) {
      var y = 432 + idx * 44;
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
      ctx.fillStyle = "#fdba74";
      ctx.font = "bold 17px sans-serif";
      ctx.fillText(ax.score + " / 100", 1044, y);

      ctx.fillStyle = "rgba(255,255,255,0.16)";
      ctx.fillRect(812, y + 12, 308, 16);
      ctx.fillStyle = idx % 2 === 0 ? "#c2410c" : "#2563eb";
      ctx.fillRect(812, y + 12, Math.round((308 * ax.score) / 100), 16);
    });

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "14px sans-serif";
    ctx.fillText("※一般公開基準・市場傾向に基づく概算シミュレーションです（採用・年収保証なし／ブラウザ完結）", 54, 602);

    return canvas.toDataURL("image/png");
  }

  function initApp(config) {
    var isDemo = detectDemoMode();

    // 初期化冒頭：デモモード時は LIVE-ONLY DOM（パンくず・他ツール回遊）を即座に物理除去
    if (isDemo) {
      var liveEls = document.querySelectorAll('[data-live-only="true"], .live-only, .breadcrumb, .cross-tool-section');
      for (var i = 0; i < liveEls.length; i++) {
        liveEls[i].remove();
      }
      var badgeSlot = document.getElementById("headerBadgeSlot");
      if (badgeSlot) {
        badgeSlot.innerHTML = '<span class="badge-demo">B2B 採用・人材紹介デモ（外部誘導なし）</span>';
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
      marketCommentBanner: document.getElementById("marketCommentBanner"),
      kpiMarketRange: document.getElementById("kpiMarketRange"),
      kpiMarketDiff: document.getElementById("kpiMarketDiff"),
      kpiTakeHomeDiff: document.getElementById("kpiTakeHomeDiff"),
      kpiTakeHomeDetail: document.getElementById("kpiTakeHomeDetail"),
      kpiThreeYearRange: document.getElementById("kpiThreeYearRange"),
      kpiThreeYearSub: document.getElementById("kpiThreeYearSub"),
      conditionsList: document.getElementById("conditionsList"),
      fitPositionsPills: document.getElementById("fitPositionsPills"),
      strengthCommentText: document.getElementById("strengthCommentText"),
      rangeSvgHolder: document.getElementById("rangeSvgHolder"),
      rangeNote: document.getElementById("rangeNote"),
      radarSvgHolder: document.getElementById("radarSvgHolder"),
      radarNote: document.getElementById("radarNote"),
      nextStepsList: document.getElementById("nextStepsList"),
      preChecklist: document.getElementById("preChecklist"),
      copyMemoBtn: document.getElementById("copyMemoBtn"),
      downloadPngBtn: document.getElementById("downloadPngBtn"),
      retryBtn: document.getElementById("retryBtn"),
      copyStatus: document.getElementById("copyStatus"),
      pitchMemoArea: document.getElementById("pitchMemoArea"),
      canvasPreview: document.getElementById("canvasPreview"),
      modeDynamicSlot: document.getElementById("modeDynamicSlot")
    };

    function updateLivePreviewBadge() {
      var preview = Calc.evaluate(state.answers, config);
      if (els.livePreviewBadge) {
        els.livePreviewBadge.textContent =
          "想定市場価値目安：" +
          preview.salary.marketMin +
          "〜" +
          preview.salary.marketMax +
          "万円";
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
      var html = q.options.map(function (opt) {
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

      els.questionBody.innerHTML = html;

      var optionBtns = els.questionBody.querySelectorAll(".option-card");
      for (var i = 0; i < optionBtns.length; i++) {
        (function (btn) {
          btn.addEventListener("click", function () {
            var qid = btn.getAttribute("data-qid");
            var val = btn.getAttribute("data-value");
            state.answers[qid] = val;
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

      if (state.stepIndex === 0) {
        els.backBtn.classList.add("hidden");
      } else {
        els.backBtn.classList.remove("hidden");
      }
      els.nextBtn.textContent = state.stepIndex === total - 1 ? "診断結果を見る →" : "次の質問へ →";
      updateLivePreviewBadge();
    }

    function renderBulkForm() {
      var html = config.questions.map(function (q) {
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

      els.bulkFormGrid.innerHTML = html;
      var selects = els.bulkFormGrid.querySelectorAll("select");
      for (var i = 0; i < selects.length; i++) {
        (function (sel) {
          sel.addEventListener("change", function () {
            var qid = sel.getAttribute("data-qid");
            state.answers[qid] = sel.value;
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
          '<section class="demo-mode-box" data-testid="demo-mode-box" aria-label="B2B採用・人材紹介デモ案内">' +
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

      // 通常モード：R1〜R6 実在公開記事 ＋ タグ ＋ 標準ブラウザ案内
      var rt = result.routeInfo ? result.routeInfo.route : null;
      if (!rt) {
        els.modeDynamicSlot.innerHTML =
          '<section class="demo-mode-box" data-testid="offline-fallback-notice">' +
          '<h3>オフラインフォールバック動作中</h3>' +
          '<p>現在ローカル設定で診断結果を表示しています。公開Webページ上で開くと診断タイプ別の詳細ガイドも併せて確認できます。</p>' +
          '</section>';
        return;
      }

      var visibleSecondary = result.routeInfo.visibleSecondary || [];
      var secondaryHtml = visibleSecondary.map(function (item) {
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

      els.resultRouteBadge.textContent = result.profile.badge;
      els.resultHeading.textContent = result.profile.name;
      els.resultSummaryText.textContent = result.profile.tagline;
      els.heroRankVal.textContent = "RANK " + result.rank;
      els.heroScoreSub.textContent = "総合スコア " + result.overallScore + " / 100";
      els.marketCommentBanner.textContent = result.salary.marketComment;

      var diffSign = result.salary.diffMid >= 0 ? "+" : "";
      els.kpiMarketRange.textContent = result.salary.marketMin + "〜" + result.salary.marketMax + "万円";
      els.kpiMarketDiff.textContent =
        "中央値 " + result.salary.marketMid + "万円（現在目安比 " + diffSign + result.salary.diffMid + "万円）";

      var netSign = result.salary.takeHomeDiffMan >= 0 ? "+" : "";
      els.kpiTakeHomeDiff.textContent = netSign + result.salary.takeHomeDiffMan + "万円 / 年";
      els.kpiTakeHomeDetail.textContent =
        "現在 約" + result.salary.currentTakeHome.netMan + "万円 → 想定中央値 約" + result.salary.marketTakeHome.netMan + "万円";

      els.kpiThreeYearRange.textContent = result.salary.threeYearMin + "〜" + result.salary.threeYearMax + "万円";
      els.kpiThreeYearSub.textContent = "中央値 " + result.salary.threeYearMid + "万円（" + result.rankLabel + "）";

      els.conditionsList.innerHTML = [
        "職種：" + result.labels.roleTrack,
        "経験：" + result.labels.experienceYears,
        "年齢：" + result.labels.ageBand,
        "エリア：" + result.labels.targetArea,
        "現在年収：" + result.labels.currentSalary,
        "優先軸：" + result.labels.priorityAxis
      ].map(function (c) {
        return '<span class="cond-chip">' + escapeHtml(c) + '</span>';
      }).join("");

      els.fitPositionsPills.innerHTML = result.profile.fitPositions.map(function (pos) {
        return '<span class="fit-pos-pill">' + escapeHtml(pos) + '</span>';
      }).join("");
      els.strengthCommentText.textContent = result.profile.strengthComment;

      // SVG 2本描画
      els.rangeSvgHolder.innerHTML = buildRangeSvg(result.salary);
      els.rangeNote.textContent =
        "現在目安 " + result.salary.currentGrossMan + "万円（手取り約" + result.salary.currentTakeHome.netMan + "万円）と、想定市場価値中央値 " +
        result.salary.marketMid + "万円（手取り約" + result.salary.marketTakeHome.netMan + "万円）・3年後中央値 " + result.salary.threeYearMid + "万円を比較しています。";

      els.radarSvgHolder.innerHTML = buildRadarSvg(result.axes);
      var topAxis = result.axes.slice().sort(function (a, b) { return b.score - a.score; })[0];
      els.radarNote.textContent =
        "最高スコア軸は「" + topAxis.label + "（" + topAxis.score + "点）」。この強みを職務経歴書の要約冒頭に置くと書類通過率が安定します。";

      // 優先準備3ステップ（チェック可能）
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

      // 面談前チェックリスト
      els.preChecklist.innerHTML = result.preChecklist.map(function (item, idx) {
        var cid = "prechk-" + idx;
        return (
          '<li class="checklist-item">' +
          '<input type="checkbox" id="' + cid + '">' +
          '<label for="' + cid + '">' + escapeHtml(item) + '</label>' +
          '</li>'
        );
      }).join("");

      // 職務経歴アピールメモ＆Canvas PNG生成
      els.pitchMemoArea.value = result.careerPitchMemo;
      els.copyStatus.textContent = "";

      var pngDataUrl = drawResultCardPng(result);
      if (pngDataUrl) {
        els.downloadPngBtn.setAttribute("href", pngDataUrl);
        els.canvasPreview.innerHTML =
          '<img src="' + pngDataUrl + '" alt="営業職・メーカー技術職 市場価値診断結果カード（1200×630 PNG）">';
      }

      // モード別動的スロット描画
      renderModeDynamicSlot(result);

      els.resultSection.classList.remove("hidden");
    if (window.SimTelemetry && typeof window.SimTelemetry.track === "function") { window.SimTelemetry.track("sim_result_view", { tool_id: "tool10-sales-mfg-salary" }); }
      if (shouldScroll && typeof els.resultSection.scrollIntoView === "function") {
        els.resultSection.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }

    // イベント配線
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

    if (els.tabStepMode) {
      els.tabStepMode.addEventListener("click", function () {
        switchInputMode("step");
      });
    }

    if (els.tabBulkMode) {
      els.tabBulkMode.addEventListener("click", function () {
        switchInputMode("bulk");
      });
    }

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

    if (els.bulkCalcBtn) {
      els.bulkCalcBtn.addEventListener("click", function () {
        runDiagnosis(true);
      });
    }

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
        var text = els.pitchMemoArea.value || "";
        var done = function () {
          els.copyStatus.textContent = "✓ 職務経歴アピールメモをコピーしました";
        };
        if (navigator && navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
          navigator.clipboard.writeText(text).then(done, function () {
            els.pitchMemoArea.select();
            done();
          });
        } else {
          els.pitchMemoArea.select();
          try {
            if (typeof document.execCommand === "function") document.execCommand("copy");
          } catch (e) {}
          done();
        }
      });
    }

    renderStep();
    renderBulkForm();
    (function () {
      var _p = new URLSearchParams(window.location.search || "");
      var _isDemo = window.APP_FORCE_DEMO === true || _p.get("mode") === "demo";
      if (!_isDemo) return;
      try { runDiagnosis(false); } catch (_e) {}
      var _res = document.getElementById("resultSection");
      if (_res && !_res.querySelector('[data-testid="demo-config-preview"]')) {
        var _raw = (config) || {};
        var _safe = {
          toolId: "tool10-sales-mfg-salary",
          mode: "demo_clean_isolated",
          schemaVersion: _raw.schemaVersion || "1.0.0",
          title: (_raw.meta && _raw.meta.title) || _raw.title || "tool10-sales-mfg-salary",
          externalLinksDisabled: true
        };
        var _box = document.createElement("div");
        _box.setAttribute("data-testid", "demo-config-preview");
        _box.style.cssText = "margin-top:16px;padding:14px 16px;border-radius:12px;background:#0f172a;color:#e2e8f0;overflow-x:auto;font-size:12px;";
        _box.innerHTML = "<strong style='display:block;margin-bottom:6px;color:#93c5fd;'>config.json 分離設定プレビュー（B2B導入・カスタマイズ実演用／外部URL除外済）</strong><pre style='margin:0;white-space:pre-wrap;word-break:break-word;'></pre>";
        _box.querySelector("pre").textContent = JSON.stringify(_safe, null, 2);
        _res.appendChild(_box);
      }
    })();

    window.__TOOL10_APP_API__ = {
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
