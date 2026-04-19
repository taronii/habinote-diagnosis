// ═══════════════════════════════════════════════════════
//  HABINOTE ダイエット習慣タイプ診断 — UI (16タイプ版)
// ═══════════════════════════════════════════════════════
(function () {
  'use strict';

  var modeEl     = document.getElementById('mode');
  var qSection   = document.getElementById('question-section');
  var qTitle     = document.getElementById('q-title');
  var qCounter   = document.getElementById('q-counter');
  var qOptions   = document.getElementById('q-options');
  var qError     = document.getElementById('q-error');
  var prevBtn    = document.getElementById('prev');
  var nextBtn    = document.getElementById('next');
  var bar        = document.getElementById('bar');
  var progText   = document.getElementById('progress-text');
  var resultEl   = document.getElementById('result');

  var mode       = null;
  var questions  = [];
  var current    = 0;
  var answers    = {};
  var startTime  = 0;

  // ── ハッシュから直接結果表示 ──
  if (maybeRenderFromHash()) return;

  // ── モード選択 ──
  modeEl.querySelectorAll('[data-mode]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      mode = btn.dataset.mode;
      if (mode === 'quick') {
        var quickIds = window.HABINOTE_QUESTIONS_QUICK;
        questions = window.HABINOTE_QUESTIONS.filter(function (q) {
          return quickIds.indexOf(q.id) !== -1;
        });
      } else {
        questions = window.HABINOTE_QUESTIONS.slice();
      }
      startTime = Date.now();
      modeEl.classList.add('hidden');
      qSection.classList.remove('hidden');
      renderQuestion();
    });
  });

  // ── 質問描画 ──
  function renderQuestion() {
    var q = questions[current];
    qCounter.textContent = 'Q' + (current + 1) + ' / ' + questions.length;
    qTitle.textContent = q.text;
    qError.hidden = true;

    var pct = ((current + 1) / questions.length * 100).toFixed(0);
    bar.style.width = pct + '%';
    progText.textContent = (current + 1) + '/' + questions.length;

    qOptions.innerHTML = '';
    var opts = [
      { v: 1, l: 'まったく当てはまらない' },
      { v: 2, l: 'あまり当てはまらない' },
      { v: 3, l: 'どちらともいえない' },
      { v: 4, l: 'やや当てはまる' },
      { v: 5, l: 'とても当てはまる' }
    ];

    opts.forEach(function (o) {
      var label = document.createElement('label');
      var isSelected = answers[q.id] === o.v;
      label.className = isSelected ? 'selected' : '';
      label.innerHTML =
        '<input type="radio" name="likert" value="' + o.v + '" class="sr-only"' + (isSelected ? ' checked' : '') + '>' +
        '<span class="opt-circle' + (isSelected ? ' selected' : '') + '">' + o.v + '</span>' +
        '<span class="text-sm">' + o.l + '</span>';
      label.addEventListener('click', function () { setValue(o.v); });
      qOptions.appendChild(label);
    });

    prevBtn.disabled = current === 0;
    nextBtn.textContent = current === questions.length - 1 ? '結果を見る' : '次へ';
  }

  function setValue(v) {
    var q = questions[current];
    answers[q.id] = v;
    qError.hidden = true;
    var labels = qOptions.querySelectorAll('label');
    labels.forEach(function (lb) {
      var radio = lb.querySelector('input');
      var circle = lb.querySelector('.opt-circle');
      var sel = parseInt(radio.value) === v;
      lb.className = sel ? 'selected' : '';
      circle.className = 'opt-circle' + (sel ? ' selected' : '');
      radio.checked = sel;
    });
  }

  // ── ナビ ──
  nextBtn.addEventListener('click', next);
  prevBtn.addEventListener('click', prev);

  function next() {
    var q = questions[current];
    if (answers[q.id] == null) {
      qError.hidden = false;
      qSection.querySelector('.bg-white').classList.add('shake');
      setTimeout(function () { qSection.querySelector('.bg-white').classList.remove('shake'); }, 300);
      return;
    }
    if (current < questions.length - 1) {
      current++;
      renderQuestion();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      showResult();
    }
  }
  function prev() { if (current > 0) { current--; renderQuestion(); } }

  // ── キーボード ──
  document.addEventListener('keydown', function (e) {
    if (qSection.classList.contains('hidden')) return;
    if ('12345'.indexOf(e.key) !== -1) setValue(parseInt(e.key));
    if (e.key === 'Enter' || e.key === 'ArrowRight') next();
    if (e.key === 'ArrowLeft') prev();
  });

  // ── 結果 ──
  function showResult() {
    var result = window.HABINOTE_calc.calculate(answers, mode);
    qSection.classList.add('hidden');
    resultEl.classList.remove('hidden');
    spawnConfetti();

    var typeData = window.HABINOTE_TYPES[result.type];
    if (!typeData) { resultEl.innerHTML = '<p>タイプが見つかりませんでした。</p>'; return; }

    location.hash = 't=' + result.type + '&m=' + mode + '&c=' + result.confidence;
    resultEl.innerHTML = renderResultHTML(result, typeData);

    var confEl = resultEl.querySelector('#confidence-num');
    if (confEl) countUp(confEl, result.confidence);

    setupShare(result, typeData);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ── 結果HTML ──
  function renderResultHTML(result, t) {
    var acc = t.accent;
    var evoImg = './assets/images/characters/evo/' + t.imageId + 'evo.png';
    var dimLabels = window.HABINOTE_DIM_LABELS;
    var letters = result.letters || {};
    var byDim = result.byDim || {};

    // 次元バー
    var dimBarsHTML = '';
    if (dimLabels) {
      var dims = ['ED', 'PF', 'SG', 'TM'];
      dims.forEach(function (d) {
        var dl = dimLabels[d];
        var letter = letters[d] || '';
        var raw = byDim[d] || 0;
        var maxVal = mode === 'quick' ? 6 : 12;
        var pct = Math.min(100, Math.round((Math.abs(raw) / maxVal) * 100));
        var isPositive = raw >= 0;
        var chosen = isPositive ? dl.positive : dl.negative;
        var chosenIcon = isPositive ? dl.icon.positive : dl.icon.negative;

        dimBarsHTML +=
          '<div class="mb-3">' +
            '<div class="flex justify-between items-center mb-1">' +
              '<span class="text-xs" style="color: var(--text-secondary)">' + dl.icon.positive + ' ' + dl.positive + '</span>' +
              '<span class="text-xs font-bold" style="color: ' + acc + '">' + chosenIcon + ' ' + chosen + '</span>' +
              '<span class="text-xs" style="color: var(--text-secondary)">' + dl.negative + ' ' + dl.icon.negative + '</span>' +
            '</div>' +
            '<div class="w-full h-2 rounded-full" style="background: #f0f0f0">' +
              '<div class="h-2 rounded-full transition-all" style="width: ' + pct + '%; background: ' + acc + '; margin-' + (isPositive ? 'right' : 'left') + ': auto;"></div>' +
            '</div>' +
          '</div>';
      });
    }

    return '' +
      '<div class="result-card fade-up">' +
        '<div class="p-6 text-center" style="background: linear-gradient(135deg, ' + acc + '15, ' + acc + '08)">' +
          '<p class="text-sm font-semibold mb-2" style="color: ' + acc + '">あなたのタイプは…</p>' +
          '<h2 class="text-2xl md:text-3xl font-extrabold mb-1" style="color: ' + acc + '">' + t.icon + ' ' + t.name + '</h2>' +
          '<p class="text-xs font-mono mb-2" style="color: var(--text-secondary)">Type: ' + t.code + '</p>' +
          '<p class="text-sm mb-4" style="color: var(--text-secondary)">' + t.short + '</p>' +
          '<div class="flex flex-col items-center gap-4">' +
            '<img src="' + evoImg + '" alt="' + t.character + '" class="w-40 h-40 float">' +
            '<p class="text-sm font-bold">' + t.icon + ' ' + t.character + '</p>' +
            '<p class="text-xs" style="color: var(--text-secondary)">' + t.charDesc + '</p>' +
            '<div class="confidence-ring" style="--acc: ' + acc + '; --pct: ' + result.confidence + '">' +
              '<div class="confidence-inner"><span id="confidence-num">0</span>%</div>' +
            '</div>' +
            '<p class="text-xs" style="color: var(--text-secondary)">' +
              (mode === 'quick' ? 'サクッとモード（精度上限70%）' : '信頼度') +
            '</p>' +
          '</div>' +
        '</div>' +

        '<!-- 次元バー -->' +
        '<div class="p-6">' +
          '<h3 class="font-bold mb-4" style="color: ' + acc + '">あなたの4つの傾向</h3>' +
          dimBarsHTML +
        '</div>' +

        '<!-- 概要 -->' +
        '<div class="px-6 pb-6">' +
          '<h3 class="font-bold mb-2" style="color: ' + acc + '">タイプ概要</h3>' +
          '<p class="text-sm leading-relaxed" style="color: var(--text-secondary)">' + t.description + '</p>' +
        '</div>' +
      '</div>' +

      '<div class="grid md:grid-cols-2 gap-4 mt-4">' +
        renderAdviceCard('🥗 食事', t.diet, acc) +
        renderAdviceCard('🏋️ 運動', t.exercise, acc) +
        renderAdviceCard('⏰ 習慣', t.habit, acc) +
        renderAdviceCard('⚠️ つまずき対策', t.trouble, acc) +
      '</div>' +

      (mode === 'quick' ?
        '<div class="mt-4 text-center">' +
          '<button id="upgrade-btn" class="btn btn-primary" style="padding: 0.875rem 2rem">' +
            '🔍 じっくり診断（24問）でもっと詳しく' +
          '</button>' +
        '</div>' : '') +

      '<div class="result-card mt-6 p-6 fade-up" style="animation-delay: 0.3s">' +
        '<h3 class="font-bold text-center mb-4">友だちにもシェアしよう</h3>' +
        '<div class="flex flex-wrap justify-center gap-3">' +
          '<button class="share-btn share-x" id="share-x">𝕏 シェア</button>' +
          '<button class="share-btn share-line" id="share-line">LINE</button>' +
          '<button class="share-btn share-copy" id="share-copy">📋 コピー</button>' +
        '</div>' +
      '</div>' +

      '<div class="app-banner mt-6 text-center fade-up" style="animation-delay: 0.5s">' +
        '<img src="./assets/images/mascot_happy.png" alt="マスコット" class="w-16 h-16 mx-auto mb-3">' +
        '<p class="text-xs font-semibold mb-1" style="color: var(--primary)">🎉 事前登録受付中</p>' +
        '<h3 class="font-bold text-lg mb-2">HABINOTEで習慣にしよう！</h3>' +
        '<p class="text-sm mb-4" style="color: var(--text-secondary)">' +
          'あなたの「' + t.name + '」に合った記録・管理がHABINOTEでできます。<br>' +
          '58体のキャラ収集 × 60種のバッジでダイエットが楽しく続く！<br>' +
          '<span class="font-semibold" style="color: var(--text-primary)">事前登録で限定キャラ＆500XPプレゼント！</span>' +
        '</p>' +
        '<a href="https://lin.ee/trMb8mH" target="_blank" rel="noopener" class="app-dl-btn">🎁 LINEで事前登録する（無料）</a>' +
        '<p class="text-xs mt-3" style="color: var(--text-secondary)">LINEで友だち追加するだけ！</p>' +
      '</div>' +

      '<div class="text-center mt-6 mb-8">' +
        '<button id="retry-btn" class="btn">もう一度診断する</button>' +
      '</div>';
  }

  function renderAdviceCard(title, items, accent) {
    var lis = items.map(function (item) {
      return '<li class="text-sm leading-relaxed">' + item + '</li>';
    }).join('');
    return '<div class="advice-card fade-up">' +
      '<h4 class="font-bold mb-3" style="color: ' + accent + '">' + title + '</h4>' +
      '<ul class="space-y-2 list-disc ml-4" style="color: var(--text-secondary)">' + lis + '</ul>' +
    '</div>';
  }

  // ── シェア ──
  function setupShare(result, typeData) {
    var text = '私は【' + typeData.name + '（' + typeData.code + '）】タイプでした！' + typeData.icon + '\nあなたのダイエット習慣タイプは？';
    var url = location.origin + location.pathname + '#t=' + result.type + '&m=' + result.mode + '&c=' + result.confidence;

    var xBtn = document.getElementById('share-x');
    if (xBtn) xBtn.addEventListener('click', function () {
      window.open('https://twitter.com/intent/tweet?text=' + encodeURIComponent(text) + '&url=' + encodeURIComponent(url), '_blank', 'width=600,height=400');
    });

    var lineBtn = document.getElementById('share-line');
    if (lineBtn) lineBtn.addEventListener('click', function () {
      window.open('https://line.me/R/msg/text/?' + encodeURIComponent(text + '\n' + url), '_blank');
    });

    var copyBtn = document.getElementById('share-copy');
    if (copyBtn) copyBtn.addEventListener('click', function () {
      navigator.clipboard.writeText(text + '\n' + url).then(function () {
        copyBtn.textContent = '✅ コピーしました';
        setTimeout(function () { copyBtn.textContent = '📋 コピー'; }, 2000);
      });
    });

    var retryBtn = document.getElementById('retry-btn');
    if (retryBtn) retryBtn.addEventListener('click', function () { location.hash = ''; location.reload(); });

    var upgradeBtn = document.getElementById('upgrade-btn');
    if (upgradeBtn) upgradeBtn.addEventListener('click', function () {
      mode = 'detail';
      questions = window.HABINOTE_QUESTIONS.slice();
      current = 0; answers = {}; startTime = Date.now();
      resultEl.classList.add('hidden'); resultEl.innerHTML = '';
      qSection.classList.remove('hidden'); location.hash = '';
      renderQuestion();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // ── 紙吹雪 ──
  function spawnConfetti() {
    var colors = ['#FF6B35', '#2EC4B6', '#FFD166', '#06D6A0', '#EF476F', '#118AB2'];
    for (var i = 0; i < 30; i++) {
      var d = document.createElement('div');
      d.className = 'confetti';
      d.style.left = Math.random() * 100 + 'vw';
      d.style.background = colors[i % colors.length];
      d.style.animationDuration = (0.8 + Math.random() * 1.2) + 's';
      d.style.animationDelay = (Math.random() * 0.3) + 's';
      d.style.width = (6 + Math.random() * 6) + 'px';
      d.style.height = (8 + Math.random() * 8) + 'px';
      document.body.appendChild(d);
      (function (el) { setTimeout(function () { el.remove(); }, 3000); })(d);
    }
  }

  function countUp(el, target) {
    var start = performance.now();
    function tick(t) {
      var p = Math.min(1, (t - start) / 1000);
      el.textContent = Math.round(p * target);
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  // ── ハッシュ結果 ──
  function maybeRenderFromHash() {
    var hash = location.hash.replace(/^#/, '');
    if (!hash) return false;
    var p = new URLSearchParams(hash);
    var t = p.get('t');
    var m = p.get('m');
    var c = parseInt(p.get('c')) || 50;
    if (!t || !window.HABINOTE_TYPES[t]) return false;

    mode = m || 'detail';
    var typeData = window.HABINOTE_TYPES[t];
    modeEl.classList.add('hidden');
    qSection.classList.add('hidden');
    resultEl.classList.remove('hidden');

    // ハッシュ表示時は次元スコアを推定で表示
    var letters = { ED: t[0], PF: t[1], SG: t[2], TM: t[3] };
    var byDim = {};
    ['ED', 'PF', 'SG', 'TM'].forEach(function (d, i) {
      var pos = { ED: 'E', PF: 'P', SG: 'S', TM: 'T' };
      byDim[d] = letters[d] === pos[d] ? 6 : -6;
    });

    var result = { type: t, confidence: c, mode: mode, letters: letters, byDim: byDim };
    resultEl.innerHTML = renderResultHTML(result, typeData);

    var confEl = resultEl.querySelector('#confidence-num');
    if (confEl) countUp(confEl, c);
    setupShare(result, typeData);
    return true;
  }

})();
