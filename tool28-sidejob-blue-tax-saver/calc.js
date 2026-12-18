(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.SidejobBlueTaxCalc = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var MAIN_INCOMES = {
    y0: { id: 'y0', label: 'フリーランス専業（給与収入なし）', taxableBase: 0 },
    y400: { id: 'y400', label: '本業年収 400万円前後', taxableBase: 1600000 },
    y600: { id: 'y600', label: '本業年収 600万円前後', taxableBase: 2800000 },
    y800: { id: 'y800', label: '本業年収 800万円前後', taxableBase: 4200000 },
    y1000: { id: 'y1000', label: '本業年収 1,000万円以上', taxableBase: 6200000 }
  };

  var SIDE_PROFITS = {
    p30: { id: 'p30', label: '年間利益 30万円前後（売上−経費）', profit: 300000 },
    p80: { id: 'p80', label: '年間利益 80万円前後（売上−経費）', profit: 800000 },
    p150: { id: 'p150', label: '年間利益 150万円前後（売上−経費）', profit: 1500000 },
    p300: { id: 'p300', label: '年間利益 300万円以上（売上−経費）', profit: 3000000 }
  };

  var FILING_STATUSES = {
    unopened: { id: 'unopened', label: '未開業・これから確定申告を準備', currentDeduction: 0 },
    white: { id: 'white', label: '白色申告（特別控除なし）', currentDeduction: 0 },
    blue10: { id: 'blue10', label: '青色申告（10万円控除）', currentDeduction: 100000 },
    blue65: { id: 'blue65', label: '青色申告（65万円控除を利用中）', currentDeduction: 650000 }
  };

  var SOFTWARE_STATUSES = {
    none: { id: 'none', label: 'Excel・手計算・まだ未導入', readiness: 45, timeSaveHours: 24 },
    considering: { id: 'considering', label: 'マネーフォワード等の導入を検討中', readiness: 68, timeSaveHours: 20 },
    using: { id: 'using', label: 'クラウド会計ソフトを利用中', readiness: 92, timeSaveHours: 8 }
  };

  function getMarginalIncomeTaxRate(taxableIncome) {
    if (taxableIncome <= 1950000) return 0.05;
    if (taxableIncome <= 3300000) return 0.10;
    if (taxableIncome <= 6950000) return 0.20;
    if (taxableIncome <= 9000000) return 0.23;
    return 0.33;
  }

  function simulate(input) {
    var main = MAIN_INCOMES[input.mainIncome] || MAIN_INCOMES.y600;
    var side = SIDE_PROFITS[input.sideProfit] || SIDE_PROFITS.p80;
    var filing = FILING_STATUSES[input.filingStatus] || FILING_STATUSES.white;
    var sw = SOFTWARE_STATUSES[input.softwareStatus] || SOFTWARE_STATUSES.none;

    var baseTaxable = main.taxableBase;
    var currentAppliedDeduction = Math.min(side.profit, filing.currentDeduction);
    var blue65AppliedDeduction = Math.min(side.profit, 650000);

    var taxableCurrent = Math.max(0, side.profit - currentAppliedDeduction);
    var taxableBlue65 = Math.max(0, side.profit - blue65AppliedDeduction);

    var marginalIncomeRate = getMarginalIncomeTaxRate(baseTaxable + side.profit);
    var effectiveCombinedRate = marginalIncomeRate * 1.021 + 0.10; // 所得税+復興特別所得税2.1%+住民税10%

    var estimatedTaxCurrent = Math.round((taxableCurrent * effectiveCombinedRate) / 100) * 100;
    var estimatedTaxBlue65 = Math.round((taxableBlue65 * effectiveCombinedRate) / 100) * 100;

    var additionalDeduction = Math.max(0, blue65AppliedDeduction - currentAppliedDeduction);
    var annualSaving = Math.max(0, estimatedTaxCurrent - estimatedTaxBlue65);
    var fiveYearSaving = annualSaving * 5;

    // すでに青色65万適用済みの場合は、白色対比での維持メリット（年間防衛額）も参考表示
    var vsWhiteSaving = Math.round((blue65AppliedDeduction * effectiveCombinedRate) / 100) * 100;

    var diagnosisTitle, diagnosisBadge, nextSteps;
    if (filing.id === 'blue65') {
      diagnosisBadge = '青色65万円控除 活用中タイプ';
      diagnosisTitle = '白色申告比で年間 約¥' + vsWhiteSaving.toLocaleString('ja-JP') + ' の節税メリットを維持中';
      nextSteps = [
        'e-Tax（電子申告）または電子帳簿保存の要件を毎期満たして65万円控除を確実に維持する。',
        '銀行口座・クレジットカードをクラウド会計へ自動連携し、確定申告作業時間を最小化する。',
        '浮いた税金・手取りを新NISA・iDeCoや家計固定費見直しと組み合わせて資産形成へ回す。'
      ];
    } else if (annualSaving >= 80000) {
      diagnosisBadge = '青色65万円控除 切替優先度：高';
      diagnosisTitle = '青色65万円控除への切替で年間 約¥' + annualSaving.toLocaleString('ja-JP') + ' の概算節税余地';
      nextSteps = [
        '所轄税務署へ「開業届」および「所得税の青色申告承認申請書」を期限内（原則3月15日または開業から2か月以内）に提出する。',
        '複式簿記とe-Taxに対応したクラウド会計ソフトを導入し、副業用の口座・カードを分離して自動仕訳化する。',
        '事業所得としての要件（記帳・帳簿保存・継続性）を確認のうえ、浮いた手取りの運用計画をFP相談等で整理する。'
      ];
    } else {
      diagnosisBadge = 'まずは記帳自動化＆青色準備タイプ';
      diagnosisTitle = '青色65万円控除への切替で年間 約¥' + annualSaving.toLocaleString('ja-JP') + ' の概算節税余地';
      nextSteps = [
        '領収書・売上・経費の記帳ルールを今月から整え、副業利益が伸びた年にすぐ65万円控除を活かせる土台を作る。',
        'クラウド会計ソフトの無料お試しで口座連携を設定し、確定申告前の手入力負担をゼロに近づける。',
        '本業の年末調整・ふるさと納税・家計固定費と合わせて手取り全体の最適化を点検する。'
      ];
    }

    var rationale = [
      '一般公開税率モデル（所得税限界税率 ' + Math.round(marginalIncomeRate * 100) + '% × 復興特別所得税1.021 ＋ 住民税10% ＝ 実効目安 ' + (effectiveCombinedRate * 100).toFixed(1) + '%）を適用。',
      '副業年間利益 ¥' + side.profit.toLocaleString('ja-JP') + ' に対し、現在控除 ¥' + currentAppliedDeduction.toLocaleString('ja-JP') + ' → 青色65万円控除適用時 ¥' + blue65AppliedDeduction.toLocaleString('ja-JP') + '（追加控除 ¥' + additionalDeduction.toLocaleString('ja-JP') + '）。',
      'クラウド会計導入による確定申告作業の想定削減目安：年間約 ' + sw.timeSaveHours + ' 時間（口座・カード自動連携モデル）。'
    ];

    return {
      input: {
        mainIncome: main.id,
        sideProfit: side.id,
        filingStatus: filing.id,
        softwareStatus: sw.id
      },
      mainLabel: main.label,
      sideLabel: side.label,
      filingLabel: filing.label,
      marginalIncomePct: Math.round(marginalIncomeRate * 100),
      effectiveRatePct: Math.round(effectiveCombinedRate * 1000) / 10,
      estimatedTaxCurrent: estimatedTaxCurrent,
      estimatedTaxBlue65: estimatedTaxBlue65,
      annualSaving: annualSaving,
      fiveYearSaving: fiveYearSaving,
      vsWhiteSaving: vsWhiteSaving,
      timeSaveHours: sw.timeSaveHours,
      isHighProfit: side.profit >= 3000000,
      diagnosisBadge: diagnosisBadge,
      diagnosisTitle: diagnosisTitle,
      nextSteps: nextSteps,
      rationale: rationale
    };
  }

  return {
    MAIN_INCOMES: MAIN_INCOMES,
    SIDE_PROFITS: SIDE_PROFITS,
    FILING_STATUSES: FILING_STATUSES,
    SOFTWARE_STATUSES: SOFTWARE_STATUSES,
    getMarginalIncomeTaxRate: getMarginalIncomeTaxRate,
    simulate: simulate
  };
});
