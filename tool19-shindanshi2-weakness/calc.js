(function (global, factory) {
  if (typeof module === 'object' && typeof module.exports === 'object') {
    module.exports = factory();
  } else {
    global.Shindanshi2Calc = factory();
  }
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  var CASE_META = {
    case1: {
      name: '事例Ⅰ（組織・人事）',
      tip: '与件の時系列（創業期→現在→将来）と「さちのか（採用・配置・能力開発・評価報酬）」の切り口を必ず対応させましょう。'
    },
    case2: {
      name: '事例Ⅱ（マーケ・流通）',
      tip: '「誰に・何を・どのように・効果（売上/客単価/リピート向上）」の4要素を与件の地域資源・強みと接続して書き切りましょう。'
    },
    case3: {
      name: '事例Ⅲ（生産・技術）',
      tip: '「現場のボトルネック原因→DR/標準化/IT化などの具体策→QCD改善効果」を1文の中で途切れさせず繋げましょう。'
    },
    case4: {
      name: '事例Ⅳ（財務・会計）',
      tip: '第1問の経営分析と記述設問は、安全性・効率性・収益性の指標数値を与件の事業背景と必ず結びつけて記述しましょう。'
    }
  };

  var TYPE_META = {
    1: {
      code: 'Type 1',
      name: '与件根拠の抜け漏れ修正型',
      summary: '知識や一般論は書ける一方、対象企業固有の強み・制約条件の引用が抜けて得点を取りこぼしやすいタイプです。設問対応付けのマーク手順を固定すると点数が一気に安定します。',
      actions: [
        '与件読解時に「強み・機会・制約・社長の想い」を4色（または4記号）でマーキングし、設問番号を余白へ紐づける',
        '骨子作成時に「この答案はどの段落の事実を使ったか」を各設問最低2箇所チェックする',
        '書き終えた答案から「どの企業にも当てはまる一般語」を削り、与件の固有名詞へ置換する'
      ]
    },
    2: {
      code: 'Type 2',
      name: '因果ロジック接続強化型',
      summary: '施策自体は妥当でも「なぜその施策で課題解決・売上向上に繋がるのか」の因果の橋渡しが飛んでしまいやすいタイプです。「〜により〜を図り、〜へ繋げる」の接続型を徹底しましょう。',
      actions: [
        'すべての助言設問を「①具体策（与件活用）→②中間効果→③最終目的（売上・収益・競争力）」の3段因果で書く',
        '1答案につき最低1つ以上、因果接続語（「により」「ことで」「図り」「繋げ」）を意図的に入れる',
        '下の100字チェッカーで自分の過去問答案を点検し、施策止まりになっている文末を効果明示へ書き換える'
      ]
    },
    3: {
      code: 'Type 3',
      name: '多面性（切り口2本柱）拡張型',
      summary: '1つのアイデアを丁寧に書きすぎてしまい、採点基準に複数用意された別切り口（例：新規×既存、ハード×ソフト、短期×長期）の加点を取り逃がしやすいタイプです。',
      actions: [
        '100字答案では「①〜、②〜」のように必ず2つ以上の切り口を50字×2で並べる型を基本にする',
        '設問解釈の段階で「組織面と人事面」「顧客面と社内体制面」など対になる2軸をメモしてから与件を読む',
        '1要素あたりの形容詞を削り、切り口の数を1つ増やす圧縮訓練を1日2設問行う'
      ]
    },
    4: {
      code: 'Type 4',
      name: '80分骨子＆100字圧縮型',
      summary: '前半の分析に時間を使いすぎる、または100字に収める推敲でタイムロスが起きているタイプです。35分切替ルールと体言止め・圧縮テンプレートで全設問を安定完走できます。',
      actions: [
        '開始35分で必ず骨子作成を打ち切り、残り45分で全設問を均等配分して書き切るタイムテーブルを固定する',
        '「〜することが重要である」「〜と考えられる」等の冗長表現を全面禁止し、1文あたり15〜20字圧縮する',
        '下の100字チェッカーで80〜100字に一発で収めるリライト練習を週5問行う'
      ]
    }
  };

  var CAUSAL_WORDS = ['ため', 'により', 'ことで', '図り', '繋げ', 'つなげ', '向上', '強化', '実現', '防止', '改善', '拡大', '狙い', '高め', '促進'];
  var MULTI_SIGNALS = ['①', '②', '③', '・', 'および', '及び', 'また', 'さらに', '更に', '加え', '一方', '両面', 'と、'];

  function clamp(v) {
    return Math.max(20, Math.min(95, Math.round(v)));
  }

  function evaluate(input) {
    var stage = input.stage || 'retake';
    var weakCase = CASE_META[input.weakCase] ? input.weakCase : 'case2';
    var scoreBand = input.scoreBand || 'rankC';
    var timeSplit = input.timeSplit || 'm25_40';
    var lossPattern = input.lossPattern || 'weakCausal';
    var feedbackMethod = input.feedbackMethod || 'fuzoroi';

    var bandBase = scoreBand === 'rankB' ? 74 : scoreBand === 'rankC' ? 58 : 42;
    var stageAdj = stage === 'retake' ? 4 : stage === 'passed1' ? 0 : -4;

    var evidenceScore = bandBase + stageAdj;
    var causalScore = bandBase + stageAdj;
    var multiScore = bandBase + stageAdj;
    var timeScore = bandBase + stageAdj;

    if (weakCase === 'case1') { multiScore -= 6; evidenceScore -= 4; }
    if (weakCase === 'case2') { causalScore -= 6; evidenceScore -= 4; }
    if (weakCase === 'case3') { causalScore -= 6; timeScore -= 4; }
    if (weakCase === 'case4') { timeScore -= 8; evidenceScore -= 2; }

    if (timeSplit === 'lt25') { evidenceScore -= 12; timeScore += 4; }
    if (timeSplit === 'm25_40') { timeScore += 10; }
    if (timeSplit === 'gt40') { timeScore -= 18; multiScore -= 4; }

    if (lossPattern === 'noEvidence') { evidenceScore -= 18; }
    if (lossPattern === 'weakCausal') { causalScore -= 18; }
    if (lossPattern === 'narrowView') { multiScore -= 18; }
    if (lossPattern === 'charLimit') { timeScore -= 14; causalScore -= 6; }

    if (feedbackMethod === 'cram') { causalScore += 4; }
    if (feedbackMethod === 'studyGroup') { multiScore += 4; }

    evidenceScore = clamp(evidenceScore);
    causalScore = clamp(causalScore);
    multiScore = clamp(multiScore);
    timeScore = clamp(timeScore);

    var overallScore = Math.round((evidenceScore + causalScore + multiScore + timeScore) / 4);

    // 4タイプ判定（要件書2-3厳密準拠）
    var typeNum = 2;
    if (lossPattern === 'noEvidence') {
      typeNum = 1;
    } else if (lossPattern === 'weakCausal') {
      typeNum = 2;
    } else if (lossPattern === 'narrowView') {
      typeNum = 3;
    } else if (timeSplit === 'gt40' || lossPattern === 'charLimit') {
      typeNum = 4;
    } else {
      typeNum = 4;
    }

    var typeInfo = TYPE_META[typeNum];
    var caseInfo = CASE_META[weakCase];
    var planMin = timeSplit === 'lt25' ? 32 : timeSplit === 'gt40' ? 35 : 35;
    var writeMin = 80 - planMin;

    return {
      weakCase: weakCase,
      weakCaseName: caseInfo.name,
      caseTip: caseInfo.tip,
      evidenceScore: evidenceScore,
      causalScore: causalScore,
      multiScore: multiScore,
      timeScore: timeScore,
      overallScore: overallScore,
      typeNum: typeNum,
      typeCode: typeInfo.code,
      typeName: typeInfo.name,
      typeSummary: typeInfo.summary,
      planMin: planMin,
      writeMin: writeMin,
      actions: [
        caseInfo.tip,
        typeInfo.actions[0],
        typeInfo.actions[1]
      ],
      extraAction: typeInfo.actions[2]
    };
  }

  function analyzeAnswerText(rawText) {
    var text = String(rawText || '').replace(/\r?\n/g, '').trim();
    var length = text.length;
    var rangeStatus = 'empty';
    var rangeLabel = '答案を入力するとリアルタイム判定します（目安：80〜100字）';
    if (length > 0 && length < 80) {
      rangeStatus = 'short';
      rangeLabel = 'やや短め（' + length + '字）：根拠や効果の切り口をもう1要素足せます';
    } else if (length >= 80 && length <= 100) {
      rangeStatus = 'optimal';
      rangeLabel = '適正ベスト範囲（' + length + '字 / 80〜100字）：本番100字設問に最適';
    } else if (length >= 101 && length <= 120) {
      rangeStatus = 'warn';
      rangeLabel = '許容やや長め（' + length + '字 / 101〜120字）：100字制限なら10〜20字圧縮を推奨';
    } else if (length > 120) {
      rangeStatus = 'over';
      rangeLabel = '文字数超過（' + length + '字）：100〜120字枠から溢れる恐れあり。冗長語を削りましょう';
    }

    var matchedCausal = CAUSAL_WORDS.filter(function (w) { return text.indexOf(w) !== -1; });
    var matchedMulti = MULTI_SIGNALS.filter(function (w) { return text.indexOf(w) !== -1; });

    return {
      length: length,
      rangeStatus: rangeStatus,
      rangeLabel: rangeLabel,
      causalHits: matchedCausal,
      causalOk: matchedCausal.length >= 1,
      multiHits: matchedMulti,
      multiOk: matchedMulti.length >= 1
    };
  }

  return {
    evaluate: evaluate,
    analyzeAnswerText: analyzeAnswerText,
    CASE_META: CASE_META,
    TYPE_META: TYPE_META
  };
});
