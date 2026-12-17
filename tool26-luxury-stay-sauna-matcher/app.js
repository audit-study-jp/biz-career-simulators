(function () {
  'use strict';

  var Calc = window.LuxuryStayCalc;
  if (!Calc) return;

  var DEFAULT_CONFIG = {
    appId: 'tool26-luxury-stay-sauna-matcher',
    modeConfig: {
      demoFallbackNotice: {
        badge: 'デモモード表示中（宿泊メディア・施設提案用クリーン画面）',
        headline: '診断条件に一致する冬旅・客室サウナ宿ガイド（デモ枠）',
        body: '※デモモード：通常公開版では、診断結果（エリア・同行者・重視軸・予算帯）に合わせて自社お宿メディアの該当特集記事および比較ガイドへ自然にご案内します。',
        ctaLabel: '条件に合う宿の比較ガイドを見る（デモボタン）'
      }
    },
    links: {
      sauna: {
        top: { label: 'サウなお宿｜客室サウナ付きの宿を探す', url: 'https://saunaoyado.com/' },
        kanto_chiba: { label: 'サウなお宿｜千葉で客室サウナ付きの宿を選ぶ', url: 'https://saunaoyado.com/articles/chiba-sauna-rooms.html' },
        hokkaido: { label: 'サウなお宿｜北海道・東北の客室サウナ付き宿', url: 'https://saunaoyado.com/articles/hokkaido-tohoku-sauna-rooms.html' },
        nagano: { label: 'サウなお宿｜軽井沢・信州の客室サウナ付き宿', url: 'https://saunaoyado.com/articles/karuizawa-sauna-rooms.html' },
        kansai: { label: 'サウなお宿｜関西エリアの客室サウナ付き宿', url: 'https://saunaoyado.com/area/kansai.html' },
        under30: { label: 'サウなお宿｜1泊3万円未満のコスパ客室サウナ宿', url: 'https://saunaoyado.com/articles/budget-under-30000.html' },
        mid30_50: { label: 'サウなお宿｜1泊3万〜5万円の客室サウナ宿', url: 'https://saunaoyado.com/articles/budget-30000-50000.html' },
        high50: { label: 'サウなお宿｜1泊5万円以上の贅沢客室サウナ宿', url: 'https://saunaoyado.com/articles/budget-over-50000.html' },
        couple: { label: 'サウなお宿｜カップルにおすすめの客室サウナ宿', url: 'https://saunaoyado.com/articles/couples-sauna-rooms.html' },
        group: { label: 'サウなお宿｜大人数・グループ向け貸切サウナ宿', url: 'https://saunaoyado.com/articles/large-group-sauna-rooms.html' },
        onsen: { label: 'サウなお宿｜温泉露天風呂×客室サウナの宿', url: 'https://saunaoyado.com/articles/onsen-roten-sauna-rooms.html' }
      },
      kazoku: {
        top: { label: 'かぞくお宿｜子連れ・三世代向け温泉宿を探す', url: 'https://kazokuoyado.com/' },
        kanto_chiba: { label: 'かぞくお宿｜関東の子連れ・家族向け温泉宿', url: 'https://kazokuoyado.com/articles/kanto-onsen-family-ryokan.html' },
        hokkaido: { label: 'かぞくお宿｜北海道（登別・定山渓）の家族温泉宿', url: 'https://kazokuoyado.com/articles/hokkaido-noboribetsu-jozankei-family-onsen.html' },
        nagano: { label: 'かぞくお宿｜那須・軽井沢の家族向け温泉宿', url: 'https://kazokuoyado.com/articles/nasu-karuizawa-family.html' },
        kansai: { label: 'かぞくお宿｜関西・四国の家族向け温泉宿', url: 'https://kazokuoyado.com/articles/kansai-shikoku-family-ryokan.html' },
        room_dining: { label: 'かぞくお宿｜夕朝とも部屋食で安心の温泉宿', url: 'https://kazokuoyado.com/articles/in-room-both-dining-ryokan.html' },
        three_gen: { label: 'かぞくお宿｜三世代・二間続きで泊まれる温泉宿', url: 'https://kazokuoyado.com/articles/three-generation-futama-rooms.html' }
      },
      shiori: {
        top: { label: '遠征係のしおり｜宿エリア＆移動の比較noteを見る', url: 'https://note.com/hikakumemo_lab' },
        winter: { label: '遠征係のしおり｜冬旅・遠征の宿選び比較ガイド（note）', url: 'https://note.com/hikakumemo_lab/n/n7c729a088d01' }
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
    var badge = document.getElementById('ctaBadge');
    var heading = document.getElementById('ctaHeading');
    var body = document.getElementById('ctaBody');
    var actions = document.getElementById('ctaActions');
    var note = document.getElementById('ctaNote');
    if (badge) badge.textContent = n.badge;
    if (heading) heading.textContent = n.headline;
    if (body) body.textContent = n.body;
    if (actions) {
      actions.innerHTML = '';
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-disabled';
      btn.disabled = true;
      btn.textContent = n.ctaLabel;
      actions.appendChild(btn);
    }
    if (note) note.textContent = '※デモモードのため外部リンク・PR導線を非表示にしています。';
  }

  function renderBudgetSvg(bd) {
    var items = [
      { label: '宿泊費', val: bd.stay, color: '#1e3a5f' },
      { label: '移動・交通', val: bd.travel, color: '#0f766e' },
      { label: '食事追加', val: bd.diningExtra, color: '#b45309' },
      { label: '現地予備', val: bd.buffer, color: '#64748b' }
    ];
    var maxVal = Math.max(bd.stay, 10000);
    var bars = '';
    for (var i = 0; i < items.length; i++) {
      var y = 14 + i * 28;
      var w = Math.max(18, Math.round((items[i].val / maxVal) * 185));
      bars += ''
        + '<text x="10" y="' + (y + 14) + '" font-size="12" font-weight="700" fill="#334155">' + items[i].label + '</text>'
        + '<rect x="86" y="' + y + '" width="' + w + '" height="18" rx="4" fill="' + items[i].color + '" />'
        + '<text x="' + (92 + w) + '" y="' + (y + 14) + '" font-size="12" font-weight="800" fill="#1c1917">¥' + items[i].val.toLocaleString('ja-JP') + '</text>';
    }
    document.getElementById('budgetChartWrap').innerHTML = ''
      + '<svg viewBox="0 0 360 130" role="img" aria-label="1人あたり予算配分グラフ">'
      + '  <rect x="0" y="0" width="360" height="130" fill="#ffffff" rx="8" />'
      + bars
      + '</svg>';
  }

  function renderAxesSvg(axes) {
    var items = [
      { label: 'プライベート感', val: axes.privacy, color: '#1e3a5f' },
      { label: 'サウナ・温泉', val: axes.bath, color: '#0f766e' },
      { label: '食事満足度', val: axes.dining, color: '#b45309' },
      { label: '予算効率', val: axes.efficiency, color: '#0369a1' }
    ];
    var bars = '';
    for (var i = 0; i < items.length; i++) {
      var y = 14 + i * 28;
      var w = Math.round((items[i].val / 100) * 185);
      bars += ''
        + '<text x="10" y="' + (y + 14) + '" font-size="12" font-weight="700" fill="#334155">' + items[i].label + '</text>'
        + '<rect x="104" y="' + y + '" width="185" height="18" rx="4" fill="#e2e8f0" />'
        + '<rect x="104" y="' + y + '" width="' + w + '" height="18" rx="4" fill="' + items[i].color + '" />'
        + '<text x="296" y="' + (y + 14) + '" font-size="12" font-weight="800" fill="#1c1917">' + items[i].val + '点</text>';
    }
    document.getElementById('axesChartWrap').innerHTML = ''
      + '<svg viewBox="0 0 360 130" role="img" aria-label="冬旅4軸満足度バランスグラフ">'
      + '  <rect x="0" y="0" width="360" height="130" fill="#ffffff" rx="8" />'
      + bars
      + '</svg>';
  }

  function updateResult() {
    var input = {
      area: document.getElementById('areaSelect').value,
      companion: document.getElementById('companionSelect').value,
      priority: document.getElementById('prioritySelect').value,
      budget: document.getElementById('budgetSelect').value
    };
    var res = Calc.diagnose(input);

    document.getElementById('resConditionBadge').textContent = res.areaLabel + ' × ' + res.companionLabel;
    document.getElementById('resStyleName').textContent = res.styleName;
    document.getElementById('kpiScore').textContent = res.cospaScore + '点 / 100';
    document.getElementById('kpiStayPerPerson').textContent = '¥' + res.breakdown.stay.toLocaleString('ja-JP');
    document.getElementById('kpiStayGroup').textContent = res.headcount + '名合計 ¥' + res.breakdown.groupStayTotal.toLocaleString('ja-JP');
    document.getElementById('kpiTotalPerPerson').textContent = '¥' + res.breakdown.perPersonTotal.toLocaleString('ja-JP');
    document.getElementById('kpiTotalGroup').textContent = res.headcount + '名合計 ¥' + res.breakdown.groupTotal.toLocaleString('ja-JP');
    document.getElementById('kpiExtras').textContent = '¥' + (res.breakdown.travel + res.breakdown.diningExtra + res.breakdown.buffer).toLocaleString('ja-JP');

    renderBudgetSvg(res.breakdown);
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
      var saunaItem = links.sauna[res.routing.saunaKey] || links.sauna.top;
      var kazokuItem = links.kazoku[res.routing.kazokuKey] || links.kazoku.top;
      var shioriItem = links.shiori.winter || links.shiori.top;

      var primaryItem = res.routing.primaryMedia === 'kazoku' ? kazokuItem : saunaItem;
      var secondaryItem = res.routing.primaryMedia === 'kazoku' ? saunaItem : kazokuItem;

      var pEl = document.getElementById('primaryGuideLink');
      var sEl = document.getElementById('secondaryGuideLink');
      var nEl = document.getElementById('shioriGuideLink');
      if (pEl) {
        pEl.href = primaryItem.url;
        pEl.textContent = '★おすすめ比較：' + primaryItem.label + ' →';
      }
      if (sEl) {
        sEl.href = secondaryItem.url;
        sEl.textContent = 'あわせて比較：' + secondaryItem.label + ' →';
      }
      if (nEl) {
        nEl.href = shioriItem.url;
        nEl.textContent = shioriItem.label + ' →';
      }
    }

    if (!state.trackedResult) {
      state.trackedResult = true;
      track('sim_result_view', { area: input.area, companion: input.companion, priority: input.priority, budget: input.budget });
    }
  }

  function init() {
    state.isDemo = detectDemoMode();
    applyDemoIsolation();

    var ids = ['areaSelect', 'companionSelect', 'prioritySelect', 'budgetSelect'];
    for (var i = 0; i < ids.length; i++) {
      var el = document.getElementById(ids[i]);
      if (el) el.addEventListener('change', updateResult);
    }
    var btn = document.getElementById('diagnoseBtn');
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

    ['primaryGuideLink', 'secondaryGuideLink', 'shioriGuideLink'].forEach(function (id) {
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
