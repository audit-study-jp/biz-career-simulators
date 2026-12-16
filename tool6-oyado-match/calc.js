(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.OyadoMatchCalc = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var VALID_COMPANIONS = {
    couple: true,
    baby_family: true,
    multi_family: true,
    friends_group: true,
    solo_reward: true
  };

  var VALID_EXPERIENCES = {
    private_sauna: true,
    private_onsen: true,
    spacious_villa: true,
    balance_value: true
  };

  var VALID_AREAS = {
    hakone_izu_atami: true,
    nasu_karuizawa: true,
    kansai_tokai: true,
    nationwide_resort: true
  };

  var VALID_BUDGETS = {
    under_40k: true,
    "50k_70k": true,
    "80k_110k": true,
    over_120k: true
  };

  var VALID_TIMINGS = {
    winter_snow: true,
    weekend_refresh: true,
    train_access: true,
    comparing_first: true
  };

  var LABELS = {
    companion: {
      couple: "カップル・夫婦2人旅",
      baby_family: "赤ちゃん・乳幼児連れファミリー",
      multi_family: "子ども〜三世代の家族旅行",
      friends_group: "友人3〜5人グループ・女子旅",
      solo_reward: "ひとりご褒美旅"
    },
    experience: {
      private_sauna: "客室プライベートサウナ＆水風呂",
      private_onsen: "客室露天風呂・貸切風呂",
      spacious_villa: "広い二間客室・一棟貸しヴィラ",
      balance_value: "食事・温泉・コスパのバランス"
    },
    area: {
      hakone_izu_atami: "箱根・伊豆・熱海［関東近郊］",
      nasu_karuizawa: "那須・軽井沢・甲信越",
      kansai_tokai: "関西・東海［京都・城崎・有馬等］",
      nationwide_resort: "北海道・東北・九州・沖縄［全国］"
    },
    budget: {
      under_40k: "3万円未満〜4万円台",
      "50k_70k": "5万円〜7万円台",
      "80k_110k": "8万円〜11万円台",
      over_120k: "12万円以上のラグジュアリー"
    },
    timing: {
      winter_snow: "冬の雪見・温泉シーズン",
      weekend_refresh: "週末・連休の近場リフレッシュ",
      train_access: "車なし・電車アクセス重視",
      comparing_first: "まず候補を比較検討"
    }
  };

  // 希望予算帯（万円/泊：下限・中央・上限）
  var BUDGET_BANDS = {
    under_40k: { min: 2.5, mid: 3.8, max: 4.9, label: "〜4.9万円/泊" },
    "50k_70k": { min: 5.0, mid: 6.4, max: 7.9, label: "5〜7.9万円/泊" },
    "80k_110k": { min: 8.0, mid: 9.8, max: 11.9, label: "8〜11.9万円/泊" },
    over_120k: { min: 12.0, mid: 14.5, max: 18.0, label: "12万円〜/泊" }
  };

  // 全6宿タイプ定義
  var STAY_TYPES = {
    SAUNA_COUPLE_RETREAT: {
      id: "SAUNA_COUPLE_RETREAT",
      code: "TYPE 01",
      name: "極上おこもり・ふたりサウナステイ型",
      shortName: "ふたりサウナステイ",
      mediaBrand: "saunaoyado",
      mediaLabel: "サウなお宿ルート",
      categoryLabel: "客室サウナ×カップル・夫婦向け",
      priceRange: { min: 5.5, max: 11.5 },
      tagline: "セルフロウリュ・水風呂・外気浴をふたり占めする、大人のおこもりプライベート滞在。",
      highlights: ["客室サウナ＆水風呂付き", "2人きりの外気浴テラス", "記念日・非日常ステイ"],
      idealFor: "周囲を気にせず好きなタイミングでサウナと温泉を往復したいカップル・夫婦"
    },
    SAUNA_SOLO_TOTONOU: {
      id: "SAUNA_SOLO_TOTONOU",
      code: "TYPE 02",
      name: "ひとり没入・ご褒美ととのい宿型",
      shortName: "ひとりご褒美ととのい",
      mediaBrand: "saunaoyado",
      mediaLabel: "サウなお宿ルート",
      categoryLabel: "1名利用OK×客室サウナ向け",
      priceRange: { min: 3.5, max: 8.5 },
      tagline: "誰にも気兼ねせず、自分のペースで何度でもととのえる静かなリセット旅。",
      highlights: ["1名宿泊プラン対応", "24時間マイペース温冷交代浴", "読書・ワーケーション適性"],
      idealFor: "日々の疲れを静かな個室サウナと温泉で一気に整えたいひとり旅派"
    },
    SAUNA_GROUP_VILLA: {
      id: "SAUNA_GROUP_VILLA",
      code: "TYPE 03",
      name: "一棟貸し・仲間と貸切サウナヴィラ型",
      shortName: "貸切サウナヴィラ",
      mediaBrand: "saunaoyado",
      mediaLabel: "サウなお宿ルート",
      categoryLabel: "一棟貸しヴィラ×3〜5名グループ向け",
      priceRange: { min: 5.0, max: 12.5 },
      tagline: "1棟まるごと貸切で語らいながら、プライベートサウナ＆外気浴を満喫する自由滞在。",
      highlights: ["一棟貸し・広々リビング", "割勘で高コスパ化しやすい", "バレル/薪サウナ・BBQ相性◎"],
      idealFor: "友人グループや女子旅で、時間も会話も気にせず盛り上がりたい方"
    },
    SAUNA_ONSEN_BALANCE: {
      id: "SAUNA_ONSEN_BALANCE",
      code: "TYPE 04",
      name: "温泉×客室サウナ・欲張りリフレッシュ型",
      shortName: "温泉×サウナ欲張り",
      mediaBrand: "saunaoyado",
      mediaLabel: "サウなお宿ルート",
      categoryLabel: "客室露天温泉×サウナ両立向け",
      priceRange: { min: 4.0, max: 9.5 },
      tagline: "名湯の客室露天風呂とプライベートサウナ、旬の食事までバランス良く満たす王道ステイ。",
      highlights: ["天然温泉露天＋サウナ両立", "食事と価格帯のバランス◎", "週末1泊2日で高い満足度"],
      idealFor: "サウナだけでなく温泉の質・食事・コスパまで抜かりなく楽しみたい方"
    },
    FAMILY_BABY_ANSHIN: {
      id: "FAMILY_BABY_ANSHIN",
      code: "TYPE 05",
      name: "赤ちゃん安心・部屋食＆客室露天デビュー型",
      shortName: "赤ちゃん安心旅館",
      mediaBrand: "kazokuoyado",
      mediaLabel: "かぞくお宿ルート",
      categoryLabel: "ウェルカムベビー×部屋食・貸切風呂向け",
      priceRange: { min: 4.0, max: 9.0 },
      tagline: "夜泣きや食事中の心配を減らす部屋食・客室風呂・ベビー備品充実の安心温泉デビュー。",
      highlights: ["朝夕部屋食・個室食で気兼ねゼロ", "客室露天・貸切風呂で湯温安心", "ベビー備品・おむつケア充実"],
      idealFor: "赤ちゃん・乳幼児連れで、親もホッと一息つける安心設計の温泉旅館を探している家族"
    },
    FAMILY_FUTAMA_GENERATION: {
      id: "FAMILY_FUTAMA_GENERATION",
      code: "TYPE 06",
      name: "二間・離れでゆったり三世代ファミリー旅館型",
      shortName: "二間・三世代旅館",
      mediaBrand: "kazokuoyado",
      mediaLabel: "かぞくお宿ルート",
      categoryLabel: "二間続き客室・離れ×家族・三世代向け",
      priceRange: { min: 5.0, max: 11.5 },
      tagline: "子どもが寝たあとも大人がくつろげる二間客室・離れと、世代みんなが喜ぶ温泉＆料理。",
      highlights: ["二間客室・離れで就寝リズム両立", "三世代で囲める個室食・部屋食", "エレベーター・段差配慮も選定軸"],
      idealFor: "小学生連れや祖父母との三世代旅行で、広さと快適さを両立したいファミリー"
    }
  };

  function clamp(num, min, max) {
    var n = Number(num);
    if (!isFinite(n)) return min;
    return Math.max(min, Math.min(max, n));
  }

  function sanitizeInput(raw) {
    var src = raw && typeof raw === "object" ? raw : {};
    return {
      companion: VALID_COMPANIONS[src.companion] ? src.companion : "couple",
      experience: VALID_EXPERIENCES[src.experience] ? src.experience : "private_sauna",
      area: VALID_AREAS[src.area] ? src.area : "hakone_izu_atami",
      budget: VALID_BUDGETS[src.budget] ? src.budget : "50k_70k",
      timing: VALID_TIMINGS[src.timing] ? src.timing : "weekend_refresh"
    };
  }

  function determineStayTypeId(input) {
    if (input.companion === "baby_family") {
      return "FAMILY_BABY_ANSHIN";
    }
    if (input.companion === "multi_family") {
      return "FAMILY_FUTAMA_GENERATION";
    }
    if (input.companion === "solo_reward") {
      return "SAUNA_SOLO_TOTONOU";
    }
    if (input.companion === "friends_group") {
      return "SAUNA_GROUP_VILLA";
    }
    // couple
    if (input.experience === "private_sauna" || input.experience === "spacious_villa") {
      return "SAUNA_COUPLE_RETREAT";
    }
    return "SAUNA_ONSEN_BALANCE";
  }

  function computeAxes(input) {
    // 5軸トラベル志向（各 25〜100点・整数）
    var privacy = 68;
    var saunaOnsen = 66;
    var familySafety = 50;
    var luxury = 56;
    var accessEase = 64;

    // Q1 同行者
    if (input.companion === "couple") {
      privacy += 18;
      saunaOnsen += 10;
      luxury += 12;
      familySafety -= 4;
    } else if (input.companion === "baby_family") {
      privacy += 14;
      familySafety += 38;
      accessEase += 12;
      saunaOnsen += 2;
    } else if (input.companion === "multi_family") {
      privacy += 12;
      familySafety += 34;
      luxury += 8;
      accessEase += 8;
    } else if (input.companion === "friends_group") {
      privacy += 14;
      saunaOnsen += 12;
      familySafety += 6;
      luxury += 4;
    } else if (input.companion === "solo_reward") {
      privacy += 22;
      saunaOnsen += 16;
      accessEase += 10;
      familySafety -= 12;
    }

    // Q2 重視したい体験
    if (input.experience === "private_sauna") {
      saunaOnsen += 26;
      privacy += 12;
      luxury += 8;
    } else if (input.experience === "private_onsen") {
      saunaOnsen += 20;
      privacy += 10;
      familySafety += 8;
    } else if (input.experience === "spacious_villa") {
      privacy += 18;
      familySafety += 14;
      luxury += 12;
    } else if (input.experience === "balance_value") {
      saunaOnsen += 10;
      familySafety += 10;
      accessEase += 14;
      luxury -= 6;
    }

    // Q3 エリア
    if (input.area === "hakone_izu_atami") {
      accessEase += 18;
      saunaOnsen += 6;
    } else if (input.area === "nasu_karuizawa") {
      privacy += 8;
      familySafety += 6;
      accessEase += 6;
    } else if (input.area === "kansai_tokai") {
      saunaOnsen += 6;
      accessEase += 10;
    } else if (input.area === "nationwide_resort") {
      luxury += 10;
      privacy += 6;
      accessEase -= 12;
    }

    // Q4 予算帯
    if (input.budget === "under_40k") {
      luxury -= 16;
      accessEase += 10;
    } else if (input.budget === "50k_70k") {
      luxury += 4;
      accessEase += 4;
    } else if (input.budget === "80k_110k") {
      luxury += 18;
      privacy += 6;
    } else if (input.budget === "over_120k") {
      luxury += 30;
      privacy += 10;
      saunaOnsen += 6;
    }

    // Q5 出発時期・こだわり
    if (input.timing === "winter_snow") {
      saunaOnsen += 10;
      luxury += 6;
    } else if (input.timing === "weekend_refresh") {
      accessEase += 14;
    } else if (input.timing === "train_access") {
      accessEase += 20;
    } else if (input.timing === "comparing_first") {
      familySafety += 4;
      accessEase += 4;
    }

    return [
      { key: "privacy", label: "プライベート感", score: Math.round(clamp(privacy, 25, 100)) },
      { key: "saunaOnsen", label: "サウナ/温浴重視", score: Math.round(clamp(saunaOnsen, 25, 100)) },
      { key: "familySafety", label: "ファミリー安心度", score: Math.round(clamp(familySafety, 25, 100)) },
      { key: "luxury", label: "ラグジュアリー度", score: Math.round(clamp(luxury, 25, 100)) },
      { key: "accessEase", label: "アクセス気軽さ", score: Math.round(clamp(accessEase, 25, 100)) }
    ];
  }

  function evaluateBudgetFit(userBand, typeRange) {
    var overlapStart = Math.max(userBand.min, typeRange.min);
    var overlapEnd = Math.min(userBand.max, typeRange.max);
    var hasOverlap = overlapEnd >= overlapStart;

    if (userBand.mid >= typeRange.min && userBand.mid <= typeRange.max) {
      return {
        status: "just_fit",
        label: "ジャストフィット",
        scoreBonus: 12,
        note: "ご希望予算帯とこの宿タイプの王道相場がぴったり重なっています。設備・立地・食事の選択肢が最も豊富です。"
      };
    }
    if (userBand.min > typeRange.max) {
      return {
        status: "comfortable",
        label: "余裕あり・上位客室狙い可",
        scoreBonus: 9,
        note: "ご希望予算に十分なゆとりがあるため、最上級スイートや1日1組限定離れ・特別会席プランまで視野に入ります。"
      };
    }
    if (hasOverlap) {
      return {
        status: "good_fit",
        label: "条件調整で好適",
        scoreBonus: 7,
        note: "相場レンジと重なりがあります。平日・日曜宿泊や素泊まり/朝食付きプランを活用すると理想の宿が見つかりやすいです。"
      };
    }
    return {
      status: "stretch",
      label: "早割・平日活用がおすすめ",
      scoreBonus: 2,
      note: "希望予算より相場がやや高めです。平日利用・早期割引・エリアを少し広げて比較すると満足度と予算を両立しやすくなります。"
    };
  }

  function buildBudgetComparisons(primaryTypeId, userBand) {
    // 主タイプ＋対比用2タイプの計3本を比較バーに出力
    var candidateOrder = {
      SAUNA_COUPLE_RETREAT: ["SAUNA_COUPLE_RETREAT", "SAUNA_ONSEN_BALANCE", "SAUNA_GROUP_VILLA"],
      SAUNA_SOLO_TOTONOU: ["SAUNA_SOLO_TOTONOU", "SAUNA_ONSEN_BALANCE", "SAUNA_COUPLE_RETREAT"],
      SAUNA_GROUP_VILLA: ["SAUNA_GROUP_VILLA", "SAUNA_COUPLE_RETREAT", "SAUNA_ONSEN_BALANCE"],
      SAUNA_ONSEN_BALANCE: ["SAUNA_ONSEN_BALANCE", "SAUNA_COUPLE_RETREAT", "FAMILY_BABY_ANSHIN"],
      FAMILY_BABY_ANSHIN: ["FAMILY_BABY_ANSHIN", "FAMILY_FUTAMA_GENERATION", "SAUNA_ONSEN_BALANCE"],
      FAMILY_FUTAMA_GENERATION: ["FAMILY_FUTAMA_GENERATION", "FAMILY_BABY_ANSHIN", "SAUNA_GROUP_VILLA"]
    };
    var ids = candidateOrder[primaryTypeId] || ["SAUNA_COUPLE_RETREAT", "SAUNA_ONSEN_BALANCE", "FAMILY_BABY_ANSHIN"];
    return ids.map(function (id, idx) {
      var st = STAY_TYPES[id];
      var fit = evaluateBudgetFit(userBand, st.priceRange);
      return {
        id: st.id,
        name: st.shortName,
        fullName: st.name,
        isPrimary: idx === 0,
        min: st.priceRange.min,
        max: st.priceRange.max,
        fitLabel: fit.label,
        fitStatus: fit.status
      };
    });
  }

  function buildNextSteps(input, stayType, budgetFit) {
    var steps = [];
    var isFamily = stayType.mediaBrand === "kazokuoyado";

    // Step 1: 設備・条件の優先軸決め
    if (isFamily) {
      if (input.companion === "baby_family") {
        steps.push({
          priority: "最優先",
          title: "「部屋食／個室食」と「ベビー貸出備品」の必須条件を3つに絞る",
          detail: "赤ちゃん連れは移動と食事の負担軽減が満足度を左右します。朝夕部屋食・客室風呂/貸切風呂・おむつゴミ箱や調乳ポットの有無を最優先で確認しましょう。"
        });
      } else {
        steps.push({
          priority: "最優先",
          title: "二間客室・離れの間取りと「段差・エレベーター配慮」を確認する",
          detail: "三世代・子ども連れでは寝る時間帯の違いが起きやすいため、襖や扉で仕切れる二間構成や和洋室ベッドの有無を先に揃えると快適です。"
        });
      }
    } else if (input.experience === "private_sauna") {
      steps.push({
        priority: "最優先",
        title: "客室サウナの「温度・セルフロウリュ・水風呂（チラー）」仕様を確認する",
        detail: "同じ客室サウナ付き宿でも、水風呂の温度管理や外気浴椅子の有無でととのい体験が大きく変わります。写真と設備スペック表を見比べましょう。"
      });
    } else if (input.companion === "friends_group") {
      steps.push({
        priority: "最優先",
        title: "定員・寝室構成と「1棟料金 vs 人数課金」の総額を並べて比較する",
        detail: "3〜5名の一棟貸しヴィラは人数で割ると高コスパになる反面、食事・BBQオプションや水着着用ルールが異なるため事前確認が安心です。"
      });
    } else {
      steps.push({
        priority: "最優先",
        title: "客室露天の泉質（天然温泉か沸かし湯か）と食事形式を比較する",
        detail: "温泉とサウナ・食事のバランスを最大化するため、源泉かけ流し・半露天の開放感・夕食グレードを候補3軒で横並び確認しましょう。"
      });
    }

    // Step 2: 予算・日程の最適化
    if (budgetFit.status === "stretch") {
      steps.push({
        priority: "重要",
        title: "平日・日曜泊や「朝食付き／素泊まり」プランで予算内に最適化する",
        detail: "人気宿は土曜・祝前日と平日で1.3〜1.6倍ほど料金差が出ることがあります。日程を1日ずらすだけでワンランク上の客室に手が届きます。"
      });
    } else if (input.timing === "winter_snow") {
      steps.push({
        priority: "重要",
        title: "冬期（雪見シーズン）の道路状況・スタッドレス要否と早めの空室確保",
        detail: "冬の温泉地・高原エリアは人気客室から早期満室になります。車移動なら冬用タイヤ、電車なら送迎バス予約締切を合わせて確認しましょう。"
      });
    } else if (input.timing === "train_access") {
      steps.push({
        priority: "重要",
        title: "最寄駅からの送迎バス時刻（事前予約制）とチェックイン動線を確認する",
        detail: "車なし旅では「送迎の有無と最終便時刻」が快適さを決めます。新幹線・特急の到着時刻から逆算して15時前後に到着できる宿が理想です。"
      });
    } else {
      steps.push({
        priority: "重要",
        title: "候補を3軒に絞り、最新カレンダーで「税込総額・入湯税・キャンセル規定」を比較",
        detail: "希望エリアの特集ページから雰囲気の異なる3軒をピックアップし、宿泊日の最新料金とキャンセル料発生日を並べて確認すると失敗しません。"
      });
    }

    // Step 3: 予約直前の最終確認
    if (isFamily) {
      steps.push({
        priority: "仕上げ",
        title: "子どもの年齢区分（添い寝・食事有無）とアレルギー・離乳食対応を事前連絡",
        detail: "予約時の備考欄または電話で子どもの月齢・年齢と必要な貸出備品を伝えておくと、当日のチェックインから食事までスムーズに迎えられます。"
      });
    } else {
      steps.push({
        priority: "仕上げ",
        title: "サウナ利用可能時間・チェックアウト時刻・レイトアウト可否を確認して予約",
        detail: "朝ウナや朝風呂までゆっくり楽しむには、チェックアウト11時以降の宿や朝のサウナ稼働時間帯を事前確認しておくのが満足度アップのコツです。"
      });
    }

    return steps;
  }

  function evaluate(rawInput) {
    var input = sanitizeInput(rawInput);
    var stayTypeId = determineStayTypeId(input);
    var stayType = STAY_TYPES[stayTypeId];
    var axes = computeAxes(input);
    var userBudgetBand = BUDGET_BANDS[input.budget];
    var budgetFit = evaluateBudgetFit(userBudgetBand, stayType.priceRange);

    // 総合マッチ度スコア（68〜98点の範囲で納得感と差別化を両立）
    var axisAvg = axes.reduce(function (sum, a) { return sum + a.score; }, 0) / axes.length;
    var synergyBonus = 0;
    if (stayType.mediaBrand === "saunaoyado" && input.experience === "private_sauna") synergyBonus += 8;
    if (stayType.mediaBrand === "kazokuoyado" && (input.experience === "spacious_villa" || input.experience === "private_onsen" || input.experience === "balance_value")) synergyBonus += 7;
    if (input.area === "hakone_izu_atami" || input.area === "nasu_karuizawa") synergyBonus += 3;
    if (input.timing === "winter_snow" && (input.experience === "private_sauna" || input.experience === "private_onsen")) synergyBonus += 4;
    if (input.timing === "train_access" && (input.area === "hakone_izu_atami" || input.area === "kansai_tokai")) synergyBonus += 4;

    var matchScore = Math.round(clamp(54 + axisAvg * 0.36 + budgetFit.scoreBonus + synergyBonus, 68, 98));
    var matchGrade = matchScore >= 90 ? "S" : matchScore >= 82 ? "A" : "B";
    var matchGradeLabel = matchGrade === "S"
      ? "ベストマッチ（即候補リスト化推奨）"
      : matchGrade === "A"
        ? "高フィット（条件に合う名宿が豊富）"
        : "好相性（日程・条件調整でさらに最適化）";

    // 最強軸
    var sortedAxes = axes.slice().sort(function (a, b) { return b.score - a.score; });
    var strongestAxis = sortedAxes[0];

    var budgetComparisons = buildBudgetComparisons(stayTypeId, userBudgetBand);
    var nextSteps = buildNextSteps(input, stayType, budgetFit);

    return {
      input: input,
      inputLabels: {
        companion: LABELS.companion[input.companion],
        experience: LABELS.experience[input.experience],
        area: LABELS.area[input.area],
        budget: LABELS.budget[input.budget],
        timing: LABELS.timing[input.timing]
      },
      stayType: stayType,
      routeId: stayTypeId,
      mediaBrand: stayType.mediaBrand,
      matchScore: matchScore,
      matchGrade: matchGrade,
      matchGradeLabel: matchGradeLabel,
      strongestAxis: strongestAxis,
      axes: axes,
      userBudgetBand: userBudgetBand,
      budgetFit: budgetFit,
      budgetComparisons: budgetComparisons,
      nextSteps: nextSteps
    };
  }

  return {
    STAY_TYPES: STAY_TYPES,
    BUDGET_BANDS: BUDGET_BANDS,
    LABELS: LABELS,
    sanitizeInput: sanitizeInput,
    determineStayTypeId: determineStayTypeId,
    evaluateBudgetFit: evaluateBudgetFit,
    evaluate: evaluate
  };
});
