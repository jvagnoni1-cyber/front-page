// Shared bits: the frontPage object, small DOM helpers, and saving to this browser.
window.frontPage = window.frontPage || {};
(function (FP) {
  'use strict';

  FP.stories = {};      // folder name -> story
  FP.storyErrors = [];  // plain messages for the start screen

  // Turns typewriter ' and " into printed ones
  FP.smart = text => text
    .replace(/(^|[\s(\[\u2014\u201c])'(?=\S)/g, '$1\u2018').replace(/'/g, '\u2019')
    .replace(/(^|[\s(\[\u2014\u2018])"(?=\S)/g, '$1\u201c').replace(/"/g, '\u201d');

  // el('div.card.big', { onclick, 'aria-label': '...' }, child, child...)
  FP.el = function (spec, props, ...kids) {
    const [tag, ...classes] = spec.split('.');
    const node = document.createElement(tag || 'div');
    if (classes.length) node.className = classes.join(' ');
    for (const [k, v] of Object.entries(props || {})) {
      if (v === null || v === undefined || v === false) continue;
      if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
      else if (k === 'style') node.style.cssText = v;
      else if (k === 'value' || k === 'checked' || k === 'draggable') node[k] = v;
      else node.setAttribute(k, v === true ? '' : v);
    }
    node.append(...kids.flat().filter(c => c !== null && c !== undefined && c !== false));
    return node;
  };

  FP.shuffle = function (list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  FP.clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
  FP.words = text => (text.trim().match(/\S+/g) || []);
  FP.outlet = id => FP.outlets.find(o => o.id === id);

  // ---- The work: everything a student has done on one page ----

  FP.newWork = function (storyId, outletId, line) {
    const story = FP.stories[storyId], outlet = FP.outlet(outletId);
    const all = [];
    for (const kind of ['photos', 'facts', 'quotes', 'headlines'])
      story[kind].forEach((_, i) => all.push(kind[0] + i));   // p0, f3, q2, h5
    return {
      version: 1,
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      storyId, outletId, line,
      saved: Date.now(),
      order: FP.shuffle(all),
      layout: 'story',
      headline: { text: '', from: null, size: outlet.defaults.size, face: null, ink: null, place: 'bottom' },
      sub: '',
      photo1: null, caption1: '',
      photo2: null, caption2: '',
      quote1: null, quote2: null,
      opening: '',
      factBox: [],    // facts printed word for word in the fact box
      factText: [],   // facts the student says they used in their own text
      clock: { left: 15 * 60 * 1000, endsAt: null }
    };
  };

  // Upright photos start framed on the upper part, where faces usually are
  FP.newPhoto = (index, size, upright) => ({
    index, size: size ?? 50, cx: 0.5, cy: upright ? 0.33 : 0.5, zoom: 1, flip: false, bright: 100, contrast: 100, bw: false
  });
  FP.newQuote = index => ({ index, cut: [], dots: true });

  // The words left in a quote after cutting. Nothing is added except "..." if asked for.
  FP.quoteText = function (story, q) {
    const tokens = FP.words(story.quotes[q.index].text), cut = new Set(q.cut), out = [];
    const loosen = () => { out[out.length - 1] = out[out.length - 1].replace(/[,;:]$/, ''); };
    let gap = false;
    tokens.forEach((t, i) => {
      if (cut.has(i)) { gap = true; return; }
      if (gap && q.dots) { if (out.length) loosen(); out.push('...'); }
      gap = false;
      out.push(t);
    });
    if (gap && out.length) { loosen(); if (q.dots) out.push('...'); }
    return out.join(' ');
  };

  // ---- What still has to go on the page ----
  FP.has = {
    layout: () => true,
    headline: w => !!w.headline.text.trim(),
    photo1: w => !!w.photo1,
    caption1: w => !!w.caption1.trim(),
    quote1: w => !!w.quote1,
    opening: w => { const n = FP.words(w.opening).length; return n >= 40 && n <= 80; },
    photo2: w => !!w.photo2,
    quote2: w => !!w.quote2,
    sub: w => !!w.sub.trim(),
    facts: w => w.factBox.length > 0
  };

  // ---- Saving. One entry per page, in this browser only ----
  const KEY = 'frontpage/work/', OPEN = 'frontpage/open';
  FP.store = {
    save(work) {
      try {
        work.saved = Date.now();
        localStorage.setItem(KEY + work.id, JSON.stringify(work));
        return true;
      } catch (e) { return false; }
    },
    load(id) {
      try { return JSON.parse(localStorage.getItem(KEY + id)); } catch (e) { return null; }
    },
    list() {
      const out = [];
      try {
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k.startsWith(KEY)) { const w = this.load(k.slice(KEY.length)); if (w && w.id) out.push(w); }
        }
      } catch (e) { /* storage blocked */ }
      return out.sort((a, b) => b.saved - a.saved);
    },
    remove(id) { try { localStorage.removeItem(KEY + id); } catch (e) { /* nothing to do */ } },
    clear() { this.list().forEach(w => this.remove(w.id)); this.setOpen(null); },
    setOpen(id) { try { id ? localStorage.setItem(OPEN, id) : localStorage.removeItem(OPEN); } catch (e) { /* nothing to do */ } },
    open() { try { return localStorage.getItem(OPEN); } catch (e) { return null; } }
  };

  // A button that opens a short list. items() gives [label, action, extra class] each time it opens.
  FP.menu = function (label, items) {
    const list = FP.el('div.menu-list', { hidden: true });
    const btn = FP.el('button.btn', { type: 'button', 'aria-expanded': 'false', onclick: () => (list.hidden ? open() : close()) }, label);
    const node = FP.el('div.menu', {}, btn, list);
    const outside = e => { if (!node.contains(e.target)) close(); };
    function close() { list.hidden = true; btn.setAttribute('aria-expanded', 'false'); document.removeEventListener('pointerdown', outside, true); }
    function open() {
      list.replaceChildren(...items().filter(Boolean).map(([text, act, extra]) =>
        FP.el('button.menu-item' + (extra ? '.' + extra : ''), { type: 'button', onclick: () => { close(); btn.focus(); act(btn); } }, text)));
      list.hidden = false; btn.setAttribute('aria-expanded', 'true');
      document.addEventListener('pointerdown', outside, true);
      list.firstChild.focus();
    }
    node.addEventListener('keydown', e => {
      if (list.hidden) return;
      const all = [...list.children], i = all.indexOf(document.activeElement);
      if (e.key === 'Escape') { e.preventDefault(); close(); btn.focus(); }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); all[(i + (e.key === 'ArrowDown' ? 1 : all.length - 1)) % all.length].focus(); }
    });
    node.addEventListener('focusout', e => { if (e.relatedTarget && !node.contains(e.relatedTarget)) close(); });
    return node;
  };

  // A plain modal. Returns the <dialog>; Esc closes it.
  FP.dialog = function (className, label, ...kids) {
    const d = FP.el('dialog.' + className, { 'aria-label': label }, ...kids);
    d.addEventListener('close', () => d.remove());
    d.addEventListener('click', e => { if (e.target === d) d.close(); });
    document.body.append(d);
    d.showModal();
    return d;
  };
})(window.frontPage);
