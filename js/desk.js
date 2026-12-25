// The desk: what you are working on at the left, the page at the right.
(function (FP) {
  'use strict';
  const el = FP.el;
  // Six steps. Each covers one or more parts of the page.
  const STEPS = [
    ['layout', 'Layout', ['layout']], ['headline', 'Headline', ['headline', 'sub']], ['photos', 'Photos', ['photo1', 'caption1', 'photo2']],
    ['quotes', 'Quotes', ['quote1', 'quote2']], ['opening', 'Opening', ['opening']], ['facts', 'Fact box', ['facts']]
  ];
  const DONE = { layout: ['layout'], headline: ['headline'], photos: ['photo1', 'caption1'], quotes: ['quote1'], opening: ['opening'], facts: ['facts'] };
  const NAMES = { headline: 'Headline', photo1: 'Main photo', photo2: 'Second photo', quote1: 'Quote', quote2: 'Second quote', facts: 'Fact box' };
  const MAX_FACTS = 5, FULL_CLOCK = 15 * 60 * 1000;
  const say = text => { document.getElementById('say').textContent = text; };
  const stepOf = id => STEPS.find(s => s[2].includes(id));
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  let work, story, selected, choosing, editor, ui, saveTimer, drawQueued, clockTimer, overset;

  FP.showDesk = function (w) {
    work = w; story = FP.stories[w.storyId]; choosing = false;
    FP.store.setOpen(work.id);

    ui = {
      saved: el('span.saved', { role: 'status' }), clock: el('div.clock', { hidden: true }),
      steps: el('nav.steps', { 'aria-label': 'Steps' }), form: el('div.form'), foot: el('div.form-foot'),
      holder: el('div.page-holder'), notice: el('p.notice', { role: 'status', hidden: true })
    };
    ui.mat = el('div.mat', {}, ui.holder, ui.notice);

    const app = document.getElementById('app');
    app.className = 'desk';
    app.replaceChildren(
      el('header.bar', {},
        el('button.btn', { type: 'button', onclick: () => { leave(); FP.showStart(); } }, 'All pages'),
        el('p.job', {}, el('b', {}, story.title), ' ', FP.outlet(work.outletId).name),
        ui.saved, ui.clock,
        FP.menu('More', () => [
          ui.clock.hidden && ['Start 15-minute clock', startClock],
          ['My line', showLine],
          ['Save project', () => { saveNow(); FP.saveProject(work); }],
          ['Delete my work', () => FP.askDelete(work, () => { leave(false); FP.showStart(); }), 'danger']
        ]),
        el('button.btn', { type: 'button', onclick: lookCloser }, 'Look closer'),
        el('button.btn.solid', { type: 'button', onclick: print }, 'Print')),
      el('section.docket', { 'aria-label': 'Your work' }, ui.steps, ui.form, ui.foot),
      el('section.middle', { 'aria-label': 'Your page' }, ui.mat));

    for (const [id, label, parts] of STEPS)
      ui.steps.append(el('button.step', { type: 'button', 'data-id': id, onclick: () => select(parts[0]) }, el('i', { 'aria-hidden': 'true' }), label, el('span.sr-only')));
    // Pick up at the first step that is not finished
    const next = STEPS.find(([id]) => id !== 'layout' && !isDone(id));
    selected = work.headline.text || work.photo1 || work.quote1 || work.opening ? (next || STEPS[1])[2][0] : 'layout';
    select(selected);
    tickClock(); clockTimer = setInterval(tickClock, 500);
    showSaved(FP.store.save(work));
    window.addEventListener('resize', drawPage);
    window.addEventListener('pagehide', saveNow);
    ui.steps.querySelector('[aria-pressed="true"]').focus();
  };

  function leave(save = true) {
    if (save) saveNow();
    clearTimeout(saveTimer); clearInterval(clockTimer);
    window.removeEventListener('resize', drawPage);
    window.removeEventListener('pagehide', saveNow);
  }

  // ---- Saving and redrawing ----
  function showSaved(ok) { ui.saved.textContent = ok ? '' : 'Not saving. This browser is blocking storage.'; }
  function saveNow() { clearTimeout(saveTimer); saveTimer = null; showSaved(FP.store.save(work)); }
  function change() {
    if (!saveTimer) saveTimer = setTimeout(saveNow, 250);
    if (!drawQueued) { drawQueued = true; requestAnimationFrame(() => { drawQueued = false; if (ui.holder.isConnected) drawPage(); }); }
  }

  let lastLayout;
  function drawPage() {
    const focused = document.activeElement?.closest?.('.page-holder [data-part]')?.dataset.part;
    ({ overset } = FP.drawPage(ui.holder, work, { live: true, selected }));
    const room = ui.mat.clientHeight - 40, wide = ui.mat.clientWidth - 40;
    FP.scalePage(ui.holder, Math.min(wide, room * FP.PAGE_W / FP.PAGE_H));
    if (lastLayout && lastLayout !== work.layout && !calm()) ui.holder.animate([{ opacity: 0.3 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' });
    lastLayout = work.layout;
    if (focused) ui.holder.querySelector(`[data-part=${focused}]`)?.focus({ preventScroll: true });
    const text = overset ? 'Does not fit. Cut some words, shrink the headline or take something off.' : '';
    if (ui.notice.textContent !== text) { ui.notice.textContent = text; ui.notice.hidden = !text; }
    syncSteps(); syncPool();
    editor?.refresh?.();
  }

  // Width over height of a photo's frame on the page, needed by the crop tool
  function frameShape(slot) {
    const f = ui.holder.querySelector(`.np-photo[data-part=${slot}]`);
    return f && f.clientHeight ? f.clientWidth / f.clientHeight : 1.5;
  }

  // ---- The steps ----
  const isDone = step => DONE[step].every(id => FP.has[id](work));
  function syncSteps() {
    const now = stepOf(selected)[0];
    ui.steps.querySelectorAll('.step').forEach(b => {
      const done = isDone(b.dataset.id);
      b.classList.toggle('is-done', done);
      b.setAttribute('aria-pressed', b.dataset.id === now);
      b.lastChild.textContent = done ? ', done' : '';
    });
  }

  function select(id, focus = false) { choosing = false; open(id, focus); }
  function open(id, focus) {
    selected = id;
    const i = STEPS.indexOf(stepOf(id)), [step, label] = STEPS[i], next = STEPS[i + 1];
    editor = null;
    const made = FP.editors[step]({ work, story, id, choosing, change, clear, frameShape, pool, select, choose });
    ui.form.replaceChildren(el('h2', {}, label), made.node);
    ui.form.scrollTop = 0;
    ui.foot.replaceChildren(next
      ? el('button.btn', { type: 'button', onclick: () => { select(next[2][0]); ui.steps.children[i + 1].focus(); } }, `Next: ${next[1]}`)
      : el('button.btn', { type: 'button', onclick: print }, 'Print'));
    drawPage();
    editor = made; editor.refresh?.();
    if (focus) focusPart(id);
  }
  function choose(on) { choosing = on; open(selected, false); (ui.form.querySelector(on ? '.card' : '.crop-box, .word') || ui.form.querySelector('button')).focus(); }
  function focusPart(id) {
    for (const q of [`[data-for=${id}]`, '.crop-box', '.word[tabindex="0"]', 'textarea', 'input:checked', '.card', 'button']) {
      const node = ui.form.querySelector(q);
      if (node) { node.focus(); return; }
    }
  }
  function clear(slot) { work[slot] = null; saveNow(); select(slot, true); }

  // ---- Cards to pick from ----
  function pool(kind, slot, columns) {
    const cards = work.order.filter(id => id[0] === kind && FP.item(story, id).data).map(id => {
      const { index, data } = FP.item(story, id);
      const card = FP.card(story, id, { tag: 'button', props: {
        type: 'button', 'data-slot': slot, draggable: true, onclick: () => pick(id, slot), title: kind === 'p' ? data.needed : null,
        'aria-label': kind === 'p' ? `Photo ${index + 1}, ${data.needed}` : null
      } });
      card.addEventListener('dragstart', e => { dragging = { id, slot }; e.dataTransfer.setData('text/plain', id); e.dataTransfer.effectAllowed = 'copy'; });
      card.addEventListener('dragend', () => { dragging = null; ui.mat.classList.remove('is-target'); });
      return card;
    });
    return el('div.pool', { role: 'group', 'aria-label': 'Pick from these' }, columns > 1 ? FP.columns(cards, columns) : el('div.col', {}, cards));
  }
  const inUse = (id, slot) => {
    const i = Number(id.slice(1));
    return slot === 'facts' ? work.factBox.includes(i) : slot === 'headline' ? work.headline.from === i : work[slot]?.index === i;
  };
  function syncPool() {
    ui.form.querySelectorAll('.card').forEach(c => {
      const on = inUse(c.dataset.item, c.dataset.slot);
      c.setAttribute('aria-pressed', on);
      if (c.dataset.slot === 'facts') c.disabled = !on && work.factBox.length >= MAX_FACTS;
    });
  }

  function pick(id, slot) {
    const i = Number(id.slice(1));
    let off = false;
    if (slot === 'facts') {
      off = work.factBox.includes(i);
      if (off) work.factBox.splice(work.factBox.indexOf(i), 1); else if (work.factBox.length < MAX_FACTS) work.factBox.push(i);
    } else if (slot === 'headline') {
      work.headline.from = i; work.headline.text = story.headlines[i];
    } else if (!inUse(id, slot)) {
      work[slot] = slot.startsWith('photo') ? FP.newPhoto(i, work[slot]?.size, story.photos[i].h > story.photos[i].w) : FP.newQuote(i);
    }
    saveNow();
    if (slot === 'facts' || slot === 'headline') drawPage(); else select(slot, true);
    say(`${NAMES[slot]} ${off ? 'taken off' : 'on the page'}`);
  }

  // ---- Dragging a card onto the page does the same as clicking it ----
  let dragging = null;
  document.addEventListener('dragover', e => {
    if (!dragging || !ui || !ui.mat.contains(e.target)) return;
    e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; ui.mat.classList.add('is-target');
  });
  document.addEventListener('dragleave', e => { if (ui && e.target === ui.mat) ui.mat.classList.remove('is-target'); });
  document.addEventListener('drop', e => {
    if (!dragging || !ui || !ui.mat.contains(e.target)) return;
    e.preventDefault(); ui.mat.classList.remove('is-target');
    if (!inUse(dragging.id, dragging.slot)) pick(dragging.id, dragging.slot);
  });

  // Clicking a part of the page opens its step
  document.addEventListener('click', e => {
    const part = e.target.closest?.('.page-holder [data-part]');
    if (part && ui?.holder.contains(part)) select(part.dataset.part, true);
  });
  document.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('.page-holder [data-part]')) { e.preventDefault(); e.target.click(); }
  });

  // ---- Dialogs ----
  function print() {
    FP.askPrint(work, {
      overset, save: saveNow, goTo: id => select(id, true),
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

  // ---- Deadline clock. Only in the bar once it has been started ----
  let warned = null;
  function startClock() { work.clock.endsAt = Date.now() + work.clock.left; saveNow(); tickClock(); ui.clock.querySelector('button').focus(); }
  function tickClock() {
    const c = work.clock, left = c.endsAt ? Math.max(0, c.endsAt - Date.now()) : c.left;
    const state = left === 0 ? 'over' : c.endsAt ? 'on' : left < FULL_CLOCK ? 'paused' : 'off';
    const secs = Math.ceil(left / 1000), time = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
    ui.clock.hidden = state === 'off';
    if (ui.clock.dataset.state !== state) {
      ui.clock.dataset.state = state;
      const hadFocus = ui.clock.contains(document.activeElement);
      ui.clock.replaceChildren(el('span', { role: 'timer' }), el('button.btn', { type: 'button', onclick: () => {
        if (state === 'on') { c.left = Math.max(0, c.endsAt - Date.now()); c.endsAt = null; }
        else if (state === 'over') { c.left = FULL_CLOCK; c.endsAt = null; }
        else { startClock(); return; }
        saveNow(); tickClock();
      } }, { on: 'Stop', over: 'Clear' }[state] || 'Start'));
      if (hadFocus) (state === 'off' ? document.querySelector('.bar .menu button') : ui.clock.querySelector('button')).focus();
      if (state === 'over') say('Deadline');
    }
    ui.clock.firstChild.textContent = state === 'over' ? 'Deadline' : time;
    ui.clock.classList.toggle('is-late', state !== 'off' && left < 60000);
    if (state === 'on') for (const m of [5, 1]) if (left <= m * 60000 && left > m * 60000 - 1000 && warned !== m) { warned = m; say(`${m} minute${m > 1 ? 's' : ''} left`); }
  }
})(window.frontPage);
