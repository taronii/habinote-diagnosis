// ═══════════════════════════════════════════════════════
//  HABINOTE ダイエット習慣タイプ診断 — 質問データ
//  4次元 × 6問 = 24問（サクッとモード: 12問）
//  Likert 5点尺度
//
//  次元:
//    ED : Exercise(E) vs Diet(D)  — 運動派 vs 食事管理派
//    PF : Planner(P) vs Flexible(F)  — 計画型 vs 柔軟型
//    SG : Stoic(S) vs Gentle(G)  — ストイック vs ゆるふわ
//    TM : Team(T) vs Myself(M)  — みんなで vs マイペース
//
//  polarity +1: 高得点→前者(E/P/S/T)
//  polarity -1: 高得点→後者(D/F/G/M)
// ═══════════════════════════════════════════════════════

window.HABINOTE_QUESTIONS = [

  // ──────── ED: 運動 vs 食事 ────────
  {
    id: 'ED1', dim: 'ED', polarity: +1,
    text: '痩せるなら、食事を減らすより運動量を増やしたい。'
  },
  {
    id: 'ED2', dim: 'ED', polarity: -1,
    text: 'カロリー計算や栄養バランスを考えるのが好きだ。'
  },
  {
    id: 'ED3', dim: 'ED', polarity: +1,
    text: '休日は家でゆっくりより、外で体を動かしたい。'
  },
  {
    id: 'ED4', dim: 'ED', polarity: -1,
    text: '自炊やミールプレップで食事をコントロールするのが性に合う。'
  },
  {
    id: 'ED5', dim: 'ED', polarity: +1,
    text: '汗をかいた後の爽快感がダイエットの一番のご褒美だ。'
  },
  {
    id: 'ED6', dim: 'ED', polarity: -1,
    text: '「運動で消費」より「食べる量を調整」のほうが効率的だと思う。'
  },

  // ──────── PF: 計画 vs 柔軟 ────────
  {
    id: 'PF1', dim: 'PF', polarity: +1,
    text: '1週間の運動と食事を事前にカレンダーに組むと安心する。'
  },
  {
    id: 'PF2', dim: 'PF', polarity: -1,
    text: 'その日の気分や体調で、やることを決めたい。'
  },
  {
    id: 'PF3', dim: 'PF', polarity: +1,
    text: 'アプリで毎日記録をつけるとモチベーションが上がる。'
  },
  {
    id: 'PF4', dim: 'PF', polarity: -1,
    text: 'ルールや制限が多いと、窮屈に感じてやめたくなる。'
  },
  {
    id: 'PF5', dim: 'PF', polarity: +1,
    text: '目標達成のためにToDoリストやチェックリストをよく使う。'
  },
  {
    id: 'PF6', dim: 'PF', polarity: -1,
    text: '決められたメニューより、その場で食べたいものを選びたい。'
  },

  // ──────── SG: ストイック vs ゆるふわ ────────
  {
    id: 'SG1', dim: 'SG', polarity: +1,
    text: '「今日だけサボろう」と思っても、結局やらないと気持ち悪い。'
  },
  {
    id: 'SG2', dim: 'SG', polarity: -1,
    text: '完璧を目指すより、80点で楽しく続けるほうが大事だ。'
  },
  {
    id: 'SG3', dim: 'SG', polarity: +1,
    text: 'チートデーの後は、翌日からすぐ厳しいモードに戻れる。'
  },
  {
    id: 'SG4', dim: 'SG', polarity: -1,
    text: 'ダイエット中でも好きなものは我慢したくない。'
  },
  {
    id: 'SG5', dim: 'SG', polarity: +1,
    text: '数値目標（体重-◯kg、体脂肪◯%など）を決めると燃える。'
  },
  {
    id: 'SG6', dim: 'SG', polarity: -1,
    text: '「痩せなきゃ」より「健康で楽しく過ごしたい」が本音だ。'
  },

  // ──────── TM: チーム vs マイペース ────────
  {
    id: 'TM1', dim: 'TM', polarity: +1,
    text: 'ダイエットや運動は、誰かと一緒にやるほうが続く。'
  },
  {
    id: 'TM2', dim: 'TM', polarity: -1,
    text: '自分のペースを乱されるのが嫌なので、一人でやりたい。'
  },
  {
    id: 'TM3', dim: 'TM', polarity: +1,
    text: 'SNSやコミュニティで成果をシェアするとモチベが上がる。'
  },
  {
    id: 'TM4', dim: 'TM', polarity: -1,
    text: 'ダイエットのことは人に言わず、こっそり進めたい。'
  },
  {
    id: 'TM5', dim: 'TM', polarity: +1,
    text: 'グループレッスンやチームイベントに参加するのが好きだ。'
  },
  {
    id: 'TM6', dim: 'TM', polarity: -1,
    text: '他人と比べるとストレスになるので、自分だけの世界で集中したい。'
  },
];

// サクッとモード（12問: 各次元3問）
window.HABINOTE_QUESTIONS_QUICK = [
  'ED1', 'ED2', 'ED3',
  'PF1', 'PF2', 'PF3',
  'SG1', 'SG2', 'SG3',
  'TM1', 'TM2', 'TM3',
];

// タイブレーカー（同点時に参照する追加質問）
window.HABINOTE_TIEBREAKERS = {
  ED: 'ED5',
  PF: 'PF5',
  SG: 'SG5',
  TM: 'TM5',
};
