(function (global, factory) {
  if (typeof module === 'object' && typeof module.exports === 'object') {
    module.exports = factory();
  } else {
    global.OyadoDirectRoiCalc = factory();
  }
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  function clamp(v, min, max) {
    var n = Number(v);
    if (!Number.isFinite(n)) return min;
    return Math.max(min, Math.min(max, n));
  }

  function evaluate(input) {
    var rooms = Math.round(clamp(input.rooms, 1, 500));
    var adr = Math.round(clamp(input.adr, 5000, 300000));
    var occupancy = clamp(input.occupancy, 10, 100);
    var otaRatio = clamp(input.otaRatio, 5, 100);
    var otaFeeRate = clamp(input.otaFeeRate, 3, 25);
    var directShiftPt = clamp(input.directShiftPt, 5, 50);
    var inboundLift = clamp(input.inboundLift, 0, 15);

    var revpar = Math.round(adr * (occupancy / 100));
    var annualRoomNights = Math.round(rooms * 365 * (occupancy / 100));
    var annualSales = Math.round(rooms * 365 * (occupancy / 100) * adr);

    var currentOtaSales = Math.round(annualSales * (otaRatio / 100));
    var currentOtaFee = Math.round(currentOtaSales * (otaFeeRate / 100));

    var effectiveShift = Math.min(otaRatio, directShiftPt);
    var afterOtaRatio = Math.max(0, Math.round((otaRatio - effectiveShift) * 10) / 10);
    var savedOtaFee = Math.round(annualSales * (effectiveShift / 100) * (otaFeeRate / 100));
    var afterOtaFee = Math.max(0, currentOtaFee - savedOtaFee);

    // インバウンド多言語LP＆AI接客による売上増 × 限界利益率65%モデル
    var inboundExtraSales = Math.round(annualSales * (inboundLift / 100));
    var inboundExtraProfit = Math.round(inboundExtraSales * 0.65);

    var totalAnnualProfitLift = savedOtaFee + inboundExtraProfit;
    var monthlyProfitLift = Math.round(totalAnnualProfitLift / 12);

    // 3シナリオ比較（保守+10pt / 標準+20pt / 積極+30pt）
    var scenarios = [10, 20, 30].map(function (pt) {
      var eff = Math.min(otaRatio, pt);
      var feeSave = Math.round(annualSales * (eff / 100) * (otaFeeRate / 100));
      return {
        shiftPt: pt,
        effectiveShift: eff,
        feeSave: feeSave,
        totalLift: feeSave + inboundExtraProfit
      };
    });

    // 推奨DXパッケージ判定
    var recTier = 'take';
    var recPlanName = '【竹・本命推奨】直予約導線改善＋多言語＆24時間AI接客コンシェルジュ導入';
    var recPrice = '初期 ¥200,000 ＋ 月額保守 ¥50,000';
    var initialCost = 200000;
    if (annualSales < 80000000) {
      recTier = 'ume';
      recPlanName = '【梅・スモールスタート推奨】専門メディア直予約タイアップ＆公式LP導線改善';
      recPrice = '¥100,000（買い切り・月額 ¥0）';
      initialCost = 100000;
    } else if (annualSales >= 250000000 || rooms >= 35) {
      recTier = 'matsu';
      recPlanName = '【松・全館DX伴走推奨】直予約自動化＋多言語インバウンド＆月次RevPAR改善伴走';
      recPrice = '初期 ¥350,000 ＋ 月額保守 ¥100,000';
      initialCost = 350000;
    }

    var paybackMonths = Math.max(0.5, Math.round((initialCost / Math.max(1, monthlyProfitLift)) * 10) / 10);

    var actions = [
      '公式サイトの予約ボタン直着地と「ベストレート・特典」のファーストビュー訴求を整え、OTA比率を' + otaRatio + '%→' + afterOtaRatio + '%へ段階移行する',
      '客室サウナ・温泉・ファミリー設備などOTA一覧で埋もれる一次魅力を専門比較記事・特集LPで可視化し、指名検索と高単価ADR直予約を増やす',
      inboundLift > 0
        ? '英語・繁体字等の多言語FAQと24時間AI接客コンシェルジュを設置し、夜間・海外からの問い合わせ離脱を防ぎながらフロント対応工数を削減する'
        : 'まずは既存日本語サイトからの直予約転換率と掲載後30/60/90日のクリック・予約実測ループを確立してから多言語展開へ進む'
    ];

    return {
      rooms: rooms,
      adr: adr,
      occupancy: occupancy,
      revpar: revpar,
      otaRatio: otaRatio,
      afterOtaRatio: afterOtaRatio,
      otaFeeRate: otaFeeRate,
      directShiftPt: directShiftPt,
      effectiveShift: effectiveShift,
      inboundLift: inboundLift,
      annualRoomNights: annualRoomNights,
      annualSales: annualSales,
      currentOtaFee: currentOtaFee,
      afterOtaFee: afterOtaFee,
      savedOtaFee: savedOtaFee,
      inboundExtraSales: inboundExtraSales,
      inboundExtraProfit: inboundExtraProfit,
      totalAnnualProfitLift: totalAnnualProfitLift,
      monthlyProfitLift: monthlyProfitLift,
      paybackMonths: paybackMonths,
      scenarios: scenarios,
      recTier: recTier,
      recPlanName: recPlanName,
      recPrice: recPrice,
      actions: actions
    };
  }

  return {
    evaluate: evaluate
  };
});
