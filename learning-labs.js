'use strict';
function treeRegions(t, x = 0, y = 0, w = 1, h = 1) {
  if (!t) return '';
  if (!t.axis)
    return (
      '<rect x="' +
      (40 + 560 * x) +
      '" y="' +
      (20 + 240 * (1 - y - h)) +
      '" width="' +
      560 * w +
      '" height="' +
      240 * h +
      '" fill="' +
      (t.c ? '#52cdb2' : '#ff9159') +
      '" fill-opacity=".13" stroke="#697076" stroke-opacity=".28"/>'
    );
  return t.axis === 'x'
    ? treeRegions(t.lo, x, y, t.cut - x, h) + treeRegions(t.hi, t.cut, y, x + w - t.cut, h)
    : treeRegions(t.lo, x, y, w, t.cut - y) + treeRegions(t.hi, x, t.cut, w, y + h - t.cut);
}
function mlTrain(s) {
  s.tree = trainTree(s.points, s.depth);
  s.test = false;
  s.stale = false;
  hit(1);
  s.msg =
    'Each split separates labels using one coordinate. The colored regions show the fitted rule.';
}
function mlTest(s) {
  if (!s.tree) {
    s.msg = 'Train a tree before testing.';
    return;
  }
  s.test = true;
  hit(2);
  s.msg =
    'Hollow marks are unseen examples. A mark in the other color’s region is a mistake. Test accuracy estimates how well the rule travels.';
}
function mlAdd(s, x, y) {
  if (s.points.length >= 250) {
    s.msg = 'The plot holds 250 examples. Reset to start a fresh dataset.';
    return;
  }
  s.points.push({ x: clamp(x, 0.002, 0.998), y: clamp(y, 0.002, 0.998), c: s.label });
  s.stale = true;
  s.test = false;
  s.compare = false;
  hit(0);
  s.msg = 'Example labeled. Train the tree to let this point influence the regions.';
}
LAB[1] = {
  init: () => ({
    points: samples(28, 40, false, true),
    depth: 3,
    label: 0,
    tree: null,
    test: false,
    stale: false,
    islands: false,
    cursor: [0.5, 0.5],
    msg: 'Pick a label, then click the plot to teach the machine one example.',
  }),
  view(s) {
    const test = samples(176, 100, s.islands),
      pts = s.points
        .map(
          (p) =>
            '<circle cx="' +
            (40 + 560 * p.x) +
            '" cy="' +
            (260 - 240 * p.y) +
            '" r="4.2" fill="' +
            (p.c ? '#66d8be' : '#ff985e') +
            '" stroke="#15191c"/>',
        )
        .join('');
    const unseen = s.test
      ? test
          .map(
            (p) =>
              '<circle cx="' +
              (40 + 560 * p.x) +
              '" cy="' +
              (260 - 240 * p.y) +
              '" r="3.3" fill="none" stroke="' +
              (p.c ? '#66d8be' : '#ff985e') +
              '"/>',
          )
          .join('')
      : '';
    const g =
      dotgrid(640, 290) +
      treeRegions(s.tree) +
      '<path d="M40 20v240h560" fill="none" stroke="#6c747b"/><text x="320" y="282" text-anchor="middle">FEATURE X</text><text transform="translate(19 150) rotate(-90)" text-anchor="middle">FEATURE Y</text>' +
      pts +
      unseen +
      '<path d="M-7 0H7M0-7V7" transform="translate(' +
      (40 + s.cursor[0] * 560) +
      ' ' +
      (260 - s.cursor[1] * 240) +
      ')" stroke="white"/>';
    return {
      title: 'Decision surface',
      caption:
        'Click to place a labeled example. Keyboard: focus the plot, use arrow keys, then Enter.',
      canvas: plotSvg(
        g,
        'Training plot. Arrow keys move, Enter places a point.',
        '0 0 640 290',
        'data-plot="ml" tabindex="0"',
      ),
      controls:
        sel(
          'label',
          'Example label',
          [
            [0, '●  Amber'],
            [1, '●  Mint'],
          ],
          s.label,
        ) +
        range('depth', 'Maximum tree depth', s.depth, 0, 9) +
        act('train', 'Train tree', 'primary', 'play') +
        act('test', 'Test on unseen data', '', 'target') +
        act('compare', 'Compare depths', '', 'ml'),
      inspect:
        '<div class="metrics">' +
        metric('Training examples', s.points.length) +
        metric('Train accuracy', s.tree ? fmt(accuracy(s.tree, s.points) * 100, 0) + '%' : '—') +
        metric('Test accuracy', s.test ? fmt(accuracy(s.tree, test) * 100, 0) + '%' : '—') +
        '</div>' +
        (s.stale && s.tree
          ? note(
              'Retrain to update',
              'The displayed boundary uses the previous training configuration.',
            )
          : '') +
        (s.compare
          ? '<div class="tablewrap"><table><tr><th>Depth</th><th>Training</th><th>Unseen</th></tr>' +
            [0, 1, 3, 8]
              .map((d) => {
                const t = trainTree(s.points, d);
                return (
                  '<tr><td>' +
                  d +
                  '</td><td>' +
                  fmt(accuracy(t, s.points) * 100, 0) +
                  '%</td><td>' +
                  fmt(accuracy(t, test) * 100, 0) +
                  '%</td></tr>'
                );
              })
              .join('') +
            '</table></div>' +
            note(
              'Read the gap',
              'A shallow tree can miss the pattern. Extra splits can memorize noisy labels and lower test accuracy.',
            )
          : '') +
        note('Lab observation', s.msg),
      terms: ['Decision boundary', 'Overfitting', 'Underfitting', 'Test set'],
    };
  },
  field(s, k, v) {
    s[k] = Number(v);
    if (k === 'depth') {
      s.stale = true;
      s.test = false;
    }
  },
  action(s, a) {
    if (a === 'train') mlTrain(s);
    if (a === 'test') mlTest(s);
    if (a === 'compare') s.compare = true;
  },
  step(s) {
    if (!s.tree || s.stale || s.test) {
      mlTrain(s);
      return false;
    }
    mlTest(s);
    return true;
  },
  bonus(s) {
    s.islands = true;
    s.points = samples(71, 48, true, true);
    s.tree = null;
    s.msg =
      'The classes now occupy opposite corners. Compare tree depths to find the hidden islands.';
  },
};
const circuits = (xor) => [
  [0, 0, 0],
  [0, 1, xor ? 1 : 0],
  [1, 0, xor ? 1 : 0],
  [1, 1, xor ? 0 : 1],
];
function neuralDiagram(s) {
  const d = circuits(s.xor)[s.row],
    f = network(s.net, d, s.fn),
    ins = [
      [85, 90],
      [85, 204],
    ],
    hid = [
      [322, 50],
      [322, 145],
      [322, 240],
    ],
    end = [550, 145];
  let g = dotgrid(640, 290),
    edge = (p, q, k) => {
      const val = s.net.w[k];
      return svgButton(
        '<path d="M' +
          p.join(' ') +
          'L' +
          q.join(' ') +
          '" stroke="transparent" stroke-width="17"/><path class="' +
          (s.phase === 1 ? 'pulse' : s.phase === 3 ? 'pulse backward' : '') +
          '" d="M' +
          p.join(' ') +
          'L' +
          q.join(' ') +
          '" stroke="' +
          (val < 0 ? '#e69c75' : '#ae93e4') +
          '" stroke-width="' +
          (s.param === 'w' + k ? 5 : 1.3 + Math.min(Math.abs(val), 3) * 0.55) +
          '"/>',
        'param',
        'w' + k,
        'Inspect weight ' + (k + 1),
      );
    };
  hid.forEach((h, j) => {
    ins.forEach((p, i) => (g += edge(p, h, j * 2 + i)));
    g += edge(h, end, 6 + j);
  });
  function node(p, text, color) {
    return (
      '<circle class="' + ([1, 3].includes(s.phase) ? 'firing-neuron' : '') +
      '" style="animation-delay:' + (s.phase === 3 ? (550-p[0])/1000 : p[0]/1000) + 's" cx="' +
      p[0] +
      '" cy="' +
      p[1] +
      '" r="21" stroke="' +
      color +
      '" fill="#252432" stroke-width="2"/><text x="' +
      p[0] +
      '" y="' +
      (p[1] + 4) +
      '" text-anchor="middle" fill="white">' +
      text +
      '</text>'
    );
  }
  ins.forEach((p, i) => (g += node(p, d[i], '#a5aab5')));
  hid.forEach(
    (p, i) =>
      (g += svgButton(
        node(p, fmt(f.h[i], 1), '#b99af8'),
        'param',
        'b' + i,
        'Inspect hidden bias ' + (i + 1),
      )),
  );
  g += svgButton(node(end, fmt(f.out, 2), '#b99af8'), 'param', 'b3', 'Inspect output bias');
  g +=
    '<text x="85" y="280" text-anchor="middle">INPUTS</text><text x="322" y="280" text-anchor="middle">HIDDEN · ' +
    s.fn.toUpperCase() +
    '</text><text x="550" y="280" text-anchor="middle">OUTPUT</text>';
  return (
    plotSvg(g, 'Clickable network weights and neuron biases') +
    '<div class="phase-strip">' +
    ['Forward pass', 'Measure loss', 'Backpropagate']
      .map(
        (label, i) => '<span class="' + (s.phase === i + 1 ? 'on' : '') + '">' + label + '</span>',
      )
      .join('') +
    '</div>'
  );
}
LAB[2] = {
  init: () => ({
    net: networkInit(),
    row: 3,
    rate: 0.4,
    phase: 0,
    param: 'w0',
    epochs: 0,
    fn: 'Tanh',
    xor: false,
    msg: 'Click a connection to inspect its weight, or a neuron to inspect its bias.',
  }),
  view(s) {
    const d = circuits(s.xor),
      v = s.net[s.param[0]][+s.param.slice(1)],
      g = gradients(s.net, d, s.fn),
      gr = g[s.param[0]][+s.param.slice(1)];
    return {
      title: (s.xor ? 'XOR' : 'AND') + ' signal circuit',
      caption:
        'Two switches feed three hidden neurons. Purple connections have positive weights. Orange connections have negative weights, which flip the signal’s sign.',
      canvas: neuralDiagram(s),
      controls:
        sel(
          'row',
          'Switch inputs',
          d.map((r, i) => [i, r[0] + ' and ' + r[1] + '  →  target ' + r[2]]),
          s.row,
        ) +
        sel('fn', 'Hidden activation', ['Tanh', 'Sigmoid', 'ReLU'], s.fn) +
        range(
          'parameter',
          (s.param[0] === 'w' ? 'Weight ' : 'Bias ') + (+s.param.slice(1) + 1),
          Number(fmt(v, 2)),
          Math.min(-8, Math.floor(v)),
          Math.max(8, Math.ceil(v)),
          0.05,
        ) +
        range('rate', 'Learning rate', s.rate, 0.05, 1, 0.05) +
        act('batch', 'Train 100 epochs', 'primary', 'bolt'),
      inspect:
        '<div class="metrics">' +
        metric('Epochs', s.epochs) +
        metric('Mean loss', fmt(g.loss, 4)) +
        metric('Gradient', fmt(gr, 4)) +
        '</div>' +
        note('Signal inspector', s.msg) +
        '<div class="tablewrap"><table><tr><th>Inputs</th><th>Target</th><th>Predicted chance of 1</th></tr>' +
        d
          .map(
            (r) =>
              '<tr><td>' +
              r.slice(0, 2).join(' / ') +
              '</td><td>' +
              r[2] +
              '</td><td>' +
              fmt(network(s.net, r, s.fn).out * 100, 1) +
              '%</td></tr>',
          )
          .join('') +
        '</table></div>',
      terms: ['Weight', 'Bias', 'Activation function', 'Loss', 'Backpropagation'],
    };
  },
  field(s, k, v) {
    if (k === 'parameter') {
      s.net[s.param[0]][+s.param.slice(1)] = Number(v);
      hit(0);
    } else s[k] = k === 'fn' ? v : Number(v);
    s.phase = 0;
  },
  action(s, a, v) {
    if (a === 'param') {
      s.param = v;
      hit(0);
      s.msg =
        'This ' +
        (v[0] === 'w' ? 'weight scales a signal' : 'bias shifts a neuron’s input') +
        '. Change its slider and watch all four predictions.';
    }
    if (a === 'batch') {
      for (let i = 0; i < 100; i++) trainEpoch(s.net, circuits(s.xor), s.rate, s.fn);
      s.epochs += 100;
      s.phase = 0;
      hit(1);
      hit(2);
      s.msg =
        '100 full passes through the four examples updated each parameter in the direction that lowers loss.';
    }
  },
  step(s) {
    s.phase = (s.phase % 3) + 1;
    const d = circuits(s.xor);
    if (s.phase === 1)
      s.msg =
        'Forward pass: weighted inputs plus biases flow through the hidden activation and the sigmoid output.';
    if (s.phase === 2) {
      hit(1);
      s.msg =
        'Loss compares predicted probabilities with all four target labels. A confident wrong answer costs more.';
    }
    if (s.phase === 3) {
      const before = gradients(s.net, d, s.fn).loss;
      trainEpoch(s.net, d, s.rate, s.fn);
      s.epochs++;
      hit(2);
      s.msg =
        'Backpropagation computed gradients. One update changed mean loss from ' +
        fmt(before, 5) +
        ' to ' +
        fmt(gradients(s.net, d, s.fn).loss, 5) +
        '.';
      return true;
    }
    return false;
  },
  bonus(s) {
    s.xor = true;
    s.msg =
      'XOR lights up when exactly one switch is on. Train hidden neurons to separate these four cases.';
  },
};
function vectorPlot(s) {
  const x = Number(s.axisX),
    y = Number(s.axisY);
  let g =
    dotgrid(640, 290) +
    '<path d="M42 20v228h550" fill="none" stroke="#65857d"/><text x="310" y="281" text-anchor="middle">' +
    esc(AXES[x]) +
    '</text><text transform="translate(18 145) rotate(-90)" text-anchor="middle">' +
    esc(AXES[y]) +
    '</text>';
  const labels = [];
  Object.entries(WORDS).forEach(([w, v]) => {
    const px = 50 + v[x] * 510,
      py = 235 - v[y] * 195,
      active = w === s.word;
    const labelX = px > 450 ? px - 13 : px + 13;
    let labelY = py - 8;
    const overlaps = (ly) => labels.some(([lx, previousY]) => Math.abs(labelX-lx)<72 && Math.abs(ly-previousY)<14);
    for (const offset of [0,-16,16,-32,32,-48,48,-64,64]) {
      const candidate = clamp(py-8+offset,16,254);
      if (!overlaps(candidate)) { labelY=candidate; break; }
    }
    labels.push([labelX,labelY]);
    g += svgButton(
      '<path stroke="#537968" fill="none" d="M'+px+' '+py+' L'+labelX+' '+(labelY-3)+'"/><circle cx="' +
        px +
        '" cy="' +
        py +
        '" r="' +
        (active ? 8 : 5) +
        '" fill="' +
        (active ? '#f4cf8e' : '#67dbb4') +
        '"/><text x="' +
        labelX +
        '" y="' +
        labelY +
        '" text-anchor="' +
        (px > 450 ? 'end' : 'start') +
        '">' +
        w +
        '</text>',
      'word',
      w,
      'Explore ' + w,
    );
  });
  return plotSvg(g, 'Word vectors projected onto two selected features');
}
LAB[3] = {
  init: () => ({
    text: 'The kitten rides a bicycle.',
    mode: 'Words',
    tokens: [],
    word: 'cat',
    axisX: 0,
    axisY: 2,
    neighbors: false,
    focus: -1,
  }),
  view(s) {
    return {
      title: 'Semantic space',
      caption:
        'These hand-set vectors describe four traits. The plot shows two at a time. Select a word to inspect all four.',
      canvas: vectorPlot(s),
      controls:
        input('text', 'Message', s.text) +
        sel('mode', 'Tokenizer', ['Words', 'Word pieces', 'Characters'], s.mode) +
        act('split', 'Split into tokens', 'primary', 'token') +
        sel('word', 'Vector to explore', Object.keys(WORDS), s.word) +
        sel(
          'axisX',
          'Horizontal axis',
          AXES.map((w, i) => [i, w]),
          s.axisX,
        ) +
        sel(
          'axisY',
          'Vertical axis',
          AXES.map((w, i) => [i, w]),
          s.axisY,
        ) +
        act('search', 'Find similar words', '', 'search'),
      inspect:
        (s.tokens.length
          ? '<div class="tokens">' +
            s.tokens
              .map(
                (w, i) =>
                  '<button class="' +
                  (s.focus === i ? 'on' : '') +
                  '" data-act="pick" data-v="' +
                  i +
                  '">' +
                  esc(w === ' ' ? '␣' : w) +
                  '</button>',
              )
              .join('') +
            '</div>'
          : '') +
        (s.focus >= 0
          ? note(
              'Token ' + (s.focus + 1),
              'The selected piece is “' +
                s.tokens[s.focus] +
                '”. A model uses a tokenizer-specific ID for each piece.',
            )
          : '') +
        note(
          'Illustrative embeddings',
          s.word +
            ' = [' +
            WORDS[s.word].join(', ') +
            ']. These coordinates were chosen by hand. A real embedding model learns coordinates from data.',
        ) +
        (s.neighbors
          ? rowsBars(
              Object.entries(WORDS)
                .filter(([w]) => w !== s.word)
                .map(([w, v]) => [w, cosine(WORDS[s.word], v)])
                .sort((a, b) => b[1] - a[1])
                .slice(0, 4),
            )
          : '') +
        note(
          'Token stream',
          s.tokens.length
            ? s.tokens.length +
                ' tokens from the selected rule. Changing the rule can change the pieces for the same text.'
            : 'Split the message to reveal its pieces. The word-piece rule is a small demonstration tokenizer.',
        ),
      terms: ['Token', 'Embedding', 'Cosine similarity'],
    };
  },
  field(s, k, v) {
    s[k] = k.startsWith('axis') ? Number(v) : v;
    if (k === 'word') {
      hit(1);
      s.neighbors = false;
    }
    if (k === 'text' || k === 'mode') {
      s.tokens = [];
      s.focus = -1;
    }
  },
  action(s, a, v) {
    if (a === 'split') {
      s.tokens = tokenize(s.text, s.mode);
      s.focus = -1;
      if (s.tokens.length) hit(0);
    }
    if (a === 'pick') s.focus = +v;
    if (a === 'word') {
      s.word = v;
      s.neighbors = false;
      hit(1);
    }
    if (a === 'search') {
      s.neighbors = true;
      hit(2);
    }
  },
  step(s) {
    if (!s.tokens.length) {
      this.action(s, 'split');
      return !s.tokens.length;
    }
    this.action(s, 'search');
    return true;
  },
  bonus(s) {
    s.text = 'Robots reassemble underwater!';
    s.mode = 'Word pieces';
  },
};
