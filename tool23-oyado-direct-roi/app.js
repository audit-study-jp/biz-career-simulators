(function () {
  'use strict';

  var params = new URLSearchParams(window.location.search);
  var isDemo = params.get('mode') === 'demo' || window.__FORCE_STANDALONE_DEMO__ === true;
  var refParam = (params.get('ref') || '').trim();

  function el(id) { return document.getElementById(id); }
  function fmtYen(n) { return '¥' + Math.round(n).toLocaleString('ja-JP'); }
  function fmtMan(n) { return (Math.round(n / 10000)).toLocaleString('ja-JP') + '万円'; }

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

  function readInput() {
    return {
      rooms: Number(el('inp-rooms').value) || 10,
      adr: Number(el('inp-adr').value) || 65000,
      occupancy: Number(el('inp-occ').value) || 65,
      otaRatio: Number(el('inp-ota-ratio').value) || 80,
      otaFeeRate: Number(el('inp-ota-fee').value) || 12,
      directShiftPt: Number(el('inp-shift').value) || 20,
      inboundLift: Number(el('inp-inbound').value) || 0
    };
  }

  function buildFeeCompareSvg(res) {
    var maxV = Math.max(res.currentOtaFee, res.totalAnnualProfitLift, 100000);
    var curW = Math.round((res.currentOtaFee / maxV) * 320);
    var aftW = Math.round((res.afterOtaFee / maxV) * 320);
    var liftW = Math.round((res.totalAnnualProfitLift / maxV) * 320);
    return (
      '<svg viewBox="0 0 560 176" role="img" aria-label="年間OTA手数料流出と利益増インパクト比較">' +
      '<rect x="0" y="0" width="560" height="176" rx="10" fill="#fafaf9"/>' +
      '<text x="16" y="28" font-size="13" font-weight="700" fill="#1c1917">現状OTA手数料流出</text>' +
      '<rect x="165" y="14" width="' + curW + '" height="22" rx="8" fill="#dc2626"/>' +
      '<text x="544" y="30" font-size="13" font-weight="800" fill="#b91c1c" text-anchor="end">' + fmtMan(res.currentOtaFee) + '/年</text>' +
      '<text x="16" y="72" font-size="13" font-weight="700" fill="#1c1917">直予約シフト後OTA費</text>' +
      '<rect x="165" y="58" width="' + aftW + '" height="22" rx="8" fill="#94a3b8"/>' +
      '<text x="544" y="74" font-size="13" font-weight="800" fill="#475569" text-anchor="end">' + fmtMan(res.afterOtaFee) + '/年</text>' +
      '<text x="16" y="116" font-size="13" font-weight="700" fill="#0f766e">年間手取り利益増</text>' +
      '<rect x="165" y="102" width="' + liftW + '" height="22" rx="8" fill="#0f766e"/>' +
      '<text x="544" y="118" font-size="13" font-weight="800" fill="#0f766e" text-anchor="end">+' + fmtMan(res.totalAnnualProfitLift) + '/年</text>' +
      '<text x="16" y="156" font-size="12" fill="#57534e">内訳：OTA手数料削減 +' + fmtMan(res.savedOtaFee) + ' ＋ インバウンド/AI接客限界利益 +' + fmtMan(res.inboundExtraProfit) + '（限界利益率65%モデル）</text>' +
      '</svg>'
    );
  }

  function buildScenarioSvg(res) {
    var maxL = Math.max.apply(null, res.scenarios.map(function (s) { return s.totalLift; }).concat([100000]));
    var labels = ['保守（直予約+10pt）', '標準（直予約+20pt）', '積極（直予約+30pt）'];
    var colors = ['#0284c7', '#0f766e', '#b45309'];
    var parts = ['<svg viewBox="0 0 560 148" role="img" aria-label="直予約シフト3シナリオ年間手取り増比較"><rect x="0" y="0" width="560" height="148" rx="10" fill="#fafaf9"/>'];
    res.scenarios.forEach(function (s, idx) {
      var y = 20 + idx * 42;
      var w = Math.round((s.totalLift / maxL) * 320);
      parts.push('<text x="16" y="' + (y + 16) + '" font-size="13" font-weight="700" fill="#1c1917">' + labels[idx] + '</text>');
      parts.push('<rect x="170" y="' + y + '" width="' + w + '" height="22" rx="8" fill="' + colors[idx] + '"/>');
      parts.push('<text x="544" y="' + (y + 16) + '" font-size="13" font-weight="800" fill="' + colors[idx] + '" text-anchor="end">+' + fmtMan(s.totalLift) + '/年</text>');
    });
    parts.push('</svg>');
    return parts.join('');
  }

  function renderResult(cfg, isAutoDemo) {
    var input = readInput();
    var res = window.OyadoDirectRoiCalc.evaluate(input);

    el('result-panel').classList.remove('hidden');
    el('res-summary-badge').textContent = res.rooms + '室 × ADR ' + fmtYen(res.adr) + ' × 稼働' + res.occupancy + '%（RevPAR ' + fmtYen(res.revpar) + '）';

    el('kpi-profit').textContent = '+' + fmtMan(res.totalAnnualProfitLift) + '/年';
    el('kpi-profit-sub').textContent = '月間 +' + fmtMan(res.monthlyProfitLift) + ' の手取り増目安';
    el('kpi-ota-fee').textContent = fmtMan(res.currentOtaFee) + '/年';
    el('kpi-ota-fee-sub').textContent = 'うち ' + fmtMan(res.savedOtaFee) + ' を直予約化で削減';
    el('kpi-payback').textContent = '約 ' + res.paybackMonths + ' ヶ月';
    el('kpi-payback-sub').textContent = '推奨DXプラン初期投資回収目安';

    el('svg-fee-compare').innerHTML = buildFeeCompareSvg(res);
    el('svg-scenarios').innerHTML = buildScenarioSvg(res);
    el('res-plan-name').textContent = res.recPlanName;
    el('res-plan-price').textContent = res.recPrice;

    var actUl = el('res-actions');
    actUl.innerHTML = '';
    res.actions.forEach(function (a) {
      var li = document.createElement('li');
      li.textContent = a;
      actUl.appendChild(li);
    });

    var effRef = refParam || cfg.defaultRef || 'tool23-direct';
    var ctaContainer = el('cta-area');
    ctaContainer.innerHTML = '';

    if (isDemo) {
      var demoDiv = document.createElement('div');
      demoDiv.className = 'demo-box';
      var sanitizedCfg = {
        appId: cfg.appId,
        version: cfg.version,
        mode: 'demo (external links isolated)',
        inputs: input,
        annualProfitLiftYen: res.totalAnnualProfitLift,
        recommendedTier: res.recTier
      };
      demoDiv.innerHTML =
        '<span class="badge badge-demo">' + cfg.modeConfig.demoFallbackNotice.badge + '</span>' +
        '<h3 style="margin:8px 0 6px;font-size:17px;">' + cfg.modeConfig.demoFallbackNotice.headline + '</h3>' +
        '<p style="margin:0 0 10px;font-size:14px;">' + cfg.modeConfig.demoFallbackNotice.body + '</p>' +
        '<button type="button" class="btn btn-secondary" disabled style="width:100%;opacity:0.85;">' + cfg.modeConfig.demoFallbackNotice.ctaLabel + '</button>' +
        '<details style="margin-top:10px;"><summary style="font-size:13px;font-weight:700;cursor:pointer;">config.json プレビュー（施設DX商談カスタマイズ用・サニタイズ済）</summary>' +
        '<pre class="config-pre">' + JSON.stringify(sanitizedCfg, null, 2) + '</pre></details>';
      ctaContainer.appendChild(demoDiv);
    } else {
      var targetUrl = appendRef(cfg.cta.fallbackUrl, effRef);
      ctaContainer.innerHTML =
        '<div class="cta-card" id="cta-target">' +
        '<span class="pr-tag">' + cfg.cta.prBadge + '</span>' +
        '<h3 style="margin:4px 0 6px;font-size:18px;">OTA手数料流出を抑え、専門メディア送客＆多言語AI接客で直予約利益を最大化</h3>' +
        '<p style="margin:0 0 12px;font-size:14px;color:#44403c;">' + cfg.cta.prNotice + '</p>' +
        '<a class="btn btn-primary" id="main-cta-link" href="' + targetUrl + '" target="_blank" rel="noopener noreferrer">' + cfg.cta.primaryLabel + '</a>' +
        '<p style="margin:8px 0 0;font-size:12px;color:#57534e;">' + cfg.cta.primarySub + '</p>' +
        '</div>';

      var mainCta = el('main-cta-link');
      if (mainCta) {
        mainCta.addEventListener('click', function () {
          if (window.SimTelemetry && typeof window.SimTelemetry.track === 'function') {
            window.SimTelemetry.track('sim_cta_click', { tool: cfg.appId, tier: res.recTier, profitLift: res.totalAnnualProfitLift, ref: effRef });
          }
        });
      }
    }

    var memoText = '【お宿DX・直予約利益30秒試算メモ】\n前提: ' + res.rooms + '室 / ADR ' + fmtYen(res.adr) + ' / 稼働率 ' + res.occupancy + '%（RevPAR ' + fmtYen(res.revpar) + '）/ OTA比率 ' + res.otaRatio + '% / 手数料 ' + res.otaFeeRate + '%\n現状OTA手数料流出: 年 ' + fmtMan(res.currentOtaFee) + '\n直予約+' + res.effectiveShift + 'pt＆多言語AI接客(+' + res.inboundLift + '%)による年間手取り利益増目安: +' + fmtMan(res.totalAnnualProfitLift) + '/年（月+' + fmtMan(res.monthlyProfitLift) + '）\n推奨DXプラン: ' + res.recPlanName + '（投資回収目安 約' + res.paybackMonths + 'ヶ月）';
    var shareText = 'お宿DX直予約シミュレーターで試算したら、OTA比率を' + res.effectiveShift + 'pt直予約シフトするだけで年間+' + fmtMan(res.totalAnnualProfitLift) + 'の手取り利益増インパクト！ #宿泊DX #ホテル経営 #直予約';

    el('btn-copy-memo').onclick = function () {
      if (navigator.clipboard) navigator.clipboard.writeText(memoText);
      el('copy-status').textContent = '施設オーナー説明用メモをコピーしました！';
    };
    el('btn-copy-share').onclick = function () {
      if (navigator.clipboard) navigator.clipboard.writeText(shareText);
      el('copy-status').textContent = 'Xシェア用サマリー文をコピーしました！';
    };

    if (!isAutoDemo && window.SimTelemetry && typeof window.SimTelemetry.track === 'function') {
      window.SimTelemetry.track('sim_result_view', { tool: cfg.appId, rooms: res.rooms, profitLift: res.totalAnnualProfitLift, tier: res.recTier });
    }
  }

  function applyPreset(preset, cfg, scrollToRes) {
    el('inp-rooms').value = preset.rooms;
    el('inp-adr').value = preset.adr;
    el('inp-occ').value = preset.occupancy;
    el('inp-ota-ratio').value = preset.otaRatio;
    el('inp-ota-fee').value = preset.otaFeeRate;
    el('inp-shift').value = preset.directShiftPt;
    el('inp-inbound').value = preset.inboundLift;
    document.querySelectorAll('.preset-btn').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-preset') === preset.id);
    });
    renderResult(cfg, !scrollToRes);
    if (scrollToRes) {
      el('result-panel').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function boot(cfg) {
    if (isDemo) {
      document.querySelectorAll('.live-only').forEach(function (node) { node.remove(); });
      var topBadge = el('demo-top-badge');
      if (topBadge) topBadge.classList.remove('hidden');
    }

    var pWrap = el('preset-grid');
    pWrap.innerHTML = '';
    cfg.presets.forEach(function (p) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'preset-btn';
      btn.setAttribute('data-preset', p.id);
      btn.innerHTML = '<span class="preset-label">' + p.label + '</span><span class="preset-desc">' + p.desc + '</span>';
      btn.addEventListener('click', function () { applyPreset(p, cfg, true); });
      pWrap.appendChild(btn);
    });

    el('sim-form').addEventListener('submit', function (e) {
      e.preventDefault();
      renderResult(cfg, false);
      el('result-panel').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    var faqWrap = el('faq-list');
    if (faqWrap && cfg.faqs) {
      faqWrap.innerHTML = cfg.faqs.map(function (f) {
        return '<details class="faq-item"><summary>' + f.q + '</summary><p>' + f.a + '</p></details>';
      }).join('');
    }

    applyPreset(cfg.presets[0], cfg, false);
    if (!isDemo) {
      el('result-panel').classList.add('hidden');
    }
  }

  if (window.__INLINE_TOOL23_CONFIG__) {
    boot(window.__INLINE_TOOL23_CONFIG__);
  } else {
    fetch('./config.json')
      .then(function (r) { return r.json(); })
      .then(boot)
      .catch(function (err) { console.error('config load failed', err); });
  }
})();
