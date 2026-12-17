(function () {
  "use strict";

  var _autoAdvanceTimer = null;
  function _cancelAutoAdvance() {
    if (_autoAdvanceTimer) {
      clearTimeout(_autoAdvanceTimer);
      _autoAdvanceTimer = null;
    }
  }
  function _scheduleAutoAdvance() {
    _cancelAutoAdvance();
    _autoAdvanceTimer = setTimeout(function () {
      _autoAdvanceTimer = null;
      var nb = document.getElementById("nextBtn");
      if (nb && !nb.disabled) {
        nb.click();
      }
    }, 180);
  }


  var FALLBACK_CONFIG = {
    appId: "tool4-fp-household",
    toolId: "fp_household_retirement_simulator",
    version: "1.0.0",
    updatedAt: "2026-12-15",
    title: "家計・固定費＆老後資金30秒診断シミュレーター",
    shortTitle: "家計・固定費＆老後資金30秒診断",
    subtitle: "全5問・30秒・登録不要。年代・世帯構成・手取り・固定費比率・積立状況から、年間の固定費見直し余地・65歳時点の概算資産推移・5軸バランスと次の一歩をブラウザ内で即時可視化します。",
    primaryCtaText: "30秒で自分の家計と65歳資金を診断する →",
    estimatedTime: "全5問・約30秒",
    privacyNote: "登録不要・個人情報入力なし・ブラウザ内完結計算",
    modeConfig: {
      demoQueryParam: "mode",
      demoQueryValue: "demo",
      hideExternalCtaInDemoMode: true,
      demoFallbackNotice: {
        badge: "デモモード表示中",
        headline: "診断結果に応じた個別のご案内エリア（サンプル枠）",
        body: "※デモモード：本番導入時は、診断結果のタイプに合わせて導入先サイトのお問い合わせフォーム、FP無料相談予約ページ、公式LINE、解説記事などへ自動で誘導を出し分けられます。",
        ctaLabel: "導入先サイトの問い合わせ・予約ページへ（デモボタン）",
        ctaDisabled: true
      }
    },
    commonUxHints: {
      prBadge: "PR",
      prNotice: "本セクションにはプロモーション（広告）が含まれる公開解説記事への案内リンクを掲載しています。比較・検討の参考情報としてご覧ください。",
      standardBrowserTip: "スマートフォンからご覧の方は、アプリ内画面ではなく Safari や Chrome などの標準ブラウザで開くとページの閲覧や申込フォームの入力がスムーズです。",
      fallbackTopUrl: "https://note.com/kakei_tenken_lab"
    },
    disclaimer: {
      mandatory: "本シミュレーターの診断・試算結果は、一般公開されている統計モデルおよび標準前提（想定利回り・平均固定費比率等）に基づく概算シミュレーションであり、個別の保険募集・金融商品取引の勧誘・投資助言・税務判断を行うものではありません。将来の運用成果や受取額を保証するものではなく、実際の契約・運用・税務手続きは必ず金融機関・保険会社・ファイナンシャルプランナー・税理士等の専門家および各公的機関の最新情報をご確認ください。",
      assumptionNote: "改善後コースの想定年利3.5%および固定費見直し余地（4大項目目安）は元本・成果を保証しない試算前提です。実際の利回り・物価変動・税金・公的年金・退職金等は世帯条件により大きく異なります。"
    },
    questions: [
      {
        id: "ageBand",
        step: 1,
        title: "現在の年代を教えてください",
        help: "65歳までの残存期間と年代別の標準初期資産モデルをもとに資産推移を概算します。",
        type: "cards",
        options: [
          { value: "under_29", label: "20代", desc: "65歳まで約38年｜時間を味方にした長期積立・固定費体質づくりに有利な時期" },
          { value: "age_30s", label: "30代", desc: "65歳まで約30年｜結婚・住宅・教育と資産形成の土台を同時に整える時期" },
          { value: "age_40s", label: "40代", desc: "65歳まで約20年｜固定費の肥大化を見直し、教育費と老後資金を両立する時期" },
          { value: "age_50s", label: "50代", desc: "65歳まで約11年｜老後資金のラストスパートと保険・住宅支出の棚卸し期" },
          { value: "age_60plus", label: "60歳〜", desc: "セカンドライフ移行期｜固定費圧縮と取り崩し・防衛資金のバランス点検期" }
        ]
      },
      {
        id: "householdType",
        step: 2,
        title: "現在の世帯構成に近いものを選んでください",
        help: "世帯タイプごとの一般的な65歳目標資産目安（1,500万〜3,000万円）と優先課題を反映します。",
        type: "cards",
        options: [
          { value: "single", label: "単身世帯", desc: "65歳目標目安 1,500万円｜自分のペースで固定費と積立を最適化しやすい構成" },
          { value: "couple", label: "夫婦2人世帯", desc: "65歳目標目安 2,200万円｜2人分の固定費・保障の重複整理と老後設計が鍵" },
          { value: "family_young", label: "子どもあり・未就学〜小学生", desc: "65歳目標目安 2,800万円｜将来の教育費ピークに備えた早めの配分設計が重要" },
          { value: "family_student", label: "子どもあり・中高大進学控え", desc: "65歳目標目安 3,000万円｜教育費と老後資金の優先順位・固定費見直しが急務" }
        ]
      },
      {
        id: "monthlyTakeHome",
        step: 3,
        title: "世帯の月間手取り収入の目安はどのくらいですか？",
        help: "スライダーまたはプリセットボタンで、ボーナスを除いた月々の手取り合計に近い金額をお選びください（15万〜120万円/月）。",
        type: "slider",
        min: 15,
        max: 120,
        stepValue: 5,
        defaultValue: 40,
        unit: "万円/月",
        presets: [25, 35, 45, 60, 80]
      },
      {
        id: "fixedCostBand",
        step: 4,
        title: "手取りに対する毎月の固定費比率はどのくらいですか？",
        help: "住居費・保険料・通信費・光熱費・サブスク・車関連など、毎月ほぼ自動で出ていく支出の合計目安です。",
        type: "cards",
        options: [
          { value: "lean", label: "手取り40%未満", desc: "かなりスリムな家計体質。毎月の貯蓄・投資へ回す余力を確保しやすい状態" },
          { value: "standard", label: "手取り40〜55%前後", desc: "平均的な固定費水準。保険・通信・光熱費の点検でさらに余力を伸ばせる状態" },
          { value: "heavy", label: "手取り55〜70%前後", desc: "固定費がやや重め。4大固定費の棚卸しで年間10万円以上の余地が出やすい水準" },
          { value: "very_heavy", label: "手取り70%超", desc: "固定費が家計を圧迫しやすい水準。最優先で固定費を見直すと改善効果が大" }
        ]
      },
      {
        id: "investAndGoal",
        step: 5,
        title: "現在の月間積立・運用状況と一番気になるテーマは？",
        help: "預貯金・新NISA・iDeCoなど毎月将来向けに回せている金額と、今の関心に最も近いものを選んでください。",
        type: "cards",
        options: [
          { value: "none_fix_first", label: "月0〜1万円｜固定費削減から余力を作りたい", desc: "今は積立余力が少ないため、まず毎月の固定費を見直して原資を作りたい" },
          { value: "low_nisa_start", label: "月2〜4万円・預貯金中心｜新NISA・iDeCoや保険見直しが気になる", desc: "少しずつ貯め始めているが、預貯金中心なので効率的な備え方を知りたい" },
          { value: "mid_edu_retire", label: "月5〜9万円｜教育費・住宅・老後資金の優先順位を整理したい", desc: "積立を継続中。ライフイベントごとの配分や老後への過不足を点検したい" },
          { value: "high_optimize", label: "月10万円以上｜老後余裕度や税制優遇も最適化したい", desc: "高水準で積立中。税制優遇や家計全体のバランスをもう一段洗練させたい" }
        ]
      }
    ],
    routes: [
      {
        routeId: "FP1_EDU_AND_RETIREMENT",
        priority: 10,
        status: "live",
        resultTagline: "子育て世帯の最重要テーマ｜教育費のピークと老後資金を「3枚の表」で同時設計",
        primary: {
          badge: "子育て世帯・優先順位整理ガイド",
          title: "教育費と老後資金、3枚の表に書き出す家計シート＆FP相談ガイド",
          desc: "進学時期ごとの必要資金と老後積立を無理なく両立させるための3枚シートの作り方と、FP無料相談で整理すべきポイントをまとめています。",
          noteUrl: "https://note.com/kakei_tenken_lab/n/n5a7f15ba9e2b",
          ctaLabel: "自分の教育費と老後資金を3枚の表で整理する手順を見る →",
          microCopy: "無料記事・登録不要／家計シートの書き方とFP相談の事前メモ付き"
        },
        secondary: {
          title: "年末の家計見直しと新NISA・iDeCo、FP無料相談準備リスト",
          noteUrl: "https://note.com/kakei_tenken_lab/n/nba964610fe97",
          ctaLabel: "新NISA・iDeCoや家計全体のFP無料相談準備リストも確認する →"
        },
        preCheckItems: [
          "子どもの進学予定時期と、現在準備済みの教育資金・学資保険などをざっくりメモしておくこと",
          "毎月の固定費（住居・保険・通信・光熱費）の引き落とし明細を手元に1か月分そろえておくこと",
          "FP相談は情報整理の場であり、その場で納得しない金融商品・保険を契約する必要はないこと"
        ]
      },
      {
        routeId: "FP2_FIXED_COST_OVERHAUL",
        priority: 20,
        status: "live",
        resultTagline: "固定費の棚卸しで積立原資を作るタイプ｜我慢せずに毎月自動で残る家計へ",
        primary: {
          badge: "固定費圧縮・家計見直しガイド",
          title: "年末の家計見直し＆FP無料相談準備リスト（固定費・保険・積立をまとめて点検）",
          desc: "重い固定費を無理なく引き締め、浮いたお金を将来の資産形成へつなげるための見直し手順とFP無料相談の活用準備リストを解説しています。",
          noteUrl: "https://note.com/kakei_tenken_lab/n/nba964610fe97",
          ctaLabel: "自分の固定費見直しとFP無料相談の準備手順を見る →",
          microCopy: "無料記事・登録不要／相談前に確認すべき5つの質問リスト付き"
        },
        secondary: {
          title: "固定費の棚卸しチェックリスト・まず4つを並べる手順",
          noteUrl: "https://note.com/kakei_tenken_lab/n/nf3a7e4e4bb4a",
          ctaLabel: "保険・通信・光熱費・サブスクの4項目棚卸しチェックリストを見る →"
        },
        preCheckItems: [
          "加入中の保険証券・スマホ明細・電気ガス検針票・サブスク一覧の4点を手元に並べておくこと",
          "契約変更や解約の前に、違約金・更新月・保障空白期間の有無を公式案内で確認すること",
          "相談先を利用する場合も即決せず、試算書を持ち帰って家族と比較検討する方針にしておくこと"
        ]
      },
      {
        routeId: "FP3_NISA_IDECO_PLAN",
        priority: 30,
        status: "live",
        resultTagline: "預貯金中心から一歩先へ｜新NISA・iDeCoと固定費の最適配分を整えるタイプ",
        primary: {
          badge: "新NISA・iDeCo＆家計見直しガイド",
          title: "年末の家計見直しと新NISA・iDeCo、FP無料相談準備リスト",
          desc: "毎月の積立余力を活かしながら、生活防衛資金・新NISA・iDeCo・保険のバランスをどう組むかを整理する実践ガイドです。",
          noteUrl: "https://note.com/kakei_tenken_lab/n/nba964610fe97",
          ctaLabel: "自分の新NISA・iDeCoと家計配分の見直し手順を見る →",
          microCopy: "無料記事・登録不要／預貯金と積立の切り分け方・質問メモ付き"
        },
        secondary: {
          title: "固定費見直しで先に見る明細の3項目・光熱費点検ガイド",
          noteUrl: "https://note.com/kakei_tenken_lab/n/n5ffd444cb1a9",
          ctaLabel: "積立原資を増やすための明細3項目・光熱費点検ガイドも見る →"
        },
        preCheckItems: [
          "生活防衛資金（生活費の3〜6か月分目安）と長期運用に回す資金を分けて考えること",
          "投資信託・NISA・iDeCoは元本保証ではなく価格変動リスクがあることを前提に配分を決めること",
          "iDeCoの拠出限度額や制度条件は職業区分により異なるため公式サイト・金融機関で確認すること"
        ]
      },
      {
        routeId: "FP4_HIGH_SAVING_OPTIMIZE",
        priority: 40,
        status: "live",
        resultTagline: "高積立・優良体質のさらに先へ｜ライフプラン全体の点検と税制優遇の最適化",
        primary: {
          badge: "ライフプラン全体・最適化ガイド",
          title: "ライフプラン全体の家計点検・FP無料相談準備リスト",
          desc: "すでに高い積立力を確保できている方向けに、老後キャッシュフローの精緻化・保障の過不足・資産配分点検の進め方をまとめています。",
          noteUrl: "https://note.com/kakei_tenken_lab/n/nba964610fe97",
          ctaLabel: "自分のライフプラン全体点検とFP相談の準備リストを見る →",
          microCopy: "無料記事・登録不要／資産形成が進んだ世帯向けの確認ポイントを整理"
        },
        secondary: {
          title: "12/31締切ふるさと納税の最終チェック5項目",
          noteUrl: "https://note.com/kakei_tenken_lab/n/nedc908db23eb",
          ctaLabel: "税制優遇の取りこぼしを防ぐふるさと納税最終チェック5項目を見る →"
        },
        preCheckItems: [
          "現在の総資産内訳（預貯金・NISA・iDeCo・企業年金等）と年間支出目安を一覧にしておくこと",
          "ふるさと納税や各種控除の上限額は年収・控除構成で変わるため公式シミュレーターで再確認すること",
          "税務や個別金融商品の判断が必要な場合は、税理士・金融機関等の専門家へ確認すること"
        ]
      }
    ],
    analyticsEvents: {
      simulatorStart: "fp_sim_start",
      stepComplete: "fp_sim_step_complete",
      resultViewed: "fp_sim_result_view",
      primaryCtaClick: "fp_sim_cta_primary_click",
      secondaryCtaClick: "fp_sim_cta_secondary_click",
      resultImageSaved: "fp_sim_result_image_save"
    },
    faqs: [
      {
        "q": "改善後コースの想定利回り（年3.5%）や65歳時点の金額は保証されますか？",
        "a": "いいえ。年3.5%は固定費見直し後の長期分散積立をイメージするための標準的な試算前提であり、将来の運用成果や受取額を保証するものではありません。実際の運用には価格変動や元本割れのリスクがあります。"
      },
      {
        "q": "固定費見直し余地の4大内訳（保険40%・通信25%・光熱費25%・その他10%）の根拠は何ですか？",
        "a": "一般的な家計見直し事例で見直し余地が生まれやすい配分比をもとにした概算モデルです。住居費や車関連費の比率が高い世帯など、実際の見直し可能額は各ご家庭の契約内容によって異なります。"
      },
      {
        "q": "単身世帯や50代など、年代・世帯構成が異なっても老後目標額は調整されますか？",
        "a": "はい。選択した年代から65歳までの残存年数と世帯構成（単身・夫婦・子育て世帯等）に応じて、積立期間および老後目標ラインの目安を自動調整して65歳時点の推移を試算します。"
      },
      {
        "q": "入力した年収・手取り・世帯構成などの回答データは外部に送信されますか？",
        "a": "いいえ。すべての計算・グラフ描画・1200×630 PNG結果画像の生成はお使いのブラウザ内のみで完結しており、入力内容の外部送信や個人情報の保存は一切行いません。"
      },
      {
        "q": "この診断結果をもとにそのまま保険解約や金融商品の購入を判断してもよいですか？",
        "a": "いいえ。本ツールは家計の傾向と検討の優先順位を把握するための概算セルフ診断です。実際の契約・解約・資産運用・税務手続きは、必ず金融機関・保険会社・ファイナンシャルプランナー・税理士等の専門家および各公的機関の最新情報をご確認ください。"
      }
    ]
  };

  function isDemoMode() {
    if (window.APP_FORCE_DEMO === true) return true;
    var params = new URLSearchParams(window.location.search);
    return params.get("mode") === "demo";
  }

  var state = {
    config: null,
    demo: isDemoMode(),
    stepIndex: 0,
    answers: {
      ageBand: "age_30s",
      householdType: "couple",
      monthlyTakeHome: 40,
      fixedCostBand: "standard",
      investAndGoal: "low_nisa_start"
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

  function fmtMan(num) {
    return Number(num).toLocaleString("ja-JP");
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
      privacyNote: cfg.privacyNote,
      questions: (cfg.questions || []).map(function (q) {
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
        description: "導入先サイトの問い合わせ・FP相談予約・公式LINE導線を診断4パターン別に自動出し分け可能",
        routeCount: 4,
        patterns: [
          "FP1_EDU_AND_RETIREMENT",
          "FP2_FIXED_COST_OVERHAUL",
          "FP3_NISA_IDECO_PLAN",
          "FP4_HIGH_SAVING_OPTIMIZE"
        ]
      },
      analyticsEvents: cfg.analyticsEvents,
      disclaimer: cfg.disclaimer
    };
  }

  function renderHeaderBadge() {
    var slot = el("headerBadgeSlot");
    if (!slot) return;
    slot.innerHTML = "";
    var span = document.createElement("span");
    if (state.demo) {
      span.className = "badge-demo";
      span.setAttribute("data-testid", "demo-badge");
      span.textContent = "デモモード表示中（外部誘導なし）";
    } else {
      span.className = "badge-free";
      span.textContent = "無料・登録不要";
    }
    slot.appendChild(span);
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

  function renderQuestion() {
    var questions = state.config.questions;
    var q = questions[state.stepIndex];
    var total = questions.length;
    var pct = Math.round(((state.stepIndex + 1) / total) * 100);

    el("progressStepText").textContent = "質問 " + (state.stepIndex + 1) + " / " + total;
    el("progressPercentText").textContent = pct + "%";
    el("progressBarFill").style.width = pct + "%";
    el("progressBarTrack").setAttribute("aria-valuenow", String(pct));

    el("questionHeading").textContent = "Q" + q.step + ". " + q.title;
    el("questionHelp").textContent = q.help || "";

    var body = el("questionBody");
    body.innerHTML = "";

    if (q.type === "slider") {
      var valNum = Number(state.answers[q.id]);
      if (!Number.isFinite(valNum)) valNum = q.defaultValue || 40;

      body.innerHTML =
        '<div class="slider-box">' +
          '<div class="slider-readout">' +
            '<span id="sliderDisplay" class="slider-value num">' + valNum + "</span>" +
            '<span class="slider-unit">' + escapeHtml(q.unit) + "</span>" +
          "</div>" +
          '<input id="activeSlider" class="slider-input" type="range" min="' + q.min + '" max="' + q.max + '" step="' + q.stepValue + '" value="' + valNum + '" aria-label="' + escapeHtml(q.title) + '">' +
          '<div class="slider-scale num"><span>' + q.min + escapeHtml(q.unit) + "</span><span>" + q.max + escapeHtml(q.unit) + "</span></div>" +
          '<div class="preset-row">' +
            (q.presets || []).map(function (p) {
              var active = Number(p) === valNum ? " active" : "";
              return '<button type="button" class="preset-btn' + active + '" data-preset="' + p + '">' + p + "万円</button>";
            }).join("") +
          "</div>" +
        "</div>";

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

      slider.addEventListener("input", function (e) {
        syncSlider(e.target.value);
      });
      body.querySelectorAll(".preset-btn").forEach(function (pb) {
        pb.addEventListener("click", function () {
          syncSlider(pb.getAttribute("data-preset"));
        });
      });
    } else {
      var grid = document.createElement("div");
      grid.className = "options-grid";
      var currentVal = state.answers[q.id];

      (q.options || []).forEach(function (opt) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "option-btn";
        btn.setAttribute("data-value", opt.value);
        btn.setAttribute("aria-pressed", currentVal === opt.value ? "true" : "false");

        var lbl = document.createElement("span");
        lbl.className = "option-label";
        lbl.textContent = opt.label;
        btn.appendChild(lbl);

        if (opt.desc) {
          var desc = document.createElement("span");
          desc.className = "option-desc";
          desc.textContent = opt.desc;
          btn.appendChild(desc);
        }

        btn.addEventListener("click", function () {
          state.answers[q.id] = opt.value;
          grid.querySelectorAll(".option-btn").forEach(function (s) {
            s.setAttribute("aria-pressed", s.getAttribute("data-value") === opt.value ? "true" : "false");
          });
          _scheduleAutoAdvance();
        });

        grid.appendChild(btn);
      });
      body.appendChild(grid);
    }

    el("backBtn").classList.toggle("hidden", state.stepIndex === 0);
    el("nextBtn").textContent = state.stepIndex === total - 1 ? "診断結果を見る →" : "次の質問へ →";
  }

  function buildRadarSvg(axes) {
    var cx = 190;
    var cy = 154;
    var maxR = 84;
    var levels = [25, 50, 75, 100];
    var count = axes.length;

    function pt(index, radius) {
      var angle = (-Math.PI / 2) + (index * 2 * Math.PI / count);
      return {
        x: cx + Math.cos(angle) * radius,
        y: cy + Math.sin(angle) * radius
      };
    }

    var gridPolys = levels.map(function (lv) {
      var r = (lv / 100) * maxR;
      var pts = [];
      for (var i = 0; i < count; i++) {
        var p = pt(i, r);
        pts.push(p.x.toFixed(1) + "," + p.y.toFixed(1));
      }
      return '<polygon points="' + pts.join(" ") + '" fill="none" stroke="#cbd5e1" stroke-width="1"/>';
    }).join("");

    var axisLines = axes.map(function (_a, i) {
      var p = pt(i, maxR);
      return '<line x1="' + cx + '" y1="' + cy + '" x2="' + p.x.toFixed(1) + '" y2="' + p.y.toFixed(1) + '" stroke="#cbd5e1" stroke-width="1"/>';
    }).join("");

    var dataPts = axes.map(function (a, i) {
      var p = pt(i, (a.score / 100) * maxR);
      return p.x.toFixed(1) + "," + p.y.toFixed(1);
    }).join(" ");

    var dots = axes.map(function (a, i) {
      var p = pt(i, (a.score / 100) * maxR);
      return '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="4.8" fill="#0f766e" stroke="#ffffff" stroke-width="1.5"/>';
    }).join("");

    var labelConfigs = [
      { dx: 0, dy: -24, anchor: "middle" },
      { dx: 10, dy: -4, anchor: "start" },
      { dx: 8, dy: 14, anchor: "start" },
      { dx: -8, dy: 14, anchor: "end" },
      { dx: -10, dy: -4, anchor: "end" }
    ];

    var labels = axes.map(function (a, i) {
      var p = pt(i, maxR + 6);
      var cfg = labelConfigs[i] || { dx: 0, dy: 0, anchor: "middle" };
      var lx = p.x + cfg.dx;
      var ly = p.y + cfg.dy;
      return (
        '<text x="' + lx.toFixed(1) + '" y="' + ly.toFixed(1) + '" text-anchor="' + cfg.anchor + '" font-size="11.5" font-weight="700" fill="#0f172a">' +
          escapeHtml(a.label) +
        "</text>" +
        '<text x="' + lx.toFixed(1) + '" y="' + (ly + 15).toFixed(1) + '" text-anchor="' + cfg.anchor + '" font-size="11.5" font-weight="800" fill="#0f766e">' +
          a.score + "点" +
        "</text>"
      );
    }).join("");

    return (
      '<svg viewBox="0 0 380 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="家計5軸バランスレーダーチャート">' +
        '<rect x="0" y="0" width="380" height="300" rx="12" fill="#f7faf9"/>' +
        gridPolys +
        axisLines +
        '<polygon points="' + dataPts + '" fill="rgba(15,118,110,0.20)" stroke="#0f766e" stroke-width="2.5"/>' +
        dots +
        labels +
      "</svg>"
    );
  }

  function buildProjectionSvg(projection, assumptions) {
    var series = projection.series || [];
    var padL = 56;
    var padR = 26;
    var padT = 46;
    var padB = 42;
    var w = 420;
    var h = 300;
    var plotW = w - padL - padR;
    var plotH = h - padT - padB;

    var rawMax = Math.max(projection.targetMan, projection.finalImprovedMan, projection.finalCurrentMan, 500);
    var yMax = Math.ceil((rawMax * 1.15) / 500) * 500;
    if (yMax < 1000) yMax = 1000;

    function xPos(idx) {
      if (series.length <= 1) return padL;
      return padL + (idx / (series.length - 1)) * plotW;
    }

    function yPos(val) {
      var clamped = Math.max(0, Math.min(yMax, val));
      return padT + plotH - (clamped / yMax) * plotH;
    }

    var yTicks = [0, 0.25, 0.5, 0.75, 1];
    var gridLines = yTicks.map(function (ratio) {
      var val = Math.round(yMax * ratio);
      var y = yPos(val);
      return (
        '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (w - padR) + '" y2="' + y.toFixed(1) + '" stroke="#e2e8f0" stroke-width="1"/>' +
        '<text x="' + (padL - 8) + '" y="' + (y + 3.5).toFixed(1) + '" text-anchor="end" font-size="9.5" fill="#64748b">' + fmtMan(val) + "万</text>"
      );
    }).join("");

    // 目標ライン
    var targetY = yPos(projection.targetMan);
    var targetLine =
      '<line x1="' + padL + '" y1="' + targetY.toFixed(1) + '" x2="' + (w - padR) + '" y2="' + targetY.toFixed(1) + '" stroke="#d97706" stroke-width="1.6" stroke-dasharray="5 4"/>' +
      '<rect x="' + (padL + 4) + '" y="' + Math.max(padT + 2, targetY - 19).toFixed(1) + '" width="106" height="16" rx="4" fill="rgba(255,251,235,0.92)"/>' +
      '<text x="' + (padL + 8) + '" y="' + Math.max(padT + 13, targetY - 8).toFixed(1) + '" font-size="9.5" font-weight="800" fill="#b45309">目標目安 ' + fmtMan(projection.targetMan) + "万円</text>";

    var curPts = series.map(function (pt, i) {
      return xPos(i).toFixed(1) + "," + yPos(pt.currentMan).toFixed(1);
    }).join(" ");

    var impPts = series.map(function (pt, i) {
      return xPos(i).toFixed(1) + "," + yPos(pt.improvedMan).toFixed(1);
    }).join(" ");

    var areaPts =
      padL + "," + (padT + plotH) + " " +
      impPts + " " +
      xPos(series.length - 1).toFixed(1) + "," + (padT + plotH);

    var dots = series.map(function (pt, i) {
      var cx = xPos(i).toFixed(1);
      var cyCur = yPos(pt.currentMan).toFixed(1);
      var cyImp = yPos(pt.improvedMan).toFixed(1);
      var ageText = Number.isInteger(pt.age) ? pt.age + "歳" : pt.age.toFixed(1) + "歳";
      return (
        '<circle cx="' + cx + '" cy="' + cyCur + '" r="3.5" fill="#64748b" stroke="#ffffff" stroke-width="1.2"/>' +
        '<circle cx="' + cx + '" cy="' + cyImp + '" r="4.2" fill="#0f766e" stroke="#ffffff" stroke-width="1.5"/>' +
        '<text x="' + cx + '" y="' + (h - 20) + '" text-anchor="middle" font-size="9.5" font-weight="700" fill="#475569">' + ageText + "</text>"
      );
    }).join("");

    // 終点ラベル（白背景ピル付きで曲線との重なりを完全防止）
    var lastX = xPos(series.length - 1);
    var lastImpY = yPos(projection.finalImprovedMan);
    var lastCurY = yPos(projection.finalCurrentMan);
    var impLblY = Math.max(padT + 14, lastImpY - 12);
    var curLblY = Math.min(padT + plotH - 6, lastCurY + 20);
    if (Math.abs(curLblY - impLblY) < 20) {
      curLblY = Math.min(padT + plotH - 4, impLblY + 22);
    }

    var endLabels =
      '<rect x="' + (lastX - 96).toFixed(1) + '" y="' + (impLblY - 12).toFixed(1) + '" width="98" height="16" rx="4" fill="rgba(240,253,250,0.94)"/>' +
      '<text x="' + (lastX - 2).toFixed(1) + '" y="' + impLblY.toFixed(1) + '" text-anchor="end" font-size="10.5" font-weight="900" fill="#0f766e">改善後 ' + fmtMan(projection.finalImprovedMan) + "万</text>" +
      '<rect x="' + (lastX - 86).toFixed(1) + '" y="' + (curLblY - 12).toFixed(1) + '" width="88" height="16" rx="4" fill="rgba(248,250,252,0.94)"/>' +
      '<text x="' + (lastX - 2).toFixed(1) + '" y="' + curLblY.toFixed(1) + '" text-anchor="end" font-size="10" font-weight="800" fill="#475569">現状 ' + fmtMan(projection.finalCurrentMan) + "万</text>";

    var legend =
      '<g transform="translate(14, 14)">' +
        '<line x1="0" y1="7" x2="16" y2="7" stroke="#0f766e" stroke-width="3"/>' +
        '<text x="20" y="11" font-size="10" font-weight="800" fill="#0f172a">改善後(年' + assumptions.improvedRatePct + "%概算)</text>" +
        '<line x1="158" y1="7" x2="174" y2="7" stroke="#64748b" stroke-width="2.2" stroke-dasharray="4 3"/>' +
        '<text x="178" y="11" font-size="10" font-weight="700" fill="#475569">現状(年' + assumptions.currentRatePct + "%)</text>" +
        '<line x1="278" y1="7" x2="294" y2="7" stroke="#d97706" stroke-width="1.8" stroke-dasharray="4 3"/>' +
        '<text x="298" y="11" font-size="10" font-weight="700" fill="#b45309">65歳目標</text>' +
      "</g>";

    return (
      '<svg viewBox="0 0 ' + w + " " + h + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="65歳資産推移比較グラフ">' +
        "<defs>" +
          '<linearGradient id="fpImpGrad" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0%" stop-color="#059669" stop-opacity="0.22"/>' +
            '<stop offset="100%" stop-color="#059669" stop-opacity="0.02"/>' +
          "</linearGradient>" +
        "</defs>" +
        '<rect x="0" y="0" width="' + w + '" height="' + h + '" rx="12" fill="#f7faf9"/>' +
        legend +
        gridLines +
        '<polygon points="' + areaPts + '" fill="url(#fpImpGrad)"/>' +
        targetLine +
        '<polyline points="' + curPts + '" fill="none" stroke="#64748b" stroke-width="2.2" stroke-dasharray="5 4"/>' +
        '<polyline points="' + impPts + '" fill="none" stroke="#0f766e" stroke-width="3"/>' +
        dots +
        endLabels +
      "</svg>"
    );
  }

  function drawRoundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function renderSummaryCanvas(res) {
    var canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 630;
    var ctx = canvas.getContext("2d");

    // 背景
    var bg = ctx.createLinearGradient(0, 0, 1200, 630);
    bg.addColorStop(0, "#0f172a");
    bg.addColorStop(0.55, "#115e59");
    bg.addColorStop(1, "#059669");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1200, 630);

    // メイン白カード
    ctx.fillStyle = "rgba(255,255,255,0.98)";
    drawRoundRect(ctx, 36, 32, 1128, 566, 24);
    ctx.fill();

    // 上部チップ
    ctx.fillStyle = "#f0fdfa";
    drawRoundRect(ctx, 72, 62, 460, 38, 19);
    ctx.fill();
    ctx.fillStyle = "#0f766e";
    ctx.font = 'bold 18px "Hiragino Sans", "Yu Gothic UI", sans-serif';
    ctx.fillText(
      state.demo ? "家計・固定費＆老後資金30秒診断（技術デモ）" : "家計・固定費＆老後資金30秒診断 結果サマリー",
      92,
      88
    );

    // 見出し
    ctx.fillStyle = "#0f172a";
    ctx.font = 'bold 34px "Hiragino Sans", "Yu Gothic UI", sans-serif';
    ctx.fillText("家計ランク " + res.rank + " ｜ 総合スコア " + res.totalScore + " / 100点", 72, 146);

    ctx.fillStyle = "#475569";
    ctx.font = '19px "Hiragino Sans", "Yu Gothic UI", sans-serif';
    ctx.fillText(
      res.labels.ageBand + " ／ " + res.labels.householdType + " ／ 手取り 月" + res.cashflow.monthlyTakeHomeMan + "万円 ／ 固定費 " + res.labels.fixedCostBand,
      72,
      182
    );

    // KPI 3ボックス
    var kpis = [
      {
        label: "固定費見直し余地（年間目安）",
        val: "年 " + fmtMan(res.cashflow.annualCutPotentialMan) + "万円",
        sub: "月額 " + res.cashflow.monthlyCutPotentialMan + "万円 目安（4大項目）",
        color: "#0f766e"
      },
      {
        label: "65歳時点 概算資産（改善後）",
        val: fmtMan(res.projection.finalImprovedMan) + "万円",
        sub: "現状コース " + fmtMan(res.projection.finalCurrentMan) + "万円（差 +" + fmtMan(res.projection.finalDiffMan) + "万円）",
        color: "#059669"
      },
      {
        label: "65歳目標目安 / 優先改善軸",
        val: fmtMan(res.projection.targetMan) + "万円",
        sub: "最優先軸：" + res.weakestAxis.label + "（" + res.weakestAxis.score + "点）",
        color: "#b45309"
      }
    ];

    kpis.forEach(function (k, idx) {
      var bx = 72 + idx * 358;
      ctx.fillStyle = "#f7faf9";
      ctx.strokeStyle = "#cfe0dd";
      ctx.lineWidth = 2;
      drawRoundRect(ctx, bx, 206, 340, 126, 16);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#64748b";
      ctx.font = 'bold 16px "Hiragino Sans", "Yu Gothic UI", sans-serif';
      ctx.fillText(k.label, bx + 18, 236);

      ctx.fillStyle = k.color;
      ctx.font = 'bold 31px "Hiragino Sans", "Yu Gothic UI", sans-serif';
      ctx.fillText(k.val, bx + 18, 282);

      ctx.fillStyle = "#475569";
      ctx.font = '14.5px "Hiragino Sans", "Yu Gothic UI", sans-serif';
      ctx.fillText(k.sub, bx + 18, 314, 304);
    });

    // 左下：5軸バー
    ctx.fillStyle = "#0f172a";
    ctx.font = 'bold 19px "Hiragino Sans", "Yu Gothic UI", sans-serif';
    ctx.fillText("家計5軸バランス", 72, 368);

    res.axes.forEach(function (axis, idx) {
      var y = 386 + idx * 30;
      ctx.fillStyle = "#334155";
      ctx.font = 'bold 15px "Hiragino Sans", "Yu Gothic UI", sans-serif';
      ctx.fillText(axis.label, 72, y + 14);

      ctx.fillStyle = "#e2e8f0";
      drawRoundRect(ctx, 214, y, 274, 16, 8);
      ctx.fill();

      ctx.fillStyle = axis.score >= 70 ? "#059669" : (axis.score >= 45 ? "#0f766e" : "#d97706");
      drawRoundRect(ctx, 214, y, Math.max(14, Math.round(274 * (axis.score / 100))), 16, 8);
      ctx.fill();

      ctx.fillStyle = "#0f172a";
      ctx.font = 'bold 15px "Hiragino Sans", "Yu Gothic UI", sans-serif';
      ctx.fillText(axis.score + "点", 500, y + 14);
    });

    // 右下：固定費4大内訳目安
    ctx.fillStyle = "#f7faf9";
    ctx.strokeStyle = "#cfe0dd";
    ctx.lineWidth = 1.5;
    drawRoundRect(ctx, 588, 348, 540, 184, 14);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#115e59";
    ctx.font = 'bold 18px "Hiragino Sans", "Yu Gothic UI", sans-serif';
    ctx.fillText("固定費4大見直し目安（合計 年" + fmtMan(res.cashflow.annualCutPotentialMan) + "万円）", 610, 380);

    res.fixedCostBreakdown.forEach(function (item, idx) {
      var y = 414 + idx * 29;
      ctx.fillStyle = "#0f172a";
      ctx.font = 'bold 14px "Hiragino Sans", "Yu Gothic UI", sans-serif';
      ctx.textAlign = "left";
      ctx.fillText("・" + item.label + "（" + item.sharePct + "%）", 608, y, 295);

      ctx.fillStyle = "#059669";
      ctx.font = 'bold 14.5px "Hiragino Sans", "Yu Gothic UI", sans-serif';
      ctx.textAlign = "right";
      ctx.fillText("月 " + item.monthlyMan + "万 / 年 " + fmtMan(item.annualMan) + "万円", 1108, y);
    });
    ctx.textAlign = "left";

    // フッター必須免責要約
    ctx.fillStyle = "#fffbeb";
    ctx.strokeStyle = "#fde68a";
    ctx.lineWidth = 1.5;
    drawRoundRect(ctx, 72, 544, 1056, 38, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#78350f";
    ctx.font = 'bold 13.5px "Hiragino Sans", "Yu Gothic UI", sans-serif';
    ctx.fillText(
      "※統計モデル・標準前提に基づく概算であり、保険募集・金融商品勧誘・投資助言・税務判断や将来成果の保証ではありません。専門家・各公的機関へご確認ください。",
      88,
      568,
      1024
    );

    var dataUrl = canvas.toDataURL("image/png");
    var dl = el("downloadPngBtn");
    dl.setAttribute("href", dataUrl);

    var preview = el("canvasPreview");
    preview.innerHTML = "";
    var img = document.createElement("img");
    img.src = dataUrl;
    img.alt = "家計・固定費＆老後資金30秒診断結果サマリー画像";
    preview.appendChild(img);
  }

  function renderModeDynamicSlot(res) {
    var slot = el("modeDynamicSlot");
    slot.innerHTML = "";
    var cfg = state.config || {};

    if (state.demo) {
      var notice = (cfg.modeConfig && cfg.modeConfig.demoFallbackNotice) || {
        badge: "デモモード表示中",
        headline: "診断結果に応じた個別のご案内エリア（サンプル枠）",
        body: "※デモモード：本番導入時は、診断結果のタイプに合わせて導入先サイトのお問い合わせフォーム、予約ページ、公式LINEなどへ自動で誘導を出し分けられます。",
        ctaLabel: "導入先サイトの問い合わせ・予約ページへ（デモボタン）",
        ctaDisabled: true
      };

      var demoBox = document.createElement("section");
      demoBox.className = "demo-fallback-box";
      demoBox.setAttribute("data-testid", "demo-fallback-notice");
      demoBox.innerHTML =
        '<span class="demo-fallback-badge">' + escapeHtml(notice.badge) + "</span>" +
        "<h3>" + escapeHtml(notice.headline) + "</h3>" +
        "<p>" + escapeHtml(notice.body) + "</p>" +
        '<button type="button" class="btn btn-demo-disabled" data-testid="demo-disabled-cta" disabled aria-disabled="true">' + escapeHtml(notice.ctaLabel) + "</button>";
      slot.appendChild(demoBox);

      var jsonText = JSON.stringify(buildSanitizedDemoConfig(cfg), null, 2);
      var panel = document.createElement("section");
      panel.className = "demo-panel";
      panel.setAttribute("data-testid", "demo-config-panel");
      panel.innerHTML =
        '<div class="demo-panel-head">' +
          '<span class="demo-panel-title">技術デモ機能：config.json 設定分離プレビュー（外部誘導なし）</span>' +
          '<div class="demo-panel-actions">' +
            '<button id="toggleJsonBtn" type="button" class="btn btn-secondary" style="min-height:44px;padding:8px 14px;font-size:0.82rem;" aria-expanded="false">設定JSONを開く</button>' +
            '<button id="copyJsonBtn" type="button" class="btn btn-secondary" style="min-height:44px;padding:8px 14px;font-size:0.82rem;">JSONをコピー</button>' +
          "</div>" +
        "</div>" +
        '<p class="demo-panel-desc">プログラム本体を変更せず、設定JSONを差し替えるだけで設問・選択肢・出し分けパターン・免責文言を更新できる構造です。</p>' +
        '<div id="demoJsonWrap" class="demo-json-wrap hidden">' +
          '<pre id="demoJsonPre" class="demo-json-pre"></pre>' +
        "</div>";
      slot.appendChild(panel);
      el("demoJsonPre").textContent = jsonText;

      var toggleBtn = el("toggleJsonBtn");
      var wrap = el("demoJsonWrap");
      toggleBtn.addEventListener("click", function () {
        var isNowHidden = wrap.classList.toggle("hidden");
        toggleBtn.setAttribute("aria-expanded", String(!isNowHidden));
        toggleBtn.textContent = isNowHidden ? "設定JSONを開く" : "設定JSONを閉じる";
      });

      var copyBtn = el("copyJsonBtn");
      copyBtn.addEventListener("click", function () {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(jsonText).then(function () {
            copyBtn.textContent = "コピーしました";
            setTimeout(function () { copyBtn.textContent = "JSONをコピー"; }, 1800);
          }).catch(function () {
            copyBtn.textContent = "コピー完了（表示確認）";
          });
        } else {
          copyBtn.textContent = "コピー完了（表示確認）";
        }
      });
      return;
    }

    // 通常モードのみ：Matched-Funnel おすすめ解説記事カード生成
    var route = res.resolvedRoute;
    var ux = cfg.commonUxHints || {};
    if (!route || !route.primary) return;

    var sec = document.createElement("section");
    sec.className = "rec-section";
    sec.setAttribute("data-testid", "live-recommendations");
    sec.setAttribute("data-route-id", route.routeId);

    var badgeHtml = ux.prBadge ? '<span class="pr-tag">' + escapeHtml(ux.prBadge) + "</span>" : "";
    var prNoteHtml = ux.prNotice ? '<p class="pr-note" data-testid="pr-disclosure">' + escapeHtml(ux.prNotice) + "</p>" : "";

    var taglineHtml = route.resultTagline
      ? '<div class="route-tagline-box" data-testid="route-tagline">' +
          '<span class="route-tagline-label">診断タイプに合うおすすめステップ（' + escapeHtml(route.routeId) + "）</span>" +
          '<p class="route-tagline-text">' + escapeHtml(route.resultTagline) + "</p>" +
        "</div>"
      : "";

    var preCheckHtml = Array.isArray(route.preCheckItems) && route.preCheckItems.length > 0
      ? '<div class="precheck-box" data-testid="pre-check-items">' +
          '<p class="precheck-title">相談・見直し前に確認しておきたい3点</p>' +
          '<ul class="precheck-list">' +
            route.preCheckItems.map(function (item) {
              return "<li>" + escapeHtml(item) + "</li>";
            }).join("") +
          "</ul>" +
        "</div>"
      : "";

    var primaryUrl = route.primary.noteUrl || ux.fallbackTopUrl || "#";
    var secondaryHtml = route.secondary
      ? '<div class="rec-secondary-card" data-testid="secondary-cta">' +
          '<span class="rec-secondary-label">あわせて確認したいサブ解説ガイド</span>' +
          '<p class="rec-secondary-title">' + escapeHtml(route.secondary.title) + "</p>" +
          '<a id="secondaryCtaLink" class="rec-secondary-link" href="' + escapeHtml(route.secondary.noteUrl || ux.fallbackTopUrl || "#") + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(route.secondary.ctaLabel) + "</a>" +
        "</div>"
      : "";

    var browserTipHtml = ux.standardBrowserTip
      ? '<p class="browser-tip" data-testid="standard-browser-tip">' + escapeHtml(ux.standardBrowserTip) + "</p>"
      : "";

    sec.innerHTML =
      '<div class="rec-header">' +
        "<h3>診断結果にマッチするおすすめ解説ガイド</h3>" +
        badgeHtml +
      "</div>" +
      prNoteHtml +
      taglineHtml +
      '<article class="rec-primary-card">' +
        '<span class="rec-badge">' + escapeHtml(route.primary.badge || "診断マッチ解説記事") + "</span>" +
        "<h4>" + escapeHtml(route.primary.title) + "</h4>" +
        (route.primary.desc ? '<p class="rec-primary-desc">' + escapeHtml(route.primary.desc) + "</p>" : "") +
        '<a id="primaryCtaLink" class="btn btn-next" data-testid="primary-cta" href="' + escapeHtml(primaryUrl) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(route.primary.ctaLabel) + "</a>" +
        (route.primary.microCopy ? '<p class="cta-microcopy">' + escapeHtml(route.primary.microCopy) + "</p>" : "") +
      "</article>" +
      '<div class="vc-direct-offer-box" data-testid="vc-direct-offer-box">' +
        '<div class="vc-direct-header"><span class="vc-pr-pill">PR</span><span class="vc-direct-heading">生命保険・家計固定費の無料FP相談へ直接進む（広告リンク）</span></div>' +
        '<p class="vc-direct-note">※本枠には広告（PR）リンクを含みます。生命保険の新規加入・見直しや家計全体のバランス整理をご希望の方向けの相談窓口です。</p>' +
        '<div class="vc-direct-list">' +
          '<div class="vc-direct-item">' +
            '<span class="vc-direct-target">全国対応・生命保険の新規加入および見直し無料相談</span>' +
            '<div class="vc-direct-link-wrap" data-vc-pid="892776702"><a href="//ck.jp.ap.valuecommerce.com/servlet/referral?sid=3792814&pid=892776702" rel="nofollow"><img src="//ad.jp.ap.valuecommerce.com/servlet/gifbanner?sid=3792814&pid=892776702" height="1" width="1" border="0">みんなの生命保険アドバイザーで生命保険・固定費の見直しを無料相談する →</a></div>' +
          '</div>' +
        '</div>' +
      '</div>' +
      preCheckHtml +
      secondaryHtml +
      browserTipHtml;

    slot.appendChild(sec);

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

  function renderResult() {
    var cfg = state.config || {};
    var res = window.FpHouseholdCalc.evaluate(state.answers, state.demo ? null : cfg.routes);
    state.lastResult = res;

    trackEvent("resultViewed", { route_id: res.routeId, rank: res.rank, score: res.totalScore, demo_mode: state.demo });

    el("wizardSection").classList.add("hidden");
    el("resultSection").classList.remove("hidden");

    var heroBox = el("scoreHeroBox");
    heroBox.className = "score-hero " + res.rankTone;
    el("rankBadge").textContent = res.rankBadge;
    el("resultHeading").textContent = res.rankHeadline;
    el("dialRank").textContent = res.rank;
    el("dialScore").textContent = String(res.totalScore);
    el("rankSummary").textContent = res.rankSummary;

    el("kpiAnnualCut").textContent = "年間 " + fmtMan(res.cashflow.annualCutPotentialMan) + "万円";
    el("kpiAnnualCutSub").textContent = "月額 " + res.cashflow.monthlyCutPotentialMan + "万円 目安（固定費 " + res.cashflow.monthlyFixedCostMan + "万円中）";

    el("kpiImprovedFinal").textContent = fmtMan(res.projection.finalImprovedMan) + "万円";
    el("kpiImprovedFinalSub").textContent = "現状比 +" + fmtMan(res.projection.finalDiffMan) + "万円（目標 " + fmtMan(res.projection.targetMan) + "万円）";

    el("kpiWeakest").textContent = res.weakestAxis.label;
    el("kpiWeakestSub").textContent = "現在スコア " + res.weakestAxis.score + " / 100点";

    el("radarSvgHolder").innerHTML = buildRadarSvg(res.axes);
    el("projectionSvgHolder").innerHTML = buildProjectionSvg(res.projection, res.assumptions);
    el("projectionNote").textContent =
      "初期資産目安 " + fmtMan(res.assumptions.initialAssetMan) + "万円・現状積立 月" + res.cashflow.monthlySavingsCurrentMan +
      "万円（年" + res.assumptions.currentRatePct + "%） vs 改善後積立 月" + res.cashflow.monthlySavingsImprovedMan +
      "万円（年" + res.assumptions.improvedRatePct + "%概算・元本非保証の試算前提）。";

    el("breakdownLead").textContent =
      "推定月額固定費 " + res.cashflow.monthlyFixedCostMan + "万円（手取りの約" + res.assumptions.fixedCostRatioPct + "%）から見直し余地を4分類した目安です。";
    el("breakdownTotalPill").textContent =
      "合計 月" + res.cashflow.monthlyCutPotentialMan + "万円 / 年" + fmtMan(res.cashflow.annualCutPotentialMan) + "万円";

    var bdGrid = el("fixedCostBreakdownGrid");
    bdGrid.innerHTML = res.fixedCostBreakdown.map(function (item) {
      return (
        '<article class="breakdown-card">' +
          '<div class="breakdown-card-top">' +
            '<span class="breakdown-name">' + escapeHtml(item.label) + "</span>" +
            '<span class="breakdown-share num">配分 ' + item.sharePct + "%</span>" +
          "</div>" +
          '<div class="breakdown-amount num">月 ' + item.monthlyMan + "万円<small>（年間 約" + fmtMan(item.annualMan) + "万円）</small></div>" +
          '<div class="breakdown-bar-track"><div class="breakdown-bar-fill" style="width:' + item.sharePct + '%"></div></div>' +
          '<p class="breakdown-hint">' + escapeHtml(item.hint) + "</p>" +
        "</article>"
      );
    }).join("");

    var stepsEl = el("nextStepsList");
    stepsEl.innerHTML = "";
    res.nextSteps.forEach(function (st, idx) {
      var label = document.createElement("label");
      label.className = "check-item";
      label.innerHTML =
        '<input type="checkbox" aria-label="ステップ' + (idx + 1) + 'を完了にする">' +
        '<div class="check-body">' +
          '<div class="check-head">' +
            '<span class="check-step-num">STEP ' + (idx + 1) + "</span>" +
            '<span class="check-prio">' + escapeHtml(st.priority) + "</span>" +
            '<span class="check-title">' + escapeHtml(st.title) + "</span>" +
          "</div>" +
          '<p class="check-detail">' + escapeHtml(st.detail) + "</p>" +
        "</div>";
      var cb = label.querySelector("input");
      cb.addEventListener("change", function () {
        label.classList.toggle("checked", cb.checked);
      });
      stepsEl.appendChild(label);
    });

    renderSummaryCanvas(res);
    renderModeDynamicSlot(res);

    el("resultSection").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function bindEvents() {
    el("startBtn").addEventListener("click", function () {
      trackEvent("simulatorStart", { demo_mode: state.demo });
      el("resultSection").classList.add("hidden");
      el("wizardSection").classList.remove("hidden");
      el("wizardSection").scrollIntoView({ behavior: "smooth", block: "start" });
    });

    el("backBtn").addEventListener("click", function () {
      _cancelAutoAdvance();
      if (state.stepIndex > 0) {
        state.stepIndex -= 1;
        renderQuestion();
      }
    });

    el("nextBtn").addEventListener("click", function () {
      var total = state.config.questions.length;
      trackEvent("stepComplete", { step: state.stepIndex + 1 });
      if (state.stepIndex < total - 1) {
        state.stepIndex += 1;
        renderQuestion();
      } else {
        renderResult();
      }
    });

    el("retryBtn").addEventListener("click", function () {
      state.stepIndex = 0;
      el("resultSection").classList.add("hidden");
      el("wizardSection").classList.remove("hidden");
      renderQuestion();
      el("wizardSection").scrollIntoView({ behavior: "smooth", block: "start" });
    });

    el("downloadPngBtn").addEventListener("click", function () {
      trackEvent("resultImageSaved", { route_id: state.lastResult ? state.lastResult.routeId : "" });
    });
  }

  function stripLiveOnlyForDemo() {
    if (!state.demo) return;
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

  function init() {
    stripLiveOnlyForDemo();
    loadConfig().then(function (cfg) {
      stripLiveOnlyForDemo();
      state.config = cfg;
      el("headerTitle").textContent = cfg.shortTitle || cfg.title;
      el("heroHeading").textContent = cfg.title;
      el("heroSubtitle").textContent = cfg.subtitle;
      el("startBtn").textContent = cfg.primaryCtaText || "診断を始める →";
      renderHeaderBadge();
      renderFaqs();
      renderQuestion();
      bindEvents();
    (function () {
      var _p = new URLSearchParams(window.location.search || "");
      var _isDemo = window.APP_FORCE_DEMO === true || _p.get("mode") === "demo";
      if (!_isDemo) return;
      try { renderResult(); } catch (_e) {}
      var _res = document.getElementById("resultSection");
      if (_res && !_res.querySelector('[data-testid="demo-config-preview"]')) {
        var _raw = (cfg) || {};
        var _safe = {
          toolId: "tool4-fp-household",
          mode: "demo_clean_isolated",
          schemaVersion: _raw.schemaVersion || "1.0.0",
          title: (_raw.meta && _raw.meta.title) || _raw.title || "tool4-fp-household",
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
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
