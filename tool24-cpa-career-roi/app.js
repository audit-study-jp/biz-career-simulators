(function () {
  'use strict';

  var params = new URLSearchParams(window.location.search);
  var isDemo = params.get('mode') === 'demo' || window.__FORCE_STANDALONE_DEMO__ === true;
  var refParam = (params.get('ref') || '').trim();

  var state = {
    step: 0,
    answers: {
      qualification: 'cpa_pass',
      experience: 'y2_5',
      currentOrg: 'big4_audit',
      targetField: 'fas_ma',
      currentIncome: 'i600',
      priority: 'income_up'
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

  function buildRangeSvg(res) {
    var maxVal = Math.max(res.marketHigh, res.currentIncome, 1000) * 1.08;
    var curW = Math.round((res.currentIncome / maxVal) * 330);
    var lowW = Math.round((res.marketLow / maxVal) * 330);
    var midW = Math.round((res.marketMid / maxVal) * 330);
    var highW = Math.round((res.marketHigh / maxVal) * 330);
    return (
      '<svg viewBox="0 0 560 154" role="img" aria-label="現在年収と推定市場価値レンジの比較">' +
      '<rect x="0" y="0" width="560" height="154" rx="10" fill="#f8fafc"/>' +
      '<text x="16" y="28" font-size="13" font-weight="700" fill="#0f172a">現在年収（比較基準）</text>' +
      '<rect x="165" y="14" width="' + curW + '" height="22" rx="8" fill="#94a3b8"/>' +
      '<text x="544" y="30" font-size="13" font-weight="800" fill="#475569" text-anchor="end">' + res.currentIncome + '万円</text>' +
      '<text x="16" y="72" font-size="13" font-weight="700" fill="#1e3a8a">推定市場価値（中央）</text>' +
      '<rect x="165" y="58" width="' + midW + '" height="22" rx="8" fill="#2563eb"/>' +
      '<text x="544" y="74" font-size="13" font-weight="800" fill="#1e3a8a" text-anchor="end">' + res.marketMid + '万円</text>' +
      '<text x="16" y="116" font-size="13" font-weight="700" fill="#0f766e">上位レンジ目安（+10%）</text>' +
      '<rect x="165" y="102" width="' + highW + '" height="22" rx="8" fill="#0f766e"/>' +
      '<text x="544" y="118" font-size="13" font-weight="800" fill="#0f766e" text-anchor="end">' + res.marketHigh + '万円</text>' +
      '<text x="16" y="144" font-size="11" fill="#475569">下限目安 ' + res.marketLow + '万円 〜 上限目安 ' + res.marketHigh + '万円（公開求人モデル参考値・内定保証ではありません）</text>' +
      '</svg>'
    );
  }

  function buildAxesSvg(res) {
    var rows = [
      { label: '資格・専門希少性', val: res.axisScarcity, color: '#1d4ed8' },
      { label: '実務経験レンジ', val: res.axisExp, color: '#0f766e' },
      { label: '志望領域プレミアム', val: res.axisTarget, color: '#7c3aed' },
      { label: 'キャリア拡張性', val: res.axisExpand, color: '#d97706' }
    ];
    var parts = ['<svg viewBox="0 0 560 184" role="img" aria-label="4軸市場価値バランス"><rect x="0" y="0" width="560" height="184" rx="10" fill="#f8fafc"/>'];
    rows.forEach(function (r, idx) {
      var y = 24 + idx * 38;
      var w = Math.round(r.val * 3.2);
      parts.push('<text x="16" y="' + (y + 14) + '" font-size="14" font-weight="700" fill="#0f172a">' + r.label + '</text>');
      parts.push('<rect x="170" y="' + y + '" width="320" height="20" rx="10" fill="#e2e8f0"/>');
      parts.push('<rect x="170" y="' + y + '" width="' + w + '" height="20" rx="10" fill="' + r.color + '"/>');
      parts.push('<text x="544" y="' + (y + 15) + '" font-size="14" font-weight="800" fill="#0f172a" text-anchor="end">' + r.val + '</text>');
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
    var res = window.CpaCareerRoiCalc.evaluate(state.answers);
    el('result-panel').classList.remove('hidden');
    el('res-badge').textContent = res.qualificationName + ' × ' + res.targetFieldName;
    el('kpi-range').textContent = res.marketLow + '〜' + res.marketHigh + '万円';
    el('kpi-range-sub').textContent = '中央目安 ' + res.marketMid + '万円';
    el('kpi-diff').textContent = res.diffMid > 0 ? ('+' + res.diffMid + '万円') : '現水準維持〜上位狙い';
    el('kpi-diff-sub').textContent = res.diffHigh > 0 ? ('上限比較 +' + res.diffHigh + '万円余地') : 'ハイクラス条件交渉フェーズ';
    el('kpi-5y').textContent = res.fiveYearNetLift > 0 ? ('+' + res.fiveYearNetLift + '万円') : '条件・WLB改善重視';
    el('kpi-5y-sub').textContent = res.fiveYearNetLift > 0 ? '5年累積手取り増目安（70%換算）' : '残業抑制・裁量アップ重視';
    el('formula-box').textContent = '【計算根拠の透明表示】' + res.formulaText;

    el('svg-range').innerHTML = buildRangeSvg(res);
    el('svg-axes').innerHTML = buildAxesSvg(res);

    var actUl = el('res-actions');
    actUl.innerHTML = '';
    res.actions.forEach(function (a) {
      var li = document.createElement('li');
      li.textContent = a;
      actUl.appendChild(li);
    });

    var effRef = refParam || cfg.defaultRef || 'tool24-direct';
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
        marketMidManYen: res.marketMid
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
      var noteUrl = appendRef(cfg.cta.careerNoteUrl, effRef);
      var miraiUrl = appendRef(cfg.cta.miraiCpaUrl, effRef);
      ctaContainer.innerHTML =
        '<div class="cta-card" id="cta-target">' +
        '<span class="pr-tag">' + cfg.cta.prBadge + '</span>' +
        '<h3 style="margin:4px 0 6px;font-size:18px;">次のステップ：特化キャリア比較ガイド＆AI論文添削で市場価値を最大化</h3>' +
        '<p style="margin:0 0 12px;font-size:14px;color:#334155;">' + cfg.cta.prNotice + '</p>' +
        '<a class="btn btn-primary" id="main-cta-link" href="' + noteUrl + '" target="_blank" rel="noopener noreferrer">' + cfg.cta.careerNoteLabel + '</a>' +
        '<p style="margin:6px 0 0;font-size:12px;color:#475569;">' + cfg.cta.careerNoteSub + '</p>' +
        '<div class="sub-card">' +
        '<span class="badge badge-accent">姉妹サービス・無料体験</span>' +
        '<p style="margin:6px 0;font-size:13px;font-weight:700;">' + cfg.cta.miraiCpaSub + '</p>' +
        '<a class="btn btn-outline" id="sub-cta-link" href="' + miraiUrl + '" target="_blank" rel="noopener noreferrer">' + cfg.cta.miraiCpaLabel + '</a>' +
        '</div>' +
        '</div>';

      var mainCta = el('main-cta-link');
      if (mainCta) {
        mainCta.addEventListener('click', function () {
          if (window.SimTelemetry && typeof window.SimTelemetry.track === 'function') {
            window.SimTelemetry.track('sim_cta_click', { tool: cfg.appId, cta: 'career_note', qual: res.qualification, ref: effRef });
          }
        });
      }
      var subCta = el('sub-cta-link');
      if (subCta) {
        subCta.addEventListener('click', function () {
          if (window.SimTelemetry && typeof window.SimTelemetry.track === 'function') {
            window.SimTelemetry.track('sim_cta_click', { tool: cfg.appId, cta: 'mirai_cpa_ai', qual: res.qualification, ref: effRef });
          }
        });
      }
    }

    var memoText = '【会計士・税理士・経理 市場価値30秒診断メモ】\n条件: ' + res.qualificationName + ' × ' + res.targetFieldName + '\n推定市場価値レンジ: ' + res.marketLow + '〜' + res.marketHigh + '万円（中央 ' + res.marketMid + '万円）\n根拠: ' + res.formulaText + '\n優先アクション:\n1. ' + res.actions[0] + '\n2. ' + res.actions[1] + '\n3. ' + res.actions[2];
    var shareText = '会計士・税理士・経理の市場価値30秒診断を試してみたら【' + res.marketLow + '〜' + res.marketHigh + '万円】レンジだった！計算根拠まで全部見えるのわかりやすい。 #公認会計士 #税理士 #経理転職';

    el('btn-copy-memo').onclick = function () {
      if (navigator.clipboard) navigator.clipboard.writeText(memoText);
      el('copy-status').textContent = '診断メモをコピーしました！';
    };
    el('btn-copy-share').onclick = function () {
      if (navigator.clipboard) navigator.clipboard.writeText(shareText);
      el('copy-status').textContent = 'Xシェア用サマリー文をコピーしました！';
    };

    if (!isAutoDemo && window.SimTelemetry && typeof window.SimTelemetry.track === 'function') {
      window.SimTelemetry.track('sim_result_view', { tool: cfg.appId, qual: res.qualification, target: res.targetField, marketMid: res.marketMid });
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

  if (window.__INLINE_TOOL24_CONFIG__) {
    boot(window.__INLINE_TOOL24_CONFIG__);
  } else {
    fetch('./config.json')
      .then(function (r) { return r.json(); })
      .then(boot)
      .catch(function (err) { console.error('config load failed', err); });
  }
})();
