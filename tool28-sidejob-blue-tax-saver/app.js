(function () {
  'use strict';

  var Calc = window.SidejobBlueTaxCalc;
  if (!Calc) return;

  var DEFAULT_CONFIG = {
    appId: 'tool28-sidejob-blue-tax-saver',
    modeConfig: {
      demoFallbackNotice: {
        badge: 'デモモード表示中（社内共有・提案用クリーン画面）',
        headline: '確定申告・青色65万円控除の準備ガイド（デモ枠）',
        body: '※デモモード：通常公開版では、診断結果に合わせてクラウド会計ソフトの選び方・青色申告手順・家計＆FP無料相談の比較解説ガイド（note）をご案内します。',
        ctaLabel: '会計ソフト・青色申告ガイドを見る（デモボタン）'
      }
    },
    links: {
      blueGuide: {
        label: '【おすすめ】会計ソフト比較＆青色65万円控除ガイド（note）を読む →',
        url: 'https://note.com/kakei_tenken_lab/n/nf25c5c07fa90'
      },
      fpGuide: {
        label: '浮いた税金・手取りを活かす家計＆FP無料相談準備ガイド（note） →',
        url: 'https://note.com/kakei_tenken_lab/n/nba964610fe97'
      },
      taxProGuide: {
        label: '利益が大きい方向け：税理士比較・相談ガイド（note）を見る →',
        url: 'https://note.com/kakei_tenken_lab/n/n7d675521bc8b'
      },
      kakeiTop: {
        label: 'お金の棚卸しノート｜確定申告・家計管理記事一覧（note） →',
        url: 'https://note.com/kakei_tenken_lab'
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

  function renderTaxSvg(res) {
    var maxTax = Math.max(res.estimatedTaxCurrent, res.estimatedTaxBlue65, 10000);
    var curW = Math.max(8, Math.round((res.estimatedTaxCurrent / maxTax) * 180));
    var blueW = Math.max(8, Math.round((res.estimatedTaxBlue65 / maxTax) * 180));
    document.getElementById('taxChartWrap').innerHTML = ''
      + '<svg viewBox="0 0 360 120" role="img" aria-label="現在区分と青色65万円控除の概算税負担比較">'
      + '  <rect x="0" y="0" width="360" height="120" fill="#ffffff" rx="8" />'
      + '  <text x="12" y="30" font-size="12" font-weight="700" fill="#334155">現在区分</text>'
      + '  <rect x="86" y="16" width="' + curW + '" height="22" rx="4" fill="#94a3b8" />'
      + '  <text x="' + (92 + curW) + '" y="32" font-size="12" font-weight="800" fill="#0f172a">¥' + res.estimatedTaxCurrent.toLocaleString('ja-JP') + '</text>'
      + '  <text x="12" y="70" font-size="12" font-weight="700" fill="#0f5132">青色65万</text>'
      + '  <rect x="86" y="56" width="' + blueW + '" height="22" rx="4" fill="#0d9488" />'
      + '  <text x="' + (92 + blueW) + '" y="72" font-size="12" font-weight="800" fill="#0f766e">¥' + res.estimatedTaxBlue65.toLocaleString('ja-JP') + '</text>'
      + '  <text x="12" y="106" font-size="12" font-weight="800" fill="#0f5132">年間概算差額：¥' + res.annualSaving.toLocaleString('ja-JP') + '（白色比 ¥' + res.vsWhiteSaving.toLocaleString('ja-JP') + '）</text>'
      + '</svg>';
  }

  function renderCumSvg(res) {
    var baseAnnual = res.annualSaving > 0 ? res.annualSaving : res.vsWhiteSaving;
    var maxVal = Math.max(baseAnnual * 5, 50000);
    var years = [1, 2, 3, 4, 5];
    var bars = '';
    for (var i = 0; i < years.length; i++) {
      var yr = years[i];
      var val = baseAnnual * yr;
      var x = 22 + i * 66;
      var h = Math.max(12, Math.round((val / maxVal) * 70));
      var y = 92 - h;
      bars += ''
        + '<rect x="' + x + '" y="' + y + '" width="42" height="' + h + '" rx="5" fill="' + (yr === 5 ? '#0f5132' : '#0d9488') + '" />'
        + '<text x="' + (x + 21) + '" y="' + (y - 4) + '" text-anchor="middle" font-size="10.5" font-weight="800" fill="#0f172a">' + Math.round(val / 10000) + '万</text>'
        + '<text x="' + (x + 21) + '" y="110" text-anchor="middle" font-size="11" font-weight="700" fill="#475569">' + yr + '年目</text>';
    }
    document.getElementById('cumChartWrap').innerHTML = ''
      + '<svg viewBox="0 0 360 120" role="img" aria-label="1年から5年の累積節税目安">'
      + '  <rect x="0" y="0" width="360" height="120" fill="#ffffff" rx="8" />'
      + bars
      + '</svg>';
  }

  function updateResult() {
    var input = {
      mainIncome: document.getElementById('mainIncomeSelect').value,
      sideProfit: document.getElementById('sideProfitSelect').value,
      filingStatus: document.getElementById('filingSelect').value,
      softwareStatus: document.getElementById('softwareSelect').value
    };
    var res = Calc.simulate(input);

    document.getElementById('resBadge').textContent = res.diagnosisBadge;
    document.getElementById('resTitle').textContent = res.diagnosisTitle;

    document.getElementById('kpiAnnualSaving').textContent = '¥' + res.annualSaving.toLocaleString('ja-JP');
    document.getElementById('kpiVsWhite').textContent = '白色比 ¥' + res.vsWhiteSaving.toLocaleString('ja-JP') + '/年';
    document.getElementById('kpiFiveYear').textContent = '¥' + (res.annualSaving > 0 ? res.fiveYearSaving : res.vsWhiteSaving * 5).toLocaleString('ja-JP');
    document.getElementById('kpiRate').textContent = res.effectiveRatePct + '%';
    document.getElementById('kpiMarginal').textContent = '所得税率目安 ' + res.marginalIncomePct + '%';
    document.getElementById('kpiTimeSave').textContent = '約' + res.timeSaveHours + '時間/年';

    renderTaxSvg(res);
    renderCumSvg(res);

    var sList = document.getElementById('nextStepsList');
    sList.innerHTML = '';
    for (var i = 0; i < res.nextSteps.length; i++) {
      var li = document.createElement('li');
      li.textContent = res.nextSteps[i];
      sList.appendChild(li);
    }

    var rList = document.getElementById('rationaleList');
    rList.innerHTML = '';
    for (var j = 0; j < res.rationale.length; j++) {
      var rli = document.createElement('li');
      rli.textContent = res.rationale[j];
      rList.appendChild(rli);
    }

    if (!state.isDemo) {
      var links = state.config.links || DEFAULT_CONFIG.links;
      var pEl = document.getElementById('primaryGuideLink');
      var sEl = document.getElementById('secondaryGuideLink');
      var tEl = document.getElementById('tertiaryGuideLink');
      if (pEl) {
        pEl.href = links.blueGuide.url;
        pEl.textContent = links.blueGuide.label;
      }
      if (sEl) {
        sEl.href = links.fpGuide.url;
        sEl.textContent = links.fpGuide.label;
      }
      if (tEl) {
        var third = res.isHighProfit ? links.taxProGuide : links.kakeiTop;
        tEl.href = third.url;
        tEl.textContent = third.label;
      }
    }

    if (!state.trackedResult) {
      state.trackedResult = true;
      track('sim_result_view', input);
    }
  }

  function init() {
    state.isDemo = detectDemoMode();
    applyDemoIsolation();

    ['mainIncomeSelect', 'sideProfitSelect', 'filingSelect', 'softwareSelect'].forEach(function (id) {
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
    ['primaryGuideLink', 'secondaryGuideLink', 'tertiaryGuideLink'].forEach(function (id) {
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
