(function () {
  'use strict';

  var params = new URLSearchParams(window.location.search);
  var isDemo = params.get('mode') === 'demo' || window.__FORCE_STANDALONE_DEMO__ === true;
  var refParam = (params.get('ref') || '').trim();

  var state = {
    step: 0,
    answers: {
      subject: 'shohizei',
      studyStage: 'second',
      weeklyHours: 'h10_18',
      theoryRecall: 'p60_85',
      weakness: 'apply',
      feedbackEnv: 'cram_slow'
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

  function buildScoresSvg(res) {
    var rW = Math.round(res.readinessScore * 3.6);
    var aW = Math.round(res.aiFitScore * 3.6);
    return (
      '<svg viewBox="0 0 560 132" role="img" aria-label="現状進捗指数とAI添削適性度">' +
      '<rect x="0" y="0" width="560" height="132" rx="10" fill="#f8fafc"/>' +
      '<text x="16" y="28" font-size="14" font-weight="700" fill="#0f172a">現状進捗指数（目安）</text>' +
      '<rect x="170" y="14" width="360" height="20" rx="10" fill="#e2e8f0"/>' +
      '<rect x="170" y="14" width="' + rW + '" height="20" rx="10" fill="#2563eb"/>' +
      '<text x="536" y="29" font-size="14" font-weight="800" fill="#1e3a8a" text-anchor="end">' + res.readinessScore + '/100</text>' +
      '<text x="16" y="78" font-size="14" font-weight="700" fill="#0f172a">AI理論添削 適性度</text>' +
      '<rect x="170" y="64" width="360" height="20" rx="10" fill="#e2e8f0"/>' +
      '<rect x="170" y="64" width="' + aW + '" height="20" rx="10" fill="#0f766e"/>' +
      '<text x="536" y="79" font-size="14" font-weight="800" fill="#0f766e" text-anchor="end">' + res.aiFitScore + '/100</text>' +
      '<text x="16" y="114" font-size="12" fill="#475569">※本試験の合否保証ではなく、現状の学習配分と添削ニーズを整理する目安指数です。</text>' +
      '</svg>'
    );
  }

  function buildRatioSvg(res) {
    var cW = Math.round(res.calcRatio * 5.2);
    var tW = 520 - cW;
    return (
      '<svg viewBox="0 0 560 92" role="img" aria-label="計算と理論の推奨時間配分">' +
      '<rect x="0" y="0" width="560" height="92" rx="10" fill="#f8fafc"/>' +
      '<text x="20" y="24" font-size="14" font-weight="700" fill="#0f172a">' + res.subjectName + ' 推奨時間配分（計算 ' + res.calcRatio + '% ： 理論 ' + res.theoryRatio + '%）</text>' +
      '<rect x="20" y="36" width="' + cW + '" height="26" rx="6" fill="#1d4ed8"/>' +
      '<rect x="' + (20 + cW) + '" y="36" width="' + tW + '" height="26" rx="6" fill="#0f766e"/>' +
      '<text x="' + (20 + cW / 2) + '" y="54" font-size="13" font-weight="700" fill="#ffffff" text-anchor="middle">計算 ' + res.calcRatio + '%</text>' +
      '<text x="' + (20 + cW + tW / 2) + '" y="54" font-size="13" font-weight="700" fill="#ffffff" text-anchor="middle">理論 ' + res.theoryRatio + '%</text>' +
      '<text x="20" y="80" font-size="12" fill="#475569">重要理論の白紙再現度に応じて、直近1週間の推奨バランスを自動調整しています。</text>' +
      '</svg>'
    );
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
    var res = window.TaxAiCheckCalc.evaluate(state.answers);
    el('result-panel').classList.remove('hidden');
    el('res-type-badge').textContent = res.typeCode + '｜' + res.subjectName;
    el('res-type-name').textContent = res.typeName;
    el('res-type-summary').textContent = res.typeSummary;
    el('kpi-readiness').textContent = res.readinessScore + ' / 100';
    el('kpi-readiness-sub').textContent = res.readinessLabel;
    el('kpi-aifit').textContent = res.aiFitScore + ' / 100';
    el('kpi-aifit-sub').textContent = res.aiFitLabel;
    el('svg-scores').innerHTML = buildScoresSvg(res);
    el('svg-ratio').innerHTML = buildRatioSvg(res);

    var actUl = el('res-actions');
    actUl.innerHTML = '';
    res.actions.forEach(function (a) {
      var li = document.createElement('li');
      li.textContent = a;
      actUl.appendChild(li);
    });

    var effRef = refParam || cfg.defaultRef || 'tool18-direct';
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
      var html =
        '<div class="cta-card" id="cta-target">' +
        '<span class="pr-tag">' + cfg.cta.prBadge + '</span>' +
        '<h3 style="margin:4px 0 6px;font-size:18px;">' + res.subjectName + 'の理論答案を「書いた直後に」合格水準チェック</h3>' +
        '<p style="margin:0 0 12px;font-size:14px;color:#334155;">' + cfg.cta.prNotice + '</p>' +
        '<a class="btn btn-primary" id="main-cta-link" href="' + targetUrl + '" target="_blank" rel="noopener noreferrer">' + cfg.cta.primaryLabel + '</a>' +
        '<p style="margin:8px 0 0;font-size:12px;color:#475569;">' + cfg.cta.primarySub + '</p>';

      if (res.showCpaTaxSample && cfg.cta.cpaTaxSample) {
        var sampleUrl = appendRef(cfg.cta.cpaTaxSample.url, effRef);
        html +=
          '<div class="sub-card">' +
          '<span class="badge badge-accent">' + cfg.cta.cpaTaxSample.badge + '</span>' +
          '<p style="margin:6px 0;font-size:13px;font-weight:700;">' + cfg.cta.cpaTaxSample.title + '</p>' +
          '<a class="btn btn-outline" href="' + sampleUrl + '" target="_blank" rel="noopener noreferrer">' + cfg.cta.cpaTaxSample.label + '</a>' +
          '</div>';
      }
      html += '</div>';
      ctaContainer.innerHTML = html;

      var mainCta = el('main-cta-link');
      if (mainCta) {
        mainCta.addEventListener('click', function () {
          if (window.SimTelemetry && typeof window.SimTelemetry.track === 'function') {
            window.SimTelemetry.track('sim_cta_click', { tool: cfg.appId, type: res.typeKey, subject: res.subject, ref: effRef });
          }
        });
      }
    }

    var memoText = '【税理士試験 30秒診断メモ】\n対象科目: ' + res.subjectName + '\n判定タイプ: ' + res.typeCode + '（' + res.typeName + '）\n現状進捗指数: ' + res.readinessScore + '/100 / AI添削適性: ' + res.aiFitScore + '/100\n推奨比率: 計算' + res.calcRatio + '%：理論' + res.theoryRatio + '%\n今週の優先アクション:\n1. ' + res.actions[0] + '\n2. ' + res.actions[1] + '\n3. ' + res.actions[2];
    var shareText = '税理士試験(' + res.subjectName + ')の30秒診断をやってみたら【' + res.typeName + '】進捗指数' + res.readinessScore + '/100・推奨比率は計算' + res.calcRatio + ':理論' + res.theoryRatio + 'だった！ #税理士試験';

    el('btn-copy-memo').onclick = function () {
      if (navigator.clipboard) navigator.clipboard.writeText(memoText);
      el('copy-status').textContent = '診断メモをコピーしました！';
    };
    el('btn-copy-share').onclick = function () {
      if (navigator.clipboard) navigator.clipboard.writeText(shareText);
      el('copy-status').textContent = 'Xシェア用サマリー文をコピーしました！';
    };

    if (!isAutoDemo && window.SimTelemetry && typeof window.SimTelemetry.track === 'function') {
      window.SimTelemetry.track('sim_result_view', { tool: cfg.appId, type: res.typeKey, subject: res.subject, readiness: res.readinessScore, aiFit: res.aiFitScore });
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

    renderStep(cfg);
    if (isDemo) {
      renderResult(cfg, true);
    }
  }

  if (window.__INLINE_TOOL18_CONFIG__) {
    boot(window.__INLINE_TOOL18_CONFIG__);
  } else {
    fetch('./config.json')
      .then(function (r) { return r.json(); })
      .then(boot)
      .catch(function (err) { console.error('config load failed', err); });
  }
})();
