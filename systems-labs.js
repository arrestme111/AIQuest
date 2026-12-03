'use strict';
const AGENT_NODES = [
  ['plan', 'Instructions', 'flag'],
  ['sense', 'Read sensor', 'signal'],
  ['remember', 'Memory', 'chip'],
  ['decide', 'Decision', 'settings'],
  ['water', 'Water tray', 'flask'],
  ['report', 'Observation', 'file'],
];
const AGENT_POS = [
  [84, 55],
  [300, 55],
  [516, 55],
  [516, 200],
  [300, 200],
  [84, 200],
];
function nodeBoard(s, nodes, links, editable = false) {
  let g =
    dotgrid(600, 265) +
    '<defs><marker id="flowTip" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="m0 0 10 5-10 5z" fill="#79bfb7"/></marker></defs>';
  for (const [from, to] of links) {
    const i = nodes.findIndex((n) => n[0] === from),
      j = nodes.findIndex((n) => n[0] === to);
    if (i < 0 || j < 0) continue;
    const [x, y] = s.pos[i],
      [tx, ty] = s.pos[j];
    let pts;
    if (from === 'decide' && to === 'report') {
      const bend = Math.min(258, Math.max(y, ty) + 44);
      pts = 'M' + x + ' ' + (y + 22) + ' V' + bend + ' H' + tx + ' V' + (ty + 24);
    } else if (Math.abs(y - ty) < 49) {
      const sign = tx >= x ? 1 : -1;
      pts = 'M' + (x + sign * 57) + ' ' + y + ' L' + (tx - sign * 58) + ' ' + ty;
    } else if (Math.abs(x - tx) < 100) {
      const sign = ty >= y ? 1 : -1;
      pts = 'M' + x + ' ' + (y + sign * 23) + ' L' + tx + ' ' + (ty - sign * 24);
    } else {
      pts =
        'M' +
        x +
        ' ' +
        (y + (ty > y ? 23 : -23)) +
        ' V' +
        (y + ty) / 2 +
        ' H' +
        tx +
        ' V' +
        (ty + (ty > y ? -24 : 24));
    }
    g +=
      '<path d="' +
      pts +
      '" fill="none" stroke="#679a96" stroke-width="1.7" marker-end="url(#flowTip)"/>';
  }
  nodes.forEach(([key, name, detail], i) => {
    const [x, y] = s.pos[i],
      active = s.current === key,
      from = s.from === key;
    g +=
      '<g class="graph-node" data-node="' +
      i +
      '" data-act="inspectNode" data-v="' +
      esc(key) +
      '" role="button" tabindex="0" aria-label="Inspect ' +
      esc(name) +
      '"><rect x="' +
      (x - 56) +
      '" y="' +
      (y - 22) +
      '" width="112" height="44" rx="6" fill="' +
      (active ? '#263c39' : '#262c34') +
      '" stroke="' +
      (from ? '#ff985f' : active ? '#83dac8' : '#59636c') +
      '"/><text x="' +
      x +
      '" y="' +
      (y - 3) +
      '" text-anchor="middle">' +
      esc(name) +
      '</text><text class="node-sub" x="' +
      x +
      '" y="' +
      (y + 13) +
      '" text-anchor="middle">' +
      esc((editable ? key : detail).toUpperCase()) +
      '</text></g>';
    if (editable) {
      g += svgButton(
        '<circle cx="' +
          (x + 53) +
          '" cy="' +
          (y - 17) +
          '" r="8" fill="' +
          (from ? '#ff985f' : '#6ec8b6') +
          '"/><path d="M' +
          (x + 50) +
          ' ' +
          (y - 17) +
          'h6m-3-3v6" stroke="#172520"/>',
        'out',
        key,
        'Connect from ' + name,
      );
      g += svgButton(
        '<circle cx="' +
          (x - 53) +
          '" cy="' +
          (y - 17) +
          '" r="8" fill="#2e383e" stroke="#9bb6c5"/><circle cx="' +
          (x - 53) +
          '" cy="' +
          (y - 17) +
          '" r="2" fill="#ccdae2"/>',
        'in',
        key,
        'Connect to ' + name,
      );
    }
  });
  return plotSvg(
    g,
    'Draggable workflow nodes with directed connections',
    '0 0 600 265',
    'data-board="true"',
  );
}
const DESCRIPTIONS = {
  plan: 'The instructions set a target moisture for the tray.',
  sense: 'The sensor reads the simulated water level.',
  remember: 'Memory keeps the latest sensor reading for the decision.',
  decide: 'Below target, follow the watering link. At target, branch directly to Observation.',
  water: 'The valve adds 20 moisture points after checking permission.',
  report: 'Record the observation and finish the run.',
};
function agInit() {
  return {
    pos: AGENT_POS.map((p) => p.slice()),
    links: { plan: 'sense', remember: 'decide', decide: 'water', water: 'sense' },
    from: 'sense',
    to: 'remember',
    inspected: 'sense',
    current: '',
    target: 60,
    moisture: 24,
    memory: null,
    permission: 'Ask first',
    sensor: 'Online',
    log: [],
    outcome: '',
    visits: 0,
  };
}
function agFail(s, msg) {
  s.log.push(msg);
  s.outcome = 'Stopped';
  return true;
}
function agStep(s) {
  if (!s.current || s.outcome) {
    s.current = 'plan';
    s.outcome = '';
    s.visits = 0;
    s.memory = null;
    s.reading = null;
    s.log = ['Started greenhouse loop. Target ' + s.target + '%.'];
  }
  const key = s.current;
  s.visits++;
  if (s.visits > 32)
    return agFail(s, 'Step budget exhausted. Inspect the loop and reconnect its output.');
  let next = s.links[key];
  if (key === 'plan') s.log.push('Instructions set the moisture target to ' + s.target + '%.');
  if (key === 'sense') {
    if (s.sensor === 'Offline')
      return agFail(s, 'Sensor unavailable. Restore it in Controls and rerun.');
    s.reading = s.moisture;
    s.log.push('Sensor returned ' + s.reading + '%.');
  }
  if (key === 'remember') {
    if (s.reading == null)
      return agFail(s, 'No sensor observation. Connect a sensor before memory.');
    s.memory = s.reading;
    s.log.push('Memory stored moisture = ' + s.memory + '.');
  }
  if (key === 'decide') {
    if (s.memory == null)
      return agFail(s, 'Missing memory. Save the sensor result before deciding.');
    const wet = s.memory >= s.target;
    s.log.push(
      wet
        ? 'Target reached. Branch to the final observation.'
        : 'Moisture below target. Request watering.',
    );
    if (wet) next = 'report';
  }
  if (key === 'water') {
    if (s.permission !== 'Allow watering') {
      hit(1);
      return agFail(
        s,
        'Permission denied: the simulated valve stayed closed. Enable watering and run again.',
      );
    }
    s.moisture = Math.min(100, s.moisture + 20);
    s.log.push('Valve added 20 points. Moisture is now ' + s.moisture + '%.');
  }
  if (key === 'report') {
    s.log.push('Final observation recorded at ' + s.moisture + '% moisture.');
    s.outcome = 'Finished';
    if (s.moisture >= s.target && s.permission === 'Allow watering' && s.memory === s.moisture)
      hit(2);
    return true;
  }
  if (!next)
    return agFail(
      s,
      'Open connection after ' + key + '. Choose its output and connect it to the next node.',
    );
  s.current = next;
  return false;
}
function connectAgent(s) {
  if (s.from === s.to) {
    toast('Choose a different destination node.');
    return;
  }
  s.links[s.from] = s.to;
  s.log = ['Connected ' + s.from + ' to ' + s.to + '.'];
  s.current = '';
  s.outcome = '';
  if (s.from === 'sense' && s.to === 'remember') hit(0);
}
LAB[7] = {
  init: agInit,
  view(s) {
    return {
      title: 'Greenhouse agent',
      caption:
        'Drag a node to move it. Connect its green + output to another node’s hollow input, or use the two connection menus. Decision also has a fixed success branch to Observation.',
      canvas: nodeBoard(s, AGENT_NODES, [...Object.entries(s.links), ['decide', 'report']], true),
      controls:
        sel(
          'from',
          'Connect output',
          AGENT_NODES.map((n) => n.slice(0, 2)),
          s.from,
        ) +
        sel(
          'to',
          'To input',
          AGENT_NODES.map((n) => n.slice(0, 2)),
          s.to,
        ) +
        act('connect', 'Connect nodes', 'primary', 'nn') +
        act('disconnect', 'Disconnect output', '', 'close') +
        range('target', 'Target moisture (%)', s.target, 40, 90, 5) +
        sel('permission', 'Valve permission', ['Ask first', 'Allow watering'], s.permission) +
        sel('sensor', 'Sensor status', ['Online', 'Offline'], s.sensor),
      inspect:
        '<div class="metrics">' +
        metric('Tray moisture', s.moisture + '%') +
        metric('Memory', s.memory == null ? 'Empty' : s.memory + '%') +
        metric('Execution', s.outcome || s.current || 'Ready') +
        '</div>' +
        note(
          AGENT_NODES.find((n) => n[0] === s.inspected)?.[1] || 'Node',
          DESCRIPTIONS[s.inspected],
        ) +
        logView(s.log),
      terms: ['Tool', 'Memory', 'Permission', 'Execution trace'],
    };
  },
  field(s, k, v) {
    s[k] = k === 'target' ? Number(v) : v;
    if (!['from', 'to'].includes(k)) {
      s.current = '';
      s.outcome = '';
      s.reading = null;
    }
  },
  action(s, a, v) {
    if (a === 'inspectNode') s.inspected = v;
    if (a === 'out') {
      s.from = v;
      toast('Output selected. Choose a hollow input.');
    }
    if (a === 'in') {
      s.to = v;
      connectAgent(s);
    }
    if (a === 'connect') connectAgent(s);
    if (a === 'disconnect') {
      delete s.links[s.from];
      s.log = ['Disconnected ' + s.from + ' output.'];
      s.current = '';
      s.outcome = '';
    }
  },
  step: agStep,
  bonus(s) {
    s.sensor = 'Offline';
    s.links.sense = 'remember';
    s.permission = 'Allow watering';
  },
};
const SPECIALISTS = [
  ['Scout', 'Collect readings'],
  ['Analyst', 'Calculate mean'],
  ['Reviewer', 'Verify report'],
];
function teamInit() {
  return {
    team: ['Scout', 'Analyst'],
    owners: ['Scout', 'Analyst', ''],
    channel: 'Private notebooks',
    pos: [
      [92, 138],
      [300, 78],
      [508, 138],
    ],
    current: '',
    stage: 0,
    log: [],
    packets: {},
    published: '',
    inspected: 'Scout',
    dataset: 'Morning',
    outcome: '',
  };
}
function restartTeam(s) {
  s.current = '';
  s.stage = 0;
  s.outcome = '';
  s.packets = {};
  s.published = '';
  s.log = [];
}
function teamStep(s) {
  if (s.outcome) restartTeam(s);
  const input = s.dataset === 'Morning' ? [18, 21, 24] : [21, 23, 25],
    i = s.stage,
    owner = s.owners[i];
  s.current = owner || '';
  if (!owner || !s.team.includes(owner)) {
    s.log.push(
      'Unassigned responsibility: ' + SPECIALISTS[i][1] + '. Add and assign a specialist.',
    );
    s.outcome = 'Stopped';
    return true;
  }
  if (owner !== SPECIALISTS[i][0]) {
    s.log.push(
      owner + ' lacks the skill to ' + SPECIALISTS[i][1].toLowerCase() + '. Reassign this job.',
    );
    s.outcome = 'Stopped';
    return true;
  }
  if (s.owners.every((w, j) => w === SPECIALISTS[j][0] && s.team.includes(w))) hit(0);
  const shared = s.channel === 'Shared channel';
  if (i > 0 && !shared) {
    s.log.push(
      owner +
        ' cannot read the previous agent’s private notebook. Open a shared channel and replay.',
    );
    s.outcome = 'Blocked';
    hit(1);
    return true;
  }
  if (i === 0) {
    s.packets.readings = input;
    s.log.push(
      'Coordinator → ' +
        owner +
        ': collect three readings. ' +
        owner +
        ' recorded [' +
        input.join(', ') +
        '] in ' +
        (shared ? 'the shared channel.' : 'a private notebook.'),
    );
  }
  if (i === 1) {
    s.packets.mean = s.packets.readings.reduce((a, b) => a + b, 0) / s.packets.readings.length;
    s.log.push(
      'Scout → Analyst: readings received. Analyst calculated a mean of ' + s.packets.mean + ' °C.',
    );
  }
  if (i === 2) {
    const checked = Math.abs(s.packets.mean - input.reduce((a, b) => a + b, 0) / 3) < 1e-6;
    s.published = checked ? 'The mean tray temperature was ' + fmt(s.packets.mean, 1) + ' °C.' : '';
    s.log.push('Analyst → Reviewer: recalculated the mean and released the checked report.');
    s.outcome = 'Finished';
    hit(2);
    return true;
  }
  s.stage++;
  return false;
}
function teamBoard(s) {
    const nodes = SPECIALISTS.map(([name, job]) => [
      name,
      name,
      s.team.includes(name) ? job : 'Unassigned',
    ]);
    const links = s.channel === 'Shared channel'
      ? [[s.owners[0], s.owners[1]], [s.owners[1], s.owners[2]]].filter((pair) => pair.every(Boolean))
      : [];
    return nodeBoard(s, nodes, links);
}
LAB[8] = {
  init: teamInit,
  view(s) {
    return {
      title: 'Station reporting team',
      caption:
        'Build a team that collects readings, computes their mean, and checks the report. Select a specialist to inspect its job. Drag to arrange the workspace.',
      canvas:
        teamBoard(s) +
        '<div class="team-picks">' +
        SPECIALISTS.map(
          ([w]) =>
            '<button class="tile ' +
            (s.team.includes(w) ? 'on' : '') +
            '" data-act="member" data-v="' +
            w +
            '" aria-pressed="' +
            s.team.includes(w) +
            '">' +
            (s.team.includes(w) ? '✓ ' : '+ ') +
            w +
            '</button>',
        ).join('') +
        '</div>',
      controls:
        SPECIALISTS.map(([w, job], i) =>
          sel('owner' + i, job, [['', 'Unassigned'], ...s.team], s.owners[i]),
        ).join('') +
        sel('channel', 'Communication', ['Private notebooks', 'Shared channel'], s.channel) +
        sel('dataset', 'Reading set', ['Morning', 'Afternoon'], s.dataset),
      inspect:
        note(
          'Specialist · ' + s.inspected,
          SPECIALISTS.find((r) => r[0] === s.inspected)?.[1] +
            '. ' +
            (s.team.includes(s.inspected)
              ? 'Assigned to this team.'
              : 'Use the + button to add this specialist.'),
        ) +
        note('Team report', s.published || 'Awaiting a verified handoff.') +
        logView(s.log),
      terms: ['Delegation', 'Handoff', 'Execution trace'],
    };
  },
  field(s, k, v) {
    if (k.startsWith('owner')) s.owners[+k.slice(-1)] = v;
    else s[k] = v;
    restartTeam(s);
    if (s.owners.every((w, i) => w === SPECIALISTS[i][0])) hit(0);
  },
  action(s, a, v) {
    if (a === 'inspectNode') s.inspected = v;
    if (a === 'member') {
      if (s.team.includes(v)) {
        s.team = s.team.filter((w) => w !== v);
        s.owners = s.owners.map((w) => (w === v ? '' : w));
      } else s.team.push(v);
      restartTeam(s);
    }
  },
  step: teamStep,
  bonus(s) {
    s.team = ['Scout', 'Analyst', 'Reviewer'];
    s.owners = ['Analyst', 'Reviewer', 'Scout'];
    s.channel = 'Shared channel';
    s.dataset = 'Afternoon';
  },
};
const PARTS = ['Tokenize', 'Route', 'Retrieve', 'Ground', 'Review'];
const ROUTING_DATA = [
  [0, 0, 0],
  [1, 0, 0],
  [0, 1, 0],
  [1, 1, 1],
];
function budgetContext(chunks, budget) {
  let remaining = budget;
  const selected = [];
  for (const c of chunks) {
    if (remaining <= 0) break;
    const spans = [...c.body.matchAll(/[\p{L}\p{N}]+|[^\p{L}\p{N}\s]/gu)],
      take = spans.slice(0, remaining);
    if (!take.length) continue;
    const last = take[take.length - 1];
    selected.push({
      ...c,
      body: c.body.slice(0, last.index + last[0].length),
      tokens: take.length,
    });
    remaining -= take.length;
  }
  // Toy cross-attention: softmax over scaled normalized TF-IDF query/key dot products.
  const normalizer = selected.reduce((sum, c) => sum + Math.exp(4 * c.score), 0);
  return selected.map((c) => ({ ...c, weight: Math.exp(4 * c.score) / normalizer }));
}
function capInit() {
  return {
    order: ['Tokenize', 'Route'],
    query: 'Where does the rover charge?',
    router: 'Decision tree',
    access: 'Archive allowed',
    review: 'Require citation',
    limit: 2,
    threshold: 0.1,
    windowTokens: 64,
    context: [],
    phase: 0,
    log: [],
    tokens: [],
    found: [],
    answer: '',
    cite: '',
    released: false,
    finished: false,
    signals: [],
    inspected: 'Tokenize',
  };
}
function resetPipeline(s) {
  s.phase = 0;
  s.log = [];
  s.tokens = [];
  s.found = [];
  s.context = [];
  s.answer = '';
  s.cite = '';
  s.released = false;
  s.finished = false;
  s.signals = [];
}
function capStop(s, msg) {
  s.log.push(msg);
  s.finished = true;
  return true;
}
function capStep(s) {
  if (s.finished) resetPipeline(s);
  const i = s.phase;
  if (s.order[i] !== PARTS[i])
    return capStop(
      s,
      'Stage ' + (i + 1) + ' requires ' + PARTS[i] + '. Rebuild the sequence in dependency order.',
    );
  if (i === 0) {
    s.tokens = languageWords(s.query);
    if (!s.tokens.length) return capStop(s, 'No tokens. Enter a station question.');
    s.log.push('Tokenizer → ' + s.tokens.join(' | ') + '.');
  }
  if (i === 1) {
    const lex = new Set(ARCHIVE.flatMap((d) => searchTerms(d.text)));
    s.signals = [
      Number(
        s.query.includes('?') || /^(where|when|what|how|which|does|is)\b/i.test(s.query.trim()),
      ),
      Number(searchTerms(s.query).some((w) => lex.has(w))),
    ];
    let route;
    if (s.router === 'Decision tree') {
      const t = trainTree(
        ROUTING_DATA.map(([x, y, c]) => ({ x, y, c })),
        2,
      );
      route = classify(t, { x: s.signals[0], y: s.signals[1] });
      s.log.push(
        'Tree router: question form and archive vocabulary = [' +
          s.signals +
          ']. Prediction = ' +
          route +
          '.',
      );
    } else {
      const n = networkInit();
      for (let j = 0; j < 350; j++) trainEpoch(n, ROUTING_DATA, 0.5, 'Tanh');
      const p = network(n, s.signals, 'Tanh').out;
      route = Number(p >= 0.5);
      s.log.push('Trained 2–3–1 neural router: archive probability ' + fmt(p * 100, 1) + '%.');
    }
    if (!route) return capStop(s, 'Router abstained. Ask a question using station vocabulary.');
  }
  if (i === 2) {
    if (s.access !== 'Archive allowed')
      return capStop(s, 'Retriever tool permission denied. Allow archive access and rerun.');
    s.found = retrieve(buildIndex(ARCHIVE, 28, 4), s.query)
      .filter((c) => c.score >= s.threshold && c.score > 0)
      .slice(0, s.limit);
    s.log.push(
      'Retrieval specialist returned ' + s.found.length + ' TF-IDF matches above the threshold.',
    );
  }
  if (i === 3) {
    s.context = budgetContext(s.found, s.windowTokens || 64);
    s.log.push(
      'Context window admitted ' +
        s.context.reduce((n, c) => n + c.tokens, 0) +
        ' tokens. Toy attention weights influence passage selection.',
    );
    const best = extractAnswer(s.context, s.query);
    s.answer = best ? best.text : 'No supporting passage was found.';
    s.cite = best ? best.chunk.id : '';
    s.log.push(
      'Grounding specialist ' +
        (best ? 'selected source ' + s.cite + '.' : 'abstained because context was empty.'),
    );
  }
  if (i === 4) {
    hit(1);
    if (!s.cite)
      return capStop(
        s,
        'Reviewer withheld the answer: no citation. Lower the threshold or change the question.',
      );
    if (s.review === 'Draft only')
      return capStop(s, 'Answer retained as a draft. Enable citation review for release.');
    const source = s.found.find((c) => c.id === s.cite);
    if (!source?.body.includes(s.answer))
      return capStop(s, 'Reviewer could not verify the quotation.');
    s.released = true;
    hit(2);
    return capStop(
      s,
      'Reviewer found the exact quotation in ' +
        s.cite +
        ' and released it. Read the source to judge whether it answers the question.',
    );
  }
  s.phase++;
  return false;
}
LAB[9] = {
  init: capInit,
  view(s) {
    return {
      title: 'Build a station assistant',
      caption:
        'Assemble five stages in dependency order. The router and retrieval run locally. The grounding and reviewer roles use deterministic rules.',
      canvas:
        '<div class="evidence"><div class="question"><small>SYSTEM ASSEMBLY</small><h3>Station question desk</h3></div><div class="assembly">' +
        PARTS.map(
          (w, i) =>
            '<div class="' +
            (s.order[i] ? 'filled' : '') +
            ' ' +
            (s.phase === i ? 'current' : '') +
            '"><b>' +
            pad(i + 1) +
            '</b><span>' +
            esc(s.order[i] || 'Empty stage') +
            '</span>' +
            (s.order[i]
              ? '<button data-act="remove" data-v="' +
                i +
                '" aria-label="Remove ' +
                s.order[i] +
                '">' +
                icon('close', 13) +
                '</button>'
              : '') +
            '</div>',
        ).join('') +
        '</div><div class="team-picks">' +
        PARTS.filter((p) => !s.order.includes(p))
          .map(
            (p) => '<button class="tile" data-act="part" data-v="' + p + '">+ ' + p + '</button>',
          )
          .join('') +
        '</div></div>',
      controls:
        input('query', 'Station question', s.query) +
        sel('router', 'Intent classifier', ['Decision tree', 'Neural network'], s.router) +
        sel('access', 'Retriever permission', ['Archive allowed', 'Archive blocked'], s.access) +
        range('limit', 'Context budget (chunks)', s.limit, 1, 3) +
        range('windowTokens', 'Context window (tokens)', s.windowTokens || 64, 8, 96, 8) +
        range('threshold', 'Minimum similarity', s.threshold, 0.05, 0.95, 0.05) +
        sel('review', 'Reviewer policy', ['Require citation', 'Draft only'], s.review),
      inspect:
        note(
          s.released ? 'Released · [' + s.cite + ']' : 'System output',
          s.answer || 'Assemble the pipeline, then run a question.',
        ) +
        (s.found.length
          ? '<details><summary>Inspect retrieved context and citations</summary>' +
            s.found
              .map((c) => note(c.id + ' · ' + c.name + ' · ' + fmt(c.score, 3), c.body))
              .join('') +
            '</details>'
          : '') +
        (s.context?.length
          ? '<details><summary>Inspect the context window and toy attention</summary>' +
            s.context
              .map((c) =>
                note(
                  c.id + ' · ' + c.tokens + ' tokens · ' + fmt(c.weight * 100, 1) + '% attention',
                  c.body,
                ),
              )
              .join('') +
            '</details>'
          : '') +
        logView(s.log),
      terms: ['Token', 'Decision boundary', 'Retrieval', 'Citation', 'Handoff'],
    };
  },
  field(s, k, v) {
    s[k] = ['threshold', 'limit', 'windowTokens'].includes(k) ? Number(v) : v;
    resetPipeline(s);
  },
  action(s, a, v) {
    if (a === 'part' && !s.order.includes(v)) s.order.push(v);
    if (a === 'remove') s.order.splice(+v, 1);
    resetPipeline(s);
    if (PARTS.every((w, i) => w === s.order[i])) hit(0);
  },
  step: capStep,
  bonus(s) {
    s.order = PARTS.slice();
    s.query = 'Where is the station weather beacon?';
    s.threshold = 0.95;
    s.access = 'Archive blocked';
  },
};
// Nodes support pointer positioning; the adjacent controls also allow keyboard-only wiring.
let dragging = null,
  suppressClick = false;
