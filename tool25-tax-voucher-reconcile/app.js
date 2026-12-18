(function () {
  'use strict';

  var Calc = window.TaxVoucherCalc;
  if (!Calc) return;

  var DEFAULT_CONFIG = {
    appId: 'tool25-tax-voucher-reconcile',
    toolId: 'tax_voucher_reconcile_30s_demo',
    modeConfig: {
      demoQueryParam: 'mode',
      demoQueryValue: 'demo',
      hideExternalCtaInDemoMode: true,
      demoFallbackNotice: {
        badge: '商談デモモード表示中（税理士事務所・会計事務所パイロット導入サンプル）',
        headline: '貴事務所の顧問先フォーマット対応 AI証憑突合＆仕訳チェック導入相談（デモ枠）',
        body: '※デモモード：本番導入時は、有料API契約（AI学習不使用・処理後即時自動削除）またはローカル完結構成で、MFクラウド・freee・弥生等の仕訳CSVと顧問先PDF証憑の自動突合・補正仕訳CSV出力まで実装します。',
        ctaLabel: 'テストデータ1顧問先分での無料パイロット検証を相談する（デモボタン）',
        ctaDisabled: true
      }
    },
    cta: {
      prBadge: '【PR・税理士事務所向け 証憑突合＆CSV自動整形B2Bパッケージ】',
      prNotice: '月次監査・確定申告期の目視チェック工数を圧縮する「帳票→CSV自動整形＆AI証憑突合」のパイロット導入・個別構築をご案内しています。',
      primaryUrl: 'https://coconala.com/services/4593220',
      primaryLabel: '【B2B導入】帳票→CSV自動整形＆証憑突合の相談・見積を見る →',
      primarySub: '※ココナラ法人向け公式窓口（非対面テキスト完結）。初回は匿名化サンプル1顧問先分での動作検証から相談可能です。',
      secondaryUrl: 'https://coconala.com/users/4188561#services',
      secondaryLabel: 'パイロット導入・事務所カスタム相談窓口（全メニュー一覧）を見る →'
    },
    plans: [
      { id: 'ume', badge: '梅｜最小検証・買い切り', name: '初期導入セットアップパック', price: '¥49,800', cycle: '買い切り（初期カスタム含む）', desc: '主要1〜2顧問先・カスタム勘定科目マッピング・MF/freee公式仕様CSV出力の最小検証導入', recommended: false },
      { id: 'take', badge: '竹｜本命・推奨', name: '事務所スタンダード', price: '¥19,800 / 月', cycle: '月500証憑まで・スタッフ1〜3名', desc: '5種アラート自動突合・MF/freee補正仕訳CSV＆顧問先確認リスト出力・30/60/90日定着伴走', recommended: true },
      { id: 'matsu', badge: '松｜大規模事務所向け', name: '事務所プロ', price: '¥39,800 / 月', cycle: '月2,000証憑まで・無制限スタッフ', desc: '顧問先フォルダ完全分離・複数会計ソフト併用・月次フォーマット追従・優先サポート', recommended: false }
    ]
  };

  var state = {
    config: window.__EMBEDDED_CONFIG__ || DEFAULT_CONFIG,
    scenarioId: 'monthly_corp',
    software: 'mf',
    clients: 30,
    vouchersPerClient: 50,
    hourlyWage: 2500,
    isDemo: false,
    isStandalone: Boolean(window.__STANDALONE_DEMO__),
    lastResult: null,
    lastRoi: null,
    trackedResultView: false
  };

  function track(eventName, payload) {
    try {
      if (window.SimTelemetry && typeof window.SimTelemetry.track === 'function') {
        window.SimTelemetry.track(eventName, Object.assign({ tool: state.config.appId }, payload || {}));
      }
    } catch (e) {
      // telemetry failure must never break UI
    }
  }

  function showToast(msg) {
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-show');
    window.clearTimeout(showToast._timer);
    showToast._timer = window.setTimeout(function () {
      el.classList.remove('is-show');
    }, 2600);
  }

  function detectDemoMode() {
    if (state.isStandalone) return true;
    try {
      var params = new URLSearchParams(window.location.search);
      var mode = params.get('mode');
      return mode === 'demo' || mode === 'embed';
    } catch (e) {
      return false;
    }
  }

  function applyModeIsolation() {
    var demoBanner = document.getElementById('demoBanner');
    var portalBackLink = document.getElementById('portalBackLink');
    var footerLinks = document.getElementById('footerLinks');
    var ctaBadge = document.getElementById('ctaBadge');
    var ctaHeading = document.getElementById('ctaHeading');
    var ctaBody = document.getElementById('ctaBody');
    var ctaActions = document.getElementById('ctaActions');
    var ctaSubNote = document.getElementById('ctaSubNote');

    if (state.isDemo) {
      if (demoBanner) demoBanner.classList.add('is-visible');
      if (portalBackLink && portalBackLink.parentNode) {
        portalBackLink.parentNode.removeChild(portalBackLink);
      }
      if (footerLinks && footerLinks.parentNode) {
        footerLinks.parentNode.removeChild(footerLinks);
      }
      var notice = (state.config.modeConfig && state.config.modeConfig.demoFallbackNotice) || DEFAULT_CONFIG.modeConfig.demoFallbackNotice;
      if (ctaBadge) ctaBadge.textContent = notice.badge;
      if (ctaHeading) ctaHeading.textContent = notice.headline;
      if (ctaBody) ctaBody.textContent = notice.body;
      if (ctaActions) {
        ctaActions.innerHTML = '';
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn btn-disabled';
        btn.disabled = true;
        btn.textContent = notice.ctaLabel;
        ctaActions.appendChild(btn);
      }
      if (ctaSubNote) {
        ctaSubNote.textContent = '※デモモードのため外部リンク・PR導線を非表示にしています。';
      }
      var skActions = document.getElementById('starterKitActions');
      var skNote = document.getElementById('starterKitNote');
      var rbb = document.getElementById('resultBoothBridge');
      if (rbb && rbb.parentNode) {
        rbb.parentNode.removeChild(rbb);
      }
      var tierLinks = document.querySelectorAll('.sk-tier-cta');
      for (var tIdx = 0; tIdx < tierLinks.length; tIdx += 1) {
        var tEl = tierLinks[tIdx];
        var tBtn = document.createElement('button');
        tBtn.type = 'button';
        tBtn.className = 'btn btn-disabled sk-tier-cta';
        tBtn.disabled = true;
        tBtn.textContent = '製品版プラン詳細（デモ表示）';
        if (tEl.parentNode) tEl.parentNode.replaceChild(tBtn, tEl);
      }
      if (skActions) {
        skActions.innerHTML = '';
        var skBtn = document.createElement('button');
        skBtn.type = 'button';
        skBtn.className = 'btn btn-disabled';
        skBtn.disabled = true;
        skBtn.textContent = 'GAS/Pythonスターターキット導入相談（デモ表示）';
        skActions.appendChild(skBtn);
      }
      if (skNote) {
        skNote.textContent = '※デモモードのため外部相談窓口リンクを非表示にしています。通常版ではココナラ法人向け公式窓口より導入・カスタム相談が可能です。';
      }
    } else {
      var cta = state.config.cta || DEFAULT_CONFIG.cta;
      if (ctaBadge) ctaBadge.textContent = cta.prBadge;
      if (ctaBody) ctaBody.textContent = cta.prNotice;
      var pLink = document.getElementById('primaryCtaLink');
      var sLink = document.getElementById('secondaryCtaLink');
      if (pLink) {
        pLink.href = cta.primaryUrl;
        pLink.textContent = cta.primaryLabel;
      }
      if (sLink) {
        sLink.href = cta.secondaryUrl;
        sLink.textContent = cta.secondaryLabel;
      }
      if (ctaSubNote) ctaSubNote.textContent = cta.primarySub;
    }
  }

  function escapeHtml(str) {
    return String(str === null || str === undefined ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderHoursSvg(roi) {
    var maxVal = Math.max(roi.manualHoursMonthly, 10);
    var manualW = Math.round((roi.manualHoursMonthly / maxVal) * 210);
    var aiW = Math.max(12, Math.round((roi.aiHoursMonthly / maxVal) * 210));
    var svg = ''
      + '<svg viewBox="0 0 360 120" role="img" aria-label="月間突合工数の比較グラフ">'
      + '  <rect x="0" y="0" width="360" height="120" fill="#ffffff" rx="8" />'
      + '  <text x="12" y="28" font-size="12" font-weight="700" fill="#334155">手作業突合</text>'
      + '  <rect x="92" y="14" width="' + manualW + '" height="22" rx="4" fill="#94a3b8" />'
      + '  <text x="' + (98 + manualW) + '" y="30" font-size="12" font-weight="800" fill="#0f172a">' + roi.manualHoursMonthly + 'h</text>'
      + '  <text x="12" y="68" font-size="12" font-weight="700" fill="#0f4c81">AI補助突合</text>'
      + '  <rect x="92" y="54" width="' + aiW + '" height="22" rx="4" fill="#0d9488" />'
      + '  <text x="' + (98 + aiW) + '" y="70" font-size="12" font-weight="800" fill="#0f766e">' + roi.aiHoursMonthly + 'h</text>'
      + '  <text x="12" y="105" font-size="12" font-weight="800" fill="#0f4c81">月間削減目安：約 ' + roi.savedHoursMonthly + ' 時間（約79%圧縮）</text>'
      + '</svg>';
    var wrap = document.getElementById('hoursChartWrap');
    if (wrap) wrap.innerHTML = svg;
  }

  function renderAlertsSvg(counts) {
    var items = [
      { label: '金額不一致', val: counts.AMOUNT_MISMATCH, color: '#dc2626' },
      { label: '日付ズレ', val: counts.DATE_SHIFT, color: '#d97706' },
      { label: '税区分誤り', val: counts.TAX_CLASS_ERROR, color: '#ea580c' },
      { label: 'T番号不備', val: counts.INVOICE_NUMBER_INVALID, color: '#7c3aed' },
      { label: '二重計上疑い', val: counts.DUPLICATE_SUSPECT, color: '#991b1b' }
    ];
    var maxVal = 1;
    var i;
    for (i = 0; i < items.length; i++) {
      if (items[i].val > maxVal) maxVal = items[i].val;
    }
    var bars = '';
    for (i = 0; i < items.length; i++) {
      var y = 14 + i * 24;
      var w = items[i].val > 0 ? Math.max(24, Math.round((items[i].val / maxVal) * 180)) : 6;
      bars += ''
        + '<text x="10" y="' + (y + 13) + '" font-size="11.5" font-weight="700" fill="#334155">' + items[i].label + '</text>'
        + '<rect x="104" y="' + y + '" width="' + w + '" height="16" rx="4" fill="' + items[i].color + '" />'
        + '<text x="' + (110 + w) + '" y="' + (y + 13) + '" font-size="11.5" font-weight="800" fill="#0f172a">' + items[i].val + '件</text>';
    }
    var svg = ''
      + '<svg viewBox="0 0 360 140" role="img" aria-label="検知した5種アラート内訳グラフ">'
      + '  <rect x="0" y="0" width="360" height="140" fill="#ffffff" rx="8" />'
      + bars
      + '</svg>';
    var wrap = document.getElementById('alertsChartWrap');
    if (wrap) wrap.innerHTML = svg;
  }

  function renderPlans(recommendedPlanId) {
    var plans = state.config.plans || DEFAULT_CONFIG.plans;
    var grid = document.getElementById('planGrid');
    if (!grid) return;
    var html = '';
    for (var i = 0; i < plans.length; i++) {
      var p = plans[i];
      var isRec = p.id === recommendedPlanId;
      html += ''
        + '<article class="plan-card' + (isRec ? ' is-recommended' : '') + '">'
        + '  <div class="plan-badge">' + escapeHtml(p.badge) + (isRec ? ' ★貴事務所規模に最適' : '') + '</div>'
        + '  <div class="plan-name">' + escapeHtml(p.name) + '</div>'
        + '  <div class="plan-price">' + escapeHtml(p.price) + '</div>'
        + '  <div class="plan-cycle">' + escapeHtml(p.cycle) + '</div>'
        + '  <p class="plan-desc">' + escapeHtml(p.desc) + '</p>'
        + '</article>';
    }
    grid.innerHTML = html;
  }

  function renderReconciliation() {
    var scenario = Calc.SCENARIOS[state.scenarioId] || Calc.SCENARIOS.monthly_corp;
    var result = Calc.reconcileRecords(scenario.vouchers, scenario.entries, { software: state.software });
    state.lastResult = result;

    document.getElementById('kpiTotalEntries').textContent = result.counts.totalEntries + '件';
    document.getElementById('kpiTotalVouchers').textContent = '証憑 ' + result.counts.totalVouchers + ' 件';
    document.getElementById('kpiAlertRows').textContent = result.counts.alertRows + '件';
    document.getElementById('kpiCorrectionYen').textContent = '¥' + result.totalCorrectionYen.toLocaleString('ja-JP');
    document.getElementById('kpiMatched').textContent = result.counts.matched + '件';
    document.getElementById('kpiMatchRate').textContent = '一致率 ' + result.matchRate + '%';

    var chipDefs = [
      { key: 'AMOUNT_MISMATCH', cls: 'sev-high', label: '① 金額不一致' },
      { key: 'DATE_SHIFT', cls: 'sev-medium', label: '② 日付ズレ' },
      { key: 'TAX_CLASS_ERROR', cls: 'sev-high', label: '③ 税区分誤り' },
      { key: 'INVOICE_NUMBER_INVALID', cls: 'sev-high', label: '④ T番号不備' },
      { key: 'DUPLICATE_SUSPECT', cls: 'sev-critical', label: '⑤ 二重計上疑い' }
    ];
    var chipsHtml = '';
    for (var c = 0; c < chipDefs.length; c++) {
      var def = chipDefs[c];
      chipsHtml += '<span class="chip ' + def.cls + '">' + def.label + '：' + result.counts[def.key] + '件</span>';
    }
    document.getElementById('alertChips').innerHTML = chipsHtml;

    var tbody = document.getElementById('reconcileTableBody');
    var rowsHtml = '';
    for (var i = 0; i < result.rows.length; i++) {
      var r = result.rows[i];
      var trClass = r.excludeFromImport ? 'row-dup' : (r.alerts.length > 0 ? 'row-alert' : '');
      var tagsHtml = '';
      if (r.alerts.length === 0) {
        tagsHtml = '<span class="status-tag sev-ok">正常一致</span>';
      } else {
        for (var a = 0; a < r.alerts.length; a++) {
          var meta = Calc.ALERT_META[r.alerts[a]];
          tagsHtml += '<span class="status-tag ' + meta.badgeClass + '">' + escapeHtml(meta.shortLabel) + '</span>';
        }
      }

      var dateHtml = r.entryDate !== r.corrected.date
        ? '<span class="diff-old">' + escapeHtml(r.entryDate) + '</span><span class="diff-new">' + escapeHtml(r.corrected.date) + '</span>'
        : escapeHtml(r.entryDate);

      var amtHtml = r.entryAmount !== r.corrected.amount
        ? '<span class="diff-old">¥' + r.entryAmount.toLocaleString('ja-JP') + '</span><span class="diff-new">¥' + r.corrected.amount.toLocaleString('ja-JP') + '</span>'
        : '¥' + r.entryAmount.toLocaleString('ja-JP');

      var taxHtml = r.entryTaxClass !== r.corrected.taxClass
        ? '<span class="diff-old">' + escapeHtml(r.entryTaxClass) + '</span><span class="diff-new">' + escapeHtml(r.corrected.taxClass) + '</span>'
        : escapeHtml(r.corrected.taxClass);

      var invText = r.invoiceNo ? escapeHtml(r.invoiceNo) : '<span style="color:#b91c1c;font-weight:700;">未記載</span>';

      rowsHtml += ''
        + '<tr class="' + trClass + '">'
        + '  <td><strong>' + escapeHtml(r.entryId) + '</strong><br><span style="color:#64748b;">' + escapeHtml(r.voucherId) + ' (' + escapeHtml(r.sourceType) + ')</span></td>'
        + '  <td><strong>' + escapeHtml(r.vendor) + '</strong><br><span style="color:#475569;">' + escapeHtml(r.account) + '</span></td>'
        + '  <td>' + tagsHtml + '</td>'
        + '  <td>' + dateHtml + '</td>'
        + '  <td>' + amtHtml + '</td>'
        + '  <td>' + taxHtml + '<br><span style="font-size:11px;color:#475569;">' + invText + '</span></td>'
        + '  <td>' + escapeHtml(r.noteText) + '</td>'
        + '</tr>';
    }
    tbody.innerHTML = rowsHtml;

    var swLabel = state.software === 'freee' ? 'freee会計インポート用CSV（固定メモタグ: 証憑自動突合）' : 'マネーフォワード クラウド会計 仕訳インポート用CSV';
    document.getElementById('csvPreviewTitle').textContent = '生成された取込用CSVプレビュー：' + swLabel;
    var csvText = Calc.buildImportCsv(result).replace(/^\uFEFF/, '');
    document.getElementById('csvPreview').textContent = csvText;

    renderAlertsSvg(result.counts);

    if (!state.trackedResultView) {
      state.trackedResultView = true;
      track('sim_result_view', { scenario: state.scenarioId, software: state.software, alertRows: result.counts.alertRows });
    }
  }

  function renderRoi() {
    var roi = Calc.calculateRoi({
      clients: state.clients,
      vouchersPerClient: state.vouchersPerClient,
      hourlyWage: state.hourlyWage,
      software: state.software
    });
    state.lastRoi = roi;

    document.getElementById('roiSavedHours').textContent = roi.savedHoursMonthly + '時間/月';
    document.getElementById('roiYearlyHours').textContent = '年間約 ' + roi.savedHoursYearly.toLocaleString('ja-JP') + ' 時間';
    document.getElementById('roiSavedYen').textContent = '¥' + roi.savedYenMonthly.toLocaleString('ja-JP');
    document.getElementById('roiYearlyYen').textContent = '年間目安 ¥' + roi.savedYenYearly.toLocaleString('ja-JP');
    document.getElementById('roiTotalVouchers').textContent = roi.totalMonthlyVouchers.toLocaleString('ja-JP') + '枚/月';
    document.getElementById('roiRecPlan').textContent = '推奨：' + roi.recommendedPlanName;
    document.getElementById('roiPayback').textContent = '約 ' + roi.paybackMonths + ' か月';

    renderHoursSvg(roi);
    renderPlans(roi.recommendedPlanId);
  }

  function triggerDownload(filename, content) {
    var blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 500);
  }

  function setSoftware(sw) {
    state.software = sw === 'freee' ? 'freee' : 'mf';
    var btns = document.querySelectorAll('.seg-btn[data-software]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].setAttribute('aria-pressed', btns[i].getAttribute('data-software') === state.software ? 'true' : 'false');
    }
    var dlBtn = document.getElementById('downloadImportBtn');
    if (dlBtn) {
      dlBtn.textContent = state.software === 'freee'
        ? '⬇ 修正済みfreee取込用CSVをDL'
        : '⬇ 修正済みMFクラウド取込用CSVをDL';
    }
    renderReconciliation();
    renderRoi();
  }

  function bindEvents() {
    var scenarioSel = document.getElementById('scenarioSelect');
    if (scenarioSel) {
      scenarioSel.addEventListener('change', function () {
        state.scenarioId = scenarioSel.value;
        var sc = Calc.SCENARIOS[state.scenarioId];
        if (sc && sc.defaultSoftware) {
          setSoftware(sc.defaultSoftware);
        } else {
          renderReconciliation();
        }
        showToast('シナリオを切替＆自動突合を更新しました');
      });
    }

    var swBtns = document.querySelectorAll('.seg-btn[data-software]');
    for (var i = 0; i < swBtns.length; i++) {
      swBtns[i].addEventListener('click', function (ev) {
        setSoftware(ev.currentTarget.getAttribute('data-software'));
        showToast((state.software === 'freee' ? 'freee' : 'MFクラウド') + '形式へ切替えました');
      });
    }

    var runBtn = document.getElementById('runReconcileBtn');
    if (runBtn) {
      runBtn.addEventListener('click', function () {
        renderReconciliation();
        var sec = document.getElementById('resultSection');
        if (sec && typeof sec.scrollIntoView === 'function') {
          sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        showToast('1クリック自動突合が完了しました（5種アラート抽出済）');
        track('sim_reconcile_run', { scenario: state.scenarioId, software: state.software });
      });
    }

    var dlImportBtn = document.getElementById('downloadImportBtn');
    if (dlImportBtn) {
      dlImportBtn.addEventListener('click', function () {
        if (!state.lastResult) renderReconciliation();
        var csv = Calc.buildImportCsv(state.lastResult);
        var fname = 'corrected_' + state.software + '_' + state.scenarioId + '.csv';
        triggerDownload(fname, csv);
        showToast('修正済みインポートCSV（' + fname + '）をダウンロードしました');
        track('sim_csv_download', { type: 'import', software: state.software });
      });
    }

    var dlAuditBtn = document.getElementById('downloadAuditBtn');
    if (dlAuditBtn) {
      dlAuditBtn.addEventListener('click', function () {
        if (!state.lastResult) renderReconciliation();
        var csv = Calc.buildAuditListCsv(state.lastResult);
        var fname = 'audit_alert_list_' + state.scenarioId + '.csv';
        triggerDownload(fname, csv);
        showToast('不一致・要確認リストCSV（' + fname + '）をダウンロードしました');
        track('sim_csv_download', { type: 'audit_list', software: state.software });
      });
    }

    var clientsSel = document.getElementById('clientsSelect');
    var vouchersSel = document.getElementById('vouchersSelect');
    var wageSel = document.getElementById('wageSelect');
    function onRoiChange() {
      state.clients = Number(clientsSel.value) || 30;
      state.vouchersPerClient = Number(vouchersSel.value) || 50;
      state.hourlyWage = Number(wageSel.value) || 2500;
      renderRoi();
    }
    if (clientsSel) clientsSel.addEventListener('change', onRoiChange);
    if (vouchersSel) vouchersSel.addEventListener('change', onRoiChange);
    if (wageSel) wageSel.addEventListener('change', onRoiChange);

    var pLink = document.getElementById('primaryCtaLink');
    if (pLink) {
      pLink.addEventListener('click', function () {
        track('sim_cta_click', { position: 'primary', target: 'coconala_4593220' });
      });
    }
    var sLink = document.getElementById('secondaryCtaLink');
    if (sLink) {
      sLink.addEventListener('click', function () {
        track('sim_cta_click', { position: 'secondary', target: 'coconala_profile' });
      });
    }
    var skBooth = document.getElementById('starterKitBoothLink');
    if (skBooth) {
      skBooth.addEventListener('click', function () {
        track('sim_cta_click', { position: 'starter_kit_booth', target: 'booth_9429783' });
      });
    }
    var rbbLink = document.getElementById('resultBridgeBoothLink');
    if (rbbLink) {
      rbbLink.addEventListener('click', function () {
        track('sim_cta_click', { position: 'result_bridge_booth', target: 'booth_9429783' });
      });
    }
    var rbbYt = document.getElementById('resultBridgeYoutubeLink');
    if (rbbYt) {
      rbbYt.addEventListener('click', function () {
        track('sim_cta_click', { position: 'result_bridge_youtube', target: 'youtube_byLhZKUpmtU' });
      });
    }
    var skYt = document.getElementById('starterKitYoutubeLink');
    if (skYt) {
      skYt.addEventListener('click', function () {
        track('sim_cta_click', { position: 'starter_kit_youtube', target: 'youtube_byLhZKUpmtU' });
      });
    }
    var tierCtas = document.querySelectorAll('a.sk-tier-cta');
    for (var ti = 0; ti < tierCtas.length; ti += 1) {
      (function (el) {
        el.addEventListener('click', function () {
          track('sim_cta_click', { position: 'starter_kit_tier_' + (el.getAttribute('data-booth-tier') || 'unknown'), target: 'booth_9429783' });
        });
      })(tierCtas[ti]);
    }
    var skPrimary = document.getElementById('starterKitPrimaryLink');
    if (skPrimary) {
      skPrimary.addEventListener('click', function () {
        track('sim_cta_click', { position: 'starter_kit_primary', target: 'coconala_4593220' });
      });
    }
    var skSecondary = document.getElementById('starterKitSecondaryLink');
    if (skSecondary) {
      skSecondary.addEventListener('click', function () {
        track('sim_cta_click', { position: 'starter_kit_secondary', target: 'coconala_profile' });
      });
    }
  }

  function init() {
    state.isDemo = detectDemoMode();
    applyModeIsolation();
    bindEvents();
    setSoftware('mf');
    track('sim_tool_open', { isDemo: state.isDemo });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
