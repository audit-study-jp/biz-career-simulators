(function () {
  "use strict";

  var FALLBACK_CONFIG = {
    appId: "tool1-it-salary",
    version: "1.0.0",
    title: "ITエンジニア・コンサル市場価値＆手取り年収シミュレーター",
    shortTitle: "IT市場価値＆手取り診断",
    subtitle: "5問・30秒・登録不要。職種・経験・エリア・強みから想定年収レンジと手取り増減を即試算します。",
    primaryCtaText: "自分の市場価値を診断する →",
    estimatedTime: "約30秒（全5問）",
    privacyNote: "登録不要・個人情報入力なし（ブラウザ内完結計算）",
    disclaimer: {
      short: "※2026年時点の一般公開されているIT求人相場統計および公的税率・社会保険料率モデルに基づく概算試算です。個別の採用結果や年収・手取り額を保証するものではありません。",
      full: "本シミュレーターは、2026年時点の一般公開されている給与相場モデル・給与所得控除・所得税率・住民税率・協会けんぽ（東京標準）・厚生年金・雇用保険の標準料率に基づく一般的な概算試算ツールです。扶養控除・医療費控除・ふるさと納税・賞与比率・自治体差等により実際の手取り額は変動します。個別の採用可否・年収保証・税務判断を行うものではありません。"
    },
    questions: [
      {
        id: "role", step: 1,
        title: "現在の職種（または目指す職種）を選んでください",
        help: "最も近い業務領域を1つ選択してください。",
        type: "cards",
        options: [
          { value: "web_app", label: "Web・アプリエンジニア", desc: "フロントエンド / バックエンド / モバイル開発など" },
          { value: "infra_sre", label: "インフラ・SRE・クラウド", desc: "AWS・GCP・Azure設計、Kubernetes、信頼性向上など" },
          { value: "data_ai", label: "データ・AIエンジニア", desc: "データ基盤、機械学習、生成AIアプリ開発など" },
          { value: "it_consult", label: "IT・業務コンサルタント", desc: "DX推進、要件定義、業務改革、ERP/SaaS導入など" },
          { value: "pm_pdm", label: "PM・PdM（プロジェクト/プロダクト）", desc: "プロダクト戦略、プロジェクト統括、要件設計など" }
        ]
      },
      {
        id: "experience", step: 2,
        title: "IT・関連業務の実務経験年数はどのくらいですか？",
        help: "開発・運用・コンサル・PMなど通算の経験年数でお選びください。",
        type: "cards",
        options: [
          { value: "1_2", label: "1〜2年", desc: "基礎実装・定常業務を独力で進められる段階" },
          { value: "3_5", label: "3〜5年", desc: "主要機能の設計〜実装、小規模リード経験あり" },
          { value: "6_9", label: "6〜9年", desc: "アーキテクチャ設計、チームリード、上流推進" },
          { value: "10_plus", label: "10年以上", desc: "大規模案件統括、技術戦略、組織マネジメント" }
        ]
      },
      {
        id: "currentSalary", step: 3,
        title: "現在の額面年収（賞与込み目安）を教えてください",
        help: "スライダーまたはプリセットボタンで簡単に設定できます（350万〜1,500万円）。",
        type: "slider", min: 350, max: 1500, stepValue: 10, defaultValue: 550, unit: "万円",
        presets: [400, 550, 700, 900, 1200]
      },
      {
        id: "area", step: 4,
        title: "ご希望の勤務エリア・働き方はどちらですか？",
        help: "エリアごとの求人相場係数の算出に使用します。",
        type: "cards",
        options: [
          { value: "tokyo", label: "東京・首都圏", desc: "東京・神奈川・埼玉・千葉の求人中心" },
          { value: "kansai", label: "大阪・関西", desc: "大阪・京都・兵庫エリアの求人中心" },
          { value: "major_local", label: "名古屋・福岡・札幌", desc: "主要地方都市の拠点・ハイクラス求人" },
          { value: "remote_other", label: "フルリモート・その他", desc: "全国フルリモート前提、またはその他地域" }
        ]
      },
      {
        id: "strength", step: 5,
        title: "今後のキャリアで最も重視したい強み・志向は？",
        help: "ここまでの入力とあわせて、市場価値レンジと5軸レーダーを算出します。",
        type: "cards",
        options: [
          { value: "modern_dev", label: "モダン技術・開発力", desc: "技術選定・アーキテクチャ・自社プロダクト開発で伸ばす" },
          { value: "upstream_mgmt", label: "上流設計・マネジメント", desc: "要件定義・PM・テックリード・組織牽引で年収を伸ばす" },
          { value: "biz_consult", label: "事業課題解決・コンサル", desc: "経営・事業課題の整理やDXコンサル領域で単価を上げる" },
          { value: "wlb_inhouse", label: "ワークライフバランス・自社開発", desc: "無理のない働き方や社内SE・自社サービス環境を重視する" }
        ]
      }
    ],
    recommendations: {
      prNotice: "PR：以下の解説記事リンク先にはプロモーションが含まれる場合があります。",
      items: {
        meiko: {
          id: "meiko", badge: "IT経験者・東京/大阪エリア向け",
          title: "ITエンジニア経験者が東京・大阪で転職相談する前に確認したいポイント",
          description: "経験者向けの非公開求人・年収査定の進め方と、面談前に準備しておきたい職務経歴の整理法を解説しています。",
          ctaText: "比較・解説記事を読む（note） →",
          url: "https://note.com/eng_tenshoku/n/n5ab28159215c"
        },
        sxars: {
          id: "sxars", badge: "コンサル・上流志向 / 主要都市向け",
          title: "コンサル・上流領域への転職で市場価値を上げる進め方（sXars解説）",
          description: "大阪・東京・名古屋・福岡・札幌など主要都市でのIT/業務コンサル転職の特徴と、年収レンジを伸ばす面談準備をまとめています。",
          ctaText: "コンサル転職の解説を読む（note） →",
          url: "https://note.com/eng_tenshoku/n/n1d182713c96d"
        },
        techclips: {
          id: "techclips", badge: "開発経験者・自社開発/高年収志向向け",
          title: "現役エンジニアが面談するエージェントの活用法（TechClips解説）",
          description: "技術スタックや開発環境を正確に評価してもらい、自社開発・高年収ポジションを狙うときのチェックポイントを整理しています。",
          ctaText: "自社開発・高年収記事を読む（note） →",
          url: "https://note.com/eng_tenshoku/n/n96fe2c598074"
        },
        makersjob: {
          id: "makersjob", badge: "インフラ・製造/IT横断エンジニア向け",
          title: "製造業・メーカー系IT／ものづくり領域へのキャリア展開ガイド",
          description: "インフラ・組み込み・業務基盤など、事業会社・メーカー環境で腰を据えてキャリアを築きたい方向けの整理記事です。",
          ctaText: "メーカー・事業会社記事を読む（note） →",
          url: "https://note.com/eng_tenshoku/n/n38ee17896f4f"
        },
        inhouse_se: {
          id: "inhouse_se", badge: "WLB・社内SE志向向け",
          title: "社内SEへの転職、無料面談で確認すべき3つの視点",
          description: "残業や開発体制のギャップを防ぎつつ、ワークライフバランスと年収水準を両立するための確認リストです。",
          ctaText: "社内SE転職の解説を読む（note） →",
          url: "https://note.com/eng_tenshoku/n/nb8870d09185b"
        },
        hub_compare: {
          id: "hub_compare", badge: "年収査定・総合比較ガイド",
          title: "エンジニア年収の現在地を知る｜無料面談で聞くべき比較チェックリスト",
          description: "自分のスキル帯に合う相談先を複数比較しながら、現職維持と転職の両面で後悔なく判断する手順をまとめています。",
          ctaText: "総合比較ガイドを読む（note） →",
          url: "https://note.com/eng_tenshoku/n/n5fc53f52c4de"
        }
      },
      fallbackTopUrl: "https://note.com/eng_tenshoku"
    },
    faqs: [
      {
        q: "手取り年収はどのような基準で計算していますか？",
        a: "2026年時点の一般公開されている給与所得控除、基礎控除、累進所得税率（復興特別所得税含む）、住民税（所得割10%＋均等割5,000円）、社会保険料（協会けんぽ・厚生年金・雇用保険の標準モデル・上限反映）を用いて単身者標準モデルで概算しています。"
      },
      {
        q: "入力した年収や職種データは外部に送信されますか？",
        a: "いいえ。すべての計算とグラフ・画像生成はお使いのブラウザ内だけで完結し、氏名やメールアドレス等の個人情報は一切入力不要です。"
      },
      {
        q: "現在年収が市場価値の中央値より高い場合はどう表示されますか？",
        a: "現在の待遇が同条件の標準水準を上回っている旨を率直に表示し、無理な転職を煽るのではなく、ハイクラス領域や上流・専門領域での選択肢を整理して提示します。"
      }
    ]
  };

  var params = new URLSearchParams(window.location.search);
  var isDemoMode = window.APP_FORCE_DEMO === true || params.get("mode") === "demo";

  var state = {
    config: null,
    stepIndex: 0,
    answers: {
      role: "web_app",
      experience: "3_5",
      currentSalary: 550,
      area: "tokyo",
      strength: "modern_dev"
    },
    lastResult: null
  };

  function el(id) {
    return document.getElementById(id);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function loadConfig() {
    if (window.INLINE_CONFIG) {
      return Promise.resolve(window.INLINE_CONFIG);
    }
    if (window.location.protocol === "file:") {
      return Promise.resolve(FALLBACK_CONFIG);
    }
    return fetch("./config.json", { cache: "no-store" })
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .catch(function () {
        return FALLBACK_CONFIG;
      });
  }

  /**
   * デモモード用：外部送客URLやPR表記を含まないクリーン設定JSONを生成
   */
  function buildSanitizedDemoConfig(cfg) {
    return {
      appId: cfg.appId,
      version: cfg.version,
      mode: "demo (external links & PR cards removed at DOM level)",
      title: cfg.title,
      estimatedTime: cfg.estimatedTime,
      questions: cfg.questions.map(function (q) {
        return {
          id: q.id,
          step: q.step,
          title: q.title,
          type: q.type,
          optionCount: q.options ? q.options.length : undefined,
          range: q.type === "slider" ? { min: q.min, max: q.max, unit: q.unit } : undefined
        };
      }),
      ctaMappingSlot: {
        description: "導入先サイトのお問い合わせ・予約フォーム・公式LINE等をセグメント別に設定可能",
        segments: ["high_upside", "moderate_upside", "fair_market", "above_market"]
      },
      disclaimer: cfg.disclaimer
    };
  }

  function renderHeaderBadges() {
    var slot = el("headerModeSlot");
    if (!slot) return;
    if (isDemoMode) {
      slot.innerHTML = '<span class="badge-demo" data-testid="demo-badge">デモモード表示中（外部誘導なし）</span>';
    } else {
      slot.innerHTML = '<span class="badge-free">無料・30秒完結</span>';
    }
  }

  function renderFaqs() {
    var faqList = el("faqList");
    if (!faqList || !state.config.faqs) return;
    faqList.innerHTML = state.config.faqs.map(function (item) {
      return '<details class="faq-item"><summary>' + escapeHtml(item.q) + '</summary><p>' + escapeHtml(item.a) + '</p></details>';
    }).join("");
  }

  function renderStep() {
    var qs = state.config.questions;
    var q = qs[state.stepIndex];
    var total = qs.length;
    var pct = Math.round(((state.stepIndex + 1) / total) * 100);

    el("progressStepText").textContent = "質問 " + (state.stepIndex + 1) + " / " + total;
    el("progressPctText").textContent = pct + "%";
    el("progressBar").style.width = pct + "%";
    el("progressTrack").setAttribute("aria-valuenow", String(pct));

    el("questionTitle").textContent = q.title;
    el("questionHelp").textContent = q.help;

    var body = el("questionBody");
    if (q.type === "cards") {
      var currentVal = state.answers[q.id];
      body.innerHTML = '<div class="options-grid">' + q.options.map(function (opt) {
        var pressed = currentVal === opt.value ? "true" : "false";
        return '<button type="button" class="option-btn" data-q="' + escapeHtml(q.id) + '" data-val="' + escapeHtml(opt.value) + '" aria-pressed="' + pressed + '">'
          + '<span class="option-label">' + escapeHtml(opt.label) + '</span>'
          + '<span class="option-desc">' + escapeHtml(opt.desc) + '</span>'
          + '</button>';
      }).join("") + '</div>';

      body.querySelectorAll(".option-btn").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var qid = btn.getAttribute("data-q");
          var val = btn.getAttribute("data-val");
          state.answers[qid] = val;
          body.querySelectorAll(".option-btn").forEach(function (b) {
            b.setAttribute("aria-pressed", b === btn ? "true" : "false");
          });
        });
      });
    } else if (q.type === "slider") {
      var valNum = state.answers[q.id];
      body.innerHTML = ''
        + '<div class="slider-box">'
        + '  <div class="slider-readout"><span id="sliderDisplay" class="slider-value num">' + valNum + '</span><span class="slider-unit">' + escapeHtml(q.unit) + '</span></div>'
        + '  <input id="salarySlider" class="slider-input" type="range" min="' + q.min + '" max="' + q.max + '" step="' + q.stepValue + '" value="' + valNum + '" aria-label="' + escapeHtml(q.title) + '">'
        + '  <div class="slider-scale num"><span>' + q.min + q.unit + '</span><span>' + Math.round((q.min + q.max) / 2) + q.unit + '</span><span>' + q.max + q.unit + '</span></div>'
        + '  <div class="preset-row">' + q.presets.map(function (p) {
            var active = p === valNum ? " active" : "";
            return '<button type="button" class="preset-btn' + active + '" data-preset="' + p + '">' + p + q.unit + '</button>';
          }).join("") + '</div>'
        + '</div>';

      var slider = el("salarySlider");
      var display = el("sliderDisplay");
      var syncSlider = function (newVal) {
        var n = Math.min(Math.max(Number(newVal), q.min), q.max);
        state.answers[q.id] = n;
        slider.value = String(n);
        display.textContent = String(n);
        body.querySelectorAll(".preset-btn").forEach(function (pb) {
          pb.classList.toggle("active", Number(pb.getAttribute("data-preset")) === n);
        });
      };
      slider.addEventListener("input", function (e) { syncSlider(e.target.value); });
      body.querySelectorAll(".preset-btn").forEach(function (pb) {
        pb.addEventListener("click", function () { syncSlider(pb.getAttribute("data-preset")); });
      });
    }

    var backBtn = el("btnBack");
    backBtn.classList.toggle("hidden", state.stepIndex === 0);

    var nextBtn = el("btnNext");
    nextBtn.textContent = state.stepIndex === total - 1 ? "診断結果を見る →" : "次へ進む →";
  }

  function renderCompareSvg(res) {
    var maxGross = Math.max(res.currentTakeHome.grossMan, res.targetTakeHome.grossMan, 600);
    var scale = function (v) { return Math.max(12, Math.round((v / maxGross) * 230)); };

    var curGrossW = scale(res.currentTakeHome.grossMan);
    var curNetW = scale(res.currentTakeHome.takeHomeMan);
    var tgtGrossW = scale(res.targetTakeHome.grossMan);
    var tgtNetW = scale(res.targetTakeHome.takeHomeMan);

    return ''
      + '<svg viewBox="0 0 360 220" role="img" aria-label="現在年収と想定年収の手取り比較グラフ" xmlns="http://www.w3.org/2000/svg">'
      + '  <rect x="0" y="0" width="360" height="220" fill="#ffffff"/>'
      + '  <text x="8" y="22" font-size="12" font-weight="700" fill="#334155">現在年収（額面 ' + res.currentTakeHome.grossMan + '万円）</text>'
      + '  <rect x="8" y="32" width="' + curGrossW + '" height="22" rx="6" fill="#cbd5e1"/>'
      + '  <text x="' + (14 + curGrossW) + '" y="47" font-size="11" font-weight="700" fill="#475569">額面 ' + res.currentTakeHome.grossMan + '万</text>'
      + '  <rect x="8" y="58" width="' + curNetW + '" height="24" rx="6" fill="#3b82f6"/>'
      + '  <text x="' + (14 + curNetW) + '" y="74" font-size="11" font-weight="800" fill="#1d4ed8">手取り ' + res.currentTakeHome.takeHomeMan + '万</text>'
      + '  <line x1="8" y1="100" x2="352" y2="100" stroke="#e2e8f0" stroke-dasharray="4 4"/>'
      + '  <text x="8" y="122" font-size="12" font-weight="700" fill="#0f172a">想定レンジ目安（額面 ' + res.targetTakeHome.grossMan + '万円）</text>'
      + '  <rect x="8" y="132" width="' + tgtGrossW + '" height="22" rx="6" fill="#93c5fd"/>'
      + '  <text x="' + (14 + tgtGrossW) + '" y="147" font-size="11" font-weight="700" fill="#1e3a8a">額面 ' + res.targetTakeHome.grossMan + '万</text>'
      + '  <rect x="8" y="158" width="' + tgtNetW + '" height="24" rx="6" fill="#059669"/>'
      + '  <text x="' + (14 + tgtNetW) + '" y="174" font-size="11" font-weight="800" fill="#047857">手取り ' + res.targetTakeHome.takeHomeMan + '万</text>'
      + '  <rect x="8" y="194" width="10" height="10" rx="2" fill="#cbd5e1"/><text x="22" y="203" font-size="10" fill="#64748b">額面</text>'
      + '  <rect x="62" y="194" width="10" height="10" rx="2" fill="#3b82f6"/><text x="76" y="203" font-size="10" fill="#64748b">現在手取り</text>'
      + '  <rect x="148" y="194" width="10" height="10" rx="2" fill="#059669"/><text x="162" y="203" font-size="10" fill="#64748b">想定手取り</text>'
      + '</svg>';
  }

  function renderRadarSvg(axes) {
    var cx = 180;
    var cy = 116;
    var rMax = 76;
    var count = axes.length;

    var pointAt = function (idx, ratio) {
      var angle = -Math.PI / 2 + (idx * 2 * Math.PI) / count;
      return {
        x: cx + Math.cos(angle) * rMax * ratio,
        y: cy + Math.sin(angle) * rMax * ratio
      };
    };

    var gridPolygons = [0.25, 0.5, 0.75, 1].map(function (lv) {
      var pts = axes.map(function (_, i) {
        var p = pointAt(i, lv);
        return p.x.toFixed(1) + "," + p.y.toFixed(1);
      }).join(" ");
      return '<polygon points="' + pts + '" fill="none" stroke="#dbe3ee" stroke-width="1"/>';
    }).join("");

    var spokes = axes.map(function (_, i) {
      var p = pointAt(i, 1);
      return '<line x1="' + cx + '" y1="' + cy + '" x2="' + p.x.toFixed(1) + '" y2="' + p.y.toFixed(1) + '" stroke="#e2e8f0" stroke-width="1"/>';
    }).join("");

    var dataPts = axes.map(function (a, i) {
      var p = pointAt(i, a.score / 100);
      return p.x.toFixed(1) + "," + p.y.toFixed(1);
    }).join(" ");

    var dotsAndLabels = axes.map(function (a, i) {
      var p = pointAt(i, a.score / 100);
      var lp = pointAt(i, 1.24);
      var anchor = "middle";
      if (lp.x < cx - 18) anchor = "end";
      if (lp.x > cx + 18) anchor = "start";
      var dy = lp.y < cy ? -2 : 8;
      return '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="4" fill="#1d4ed8"/>'
        + '<text x="' + lp.x.toFixed(1) + '" y="' + (lp.y + dy).toFixed(1) + '" text-anchor="' + anchor + '" font-size="11" font-weight="700" fill="#1e293b">'
        + escapeHtml(a.label) + ' ' + a.score
        + '</text>';
    }).join("");

    return ''
      + '<svg viewBox="0 0 360 220" role="img" aria-label="5軸スキル市場評価レーダーチャート" xmlns="http://www.w3.org/2000/svg">'
      + '  <rect x="0" y="0" width="360" height="220" fill="#ffffff"/>'
      + gridPolygons
      + spokes
      + '  <polygon points="' + dataPts + '" fill="rgba(29, 78, 216, 0.2)" stroke="#1d4ed8" stroke-width="2.2"/>'
      + dotsAndLabels
      + '</svg>';
  }

  function generateSummaryPng(res) {
    var canvas = el("summaryCanvas");
    canvas.width = 1200;
    canvas.height = 630;
    var ctx = canvas.getContext("2d");

    // 背景グラデーション
    var grad = ctx.createLinearGradient(0, 0, 1200, 630);
    grad.addColorStop(0, "#0f172a");
    grad.addColorStop(1, "#1e3a8a");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1200, 630);

    // 内側カード
    ctx.fillStyle = "#ffffff";
    roundRect(ctx, 44, 44, 1112, 542, 24);
    ctx.fill();

    // ヘッダ帯
    ctx.fillStyle = "#eff6ff";
    roundRect(ctx, 76, 74, 340, 38, 19);
    ctx.fill();
    ctx.fillStyle = "#1d4ed8";
    ctx.font = 'bold 18px "Hiragino Sans", "Yu Gothic UI", "Noto Sans JP", sans-serif';
    ctx.fillText(isDemoMode ? "IT市場価値シミュレーション（デモ）" : "IT市場価値＆手取り年収シミュレーション", 94, 100);

    // 職種・エリア
    ctx.fillStyle = "#475569";
    ctx.font = 'bold 22px "Hiragino Sans", "Yu Gothic UI", "Noto Sans JP", sans-serif';
    ctx.fillText(res.roleLabel + " ／ " + res.areaLabel, 76, 152);

    // 想定レンジ
    ctx.fillStyle = "#0f172a";
    ctx.font = '900 54px "Hiragino Sans", "Yu Gothic UI", "Noto Sans JP", sans-serif';
    ctx.fillText("市場価値目安：" + res.marketMinMan + "万〜" + res.marketMaxMan + "万円", 76, 224);

    // 中央値・手取り差額ボックス
    var boxes = [
      { label: "市場価値 中央値", val: res.marketMedianMan + "万円", color: "#1d4ed8" },
      { label: "現在手取り（概算）", val: res.currentTakeHome.takeHomeMan + "万円/年", color: "#334155" },
      { label: "想定手取り増減", val: (res.takeHomeDiffMan >= 0 ? "+" : "") + res.takeHomeDiffMan + "万円/年", color: res.takeHomeDiffMan >= 0 ? "#059669" : "#b45309" }
    ];
    boxes.forEach(function (b, idx) {
      var bx = 76 + idx * 356;
      ctx.fillStyle = "#f8fafc";
      ctx.strokeStyle = "#dce4ef";
      ctx.lineWidth = 2;
      roundRect(ctx, bx, 256, 336, 128, 16);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#64748b";
      ctx.font = 'bold 19px "Hiragino Sans", "Yu Gothic UI", "Noto Sans JP", sans-serif';
      ctx.fillText(b.label, bx + 22, 294);

      ctx.fillStyle = b.color;
      ctx.font = '900 36px "Hiragino Sans", "Yu Gothic UI", "Noto Sans JP", sans-serif';
      ctx.fillText(b.val, bx + 22, 352);
    });

    // 5軸バー
    ctx.fillStyle = "#0f172a";
    ctx.font = 'bold 20px "Hiragino Sans", "Yu Gothic UI", "Noto Sans JP", sans-serif';
    ctx.fillText("5軸スキル・市場評価スコア", 76, 430);

    res.radarAxes.forEach(function (axis, idx) {
      var col = idx % 3;
      var row = Math.floor(idx / 3);
      var ax = 76 + col * 356;
      var ay = 452 + row * 48;
      ctx.fillStyle = "#334155";
      ctx.font = 'bold 16px "Hiragino Sans", "Yu Gothic UI", "Noto Sans JP", sans-serif';
      ctx.fillText(axis.label + " " + axis.score, ax, ay + 16);

      ctx.fillStyle = "#e2e8f0";
      roundRect(ctx, ax + 148, ay + 3, 180, 14, 7);
      ctx.fill();

      ctx.fillStyle = "#1d4ed8";
      roundRect(ctx, ax + 148, ay + 3, Math.round(180 * (axis.score / 100)), 14, 7);
      ctx.fill();
    });

    // 免責
    ctx.fillStyle = "#64748b";
    ctx.font = '15px "Hiragino Sans", "Yu Gothic UI", "Noto Sans JP", sans-serif';
    ctx.fillText("※2026年一般公開基準に基づく概算試算であり、個別の年収保証・採用結果を示すものではありません。", 76, 564);

    var dataUrl = canvas.toDataURL("image/png");
    var preview = el("canvasPreviewWrap");
    preview.innerHTML = '<img src="' + dataUrl + '" alt="診断結果サマリー画像プレビュー">';
    preview.classList.remove("hidden");

    var dl = el("btnDownloadPng");
    dl.href = dataUrl;
    dl.download = "it-salary-simulation-result.png";
    dl.classList.remove("hidden");
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function renderResult() {
    var res = window.Tool1Calc.simulate(state.answers);
    state.lastResult = res;

    el("wizardCard").classList.add("hidden");
    el("resultSection").classList.remove("hidden");

    el("resRange").innerHTML = '<span class="highlight num">' + res.marketMinMan + '万〜' + res.marketMaxMan + '万円</span>（中央値 ' + res.marketMedianMan + '万円）';
    el("resHeadline").textContent = res.headline;
    el("resComment").textContent = res.comment;

    var gapSign = res.gapMedianMan >= 0 ? "+" : "";
    el("kpiGap").textContent = gapSign + res.gapMedianMan + "万円";
    el("kpiGap").classList.toggle("positive", res.gapMedianMan > 0);
    el("kpiGapSub").textContent = "現在 " + res.input.currentSalary + "万円との差（中央値基準）";

    el("kpiCurNet").textContent = res.currentTakeHome.takeHomeMan + "万円";
    el("kpiCurNetSub").textContent = "手取り率 約" + res.currentTakeHome.takeHomeRate + "%";

    var netSign = res.takeHomeDiffMan >= 0 ? "+" : "";
    el("kpiNetDiff").textContent = netSign + res.takeHomeDiffMan + "万円/年";
    el("kpiNetDiff").classList.toggle("positive", res.takeHomeDiffMan > 0);
    el("kpiNetDiffSub").textContent = "月あたり約 " + (res.takeHomeDiffMonthlyMan >= 0 ? "+" : "") + res.takeHomeDiffMonthlyMan + "万円目安";

    el("compareSvgHolder").innerHTML = renderCompareSvg(res);
    el("radarSvgHolder").innerHTML = renderRadarSvg(res.radarAxes);

    el("breakdownBody").innerHTML = ''
      + '<tr><td>額面年収（目安）</td><td class="num">' + res.currentTakeHome.grossMan + '万円</td><td class="num">' + res.targetTakeHome.grossMan + '万円</td></tr>'
      + '<tr><td>社会保険料（健保・年金・雇用）</td><td class="num">-' + res.currentTakeHome.socialMan + '万円</td><td class="num">-' + res.targetTakeHome.socialMan + '万円</td></tr>'
      + '<tr><td>所得税（復興特別税含む）</td><td class="num">-' + res.currentTakeHome.incomeTaxMan + '万円</td><td class="num">-' + res.targetTakeHome.incomeTaxMan + '万円</td></tr>'
      + '<tr><td>住民税（標準目安）</td><td class="num">-' + res.currentTakeHome.residentTaxMan + '万円</td><td class="num">-' + res.targetTakeHome.residentTaxMan + '万円</td></tr>'
      + '<tr class="total-row"><td>概算 手取り年収</td><td class="num">' + res.currentTakeHome.takeHomeMan + '万円</td><td class="num">' + res.targetTakeHome.takeHomeMan + '万円</td></tr>';

    // Canvasプレビューを初期化して即生成
    generateSummaryPng(res);

    // 1ソース・2モード切り替え（DOMレベル完全分離）
    var modeSlot = el("modeDynamicSlot");
    modeSlot.innerHTML = "";

    if (isDemoMode) {
      // クリーン技術デモモード：外部リンク・PR表記は一切DOM生成せず、config.json プレビューパネルを表示
      var cleanJson = JSON.stringify(buildSanitizedDemoConfig(state.config), null, 2);
      var panel = document.createElement("section");
      panel.className = "demo-panel";
      panel.setAttribute("data-testid", "demo-config-panel");
      panel.innerHTML = ''
        + '<div class="demo-panel-head">'
        + '  <span class="demo-panel-title">技術デモ機能：config.json 設定分離プレビュー（外部誘導なし）</span>'
        + '  <button type="button" id="btnToggleConfig" class="btn btn-secondary" style="min-height:44px;padding:8px 14px;font-size:0.84rem;" aria-expanded="false">config.json を表示する</button>'
        + '</div>'
        + '<p style="margin:8px 0 0;font-size:0.82rem;color:#3730a3;">プログラム本体を編集せず、設定JSONを書き換えるだけで設問・選択肢・分岐先・免責文言を差し替えられる設計です。</p>'
        + '<div id="demoJsonWrap" class="demo-json-wrap hidden">'
        + '  <div style="display:flex;justify-content:flex-end;margin-bottom:8px;">'
        + '    <button type="button" id="btnCopyJson" class="btn btn-secondary" style="min-height:40px;padding:6px 12px;font-size:0.8rem;">JSONをコピー</button>'
        + '  </div>'
        + '  <pre id="demoJsonPre" class="demo-json-pre"></pre>'
        + '</div>';
      modeSlot.appendChild(panel);
      el("demoJsonPre").textContent = cleanJson;

      el("btnToggleConfig").addEventListener("click", function () {
        var wrap = el("demoJsonWrap");
        var expanded = wrap.classList.toggle("hidden") === false;
        this.setAttribute("aria-expanded", String(expanded));
        this.textContent = expanded ? "config.json を閉じる" : "config.json を表示する";
      });

      el("btnCopyJson").addEventListener("click", function () {
        var btn = this;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(cleanJson).then(function () {
            btn.textContent = "コピーしました";
            setTimeout(function () { btn.textContent = "JSONをコピー"; }, 1800);
          });
        }
      });
    } else {
      // 通常集客モード：セグメント最適マッチの公開note記事カード（PR表記つき）をDOM生成
      var recCfg = state.config.recommendations;
      var matched = res.recommendationKeys
        .map(function (k) { return recCfg.items[k]; })
        .filter(Boolean);

      var sec = document.createElement("section");
      sec.className = "rec-section";
      sec.setAttribute("data-testid", "live-recommendations");
      sec.innerHTML = ''
        + '<div class="rec-header">'
        + '  <h3>あなたの診断結果に合う比較・解説記事</h3>'
        + '  <span class="pr-tag">PR</span>'
        + '</div>'
        + '<p class="pr-note">' + escapeHtml(recCfg.prNotice) + '</p>'
        + '<div class="rec-list">'
        + matched.map(function (item) {
            return '<article class="rec-card">'
              + '<span class="rec-badge">' + escapeHtml(item.badge) + '</span>'
              + '<h4>' + escapeHtml(item.title) + '</h4>'
              + '<p>' + escapeHtml(item.description) + '</p>'
              + '<a class="btn btn-primary" href="' + escapeHtml(item.url) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(item.ctaText) + '</a>'
              + '</article>';
          }).join("")
        + '</div>';
      modeSlot.appendChild(sec);
    }

    el("resultSection").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function initEvents() {
    el("heroStartBtn").addEventListener("click", function () {
      el("resultSection").classList.add("hidden");
      el("wizardCard").classList.remove("hidden");
      el("wizardCard").scrollIntoView({ behavior: "smooth", block: "start" });
    });

    el("btnBack").addEventListener("click", function () {
      if (state.stepIndex > 0) {
        state.stepIndex -= 1;
        renderStep();
      }
    });

    el("btnNext").addEventListener("click", function () {
      if (state.stepIndex < state.config.questions.length - 1) {
        state.stepIndex += 1;
        renderStep();
      } else {
        renderResult();
      }
    });

    el("btnRestart").addEventListener("click", function () {
      state.stepIndex = 0;
      el("resultSection").classList.add("hidden");
      el("wizardCard").classList.remove("hidden");
      renderStep();
      el("wizardCard").scrollIntoView({ behavior: "smooth", block: "start" });
    });

    el("btnRegenPng").addEventListener("click", function () {
      if (state.lastResult) generateSummaryPng(state.lastResult);
    });
  }

  loadConfig().then(function (cfg) {
    state.config = cfg;
    renderHeaderBadges();
    el("heroTitle").textContent = cfg.title;
    el("heroSubtitle").textContent = cfg.subtitle;
    el("heroStartBtn").textContent = cfg.primaryCtaText;
    el("heroDisclaimer").textContent = cfg.disclaimer.short;
    el("resultDisclaimer").textContent = cfg.disclaimer.full;
    el("footerDisclaimer").textContent = cfg.disclaimer.full;
    renderFaqs();
    initEvents();
    renderStep();
  });
})();
