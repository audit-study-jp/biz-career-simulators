(function () {
  'use strict';

  var params = new URLSearchParams(window.location.search);
  var isDemo = params.get('mode') === 'demo' || window.__FORCE_STANDALONE_DEMO__ === true;
  var refParam = (params.get('ref') || '').trim();

  var state = {
    step: 0,
    answers: {
      docType: 'purchase_order',
      vendorFormats: 'f4_10',
      monthlyDocs: 'd200',
      currentWorkflow: 'manual_excel'
    }
  };

  function el(id) { return document.getElementById(id); }
  function fmtYen(n) { return '¥' + Math.round(n).toLocaleString('ja-JP'); }

  function appendRef(baseUrl, refVal) {
    if (!baseUrl) return '';
    try {
      var u = new URL(baseUrl);
      u.searchParams.set('ref', refVal);
      return u.toString();
    } catch (e) {
      return baseUrl;
    }
  }

  function buildSavingsSvg(res) {
    var beforeH = Math.round(res.annualSavedHours / 0.80);
    var afterH = Math.max(1, beforeH - res.annualSavedHours);
    var maxH = Math.max(beforeH, 100);
    var bW = Math.round((beforeH / maxH) * 330);
    var aW = Math.round((afterH / maxH) * 330);
    return (
      '<svg viewBox="0 0 560 132" role="img" aria-label="年間帳票転記・検算工数の削減比較">' +
      '<rect x="0" y="0" width="560" height="132" rx="10" fill="#f8fafc"/>' +
      '<text x="16" y="28" font-size="14" font-weight="700" fill="#0f172a">導入前（手動入力）</text>' +
      '<rect x="165" y="14" width="' + bW + '" height="22" rx="8" fill="#94a3b8"/>' +
      '<text x="544" y="30" font-size="14" font-weight="800" fill="#475569" text-anchor="end">' + beforeH + 'h/年</text>' +
      '<text x="16" y="76" font-size="14" font-weight="700" fill="#0f172a">導入後（自動バッチ）</text>' +
      '<rect x="165" y="62" width="' + aW + '" height="22" rx="8" fill="#0f766e"/>' +
      '<text x="544" y="78" font-size="14" font-weight="800" fill="#0f766e" text-anchor="end">' + afterH + 'h/年（-' + res.annualSavedHours + 'h）</text>' +
      '<text x="16" y="114" font-size="12" fill="#475569">※入力・検算・CSV整形・異常抽出の80%削減モデル（時給¥2,500換算：年' + fmtYen(res.annualSavedCost) + '相当）</text>' +
      '</svg>'
    );
  }

  function buildPackagesSvg(res) {
    var tiers = [
      { key: 'ume', name: '梅：買い切りCSV整形', price: '¥100,000', sub: '完全オフライン', x: 16 },
      { key: 'take', name: '竹：複数帳票AI突合', price: '初期 ¥200k', sub: '+月額 ¥80k', x: 196 },
      { key: 'matsu', name: '松：基幹/会計自動連携', price: '初期 ¥300k', sub: '+月額 ¥150k', x: 376 }
    ];
    var parts = ['<svg viewBox="0 0 560 120" role="img" aria-label="松竹梅パッケージ比較"><rect x="0" y="0" width="560" height="120" rx="10" fill="#f8fafc"/>'];
    tiers.forEach(function (t) {
      var active = t.key === res.recTier;
      var fill = active ? '#f0fdfa' : '#ffffff';
      var stroke = active ? '#0f766e' : '#cbd5e1';
      var sw = active ? '3' : '1.5';
      parts.push('<rect x="' + t.x + '" y="14" width="168" height="92" rx="10" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + sw + '"/>');
      if (active) {
        parts.push('<rect x="' + (t.x + 10) + '" y="22" width="64" height="18" rx="9" fill="#0f766e"/>');
        parts.push('<text x="' + (t.x + 42) + '" y="35" font-size="11" font-weight="700" fill="#ffffff" text-anchor="middle">今回推奨</text>');
      }
      parts.push('<text x="' + (t.x + 12) + '" y="58" font-size="12" font-weight="700" fill="#0f172a">' + t.name + '</text>');
      parts.push('<text x="' + (t.x + 12) + '" y="80" font-size="16" font-weight="800" fill="#0f766e">' + t.price + '</text>');
      parts.push('<text x="' + (t.x + 12) + '" y="98" font-size="12" fill="#475569">' + t.sub + '</text>');
    });
    parts.push('</svg>');
    return parts.join('');
  }

  function renderStep(cfg) {
    var q = cfg.questions[state.step];
    var total = cfg.questions.length;
    el('progress-label').textContent = 'ステップ ' + (state.step + 1) + ' / ' + total;
    el('progress-pct').textContent = Math.round(((state.step + 1) / total) * 100) + '%';
    el('progress-fill').style.width = Math.round(((state.step + 1) / total) * 100) + '%';
    el('q-title').textContent = 'Q' + q.step + '. ' + q.title;
    el('q-help').textContent = q.help;

    var wrap = el('step-options');
    wrap.innerHTML = '';
    q.options.forEach(function (opt) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'option-btn' + (state.answers[q.id] === opt.value ? ' selected' : '');
      btn.innerHTML = '<span class="option-label">' + opt.label + '</span><span class="option-desc">' + opt.desc + '</span>';
      btn.addEventListener('click', function () {
        state.answers[q.id] = opt.value;
        if (state.step < total - 1) {
          state.step += 1;
          renderStep(cfg);
        } else {
          renderResult(cfg, false);
        }
      });
      wrap.appendChild(btn);
    });
    el('btn-prev').classList.toggle('hidden', state.step === 0);
  }

  function renderResult(cfg, isAutoDemo) {
    var res = window.DocCsvBatchCalc.evaluate(state.answers);
    el('result-panel').classList.remove('hidden');
    el('res-doc-badge').textContent = '自動監査完了｜' + res.docTypeName + '（異常検知 ' + res.alertCount + ' / ' + res.totalRows + '件）';

    var tbody = el('audit-tbody');
    tbody.innerHTML = res.auditedRows.map(function (r) {
      var cls = r.status === 'ALERT' ? 'row-alert' : '';
      var pill = r.status === 'ALERT' ? '<span class="pill-alert">要確認</span>' : '<span class="pill-ok">正常</span>';
      var msg = r.flags.length ? '<strong style="color:#b91c1c;">' + r.flags.join('<br>') + '</strong>' : '異常なし';
      return '<tr class="' + cls + '"><td>' + pill + '</td><td>' + r.docNo + '</td><td>' + r.partner + '</td><td>' + r.item + '</td><td>' + fmtYen(r.statedTotal) + '</td><td>' + msg + '</td></tr>';
    }).join('');

    el('csv-preview').textContent = res.csvText;
    el('btn-download-csv').onclick = function () {
      var bom = '\uFEFF';
      var blob = new Blob([bom + res.csvText], { type: 'text/csv;charset=utf-8;' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = res.csvFilename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      el('copy-status').textContent = 'BOM付UTF-8 CSV（' + res.csvFilename + '）をダウンロードしました！';
    };

    el('kpi-hours').textContent = res.annualSavedHours + ' 時間/年';
    el('kpi-hours-sub').textContent = '月間 約' + res.monthlySavedHours + '時間削減目安';
    el('kpi-cost').textContent = fmtYen(res.annualSavedCost);
    el('kpi-cost-sub').textContent = '年間人件費換算（参考）';
    el('kpi-payback').textContent = '約 ' + res.paybackMonths + ' ヶ月';
    el('kpi-payback-sub').textContent = '初期投資回収目安';

    el('svg-savings').innerHTML = buildSavingsSvg(res);
    el('svg-packages').innerHTML = buildPackagesSvg(res);
    el('res-plan-name').textContent = res.recPlanName;
    el('res-plan-price').textContent = res.recPrice;

    var effRef = refParam || cfg.defaultRef || 'tool22-direct';
    var ctaContainer = el('cta-area');
    ctaContainer.innerHTML = '';

    if (isDemo) {
      var demoDiv = document.createElement('div');
      demoDiv.className = 'demo-box';
      var sanitizedCfg = {
        appId: cfg.appId,
        version: cfg.version,
        mode: 'demo (external links isolated)',
        selectedPreview: state.answers,
        recommendedTier: res.recTier,
        detectedAlerts: res.alertCount
      };
      demoDiv.innerHTML =
        '<span class="badge badge-demo">' + cfg.modeConfig.demoFallbackNotice.badge + '</span>' +
        '<h3 style="margin:8px 0 6px;font-size:17px;">' + cfg.modeConfig.demoFallbackNotice.headline + '</h3>' +
        '<p style="margin:0 0 10px;font-size:14px;">' + cfg.modeConfig.demoFallbackNotice.body + '</p>' +
        '<button type="button" class="btn btn-secondary" disabled style="width:100%;opacity:0.85;">' + cfg.modeConfig.demoFallbackNotice.ctaLabel + '</button>' +
        '<details style="margin-top:10px;"><summary style="font-size:13px;font-weight:700;cursor:pointer;">config.json プレビュー（法人カスタマイズ用・サニタイズ済）</summary>' +
        '<pre class="csv-pre">' + JSON.stringify(sanitizedCfg, null, 2) + '</pre></details>';
      ctaContainer.appendChild(demoDiv);
    } else {
      var targetUrl = appendRef(cfg.cta.fallbackUrl, effRef);
      ctaContainer.innerHTML =
        '<div class="cta-card" id="cta-target">' +
        '<span class="pr-tag">' + cfg.cta.prBadge + '</span>' +
        '<h3 style="margin:4px 0 6px;font-size:18px;">機密書類を外部SaaSへ上げず、ローカル完結で基幹CSV整形＆二重請求防止</h3>' +
        '<p style="margin:0 0 12px;font-size:14px;color:#334155;">' + cfg.cta.prNotice + '</p>' +
        '<a class="btn btn-primary" id="main-cta-link" href="' + targetUrl + '" target="_blank" rel="noopener noreferrer">' + cfg.cta.primaryLabel + '</a>' +
        '<p style="margin:8px 0 0;font-size:12px;color:#475569;">' + cfg.cta.primarySub + '</p>' +
        '</div>';

      var mainCta = el('main-cta-link');
      if (mainCta) {
        mainCta.addEventListener('click', function () {
          if (window.SimTelemetry && typeof window.SimTelemetry.track === 'function') {
            window.SimTelemetry.track('sim_cta_click', { tool: cfg.appId, docType: res.docType, tier: res.recTier, ref: effRef });
          }
        });
      }
    }

    var memoText = '【帳票→基幹CSV自動整形30秒デモ 試算メモ】\n対象帳票: ' + res.docTypeName + '\n検知サンプル: ' + res.alertCount + '/' + res.totalRows + '件の異常値抽出\n年間削減工数目安: ' + res.annualSavedHours + '時間/年（人件費換算 ' + fmtYen(res.annualSavedCost) + '）\n投資回収目安: 約' + res.paybackMonths + 'ヶ月\n推奨パッケージ: ' + res.recPlanName + '（' + res.recPrice + '）';
    el('btn-copy-memo').onclick = function () {
      if (navigator.clipboard) navigator.clipboard.writeText(memoText);
      el('copy-status').textContent = '試算メモをコピーしました！';
    };

    if (!isAutoDemo && window.SimTelemetry && typeof window.SimTelemetry.track === 'function') {
      window.SimTelemetry.track('sim_result_view', { tool: cfg.appId, docType: res.docType, tier: res.recTier, annualSavedHours: res.annualSavedHours });
    }
    if (!isAutoDemo) {
      el('result-panel').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function boot(cfg) {
    if (isDemo) {
      document.querySelectorAll('.live-only').forEach(function (node) { node.remove(); });
      var topBadge = el('demo-top-badge');
      if (topBadge) topBadge.classList.remove('hidden');
    }

    var faqWrap = el('faq-list');
    if (faqWrap && cfg.faqs) {
      faqWrap.innerHTML = cfg.faqs.map(function (f) {
        return '<details class="faq-item"><summary>' + f.q + '</summary><p>' + f.a + '</p></details>';
      }).join('');
    }

    el('btn-prev').addEventListener('click', function () {
      if (state.step > 0) { state.step -= 1; renderStep(cfg); }
    });
    el('btn-retry').addEventListener('click', function () {
      state.step = 0; renderStep(cfg);
      el('quiz-card').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    renderStep(cfg);
    if (isDemo) {
      renderResult(cfg, true);
    }
  }

  if (window.__INLINE_TOOL22_CONFIG__) {
    boot(window.__INLINE_TOOL22_CONFIG__);
  } else {
    fetch('./config.json')
      .then(function (r) { return r.json(); })
      .then(boot)
      .catch(function (err) { console.error('config load failed', err); });
  }
})();
