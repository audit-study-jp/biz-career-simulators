(function () {
  'use strict';

  var Calc = window.AiDevRoiCalc;
  if (!Calc) return;

  var DEFAULT_CONFIG = {
    appId: 'tool27-ai-dev-training-roi',
    modeConfig: {
      demoFallbackNotice: {
        badge: 'デモモード表示中（開発組織・研修導入提案用クリーン画面）',
        headline: '診断結果に基づくAI駆動開発・Claude Code導入ロードマップ（デモ枠）',
        body: '※デモモード：通常公開版では、個人エンジニア向けにはClaude Code実践・研修比較ガイド（note）を、開発チーム・法人向けにはAI駆動開発導入支援＆研修比較ガイドをご案内します。',
        ctaLabel: 'AI駆動開発の導入・研修プランを確認する（デモボタン）'
      }
    },
    links: {
      individualPrimary: {
        label: '【個人向け】AI駆動開発・Claude Code実践＆スクール比較ガイド（note）を見る →',
        url: 'https://note.com/eng_tenshoku/n/n1810ae06d8a2'
      },
      individualSecondary: {
        label: 'エンジニアのAIスキル投資・年収アップ比較記事（note）を読む →',
        url: 'https://note.com/eng_tenshoku/n/n5fc53f52c4de'
      },
      orgPrimary: {
        label: '【法人・チーム向け】AI駆動開発＆業務自動化 導入支援の相談窓口を見る →',
        url: 'https://coconala.com/users/4188561#services'
      },
      orgSecondary: {
        label: 'AI駆動開発研修・Claude Code実践比較ガイド（note）を確認する →',
        url: 'https://note.com/eng_tenshoku/n/n1810ae06d8a2'
      }
    }
  };

  var state = {
    config: window.__EMBEDDED_CONFIG__ || DEFAULT_CONFIG,
    isDemo: false,
    isStandalone: Boolean(window.__STANDALONE_DEMO__),
    trackedResult: false
  };

  function track(ev, payload) {
    try {
      if (window.SimTelemetry && typeof window.SimTelemetry.track === 'function') {
        window.SimTelemetry.track(ev, Object.assign({ tool: state.config.appId }, payload || {}));
      }
    } catch (e) {}
  }

  function detectDemoMode() {
    if (state.isStandalone) return true;
    try {
      var params = new URLSearchParams(window.location.search);
      var m = params.get('mode');
      return m === 'demo' || m === 'embed';
    } catch (e) {
      return false;
    }
  }

  function applyDemoIsolation() {
    if (!state.isDemo) return;
    var banner = document.getElementById('demoBanner');
    if (banner) banner.classList.add('is-visible');
    var back = document.getElementById('portalBackLink');
    if (back && back.parentNode) back.parentNode.removeChild(back);
    var fl = document.getElementById('footerLinks');
    if (fl && fl.parentNode) fl.parentNode.removeChild(fl);
    var mini = document.getElementById('miniCtaBar');
    if (mini && mini.parentNode) mini.parentNode.removeChild(mini);

    var n = (state.config.modeConfig && state.config.modeConfig.demoFallbackNotice) || DEFAULT_CONFIG.modeConfig.demoFallbackNotice;
    document.getElementById('ctaBadge').textContent = n.badge;
    document.getElementById('ctaHeading').textContent = n.headline;
    document.getElementById('ctaBody').textContent = n.body;
    var actions = document.getElementById('ctaActions');
    actions.innerHTML = '';
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn-disabled';
    btn.disabled = true;
    btn.textContent = n.ctaLabel;
    actions.appendChild(btn);
    document.getElementById('ctaNote').textContent = '※デモモードのため外部リンク・PR導線を非表示にしています。';
  }

  function renderHoursSvg(res) {
    var maxH = Math.max(res.totalMonthlyHoursBefore, 10);
    var beforeW = 190;
    var afterW = Math.max(20, Math.round((res.totalMonthlyHoursAfter / maxH) * 190));
    document.getElementById('hoursChartWrap').innerHTML = ''
      + '<svg viewBox="0 0 360 120" role="img" aria-label="導入前後の月間開発工数比較グラフ">'
      + '  <rect x="0" y="0" width="360" height="120" fill="#ffffff" rx="8" />'
      + '  <text x="12" y="30" font-size="12" font-weight="700" fill="#334155">現状工数</text>'
      + '  <rect x="86" y="16" width="' + beforeW + '" height="22" rx="4" fill="#94a3b8" />'
      + '  <text x="' + (92 + beforeW) + '" y="32" font-size="12" font-weight="800" fill="#0f172a">' + res.totalMonthlyHoursBefore + 'h</text>'
      + '  <text x="12" y="70" font-size="12" font-weight="700" fill="#1d4ed8">導入後目安</text>'
      + '  <rect x="86" y="56" width="' + afterW + '" height="22" rx="4" fill="#0d9488" />'
      + '  <text x="' + (92 + afterW) + '" y="72" font-size="12" font-weight="800" fill="#0f766e">' + res.totalMonthlyHoursAfter + 'h</text>'
      + '  <text x="12" y="106" font-size="12" font-weight="800" fill="#1e3a8a">月間創出余力：約 ' + res.savedHoursTotalMonthly + ' 時間（-' + res.effectiveGainPct + '%）</text>'
      + '</svg>';
  }

  function renderAxesSvg(axes) {
    var items = [
      { label: '実装スピード', val: axes.speed, color: '#1d4ed8' },
      { label: 'テスト品質', val: axes.quality, color: '#0d9488' },
      { label: 'レビュー効率', val: axes.review, color: '#4f46e5' },
      { label: 'チーム定着度', val: axes.adoption, color: '#0284c7' }
    ];
    var bars = '';
    for (var i = 0; i < items.length; i++) {
      var y = 14 + i * 28;
      var w = Math.round((items[i].val / 100) * 185);
      bars += ''
        + '<text x="10" y="' + (y + 14) + '" font-size="12" font-weight="700" fill="#334155">' + items[i].label + '</text>'
        + '<rect x="104" y="' + y + '" width="185" height="18" rx="4" fill="#e2e8f0" />'
        + '<rect x="104" y="' + y + '" width="' + w + '" height="18" rx="4" fill="' + items[i].color + '" />'
        + '<text x="296" y="' + (y + 14) + '" font-size="12" font-weight="800" fill="#0f172a">' + items[i].val + '点</text>';
    }
    document.getElementById('axesChartWrap').innerHTML = ''
      + '<svg viewBox="0 0 360 130" role="img" aria-label="AI駆動開発4軸インパクトスコア">'
      + '  <rect x="0" y="0" width="360" height="130" fill="#ffffff" rx="8" />'
      + bars
      + '</svg>';
  }

  function updateResult() {
    var input = {
      role: document.getElementById('roleSelect').value,
      currentTool: document.getElementById('toolSelect').value,
      weeklyHours: document.getElementById('hoursSelect').value,
      bottleneck: document.getElementById('bottleneckSelect').value
    };
    var res = Calc.evaluate(input);

    document.getElementById('resRoleBadge').textContent = res.roleLabel;
    document.getElementById('resTrackType').textContent = res.trackType;
    document.getElementById('resTrackHeadline').textContent = res.trackHeadline;
    document.getElementById('resTrackSummary').textContent = res.trackSummary;

    document.getElementById('kpiSavedHours').textContent = res.savedHoursTotalMonthly + '時間/月';
    document.getElementById('kpiGainPct').textContent = '1人月' + res.savedHoursPerDevMonthly + 'h（約' + res.effectiveGainPct + '%改善）';
    document.getElementById('kpiMonthlyYen').textContent = '¥' + res.monthlyValueYen.toLocaleString('ja-JP');
    document.getElementById('kpiYearlyYen').textContent = '年間目安 ¥' + res.yearlyValueYen.toLocaleString('ja-JP');
    document.getElementById('kpiRoiMult').textContent = res.roiMultiple6m + '倍';
    document.getElementById('kpiPayback').textContent = '約 ' + res.paybackMonths + ' か月';

    renderHoursSvg(res);
    renderAxesSvg(res.axes);

    var rList = document.getElementById('rationaleList');
    rList.innerHTML = '';
    for (var i = 0; i < res.rationale.length; i++) {
      var li = document.createElement('li');
      li.textContent = res.rationale[i];
      rList.appendChild(li);
    }

    if (!state.isDemo) {
      var links = state.config.links || DEFAULT_CONFIG.links;
      var pEl = document.getElementById('primaryCtaLink');
      var sEl = document.getElementById('secondaryCtaLink');
      if (res.isOrg) {
        pEl.href = links.orgPrimary.url;
        pEl.textContent = links.orgPrimary.label;
        sEl.href = links.orgSecondary.url;
        sEl.textContent = links.orgSecondary.label;
      } else {
        pEl.href = links.individualPrimary.url;
        pEl.textContent = links.individualPrimary.label;
        sEl.href = links.individualSecondary.url;
        sEl.textContent = links.individualSecondary.label;
      }
    }

    if (!state.trackedResult) {
      state.trackedResult = true;
      track('sim_result_view', { role: input.role, currentTool: input.currentTool, bottleneck: input.bottleneck });
    }
  }

  function init() {
    state.isDemo = detectDemoMode();
    applyDemoIsolation();

    ['roleSelect', 'toolSelect', 'hoursSelect', 'bottleneckSelect'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener('change', updateResult);
    });
    var btn = document.getElementById('calcBtn');
    if (btn) {
      btn.addEventListener('click', function () {
        updateResult();
        var sec = document.getElementById('resultSection');
        if (sec && typeof sec.scrollIntoView === 'function') {
          sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        track('sim_diagnose_click', {});
      });
    }
    ['primaryCtaLink', 'secondaryCtaLink'].forEach(function (id) {
      var a = document.getElementById(id);
      if (a) {
        a.addEventListener('click', function () {
          track('sim_cta_click', { target: id, href: a.href });
        });
      }
    });

    updateResult();
    track('sim_tool_open', { isDemo: state.isDemo });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