document.addEventListener('pointerdown', (e) => {
  const el = e.target.closest('[data-node]');
  if (!el || ![7, 8].includes(id) || e.button !== 0) return;
  const svg = el.closest('svg'),
    p = svgCoords(e, svg),
    n = +el.dataset.node,
    [x, y] = session().pos[n];
  dragging = { svg, el, n, id, dx: x - p.x, dy: y - p.y, start: [p.x, p.y], moved: false };
  svg.setPointerCapture(e.pointerId);
});
document.addEventListener('pointermove', (e) => {
  if (!dragging || id !== dragging.id) return;
  const d = dragging,
    p = svgCoords(e, d.svg);
  if (Math.hypot(p.x - d.start[0], p.y - d.start[1]) < 3 && !d.moved) return;
  d.moved = true;
  stop();
  const s = session();
  d.next = [clamp(p.x+d.dx,60,540),clamp(p.y+d.dy,28,237)];
  s.pos[d.n]=d.next;
  const template=document.createElement('template');
  template.innerHTML = id === 8 ? teamBoard(s) : nodeBoard(s, AGENT_NODES, [...Object.entries(s.links), ['decide','report']], true);
  // Keep the SVG with pointer capture while the nodes, ports and wires move together.
  d.svg.replaceChildren(...template.content.firstElementChild.childNodes);
});
function endDrag(e) {
  if (!dragging) return;
  const d = dragging;
  dragging = null;
  if (id !== d.id) return;
  if (d.moved && d.next) {
    session().pos[d.n] = d.next;
    suppressClick = true;
    setTimeout(() => (suppressClick = false), 30);
    save();
    render();
  } else if (e.type === 'pointerup') {
    LAB[id].action(session(), 'inspectNode', d.el.dataset.v);
    save();
    render();
  }
}
document.addEventListener('pointerup', endDrag);
document.addEventListener('pointercancel', endDrag);
document.addEventListener(
  'click',
  (e) => {
    if (suppressClick) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  },
  true,
);
