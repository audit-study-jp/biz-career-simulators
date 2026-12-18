(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.OyadoDirectRoiCalc = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var ROOM_OPTIONS = [1, 3, 5, 8, 12, 20, 30];
  var ADR_OPTIONS = [25000, 40000, 60000, 85000, 120000];
  var OCCUPANCY_OPTIONS = [45, 60, 75, 85];
  var OTA_RATIO_OPTIONS = [50, 65, 80, 90];
  var OTA_FEE_OPTIONS = [10, 12, 15];
  var SHIFT_OPTIONS = [5, 10, 15, 20];

  function simulate(input) {
    var rooms = Math.max(1, Math.min(30, Number(input.rooms) || 5));
    var adr = Math.max(10000, Number(input.adr) || 60000);
    var occupancy = Math.max(10, Math.min(100, Number(input.occupancy) || 60));
    var otaRatio = Math.max(10, Math.min(100, Number(input.otaRatio) || 80));
    var otaFeeRate = Math.max(5, Math.min(25, Number(input.otaFeeRate) || 12));
    var shiftPoints = Math.max(1, Math.min(50, Number(input.shiftPoints) || 10));

    var effectiveShift = Math.min(otaRatio, shiftPoints);
    var annualRoomNights = Math.round(rooms * 365 * (occupancy / 100));
    var annualRevenue = Math.round(annualRoomNights * adr);

    var currentOtaRevenue = Math.round(annualRevenue * (otaRatio / 100));
    var currentOtaFee = Math.round(currentOtaRevenue * (otaFeeRate / 100));

    var afterOtaRatio = Math.max(0, otaRatio - effectiveShift);
    var afterDirectRatio = 100 - afterOtaRatio;
    var afterOtaFee = Math.round(annualRevenue * (afterOtaRatio / 100) * (otaFeeRate / 100));

    var annualProfitLift = Math.max(0, currentOtaFee - afterOtaFee);
    var monthlyProfitLift = Math.round(annualProfitLift / 12);
    var threeYearLift = annualProfitLift * 3;
    var revpar = Math.round(adr * (occupancy / 100));

    var facilityTier = rooms <= 3
      ? 'プライベートヴィラ・少客室サウナ宿（1〜3室）'
      : (rooms <= 12 ? '中規模ブティック旅館・客室サウナ宿（4〜12室）' : '温泉旅館・リゾートホテル（13〜30室）');

    var actions = [];
    if (otaRatio >= 75) {
      actions.push('【最優先】公式サイトのスマホFVに「公式限定ベストレート＆サウナ/水風呂スペック」と3タップ直予約ボタンを配置し、OTA指名検索客の直予約転換率を引き上げる。');
    } else {
      actions.push('【最優先】公式予約限定の滞在特典（レイトチェックアウト・ロウリュ用アロマ・貸切時間延長など原価の低い高満足特典）で直予約比率をさらに上積みする。');
    }
    if (rooms <= 8) {
      actions.push('【集客導線】客室サウナ専門メディア（サウなお宿等）やSNS比較記事から公式サイト予約ページへ直接送客するルートを増やし、OTA依存度を下げる。');
    } else {
      actions.push('【集客導線】Googleホテル検索（公式リンク連携）・専門メディア紹介記事・構造化データ（Hotel/FAQ）を整備し、比較検討層の公式直流入を拡大する。');
    }
    actions.push('【リピート定着】チェックアウト時に公式LINE・メール経由の次回直予約優待を案内し、リピーター予約のOTA手数料流出をゼロ化する。');

    var rationale = [
      '年間想定稼働泊数：' + rooms + '室 × 365日 × 稼働率' + occupancy + '% ＝ 約' + annualRoomNights.toLocaleString('ja-JP') + '室泊（RevPAR ¥' + revpar.toLocaleString('ja-JP') + '）。',
      '年間想定売上 ¥' + annualRevenue.toLocaleString('ja-JP') + ' のうち、現在OTA比率' + otaRatio + '%・手数料率' + otaFeeRate + '%で年間約 ¥' + currentOtaFee.toLocaleString('ja-JP') + ' がOTA手数料として流出。',
      '直予約比率を +' + effectiveShift + 'pt（' + (100 - otaRatio) + '% → ' + afterDirectRatio + '%）引き上げることで、年間約 ¥' + annualProfitLift.toLocaleString('ja-JP') + '（3年累積約 ¥' + threeYearLift.toLocaleString('ja-JP') + '）の手数料削減（純利益増分目安）を算出。'
    ];

    return {
      input: { rooms: rooms, adr: adr, occupancy: occupancy, otaRatio: otaRatio, otaFeeRate: otaFeeRate, shiftPoints: shiftPoints },
      facilityTier: facilityTier,
      effectiveShift: effectiveShift,
      annualRoomNights: annualRoomNights,
      revpar: revpar,
      annualRevenue: annualRevenue,
      currentOtaFee: currentOtaFee,
      afterOtaFee: afterOtaFee,
      afterOtaRatio: afterOtaRatio,
      afterDirectRatio: afterDirectRatio,
      monthlyProfitLift: monthlyProfitLift,
      annualProfitLift: annualProfitLift,
      threeYearLift: threeYearLift,
      actions: actions,
      rationale: rationale
    };
  }

  return {
    ROOM_OPTIONS: ROOM_OPTIONS,
    ADR_OPTIONS: ADR_OPTIONS,
    OCCUPANCY_OPTIONS: OCCUPANCY_OPTIONS,
    OTA_RATIO_OPTIONS: OTA_RATIO_OPTIONS,
    OTA_FEE_OPTIONS: OTA_FEE_OPTIONS,
    SHIFT_OPTIONS: SHIFT_OPTIONS,
    simulate: simulate
  };
});
