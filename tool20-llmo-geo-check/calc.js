(function (global, factory) {
  if (typeof module === 'object' && typeof module.exports === 'object') {
    module.exports = factory();
  } else {
    global.LlmoGeoCalc = factory();
  }
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  var SCORE_LLMS = { both: 18, basic: 10, none: 0, unknown: 4 };
  var SCORE_JSONLD = { full: 18, partial: 10, none: 0, unknown: 4 };
  var SCORE_ROBOTS = { open: 16, default: 10, blocked: 2, unknown: 6 };
  var SCORE_FAQ = { rich: 18, some: 10, sparse: 2 };
  var SCORE_CITE = { accurate: 16, partial: 9, wrong_or_missing: 0, unchecked: 5 };
  var SCORE_LTV_BASE = { saas_b2b: 14, pro_clinic: 14, agency_oem: 14, other_b2b: 14 };

  var SEGMENT_META = {
    saas_b2b: {
      name: 'B2B SaaS・IT受託・コンサル・法人研修',
      ltvHint: '1契約LTV 50〜300万円レンジ（AI経由の有効商談1〜2件で基盤投資を回収しやすい領域）'
    },
    pro_clinic: {
      name: '士業法人・自費診療クリニック・高単価住宅',
      ltvHint: '顧客LTV 20〜200万円レンジ（「地域×専門性」の正確引用が選ばれる決め手）'
    },
    agency_oem: {
      name: 'Web制作会社・SEO支援・広告代理店（OEM検討）',
      ltvHint: 'クライアントHP制作・保守の2段目アップセル商材（ホワイトラベル再販）に最適'
    },
    other_b2b: {
      name: 'その他法人・自社メディア運営',
      ltvHint: 'まず最小コストで公式情報の機械可読基盤を固めるフェーズに最適'
    }
  };

  function evaluate(input) {
    var llmsTxt = SCORE_LLMS[input.llmsTxt] !== undefined ? input.llmsTxt : 'none';
    var jsonLd = SCORE_JSONLD[input.jsonLd] !== undefined ? input.jsonLd : 'partial';
    var robotsAi = SCORE_ROBOTS[input.robotsAi] !== undefined ? input.robotsAi : 'default';
    var faqCompare = SCORE_FAQ[input.faqCompare] !== undefined ? input.faqCompare : 'some';
    var citationRisk = SCORE_CITE[input.citationRisk] !== undefined ? input.citationRisk : 'unchecked';
    var segmentLtv = SEGMENT_META[input.segmentLtv] ? input.segmentLtv : 'saas_b2b';

    var sLlms = SCORE_LLMS[llmsTxt];
    var sJson = SCORE_JSONLD[jsonLd];
    var sRobots = SCORE_ROBOTS[robotsAi];
    var sFaq = SCORE_FAQ[faqCompare];
    var sCite = SCORE_CITE[citationRisk];
    var sBase = SCORE_LTV_BASE[segmentLtv];

    var totalScore = Math.max(0, Math.min(100, sLlms + sJson + sRobots + sFaq + sCite + sBase));

    // 4軸正規化スコア (0〜100)
    var axisLlms = Math.round((sLlms / 18) * 100);
    var axisSchema = Math.round((sJson / 18) * 100);
    var axisCrawlFaq = Math.round(((sRobots + sFaq) / 34) * 100);
    var axisCiteSafety = Math.round((sCite / 16) * 100);

    // 設計書1-1の6カテゴリ100点スコア別推奨ロジックに完全準拠
    var tierKey = 'take';
    var tierBadge = '';
    var tierName = '';
    var tierSummary = '';
    var priceGuide = '';
    if (totalScore <= 40) {
      tierKey = 'matsu';
      tierBadge = '緊急改善・引用リスク大（0〜40点）';
      tierName = '【松・推奨】LLMO/GEO 技術基盤一式実装＋月次AI引用観測伴走';
      tierSummary = '主要AIから自社情報が不可視、または旧情報・誤回答が起きやすい状態です。llms.txt・JSON-LD主要6種・FAQ構造化の一式実装に加え、月次の4大AI定点観測で誤回答を継続監視する体制が最適です。';
      priceGuide = '標準定価：初期 ¥180,000＋月額 ¥60,000/月（パイロット先着枠：初期 ¥140,000＋月額 ¥50,000/月）';
    } else if (totalScore <= 60) {
      tierKey = 'take';
      tierBadge = '基盤未整備・伸びしろ大（41〜60点）';
      tierName = '【竹・本命推奨】LLMO/GEO 技術基盤一式実装パック';
      tierSummary = 'サイト資産はある一方、AI向けの正規案内（llms.txt）や構造化データ（JSON-LD）が不足し、比較検討質問で競合に引用負けしやすい段階です。一式実装＋30日後再観測で最速で基盤を固めるのが高効率です。';
      priceGuide = '標準定価：初期 ¥180,000 買い切り（パイロット先着枠：¥140,000・30日後再観測1回込）';
    } else if (totalScore <= 75) {
      tierKey = 'ume';
      tierBadge = '基礎あり・ボトルネック特定期（61〜75点）';
      tierName = '【梅・入口推奨】AI検索（LLMO/GEO）健康診断＆改善設計書';
      tierSummary = '一定の基礎整備は進んでいるため、まずは4大AI×20クエリの現状引用観測と技術監査でピンポイントの欠落箇所を特定するのが合理的です（30日以内に竹・松へ移行時は梅費用を初期へ100%充当）。';
      priceGuide = '標準定価：¥50,000 買い切り（パイロット先着枠：¥35,000・30日以内本実装移行で全額充当）';
    } else {
      tierKey = 'light';
      tierBadge = '高水準・維持＆定点観測期（76〜100点）';
      tierName = '【ライト保守推奨】月次AI引用観測＆llms.txt差分保守';
      tierSummary = '技術基盤は高水準です。モデル更新や料金改定に伴うハルシネーション（誤回答）を防ぐため、月次定点観測レポートとllms.txt/JSON-LDの軽微保守で優位性を維持しましょう。';
      priceGuide = '標準定価：月額 ¥30,000/月（4大AI×20クエリ月次観測＋誤回答アラート＋月1回ファイル更新）';
    }

    var riskLevel = totalScore <= 40 ? '高（AI不可視・誤回答リスク大）'
      : totalScore <= 60 ? '中〜高（非指名比較で機会損失）'
      : totalScore <= 75 ? '中（一部スキーマ・FAQ不足）'
      : '低（定期観測で鮮度維持）';

    var actions = [];
    if (llmsTxt === 'none' || llmsTxt === 'unknown') {
      actions.push('独自ドメイン直下に /llms.txt と /llms-full.txt を新設し、主力サービス・最新料金・FAQ・対象外範囲をAI可読Markdownで明示する');
    } else if (llmsTxt === 'basic') {
      actions.push('既存の /llms.txt に加え、事例・料金条件・禁止事項まで網羅した /llms-full.txt を整備し更新日を明記する');
    } else {
      actions.push('設置済みの /llms.txt・/llms-full.txt を料金改定・新機能追加のたびに月次同期し、古い情報の残存を防ぐ');
    }

    if (jsonLd !== 'full') {
      actions.push('主要10ページへ JSON-LD 主要6種（Organization / Service / Product / FAQPage / Article 等）を構文エラー0件で実装する');
    } else {
      actions.push('既存JSON-LDの価格・サービス説明と本文テキストの一致を定期検証し、構造化データの鮮度を維持する');
    }

    if (robotsAi === 'blocked' || robotsAi === 'unknown') {
      actions.push('robots.txt とWAF設定を点検し、公開ページへの主要AIクローラ（GPTBot / PerplexityBot / ClaudeBot 等）到達を確認する');
    } else if (faqCompare !== 'rich') {
      actions.push('画像・PDF内に埋もれた料金表・比較表・FAQをテキストHTML化し、AIが1段落で正確に引用できる構成へ改修する');
    } else {
      actions.push('4大AI（ChatGPT / Gemini / Perplexity / Google AIO）× 定点20〜30クエリで月次引用観測を回し、競合露出と誤回答を即時検知する');
    }

    return {
      totalScore: totalScore,
      riskLevel: riskLevel,
      axisLlms: axisLlms,
      axisSchema: axisSchema,
      axisCrawlFaq: axisCrawlFaq,
      axisCiteSafety: axisCiteSafety,
      tierKey: tierKey,
      tierBadge: tierBadge,
      tierName: tierName,
      tierSummary: tierSummary,
      priceGuide: priceGuide,
      segmentName: SEGMENT_META[segmentLtv].name,
      ltvHint: SEGMENT_META[segmentLtv].ltvHint,
      actions: actions
    };
  }

  return {
    evaluate: evaluate,
    SEGMENT_META: SEGMENT_META
  };
});
