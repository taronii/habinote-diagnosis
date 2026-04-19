// ═══════════════════════════════════════════════════════
//  HABINOTE ダイエット習慣タイプ診断 — A方式 計算ロジック
//  MBTIと同じ直接次元スコアリング
//  4次元 × 二項対立 → 16タイプ
// ═══════════════════════════════════════════════════════

(function () {
  'use strict';

  var DIMS = ['ED', 'PF', 'SG', 'TM'];

  // 各次元の正方向 / 負方向の文字
  var POSITIVE = { ED: 'E', PF: 'P', SG: 'S', TM: 'T' };
  var NEGATIVE = { ED: 'D', PF: 'F', SG: 'G', TM: 'M' };

  // デフォルト（同点時の安定側）
  var DEFAULTS = { ED: 'E', PF: 'P', SG: 'G', TM: 'M' };

  /** Step 1: 次元別にスコアを合算 */
  function groupByDim(answers, questionList) {
    var byDim = {};
    DIMS.forEach(function (d) { byDim[d] = 0; });

    questionList.forEach(function (q) {
      if (answers[q.id] == null) return;
      var centered = answers[q.id] - 3; // 1→-2, 2→-1, 3→0, 4→+1, 5→+2
      byDim[q.dim] += centered * q.polarity;
    });
    return byDim;
  }

  /** Step 2: 非反転質問のみのスコア（タイブレーカー前段） */
  function nonReversedSum(answers, questionList) {
    var sums = {};
    DIMS.forEach(function (d) { sums[d] = 0; });

    questionList.forEach(function (q) {
      if (answers[q.id] == null || q.polarity !== 1) return;
      sums[q.dim] += (answers[q.id] - 3);
    });
    return sums;
  }

  /** Step 3: 各次元の文字を決定 */
  function decideLetter(dim, sum, answers, allQuestions) {
    // 明確な傾向がある場合
    if (sum > 0) return POSITIVE[dim];
    if (sum < 0) return NEGATIVE[dim];

    // 同点: 非反転質問のみで判定
    var nonRev = nonReversedSum(answers, allQuestions);
    if (nonRev[dim] > 0) return POSITIVE[dim];
    if (nonRev[dim] < 0) return NEGATIVE[dim];

    // まだ同点: タイブレーカー質問で判定
    var tbId = window.HABINOTE_TIEBREAKERS[dim];
    if (tbId && answers[tbId] != null) {
      var tbQ = null;
      for (var i = 0; i < allQuestions.length; i++) {
        if (allQuestions[i].id === tbId) { tbQ = allQuestions[i]; break; }
      }
      if (tbQ) {
        var v = (answers[tbId] - 3) * tbQ.polarity;
        if (v > 0) return POSITIVE[dim];
        if (v < 0) return NEGATIVE[dim];
      }
    }

    // 最終手段: デフォルト
    return DEFAULTS[dim];
  }

  /** Step 4: 信頼度計算 */
  function computeConfidence(byDim, mode) {
    // quick: 各次元最大 ±6 (3問×±2), detail: ±12 (6問×±2)
    var max = mode === 'quick' ? 6 : 12;
    var total = 0;

    DIMS.forEach(function (d) {
      total += Math.min(1, Math.abs(byDim[d]) / max) * 100;
    });

    var avg = Math.round(total / DIMS.length);
    if (mode === 'quick') return Math.min(70, avg);
    return Math.min(100, avg);
  }

  /** メイン計算 */
  function calculate(answers, mode) {
    var allQuestions = window.HABINOTE_QUESTIONS;
    var activeQuestions;

    if (mode === 'quick') {
      var quickIds = window.HABINOTE_QUESTIONS_QUICK;
      activeQuestions = allQuestions.filter(function (q) {
        return quickIds.indexOf(q.id) !== -1;
      });
    } else {
      activeQuestions = allQuestions;
    }

    // 次元スコア算出
    var byDim = groupByDim(answers, activeQuestions);

    // 各次元の文字を決定
    var letters = {};
    DIMS.forEach(function (d) {
      letters[d] = decideLetter(d, byDim[d], answers, allQuestions);
    });

    // 4文字コードを生成
    var type = letters.ED + letters.PF + letters.SG + letters.TM;

    // 信頼度
    var confidence = computeConfidence(byDim, mode);

    return {
      type: type,
      letters: letters,
      byDim: byDim,
      confidence: confidence,
      mode: mode
    };
  }

  window.HABINOTE_calc = { calculate: calculate };
})();
