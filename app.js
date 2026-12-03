'use strict';
const SAVE_KEY = 'aiquest-workbench-v1';
function emptyProgress() {
  return { goals: {}, sessions: {}, modes: {}, layout: 'grid', visited: [] };
}
let db = emptyProgress(),
  storageOK = true;
try {
  const raw = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
  if (raw && typeof raw === 'object') db = { ...db, ...raw };
} catch {
  storageOK = false;
}
let page = 'home',
  id = 0,
  timer = null,
  level = 'All levels',
  query = '',
  glab = 'All labs',
  mobile = false,
  focusPage = false;
function save() {
  try {
    // RAG word counts and rankings can be rebuilt from the saved source documents.
    const sessions = { ...db.sessions };
    const archive = sessions[6];
    if (archive) {
      sessions[6] = { ...archive, rebuild: Boolean(archive.index || archive.rebuild), index: null, ranked: [], context: [] };
    }
    localStorage.setItem(SAVE_KEY, JSON.stringify({ ...db, sessions }));
    storageOK = true;
  } catch {
    storageOK = false;
    toast('Browser storage is unavailable. Progress is held for this session.');
  }
}
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => el.classList.remove('show'), 3100);
}
const goals = (i) => db.goals[i] || [false, false, false];
const done = (i) => goals(i).every(Boolean);
const completeCount = () => LABS.filter((l) => done(l.id)).length;
const xp = () =>
  LABS.reduce((n, l) => n + goals(l.id).filter(Boolean).length * 20 + (done(l.id) ? 40 : 0), 0);
