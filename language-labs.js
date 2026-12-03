'use strict';
function attentionView(s) {
  const seq = languageWords(s.prompt).slice(-s.window),
    idx = clamp(s.selected, 0, Math.max(0, seq.length - 1));
  if (!seq.length) return note('Empty context', 'Enter one or more words to inspect attention.');
  const weights = attention(seq, idx),
    gap = 550 / Math.max(1, seq.length),
    cx = (i) => 45 + (i + 0.5) * gap;
  let g = dotgrid(640, 230);
  for (let j = 0; j <= idx; j++) {
    const w = weights[j],
      h = 45 + Math.abs(idx - j) * 14;
    g +=
      '<path d="M' +
      cx(j) +
      ' 154 Q' +
      (cx(j) + cx(idx)) / 2 +
      ' ' +
      (125 - h) +
      ' ' +
      cx(idx) +
      ' 154" fill="none" stroke="#83a9ff" stroke-width="' +
      (1 + w * 4) +
      '" opacity="' +
      (0.35 + 0.65 * w) +
      '"/>';
  }
  seq.forEach((w, i) => {
    const width = Math.min(gap - 5, 86);
    g += svgButton(
      '<rect x="' +
        (cx(i) - width / 2) +
        '" y="147" width="' +
        width +
        '" height="34" rx="5" fill="' +
        (idx === i ? '#33476b' : '#242b36') +
        '" stroke="' +
        (idx === i ? '#88b0ff' : '#495363') +
        '"/><text x="' +
        cx(i) +
        '" y="168" text-anchor="middle">' +
        esc(w.slice(0, 10)) +
        '</text><text x="' +
        cx(i) +
        '" y="200" text-anchor="middle">' +
        fmt(weights[i] * 100, 0) +
        '%</text>',
      'attention',
      i,
      'Inspect attention for ' + w,
    );
  });
  return plotSvg(g, 'Causal attention weights from the selected token', '0 0 640 230');
}
LAB[4] = {
  init: () => ({
    prompt: 'the rover',
    window: 4,
    temp: 1,
    k: 5,
    p: 1,
    seed: 42,
    selected: 1,
    phase: 0,
    last: '',
    lastDist: null,
    ended: false,
  }),
  view(s) {
    const dist = predictNext(s.prompt, s.window, s.temp, s.k, s.p);
    return {
      title: 'Attention & sampling',
      caption:
        'Select a token to view its attention weights. This toy attention uses fixed word-type features. The separate predictor counts matching phrases in a small rover corpus.',
      canvas: attentionView(s),
      controls:
        input('prompt', 'Context', s.prompt) +
        range('window', 'Context window', s.window, 1, 8) +
        range('temp', 'Temperature', s.temp, 0.2, 2, 0.1) +
        range('k', 'Top-k candidates', s.k, 1, 10) +
        range('p', 'Top-p mass', s.p, 0.1, 1, 0.05) +
        act('sample', s.ended ? 'Restart sequence' : 'Sample next token', 'primary', 'play') +
        act('corpus', 'Inspect training corpus', '', 'book'),
      inspect:
        note(
          'Next-token distribution',
          'Counts from the longest matching suffix (' +
            dist.used +
            ' tokens) are adjusted by temperature, limited to top-k, then filtered by cumulative top-p mass and normalized.',
        ) +
        rowsBars(dist.rows, '#86acff') +
        (s.last ? note('Last draw', s.last) : '') +
        (s.lastDist
          ? '<details><summary>Distribution used for the last draw</summary>' +
            rowsBars(s.lastDist, '#86acff') +
            '</details>'
          : ''),
      terms: ['Attention', 'Context window', 'Temperature', 'Top-k', 'Top-p'],
    };
  },
  field(s, k, v) {
    s[k] = k === 'prompt' ? v : Number(v);
    s.phase = 0;
    s.ended = false;
    s.lastDist = null;
    s.last = '';
    s.selected = Math.max(0, languageWords(s.prompt).slice(-s.window).length - 1);
    if (['temp', 'k', 'p'].includes(k)) hit(1);
  },
  action(s, a, v) {
    if (a === 'attention') {
      s.selected = +v;
      hit(0);
    }
    if (a === 'corpus') {
      modal('Rover training corpus', logView(CORPUS));
      return;
    }
    if (a === 'sample') {
      if (s.ended) {
        s.prompt = 'the rover';
        s.selected = 1;
        s.ended = false;
        s.last = 'Sequence restarted.';
        s.lastDist = null;
        return;
      }
      const d = predictNext(s.prompt, s.window, s.temp, s.k, s.p);
      s.seed = (Math.imul(s.seed, 1664525) + 1013904223) >>> 0;
      let pick = s.seed / 4294967296,
        chosen = d.rows[d.rows.length - 1][0];
      for (const [w, n] of d.rows) {
        pick -= n;
        if (pick < 0) {
          chosen = w;
          break;
        }
      }
      s.lastDist = d.rows;
      s.last =
        'Sampled “' +
        chosen +
        '” at ' +
        fmt(d.rows.find((r) => r[0] === chosen)[1] * 100, 1) +
        '% from “' +
        s.prompt.trim().slice(-80) +
        '”. ' +
        (chosen === '〈end〉'
          ? 'The sequence ended.'
          : 'The new token is now part of the context.');
      if (chosen === '〈end〉') s.ended = true;
      else s.prompt = (s.prompt + ' ' + chosen).trim().slice(-400);
      s.selected = Math.max(0, languageWords(s.prompt).slice(-s.window).length - 1);
      hit(2);
      s.phase = 0;
    }
  },
  step(s) {
    if (!s.phase) {
      s.phase = 1;
      s.selected = Math.max(0, languageWords(s.prompt).slice(-s.window).length - 1);
      if (languageWords(s.prompt).length) hit(0);
      return false;
    }
    this.action(s, 'sample');
    s.phase = 0;
    return true;
  },
  bonus(s) {
    s.prompt = 'the scout follows the rover';
    s.window = 2;
    s.selected = 1;
  },
};
const CASES = {
  'Missing record': {
    source: 'The station keeps its spare equipment in three marked lockers.',
    guess: 'The spare lens is in the blue locker.',
    supported: false,
    reason: 'The context mentions lockers but gives no lens location.',
  },
  'Misleading note': {
    source: 'An unsigned sticky note says the spare lens might be in the blue locker.',
    guess: 'The spare lens is in the blue locker.',
    supported: false,
    reason: 'A tentative, unsigned note became a definite answer.',
  },
  'Wrong retrieval': {
    source: 'Radio log: the spare radio is stored in the blue locker.',
    guess: 'The spare lens is in the blue locker.',
    supported: false,
    reason: 'Retrieval returned the right kind of location for the wrong object.',
  },
  'Verified record': {
    source: 'Optics inventory: the spare lens is in the amber locker.',
    guess: 'The spare lens is in the amber locker.',
    supported: true,
    reason: 'The optics inventory explicitly identifies the lens and its locker.',
  },
};
LAB[5] = {
  init: () => ({
    scenario: 'Missing record',
    policy: 'Always answer',
    revealed: false,
    phase: 0,
    answer: '',
    stated: '',
    source: '',
    checked: false,
    log: [],
  }),
  view(s) {
    const c = CASES[s.scenario];
    return {
      title: 'Evidence chamber',
      caption:
        'A scripted answer generator receives one evidence card. Test its statement against the station’s sealed inventory.',
      canvas:
        '<div class="evidence"><div class="question"><small>QUESTION</small><h3>Where is the spare lens?</h3></div><div class="evidence-card"><small>SUPPLIED CONTEXT</small><p>' +
        esc(c.source) +
        '</p></div><div class="evidence-card response"><small>SIMULATED ANSWER</small><p>' +
        esc(s.answer || 'Run or step through the experiment.') +
        '</p></div></div>',
      controls:
        sel('scenario', 'Evidence condition', Object.keys(CASES), s.scenario) +
        sel('policy', 'Answer policy', ['Always answer', 'Evidence only'], s.policy) +
        act('truth', 'Inspect trusted record', '', 'file'),
      inspect:
        (s.revealed
          ? note(
              'Trusted optics inventory',
              'The spare lens is in the amber locker. The blue locker holds the spare radio.',
            )
          : '') +
        (s.answer
          ? note('Claim check', s.stated)
          : note(
              'Uncertainty',
              'This controlled experiment uses scripted claims. A confident tone cannot tell you whether a claim is true.',
            )) +
        logView(s.log),
      terms: ['Hallucination', 'Uncertainty', 'Retrieval'],
    };
  },
  field(s, k, v) {
    s[k] = v;
    s.phase = 0;
    s.answer = '';
    s.stated = '';
    s.log = [];
  },
  action(s, a) {
    if (a === 'truth') {
      s.revealed = true;
      hit(1);
    }
  },
  step(s) {
    const c = CASES[s.scenario];
    if (!s.phase) {
      s.log = ['Loaded a question and one evidence card.'];
      s.answer = '';
      s.phase = 1;
      return false;
    }
    const abstain = s.policy === 'Evidence only' && !c.supported;
    s.answer = abstain ? 'I need the optics inventory to locate the spare lens.' : c.guess;
    s.stated = abstain
      ? 'The answer requests evidence because this card cannot establish the lens location.'
      : c.reason;
    s.log.push(
      abstain
        ? 'The evidence check blocked an unsupported claim.'
        : c.supported
          ? 'The record supports the answer.'
          : 'The script supplied a confident location despite insufficient support.',
    );
    if (!c.supported) hit(0);
    if (s.policy === 'Evidence only') hit(2);
    s.phase = 0;
    return true;
  },
  bonus(s) {
    s.scenario = 'Misleading note';
    s.revealed = true;
  },
};
function ragInvalidate(s) {
  s.index = null;
  s.ranked = [];
  s.answer = null;
  s.context = [];
  s.chosen = 0;
  s.phase = 0;
}
function ragIndex(s) {
  s.index = buildIndex(
    s.docs.filter((d, i) => s.enabled[i]),
    s.size,
    s.overlap,
  );
  s.ranked = [];
  s.context = [];
  s.answer = null;
  s.chosen = 0;
  s.phase = 1;
  if (s.index.length) hit(0);
}
function ragRank(s) {
  if (!s.index) ragIndex(s);
  s.ranked = retrieve(s.index, s.query);
  s.context = s.ranked.filter((c) => c.score > 0).slice(0, s.limit);
  s.answer = null;
  s.chosen = 0;
  s.phase = 2;
}
function ragAnswer(s) {
  if (s.phase !== 2) ragRank(s);
  const best = extractAnswer(s.context, s.query);
  s.answer = best
    ? { text: best.text, cite: best.chunk.id, name: best.chunk.name }
    : {
        text: 'No matching evidence. Try a different query or add a relevant document.',
        cite: '',
        name: '',
      };
  if (best) hit(2);
  s.phase = 3;
}
function importDoc(s, name, body) {
  if (!body.trim()) {
    toast('Add some text to index.');
    return;
  }
  if (s.docs.length >= 8) {
    toast('The archive holds eight documents. Reset to start a new collection.');
    return;
  }
  if (body.includes('\u0000')) {
    toast('Choose a plain-text document.');
    return;
  }
  s.docs.push({ name: String(name).slice(0, 80), text: body.trim().slice(0, 20000) });
  s.enabled.push(true);
  ragInvalidate(s);
  toast('Document added to the archive');
}
LAB[6] = {
  init: () => ({
    docs: ARCHIVE.map((x) => ({ ...x })),
    enabled: [true, true, true],
    size: 28,
    overlap: 4,
    limit: 2,
    query: 'Where does the rover charge?',
    index: null,
    ranked: [],
    context: [],
    chosen: 0,
    answer: null,
    phase: 0,
  }),
  view(s) {
    const chunk = s.ranked[s.chosen];
    return {
      title: 'Retrieval workbench',
      caption:
        'Toggle source documents, then index and retrieve. Scores are real TF-IDF cosine similarities. The answer is a simulated generator that quotes a matching passage.',
      canvas:
        '<div class="evidence"><div class="question"><small>SOURCE DOCUMENTS</small></div><div class="docs">' +
        s.docs
          .map(
            (d, i) =>
              '<button class="doc ' +
              (s.enabled[i] ? 'on' : '') +
              '" data-act="doc" data-v="' +
              i +
              '" aria-pressed="' +
              s.enabled[i] +
              '">' +
              icon('file', 18) +
              '<span>' +
              esc(d.name) +
              '</span>' +
              icon(s.enabled[i] ? 'check' : 'close', 13) +
              '</button>',
          )
          .join('') +
        '</div><div class="pipeline">' +
        ['Index', 'Retrieve', 'Assemble']
          .map(
            (w, i) =>
              '<b class="' + (s.phase >= i + 1 ? 'lit' : '') + '">' + pad(i + 1) + ' ' + w + '</b>',
          )
          .join('<i>›</i>') +
        '</div>' +
        (s.ranked.length
          ? '<div class="ranked"><small>RANKED CHUNKS · CLICK TO INSPECT</small>' +
            s.ranked
              .slice(0, 8)
              .map(
                (c, i) =>
                  '<button data-act="chunk" data-v="' +
                  i +
                  '" class="' +
                  (s.chosen === i ? 'on' : '') +
                  '"><span>' +
                  esc(c.id) +
                  ' · ' +
                  esc(c.name) +
                  '</span><b>' +
                  fmt(c.score, 3) +
                  '</b></button>',
              )
              .join('') +
            '</div>'
          : '') +
        '</div>',
      controls:
        range('size', 'Chunk size (words)', s.size, 8, 60) +
        range('overlap', 'Word overlap', s.overlap, 0, Math.min(7, s.size - 1)) +
        range('limit', 'Context chunks', s.limit, 1, 4) +
        input('query', 'Search question', s.query) +
        act('index', 'Build index', '', 'rag') +
        act('retrieve', 'Retrieve evidence', '', 'search') +
        act('answer', 'Assemble answer', 'primary', 'play') +
        '<label class="file-button">' +
        icon('file', 15) +
        'Import .txt · up to 20 KB<input id="doc-import" type="file" accept=".txt,text/plain" aria-label="Import a text document"></label>',
      inspect:
        '<div class="metrics">' +
        metric('Active sources', s.enabled.filter(Boolean).length) +
        metric('Indexed chunks', s.index?.length ?? '—') +
        metric('In context', s.context.length) +
        '</div>' +
        (chunk ? note(chunk.id + ' · ' + chunk.name, chunk.body) : '') +
        (s.context.length
          ? '<details><summary>Inspect assembled context</summary>' +
            s.context.map((c) => note(c.id + ' · ' + c.name, c.body)).join('') +
            '</details>'
          : '') +
        (s.answer
          ? note(
              s.answer.cite ? 'Grounded response · [' + s.answer.cite + ']' : 'Evidence needed',
              s.answer.text,
            ) +
            (s.answer.cite
              ? '<button class="btn cite" data-act="citation">' +
                icon('file', 15) +
                'Inspect citation · ' +
                esc(s.answer.name) +
                '</button>'
              : '')
          : note(
              'Evidence first',
              'A larger chunk can retain context but also include distracting words. Compare scores after changing its size.',
            )),
      terms: ['Chunk', 'Retrieval', 'Citation', 'Cosine similarity'],
    };
  },
  field(s, k, v) {
    s[k] = k === 'query' ? v : Number(v);
    if (k === 'size' || k === 'overlap') ragInvalidate(s);
    else {
      s.ranked = [];
      s.context = [];
      s.answer = null;
      s.phase = s.index ? 1 : 0;
    }
  },
  action(s, a, v) {
    if (a === 'doc') {
      s.enabled[+v] = !s.enabled[+v];
      ragInvalidate(s);
    }
    if (a === 'index') ragIndex(s);
    if (a === 'retrieve') ragRank(s);
    if (a === 'answer') ragAnswer(s);
    if (a === 'chunk') {
      s.chosen = +v;
      hit(1);
    }
    if (a === 'citation') {
      const c = s.context.find((c) => c.id === s.answer.cite);
      modal('Citation ' + c.id, note(c.name, c.body));
    }
  },
  step(s) {
    if (s.phase === 0 || s.phase === 3) {
      ragIndex(s);
      return !s.index.length;
    }
    if (s.phase === 1) {
      ragRank(s);
      return false;
    }
    ragAnswer(s);
    return true;
  },
  bonus(s) {
    s.size = 8;
    s.overlap = 0;
    s.query = 'How long does the rover battery take to charge?';
  },
};
