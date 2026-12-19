(function () {
  "use strict";

  var Calc = window.Tool11Calc;

  /**
   * file:// 直開きや config.json 取得不可時でも動作するクリーン内蔵フォールバック設定
   * ※外部URLを含めない構成。通常配信時は ./config.json で実在ガイドルートを読み込む
   */
  var FALLBACK_CONFIG = {
    schemaVersion: "1.0.0",
    meta: {
      toolId: "tool11-nisa-lifeplan",
      version: "1.0.0",
      title: "新NISA・教育費・老後資金 家計バランス30秒診断シミュレーター",
      shortTitle: "新NISA・教育費・老後資金 家計バランス診断",
      tagline: "6問30秒で生活防衛・教育費・新NISA老後資金の最適3バケツ配分と65歳概算資産推移を可視化します。",
      updatedAt: "2026-12-16"
    },
    defaults: {
      ageBand: "30s",
      household: "child1_young",
      monthlyNisa: "1_3",
      cashReserve: "100_300",
      monthlySurplus: "3_5",
      priorityGoal: "education_first"
    },
    optionLabels: {
      ageBand: {
        "20s": "20代（運用期間 約35年）",
        "30s": "30代（運用期間 約28年）",
        "40s": "40代（運用期間 約20年）",
        "50s": "50代以上（運用期間 約12年）"
      },
      household: {
        single: "単身・夫婦のみ（教育費なし）",
        child1_young: "子ども1人（未就学〜小学生）",
        child2_plus: "子ども2人以上（教育費ピーク重視）",
        child_teen: "子ども中高生（大学資金が近い）"
      },
      monthlyNisa: {
        zero: "まだ始めていない（0円）",
        "1_3": "月1〜3万円",
        "3_5": "月3〜5万円",
        "5_10": "月5〜10万円",
        "10_plus": "月10万円以上"
      },
      cashReserve: {
        under_100: "100万円未満（生活費3ヶ月未満）",
        "100_300": "100〜300万円",
        "300_600": "300〜600万円",
        "600_plus": "600万円以上"
      },
      monthlySurplus: {
        under_3: "月1〜3万円",
        "3_5": "月3〜5万円",
        "5_8": "月5〜8万円",
        "8_plus": "月8万円以上"
      },
      priorityGoal: {
        education_first: "教育費と老後資金の優先順位・時期整理",
        nisa_allocation: "新NISA・iDeCoの適正配分と非課税効果",
        fixed_cost_first: "固定費見直しで毎月の積立原資を増やしたい",
        retirement_gap: "65歳老後資金の不足額と見通し確認"
      }
    },
    questions: [
      {
        id: "ageBand",
        step: 1,
        title: "現在の年齢帯を選択してください",
        help: "65歳までの残存運用期間と複利効果の試算基準を設定します。",
        options: [
          { value: "20s", label: "20代（運用期間 約35年）", desc: "長期複利が最も効きやすいフェーズ。少額でも早期開始が有利" },
          { value: "30s", label: "30代（運用期間 約28年）", desc: "教育費・住宅・老後資金の同時設計が重要になる時期" },
          { value: "40s", label: "40代（運用期間 約20年）", desc: "教育費ピークと老後積立のバランス調整が鍵になる時期" },
          { value: "50s", label: "50代以上（運用期間 約12年）", desc: "取り崩し期を見据えた安全資産比率と老後見通しが重要" }
        ]
      },
      {
        id: "household",
        step: 2,
        title: "現在の世帯構成・お子さまの状況を教えてください",
        help: "生活防衛資金の目安と教育費ピーク時期・目標額の試算に反映します。",
        options: [
          { value: "single", label: "単身・夫婦のみ（教育費なし）", desc: "生活防衛資金を確保後、新NISA・老後資金へ集中配分しやすい" },
          { value: "child1_young", label: "子ども1人（未就学〜小学生）", desc: "約10〜14年後の大学進学に向けた中期準備と長期積立を両立" },
          { value: "child2_plus", label: "子ども2人以上（教育費ピーク重視）", desc: "複数回の進学イベントが重なるため現金と運用の色分けが必須" },
          { value: "child_teen", label: "子ども中高生（大学資金が近い）", desc: "5年以内に使う資金は元本変動を抑え、老後資金と明確に分離" }
        ]
      },
      {
        id: "monthlyNisa",
        step: 3,
        title: "現在の新NISA・積立投資の月額はどのくらいですか？",
        help: "現在ペースを65歳まで続けた場合の資産推移ベンチマークを計算します。",
        options: [
          { value: "zero", label: "まだ始めていない（0円）", desc: "これから口座開設・初回積立額の目安を決めたい段階" },
          { value: "1_3", label: "月1〜3万円", desc: "まずは少額から開始済み。余力に応じた増額ラインを確認" },
          { value: "3_5", label: "月3〜5万円", desc: "標準的な積立ペース。教育費や現金比率との両立を点検" },
          { value: "5_10", label: "月5〜10万円", desc: "ハイペース積立層。短期資金不足や取り崩し耐性をチェック" },
          { value: "10_plus", label: "月10万円以上", desc: "新NISA生涯枠1,800万円の早期活用とライフイベント耐性を確認" }
        ]
      },
      {
        id: "cashReserve",
        step: 4,
        title: "すぐ使える現金・預金（生活防衛資金）の目安は？",
        help: "相場下落時でも積立を取り崩さずに済む安全クッションの厚さを評価します。",
        options: [
          { value: "under_100", label: "100万円未満（生活費3ヶ月未満）", desc: "まず生活防衛資金の確保を優先したいフェーズ" },
          { value: "100_300", label: "100〜300万円", desc: "単身は安心圏、子育て世帯は教育費用の別枠設計がポイント" },
          { value: "300_600", label: "300〜600万円", desc: "十分な防衛ライン。余剰現金のインフレ目減り対策を検討可能" },
          { value: "600_plus", label: "600万円以上", desc: "防衛資金は万全。新NISAと中期教育資金の最適配分へ注力" }
        ]
      },
      {
        id: "monthlySurplus",
        step: 5,
        title: "毎月の貯蓄・投資に回せる余力（目安）はどのくらいですか？",
        help: "固定費見直し後の積立原資も含め、3バケツの月額配分を算出します。",
        options: [
          { value: "under_3", label: "月1〜3万円", desc: "固定費の棚卸しで＋1〜2万円の原資を作ると効果が大きい" },
          { value: "3_5", label: "月3〜5万円", desc: "教育費と新NISAの配分比率の工夫で将来差が大きく開く水準" },
          { value: "5_8", label: "月5〜8万円", desc: "生活防衛・教育費・老後の3本柱を無理なく並行できる水準" },
          { value: "8_plus", label: "月8万円以上", desc: "非課税枠の計画的活用と税制優遇の最大化を狙える水準" }
        ]
      },
      {
        id: "priorityGoal",
        step: 6,
        title: "いま一番解消したいお金のモヤモヤはどれですか？",
        help: "優先テーマに合わせて診断タイプ・優先3ステップ・参考ガイドを最適化します。",
        options: [
          { value: "education_first", label: "教育費と老後資金の優先順位・時期整理", desc: "どちらを先にいくら貯めるべきか、時期ごとの表で整理したい" },
          { value: "nisa_allocation", label: "新NISA・iDeCoの適正配分と非課税効果", desc: "現金と投資の割合や、非課税枠の賢い使い分けを知りたい" },
          { value: "fixed_cost_first", label: "固定費見直しで毎月の積立原資を増やしたい", desc: "保険・通信・光熱費を整理して無理なく積立額を増やしたい" },
          { value: "retirement_gap", label: "65歳老後資金の不足額と見通し確認", desc: "今のペースで老後資金が足りるのか、改善幅を数字で見たい" }
        ]
      }
    ],
    profiles: {
      R1_EDUCATION_RETIREMENT: {
        badge: "ROUTE R1 ｜ 教育費×老後資金 時期分離バランス型",
        name: "教育費・老後資金の時期分離バランス設計型",
        tagline: "使う時期が異なる教育費と老後資金を3バケツへ色分けすることで、相場変動に振り回されない家計設計ができます。",
        fitPoints: ["進学5年前から安全資産へシフト", "教育費と新NISAの口座分離", "長期複利を止めない少額並行", "ライフイベント年表で事前把握"],
        strengthComment: "5〜10年以内に確実に使う教育費は別枠で守り、新NISA枠は老後専用として長期継続する設計が堅実です。",
        nextSteps: [
          { step: "STEP 1", period: "今週中（20分）", title: "大きな支出の時期を3枚の表に書き出す", detail: "「5年以内」「5〜15年」「65歳以降」の3区分で必要時期と概算額を並べます。" },
          { step: "STEP 2", period: "1〜2週間目", title: "教育費枠と新NISA枠の口座・積立先を分離", detail: "使う時期が近い資金は安全資産で守り、新NISA枠は長期で触らない設計にします。" },
          { step: "STEP 3", period: "2〜4週間目", title: "固定費点検＆ライフプラン試算で過不足を確認", detail: "保険・通信費の見直し分を不足バケツへ充当し、無理のない月額を確定します。" }
        ]
      },
      R2_NISA_IDECO_BALANCE: {
        badge: "ROUTE R2 ｜ 新NISA・非課税枠 最適化型",
        name: "新NISA・非課税メリット最大化バランス型",
        tagline: "生活防衛資金を土台に新NISAの非課税枠と現金クッションの黄金比を整えるフェーズです。",
        fitPoints: ["生活防衛資金の下限ルール化", "新NISA非課税メリット長期活用", "iDeCoとの役割分担点検", "年1回リバランス運用"],
        strengthComment: "暴落時にも解約せず15年以上続けられる月額を先に決めることが複利最大化の近道です。",
        nextSteps: [
          { step: "STEP 1", period: "今週中（20分）", title: "現金クッションの下限ラインを確定", detail: "生活防衛資金の下限を家計ルールとして明文化します。" },
          { step: "STEP 2", period: "1〜2週間目", title: "新NISAとiDeCoの役割分担を整理", detail: "流動性資金は新NISA、60歳以降専用はiDeCoと整理します。" },
          { step: "STEP 3", period: "2〜4週間目", title: "家計全体（保険・税・老後）を一覧で棚卸し", detail: "固定費や保障重複も合わせて点検し毎月の余剰を増やします。" }
        ]
      },
      R3_FIXED_COST_BUILDUP: {
        badge: "ROUTE R3 ｜ 固定費棚卸し→積立原資創出型",
        name: "固定費見直し・生活防衛＆原資創出優先型",
        tagline: "まず固定費を点検して毎月の新しい余力と生活防衛資金を作ることが最も再現性の高い一手です。",
        fitPoints: ["4大固定費の優先点検", "防衛資金→新NISAへ段階シフト", "少額から積立習慣化", "解約しない安全ライン構築"],
        strengthComment: "運用先選びより先に固定費点検から始めることで、無理なく長期継続できる原資が生まれます。",
        nextSteps: [
          { step: "STEP 1", period: "今週中（20分）", title: "4大固定費を棚卸し", detail: "保険・通信・光熱費・サブスクの直近明細を並べて点検します。" },
          { step: "STEP 2", period: "1〜2週間目", title: "生活防衛資金の専用口座へ自動先取り設定", detail: "目標額まで余力の40〜50%を現金クッションへ優先配分します。" },
          { step: "STEP 3", period: "2〜4週間目", title: "浮いた原資で新NISAの継続ラインを設定", detail: "収支バランスを確認のうえ無理なく続けられる積立額へ引き上げます。" }
        ]
      },
      R4_RETIREMENT_GAP_CHECK: {
        badge: "ROUTE R4 ｜ 65歳老後資金ギャップ対策型",
        name: "65歳老後資金・ギャップ可視化＆軌道修正型",
        tagline: "65歳時点の見通しと目標額とのギャップを早めに数字で把握し、積立額・期間・固定費で軌道修正するフェーズです。",
        fitPoints: ["3シナリオを並べて比較", "年金・退職金を含めた全体把握", "安全資産クッション設計", "老後固定費のスリム化"],
        strengthComment: "資産を増やすだけでなく老後の毎月固定費を下げることで必要資産そのものを圧縮できます。",
        nextSteps: [
          { step: "STEP 1", period: "今週中（20分）", title: "ねんきんネット・退職金規定の概算を確認", detail: "基礎収入見込みを押さえ自助努力の必要額を現実的に見積もります。" },
          { step: "STEP 2", period: "1〜2週間目", title: "推奨3バケツ配分で毎月の不足ギャップを点検", detail: "固定費見直しで埋められる幅を試算します。" },
          { step: "STEP 3", period: "2〜4週間目", title: "ライフプラン表で取り崩し期まで確認", detail: "75歳・85歳時点のキャッシュフロー推移を客観的に確認します。" }
        ]
      }
    },
    modeConfig: {
      demoQueryParam: "mode",
      demoQueryValue: "demo",
      hideExternalCtaInDemoMode: true,
      demoFallbackNotice: {
        badge: "B2B 金融・FP・福利厚生デモモード（外部誘導なし）",
        headline: "金融機関・FP事務所・法人福利厚生向け 診断結果連動CTAスロット（導入サンプル）",
        body: "※デモモード表示中：本番導入時は、新NISA・教育費・老後資金の診断結果タイプに合わせて貴社のライフプラン個別相談予約、オンラインセミナー申込、公式LINE、会員マイページへ自動で導線を出し分けられます。",
        benefits: [
          "世帯構成×年代×資産形成フェーズで顧客課題を自動分類し、相談予約時のヒアリング工数を大幅短縮",
          "設問・想定利回り係数・目標額・誘導先は config.json で分離管理し、非エンジニアでも迅速更新可能",
          "外部CDN・DB不要の軽量静的HTML構成で個人情報送信リスクゼロ。既存LP・社内ポータルへそのまま組み込み可能"
        ],
        ctaLabel: "貴社の個別ライフプラン相談・セミナー予約へ誘導（デモボタン）",
        ctaDisabled: true,
        configPreviewTitle: "設定分離プレビュー（サニタイズ済み config.json）"
      }
    }
  };

  function detectDemoMode() {
    if (window.APP_FORCE_DEMO === true) return true;
    try {
      var params = new URLSearchParams(window.location.search || "");
      return params.get("mode") === "demo";
    } catch (e) {
      return false;
    }
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function sanitizeConfigForPreview(cfg) {
    return {
      schemaVersion: cfg.schemaVersion || "1.0.0",
      meta: {
        toolId: cfg.meta.toolId,
        version: cfg.meta.version,
        title: cfg.meta.title,
        shortTitle: cfg.meta.shortTitle,
        updatedAt: cfg.meta.updatedAt,
        mode: "demo-sanitized"
      },
      defaults: cfg.defaults,
      questionsCount: cfg.questions.length,
      questions: cfg.questions.map(function (q) {
        return {
          id: q.id,
          step: q.step,
          title: q.title,
          options: q.options.map(function (o) {
            return { value: o.value, label: o.label };
          })
        };
      }),
      profilesCount: Object.keys(cfg.profiles || {}).length,
      modeConfig: cfg.modeConfig
    };
  }

  /**
   * 純粋SVG ①：65歳までの概算資産推移（現在ペース vs 最適化コース＋目標ライン）
   */
  function buildTrajectorySvg(proj) {
    var w = 460;
    var h = 320;
    var left = 64;
    var right = 432;
    var top = 42;
    var bottom = 248;
    var chartW = right - left;
    var chartH = bottom - top;

    var maxVal = Math.max(
      proj.retirementTargetMan,
      proj.currentTotal65Man,
      proj.optimizedStd65Man,
      1000
    );
    var maxScale = Math.ceil((maxVal + 400) / 500) * 500;

    function xOf(idx, total) {
      return +(left + (chartW * idx) / Math.max(1, total - 1)).toFixed(1);
    }
    function yOf(val) {
      return +(bottom - (Math.max(0, val) / maxScale) * chartH).toFixed(1);
    }

    var svg = [];
    svg.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="65歳までの概算資産推移比較チャート">');
    svg.push('<rect x="0" y="0" width="' + w + '" height="' + h + '" rx="12" fill="#ffffff"/>');

    for (var g = 0; g <= 4; g++) {
      var v = Math.round((maxScale / 4) * g);
      var gy = yOf(v);
      svg.push('<line x1="' + left + '" y1="' + gy + '" x2="' + right + '" y2="' + gy + '" stroke="#e2e8f0" stroke-width="1"/>');
      svg.push('<text x="' + (left - 8) + '" y="' + (gy + 4) + '" text-anchor="end" font-size="10.5" font-weight="700" fill="#64748b">' + v.toLocaleString("ja-JP") + '万</text>');
    }

    var targetY = yOf(proj.retirementTargetMan);
    svg.push('<line x1="' + left + '" y1="' + targetY + '" x2="' + right + '" y2="' + targetY + '" stroke="#d97706" stroke-width="1.6" stroke-dasharray="6,4"/>');
    svg.push('<text x="' + (right - 4) + '" y="' + Math.max(18, targetY - 6) + '" text-anchor="end" font-size="10.5" font-weight="800" fill="#b45309">老後目標目安 ' + proj.retirementTargetMan.toLocaleString("ja-JP") + '万円</text>');

    var pts = proj.points || [];
    var n = pts.length;
    var curCoords = pts.map(function (pt, idx) { return xOf(idx, n) + "," + yOf(pt.currentMan); }).join(" ");
    var optCoords = pts.map(function (pt, idx) { return xOf(idx, n) + "," + yOf(pt.optimizedMan); }).join(" ");

    if (n > 1) {
      var areaCoords = optCoords + " " + xOf(n - 1, n) + "," + bottom + " " + xOf(0, n) + "," + bottom;
      svg.push('<polygon points="' + areaCoords + '" fill="rgba(15,118,110,0.12)"/>');
      svg.push('<polyline points="' + curCoords + '" fill="none" stroke="#64748b" stroke-width="2.4" stroke-dasharray="5,4"/>');
      svg.push('<polyline points="' + optCoords + '" fill="none" stroke="#0f766e" stroke-width="3.2"/>');
    }

    pts.forEach(function (pt, idx) {
      var px = xOf(idx, n);
      var cy = yOf(pt.currentMan);
      var oy = yOf(pt.optimizedMan);
      svg.push('<circle cx="' + px + '" cy="' + cy + '" r="3.6" fill="#64748b"/>');
      svg.push('<circle cx="' + px + '" cy="' + oy + '" r="4.5" fill="#ffffff" stroke="#0f766e" stroke-width="2.5"/>');
      svg.push('<text x="' + px + '" y="' + (bottom + 18) + '" text-anchor="middle" font-size="10.5" font-weight="700" fill="#334155">' + pt.age + '歳</text>');
      if (idx === n - 1) {
        svg.push('<text x="' + (px - 6) + '" y="' + Math.max(22, oy - 10) + '" text-anchor="end" font-size="11.5" font-weight="800" fill="#0f766e">最適化 ' + pt.optimizedMan.toLocaleString("ja-JP") + '万</text>');
        svg.push('<text x="' + (px - 6) + '" y="' + Math.min(bottom - 6, cy + 16) + '" text-anchor="end" font-size="10.5" font-weight="700" fill="#475569">現在 ' + pt.currentMan.toLocaleString("ja-JP") + '万</text>');
      }
    });

    svg.push('<rect x="' + left + '" y="276" width="14" height="4" fill="#0f766e"/>');
    svg.push('<text x="' + (left + 20) + '" y="282" font-size="10.5" font-weight="700" fill="#0f172a">最適化コース（標準4.5%想定）</text>');
    svg.push('<line x1="252" y1="278" x2="268" y2="278" stroke="#64748b" stroke-width="2.4" stroke-dasharray="4,3"/>');
    svg.push('<text x="274" y="282" font-size="10.5" font-weight="700" fill="#475569">現在ペース継続</text>');
    svg.push('<text x="' + left + '" y="304" font-size="10" fill="#64748b">※標準年率4.5%月複利・教育費支出目安考慮の概算推移（成果保証なし）</text>');
    svg.push('</svg>');
    return svg.join("");
  }

  /**
   * 純粋SVG ②：5軸家計バランスレーダーチャート
   */
  function buildRadarSvg(axes) {
    var w = 460;
    var h = 320;
    var cx = 230;
    var cy = 166;
    var maxR = 102;
    var n = axes.length;
    var angles = [];
    for (var i = 0; i < n; i++) {
      angles.push(-Math.PI / 2 + (i * 2 * Math.PI) / n);
    }

    function pt(angle, ratio) {
      var r = maxR * ratio;
      return {
        x: +(cx + r * Math.cos(angle)).toFixed(1),
        y: +(cy + r * Math.sin(angle)).toFixed(1)
      };
    }

    var svg = [];
    svg.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="5軸家計バランスレーダーチャート">');
    svg.push('<rect x="0" y="0" width="' + w + '" height="' + h + '" rx="12" fill="#ffffff"/>');

    [0.2, 0.4, 0.6, 0.8, 1.0].forEach(function (ratio, idx) {
      var polyPts = angles.map(function (a) {
        var p = pt(a, ratio);
        return p.x + "," + p.y;
      }).join(" ");
      svg.push('<polygon points="' + polyPts + '" fill="' + (idx % 2 === 0 ? "#f8fafc" : "none") + '" stroke="#cbd5e1" stroke-width="' + (ratio === 1 ? "1.4" : "1") + '"/>');
    });

    angles.forEach(function (a) {
      var p = pt(a, 1);
      svg.push('<line x1="' + cx + '" y1="' + cy + '" x2="' + p.x + '" y2="' + p.y + '" stroke="#cbd5e1" stroke-width="1"/>');
    });

    var dataPts = axes.map(function (ax, idx) {
      var p = pt(angles[idx], ax.score / 100);
      return p.x + "," + p.y;
    }).join(" ");
    svg.push('<polygon points="' + dataPts + '" fill="rgba(15,118,110,0.22)" stroke="#0f766e" stroke-width="2.8"/>');

    axes.forEach(function (ax, idx) {
      var p = pt(angles[idx], ax.score / 100);
      svg.push('<circle cx="' + p.x + '" cy="' + p.y + '" r="4.5" fill="#d97706" stroke="#ffffff" stroke-width="1.8"/>');

      var lp = pt(angles[idx], 1.24);
      var anchor = "middle";
      if (Math.cos(angles[idx]) > 0.25) anchor = "start";
      else if (Math.cos(angles[idx]) < -0.25) anchor = "end";
      var labelY = lp.y;
      if (idx === 0) labelY = lp.y - 6;
      if (idx === 2 || idx === 3) labelY = lp.y + 8;

      var labelX = lp.x;
      if (anchor === "start") labelX = Math.min(lp.x, w - 108);
      if (anchor === "end") labelX = Math.max(lp.x, 108);

      svg.push('<text x="' + labelX.toFixed(1) + '" y="' + labelY.toFixed(1) + '" text-anchor="' + anchor + '" font-size="11.5" font-weight="700" fill="#0f172a">' + escapeHtml(ax.label) + '</text>');
      svg.push('<text x="' + labelX.toFixed(1) + '" y="' + (labelY + 15).toFixed(1) + '" text-anchor="' + anchor + '" font-size="12" font-weight="800" fill="#0f766e">' + ax.score + '点</text>');
    });

    svg.push('</svg>');
    return svg.join("");
  }

  /**
   * 1200x630 Canvas PNG 結果カード生成
   */
  function drawResultCardPng(result) {
    var canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 630;
    var ctx = canvas.getContext("2d");
    if (!ctx) return "";

    var grad = ctx.createLinearGradient(0, 0, 1200, 630);
    grad.addColorStop(0, "#0f172a");
    grad.addColorStop(0.55, "#134e4a");
    grad.addColorStop(1, "#064e3b");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1200, 630);

    ctx.fillStyle = "#10b981";
    ctx.fillRect(0, 0, 16, 630);

    ctx.fillStyle = "rgba(255,255,255,0.12)";
    ctx.fillRect(54, 42, 540, 38);
    ctx.fillStyle = "#d1fae5";
    ctx.font = "bold 18px sans-serif";
    ctx.fillText("新NISA・教育費・老後資金 家計バランス30秒診断", 70, 67);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 34px sans-serif";
    ctx.fillText(result.profile.name, 54, 132);

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "18px sans-serif";
    ctx.fillText(result.labels.ageBand + " ／ " + result.labels.household + " ／ RANK " + result.rank + "（" + result.overallScore + "/100）", 54, 168);

    var p = result.projection;
    var a = result.allocation;
    var cards = [
      {
        x: 54,
        label: "65歳 最適化コース目安",
        val: "約" + p.optimizedStd65Man.toLocaleString("ja-JP") + "万円",
        sub: "標準4.5%（保守 " + p.optimizedLow65Man.toLocaleString("ja-JP") + "万）",
        accent: "#34d399"
      },
      {
        x: 294,
        label: "現在ペース比の改善幅",
        val: "+" + p.deltaVsCurrentMan.toLocaleString("ja-JP") + "万円",
        sub: "現在継続 約" + p.currentTotal65Man.toLocaleString("ja-JP") + "万",
        accent: "#fbbf24"
      },
      {
        x: 534,
        label: "推奨3バケツ月額配分",
        val: "月 " + a.totalMonthlyBudgetMan + "万円",
        sub: "防衛" + a.cashPct + "% / 教育" + a.eduPct + "% / NISA" + a.nisaPct + "%",
        accent: "#93c5fd"
      }
    ];

    cards.forEach(function (c) {
      ctx.fillStyle = "rgba(15,23,42,0.62)";
      ctx.fillRect(c.x, 200, 224, 134);
      ctx.strokeStyle = c.accent;
      ctx.lineWidth = 2;
      ctx.strokeRect(c.x, 200, 224, 134);
      ctx.fillStyle = "#cbd5e1";
      ctx.font = "bold 14px sans-serif";
      ctx.fillText(c.label, c.x + 14, 232);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 24px sans-serif";
      ctx.fillText(c.val, c.x + 14, 280);
      ctx.fillStyle = c.accent;
      ctx.font = "bold 13.5px sans-serif";
      ctx.fillText(c.sub, c.x + 14, 314);
    });

    ctx.fillStyle = "rgba(255,255,255,0.09)";
    ctx.fillRect(54, 356, 704, 208);
    ctx.fillStyle = "#6ee7b7";
    ctx.font = "bold 18px sans-serif";
    ctx.fillText("優先実行3ステップ", 74, 390);
    result.nextSteps.forEach(function (st, idx) {
      var y = 430 + idx * 44;
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 17px sans-serif";
      var txt = st.step + "（" + st.period + "）" + st.title;
      ctx.fillText(txt.length > 36 ? txt.slice(0, 35) + "…" : txt, 74, y);
    });

    ctx.fillStyle = "rgba(15,23,42,0.62)";
    ctx.fillRect(786, 42, 360, 524);
    ctx.strokeStyle = "rgba(255,255,255,0.28)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(786, 42, 360, 524);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 20px sans-serif";
    ctx.fillText("5軸家計バランススコア", 812, 86);

    result.axes.forEach(function (ax, idx) {
      var y = 136 + idx * 78;
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "bold 16px sans-serif";
      ctx.fillText(ax.label, 812, y);
      ctx.fillStyle = "#6ee7b7";
      ctx.font = "bold 17px sans-serif";
      ctx.fillText(ax.score + " / 100", 1044, y);

      ctx.fillStyle = "rgba(255,255,255,0.16)";
      ctx.fillRect(812, y + 12, 308, 16);
      ctx.fillStyle = idx % 2 === 0 ? "#10b981" : "#f59e0b";
      ctx.fillRect(812, y + 12, Math.round((308 * ax.score) / 100), 16);
    });

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "14px sans-serif";
    ctx.fillText("※一般公開税率・想定利回りベースの概算試算です（個別FP相談・投資助言・成果保証なし／ブラウザ完結）", 54, 602);

    return canvas.toDataURL("image/png");
  }

  function initApp(config) {
    var isDemo = detectDemoMode();

    if (isDemo) {
      var liveEls = document.querySelectorAll('[data-live-only="true"], .live-only, .breadcrumb, .cross-tool-section');
      for (var i = 0; i < liveEls.length; i++) {
        liveEls[i].remove();
      }
      var badgeSlot = document.getElementById("headerBadgeSlot");
      if (badgeSlot) {
        badgeSlot.innerHTML = '<span class="badge-demo">B2B 金融・FPデモ（外部誘導なし）</span>';
      }
    }

    var state = {
      stepIndex: 0,
      inputMode: "step",
      answers: Object.assign({}, config.defaults),
      lastResult: null
    };

    var els = {
      startBtn: document.getElementById("startBtn"),
      jumpBulkBtn: document.getElementById("jumpBulkBtn"),
      wizardCard: document.getElementById("wizardCard"),
      tabStepMode: document.getElementById("tabStepMode"),
      tabBulkMode: document.getElementById("tabBulkMode"),
      stepModePanel: document.getElementById("stepModePanel"),
      bulkModePanel: document.getElementById("bulkModePanel"),
      livePreviewBadge: document.getElementById("livePreviewBadge"),
      progressStepText: document.getElementById("progressStepText"),
      progressPercentText: document.getElementById("progressPercentText"),
      progressBarTrack: document.getElementById("progressBarTrack"),
      progressBarFill: document.getElementById("progressBarFill"),
      questionHeading: document.getElementById("questionHeading"),
      questionHelp: document.getElementById("questionHelp"),
      questionBody: document.getElementById("questionBody"),
      backBtn: document.getElementById("backBtn"),
      nextBtn: document.getElementById("nextBtn"),
      bulkFormGrid: document.getElementById("bulkFormGrid"),
      bulkCalcBtn: document.getElementById("bulkCalcBtn"),
      resultSection: document.getElementById("resultSection"),
      resultRouteBadge: document.getElementById("resultRouteBadge"),
      resultHeading: document.getElementById("resultHeading"),
      resultSummaryText: document.getElementById("resultSummaryText"),
      heroRankVal: document.getElementById("heroRankVal"),
      heroScoreSub: document.getElementById("heroScoreSub"),
      summaryCommentBanner: document.getElementById("summaryCommentBanner"),
      kpiOpt65: document.getElementById("kpiOpt65"),
      kpiOptRange: document.getElementById("kpiOptRange"),
      kpiDeltaCurrent: document.getElementById("kpiDeltaCurrent"),
      kpiCurrentComp: document.getElementById("kpiCurrentComp"),
      kpiTaxBenefit: document.getElementById("kpiTaxBenefit"),
      kpiTaxSub: document.getElementById("kpiTaxSub"),
      bucketHeading: document.getElementById("bucketHeading"),
      bucketBar: document.getElementById("bucketBar"),
      bucketCards: document.getElementById("bucketCards"),
      conditionsList: document.getElementById("conditionsList"),
      fitPointsPills: document.getElementById("fitPointsPills"),
      strengthCommentText: document.getElementById("strengthCommentText"),
      trajSvgHolder: document.getElementById("trajSvgHolder"),
      trajNote: document.getElementById("trajNote"),
      radarSvgHolder: document.getElementById("radarSvgHolder"),
      radarNote: document.getElementById("radarNote"),
      nextStepsList: document.getElementById("nextStepsList"),
      preChecklist: document.getElementById("preChecklist"),
      copyMemoBtn: document.getElementById("copyMemoBtn"),
      downloadPngBtn: document.getElementById("downloadPngBtn"),
      retryBtn: document.getElementById("retryBtn"),
      copyStatus: document.getElementById("copyStatus"),
      planMemoArea: document.getElementById("planMemoArea"),
      canvasPreview: document.getElementById("canvasPreview"),
      modeDynamicSlot: document.getElementById("modeDynamicSlot")
    };

    function updateLivePreviewBadge() {
      var preview = Calc.evaluate(state.answers, config);
      if (els.livePreviewBadge) {
        els.livePreviewBadge.textContent =
          "65歳最適化目安：約" + preview.projection.optimizedStd65Man.toLocaleString("ja-JP") + "万円";
      }
    }

    function switchInputMode(mode) {
      state.inputMode = mode;
      if (mode === "bulk") {
        els.tabStepMode.classList.remove("active");
        els.tabStepMode.setAttribute("aria-selected", "false");
        els.tabBulkMode.classList.add("active");
        els.tabBulkMode.setAttribute("aria-selected", "true");
        els.stepModePanel.classList.add("hidden");
        els.bulkModePanel.classList.remove("hidden");
        renderBulkForm();
      } else {
        els.tabBulkMode.classList.remove("active");
        els.tabBulkMode.setAttribute("aria-selected", "false");
        els.tabStepMode.classList.add("active");
        els.tabStepMode.setAttribute("aria-selected", "true");
        els.bulkModePanel.classList.add("hidden");
        els.stepModePanel.classList.remove("hidden");
        renderStep();
      }
    }

    function renderStep() {
      var total = config.questions.length;
      var q = config.questions[state.stepIndex];
      var pct = Math.round(((state.stepIndex + 1) / total) * 100);

      els.progressStepText.textContent = "質問 " + (state.stepIndex + 1) + " / " + total;
      els.progressPercentText.textContent = pct + "%";
      els.progressBarTrack.setAttribute("aria-valuenow", String(pct));
      els.progressBarFill.style.width = pct + "%";
      els.questionHeading.textContent = "Q" + q.step + ". " + q.title;
      els.questionHelp.textContent = q.help;

      var selectedVal = state.answers[q.id];
      els.questionBody.innerHTML = q.options.map(function (opt) {
        var isSel = opt.value === selectedVal;
        return (
          '<button type="button" class="option-card' + (isSel ? " selected" : "") + '"' +
          ' data-qid="' + escapeHtml(q.id) + '" data-value="' + escapeHtml(opt.value) + '"' +
          ' aria-pressed="' + (isSel ? "true" : "false") + '">' +
          '<span class="option-label">' + escapeHtml(opt.label) + '</span>' +
          '<span class="option-desc">' + escapeHtml(opt.desc) + '</span>' +
          '</button>'
        );
      }).join("");

      var optionBtns = els.questionBody.querySelectorAll(".option-card");
      for (var i = 0; i < optionBtns.length; i++) {
        (function (btn) {
          btn.addEventListener("click", function () {
            var qid = btn.getAttribute("data-qid");
            var val = btn.getAttribute("data-value");
            state.answers[qid] = val;
            updateLivePreviewBadge();
            if (state.stepIndex < total - 1) {
              state.stepIndex += 1;
              renderStep();
            } else {
              renderStep();
              runDiagnosis(true);
            }
          });
        })(optionBtns[i]);
      }

      if (state.stepIndex === 0) {
        els.backBtn.classList.add("hidden");
      } else {
        els.backBtn.classList.remove("hidden");
      }
      els.nextBtn.textContent = state.stepIndex === total - 1 ? "診断結果を見る →" : "次の質問へ →";
      updateLivePreviewBadge();
    }

    function renderBulkForm() {
      els.bulkFormGrid.innerHTML = config.questions.map(function (q) {
        var optsHtml = q.options.map(function (opt) {
          var sel = state.answers[q.id] === opt.value ? " selected" : "";
          return '<option value="' + escapeHtml(opt.value) + '"' + sel + '>' + escapeHtml(opt.label) + '</option>';
        }).join("");
        return (
          '<div class="bulk-field">' +
          '<label for="bulk-' + escapeHtml(q.id) + '">Q' + q.step + '. ' + escapeHtml(q.title) + '</label>' +
          '<select id="bulk-' + escapeHtml(q.id) + '" class="bulk-select" data-qid="' + escapeHtml(q.id) + '">' +
          optsHtml +
          '</select>' +
          '</div>'
        );
      }).join("");

      var selects = els.bulkFormGrid.querySelectorAll("select");
      for (var i = 0; i < selects.length; i++) {
        (function (sel) {
          sel.addEventListener("change", function () {
            state.answers[sel.getAttribute("data-qid")] = sel.value;
            updateLivePreviewBadge();
          });
        })(selects[i]);
      }
    }

    function renderModeDynamicSlot(result) {
      if (isDemo) {
        var dm = (config.modeConfig && config.modeConfig.demoFallbackNotice) || FALLBACK_CONFIG.modeConfig.demoFallbackNotice;
        var cleanJsonStr = JSON.stringify(sanitizeConfigForPreview(config), null, 2);
        var benefitsHtml = (dm.benefits || []).map(function (b) {
          return "<li>" + escapeHtml(b) + "</li>";
        }).join("");

        els.modeDynamicSlot.innerHTML =
          '<section class="demo-mode-box" data-testid="demo-mode-box" aria-label="B2B金融・FPデモ案内">' +
          '<span class="demo-mode-badge">' + escapeHtml(dm.badge) + '</span>' +
          '<h3>' + escapeHtml(dm.headline) + '</h3>' +
          '<p>' + escapeHtml(dm.body) + '</p>' +
          '<ul class="demo-benefits">' + benefitsHtml + '</ul>' +
          '<div class="demo-actions-row">' +
          '<button type="button" class="btn demo-cta-disabled" disabled>' + escapeHtml(dm.ctaLabel) + '</button>' +
          '<button id="toggleConfigPreviewBtn" type="button" class="btn btn-secondary" aria-expanded="false">' + escapeHtml(dm.configPreviewTitle) + ' を開く</button>' +
          '</div>' +
          '<pre id="configPreviewPre" class="config-preview-pre hidden">' + escapeHtml(cleanJsonStr) + '</pre>' +
          '</section>';

        var toggleBtn = document.getElementById("toggleConfigPreviewBtn");
        var preEl = document.getElementById("configPreviewPre");
        if (toggleBtn && preEl) {
          toggleBtn.addEventListener("click", function () {
            var isHidden = preEl.classList.contains("hidden");
            if (isHidden) {
              preEl.classList.remove("hidden");
              toggleBtn.setAttribute("aria-expanded", "true");
              toggleBtn.textContent = dm.configPreviewTitle + " を閉じる";
            } else {
              preEl.classList.add("hidden");
              toggleBtn.setAttribute("aria-expanded", "false");
              toggleBtn.textContent = dm.configPreviewTitle + " を開く";
            }
          });
        }
        return;
      }

      var rt = result.routeInfo ? result.routeInfo.route : null;
      if (!rt) {
        els.modeDynamicSlot.innerHTML =
          '<section class="demo-mode-box" data-testid="offline-fallback-notice">' +
          '<h3>オフラインフォールバック動作中</h3>' +
          '<p>現在ローカル設定で診断結果を表示しています。公開Webページ上で開くと診断タイプ別の解説ガイドも併せて確認できます。</p>' +
          '</section>';
        return;
      }

      var secondaryHtml = (rt.secondary || []).map(function (item) {
        return (
          '<a class="cta-secondary-link" href="' + escapeHtml(item.noteUrl) + '" target="_blank" rel="noopener noreferrer">' +
          '<span>' + escapeHtml(item.ctaLabel) + '</span>' +
          '<span aria-hidden="true">↗</span>' +
          '</a>'
        );
      }).join("");

      var hints = config.commonUxHints || {};
      var tagHtml = hints.prTag ? '<span class="pr-tag">' + escapeHtml(hints.prTag) + '</span>' : "";
      els.modeDynamicSlot.innerHTML =
        '<section class="cta-route-box" data-testid="live-cta-box" data-route-id="' + escapeHtml(rt.routeId) + '" aria-label="診断タイプ別おすすめ家計ガイド">' +
        '<div class="cta-top-tags">' +
        '<span class="cta-route-kicker">' + escapeHtml(rt.primary.badge || "診断結果に合う比較ガイド") + '</span>' +
        tagHtml +
        '</div>' +
        '<h3>' + escapeHtml(rt.headline) + '</h3>' +
        '<p class="cta-route-summary">' + escapeHtml(rt.summary) + '</p>' +
        '<div class="cta-primary-card">' +
        '<p class="cta-article-title">' + escapeHtml(rt.primary.title) + '</p>' +
        '<a class="btn cta-primary-btn" href="' + escapeHtml(rt.primary.noteUrl) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(rt.primary.ctaLabel) + '</a>' +
        '<p class="cta-micro">' + escapeHtml(rt.primary.microCopy || "") + '</p>' +
        '</div>' +
        (secondaryHtml ? '<div class="cta-secondary-list">' + secondaryHtml + '</div>' : "") +
        '<div class="ux-hints" data-testid="live-ux-hints">' +
        '<div>' + escapeHtml(hints.standardBrowserTip || "") + '</div>' +
        '<div>' + escapeHtml(hints.prDisclosure || "") + '</div>' +
        '</div>' +
        '</section>';
    }

    function runDiagnosis(shouldScroll) {
      var result = Calc.evaluate(state.answers, config);
      state.lastResult = result;
      var p = result.projection;
      var a = result.allocation;

      els.resultRouteBadge.textContent = result.profile.badge;
      els.resultHeading.textContent = result.profile.name;
      els.resultSummaryText.textContent = result.profile.tagline;
      els.heroRankVal.textContent = "RANK " + result.rank;
      els.heroScoreSub.textContent = "総合スコア " + result.overallScore + " / 100";
      els.summaryCommentBanner.textContent = result.summaryComment;

      els.kpiOpt65.textContent = "約" + p.optimizedStd65Man.toLocaleString("ja-JP") + "万円";
      els.kpiOptRange.textContent = "保守3% 約" + p.optimizedLow65Man.toLocaleString("ja-JP") + "万 〜 積極6% 約" + p.optimizedHigh65Man.toLocaleString("ja-JP") + "万";
      els.kpiDeltaCurrent.textContent = "+" + p.deltaVsCurrentMan.toLocaleString("ja-JP") + "万円";
      els.kpiCurrentComp.textContent = "現在継続目安 約" + p.currentTotal65Man.toLocaleString("ja-JP") + "万円との差";
      els.kpiTaxBenefit.textContent = "約" + p.taxBenefitMan.toLocaleString("ja-JP") + "万円";
      els.kpiTaxSub.textContent = "固定費見直し目安 月+" + a.fixedCostSavingsMan + "万円を考慮";

      els.bucketHeading.textContent = "推奨3バケツ月額配分（合計 約" + a.totalMonthlyBudgetMan + "万円/月・100%一致）";
      els.bucketBar.innerHTML =
        '<div class="bucket-seg-cash" style="width:' + a.cashPct + '%" title="生活防衛・短期現金 ' + a.cashPct + '%"></div>' +
        '<div class="bucket-seg-edu" style="width:' + a.eduPct + '%" title="教育費準備枠 ' + a.eduPct + '%"></div>' +
        '<div class="bucket-seg-nisa" style="width:' + a.nisaPct + '%" title="新NISA・老後資金枠 ' + a.nisaPct + '%"></div>';

      els.bucketCards.innerHTML =
        '<div class="bucket-item"><div class="bucket-item-title">① 生活防衛・短期現金</div><div class="bucket-item-val num">' + a.cashPct + '%（月 約' + a.cashMonthlyMan + '万円）</div><div class="bucket-item-sub">目標目安：' + p.defenseTargetMan + '万円</div></div>' +
        '<div class="bucket-item"><div class="bucket-item-title">② 教育費準備枠</div><div class="bucket-item-val num">' + a.eduPct + '%（月 約' + a.eduMonthlyMan + '万円）</div><div class="bucket-item-sub">' + (p.educationTargetMan > 0 ? ("目標目安：" + p.educationTargetMan + "万円 / 約" + p.educationYears + "年後") : "教育費なしのため老後へ集中") + '</div></div>' +
        '<div class="bucket-item"><div class="bucket-item-title">③ 新NISA・老後資金枠</div><div class="bucket-item-val num">' + a.nisaPct + '%（月 約' + a.nisaMonthlyMan + '万円）</div><div class="bucket-item-sub">65歳目標目安：' + p.retirementTargetMan.toLocaleString("ja-JP") + '万円</div></div>';

      els.conditionsList.innerHTML = [
        "年代：" + result.labels.ageBand,
        "世帯：" + result.labels.household,
        "現在NISA：" + result.labels.monthlyNisa,
        "現金預金：" + result.labels.cashReserve,
        "月間余力：" + result.labels.monthlySurplus,
        "優先：" + result.labels.priorityGoal
      ].map(function (c) {
        return '<span class="cond-chip">' + escapeHtml(c) + '</span>';
      }).join("");

      els.fitPointsPills.innerHTML = (result.profile.fitPoints || []).map(function (pt) {
        return '<span class="fit-pos-pill">' + escapeHtml(pt) + '</span>';
      }).join("");
      els.strengthCommentText.textContent = result.profile.strengthComment;

      els.trajSvgHolder.innerHTML = buildTrajectorySvg(p);
      els.trajNote.textContent =
        "残り約" + p.yearsTo65 + "年間、現在ペース継続（約" + p.currentTotal65Man.toLocaleString("ja-JP") + "万円）と推奨3バケツ最適化コース（約" +
        p.optimizedStd65Man.toLocaleString("ja-JP") + "万円・標準年率4.5%想定）を比較しています。";

      els.radarSvgHolder.innerHTML = buildRadarSvg(result.axes);
      var lowAxis = result.axes.slice().sort(function (x, y) { return x.score - y.score; })[0];
      els.radarNote.textContent =
        "最優先の改善余地は「" + lowAxis.label + "（" + lowAxis.score + "点）」。ここを底上げすると家計全体の安定度が一気に高まります。";

      els.nextStepsList.innerHTML = result.nextSteps.map(function (st, idx) {
        var sid = "next-step-chk-" + idx;
        return (
          '<li class="step-check-item">' +
          '<input type="checkbox" id="' + sid + '">' +
          '<div class="step-check-body">' +
          '<div class="step-check-meta">' +
          '<span class="step-tag">' + escapeHtml(st.step) + '</span>' +
          '<span class="step-period">' + escapeHtml(st.period) + '</span>' +
          '</div>' +
          '<label for="' + sid + '">' + escapeHtml(st.title) + '</label>' +
          '<p>' + escapeHtml(st.detail) + '</p>' +
          '</div>' +
          '</li>'
        );
      }).join("");

      els.preChecklist.innerHTML = result.preChecklist.map(function (item, idx) {
        var cid = "prechk-" + idx;
        return (
          '<li class="checklist-item">' +
          '<input type="checkbox" id="' + cid + '">' +
          '<label for="' + cid + '">' + escapeHtml(item) + '</label>' +
          '</li>'
        );
      }).join("");

      els.planMemoArea.value = result.planMemo;
      els.copyStatus.textContent = "";

      var pngDataUrl = drawResultCardPng(result);
      if (pngDataUrl) {
        els.downloadPngBtn.setAttribute("href", pngDataUrl);
        els.canvasPreview.innerHTML =
          '<img src="' + pngDataUrl + '" alt="新NISA・教育費・老後資金 家計バランス診断結果カード（1200×630 PNG）">';
      }

      renderModeDynamicSlot(result);
      if (!isDemo && window.SimTelemetry && typeof window.SimTelemetry.decorateLinks === "function") {
        window.SimTelemetry.decorateLinks(els.modeDynamicSlot);
      }

      els.resultSection.classList.remove("hidden");
      if (shouldScroll && typeof els.resultSection.scrollIntoView === "function") {
        els.resultSection.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }

    if (els.startBtn) {
      els.startBtn.addEventListener("click", function () {
        state.stepIndex = 0;
        switchInputMode("step");
        if (typeof els.wizardCard.scrollIntoView === "function") {
          els.wizardCard.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    }

    if (els.jumpBulkBtn) {
      els.jumpBulkBtn.addEventListener("click", function () {
        switchInputMode("bulk");
        if (typeof els.wizardCard.scrollIntoView === "function") {
          els.wizardCard.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    }

    if (els.tabStepMode) {
      els.tabStepMode.addEventListener("click", function () { switchInputMode("step"); });
    }
    if (els.tabBulkMode) {
      els.tabBulkMode.addEventListener("click", function () { switchInputMode("bulk"); });
    }
    if (els.backBtn) {
      els.backBtn.addEventListener("click", function () {
        if (state.stepIndex > 0) {
          state.stepIndex -= 1;
          renderStep();
        }
      });
    }
    if (els.nextBtn) {
      els.nextBtn.addEventListener("click", function () {
        if (state.stepIndex < config.questions.length - 1) {
          state.stepIndex += 1;
          renderStep();
        } else {
          runDiagnosis(true);
        }
      });
    }
    if (els.bulkCalcBtn) {
      els.bulkCalcBtn.addEventListener("click", function () { runDiagnosis(true); });
    }
    if (els.retryBtn) {
      els.retryBtn.addEventListener("click", function () {
        state.stepIndex = 0;
        switchInputMode("step");
        if (typeof els.wizardCard.scrollIntoView === "function") {
          els.wizardCard.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    }

    if (els.copyMemoBtn) {
      els.copyMemoBtn.addEventListener("click", function () {
        var text = els.planMemoArea.value || "";
        var done = function () {
          els.copyStatus.textContent = "✓ 家計相談準備メモをコピーしました";
        };
        if (navigator && navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
          navigator.clipboard.writeText(text).then(done, function () {
            els.planMemoArea.select();
            done();
          });
        } else {
          els.planMemoArea.select();
          try {
            if (typeof document.execCommand === "function") document.execCommand("copy");
          } catch (e) {}
          done();
        }
      });
    }

    renderStep();
    renderBulkForm();
    if (isDemo) {
      runDiagnosis(false);
    }

    window.__TOOL11_APP_API__ = {
      isDemo: isDemo,
      getState: function () { return state; },
      setAnswersAndRun: function (partial) {
        state.answers = Object.assign({}, state.answers, partial);
        renderBulkForm();
        runDiagnosis(false);
        return state.lastResult;
      }
    };
  }

  function bootstrap() {
    if (window.INLINE_CONFIG) {
      initApp(window.INLINE_CONFIG);
      return;
    }
    if (typeof fetch !== "function") {
      initApp(FALLBACK_CONFIG);
      return;
    }
    fetch("./config.json")
      .then(function (res) {
        if (!res.ok) throw new Error("config.json load failed: " + res.status);
        return res.json();
      })
      .then(function (cfg) {
        initApp(cfg);
      })
      .catch(function () {
        initApp(FALLBACK_CONFIG);
      });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootstrap);
  } else {
    bootstrap();
  }
})();
