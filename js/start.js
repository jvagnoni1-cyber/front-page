// Choosing a story, an outlet and the private line. Also lists pages already in progress.
(function (FP) {
  'use strict';
  const el = FP.el;
  let draft = {};

  FP.showStart = function () { draft = {}; FP.store.setOpen(null); show(storyStep); };

  function show(step) {
    const app = document.getElementById('app');
    app.className = 'start';
    app.replaceChildren(...step().filter(Boolean));
    window.scrollTo(0, 0);
    const first = app.querySelector('[data-first]') || app.querySelector('h1, h2');
    if (first) { if (!first.matches('button, input')) first.tabIndex = -1; first.focus(); }
  }

  const back = (label, step) => el('button.btn', { type: 'button', onclick: () => show(step) }, label);

  function storyStep() {
    const stories = Object.values(FP.stories).sort((a, b) => a.id.localeCompare(b.id, 'en', { numeric: true }));
    return [
      el('section.sheet.news-list', {},
        el('h1.wordmark', {}, 'Front Page'),
        el('h2', {}, 'Pick a story'),
        el('div.rows', {}, stories.map(s => el('button.row', { type: 'button', onclick: () => { draft.storyId = s.id; show(outletStep); } },
          el('b', {}, s.title), el('span', {}, s.summary)))),
        !stories.length && el('p', {}, 'No stories found. Check that stories/story-1/story.js exists.'),
        FP.storyErrors.length > 0 && el('div.problems', {}, el('b', {}, 'These story files need fixing'), FP.storyErrors.map(m => el('p', {}, m))),
        el('p.made-up', {}, 'Every person, place and outlet here is made up.')),
      inProgress()
    ];
  }

  // Saved pages: open, delete, tick to compare, or load more from project files
  let ticked = [], loadNote = [];
  function inProgress() {
    const works = FP.store.list();
    ticked = ticked.filter(id => works.some(w => w.id === id));
    const when = t => new Date(t).toLocaleString('en-AU', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
    const again = () => show(storyStep);

    const file = el('input.sr-only', { type: 'file', id: 'load', multiple: true, accept: '.json,application/json', onchange: async () => {
      const { added, problems } = await FP.loadProjects([...file.files]);
      loadNote = problems;
      if (FP.canCompare(added)) ticked = added.map(w => w.id);
      again();
      document.getElementById('load').focus();
    } });
    const load = el('label.btn', {}, file, 'Load project files');

    const compare = el('button.btn.solid', { type: 'button', onclick: () => FP.openCompare(ticked.map(FP.store.load, FP.store)) }, 'Compare');
    const boxes = [];
    const sync = () => {
      const story = ticked.length && works.find(w => w.id === ticked[0]).storyId;
      boxes.forEach(({ box, w }) => { box.checked = ticked.includes(w.id); box.disabled = !box.checked && (ticked.length >= 4 || (story && w.storyId !== story)); });
      compare.disabled = ticked.length < 2;
    };
    const items = works.map(w => {
      const s = FP.stories[w.storyId], o = FP.outlet(w.outletId), name = `${s ? s.title : 'Story folder missing'}, ${o ? o.name : 'unknown outlet'}`;
      const box = s && o && el('input', { type: 'checkbox', 'aria-label': `Compare ${w.headline.text.trim() || 'No headline yet'}, ${name}`, onchange: () => {
        ticked = box.checked ? [...ticked, w.id] : ticked.filter(id => id !== w.id); sync();
      } });
      if (box) boxes.push({ box, w });
      return el('li', {}, el('label.pick', {}, box || el('i'),
        el('span', {}, el('b', {}, w.headline.text.trim() || 'No headline yet'), el('span', {}, name), el('span', {}, w.print ? 'Printed ' + when(w.print.at) : 'Saved ' + when(w.saved)))),
        el('div.pair', {},
          s && o && el('button.btn.small', { type: 'button', 'aria-label': 'Open ' + name, onclick: () => FP.openWork(w) }, 'Open'),
          el('button.btn.small', { type: 'button', 'aria-label': 'Delete ' + name, onclick: () => FP.askDelete(w, again) }, 'Delete')));
    });
    sync();
    const note = loadNote; loadNote = [];
    return el('section.sheet.tray', {},
      el('h2', {}, 'Pages on this laptop'),
      note.length > 0 && el('div.problems', { role: 'alert' }, note.map(m => el('p', {}, m))),
      works.length ? el('p', {}, 'Tick 2 to 4 pages on the same story to compare them.') : el('p', {}, 'None yet.'),
      works.length > 0 && el('ul', {}, items),
      el('div.pair', {}, works.length > 1 && compare, load,
        works.length > 0 && el('button.btn', { type: 'button', onclick: () => FP.askDelete(null, again) }, 'Delete my work')));
  }

  function outletStep() {
    const pick = id => { draft.outletId = id; show(lineStep); };
    return [
      el('section.sheet.outlets', {},
        el('h2', {}, 'Pick an outlet'),
        el('div.stack', {}, FP.outlets.map(o => {
          const mast = el('div.fold-name');
          mast.innerHTML = o.masthead;
          return el(`button.fold.o-${o.id}`, { type: 'button', 'aria-label': `${o.name}. ${o.description}`, onclick: () => pick(o.id) },
            el('div.fold-mast.np-mast', {}, el('div.np-mast-name', {}, ...mast.childNodes)), el('span.fold-desc', {}, o.description));
        }), el('button.deal', { type: 'button', onclick: () => pick(FP.outlets[Math.floor(Math.random() * FP.outlets.length)].id) }, 'Deal me one')),
        el('div.pair', {}, back('Back', storyStep)))
    ];
  }

  function lineStep() {
    const story = FP.stories[draft.storyId], outlet = FP.outlet(draft.outletId);
    const input = el('input', { type: 'text', id: 'line', maxlength: 60, autocomplete: 'off', value: draft.line || '', 'data-first': '' });
    const go = el('button.btn.solid', { type: 'submit' }, 'Start');
    const sync = () => { draft.line = input.value; go.disabled = !input.value.trim(); };
    input.addEventListener('input', sync);
    sync();
    return [
      el('form.sheet.line', { onsubmit: e => { e.preventDefault(); if (draft.line.trim()) FP.startWork(draft.storyId, draft.outletId, draft.line.trim()); } },
        el('p.job', {}, story.title, el('br'), outlet.name),
        el('label', { for: 'line' }, `Readers will see ${story.subject} as`),
        el('div.blank', {}, input, el('span', { 'aria-hidden': 'true' }, '.')),
        el('p', {}, 'Keep this to yourself until the page is printed.'),
        el('div.pair', {}, back('Back', outletStep), go))
    ];
  }

  // Delete one page, or everything. `work` may be null when nothing is open.
  FP.askDelete = function (work, after) {
    const count = FP.store.list().length;
    const act = fn => () => { fn(); d.close(); after(); };
    const d = FP.dialog('ask', 'Delete my work',
      el('h2', {}, work ? 'Delete this page' : 'Delete everything'),
      el('p', {}, 'Deleted work cannot be brought back.'),
      el('div.pair', {},
        el('button.btn', { type: 'button', autofocus: true, onclick: () => d.close() }, 'Keep it'),
        work && el('button.btn.danger', { type: 'button', onclick: act(() => FP.store.remove(work.id)) }, 'Delete this page'),
        (!work || count > 1) && el('button.btn.danger', { type: 'button', onclick: act(() => FP.store.clear()) }, count === 1 ? 'Delete 1 page' : `Delete all ${count} pages`)));
  };
})(window.frontPage);
