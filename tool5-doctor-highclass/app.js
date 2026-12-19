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
    appId: "tool5-doctor-highclass",
    toolId: "doctor_highclass_net_income_simulator",
    version: "1.0.0",
    updatedAt: "2026-12-16",
    title: "医師・ハイクラス転職 非常勤/常勤＆手取り年収30秒診断シミュレーター",
    shortTitle: "医師・ハイクラス 非常勤/常勤＆手取り年収診断",
    subtitle: "全5問・30秒・登録不要。職種区分・現在年収・当直/稼働負荷・希望エリア・優先軸から、2026年一般公開基準の概算手取り年収・3シナリオ比較（現状 vs 常勤見直し vs 週4日＋非常勤/顧問併用）・実効手取り時給と5軸バランスをブラウザ内で即時可視化します。",
    primaryCtaText: "30秒で自分の手取り年収と3つの働き方を比較する →",
    estimatedTime: "全5問・約30秒",
    privacyNote: "登録不要・個人情報入力なし・ブラウザ内完結計算",
    modeConfig: {
      demoQueryParam: "mode",
      demoQueryValue: "demo",
      hideExternalCtaInDemoMode: true,
      demoFallbackNotice: {
        badge: "デモモード表示中",
        headline: "診断結果に応じた個別のご案内エリア（サンプル枠）",
        body: "※デモモード：本番導入時は、診断結果のタイプ（常勤医師・非常勤併用・関西ハイクラス・総合ハイクラス等）に合わせて、貴社フォーム・キャリア面談予約ページ・公式LINEなどへ自動で誘導を出し分けられます。",
        ctaLabel: "貴社フォーム・予約ページ・公式LINEへ（デモボタン）",
        ctaDisabled: true
      }
    },
    commonUxHints: {
      prBadge: "PR",
      prNotice: "本セクションにはプロモーション（広告）が含まれる公開解説記事への案内リンクを掲載しています。条件比較・キャリア検討の参考情報としてご覧ください。",
      standardBrowserTip: "スマートフォンからご覧の方は、アプリ内画面ではなく Safari や Chrome などの標準ブラウザで開くとページの閲覧や申込フォームの入力がスムーズです。",
      fallbackTopUrl: "https://note.com/eng_tenshoku"
    },
    disclaimer: {
      mandatory: "本シミュレーターの診断・試算結果は、2026年時点の一般公開されている所得税率・住民税率・社会保険料率および標準的な給与・勤務モデルに基づく概算シミュレーションです。特定の医療機関・企業への内定や提示年収・報酬を保証するものではなく、職業安定法上の個別職業紹介・スカウト、税理士法上の個別税務相談、社会保険労務士業務、または法的助言を行うものではありません。実際の勤務条件・非常勤兼業規定・確定申告（2か所以上給与の合算申告等）・社会保険の適用可否は、必ず医療機関・勤務先・専門エージェント・税理士・社会保険労務士等の専門家および各公的機関の最新情報をご確認ください。",
      assumptionNote: "給与所得控除上限（195万円）・健康保険/厚生年金の標準報酬月額上限（139万円/65万円相当）・合計所得2,400万円超の基礎控除段階縮小を反映した一般公開モデル概算です。実際の税額は各種所得控除・扶養構成・複数給与合算等により異なります。"
    },
    questions: [
      {
        id: "roleType",
        step: 1,
        title: "現在の職種・働き方に最も近いものを選んでください",
        help: "医師（常勤／非常勤・併用）かハイクラス総合職かに応じて、3シナリオ比較と確定申告・兼業チェック内容を最適化します。",
        type: "cards",
        options: [
          {
            value: "fulltime_doctor",
            label: "常勤勤務医（病院・クリニック・部長/医長職含む）",
            desc: "常勤条件の見直しと、週4日時短常勤＋定期非常勤併用の手取り・実効時給を比較"
          },
          {
            value: "hybrid_doctor",
            label: "常勤＋非常勤/スポット併用・定期非常勤メインの医師",
            desc: "定期非常勤・スポット外勤の最適化と、常勤専念切替時の手取り・稼働負荷を比較"
          },
          {
            value: "highclass_exec",
            label: "ハイクラス総合職・管理職・専門職",
            desc: "ハイクラス常勤の条件見直しと、専門顧問・副業併用モデルの手取り・実効時給を比較"
          }
        ]
      },
      {
        id: "currentIncome",
        step: 2,
        title: "現在の税込年収（額面）の目安はどのくらいですか？",
        help: "スライダーまたはプリセットボタンで、当直手当・非常勤収入・賞与を含めた年間総額に近い金額をお選びください（700万〜3,500万円）。",
        type: "slider",
        min: 700,
        max: 3500,
        stepValue: 50,
        defaultValue: 1400,
        unit: "万円",
        presets: [900, 1200, 1600, 2000, 2800]
      },
      {
        id: "dutyWorkload",
        step: 3,
        title: "現在の週あたり勤務・当直負荷に近いものを選んでください",
        help: "年間稼働時間（48週換算）から「実効手取り時給（円/時間）」とQOL・稼働余力スコアを算出します。",
        type: "cards",
        options: [
          {
            value: "light_qol",
            label: "週4日相当・当直なし（目安 34h/週）",
            desc: "年間約1,632h｜QOL重視のワークスタイル。時間単価や専門性とのバランスを確認"
          },
          {
            value: "standard_full",
            label: "週4.5〜5日・当直月1〜2回（目安 45h/週）",
            desc: "年間約2,160h｜標準的な常勤ペース。条件見直しや非常勤併用の伸びしろを比較"
          },
          {
            value: "heavy_duty",
            label: "週5日＋当直/オンコール月3〜4回（目安 56h/週）",
            desc: "年間約2,688h｜高負荷ペース。当直削減や週4日＋非常勤での実効時給改善余地が大"
          },
          {
            value: "spot_parallel",
            label: "定期非常勤・外勤/スポット月4〜8回併用（目安 42h/週）",
            desc: "年間約2,016h｜柔軟な併用スタイル。手取り効率・2か所給与確定申告と常勤差を比較"
          }
        ]
      },
      {
        id: "targetArea",
        step: 4,
        title: "今後の希望勤務エリア・対応範囲を選んでください",
        help: "エリアごとの医師非常勤/常勤相場やハイクラス求人の厚み（関西圏・首都圏・地方プレミアム等）を反映します。",
        type: "cards",
        options: [
          {
            value: "tokyo_kanto",
            label: "首都圏（東京・神奈川・埼玉・千葉）",
            desc: "ハイクラス求人・専門クリニック・スポット非常勤の選択肢が最も厚いエリア"
          },
          {
            value: "kansai",
            label: "関西圏（大阪・京都・兵庫等）",
            desc: "関西特化のハイクラス企業・中核病院・定期非常勤求人のバランスが良いエリア"
          },
          {
            value: "major_metro",
            label: "主要都市圏（東海・福岡・札幌・仙台等）",
            desc: "都市機能と年収水準・生活コストのバランスを取りやすい主要広域エリア"
          },
          {
            value: "regional_high",
            label: "地方エリア・地域中核病院・広域対応",
            desc: "医師の常勤・定期非常勤ともに高水準オファーが出やすい地域需要プレミアム枠"
          }
        ]
      },
      {
        id: "priorityAxis",
        step: 5,
        title: "次のキャリア選択で最も重視する軸はどれですか？",
        help: "重視する優先軸に応じて、常勤見直し・併用シナリオの設計と次に取るべき優先3ステップを最適化します。",
        type: "cards",
        options: [
          {
            value: "income_up",
            label: "年収・手取り最大化を重視",
            desc: "限界税率と社保上限を踏まえ、手取り総額とオファー水準の引き上げを最優先"
          },
          {
            value: "qol_no_night",
            label: "QOL・当直なし・週4日勤務を重視",
            desc: "家族時間・研究・休息を確保しつつ、実効手取り時給を高める働き方を最優先"
          },
          {
            value: "specialty_step",
            label: "専門性・症例/マネジメント・在宅訪問診療等を重視",
            desc: "将来のキャリア資産につながる専門領域・役職・新領域へのステップアップを最優先"
          }
        ]
      }
    ],
    routes: [
      {
        routeId: "DH1_DOCTOR_FULLTIME_CAREER",
        priority: 10,
        status: "live",
        resultTagline: "常勤勤務医タイプ｜当直負荷・常勤条件・週4日非常勤併用を実効時給で比較する段階",
        primary: {
          badge: "医師キャリア・常勤＆非常勤比較ガイド",
          title: "常勤医の年収・当直見直し＆ハイクラス転職比較チェックリスト",
          desc: "常勤条件の引き上げと週4日＋定期非常勤併用の違い、面談・エージェント活用前に整理しておくべき条件表の作り方をまとめています。",
          noteUrl: "https://note.com/eng_tenshoku/n/n57585ebc684d",
          ctaLabel: "自分の条件に合う常勤・非常勤の比較チェックリストを見る →",
          microCopy: "無料公開記事・登録不要／条件交渉と確認事項の整理メモ付き"
        },
        secondary: {
          title: "高年収世帯の手取り防衛・家計と資産配分の点検ガイド",
          noteUrl: "https://note.com/kakei_tenken_lab/n/n7d675521bc8b",
          ctaLabel: "高所得帯の手取り防衛・家計見直しポイントも確認する →"
        },
        preCheckItems: [
          "現在の常勤先における当直・オンコール回数、研究日、および兼業（外勤）規定を就業規則で確認しておくこと",
          "提示年収の額面だけでなく、週あたり実稼働時間・通勤時間・社会保険加入要件を並べて比較すること",
          "複数医療機関から給与を受け取る場合は2か所以上給与の確定申告が必要になるため、税務手続きを前提に比較すること"
        ]
      },
      {
        routeId: "DH2_DOCTOR_HYBRID_PARTTIME",
        priority: 20,
        status: "live",
        resultTagline: "非常勤・併用医師タイプ｜定期非常勤の単価最適化と確定申告・資産防衛を両立する段階",
        primary: {
          badge: "非常勤・スポット併用＆常勤比較ガイド",
          title: "非常勤併用・常勤見直しで失敗しない条件比較＆キャリア整理ガイド",
          desc: "定期非常勤・スポット外勤の組み合わせ方や、常勤専念との手取り・社会保険・キャリア面の違いを整理する実践ガイドです。",
          noteUrl: "https://note.com/eng_tenshoku/n/n57585ebc684d",
          ctaLabel: "自分の非常勤併用・常勤比較の確認手順を見る →",
          microCopy: "無料公開記事・登録不要／勤務条件の比較表テンプレート付き"
        },
        secondary: {
          title: "年末の家計見直しと新NISA・iDeCo、FP無料相談準備リスト",
          noteUrl: "https://note.com/kakei_tenken_lab/n/nba964610fe97",
          ctaLabel: "手取り最適化にあわせた新NISA・iDeCo・家計点検ガイドを見る →"
        },
        preCheckItems: [
          "非常勤先の源泉徴収票（乙欄含む）を漏れなく保管し、毎年の合算確定申告と予定納税の有無を税理士等へ確認すること",
          "週4日時短常勤や定期非常勤メインへ切り替える際は、社会保険の適用基準と退職金・福利厚生差を比較すること",
          "スポット・外勤の移動時間やキャンセル規定まで含めた実効手取り時給で案件を選定すること"
        ]
      },
      {
        routeId: "DH3_HIGHCLASS_KANSAI",
        priority: 30,
        status: "live",
        resultTagline: "関西圏ハイクラスタイプ｜関西エリアの非公開求人・条件交渉と専門顧問併用を検証する段階",
        primary: {
          badge: "関西圏ハイクラス転職・条件比較ガイド",
          title: "関西圏ハイクラス転職の進め方＆非公開ポジション比較チェックリスト",
          desc: "大阪・京都・兵庫など関西圏で年収・ポジション・働き方を同時に引き上げるためのエージェント比較軸と準備手順をまとめています。",
          noteUrl: "https://note.com/eng_tenshoku/n/n1d182713c96d",
          ctaLabel: "関西圏ハイクラス転職の比較手順とチェックリストを見る →",
          microCopy: "無料公開記事・登録不要／関西エリアの条件整理ポイント付き"
        },
        secondary: {
          title: "ハイクラス総合職の市場価値整理・スカウト活用ガイド",
          noteUrl: "https://note.com/eng_tenshoku/n/n9bc095917aa6",
          ctaLabel: "全国・広域のハイクラス市場価値整理ガイドも確認する →"
        },
        preCheckItems: [
          "希望年収レンジ（額面と手取り目安）・出社頻度・転勤有無など譲れない3条件を面談前に箇条書きにしておくこと",
          "現職の就業規則で兼業・専門顧問・競業避止義務の扱いを確認し、本業専念か併用かを判断すること",
          "オファー比較時は基本給・賞与変動幅・ストックオプション・退職金制度まで総報酬ベースで並べること"
        ]
      },
      {
        routeId: "DH4_HIGHCLASS_GENERAL",
        priority: 40,
        status: "live",
        resultTagline: "ハイクラス総合職・専門職タイプ｜限界税率と総報酬を見据えたオファー比較を進める段階",
        primary: {
          badge: "ハイクラス転職・年収条件比較ガイド",
          title: "ハイクラス転職で手取りとキャリアを両立する比較・面談準備ガイド",
          desc: "年収800万〜2,000万円超帯で失敗しやすいオファー比較の落とし穴と、スカウト・専門エージェントの上手な使い分けを解説しています。",
          noteUrl: "https://note.com/eng_tenshoku/n/n9bc095917aa6",
          ctaLabel: "自分のハイクラス転職比較・面談準備ガイドを見る →",
          microCopy: "無料公開記事・登録不要／オファー条件の比較チェック項目付き"
        },
        secondary: {
          title: "管理職・専門職のキャリア棚卸し＆条件交渉ステップガイド",
          noteUrl: "https://note.com/eng_tenshoku/n/n5ebf0daf971c",
          ctaLabel: "職務経歴の棚卸し・条件交渉ステップガイドも見る →"
        },
        preCheckItems: [
          "年収850万円超の給与所得控除上限（195万円）や2,000万円超の確定申告要件を踏まえ、手取りベースで条件比較すること",
          "専門顧問や副業併用を検討する場合は、現職の兼業規定および年間20万円超所得の確定申告要件を事前確認すること",
          "スカウトや面談は情報収集の場として活用し、複数社の条件・裁量・稼働実態を並べて冷静に比較すること"
        ]
      }
    ],
    analyticsEvents: {
      simulatorStart: "dh_sim_start",
      stepComplete: "dh_sim_step_complete",
      resultViewed: "dh_sim_result_view",
      primaryCtaClick: "dh_sim_cta_primary_click",
      secondaryCtaClick: "dh_sim_cta_secondary_click",
      resultImageSaved: "dh_sim_result_image_save"
    },
    faqs: [
      {
        "q": "2026年税社保モデルでは高年収帯の社会保険料や基礎控除はどう扱われていますか？",
        "a": "給与所得控除は年収850万円超で上限195万円、健康保険（標準報酬月額上限139万円相当）・厚生年金（同65万円相当）の上限頭打ちを反映し、さらに合計所得2,400万円超の基礎控除段階縮小（48万→32万→16万→0円、住民税43万→29万→15万→0円）も組み込んだ一般公開基準の概算です。"
      },
      {
        "q": "週4日時短常勤＋定期非常勤併用や副業併用の場合、確定申告は必要ですか？",
        "a": "医師が複数医療機関から給与を受け取る場合（2か所以上給与）や、給与年収が2,000万円を超える場合、またハイクラス総合職で給与以外の副業・顧問所得が年間20万円を超える場合は原則として確定申告が必要です。詳細は必ず税理士または所轄税務署等の公的機関へご確認ください。"
      },
      {
        "q": "実効手取り時給はどのように算出していますか？",
        "a": "各シナリオの概算手取り年収を、当直・時間外を含む年間の想定総稼働時間で割って1時間あたりの実効手取り単価を算出しています。額面年収だけでなく時間負荷と累進税率を踏まえた効率比較の目安としてご活用ください。"
      },
      {
        "q": "入力した年収や勤務形態のデータが外部に送信・保存されることはありますか？",
        "a": "いいえ。すべての計算、比較グラフ・レーダーSVG描画、1200×630 PNG結果画像の生成はお使いのブラウザ内のみで完結しており、入力内容の外部送信や個人情報の保存は一切行いません。"
      },
      {
        "q": "試算されたシナリオB・Cの年収や実効手取り時給は転職先で保証されますか？",
        "a": "いいえ。標準的な市場・勤務モデルに基づく概算シミュレーションであり、特定の医療機関・企業からの内定や提示年収を保証するものではありません。実際の条件は診療科・専門実績・医療機関規模・地域・個別交渉により異なります。"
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
      roleType: "fulltime_doctor",
      currentIncome: 1400,
      dutyWorkload: "standard_full",
      targetArea: "tokyo_kanto",
      priorityAxis: "income_up"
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

  function fmtNum(num) {
    return Number(num).toLocaleString("ja-JP");
  }

  function fmtSignedMan(num) {
    var n = Number(num);
    if (n > 0) return "+" + fmtNum(n) + "万円";
    if (n < 0) return fmtNum(n) + "万円";
    return "±0万円";
  }

  function fmtSignedYen(num) {
    var n = Number(num);
    if (n > 0) return "+" + fmtNum(n) + "円/h";
    if (n < 0) return fmtNum(n) + "円/h";
    return "±0円/h";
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
    if (window.location.protocol === "file:" || typeof fetch !== "function") {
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
        description: "貴社フォーム・キャリア面談予約ページ・公式LINE導線を診断4パターン別に自動出し分け可能",
        routeCount: 4,
        patterns: [
          "DH1_DOCTOR_FULLTIME_CAREER",
          "DH2_DOCTOR_HYBRID_PARTTIME",
          "DH3_HIGHCLASS_KANSAI",
          "DH4_HIGHCLASS_GENERAL"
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
      if (!Number.isFinite(valNum)) valNum = q.defaultValue || 1400;

      var quickTax = window.DoctorHighclassCalc.calcNetIncomeMan(valNum);
      body.innerHTML =
        '<div class="slider-box">' +
          '<div class="slider-readout">' +
            '<span id="sliderDisplay" class="slider-value num">' + fmtNum(valNum) + "</span>" +
            '<span class="slider-unit">' + escapeHtml(q.unit) + "</span>" +
            '<div id="sliderSubPreview" class="slider-sub-preview num">2026年基準 概算手取り目安：約' + fmtNum(quickTax.netMan) + "万円（手取り率 " + quickTax.effectiveTakeHomeRatePct + "%）</div>" +
          "</div>" +
          '<input id="activeSlider" class="slider-input" type="range" min="' + q.min + '" max="' + q.max + '" step="' + q.stepValue + '" value="' + valNum + '" aria-label="' + escapeHtml(q.title) + '">' +
          '<div class="slider-scale num"><span>' + fmtNum(q.min) + escapeHtml(q.unit) + "</span><span>" + fmtNum(q.max) + escapeHtml(q.unit) + "</span></div>" +
          '<div class="preset-row">' +
            (q.presets || []).map(function (p) {
              var active = Number(p) === valNum ? " active" : "";
              return '<button type="button" class="preset-btn' + active + '" data-preset="' + p + '">' + fmtNum(p) + "万円</button>";
            }).join("") +
          "</div>" +
        "</div>";

      var slider = el("activeSlider");
      var display = el("sliderDisplay");
      var subPreview = el("sliderSubPreview");
      var syncSlider = function (newVal) {
        var n = Math.min(Math.max(Number(newVal), q.min), q.max);
        state.answers[q.id] = n;
        if (slider) slider.value = String(n);
        if (display) display.textContent = fmtNum(n);
        if (subPreview) {
          var t = window.DoctorHighclassCalc.calcNetIncomeMan(n);
          subPreview.textContent = "2026年基準 概算手取り目安：約" + fmtNum(t.netMan) + "万円（手取り率 " + t.effectiveTakeHomeRatePct + "%）";
        }
        var btns = body.querySelectorAll(".preset-btn");
        btns.forEach(function (pb) {
          pb.classList.toggle("active", Number(pb.getAttribute("data-preset")) === n);
        });
      };

      if (slider) {
        slider.addEventListener("input", function (e) {
          syncSlider(e.target.value);
        });
      }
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

  function buildScenarioComparisonSvg(scenarios) {
    var w = 440;
    var h = 300;
    var padL = 52;
    var padR = 20;
    var padT = 46;
    var padB = 56;
    var plotW = w - padL - padR;
    var plotH = h - padT - padB;

    var maxGross = 1500;
    scenarios.forEach(function (sc) {
      if (sc.grossMan > maxGross) maxGross = sc.grossMan;
    });
    var yMax = Math.ceil((maxGross * 1.15) / 500) * 500;

    function yPos(val) {
      var c = Math.max(0, Math.min(yMax, val));
      return padT + plotH - (c / yMax) * plotH;
    }

    var yTicks = [0, 0.25, 0.5, 0.75, 1];
    var gridLines = yTicks.map(function (ratio) {
      var val = Math.round(yMax * ratio);
      var y = yPos(val);
      return (
        '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (w - padR) + '" y2="' + y.toFixed(1) + '" stroke="#e2e8f0" stroke-width="1"/>' +
        '<text x="' + (padL - 8) + '" y="' + (y + 3.5).toFixed(1) + '" text-anchor="end" font-size="9.5" fill="#64748b">' + fmtNum(val) + "万</text>"
      );
    }).join("");

    var shortNames = ["A: 現状ペース", "B: 常勤見直し", "C: 併用モデル"];
    var colW = plotW / scenarios.length;

    var bars = scenarios.map(function (sc, idx) {
      var centerX = padL + colW * idx + colW / 2;
      var barW = 34;
      var grossX = centerX - barW - 3;
      var netX = centerX + 3;

      var grossY = yPos(sc.grossMan);
      var grossH = padT + plotH - grossY;

      var netY = yPos(sc.netMan);
      var netH = padT + plotH - netY;
      var netFill = idx === 0 ? "#1c2541" : (idx === 1 ? "#0f766e" : "#0b7285");

      return (
        '<rect x="' + grossX.toFixed(1) + '" y="' + grossY.toFixed(1) + '" width="' + barW + '" height="' + Math.max(2, grossH).toFixed(1) + '" rx="4" fill="#cbd5e1"/>' +
        '<text x="' + (grossX + barW / 2).toFixed(1) + '" y="' + Math.max(padT + 9, grossY - 4).toFixed(1) + '" text-anchor="middle" font-size="9" font-weight="700" fill="#475569">' + fmtNum(sc.grossMan) + "</text>" +
        '<rect x="' + netX.toFixed(1) + '" y="' + netY.toFixed(1) + '" width="' + barW + '" height="' + Math.max(2, netH).toFixed(1) + '" rx="4" fill="' + netFill + '"/>' +
        '<text x="' + (netX + barW / 2).toFixed(1) + '" y="' + Math.max(padT + 9, netY - 4).toFixed(1) + '" text-anchor="middle" font-size="9.5" font-weight="900" fill="' + netFill + '">' + fmtNum(sc.netMan) + "</text>" +
        '<text x="' + centerX.toFixed(1) + '" y="' + (h - 32) + '" text-anchor="middle" font-size="10" font-weight="800" fill="#0b132b">' + shortNames[idx] + "</text>" +
        '<rect x="' + (centerX - 48).toFixed(1) + '" y="' + (h - 24) + '" width="96" height="17" rx="8.5" fill="#fffbeb" stroke="#fde68a" stroke-width="1"/>' +
        '<text x="' + centerX.toFixed(1) + '" y="' + (h - 12.5) + '" text-anchor="middle" font-size="9" font-weight="800" fill="#b45309">時給 ' + fmtNum(sc.effectiveHourlyYen) + "円</text>"
      );
    }).join("");

    var legend =
      '<g transform="translate(14, 14)">' +
        '<rect x="0" y="1" width="12" height="10" rx="2" fill="#cbd5e1"/>' +
        '<text x="16" y="10" font-size="10" font-weight="700" fill="#475569">額面年収(万円)</text>' +
        '<rect x="116" y="1" width="12" height="10" rx="2" fill="#0f766e"/>' +
        '<text x="132" y="10" font-size="10" font-weight="800" fill="#0b132b">概算手取り(万円)</text>' +
        '<rect x="242" y="1" width="12" height="10" rx="4" fill="#fffbeb" stroke="#b45309"/>' +
        '<text x="258" y="10" font-size="10" font-weight="700" fill="#b45309">実効手取り時給</text>' +
      "</g>";

    return (
      '<svg viewBox="0 0 ' + w + " " + h + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="3シナリオ手取りおよび実効時給比較グラフ">' +
        '<rect x="0" y="0" width="' + w + '" height="' + h + '" rx="12" fill="#f7f9fc"/>' +
        legend +
        gridLines +
        bars +
      "</svg>"
    );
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
        '<text x="' + lx.toFixed(1) + '" y="' + ly.toFixed(1) + '" text-anchor="' + cfg.anchor + '" font-size="11.5" font-weight="700" fill="#0b132b">' +
          escapeHtml(a.label) +
        "</text>" +
        '<text x="' + lx.toFixed(1) + '" y="' + (ly + 15).toFixed(1) + '" text-anchor="' + cfg.anchor + '" font-size="11.5" font-weight="800" fill="#0f766e">' +
          a.score + "点" +
        "</text>"
      );
    }).join("");

    return (
      '<svg viewBox="0 0 380 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="5軸バランスレーダーチャート">' +
        '<rect x="0" y="0" width="380" height="300" rx="12" fill="#f7f9fc"/>' +
        gridPolys +
        axisLines +
        '<polygon points="' + dataPts + '" fill="rgba(15,118,110,0.22)" stroke="#0f766e" stroke-width="2.5"/>' +
        dots +
        labels +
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
    var ctx = canvas.getContext ? canvas.getContext("2d") : null;
    if (!ctx) return;

    var bg = ctx.createLinearGradient(0, 0, 1200, 630);
    bg.addColorStop(0, "#0b132b");
    bg.addColorStop(0.55, "#1c2541");
    bg.addColorStop(1, "#0f766e");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1200, 630);

    ctx.fillStyle = "rgba(255,255,255,0.98)";
    drawRoundRect(ctx, 36, 30, 1128, 570, 24);
    ctx.fill();

    ctx.fillStyle = "#eef2f7";
    drawRoundRect(ctx, 72, 58, 520, 36, 18);
    ctx.fill();
    ctx.fillStyle = "#0b132b";
    ctx.font = 'bold 17px "Hiragino Sans", "Yu Gothic UI", sans-serif';
    ctx.fillText(
      state.demo ? "医師・ハイクラス 非常勤/常勤＆手取り年収30秒診断（技術デモ）" : "医師・ハイクラス 非常勤/常勤＆手取り年収30秒診断 結果サマリー",
      90,
      82
    );

    ctx.fillStyle = "#0b132b";
    ctx.font = 'bold 33px "Hiragino Sans", "Yu Gothic UI", sans-serif';
    ctx.fillText("総合ランク " + res.rank + " ｜ スコア " + res.totalScore + " / 100点", 72, 138);

    ctx.fillStyle = "#475569";
    ctx.font = '18px "Hiragino Sans", "Yu Gothic UI", sans-serif';
    ctx.fillText(
      res.labels.roleType + " ／ 額面 " + fmtNum(res.input.currentIncome) + "万円 ／ " + res.labels.dutyWorkload + " ／ " + res.labels.targetArea,
      72,
      172
    );

    var scList = res.scenarios;
    scList.forEach(function (sc, idx) {
      var bx = 72 + idx * 358;
      var isBest = sc.key === res.bestHourlyScenario.key;
      ctx.fillStyle = isBest ? "#f0fdfa" : "#f7f9fc";
      ctx.strokeStyle = isBest ? "#0f766e" : "#cbd5e1";
      ctx.lineWidth = isBest ? 2.5 : 1.5;
      drawRoundRect(ctx, bx, 194, 340, 140, 16);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#475569";
      ctx.font = 'bold 15px "Hiragino Sans", "Yu Gothic UI", sans-serif';
      ctx.fillText(sc.label, bx + 16, 222, 308);

      ctx.fillStyle = isBest ? "#0f766e" : "#1c2541";
      ctx.font = 'bold 28px "Hiragino Sans", "Yu Gothic UI", sans-serif';
      ctx.fillText("手取り " + fmtNum(sc.netMan) + "万円", bx + 16, 264);

      ctx.fillStyle = "#b45309";
      ctx.font = 'bold 18px "Hiragino Sans", "Yu Gothic UI", sans-serif';
      ctx.fillText("実効時給 " + fmtNum(sc.effectiveHourlyYen) + "円/h", bx + 16, 296);

      ctx.fillStyle = "#64748b";
      ctx.font = '13.5px "Hiragino Sans", "Yu Gothic UI", sans-serif';
      ctx.fillText("額面 " + fmtNum(sc.grossMan) + "万 / 週" + sc.weeklyHours + "h（手取り率 " + sc.effectiveTakeHomeRatePct + "%）", bx + 16, 322, 308);
    });

    // 左下：5軸バー
    ctx.fillStyle = "#0b132b";
    ctx.font = 'bold 18px "Hiragino Sans", "Yu Gothic UI", sans-serif';
    ctx.fillText("5軸キャリア＆手取りバランス", 72, 368);

    res.axes.forEach(function (axis, idx) {
      var y = 386 + idx * 29;
      ctx.fillStyle = "#334155";
      ctx.font = 'bold 14.5px "Hiragino Sans", "Yu Gothic UI", sans-serif';
      ctx.fillText(axis.label, 72, y + 13);

      ctx.fillStyle = "#e2e8f0";
      drawRoundRect(ctx, 226, y, 260, 15, 7);
      ctx.fill();

      ctx.fillStyle = axis.score >= 70 ? "#0f766e" : (axis.score >= 45 ? "#1c2541" : "#b45309");
      drawRoundRect(ctx, 226, y, Math.max(14, Math.round(260 * (axis.score / 100))), 15, 7);
      ctx.fill();

      ctx.fillStyle = "#0b132b";
      ctx.font = 'bold 14.5px "Hiragino Sans", "Yu Gothic UI", sans-serif';
      ctx.fillText(axis.score + "点", 498, y + 13);
    });

    // 右下：2026年税社保内訳サマリー
    ctx.fillStyle = "#f7f9fc";
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1.5;
    drawRoundRect(ctx, 588, 350, 540, 182, 14);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#0b132b";
    ctx.font = 'bold 17px "Hiragino Sans", "Yu Gothic UI", sans-serif';
    ctx.fillText("2026年基準 税・社保概算内訳（現状 " + fmtNum(res.taxSummary.grossMan) + "万円）", 610, 380);

    var taxRows = [
      ["社会保険料（標準報酬上限反映）", fmtNum(res.taxSummary.socialInsMan) + "万円"],
      ["所得税＋復興特別所得税", fmtNum(res.taxSummary.incomeTaxMan) + "万円"],
      ["住民税（均等割含む）", fmtNum(res.taxSummary.residentTaxMan) + "万円"],
      ["基礎控除（所得税） / 限界税率目安", res.taxSummary.basicDeductionIncomeTaxMan + "万円 / " + res.taxSummary.marginalTaxRatePct + "%"]
    ];

    taxRows.forEach(function (row, idx) {
      var y = 414 + idx * 29;
      ctx.fillStyle = "#334155";
      ctx.font = 'bold 14px "Hiragino Sans", "Yu Gothic UI", sans-serif';
      ctx.textAlign = "left";
      ctx.fillText("・" + row[0], 608, y, 310);

      ctx.fillStyle = "#0f766e";
      ctx.font = 'bold 14.5px "Hiragino Sans", "Yu Gothic UI", sans-serif';
      ctx.textAlign = "right";
      ctx.fillText(row[1], 1108, y);
    });
    ctx.textAlign = "left";

    // フッター必須免責要約
    ctx.fillStyle = "#fffbeb";
    ctx.strokeStyle = "#fde68a";
    ctx.lineWidth = 1.5;
    drawRoundRect(ctx, 72, 546, 1056, 38, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#78350f";
    ctx.font = 'bold 13px "Hiragino Sans", "Yu Gothic UI", sans-serif';
    ctx.fillText(
      "※2026年一般公開基準の概算であり、内定・年収保証、職業紹介、個別税務相談・社労士業務ではありません。兼業規定・確定申告等は専門家・各公的機関へご確認ください。",
      88,
      570,
      1024
    );

    var dataUrl = canvas.toDataURL ? canvas.toDataURL("image/png") : "";
    var dl = el("downloadPngBtn");
    if (dl) dl.setAttribute("href", dataUrl);

    var preview = el("canvasPreview");
    if (preview) {
      preview.innerHTML = "";
      var img = document.createElement("img");
      img.src = dataUrl;
      img.alt = "医師・ハイクラス転職 非常勤/常勤＆手取り年収30秒診断 結果サマリー画像";
      preview.appendChild(img);
    }
  }

  function renderModeDynamicSlot(res) {
    var slot = el("modeDynamicSlot");
    if (!slot) return;
    slot.innerHTML = "";
    var cfg = state.config || {};

    if (state.demo) {
      var notice = (cfg.modeConfig && cfg.modeConfig.demoFallbackNotice) || {
        badge: "デモモード表示中",
        headline: "診断結果に応じた個別のご案内エリア（サンプル枠）",
        body: "※デモモード：本番導入時は、診断結果のタイプに合わせて貴社フォーム・キャリア面談予約ページ・公式LINEなどへ自動で誘導を出し分けられます。",
        ctaLabel: "貴社フォーム・予約ページ・公式LINEへ（デモボタン）",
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
      var preEl = el("demoJsonPre");
      if (preEl) preEl.textContent = jsonText;

      var toggleBtn = el("toggleJsonBtn");
      var wrap = el("demoJsonWrap");
      if (toggleBtn && wrap) {
        toggleBtn.addEventListener("click", function () {
          var isNowHidden = wrap.classList.toggle("hidden");
          toggleBtn.setAttribute("aria-expanded", String(!isNowHidden));
          toggleBtn.textContent = isNowHidden ? "設定JSONを開く" : "設定JSONを閉じる";
        });
      }

      var copyBtn = el("copyJsonBtn");
      if (copyBtn) {
        copyBtn.addEventListener("click", function () {
          if (typeof navigator !== "undefined" && navigator.clipboard && navigator.clipboard.writeText) {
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
      }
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
          '<p class="precheck-title">相談・比較前に確認しておきたい3点</p>' +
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
    var res = window.DoctorHighclassCalc.evaluate(state.answers, state.demo ? null : cfg.routes);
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

    var curSc = res.scenarios[0];
    var bestHr = res.bestHourlyScenario;

    el("kpiCurrentNet").textContent = fmtNum(curSc.netMan) + "万円（" + curSc.effectiveTakeHomeRatePct + "%）";
    el("kpiCurrentNetSub").textContent = "額面 " + fmtNum(curSc.grossMan) + "万円 ／ 実効時給 " + fmtNum(curSc.effectiveHourlyYen) + "円/h";

    el("kpiBestHourly").textContent = fmtNum(bestHr.effectiveHourlyYen) + "円/h";
    el("kpiBestHourlySub").textContent = bestHr.label + "（現状比 " + fmtSignedYen(bestHr.hourlyDiffYen) + "）";

    el("kpiWeakest").textContent = res.weakestAxis.label;
    el("kpiWeakestSub").textContent = "現在スコア " + res.weakestAxis.score + " / 100点";

    // 2026年税社保内訳
    var t = res.taxSummary;
    el("taxMarginalBadge").textContent = "限界税率（復興＋住民税）目安 " + t.marginalTaxRatePct + "%";
    el("taxBreakdownItems").innerHTML =
      '<div class="tax-item"><div class="tax-item-label">給与所得控除</div><div class="tax-item-val num">' + fmtNum(t.salaryDeductionMan) + "万円</div></div>" +
      '<div class="tax-item"><div class="tax-item-label">社会保険料（上限反映）</div><div class="tax-item-val num">' + fmtNum(t.socialInsMan) + "万円</div></div>" +
      '<div class="tax-item"><div class="tax-item-label">所得税＋復興税</div><div class="tax-item-val num">' + fmtNum(t.incomeTaxMan) + "万円</div></div>" +
      '<div class="tax-item"><div class="tax-item-label">住民税（均等割含）</div><div class="tax-item-val num">' + fmtNum(t.residentTaxMan) + "万円</div></div>";
    el("taxStripNote").textContent =
      "合計所得目安 " + fmtNum(t.totalIncomeMan) + "万円（所得税基礎控除 " + t.basicDeductionIncomeTaxMan + "万円・住民税基礎控除 " + t.basicDeductionResidentTaxMan + "万円適用）。" +
      ((cfg.disclaimer && cfg.disclaimer.assumptionNote) || "");

    // 3シナリオ比較カード
    el("scenarioLead").textContent =
      res.labels.roleType + "・" + res.labels.targetArea + "・" + res.labels.priorityAxis + "の前提で3つの働き方を概算比較しています。";

    var scGrid = el("scenarioGrid");
    scGrid.innerHTML = res.scenarios.map(function (sc) {
      var isBestHourly = sc.key === bestHr.key;
      var diffCls = sc.hourlyDiffYen < 0 ? "scenario-diff neg" : "scenario-diff";
      return (
        '<article class="scenario-card' + (isBestHourly ? " best" : "") + '" data-scenario="' + sc.key + '">' +
          '<div class="scenario-head">' +
            '<span class="scenario-name">' + escapeHtml(sc.label) + "</span>" +
            (isBestHourly ? '<span class="scenario-badge">実効時給 最有力</span>' : "") +
          "</div>" +
          '<p class="scenario-desc">' + escapeHtml(sc.subtitle) + "</p>" +
          '<div class="scenario-metrics num">' +
            '<div class="scenario-metric-row"><span>概算額面年収</span><strong>' + fmtNum(sc.grossMan) + "万円</strong></div>" +
            '<div class="scenario-metric-row"><span>概算手取り年収</span><strong class="teal">' + fmtNum(sc.netMan) + "万円</strong></div>" +
            '<div class="scenario-metric-row"><span>年間稼働（週目安）</span><span>' + fmtNum(sc.annualHours) + "h（週" + sc.weeklyHours + "h）</span></div>" +
            '<div class="scenario-metric-row"><span>実効手取り時給</span><strong>' + fmtNum(sc.effectiveHourlyYen) + "円/h</strong></div>" +
            (sc.key !== "scenario_a"
              ? '<div class="scenario-metric-row"><span>現状との差</span><span class="' + diffCls + '">手取り ' + fmtSignedMan(sc.netDiffMan) + " / " + fmtSignedYen(sc.hourlyDiffYen) + "</span></div>"
              : '<div class="scenario-metric-row"><span>実効手取り率</span><span>' + sc.effectiveTakeHomeRatePct + "%</span></div>") +
          "</div>" +
          '<p class="scenario-tax-note">' + escapeHtml(sc.taxFilingNote) + "</p>" +
        "</article>"
      );
    }).join("");

    // SVG 2本
    el("scenarioSvgHolder").innerHTML = buildScenarioComparisonSvg(res.scenarios);
    el("scenarioChartNote").textContent =
      "各シナリオの額面年収・概算手取り年収（万円）および年48週換算の実効手取り時給（円/時間）を並べて比較しています。";
    el("radarSvgHolder").innerHTML = buildRadarSvg(res.axes);

    // 優先3ステップチェックリスト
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
      if (cb) {
        cb.addEventListener("change", function () {
          label.classList.toggle("checked", cb.checked);
        });
      }
      stepsEl.appendChild(label);
    });

    renderSummaryCanvas(res);
    renderModeDynamicSlot(res);

    var resSec = el("resultSection");
    if (resSec && typeof resSec.scrollIntoView === "function") {
      resSec.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function bindEvents() {
    var startBtn = el("startBtn");
    if (startBtn) {
      startBtn.addEventListener("click", function () {
        trackEvent("simulatorStart", { demo_mode: state.demo });
        el("resultSection").classList.add("hidden");
        el("wizardSection").classList.remove("hidden");
        var wiz = el("wizardSection");
        if (wiz && typeof wiz.scrollIntoView === "function") {
          wiz.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    }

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
      var wiz = el("wizardSection");
      if (wiz && typeof wiz.scrollIntoView === "function") {
        wiz.scrollIntoView({ behavior: "smooth", block: "start" });
      }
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
      if (state.demo) {
        renderResult();
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
