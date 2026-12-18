(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.AiDevRoiCalc = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var ROLES = {
    individual: { id: 'individual', label: '個人エンジニア・フリーランス（1名）', headcount: 1, hourlyRate: 4500, trainingCostRef: 98000, isOrg: false },
    team_lead: { id: 'team_lead', label: '開発チーム責任者・EM（5名想定）', headcount: 5, hourlyRate: 5200, trainingCostRef: 300000, isOrg: true },
    org_exec: { id: 'org_exec', label: '開発部門・複数チーム導入（15名想定）', headcount: 15, hourlyRate: 5500, trainingCostRef: 750000, isOrg: true }
  };

  var CURRENT_TOOLS = {
    none: { id: 'none', label: '未導入（またはチャット単発利用のみ）', gainRate: 0.34, maturity: 32 },
    copilot: { id: 'copilot', label: 'GitHub Copilot等のコード補完を利用中', gainRate: 0.24, maturity: 58 },
    claude_trial: { id: 'claude_trial', label: 'Claude Code / Cursor等を個人試行中', gainRate: 0.20, maturity: 74 }
  };

  var WEEKLY_HOURS = {
    h15: { id: 'h15', label: '週15時間前後（設計・会議と兼務）', hoursPerWeek: 15 },
    h25: { id: 'h25', label: '週25時間前後（標準的な実装比率）', hoursPerWeek: 25 },
    h35: { id: 'h35', label: '週35時間以上（フル実装・集中開発）', hoursPerWeek: 35 }
  };

  var BOTTLENECKS = {
    design: {
      id: 'design',
      label: '要件整理・設計・既存コード理解',
      bonusRate: 0.04,
      scores: { speed: 84, quality: 82, review: 76, adoption: 80 },
      actionTip: 'CLAUDE.md / 設計テンプレートをリポジトリ直下に置き、仕様分解→実装計画→差分の3段階でAIへ委譲すると手戻りが激減します。'
    },
    testing: {
      id: 'testing',
      label: 'テスト作成・バグ修正・リファクタリング',
      bonusRate: 0.06,
      scores: { speed: 92, quality: 95, review: 80, adoption: 84 },
      actionTip: 'ユニットテストとE2E検証の自動生成ループをClaude Codeへ組み込むことで、修正→検証のサイクルを最短で回せます。'
    },
    review: {
      id: 'review',
      label: 'PRレビュー・属人化解消・品質統一',
      bonusRate: 0.03,
      scores: { speed: 80, quality: 90, review: 96, adoption: 82 },
      actionTip: 'レビュー観点のチェックリストと禁止ルールをプロンプト資産化し、PR前のセルフAIレビューを標準工程に組み込むのが最速です。'
    },
    rollout: {
      id: 'rollout',
      label: 'チーム展開・セキュリティ＆ルール整備',
      bonusRate: 0.05,
      scores: { speed: 78, quality: 86, review: 88, adoption: 96 },
      actionTip: '個人任せの試行から脱却し、セキュリティ境界（学習不使用設定・秘密情報ガード）と共通ワークフローを体系研修で一気に揃えるのがROI最大です。'
    }
  };

  function clamp(n, min, max) {
    return Math.max(min, Math.min(max, Math.round(n)));
  }

  function evaluate(input) {
    var role = ROLES[input.role] || ROLES.individual;
    var tool = CURRENT_TOOLS[input.currentTool] || CURRENT_TOOLS.none;
    var wh = WEEKLY_HOURS[input.weeklyHours] || WEEKLY_HOURS.h25;
    var bn = BOTTLENECKS[input.bottleneck] || BOTTLENECKS.testing;

    var monthlyHoursPerDev = Math.round(wh.hoursPerWeek * 4.2);
    var totalMonthlyHoursBefore = monthlyHoursPerDev * role.headcount;
    var effectiveGain = Math.min(0.45, tool.gainRate + bn.bonusRate);

    var savedHoursPerDevMonthly = Math.max(4, Math.round(monthlyHoursPerDev * effectiveGain * 10) / 10);
    var savedHoursTotalMonthly = Math.round(savedHoursPerDevMonthly * role.headcount * 10) / 10;
    var totalMonthlyHoursAfter = Math.max(1, Math.round((totalMonthlyHoursBefore - savedHoursTotalMonthly) * 10) / 10);

    var monthlyValueYen = Math.round(savedHoursTotalMonthly * role.hourlyRate);
    var yearlyValueYen = monthlyValueYen * 12;

    var roiMultiple6m = Math.round(((monthlyValueYen * 6) / role.trainingCostRef) * 10) / 10;
    var paybackMonths = monthlyValueYen > 0
      ? Math.max(0.2, Math.round((role.trainingCostRef / monthlyValueYen) * 10) / 10)
      : 0;

    var trackType, trackHeadline, trackSummary;
    if (!role.isOrg) {
      if (tool.id === 'claude_trial') {
        trackType = '個人 Claude Code 実戦ワークフロー高度化型';
        trackHeadline = '自己流の壁を超え、設計→テスト→レビューを一気通貫で自動化するフェーズ';
      } else {
        trackType = '個人 Claude Code 実践集中コース型';
        trackHeadline = '30日で「補完ツール止まり」からエージェント駆動開発へ一気に引き上げるフェーズ';
      }
      trackSummary = 'まずは個人単位でClaude Codeの実践型カリキュラムとテスト自動化パターンを習得し、月' + savedHoursPerDevMonthly + '時間相当の実装余力を確保する戦略が最も高効率です。';
    } else if (role.id === 'team_lead') {
      trackType = '開発チーム標準化・AI駆動開発研修導入型';
      trackHeadline = '属人化したAI活用をチーム標準ルール＆体系研修で底上げするフェーズ';
      trackSummary = role.headcount + '名チーム全体で月間約' + savedHoursTotalMonthly + '時間（月¥' + monthlyValueYen.toLocaleString('ja-JP') + '相当）の工数創出が見込めます。体系研修＋リポジトリ標準化で早期回収が狙えます。';
    } else {
      trackType = '全社パイロット＋法人AI駆動開発伴走導入型';
      trackHeadline = 'セキュリティ統制と先行チーム検証を両立し、組織全体の生産性を押し上げるフェーズ';
      trackSummary = role.headcount + '名規模では先行3〜5名でのパイロット研修＋CLAUDE.md/CI標準化を同時展開することで、安全に年間¥' + yearlyValueYen.toLocaleString('ja-JP') + '相当の生産性インパクトを狙えます。';
    }

    var axes = {
      speed: clamp(bn.scores.speed + (tool.id === 'none' ? 5 : 0), 65, 99),
      quality: clamp(bn.scores.quality + (bn.id === 'testing' ? 3 : 0), 65, 99),
      review: clamp(bn.scores.review + (role.isOrg ? 3 : 0), 65, 99),
      adoption: clamp(bn.scores.adoption + (role.isOrg ? 4 : -2), 65, 99)
    };

    var rationale = [
      '対象規模（' + role.label + '・月' + totalMonthlyHoursBefore + '時間）× 想定効率化率 ' + Math.round(effectiveGain * 100) + '% から、月間削減目安 ' + savedHoursTotalMonthly + ' 時間（人件費換算 ¥' + monthlyValueYen.toLocaleString('ja-JP') + '/月）を算出。',
      bn.actionTip,
      '投資回収の目安は参照研修・導入コスト（¥' + role.trainingCostRef.toLocaleString('ja-JP') + 'モデル）対比で約 ' + paybackMonths + ' か月（6か月想定ROI ' + roiMultiple6m + '倍）です。'
    ];

    return {
      input: { role: role.id, currentTool: tool.id, weeklyHours: wh.id, bottleneck: bn.id },
      isOrg: role.isOrg,
      roleLabel: role.label,
      headcount: role.headcount,
      effectiveGainPct: Math.round(effectiveGain * 100),
      totalMonthlyHoursBefore: totalMonthlyHoursBefore,
      totalMonthlyHoursAfter: totalMonthlyHoursAfter,
      savedHoursPerDevMonthly: savedHoursPerDevMonthly,
      savedHoursTotalMonthly: savedHoursTotalMonthly,
      monthlyValueYen: monthlyValueYen,
      yearlyValueYen: yearlyValueYen,
      roiMultiple6m: roiMultiple6m,
      paybackMonths: paybackMonths,
      trackType: trackType,
      trackHeadline: trackHeadline,
      trackSummary: trackSummary,
      axes: axes,
      rationale: rationale
    };
  }

  return {
    ROLES: ROLES,
    CURRENT_TOOLS: CURRENT_TOOLS,
    WEEKLY_HOURS: WEEKLY_HOURS,
    BOTTLENECKS: BOTTLENECKS,
    evaluate: evaluate
  };
});
