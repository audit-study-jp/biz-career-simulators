(function (global, factory) {
  if (typeof module === 'object' && typeof module.exports === 'object') {
    module.exports = factory();
  } else {
    global.CpaCareerRoiCalc = factory();
  }
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  var QUAL_META = {
    cpa_full: { name: '公認会計士（登録済）', base: 820, scarcity: 94 },
    cpa_pass: { name: '公認会計士 論文式合格', base: 650, scarcity: 84 },
    tax_full: { name: '税理士（登録済・5科目）', base: 760, scarcity: 90 },
    tax_subjects: { name: '税理士 科目合格 / USCPA', base: 580, scarcity: 74 },
    keiri_pro: { name: '事業会社 経理・財務実務', base: 510, scarcity: 62 }
  };

  var EXP_MULT = { lt2: 0.90, y2_5: 1.00, y5_10: 1.16, gt10: 1.32 };
  var EXP_SCORE = { lt2: 56, y2_5: 76, y5_10: 88, gt10: 95 };
  var ORG_MULT = { big4_audit: 1.06, mid_firm: 0.96, listed_keiri: 1.02, sme_keiri: 0.90 };
  var TARGET_META = {
    fas_ma: { name: 'FAS・M&A・PEファンド', mult: 1.18, score: 94 },
    cfo_ipo: { name: 'CFO・IPO準備・経営企画', mult: 1.12, score: 88 },
    tax_advisory: { name: 'コンサル系税理士法人・専門税務', mult: 1.08, score: 82 },
    listed_mgmt: { name: '上場企業 経理・財務マネージャー', mult: 1.05, score: 78 }
  };
  var INCOME_BASE = { i450: 420, i600: 560, i800: 760, i1000: 1000 };

  function evaluate(input) {
    var qualification = QUAL_META[input.qualification] ? input.qualification : 'cpa_pass';
    var experience = EXP_MULT[input.experience] ? input.experience : 'y2_5';
    var currentOrg = ORG_MULT[input.currentOrg] ? input.currentOrg : 'big4_audit';
    var targetField = TARGET_META[input.targetField] ? input.targetField : 'fas_ma';
    var currentIncomeKey = INCOME_BASE[input.currentIncome] ? input.currentIncome : 'i600';
    var priority = ['income_up', 'work_life', 'exam_compat'].indexOf(input.priority) !== -1 ? input.priority : 'income_up';

    var q = QUAL_META[qualification];
    var t = TARGET_META[targetField];
    var eMult = EXP_MULT[experience];
    var oMult = ORG_MULT[currentOrg];
    var curInc = INCOME_BASE[currentIncomeKey];

    var rawMid = q.base * eMult * oMult * t.mult;
    var marketMid = Math.round(rawMid / 10) * 10;
    var marketLow = Math.round((rawMid * 0.90) / 10) * 10;
    var marketHigh = Math.round((rawMid * 1.10) / 10) * 10;

    var diffMid = marketMid - curInc;
    var diffHigh = marketHigh - curInc;
    // 5年間累積手取り増目安（増額がある場合のみ70%手取り係数×5年）
    var fiveYearNetLift = diffMid > 0 ? Math.round(diffMid * 0.70 * 5) : 0;

    var axisScarcity = q.scarcity;
    var axisExp = EXP_SCORE[experience];
    var axisTarget = t.score;
    var axisExpand = Math.min(96, Math.round((q.scarcity + t.score) / 2 + (currentOrg === 'big4_audit' ? 4 : 0)));

    var formulaText = '基準 ' + q.base + '万円 × 経験 ' + eMult.toFixed(2) + ' × 所属 ' + oMult.toFixed(2) + ' × 志望領域 ' + t.mult.toFixed(2) + ' ＝ 中央目安 ' + marketMid + '万円（±10%レンジ）';

    var actions = [
      '「' + q.name + ' × ' + t.name + '」に強い会計・士業特化エージェントを2社併用し、非公開求人のリアルな提示レンジを照合する',
      priority === 'income_up'
        ? '職務経歴書に「担当した決算規模・連結社数・M&A/税務論点の金額インパクト」を定量記載し、上位レンジ交渉の根拠を固める'
        : priority === 'work_life'
        ? '求人比較時に「繁忙期（3〜5月）の平均残業・リモート比率・決算人員体制」を事前確認し、年収維持とWLB改善を両立する'
        : '試験休暇制度・残業月20時間未満の環境を条件軸に据え、AI答案添削等で限られた勉強時間の回転率を引き上げる',
      '面接前に志望先（' + t.name + '）の直近IR・開示資料または取扱案件領域を3社分読み込み、即戦力としての再現性を言語化する'
    ];

    return {
      qualification: qualification,
      qualificationName: q.name,
      targetField: targetField,
      targetFieldName: t.name,
      currentIncome: curInc,
      marketLow: marketLow,
      marketMid: marketMid,
      marketHigh: marketHigh,
      diffMid: diffMid,
      diffHigh: diffHigh,
      fiveYearNetLift: fiveYearNetLift,
      axisScarcity: axisScarcity,
      axisExp: axisExp,
      axisTarget: axisTarget,
      axisExpand: axisExpand,
      formulaText: formulaText,
      priority: priority,
      actions: actions
    };
  }

  return {
    evaluate: evaluate,
    QUAL_META: QUAL_META,
    TARGET_META: TARGET_META
  };
});
