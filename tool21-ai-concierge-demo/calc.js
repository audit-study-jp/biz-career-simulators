(function (global, factory) {
  if (typeof module === 'object' && typeof module.exports === 'object') {
    module.exports = factory();
  } else {
    global.AiConciergeDemoCalc = factory();
  }
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  var INDUSTRY_META = {
    reform: {
      name: 'リフォーム・工務店・外壁塗装',
      sampleQuestion: '築18年・延床32坪の外壁塗装と屋根防水を検討中です。概算費用と今週末に現地調査へ来てもらえるか知りたいです。',
      estimateRange: '¥950,000〜¥1,350,000（足場・高圧洗浄・シリコン/フッ素塗装込の概算目安）',
      slots: ['今週土曜 10:00〜11:00', '今週日曜 14:00〜15:00', '来週火曜 10:30〜11:30'],
      crmTags: ['外壁＋屋根セット', '築18年/32坪', '現地調査希望'],
      avgDealValue: 1100000
    },
    realestate: {
      name: '不動産仲介・売買・賃貸管理',
      sampleQuestion: '駅徒歩10分圏内で3LDKマンションの購入を検討しています。予算5,500万円前後で今週末に内覧できる物件はありますか？',
      estimateRange: '物件予算 ¥5,000万〜¥5,800万（諸費用目安：物件価格の約6〜8%）',
      slots: ['今週土曜 13:00〜14:30', '今週日曜 10:30〜12:00', '来週水曜 18:00〜19:00（オンライン可）'],
      crmTags: ['購入検討・3LDK', '予算5,500万円', '週末内覧希望'],
      avgDealValue: 1500000
    },
    pro_office: {
      name: '士業法人（税理士・社労士・弁護士等）',
      sampleQuestion: '年商1.2億円の法人です。クラウド会計移行と節税提案を含めて顧問税理士の見直しを検討しており、月額目安と面談可能日を教えてください。',
      estimateRange: '月額顧問料 ¥35,000〜¥55,000 ＋ 決算料目安 ¥180,000〜¥240,000（年商1〜2億円帯の標準目安）',
      slots: ['明日 15:00〜15:45（オンライン）', '明後日 10:00〜10:45', '今週金曜 14:00〜14:45'],
      crmTags: ['顧問切替・年商1.2億', 'クラウド会計希望', '高確度リード'],
      avgDealValue: 720000
    },
    clinic: {
      name: '美容・歯科・自費診療クリニック',
      sampleQuestion: 'マウスピース矯正の総額目安と分割払い可否を知りたいです。平日の18時以降か土曜日に無料カウンセリング予約できますか？',
      estimateRange: '¥440,000〜¥880,000（軽度〜全体矯正の目安・デンタルローン月々¥7,500〜対応）',
      slots: ['今週木曜 18:30〜19:15', '今週土曜 11:00〜11:45', '来週月曜 18:30〜19:15'],
      crmTags: ['自費・矯正相談', '平日夕方/土曜希望', '無料カウンセリング'],
      avgDealValue: 600000
    },
    school_b2b: {
      name: '法人研修・スクール・B2B受託',
      sampleQuestion: '営業・管理職20名向けに生成AI業務活用の2日間研修を検討中です。助成金活用の可否と概算見積りを教えてください。',
      estimateRange: '¥450,000〜¥750,000（20名・2日間標準パッケージ／要件該当時は公的助成金対象の可能性あり）',
      slots: ['明日 11:00〜11:30（オンライン）', '今週木曜 16:00〜16:30', '今週金曜 10:30〜11:00'],
      crmTags: ['法人研修・20名', '生成AI活用', '見積・日程希望'],
      avgDealValue: 600000
    }
  };

  var MONTHLY_COUNT = { m20: 20, m50: 50, m100: 100, m200: 200 };
  var MIN_PER_INQUIRY = { next_day: 24, same_day: 20, manual_fast: 28 };
  var HOURLY_COST = 2500; // 中小企業の標準事務/営業人件費目安（¥2,500/h）

  function evaluate(input) {
    var industry = INDUSTRY_META[input.industry] ? input.industry : 'reform';
    var inquiryType = ['estimate', 'booking', 'urgent_night'].indexOf(input.inquiryType) !== -1 ? input.inquiryType : 'urgent_night';
    var monthlyInquiries = MONTHLY_COUNT[input.monthlyInquiries] ? input.monthlyInquiries : 'm50';
    var currentDelay = MIN_PER_INQUIRY[input.currentDelay] ? input.currentDelay : 'next_day';

    var ind = INDUSTRY_META[industry];
    var count = MONTHLY_COUNT[monthlyInquiries];
    var mins = MIN_PER_INQUIRY[currentDelay];

    // 自動化による削減率75%モデル（1次ヒアリング・概算提示・日程調整・CRM転記）
    var monthlySavedHours = Math.round(((count * mins) / 60) * 0.75 * 10) / 10;
    var annualSavedHours = Math.round(monthlySavedHours * 12);
    var annualSavedCost = annualSavedHours * HOURLY_COST;

    // 推奨パッケージ判定（梅/竹/松）
    var recTier = 'take';
    var recPlanName = '【竹・本命推奨】AI一次回答＆CRM/スプレッドシート自動起票パック';
    var recPrice = '初期 ¥180,000 ＋ 月額保守 ¥50,000';
    var initialCost = 180000;
    if (count <= 20 && currentDelay !== 'next_day') {
      recTier = 'ume';
      recPlanName = '【梅・スモールスタート推奨】単体Web診断＆概算見積ウィジェット';
      recPrice = '¥80,000（買い切り・月額維持費 ¥0）';
      initialCost = 80000;
    } else if (count >= 200 || (count >= 100 && inquiryType === 'urgent_night')) {
      recTier = 'matsu';
      recPlanName = '【松・完全自動化推奨】Web＋LINE連携＆未返信48h自動フォローパック';
      recPrice = '初期 ¥300,000 ＋ 月額保守 ¥120,000';
      initialCost = 300000;
    }

    var paybackMonths = Math.max(1, Math.round((initialCost / Math.max(1, annualSavedCost / 12)) * 10) / 10);

    var priorityLabel = inquiryType === 'urgent_night' ? 'S（最優先・夜間/休日即時フォロー対象）'
      : inquiryType === 'booking' ? 'A（日程確定フェーズ・即レス推奨）'
      : 'A（概算提示済・詳細ヒアリング移行）';

    var aiReplyHead = inquiryType === 'urgent_night'
      ? '夜間・休日のご連絡ありがとうございます！担当者からの本回答に先立ち、AIコンシェルジュが概算目安と最短ご予約枠を即時ご案内いたします。'
      : inquiryType === 'booking'
      ? 'お問い合わせありがとうございます！ご希望に合わせて直近の空き候補枠と事前確認事項を即時ご案内いたします。'
      : 'お問い合わせありがとうございます！ご入力条件に基づく概算お見積りレンジを即時ご案内いたします。';

    var crmPayload = {
      lead_id: 'LEAD-20261217-DEMO01',
      received_at: '2026-12-17T21:14:03+09:00',
      response_latency_sec: 0.8,
      industry: ind.name,
      priority: priorityLabel,
      tags: ind.crmTags,
      estimated_range: ind.estimateRange,
      proposed_slots: ind.slots,
      crm_destination: recTier === 'ume' ? 'Structured Email' : 'Google Sheets / Notion / Slack',
      next_action: '担当者は翌朝1分で確認し、確定日程リンクを送るだけで商談化可能'
    };

    return {
      industry: industry,
      industryName: ind.name,
      sampleQuestion: ind.sampleQuestion,
      aiReplyHead: aiReplyHead,
      estimateRange: ind.estimateRange,
      slots: ind.slots,
      priorityLabel: priorityLabel,
      monthlyInquiries: count,
      monthlySavedHours: monthlySavedHours,
      annualSavedHours: annualSavedHours,
      annualSavedCost: annualSavedCost,
      paybackMonths: paybackMonths,
      recTier: recTier,
      recPlanName: recPlanName,
      recPrice: recPrice,
      crmPayload: crmPayload
    };
  }

  return {
    evaluate: evaluate,
    INDUSTRY_META: INDUSTRY_META
  };
});
