// After Print: the locked page, the class's three words, the private line, and Left on the floor.
(function (FP) {
  'use strict';
  const el = FP.el;

  // ---- Before printing ----
  const NAMES = { headline: 'Headline', photo1: 'Main photo', caption1: 'Caption', quote1: 'Quote', opening: 'Opening paragraph' };

  // What stops this page being printed: [part to open, words]
  FP.notReady = function (work, overset) {
    const out = [];
    for (const id of Object.keys(NAMES)) if (!FP.has[id](work)) {
      const n = FP.words(work.opening).length;
      out.push([id, NAMES[id] + (id === 'opening' && n ? `: ${n} ${n === 1 ? 'word' : 'words'}, needs 40 to 80` : '')]);
    }
    if (overset) out.push(['headline', 'Page does not fit']);
    return out;
  };

  FP.askPrint = function (work, { overset, goTo, save, print }) {
    const story = FP.stories[work.storyId], missing = FP.notReady(work, overset);
    if (missing.length) {
      const d = FP.dialog('ask', 'Not ready to print', el('h2', {}, 'Not ready to print'),
        el('ul.missing', {}, missing.map(([id, text]) => el('li', {}, el('span', {}, text),
          el('button.btn', { type: 'button', 'aria-label': `Fix: ${text}`, onclick: () => { d.close(); goTo(id); } }, 'Fix')))),
        el('div.pair', {}, el('button.btn', { type: 'button', onclick: () => d.close() }, 'Back')));
      return;
    }
    const loose = story.facts.map((_, i) => i).filter(i => !work.factBox.includes(i));
    const d = FP.dialog('ask.check-facts', 'Print',
      el('h2', {}, 'Which facts are in your paragraph?'),
      el('p.own-words', {}, work.opening.trim()),
      el('div.ticks', {}, loose.map(i => {
        const box = el('input', { type: 'checkbox', checked: work.factText.includes(i), onchange: () => {
          work.factText = box.checked ? [...work.factText, i] : work.factText.filter(f => f !== i); save();
        } });
        return el('label', {}, box, el('span', {}, story.facts[i]));
      })),
      el('p', {}, 'The page locks once it is printed.'),
      el('div.pair', {}, el('button.btn', { type: 'button', onclick: () => d.close() }, 'Back'),
        el('button.btn.solid', { type: 'button', onclick: () => { d.close(); print(); } }, 'Print')));
  };

  FP.lock = function (work) {
    if (work.clock.endsAt) work.clock = { left: Math.max(0, work.clock.endsAt - Date.now()), endsAt: null };
    work.print = { at: Date.now(), words: ['', '', ''], revealed: false, step: 'page' };
  };

  // The exact part of each photo that shows, read off a drawn page
  function readCrops(holder, work) {
    const story = FP.stories[work.storyId], crops = {};
    for (const s of ['photo1', 'photo2']) {
      const f = holder.querySelector(`.np-photo[data-part=${s}]`);
      if (f && f.clientHeight) crops[s] = FP.cropRect(story.photos[work[s].index], work[s], f.clientWidth / f.clientHeight);
    }
    return crops;
  }

  // ---- What was left out, and what was changed ----
  FP.leftovers = function (work, crops) {
    const story = FP.stories[work.storyId], unused = [], changed = [];
    const same = (a, b) => FP.smart(a.trim()).toLowerCase() === b.trim().toLowerCase();
    for (const id of work.order) {
      const { kind, index, data } = FP.item(story, id);
      if (!data) continue;
      if (kind === 'f') {
        if (!work.factBox.includes(index) && !work.factText.includes(index)) unused.push({ id });
      } else if (kind === 'h') {
        if (same(work.headline.text, data)) continue;
        if (work.headline.from === index) changed.push({ id, what: ['Reworded'] }); else unused.push({ id });
      } else if (kind === 'q') {
        const uses = [work.quote1, work.quote2].filter(q => q && q.index === index);
        if (!uses.length) unused.push({ id });
        else if (uses.some(q => q.cut.length)) changed.push({ id, what: ['Cut'], cut: uses[0].cut.filter(i => uses.every(q => q.cut.includes(i))) });
      } else {
        const uses = ['photo1', 'photo2'].filter(s => work[s] && work[s].index === index);
        if (!uses.length) { unused.push({ id }); continue; }
        const what = new Set(), marks = [];
        for (const s of uses) {
          const r = crops[s], p = work[s];
          if (r && r.w * r.h < data.w * data.h * 0.985) { what.add('Cropped'); marks.push(r); }
          if (p.flip) what.add('Flipped');
          if (p.bw) what.add('Black and white');
          if (p.bright !== 100) what.add(p.bright > 100 ? 'Brightened' : 'Darkened');
          if (p.contrast !== 100) what.add('Contrast changed');
        }
        if (what.size) changed.push({ id, what: [...what], marks });
      }
    }
    return { unused, changed };
  };

  // ---- The printed view ----
  let work, story, ui, closer, crops;

  FP.showPrinted = function (w) {
    work = w; story = FP.stories[w.storyId]; closer = false;
    FP.store.setOpen(work.id);
    ui = { holder: el('div.page-holder'), nav: el('nav.press-nav', { 'aria-label': 'Printed page' }), panel: el('section.press-panel') };
    ui.stand = el('div.stand', {}, ui.holder);
    const app = document.getElementById('app');
    app.replaceChildren(ui.stand, ui.nav, ui.panel);
    FP.drawPage(ui.holder, work);
    crops = readCrops(ui.holder, work);
    window.addEventListener('resize', size);
    document.addEventListener('fullscreenchange', drawNav);
    show(work.print.step);
  };

  function leave() {
    window.removeEventListener('resize', size);
    document.removeEventListener('fullscreenchange', drawNav);
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    FP.showStart();
  }

  FP.goFullscreen = function () {
    const root = document.documentElement;
    if (root.requestFullscreen && !document.fullscreenElement) root.requestFullscreen().catch(() => {});
  };

  function show(step) {
    work.print.step = step;
    FP.store.save(work);
    if (step !== 'page') closer = false;
    document.getElementById('app').className = 'press press-' + step;
    ui.panel.replaceChildren(...{ page: () => [], words: wordsPanel, floor: floorPanel }[step]());
    ui.panel.scrollTop = 0;
    drawNav(); size();
    (ui.panel.querySelector('input') || ui.nav.querySelector('[aria-pressed="true"]')).focus();
  }

  function drawNav() {
    const step = work.print.step, tab = (id, label) =>
      el('button.btn', { type: 'button', 'data-k': id, 'aria-pressed': String(step === id), onclick: () => show(id) }, label);
    const had = ui.nav.contains(document.activeElement) && document.activeElement.dataset.k;
    ui.nav.replaceChildren(...[
      tab('page', 'The page'), tab('words', 'Class words'), work.print.revealed && tab('floor', 'Left on the floor'),
      step === 'page' && el('button.btn', { type: 'button', 'data-k': 'closer', 'aria-pressed': String(closer), onclick: () => { closer = !closer; drawNav(); size(); ui.stand.scrollTop = 0; } }, 'Closer'),
      !document.fullscreenElement && document.fullscreenEnabled && el('button.btn', { type: 'button', 'data-k': 'full', onclick: FP.goFullscreen }, 'Fullscreen'),
      el('button.btn', { type: 'button', 'data-k': 'png', onclick: e => FP.savePng(work, e.currentTarget) }, 'Save picture'),
      el('button.btn', { type: 'button', 'data-k': 'file', onclick: () => FP.saveProject(work) }, 'Save project'),
      el('button.btn', { type: 'button', 'data-k': 'done', onclick: leave }, 'All pages')
    ].filter(Boolean));
    if (had) (ui.nav.querySelector(`[data-k=${had}]`) || ui.nav.firstChild).focus();
  }

  function size() {
    if (!ui.holder.isConnected) return;
    const s = ui.stand, cs = getComputedStyle(s), high = window.innerHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    const fit = high * FP.PAGE_W / FP.PAGE_H;
    const limit = work.print.step === 'page' ? window.innerWidth - 400 : window.innerWidth * 0.42;
    FP.scalePage(ui.holder, closer ? Math.min(1300, window.innerWidth - 210) : Math.min(fit, limit));
    ui.stand.classList.toggle('is-closer', closer);
    if (work.print.step === 'floor') layFloor();
  }

  function wordsPanel() {
    const p = work.print;
    if (p.revealed) return [el('div.sheet.reveal', {},
      el('div', {}, el('h2', {}, 'The class said'), el('ul', {}, p.words.map(w => el('li', {}, w)))),
      el('div', {}, el('h2', {}, `Readers will see ${story.subject} as`), el('p.their-line', { tabindex: -1 }, work.line + '.')))];
    const inputs = p.words.map((w, i) => {
      const input = el('input', { type: 'text', maxlength: 24, autocomplete: 'off', value: w, 'aria-label': `Word ${i + 1}` });
      input.addEventListener('input', () => { p.words[i] = input.value; FP.store.save(work); sync(); });
      return input;
    });
    const go = el('button.btn.solid', { type: 'submit' }, 'Reveal');
    const sync = () => { go.disabled = !p.words.every(w => w.trim()); };
    sync();
    return [el('form.sheet.class-words', { onsubmit: e => {
      e.preventDefault();
      const gap = p.words.findIndex(w => !w.trim());
      if (gap >= 0) { inputs[gap].focus(); return; }
      p.words = p.words.map(w => w.trim()); p.revealed = true;
      show('words');
      ui.panel.querySelector('.their-line').focus();
    } }, el('h2', {}, `Three words for ${story.subject}`), el('p', {}, 'From the class. How do they come across on this page?'), inputs, el('div.pair', {}, go))];
  }

  let floor;
  function floorPanel() {
    const { unused, changed } = FP.leftovers(work, crops);
    const make = ({ id, what, marks, cut }) => FP.card(story, id, {
      marks, cut, wide: 230, onPhoto: () => FP.showPhoto(FP.item(story, id).data, 'Close'),
      foot: what && el('p.what', {}, what.join(', '))
    });
    floor = [[unused.map(make), el('div.floor-cards')], [changed.map(make), el('div.floor-cards')]];
    return [
      el('h1', {}, 'Left on the floor'),
      el('section.floor-unused', { 'aria-label': 'Not used' }, unused.length ? floor[0][1] : el('p', {}, 'Nothing. It is all on the page.')),
      changed.length > 0 && el('section.floor-changed', {}, el('h2', {}, 'Originals'), floor[1][1])
    ].filter(Boolean);
  }
  function layFloor() {
    const n = Math.max(2, Math.floor((ui.panel.clientWidth - 40) / 245));
    for (const [cards, box] of floor) if (box.childElementCount !== Math.min(n, cards.length) || !box.childElementCount) box.replaceChildren(...FP.columns(cards, n));
  }
})(window.frontPage);
