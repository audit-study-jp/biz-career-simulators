(function () {
  "use strict";

  var FALLBACK_CONFIG = {
    appId: "tool1-it-salary",
    toolId: "career_salary_simulator",
    version: "1.1.0",
    updatedAt: "2026-12-15",
    title: "ITエンジニア・コンサル市場価値＆手取り年収シミュレーター",
    shortTitle: "IT市場価値＆手取り診断",
    subtitle: "6問・30秒・登録不要。職種経験・年数・年齢帯・現在年収・希望エリア・志向から、市場価値レンジと手取り増減を即試算します。",
    primaryCtaText: "自分の市場価値を診断する →",
    estimatedTime: "約30秒（全6問）",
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
      short: "本シミュレーターの試算結果は、一般的な公開統計および入力条件にもとづく概算の目安であり、特定の企業への内定や提示年収を保証するものではありません。各サービスの対象条件・対応エリア等の最新情報は、案内先の記事および各公式サイトにてご確認ください。",
      full: "本シミュレーターの試算結果は、一般的な公開統計および入力条件にもとづく概算の目安であり、特定の企業への内定や提示年収を保証するものではありません。各サービスの対象条件・対応エリア等の最新情報は、案内先の記事および各公式サイトにてご確認ください。"
    },
    questions: [
      {
        id: "experience", step: 1,
        title: "現在の職種・実務経験タイプを選んでください",
        help: "もっとも近いご経歴の区分を1つ選択してください。",
        type: "cards",
        options: [
          { value: "it_engineer", label: "IT・Webエンジニア実務経験あり", desc: "Web・アプリ開発、インフラ・SRE・クラウド、データ・AI開発など" },
          { value: "maker_engineer", label: "製造業・メーカー系エンジニア（設計・生技・品管・保全・研開・メーカーIT）", desc: "機械・電気電子・制御・生産技術・品質管理・研究開発・メーカー社内ITなど" },
          { value: "hybrid_it_sales", label: "ITエンジニアと営業・プリセールスの両方の経験あり", desc: "技術理解と顧客折衝の2軸を持つハイブリッド経歴" },
          { value: "sales", label: "営業・法人営業・事業開発の経験あり", desc: "SaaS・IT営業、法人新規開拓、アカウント営業、事業開発など" },
          { value: "consulting_biz", label: "コンサル・企画・会計・管理部門などの経験あり", desc: "DX推進、IT/業務コンサル、PM、経営企画、会計・管理部門など" },
          { value: "inexperienced_young", label: "実務未経験・フリーター・既卒・第二新卒", desc: "これから正社員キャリアやIT・専門職への第一歩を目指す方" }
        ]
      },
      {
        id: "careerYears", step: 2,
        title: "関連業務の通算実務経験年数はどのくらいですか？",
        help: "市場価値レンジとスキル評価スコアの算出に使用します。",
        type: "cards",
        options: [
          { value: "0_2", label: "未経験〜2年", desc: "基礎習得・定常業務を独力で進め始めた段階" },
          { value: "3_5", label: "3〜5年", desc: "主要業務の自走・設計〜推進・小規模リード経験あり" },
          { value: "6_9", label: "6〜9年", desc: "上流設計・チームリード・事業課題の推進を担う段階" },
          { value: "10_plus", label: "10年以上", desc: "大規模案件統括・専門領域の牽引・組織マネジメント" }
        ]
      },
      {
        id: "ageBand", step: 3,
        title: "現在のご年齢帯を選んでください",
        help: "年代別の市場相場と条件に合うガイドの出し分けに使用します。",
        type: "cards",
        options: [
          { value: "under_29", label: "〜29歳", desc: "ポテンシャル・第二新卒・若手成長レンジ" },
          { value: "30_39", label: "30〜39歳", desc: "即戦力・リード・ハイクラス拡張レンジ" },
          { value: "40_44", label: "40〜44歳", desc: "専門特化・マネジメント・上流推進レンジ" },
          { value: "45_49", label: "45〜49歳", desc: "事業推進・シニア専門職・統括レンジ" },
          { value: "50_plus", label: "50歳〜", desc: "ベテラン専門職・現職比較・顧問/統括レンジ" }
        ]
      },
      {
        id: "currentSalary", step: 4,
        title: "現在の額面年収（賞与込み目安）を教えてください",
        help: "スライダーまたはプリセットボタンで設定できます（250万〜1,500万円）。",
        type: "slider", min: 250, max: 1500, stepValue: 10, defaultValue: 550, unit: "万円",
        presets: [350, 550, 700, 900, 1200]
      },
      {
        id: "targetArea", step: 5,
        title: "ご希望の勤務エリアを選んでください",
        help: "エリアごとの求人相場係数と対応エリアの照合に使用します。",
        type: "cards",
        options: [
          { value: "tokyo_osaka", label: "東京・大阪エリア", desc: "東京・首都圏または大阪中心部の求人を幅広く検討" },
          { value: "kansai", label: "関西圏（大阪・京都・兵庫）", desc: "関西エリアを拠点としたキャリア展開を重視" },
          { value: "major_metro", label: "首都圏・東海・福岡・札幌など主要都市", desc: "名古屋・福岡・札幌を含む主要都市圏の拠点求人" },
          { value: "regional_remote", label: "地方エリア・フルリモート中心", desc: "全国フルリモート前提、または地方エリアでの勤務" }
        ]
      },
      {
        id: "workStyleGoal", step: 6,
        title: "今後のキャリアで最も重視したい方向性は？",
        help: "ここまでの入力とあわせて、市場価値レンジ・5軸レーダー・次の一歩を算出します。",
        type: "cards",
        options: [
          { value: "income_up", label: "年収アップ・好条件転職", desc: "現在のスキル評価を高め、額面・手取りの引き上げを狙う" },
          { value: "inhouse_se", label: "社内SE・情シス・ワークライフバランス重視", desc: "客先常駐を卒業し、事業会社の社内SEや安定した働き方を重視" },
          { value: "consulting_dx", label: "コンサル・DX企画・ハイクラス転身", desc: "上流工程・経営課題解決・DX領域でキャリアレンジを引き上げる" },
          { value: "sales_upgrade", label: "営業ハイクラス・伸びる業界への転向", desc: "SaaS・IT・大手法人営業など伸びる領域で報酬レンジを伸ばす" },
          { value: "freelance", label: "フリーランス独立・案件ベース稼働", desc: "案件ベースの手取り・柔軟性と正社員維持を比較検証したい" }
        ]
      }
    ],
    routes: [
      {
        routeId: "R1_IT_TOKYO_OSAKA_INCOME", priority: 10, status: "live",
        match: { experience: ["it_engineer"], ageBand: ["under_29", "30_39", "40_44", "45_49", "50_plus"], targetArea: ["tokyo_osaka"], workStyleGoal: ["income_up"] },
        resultTagline: "エンジニア実務経験×東京・大阪圏で年収と働き方の両立を狙えるタイプ",
        primary: { title: "ITエンジニア経験者が転職相談する前に確認すべき3つのこと｜明光キャリアパートナーズ", noteUrl: "https://note.com/eng_tenshoku/n/n5ab28159215c", ctaLabel: "自分のエンジニア経験で狙える年収と求人を無料確認する →", microCopy: "登録・初回面談とも無料／面談後に動くかどうかは自分で決められます" },
        secondary: { title: "現役エンジニアが面談する転職エージェントは何が違う？TechClipsエージェントの強み・注意点", noteUrl: "https://note.com/eng_tenshoku/n/n96fe2c598074", ctaLabel: "現役エンジニア目線で事業会社求人の評価も比べてみる →" },
        preCheckItems: ["ITエンジニアとしての実務経験（開発・インフラ・運用等）があること", "希望エリアの求人対応状況を申込み前に公式サイトで確認すること", "Web申込後の日程調整連絡（メール・電話）に対応できること"]
      },
      {
        routeId: "R2_HYBRID_IT_SALES", priority: 20, status: "live",
        match: { experience: ["hybrid_it_sales"], ageBand: ["under_29", "30_39", "40_44", "45_49"], targetArea: ["tokyo_osaka", "kansai", "major_metro"], workStyleGoal: ["income_up", "sales_upgrade", "consulting_dx"] },
        resultTagline: "技術理解と顧客折衝の2軸を武器にできる希少ハイブリッドタイプ",
        primary: { title: "エンジニア経験と営業経験の両方がある人は、転職の無料面談をどう使い分ける？", noteUrl: "https://note.com/eng_tenshoku/n/nf388b9aa5979", ctaLabel: "開発軸と営業軸、自分が伸びる相談先の選び方を見る →", microCopy: "2軸の強みを言語化してから1社ずつ無料相談へ進めます" },
        secondary: { title: "営業職への転職は、なぜ“営業特化”のエージェントが近道なのか", noteUrl: "https://note.com/eng_tenshoku/n/n120da669259f", ctaLabel: "SaaS・IT営業やプリセールス特化の相談方法も確認する →" },
        preCheckItems: ["次の仕事で「技術」と「顧客折衝」どちらを主軸にしたいか仮決めしておくこと", "同じ経歴を何度も説明しないよう、まずは軸に近い1社から面談すること", "対象エリアなどの最新条件を公式サイトで確認すること"]
      },
      {
        routeId: "R3_MAKER_ENGINEER", priority: 25, status: "live",
        match: { experience: ["maker_engineer"], ageBand: ["under_29", "30_39", "40_44", "45_49"], targetArea: ["tokyo_osaka", "kansai", "major_metro", "regional_remote"], workStyleGoal: ["income_up", "inhouse_se", "consulting_dx"] },
        resultTagline: "製造業・メーカーの現場経験が専門評価で大きく伸びやすいタイプ",
        primary: { title: "製造業・メーカー転職、現場経験はどこで評価される？無料面談で確認すべき3つのこと", noteUrl: "https://note.com/eng_tenshoku/n/n38ee17896f4f", ctaLabel: "自分の現場経験が評価されるメーカー求人と年収相場を見る →", microCopy: "設計・生技・品管・保全・研開・メーカーIT特化／面談無料" },
        secondary: { title: "求人票の上限年収では分からない、エンジニア年収の現在地｜無料面談で聞くべき3つの質問", noteUrl: "https://note.com/eng_tenshoku/n/n5fc53f52c4de", ctaLabel: "IT・事業会社を含めた年収査定の聞き方も確認する →" },
        preCheckItems: ["製造業・メーカーでの実務経験（担当工程・製品領域）を2行でメモしておくこと", "希望エリアの取り扱い状況を申込み前に公式サイトで確認すること", "在職中のまま平日夜やオンラインで面談できる時間帯を決めておくこと"]
      },
      {
        routeId: "R4_KANSAI_CONSULTING", priority: 30, status: "live",
        match: { experience: ["it_engineer", "maker_engineer", "hybrid_it_sales", "sales", "consulting_biz"], ageBand: ["under_29", "30_39", "40_44"], targetArea: ["kansai"], workStyleGoal: ["consulting_dx", "income_up"] },
        resultTagline: "関西圏を拠点にコンサル・DX領域へキャリアを広げやすいタイプ",
        primary: { title: "関西でコンサル転職を目指すなら何から確認すべき？特化型エージェントの選び方と面談準備", noteUrl: "https://note.com/eng_tenshoku/n/n1d182713c96d", ctaLabel: "自分の経歴で狙える関西コンサル求人と相談手順を見る →", microCopy: "関西特化の無料キャリア相談／選考で伝わる強みの整理から" },
        secondary: { title: "ハイクラス転職で「今の業界の次」を探すなら｜6領域を横断比較できる無料面談ガイド", noteUrl: "https://note.com/eng_tenshoku/n/n9bc095917aa6", ctaLabel: "他業界も含めて複数領域の年収上限を並べて比較する →", visibleAgeBands: ["under_29", "30_39"] },
        preCheckItems: ["大阪など関西圏での勤務形態（現地常駐・ハイブリッド等）の希望を整理すること", "ビジネス実務での課題解決実績を「課題・行動・結果」で書き出しておくこと", "年齢・経歴などの最新利用条件を申込み前に公式サイトで確認すること"]
      },
      {
        routeId: "R5_SALES_CAREER_UPGRADE", priority: 35, status: "live",
        match: { experience: ["sales"], ageBand: ["under_29", "30_39", "40_44"], targetArea: ["tokyo_osaka", "kansai", "major_metro"], workStyleGoal: ["sales_upgrade", "income_up", "consulting_dx"] },
        resultTagline: "営業実績を伸びる業界へ翻訳して年収レンジを一段上げられるタイプ",
        primary: { title: "営業職への転職は、なぜ“営業特化”のエージェントが近道なのか｜無料相談で聞くべき3つの質問", noteUrl: "https://note.com/eng_tenshoku/n/n120da669259f", ctaLabel: "自分の営業実績が伸びる業界でいくらになるか無料相談ガイドを見る →", microCopy: "SaaS・IT・大手営業の相場確認と企業別対策まで無料" },
        secondary: { title: "ハイクラス転職で「今の業界の次」を探すなら｜6領域を横断比較できる無料面談ガイド", noteUrl: "https://note.com/eng_tenshoku/n/n9bc095917aa6", ctaLabel: "コンサルや企画など隣接領域も横断比較してみる →", visibleAgeBands: ["under_29", "30_39"] },
        preCheckItems: ["直近の営業実績（商材・新規/既存・達成率など）を簡潔に整理しておくこと", "希望勤務地の対応エリアを申込み前に公式サイトで確認すること", "今すぐ転職しない選択肢も含めて現在地を確認するつもりで臨むこと"]
      },
      {
        routeId: "R6_IT_INHOUSE_SE", priority: 40, status: "live",
        match: { experience: ["it_engineer", "hybrid_it_sales"], ageBand: ["under_29", "30_39", "40_44", "45_49", "50_plus"], targetArea: ["tokyo_osaka", "kansai", "major_metro", "regional_remote"], workStyleGoal: ["inhouse_se"] },
        resultTagline: "客先常駐を卒業し、事業会社の社内SE・情シスで働き方を整えるタイプ",
        primary: { title: "社内SEへの転職、求人を探す前に無料面談で確認すべき3つのこと", noteUrl: "https://note.com/eng_tenshoku/n/nb8870d09185b", ctaLabel: "一人情シスを避けて社内SE求人の実態を確認する方法を見る →", microCopy: "情シス部門の体制と開発/運用比率を面談前に整理できます" },
        secondary: { title: "社内SEかフリーランスか迷うエンジニア経験者へ｜申込み前に決める5つの判断軸", noteUrl: "https://note.com/eng_tenshoku/n/n64ed4ac73575", ctaLabel: "フリーランス独立とどちらが自分に合うか5軸で比べる →" },
        preCheckItems: ["開発寄り・運用寄り・ベンダー管理のどれを中心に担いたいか考えておくこと", "一人情シスかチーム制かなど譲れない体制条件を書き出しておくこと", "利用条件・対応エリアを申込み前に公式サイトで確認すること"]
      },
      {
        routeId: "R7_IT_FREELANCE", priority: 45, status: "live",
        match: { experience: ["it_engineer", "maker_engineer", "hybrid_it_sales"], ageBand: ["under_29", "30_39", "40_44", "45_49", "50_plus"], targetArea: ["tokyo_osaka", "kansai", "major_metro", "regional_remote"], workStyleGoal: ["freelance"] },
        resultTagline: "エンジニア経験を活かして案件ベースの手取り・柔軟性を検証するタイプ",
        primary: { title: "社内SEかフリーランスか迷うエンジニア経験者へ｜申込み前に決める5つの判断軸", noteUrl: "https://note.com/eng_tenshoku/n/n64ed4ac73575", ctaLabel: "自分のスキルで狙えるフリーランス案件と正社員比較を見る →", microCopy: "案件月額の目安と正社員維持との違いを5つの判断軸で比較" },
        secondary: { title: "フリーランスエンジニアになる前に確認することは？案件紹介サービスの選び方", noteUrl: "https://note.com/eng_tenshoku/n/n2b5478fdbe81", ctaLabel: "主要エリアの案件紹介サービス詳細と登録手順を確認する →" },
        preCheckItems: ["毎月固定の給与と案件ごとの月額変動のどちらを優先するか確認すること", "希望エリア・リモート比率と稼働可能時期を整理しておくこと", "登録前に各公式サイトで対象エリア・利用条件を確認すること"]
      },
      {
        routeId: "R8_HIGHCLASS_6DOMAINS_24_39", priority: 50, status: "live",
        match: { experience: ["consulting_biz", "sales", "it_engineer", "maker_engineer"], ageBand: ["under_29", "30_39"], targetArea: ["tokyo_osaka", "kansai", "major_metro", "regional_remote"], workStyleGoal: ["consulting_dx", "income_up", "sales_upgrade"] },
        resultTagline: "今の業界の延長と隣接ハイクラス領域を同じ物差しで比べられるタイプ",
        primary: { title: "ハイクラス転職で「今の業界の次」を探すなら｜6領域を横断比較できる無料面談ガイド", noteUrl: "https://note.com/eng_tenshoku/n/n9bc095917aa6", ctaLabel: "自分の経歴が通用する隣接業界と年収レンジを無料確認する →", microCopy: "コンサル・IT・会計・製造・営業・建設の6領域を1窓口で横断比較" },
        secondary: { title: "求人票の上限年収では分からない、エンジニア年収の現在地｜無料面談で聞くべき3つの質問", noteUrl: "https://note.com/eng_tenshoku/n/n5fc53f52c4de", ctaLabel: "初回面談で自分の現在地を引き出す3つの質問を見る →" },
        preCheckItems: ["今の業界に残る案と隣接業界へ移る案の両方を比べる準備をすること", "同系列の他窓口ですでに面談済みでないか確認すること", "年齢・居住エリア等の最新利用条件を申込み前に公式サイトで確認すること"]
      },
      {
        routeId: "R9_IT_REGIONAL_REMOTE_OR_40PLUS", priority: 60, status: "live",
        match: { experience: ["it_engineer"], ageBand: ["under_29", "30_39", "40_44", "45_49", "50_plus"], targetArea: ["kansai", "major_metro", "regional_remote"], workStyleGoal: ["income_up", "consulting_dx"] },
        resultTagline: "現役エンジニア目線で技術スタックとリモート対応の事業会社を絞るタイプ",
        primary: { title: "現役エンジニアが面談する転職エージェントは何が違う？TechClipsエージェントの強み・注意点", noteUrl: "https://note.com/eng_tenshoku/n/n96fe2c598074", ctaLabel: "現役エンジニアに自分の技術評価と事業会社求人を相談する方法を見る →", microCopy: "技術が通じる担当者と「事業会社×高年収」を厳選比較" },
        secondary: { title: "現職に残るか出るか。数字で比べるための棚卸しシートの作り方", noteUrl: "https://note.com/eng_tenshoku/n/n5ebf0daf971c", ctaLabel: "40代・50代も含めて現職と転職先を数字で棚卸しする →", noteStatus: "ready_after_patch" },
        preCheckItems: ["自分の技術スタック・担当工程・開発改善の実績を箇条書きにしておくこと", "リモート勤務や希望エリアの対応範囲を申込み前に公式サイトで確認すること", "面談で聞く3つの質問を用意してから予約すること"]
      },
      {
        routeId: "R10_YOUNG_INEXPERIENCED", priority: 70, status: "live",
        match: { experience: ["inexperienced_young"], ageBand: ["under_29", "30_39"], targetArea: ["tokyo_osaka", "kansai", "major_metro", "regional_remote"], workStyleGoal: ["income_up", "inhouse_se", "sales_upgrade", "consulting_dx", "freelance"] },
        resultTagline: "正社員未経験・若手から無料研修と1対1相談で着実に正社員を目指すタイプ",
        primary: { title: "フリーター・既卒から正社員になるには？就職支援サービスで確認すべき5つのポイント", noteUrl: "https://note.com/eng_tenshoku/n/n4fec41ba4437", ctaLabel: "未経験から正社員を目指す無料就職支援の選び方を見る →", microCopy: "書類選考なしルート・手厚い1対1面談ルートの2つを比較できます" },
        secondary: { title: "はじめに｜「残るか、出るか」で止まっている人へ。このnoteの読み方", noteUrl: "https://note.com/eng_tenshoku/n/n1a9cecc331da", ctaLabel: "全体の準備手順と職種別ガイド一覧を見る →" },
        preCheckItems: ["希望する就職エリアが各サービスの対応地域に含まれているか確認すること", "年齢条件や無料研修のスケジュールを公式サイトで確認すること", "申込み後に届く面談日程調整の連絡を見落とさないようにすること"]
      },
      {
        routeId: "R11_FALLBACK_40PLUS_OR_OTHER", priority: 999, status: "live",
        match: { fallback: true },
        resultTagline: "まずは現職と外の評価を数字で並べて、自分に合う専門窓口を絞り込むタイプ",
        primary: { title: "現職に残るか出るか。数字で比べるための棚卸しシートの作り方", noteUrl: "https://note.com/eng_tenshoku/n/n5ebf0daf971c", ctaLabel: "お金・時間・経験の4項目で自分の現在地を棚卸しする →", microCopy: "年齢・地域を問わず使える30分の比較シート手順を解説" },
        secondary: { title: "はじめに｜「残るか、出るか」で止まっているエンジニアへ。このnoteの読み方", noteUrl: "https://note.com/eng_tenshoku/n/n1a9cecc331da", ctaLabel: "目的別の無料相談チェックガイド一覧を見る →" },
        preCheckItems: ["現職の年収内訳と残業・通勤時間を含めた実質条件を1枚のメモに書くこと", "対象年齢・希望エリアに合う相談窓口を公式サイトで確認して選ぶこと", "焦って決めず「今は動かない」選択肢も含めて比較すること"]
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
        "q": "手取り年収はどのような基準で計算していますか？",
        "a": "2026年時点の一般公開されている給与所得控除、基礎控除、累進所得税率（復興特別所得税含む）、住民税（所得割10%＋均等割5,000円）、社会保険料（協会けんぽ・厚生年金・雇用保険の標準モデル・上限反映）を用いて単身者標準モデルで概算しています。"
      },
      {
        "q": "入力した年収や職種データは外部に送信されますか？",
        "a": "いいえ。すべての計算とグラフ・画像生成はお使いのブラウザ内だけで完結し、氏名やメールアドレス等の個人情報は一切入力不要です。"
      },
      {
        "q": "現在年収が市場価値の中央値より高い場合はどう表示されますか？",
        "a": "現在の待遇が同条件の標準水準を上回っている旨を率直に表示し、無理な転職を煽るのではなく、ハイクラス領域や上流・専門領域での選択肢を整理して提示します。"
      },
      {
        "q": "ITエンジニア以外のコンサル・営業・メーカー系・未経験でも診断できますか？",
        "a": "はい。ITエンジニア、製造業・メーカー系、IT＋営業ハイブリッド、営業、コンサル・企画・管理、未経験・若手第二新卒の全6区分に対応しており、職種と年齢帯に応じた市場価値レンジと手取り目安を算出します。"
      },
      {
        "q": "試算された市場価値レンジや手取り額は実際の転職で保証されますか？",
        "a": "いいえ。一般公開統計と入力条件に基づく概算の目安であり、特定企業の内定や提示年収を保証するものではありません。実際の手取りは扶養控除・iDeCo・ふるさと納税等によっても変動します。"
      }
    ]
  };

  var params = new URLSearchParams(window.location.search);
  var isDemoMode = window.APP_FORCE_DEMO === true || params.get("mode") === "demo";

  var state = {
    config: null,
    stepIndex: 0,
    answers: {
      experience: "it_engineer",
      careerYears: "3_5",
      ageBand: "30_39",
      currentSalary: 550,
      targetArea: "tokyo_osaka",
      workStyleGoal: "income_up"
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

  /**
   * デモモード用：外部URLや広告表記を一切含まないクリーン設定JSONを生成
   */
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
          range: q.type === "slider" ? { min: q.min, max: q.max, unit: q.unit } : undefined
        };
      }),
      ctaMappingSlot: {
        description: "導入先サイトのお問い合わせ・予約フォーム・公式LINE等を診断ルート別に自動出し分け可能",
        routeCount: 11,
        segments: ["high_upside", "moderate_upside", "fair_market", "above_market"]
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
      slot.innerHTML = '<span class="badge-free">無料・30秒完結</span>';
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

    var grad = ctx.createLinearGradient(0, 0, 1200, 630);
    grad.addColorStop(0, "#0f172a");
    grad.addColorStop(1, "#1e3a8a");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1200, 630);

    ctx.fillStyle = "#ffffff";
    roundRect(ctx, 44, 44, 1112, 542, 24);
    ctx.fill();

    ctx.fillStyle = "#eff6ff";
    roundRect(ctx, 76, 74, 380, 38, 19);
    ctx.fill();
    ctx.fillStyle = "#1d4ed8";
    ctx.font = 'bold 18px "Hiragino Sans", "Yu Gothic UI", "Noto Sans JP", sans-serif';
    ctx.fillText(isDemoMode ? "IT市場価値シミュレーション（デモ）" : "IT市場価値＆手取り年収シミュレーション", 94, 100);

    ctx.fillStyle = "#475569";
    ctx.font = 'bold 21px "Hiragino Sans", "Yu Gothic UI", "Noto Sans JP", sans-serif';
    ctx.fillText(res.roleLabel + " ／ " + res.ageBandLabel + " ／ " + res.areaLabel, 76, 152);

    ctx.fillStyle = "#0f172a";
    ctx.font = '900 54px "Hiragino Sans", "Yu Gothic UI", "Noto Sans JP", sans-serif';
    ctx.fillText("市場価値目安：" + res.marketMinMan + "万〜" + res.marketMaxMan + "万円", 76, 224);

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

    ctx.fillStyle = "#64748b";
    ctx.font = '15px "Hiragino Sans", "Yu Gothic UI", "Noto Sans JP", sans-serif';
    ctx.fillText("※一般的な公開統計・入力条件に基づく概算目安であり、特定の内定や提示年収を保証するものではありません。", 76, 564);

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
    var cfg = state.config;
    var res = window.Tool1Calc.simulate(state.answers, isDemoMode ? null : cfg.routes);
    state.lastResult = res;

    trackEvent("resultViewed", { route_id: res.routeId, segment: res.segment, demo_mode: isDemoMode });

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

    generateSummaryPng(res);

    // 1ソース・2モード切り替え（DOMレベル完全分離）
    var modeSlot = el("modeDynamicSlot");
    modeSlot.innerHTML = "";

    if (isDemoMode) {
      // クリーン技術デモモード：外部リンク・広告表記は一切DOM生成しない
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
        + '<p style="margin:8px 0 0;font-size:0.82rem;color:#3730a3;">プログラム本体を編集せず、設定JSONを書き換えるだけで設問・選択肢・分岐ルート・免責文言を差し替えられる設計です。</p>'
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
      // 通常集客モード：11ルート決定木に基づくMatched-Funnel送客ブロック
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
            + '<span class="route-tagline-label">あなたの診断タイプ</span>'
            + '<p class="route-tagline-text">' + escapeHtml(route.resultTagline) + '</p>'
            + '</div>'
          : '';

        var preCheckHtml = Array.isArray(route.preCheckItems) && route.preCheckItems.length > 0
          ? '<div class="precheck-box" data-testid="pre-check-items">'
            + '<p class="precheck-title">申込み前に確認しておきたい3点</p>'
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
          + '  <h3>あなたの診断結果に合う次の一歩・解説ガイド</h3>'
          + badgeHtml
          + '</div>'
          + prNoteHtml
          + taglineHtml
          + '<article class="rec-primary-card">'
          + '  <span class="rec-badge">診断タイプ最適ガイド</span>'
          + '  <h4>' + escapeHtml(route.primary.title) + '</h4>'
          + '  <a id="primaryCtaLink" class="btn btn-primary" data-testid="primary-cta" href="' + escapeHtml(route.primary.noteUrl) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(route.primary.ctaLabel) + '</a>'
          + (route.primary.microCopy ? '  <p class="cta-microcopy">' + escapeHtml(route.primary.microCopy) + '</p>' : '')
          + '</article>'
          + '<div class="vc-direct-offer-box" data-testid="vc-direct-offer-box">'
          + '  <div class="vc-direct-header"><span class="vc-pr-pill">PR</span><span class="vc-direct-heading">公式無料キャリア相談へ直接進む（広告リンク）</span></div>'
          + '  <p class="vc-direct-note">※本枠には広告（PR）リンクを含みます。現在のキャリア・年齢帯に合う窓口をお選びください。</p>'
          + '  <div class="vc-direct-list">'
          + '    <div class="vc-direct-item">'
          + '      <span class="vc-direct-target">現役ITエンジニアの高年収・事業会社転職向け</span>'
          + '      <div class="vc-direct-link-wrap" data-vc-pid="892776697"><a href="//ck.jp.ap.valuecommerce.com/servlet/referral?sid=3792814&pid=892776697" rel="nofollow"><img src="//ad.jp.ap.valuecommerce.com/servlet/gifbanner?sid=3792814&pid=892776697" height="1" width="1" border="0">TechClipsエージェントで現役エンジニアに高年収・事業会社求人を無料相談する →</a></div>'
          + '    </div>'
          + '    <div class="vc-direct-item">'
          + '      <span class="vc-direct-target">40〜50代のIT人材・ハイクラス転職支援向け</span>'
          + '      <div class="vc-direct-link-wrap vc-direct-link-sub" data-vc-pid="892776700"><a href="//ck.jp.ap.valuecommerce.com/servlet/referral?sid=3792814&pid=892776700" rel="nofollow"><img src="//ad.jp.ap.valuecommerce.com/servlet/gifbanner?sid=3792814&pid=892776700" height="1" width="1" border="0">40〜50代のIT人材向け｜エイジレスエージェントの無料キャリア相談を見る →</a></div>'
          + '    </div>'
          + '  </div>'
          + '</div>'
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
    el("heroDisclaimer").textContent = cfg.disclaimer.short;
    el("resultDisclaimer").textContent = cfg.disclaimer.full;
    el("footerDisclaimer").textContent = cfg.disclaimer.full;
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
          toolId: "tool1-it-salary",
          mode: "demo_clean_isolated",
          schemaVersion: _raw.schemaVersion || "1.0.0",
          title: (_raw.meta && _raw.meta.title) || _raw.title || "tool1-it-salary",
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
