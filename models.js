'use strict';
// CART chooses the axis-aligned cut with the smallest weighted Gini impurity.
function trainTree(points, depth) {
  const pos = points.reduce((s, p) => s + p.c, 0),
    n = points.length;
  const node = { c: pos * 2 >= n ? 1 : 0, n, pos };
  if (!depth || n < 2 || !pos || pos === n) return node;
  let best = null,
    score = Infinity;
  for (const axis of ['x', 'y']) {
    const sorted = points.slice().sort((a, b) => a[axis] - b[axis]);
    let left = 0;
    for (let j = 1; j < n; j++) {
      left += sorted[j - 1].c;
      if (sorted[j - 1][axis] === sorted[j][axis]) continue;
      const right = pos - left,
        impurity = left * (1 - left / j) + right * (1 - right / (n - j));
      if (impurity < score) {
        score = impurity;
        best = { axis, cut: (sorted[j - 1][axis] + sorted[j][axis]) / 2 };
      }
    }
  }
  if (!best) return node;
  return {
    ...node,
    ...best,
    lo: trainTree(
      points.filter((p) => p[best.axis] < best.cut),
      depth - 1,
    ),
    hi: trainTree(
      points.filter((p) => p[best.axis] >= best.cut),
      depth - 1,
    ),
  };
}
function classify(tree, p) {
  while (tree.axis) tree = p[tree.axis] < tree.cut ? tree.lo : tree.hi;
  return tree.c;
}
function accuracy(tree, pts) {
  return pts.reduce((n, p) => n + (classify(tree, p) === p.c), 0) / pts.length;
}
function samples(seed, n, islands = false, noise = false) {
  const r = rnd(seed);
  return Array.from({ length: n }, () => {
    const x = r() * 0.94 + 0.03,
      y = r() * 0.94 + 0.03;
    let c = islands
      ? Number(x > 0.5 === y > 0.5)
      : Number(y > 0.32 + 0.38 * x + 0.11 * Math.sin(7 * x));
    if (noise && r() < 0.11) c = 1 - c;
    return { x, y, c };
  });
}
const sigmoid = (x) => 1 / (1 + Math.exp(-x));
const networkInit = () => ({
  w: [1.3, -0.8, -1.1, 0.7, 0.9, 1.2, 1.1, -0.8, 0.6],
  b: [0.15, -0.3, 0.2, -0.25],
});
function network(n, x, fn) {
  const a = n.b.slice(0, 3).map((b, j) => b + n.w[j * 2] * x[0] + n.w[j * 2 + 1] * x[1]);
  const h = a.map((v) =>
    fn === 'Sigmoid' ? sigmoid(v) : fn === 'ReLU' ? Math.max(0, v) : Math.tanh(v),
  );
  const out = sigmoid(n.b[3] + h.reduce((s, v, j) => s + v * n.w[6 + j], 0));
  return { a, h, out };
}
function gradients(n, training, fn) {
  const g = { w: Array(9).fill(0), b: Array(4).fill(0), loss: 0 };
  for (const [x1, x2, target] of training) {
    const { h, a, out } = network(n, [x1, x2], fn),
      e = (out - target) / training.length;
    g.loss -= Math.log(clamp(target ? out : 1 - out, 1e-12, 1)) / training.length;
    g.b[3] += e;
    for (let j = 0; j < 3; j++) {
      g.w[6 + j] += e * h[j];
      const d =
        e *
        n.w[6 + j] *
        (fn === 'Sigmoid' ? h[j] * (1 - h[j]) : fn === 'ReLU' ? Number(a[j] > 0) : 1 - h[j] * h[j]);
      g.b[j] += d;
      g.w[2 * j] += d * x1;
      g.w[2 * j + 1] += d * x2;
    }
  }
  return g;
}
function trainEpoch(n, data, rate, fn) {
  const grad = gradients(n, data, fn);
  for (const k of ['b', 'w']) n[k] = n[k].map((v, i) => v - rate * grad[k][i]);
  return grad.loss;
}
const WORDS = {
  cat: [0.95, 0.85, 0.05, 0.12],
  dog: [0.98, 0.88, 0.04, 0.23],
  kitten: [0.89, 0.82, 0.02, 0.1],
  wolf: [0.99, 0.12, 0.03, 0.32],
  fox: [0.9, 0.16, 0.05, 0.25],
  bicycle: [0.04, 0.16, 0.82, 0.87],
  train: [0.02, 0.07, 0.96, 1],
  car: [0.02, 0.18, 0.94, 0.94],
  apple: [0.1, 0.05, 0.02, 0.05],
  pear: [0.12, 0.04, 0.03, 0.06],
  robot: [0.12, 0.3, 0.98, 0.34],
  drone: [0.06, 0.12, 0.91, 0.71],
};
const AXES = ['Animal traits', 'Lives with people', 'Made of parts', 'Transport'];
function tokenize(t, mode = 'Words') {
  const words = t.match(/[\p{L}\p{N}]+|[^\p{L}\p{N}\s]/gu) || [];
  if (mode === 'Characters') return Array.from(t);
  if (mode === 'Word pieces')
    return words.flatMap((w) =>
      w.length > 5
        ? [
            w.slice(0, 3),
            ...w
              .slice(3)
              .match(/.{1,3}/gu)
              .map((p) => '##' + p),
          ]
        : [w],
    );
  return words;
}
function cosine(a, b) {
  const norm = (v) => Math.sqrt(v.reduce((s, x) => s + x * x, 0));
  return a.reduce((s, x, i) => s + x * (b[i] || 0), 0) / (norm(a) * norm(b) || 1);
}
const CORPUS = [
  'the rover finds water',
  'the rover finds ice',
  'the rover finds water',
  'the rover maps craters',
  'the rover maps ice',
  'the probe finds ice',
  'the probe sends signals',
  'the probe sends data',
  'the lab studies water',
  'the lab studies rocks',
  'a scout maps craters',
  'the rover collects rocks',
  'the probe collects data',
  'the rover finds rocks',
  'the scout finds water',
  'the lab maps stars',
];
function languageWords(s) {
  return tokenize(s.toLowerCase()).filter((w) => /[\p{L}\p{N}]/u.test(w));
}
function predictNext(prompt, windowSize, temp, k, p) {
  const seq = languageWords(prompt).slice(-windowSize);
  const corpus = CORPUS.map((s) => [...s.split(' '), '〈end〉']);
  let counts,
    used = 0;
  for (let n = Math.min(seq.length, windowSize); n >= 0; n--) {
    counts = new Map();
    for (const line of corpus)
      for (let i = n; i < line.length; i++) {
        if (!n || line.slice(i - n, i).join(' ') === seq.slice(-n).join(' '))
          counts.set(line[i], (counts.get(line[i]) || 0) + 1);
      }
    if (counts.size) {
      used = n;
      break;
    }
  }
  let rows = [...counts]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, k)
    .map(([w, n]) => [w, Math.pow(n, 1 / temp)]);
  const total = rows.reduce((s, r) => s + r[1], 0);
  let sum = 0;
  rows = rows.filter((r) => {
    const take = sum < p;
    sum += r[1] / total;
    return take;
  });
  const denom = rows.reduce((s, r) => s + r[1], 0);
  return { used, rows: rows.map(([w, n]) => [w, n / denom]) };
}
function attention(sequence, index) {
  const f = (w) => [
    Number(['rover', 'probe', 'scout', 'lab'].includes(w)),
    Number(['finds', 'maps', 'studies', 'collects', 'sends'].includes(w)),
    Number(['water', 'ice', 'rocks', 'craters', 'data', 'stars', 'signals'].includes(w)),
    Number(['the', 'a'].includes(w)),
  ];
  const q = f(sequence[index]),
    scores = sequence.map((w, i) =>
      i > index ? 0 : Math.exp((f(w).reduce((s, v, j) => s + v * q[j], 0) * 2) / Math.sqrt(4)),
    );
  const sum = scores.reduce((a, b) => a + b, 0);
  return scores.map((v) => v / sum);
}
const ARCHIVE = [
  {
    name: 'Greenhouse handbook',
    text: 'The greenhouse lamp runs for twelve hours each day. Basil trays need eight cups of water each morning. The greenhouse door has a green handle.',
  },
  {
    name: 'Rover field log',
    text: 'The rover charges at the amber dock beside the repair bay. The rover battery takes four hours to charge. During storms the rover parks inside the repair bay.',
  },
  {
    name: 'Station atlas',
    text: 'The station telescope is on the north ridge. The archive opens at sunrise and closes at sunset. The station weather beacon sends a signal every six minutes.',
  },
];
const STOP = new Set(
  'a an and are as at be by do does each for from has how in is it of on or the to what when where which who with many long'.split(
    ' ',
  ),
);
function searchTerms(s) {
  return languageWords(s)
    .filter((w) => !STOP.has(w))
    .map((w) => {
      if (w.length < 5) return w;
      if (w.endsWith('ies')) return w.slice(0, -3) + 'y';
      if (/(?:ches|shes|sses|xes|zes)$/.test(w)) return w.slice(0, -2);
      return w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w;
    });
}
function buildIndex(docs, size, overlap) {
  const chunks = [];
  for (const [di, doc] of docs.entries()) {
    const words = doc.text.trim().split(/\s+/).filter(Boolean);
    let chunkNumber = 0;
    for (
      let start = 0;
      start < words.length;
      start += Math.max(1, size - Math.min(overlap, size - 1))
    ) {
      const body = words.slice(start, start + size).join(' ');
      const terms = searchTerms(body),
        freq = Object.create(null);
      for (const t of terms) freq[t] = (freq[t] || 0) + 1;
      chunks.push({
        id: 'D' + (di + 1) + '·' + ++chunkNumber,
        doc: di,
        name: doc.name,
        start,
        body,
        freq,
      });
      if (start + size >= words.length) break;
    }
  }
  return chunks;
}
function retrieve(chunks, query) {
  const terms = searchTerms(query),
    df = new Map(),
    q = Object.create(null),
    N = chunks.length;
  for (const c of chunks) for (const w of Object.keys(c.freq)) df.set(w, (df.get(w) || 0) + 1);
  const idf = (w) => Math.log((1 + N) / (1 + (df.get(w) || 0))) + 1;
  for (const t of terms) q[t] = (q[t] || 0) + idf(t);
  const qNorm = Math.sqrt(Object.values(q).reduce((s, v) => s + v * v, 0));
  return chunks
    .map((c) => {
      let dot = 0,
        sq = 0;
      for (const [w, count] of Object.entries(c.freq)) {
        const v = count * idf(w);
        dot += v * (q[w] || 0);
        sq += v * v;
      }
      return { ...c, score: dot / (qNorm * Math.sqrt(sq) || 1) };
    })
    .sort((a, b) => b.score - a.score);
}
function extractAnswer(chunks, query) {
  if (!chunks.length || !chunks[0].score) return null;
  const sentences = chunks.flatMap((c) =>
    (c.body.match(/[^.!?]+[.!?]?/g) || []).map((text) => ({ text: text.trim(), chunk: c })),
  );
  const q = new Set(searchTerms(query));
  const question = query.trim().toLowerCase();
  const cue = /^where\b/.test(question)
    ? /\b(at|beside|inside|near|on|in)\b/i
    : /^how long\b/.test(question)
      ? /\b(minutes?|hours?|days?)\b/i
      : /^when\b/.test(question)
        ? /\b(sunrise|sunset|morning|evening|noon)\b/i
        : null;
  sentences.forEach((s) => {
    const tokens = searchTerms(s.text),
      overlap = new Set(tokens.filter((w) => q.has(w))).size;
    const cueBoost = cue && cue.test(s.text) ? 1.5 : 1;
    s.match =
      (overlap * cueBoost * (s.chunk.weight == null ? 1 : 0.7 + 0.3 * s.chunk.weight)) /
      Math.sqrt(tokens.length || 1);
  });
  sentences.sort((a, b) => b.match - a.match || b.chunk.score - a.chunk.score);
  return sentences[0]?.match ? sentences[0] : null;
}
