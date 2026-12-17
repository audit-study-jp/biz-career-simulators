(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.TaxVoucherCalc = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var INVOICE_REGEX = /^T\d{13}$/;

  var ALERT_META = {
    AMOUNT_MISMATCH: {
      code: 'AMOUNT_MISMATCH',
      label: '① 金額不一致',
      severity: 'high',
      badgeClass: 'sev-high',
      shortLabel: '金額不一致'
    },
    DATE_SHIFT: {
      code: 'DATE_SHIFT',
      label: '② 日付ズレ',
      severity: 'medium',
      badgeClass: 'sev-medium',
      shortLabel: '日付ズレ'
    },
    TAX_CLASS_ERROR: {
      code: 'TAX_CLASS_ERROR',
      label: '③ 税区分誤り',
      severity: 'high',
      badgeClass: 'sev-high',
      shortLabel: '税区分誤り'
    },
    INVOICE_NUMBER_INVALID: {
      code: 'INVOICE_NUMBER_INVALID',
      label: '④ インボイスT番号不備',
      severity: 'high',
      badgeClass: 'sev-high',
      shortLabel: 'T番号不備'
    },
    DUPLICATE_SUSPECT: {
      code: 'DUPLICATE_SUSPECT',
      label: '⑤ 二重計上疑い',
      severity: 'critical',
      badgeClass: 'sev-critical',
      shortLabel: '二重計上疑い'
    },
    MATCHED: {
      code: 'MATCHED',
      label: '正常一致',
      severity: 'ok',
      badgeClass: 'sev-ok',
      shortLabel: '正常一致'
    }
  };

  var TAX_CLASS_MAP = {
    mf: {
      '10': '課税仕入 10%',
      '8': '課税仕入 (軽)8%',
      '0': '非課税仕入'
    },
    freee: {
      '10': '課対仕入10%',
      '8': '課対仕入8%（軽）',
      '0': '非課仕入'
    }
  };

  var SCENARIOS = {
    monthly_corp: {
      id: 'monthly_corp',
      name: '月次監査（中小法人・MFクラウド想定）',
      desc: '領収書・請求書・通帳明細8件と会計仕訳CSVを突合。5種すべての実務アラートを網羅検証できます。',
      defaultSoftware: 'mf',
      vouchers: [
        { id: 'V-101', sourceType: '請求書PDF', date: '2026-11-05', vendor: '株式会社クラウドワークス', account: '外注費', amount: 110000, taxRate: '10', invoiceNo: 'T8011001092483', memo: '11月分デザイン外注' },
        { id: 'V-102', sourceType: '領収書画像', date: '2026-11-08', vendor: 'セブン-イレブン 渋谷店', account: '会議費', amount: 3240, taxRate: '8', invoiceNo: 'T1010001008844', memo: '来客用飲料・軽食（軽減8%）' },
        { id: 'V-103', sourceType: '請求書PDF', date: '2026-11-12', vendor: '東京オフィスサプライ株式会社', account: '消耗品費', amount: 24800, taxRate: '10', invoiceNo: 'T5010401023456', memo: 'コピー用紙・トナー一式' },
        { id: 'V-104', sourceType: '通帳明細CSV', date: '2026-11-15', vendor: '日本郵便（収入印紙・切手）', account: '租税公課', amount: 4000, taxRate: '0', invoiceNo: '', memo: '契約書用収入印紙（非課税）' },
        { id: 'V-105', sourceType: '領収書画像', date: '2026-11-20', vendor: '居酒屋まるやま 新宿本店', account: '交際費', amount: 18500, taxRate: '10', invoiceNo: 'T12345678', memo: '取引先会食（T番号桁数不足）' },
        { id: 'V-106', sourceType: '請求書PDF', date: '2026-11-28', vendor: '株式会社デジタル広告パートナーズ', account: '広告宣伝費', amount: 55000, taxRate: '10', invoiceNo: 'T9011101056789', memo: '11月度リスティング運用費' },
        { id: 'V-107', sourceType: '領収書画像', date: '2026-11-29', vendor: 'アスクル株式会社', account: '消耗品費', amount: 8800, taxRate: '10', invoiceNo: 'T3010601032412', memo: '梱包資材（二重計上テスト）' },
        { id: 'V-108', sourceType: '通帳明細CSV', date: '2026-11-30', vendor: '株式会社NTTドコモ', account: '通信費', amount: 12100, taxRate: '10', invoiceNo: 'T7010001067912', memo: '法人携帯11月分' }
      ],
      entries: [
        { entryId: 'J-001', voucherId: 'V-101', date: '2026-11-05', vendor: '株式会社クラウドワークス', account: '外注費', amount: 110000, taxRate: '10', invoiceNo: 'T8011001092483' },
        { entryId: 'J-002', voucherId: 'V-102', date: '2026-11-08', vendor: 'セブン-イレブン 渋谷店', account: '会議費', amount: 3240, taxRate: '10', invoiceNo: 'T1010001008844' },
        { entryId: 'J-003', voucherId: 'V-103', date: '2026-11-12', vendor: '東京オフィスサプライ株式会社', account: '消耗品費', amount: 28400, taxRate: '10', invoiceNo: 'T5010401023456' },
        { entryId: 'J-004', voucherId: 'V-104', date: '2026-11-15', vendor: '日本郵便（収入印紙・切手）', account: '租税公課', amount: 4000, taxRate: '10', invoiceNo: '' },
        { entryId: 'J-005', voucherId: 'V-105', date: '2026-11-20', vendor: '居酒屋まるやま 新宿本店', account: '交際費', amount: 18500, taxRate: '10', invoiceNo: 'T12345678' },
        { entryId: 'J-006', voucherId: 'V-106', date: '2026-12-02', vendor: '株式会社デジタル広告パートナーズ', account: '広告宣伝費', amount: 55000, taxRate: '10', invoiceNo: 'T9011101056789' },
        { entryId: 'J-007', voucherId: 'V-107', date: '2026-11-29', vendor: 'アスクル株式会社', account: '消耗品費', amount: 8800, taxRate: '10', invoiceNo: 'T3010601032412' },
        { entryId: 'J-008', voucherId: 'V-107', date: '2026-11-30', vendor: 'アスクル株式会社', account: '消耗品費', amount: 8800, taxRate: '10', invoiceNo: 'T3010601032412' },
        { entryId: 'J-009', voucherId: 'V-108', date: '2026-11-30', vendor: '株式会社NTTドコモ', account: '通信費', amount: 12100, taxRate: '10', invoiceNo: 'T7010001067912' }
      ]
    },
    tax_return_sole: {
      id: 'tax_return_sole',
      name: '確定申告期（個人事業主・軽減8%混在・freee想定）',
      desc: '飲食・小売・フリーランス顧問先の確定申告チェック。軽減税率8%混在とT番号欠落・年末期ズレを一括抽出。',
      defaultSoftware: 'freee',
      vouchers: [
        { id: 'S-201', sourceType: '領収書画像', date: '2026-12-10', vendor: '業務スーパー 横浜店', account: '仕入高', amount: 16200, taxRate: '8', invoiceNo: 'T2140001038219', memo: '食材仕入（軽減8%）' },
        { id: 'S-202', sourceType: '請求書PDF', date: '2026-12-18', vendor: '個人デザイン工房 佐藤', account: '外注費', amount: 44000, taxRate: '10', invoiceNo: '', memo: 'メニュー表制作（T番号未記載）' },
        { id: 'S-203', sourceType: '領収書画像', date: '2026-12-24', vendor: 'ビックカメラ 川崎店', account: '消耗品費', amount: 39600, taxRate: '10', invoiceNo: 'T6013301014258', memo: 'レジ用タブレット備品' },
        { id: 'S-204', sourceType: '通帳明細CSV', date: '2026-12-28', vendor: '東京電力エナジーパートナー', account: '水道光熱費', amount: 22300, taxRate: '10', invoiceNo: 'T1010001166927', memo: '12月分店舗電気代' },
        { id: 'S-205', sourceType: '領収書画像', date: '2026-12-29', vendor: 'ヤマト運輸', account: '荷造運賃', amount: 5500, taxRate: '10', invoiceNo: 'T8010001092605', memo: '年末発送費（二重計上疑い）' },
        { id: 'S-206', sourceType: '請求書PDF', date: '2026-12-30', vendor: '株式会社フードデリバリー卸', account: '仕入高', amount: 48600, taxRate: '8', invoiceNo: 'T4010001045511', memo: '年末食材一括仕入（期ズレ注意）' }
      ],
      entries: [
        { entryId: 'F-001', voucherId: 'S-201', date: '2026-12-10', vendor: '業務スーパー 横浜店', account: '仕入高', amount: 16200, taxRate: '10', invoiceNo: 'T2140001038219' },
        { entryId: 'F-002', voucherId: 'S-202', date: '2026-12-18', vendor: '個人デザイン工房 佐藤', account: '外注費', amount: 44000, taxRate: '10', invoiceNo: '' },
        { entryId: 'F-003', voucherId: 'S-203', date: '2026-12-24', vendor: 'ビックカメラ 川崎店', account: '消耗品費', amount: 36900, taxRate: '10', invoiceNo: 'T6013301014258' },
        { entryId: 'F-004', voucherId: 'S-204', date: '2026-12-28', vendor: '東京電力エナジーパートナー', account: '水道光熱費', amount: 22300, taxRate: '10', invoiceNo: 'T1010001166927' },
        { entryId: 'F-005', voucherId: 'S-205', date: '2026-12-29', vendor: 'ヤマト運輸', account: '荷造運賃', amount: 5500, taxRate: '10', invoiceNo: 'T8010001092605' },
        { entryId: 'F-006', voucherId: 'S-205', date: '2026-12-29', vendor: 'ヤマト運輸', account: '荷造運賃', amount: 5500, taxRate: '10', invoiceNo: 'T8010001092605' },
        { entryId: 'F-007', voucherId: 'S-206', date: '2027-01-05', vendor: '株式会社フードデリバリー卸', account: '仕入高', amount: 48600, taxRate: '8', invoiceNo: 'T4010001045511' }
      ]
    },
    multi_client_audit: {
      id: 'multi_client_audit',
      name: '顧問先一括監査（建設・IT混在・高金額リスク）',
      desc: '高額外注費・建設資材・SaaS請求の金額転記ミスと重複支払いを優先度順に抽出する監査デモ。',
      defaultSoftware: 'mf',
      vouchers: [
        { id: 'M-301', sourceType: '請求書PDF', date: '2026-11-10', vendor: '関東資材リース株式会社', account: '外注費', amount: 385000, taxRate: '10', invoiceNo: 'T5011101099887', memo: '足場・重機リース11月分' },
        { id: 'M-302', sourceType: '通帳明細CSV', date: '2026-11-14', vendor: '東京海上日動火災保険', account: '保険料', amount: 62000, taxRate: '0', invoiceNo: '', memo: '賠償責任保険（非課税）' },
        { id: 'M-303', sourceType: '請求書PDF', date: '2026-11-18', vendor: '合同会社ローカル開発スタジオ', account: '外注費', amount: 165000, taxRate: '10', invoiceNo: 'T99999', memo: 'LP改修費（T番号形式エラー）' },
        { id: 'M-304', sourceType: '請求書PDF', date: '2026-11-25', vendor: 'AWS Japan合同会社', account: '通信費', amount: 74200, taxRate: '10', invoiceNo: 'T3010001123456', memo: 'クラウド基盤11月利用料' },
        { id: 'M-305', sourceType: '領収書画像', date: '2026-11-26', vendor: 'ENEOS 環七給油所', account: '旅費交通費', amount: 11800, taxRate: '10', invoiceNo: 'T2010001077123', memo: '社用車ガソリン代' },
        { id: 'M-306', sourceType: '請求書PDF', date: '2026-11-30', vendor: '株式会社ネクスト人材紹介', account: '採用教育費', amount: 220000, taxRate: '10', invoiceNo: 'T6010401088234', memo: '採用広告費（月跨ぎズレ）' }
      ],
      entries: [
        { entryId: 'A-001', voucherId: 'M-301', date: '2026-11-10', vendor: '関東資材リース株式会社', account: '外注費', amount: 358000, taxRate: '10', invoiceNo: 'T5011101099887' },
        { entryId: 'A-002', voucherId: 'M-302', date: '2026-11-14', vendor: '東京海上日動火災保険', account: '保険料', amount: 62000, taxRate: '10', invoiceNo: '' },
        { entryId: 'A-003', voucherId: 'M-303', date: '2026-11-18', vendor: '合同会社ローカル開発スタジオ', account: '外注費', amount: 165000, taxRate: '10', invoiceNo: 'T99999' },
        { entryId: 'A-004', voucherId: 'M-304', date: '2026-11-25', vendor: 'AWS Japan合同会社', account: '通信費', amount: 74200, taxRate: '10', invoiceNo: 'T3010001123456' },
        { entryId: 'A-005', voucherId: 'M-304', date: '2026-11-26', vendor: 'AWS Japan合同会社', account: '通信費', amount: 74200, taxRate: '10', invoiceNo: 'T3010001123456' },
        { entryId: 'A-006', voucherId: 'M-305', date: '2026-11-26', vendor: 'ENEOS 環七給油所', account: '旅費交通費', amount: 11800, taxRate: '10', invoiceNo: 'T2010001077123' },
        { entryId: 'A-007', voucherId: 'M-306', date: '2026-12-03', vendor: '株式会社ネクスト人材紹介', account: '採用教育費', amount: 220000, taxRate: '10', invoiceNo: 'T6010401088234' }
      ]
    }
  };

  function isValidInvoiceNo(invoiceNo) {
    if (typeof invoiceNo !== 'string') return false;
    return INVOICE_REGEX.test(invoiceNo.trim());
  }

  function diffDays(dateStrA, dateStrB) {
    var a = Date.parse(dateStrA + 'T00:00:00Z');
    var b = Date.parse(dateStrB + 'T00:00:00Z');
    if (isNaN(a) || isNaN(b)) return 0;
    return Math.round(Math.abs(a - b) / 86400000);
  }

  function formatTaxClass(software, taxRate) {
    var sw = software === 'freee' ? 'freee' : 'mf';
    var rateKey = String(taxRate || '10');
    return (TAX_CLASS_MAP[sw] && TAX_CLASS_MAP[sw][rateKey]) || TAX_CLASS_MAP[sw]['10'];
  }

  function reconcileRecords(vouchers, entries, options) {
    var opts = options || {};
    var software = opts.software === 'freee' ? 'freee' : 'mf';
    var voucherMap = {};
    var i;

    for (i = 0; i < vouchers.length; i++) {
      voucherMap[vouchers[i].id] = vouchers[i];
    }

    var seenVoucherCount = {};
    var seenFingerprint = {};
    var rows = [];
    var counts = {
      totalEntries: entries.length,
      totalVouchers: vouchers.length,
      matched: 0,
      alertRows: 0,
      AMOUNT_MISMATCH: 0,
      DATE_SHIFT: 0,
      TAX_CLASS_ERROR: 0,
      INVOICE_NUMBER_INVALID: 0,
      DUPLICATE_SUSPECT: 0
    };
    var totalCorrectionYen = 0;

    for (i = 0; i < entries.length; i++) {
      var entry = entries[i];
      var voucher = voucherMap[entry.voucherId] || null;
      var alerts = [];
      var notes = [];
      var isDuplicate = false;

      if (entry.voucherId) {
        seenVoucherCount[entry.voucherId] = (seenVoucherCount[entry.voucherId] || 0) + 1;
        if (seenVoucherCount[entry.voucherId] > 1) {
          isDuplicate = true;
        }
      }
      var fpKey = entry.vendor + '|' + String(entry.amount);
      if (!isDuplicate && seenFingerprint[fpKey]) {
        if (diffDays(seenFingerprint[fpKey], entry.date) <= 3) {
          isDuplicate = true;
        }
      }
      if (!seenFingerprint[fpKey]) {
        seenFingerprint[fpKey] = entry.date;
      }

      if (isDuplicate) {
        alerts.push('DUPLICATE_SUSPECT');
        counts.DUPLICATE_SUSPECT++;
        notes.push('同一証憑または近接日の同額仕訳が重複しています（重複仕訳の除外対象）。');
        totalCorrectionYen += Number(entry.amount) || 0;
      }

      if (voucher) {
        var vAmt = Number(voucher.amount) || 0;
        var eAmt = Number(entry.amount) || 0;
        if (vAmt !== eAmt) {
          alerts.push('AMOUNT_MISMATCH');
          counts.AMOUNT_MISMATCH++;
          var diff = vAmt - eAmt;
          var sign = diff > 0 ? '+' : '';
          notes.push('証憑 ¥' + vAmt.toLocaleString('ja-JP') + ' vs 仕訳 ¥' + eAmt.toLocaleString('ja-JP') + '（差額 ' + sign + '¥' + diff.toLocaleString('ja-JP') + '）→ 証憑金額へ補正。');
          totalCorrectionYen += Math.abs(diff);
        }

        if (voucher.date !== entry.date) {
          var days = diffDays(voucher.date, entry.date);
          var crossMonth = voucher.date.slice(0, 7) !== entry.date.slice(0, 7);
          alerts.push('DATE_SHIFT');
          counts.DATE_SHIFT++;
          notes.push('証憑日 ' + voucher.date + ' vs 仕訳日 ' + entry.date + '（' + days + '日ズレ' + (crossMonth ? '・月跨ぎ/期ズレ注意' : '') + '）→ 証憑日へ補正。');
        }

        if (String(voucher.taxRate) !== String(entry.taxRate)) {
          alerts.push('TAX_CLASS_ERROR');
          counts.TAX_CLASS_ERROR++;
          notes.push('税区分を「' + formatTaxClass(software, entry.taxRate) + '」から「' + formatTaxClass(software, voucher.taxRate) + '」へ自動補正。');
        }

        if (String(voucher.taxRate) !== '0') {
          var checkNo = (voucher.invoiceNo || entry.invoiceNo || '').trim();
          if (!isValidInvoiceNo(checkNo)) {
            alerts.push('INVOICE_NUMBER_INVALID');
            counts.INVOICE_NUMBER_INVALID++;
            if (!checkNo) {
              notes.push('課税仕入ですが適格請求書登録番号（T+13桁）が未記載です（経過措置80%控除・免税事業者区分を顧問先へ要確認）。');
            } else {
              notes.push('登録番号「' + checkNo + '」がT+13桁形式と一致しません（国税庁公表サイト照合＆顧問先へ原本再確認）。');
            }
          }
        }
      }

      var primaryAlert = alerts.length > 0 ? alerts[0] : 'MATCHED';
      if (alerts.length === 0) {
        counts.matched++;
        notes.push('金額・日付・税区分・T番号すべて一致。そのまま会計ソフト取込OK。');
      } else {
        counts.alertRows++;
      }

      var correctedDate = voucher ? voucher.date : entry.date;
      var correctedAmount = voucher ? Number(voucher.amount) : Number(entry.amount);
      var correctedTaxRate = voucher ? String(voucher.taxRate) : String(entry.taxRate);
      var correctedTaxClass = formatTaxClass(software, correctedTaxRate);
      var correctedInvoiceNo = voucher ? (voucher.invoiceNo || '') : (entry.invoiceNo || '');

      rows.push({
        entryId: entry.entryId,
        voucherId: entry.voucherId,
        sourceType: voucher ? voucher.sourceType : '仕訳のみ',
        vendor: voucher ? voucher.vendor : entry.vendor,
        account: voucher ? voucher.account : entry.account,
        memo: voucher ? voucher.memo : '',
        voucherDate: voucher ? voucher.date : '',
        entryDate: entry.date,
        voucherAmount: voucher ? Number(voucher.amount) : 0,
        entryAmount: Number(entry.amount),
        voucherTaxRate: voucher ? String(voucher.taxRate) : '',
        entryTaxRate: String(entry.taxRate),
        entryTaxClass: formatTaxClass(software, entry.taxRate),
        invoiceNo: correctedInvoiceNo,
        alerts: alerts,
        primaryAlert: primaryAlert,
        primaryMeta: ALERT_META[primaryAlert],
        excludeFromImport: isDuplicate,
        corrected: {
          date: correctedDate,
          vendor: voucher ? voucher.vendor : entry.vendor,
          account: voucher ? voucher.account : entry.account,
          amount: correctedAmount,
          taxRate: correctedTaxRate,
          taxClass: correctedTaxClass,
          invoiceNo: correctedInvoiceNo
        },
        noteText: notes.join(' / ')
      });
    }

    var matchRate = entries.length > 0 ? Math.round((counts.matched / entries.length) * 100) : 0;

    return {
      software: software,
      counts: counts,
      matchRate: matchRate,
      totalCorrectionYen: totalCorrectionYen,
      rows: rows
    };
  }

  function escapeCsvCell(value) {
    var s = value === null || value === undefined ? '' : String(value);
    if (s.indexOf('"') !== -1 || s.indexOf(',') !== -1 || s.indexOf('\n') !== -1 || s.indexOf('\r') !== -1) {
      return '"' + s.replace(/"/g, '""') + '"';
    }
    return s;
  }

  function buildImportCsv(result) {
    var sw = result.software === 'freee' ? 'freee' : 'mf';
    var lines = [];
    var i, row, c;

    if (sw === 'mf') {
      lines.push([
        '取引No', '取引日', '借方勘定科目', '借方補助科目', '借方税区分', '借方金額(円)',
        '貸方勘定科目', '貸方補助科目', '貸方税区分', '貸方金額(円)', '摘要', '仕訳メモ', 'タグ'
      ].map(escapeCsvCell).join(','));

      var txNo = 1;
      for (i = 0; i < result.rows.length; i++) {
        row = result.rows[i];
        if (row.excludeFromImport) continue;
        c = row.corrected;
        var statusTag = row.alerts.length > 0 ? 'AI補正済' : '突合済';
        lines.push([
          txNo++,
          c.date.replace(/-/g, '/'),
          c.account,
          '',
          c.taxClass,
          c.amount,
          '未払金',
          c.vendor,
          '対象外',
          c.amount,
          c.vendor + ' ' + (row.memo || ''),
          c.invoiceNo ? ('登録番号:' + c.invoiceNo) : '登録番号要確認',
          statusTag
        ].map(escapeCsvCell).join(','));
      }
    } else {
      lines.push([
        '収支区分', '管理番号', '発生日', '決済期日', '取引先', '勘定科目', '税区分',
        '金額', '税計算区分', '備考', 'メモタグ', '決済口座', '決済金額'
      ].map(escapeCsvCell).join(','));

      for (i = 0; i < result.rows.length; i++) {
        row = result.rows[i];
        if (row.excludeFromImport) continue;
        c = row.corrected;
        lines.push([
          '支出',
          row.voucherId || row.entryId,
          c.date,
          '',
          c.vendor,
          c.account,
          c.taxClass,
          c.amount,
          '内税',
          (row.memo || '') + (c.invoiceNo ? ' [' + c.invoiceNo + ']' : ' [T番号要確認]'),
          '証憑自動突合',
          '未決済',
          ''
        ].map(escapeCsvCell).join(','));
      }
    }

    return '\uFEFF' + lines.join('\r\n');
  }

  function buildAuditListCsv(result) {
    var lines = [];
    lines.push([
      '仕訳ID', '証憑ID', '取引先', '勘定科目', '判定ステータス', 'アラート件数',
      '証憑日', '仕訳日', '証憑金額(円)', '仕訳金額(円)', '補正後税区分', 'インボイスT番号', '確認・補正内容メモ'
    ].map(escapeCsvCell).join(','));

    for (var i = 0; i < result.rows.length; i++) {
      var r = result.rows[i];
      var statusLabels = r.alerts.length > 0
        ? r.alerts.map(function (code) { return ALERT_META[code].shortLabel; }).join('・')
        : '正常一致';
      lines.push([
        r.entryId,
        r.voucherId,
        r.vendor,
        r.account,
        statusLabels,
        r.alerts.length,
        r.voucherDate,
        r.entryDate,
        r.voucherAmount,
        r.entryAmount,
        r.corrected.taxClass,
        r.invoiceNo || '(未記載)',
        r.noteText
      ].map(escapeCsvCell).join(','));
    }

    return '\uFEFF' + lines.join('\r\n');
  }

  function calculateRoi(params) {
    var clients = Number(params.clients) || 30;
    var vouchersPerClient = Number(params.vouchersPerClient) || 50;
    var hourlyWage = Number(params.hourlyWage) || 2500;
    var software = params.software === 'freee' ? 'freee' : 'mf';

    var totalMonthlyVouchers = clients * vouchersPerClient;
    // 1証憑あたりの手作業突合・T番号確認・税区分チェック平均: 2.4分 → AI突合＋例外のみ目視確認: 0.5分（削減率約79%）
    var manualMinutesPerVoucher = 2.4;
    var aiMinutesPerVoucher = 0.5;

    var manualHoursMonthly = Math.round((totalMonthlyVouchers * manualMinutesPerVoucher) / 60 * 10) / 10;
    var aiHoursMonthly = Math.round((totalMonthlyVouchers * aiMinutesPerVoucher) / 60 * 10) / 10;
    var savedHoursMonthly = Math.max(0, Math.round((manualHoursMonthly - aiHoursMonthly) * 10) / 10);
    var savedHoursYearly = Math.round(savedHoursMonthly * 12);

    var savedYenMonthly = Math.round(savedHoursMonthly * hourlyWage);
    var savedYenYearly = savedYenMonthly * 12;

    var recommendedPlanId = 'take';
    var planMonthlyCost = 19800;
    var planName = '事務所スタンダード（竹・推奨）';
    if (totalMonthlyVouchers <= 250) {
      recommendedPlanId = 'ume';
      planMonthlyCost = 49800; // 買い切り初期パック
      planName = '初期導入セットアップパック（梅・買い切り）';
    } else if (totalMonthlyVouchers > 500) {
      recommendedPlanId = 'matsu';
      planMonthlyCost = 39800;
      planName = '事務所プロ（松・無制限スタッフ）';
    }

    var netMonthlyBenefit = recommendedPlanId === 'ume'
      ? savedYenMonthly
      : Math.max(0, savedYenMonthly - planMonthlyCost);

    var paybackMonths = savedYenMonthly > 0
      ? Math.max(0.2, Math.round((49800 / savedYenMonthly) * 10) / 10)
      : 0;

    return {
      software: software,
      clients: clients,
      vouchersPerClient: vouchersPerClient,
      hourlyWage: hourlyWage,
      totalMonthlyVouchers: totalMonthlyVouchers,
      manualHoursMonthly: manualHoursMonthly,
      aiHoursMonthly: aiHoursMonthly,
      savedHoursMonthly: savedHoursMonthly,
      savedHoursYearly: savedHoursYearly,
      savedYenMonthly: savedYenMonthly,
      savedYenYearly: savedYenYearly,
      recommendedPlanId: recommendedPlanId,
      recommendedPlanName: planName,
      planMonthlyCost: planMonthlyCost,
      netMonthlyBenefit: netMonthlyBenefit,
      paybackMonths: paybackMonths
    };
  }

  return {
    ALERT_META: ALERT_META,
    TAX_CLASS_MAP: TAX_CLASS_MAP,
    SCENARIOS: SCENARIOS,
    isValidInvoiceNo: isValidInvoiceNo,
    diffDays: diffDays,
    formatTaxClass: formatTaxClass,
    reconcileRecords: reconcileRecords,
    buildImportCsv: buildImportCsv,
    buildAuditListCsv: buildAuditListCsv,
    calculateRoi: calculateRoi
  };
});
