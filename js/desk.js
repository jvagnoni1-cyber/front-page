// The desk: the pile of material on the left, the page in the middle, the docket on the right.
(function (FP) {
  'use strict';
  const el = FP.el;
  const PARTS = [
    ['layout', 'Layout', 1], ['headline', 'Headline', 1], ['photo1', 'Main photo', 1], ['caption1', 'Caption', 1], ['quote1', 'Quote', 1], ['opening', 'Opening', 1],
    ['photo2', 'Second photo', 0], ['quote2', 'Second quote', 0], ['sub', 'Subheading', 0], ['facts', 'Fact box', 0]
  ];
  const KINDS = [['all', 'Everything'], ['p', 'Photos'], ['f', 'Facts'], ['q', 'Quotes'], ['h', 'Headlines']];
  const PILE_FOR = { headline: 'h', photo1: 'p', photo2: 'p', quote1: 'q', quote2: 'q', opening: 'f', facts: 'f' };
  const MAX_FACTS = 5;
  const say = text => { document.getElementById('say').textContent = text; };

  let work, story, selected, filter, editor, ui, saveTimer, drawQueued, clockTimer, overset;

  FP.showDesk = function (w) {
    work = w; story = FP.stories[w.storyId]; selected = 'layout'; filter = 'all';
    FP.store.setOpen(work.id);
    const outlet = FP.outlet(work.outletId);

    ui = {
      saved: el('span.saved'), clock: el('div.clock'),
      pile: el('div.pile-cards'), tabs: el('div.tabs', { role: 'group', 'aria-label': 'Show in the pile' }),
      holder: el('div.page-holder'), notice: el('p.notice', { role: 'status' }),
      parts: el('div.parts'), form: el('div.form')
    };
    ui.mat = el('div.mat', {}, ui.holder);

    const app = document.getElementById('app');
    app.className = 'desk';
    app.replaceChildren(
      el('header.bar', {},
        el('button.btn', { type: 'button', onclick: () => { leave(); FP.showStart(); } }, 'All pages'),
        el('p.job', {}, el('b', {}, story.title), ' ', outlet.name),
        ui.clock, ui.saved,
        el('button.btn', { type: 'button', onclick: showLine }, 'My line'),
        el('button.btn', { type: 'button', onclick: () => { saveNow(); FP.saveProject(work); } }, 'Save project'),
        el('button.btn', { type: 'button', onclick: () => FP.askDelete(work, () => { leave(false); FP.showStart(); }) }, 'Delete my work')),
      el('section.pile', { 'aria-label': 'The pile' }, ui.tabs, ui.pile),
      el('section.middle', { 'aria-label': 'Your page' }, ui.mat,
        el('div.under', {}, ui.notice, el('button.btn', { type: 'button', onclick: lookCloser }, 'Look closer'), el('button.btn.solid', { type: 'button', onclick: print }, 'Print'))),
      el('section.docket', { 'aria-label': 'Docket' }, ui.parts, ui.form));

    for (const [k, label] of KINDS)
      ui.tabs.append(el('button.tab', { type: 'button', 'data-k': k, onclick: () => setFilter(k) }, label));
    buildPile(); setFilter('all'); buildParts(); select('layout', false);
    drawPage(); tickClock(); clockTimer = setInterval(tickClock, 500);
    showSaved(FP.store.save(work));
    window.addEventListener('resize', drawPage);
    window.addEventListener('pagehide', saveNow);
    app.querySelector('.bar button').focus();
  };

  function leave(save = true) {
    if (save) saveNow();
    clearTimeout(saveTimer); clearInterval(clockTimer);
    window.removeEventListener('resize', drawPage);
    window.removeEventListener('pagehide', saveNow);
  }

  // ---- Saving and redrawing ----
  function showSaved(ok) {
    ui.saved.textContent = ok ? 'Saved' : 'Not saving. This browser is blocking storage.';
    ui.saved.classList.toggle('bad', !ok);
  }
  function saveNow() { clearTimeout(saveTimer); saveTimer = null; showSaved(FP.store.save(work)); }
  function change() {
    if (!saveTimer) saveTimer = setTimeout(saveNow, 250);
    if (!drawQueued) { drawQueued = true; requestAnimationFrame(() => { drawQueued = false; if (ui.holder.isConnected) drawPage(); }); }
  }

  function drawPage() {
    const focused = document.activeElement?.closest?.('.page-holder [data-part]')?.dataset.part;
    ({ overset } = FP.drawPage(ui.holder, work, { live: true, selected }));
    const room = ui.mat.clientHeight - 36, wide = ui.mat.clientWidth - 36;
    FP.scalePage(ui.holder, Math.min(wide, room * FP.PAGE_W / FP.PAGE_H));
    if (focused) ui.holder.querySelector(`[data-part=${focused}]`)?.focus({ preventScroll: true });
    const text = overset ? 'Does not fit. Cut some words, shrink the headline or take something off.' : '';
    if (ui.notice.textContent !== text) ui.notice.textContent = text;
    syncParts(); syncPile();
    editor?.refresh?.();
  }

  // Width over height of a photo's frame on the page, needed by the crop tool
  function frameShape(slot) {
    const f = ui.holder.querySelector(`.np-photo[data-part=${slot}]`);
    return f && f.clientHeight ? f.clientWidth / f.clientHeight : 1.5;
  }

  // ---- The docket ----
  function buildParts() {
    const group = (title, need) => el('div', { role: 'group', 'aria-label': title }, el('h2', {}, title),
      el('div.part-grid', {}, PARTS.filter(p => p[2] === need).map(([id, label]) =>
        el('button.part', { type: 'button', 'data-id': id, onclick: () => select(id) }, el('i', { 'aria-hidden': 'true' }), label, el('span.sr-only')))));
    ui.parts.append(group('Has to be there', 1), group('If you want it', 0));
  }
  function syncParts() {
    ui.parts.querySelectorAll('.part').forEach(b => {
      const done = FP.has[b.dataset.id](work);
      b.classList.toggle('is-done', done);
      b.setAttribute('aria-pressed', b.dataset.id === selected);
      b.lastChild.textContent = done ? ', done' : ', empty';
    });
  }
  function select(id, redraw = true) {
    selected = id;
    const label = PARTS.find(p => p[0] === id)[1];
    editor = FP.editors[id]({ work, story, change, pick, clear, frameShape });
    ui.form.replaceChildren(el('h2', {}, label), editor.node);
    ui.form.scrollTop = 0;
    if (PILE_FOR[id] && filter !== 'all' && filter !== PILE_FOR[id]) setFilter(PILE_FOR[id]);
    if (redraw) drawPage(); else syncParts();
  }
  function clear(slot) { work[slot] = null; saveNow(); select(slot); ui.parts.querySelector(`[data-id=${slot}]`).focus(); }

  // ---- The pile ----
  function buildPile() {
    ui.cards = work.order.filter(id => FP.item(story, id).data).map(card);
  }
  function layPile() {
    ui.pile.replaceChildren(...FP.columns(ui.cards.filter(c => filter === 'all' || c.dataset.item[0] === filter), 2));
    ui.pile.scrollTop = 0;
  }
  function setFilter(k) {
    filter = k;
    ui.tabs.querySelectorAll('.tab').forEach(t => t.setAttribute('aria-pressed', t.dataset.k === k));
    layPile();
  }

  function card(id) {
    const { kind, index, data } = FP.item(story, id);
    const name = { p: `photo ${index + 1}, ${data.needed}`, q: data.name }[kind] || data;
    const uses = {
      p: [['Main', 'photo1'], ['Second', 'photo2']], q: [['First', 'quote1'], ['Second', 'quote2']],
      f: [['Fact box', 'facts'], ['In my text', 'text']], h: [['Use', 'headline']]
    }[kind];
    const node = FP.card(story, id, {
      onPhoto: () => showPhoto(id), props: { draggable: true },
      foot: el('div.pair', {}, uses.map(([label, slot]) =>
        el('button.btn.small', { type: 'button', 'data-slot': slot, 'aria-label': `${label}: ${name}`, onclick: () => pick(id, slot) }, label)))
    });
    node.addEventListener('dragstart', e => { dragging = id; e.dataTransfer.setData('text/plain', id); e.dataTransfer.effectAllowed = 'copy'; });
    node.addEventListener('dragend', () => { dragging = null; ui.mat.classList.remove('is-target'); });
    return node;
  }

  const inUse = (id, slot) => {
    const i = Number(id.slice(1));
    if (slot === 'facts') return work.factBox.includes(i);
    if (slot === 'text') return work.factText.includes(i);
    if (slot === 'headline') return work.headline.from === i;
    return work[slot]?.index === i;
  };
  function syncPile() {
    ui.cards.forEach(c => {
      let any = false;
      c.querySelectorAll('[data-slot]').forEach(b => {
        const on = inUse(c.dataset.item, b.dataset.slot);
        b.setAttribute('aria-pressed', on); any = any || on;
        if (b.dataset.slot === 'facts') b.disabled = !on && work.factBox.length >= MAX_FACTS;
      });
      c.classList.toggle('is-used', any);
    });
  }

  // Put an item on the page, or take it off if it is already in that spot
  function pick(id, slot) {
    const i = Number(id.slice(1)), on = inUse(id, slot);
    if (slot === 'facts' || slot === 'text') {
      const list = slot === 'facts' ? work.factBox : work.factText;
      if (on) list.splice(list.indexOf(i), 1); else if (slot === 'text' || list.length < MAX_FACTS) list.push(i);
      if (slot === 'text') { saveNow(); syncPile(); return; }
    } else if (slot === 'headline') {
      work.headline.from = on ? null : i;
      work.headline.text = on ? '' : story.headlines[i];
    } else if (slot.startsWith('photo')) {
      work[slot] = on ? null : FP.newPhoto(i, work[slot]?.size, story.photos[i].h > story.photos[i].w);
    } else {
      work[slot] = on ? null : FP.newQuote(i);
    }
    saveNow();
    select(slot);
    say(`${PARTS.find(p => p[0] === slot)[1]} ${on ? 'taken off' : 'on the page'}`);
  }

  // ---- Dragging from the pile onto the page ----
  let dragging = null;
  document.addEventListener('dragover', e => {
    if (!dragging || !ui || !ui.mat.contains(e.target)) return;
    e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; ui.mat.classList.add('is-target');
  });
  document.addEventListener('dragleave', e => { if (ui && e.target === ui.mat) ui.mat.classList.remove('is-target'); });
  document.addEventListener('drop', e => {
    if (!dragging || !ui || !ui.mat.contains(e.target)) return;
    e.preventDefault(); ui.mat.classList.remove('is-target');
    const id = dragging, over = e.target.closest('[data-part]')?.dataset.part;
    const slot = {
      p: over === 'photo2' || over === 'photo1' ? over : work.photo1 ? 'photo2' : 'photo1',
      q: over === 'quote2' || over === 'quote1' ? over : work.quote1 ? 'quote2' : 'quote1',
      f: over === 'opening' ? 'text' : 'facts', h: 'headline'
    }[id[0]];
    if (!inUse(id, slot)) pick(id, slot);
  });

  // Clicking a part of the page opens it on the docket
  document.addEventListener('click', e => {
    const part = e.target.closest?.('.page-holder [data-part]');
    if (part && ui?.holder.contains(part)) { select(part.dataset.part); ui.form.querySelector('textarea, .crop-box, .word, button')?.focus(); }
  });
  document.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('.page-holder [data-part]')) { e.preventDefault(); e.target.click(); }
  });

  // ---- Dialogs ----
  function showPhoto(id) {
    FP.showPhoto(FP.item(story, id).data, 'Put it back', close => [['Main', 'photo1'], ['Second', 'photo2']].map(([label, slot]) =>
      el('button.btn', { type: 'button', onclick: () => { close(); if (!inUse(id, slot)) pick(id, slot); } }, label)));
  }
  function print() {
    FP.askPrint(work, {
      overset, save: () => { saveNow(); syncPile(); },
      goTo: id => { select(id); ui.form.querySelector('textarea, .crop-box, .word, button')?.focus(); },
      print: () => { FP.goFullscreen(); FP.lock(work); leave(); FP.showPrinted(work); }
    });
  }
  function lookCloser() {
    const holder = el('div.page-holder-big');
    const d = FP.dialog('closer', 'Your page', el('button.btn', { type: 'button', onclick: () => d.close() }, 'Close'), holder);
    FP.drawPage(holder, work);
    FP.scalePage(holder, Math.min(1000, window.innerWidth - 80));
    d.scrollTop = 0;
  }
  function showLine() {
    const input = el('input', { type: 'text', id: 'myline', maxlength: 60, autocomplete: 'off', value: work.line });
    const d = FP.dialog('ask', 'My line',
      el('form', { onsubmit: e => { e.preventDefault(); d.close(); } },
        el('label', { for: 'myline' }, `Readers will see ${story.subject} as`),
        el('div.blank', {}, input, el('span', { 'aria-hidden': 'true' }, '.')),
        el('div.pair', {}, el('button.btn', { type: 'submit' }, 'Fold it up'))));
    d.addEventListener('close', () => { if (input.value.trim()) { work.line = input.value.trim(); saveNow(); } });
  }

  // ---- Deadline clock ----
  let warned = null;
  function tickClock() {
    const c = work.clock, left = c.endsAt ? Math.max(0, c.endsAt - Date.now()) : c.left, state = left === 0 ? 'over' : c.endsAt ? 'on' : 'off';
    const secs = Math.ceil(left / 1000), time = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
    if (ui.clock.dataset.state !== state) {
      ui.clock.dataset.state = state;
      const act = { off: 'Start clock', on: 'Stop clock', over: 'Reset clock' }[state];
      const hadFocus = ui.clock.contains(document.activeElement);
      ui.clock.replaceChildren(el('span', { role: 'timer' }), el('button.btn', { type: 'button', onclick: () => {
        if (state === 'off') c.endsAt = Date.now() + c.left;
        else if (state === 'on') { c.left = Math.max(0, c.endsAt - Date.now()); c.endsAt = null; }
        else { c.left = 15 * 60 * 1000; c.endsAt = null; }
        saveNow(); tickClock();
      } }, act));
      if (hadFocus) ui.clock.querySelector('button').focus();
      if (state === 'over') say('Deadline');
    }
    ui.clock.firstChild.textContent = state === 'over' ? 'Deadline' : time;
    ui.clock.classList.toggle('is-late', state !== 'off' && left < 60000);
    if (state === 'on') for (const m of [5, 1]) if (left <= m * 60000 && left > m * 60000 - 1000 && warned !== m) { warned = m; say(`${m} minute${m > 1 ? 's' : ''} left`); }
  }
})(window.frontPage);
