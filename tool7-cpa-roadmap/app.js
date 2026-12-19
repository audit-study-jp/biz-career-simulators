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
    appId: "tool7-cpa-roadmap",
    toolId: "cpa_ronbun_roadmap_simulator",
    version: "1.0.0",
    updatedAt: "2026-12-16",
    title: "公認会計士 論文式 科目別学習配分＆合格ロードマップ30秒診断シミュレーター",
    shortTitle: "公認会計士 論文式 学習配分＆合格ロードマップ診断",
    subtitle: "全5問・30秒・登録不要。受験ステージ・週間学習時間・不安が大きい主力科目・答案アウトプットの現在地・本試験までの残り期間から、6科目別の週間推奨学習配分（100%一致SVG）・5軸論文力バランスレーダー・3フェーズ合格ロードマップをブラウザ内で即時可視化します。",
    primaryCtaText: "30秒で自分の6科目配分と合格ロードマップを診断する →",
    estimatedTime: "全5問・約30秒",
    privacyNote: "登録不要・個人情報入力なし・ブラウザ内完結計算",
    modeConfig: {
      demoQueryParam: "mode",
      demoQueryValue: "demo",
      hideExternalCtaInDemoMode: true,
      demoFallbackNotice: {
        badge: "デモモード表示中（教育・資格スクール・EdTech企業向けサンプル）",
        headline: "診断タイプに応じた教材・添削・講座のご案内エリア（サンプル枠）",
        body: "※デモモード：本番導入時は、受験生の診断タイプ（答案アウトプット強化型・租税法/論証体系化型・初学ロードマップ設計型など）に合わせて、貴社の講座カリキュラム・AI添削体験・無料資料請求・個別学習相談フォーム等へ自動で誘導を出し分けられます。",
        ctaLabel: "貴社の無料体験・講座案内・学習相談フォームへ（デモボタン）",
        ctaDisabled: true
      }
    },
    commonUxHints: {
      prBadge: "【PR・自社教材/サービス】",
      prNotice: "本セクションには、自社で企画・提供している公認会計士論文式向けAI答案添削サービスおよびオリジナル教材（BOOTH・公式note）への案内リンクを掲載しています。学習手段の比較検討にお役立てください。",
      standardBrowserTip: "スマートフォンからご覧の方は、SNSアプリ内ブラウザではなく Safari や Chrome などの標準ブラウザで開くと、PDF見本の閲覧やAI添削の体験操作がスムーズです。",
      fallbackTopUrl: "https://note.com/mirai_study",
      dynamicPriceLabels: {
        launch_campaign: "発売記念価格での提供期間（2026年12月31日まで／2027年1月以降は通常価格へ改定予定）。最新価格はBOOTH商品ページをご確認ください。",
        regular: "全6科目セット（計4,234頁）は単科購入より割安なセット構成です。最新の販売価格はBOOTH商品ページをご確認ください。"
      }
    },
    disclaimer: {
      mandatory: "本ツールは公認会計士論文式試験の一般的な出題構成・学習目安に基づく学習配分シミュレーションであり、特定の試験結果・合格を保証するものではありません。最新の試験日程・出題範囲・制度詳細は公認会計士・監査審査会の公式発表をご確認ください。",
      assumptionNote: "財務会計論・管理会計論・監査論・企業法・租税法・選択科目（経営学等）の6科目配分は、論文式試験の一般的な配点バランスおよびご選択いただいた受験ステージ・不安科目・残り期間をもとに算出する標準目安です。"
    },
    questions: [
      {
        id: "stage",
        step: 1,
        title: "現在の公認会計士 論文式試験に向けた受験ステージを選んでください",
        help: "短答合格直後かリベンジ受験（科目合格の有無）かに応じて、6科目の配分ウェイトとロードマップの初期フェーズを最適化します。",
        type: "cards",
        options: [
          { value: "tantou_passed_first", label: "短答合格直後・初学論文チャレンジ", desc: "租税法・選択科目の立ち上げと、短答知識を論文答案の型へ切り替えるフェーズ" },
          { value: "ronbun_revenge_none", label: "論文リベンジ（科目合格なし）", desc: "全6科目の底上げと、本試験で点が伸びなかったボトルネック科目の優先修復が鍵" },
          { value: "ronbun_revenge_partial", label: "論文リベンジ（一部科目合格あり）", desc: "免除科目分の学習時間を残る重点科目と答案アウトプット精度へ集中投下するフェーズ" },
          { value: "parallel_beginner", label: "短答＋論文並行・これから本格始動", desc: "会計学（財務・管理）の計算土台と理論の全体像を無理なく接続する段階" }
        ]
      },
      {
        id: "weeklyHours",
        step: 2,
        title: "1週間に確保できる学習時間の目安はどのくらいですか？",
        help: "スライダーまたはプリセットボタンで、講義・復習・答練を含めた週あたりの確保可能時間を選んでください（15〜60時間/週）。",
        type: "slider",
        min: 15,
        max: 60,
        stepValue: 1,
        defaultValue: 35,
        unit: "時間/週",
        presets: [20, 30, 45, 55]
      },
      {
        id: "focusSubject",
        step: 3,
        title: "いちばん伸ばしたい・不安が大きい主力科目を選んでください",
        help: "選んだ主力科目へ週間学習配分を重点シフトし、科目特性に合った論証・計算対策ステップを提案します。",
        type: "cards",
        options: [
          { value: "tax", label: "租税法（計算×理論の得点源化）", desc: "法人税・所得税・消費税の計算パターンと条文ベース理論を短期間で安定させたい" },
          { value: "accounting", label: "財務会計論・管理会計論（計算スピード＆理論論証）", desc: "配点比率が最も大きい会計学で、計算の正確性と基準趣旨の論述を同時に底上げしたい" },
          { value: "audit_law", label: "監査論・企業法（典型論点の規範・あてはめ）", desc: "問題提起→規範定立→あてはめの型を確立し、事例問題での得点ブレを抑えたい" },
          { value: "elective_balance", label: "選択科目（経営学等）・全科目バランス", desc: "選択科目の効率的な得点源化と、6科目全体の足切り回避・総合偏差値安定を図りたい" }
        ]
      },
      {
        id: "outputStatus",
        step: 4,
        title: "論文答案アウトプットの現在地に最も近いものを選んでください",
        help: "答案演習の進度に応じて、AI添削・答練回転の優先度と5軸論文力スコアを算出します。",
        type: "cards",
        options: [
          { value: "input_only", label: "インプット中心・まだ答案をほとんど書いていない", desc: "講義やテキストの読み込みが中心で、白紙から論文答案を組み立てる訓練はこれから" },
          { value: "mock_plateau", label: "模試・答練は受けているが偏差値50前後で伸び悩み", desc: "基礎知識はあるものの、採点基準に刺さる論点抽出やあてはめの精度が課題" },
          { value: "time_shortage", label: "論証は覚えているが時間内に書き切れない", desc: "答案構成に時間がかかり、後半の設問が駆け足・途中答案になりやすい" },
          { value: "final_polish", label: "直前期の総仕上げ・弱点潰し段階", desc: "一通りの答案演習は積んでおり、過去問の網羅点検と弱点論点の最終調整フェーズ" }
        ]
      },
      {
        id: "remainingMonths",
        step: 5,
        title: "本試験までの残り期間目安を選んでください",
        help: "残り期間と週間学習時間から総投下可能時間を見積もり、3フェーズ合格ロードマップの期間配分を生成します。",
        type: "cards",
        options: [
          { value: "over_6m", label: "6か月以上（基礎〜応用じっくり期）", desc: "全体設計と基礎インプットを固めつつ、早期からアウトプット習慣を作る期間" },
          { value: "m3_to_5", label: "3〜5か月（答練＆論証仕上げ期）", desc: "頻出A・B論点の論証定着と答練の解き直しサイクルを高速回転させる期間" },
          { value: "m1_to_2", label: "1〜2か月（直前総まとめ期）", desc: "新規論点を広げすぎず、過去問・典型論点・時間配分の本番リハーサルに集中する期間" },
          { value: "next_year", label: "次年度以降（長期計画）", desc: "仕事・学業と両立しながら、短答〜論文の長期ロードマップを無理なく組む段階" }
        ]
      }
    ],
    routes: [
      {
        routeId: "ROUTE_OUTPUT_AI",
        priority: 10,
        status: "live",
        resultTagline: "答案アウトプット優先フェーズ｜まず1問書いて採点フィードバックを受け、論点ズレと時間配分を即時修正する段階",
        primary: {
          badge: "AI論文添削・無料β（1タップ見本答案＆無料3回採点）",
          title: "Mirai CPA AI 無料βで「自分の答案の減点ポイント」を今すぐ可視化する",
          desc: "公認会計士論文式6科目に対応したAI答案添削サービスです。まずは見本答案1タップ挿入で採点イメージを確認でき、無料体験3回までスコア・講評・改善案を即時フィードバックします。",
          url: "https://mirai-beta-859917997044.asia-northeast1.run.app/join",
          ctaLabel: "まずは無料βで自分の論文答案をAI採点してみる →",
          microCopy: "無料3回体験・1タップ見本答案対応／利用規約・プライバシーポリシーおよび米国Google LLCへの回答送信同意が必要（満席時は空き待ち登録）"
        },
        secondary: {
          title: "BOOTH 租税法 無料見本（106頁・¥0）で論証集・過去問マップの密度を確認する",
          url: "https://miraistudy.booth.pm/items/9296399",
          ctaLabel: "まずは¥0の租税法 無料見本（106頁）で紙面を確かめる →"
        },
        noteGuide: {
          title: "【公式note】短答の○×知識を、論文式の「問題提起→規範→あてはめ」答案に変える型",
          url: "https://note.com/mirai_study/n/n91a3da8e9983",
          ctaLabel: "論文答案の型・書き方解説noteもあわせて読む →"
        },
        preCheckItems: [
          "Mirai CPA AI 無料βの登録前に、利用規約・プライバシーポリシーおよび米国Google LLCへの回答データ送信に関する同意事項を確認すること（定員時は空き待ち登録となります）",
          "最初は完璧な答案を目指さず、1タップ見本答案または30分以内の骨子答案から試して「規範→あてはめ」の抜け漏れを把握すること",
          "最新の試験日程・出題範囲・制度詳細は、公認会計士・監査審査会の公式発表を必ず併せて確認すること"
        ]
      },
      {
        routeId: "ROUTE_FULL_SET",
        priority: 20,
        status: "live",
        resultTagline: "6科目体系化＆論証・過去問網羅フェーズ｜租税法を含む全6科目の論証・過去問対応を一気通貫で固める段階",
        primary: {
          badge: "BOOTH 論文式オリジナルテキスト 全6科目セット（計4,234頁）",
          title: "公認会計士 論文式オリジナルテキスト全6科目セット（本文・論証集・過去問マップ収録）",
          desc: "財務会計論・管理会計論・監査論・企業法・租税法・経営学の全6科目（計4,234頁）を網羅。本文講義・巻末論証集・過去問対応マップを一冊の体系で整理できます。発売記念価格・最新価格はBOOTH商品ページをご確認ください。",
          url: "https://miraistudy.booth.pm/items/9296205",
          useDynamicPriceNote: true,
          ctaLabel: "自分の苦手科目を含めて全6科目テキストの詳細をBOOTHで見る →",
          microCopy: "PDFダウンロード形式／購入前に¥0無料見本で紙面と構成を確認可能（最新価格はBOOTH商品ページをご確認ください）"
        },
        secondary: {
          title: "購入前に紙面・論証集・過去問マップを確認できる 租税法 無料見本（106頁・¥0）",
          url: "https://miraistudy.booth.pm/items/9296399",
          ctaLabel: "先に¥0の租税法 無料見本（106頁）で品質を確かめる →"
        },
        noteGuide: {
          title: "【公式note】論文式テキスト全6科目（計4,234頁）の構成と使い分けガイド",
          url: "https://note.com/mirai_study/n/n86c1cc753343",
          ctaLabel: "全6科目テキストの構成・学習活用ガイド（note）も読む →"
        },
        preCheckItems: [
          "全6科目セットを検討する前に、まず¥0の租税法 無料見本（106頁）でレイアウト・解説密度・論証集の使いやすさを確認すること",
          "価格・収録ページ数・利用条件は時期により改定される場合があるため、最新の販売価格と商品仕様は必ずBOOTH商品ページで確認すること",
          "テキストのインプットだけで終えず、週1回以上の答案演習（答練やAI添削等）とセットで知識の定着度を確認すること"
        ]
      },
      {
        routeId: "ROUTE_SAMPLE_START",
        priority: 30,
        status: "live",
        resultTagline: "初学・長期ロードマップ設計フェーズ｜まず¥0無料見本で論文式の全体像を掴み、早期アウトプットの型を作る段階",
        primary: {
          badge: "BOOTH 無料見本（租税法 106頁・¥0）",
          title: "まずは¥0の租税法 無料見本（106頁）で論文テキスト・論証集・過去問マップを体感する",
          desc: "初学や長期計画の段階では、いきなり大量の教材を抱え込む前に論文式テキストの解説密度・論証集・過去問マップの全体像を無料で確かめることが最短ルートです。",
          url: "https://miraistudy.booth.pm/items/9296399",
          ctaLabel: "まずは¥0の無料見本（106頁）をダウンロードして紙面を見る →",
          microCopy: "完全無料（¥0）・106頁収録／本文＋論証集＋過去問対応マップをそのまま確認できます"
        },
        secondary: {
          title: "Mirai CPA AI 無料βで1タップ見本答案＆無料3回AI採点を体験する",
          url: "https://mirai-beta-859917997044.asia-northeast1.run.app/join",
          ctaLabel: "無料βのAI答案添削（見本答案1タップ対応）も試してみる →"
        },
        noteGuide: {
          title: "【公式note】8月論文式へ最速で切り替える科目別学習ロードマップ",
          url: "https://note.com/mirai_study/n/n1f1f3c58e57c",
          ctaLabel: "科目別学習ロードマップ解説note（無料）も読む →"
        },
        preCheckItems: [
          "最初は無料見本と科目別ロードマップで「論文式で求められる答案のゴール像」を掴んでから、有料教材や講座の要否を判断すること",
          "Mirai CPA AI 無料βを体験する際は、登録画面の利用規約・プライバシーポリシー・米国Google LLC送信同意（満席時は空き待ち登録）を確認すること",
          "本試験日程・出題範囲・科目合格制度の最新要件は、公認会計士・監査審査会の公式発表で確認すること"
        ]
      }
    ],
    subjectBacklinks: {
          "audit_law": {
                "heading": "選択した重点科目（監査論・企業法）の¥0無料見本＆解説ガイド",
                "boothSamples": [
                      {
                            "subject": "企業法",
                            "badge": "¥0・72頁",
                            "label": "企業法 無料見本（72頁・論証集抜粋＆過去問マップ）をBOOTHで見る →",
                            "url": "https://miraistudy.booth.pm/items/9406202"
                      },
                      {
                            "subject": "監査論",
                            "badge": "¥0・76頁",
                            "label": "監査論 無料見本（76頁・リスクアプローチ＆論証集抜粋）をBOOTHで見る →",
                            "url": "https://miraistudy.booth.pm/items/9406328"
                      }
                ],
                "seoNotes": [
                      {
                            "badge": "解説note",
                            "label": "企業法×監査論｜配付法令・基準集を引けるのに点が伸びない答案を直す設計図 →",
                            "url": "https://note.com/mirai_study/n/na69984a6373c"
                      }
                ]
          },
          "accounting": {
                "heading": "選択した重点科目（財務会計論・管理会計論）の¥0無料見本＆解説ガイド",
                "boothSamples": [
                      {
                            "subject": "財務会計論",
                            "badge": "¥0・63頁",
                            "label": "財務会計論 無料見本（63頁・収益認識＆論証集抜粋）をBOOTHで見る →",
                            "url": "https://miraistudy.booth.pm/items/9406401"
                      },
                      {
                            "subject": "管理会計論",
                            "badge": "¥0・72頁",
                            "label": "管理会計論 無料見本（72頁・部門別計算＆論証集抜粋）をBOOTHで見る →",
                            "url": "https://miraistudy.booth.pm/items/9406388"
                      }
                ],
                "seoNotes": [
                      {
                            "badge": "解説note",
                            "label": "会計学300点（財務・管理）｜短答の計算力を記述点に変える学習戦略 →",
                            "url": "https://note.com/mirai_study/n/n0a28da6e5c7d"
                      }
                ]
          },
          "tax": {
                "heading": "選択した重点科目（租税法）＋関連科目の¥0無料見本＆解説ガイド",
                "boothSamples": [
                      {
                            "subject": "租税法",
                            "badge": "¥0・106頁",
                            "label": "租税法 無料見本（106頁・本文＋論証集＋過去問マップ）をBOOTHで見る →",
                            "url": "https://miraistudy.booth.pm/items/9296399"
                      },
                      {
                            "subject": "財務会計論",
                            "badge": "¥0・63頁",
                            "label": "財務会計論 無料見本（63頁・会計と税務の接続整理）をBOOTHで見る →",
                            "url": "https://miraistudy.booth.pm/items/9406401"
                      }
                ],
                "seoNotes": [
                      {
                            "badge": "解説note",
                            "label": "会計学300点（財務・管理）｜計算力を記述点に変える学習戦略 →",
                            "url": "https://note.com/mirai_study/n/n0a28da6e5c7d"
                      },
                      {
                            "badge": "解説note",
                            "label": "企業法×監査論｜論証とあてはめの設計図（理論科目共通の型） →",
                            "url": "https://note.com/mirai_study/n/na69984a6373c"
                      }
                ]
          },
          "elective_balance": {
                "heading": "全科目バランス型向け：主要5科目 ¥0無料見本（計389頁）＆解説ガイド",
                "boothSamples": [
                      {
                            "subject": "租税法",
                            "badge": "¥0・106頁",
                            "label": "租税法 無料見本（106頁）をBOOTHで見る →",
                            "url": "https://miraistudy.booth.pm/items/9296399"
                      },
                      {
                            "subject": "財務会計論",
                            "badge": "¥0・63頁",
                            "label": "財務会計論 無料見本（63頁）をBOOTHで見る →",
                            "url": "https://miraistudy.booth.pm/items/9406401"
                      },
                      {
                            "subject": "管理会計論",
                            "badge": "¥0・72頁",
                            "label": "管理会計論 無料見本（72頁）をBOOTHで見る →",
                            "url": "https://miraistudy.booth.pm/items/9406388"
                      },
                      {
                            "subject": "監査論",
                            "badge": "¥0・76頁",
                            "label": "監査論 無料見本（76頁）をBOOTHで見る →",
                            "url": "https://miraistudy.booth.pm/items/9406328"
                      },
                      {
                            "subject": "企業法",
                            "badge": "¥0・72頁",
                            "label": "企業法 無料見本（72頁）をBOOTHで見る →",
                            "url": "https://miraistudy.booth.pm/items/9406202"
                      }
                ],
                "seoNotes": [
                      {
                            "badge": "解説note",
                            "label": "企業法×監査論｜論証とあてはめの設計図を読む →",
                            "url": "https://note.com/mirai_study/n/na69984a6373c"
                      },
                      {
                            "badge": "解説note",
                            "label": "会計学300点（財務・管理）｜計算力を記述点に変える学習戦略を読む →",
                            "url": "https://note.com/mirai_study/n/n0a28da6e5c7d"
                      }
                ]
          }
    },
    analyticsEvents: {
      start: "cpa_sim_start",
      step: "cpa_sim_step",
      result: "cpa_sim_result_view",
      pngDownload: "cpa_sim_png_download",
      ctaClick: "cpa_sim_cta_click"
    },
    faqs: []
  };

  var config = null;
  var isDemoMode = false;
  var currentStep = 0;
  var answers = {
    stage: "tantou_passed_first",
    weeklyHours: 35,
    focusSubject: "tax",
    outputStatus: "mock_plateau",
    remainingMonths: "m3_to_5"
  };

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function trackEvent(eventKey, params) {
    try {
      var name = (config && config.analyticsEvents && config.analyticsEvents[eventKey]) || eventKey;
      var payload = Object.assign({ event: name, mode: isDemoMode ? "demo" : "live" }, params || {});
      if (Array.isArray(window.dataLayer)) {
        window.dataLayer.push(payload);
      }
      if (typeof window.gtag === "function") {
        window.gtag("event", name, payload);
      }
    } catch (_e) {
      // ignore analytics failure
    }
  }

  function detectDemoMode(cfg) {
    if (window.APP_FORCE_DEMO === true) return true;
    try {
      var mc = (cfg && cfg.modeConfig) || {};
      var key = mc.demoQueryParam || "mode";
      var val = mc.demoQueryValue || "demo";
      var params = new URLSearchParams(window.location.search || "");
      return params.get(key) === val;
    } catch (_e) {
      return false;
    }
  }

  function sanitizeConfigForDemo(cfg) {
    var allowed = [
      "appId", "toolId", "version", "updatedAt", "title", "shortTitle",
      "subtitle", "primaryCtaText", "estimatedTime", "privacyNote",
      "modeConfig", "disclaimer", "questions", "analyticsEvents"
    ];
    var out = {};
    for (var i = 0; i < allowed.length; i += 1) {
      var k = allowed[i];
      if (Object.prototype.hasOwnProperty.call(cfg, k)) {
        out[k] = cfg[k];
      }
    }
    return out;
  }

  function loadConfig() {
    if (window.INLINE_CONFIG) {
      return Promise.resolve(window.INLINE_CONFIG);
    }
    if (typeof window.fetch !== "function" || (window.location && window.location.protocol === "file:")) {
      return Promise.resolve(FALLBACK_CONFIG);
    }
    return window.fetch("./config.json", { cache: "no-store" })
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .catch(function () {
        return FALLBACK_CONFIG;
      });
  }

  function applyDemoIsolation() {
    if (!isDemoMode) return;
    var badgeSlot = document.getElementById("headerBadgeSlot");
    if (badgeSlot) {
      badgeSlot.innerHTML = '<span class="badge-demo" data-testid="demo-badge">デモモード表示中</span>';
    }
    var liveEls = document.querySelectorAll(".live-only");
    for (var i = 0; i < liveEls.length; i += 1) {
      liveEls[i].remove();
    }
  }

  function renderQuestion() {
    var qs = config.questions || [];
    var q = qs[currentStep];
    if (!q) return;

    var pct = Math.round(((currentStep + 1) / qs.length) * 100);
    var stepText = document.getElementById("progressStepText");
    var pctText = document.getElementById("progressPercentText");
    var barTrack = document.getElementById("progressBarTrack");
    var barFill = document.getElementById("progressBarFill");
    var heading = document.getElementById("questionHeading");
    var help = document.getElementById("questionHelp");
    var body = document.getElementById("questionBody");
    var backBtn = document.getElementById("backBtn");
    var nextBtn = document.getElementById("nextBtn");

    if (stepText) stepText.textContent = "質問 " + (currentStep + 1) + " / " + qs.length;
    if (pctText) pctText.textContent = pct + "%";
    if (barTrack) barTrack.setAttribute("aria-valuenow", String(pct));
    if (barFill) barFill.style.width = pct + "%";
    if (heading) heading.textContent = q.title;
    if (help) help.textContent = q.help || "";

    if (backBtn) {
      if (currentStep === 0) backBtn.classList.add("hidden");
      else backBtn.classList.remove("hidden");
    }
    if (nextBtn) {
      nextBtn.textContent = currentStep === qs.length - 1 ? "診断結果と6科目配分を見る →" : "次の質問へ →";
    }

    if (!body) return;
    if (q.type === "slider") {
      var curVal = Number(answers[q.id] || q.defaultValue || 35);
      var presetsHtml = (q.presets || []).map(function (p) {
        var active = p === curVal ? " selected" : "";
        return '<button type="button" class="preset-btn num' + active + '" data-preset="' + p + '">' + p + "h/週</button>";
      }).join("");

      body.innerHTML =
        '<div class="slider-box">' +
          '<div class="slider-value-row">' +
            '<span id="sliderDisplay" class="slider-num num">' + curVal + '</span>' +
            '<span class="slider-unit">' + escapeHtml(q.unit || "時間/週") + '</span>' +
          '</div>' +
          '<input id="hoursSlider" type="range" class="range-input" min="' + q.min + '" max="' + q.max + '" step="' + (q.stepValue || 1) + '" value="' + curVal + '" aria-label="1週間の確保可能学習時間">' +
          '<div class="slider-ticks num"><span>' + q.min + 'h/週（社会人・両立）</span><span>35h/週（標準）</span><span>' + q.max + 'h/週（専念フル）</span></div>' +
          '<div class="preset-row">' + presetsHtml + '</div>' +
        '</div>';

      var slider = document.getElementById("hoursSlider");
      var display = document.getElementById("sliderDisplay");
      var syncSlider = function (val) {
        var n = Math.max(q.min, Math.min(q.max, Math.round(Number(val) || q.defaultValue)));
        answers[q.id] = n;
        if (slider) slider.value = String(n);
        if (display) display.textContent = String(n);
        var pBtns = body.querySelectorAll(".preset-btn");
        for (var j = 0; j < pBtns.length; j += 1) {
          var pv = Number(pBtns[j].getAttribute("data-preset"));
          pBtns[j].classList.toggle("selected", pv === n);
        }
      };
      if (slider) {
        slider.addEventListener("input", function (ev) {
          syncSlider(ev.target.value);
        });
      }
      var presetBtns = body.querySelectorAll(".preset-btn");
      for (var k = 0; k < presetBtns.length; k += 1) {
        (function (btn) {
          btn.addEventListener("click", function () {
            syncSlider(btn.getAttribute("data-preset"));
          });
        })(presetBtns[k]);
      }
      return;
    }

    var optsHtml = (q.options || []).map(function (opt) {
      var selected = answers[q.id] === opt.value ? " selected" : "";
      return (
        '<button type="button" class="option-btn' + selected + '" data-value="' + escapeHtml(opt.value) + '">' +
          '<span class="option-label">' + escapeHtml(opt.label) + '</span>' +
          '<span class="option-desc">' + escapeHtml(opt.desc || "") + '</span>' +
        '</button>'
      );
    }).join("");

    body.innerHTML = '<div class="options-grid">' + optsHtml + "</div>";

    var optBtns = body.querySelectorAll(".option-btn");
    for (var m = 0; m < optBtns.length; m += 1) {
      (function (btn) {
        btn.addEventListener("click", function () {
          var v = btn.getAttribute("data-value");
          answers[q.id] = v;
          for (var n = 0; n < optBtns.length; n += 1) {
            optBtns[n].classList.toggle("selected", optBtns[n] === btn);
          }
          _scheduleAutoAdvance();
        });
      })(optBtns[m]);
    }
  }

  /**
   * SVG 1: 6科目別 推奨週間学習配分（上部100%積み上げバー＋6科目横バー）
   */
  function buildAllocationSvg(result) {
    var items = result.subjectAllocation || [];
    var w = 520;
    var h = 296;
    var padX = 16;
    var stackW = w - padX * 2;
    var stackY = 26;
    var stackH = 26;

    var curX = padX;
    var stackRects = "";
    for (var i = 0; i < items.length; i += 1) {
      var it = items[i];
      var segW = i === items.length - 1
        ? (padX + stackW) - curX
        : Math.round((stackW * it.percent) / 100);
      stackRects += '<rect x="' + curX + '" y="' + stackY + '" width="' + Math.max(2, segW - 2) + '" height="' + stackH + '" rx="4" fill="' + it.color + '" />';
      if (segW >= 40) {
        stackRects += '<text x="' + (curX + segW / 2) + '" y="' + (stackY + 17) + '" text-anchor="middle" font-size="11" font-weight="800" fill="#ffffff">' + it.percent + '%</text>';
      }
      curX += segW;
    }

    var maxPct = 1;
    for (var j = 0; j < items.length; j += 1) {
      if (items[j].percent > maxPct) maxPct = items[j].percent;
    }

    var barStartX = 128;
    var barMaxW = 248;
    var rows = "";
    for (var k = 0; k < items.length; k += 1) {
      var s = items[k];
      var ry = 82 + k * 34;
      var bw = Math.max(12, Math.round((s.percent / Math.max(35, maxPct)) * barMaxW));
      rows +=
        '<text x="16" y="' + (ry + 15) + '" font-size="12" font-weight="700" fill="#0f1c2e">' + escapeHtml(s.shortName) + '</text>' +
        '<rect x="' + barStartX + '" y="' + (ry + 2) + '" width="' + barMaxW + '" height="18" rx="6" fill="#eef2f8" />' +
        '<rect x="' + barStartX + '" y="' + (ry + 2) + '" width="' + bw + '" height="18" rx="6" fill="' + s.color + '" />' +
        '<text x="' + (barStartX + barMaxW + 10) + '" y="' + (ry + 15) + '" font-size="12" font-weight="800" fill="#0f1c2e">週 ' + s.hours.toFixed(1) + 'h（' + s.percent + '%）</text>';
    }

    return (
      '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="6科目別推奨週間学習配分（計100%）">' +
        '<text x="16" y="16" font-size="11" font-weight="800" fill="#475569">週間合計 ' + result.input.weeklyHours + '時間（6科目合計 ' + result.totalPercent + '%）</text>' +
        stackRects +
        rows +
      '</svg>'
    );
  }

  /**
   * SVG 2: 5軸論文力バランスレーダーチャート
   */
  function buildRadarSvg(axes) {
    var w = 420;
    var h = 296;
    var cx = 210;
    var cy = 152;
    var r = 78;
    var rings = [1.0, 0.75, 0.5, 0.25];
    var gridPolys = "";

    for (var ri = 0; ri < rings.length; ri += 1) {
      var scale = rings[ri];
      var pts = [];
      for (var i = 0; i < 5; i += 1) {
        var ang = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
        pts.push((cx + r * scale * Math.cos(ang)).toFixed(1) + "," + (cy + r * scale * Math.sin(ang)).toFixed(1));
      }
      gridPolys += '<polygon points="' + pts.join(" ") + '" fill="none" stroke="#cbd5e1" stroke-width="1" />';
    }

    var spokes = "";
    var dataPts = [];
    var dots = "";
    var labels = "";

    var labelPos = [
      { dx: 0, dy: -r - 20, anchor: "middle" },
      { dx: r + 14, dy: -20, anchor: "start" },
      { dx: 54, dy: r + 20, anchor: "start" },
      { dx: -54, dy: r + 20, anchor: "end" },
      { dx: -r - 14, dy: -20, anchor: "end" }
    ];

    for (var j = 0; j < axes.length; j += 1) {
      var ax = axes[j];
      var a = -Math.PI / 2 + (j * 2 * Math.PI) / 5;
      var ex = cx + r * Math.cos(a);
      var ey = cy + r * Math.sin(a);
      spokes += '<line x1="' + cx + '" y1="' + cy + '" x2="' + ex.toFixed(1) + '" y2="' + ey.toFixed(1) + '" stroke="#cbd5e1" stroke-width="1" />';

      var ratio = Math.max(0.15, Math.min(1, ax.score / 100));
      var px = cx + r * ratio * Math.cos(a);
      var py = cy + r * ratio * Math.sin(a);
      dataPts.push(px.toFixed(1) + "," + py.toFixed(1));
      dots += '<circle cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="4.5" fill="#d97706" stroke="#ffffff" stroke-width="1.5" />';

      var lp = labelPos[j];
      labels +=
        '<text x="' + (cx + lp.dx) + '" y="' + (cy + lp.dy) + '" text-anchor="' + lp.anchor + '" font-size="12" font-weight="800" fill="#0f1c2e">' +
          escapeHtml(ax.label) +
        '</text>' +
        '<text x="' + (cx + lp.dx) + '" y="' + (cy + lp.dy + 15) + '" text-anchor="' + lp.anchor + '" font-size="11" font-weight="700" fill="#1e3a8a">' +
          ax.score + '点' +
        '</text>';
    }

    return (
      '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="5軸論文力バランスレーダー">' +
        gridPolys +
        spokes +
        '<polygon points="' + dataPts.join(" ") + '" fill="rgba(30, 58, 138, 0.24)" stroke="#1e3a8a" stroke-width="2.5" />' +
        dots +
        labels +
      '</svg>'
    );
  }

  /**
   * Canvas 1200x630 PNG 結果サマリー画像生成
   */
  function renderResultCanvas(result) {
    var canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 630;
    var ctx = canvas.getContext("2d");
    if (!ctx) return "";

    var grad = ctx.createLinearGradient(0, 0, 1200, 630);
    grad.addColorStop(0, "#0d1830");
    grad.addColorStop(0.55, "#172e5e");
    grad.addColorStop(1, "#1c487e");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1200, 630);

    // 左アクセント
    ctx.fillStyle = "#f59e0b";
    ctx.fillRect(0, 0, 14, 630);

    // ヘッダー帯
    ctx.fillStyle = "#fef3c7";
    ctx.font = "bold 20px sans-serif";
    ctx.fillText("公認会計士 論文式 科目別学習配分＆合格ロードマップ 30秒診断結果", 52, 60);

    // タイプ名
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 36px sans-serif";
    ctx.fillText(result.typeCode + " ｜ " + result.typeName, 52, 118);

    // スコアカード
    ctx.fillStyle = "rgba(255,255,255,0.12)";
    ctx.fillRect(52, 146, 330, 130);
    ctx.fillStyle = "#fde68a";
    ctx.font = "bold 18px sans-serif";
    ctx.fillText("総合合格準備度ランク：" + result.rank + "（" + result.rankLabel + "）", 70, 184);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 54px sans-serif";
    ctx.fillText(String(result.overallScore) + " / 100点", 70, 250);

    // 投下時間カード
    ctx.fillStyle = "rgba(255,255,255,0.12)";
    ctx.fillRect(402, 146, 360, 130);
    ctx.fillStyle = "#bae6fd";
    ctx.font = "bold 18px sans-serif";
    ctx.fillText("週間学習時間 / 本試験まで目安", 420, 184);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 32px sans-serif";
    ctx.fillText("週 " + result.input.weeklyHours + "h ／ 計約 " + result.estimatedTotalHours + "h", 420, 232);
    ctx.fillStyle = "#e2e8f0";
    ctx.font = "16px sans-serif";
    ctx.fillText("最重点科目：" + result.topSubject.name + "（週" + result.topSubject.hours.toFixed(1) + "h・" + result.topSubject.percent + "%）", 420, 262);

    // 右側：5軸スコア一覧
    ctx.fillStyle = "rgba(255,255,255,0.1)";
    ctx.fillRect(790, 146, 360, 390);
    ctx.fillStyle = "#fde68a";
    ctx.font = "bold 20px sans-serif";
    ctx.fillText("5軸論文力バランス", 814, 186);

    for (var i = 0; i < result.radarAxes.length; i += 1) {
      var ax = result.radarAxes[i];
      var ay = 232 + i * 56;
      ctx.fillStyle = "#f8fafc";
      ctx.font = "bold 18px sans-serif";
      ctx.fillText(ax.label, 814, ay);
      ctx.fillStyle = "#38bdf8";
      ctx.fillText(ax.score + "点", 1072, ay);
      ctx.fillStyle = "rgba(255,255,255,0.18)";
      ctx.fillRect(814, ay + 12, 310, 10);
      ctx.fillStyle = "#f59e0b";
      ctx.fillRect(814, ay + 12, Math.round((310 * ax.score) / 100), 10);
    }

    // 左下：6科目週間配分バー
    ctx.fillStyle = "#fde68a";
    ctx.font = "bold 20px sans-serif";
    ctx.fillText("6科目別 推奨週間配分（合計 100%）", 52, 322);

    for (var j = 0; j < result.subjectAllocation.length; j += 1) {
      var sub = result.subjectAllocation[j];
      var sy = 354 + j * 34;
      ctx.fillStyle = "#f1f5f9";
      ctx.font = "bold 16px sans-serif";
      ctx.fillText(sub.shortName, 52, sy + 14);
      ctx.fillStyle = "rgba(255,255,255,0.16)";
      ctx.fillRect(160, sy, 420, 18);
      ctx.fillStyle = sub.color;
      ctx.fillRect(160, sy, Math.max(12, Math.round((420 * sub.percent) / 40)), 18);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 16px sans-serif";
      ctx.fillText("週 " + sub.hours.toFixed(1) + "h（" + sub.percent + "%）", 596, sy + 14);
    }

    // 下部免責要約
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "14px sans-serif";
    ctx.fillText("※一般的な出題構成・学習目安に基づくシミュレーションであり合格保証ではありません。最新情報は公認会計士・監査審査会の公式発表をご確認ください。", 52, 594);

    return canvas.toDataURL("image/png");
  }

  function findRoute(routeId) {
    var list = (config && config.routes) || [];
    for (var i = 0; i < list.length; i += 1) {
      if (list[i].routeId === routeId) return list[i];
    }
    return list[0] || null;
  }

  function renderModeDynamicSlot(result) {
    var slot = document.getElementById("modeDynamicSlot");
    if (!slot) return;

    if (isDemoMode) {
      var notice = (config.modeConfig && config.modeConfig.demoFallbackNotice) || {};
      var cleanJson = JSON.stringify(sanitizeConfigForDemo(config), null, 2);
      slot.innerHTML =
        '<section class="demo-panel" data-testid="demo-fallback-notice" aria-label="デモモード案内エリア">' +
          '<span class="demo-panel-badge">' + escapeHtml(notice.badge || "デモモード表示中") + '</span>' +
          '<h3>' + escapeHtml(notice.headline || "診断結果に応じたご案内エリア（サンプル枠）") + '</h3>' +
          '<p>' + escapeHtml(notice.body || "") + '</p>' +
          '<button type="button" class="demo-disabled-cta" data-testid="demo-disabled-cta" disabled>' +
            escapeHtml(notice.ctaLabel || "貴社フォーム・学習相談へ（デモボタン）") +
          '</button>' +
          '<div class="demo-json-controls">' +
            '<button id="toggleJsonBtn" type="button" class="btn-demo-tool">設定分離 config.json（サニタイズ済み）を表示</button>' +
            '<button id="copyJsonBtn" type="button" class="btn-demo-tool">設定JSONをコピー</button>' +
          '</div>' +
          '<div id="demoJsonWrap" class="demo-json-wrap hidden">' +
            '<pre id="demoJsonPre"></pre>' +
          '</div>' +
        '</section>';

      var preEl = document.getElementById("demoJsonPre");
      if (preEl) preEl.textContent = cleanJson;

      var toggleBtn = document.getElementById("toggleJsonBtn");
      var copyBtn = document.getElementById("copyJsonBtn");
      var wrap = document.getElementById("demoJsonWrap");
      if (toggleBtn && wrap) {
        toggleBtn.addEventListener("click", function () {
          var isHidden = wrap.classList.toggle("hidden");
          toggleBtn.textContent = isHidden
            ? "設定分離 config.json（サニタイズ済み）を表示"
            : "設定分離 config.json を閉じる";
        });
      }
      if (copyBtn) {
        copyBtn.addEventListener("click", function () {
          if (navigator && navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
            navigator.clipboard.writeText(cleanJson);
          }
          copyBtn.textContent = "コピーしました";
        });
      }
      return;
    }

    var route = findRoute(result.routeId);
    if (!route) return;
    var hints = config.commonUxHints || {};
    var preItemsHtml = (route.preCheckItems || []).map(function (item) {
      return "<li>" + escapeHtml(item) + "</li>";
    }).join("");

    var dynamicPriceMap = hints.dynamicPriceLabels || {};
    var offerPhase = (result.offerWindow && result.offerWindow.phase) || "regular";
    var dynamicPriceText = dynamicPriceMap[offerPhase] || "";
    var priceNoteHtml = route.primary && route.primary.useDynamicPriceNote && dynamicPriceText
      ? '<p class="dynamic-price-note" data-testid="dynamic-price-note">' + escapeHtml(dynamicPriceText) + "</p>"
      : "";

    var decorateHref = function (rawUrl) {
      if (window.SimTelemetry && typeof window.SimTelemetry.decorateUrl === "function") {
        return window.SimTelemetry.decorateUrl(rawUrl);
      }
      return rawUrl;
    };

    var noteBtnHtml = route.noteGuide && route.noteGuide.url
      ? '<a id="tertiaryCtaLink" class="btn btn-live-tertiary" href="' + escapeHtml(decorateHref(route.noteGuide.url)) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(route.noteGuide.ctaLabel) + "</a>"
      : "";

    var focusKey = (result && result.input && result.input.focusSubject) || "elective_balance";
    var sbMap = (config && config.subjectBacklinks) || FALLBACK_CONFIG.subjectBacklinks || {};
    var sbEntry = sbMap[focusKey] || sbMap.elective_balance || null;
    var subjectBacklinksHtml = "";
    if (sbEntry) {
      var sampleLinksHtml = (sbEntry.boothSamples || []).map(function (item, idx) {
        return (
          '<a class="btn btn-subject-sample" data-testid="subject-booth-link" data-subject="' + escapeHtml(item.subject || "") + '" href="' + escapeHtml(decorateHref(item.url)) + '" target="_blank" rel="noopener noreferrer">' +
            '<span class="subject-link-badge">' + escapeHtml(item.badge || "¥0") + '</span>' +
            '<span class="subject-link-text">' + escapeHtml(item.label) + '</span>' +
          '</a>'
        );
      }).join("");
      var seoLinksHtml = (sbEntry.seoNotes || []).map(function (item) {
        return (
          '<a class="btn btn-subject-note" data-testid="subject-note-link" href="' + escapeHtml(decorateHref(item.url)) + '" target="_blank" rel="noopener noreferrer">' +
            '<span class="subject-link-badge subject-link-badge-note">' + escapeHtml(item.badge || "解説note") + '</span>' +
            '<span class="subject-link-text">' + escapeHtml(item.label) + '</span>' +
          '</a>'
        );
      }).join("");
      subjectBacklinksHtml =
        '<div class="subject-backlinks-box" data-testid="subject-backlinks" data-focus-subject="' + escapeHtml(focusKey) + '">' +
          '<p class="subject-backlinks-title">' + escapeHtml(sbEntry.heading || "重点科目別の¥0無料見本＆解説ガイド") + '</p>' +
          '<div class="subject-backlinks-list">' + sampleLinksHtml + seoLinksHtml + '</div>' +
        '</div>';
    }

    slot.innerHTML =
      '<section class="live-rec-box" data-testid="live-recommendations" data-route-id="' + escapeHtml(route.routeId) + '" aria-label="診断タイプ別のおすすめ次アクション">' +
        '<div class="pr-header">' +
          '<span class="pr-tag">' + escapeHtml(hints.prBadge || "【PR・自社教材/サービス】") + '</span>' +
          '<span class="pr-notice">' + escapeHtml(hints.prNotice || "") + '</span>' +
        '</div>' +
        '<span class="route-badge">' + escapeHtml(route.primary.badge || "") + '</span>' +
        '<p class="live-rec-tagline">' + escapeHtml(route.resultTagline || "") + '</p>' +
        '<h3>' + escapeHtml(route.primary.title || "") + '</h3>' +
        '<p class="live-rec-desc">' + escapeHtml(route.primary.desc || "") + '</p>' +
        priceNoteHtml +
        '<div class="cta-stack">' +
          '<a id="primaryCtaLink" class="btn btn-live-primary" href="' + escapeHtml(decorateHref(route.primary.url)) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(route.primary.ctaLabel) + '</a>' +
          '<a id="secondaryCtaLink" class="btn btn-live-secondary" href="' + escapeHtml(decorateHref(route.secondary.url)) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(route.secondary.ctaLabel) + '</a>' +
          noteBtnHtml +
        '</div>' +
        '<p class="micro-copy">' + escapeHtml(route.primary.microCopy || "") + '</p>' +
        subjectBacklinksHtml +
        '<div class="precheck-box">' +
          '<p class="precheck-title">利用・申込み前の確認チェック（3点）</p>' +
          '<ul class="precheck-list">' + preItemsHtml + '</ul>' +
        '</div>' +
        '<p class="browser-tip" data-testid="standard-browser-tip">' + escapeHtml(hints.standardBrowserTip || "") + '</p>' +
      '</section>';

    var pLink = document.getElementById("primaryCtaLink");
    if (pLink) {
      pLink.addEventListener("click", function () {
        trackEvent("ctaClick", { route_id: route.routeId, slot: "primary" });
      });
    }
    var sLink = document.getElementById("secondaryCtaLink");
    if (sLink) {
      sLink.addEventListener("click", function () {
        trackEvent("ctaClick", { route_id: route.routeId, slot: "secondary" });
      });
    }
  }

  function renderResult() {
    var result = window.CpaRoadmapCalc.evaluate(answers);

    var wizard = document.getElementById("wizardSection");
    var resultSec = document.getElementById("resultSection");
    if (wizard) wizard.classList.add("hidden");
    if (resultSec) resultSec.classList.remove("hidden");

    var badge = document.getElementById("typeCodeBadge");
    var heading = document.getElementById("resultHeading");
    var tagline = document.getElementById("typeTagline");
    var chips = document.getElementById("highlightChips");
    var dialRank = document.getElementById("dialRank");
    var dialScore = document.getElementById("dialScore");

    if (badge) badge.textContent = result.typeCode + " ｜ 総合合格準備度 " + result.rank + "（" + result.rankLabel + "）";
    if (heading) heading.textContent = result.typeName;
    if (tagline) tagline.textContent = result.typeSummary;
    if (chips) {
      chips.innerHTML = result.highlights.map(function (h) {
        return '<span class="highlight-chip">✓ ' + escapeHtml(h) + "</span>";
      }).join("");
    }
    if (dialRank) dialRank.textContent = "RANK " + result.rank;
    if (dialScore) dialScore.textContent = String(result.overallScore);

    var kpiTop = document.getElementById("kpiTopSubject");
    var kpiTopSub = document.getElementById("kpiTopSubjectSub");
    var kpiTotal = document.getElementById("kpiTotalHours");
    var kpiTotalSub = document.getElementById("kpiTotalHoursSub");
    var kpiWeak = document.getElementById("kpiWeakAxis");
    var kpiWeakSub = document.getElementById("kpiWeakAxisSub");

    if (kpiTop) kpiTop.textContent = result.topSubject.name;
    if (kpiTopSub) kpiTopSub.textContent = "週 " + result.topSubject.hours.toFixed(1) + "時間（" + result.topSubject.percent + "%）";
    if (kpiTotal) kpiTotal.textContent = "約 " + result.estimatedTotalHours.toLocaleString("ja-JP") + "時間";
    if (kpiTotalSub) kpiTotalSub.textContent = "週" + result.input.weeklyHours + "h × 目安" + result.remainingWeeks + "週";
    if (kpiWeak) kpiWeak.textContent = result.weakestAxis.label;
    if (kpiWeakSub) kpiWeakSub.textContent = "現在 " + result.weakestAxis.score + " / 100点";

    var condList = document.getElementById("conditionsList");
    if (condList) {
      condList.innerHTML = result.conditionsSummary.map(function (c) {
        return '<span class="cond-pill"><strong>' + escapeHtml(c.label) + "：</strong>" + escapeHtml(c.value) + "</span>";
      }).join("");
    }

    var allocHolder = document.getElementById("allocationSvgHolder");
    var allocNote = document.getElementById("allocationChartNote");
    if (allocHolder) allocHolder.innerHTML = buildAllocationSvg(result);
    if (allocNote) {
      allocNote.textContent = "6科目の合計は厳密に " + result.totalPercent + "%（週 " + result.totalHours.toFixed(1) + "時間）で一致しています。一部科目合格がある場合は、免除科目の時間を残る受験科目へ振り替えてご活用ください。";
    }

    var radarHolder = document.getElementById("radarSvgHolder");
    if (radarHolder) radarHolder.innerHTML = buildRadarSvg(result.radarAxes);

    var roadmapGrid = document.getElementById("roadmapGrid");
    if (roadmapGrid) {
      roadmapGrid.innerHTML = result.roadmapPhases.map(function (p, idx) {
        return (
          '<article class="phase-card p' + (idx + 1) + '">' +
            '<span class="phase-tag">' + escapeHtml(p.phase) + '</span>' +
            '<span class="phase-period">' + escapeHtml(p.period) + '</span>' +
            '<h4 class="phase-title">' + escapeHtml(p.title) + '</h4>' +
            '<p class="phase-detail">' + escapeHtml(p.detail) + '</p>' +
          '</article>'
        );
      }).join("");
    }

    var stepsList = document.getElementById("nextStepsList");
    if (stepsList) {
      stepsList.innerHTML = result.nextSteps.map(function (st, idx) {
        return (
          '<label class="check-item" data-step-idx="' + idx + '">' +
            '<input type="checkbox" aria-label="' + escapeHtml(st.title) + '">' +
            '<span>' +
              '<span class="check-title">' + (idx + 1) + ". " + escapeHtml(st.title) + '</span>' +
              '<span class="check-detail">' + escapeHtml(st.detail) + '</span>' +
            '</span>' +
          '</label>'
        );
      }).join("");

      var items = stepsList.querySelectorAll(".check-item");
      for (var i = 0; i < items.length; i += 1) {
        (function (el) {
          var cb = el.querySelector("input");
          if (cb) {
            cb.addEventListener("change", function () {
              el.classList.toggle("checked", cb.checked);
            });
          }
        })(items[i]);
      }
    }

    var pngUrl = renderResultCanvas(result);
    var dlBtn = document.getElementById("downloadPngBtn");
    var preview = document.getElementById("canvasPreview");
    if (dlBtn && pngUrl) {
      dlBtn.setAttribute("href", pngUrl);
    }
    if (preview && pngUrl) {
      preview.innerHTML = '<img src="' + pngUrl + '" alt="公認会計士論文式 学習配分＆合格ロードマップ診断結果サマリー画像">';
    }

    renderModeDynamicSlot(result);
    trackEvent("result", {
      type_key: result.typeKey,
      route_id: result.routeId,
      score: result.overallScore,
      rank: result.rank
    });
  }

  function bindGlobalEvents() {
    var startBtn = document.getElementById("startBtn");
    var backBtn = document.getElementById("backBtn");
    var nextBtn = document.getElementById("nextBtn");
    var retryBtn = document.getElementById("retryBtn");
    var dlBtn = document.getElementById("downloadPngBtn");

    if (startBtn) {
      startBtn.addEventListener("click", function () {
        trackEvent("start");
        var wiz = document.getElementById("wizardSection");
        if (wiz && typeof wiz.scrollIntoView === "function") {
          wiz.scrollIntoView({ behavior: "smooth" });
        }
      });
    }

    if (backBtn) {
      backBtn.addEventListener("click", function () {
        _cancelAutoAdvance();
        if (currentStep > 0) {
          currentStep -= 1;
          renderQuestion();
        }
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        var qs = (config && config.questions) || [];
        trackEvent("step", { step: currentStep + 1 });
        if (currentStep < qs.length - 1) {
          currentStep += 1;
          renderQuestion();
        } else {
          renderResult();
        }
      });
    }

    if (retryBtn) {
      retryBtn.addEventListener("click", function () {
        currentStep = 0;
        var wizard = document.getElementById("wizardSection");
        var resultSec = document.getElementById("resultSection");
        if (resultSec) resultSec.classList.add("hidden");
        if (wizard) wizard.classList.remove("hidden");
        renderQuestion();
      });
    }

    if (dlBtn) {
      dlBtn.addEventListener("click", function () {
        trackEvent("pngDownload");
      });
    }
  }

  function init() {
    loadConfig().then(function (loaded) {
      config = loaded || FALLBACK_CONFIG;
      isDemoMode = detectDemoMode(config);
      applyDemoIsolation();
      bindGlobalEvents();
      renderQuestion();
      if (isDemoMode) {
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
