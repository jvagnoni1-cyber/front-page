// The editing forms on the docket, one per part of the page.
// Each returns { node, refresh? }. `ctx` gives them the work, the story and a change() to call after an edit.
(function (FP) {
  'use strict';
  const el = FP.el;
  const E = FP.editors = {};

  const button = (label, onclick, props) => el('button.btn', { type: 'button', onclick, ...props }, label);
  const toggle = (label, get, set) => {
    const b = button(label, () => { set(!get()); b.setAttribute('aria-pressed', get()); }, { 'aria-pressed': String(get()) });
    return b;
  };
  const slider = (label, min, max, get, set, step = 1) => {
    const input = el('input', { type: 'range', min, max, step, value: get() });
    input.value = get();
    input.addEventListener('input', () => set(Number(input.value)));
    const node = el('label.slider', {}, el('span', {}, label), input);
    node.sync = () => { input.value = get(); };
    return node;
  };
  const radios = (legend, name, options, get, set, className) =>
    el('fieldset.' + className, {}, el('legend', {}, legend), el('div', {}, options.map(([v, label, spec]) => {
      const input = el('input', { type: 'radio', name, value: v, checked: get() === v, onchange: () => set(v) });
      return el('label', { title: label }, input, el(spec || 'span', {}, className === 'inks' ? 'Aa' : label), className === 'inks' && el('span.sr-only', {}, label));
    })));
  const area = (label, rows, get, set, extra) => {
    const t = el('textarea', { rows, spellcheck: 'true', oninput: () => set(t.value), ...extra });
    t.value = get();
    return el('label.field', {}, el('span', {}, label), t);
  };

  E.layout = ({ work, change }) => {
    const draw = { // small wireframes: photo grey, headline black, text lines
      poster: '<rect x="3" y="3" width="54" height="8"/><rect class="p" x="3" y="13" width="54" height="46"/><rect x="7" y="47" width="46" height="8"/><path d="M3 64h25M3 68h25M3 72h25M32 64h25M32 68h25M32 72h25"/>',
      story: '<rect x="3" y="3" width="54" height="8"/><rect x="3" y="15" width="54" height="7"/><rect class="p" x="3" y="25" width="33" height="38"/><path d="M40 27h17M40 31h17M40 35h17M40 39h17M40 43h17M40 47h17M40 51h17M40 55h17M3 68h33M3 72h33M40 68h17"/>',
      busy: '<rect x="3" y="3" width="54" height="8"/><rect x="3" y="14" width="35" height="16"/><rect class="p" x="3" y="33" width="35" height="26"/><path d="M3 64h16M3 68h16M3 72h16M22 64h16M22 68h16M22 72h16"/><rect class="p" x="41" y="14" width="16" height="14"/><rect x="41" y="31" width="16" height="16"/><rect class="q" x="41" y="50" width="16" height="23"/>'
    };
    const node = radios('Layout', 'layout', [['poster', 'One huge photo'], ['story', 'Photo and text'], ['busy', 'Busy']],
      () => work.layout, v => { work.layout = v; change(); }, 'layouts');
    node.querySelectorAll('label').forEach((l, i) => {
      const pic = el('i', { 'aria-hidden': 'true' });
      pic.innerHTML = `<svg viewBox="0 0 60 78">${draw[['poster', 'story', 'busy'][i]]}</svg>`;
      l.insertBefore(pic, l.lastElementChild);
    });
    return { node };
  };

  E.headline = ({ work, change }) => {
    const h = work.headline, look = () => FP.headlineLook(work);
    const inks = work.layout === 'poster' ? FP.INKS : FP.INKS.filter(i => i[0] !== 'white');
    const field = area('Write one, or change one from the pile', 3, () => h.text, v => {
      h.text = v;
      if (!v.trim()) h.from = null;
      change();
    });
    return {
      node: el('div', {}, field,
        slider('Size', 0, 100, () => h.size, v => { h.size = v; change(); }),
        radios('Typeface', 'face', FP.FACES.map(([v, l]) => [v, l, 'span.face-' + v]), () => look().face, v => { h.face = v; change(); }, 'faces'),
        radios('Colour', 'ink', inks.map(([v, l]) => [v, l, 'span.swatch.ink-' + v]), () => look().ink, v => { h.ink = v; change(); }, 'inks'),
        work.layout === 'poster' && radios('Position', 'place', [['top', 'Top'], ['bottom', 'Bottom']], () => h.place, v => { h.place = v; change(); }, 'choice')),
      refresh() { const t = field.querySelector('textarea'); if (t.value !== h.text) t.value = h.text; }
    };
  };

  E.sub = ({ work, change }) => ({ node: area('Subheading', 3, () => work.sub, v => { work.sub = v; change(); }) });

  E.caption1 = ({ work, change }) => ({ node: area('Caption for the main photo', 3, () => work.caption1, v => { work.caption1 = v; change(); }) });

  E.opening = ({ work, change }) => {
    const count = el('p.count', { id: 'count' });
    const sync = () => {
      const n = FP.words(work.opening).length;
      count.textContent = `${n} ${n === 1 ? 'word' : 'words'}. ` + (n < 40 ? `${40 - n} to go.` : n > 80 ? `${n - 80} over.` : '40 to 80 needed.');
      count.classList.toggle('is-short', n < 40 || n > 80);
    };
    sync();
    return {
      node: el('div', {}, area('Opening paragraph, 40 to 80 words', 10, () => work.opening, v => { work.opening = v; sync(); change(); }, { 'aria-describedby': 'count' }), count,
        el('p.note', {}, 'Used a fact here? Mark it \u201cIn my text\u201d in the pile.'))
    };
  };

  E.facts = ({ work, story, change, pick }) => {
    const list = el('ol.fact-list');
    const draw = focus => {
      list.replaceChildren(...work.factBox.map((f, i) => {
        const move = by => () => {
          const b = work.factBox; b.splice(i + by, 0, b.splice(i, 1)[0]);
          change(); draw([i + by, by < 0 ? 'up' : 'down']);
        };
        return el('li', {}, el('span', {}, story.facts[f]), el('div.pair', {},
          button('Up', move(-1), { 'data-k': 'up', disabled: i === 0, 'aria-label': `Move fact ${i + 1} up` }),
          button('Down', move(1), { 'data-k': 'down', disabled: i === work.factBox.length - 1, 'aria-label': `Move fact ${i + 1} down` }),
          button('Take out', () => { pick('f' + f, 'facts'); }, { 'aria-label': `Take out fact ${i + 1}` })));
      }));
      if (!work.factBox.length) list.replaceChildren(el('li.none', {}, 'Empty. Add facts from the pile. Up to 5.'));
      if (focus) {
        const row = list.children[focus[0]];
        (row.querySelector(`[data-k=${focus[1]}]:not(:disabled)`) || row.querySelector('button:not(:disabled)')).focus();
      }
    };
    draw();
    return { node: list, refresh: () => { if (list.querySelectorAll('li:not(.none)').length !== work.factBox.length) draw(); } };
  };

  // ---- Photos ----
  const photoEditor = slot => ({ work, story, change, clear, frameShape }) => {
    const s = work[slot];
    if (!s) return { node: el('p.note', {}, 'Empty. Pick a photo from the pile.') };
    const p = story.photos[s.index];
    const n = slot === 'photo1' ? 1 : 2;
    const caption = n === 2 && area('Caption', 2, () => work.caption2, v => { work.caption2 = v; change(); });

    const W = 298, H = Math.min(260, W * p.h / p.w), scale = Math.min(W / p.w, H / p.h), w = p.w * scale, h = p.h * scale;
    const img = el('img', { src: p.url, alt: '', draggable: false });
    const box = el('div.crop-box', { tabindex: 0, role: 'group', 'aria-label': 'Crop. Arrow keys move it, plus and minus change how tight it is.' },
      ['nw', 'ne', 'sw', 'se'].map(c => el('i.' + c)));
    const stage = el('div.crop', { style: `width:${w}px;height:${h}px` }, img, box);

    const MAX = 6;
    const zoom = slider('Crop', 1, MAX, () => s.zoom, v => { s.zoom = v; change(); }, 0.05);
    const sliders = [zoom,
      slider('Size on page', 0, 100, () => s.size, v => { s.size = v; change(); }),
      slider('Brightness', 40, 200, () => s.bright, v => { s.bright = v; change(); }),
      slider('Contrast', 30, 220, () => s.contrast, v => { s.contrast = v; change(); })];

    const rect = () => FP.cropRect(p, s, frameShape(slot));
    const refresh = () => {
      const r = rect(), x = s.flip ? p.w - r.x - r.w : r.x;
      box.style.cssText = `left:${x * scale}px;top:${r.y * scale}px;width:${r.w * scale}px;height:${r.h * scale}px`;
      img.style.filter = FP.photoFilter(s);
      img.style.transform = s.flip ? 'scaleX(-1)' : '';
      sliders.forEach(x => x.sync());
    };
    // Move by photo pixels as seen on screen; keeps the stored centre inside the photo
    const move = (dx, dy, from = rect()) => {
      const r = from;
      s.cx = FP.clamp(r.x + r.w / 2 + (s.flip ? -dx : dx), r.w / 2, p.w - r.w / 2) / p.w;
      s.cy = FP.clamp(r.y + r.h / 2 + dy, r.h / 2, p.h - r.h / 2) / p.h;
      change();
    };
    box.addEventListener('keydown', e => {
      const step = (e.shiftKey ? 0.1 : 0.02) * p.w;
      const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
      if (d) { e.preventDefault(); move(...d); }
      if (e.key === '+' || e.key === '=' || e.key === '-') {
        e.preventDefault(); s.zoom = FP.clamp(s.zoom * (e.key === '-' ? 1 / 1.1 : 1.1), 1, MAX); change();
      }
    });
    box.addEventListener('pointerdown', e => {
      e.preventDefault(); box.focus();
      box.setPointerCapture(e.pointerId);
      const from = rect(), x0 = e.clientX, y0 = e.clientY, corner = e.target !== box;
      const b = stage.getBoundingClientRect(), left = s.flip ? p.w - from.x - from.w : from.x;
      const mx = b.left + (left + from.w / 2) * scale, my = b.top + (from.y + from.h / 2) * scale, d0 = Math.hypot(x0 - mx, y0 - my), z0 = s.zoom;
      const onMove = ev => {
        if (corner) {
          s.cx = (from.x + from.w / 2) / p.w; s.cy = (from.y + from.h / 2) / p.h;
          s.zoom = FP.clamp(z0 * d0 / Math.max(4, Math.hypot(ev.clientX - mx, ev.clientY - my)), 1, MAX); change();
        } else move((ev.clientX - x0) / scale, (ev.clientY - y0) / scale, from);
      };
      const stop = () => { box.removeEventListener('pointermove', onMove); box.removeEventListener('pointerup', stop); box.removeEventListener('pointercancel', stop); };
      box.addEventListener('pointermove', onMove); box.addEventListener('pointerup', stop); box.addEventListener('pointercancel', stop);
    });

    const flip = toggle('Flip', () => s.flip, v => { s.flip = v; change(); });
    const bw = toggle('Black and white', () => s.bw, v => { s.bw = v; change(); });
    refresh();
    return {
      node: el('div', {}, p.missing ? el('p.note', {}, `Missing: ${p.file}`) : stage, sliders,
        el('div.pair', {}, flip, bw),
        el('div.pair', {},
          button('Undo changes', () => {
            Object.assign(s, FP.newPhoto(s.index, s.size, p.h > p.w)); flip.setAttribute('aria-pressed', 'false'); bw.setAttribute('aria-pressed', 'false'); change();
          }),
          button('Take off page', () => clear(slot))),
        caption),
      refresh
    };
  };
  E.photo1 = photoEditor('photo1');
  E.photo2 = photoEditor('photo2');

  // ---- Quotes: every word is a switch. Words can be cut and put back, nothing else ----
  const quoteEditor = slot => ({ work, story, change, clear }) => {
    const q = work[slot];
    if (!q) return { node: el('p.note', {}, 'Empty. Pick a quote from the pile.') };
    const src = story.quotes[q.index], tokens = FP.words(src.text);
    const isCut = i => q.cut.includes(i);
    const setCut = (i, on) => {
      if (on === isCut(i)) return;
      if (on && q.cut.length === tokens.length - 1) return;   // at least one word stays
      q.cut = on ? [...q.cut, i].sort((a, b) => a - b) : q.cut.filter(n => n !== i);
      sync(); change();
    };
    const words = tokens.map((t, i) => el('button.word', { type: 'button', tabindex: i ? -1 : 0, 'data-i': i }, t));
    const wrap = el('div.words', { role: 'group', 'aria-label': 'Words in the quote. Arrow keys move, space cuts or puts back.' }, words.flatMap(w => [w, ' ']));
    const sync = () => words.forEach((w, i) => { w.setAttribute('aria-pressed', isCut(i)); w.setAttribute('aria-label', tokens[i] + (isCut(i) ? ', cut' : '')); });
    const focus = i => { words.forEach((w, n) => { w.tabIndex = n === i ? 0 : -1; }); words[i].focus(); };
    wrap.addEventListener('keydown', e => {
      const i = Number(e.target.dataset.i);
      const to = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: words.length - 1 }[e.key];
      if (to !== undefined) {
        e.preventDefault();
        const n = FP.clamp(to, 0, words.length - 1);
        if (e.shiftKey) setCut(n, isCut(i));   // shift + arrow carries the cut along
        focus(n);
      } else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); setCut(i, !isCut(i)); }
    });
    let painting = null;
    wrap.addEventListener('pointerdown', e => {
      const w = e.target.closest('.word');
      if (!w) return;
      e.preventDefault();
      const i = Number(w.dataset.i); painting = !isCut(i); setCut(i, painting); focus(i);
      window.addEventListener('pointerup', () => { painting = null; }, { once: true });
    });
    wrap.addEventListener('pointerover', e => {
      const w = e.target.closest('.word');
      if (w && painting !== null && e.buttons) setCut(Number(w.dataset.i), painting);
    });
    // Screen readers send a click with no pointer or key event
    wrap.addEventListener('click', e => { if (e.detail === 0 && e.target.matches('.word')) setCut(Number(e.target.dataset.i), !isCut(Number(e.target.dataset.i))); });
    sync();
    const dots = el('input', { type: 'checkbox', checked: q.dots, onchange: () => { q.dots = dots.checked; change(); } });
    return {
      node: el('div', {}, el('p.who', {}, el('b', {}, src.name), src.role ? ', ' + src.role : ''),
        el('p.note', {}, 'Click or drag across words to cut them. Again to put them back.'), wrap,
        el('label.check', {}, dots, ' Show cuts with \u201c...\u201d'),
        el('div.pair', {}, button('Put it all back', () => { q.cut = []; sync(); change(); }), button('Take off page', () => clear(slot))))
    };
  };
  E.quote1 = quoteEditor('quote1');
  E.quote2 = quoteEditor('quote2');
})(window.frontPage);
