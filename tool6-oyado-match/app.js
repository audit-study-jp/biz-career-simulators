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
    appId: "tool6-oyado-match",
    toolId: "oyado_private_stay_match_diagnosis",
    version: "1.0.0",
    updatedAt: "2026-12-16",
    title: "30秒 あなたにぴったりのプライベート宿タイプ診断（客室サウナ×家族旅行）",
    shortTitle: "プライベート宿タイプ30秒診断（客室サウナ×家族旅行）",
    subtitle: "全5問・30秒・登録不要。同行者・重視したい体験・希望エリア・1泊予算・出発時期から、あなたに最適なプライベート宿タイプ（6分類）・総合マッチ度・5軸トラベル志向レーダー・予算フィット比較をブラウザ内で即時判定します。",
    primaryCtaText: "30秒で自分にぴったりの宿タイプを診断する →",
    estimatedTime: "全5問・約30秒",
    privacyNote: "登録不要・個人情報入力なし・ブラウザ内完結",
    modeConfig: {
      demoQueryParam: "mode",
      demoQueryValue: "demo",
      hideExternalCtaInDemoMode: true,
      demoFallbackNotice: {
        badge: "デモモード表示中",
        headline: "診断結果に応じた宿泊プラン・空室検索のご案内エリア（サンプル枠）",
        body: "※デモモード：本番導入時は、診断結果の宿タイプ（客室サウナ・一棟貸しヴィラ・赤ちゃん歓迎旅館・三世代二間客室など）と希望エリア・予算帯に合わせて、貴社公式サイトの客室一覧・空室検索ページ・特集ページ・公式LINEなどへ自動で誘導を出し分けられます。",
        ctaLabel: "貴社公式プラン一覧・空室検索・公式LINEへ（デモボタン）",
        ctaDisabled: true
      }
    },
    commonUxHints: {
      prBadge: "PR",
      prNotice: "本セクションにはプロモーション（広告）が含まれる宿泊施設紹介メディアの公開特集ページへの案内リンクを掲載しています。宿選び・条件比較の参考情報としてご覧ください。",
      standardBrowserTip: "スマートフォンからご覧の方は、アプリ内画面ではなく Safari や Chrome などの標準ブラウザで開くと特集ページの閲覧や空室確認・予約画面への移動がスムーズです。",
      fallbackSaunaUrl: "https://saunaoyado.com/",
      fallbackKazokuUrl: "https://kazokuoyado.com/"
    },
    disclaimer: {
      mandatory: "本診断の判定結果・想定予算レンジ・おすすめ宿タイプは、ご選択いただいた条件に基づく一般的な目安・参考情報です。掲載料金・空室・設備条件（客室サウナ温度・水風呂・部屋食対応・ベビー備品・貸切風呂等）は時期・曜日・宿泊プランにより変動するため、予約前に必ず各宿泊施設・予約サイトの公式情報をご確認ください。",
      assumptionNote: "1泊あたりの相場レンジは1室または大人2名利用を想定した一般的な目安帯です。ハイシーズン・連休・食事グレード・人数追加により変動します。"
    },
    questions: [
      {
        id: "companion",
        step: 1,
        title: "今回の旅行はどなたと行く予定ですか？（同行者・旅のスタイル）",
        help: "同行者構成に合わせて、客室プライベートサウナ中心か、部屋食・二間・ベビー安心設計の家族宿中心かを判定します。",
        type: "cards",
        options: [
          { value: "couple", label: "カップル・夫婦2人旅", desc: "ふたりの時間を大切に、客室サウナや露天風呂でプライベートな非日常を満喫" },
          { value: "baby_family", label: "赤ちゃん・乳幼児連れファミリー", desc: "部屋食・客室風呂・ベビー備品など、周囲に気兼ねせず安心して泊まれる宿を優先" },
          { value: "multi_family", label: "子ども〜三世代の家族旅行", desc: "二間続きの和室や離れ・貸切風呂など、世代を問わずゆったりくつろげる空間" },
          { value: "friends_group", label: "友人3〜5人グループ・女子旅", desc: "一棟貸しヴィラや広めのサウナ付き客室で、時間を気にせず語らえる滞在" },
          { value: "solo_reward", label: "ひとりご褒美旅", desc: "自分のペースで何度もととのい、温泉や読書に没頭できるおこもりステイ" }
        ]
      },
      {
        id: "experience",
        step: 2,
        title: "今回の宿でいちばん重視したい体験はどれですか？",
        help: "5軸トラベル志向（プライベート感・サウナ/温浴・ファミリー安心・ラグジュアリー・アクセス）の重みづけに反映します。",
        type: "cards",
        options: [
          { value: "private_sauna", label: "客室プライベートサウナ＆水風呂でととのう", desc: "セルフロウリュ・水風呂・外気浴を、滞在中いつでも好きなタイミングで満喫" },
          { value: "private_onsen", label: "客室露天風呂・貸切風呂でのんびり", desc: "名湯や半露天風呂を自分たちだけの空間でゆったり楽しむ温泉重視ステイ" },
          { value: "spacious_villa", label: "広い二間客室・一棟貸しヴィラで気兼ねなく", desc: "足音や会話を気にせず過ごせる独立空間・離れ・プライベートヴィラを重視" },
          { value: "balance_value", label: "食事・温泉・コスパのバランス重視", desc: "部屋食や地元料理、温泉の質、アクセスと価格帯のトータル満足度を重視" }
        ]
      },
      {
        id: "area",
        step: 3,
        title: "希望エリアはどこですか？",
        help: "選択したエリアに合わせて、該当地域の特集ページや移動・季節のチェックポイントを最適化します。",
        type: "cards",
        options: [
          { value: "hakone_izu_atami", label: "箱根・伊豆・熱海［関東近郊］", desc: "首都圏からアクセス良好。客室サウナ・部屋食ファミリー旅館の選択肢が豊富" },
          { value: "nasu_karuizawa", label: "那須・軽井沢・甲信越", desc: "高原の自然外気浴・一棟貸しヴィラ・子連れに優しいリゾート宿が充実" },
          { value: "kansai_tokai", label: "関西・東海［京都・城崎・有馬等］", desc: "有馬・城崎・淡路・伊勢など、名湯とプライベート空間を両立できる人気圏" },
          { value: "nationwide_resort", label: "北海道・東北・九州・沖縄［全国］", desc: "雪見サウナ・九州の名湯離れ・海絶景リゾートまで全国からベスト候補を探索" }
        ]
      },
      {
        id: "budget",
        step: 4,
        title: "1泊あたりの予算目安（1室または大人2名目安）はどのくらいですか？",
        help: "希望予算帯と各宿タイプの一般的な相場レンジを比較し、予算フィット度とコスパ重視の選び方を可視化します。",
        type: "cards",
        options: [
          { value: "under_40k", label: "3万円未満〜4万円台", desc: "コスパ良く客室サウナや家族向け温泉宿を探したい標準エントリー帯" },
          { value: "50k_70k", label: "5万円〜7万円台", desc: "食事・温泉・客室設備のバランスが最も充実する王道プライス帯" },
          { value: "80k_110k", label: "8万円〜11万円台", desc: "記念日やご褒美旅行に、ワンランク上の専用サウナ・露天・部屋食を満喫" },
          { value: "over_120k", label: "12万円以上のラグジュアリー", desc: "1日1組限定ヴィラやスイート客室で極上のプライベート滞在を実現" }
        ]
      },
      {
        id: "timing",
        step: 5,
        title: "出発時期やこだわり条件に近いものを選んでください",
        help: "季節・移動手段・検討フェーズに合わせて、宿選びで失敗しない3ステップと最適な特集ページをご案内します。",
        type: "cards",
        options: [
          { value: "winter_snow", label: "冬の雪見・温泉シーズン", desc: "澄んだ冷気の外気浴や雪見露天、冬の味覚をじっくり味わいたい" },
          { value: "weekend_refresh", label: "週末・連休の近場リフレッシュ", desc: "1泊2日で移動負担を抑え、チェックインから満喫できる宿を選びたい" },
          { value: "train_access", label: "車なし・電車アクセス重視", desc: "新幹線・特急と送迎バスや徒歩で無理なく行ける駅近・送迎付き宿を優先" },
          { value: "comparing_first", label: "まだ決まっていない・まず候補を比較したい", desc: "条件に合う定番エリアと人気宿のタイプを広く見比べてから決めたい" }
        ]
      }
    ],
    routes: [
      {
        routeId: "SAUNA_COUPLE_RETREAT",
        mediaBrand: "saunaoyado",
        mediaName: "サウなお宿",
        resultTagline: "極上おこもり・ふたりサウナステイ型｜客室サウナ＆水風呂でふたりの非日常をととのえる",
        primary: {
          badge: "客室サウナ専門メディア『サウなお宿』",
          title: "カップル・夫婦におすすめの客室サウナ付き宿特集",
          desc: "セルフロウリュ・水風呂・外気浴テラスを備えた2人旅向けの客室サウナ付きホテル・旅館を厳選比較しています。",
          url: "https://saunaoyado.com/articles/couples-sauna-rooms.html",
          ctaLabel: "自分に合うカップル向け客室サウナ宿を見る →",
          microCopy: "無料公開・登録不要／エリア・水風呂・予算帯で絞り込み可能"
        },
        secondary: {
          title: "失敗しない客室サウナ付き宿の予約前チェックリスト",
          url: "https://saunaoyado.com/articles/booking-checklist-sauna-room.html",
          ctaLabel: "予約前に見るべきサウナ温度・水風呂チェックリストを確認する →"
        },
        preCheckItems: [
          "客室サウナの熱源・最高温度・セルフロウリュ可否と、水風呂（チラー有無・水温目安）の仕様を公式ページで確認すること",
          "チェックイン〜チェックアウト時刻と、夜間のサウナ利用可能時間（24時間利用可か時間指定か）を確認すること",
          "掲載料金や食事有無（素泊まり／2食付き）は日程で変動するため、必ず最新の空室カレンダーと総額を確認すること"
        ]
      },
      {
        routeId: "SAUNA_SOLO_TOTONOU",
        mediaBrand: "saunaoyado",
        mediaName: "サウなお宿",
        resultTagline: "ひとり没入・ご褒美ととのい宿型｜誰にも邪魔されず自分のリズムでととのう",
        primary: {
          badge: "客室サウナ専門メディア『サウなお宿』",
          title: "ひとり旅・1名利用OKの客室サウナ付き宿特集",
          desc: "1名利用プランに対応し、気兼ねなくセルフロウリュや水風呂・温泉を独り占めできるご褒美宿を厳選しています。",
          url: "https://saunaoyado.com/articles/solo-sauna-rooms.html",
          ctaLabel: "自分に合うひとり旅OKの客室サウナ宿を見る →",
          microCopy: "無料公開・登録不要／1名宿泊対応・電車アクセス・予算帯で比較"
        },
        secondary: {
          title: "目的・予算別の客室サウナ付き宿の選び方ガイド",
          url: "https://saunaoyado.com/articles/choose-by-purpose-and-budget.html",
          ctaLabel: "予算帯別の客室サウナ宿の選び方ガイドを見る →"
        },
        preCheckItems: [
          "1名利用プランの設定有無（曜日によって1名予約不可の宿もあるため事前確認）と総額をチェックすること",
          "最寄駅からの送迎予約の要否・終電/バス時刻と、チェックイン後の食事導線（素泊まり時の周辺飲食等）を確認すること",
          "客室サウナの予熱時間・水風呂の有無・アメニティ（サウナハットや館内着）を予約前に公式情報で確認すること"
        ]
      },
      {
        routeId: "SAUNA_GROUP_VILLA",
        mediaBrand: "saunaoyado",
        mediaName: "サウなお宿",
        resultTagline: "一棟貸し・仲間と貸切サウナヴィラ型｜広々空間とプライベートサウナをみんなで満喫",
        primary: {
          badge: "客室サウナ専門メディア『サウなお宿』",
          title: "大人数・グループOK＆一棟貸しプライベートサウナヴィラ特集",
          desc: "友人3〜5人のグループ旅や女子旅に最適な、一棟貸しヴィラ・広いリビング・プライベートサウナ付き宿を比較しています。",
          url: "https://saunaoyado.com/articles/private-villa-sauna-guide.html",
          ctaLabel: "自分に合う一棟貸し・グループ向けサウナヴィラを見る →",
          microCopy: "無料公開・登録不要／定員・1人あたりコスパ・設備条件で比較"
        },
        secondary: {
          title: "大人数で泊まれる客室サウナ付き宿特集",
          url: "https://saunaoyado.com/articles/large-group-sauna-rooms.html",
          ctaLabel: "大人数・グループ対応の客室サウナ宿一覧も見る →"
        },
        preCheckItems: [
          "1棟料金か1人あたり料金か、また定員（3〜5名以上）時のベッド数・布団追加条件を予約前に確認すること",
          "水着着用の要否、BBQ・キッチン利用ルール、夜間21時以降の屋外会話ルール（静粛時間）を確認すること",
          "駐車場台数や食材の買い出し場所・事前予約制オプション（薪追加・アロマ等）の料金を公式情報で確認すること"
        ]
      },
      {
        routeId: "SAUNA_ONSEN_BALANCE",
        mediaBrand: "saunaoyado",
        mediaName: "サウなお宿",
        resultTagline: "温泉×客室サウナ・欲張りリフレッシュ型｜客室露天とサウナ・食事コスパをバランス良く堪能",
        primary: {
          badge: "客室サウナ専門メディア『サウなお宿』",
          title: "客室温泉露天風呂×プライベートサウナ付き宿特集",
          desc: "天然温泉や露天風呂の心地よさと、プライベートサウナ＆水風呂の爽快感をどちらも楽しめる名宿を厳選しています。",
          url: "https://saunaoyado.com/articles/onsen-roten-sauna-rooms.html",
          ctaLabel: "自分に合う温泉露天×客室サウナ宿を見る →",
          microCopy: "無料公開・登録不要／温泉・食事・予算バランスで比較可能"
        },
        secondary: {
          title: "目的・予算別に選ぶ客室サウナ付き宿ガイド",
          url: "https://saunaoyado.com/articles/choose-by-purpose-and-budget.html",
          ctaLabel: "予算帯・目的別の選び方ガイドも確認する →"
        },
        preCheckItems: [
          "客室露天風呂が「天然温泉（源泉かけ流し／循環）」か「沸かし湯」か、入湯税の別途有無を公式情報で確認すること",
          "夕食・朝食の提供形式（部屋食・個室食事処・ビュッフェ）とアレルギー対応の事前連絡期限を確認すること",
          "週末・連休は客室サウナ付き部屋から先に満室になりやすいため、キャンセル規定と合わせて早めの空室確認を行うこと"
        ]
      },
      {
        routeId: "FAMILY_BABY_ANSHIN",
        mediaBrand: "kazokuoyado",
        mediaName: "かぞくお宿",
        resultTagline: "赤ちゃん安心・部屋食＆客室露天デビュー型｜周りに気兼ねなく初めての家族温泉旅行へ",
        primary: {
          badge: "家族・子連れ温泉旅館メディア『かぞくお宿』",
          title: "ウェルカムベビー＆ベビー備品が充実した家族向け温泉旅館特集",
          desc: "朝夕部屋食・客室露天風呂・貸切風呂・おむつ用ゴミ箱やベビーバス等の安心設備が整った子連れ歓迎旅館を厳選しています。",
          url: "https://kazokuoyado.com/articles/welcome-baby-and-babygoods.html",
          ctaLabel: "赤ちゃん連れで安心できる家族向け温泉旅館を見る →",
          microCopy: "無料公開・登録不要／部屋食・ベビー備品・貸切風呂の有無で比較"
        },
        secondary: {
          title: "赤ちゃん・子連れ初めての温泉旅行チェックリスト",
          url: "https://kazokuoyado.com/articles/first-onsen-checklist.html",
          ctaLabel: "初めての赤ちゃん温泉旅行チェックリストも確認する →"
        },
        preCheckItems: [
          "添い寝幼児の施設使用料・食事有無の年齢区分と、ベビーベッド・バンボ・調乳ポット等の貸出備品（要予約か）を確認すること",
          "食事場所が「完全部屋食」「個室食事処」のどちらか、また離乳食の温め・持ち込み可否を予約前に宿へ確認すること",
          "赤ちゃんが入浴できる湯温調整可否（客室風呂／貸切風呂の泉質・刺激の強さ）を必ず施設公式情報で確認すること"
        ]
      },
      {
        routeId: "FAMILY_FUTAMA_GENERATION",
        mediaBrand: "kazokuoyado",
        mediaName: "かぞくお宿",
        resultTagline: "二間・離れでゆったり三世代ファミリー旅館型｜広い客室と温泉・食事で世代みんなが笑顔に",
        primary: {
          badge: "家族・子連れ温泉旅館メディア『かぞくお宿』",
          title: "三世代・二間続き客室＆離れが充実した家族温泉旅館特集",
          desc: "親・子・孫の三世代旅行や小学生連れの家族旅行でも、就寝リズムを分けて快適に過ごせる二間客室・離れ宿を厳選しています。",
          url: "https://kazokuoyado.com/articles/three-generation-futama-rooms.html",
          ctaLabel: "自分に合う二間客室・三世代向け家族旅館を見る →",
          microCopy: "無料公開・登録不要／定員・二間客室・部屋食/個室食で比較"
        },
        secondary: {
          title: "朝夕どちらも部屋食でくつろげる家族温泉旅館特集",
          url: "https://kazokuoyado.com/articles/in-room-both-dining-ryokan.html",
          ctaLabel: "朝夕部屋食でゆったり過ごせる家族旅館特集も見る →"
        },
        preCheckItems: [
          "和洋室・二間客室の間取り（ベッド有無・襖や扉で仕切れるか）と、館内エレベーター・段差（バリアフリー配慮）を確認すること",
          "子ども料金（小学生・幼児の食事内容と布団有無）および三世代全員が一緒の席で食べられる個室食・部屋食対応を確認すること",
          "二間・離れ・大人数対応客室は室数が少ないため、連休や冬休みシーズンは早めに空室とキャンセルポリシーを確認すること"
        ]
      }
    ],
    analyticsEvents: {
      simulatorStart: "oyado_sim_start",
      stepComplete: "oyado_sim_step_complete",
      resultViewed: "oyado_sim_result_view",
      primaryCtaClick: "oyado_sim_cta_primary_click",
      secondaryCtaClick: "oyado_sim_cta_secondary_click",
      resultImageSaved: "oyado_sim_result_image_save"
    },
    faqs: [
      {
        q: "このプライベート宿タイプ診断は本当に無料・登録不要で使えますか？",
        a: "はい、完全無料・登録不要で何度でもご利用いただけます。氏名やメールアドレスの入力は一切不要で、回答内容の判定・レーダーチャート描画・1200×630 PNG結果画像の生成まですべてお使いのブラウザ内だけで完結します。"
      },
      {
        q: "6つの宿タイプと総合マッチ度スコアはどのように判定していますか？",
        a: "同行者スタイル・重視したい体験・希望エリア・1泊あたりの予算目安・出発時期の5つの回答から、プライベート感・サウナ/温浴重視・ファミリー安心度・ラグジュアリー度・アクセス気軽さの5軸を数値化し、客室サウナ系4タイプ・家族温泉旅館系2タイプの計6タイプから最適な宿スタイルを判定しています。"
      },
      {
        q: "客室サウナ付き宿と家族向け温泉旅館、どちらの候補も探せますか？",
        a: "はい。カップル・ひとり旅・友人グループや客室サウナ重視の方にはプライベートサウナ宿の特集へ、赤ちゃん連れ・子ども〜三世代の家族旅行の方には部屋食・二間客室・ベビー備品対応の家族温泉旅館特集へと、条件に合わせて最適な比較ページをご案内します。"
      },
      {
        q: "表示される1泊あたりの予算レンジは、実際の宿泊料金と一致しますか？",
        a: "いいえ。表示される金額レンジは1室または大人2名利用を想定した一般的な相場目安です。実際の宿泊料金・空室・設備条件（サウナ温度・水風呂・部屋食・貸切風呂等）は日程・曜日・プランにより大きく変動するため、予約前に必ず各宿泊施設・予約サイトの公式情報をご確認ください。"
      },
      {
        q: "診断結果のサマリー画像をスマートフォンやPCに保存できますか？",
        a: "はい。結果画面の「結果画像をPNG保存」ボタンを押すと、宿タイプ名・総合マッチ度スコア・5軸トラベル志向バランス・予算フィット目安を1枚にまとめた1200×630pxのPNG画像をブラウザ内で自動生成し、そのまま端末へ保存できます。"
      }
    ]
  };

  var state = {
    config: FALLBACK_CONFIG,
    isDemo: false,
    stepIndex: 0,
    answers: {
      companion: "couple",
      experience: "private_sauna",
      area: "hakone_izu_atami",
      budget: "50k_70k",
      timing: "weekend_refresh"
    },
    lastResult: null,
    configPanelOpen: false
  };

  function detectDemoMode() {
    if (window.APP_FORCE_DEMO === true) return true;
    try {
      var params = new URLSearchParams(window.location.search);
      return params.get("mode") === "demo";
    } catch (e) {
      return false;
    }
  }

  function trackEvent(eventKey, payload) {
    try {
      var evName = (state.config.analyticsEvents && state.config.analyticsEvents[eventKey]) || eventKey;
      var data = Object.assign({ event: evName, appId: state.config.appId, demo: state.isDemo }, payload || {});
      if (Array.isArray(window.dataLayer)) {
        window.dataLayer.push(data);
      }
      if (typeof window.gtag === "function") {
        window.gtag("event", evName, payload || {});
      }
    } catch (e) {
      // ignore analytics failure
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

  function sanitizeConfigForDemo(cfg) {
    return {
      appId: cfg.appId,
      toolId: cfg.toolId,
      version: cfg.version,
      updatedAt: cfg.updatedAt,
      title: cfg.title,
      shortTitle: cfg.shortTitle,
      estimatedTime: cfg.estimatedTime,
      privacyNote: cfg.privacyNote,
      modeConfig: cfg.modeConfig,
      questions: (cfg.questions || []).map(function (q) {
        return { id: q.id, step: q.step, title: q.title, optionCount: (q.options || []).length };
      }),
      analyticsEvents: cfg.analyticsEvents
    };
  }

  function applyDemoModeChrome() {
    if (!state.isDemo) return;
    var badgeSlot = document.getElementById("headerBadgeSlot");
    if (badgeSlot) {
      badgeSlot.innerHTML = '<span class="badge-demo" data-testid="demo-header-badge">デモモード表示中（外部誘導なし）</span>';
    }
    // パンくず・他ツール回遊等の .live-only DOM を完全除去
    var liveNodes = document.querySelectorAll(".live-only, [data-live-only='true']");
    for (var i = 0; i < liveNodes.length; i += 1) {
      if (liveNodes[i] && liveNodes[i].parentNode) {
        liveNodes[i].parentNode.removeChild(liveNodes[i]);
      }
    }
  }

  function renderQuestion() {
    var questions = state.config.questions || [];
    var q = questions[state.stepIndex];
    if (!q) return;

    var total = questions.length;
    var pct = Math.round(((state.stepIndex + 1) / total) * 100);

    var stepText = document.getElementById("progressStepText");
    var pctText = document.getElementById("progressPercentText");
    var barTrack = document.getElementById("progressBarTrack");
    var barFill = document.getElementById("progressBarFill");
    var heading = document.getElementById("questionHeading");
    var help = document.getElementById("questionHelp");
    var body = document.getElementById("questionBody");
    var backBtn = document.getElementById("backBtn");
    var nextBtn = document.getElementById("nextBtn");

    if (stepText) stepText.textContent = "質問 " + (state.stepIndex + 1) + " / " + total;
    if (pctText) pctText.textContent = pct + "%";
    if (barTrack) barTrack.setAttribute("aria-valuenow", String(pct));
    if (barFill) barFill.style.width = pct + "%";
    if (heading) heading.textContent = "Q" + (state.stepIndex + 1) + ". " + q.title;
    if (help) help.textContent = q.help || "";

    if (body) {
      var selectedVal = state.answers[q.id];
      var html = '<div class="option-grid">';
      for (var i = 0; i < q.options.length; i += 1) {
        var opt = q.options[i];
        var isSel = selectedVal === opt.value;
        html +=
          '<button type="button" class="option-btn' + (isSel ? " selected" : "") + '"' +
          ' data-qid="' + escapeHtml(q.id) + '" data-val="' + escapeHtml(opt.value) + '"' +
          ' aria-pressed="' + (isSel ? "true" : "false") + '">' +
          '<span class="option-radio" aria-hidden="true"></span>' +
          '<span class="option-content">' +
          '<span class="option-label">' + escapeHtml(opt.label) + "</span>" +
          '<span class="option-desc">' + escapeHtml(opt.desc || "") + "</span>" +
          "</span></button>";
      }
      html += "</div>";
      body.innerHTML = html;

      var btns = body.querySelectorAll(".option-btn");
      for (var j = 0; j < btns.length; j += 1) {
        btns[j].addEventListener("click", function (ev) {
          var btn = ev.currentTarget;
          var qid = btn.getAttribute("data-qid");
          var val = btn.getAttribute("data-val");
          state.answers[qid] = val;
          renderQuestion();
          _scheduleAutoAdvance();
        });
      }
    }

    if (backBtn) {
      if (state.stepIndex === 0) {
        backBtn.classList.add("hidden");
      } else {
        backBtn.classList.remove("hidden");
      }
    }

    if (nextBtn) {
      nextBtn.textContent = state.stepIndex === total - 1 ? "診断結果を見る →" : "次の質問へ →";
    }
  }

  function renderRadarSvg(axes) {
    var w = 420;
    var h = 296;
    var cx = 210;
    var cy = 154;
    var r = 78;

    function polar(idx, ratio) {
      var angle = -Math.PI / 2 + (idx * 2 * Math.PI) / 5;
      return {
        x: cx + r * ratio * Math.cos(angle),
        y: cy + r * ratio * Math.sin(angle)
      };
    }

    var grids = [1.0, 0.75, 0.5, 0.25].map(function (scale) {
      var pts = [];
      for (var i = 0; i < 5; i += 1) {
        var p = polar(i, scale);
        pts.push(p.x.toFixed(1) + "," + p.y.toFixed(1));
      }
      return '<polygon points="' + pts.join(" ") + '" fill="none" stroke="#d5cfc2" stroke-width="1"/>';
    }).join("");

    var spokes = "";
    for (var s = 0; s < 5; s += 1) {
      var pe = polar(s, 1.0);
      spokes += '<line x1="' + cx + '" y1="' + cy + '" x2="' + pe.x.toFixed(1) + '" y2="' + pe.y.toFixed(1) + '" stroke="#dfd8ca" stroke-width="1"/>';
    }

    var dataPts = [];
    var dots = "";
    var labels = "";
    var labelOffsets = [
      { dx: 0, dy: -22, anchor: "middle" },
      { dx: 14, dy: -4, anchor: "start" },
      { dx: 12, dy: 18, anchor: "start" },
      { dx: -12, dy: 18, anchor: "end" },
      { dx: -14, dy: -4, anchor: "end" }
    ];

    for (var i = 0; i < axes.length; i += 1) {
      var ax = axes[i];
      var ratio = Math.max(0.1, Math.min(1, ax.score / 100));
      var pt = polar(i, ratio);
      dataPts.push(pt.x.toFixed(1) + "," + pt.y.toFixed(1));
      dots += '<circle cx="' + pt.x.toFixed(1) + '" cy="' + pt.y.toFixed(1) + '" r="4.5" fill="#f59e0b" stroke="#ffffff" stroke-width="1.8"/>';

      var lp = polar(i, 1.04);
      var off = labelOffsets[i];
      var lx = lp.x + off.dx;
      var ly = lp.y + off.dy;
      labels +=
        '<text x="' + lx.toFixed(1) + '" y="' + ly.toFixed(1) + '" text-anchor="' + off.anchor + '" font-size="11.5" font-weight="700" fill="#1c262b">' +
        escapeHtml(ax.label) + "</text>" +
        '<text x="' + lx.toFixed(1) + '" y="' + (ly + 14).toFixed(1) + '" text-anchor="' + off.anchor + '" font-size="11" font-weight="800" fill="#1b5e54">' +
        ax.score + "点</text>";
    }

    return (
      '<svg viewBox="0 0 ' + w + " " + h + '" role="img" aria-label="5軸トラベル志向レーダーチャート">' +
      '<rect x="0" y="0" width="' + w + '" height="' + h + '" rx="12" fill="#fbfaf7"/>' +
      grids + spokes +
      '<polygon points="' + dataPts.join(" ") + '" fill="rgba(27, 94, 84, 0.24)" stroke="#1b5e54" stroke-width="2.5"/>' +
      dots + labels +
      "</svg>"
    );
  }

  function renderBudgetComparisonSvg(result) {
    var w = 420;
    var h = 276;
    var left = 18;
    var right = 402;
    var chartW = right - left;
    var maxMan = 18;

    function xPos(man) {
      var ratio = Math.max(0, Math.min(1, man / maxMan));
      return left + chartW * ratio;
    }

    var band = result.userBudgetBand;
    var bx1 = xPos(band.min);
    var bx2 = xPos(band.max);

    var gridHtml = "";
    var ticks = [0, 3, 6, 9, 12, 15, 18];
    for (var t = 0; t < ticks.length; t += 1) {
      var tx = xPos(ticks[t]);
      gridHtml +=
        '<line x1="' + tx.toFixed(1) + '" y1="42" x2="' + tx.toFixed(1) + '" y2="232" stroke="#e5dfd3" stroke-dasharray="3 3" stroke-width="1"/>' +
        '<text x="' + tx.toFixed(1) + '" y="248" text-anchor="middle" font-size="10.5" fill="#4b5563">' + ticks[t] + "万</text>";
    }

    var labelX = Math.max(left + 76, Math.min(right - 76, (bx1 + bx2) / 2));
    var highlightBand =
      '<rect x="' + bx1.toFixed(1) + '" y="42" width="' + Math.max(10, bx2 - bx1).toFixed(1) + '" height="190" fill="rgba(245, 158, 11, 0.16)" stroke="#f59e0b" stroke-width="1.5" stroke-dasharray="4 3"/>' +
      '<text x="' + labelX.toFixed(1) + '" y="34" text-anchor="middle" font-size="10.5" font-weight="800" fill="#b45309">希望予算帯（' + escapeHtml(band.label) + "）</text>";

    var rowsHtml = "";
    var y = 66;
    for (var i = 0; i < result.budgetComparisons.length; i += 1) {
      var item = result.budgetComparisons[i];
      var rx1 = xPos(item.min);
      var rx2 = xPos(item.max);
      var rw = Math.max(18, rx2 - rx1);
      var fill = item.isPrimary ? "#1b5e54" : "#64748b";
      var badgeBg = item.isPrimary ? "#ecf7f4" : "#f3f4f6";
      var badgeInk = item.isPrimary ? "#1b5e54" : "#374151";

      rowsHtml +=
        '<text x="' + left + '" y="' + y + '" font-size="11.5" font-weight="800" fill="#1c262b">' +
        (item.isPrimary ? "★ " : "") + escapeHtml(item.name) + "</text>" +
        '<text x="' + right + '" y="' + y + '" text-anchor="end" font-size="10.5" font-weight="700" fill="' + badgeInk + '">' +
        item.min.toFixed(1) + "〜" + item.max.toFixed(1) + "万円｜" + escapeHtml(item.fitLabel) + "</text>" +
        '<rect x="' + left + '" y="' + (y + 8) + '" width="' + chartW + '" height="18" rx="9" fill="' + badgeBg + '"/>' +
        '<rect x="' + rx1.toFixed(1) + '" y="' + (y + 8) + '" width="' + rw.toFixed(1) + '" height="18" rx="9" fill="' + fill + '"/>';
      y += 58;
    }

    return (
      '<svg viewBox="0 0 ' + w + " " + h + '" role="img" aria-label="希望予算帯とおすすめ宿カテゴリ相場レンジ比較グラフ">' +
      '<rect x="0" y="0" width="' + w + '" height="' + h + '" rx="12" fill="#fbfaf7"/>' +
      '<text x="' + left + '" y="20" font-size="10.5" font-weight="700" fill="#4b5563">1泊あたり相場レンジ目安（万円／1室・大人2名想定）</text>' +
      gridHtml + highlightBand + rowsHtml +
      '<text x="' + right + '" y="266" text-anchor="end" font-size="9.5" fill="#6b7280">※一般的な目安帯。実料金は日程・プランにより変動します</text>' +
      "</svg>"
    );
  }

  function renderResultCanvas(result) {
    var previewEl = document.getElementById("canvasPreview");
    var downloadBtn = document.getElementById("downloadPngBtn");
    if (!previewEl) return;

    var canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 630;
    var ctx = canvas.getContext && canvas.getContext("2d");
    if (!ctx) return;

    // 背景グラデーション
    var grad = ctx.createLinearGradient(0, 0, 1200, 630);
    grad.addColorStop(0, "#162228");
    grad.addColorStop(0.55, "#1d3c3d");
    grad.addColorStop(1, "#1b5e54");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1200, 630);

    // 左アクセントバー
    ctx.fillStyle = "#f59e0b";
    ctx.fillRect(0, 0, 14, 630);

    // 上部バッジ
    ctx.fillStyle = "rgba(15, 23, 42, 0.72)";
    ctx.fillRect(54, 42, 540, 42);
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 2;
    ctx.strokeRect(54, 42, 540, 42);
    ctx.fillStyle = "#fef3c7";
    ctx.font = "bold 20px 'Hiragino Sans', sans-serif";
    ctx.fillText("30秒 プライベート宿タイプ診断 結果サマリー", 74, 70);

    // 宿タイプ名
    ctx.fillStyle = "#99f6e4";
    ctx.font = "bold 22px 'Hiragino Sans', sans-serif";
    ctx.fillText(result.stayType.code + " ｜ " + result.stayType.categoryLabel, 54, 128);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 40px 'Hiragino Sans', sans-serif";
    ctx.fillText(result.stayType.name, 54, 184, 720);

    // タグライン
    ctx.fillStyle = "#e2f1ee";
    ctx.font = "600 20px 'Hiragino Sans', sans-serif";
    ctx.fillText(result.stayType.tagline, 54, 224, 720);

    // スコア円
    ctx.beginPath();
    ctx.arc(1055, 145, 76, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(15, 23, 42, 0.55)";
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = "#f59e0b";
    ctx.stroke();

    ctx.fillStyle = "#fde68a";
    ctx.font = "bold 18px 'Hiragino Sans', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("MATCH " + result.matchGrade, 1055, 118);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 56px 'Hiragino Sans', sans-serif";
    ctx.fillText(String(result.matchScore), 1055, 174);
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "600 16px 'Hiragino Sans', sans-serif";
    ctx.fillText("/ 100点", 1055, 200);
    ctx.textAlign = "left";

    // 左下情報パネル
    ctx.fillStyle = "rgba(15, 23, 42, 0.45)";
    ctx.fillRect(54, 260, 680, 272);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.2)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(54, 260, 680, 272);

    ctx.fillStyle = "#fde68a";
    ctx.font = "bold 20px 'Hiragino Sans', sans-serif";
    ctx.fillText("診断条件＆予算フィット", 76, 298);

    ctx.fillStyle = "#f8fafc";
    ctx.font = "600 19px 'Hiragino Sans', sans-serif";
    var lines = [
      "・同行者：" + result.inputLabels.companion,
      "・重視体験：" + result.inputLabels.experience,
      "・希望エリア：" + result.inputLabels.area,
      "・希望予算：" + result.inputLabels.budget + "（判定：" + result.budgetFit.label + "）",
      "・宿タイプ相場目安：1泊 " + result.stayType.priceRange.min.toFixed(1) + "〜" + result.stayType.priceRange.max.toFixed(1) + "万円",
      "・こだわり：" + result.inputLabels.timing
    ];
    for (var l = 0; l < lines.length; l += 1) {
      ctx.fillText(lines[l], 76, 336 + l * 32, 636);
    }

    // 右下 5軸スコアバー
    ctx.fillStyle = "rgba(15, 23, 42, 0.45)";
    ctx.fillRect(760, 260, 386, 272);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.2)";
    ctx.strokeRect(760, 260, 386, 272);

    ctx.fillStyle = "#99f6e4";
    ctx.font = "bold 20px 'Hiragino Sans', sans-serif";
    ctx.fillText("5軸トラベル志向スコア", 782, 298);

    for (var a = 0; a < result.axes.length; a += 1) {
      var ax = result.axes[a];
      var ay = 336 + a * 38;
      ctx.fillStyle = "#f1f5f9";
      ctx.font = "600 16px 'Hiragino Sans', sans-serif";
      ctx.fillText(ax.label, 782, ay);
      ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
      ctx.fillRect(928, ay - 14, 160, 16);
      ctx.fillStyle = a === 0 ? "#f59e0b" : "#5eead4";
      ctx.fillRect(928, ay - 14, Math.round(160 * (ax.score / 100)), 16);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 16px 'Hiragino Sans', sans-serif";
      ctx.fillText(ax.score + "点", 1096, ay);
    }

    // フッター免責要約
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "500 14px 'Hiragino Sans', sans-serif";
    ctx.fillText("※掲載料金・空室・設備条件は時期により変動するため、予約前に必ず各宿泊施設・予約サイトの公式情報をご確認ください。", 54, 588);

    try {
      var dataUrl = canvas.toDataURL("image/png");
      previewEl.innerHTML = '<img src="' + dataUrl + '" alt="プライベート宿タイプ診断 結果サマリー画像">';
      if (downloadBtn) {
        downloadBtn.href = dataUrl;
      }
    } catch (e) {
      previewEl.innerHTML = "";
    }
  }

  function resolveMatchedRoute(result) {
    var routes = state.config.routes || [];
    var route = null;
    for (var i = 0; i < routes.length; i += 1) {
      if (routes[i].routeId === result.routeId) {
        route = routes[i];
        break;
      }
    }
    if (!route) route = routes[0];
    if (!route) return null;

    var areaOv = route.areaOverrides && route.areaOverrides[result.input.area];
    var timingSec = route.timingSecondary && route.timingSecondary[result.input.timing];

    var primary = {
      badge: route.primary.badge,
      title: (areaOv && areaOv.title) || route.primary.title,
      desc: (areaOv && areaOv.desc) || route.primary.desc,
      url: (areaOv && areaOv.url) || route.primary.url,
      ctaLabel: (areaOv && areaOv.ctaLabel) || route.primary.ctaLabel,
      microCopy: route.primary.microCopy
    };

    var secondary = {
      title: (timingSec && timingSec.title) || route.secondary.title,
      url: (timingSec && timingSec.url) || route.secondary.url,
      ctaLabel: (timingSec && timingSec.ctaLabel) || route.secondary.ctaLabel
    };

    return {
      routeId: route.routeId,
      mediaBrand: route.mediaBrand,
      mediaName: route.mediaName,
      primary: primary,
      secondary: secondary,
      preCheckItems: route.preCheckItems || []
    };
  }

  function renderModeDynamicSlot(result) {
    var slot = document.getElementById("modeDynamicSlot");
    if (!slot) return;

    if (state.isDemo) {
      var notice = (state.config.modeConfig && state.config.modeConfig.demoFallbackNotice) || {
        badge: "デモモード表示中",
        headline: "診断結果に応じた宿泊プラン・空室検索のご案内エリア（サンプル枠）",
        body: "※デモモード：本番導入時は診断結果に合わせて貴社公式サイトや予約ページ・公式LINEへ自動で誘導を出し分けられます。",
        ctaLabel: "貴社公式プラン一覧・空室検索へ（デモボタン）",
        ctaDisabled: true
      };
      var cleanJsonText = JSON.stringify(sanitizeConfigForDemo(state.config), null, 2);

      slot.innerHTML =
        '<section class="demo-slot-box" data-testid="demo-fallback-slot" aria-label="デモモード案内枠">' +
        '<span class="demo-slot-badge">' + escapeHtml(notice.badge) + "</span>" +
        "<h3>" + escapeHtml(notice.headline) + "</h3>" +
        "<p>" + escapeHtml(notice.body) + "</p>" +
        '<button type="button" class="demo-disabled-btn" disabled>' + escapeHtml(notice.ctaLabel) + "</button>" +
        '<div class="demo-config-panel">' +
        '<div class="demo-config-head">' +
        "<strong>設定分離プレビュー（サニタイズ済み config.json）</strong>" +
        '<div class="demo-config-actions">' +
        '<button type="button" id="toggleConfigBtn" class="btn-mini">設定JSONを表示</button>' +
        '<button type="button" id="copyConfigBtn" class="btn-mini">JSONをコピー</button>' +
        "</div></div>" +
        '<pre id="demoConfigPre" class="demo-config-pre hidden">' + escapeHtml(cleanJsonText) + "</pre>" +
        "</div></section>";

      var toggleBtn = document.getElementById("toggleConfigBtn");
      var copyBtn = document.getElementById("copyConfigBtn");
      var preEl = document.getElementById("demoConfigPre");
      if (toggleBtn && preEl) {
        toggleBtn.addEventListener("click", function () {
          state.configPanelOpen = !state.configPanelOpen;
          preEl.classList.toggle("hidden", !state.configPanelOpen);
          toggleBtn.textContent = state.configPanelOpen ? "設定JSONを閉じる" : "設定JSONを表示";
        });
      }
      if (copyBtn) {
        copyBtn.addEventListener("click", function () {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(cleanJsonText).then(function () {
              copyBtn.textContent = "コピーしました";
              setTimeout(function () { copyBtn.textContent = "JSONをコピー"; }, 1800);
            }).catch(function () {});
          }
        });
      }
      return;
    }

    // 通常モード（Matched-Funnel お宿2サイト誘導）
    var matched = resolveMatchedRoute(result);
    if (!matched) {
      slot.innerHTML = "";
      return;
    }
    var ux = state.config.commonUxHints || {};
    var preItemsHtml = matched.preCheckItems.map(function (it) {
      return "<li>" + escapeHtml(it) + "</li>";
    }).join("");

    slot.innerHTML =
      '<section class="funnel-box" data-testid="matched-funnel-box" data-route-id="' + escapeHtml(matched.routeId) + '" data-media="' + escapeHtml(matched.mediaBrand) + '" aria-label="おすすめの宿比較特集ガイド">' +
      '<div class="funnel-head">' +
      '<span class="pr-tag">' + escapeHtml(ux.prBadge || "") + "</span>" +
      '<span class="funnel-media-badge">' + escapeHtml(matched.primary.badge) + "</span>" +
      "</div>" +
      '<p class="pr-notice">' + escapeHtml(ux.prNotice || "") + "</p>" +
      '<h3 class="funnel-title">' + escapeHtml(matched.primary.title) + "</h3>" +
      '<p class="funnel-desc">' + escapeHtml(matched.primary.desc) + "</p>" +
      '<a id="primaryFunnelCta" class="funnel-primary-cta" href="' + escapeHtml(matched.primary.url) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(matched.primary.ctaLabel) + "</a>" +
      '<p class="funnel-micro">' + escapeHtml(matched.primary.microCopy || "") + "</p>" +
      '<div class="precheck-box">' +
      "<strong>予約前にチェックしておきたい3つのポイント</strong>" +
      "<ul>" + preItemsHtml + "</ul>" +
      "</div>" +
      '<a id="secondaryFunnelCta" class="funnel-secondary-cta" href="' + escapeHtml(matched.secondary.url) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(matched.secondary.ctaLabel) + "</a>" +
      '<p class="browser-tip">' + escapeHtml(ux.standardBrowserTip || "") + "</p>" +
      "</section>";

    var pBtn = document.getElementById("primaryFunnelCta");
    var sBtn = document.getElementById("secondaryFunnelCta");
    if (pBtn) {
      pBtn.addEventListener("click", function () {
        trackEvent("primaryCtaClick", { routeId: matched.routeId, mediaBrand: matched.mediaBrand });
      });
    }
    if (sBtn) {
      sBtn.addEventListener("click", function () {
        trackEvent("secondaryCtaClick", { routeId: matched.routeId, mediaBrand: matched.mediaBrand });
      });
    }
  }

  function renderResult() {
    var result = window.OyadoMatchCalc.evaluate(state.answers);
    state.lastResult = result;

    var wizardSection = document.getElementById("wizardSection");
    var resultSection = document.getElementById("resultSection");
    if (wizardSection) wizardSection.classList.add("hidden");
    if (resultSection) resultSection.classList.remove("hidden");

    var typeCodeBadge = document.getElementById("typeCodeBadge");
    var resultHeading = document.getElementById("resultHeading");
    var typeTagline = document.getElementById("typeTagline");
    var highlightChips = document.getElementById("highlightChips");
    var dialGrade = document.getElementById("dialGrade");
    var dialScore = document.getElementById("dialScore");

    if (typeCodeBadge) typeCodeBadge.textContent = result.stayType.code + " ｜ " + result.matchGradeLabel;
    if (resultHeading) resultHeading.textContent = result.stayType.name;
    if (typeTagline) typeTagline.textContent = result.stayType.tagline;
    if (dialGrade) dialGrade.textContent = "MATCH " + result.matchGrade;
    if (dialScore) dialScore.textContent = String(result.matchScore);

    if (highlightChips) {
      highlightChips.innerHTML = result.stayType.highlights.map(function (h) {
        return '<span class="highlight-chip">✓ ' + escapeHtml(h) + "</span>";
      }).join("");
    }

    var kpiPriceRange = document.getElementById("kpiPriceRange");
    var kpiCategorySub = document.getElementById("kpiCategorySub");
    var kpiBudgetFit = document.getElementById("kpiBudgetFit");
    var kpiBudgetSub = document.getElementById("kpiBudgetSub");
    var kpiStrongAxis = document.getElementById("kpiStrongAxis");
    var kpiStrongAxisSub = document.getElementById("kpiStrongAxisSub");

    if (kpiPriceRange) {
      kpiPriceRange.textContent = result.stayType.priceRange.min.toFixed(1) + "〜" + result.stayType.priceRange.max.toFixed(1) + "万円/泊";
    }
    if (kpiCategorySub) kpiCategorySub.textContent = result.stayType.categoryLabel;
    if (kpiBudgetFit) kpiBudgetFit.textContent = result.budgetFit.label;
    if (kpiBudgetSub) kpiBudgetSub.textContent = "希望予算：" + result.userBudgetBand.label;
    if (kpiStrongAxis) kpiStrongAxis.textContent = result.strongestAxis.label;
    if (kpiStrongAxisSub) kpiStrongAxisSub.textContent = "スコア " + result.strongestAxis.score + " / 100点";

    var condList = document.getElementById("conditionsList");
    if (condList) {
      var condPairs = [
        ["同行者", result.inputLabels.companion],
        ["重視体験", result.inputLabels.experience],
        ["エリア", result.inputLabels.area],
        ["1泊予算", result.inputLabels.budget],
        ["時期・条件", result.inputLabels.timing]
      ];
      condList.innerHTML = condPairs.map(function (p) {
        return '<span class="cond-pill"><strong>' + escapeHtml(p[0]) + "</strong>" + escapeHtml(p[1]) + "</span>";
      }).join("");
    }

    var radarHolder = document.getElementById("radarSvgHolder");
    if (radarHolder) radarHolder.innerHTML = renderRadarSvg(result.axes);

    var budgetHolder = document.getElementById("budgetSvgHolder");
    if (budgetHolder) budgetHolder.innerHTML = renderBudgetComparisonSvg(result);

    var budgetNote = document.getElementById("budgetChartNote");
    if (budgetNote) budgetNote.textContent = result.budgetFit.note;

    // 失敗しない3ステップチェックリスト
    var stepsEl = document.getElementById("nextStepsList");
    if (stepsEl) {
      stepsEl.innerHTML = result.nextSteps.map(function (st, idx) {
        var cid = "stepCheck_" + idx;
        return (
          '<label class="check-item" for="' + cid + '">' +
          '<input type="checkbox" id="' + cid + '">' +
          '<span class="check-body">' +
          '<span class="check-head">' +
          '<span class="priority-pill">' + escapeHtml(st.priority) + "</span>" +
          '<span class="check-title">' + escapeHtml(st.title) + "</span>" +
          "</span>" +
          '<span class="check-detail">' + escapeHtml(st.detail) + "</span>" +
          "</span></label>"
        );
      }).join("");

      var boxes = stepsEl.querySelectorAll("input[type='checkbox']");
      for (var b = 0; b < boxes.length; b += 1) {
        boxes[b].addEventListener("change", function (ev) {
          var lbl = ev.target.closest(".check-item");
          if (lbl) lbl.classList.toggle("checked", ev.target.checked);
        });
      }
    }

    renderResultCanvas(result);
    renderModeDynamicSlot(result);
    trackEvent("resultViewed", { routeId: result.routeId, matchScore: result.matchScore });

    if (resultSection && typeof resultSection.scrollIntoView === "function") {
      try {
        resultSection.scrollIntoView({ behavior: "smooth", block: "start" });
      } catch (e) {}
    }
  }

  function bindEvents() {
    var startBtn = document.getElementById("startBtn");
    var backBtn = document.getElementById("backBtn");
    var nextBtn = document.getElementById("nextBtn");
    var retryBtn = document.getElementById("retryBtn");
    var downloadBtn = document.getElementById("downloadPngBtn");

    if (startBtn) {
      startBtn.addEventListener("click", function () {
        trackEvent("simulatorStart", {});
        var wiz = document.getElementById("wizardSection");
        var res = document.getElementById("resultSection");
        if (res) res.classList.add("hidden");
        if (wiz) {
          wiz.classList.remove("hidden");
          if (typeof wiz.scrollIntoView === "function") {
            try { wiz.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (e) {}
          }
        }
      });
    }

    if (backBtn) {
      backBtn.addEventListener("click", function () {
        _cancelAutoAdvance();
        if (state.stepIndex > 0) {
          state.stepIndex -= 1;
          renderQuestion();
        }
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        var total = (state.config.questions || []).length;
        trackEvent("stepComplete", { step: state.stepIndex + 1 });
        if (state.stepIndex < total - 1) {
          state.stepIndex += 1;
          renderQuestion();
        } else {
          renderResult();
        }
      });
    }

    if (retryBtn) {
      retryBtn.addEventListener("click", function () {
        state.stepIndex = 0;
        var res = document.getElementById("resultSection");
        var wiz = document.getElementById("wizardSection");
        if (res) res.classList.add("hidden");
        if (wiz) {
          wiz.classList.remove("hidden");
          renderQuestion();
          if (typeof wiz.scrollIntoView === "function") {
            try { wiz.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (e) {}
          }
        }
      });
    }

    if (downloadBtn) {
      downloadBtn.addEventListener("click", function () {
        trackEvent("resultImageSaved", { routeId: state.lastResult ? state.lastResult.routeId : "" });
      });
    }
  }

  function loadConfigAndInit() {
    state.isDemo = detectDemoMode();
    applyDemoModeChrome();

    function finishInit(cfg) {
      if (cfg && typeof cfg === "object") {
        state.config = cfg;
      }
      bindEvents();
      renderQuestion();
      if (state.isDemo) {
        renderResult();
      }
    }

    if (window.INLINE_CONFIG && typeof window.INLINE_CONFIG === "object") {
      finishInit(window.INLINE_CONFIG);
      return;
    }

    if (typeof window.fetch === "function" && window.location && window.location.protocol !== "file:") {
      window.fetch("./config.json", { cache: "no-cache" })
        .then(function (r) { return r.ok ? r.json() : FALLBACK_CONFIG; })
        .then(function (json) { finishInit(json); })
        .catch(function () { finishInit(FALLBACK_CONFIG); });
    } else {
      finishInit(FALLBACK_CONFIG);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", loadConfigAndInit);
  } else {
    loadConfigAndInit();
  }
})();
