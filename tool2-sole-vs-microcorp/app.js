(function () {
  "use strict";

  var FALLBACK_CONFIG = {
    appId: "tool2-sole-vs-microcorp",
    toolId: "sole_vs_microcorp_simulator",
    version: "1.1.0",
    updatedAt: "2026-12-15",
    title: "個人事業主 vs マイクロ法人 社会保険・手取り概算比較シミュレーター",
    shortTitle: "個人事業主 vs マイクロ法人比較",
    subtitle: "5問・30秒・登録不要。事業所得と役員報酬の条件から、税金・社会保険料・法人維持費を含めた損益分岐を誠実に概算比較します。",
    primaryCtaText: "自分の手取り差額を試算する →",
    estimatedTime: "約30秒（全5問）",
    privacyNote: "登録不要・個人情報入力なし（ブラウザ内完結計算）",
    modeConfig: {
      demoQueryParam: "mode",
      demoQueryValue: "demo",
      hideExternalCtaInDemoMode: true,
      demoFallbackNotice: {
        badge: "デモモード表示中",
        headline: "診断結果に応じた個別のご案内エリア（サンプル）",
        body: "※デモモード：本番導入時は、診断結果のタイプに合わせて貴社のお問い合わせフォーム、予約ページ、公式LINE、サービス案内記事などへ自動で誘導を出し分けられます。",
        ctaLabel: "貴社のお問い合わせ・予約ページへ（デモボタン）",
        ctaDisabled: true
      }
    },
    commonUxHints: {
      prBadge: "PR",
      standardBrowserTip: "スマートフォンからご覧の方は、アプリ内画面ではなく Safari や Chrome などの標準ブラウザで開くとページの閲覧や申込フォームの入力がスムーズです。",
      prDisclosure: "※リンク先の解説記事にはプロモーション（広告）が含まれる場合があります。各相談窓口の利用・相談自体は無料です。"
    },
    disclaimer: {
      mandatory: "本シミュレーターの試算結果は、一般公開されている税率・社会保険料率にもとづく概算比較の目安であり、税理士法第2条に定める個別の税務相談・税務代理・税務書類作成、社会保険労務士業務、または金融商品取引法上の投資助言を行うものではありません。実際の設立・申告・加入手続きや個別判断は、必ず税理士・社会保険労務士・年金事務所・税務署等の専門家・公的機関へご確認ください。",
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
          { value: "0", label: "白色申告・控除なし（開業準備中含む）", desc: "青色申告特別控除を適用していない・これから開業準備をする場合" }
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
    routes: [
      {
        routeId: "T1_MICROCORP_ADVANTAGE", priority: 10, status: "live",
        match: { resultPattern: ["microcorp_advantage"] },
        resultTagline: "マイクロ法人化の検討余地あり｜法人会計の仕組みと税理士への事前相談が近道",
        primary: { title: "マネーフォワード クラウド確定申告とクラウド会計の違い｜個人事業主・副業とマイクロ法人の選び方", noteUrl: "https://note.com/kakei_tenken_lab/n/nf25c5c07fa90", ctaLabel: "マイクロ法人の会計準備と税理士への無料相談手順を見る →", microCopy: "個人と法人の帳簿の違い・税理士探しの確認ポイントを整理" },
        secondary: { title: "確定申告は自分でやる？税理士に任せる？判断の3基準と相談前に確認すること", noteUrl: "https://note.com/kakei_tenken_lab/n/n7d675521bc8b", ctaLabel: "税理士に任せるべきかの3基準と顧問見直しの手順も見る →" },
        preCheckItems: ["法人と個人事業は別会計になるため、決算や顧問を税理士へ相談するか方針を決めること", "税理士紹介窓口を使う際は、送信後の確認連絡（電話・メール）に出られる連絡先を入れること", "個別の税務判断・設立可否は必ず税理士等の専門家へ確認すること"]
      },
      {
        routeId: "T2_SOLE_PROPRIETOR_OPTIMIZE", priority: 20, status: "live",
        match: { resultPattern: ["sole_proprietor_optimize"] },
        resultTagline: "個人事業主のまま最適化が有力｜青色申告の自動化か税理士委託かを3基準で判断",
        primary: { title: "確定申告は自分でやる？税理士に任せる？判断の3基準と相談前に確認すること", noteUrl: "https://note.com/kakei_tenken_lab/n/n7d675521bc8b", ctaLabel: "自分で申告するか税理士に任せるか、3つの基準で確かめる →", microCopy: "時間・記録の整い具合・判断の不安から最適な進め方が分かります" },
        secondary: { title: "個人事業主・副業の年末「領収書PDF×クレカ明細」突合チェックリスト", noteUrl: "https://note.com/kakei_tenken_lab/n/n31a0af1f4e47", ctaLabel: "二重計上・領収書漏れを防ぐ実務チェックリストを見る →" },
        preCheckItems: ["1年分の領収書とクレジットカード明細がそろっているか確認すること", "個人事業主は「法人向け会計」ではなく「個人向け確定申告」を選ぶこと", "迷う経費や按分が多い場合は早めに税理士へ相談する選択肢も比べること"]
      },
      {
        routeId: "T3_PRE_LAUNCH_OPENING", priority: 30, status: "live",
        match: { resultPattern: ["pre_launch_opening"] },
        resultTagline: "開業準備・副業拡大フェーズ｜開業届と青色申告の準備順番からスタート",
        primary: { title: "マネーフォワード クラウド確定申告とクラウド会計の違い｜開業届から始める順番", noteUrl: "https://note.com/kakei_tenken_lab/n/nf25c5c07fa90", ctaLabel: "開業届・青色申告承認申請書から始める正しい順番を見る →", microCopy: "個人開業・確定申告・法人化の分かれ道を1記事で整理" },
        secondary: { title: "確定申告の前にそろえる記録は5つ｜明細と領収書を1枚の表に並べる手順", noteUrl: "https://note.com/kakei_tenken_lab/n/n0ce5744aef70", ctaLabel: "開業初年度にそろえる5つの記録と表の作り方を確認する →" },
        preCheckItems: ["開業日から2か月以内など青色申告承認申請書の提出期限を国税庁案内で確認すること", "事業用の口座とクレジットカードを私用と分けておくと記帳が楽になること", "法人設立手続きと個人の開業届は別手続きであることを押さえること"]
      },
      {
        routeId: "T4_HOUSEHOLD_CASHFLOW_FP_FIRST", priority: 40, status: "live",
        match: { resultPattern: ["household_cashflow_fp_first"] },
        resultTagline: "まずは家計全体のキャッシュフロー点検｜教育費・老後資金・新NISA/iDeCoをFPと整理",
        primary: { title: "年末の家計見直しと新NISA・iDeCo、FP無料相談で何を聞けばいい？準備リスト", noteUrl: "https://note.com/kakei_tenken_lab/n/nba964610fe97", ctaLabel: "自分の家計と資産形成プランをFPに無料オンライン相談する手順を見る →", microCopy: "自宅からオンラインで無料相談／聞くべき5つの質問メモ付き" },
        secondary: { title: "教育費と老後資金、どちらを先に準備する？時期を3枚の表に書き出す家計シート", noteUrl: "https://note.com/kakei_tenken_lab/n/n5a7f15ba9e2b", ctaLabel: "3枚の家計シートで教育費と老後資金の優先順位を整理する →" },
        preCheckItems: ["毎月の固定費・ライフイベントの時期・現在の預貯金をざっくりメモしておくこと", "FP相談は情報提供・家計整理の場であり、納得しない商品を契約する必要はないこと", "対象条件・相談形式の詳細は申込み前に公式サイトで確認すること"]
      },
      {
        routeId: "T5_FIXED_COST_INSURANCE_REVIEW", priority: 50, status: "live",
        match: { resultPattern: ["fixed_cost_insurance_review"] },
        resultTagline: "固定費・生命保険の点検から手取り余力を増やすタイプ",
        primary: { title: "教育費と老後資金、どちらを先に準備する？時期を3枚の表に書き出す家計シート", noteUrl: "https://note.com/kakei_tenken_lab/n/n5a7f15ba9e2b", ctaLabel: "固定費と将来の支出を3枚の表に並べて無料相談の準備をする →", microCopy: "固定費・保険・積立の優先順位をオンラインFP相談で整理" },
        secondary: { title: "固定費の棚卸しチェックリスト｜何から確認する？まず4つを並べる「棚卸し」から", noteUrl: "https://note.com/kakei_tenken_lab/n/nf3a7e4e4bb4a", ctaLabel: "保険・通信・光熱費・サブスクの4項目棚卸しチェックリストを見る →", noteStatus: "ready_after_patch" },
        preCheckItems: ["現在加入中の保険証券や毎月の固定費引き落とし明細を手元に並べておくこと", "提案を受けた場合はその場で即決せず持ち帰って検討する方針を決めておくこと", "利用条件の詳細は申込み前に公式サイトで確認すること"]
      }
    ],
    analyticsEvents: {
      simulatorStart: "sim_start",
      stepComplete: "sim_step_complete",
      resultViewed: "sim_result_view",
      primaryCtaClick: "sim_cta_primary_click",
      secondaryCtaClick: "sim_cta_secondary_click",
      resultImageSaved: "sim_result_image_save"
    },
    faqs: [
      {
        "q": "役員報酬を月額4.5万円にしても社会保険料がゼロにならないのはなぜですか？",
        "a": "協会けんぽ・厚生年金には最低の標準報酬月額等級（健康保険5.8万円、厚生年金8.8万円）が定められているため、報酬がそれ未満でも最低等級ベースの保険料が発生します。本ツールではこの最低等級を反映して試算しています。"
      },
      {
        "q": "法人維持コスト（年20〜30万円目安）には何が含まれますか？",
        "a": "法人住民税の均等割（年7万円目安）は税金枠に別途計上したうえで、税理士への法人決算申告料・顧問料・法人向け会計ソフト利用料などの一般的な年間事務維持コストを中央値25万円（目安20〜30万円）として損益分岐判定に織り込んでいます。"
      },
      {
        "q": "マイクロ法人を作れば誰でも必ずお得になりますか？",
        "a": "いいえ。事業所得が比較的低い場合や、法人・個人の事業区分が曖昧な場合は、法人住民税均等割や決算維持費の負担が上回り、個人事業主のまま青色申告65万円控除を活用するほうが有利なケースが多くあります。具体的な可否は必ず税理士へご相談ください。"
      },
      {
        "q": "将来の年金額や配偶者の扶養（第3号被保険者）への影響は反映されますか？",
        "a": "世帯構成の選択に応じて国民年金の人数差や扶養前提の社会保険料差を概算モデルへ織り込んでいます。なお、厚生年金は最低等級ベースでの加入となるため将来の老齢厚生年金額は標準報酬月額に応じて変動します。詳細は年金事務所・社労士へご確認ください。"
      },
      {
        "q": "入力した事業所得や家族構成などのデータは外部に送信されますか？",
        "a": "いいえ。すべての計算、SVG比較グラフ描画、PNG結果画像の生成はお使いのブラウザ内のみで完結し、個人情報の入力や外部サーバーへのデータ送信は一切行いません。"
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

  function trackEvent(eventKey, payload) {
    if (!state.config || !state.config.analyticsEvents) return;
    var eventName = state.config.analyticsEvents[eventKey];
    if (!eventName) return;
    var data = Object.assign({ event: eventName, tool_id: state.config.toolId || state.config.appId }, payload || {});
    if (Array.isArray(window.dataLayer)) {
      window.dataLayer.push(data);
    }
    if (typeof window.gtag === "function") {
      window.gtag("event", eventName, payload || {});
    }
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
      toolId: cfg.toolId,
      version: cfg.version,
      mode: "demo (external links & disclosure cards removed at DOM level)",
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
        description: "導入先サイトの問い合わせ・個別相談予約・公式LINE導線を診断パターン別に自動出し分け可能",
        routeCount: 5,
        patterns: [
          "microcorp_advantage",
          "sole_proprietor_optimize",
          "pre_launch_opening",
          "household_cashflow_fp_first",
          "fixed_cost_insurance_review"
        ]
      },
      analyticsEvents: cfg.analyticsEvents,
      disclaimer: cfg.disclaimer
    };
  }

  function renderHeaderBadges() {
    var slot = el("headerModeSlot");
    if (!slot) return;
    if (isDemoMode) {
      var badgeText = (state.config && state.config.modeConfig && state.config.modeConfig.demoFallbackNotice && state.config.modeConfig.demoFallbackNotice.badge)
        ? state.config.modeConfig.demoFallbackNotice.badge + "（外部誘導なし）"
        : "デモモード表示中（外部誘導なし）";
      slot.innerHTML = '<span class="badge-demo" data-testid="demo-badge">' + escapeHtml(badgeText) + '</span>';
    } else {
      slot.innerHTML = '<span class="badge-free">無料・30秒概算</span>';
    }
  }

  function renderFaqs() {
    var faqList = el("faqList");
    if (!faqList || !state.config || !state.config.faqs) return;
    faqList.innerHTML = state.config.faqs.map(function (item, idx) {
      return (
        '<details class="faq-item"' + (idx === 0 ? " open" : "") + ">" +
          "<summary>" + escapeHtml(item.q) + "</summary>" +
          "<p>" + escapeHtml(item.a) + "</p>" +
        "</details>"
      );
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

  function renderStackedBarSvg(res) {
    var totalIncome = Math.max(res.input.businessIncome, 100);
    var barMaxW = 520;
    var toW = function (val) { return Math.max(0, Math.round((val / totalIncome) * barMaxW)); };

    var aTake = toW(res.patternA.takeHomeMan);
    var aSocial = toW(res.patternA.totalSocialMan);
    var aTax = Math.max(4, barMaxW - aTake - aSocial);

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

    ctx.fillStyle = "#f0fdfa";
    roundRect(ctx, 76, 72, 420, 38, 19);
    ctx.fill();
    ctx.fillStyle = "#0f766e";
    ctx.font = 'bold 18px "Hiragino Sans", "Yu Gothic UI", "Noto Sans JP", sans-serif';
    ctx.fillText(isDemoMode ? "個人事業主 vs マイクロ法人 概算比較（デモ）" : "個人事業主 vs マイクロ法人 概算比較結果", 94, 98);

    ctx.fillStyle = "#475569";
    ctx.font = 'bold 20px "Hiragino Sans", "Yu Gothic UI", "Noto Sans JP", sans-serif';
    ctx.fillText(
      "事業所得 " + res.input.businessIncome + "万円 ／ 青色控除 " + res.input.blueDeduction + "万円 ／ " + res.labels.household + " ／ 役員報酬 月" + res.input.officerMonthlySalary + "万円",
      76, 146
    );

    ctx.fillStyle = res.verdict.zone === "microcorp_consider" ? "#0f766e" : "#b45309";
    ctx.font = '900 34px "Hiragino Sans", "Yu Gothic UI", "Noto Sans JP", sans-serif';
    ctx.fillText("判定：" + res.verdict.badge, 76, 202);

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

    ctx.fillStyle = "#0f172a";
    ctx.font = 'bold 19px "Hiragino Sans", "Yu Gothic UI", "Noto Sans JP", sans-serif';
    ctx.fillText(
      "法人維持コスト（年20〜30万円）変動時の実質差額レンジ： "
      + (res.diff.netDiffConservativeMan >= 0 ? "+" : "") + res.diff.netDiffConservativeMan + "万円 〜 "
      + (res.diff.netDiffOptimisticMan >= 0 ? "+" : "") + res.diff.netDiffOptimisticMan + "万円 / 年",
      76, 440
    );

    ctx.fillStyle = "#fffbeb";
    ctx.strokeStyle = "#fde68a";
    roundRect(ctx, 76, 470, 1048, 86, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#78350f";
    ctx.font = 'bold 15px "Hiragino Sans", "Yu Gothic UI", "Noto Sans JP", sans-serif';
    ctx.fillText("※一般公開税率・社会保険料率による概算比較の目安であり、税理士法・社労士法・金商法上の業務・助言ではありません。", 94, 504);
    ctx.fillText("  実際の設立・申告・加入手続きや個別判断は、必ず税理士・社会保険労務士・公的機関へご確認ください。", 94, 532);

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
    var cfg = state.config;
    var res = window.Tool2Calc.simulate(state.answers, isDemoMode ? null : cfg.routes);
    state.lastResult = res;

    trackEvent("resultViewed", { route_id: res.routeId, result_pattern: res.resultPattern, demo_mode: isDemoMode });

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
      var notice = (cfg.modeConfig && cfg.modeConfig.demoFallbackNotice) || {
        badge: "デモモード表示中",
        headline: "診断結果に応じた個別のご案内エリア（サンプル）",
        body: "※デモモード：本番導入時は、診断結果のタイプに合わせて貴社のお問い合わせフォーム、予約ページ、公式LINE、サービス案内記事などへ自動で誘導を出し分けられます。",
        ctaLabel: "貴社のお問い合わせ・予約ページへ（デモボタン）",
        ctaDisabled: true
      };

      var demoBox = document.createElement("section");
      demoBox.className = "demo-fallback-box";
      demoBox.setAttribute("data-testid", "demo-fallback-notice");
      demoBox.innerHTML = ''
        + '<span class="demo-fallback-badge">' + escapeHtml(notice.badge) + '</span>'
        + '<h3>' + escapeHtml(notice.headline) + '</h3>'
        + '<p>' + escapeHtml(notice.body) + '</p>'
        + '<button type="button" class="btn btn-demo-disabled" data-testid="demo-disabled-cta" disabled aria-disabled="true">' + escapeHtml(notice.ctaLabel) + '</button>';
      modeSlot.appendChild(demoBox);

      var cleanJson = JSON.stringify(buildSanitizedDemoConfig(cfg), null, 2);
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
      var route = res.resolvedRoute;
      var ux = cfg.commonUxHints || {};
      if (route && route.primary) {
        var sec = document.createElement("section");
        sec.className = "rec-section";
        sec.setAttribute("data-testid", "live-recommendations");
        sec.setAttribute("data-route-id", route.routeId);

        var badgeHtml = ux.prBadge ? '<span class="pr-tag">' + escapeHtml(ux.prBadge) + '</span>' : '';
        var prNoteHtml = ux.prDisclosure ? '<p class="pr-note" data-testid="pr-disclosure">' + escapeHtml(ux.prDisclosure) + '</p>' : '';

        var taglineHtml = route.resultTagline
          ? '<div class="route-tagline-box" data-testid="route-tagline">'
            + '<span class="route-tagline-label">試算結果に応じたおすすめステップ</span>'
            + '<p class="route-tagline-text">' + escapeHtml(route.resultTagline) + '</p>'
            + '</div>'
          : '';

        var preCheckHtml = Array.isArray(route.preCheckItems) && route.preCheckItems.length > 0
          ? '<div class="precheck-box" data-testid="pre-check-items">'
            + '<p class="precheck-title">相談・手続き前に確認しておきたい3点</p>'
            + '<ul class="precheck-list">'
            + route.preCheckItems.map(function (item) {
                return '<li>' + escapeHtml(item) + '</li>';
              }).join("")
            + '</ul>'
            + '</div>'
          : '';

        var secondaryHtml = route.secondary
          ? '<div class="rec-secondary-card" data-testid="secondary-cta">'
            + '<span class="rec-secondary-label">あわせて確認したいサブガイド</span>'
            + '<p class="rec-secondary-title">' + escapeHtml(route.secondary.title) + '</p>'
            + '<a id="secondaryCtaLink" class="rec-secondary-link" href="' + escapeHtml(route.secondary.noteUrl) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(route.secondary.ctaLabel) + '</a>'
            + '</div>'
          : '';

        var browserTipHtml = ux.standardBrowserTip
          ? '<p class="browser-tip" data-testid="standard-browser-tip">' + escapeHtml(ux.standardBrowserTip) + '</p>'
          : '';

        sec.innerHTML = ''
          + '<div class="rec-header">'
          + '  <h3>試算結果に応じた次の確認・解説ガイド</h3>'
          + badgeHtml
          + '</div>'
          + prNoteHtml
          + taglineHtml
          + '<article class="rec-primary-card">'
          + '  <span class="rec-badge">試算結果マッチガイド</span>'
          + '  <h4>' + escapeHtml(route.primary.title) + '</h4>'
          + '  <a id="primaryCtaLink" class="btn btn-next" data-testid="primary-cta" href="' + escapeHtml(route.primary.noteUrl) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(route.primary.ctaLabel) + '</a>'
          + (route.primary.microCopy ? '  <p class="cta-microcopy">' + escapeHtml(route.primary.microCopy) + '</p>' : '')
          + '</article>'
          + preCheckHtml
          + secondaryHtml
          + browserTipHtml;

        modeSlot.appendChild(sec);

        var pLink = el("primaryCtaLink");
        if (pLink) {
          pLink.addEventListener("click", function () {
            trackEvent("primaryCtaClick", { route_id: route.routeId });
          });
        }
        var sLink = el("secondaryCtaLink");
        if (sLink) {
          sLink.addEventListener("click", function () {
            trackEvent("secondaryCtaClick", { route_id: route.routeId });
          });
        }
      }
    }

    el("resultSection").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function initEvents() {
    el("heroStartBtn").addEventListener("click", function () {
      trackEvent("simulatorStart", { demo_mode: isDemoMode });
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
      trackEvent("stepComplete", { step: state.stepIndex + 1 });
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

    el("btnDownloadPng").addEventListener("click", function () {
      trackEvent("resultImageSaved", { route_id: state.lastResult ? state.lastResult.routeId : "" });
    });
  }

  function stripLiveOnlyForDemo() {
    if (!isDemoMode) return;
    var selectors = ['[data-live-only="true"]', '.live-only', '.breadcrumb', '.cross-tool-section'];
    for (var s = 0; s < selectors.length; s++) {
      var nodes = document.querySelectorAll(selectors[s]);
      for (var i = 0; i < nodes.length; i++) {
        if (nodes[i] && typeof nodes[i].remove === "function") {
          nodes[i].remove();
        }
      }
    }
  }

  stripLiveOnlyForDemo();
  loadConfig().then(function (cfg) {
    stripLiveOnlyForDemo();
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
    (function () {
      var _p = new URLSearchParams(window.location.search || "");
      var _isDemo = window.APP_FORCE_DEMO === true || _p.get("mode") === "demo";
      if (!_isDemo) return;
      try { renderResult(); } catch (_e) {}
      var _res = document.getElementById("resultSection");
      if (_res && !_res.querySelector('[data-testid="demo-config-preview"]')) {
        var _raw = (cfg) || {};
        var _safe = {
          toolId: "tool2-sole-vs-microcorp",
          mode: "demo_clean_isolated",
          schemaVersion: _raw.schemaVersion || "1.0.0",
          title: (_raw.meta && _raw.meta.title) || _raw.title || "tool2-sole-vs-microcorp",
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
  });
})();
