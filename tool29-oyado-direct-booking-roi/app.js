(function () {
  'use strict';

  var Calc = window.OyadoDirectRoiCalc;
  if (!Calc) return;

  var DEFAULT_CONFIG = {
    appId: 'tool29-oyado-direct-booking-roi',
    modeConfig: {
      demoFallbackNotice: {
        badge: '商談デモモード表示中（宿泊施設オーナー様・支配人様向けクリーン画面）',
        headline: '貴施設の公式サイト直予約シフト＆OTA手数料削減プラン（デモ枠）',
        body: '※デモモード：通常公開版では、客室サウナ専門メディア『サウなお宿』への施設掲載・直予約送客連携、および公式サイトの直予約導線改善・DX支援窓口をご案内します。',
        ctaLabel: '直予約シフト・公式サイト改善の相談をする（デモボタン）'
      }
    },
    links: {
      saunaMedia: {
        label: '客室サウナ専門メディア『サウなお宿』公式サイトを見る →',
        url: 'https://saunaoyado.com/'
      },
      b2bConsult: {
        label: '【宿泊施設様向け】直予約導線改善・Web制作/DX支援の相談窓口（ココナラ） →',
        url: 'https://coconala.com/users/4188561#services'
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

  function formatMan(yen) {
    if (yen >= 10000) {
      return (Math.round(yen / 1000) / 10).toLocaleString('ja-JP') + '万円';
    }
    return '¥' + yen.toLocaleString('ja-JP');
  }

  function renderFeeSvg(res) {
    var maxFee = Math.max(res.currentOtaFee, 10000);
    var curW = 180;
    var afterW = Math.max(12, Math.round((res.afterOtaFee / maxFee) * 180));
    document.getElementById('feeChartWrap').innerHTML = ''
      + '<svg viewBox="0 0 360 120" role="img" aria-label="年間OTA手数料流出額の比較グラフ">'
      + '  <rect x="0" y="0" width="360" height="120" fill="#ffffff" rx="8" />'
      + '  <text x="12" y="30" font-size="12" font-weight="700" fill="#334155">現状流出</text>'
      + '  <rect x="86" y="16" width="' + curW + '" height="22" rx="4" fill="#94a3b8" />'
      + '  <text x="' + (92 + curW) + '" y="32" font-size="12" font-weight="800" fill="#1c1917">' + formatMan(res.currentOtaFee) + '</text>'
      + '  <text x="12" y="70" font-size="12" font-weight="700" fill="#0f766e">シフト後</text>'
      + '  <rect x="86" y="56" width="' + afterW + '" height="22" rx="4" fill="#0f766e" />'
      + '  <text x="' + (92 + afterW) + '" y="72" font-size="12" font-weight="800" fill="#0f766e">' + formatMan(res.afterOtaFee) + '</text>'
      + '  <text x="12" y="106" font-size="12" font-weight="800" fill="#14332d">年間手数料削減（純利益増分）：＋' + formatMan(res.annualProfitLift) + '</text>'
      + '</svg>';
  }

  function renderCumSvg(res) {
    var maxVal = Math.max(res.threeYearLift, 10000);
    var years = [1, 2, 3];
    var bars = '';
    for (var i = 0; i < years.length; i++) {
      var yr = years[i];
      var val = res.annualProfitLift * yr;
      var x = 44 + i * 102;
      var h = Math.max(16, Math.round((val / maxVal) * 68));
      var y = 92 - h;
      bars += ''
        + '<rect x="' + x + '" y="' + y + '" width="62" height="' + h + '" rx="6" fill="' + (yr === 3 ? '#14332d' : '#0f766e') + '" />'
        + '<text x="' + (x + 31) + '" y="' + (y - 5) + '" text-anchor="middle" font-size="11.5" font-weight="800" fill="#1c1917">' + formatMan(val) + '</text>'
        + '<text x="' + (x + 31) + '" y="110" text-anchor="middle" font-size="11.5" font-weight="700" fill="#57534e">' + yr + '年累積</text>';
    }
    document.getElementById('cumChartWrap').innerHTML = ''
      + '<svg viewBox="0 0 360 120" role="img" aria-label="1年から3年累積の増益インパクト">'
      + '  <rect x="0" y="0" width="360" height="120" fill="#ffffff" rx="8" />'
      + bars
      + '</svg>';
  }

  function updateResult() {
    var input = {
      rooms: document.getElementById('roomsSelect').value,
      adr: document.getElementById('adrSelect').value,
      occupancy: document.getElementById('occSelect').value,
      otaRatio: document.getElementById('otaRatioSelect').value,
      otaFeeRate: document.getElementById('otaFeeSelect').value,
      shiftPoints: document.getElementById('shiftSelect').value
    };
    var res = Calc.simulate(input);

    document.getElementById('resTierBadge').textContent = res.facilityTier;
    document.getElementById('resHeroLine').textContent = '直予約 +' + res.effectiveShift + 'pt シフトで年間 約' + formatMan(res.annualProfitLift) + ' の純利益増分（3年累積 約' + formatMan(res.threeYearLift) + '）';

    document.getElementById('kpiAnnualLift').textContent = formatMan(res.annualProfitLift);
    document.getElementById('kpiMonthlyLift').textContent = '月間目安 ' + formatMan(res.monthlyProfitLift);
    document.getElementById('kpiThreeYear').textContent = formatMan(res.threeYearLift);
    document.getElementById('kpiCurrentFee').textContent = formatMan(res.currentOtaFee);
    document.getElementById('kpiAnnualRev').textContent = '年間売上 ' + formatMan(res.annualRevenue);
    document.getElementById('kpiAfterDirect').textContent = res.afterDirectRatio + '%';
    document.getElementById('kpiAfterOta').textContent = 'OTA比率 ' + res.afterOtaRatio + '%';

    renderFeeSvg(res);
    renderCumSvg(res);

    var aList = document.getElementById('actionsList');
    aList.innerHTML = '';
    for (var i = 0; i < res.actions.length; i++) {
      var li = document.createElement('li');
      li.textContent = res.actions[i];
      aList.appendChild(li);
    }

    var rList = document.getElementById('rationaleList');
    rList.innerHTML = '';
    for (var j = 0; j < res.rationale.length; j++) {
      var rli = document.createElement('li');
      rli.textContent = res.rationale[j];
      rList.appendChild(rli);
    }

    if (!state.trackedResult) {
      state.trackedResult = true;
      track('sim_result_view', input);
    }
  }

  function init() {
    state.isDemo = detectDemoMode();
    applyDemoIsolation();

    ['roomsSelect', 'adrSelect', 'occSelect', 'otaRatioSelect', 'otaFeeSelect', 'shiftSelect'].forEach(function (id) {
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
    ['saunaMediaLink', 'b2bConsultLink'].forEach(function (id) {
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
