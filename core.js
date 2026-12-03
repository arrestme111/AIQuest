'use strict';
const ICONS = {
  dashboard:
    '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  map: '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15"/>',
  book: '<path d="M12 6c-2-2-6-3-10-2v14c4-1 8 0 10 2 2-2 6-3 10-2V4c-4-1-8 0-10 2Zm0 0v14"/>',
  bolt: '<path d="m14 2-10 12h7l-1 8 10-13h-7z"/>',
  home: '<path d="M3 11 12 3l9 8M5 10v10h14V10"/>',
  arrow: '<path d="m9 5 7 7-7 7"/>',
  up: '<path d="M6 18 18 6M7 6h11v11"/>',
  play: '<path d="m7 4 13 8-13 8z"/>',
  pause: '<path d="M8 4v16m8-16v16"/>',
  step: '<path d="m5 5 11 7-11 7zM19 5v14"/>',
  reset: '<path d="M3 11a9 9 0 1 1 2 7M3 4v7h7"/>',
  flask: '<path d="M9 3h6m-5 0v6L4 19c-.4 1 0 2 2 2h12c2 0 2.4-1 2-2L14 9V3M7 15h10"/>',
  signal: '<path d="M3 13h4l2-7 4 13 3-9 2 3h3"/>',
  flag: '<path d="M5 21V4c5-4 9 4 15 0v10c-6 4-10-4-15 0"/>',
  settings:
    '<path d="M4 6h8m4 0h4M4 12h3m5 0h8M4 18h10m4 0h2"/><circle cx="14" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="16" cy="18" r="2"/>',
  search: '<circle cx="10" cy="10" r="6.5"/><path d="m15 15 5 5"/>',
  grid: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/>',
  list: '<path d="M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  close: '<path d="m5 5 14 14M19 5 5 19"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  chip: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4m6-4v4M9 18v4m6-4v4M2 9h4m-4 6h4m12-6h4m-4 6h4"/>',
  terminal: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m6 9 3 3-3 3m6 0h5"/>',
  trophy:
    '<path d="M7 3h10v6c0 7-10 7-10 0zM7 5H3v3c0 3 2 4 5 4m9-7h4v3c0 3-2 4-5 4m-4 2v6m-4 1h8"/>',
  ml: '<path d="M3 3v17h18m-16-3L19 5"/><circle cx="7" cy="8" r="1.4"/><circle cx="14" cy="16" r="1.4"/><circle cx="18" cy="12" r="1.4"/>',
  nn: '<circle cx="4" cy="12" r="2.5"/><circle cx="12" cy="5" r="2.5"/><circle cx="12" cy="19" r="2.5"/><circle cx="20" cy="12" r="2.5"/><path d="m6 10 4-4m-4 8 4 4m4-12 4 4m-4 8 4-4"/>',
  token: '<path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10"/>',
  attention:
    '<path d="M3 6h18M3 12h18M3 18h18"/><circle cx="8" cy="6" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="10" cy="18" r="2"/>',
  hall: '<path d="m2 16 5-8 5 10 4-14 6 11"/>',
  rag: '<rect x="7" y="3" width="13" height="15" rx="2"/><path d="M4 7v14h12m-6-13h7m-7 4h5"/>',
  agent:
    '<rect x="3" y="7" width="18" height="13" rx="3"/><path d="M12 7V3m-3 13h6"/><circle cx="8" cy="12" r="1"/><circle cx="16" cy="12" r="1"/>',
  team: '<circle cx="12" cy="6" r="3"/><circle cx="5" cy="17" r="3"/><circle cx="19" cy="17" r="3"/><path d="m10 9-4 5m8-5 4 5m-10 3h8"/>',
  target:
    '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v1"/>',
  file: '<path d="M5 3h9l5 5v13H5zM14 3v6h5m-11 4h8m-8 4h6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
};
function icon(name, size = 18) {
  return (
    '<svg aria-hidden="true" width="' +
    size +
    '" height="' +
    size +
    '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">' +
    (ICONS[name] || ICONS.chip) +
    '</svg>'
  );
}
function esc(v) {
  return String(v ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
}
const LABS = [
  [
    'Machine Learning',
    'Train a machine to spot patterns in data.',
    'ml',
    '#ff905b',
    'Foundation',
    'Pattern finder',
    [
      'Add a labeled example to the plot.',
      'Train a tree using your examples.',
      'Compare its predictions on unseen data.',
    ],
    'Hidden islands',
  ],
  [
    'Neural Networks',
    'Trace a signal through a network of neurons.',
    'nn',
    '#b99af8',
    'Foundation',
    'Signal operator',
    [
      'Inspect a weight or a bias in the network.',
      'Run a forward pass and measure loss.',
      'Apply gradients to train the network.',
    ],
    'XOR circuit',
  ],
  [
    'Tokens & Embeddings',
    'Turn words into tokens and map their meaning.',
    'token',
    '#68d8b3',
    'Foundation',
    'Word cartographer',
    [
      'Split a message into tokens.',
      'Inspect a word in the vector space.',
      'Search for the nearest word vectors.',
    ],
    'Mixed messages',
  ],
  [
    'Transformers & LLMs',
    'Explore attention and predict the next token.',
    'attention',
    '#81aaff',
    'Intermediate',
    'Sequence pilot',
    [
      'Inspect attention for a token.',
      'Change a sampling control.',
      'Sample a token from the distribution.',
    ],
    'Long-range context',
  ],
  [
    'Hallucinations',
    'Find out when a confident answer can be wrong.',
    'hall',
    '#ef91ab',
    'Intermediate',
    'Fact checker',
    [
      'Run the experiment with incomplete evidence.',
      'Inspect a trusted record to check the claim.',
      'Run again with an evidence-only policy.',
    ],
    'Conflicting reports',
  ],
  [
    'Retrieval & RAG',
    'Find evidence and build an answer with citations.',
    'rag',
    '#ebc56e',
    'Intermediate',
    'Archive explorer',
    [
      'Build an index from document chunks.',
      'Retrieve and inspect a ranked chunk.',
      'Assemble a cited response.',
    ],
    'Short fragments',
  ],
  [
    'AI Agents',
    'Wire tools, decisions and memory into a working loop.',
    'agent',
    '#72d7d4',
    'Advanced',
    'Loop engineer',
    [
      'Connect the sensor to memory.',
      'Run the loop and inspect a permission failure.',
      'Enable watering and finish a successful loop.',
    ],
    'Sensor outage',
  ],
  [
    'Multi-Agent Systems',
    'Coordinate a team and debug its handoffs.',
    'team',
    '#bb9eee',
    'Advanced',
    'Team lead',
    [
      'Assign a specialist to each responsibility.',
      'Find a handoff failure on a private channel.',
      'Deliver a reviewed report over a shared channel.',
    ],
    'Split responsibilities',
  ],
  [
    'Systems Integration',
    'Build a grounded station assistant from the lab components.',
    'chip',
    '#ff905b',
    'Capstone',
    'Systems architect',
    [
      'Connect all five stages of the assistant.',
      'Run a question through the entire system.',
      'Release a reviewed answer with a supporting citation.',
    ],
    'Evidence blackout',
  ],
].map(([name, desc, icon, color, level, badge, goals, bonus], i) => ({
  id: i + 1,
  name,
  desc,
  icon,
  color,
  level,
  badge,
  goals,
  bonus,
}));
const LAB = {};
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const $ = (s, root = document) => root.querySelector(s);
const fmt = (v, n = 2) => Number(v).toFixed(n);
const pad = (n) => String(n).padStart(2, '0');
function rnd(seed = 1) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const TERMS = window.FIELD_GUIDE || [];
function act(id, label, style = '', ico = '') {
  return (
    '<button class="btn ' +
    style +
    '" data-act="' +
    id +
    '">' +
    (ico ? icon(ico, 15) : '') +
    label +
    '</button>'
  );
}
function sel(id, label, options, value) {
  return (
    '<label class="field"><span>' +
    label +
    '</span><select data-field="' +
    id +
    '">' +
    options
      .map((o) => {
        const [v, t] = Array.isArray(o) ? o : [o, o];
        return (
          '<option value="' +
          esc(v) +
          '" ' +
          (String(v) === String(value) ? 'selected' : '') +
          '>' +
          esc(t) +
          '</option>'
        );
      })
      .join('') +
    '</select></label>'
  );
}
function range(id, label, v, min, max, step = 1) {
  return (
    '<label class="field"><span>' +
    label +
    ' <output>' +
    esc(v) +
    '</output></span><input type="range" data-field="' +
    id +
    '" value="' +
    v +
    '" min="' +
    min +
    '" max="' +
    max +
    '" step="' +
    step +
    '"></label>'
  );
}
function input(id, label, value) {
  return (
    '<label class="field"><span>' +
    label +
    '</span><input data-field="' +
    id +
    '" value="' +
    esc(value) +
    '" maxlength="400"></label>'
  );
}
function term(t) {
  return (
    '<button class="term" data-term="' +
    esc(t) +
    '">' +
    esc(t) +
    ' ' +
    icon('info', 13) +
    '</button>'
  );
}
function metric(k, v) {
  return '<div class="metric"><small>' + esc(k) + '</small><strong>' + esc(v) + '</strong></div>';
}
function note(title, body) {
  return '<div class="note"><strong>' + esc(title) + '</strong><p>' + esc(body) + '</p></div>';
}
function logView(list) {
  return (
    '<ol class="trace">' +
    list.map((v, i) => '<li><span>' + pad(i + 1) + '</span>' + esc(v) + '</li>').join('') +
    '</ol>'
  );
}
function plotSvg(content, label, view = '0 0 640 290', extra = '') {
  return (
    '<svg class="plot" role="group" aria-label="' +
    esc(label) +
    '" viewBox="' +
    view +
    '" ' +
    extra +
    '>' +
    content +
    '</svg>'
  );
}
function rowsBars(rows, color = 'var(--accent)') {
  return (
    '<div class="bars">' +
    rows
      .map(
        ([k, v]) =>
          '<div><span>' +
          esc(k) +
          '</span><i><b style="width:' +
          clamp(v * 100, 0, 100) +
          '%;background:' +
          color +
          '"></b></i><strong>' +
          fmt(v * 100, 1) +
          '%</strong></div>',
      )
      .join('') +
    '</div>'
  );
}
function dotgrid(w, h) {
  return (
    '<defs><pattern id="plotDots" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="0.8" fill="#3b454d"/></pattern></defs><rect width="' +
    w +
    '" height="' +
    h +
    '" fill="url(#plotDots)"/>'
  );
}
function svgButton(body, action, value, label) {
  return (
    '<g role="button" tabindex="0" aria-label="' +
    esc(label) +
    '" data-act="' +
    action +
    '" data-v="' +
    esc(value) +
    '">' +
    body +
    '</g>'
  );
}
