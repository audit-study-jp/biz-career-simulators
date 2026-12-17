(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.LuxuryStayCalc = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var AREAS = {
    kanto_chiba: { id: 'kanto_chiba', label: '関東・千葉（鴨川・木更津・箱根・熱海）', travelBase: 7000, areaFactor: 1.05, winterTip: '都心から車・特急で1〜2時間。移動費を抑えて客室サウナや貸切露天のグレードを上げやすいエリアです。' },
    hokkaido: { id: 'hokkaido', label: '北海道（登別・定山渓・函館・富良野）', travelBase: 28000, areaFactor: 1.12, winterTip: '雪見露天と外気浴の満足度が抜群。航空券＋宿の早割を組み合わせると高単価宿でもコスパが跳ね上がります。' },
    nagano: { id: 'nagano', label: '長野・信州（軽井沢・白馬・蓼科）', travelBase: 14000, areaFactor: 1.06, winterTip: '澄んだ冬の空気での外気浴と薪ストーブ・一棟貸しヴィラが豊富。新幹線・車どちらでもアクセス良好です。' },
    kansai: { id: 'kansai', label: '関西（京都・有馬・白浜・琵琶湖）', travelBase: 11000, areaFactor: 1.04, winterTip: '名湯と京会席・部屋食旅館の選択肢が充実。駅近や送迎付き宿を選ぶと冬場の移動負担が減らせます。' }
  };

  var COMPANIONS = {
    couple: { id: 'couple', label: 'カップル・夫婦（2名）', headcount: 2, mediaBias: 'sauna', diningRatio: 0.22 },
    family: { id: 'family', label: '子連れ家族・三世代（4名想定）', headcount: 4, mediaBias: 'kazoku', diningRatio: 0.24 },
    group: { id: 'group', label: '友人・大人数グループ（4名想定）', headcount: 4, mediaBias: 'sauna', diningRatio: 0.20 }
  };

  var PRIORITIES = {
    private_sauna: { id: 'private_sauna', label: '客室サウナ・水風呂・外気浴', styleName: 'おこもり客室サウナ＆ととのい冬旅', stayWeight: 0.64, scores: { privacy: 94, bath: 96, dining: 76, efficiency: 80 } },
    private_onsen: { id: 'private_onsen', label: '貸切露天風呂・温泉付き客室', styleName: '雪見・貸切温泉ラグジュアリー冬旅', stayWeight: 0.62, scores: { privacy: 90, bath: 94, dining: 82, efficiency: 78 } },
    room_dining: { id: 'room_dining', label: '夕朝部屋食・移動少なめステイ', styleName: '完全部屋食・ゆったりおこもり冬旅', stayWeight: 0.60, scores: { privacy: 92, bath: 80, dining: 95, efficiency: 82 } },
    cospa: { id: 'cospa', label: 'コスパ重視・満足度最大化', styleName: '賢く選ぶ高満足度コスパ冬旅', stayWeight: 0.56, scores: { privacy: 80, bath: 84, dining: 82, efficiency: 95 } }
  };

  var BUDGETS = {
    under30: { id: 'under30', label: '〜3万円 / 1人', perPersonTotal: 26000, stayPerPerson: 18500, tier: 'under30', tierLabel: 'コスパ重視レンジ' },
    mid30_50: { id: 'mid30_50', label: '3万〜5万円 / 1人', perPersonTotal: 42000, stayPerPerson: 31000, tier: 'mid30_50', tierLabel: '王道バランスレンジ' },
    high50_80: { id: 'high50_80', label: '5万〜8万円 / 1人', perPersonTotal: 64000, stayPerPerson: 48000, tier: 'high50', tierLabel: 'プレミアム贅沢レンジ' },
    luxury80: { id: 'luxury80', label: '8万円〜 / 1人（ご褒美）', perPersonTotal: 95000, stayPerPerson: 72000, tier: 'high50', tierLabel: '最上級ラグジュアリーレンジ' }
  };

  function clamp(n, min, max) {
    return Math.max(min, Math.min(max, Math.round(n)));
  }

  function diagnose(input) {
    var area = AREAS[input.area] || AREAS.kanto_chiba;
    var comp = COMPANIONS[input.companion] || COMPANIONS.couple;
    var prio = PRIORITIES[input.priority] || PRIORITIES.private_sauna;
    var bud = BUDGETS[input.budget] || BUDGETS.mid30_50;

    var perPersonStay = Math.round((bud.stayPerPerson * area.areaFactor) / 500) * 500;
    var perPersonTravel = Math.min(Math.round(area.travelBase / 500) * 500, Math.round(bud.perPersonTotal * 0.35 / 500) * 500);
    var perPersonDiningExtra = Math.round((bud.perPersonTotal * 0.14) / 500) * 500;
    var perPersonBuffer = Math.max(2000, bud.perPersonTotal - perPersonStay - perPersonTravel - perPersonDiningExtra);
    var perPersonTotal = perPersonStay + perPersonTravel + perPersonDiningExtra + perPersonBuffer;
    var groupTotal = perPersonTotal * comp.headcount;
    var groupStayTotal = perPersonStay * comp.headcount;

    // 4-axis balance scores (0-100)
    var budgetBonus = bud.id === 'luxury80' ? 8 : (bud.id === 'high50_80' ? 5 : (bud.id === 'mid30_50' ? 2 : -4));
    var efficiencyBonus = bud.id === 'under30' ? 8 : (bud.id === 'mid30_50' ? 6 : (bud.id === 'high50_80' ? 2 : -3));
    if (comp.id === 'group') efficiencyBonus += 5; // 一棟貸し割り勘メリット

    var axes = {
      privacy: clamp(prio.scores.privacy + (comp.id === 'couple' ? 3 : 0) + Math.round(budgetBonus * 0.6), 60, 99),
      bath: clamp(prio.scores.bath + Math.round(budgetBonus * 0.7), 60, 99),
      dining: clamp(prio.scores.dining + (comp.id === 'family' ? 3 : 0) + Math.round(budgetBonus * 0.5), 60, 99),
      efficiency: clamp(prio.scores.efficiency + efficiencyBonus, 60, 99)
    };

    var cospaScore = clamp(
      axes.privacy * 0.26 + axes.bath * 0.28 + axes.dining * 0.22 + axes.efficiency * 0.24,
      65,
      98
    );

    // Determine primary & secondary media routing keys (no hardcoded raw aff URLs)
    var primaryMedia = 'sauna';
    if (comp.id === 'family' && prio.id !== 'private_sauna') {
      primaryMedia = 'kazoku';
    } else if (prio.id === 'room_dining' && comp.id !== 'group') {
      primaryMedia = 'kazoku';
    }

    var saunaKey = area.id;
    if (prio.id === 'cospa' && bud.id === 'under30') {
      saunaKey = 'under30';
    } else if (prio.id === 'private_onsen' && bud.id === 'luxury80') {
      saunaKey = 'onsen';
    } else if (comp.id === 'group' && prio.id === 'private_sauna') {
      saunaKey = 'group';
    }

    var kazokuKey = area.id;
    if (prio.id === 'room_dining') {
      kazokuKey = 'room_dining';
    } else if (comp.id === 'family' && bud.id === 'luxury80') {
      kazokuKey = 'three_gen';
    }

    var groupTip = comp.id === 'group'
      ? '4名以上のグループは「一棟貸しサウナヴィラ」を割り勘すると、1人あたり予算を抑えつつ客室スペックを1ランク上げられます。'
      : (comp.id === 'family'
        ? '子連れ・三世代旅行は「部屋食＋貸切風呂（または客室露天）」を優先すると、周囲への気兼ねゼロで滞在満足度が大きく上がります。'
        : '2名旅は「チェックイン14〜15時・レイトアウト」の客室サウナ宿を選ぶと、夕・夜・朝の3セットを余裕で満喫できます。');

    var rationale = [
      'エリア係数（' + area.label + '）× ' + bud.tierLabel + ' から、1人あたり宿泊目安 ¥' + perPersonStay.toLocaleString('ja-JP') + '（' + comp.headcount + '名合計 ¥' + groupStayTotal.toLocaleString('ja-JP') + '）を算出。',
      area.winterTip,
      groupTip
    ];

    return {
      input: {
        area: area.id,
        companion: comp.id,
        priority: prio.id,
        budget: bud.id
      },
      areaLabel: area.label,
      companionLabel: comp.label,
      priorityLabel: prio.label,
      budgetLabel: bud.label,
      styleName: prio.styleName,
      headcount: comp.headcount,
      cospaScore: cospaScore,
      axes: axes,
      breakdown: {
        stay: perPersonStay,
        travel: perPersonTravel,
        diningExtra: perPersonDiningExtra,
        buffer: perPersonBuffer,
        perPersonTotal: perPersonTotal,
        groupStayTotal: groupStayTotal,
        groupTotal: groupTotal
      },
      routing: {
        primaryMedia: primaryMedia,
        saunaKey: saunaKey,
        kazokuKey: kazokuKey,
        budgetSaunaKey: bud.tier
      },
      rationale: rationale
    };
  }

  return {
    AREAS: AREAS,
    COMPANIONS: COMPANIONS,
    PRIORITIES: PRIORITIES,
    BUDGETS: BUDGETS,
    diagnose: diagnose
  };
});
