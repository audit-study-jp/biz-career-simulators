(function () {
  "use strict";

  var _autoAdvanceTimer = null;
  function _cancelAutoAdvance() {
    if (_autoAdvanceTimer) {
      clearTimeout(_autoAdvanceTimer);
      _autoAdvanceTimer = null;
    }
  }
  function _scheduleAutoAdvance() {
    _cancelAutoAdvance();
    _autoAdvanceTimer = setTimeout(function () {
      _autoAdvanceTimer = null;
      var nb = document.getElementById("nextBtn");
      if (nb && !nb.disabled) {
        nb.click();
      }
    }, 180);
  }


  var FALLBACK_CONFIG = {
    appId: "tool3-blue-return-check",
    version: "1.0.0",
    title: "副業・フリーランスの青色申告＆会計ソフト準備30秒セルフチェック診断",
    shortTitle: "青色申告＆会計準備30秒セルフチェック",
    subtitle: "5つの質問に答えるだけで、青色申告特別控除（10万・55万・65万円）に向けた準備度スコア・5軸レーダー・次にやるべき3ステップをブラウザ内で即時可視化します。",
    primaryCtaText: "30秒で自分の準備度をチェックする →",
    estimatedTime: "全5問・約30秒",
    privacyNote: "登録不要・個人情報入力なし・すべてブラウザ内で完結",
    disclaimer: {
      mandatory: "本ツールは2026年時点の一般公開されている青色申告特別控除（10万円・55万円・65万円）および帳簿管理の一般的な制度基準に基づく準備度セルフチェック（概算）です。個別の税務判断・確定申告書の作成支援・控除適用の可否判定を行うものではありません。具体的な税務判断は税理士または所轄税務署へご確認ください。",
      basis: "控除区分（白色0万円／青色10万円／55万円／65万円［e-Tax電子申告または優良電子帳簿保存］）は2026年時点の国税庁公開制度基準の概要をもとに整理しています。"
    },
    questions: [
      {
        id: "incomeBand",
        step: 1,
        title: "現在の働き方・事業所得の規模目安は？",
        help: "売上から経費を引いた年間所得（見込み）に近いものをお選びください。",
        options: [
          { value: "side_small", label: "副業（年間所得 20万〜100万円目安）", desc: "会社員などの本業と並行して副業収入がある段階" },
          { value: "side_mid", label: "副業・兼業（年間所得 100万〜300万円目安）", desc: "副業・兼業の規模が広がり、帳簿管理や節税を意識し始めた段階" },
          { value: "freelance_mid", label: "専業フリーランス（年間所得 300万〜700万円目安）", desc: "個人事業がメインで、青色申告65万円控除や業務効率化が重要な段階" },
          { value: "freelance_high", label: "高所得フリーランス（年間所得 700万円以上）", desc: "税負担が大きく、税理士への相談や法人化検討も視野に入る段階" }
        ]
      },
      {
        id: "blueStatus",
        step: 2,
        title: "青色申告承認申請書の提出状況は？",
        help: "青色申告特別控除の適用には、期限内の「所得税の青色申告承認申請書」提出が前提となります。",
        options: [
          { value: "submitted", label: "すでに提出済み", desc: "税務署へ開業届・青色申告承認申請書を提出済み（控えあり）" },
          { value: "planning", label: "これから開業届と合わせて提出予定", desc: "今年分・来年分に向けて申請準備を進めている" },
          { value: "white", label: "まだ出していない・白色申告", desc: "現在は白色申告、またはこれまで申請手続きをしていない" },
          { value: "unknown", label: "よくわからない", desc: "提出した記憶がない、または自分が対象か確認できていない" }
        ]
      },
      {
        id: "bookkeeping",
        step: 3,
        title: "日々の記帳・レシート管理の方法は？",
        help: "青色申告55万・65万円控除には原則として複式簿記による記帳と貸借対照表・損益計算書の添付が必要です。",
        options: [
          { value: "cloud", label: "クラウド会計ソフトで自動連携中", desc: "銀行口座・クレカ連携やレシート読取で複式簿記を自動作成している" },
          { value: "sheet", label: "Excel・スプレッドシートで管理", desc: "自作シートやテンプレートで売上・経費を手入力管理している" },
          { value: "paper", label: "紙ノートやレシートを溜めている", desc: "領収書を封筒にまとめている・手書きノート中心" },
          { value: "none", label: "まだ何も始めていない", desc: "これから記帳の仕組みを整えたい状態" }
        ]
      },
      {
        id: "accountSeparation",
        step: 4,
        title: "事業用口座・クレジットカードの分離状況は？",
        help: "生活費と事業資金を分けておくと、仕訳の手間と入力ミスを大幅に減らせます。",
        options: [
          { value: "full", label: "事業専用口座・クレカを完全分離", desc: "売上入金も経費決済も専用口座・専用カードに統一している" },
          { value: "partial", label: "一部だけ分けている", desc: "口座だけ分けたが、カード決済や現金払いは混在している" },
          { value: "mixed", label: "プライベートと混在している", desc: "普段使いの生活口座・個人カードのまま出し入れしている" }
        ]
      },
      {
        id: "filingMethod",
        step: 5,
        title: "確定申告の提出方法・e-Tax準備は？",
        help: "青色申告65万円控除の一般要件には、e-Taxによる電子申告（または優良電子帳簿保存）が含まれます。",
        options: [
          { value: "etax_mynumber", label: "マイナンバーカード＋e-Tax電子申告で提出予定", desc: "電子証明書・ICカードリーダーまたはスマホ読取の準備ができている" },
          { value: "cloud_etax", label: "会計ソフト経由で電子申告したい", desc: "クラウド会計ソフトの電子申告機能を使ってオンライン提出したい" },
          { value: "paper", label: "紙で郵送・窓口提出予定", desc: "印刷した申告書を税務署へ郵送または持参する予定" },
          { value: "tax_accountant", label: "税理士へ相談・依頼を検討中", desc: "確定申告や節税・法人化判断を含めて税理士に相談したい" }
        ]
      }
    ],
    recommendations: {
      prBadge: "PR",
      prNotice: "本セクションにはプロモーションが含まれる公開解説記事への案内リンクを掲載しています。各記事は比較・検討の参考情報としてご覧ください。",
      fallbackTopUrl: "https://note.com/kakei_tenken_lab",
      items: {
        cloud_accounting: {
          id: "cloud_accounting",
          badge: "青色申告65万円・記帳自動化ガイド",
          title: "クラウド会計ソフト・開業届・青色申告65万円の準備比較ガイド",
          desc: "口座自動連携から複式簿記・e-Tax電子申告まで、副業・フリーランスが迷わず準備を進めるための会計ソフト選びと手順を整理しています。",
          ctaText: "会計ソフト・青色申告ガイドを読む →",
          url: "https://note.com/kakei_tenken_lab/n/nf25c5c07fa90"
        },
        zeirishi: {
          id: "zeirishi",
          badge: "高所得・専門家相談ガイド",
          title: "フリーランス・個人事業主の税理士比較・相談タイミング整理ガイド",
          desc: "所得700万円超や確定申告の丸投げ・法人化検討に向けて、失敗しない税理士選びのチェックポイントと費用相場の見方をまとめています。",
          ctaText: "税理士比較・相談ガイドを読む →",
          url: "https://note.com/kakei_tenken_lab/n/n7d675521bc8b"
        },
        fp_household: {
          id: "fp_household",
          badge: "副業・家計と将来設計ガイド",
          title: "副業・フリーランスの家計管理・将来資金とFP相談の整理ガイド",
          desc: "事業のお金と生活費の切り分け、納税資金の積立、iDeCoや保険など世帯全体のマネープランを見直す手順を解説しています。",
          ctaText: "家計・FP相談整理ガイドを読む →",
          url: "https://note.com/kakei_tenken_lab/n/nba964610fe97"
        }
      }
    },
    faqs: [
      {
        "q": "この診断結果だけで青色申告特別控除（65万円など）の適用が確定しますか？",
        "a": "いいえ。本ツールは2026年時点の一般的な公開制度基準をもとにした準備度セルフチェック（概算）です。実際の控除適用には、期限内の承認申請書提出・正規の簿記の原則による記帳・期限内申告・e-Tax提出などの法定要件を満たす必要があり、個別判断は税理士または所轄税務署へご確認ください。"
      },
      {
        "q": "副業で年間所得がまだ少ない場合でも青色申告の準備をする意味はありますか？",
        "a": "事業所得として継続的に取り組む場合、口座分離や記帳習慣を早い段階から作っておくと確定申告期の負担が大きく軽減されます。なお、副業収入が事業所得に該当するか雑所得に該当するかは実態によって異なるため、国税庁の公開基準や専門家へご確認ください。"
      },
      {
        "q": "55万円控除と65万円控除の主な違いは何ですか？",
        "a": "一般的な公開基準では、複式簿記による記帳・貸借対照表と損益計算書の添付・期限内申告などの要件を満たすと55万円控除となり、さらにe-Taxによる電子申告または優良電子帳簿保存の要件を満たすことで65万円控除の対象となります。"
      },
      {
        "q": "青色申告承認申請書の提出期限はいつですか？",
        "a": "一般的な公開基準では、青色申告を受けたい年の3月15日まで（その年の1月16日以降に新規開業した場合は開業日から2か月以内）に所轄税務署へ提出する必要があります。土日祝による期限移動や個別要件は国税庁公式サイト・税務署でご確認ください。"
      },
      {
        "q": "入力した回答データは外部サーバーへ送信・保存されますか？",
        "a": "いいえ。回答内容・スコア計算・5軸レーダー描画・PNG結果画像の生成はすべてお使いのブラウザ内だけで完結しており、外部送信や個人情報収集は一切行いません。"
      }
    ]
  };

  function isDemoMode() {
    if (window.APP_FORCE_DEMO === true) return true;
    var params = new URLSearchParams(window.location.search);
    return params.get("mode") === "demo";
  }

  var state = {
    config: null,
    demo: isDemoMode(),
    stepIndex: 0,
    answers: {
      incomeBand: "side_mid",
      blueStatus: "planning",
      bookkeeping: "sheet",
      accountSeparation: "partial",
      filingMethod: "cloud_etax"
    }
  };

  function el(id) {
    return document.getElementById(id);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function loadConfig() {
    if (window.INLINE_CONFIG) {
      return Promise.resolve(window.INLINE_CONFIG);
    }
    if (window.location.protocol === "file:") {
      return Promise.resolve(FALLBACK_CONFIG);
    }
    return fetch("./config.json", { cache: "no-store" })
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .catch(function () {
        return FALLBACK_CONFIG;
      });
  }

  function renderHeaderBadge() {
    var slot = el("headerBadgeSlot");
    slot.innerHTML = "";
    var span = document.createElement("span");
    if (state.demo) {
      span.className = "badge-demo";
      span.textContent = "デモモード表示中（外部誘導なし）";
    } else {
      span.className = "badge-free";
      span.textContent = "無料・登録不要";
    }
    slot.appendChild(span);
  }

  function renderFaqs() {
    var faqList = el("faqList");
    if (!faqList || !state.config || !state.config.faqs) return;
    faqList.innerHTML = state.config.faqs.map(function (item, idx) {
      return (
        '<details class="faq-item"' + (idx === 0 ? " open" : "") + ">" +
          "<summary>" + escapeHtml(item.q) + "</summary>" +
          "<p>" + escapeHtml(item.a) + "</p>" +
        "</details>"
      );
    }).join("");
  }

  function renderQuestion() {
    var questions = state.config.questions;
    var q = questions[state.stepIndex];
    var total = questions.length;
    var pct = Math.round(((state.stepIndex + 1) / total) * 100);

    el("progressStepText").textContent = "質問 " + (state.stepIndex + 1) + " / " + total;
    el("progressPercentText").textContent = pct + "%";
    el("progressBarFill").style.width = pct + "%";
    el("progressBarTrack").setAttribute("aria-valuenow", String(pct));

    el("questionHeading").textContent = "Q" + q.step + ". " + q.title;
    el("questionHelp").textContent = q.help || "";

    var container = el("optionsContainer");
    container.innerHTML = "";
    var currentVal = state.answers[q.id];

    q.options.forEach(function (opt) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "option-btn";
      btn.setAttribute("data-value", opt.value);
      btn.setAttribute("aria-pressed", currentVal === opt.value ? "true" : "false");

      var lbl = document.createElement("span");
      lbl.className = "option-label";
      lbl.textContent = opt.label;
      btn.appendChild(lbl);

      if (opt.desc) {
        var desc = document.createElement("span");
        desc.className = "option-desc";
        desc.textContent = opt.desc;
        btn.appendChild(desc);
      }

      btn.addEventListener("click", function () {
        state.answers[q.id] = opt.value;
        var siblings = container.querySelectorAll(".option-btn");
        siblings.forEach(function (s) {
          s.setAttribute("aria-pressed", s.getAttribute("data-value") === opt.value ? "true" : "false");
        });
        _scheduleAutoAdvance();
      });

      container.appendChild(btn);
    });

    var backBtn = el("backBtn");
    if (state.stepIndex === 0) {
      backBtn.classList.add("hidden");
    } else {
      backBtn.classList.remove("hidden");
    }

    var nextBtn = el("nextBtn");
    if (state.stepIndex === total - 1) {
      nextBtn.textContent = "診断結果を見る →";
    } else {
      nextBtn.textContent = "次の質問へ →";
    }
  }

  function buildRadarSvg(axes) {
    var cx = 190;
    var cy = 148;
    var maxR = 88;
    var levels = [25, 50, 75, 100];
    var count = axes.length;

    function pt(index, radius) {
      var angle = (-Math.PI / 2) + (index * 2 * Math.PI / count);
      return {
        x: cx + Math.cos(angle) * radius,
        y: cy + Math.sin(angle) * radius
      };
    }

    var gridPolys = levels.map(function (lv) {
      var r = (lv / 100) * maxR;
      var pts = [];
      for (var i = 0; i < count; i++) {
        var p = pt(i, r);
        pts.push(p.x.toFixed(1) + "," + p.y.toFixed(1));
      }
      return '<polygon points="' + pts.join(" ") + '" fill="none" stroke="#cbd5e1" stroke-width="1"/>';
    }).join("");

    var axisLines = axes.map(function (_a, i) {
      var p = pt(i, maxR);
      return '<line x1="' + cx + '" y1="' + cy + '" x2="' + p.x.toFixed(1) + '" y2="' + p.y.toFixed(1) + '" stroke="#cbd5e1" stroke-width="1"/>';
    }).join("");

    var dataPts = axes.map(function (a, i) {
      var p = pt(i, (a.score / 100) * maxR);
      return p.x.toFixed(1) + "," + p.y.toFixed(1);
    }).join(" ");

    var dots = axes.map(function (a, i) {
      var p = pt(i, (a.score / 100) * maxR);
      return '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="4.5" fill="#1d4ed8" stroke="#ffffff" stroke-width="1.5"/>';
    }).join("");

    var labels = axes.map(function (a, i) {
      var p = pt(i, maxR + 28);
      var anchor = "middle";
      if (p.x < cx - 18) anchor = "end";
      if (p.x > cx + 18) anchor = "start";
      var dyOffset = i === 0 ? -4 : (p.y > cy + 50 ? 6 : 2);
      return (
        '<text x="' + p.x.toFixed(1) + '" y="' + (p.y + dyOffset).toFixed(1) + '" text-anchor="' + anchor + '" font-size="11.5" font-weight="700" fill="#0f172a">' +
          escapeHtml(a.label) +
        "</text>" +
        '<text x="' + p.x.toFixed(1) + '" y="' + (p.y + dyOffset + 14).toFixed(1) + '" text-anchor="' + anchor + '" font-size="11" font-weight="800" fill="#1d4ed8">' +
          a.score + "点" +
        "</text>"
      );
    }).join("");

    return (
      '<svg viewBox="0 0 380 296" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="5軸準備度レーダーチャート">' +
        '<rect x="0" y="0" width="380" height="296" rx="12" fill="#f8fafc"/>' +
        gridPolys +
        axisLines +
        '<polygon points="' + dataPts + '" fill="rgba(29,78,216,0.20)" stroke="#1d4ed8" stroke-width="2.5"/>' +
        dots +
        labels +
      "</svg>"
    );
  }

  function buildDeductionSvg(deduction) {
    var tiers = [
      { key: "white_0", label: "白色申告", sub: "申請未提出", val: 0, barW: 14 },
      { key: "blue_10", label: "青色10万円", sub: "簡易簿記", val: 10, barW: 38 },
      { key: "blue_55", label: "青色55万円", sub: "複式簿記・紙", val: 55, barW: 144 },
      { key: "blue_65", label: "青色65万円", sub: "複式＋e-Tax", val: 65, barW: 172 }
    ];

    var rows = tiers.map(function (t, idx) {
      var y = 34 + idx * 62;
      var isCurrent = t.key === deduction.tierKey;
      var fill = isCurrent ? (t.val === 65 ? "#059669" : "#1d4ed8") : "#cbd5e1";
      var rowBg = isCurrent ? '<rect x="10" y="' + (y - 14) + '" width="360" height="52" rx="10" fill="#eff6ff" stroke="#93c5fd" stroke-width="1.2"/>' : "";
      var badge = isCurrent
        ? '<rect x="292" y="' + (y - 4) + '" width="70" height="22" rx="11" fill="' + fill + '"/><text x="327" y="' + (y + 11) + '" text-anchor="middle" font-size="10.5" font-weight="800" fill="#ffffff">現在目安</text>'
        : "";
      return (
        rowBg +
        '<text x="20" y="' + (y + 5) + '" font-size="12" font-weight="800" fill="#0f172a">' + t.label + "</text>" +
        '<text x="20" y="' + (y + 22) + '" font-size="10" fill="#64748b">' + t.sub + "</text>" +
        '<rect x="104" y="' + (y - 2) + '" width="172" height="18" rx="9" fill="#e2e8f0"/>' +
        '<rect x="104" y="' + (y - 2) + '" width="' + t.barW + '" height="18" rx="9" fill="' + fill + '"/>' +
        '<text x="104" y="' + (y + 30) + '" font-size="10.5" font-weight="700" fill="' + (isCurrent ? "#0f172a" : "#64748b") + '">控除枠目安：' + t.val + "万円</text>" +
        badge
      );
    }).join("");

    return (
      '<svg viewBox="0 0 380 296" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="控除枠ステップアップ比較グラフ">' +
        '<rect x="0" y="0" width="380" height="296" rx="12" fill="#f8fafc"/>' +
        rows +
      "</svg>"
    );
  }

  function renderSummaryCanvas(res) {
    var canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 630;
    var ctx = canvas.getContext("2d");

    // 背景グラデーション
    var bg = ctx.createLinearGradient(0, 0, 1200, 630);
    bg.addColorStop(0, "#0f172a");
    bg.addColorStop(0.55, "#1e3a8a");
    bg.addColorStop(1, "#0f766e");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1200, 630);

    // メイン白カード
    ctx.fillStyle = "rgba(255,255,255,0.97)";
    ctx.beginPath();
    ctx.roundRect(40, 36, 1120, 558, 24);
    ctx.fill();

    // ヘッダーラベル
    ctx.fillStyle = "#eff6ff";
    ctx.beginPath();
    ctx.roundRect(76, 68, 430, 38, 19);
    ctx.fill();
    ctx.fillStyle = "#1d4ed8";
    ctx.font = "bold 19px sans-serif";
    ctx.fillText("青色申告＆会計ソフト準備 30秒セルフチェック結果", 96, 94);

    // タイトル・ランク
    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 36px sans-serif";
    ctx.fillText("準備度ランク " + res.rank + " ｜ 総合スコア " + res.totalScore + " / 100点", 76, 158);

    ctx.fillStyle = "#475569";
    ctx.font = "22px sans-serif";
    ctx.fillText("想定控除区分（目安）：" + res.deduction.shortLabel + " ／ " + res.incomeLabel, 76, 198);

    // 左側：5軸バー
    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 22px sans-serif";
    ctx.fillText("5軸チェックバランス", 76, 254);

    res.axes.forEach(function (axis, idx) {
      var y = 286 + idx * 48;
      ctx.fillStyle = "#334155";
      ctx.font = "bold 19px sans-serif";
      ctx.fillText(axis.label, 76, y + 18);

      ctx.fillStyle = "#e2e8f0";
      ctx.beginPath();
      ctx.roundRect(216, y, 360, 22, 11);
      ctx.fill();

      ctx.fillStyle = axis.score >= 70 ? "#059669" : (axis.score >= 45 ? "#1d4ed8" : "#d97706");
      ctx.beginPath();
      ctx.roundRect(216, y, Math.max(18, Math.round(360 * (axis.score / 100))), 22, 11);
      ctx.fill();

      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 19px sans-serif";
      ctx.fillText(axis.score + "点", 590, y + 18);
    });

    // 右側：次の一歩 3ステップ
    ctx.fillStyle = "#f8fafc";
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(664, 226, 460, 294, 18);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#1e3a8a";
    ctx.font = "bold 22px sans-serif";
    ctx.fillText("次にやるべき3ステップ", 690, 266);

    res.nextSteps.forEach(function (st, idx) {
      var y = 310 + idx * 72;
      ctx.fillStyle = "#1d4ed8";
      ctx.beginPath();
      ctx.roundRect(688, y - 20, 78, 26, 13);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 14px sans-serif";
      ctx.fillText("STEP " + (idx + 1), 701, y - 2);

      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 15.5px sans-serif";
      var shortT = st.title.length > 18 ? st.title.slice(0, 18) + "…" : st.title;
      ctx.fillText(shortT, 776, y - 2, 330);

      ctx.fillStyle = "#64748b";
      ctx.font = "13.5px sans-serif";
      var shortD = st.detail.length > 29 ? st.detail.slice(0, 29) + "…" : st.detail;
      ctx.fillText(shortD, 688, y + 25, 418);
    });

    // フッター免責
    ctx.fillStyle = "#64748b";
    ctx.font = "14px sans-serif";
    ctx.fillText("※2026年時点の一般公開制度基準に基づく準備度セルフチェック（概算）です。個別税務判断は税理士・所轄税務署へご確認ください。", 76, 566);

    var dataUrl = canvas.toDataURL("image/png");
    el("downloadPngBtn").setAttribute("href", dataUrl);

    var preview = el("canvasPreview");
    preview.innerHTML = "";
    var img = document.createElement("img");
    img.src = dataUrl;
    img.alt = "青色申告準備度セルフチェック結果サマリー画像";
    preview.appendChild(img);
  }

  function renderLiveRecommendations(res) {
    var slot = el("liveRecommendationsSlot");
    slot.innerHTML = "";
    // ?mode=demo および standalone-demo.html ではDOMを一切生成しない
    if (state.demo) {
      return;
    }

    var recCfg = state.config.recommendations;
    if (!recCfg || !recCfg.items) return;

    var sec = document.createElement("div");
    sec.className = "rec-section";

    var head = document.createElement("div");
    head.className = "rec-header";
    var h3 = document.createElement("h3");
    h3.textContent = "あなたの準備段階に合うおすすめ解説ガイド";
    var pr = document.createElement("span");
    pr.className = "pr-tag";
    pr.textContent = recCfg.prBadge || "";
    head.appendChild(h3);
    head.appendChild(pr);
    sec.appendChild(head);

    var note = document.createElement("p");
    note.className = "pr-note";
    note.textContent = (recCfg.prNotice || "") + "（" + res.recommendation.reason + "）";
    sec.appendChild(note);

    var list = document.createElement("div");
    list.className = "rec-list";

    var keys = res.recommendation.orderedKeys || ["cloud_accounting", "zeirishi", "fp_household"];
    keys.slice(0, 2).forEach(function (k, idx) {
      var item = recCfg.items[k];
      if (!item) return;
      var card = document.createElement("article");
      card.className = "rec-card" + (idx === 0 ? " is-primary" : "");

      var badge = document.createElement("span");
      badge.className = "rec-badge";
      badge.textContent = (idx === 0 ? "最優先おすすめ ｜ " : "あわせて確認 ｜ ") + item.badge;
      card.appendChild(badge);

      var title = document.createElement("h4");
      title.textContent = item.title;
      card.appendChild(title);

      var desc = document.createElement("p");
      desc.textContent = item.desc;
      card.appendChild(desc);

      var link = document.createElement("a");
      link.className = idx === 0 ? "btn btn-primary" : "btn btn-secondary";
      link.href = item.url || recCfg.fallbackTopUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = item.ctaText;
      card.appendChild(link);

      list.appendChild(card);
    });

    sec.appendChild(list);
    slot.appendChild(sec);
  }

  function renderDemoConfigPanel() {
    var slot = el("demoConfigSlot");
    slot.innerHTML = "";
    if (!state.demo) return;

    var sanitized = {
      appId: state.config.appId,
      version: state.config.version,
      title: state.config.title,
      estimatedTime: state.config.estimatedTime,
      privacyNote: state.config.privacyNote,
      disclaimer: state.config.disclaimer,
      questions: state.config.questions
    };
    var jsonText = JSON.stringify(sanitized, null, 2);

    var noticeBox = document.createElement("section");
    noticeBox.className = "demo-fallback-box";
    noticeBox.setAttribute("data-testid", "demo-fallback-notice");
    noticeBox.innerHTML =
      '<span class="demo-fallback-badge">デモモード表示中</span>' +
      '<h3>診断結果に応じた個別のご案内エリア（サンプル枠）</h3>' +
      '<p>※デモモード：本番導入時は、診断スコア・控除区分に合わせて貴社フォーム、相談予約ページ、公式LINE、サービス案内ページなどへ自動で誘導を出し分けられます。</p>' +
      '<button type="button" class="btn btn-demo-disabled" data-testid="demo-disabled-cta" disabled aria-disabled="true">貴社のお問い合わせ・予約ページへ（デモボタン）</button>';
    slot.appendChild(noticeBox);

    var panel = document.createElement("div");
    panel.className = "demo-panel";
    panel.innerHTML =
      '<div class="demo-panel-head">' +
        '<span class="demo-panel-title">config.json 設定分離プレビュー（技術デモ限定機能）</span>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
          '<button id="toggleJsonBtn" type="button" class="btn btn-secondary" style="min-height:40px;padding:6px 12px;font-size:0.82rem;">設定JSONを開く</button>' +
          '<button id="copyJsonBtn" type="button" class="btn btn-secondary" style="min-height:40px;padding:6px 12px;font-size:0.82rem;">JSONをコピー</button>' +
        "</div>" +
      "</div>" +
      '<div id="demoJsonWrap" class="demo-json-wrap hidden">' +
        '<pre id="demoJsonPre" class="demo-json-pre"></pre>' +
      "</div>";

    slot.appendChild(panel);
    el("demoJsonPre").textContent = jsonText;

    var toggleBtn = el("toggleJsonBtn");
    var wrap = el("demoJsonWrap");
    toggleBtn.addEventListener("click", function () {
      var hidden = wrap.classList.toggle("hidden");
      toggleBtn.textContent = hidden ? "設定JSONを開く" : "設定JSONを閉じる";
    });

    var copyBtn = el("copyJsonBtn");
    copyBtn.addEventListener("click", function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(jsonText).then(function () {
          copyBtn.textContent = "コピーしました";
          setTimeout(function () { copyBtn.textContent = "JSONをコピー"; }, 1800);
        }).catch(function () {
          copyBtn.textContent = "コピー不可環境";
        });
      } else {
        copyBtn.textContent = "コピー完了（表示確認）";
      }
    });
  }

  function renderResult() {
    var res = window.BlueReturnCalc.evaluate(state.answers);

    el("wizardSection").classList.add("hidden");
    el("resultSection").classList.remove("hidden");
    if (window.SimTelemetry && typeof window.SimTelemetry.track === "function") { window.SimTelemetry.track("sim_result_view", { tool_id: "tool3-blue-return-check" }); }

    var heroBox = el("scoreHeroBox");
    heroBox.className = "score-hero " + res.rankTone;
    el("rankBadge").textContent = res.rankBadge;
    el("resultHeading").textContent = res.rankHeadline;
    el("dialRank").textContent = res.rank;
    el("dialScore").textContent = String(res.totalScore);
    el("rankSummary").textContent = res.rankSummary;

    el("kpiDeduction").textContent = res.deduction.shortLabel;
    el("kpiDeductionSub").textContent = res.deduction.isPendingApplication
      ? "※承認申請書の期限内提出後"
      : "一般公開基準の目安";

    var gapEl = el("kpiGap");
    if (res.deduction.gapMan === 0) {
      gapEl.textContent = res.deduction.isPendingApplication ? "申請提出で達成" : "65万円基準 達成";
      gapEl.className = "kpi-val good num";
    } else {
      gapEl.textContent = "+" + res.deduction.gapMan + "万円の伸びしろ";
      gapEl.className = "kpi-val accent num";
    }
    el("kpiGapSub").textContent = "最大65万円区分との差額目安";

    el("kpiWeakest").textContent = res.weakestAxis.label;
    el("kpiWeakestSub").textContent = "現在スコア " + res.weakestAxis.score + " / 100点";

    el("radarSvgHolder").innerHTML = buildRadarSvg(res.axes);
    el("deductionSvgHolder").innerHTML = buildDeductionSvg(res.deduction);
    el("deductionNote").textContent = res.deduction.note;

    var stepsEl = el("nextStepsList");
    stepsEl.innerHTML = "";
    res.nextSteps.forEach(function (st, idx) {
      var label = document.createElement("label");
      label.className = "check-item";
      label.innerHTML =
        '<input type="checkbox" aria-label="ステップ' + (idx + 1) + 'を完了にする">' +
        '<div class="check-body">' +
          '<div class="check-head">' +
            '<span class="check-step-num">STEP ' + (idx + 1) + "</span>" +
            '<span class="check-prio">' + escapeHtml(st.priority) + "</span>" +
            '<span class="check-title">' + escapeHtml(st.title) + "</span>" +
          "</div>" +
          '<p class="check-detail">' + escapeHtml(st.detail) + "</p>" +
        "</div>";
      var cb = label.querySelector("input");
      cb.addEventListener("change", function () {
        label.classList.toggle("checked", cb.checked);
      });
      stepsEl.appendChild(label);
    });

    renderSummaryCanvas(res);
    renderLiveRecommendations(res);
    renderDemoConfigPanel();

    el("resultSection").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function bindEvents() {
    el("startBtn").addEventListener("click", function () {
      el("resultSection").classList.add("hidden");
      el("wizardSection").classList.remove("hidden");
      el("wizardSection").scrollIntoView({ behavior: "smooth", block: "start" });
    });

    el("backBtn").addEventListener("click", function () {
      _cancelAutoAdvance();
      if (state.stepIndex > 0) {
        state.stepIndex -= 1;
        renderQuestion();
      }
    });

    el("nextBtn").addEventListener("click", function () {
      var total = state.config.questions.length;
      if (state.stepIndex < total - 1) {
        state.stepIndex += 1;
        renderQuestion();
      } else {
        renderResult();
      }
    });

    el("retryBtn").addEventListener("click", function () {
      state.stepIndex = 0;
      el("resultSection").classList.add("hidden");
      el("wizardSection").classList.remove("hidden");
      renderQuestion();
      el("wizardSection").scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  function stripLiveOnlyForDemo() {
    if (!state.demo) return;
    var selectors = ['[data-live-only="true"]', '.live-only', '.breadcrumb', '.cross-tool-section'];
    for (var s = 0; s < selectors.length; s++) {
      var nodes = document.querySelectorAll(selectors[s]);
      for (var i = 0; i < nodes.length; i++) {
        if (nodes[i] && typeof nodes[i].remove === "function") {
          nodes[i].remove();
        }
      }
    }
  }

  function init() {
    stripLiveOnlyForDemo();
    loadConfig().then(function (cfg) {
      stripLiveOnlyForDemo();
      state.config = cfg;
      el("headerTitle").textContent = cfg.shortTitle || cfg.title;
      el("heroHeading").textContent = cfg.title;
      el("heroSubtitle").textContent = cfg.subtitle;
      el("startBtn").textContent = cfg.primaryCtaText || "診断を始める →";
      renderHeaderBadge();
      renderFaqs();
      renderQuestion();
      bindEvents();
    (function () {
      var _p = new URLSearchParams(window.location.search || "");
      var _isDemo = window.APP_FORCE_DEMO === true || _p.get("mode") === "demo";
      if (!_isDemo) return;
      try { renderResult(); } catch (_e) {}
      var _res = document.getElementById("resultSection");
      if (_res && !_res.querySelector('[data-testid="demo-config-preview"]')) {
        var _raw = (cfg) || {};
        var _safe = {
          toolId: "tool3-blue-return-check",
          mode: "demo_clean_isolated",
          schemaVersion: _raw.schemaVersion || "1.0.0",
          title: (_raw.meta && _raw.meta.title) || _raw.title || "tool3-blue-return-check",
          externalLinksDisabled: true
        };
        var _box = document.createElement("div");
        _box.setAttribute("data-testid", "demo-config-preview");
        _box.style.cssText = "margin-top:16px;padding:14px 16px;border-radius:12px;background:#0f172a;color:#e2e8f0;overflow-x:auto;font-size:12px;";
        _box.innerHTML = "<strong style='display:block;margin-bottom:6px;color:#93c5fd;'>config.json 分離設定プレビュー（B2B導入・カスタマイズ実演用／外部URL除外済）</strong><pre style='margin:0;white-space:pre-wrap;word-break:break-word;'></pre>";
        _box.querySelector("pre").textContent = JSON.stringify(_safe, null, 2);
        _res.appendChild(_box);
      }
    })();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
