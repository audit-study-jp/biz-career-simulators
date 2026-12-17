(function (global, factory) {
  if (typeof module === 'object' && typeof module.exports === 'object') {
    module.exports = factory();
  } else {
    global.DocCsvBatchCalc = factory();
  }
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  var SAMPLE_DOCS = {
    purchase_order: {
      name: '注文書・発注書（FAX / PDF）',
      csvFilename: 'core_orders_normalized_demo.csv',
      rows: [
        { docNo: 'PO-2026-1041', partner: '株式会社北陸精密部品', item: 'アルミ筐体フレーム A-12', qty: 50, unitPrice: 4200, statedTotal: 210000, dueDate: '2026-12-24', note: '' },
        { docNo: 'PO-2026-1042', partner: '東海金属工業株式会社', item: 'ステンレスシャフト S-08', qty: 30, unitPrice: 3500, statedTotal: 115000, dueDate: '2026-12-25', note: '単価×数量=105,000と不一致' },
        { docNo: 'PO-2026-1041', partner: '株式会社北陸精密部品', item: 'アルミ筐体フレーム A-12', qty: 50, unitPrice: 4200, statedTotal: 210000, dueDate: '2026-12-24', note: 'FAX再送による重複伝票' },
        { docNo: 'PO-2026-1043', partner: '大和包装資材株式会社', item: '強化段ボールケース L', qty: 200, unitPrice: 380, statedTotal: 76000, dueDate: '2026-12-10', note: '指定納期が過去日（遅延）' },
        { docNo: 'PO-2026-1044', partner: '関東電子パーツ有限会社', item: '制御基板ユニット C-5', qty: 12, unitPrice: 18500, statedTotal: 222000, dueDate: '2026-12-28', note: '' },
        { docNo: 'PO-2026-1045', partner: '西日本ボルト商会', item: '六角ボルト M8（100入）', qty: 40, unitPrice: 1200, statedTotal: 48000, dueDate: '', note: '希望納期が未記載（欠損）' }
      ]
    },
    invoice: {
      name: '請求書・納品書（取引先別フォーマット）',
      csvFilename: 'core_invoices_normalized_demo.csv',
      rows: [
        { docNo: 'INV-2612-088', partner: '株式会社アペックス物流', item: '12月度 定期チャーター便', qty: 8, unitPrice: 32000, statedTotal: 256000, dueDate: '2027-01-31', note: '' },
        { docNo: 'INV-2612-089', partner: '中央設備メンテナンス', item: '空調定期点検・フィルター交換', qty: 4, unitPrice: 28000, statedTotal: 122000, dueDate: '2027-01-31', note: '明細合計112,000と10,000ズレ' },
        { docNo: 'INV-2612-088', partner: '株式会社アペックス物流', item: '12月度 定期チャーター便', qty: 8, unitPrice: 32000, statedTotal: 256000, dueDate: '2027-01-31', note: 'メール＋郵送の二重請求検知' },
        { docNo: 'INV-2612-090', partner: 'みらい印刷株式会社', item: '会社案内パンフレット増刷', qty: 1000, unitPrice: 140, statedTotal: 140000, dueDate: '2026-12-12', note: '支払期日が過去日（要確認）' },
        { docNo: 'INV-2612-091', partner: '株式会社クラウド電設', item: '工場LED照明交換工事', qty: 1, unitPrice: 480000, statedTotal: 480000, dueDate: '2027-01-31', note: '' },
        { docNo: 'INV-2612-092', partner: '第一オフィスサプライ', item: 'コピー用紙・トナー一式', qty: 5, unitPrice: 8600, statedTotal: 43000, dueDate: '', note: '支払期日欄が空欄（欠損）' }
      ]
    },
    daily_report: {
      name: '作業日報・生産実績表（現場入力）',
      csvFilename: 'core_daily_reports_normalized_demo.csv',
      rows: [
        { docNo: 'DR-1217-A01', partner: '第1工場・プレス班', item: '品番P-201 成形工程', qty: 120, unitPrice: 1500, statedTotal: 180000, dueDate: '2026-12-17', note: '' },
        { docNo: 'DR-1217-A02', partner: '第1工場・溶接班', item: '品番W-104 溶接工程', qty: 45, unitPrice: 2200, statedTotal: 109000, dueDate: '2026-12-17', note: '出来高換算99,000と不一致' },
        { docNo: 'DR-1217-A01', partner: '第1工場・プレス班', item: '品番P-201 成形工程', qty: 120, unitPrice: 1500, statedTotal: 180000, dueDate: '2026-12-17', note: '同一班・同日報の重複登録' },
        { docNo: 'DR-1217-B03', partner: '第2工場・検査班', item: '品番K-305 出荷検査', qty: 300, unitPrice: 400, statedTotal: 120000, dueDate: '2026-12-17', note: '' },
        { docNo: 'DR-1217-B04', partner: '第2工場・梱包班', item: '品番K-305 梱包出荷', qty: 300, unitPrice: 250, statedTotal: 75000, dueDate: '', note: '作業日コード欠損' },
        { docNo: 'DR-1217-C05', partner: '外注・塗装工程', item: '品番T-09 焼付塗装', qty: 80, unitPrice: 1800, statedTotal: 144000, dueDate: '2026-12-11', note: '予定完了日超過（遅延）' }
      ]
    }
  };

  var DOC_COUNTS = { d50: 50, d200: 200, d500: 500, d1000: 1000 };
  var MIN_PER_DOC = { manual_excel: 8, double_check: 13, ocr_manual: 6 };
  var HOURLY_COST = 2500;
  var REF_TODAY = '2026-12-17';

  function auditRows(rows) {
    var seen = {};
    return rows.map(function (r) {
      var expected = r.qty * r.unitPrice;
      var flags = [];
      if (expected !== r.statedTotal) {
        flags.push('金額不一致（正: ¥' + expected.toLocaleString('ja-JP') + ' / 差額 ¥' + Math.abs(r.statedTotal - expected).toLocaleString('ja-JP') + '）');
      }
      if (seen[r.docNo]) {
        flags.push('重複伝票・二重計上アラート');
      }
      seen[r.docNo] = true;
      if (!r.dueDate) {
        flags.push('必須日付欠損');
      } else if (r.dueDate < REF_TODAY) {
        flags.push('期日超過・遅延アラート');
      }
      return {
        docNo: r.docNo,
        partner: r.partner,
        item: r.item,
        qty: r.qty,
        unitPrice: r.unitPrice,
        statedTotal: r.statedTotal,
        expectedTotal: expected,
        dueDate: r.dueDate || '（未記載）',
        status: flags.length ? 'ALERT' : 'OK',
        flags: flags
      };
    });
  }

  function toCsv(auditedRows) {
    var header = ['伝票番号', '取引先・部門', '品目・工程', '数量', '単価', '帳票記載金額', '検算金額', '期日', '監査ステータス', 'アラート内容'];
    var esc = function (v) {
      var s = String(v === null || v === undefined ? '' : v);
      return '"' + s.replace(/"/g, '""') + '"';
    };
    var lines = [header.map(esc).join(',')];
    auditedRows.forEach(function (r) {
      lines.push([
        r.docNo, r.partner, r.item, r.qty, r.unitPrice, r.statedTotal, r.expectedTotal, r.dueDate,
        r.status, r.flags.join(' / ')
      ].map(esc).join(','));
    });
    return lines.join('\r\n');
  }

  function evaluate(input) {
    var docType = SAMPLE_DOCS[input.docType] ? input.docType : 'purchase_order';
    var vendorFormats = ['f1_3', 'f4_10', 'f11_plus'].indexOf(input.vendorFormats) !== -1 ? input.vendorFormats : 'f4_10';
    var monthlyDocs = DOC_COUNTS[input.monthlyDocs] ? input.monthlyDocs : 'd200';
    var currentWorkflow = MIN_PER_DOC[input.currentWorkflow] ? input.currentWorkflow : 'manual_excel';

    var sample = SAMPLE_DOCS[docType];
    var audited = auditRows(sample.rows);
    var alertCount = audited.filter(function (r) { return r.status === 'ALERT'; }).length;
    var okCount = audited.length - alertCount;
    var csvText = toCsv(audited);

    var count = DOC_COUNTS[monthlyDocs];
    var mins = MIN_PER_DOC[currentWorkflow];
    // 80%自動削減モデル（入力・検算・CSV整形・異常抽出）
    var monthlySavedHours = Math.round(((count * mins) / 60) * 0.80 * 10) / 10;
    var annualSavedHours = Math.round(monthlySavedHours * 12);
    var annualSavedCost = annualSavedHours * HOURLY_COST;

    var recTier = 'take';
    var recPlanName = '【竹・本命推奨】複数取引先PDF/日報 非同期AI自動突合＆集計バッチ';
    var recPrice = '初期 ¥200,000 ＋ 月額保守 ¥80,000';
    var initialCost = 200000;
    if (vendorFormats === 'f1_3' && count <= 200) {
      recTier = 'ume';
      recPlanName = '【梅・トライアル推奨】ローカルCSV自動整形＆異常値HTMLレポート（買い切り）';
      recPrice = '¥100,000（買い切り・完全オフライン・月額 ¥0）';
      initialCost = 100000;
    } else if (vendorFormats === 'f11_plus' || count >= 1000) {
      recTier = 'matsu';
      recPlanName = '【松・全社自動化推奨】基幹/会計ソフト自動連携＆経営ダッシュボード一式';
      recPrice = '初期 ¥300,000 ＋ 月額保守 ¥150,000';
      initialCost = 300000;
    }

    var paybackMonths = Math.max(1, Math.round((initialCost / Math.max(1, annualSavedCost / 12)) * 10) / 10);

    return {
      docType: docType,
      docTypeName: sample.name,
      csvFilename: sample.csvFilename,
      auditedRows: audited,
      totalRows: audited.length,
      alertCount: alertCount,
      okCount: okCount,
      csvText: csvText,
      monthlyDocs: count,
      monthlySavedHours: monthlySavedHours,
      annualSavedHours: annualSavedHours,
      annualSavedCost: annualSavedCost,
      paybackMonths: paybackMonths,
      recTier: recTier,
      recPlanName: recPlanName,
      recPrice: recPrice
    };
  }

  return {
    evaluate: evaluate,
    auditRows: auditRows,
    toCsv: toCsv,
    SAMPLE_DOCS: SAMPLE_DOCS
  };
});
