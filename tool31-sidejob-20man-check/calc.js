/* tool31-sidejob-20man-check/calc.js
 * 副業20万円の壁＆確定申告30秒判定＋住民税バレ防止チェッカー 純粋計算エンジン
 * 一般公開されている所得税・住民税制度の標準基準に基づく参考目安（個別税務相談非該当）
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.Tool31Calc = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var WALL_YEN = 200000;

  function clampNum(val, min, max, fallback) {
    var n = Number(val);
    if (!Number.isFinite(n)) return fallback;
    if (n < min) return min;
    if (n > max) return max;
    return Math.round(n);
  }

  function evaluate(rawInput) {
    var input = rawInput || {};
    var mainJob = ["salaried_one", "salaried_multi", "freelance"].indexOf(input.mainJob) >= 0
      ? input.mainJob
      : "salaried_one";
    var sideType = ["misc_biz", "part_time", "mixed"].indexOf(input.sideType) >= 0
      ? input.sideType
      : "misc_biz";
    var revenueMan = clampNum(input.revenueMan, 0, 500, 35);
    var expenseMan = clampNum(input.expenseMan, 0, 300, 8);
    var otherFiling = input.otherFiling === "yes" ? "yes" : "no";
    var residentTaxPref = input.residentTaxPref === "any" ? "any" : "self";

    var revenueYen = revenueMan * 10000;
    // 給与所得（アルバイト等）は経費控除ではなく収入ベースで20万円ラインを判定
    var effectiveExpenseYen = sideType === "part_time" ? 0 : Math.min(revenueYen, expenseMan * 10000);
    var sideIncomeYen = Math.max(0, revenueYen - effectiveExpenseYen);
    var diffFromWallYen = sideIncomeYen - WALL_YEN;

    var statusCode = "RESIDENT_TAX_ONLY";
    var badge = "住民税申告が必要目安";
    var headline = "所得税の確定申告は不要目安ですが、「住民税の申告」は別途必要です";
    var summary = "副業所得が20万円以下のため所得税の確定申告は原則不要の目安ですが、住民税には20万円ルールがありません。お住まいの市区町村への住民税申告を忘れないようご注意ください。";
    var tone = "amber";

    if (sideIncomeYen === 0 && mainJob === "salaried_one" && otherFiling === "no") {
      statusCode = "NO_INCOME";
      badge = "申告不要目安（所得0円）";
      headline = "副業所得が0円のため、現条件では確定申告不要の目安です";
      summary = "売上から必要経費を差し引いた副業所得が0円の目安です。ただし報酬から源泉徴収税が引かれている場合、確定申告をすると還付を受けられる可能性があります。";
      tone = "emerald";
    } else if (mainJob === "freelance") {
      statusCode = "FILING_REQUIRED_BASE";
      badge = "確定申告が必要目安";
      headline = "個人事業主・フリーランスは原則として確定申告が必要です";
      summary = "本業が個人事業主・フリーランスの場合、会社員の「20万円以下申告不要ルール」は適用されません。青色申告特別控除（最大65万円）の活用と領収書・CSVの整理を早めに進めるのが得策です。";
      tone = "rose";
    } else if (mainJob === "salaried_multi") {
      statusCode = "FILING_REQUIRED_BASE";
      badge = "確定申告が必要目安";
      headline = "給与が2か所以上（または高額給与）のため確定申告が必要目安です";
      summary = "年末調整を受けていない給与収入と副業所得の合計が20万円を超える場合など、原則として確定申告が必要です。すべての源泉徴収票と副業の収支内訳を揃えて確認しましょう。";
      tone = "rose";
    } else if (sideIncomeYen > WALL_YEN) {
      statusCode = "FILING_REQUIRED_OVER_20";
      badge = "確定申告が必要目安（20万円超）";
      headline = "副業所得が20万円を超えているため、所得税の確定申告が必要目安です";
      summary = "売上から必要経費を引いた副業所得が" + Math.round(sideIncomeYen / 10000) + "万円（20万円の壁を" + Math.round(diffFromWallYen / 10000) + "万円超過）となるため、原則として翌年2月16日〜3月15日に確定申告が必要です。";
      tone = "rose";
    } else if (otherFiling === "yes") {
      statusCode = "FILING_REQUIRED_WITH_OTHER";
      badge = "確定申告に含める必要あり";
      headline = "副業所得20万円以下でも、確定申告を行う場合は合算申告が必要です";
      summary = "医療費控除・ふるさと納税（6自治体以上など）・住宅ローン控除初年度などで確定申告をする場合、20万円以下の副業所得も原則として一緒に申告する必要があります。";
      tone = "rose";
    }

    // 住民税バレ防止（普通徴収）リスク判定
    var privacyLevel = "low";
    var privacyTitle = "普通徴収（自分で納付）で対策しやすい区分です";
    var privacyDetail = "雑所得・事業所得（業務委託・アフィリエイト・物販等）は、確定申告書 第二表（または住民税申告書）で「自分で納付（普通徴収）」を選ぶことで、本業の給与天引きと分けられるのが一般的です。";
    if (sideType === "part_time" || sideType === "mixed") {
      privacyLevel = "high";
      privacyTitle = "要注意：アルバイト等の「給与所得」は本業へ合算されやすい区分です";
      privacyDetail = "アルバイト・パート等の給与所得は、多くの自治体で本業の特別徴収（給与天引き）へ合算される運用となっています。普通徴収を希望する場合は、申告前に市区町村の住民税課へ可否を確認してください。";
    } else if (residentTaxPref === "any") {
      privacyLevel = "neutral";
      privacyTitle = "住民税の納付方法は「特別徴収／普通徴収」どちらも選択可能です";
      privacyDetail = "特に勤務先への配慮が不要な場合は特別徴収のままでも手続きが簡単です。将来的に分けたい場合は「自分で納付（普通徴収）」を選択できます。";
    }

    // 概算税額目安（一般公開税率ベースの参考試算：住民税10%、所得税は標準10.21%目安）
    var estResidentTaxYen = Math.round(sideIncomeYen * 0.10);
    var estIncomeTaxYen = (statusCode === "RESIDENT_TAX_ONLY" || statusCode === "NO_INCOME")
      ? 0
      : Math.round(sideIncomeYen * 0.1021);
    var estTotalTaxYen = estResidentTaxYen + estIncomeTaxYen;

    var checklist = [];
    if (statusCode === "FILING_REQUIRED_OVER_20" || statusCode === "FILING_REQUIRED_WITH_OTHER" || statusCode === "FILING_REQUIRED_BASE") {
      checklist.push("副業の年間売上と必要経費（領収書・通帳明細・決済履歴）を1年分まとめる");
      checklist.push("会計ソフト（freee / マネーフォワード等）または収支内訳書で副業所得を確定する");
    } else if (statusCode === "RESIDENT_TAX_ONLY") {
      checklist.push("お住まいの市区町村の「住民税申告書」の提出期限（原則3月15日頃）を確認する");
      checklist.push("経費の領収書・明細を保管し、副業所得が本当に20万円以下か最終確認する");
    } else {
      checklist.push("報酬から源泉徴収されている支払調書がないか確認する（還付の可能性あり）");
    }

    if (sideType === "part_time" || sideType === "mixed") {
      checklist.push("アルバイト先の源泉徴収票を取得し、住民税の徴収方法をお住まいの自治体へ確認する");
    } else if (residentTaxPref === "self") {
      checklist.push("申告書 第二表の住民税欄で必ず「自分で納付（普通徴収）」に◯を付ける");
    }
    checklist.push("副業所得が継続的に増える見込みなら、青色申告（最大65万円控除）や税理士相談の損益分岐を確認する");

    return {
      input: {
        mainJob: mainJob,
        sideType: sideType,
        revenueMan: revenueMan,
        expenseMan: sideType === "part_time" ? 0 : expenseMan,
        otherFiling: otherFiling,
        residentTaxPref: residentTaxPref,
      },
      revenueYen: revenueYen,
      effectiveExpenseYen: effectiveExpenseYen,
      sideIncomeYen: sideIncomeYen,
      wallYen: WALL_YEN,
      diffFromWallYen: diffFromWallYen,
      statusCode: statusCode,
      badge: badge,
      tone: tone,
      headline: headline,
      summary: summary,
      privacyLevel: privacyLevel,
      privacyTitle: privacyTitle,
      privacyDetail: privacyDetail,
      estIncomeTaxYen: estIncomeTaxYen,
      estResidentTaxYen: estResidentTaxYen,
      estTotalTaxYen: estTotalTaxYen,
      checklist: checklist,
    };
  }

  return {
    WALL_YEN: WALL_YEN,
    evaluate: evaluate,
  };
});