function hit(index) {
  if (!id || db.modes[id] === 'sandbox') return;
  const replay = db.sessions[id]?.replayGoals;
  if (replay && !replay[index]) {
    replay[index] = true;
    toast(replay.every(Boolean) ? 'Mission replay complete' : 'Replay objective complete');
  }
  if (goals(id)[index]) return;
  db.goals[id] = goals(id).slice();
  db.goals[id][index] = true;
  toast(
    done(id)
      ? 'Mission complete · ' + LABS[id - 1].badge + ' earned · bonus unlocked'
      : 'Objective complete · +20 XP',
  );
}
function session() {
  const current = db.sessions[id] || (db.sessions[id] = LAB[id].init());
  if (id === 6 && current.rebuild) {
    const documents = current.docs.filter((doc, i) => current.enabled[i]);
    current.index = buildIndex(documents, current.size, current.overlap);
    if (current.phase >= 2) {
      current.ranked = retrieve(current.index, current.query);
      current.context = current.ranked.filter((chunk) => chunk.score > 0).slice(0, current.limit);
    }
    delete current.rebuild;
  }
  return current;
}
function stop() {
  if (timer) clearInterval(timer);
  timer = null;
}
function modal(title, body) {
  const d = $('#modal');
  $('#dialog-content').innerHTML =
    '<div class="modal-head"><h2>' +
    esc(title) +
    '</h2><button class="iconbtn" data-close aria-label="Close dialog">' +
    icon('close') +
    '</button></div>' +
    body;
  if (!d.open) d.showModal();
}
function glossaryTerm(t) {
  const row = TERMS.find((v) => v.term.toLowerCase() === t.toLowerCase());
  if (row)
    modal(row.term, '<p>' + esc(row.meaning) + '</p>' + note('Try it in the lab', row.tryIt));
}
function navLink(route, label, ico, active, extra = '') {
  return (
    '<a class="navlink ' +
    (active ? 'active ' : '') +
    extra +
    '" href="#' +
    route +
    '" ' +
    (active ? 'aria-current="page"' : '') +
    '>' +
    icon(ico, 17) +
    '<span>' +
    esc(label) +
    '</span></a>'
  );
}
function sidebar() {
  const llinks = LABS.slice(0, 8)
    .map((l) => navLink('lab/' + l.id, l.name, l.icon, page === 'lab' && id === l.id))
    .join('');
  return (
    '<aside class="sidebar ' +
    (mobile ? 'open' : '') +
    '" aria-label="Main sidebar"><a class="brand" href="#home"><img src="assets/mark.svg" alt=""><span><strong>AIQuest</strong><small>INSIDE THE MACHINE</small></span></a><nav aria-label="Primary navigation"><div class="navlabel">Workspace</div>' +
    navLink('home', 'Mission control', 'dashboard', page === 'home') +
    navLink('missions', 'Mission log', 'flag', page === 'missions') +
    navLink('glossary', 'Field glossary', 'book', page === 'glossary') +
    '<div class="navline"></div><div class="navlabel">Laboratories</div>' +
    llinks +
    '<div class="navline"></div>' +
    navLink('lab/9', 'Final mission', 'target', page === 'lab' && id === 9) +
    '</nav><div class="sidebar-base"><div class="base-caption"><span>' +
    icon('signal', 15) +
    ' Research progress</span><b>' +
    completeCount() +
    '/9</b></div><div class="meter"><i style="width:' +
    (completeCount() / 9) * 100 +
    '%"></i></div><div class="save-indicator"><i class="led"></i>' +
    (storageOK ? 'Saved on this device' : 'Session storage only') +
    '</div></div></aside>'
  );
}
function header(title) {
  return (
    '<header class="topbar"><button class="iconbtn hamburger" data-mobile aria-label="Toggle navigation">' +
    icon('menu') +
    '</button><div class="crumb">' +
    icon('terminal', 17) +
    ' <span>Workspace</span><b>/</b><em>' +
    esc(title) +
    '</em></div><div class="userline"><span class="engine"><i class="led"></i> Local engine</span><span class="xp">' +
    icon('bolt', 14) +
    ' ' +
    xp() +
    ' XP</span><span class="avatar" title="Local researcher">' +
    icon('agent', 18) +
    '</span></div></header>'
  );
}
function labCard(l) {
  return (
    '<a href="#lab/' +
    l.id +
    '" class="labcard" style="--lab:' +
    l.color +
    '"><div class="card-art"><span class="labcode">LAB ' +
    pad(l.id) +
    '</span><span class="card-open">' +
    icon(done(l.id) ? 'check' : 'up', 14) +
    '</span><img alt="" src="assets/lab-' +
    l.id +
    '.svg"></div><div class="card-copy"><h3>' +
    esc(l.name) +
    '</h3><p>' +
    esc(l.desc) +
    '</p><span class="difficulty"><i class="bars-icon lev-' +
    l.level +
    '"><b></b><b></b><b></b></i>' +
    l.level +
    '</span></div></a>'
  );
}
function directory() {
  const matches = LABS.slice(0, 8).filter((l) => level === 'All levels' || l.level === level);
  return (
    '<section class="directory"><div class="sectionhead"><h2>Laboratory index <small>' +
    pad(matches.length) +
    '</small></h2><div class="viewtools"><select aria-label="Filter laboratories by difficulty" id="level-filter">' +
    ['All levels', 'Foundation', 'Intermediate', 'Advanced']
      .map((o) => '<option ' + (o === level ? 'selected' : '') + '>' + o + '</option>')
      .join('') +
    '</select><div class="segicons"><button aria-label="Grid view" aria-pressed="' +
    (db.layout === 'grid') +
    '" data-layout="grid">' +
    icon('grid', 15) +
    '</button><button aria-label="List view" aria-pressed="' +
    (db.layout === 'list') +
    '" data-layout="list">' +
    icon('list', 16) +
    '</button></div></div></div><div class="cards ' +
    (db.layout === 'list' ? 'list' : '') +
    '">' +
    matches.map(labCard).join('') +
    '</div></section>'
  );
}
function home() {
  const next = LABS.find((l) => !done(l.id)) || LABS[0];
  return (
    '<div class="titleblock"><div class="eyebrow"><i></i> Research workspace</div><h1>Mission control<span class="orange">.</span></h1><p>Your workspace for exploring how artificial intelligence works.</p></div><section class="hero"><div class="hero-copy"><div class="mission-tag">' +
    icon('flag', 13) +
    ' Guided mission <b>/</b> ' +
    pad(next.id) +
    '</div><h2>' +
    (next.id === 1 ? 'Find the pattern.' : esc(next.badge) + '.') +
    '</h2><p>' +
    (next.id === 1
      ? 'Teach a machine to tell two groups apart. Add examples, train a model, and see where it draws the line.'
      : esc(next.desc) + ' Work through the guided objectives and inspect each result.') +
    '</p><a class="btn primary" href="#lab/' +
    next.id +
    '">' +
    icon('play', 14) +
    (done(next.id) ? 'Revisit mission' : db.visited.includes(next.id) ? 'Resume mission' : 'Launch mission') +
    '</a></div><button class="hero-stage" data-demo aria-label="Test the classifier workstation"><div class="grid-floor"></div><img src="assets/workstation.svg" alt="Laboratory workstation showing two clusters of data points"><span class="art-label"><i></i> TEST WORKSTATION</span></button><span class="registration tl"></span><span class="registration br"></span></section>' +
    directory()
  );
}
function missions() {
  return (
    '<div class="titleblock"><div class="eyebrow"><i></i> Research record</div><h1>Mission log<span class="orange">.</span></h1><p>Complete three objectives in a lab to earn its achievement and unlock a new experiment.</p></div><div class="metrics">' +
    metric('Missions complete', completeCount() + ' / 9') +
    metric('Research XP', xp()) +
    metric('Experiments unlocked', completeCount()) +
    '</div><section class="missionlist">' +
    LABS.map(
      (l) =>
        '<a href="#lab/' +
        l.id +
        '" style="--lab:' +
        l.color +
        '"><span class="mission-icon">' +
        icon(l.icon, 23) +
        '</span><div><small>MISSION ' +
        pad(l.id) +
        ' · ' +
        l.level +
        '</small><h3>' +
        esc(l.name) +
        '</h3><p>' +
        esc(
          done(l.id)
            ? l.badge + ' earned · ' + l.bonus + ' unlocked'
            : l.goals[goals(l.id).findIndex((x) => !x)],
        ) +
        '</p></div><b>' +
        goals(l.id).filter(Boolean).length +
        '/3</b>' +
        icon('arrow', 15) +
        '</a>',
    ).join('') +
    '</section><button class="btn subtle" data-clear>' +
    icon('reset', 15) +
    'Reset all progress</button>'
  );
}
function glossRows() {
  const rows = TERMS.filter(
    (t) =>
      (glab === 'All labs' || +glab === t.lab) &&
      (t.term + ' ' + t.meaning).toLowerCase().includes(query.toLowerCase()),
  ).sort((a, b) => a.term.localeCompare(b.term));
  return (
    '<p class="matchcount">' +
    rows.length +
    ' terms</p><div class="gloss-grid">' +
    rows
      .map(
        (t) =>
          '<article class="gloss-card"><small>LAB ' +
          pad(t.lab) +
          '</small><h3>' +
          esc(t.term) +
          '</h3><p>' +
          esc(t.meaning) +
          '</p><details><summary>Try it</summary><p>' +
          esc(t.tryIt) +
          '</p><a href="#lab/' +
          t.lab +
          '">Open laboratory</a></details></article>',
      )
      .join('') +
    '</div>' +
    (!rows.length ? note('No matching terms', 'Try a shorter word or choose All labs.') : '')
  );
}
function glossary() {
  return (
    '<div class="titleblock"><div class="eyebrow"><i></i> Reference library</div><h1>Field glossary<span class="orange">.</span></h1><p>Look up a term, then try it inside its laboratory.</p></div><div class="gloss-tools"><label>' +
    icon('search') +
    '<input id="gloss-q" aria-label="Search glossary" placeholder="Search terms and definitions" value="' +
    esc(query) +
    '"></label><select id="gloss-lab" aria-label="Filter glossary by lab"><option>All labs</option>' +
    LABS.map(
      (l) =>
        '<option value="' +
        l.id +
        '" ' +
        (+glab === l.id ? 'selected' : '') +
        '>' +
        esc(l.name) +
        '</option>',
    ).join('') +
    '</select></div><div id="gloss-rows">' +
    glossRows() +
    '</div>'
  );
}
function labBody() {
  const l = LABS[id - 1],
    s = session(),
    v = LAB[id].view(s),
    checklist = s.replayGoals || goals(id),
    sandbox = db.modes[id] === 'sandbox';
  return (
    '<div class="titleblock lab-title" style="--lab:' +
    l.color +
    '"><div class="eyebrow"><i></i> Laboratory ' +
    pad(id) +
    ' / ' +
    l.level +
    '</div><h1>' +
    l.name +
    '<span class="orange">.</span></h1><p>' +
    l.desc +
    '</p></div><div class="lab-nav"><div class="tabs"><button data-mode="guided" aria-pressed="' +
    !sandbox +
    '">' +
    icon('flag', 15) +
    'Guided mission</button><button data-mode="sandbox" aria-pressed="' +
    sandbox +
    '">' +
    icon('flask', 15) +
    'Sandbox</button></div><button class="iconbtn" aria-label="Reset experiment" title="Reset experiment" data-reset>' +
    icon('reset') +
    '</button></div>' +
    (!sandbox
      ? '<div class="objectives">' +
        l.goals
          .map(
            (goal, i) =>
              '<button type="button" data-hint="' +
              i +
              '" class="' +
              (checklist[i] ? 'achieved' : '') +
              '" title="Show guidance for this objective"><b>' +
              (checklist[i] ? icon('check', 13) : i + 1) +
              '</b><span>' +
              esc(goal) +
              '</span></button>',
          )
          .join('') +
        '</div>'
      : note(
          'Sandbox',
          'Explore freely. Your guided-mission objectives are paused in this mode.',
        )) +
    '<div class="bench"><section class="instrument"><div class="panelhead"><span class="panelicon" style="color:' +
    l.color +
    '">' +
    icon(l.icon) +
    '</span><h2>' +
    esc(v.title) +
    '</h2><button class="iconbtn" data-help aria-label="Explain this instrument">' +
    icon('info', 16) +
    '</button></div><div class="canvas" style="--lab:' +
    l.color +
    '">' +
    v.canvas +
    '</div><p class="caption">' +
    esc(v.caption) +
    '</p><div class="runbar">' +
    act('run', timer ? 'Pause' : 'Run', timer ? '' : 'primary', timer ? 'pause' : 'play') +
    act('step', 'Step', '', 'step') +
    '<span><i class="led ' +
    (timer ? '' : 'idle') +
    '"></i>' +
    (timer ? 'Running' : 'Ready') +
    '</span></div></section><section class="settings"><div class="panelhead">' +
    icon('settings', 17) +
    '<h2>Controls</h2></div><div class="controls">' +
    v.controls +
    '</div></section></div>' +
    '<section class="inspector"><div class="panelhead">' +
    icon('terminal', 17) +
    '<h2>Result inspector</h2></div><div class="inspectbody">' +
    v.inspect +
    '</div></section><div class="refbar">' +
    (v.terms || []).map(term).join('') +
    '</div>' +
    (done(id)
      ? '<div class="unlock"><span>' +
        icon('trophy', 20) +
        '<b>' +
        l.badge +
        '</b> · Bonus experiment unlocked</span><button class="btn" data-bonus>Load ' +
        esc(l.bonus) +
        '</button></div>'
      : '') +
    (s.bonusActive
      ? note(
          'Bonus experiment',
          l.bonus + ' is loaded. Reset the experiment to return to the original dataset.',
        )
      : '')
  );
}
function render(restore = false) {
  const prev = !focusPage ? document.activeElement : null;
  let selector =
    restore && prev?.dataset.field ? '[data-field="' + CSS.escape(prev.dataset.field) + '"]' : null;
  if (!selector && prev?.dataset.act) {
    selector =
      '[data-act="' +
      CSS.escape(prev.dataset.act) +
      '"]' +
      (prev.dataset.v !== undefined ? '[data-v="' + CSS.escape(prev.dataset.v) + '"]' : '');
  }
  if (!selector && prev?.dataset.mode)
    selector = '[data-mode="' + CSS.escape(prev.dataset.mode) + '"]';
  const title =
    page === 'lab'
      ? LABS[id - 1].name
      : { home: 'Mission control', missions: 'Mission log', glossary: 'Field glossary' }[page];
  document.title = title + ' · AIQuest';
  $('#app').innerHTML =
    sidebar() +
    (mobile ? '<button class="navveil" data-mobile aria-label="Close navigation"></button>' : '') +
    '<div class="shell">' +
    header(title) +
    '<main id="main" tabindex="-1">' +
    (page === 'home'
      ? home()
      : page === 'missions'
        ? missions()
        : page === 'glossary'
          ? glossary()
          : labBody()) +
    '</main></div>';
  if (selector) $(selector)?.focus({ preventScroll: true });
  if (focusPage) {
    $('#main').focus({ preventScroll: true });
    focusPage = false;
  }
}
function route() {
  stop();
  mobile = false;
  const route = location.hash.replace(/^#/, '');
  if (route === 'main') return;
  const match = route.match(/^lab\/([1-9])$/);
  id = match ? +match[1] : 0;
  page = id ? 'lab' : ['missions', 'glossary'].includes(route) ? route : 'home';
  if (id) {
    if (!db.visited.includes(id)) db.visited.push(id);
    session();
    save();
  }
  focusPage = true;
  render();
  window.scrollTo(0, 0);
}
function tick() {
  const finished = LAB[id].step(session());
  if (finished) stop();
  save();
  render();
}
function resetSession(bonus = false) {
  stop();
  db.sessions[id] = LAB[id].init();
  if (bonus) {
    LAB[id].bonus(session());
    session().bonusActive = true;
  } else if (done(id)) {
    session().replayGoals = [false, false, false];
  }
  save();
  render();
  toast(bonus ? 'Bonus experiment loaded' : 'Experiment reset');
}
function svgCoords(e, svg) {
  const pt = svg.createSVGPoint();
  pt.x = e.clientX;
  pt.y = e.clientY;
  return pt.matrixTransform(svg.getScreenCTM().inverse());
}
document.addEventListener('click', async (e) => {
  const el = e.target.closest('button,a,[data-act],select,svg[data-plot]');
  if (!el) return;
  if (el.matches('.skip')) {
    e.preventDefault();
    $('#main').focus();
    return;
  }
  if (el.hasAttribute('data-demo') || el.dataset.demoDepth) {
    const depth = Number(el.dataset.demoDepth || 0),
      pts = samples(28, 40, false, true),
      tree = trainTree(pts, depth),
      unseen = samples(176, 100);
    const chart =
      dotgrid(640, 290) +
      treeRegions(tree) +
      pts
        .map(
          (p) =>
            '<circle cx="' +
            (40 + 560 * p.x) +
            '" cy="' +
            (260 - 240 * p.y) +
            '" r="5" fill="' +
            (p.c ? '#68d5b8' : '#ff995f') +
            '" stroke="#171a20"/>',
        )
        .join('');
    modal(
      'Classifier bench test',
      '<p>How many splits does this pattern need? Change the tree depth and watch its predictions.</p>' +
        plotSvg(chart, 'Decision regions of the preview classifier') +
        '<div class="demo-depth">' +
        [0, 2, 7]
          .map(
            (d) =>
              '<button class="btn ' +
              (depth === d ? 'primary' : '') +
              '" data-demo-depth="' +
              d +
              '">Depth ' +
              d +
              '</button>',
          )
          .join('') +
        '</div>' +
        note(
          'Unseen accuracy · ' + fmt(accuracy(tree, unseen) * 100, 0) + '%',
          depth === 0
            ? 'With no splits, the tree assigns the same label to every point.'
            : depth === 2
              ? 'A few splits separate the two groups. Each region predicts one label.'
              : 'More splits carve out small pockets around examples. Check whether the unseen score improved.',
        ) +
        '<a class="btn primary" href="#lab/1" data-demo-launch>Open machine learning lab</a>',
    );
    return;
  }
  if (el.hasAttribute('data-demo-launch')) $('#modal').close();
  if (el.hasAttribute('data-close')) return $('#modal').close();
  if (el.hasAttribute('data-mobile')) {
    mobile = !mobile;
    render();
    return;
  }
  if (el.dataset.layout) {
    db.layout = el.dataset.layout;
    save();
    render();
    return;
  }
  if (el.dataset.term) {
    glossaryTerm(el.dataset.term);
    return;
  }
  if (el.hasAttribute('data-clear')) {
    modal(
      'Reset all research progress?',
      '<p>This removes saved experiments, XP and achievements from this browser.</p><div class="dialog-actions"><button class="btn" data-close>Keep progress</button><button class="btn primary" data-confirm-clear>Reset all progress</button></div>',
    );
    return;
  }
  if (el.hasAttribute('data-confirm-clear')) {
    db = emptyProgress();
    save();
    $('#modal').close();
    render();
    toast('Progress reset');
    return;
  }
  if (!id) return;
  const s = session(),
    api = LAB[id];
  if (el.dataset.mode) {
    stop();
    db.modes[id] = el.dataset.mode;
    save();
    render();
    return;
  }
  if (el.hasAttribute('data-hint')) {
    const i = +el.dataset.hint;
    modal('Objective ' + (i + 1), note(LABS[id - 1].goals[i], HINTS[id - 1][i]));
    return;
  }
  if (el.hasAttribute('data-help')) {
    const v = api.view(s);
    modal(
      v.title,
      '<p>' +
        esc(v.caption) +
        '</p>' +
        note(
          'Experiment',
          LABS[id - 1].goals[goals(id).findIndex((x) => !x)] ||
            'Try a new setting and compare the result.',
        ),
    );
    return;
  }
  if (el.hasAttribute('data-reset') || el.hasAttribute('data-bonus')) {
    const bonus = el.hasAttribute('data-bonus');
    modal(
      bonus ? 'Load bonus experiment?' : 'Replay this experiment?',
      '<p>This replaces the current experiment setup. Resetting a completed mission also restarts its checklist. Your earned XP and achievement stay in the mission log.</p><div class="dialog-actions"><button class="btn" data-close>Cancel</button><button class="btn primary" data-confirm-reset="' +
        (bonus ? 'bonus' : 'base') +
        '">' +
        (bonus ? 'Load experiment' : 'Reset experiment') +
        '</button></div>',
    );
    return;
  }
  if (el.dataset.confirmReset) {
    $('#modal').close();
    resetSession(el.dataset.confirmReset === 'bonus');
    return;
  }
  if (el.dataset.plot === 'ml') {
    const p = svgCoords(e, el);
    if (p.x < 40 || p.x > 600 || p.y < 20 || p.y > 260) return;
    mlAdd(s, (p.x - 40) / 560, (260 - p.y) / 240);
    save();
    render();
    return;
  }
  const a = el.dataset.act;
  if (!a) return;
  if (a === 'run') {
    if (timer) {
      stop();
      render();
    } else {
      timer = setInterval(tick, 850);
      tick();
    }
    return;
  }
  stop();
  if (a === 'step') {
    tick();
    return;
  }
  api.action(s, a, el.dataset.v, e);
  save();
  render();
});
document.addEventListener('input', (e) => {
  if (e.target.id === 'gloss-q') {
    query = e.target.value;
    $('#gloss-rows').innerHTML = glossRows();
    return;
  }
  if (e.target.type === 'range')
    e.target.closest('label').querySelector('output').value = e.target.value;
  if (id && e.target.dataset.field && ['text', 'textarea'].includes(e.target.type)) {
    stop();
    const api = LAB[id],
      s = session();
    api.field(s, e.target.dataset.field, e.target.value);
    save();
    const v = api.view(s);
    $('.canvas').innerHTML = v.canvas;
    $('.inspectbody').innerHTML = v.inspect;
    $('.runbar [data-act="run"]').outerHTML = act('run', 'Run', 'primary', 'play');
    $('.runbar>span').innerHTML = '<i class="led idle"></i>Ready';
  }
});
document.addEventListener('change', async (e) => {
  const el = e.target;
  if (el.id === 'level-filter') {
    level = el.value;
    render();
    return;
  }
  if (el.id === 'gloss-lab') {
    glab = el.value;
    $('#gloss-rows').innerHTML = glossRows();
    return;
  }
  if (el.id === 'doc-import' && el.files[0]) {
    const file = el.files[0],
      s = session();
    if (file.size > 20000) {
      toast('Choose a text file of 20 KB or less.');
      el.value = '';
      return;
    }
    try {
      const body = await file.text();
      if (id === 6 && session() === s) {
        importDoc(s, file.name, body);
        save();
        render();
      }
    } catch {
      toast('The file could not be read.');
    }
    return;
  }
  if (!id || !el.dataset.field || ['text', 'textarea'].includes(el.type)) return;
  stop();
  LAB[id].field(session(), el.dataset.field, el.value);
  save();
  render(true);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && mobile) {
    mobile = false;
    render();
    return;
  }
  if (
    e.target.matches('svg[data-plot="ml"]') &&
    ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Enter', ' '].includes(e.key)
  ) {
    e.preventDefault();
    const s = session();
    if (e.key === 'Enter' || e.key === ' ') mlAdd(s, ...s.cursor);
    else {
      const i = ['ArrowLeft', 'ArrowRight'].includes(e.key) ? 0 : 1;
      s.cursor[i] = clamp(
        s.cursor[i] + (['ArrowUp', 'ArrowRight'].includes(e.key) ? 0.04 : -0.04),
        0,
        1,
      );
    }
    save();
    render();
    $('[data-plot="ml"]').focus();
    return;
  }
  if (e.target.matches('g[data-act]') && ['Enter', ' '].includes(e.key)) {
    e.preventDefault();
    e.target.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  }
});
window.addEventListener('hashchange', route);
route();
