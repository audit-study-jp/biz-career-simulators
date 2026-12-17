(function (global, factory) {
  if (typeof module === 'object' && typeof module.exports === 'object') {
    module.exports = factory();
  } else {
    global.TaxAiCheckCalc = factory();
  }
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  var SUBJECT_META = {
    zaimuhyo: {
      name: '財務諸表論',
      calcRatio: 50,
      theoryRatio: 50,
      focusTip: '会計基準の「なぜその処理をするのか（趣旨）」を1行で言語化してから結論を書く訓練を徹底しましょう。'
    },
    shohizei: {
      name: '消費税法',
      calcRatio: 55,
      theoryRatio: 45,
      focusTip: '取引ごとの課税区分（課税・非課税・免税・不課税）と適用要件を3ステップで結論先出しする型を固めましょう。'
    },
    hojinzei: {
      name: '法人税法',
      calcRatio: 60,
      theoryRatio: 40,
      focusTip: '別表四・五の計算スピードを保ちつつ、Aランク個別理論の柱挙げを5分以内で設計する習慣をつけましょう。'
    },
    sozoku: {
      name: '相続税法',
      calcRatio: 55,
      theoryRatio: 45,
      focusTip: '特例（小規模宅地等・配偶者控除等）の適用要件と計算上の端数・評価手順をセットで整理しましょう。'
    },
    other_tax: {
      name: 'その他税法',
      calcRatio: 40,
      theoryRatio: 60,
      focusTip: '条文の要件・効果・例外を階層構造で覚え、事例設問で使う条文番号とキーワードを即座に引ける状態にしましょう。'
    }
  };

  var STAGE_BASE = { first: 15, second: 30, multi: 20 };
  var HOURS_BASE = { lt10: 10, h10_18: 22, h18_25: 32, gt25: 38 };
  var RECALL_BASE = { under30: 5, p30_60: 15, p60_85: 25, over85: 32 };
  var RECALL_AIFIT = { under30: 20, p30_60: 35, p60_85: 45, over85: 50 };
  var WEAKNESS_AIFIT = { memorize: 20, apply: 45, time: 35, selfcheck: 50 };
  var ENV_AIFIT = { none: 25, cram_slow: 20, cram_fast: 5 };

  var TYPE_META = {
    A: {
      code: 'Type A',
      name: '理論あてはめ強化型',
      summary: '知識のインプットは進んでいる一方、事例設問へのあてはめ精度や「合格水準との差分確認」が最大の伸びしろです。書いた直後の即時フィードバックで得点効率が一気に跳ね上がります。',
      actions: [
        '週2回は「結論→適用要件→設問事実のあてはめ」の3段構成で300〜400字のミニ答案を書き切る',
        '模範解答の丸暗記ではなく「採点基準の必須キーワードが何個入ったか」を毎答案チェックする',
        '自己採点で迷う表現を放置せず、第三者視点またはAI添削で即時修正サイクルを回す'
      ]
    },
    B: {
      code: 'Type B',
      name: '条文暗記先行型',
      summary: 'まずは重要理論（Aランク）の白紙再現率を6割超へ引き上げる段階です。闇雲な全文暗記ではなく、見出し・要件キーワードの骨格から固めることで最短で答案が書けるようになります。',
      actions: [
        'Aランク重要理論を15〜20題に絞り、毎日15分の「見出し＋キーワード白紙再現テスト」を固定化する',
        '条文丸暗記の前に「制度の趣旨を自分の言葉で1文にする」ステップを挟み記憶の定着率を上げる',
        '週1回は1題だけ時間を計って清書し、記憶の抜けと記述スピードの現在地を可視化する'
      ]
    },
    C: {
      code: 'Type C',
      name: '時間配分・構成圧縮型',
      summary: '知識量はあるのに本試験時間内に書き切れず、結論や重要要件を落としてしまうタイプです。書き始める前の「3分骨子メモ」と字数圧縮の型を作るだけで失点が激減します。',
      actions: [
        '理論問題を見たら即書き始めず、最初の3分で「柱・キーワード・配分時間」を余白に固定する',
        '1問あたりのタイムリミットを超えたら未完でも結論1行を書いて次問へ移る損切りルールを徹底する',
        '冗長な前置きを削り、採点キーワードを前半2行に集約する圧縮リライトを週3題行う'
      ]
    },
    D: {
      code: 'Type D',
      name: '直前アウトプット量産型',
      summary: '基礎力・再現精度ともに高水準です。ここからは本試験と同じ120分通し演習と、マイナー論点・ひねり事例への対応力を高めるアウトプット量産フェーズに入ります。',
      actions: [
        '週1回は計算＋理論の120分通し演習を実施し、時間配分のブレを±3分以内に安定させる',
        '過去問・答練の「初見の事例切り口」だけを抽出した弱点ノートを作り直前回転用にする',
        '書いた答案を即日で客観評価にかけ、取りこぼしやすい例外要件の抜けをゼロに近づける'
      ]
    }
  };

  function evaluate(input) {
    var subject = SUBJECT_META[input.subject] ? input.subject : 'zaimuhyo';
    var studyStage = STAGE_BASE[input.studyStage] !== undefined ? input.studyStage : 'first';
    var weeklyHours = HOURS_BASE[input.weeklyHours] !== undefined ? input.weeklyHours : 'h10_18';
    var theoryRecall = RECALL_BASE[input.theoryRecall] !== undefined ? input.theoryRecall : 'p30_60';
    var weakness = WEAKNESS_AIFIT[input.weakness] !== undefined ? input.weakness : 'apply';
    var feedbackEnv = ENV_AIFIT[input.feedbackEnv] !== undefined ? input.feedbackEnv : 'none';

    var baseStage = STAGE_BASE[studyStage];
    var baseHours = HOURS_BASE[weeklyHours];
    var baseRecall = RECALL_BASE[theoryRecall];
    var readinessScore = Math.min(100, baseStage + baseHours + baseRecall);

    var aiFitRecall = RECALL_AIFIT[theoryRecall];
    var aiFitWeakness = WEAKNESS_AIFIT[weakness];
    var aiFitEnv = ENV_AIFIT[feedbackEnv];
    var aiFitScore = Math.min(100, aiFitRecall + aiFitWeakness + aiFitEnv);

    var typeKey = 'D';
    if (readinessScore >= 65 && theoryRecall === 'over85' && weakness !== 'time' && weakness !== 'memorize') {
      typeKey = 'D';
    } else if (weakness === 'apply' || weakness === 'selfcheck') {
      typeKey = 'A';
    } else if (theoryRecall === 'under30' || weakness === 'memorize') {
      typeKey = 'B';
    } else if (weakness === 'time') {
      typeKey = 'C';
    } else {
      typeKey = 'D';
    }

    var subj = SUBJECT_META[subject];
    var theoryRatio = subj.theoryRatio;
    if (theoryRecall === 'under30') {
      theoryRatio = Math.min(70, theoryRatio + 5);
    } else if (theoryRecall === 'over85') {
      theoryRatio = Math.max(30, theoryRatio - 5);
    }
    var calcRatio = 100 - theoryRatio;

    var typeInfo = TYPE_META[typeKey];
    var readinessLabel = readinessScore >= 75 ? '合格圏に肉薄（精度仕上げ期）'
      : readinessScore >= 55 ? '中盤戦・伸びしろ大（型定着期）'
      : '土台構築期（Aランク厳選期）';

    var aiFitLabel = aiFitScore >= 80 ? '非常に高い（即時添削の効き目が最大）'
      : aiFitScore >= 60 ? '高い（週2〜3回の答案確認で効率化）'
      : '標準（暗記定着後のアウトプット補助に有効）';

    return {
      subject: subject,
      subjectName: subj.name,
      readinessScore: readinessScore,
      readinessLabel: readinessLabel,
      aiFitScore: aiFitScore,
      aiFitLabel: aiFitLabel,
      typeKey: typeKey,
      typeCode: typeInfo.code,
      typeName: typeInfo.name,
      typeSummary: typeInfo.summary,
      calcRatio: calcRatio,
      theoryRatio: theoryRatio,
      subjectTip: subj.focusTip,
      actions: [
        subj.focusTip,
        typeInfo.actions[0],
        typeInfo.actions[1]
      ],
      extraAction: typeInfo.actions[2],
      showCpaTaxSample: subject === 'hojinzei' || subject === 'shohizei'
    };
  }

  return {
    evaluate: evaluate,
    SUBJECT_META: SUBJECT_META,
    TYPE_META: TYPE_META
  };
});
