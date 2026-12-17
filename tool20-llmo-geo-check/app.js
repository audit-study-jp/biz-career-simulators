(function () {
  'use strict';

  var params = new URLSearchParams(window.location.search);
  var isDemo = params.get('mode') === 'demo' || window.__FORCE_STANDALONE_DEMO__ === true;
  var refParam = (params.get('ref') || '').trim();

  var state = {
    step: 0,
    answers: {
      llmsTxt: 'none',
      jsonLd: 'partial',
      robotsAi: 'default',
      faqCompare: 'some',
      citationRisk: 'partial',
      segmentLtv: 'saas_b2b'
    }
  };

  function el(id) { return document.getElementById(id); }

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

  function buildGaugeSvg(res) {
    var w = Math.round(res.totalScore * 5.2);
    var color = res.totalScore <= 40 ? '#dc2626' : res.totalScore <= 60 ? '#d97706' : res.totalScore <= 75 ? '#0284c7' : '#0f766e';
    return (
      '<svg viewBox="0 0 560 96" role="img" aria-label="LLMO/GEO総合対応度スコア">' +
      '<rect x="0" y="0" width="560" height="96" rx="10" fill="#f8fafc"/>' +
      '<text x="20" y="26" font-size="14" font-weight="700" fill="#0f172a">AI検索（LLMO/GEO）技術対応度スコア：' + res.totalScore + ' / 100点</text>' +
      '<rect x="20" y="38" width="520" height="24" rx="12" fill="#e2e8f0"/>' +
      '<rect x="20" y="38" width="' + w + '" height="24" rx="12" fill="' + color + '"/>' +
      '<text x="20" y="80" font-size="12" fill="#475569">0〜40点:松（緊急一式＋月次観測） / 41〜60点:竹（基盤一式実装） / 61〜75点:梅（健康診断） / 76点〜:ライト保守</text>' +
      '</svg>'
    );
  }

  function buildAxesSvg(res) {
    var rows = [
      { label: 'llms.txt 整備', val: res.axisLlms, color: '#0284c7' },
      { label: 'JSON-LD 構造化', val: res.axisSchema, color: '#0f766e' },
      { label: 'クローラ＆FAQ構造', val: res.axisCrawlFaq, color: '#7c3aed' },
      { label: '引用正確性・耐性', val: res.axisCiteSafety, color: '#d97706' }
    ];
    var parts = ['<svg viewBox="0 0 560 184" role="img" aria-label="4軸LLMO対応バランス"><rect x="0" y="0" width="560" height="184" rx="10" fill="#f8fafc"/>'];
    rows.forEach(function (r, idx) {
      var y = 24 + idx * 38;
      var w = Math.round(r.val * 3.2);
      parts.push('<text x="16" y="' + (y + 14) + '" font-size="14" font-weight="700" fill="#0f172a">' + r.label + '</text>');
      parts.push('<rect x="170" y="' + y + '" width="320" height="20" rx="10" fill="#e2e8f0"/>');
      parts.push('<rect x="170" y="' + y + '" width="' + w + '" height="20" rx="10" fill="' + r.color + '"/>');
      parts.push('<text x="544" y="' + (y + 15) + '" font-size="14" font-weight="800" fill="#0f172a" text-anchor="end">' + r.val + '%</text>');
    });
    parts.push('</svg>');
    return parts.join('');
  }

  function renderStep(cfg) {
    var q = cfg.questions[state.step];
    var total = cfg.questions.length;
    el('progress-label').textContent = '質問 ' + (state.step + 1) + ' / ' + total;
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
    var res = window.LlmoGeoCalc.evaluate(state.answers);
    el('result-panel').classList.remove('hidden');
    el('res-tier-badge').textContent = res.tierBadge;
    el('res-tier-name').textContent = res.tierName;
    el('res-tier-summary').textContent = res.tierSummary;
    el('res-price-guide').textContent = res.priceGuide;
    el('res-ltv-hint').textContent = res.segmentName + '：' + res.ltvHint;

    el('kpi-score').textContent = res.totalScore + ' / 100点';
    el('kpi-score-sub').textContent = res.tierBadge;
    el('kpi-risk').textContent = res.riskLevel.split('（')[0];
    el('kpi-risk-sub').textContent = res.riskLevel;

    el('svg-gauge').innerHTML = buildGaugeSvg(res);
    el('svg-axes').innerHTML = buildAxesSvg(res);

    var actUl = el('res-actions');
    actUl.innerHTML = '';
    res.actions.forEach(function (a) {
      var li = document.createElement('li');
      li.textContent = a;
      actUl.appendChild(li);
    });

    var effRef = refParam || cfg.defaultRef || 'tool20-direct';
    var ctaContainer = el('cta-area');
    ctaContainer.innerHTML = '';

    if (isDemo) {
      var demoDiv = document.createElement('div');
      demoDiv.className = 'demo-box';
      var sanitizedCfg = {
        appId: cfg.appId,
        version: cfg.version,
        questionsCount: cfg.questions.length,
        mode: 'demo (external links isolated)',
        selectedPreview: state.answers,
        evaluatedTier: res.tierKey
      };
      demoDiv.innerHTML =
        '<span class="badge badge-demo">' + cfg.modeConfig.demoFallbackNotice.badge + '</span>' +
        '<h3 style="margin:8px 0 6px;font-size:17px;">' + cfg.modeConfig.demoFallbackNotice.headline + '</h3>' +
        '<p style="margin:0 0 10px;font-size:14px;">' + cfg.modeConfig.demoFallbackNotice.body + '</p>' +
        '<button type="button" class="btn btn-secondary" disabled style="width:100%;opacity:0.85;">' + cfg.modeConfig.demoFallbackNotice.ctaLabel + '</button>' +
        '<details style="margin-top:10px;"><summary style="font-size:13px;font-weight:700;cursor:pointer;">config.json プレビュー（法人OEMカスタマイズ用・サニタイズ済）</summary>' +
        '<pre class="config-pre">' + JSON.stringify(sanitizedCfg, null, 2) + '</pre></details>';
      ctaContainer.appendChild(demoDiv);
    } else {
      var targetUrl = appendRef(cfg.cta.fallbackUrl, effRef);
      ctaContainer.innerHTML =
        '<div class="cta-card" id="cta-target">' +
        '<span class="pr-tag">' + cfg.cta.prBadge + '</span>' +
        '<h3 style="margin:4px 0 6px;font-size:18px;">大手SEO会社の約1/5コストで、llms.txt・JSON-LD・月次AI引用観測を実装</h3>' +
        '<p style="margin:0 0 12px;font-size:14px;color:#334155;">' + cfg.cta.prNotice + '</p>' +
        '<a class="btn btn-primary" id="main-cta-link" href="' + targetUrl + '" target="_blank" rel="noopener noreferrer">' + cfg.cta.primaryLabel + '</a>' +
        '<p style="margin:8px 0 0;font-size:12px;color:#475569;">' + cfg.cta.primarySub + '</p>' +
        '</div>';

      var mainCta = el('main-cta-link');
      if (mainCta) {
        mainCta.addEventListener('click', function () {
          if (window.SimTelemetry && typeof window.SimTelemetry.track === 'function') {
            window.SimTelemetry.track('sim_cta_click', { tool: cfg.appId, score: res.totalScore, tier: res.tierKey, ref: effRef });
          }
        });
      }
    }

    var memoText = '【30秒 AI検索(LLMO/GEO)対応度診断メモ】\nスコア: ' + res.totalScore + '/100点（リスク: ' + res.riskLevel + '）\n推奨ステップ: ' + res.tierName + '\n4軸: llms.txt ' + res.axisLlms + '% / JSON-LD ' + res.axisSchema + '% / クローラ＆FAQ ' + res.axisCrawlFaq + '% / 引用耐性 ' + res.axisCiteSafety + '%\n優先アクション:\n1. ' + res.actions[0] + '\n2. ' + res.actions[1] + '\n3. ' + res.actions[2];
    var shareText = '自社サイトの30秒AI検索(LLMO/GEO)対応度診断をやってみたら【' + res.totalScore + '/100点】だった！llms.txtとJSON-LDの整備状況を即チェックできるの便利。 #LLMO #GEO対策';

    el('btn-copy-memo').onclick = function () {
      if (navigator.clipboard) navigator.clipboard.writeText(memoText);
      el('copy-status').textContent = '診断メモをコピーしました！';
    };
    el('btn-copy-share').onclick = function () {
      if (navigator.clipboard) navigator.clipboard.writeText(shareText);
      el('copy-status').textContent = 'Xシェア用サマリー文をコピーしました！';
    };

    if (!isAutoDemo && window.SimTelemetry && typeof window.SimTelemetry.track === 'function') {
      window.SimTelemetry.track('sim_result_view', { tool: cfg.appId, score: res.totalScore, tier: res.tierKey });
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

  if (window.__INLINE_TOOL20_CONFIG__) {
    boot(window.__INLINE_TOOL20_CONFIG__);
  } else {
    fetch('./config.json')
      .then(function (r) { return r.json(); })
      .then(boot)
      .catch(function (err) { console.error('config load failed', err); });
  }
})();
