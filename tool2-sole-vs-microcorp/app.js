(function () {
  "use strict";

  var FALLBACK_CONFIG = {
    appId: "tool2-sole-vs-microcorp",
    version: "1.0.0",
    title: "個人事業主 vs マイクロ法人 社会保険・手取り概算比較シミュレーター",
    shortTitle: "個人事業主 vs マイクロ法人比較",
    subtitle: "5問・30秒・登録不要。事業所得と役員報酬の条件から、税金・社会保険料・法人維持費を含めた損益分岐を誠実に概算比較します。",
    primaryCtaText: "自分の手取り差額を試算する →",
    estimatedTime: "約30秒（全5問）",
    privacyNote: "登録不要・個人情報入力なし（ブラウザ内完結計算）",
    disclaimer: {
      mandatory: "本ツールは2026年時点の一般公開されている所得税率・住民税率・基礎控除・青色申告特別控除・国民健康保険/国民年金/協会けんぽ・厚生年金の標準モデルに基づく一般的な概算シミュレーションです。個別の税務判断・節税助言・確定申告や法人設立の可否判定を行うものではありません。具体的な税務判断は税理士へご相談ください。",
      supplement: "国民健康保険料は自治体ごとに料率・均等割が異なり、個人事業税は業種により税率（0%〜5%）が異なります。またマイクロ法人併用には事業の明確な区分・実態や決算事務コストが必要です。"
    },
    questions: [
      {
        id: "businessIncome", step: 1,
        title: "年間の事業所得目安（売上 − 経費）を教えてください",
        help: "青色申告特別控除を引く前の、年間事業所得の目安を選択してください（300万〜2,000万円）。",
        type: "slider", min: 300, max: 2000, stepValue: 50, defaultValue: 700, unit: "万円",
        presets: [350, 500, 700, 1000, 1500]
      },
      {
        id: "blueDeduction", step: 2,
        title: "青色申告特別控除の適用区分を選んでください",
        help: "確定申告時の控除額により、所得税・住民税・国民健康保険料の概算が変化します。",
        type: "cards",
        options: [
          { value: "65", label: "青色申告 65万円（電子申告・複式簿記）", desc: "e-Tax等で65万円特別控除を適用する標準パターン" },
          { value: "10", label: "青色申告 10万円（簡易簿記等）", desc: "簡易簿記または電子申告未対応の場合" },
          { value: "0", label: "白色申告・控除なし", desc: "青色申告特別控除を適用しない場合" }
        ]
      },
      {
        id: "household", step: 3,
        title: "世帯構成（扶養対象）を選んでください",
        help: "配偶者控除・扶養控除および国民年金・国民健康保険の世帯負担モデルに反映します。",
        type: "cards",
        options: [
          { value: "single", label: "単身（扶養なし）", desc: "本人のみの標準モデルで試算" },
          { value: "spouse_1", label: "配偶者あり（扶養1人目安）", desc: "配偶者が国民年金・国保に加入している標準モデルと比較" },
          { value: "dependents_2plus", label: "扶養2人以上（配偶者＋子など）", desc: "配偶者＋扶養親族がいる世帯標準モデルと比較" }
        ]
      },
      {
        id: "ageGroup", step: 4,
        title: "ご年齢の区分を選んでください",
        help: "40〜64歳は健康保険に介護保険料（第2号被保険者分）が加算されます。",
        type: "cards",
        options: [
          { value: "under40", label: "40歳未満（介護保険料なし）", desc: "医療分・後期高齢者支援金分のみで試算" },
          { value: "age40_64", label: "40〜64歳（介護保険料あり）", desc: "介護保険料を含めた標準料率で試算" }
        ]
      },
      {
        id: "officerMonthlySalary", step: 5,
        title: "マイクロ法人で想定する役員報酬（月額）を選んでください",
        help: "低め（4.5万円）〜標準（7万円）〜15万円の範囲で設定できます。標準報酬下限（健保5.8万・厚年8.8万）も自動反映します。",
        type: "slider", min: 4.5, max: 15, stepValue: 0.5, defaultValue: 7, unit: "万円/月",
        presets: [4.5, 6, 7, 10, 15]
      }
    ],
    recommendations: {
      prNotice: "PR：以下の解説記事リンク先にはプロモーションが含まれる場合があります。",
      items: {
        zeirishi: {
          id: "zeirishi", badge: "法人化・税理士比較を検討する方向け",
          title: "法人化や確定申告の相談前に知っておきたい税理士の選び方（税理士ドットコム解説）",
          description: "マイクロ法人設立の可否や顧問料・スポット決算費用の相場を、事前に比較検討する際の確認ポイントを整理しています。",
          ctaText: "税理士比較の解説記事を読む（note） →",
          url: "https://note.com/kakei_tenken_lab/n/n7d675521bc8b"
        },
        mf_cloud: {
          id: "mf_cloud", badge: "個人事業主・青色申告65万円の強化向け",
          title: "確定申告・会計・開業届を迷わず整えるクラウド会計比較ガイド",
          description: "個人事業主のまま青色申告65万円控除や日々の経理・帳簿整理を効率化するための比較ポイントをまとめています。",
          ctaText: "クラウド会計の比較記事を読む（note） →",
          url: "https://note.com/kakei_tenken_lab/n/nf25c5c07fa90"
        },
        fp_money: {
          id: "fp_money", badge: "世帯あり・家計と将来設計の整理向け",
          title: "社会保険・老後資金・家計バランスを俯瞰するFP相談の活用メモ",
          description: "手取りだけでなく将来の年金額・教育費・固定費を含めて世帯全体のキャッシュフローを整理する視点を解説しています。",
          ctaText: "家計・ライフプラン記事を読む（note） →",
          url: "https://note.com/kakei_tenken_lab/n/nba964610fe97"
        }
      },
      fallbackTopUrl: "https://note.com/kakei_tenken_lab"
    },
    faqs: [
      {
        q: "役員報酬を月額4.5万円にしても社会保険料がゼロにならないのはなぜですか？",
        a: "協会けんぽ・厚生年金には最低の標準報酬月額等級（健康保険5.8万円、厚生年金8.8万円）が定められているため、報酬がそれ未満でも最低等級ベースの保険料が発生します。本ツールではこの最低等級を反映して試算しています。"
      },
      {
        q: "法人維持コスト（年20〜30万円目安）には何が含まれますか？",
        a: "法人住民税の均等割（年7万円目安）は税金枠に別途計上したうえで、税理士への法人決算申告料・顧問料・法人向け会計ソフト利用料などの一般的な年間事務維持コストを中央値25万円（目安20〜30万円）として損益分岐判定に織り込んでいます。"
      },
      {
        q: "マイクロ法人を作れば誰でも必ずお得になりますか？",
        a: "いいえ。事業所得が比較的低い場合や、法人・個人の事業区分が曖昧な場合は、法人住民税均等割や決算維持費の負担が上回り、個人事業主のまま青色申告65万円控除を活用するほうが有利なケースが多くあります。具体的な可否は必ず税理士へご相談ください。"
      }
    ]
  };

  var params = new URLSearchParams(window.location.search);
  var isDemoMode = window.APP_FORCE_DEMO === true || params.get("mode") === "demo";

  var state = {
    config: null,
    stepIndex: 0,
    answers: {
      businessIncome: 700,
      blueDeduction: "65",
      household: "single",
      ageGroup: "under40",
      officerMonthlySalary: 7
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
          range: q.type === "slider" ? { min: q.min, max: q.max, step: q.stepValue, unit: q.unit } : undefined
        };
      }),
      ctaMappingSlot: {
        description: "導入先サイトの問い合わせ・個別相談予約・公式LINE導線を判定ゾーン別に設定可能",
        zones: ["microcorp_consider", "breakeven", "sole_recommended"]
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
      slot.innerHTML = '<span class="badge-free">無料・30秒概算</span>';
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
      var currentVal = String(state.answers[q.id]);
      body.innerHTML = '<div class="options-grid">' + q.options.map(function (opt) {
        var pressed = currentVal === String(opt.value) ? "true" : "false";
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
      var valNum = Number(state.answers[q.id]);
      body.innerHTML = ''
        + '<div class="slider-box">'
        + '  <div class="slider-readout"><span id="sliderDisplay" class="slider-value num">' + valNum + '</span><span class="slider-unit">' + escapeHtml(q.unit) + '</span></div>'
        + '  <input id="activeSlider" class="slider-input" type="range" min="' + q.min + '" max="' + q.max + '" step="' + q.stepValue + '" value="' + valNum + '" aria-label="' + escapeHtml(q.title) + '">'
        + '  <div class="slider-scale num"><span>' + q.min + q.unit + '</span><span>' + q.max + q.unit + '</span></div>'
        + '  <div class="preset-row">' + q.presets.map(function (p) {
            var active = Number(p) === valNum ? " active" : "";
            return '<button type="button" class="preset-btn' + active + '" data-preset="' + p + '">' + p + q.unit + '</button>';
          }).join("") + '</div>'
        + '</div>';

      var slider = el("activeSlider");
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

    el("btnBack").classList.toggle("hidden", state.stepIndex === 0);
    el("btnNext").textContent = state.stepIndex === total - 1 ? "比較結果を見る →" : "次へ進む →";
  }

  /**
   * SVG積み上げ比較バーグラフ（税金・社会保険料・法人維持目安・最終手取り）
   */
  function renderStackedBarSvg(res) {
    var totalIncome = Math.max(res.input.businessIncome, 100);
    var barMaxW = 520;
    var toW = function (val) { return Math.max(0, Math.round((val / totalIncome) * barMaxW)); };

    // パターンA内訳
    var aTake = toW(res.patternA.takeHomeMan);
    var aSocial = toW(res.patternA.totalSocialMan);
    var aTax = Math.max(4, barMaxW - aTake - aSocial);

    // パターンB内訳（維持費25万込み）
    var bTake = toW(res.patternB.takeHomeAfterAdvisorMan);
    var bSocial = toW(res.patternB.totalSocialMan);
    var bTax = toW(res.patternB.totalTaxMan);
    var bMaint = Math.max(4, barMaxW - bTake - bSocial - bTax);

    return ''
      + '<svg viewBox="0 0 640 230" role="img" aria-label="個人事業主とマイクロ法人併用の税金・社会保険料・維持費・手取りの積み上げ比較グラフ" xmlns="http://www.w3.org/2000/svg">'
      + '  <rect x="0" y="0" width="640" height="230" fill="#ffffff"/>'
      + '  <text x="12" y="24" font-size="13" font-weight="800" fill="#0f172a">パターンA：個人事業主のみ（最終手取り目安 ' + res.patternA.takeHomeMan + '万円）</text>'
      + '  <g transform="translate(12, 36)">'
      + '    <rect x="0" y="0" width="' + aTake + '" height="38" rx="6" fill="#0f766e"/>'
      + '    <rect x="' + aTake + '" y="0" width="' + aSocial + '" height="38" fill="#2563eb"/>'
      + '    <rect x="' + (aTake + aSocial) + '" y="0" width="' + aTax + '" height="38" rx="6" fill="#64748b"/>'
      + '    <text x="' + (barMaxW + 10) + '" y="24" font-size="12" font-weight="800" fill="#0f766e">' + res.patternA.takeHomeMan + '万</text>'
      + '  </g>'
      + '  <text x="12" y="92" font-size="11" fill="#475569">手取り ' + res.patternA.takeHomeMan + '万 ／ 社保 ' + res.patternA.totalSocialMan + '万 ／ 税金 ' + res.patternA.totalTaxMan + '万</text>'

      + '  <line x1="12" y1="108" x2="628" y2="108" stroke="#e2e8f0" stroke-dasharray="4 4"/>'

      + '  <text x="12" y="132" font-size="13" font-weight="800" fill="#0f172a">パターンB：マイクロ法人併用（維持費25万目安控除後 ' + res.patternB.takeHomeAfterAdvisorMan + '万円）</text>'
      + '  <g transform="translate(12, 144)">'
      + '    <rect x="0" y="0" width="' + bTake + '" height="38" rx="6" fill="#0d9488"/>'
      + '    <rect x="' + bTake + '" y="0" width="' + bSocial + '" height="38" fill="#2563eb"/>'
      + '    <rect x="' + (bTake + bSocial) + '" y="0" width="' + bTax + '" height="38" fill="#64748b"/>'
      + '    <rect x="' + (bTake + bSocial + bTax) + '" y="0" width="' + bMaint + '" height="38" rx="6" fill="#d97706"/>'
      + '    <text x="' + (barMaxW + 10) + '" y="24" font-size="12" font-weight="800" fill="#0d9488">' + res.patternB.takeHomeAfterAdvisorMan + '万</text>'
      + '  </g>'
      + '  <text x="12" y="200" font-size="11" fill="#475569">手取り ' + res.patternB.takeHomeAfterAdvisorMan + '万 ／ 社保(労使計) ' + res.patternB.totalSocialMan + '万 ／ 税金(均等割込) ' + res.patternB.totalTaxMan + '万 ／ 維持費目安 ' + res.patternB.advisorCostMidMan + '万</text>'

      + '  <g transform="translate(12, 214)">'
      + '    <rect x="0" y="0" width="10" height="10" rx="2" fill="#0f766e"/><text x="15" y="9" font-size="11" fill="#475569">最終手取り</text>'
      + '    <rect x="94" y="0" width="10" height="10" rx="2" fill="#2563eb"/><text x="109" y="9" font-size="11" fill="#475569">社会保険料</text>'
      + '    <rect x="190" y="0" width="10" height="10" rx="2" fill="#64748b"/><text x="205" y="9" font-size="11" fill="#475569">税金（均等割込）</text>'
      + '    <rect x="316" y="0" width="10" height="10" rx="2" fill="#d97706"/><text x="331" y="9" font-size="11" fill="#475569">法人維持費目安（税理士・決算等）</text>'
      + '  </g>'
      + '</svg>';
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

  function generateSummaryPng(res) {
    var canvas = el("summaryCanvas");
    canvas.width = 1200;
    canvas.height = 630;
    var ctx = canvas.getContext("2d");

    var grad = ctx.createLinearGradient(0, 0, 1200, 630);
    grad.addColorStop(0, "#0f172a");
    grad.addColorStop(1, "#134e4a");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1200, 630);

    ctx.fillStyle = "#ffffff";
    roundRect(ctx, 44, 44, 1112, 542, 24);
    ctx.fill();

    // ヘッダタグ
    ctx.fillStyle = "#f0fdfa";
    roundRect(ctx, 76, 72, 420, 38, 19);
    ctx.fill();
    ctx.fillStyle = "#0f766e";
    ctx.font = 'bold 18px "Hiragino Sans", "Yu Gothic UI", "Noto Sans JP", sans-serif';
    ctx.fillText(isDemoMode ? "個人事業主 vs マイクロ法人 概算比較（デモ）" : "個人事業主 vs マイクロ法人 概算比較結果", 94, 98);

    // 条件サマリー
    ctx.fillStyle = "#475569";
    ctx.font = 'bold 20px "Hiragino Sans", "Yu Gothic UI", "Noto Sans JP", sans-serif';
    ctx.fillText(
      "事業所得 " + res.input.businessIncome + "万円 ／ 青色控除 " + res.input.blueDeduction + "万円 ／ " + res.labels.household + " ／ 役員報酬 月" + res.input.officerMonthlySalary + "万円",
      76, 146
    );

    // 判定タイトル
    ctx.fillStyle = res.verdict.zone === "microcorp_consider" ? "#0f766e" : "#b45309";
    ctx.font = '900 34px "Hiragino Sans", "Yu Gothic UI", "Noto Sans JP", sans-serif';
    ctx.fillText("判定：" + res.verdict.badge, 76, 202);

    // 3KPIカード
    var netSign = res.diff.netDiffMidMan >= 0 ? "+" : "";
    var boxes = [
      { label: "A：個人事業主のみ 手取り", val: res.patternA.takeHomeMan + "万円", sub: "社保 " + res.patternA.totalSocialMan + "万 / 税 " + res.patternA.totalTaxMan + "万", color: "#334155" },
      { label: "B：法人併用（維持費25万込）", val: res.patternB.takeHomeAfterAdvisorMan + "万円", sub: "社保 " + res.patternB.totalSocialMan + "万 / 税 " + res.patternB.totalTaxMan + "万", color: "#0f766e" },
      { label: "維持費込み年間差額目安", val: netSign + res.diff.netDiffMidMan + "万円/年", sub: "維持費控除前: " + (res.diff.grossDiffMan >= 0 ? "+" : "") + res.diff.grossDiffMan + "万円", color: res.diff.netDiffMidMan >= 0 ? "#0f766e" : "#b45309" }
    ];
    boxes.forEach(function (b, idx) {
      var bx = 76 + idx * 356;
      ctx.fillStyle = "#f8fafc";
      ctx.strokeStyle = "#d8e3e0";
      ctx.lineWidth = 2;
      roundRect(ctx, bx, 232, 336, 152, 16);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#64748b";
      ctx.font = 'bold 18px "Hiragino Sans", "Yu Gothic UI", "Noto Sans JP", sans-serif';
      ctx.fillText(b.label, bx + 20, 268);

      ctx.fillStyle = b.color;
      ctx.font = '900 34px "Hiragino Sans", "Yu Gothic UI", "Noto Sans JP", sans-serif';
      ctx.fillText(b.val, bx + 20, 324);

      ctx.fillStyle = "#475569";
      ctx.font = '16px "Hiragino Sans", "Yu Gothic UI", "Noto Sans JP", sans-serif';
      ctx.fillText(b.sub, bx + 20, 362);
    });

    // 補足レンジ
    ctx.fillStyle = "#0f172a";
    ctx.font = 'bold 19px "Hiragino Sans", "Yu Gothic UI", "Noto Sans JP", sans-serif';
    ctx.fillText(
      "法人維持コスト（年20〜30万円）変動時の実質差額レンジ： "
      + (res.diff.netDiffConservativeMan >= 0 ? "+" : "") + res.diff.netDiffConservativeMan + "万円 〜 "
      + (res.diff.netDiffOptimisticMan >= 0 ? "+" : "") + res.diff.netDiffOptimisticMan + "万円 / 年",
      76, 440
    );

    // 必須免責
    ctx.fillStyle = "#fffbeb";
    ctx.strokeStyle = "#fde68a";
    roundRect(ctx, 76, 470, 1048, 86, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#78350f";
    ctx.font = 'bold 15px "Hiragino Sans", "Yu Gothic UI", "Noto Sans JP", sans-serif';
    ctx.fillText("※2026年一般公開基準に基づく一般的な概算シミュレーションです。個別の税務判断・節税助言・", 94, 504);
    ctx.fillText("  確定申告や法人設立の可否判定を行うものではありません。具体的な税務判断は税理士へご相談ください。", 94, 532);

    var dataUrl = canvas.toDataURL("image/png");
    var preview = el("canvasPreviewWrap");
    preview.innerHTML = '<img src="' + dataUrl + '" alt="比較結果サマリー画像プレビュー">';
    preview.classList.remove("hidden");

    var dl = el("btnDownloadPng");
    dl.href = dataUrl;
    dl.download = "sole-vs-microcorp-simulation-result.png";
    dl.classList.remove("hidden");
  }

  function renderResult() {
    var res = window.Tool2Calc.simulate(state.answers);
    state.lastResult = res;

    el("wizardCard").classList.add("hidden");
    el("resultSection").classList.remove("hidden");

    var vBox = el("verdictBox");
    vBox.classList.remove("zone-sole", "zone-breakeven");
    if (res.verdict.zone === "sole_recommended") vBox.classList.add("zone-sole");
    if (res.verdict.zone === "breakeven") vBox.classList.add("zone-breakeven");

    el("verdictBadge").textContent = res.verdict.badge;
    el("verdictTitle").textContent = res.verdict.title;
    el("verdictComment").textContent = res.verdict.comment;

    var gSign = res.diff.grossDiffMan >= 0 ? "+" : "";
    el("kpiGrossDiff").textContent = gSign + res.diff.grossDiffMan + "万円/年";
    el("kpiGrossDiff").className = "kpi-val num " + (res.diff.grossDiffMan >= 0 ? "positive" : "negative");
    el("kpiGrossDiffSub").textContent = "均等割7万控除後・顧問費控除前";

    var nSign = res.diff.netDiffMidMan >= 0 ? "+" : "";
    el("kpiNetDiff").textContent = nSign + res.diff.netDiffMidMan + "万円/年";
    el("kpiNetDiff").className = "kpi-val num " + (res.diff.netDiffMidMan >= 0 ? "positive" : "negative");
    el("kpiNetDiffSub").textContent = "維持費20〜30万変動時: "
      + (res.diff.netDiffConservativeMan >= 0 ? "+" : "") + res.diff.netDiffConservativeMan
      + "〜" + (res.diff.netDiffOptimisticMan >= 0 ? "+" : "") + res.diff.netDiffOptimisticMan + "万円";

    var sSign = res.diff.socialSavingMan >= 0 ? "-" : "+";
    el("kpiSocialSaving").textContent = (res.diff.socialSavingMan >= 0 ? "約" + res.diff.socialSavingMan + "万円 軽減" : "約" + Math.abs(res.diff.socialSavingMan) + "万円 増");
    el("kpiSocialSaving").className = "kpi-val num " + (res.diff.socialSavingMan >= 0 ? "positive" : "negative");
    el("kpiSocialSavingSub").textContent = "健保下限 " + res.patternB.healthBaseMonthlyMan + "万 / 厚年下限 " + res.patternB.pensionBaseMonthlyMan + "万 反映";

    el("stackedSvgHolder").innerHTML = renderStackedBarSvg(res);

    el("breakdownBody").innerHTML = ''
      + '<tr><td>年間事業所得（売上−経費）</td><td class="num">' + res.input.businessIncome + '万円</td><td class="num">' + res.input.businessIncome + '万円</td></tr>'
      + '<tr><td>所得税（復興特別税含む）</td><td class="num">-' + res.patternA.incomeTaxMan + '万円</td><td class="num">-' + res.patternB.incomeTaxMan + '万円</td></tr>'
      + '<tr><td>住民税（個人）</td><td class="num">-' + res.patternA.residentTaxMan + '万円</td><td class="num">-' + res.patternB.residentTaxMan + '万円</td></tr>'
      + '<tr><td>個人事業税目安（5%標準）</td><td class="num">-' + res.patternA.businessTaxMan + '万円</td><td class="num">-' + res.patternB.businessTaxMan + '万円</td></tr>'
      + '<tr><td>法人住民税 均等割目安</td><td class="num">0万円</td><td class="num">-' + res.patternB.corpPerCapitaTaxMan + '万円</td></tr>'
      + '<tr><td>社会保険料（年金・健康保険計）</td><td class="num">-' + res.patternA.totalSocialMan + '万円</td><td class="num">-' + res.patternB.totalSocialMan + '万円</td></tr>'
      + '<tr class="sub-total-row"><td>税・社保控除後の手取り目安</td><td class="num">' + res.patternA.takeHomeMan + '万円</td><td class="num">' + res.patternB.takeHomeBeforeAdvisorMan + '万円</td></tr>'
      + '<tr><td>法人維持コスト目安（税理士決算・事務）</td><td class="num">0万円</td><td class="num">-' + res.patternB.advisorCostMidMan + '万円<br><small style="color:#64748b;font-weight:400;">目安' + res.patternB.advisorCostRangeText + '</small></td></tr>'
      + '<tr class="total-row"><td>維持費込み 実質手取り目安</td><td class="num">' + res.patternA.takeHomeMan + '万円</td><td class="num">' + res.patternB.takeHomeAfterAdvisorMan + '万円</td></tr>';

    generateSummaryPng(res);

    // 1ソース・2モード切り替え（DOMレベル完全分離）
    var modeSlot = el("modeDynamicSlot");
    modeSlot.innerHTML = "";

    if (isDemoMode) {
      var cleanJson = JSON.stringify(buildSanitizedDemoConfig(state.config), null, 2);
      var panel = document.createElement("section");
      panel.className = "demo-panel";
      panel.setAttribute("data-testid", "demo-config-panel");
      panel.innerHTML = ''
        + '<div class="demo-panel-head">'
        + '  <span class="demo-panel-title">技術デモ機能：config.json 設定分離プレビュー（外部誘導なし）</span>'
        + '  <button type="button" id="btnToggleConfig" class="btn btn-secondary" style="min-height:44px;padding:8px 14px;font-size:0.84rem;" aria-expanded="false">config.json を表示する</button>'
        + '</div>'
        + '<p style="margin:8px 0 0;font-size:0.82rem;color:#3730a3;">プログラムを改変せず、設定JSONを差し替えるだけで設問・選択肢・判定分岐・免責文言を更新できる構造です。</p>'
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
      var recCfg = state.config.recommendations;
      var matched = res.recommendationKeys
        .map(function (k) { return recCfg.items[k]; })
        .filter(Boolean);

      var sec = document.createElement("section");
      sec.className = "rec-section";
      sec.setAttribute("data-testid", "live-recommendations");
      sec.innerHTML = ''
        + '<div class="rec-header">'
        + '  <h3>試算結果に応じた次の確認・比較記事</h3>'
        + '  <span class="pr-tag">PR</span>'
        + '</div>'
        + '<p class="pr-note">' + escapeHtml(recCfg.prNotice) + '</p>'
        + '<div class="rec-list">'
        + matched.map(function (item) {
            return '<article class="rec-card">'
              + '<span class="rec-badge">' + escapeHtml(item.badge) + '</span>'
              + '<h4>' + escapeHtml(item.title) + '</h4>'
              + '<p>' + escapeHtml(item.description) + '</p>'
              + '<a class="btn btn-next" href="' + escapeHtml(item.url) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(item.ctaText) + '</a>'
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
    el("heroMandatoryDisclaimer").textContent = cfg.disclaimer.mandatory;
    el("resultMandatoryDisclaimer").textContent = cfg.disclaimer.mandatory;
    el("resultSupplementDisclaimer").textContent = cfg.disclaimer.supplement;
    el("footerMandatoryDisclaimer").textContent = cfg.disclaimer.mandatory;
    renderFaqs();
    initEvents();
    renderStep();
  });
})();
