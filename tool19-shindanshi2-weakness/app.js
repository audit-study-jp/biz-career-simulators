(function () {
  'use strict';

  var params = new URLSearchParams(window.location.search);
  var isDemo = params.get('mode') === 'demo' || window.__FORCE_STANDALONE_DEMO__ === true;
  var refParam = (params.get('ref') || '').trim();

  var state = {
    step: 0,
    answers: {
      stage: 'retake',
      weakCase: 'case2',
      scoreBand: 'rankB',
      timeSplit: 'm25_40',
      lossPattern: 'weakCausal',
      feedbackMethod: 'fuzoroi'
    }
  };

  var SAMPLES = {
    before: 'SNSを活用して情報発信を強化し、新商品を開発して販売促進を行う。また接客品質も改善する。',
    after: '①地域産品を用いた高付加価値商品の開発とSNS情報発信により新規顧客の獲得を推進し、②顧客データ活用と体験型イベントで固定客化を図り、客単価と売上向上に繋げる。'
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

  function buildAxesSvg(res) {
    var rows = [
      { label: '与件根拠抽出', val: res.evidenceScore, color: '#2563eb' },
      { label: '因果ロジック', val: res.causalScore, color: '#0f766e' },
      { label: '多面性・切り口', val: res.multiScore, color: '#7c3aed' },
      { label: '80分時間配分', val: res.timeScore, color: '#d97706' }
    ];
    var parts = ['<svg viewBox="0 0 560 184" role="img" aria-label="4軸弱点バランススコア"><rect x="0" y="0" width="560" height="184" rx="10" fill="#f8fafc"/>'];
    rows.forEach(function (r, idx) {
      var y = 24 + idx * 38;
      var w = Math.round(r.val * 3.4);
      parts.push('<text x="16" y="' + (y + 14) + '" font-size="14" font-weight="700" fill="#0f172a">' + r.label + '</text>');
      parts.push('<rect x="150" y="' + y + '" width="340" height="20" rx="10" fill="#e2e8f0"/>');
      parts.push('<rect x="150" y="' + y + '" width="' + w + '" height="20" rx="10" fill="' + r.color + '"/>');
      parts.push('<text x="544" y="' + (y + 15) + '" font-size="14" font-weight="800" fill="#0f172a" text-anchor="end">' + r.val + '</text>');
    });
    parts.push('</svg>');
    return parts.join('');
  }

  function buildTimeSvg(res) {
    var pW = Math.round((res.planMin / 80) * 520);
    var wW = 520 - pW;
    return (
      '<svg viewBox="0 0 560 90" role="img" aria-label="80分間の推奨タイムライン">' +
      '<rect x="0" y="0" width="560" height="90" rx="10" fill="#f8fafc"/>' +
      '<text x="20" y="24" font-size="14" font-weight="700" fill="#0f172a">推奨80分プロセス（読解・骨子 ' + res.planMin + '分 ＋ 記述・見直し ' + res.writeMin + '分）</text>' +
      '<rect x="20" y="36" width="' + pW + '" height="26" rx="6" fill="#1e3a8a"/>' +
      '<rect x="' + (20 + pW) + '" y="36" width="' + wW + '" height="26" rx="6" fill="#0f766e"/>' +
      '<text x="' + (20 + pW / 2) + '" y="54" font-size="13" font-weight="700" fill="#ffffff" text-anchor="middle">読解・骨子 ' + res.planMin + '分</text>' +
      '<text x="' + (20 + pW + wW / 2) + '" y="54" font-size="13" font-weight="700" fill="#ffffff" text-anchor="middle">記述・点検 ' + res.writeMin + '分</text>' +
      '<text x="20" y="78" font-size="12" fill="#475569">残り45分で全設問を書き切る切替ラインを守ることで、後半失点を防ぎます。</text>' +
      '</svg>'
    );
  }

  function updateChecker() {
    var ta = el('answer-input');
    if (!ta) return;
    var r = window.Shindanshi2Calc.analyzeAnswerText(ta.value);
    el('char-count-label').textContent = r.length + ' 文字';
    el('char-range-label').textContent = r.rangeLabel;
    var pct = Math.min(100, Math.round((r.length / 120) * 100));
    var fill = el('char-gauge-fill');
    fill.style.width = pct + '%';
    fill.className = 'gauge-fill gauge-' + r.rangeStatus;

    var cChip = el('chip-causal');
    cChip.className = 'check-chip ' + (r.causalOk ? 'chip-ok' : 'chip-ng');
    cChip.innerHTML = '<strong>因果・目的接続語: ' + (r.causalOk ? '検出OK（' + r.causalHits.length + '語）' : '未検出（要補強）') + '</strong><br>' +
      (r.causalHits.length ? '検出語: ' + r.causalHits.join(' / ') : '例：「〜により」「〜ことで」「〜を図り」「〜へ繋げる」');

    var mChip = el('chip-multi');
    mChip.className = 'check-chip ' + (r.multiOk ? 'chip-ok' : 'chip-ng');
    mChip.innerHTML = '<strong>多面性シグナル: ' + (r.multiOk ? '複数切り口OK（' + r.multiHits.length + '件）' : '単一切り口の可能性') + '</strong><br>' +
      (r.multiHits.length ? '検出記号/語: ' + r.multiHits.join(' / ') : '例：「①〜、②〜」「〜および〜」「また〜」');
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
    var res = window.Shindanshi2Calc.evaluate(state.answers);
    el('result-panel').classList.remove('hidden');
    el('res-type-badge').textContent = res.typeCode + '｜重点事例：' + res.weakCaseName;
    el('res-type-name').textContent = res.typeName;
    el('res-type-summary').textContent = res.typeSummary;
    el('kpi-overall').textContent = res.overallScore + ' / 100';
    el('kpi-overall-sub').textContent = '4軸バランス目安';
    el('kpi-weakcase').textContent = res.weakCaseName.split('（')[0];
    el('kpi-weakcase-sub').textContent = '最優先テコ入れ対象';
    el('svg-axes').innerHTML = buildAxesSvg(res);
    el('svg-time').innerHTML = buildTimeSvg(res);

    var actUl = el('res-actions');
    actUl.innerHTML = '';
    res.actions.forEach(function (a) {
      var li = document.createElement('li');
      li.textContent = a;
      actUl.appendChild(li);
    });

    var effRef = refParam || cfg.defaultRef || 'tool19-direct';
    var ctaContainer = el('cta-area');
    ctaContainer.innerHTML = '';

    if (isDemo) {
      var demoDiv = document.createElement('div');
      demoDiv.className = 'demo-box';
      var sanitizedCfg = {
        appId: cfg.appId,
        version: cfg.version,
        questionsCount: cfg.questions.length,
        has100CharChecker: true,
        mode: 'demo (external links isolated)',
        selectedPreview: state.answers
      };
      demoDiv.innerHTML =
        '<span class="badge badge-demo">' + cfg.modeConfig.demoFallbackNotice.badge + '</span>' +
        '<h3 style="margin:8px 0 6px;font-size:17px;">' + cfg.modeConfig.demoFallbackNotice.headline + '</h3>' +
        '<p style="margin:0 0 10px;font-size:14px;">' + cfg.modeConfig.demoFallbackNotice.body + '</p>' +
        '<button type="button" class="btn btn-secondary" disabled style="width:100%;opacity:0.85;">' + cfg.modeConfig.demoFallbackNotice.ctaLabel + '</button>' +
        '<details style="margin-top:10px;"><summary style="font-size:13px;font-weight:700;cursor:pointer;">config.json プレビュー（法人カスタマイズ用・サニタイズ済）</summary>' +
        '<pre class="config-pre">' + JSON.stringify(sanitizedCfg, null, 2) + '</pre></details>';
      ctaContainer.appendChild(demoDiv);
    } else {
      var targetBase = (cfg.cta.waitlistUrl && cfg.cta.waitlistUrl.indexOf('http') === 0) ? cfg.cta.waitlistUrl : cfg.cta.fallbackUrl;
      var targetUrl = appendRef(targetBase, effRef);
      ctaContainer.innerHTML =
        '<div class="cta-card" id="cta-target">' +
        '<span class="pr-tag">' + cfg.cta.prBadge + '</span>' +
        '<h3 style="margin:4px 0 6px;font-size:18px;">与件文との整合性・論理の飛躍までAIが4観点採点＆100字リライト</h3>' +
        '<p style="margin:0 0 12px;font-size:14px;color:#334155;">' + cfg.cta.prNotice + '</p>' +
        '<a class="btn btn-primary" id="main-cta-link" href="' + targetUrl + '" target="_blank" rel="noopener noreferrer">' + cfg.cta.primaryLabel + '</a>' +
        '<p style="margin:8px 0 0;font-size:12px;color:#475569;">' + cfg.cta.primarySub + '</p>' +
        '</div>';

      var mainCta = el('main-cta-link');
      if (mainCta) {
        mainCta.addEventListener('click', function () {
          if (window.SimTelemetry && typeof window.SimTelemetry.track === 'function') {
            window.SimTelemetry.track('sim_cta_click', { tool: cfg.appId, type: res.typeNum, weakCase: res.weakCase, ref: effRef });
          }
        });
      }
    }

    var memoText = '【中小企業診断士2次 弱点診断メモ】\n判定タイプ: ' + res.typeCode + '（' + res.typeName + '）\n重点事例: ' + res.weakCaseName + '\n4軸スコア: 与件' + res.evidenceScore + ' / 因果' + res.causalScore + ' / 多面性' + res.multiScore + ' / 時間' + res.timeScore + '\n優先アクション:\n1. ' + res.actions[0] + '\n2. ' + res.actions[1] + '\n3. ' + res.actions[2];
    var shareText = '中小企業診断士2次の30秒弱点診断をやってみたら【' + res.typeName + '】だった！重点は' + res.weakCaseName + '。100字因果チェッカーも便利！ #中小企業診断士2次';

    el('btn-copy-memo').onclick = function () {
      if (navigator.clipboard) navigator.clipboard.writeText(memoText);
      el('copy-status').textContent = '診断メモをコピーしました！';
    };
    el('btn-copy-share').onclick = function () {
      if (navigator.clipboard) navigator.clipboard.writeText(shareText);
      el('copy-status').textContent = 'Xシェア用サマリー文をコピーしました！';
    };

    if (!isAutoDemo && window.SimTelemetry && typeof window.SimTelemetry.track === 'function') {
      window.SimTelemetry.track('sim_result_view', { tool: cfg.appId, type: res.typeNum, weakCase: res.weakCase, overall: res.overallScore });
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
      if (state.step > 0) {
        state.step -= 1;
        renderStep(cfg);
      }
    });

    el('btn-retry').addEventListener('click', function () {
      state.step = 0;
      renderStep(cfg);
      el('quiz-card').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    var ta = el('answer-input');
    if (ta) {
      ta.addEventListener('input', updateChecker);
      el('btn-sample-before').addEventListener('click', function () { ta.value = SAMPLES.before; updateChecker(); });
      el('btn-sample-after').addEventListener('click', function () { ta.value = SAMPLES.after; updateChecker(); });
      el('btn-sample-clear').addEventListener('click', function () { ta.value = ''; updateChecker(); });
      if (isDemo) {
        ta.value = SAMPLES.after;
      }
      updateChecker();
    }

    renderStep(cfg);
    if (isDemo) {
      renderResult(cfg, true);
    }
  }

  if (window.__INLINE_TOOL19_CONFIG__) {
    boot(window.__INLINE_TOOL19_CONFIG__);
  } else {
    fetch('./config.json')
      .then(function (r) { return r.json(); })
      .then(boot)
      .catch(function (err) { console.error('config load failed', err); });
  }
})();
