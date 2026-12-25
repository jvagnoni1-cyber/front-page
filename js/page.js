// Draws the newspaper page. The page is always 1000 x 1340 and is scaled to fit wherever it is shown.
(function (FP) {
  'use strict';
  const el = FP.el;
  FP.PAGE_W = 1000; FP.PAGE_H = 1340;

  FP.FACES = [
    ['block', 'Block'], ['narrow', 'Narrow'], ['heavy', 'Heavy'],
    ['news', 'News serif'], ['plain', 'Plain'], ['typed', 'Typed']
  ];
  FP.INKS = [
    ['black', 'Black'], ['red', 'Red'], ['blue', 'Blue'], ['white-on-black', 'White on black'],
    ['white-on-red', 'White on red'], ['yellow-on-black', 'Yellow on black'], ['black-on-yellow', 'Black on yellow'],
    ['white', 'White, no box']
  ];
  const LABELS = {
    headline: 'Headline', sub: 'Subheading', photo1: 'Main photo', caption1: 'Caption', quote1: 'Quote',
    opening: 'Opening paragraph', photo2: 'Second photo', quote2: 'Second quote', facts: 'Fact box'
  };

  // Which part of the original photo shows, in photo pixels, for a frame of a given shape.
  FP.cropRect = function (photo, state, aspect) {
    const w = Math.min(photo.w, photo.h * aspect) / state.zoom, h = w / aspect;
    return {
      x: FP.clamp(state.cx * photo.w - w / 2, 0, photo.w - w),
      y: FP.clamp(state.cy * photo.h - h / 2, 0, photo.h - h), w, h
    };
  };
  FP.photoFilter = s => `grayscale(${s.bw ? 1 : 0}) brightness(${s.bright / 100}) contrast(${s.contrast / 100})`;

  // The look a headline ends up with once outlet defaults are applied.
  FP.headlineLook = function (work) {
    const d = FP.outlet(work.outletId).defaults, h = work.headline, poster = work.layout === 'poster';
    let ink = h.ink || (poster ? d.inkPoster : d.ink);
    if (ink === 'white' && !poster) ink = 'white-on-black';   // plain white only works over a photo
    return { face: h.face || d.face, ink };
  };

  // Builds the page into `holder`. live = clickable, with guides for empty parts.
  // Returns { overset, node }.
  FP.drawPage = function (holder, work, { live = false, selected = null } = {}) {
    const story = FP.stories[work.storyId], outlet = FP.outlet(work.outletId), L = work.layout;

    // Marks a node as one part of the page
    const part = (id, node) => {
      node.dataset.part = id;
      if (live) {
        node.classList.add('np-live');
        node.setAttribute('role', 'button');
        node.tabIndex = 0;
        node.setAttribute('aria-label', 'Edit ' + LABELS[id].toLowerCase());
        if (selected === id) node.classList.add('is-selected');
      }
      return node;
    };
    const empty = id => live ? part(id, el('div.np-empty.np-empty-' + id, {}, el('span', {}, LABELS[id]))) : null;
    const text = (id, spec, value) => value.trim() ? part(id, el(spec, {}, FP.smart(value.trim()))) : null;

    const headline = () => {
      if (!work.headline.text.trim()) return empty('headline');
      const look = FP.headlineLook(work);
      return part('headline', el(`h1.np-headline.face-${look.face}.ink-${look.ink}`, {}, FP.smart(work.headline.text.trim())));
    };
    const photo = id => {
      const s = work[id];
      if (!s) return id === 'photo1' ? empty(id) : null;
      const p = story.photos[s.index];
      if (!p) return empty(id);
      const inner = p.missing
        ? el('div.np-missing', {}, `Missing: ${p.file}`)
        : el('div.np-photo-in', { style: s.flip ? 'transform:scaleX(-1)' : '' },
            el('img', { src: p.url, alt: live ? '' : p.needed, draggable: false, style: `filter:${FP.photoFilter(s)}` }));
      return part(id, el('div.np-photo', {}, inner));
    };
    const caption = n => work['caption' + n].trim()
      ? (n === 1 ? part('caption1', el('p.np-caption', {}, FP.smart(work.caption1.trim()))) : el('p.np-caption', {}, FP.smart(work.caption2.trim())))
      : (n === 1 ? empty('caption1') : null);
    const quote = id => {
      const q = work[id];
      if (!q) return id === 'quote1' ? empty(id) : null;
      const src = story.quotes[q.index];
      return part(id, el('figure.np-quote', {},
        el('blockquote', {}, '\u201c' + FP.quoteText(story, q) + '\u201d'),
        el('figcaption', {}, el('b', {}, src.name), src.role ? ', ' + src.role : '')));
    };
    const opening = () => {
      if (!work.opening.trim()) return empty('opening');
      const paras = work.opening.trim().split(/\n+/).filter(p => p.trim());
      return part('opening', el('div.np-opening', {},
        el('p.np-byline', {}, outlet.byline), paras.map((p, i) => para(FP.smart(p), i === 0 && outlet.dropCap)), el('p.np-more', {}, outlet.more)));
    };
    const para = (t, cap) => {
      const first = cap && t.match(/^[\u201c\u2018"'(]*\S/u)[0];
      return first ? el('p', {}, el('span.np-cap', {}, first), t.slice(first.length)) : el('p', {}, t);
    };
    const facts = () => work.factBox.length
      ? part('facts', el('div.np-facts', {}, el('h2', {}, outlet.factTitle), el('ul', {}, work.factBox.map(i => el('li', {}, story.facts[i])))))
      : null;
    const second = () => {
      const p = photo('photo2');
      return p && el('div.np-second', {}, p, caption(2));
    };

    const mast = el('header.np-mast', {}, el('div.np-mast-name'), el('div.np-dateline', {}, el('span', {}, story.date), el('span', {}, outlet.issue)));
    mast.firstChild.innerHTML = outlet.masthead;
    const strip = el('div.np-strip', {}, outlet.strip.map(s => el('span', {}, s)));

    const body = el('div.np-body');
    if (L === 'poster') {
      const over = el('div.np-over.at-' + work.headline.place, {}, headline(), text('sub', 'p.np-sub', work.sub));
      const hero = el('div.np-hero', {}, photo('photo1'), over);
      const c3 = [second(), facts()].filter(Boolean);
      body.append(...[hero, caption(1), el('div.np-band', {},
        el('div.np-c1', {}, opening()), el('div.np-c2', {}, quote('quote1'), quote('quote2')),
        c3.length ? el('div.np-c3', {}, c3) : null)].filter(Boolean));
      body.dataset.fit = '';
    } else if (L === 'story') {
      const left = el('div.np-left', {}, photo('photo1'), caption(1), second());
      const right = el('div.np-right', { 'data-fit': '', 'data-filler': '' }, opening(), quote('quote1'), quote('quote2'));
      body.append(...[headline(), text('sub', 'p.np-sub', work.sub), el('div.np-row', {}, left, right), facts()].filter(Boolean));
      body.dataset.fit = '';
    } else {
      const main = el('div.np-main', { 'data-fit': '' }, headline(), text('sub', 'p.np-sub', work.sub), photo('photo1'), caption(1), opening());
      const side = el('div.np-side', { 'data-fit': '', 'data-filler': '' }, second(), quote('quote1'), facts(), quote('quote2'));
      body.append(el('div.np-row', {}, main, side));
    }

    const art = el(`article.np.o-${outlet.id}.l-${L}`, { 'aria-label': `${outlet.name} front page` }, L === 'busy' ? strip : null, mast, body);
    if (work.photo2) art.classList.add('has-photo2');
    holder.replaceChildren(art);
    const overset = fit(art, work, story, outlet);
    return { overset, node: art };
  };

  // Largest value in [lo, hi] that passes, or lo.
  function largest(lo, hi, steps, ok) {
    if (ok(hi)) return hi;
    for (let i = 0; i < steps; i++) { const mid = (lo + hi) / 2; ok(mid) ? lo = mid : hi = mid; }
    ok(lo);
    return lo;
  }

  // Makes everything fill the page: headline first, then the text shrinks or grows around the photo.
  function fit(art, work, story, outlet) {
    const L = work.layout, body = art.querySelector('.np-body'), bodyH = body.clientHeight;

    // Headline: the size slider runs from small to "as big as will fit"
    const h = art.querySelector('.np-headline');
    if (h) {
      const maxH = bodyH * { poster: 0.5, story: 0.36, busy: 0.48 }[L];
      const fits = px => { h.style.fontSize = px + 'px'; return wordsWidth(h) <= h.clientWidth + 1 && h.offsetHeight <= maxH; };
      const min = 34;
      if (!fits(min)) h.style.overflowWrap = 'anywhere';
      const max = largest(min, 340, 9, fits);
      h.style.fontSize = (min + (max - min) * work.headline.size / 100).toFixed(1) + 'px';
    }

    const setHeadline = () => {
      if (L !== 'poster') return;
      if (h) hug(h);
      art.querySelector('.np-hero').style.minHeight = Math.max(260, art.querySelector('.np-over').offsetHeight + 60) + 'px';
    };
    setHeadline();

    // Photo sizes
    const t = (work.photo1 ? work.photo1.size : 50) / 100, t2 = (work.photo2 ? work.photo2.size : 50) / 100;
    if (L === 'poster') {
      art.querySelector('.np-hero').style.flexBasis = bodyH * (0.45 + 0.35 * t) + 'px';
      const c3 = art.querySelector('.np-c3');
      if (c3 && work.photo2) c3.style.flexBasis = 20 + 24 * t2 + '%';
    } else if (L === 'story') {
      art.querySelector('.np-left').style.flexBasis = 42 + 30 * t + '%';
      const p2 = art.querySelector('.np-second .np-photo');
      if (p2) { p2.style.height = 130 + 230 * t2 + 'px'; p2.style.flexBasis = 45 + 30 * t2 + '%'; }
    } else {
      const main = art.querySelector('.np-main'), p1 = main.querySelector('.np-photo, .np-empty-photo1');
      if (p1) p1.style.flexBasis = main.clientHeight * (0.2 + 0.42 * t) + 'px';
      const p2 = art.querySelector('.np-second .np-photo');
      if (p2) p2.style.height = 120 + 260 * t2 + 'px';
    }

    // Text
    const over = box => box.scrollHeight > box.clientHeight + 1;
    const fitBox = (box, max) => {                 // returns false if the words do not fit even when small
      const set = f => { box.style.setProperty('--fit', f.toFixed(3)); return !over(box); };
      art.classList.add('is-measuring');           // photos hold their size while text is measured
      const ok = set(0.78);
      if (ok) largest(0.78, max, 7, set);
      art.classList.remove('is-measuring');        // photos may now give way
      return ok || !over(box);
    };
    const inner = [...body.querySelectorAll('[data-fit]')], outer = 'fit' in body.dataset;
    const fitAll = max => [outer ? fitBox(body, max) : true, ...inner.map(box => fitBox(box, 1.45))].every(Boolean);
    const attempt = () => {
      let ok = fitAll(1.45);
      if (ok || L !== 'story') return ok;
      // The column beside the photo is full: shrink the fact box, then narrow the photo
      const left = art.querySelector('.np-left'), start = left.style.flexBasis;
      for (const max of [1.1, 0.79]) if (!ok) ok = fitAll(max);
      for (let w = parseFloat(start) - 4; !ok && w >= 38; w -= 4) { left.style.flexBasis = w + '%'; ok = fitAll(0.79); }
      if (!ok) left.style.flexBasis = start;
      return ok;
    };
    let ok = attempt();
    if (!ok && h) {
      // Last resort: the headline gives a little
      const full = parseFloat(h.style.fontSize);
      for (const k of [0.92, 0.84, 0.76, 0.68]) if (!ok) { h.style.fontSize = (full * k).toFixed(1) + 'px'; setHeadline(); ok = attempt(); }
    }
    inner.forEach(box => { if ('filler' in box.dataset) fill(box, outlet, over); });
    const overset = !ok;

    // Photos last, once their frames have settled
    art.querySelectorAll('.np-photo').forEach(frame => {
      const img = frame.querySelector('img'), s = work[frame.dataset.part];
      if (!img || !frame.clientWidth || !frame.clientHeight) return;
      const p = story.photos[s.index], fw = frame.clientWidth, r = FP.cropRect(p, s, fw / frame.clientHeight), k = fw / r.w;
      img.style.width = p.w * k + 'px'; img.style.height = p.h * k + 'px';
      img.style.left = -r.x * k + 'px'; img.style.top = -r.y * k + 'px';
    });
    return overset;
  }

  // Width of a headline's longest line, with its padding
  function wordsWidth(h) {
    const range = document.createRange(), cs = getComputedStyle(h);
    range.selectNodeContents(h);
    const lines = [...range.getClientRects()], k = h.getBoundingClientRect().width / h.offsetWidth || 1;
    if (!lines.length) return 0;
    return (Math.max(...lines.map(r => r.right)) - Math.min(...lines.map(r => r.left))) / k + parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
  }

  // Over a photo, a headline's box is only as wide as its words
  function hug(h) {
    h.style.width = '';
    const w = wordsWidth(h);
    if (w) h.style.width = Math.ceil(w + 2) + 'px';
  }

  // Short columns get an "Inside" list at the foot, the way a real page would.
  function fill(box, outlet, over) {
    const last = box.lastElementChild;
    const slack = box.clientHeight - (last ? last.offsetTop + last.offsetHeight : 0);
    if (last) last.style.flexGrow = 1;            // otherwise the last item stretches to the foot
    if (slack < 150) return;
    if (last) last.style.flexGrow = '';
    const list = el('ul', {}, outlet.inside.map(s => el('li', {}, s)));
    const block = el('div.np-inside', {}, el('h2', {}, 'Inside'), list);
    box.append(block);
    while (over(box) && list.children.length > 1) list.lastChild.remove();
    if (over(box)) { block.remove(); if (last) last.style.flexGrow = 1; }
  }

  // Scales a drawn page to a width in screen pixels.
  FP.scalePage = function (holder, width) {
    const k = width / FP.PAGE_W;
    holder.style.width = width + 'px';
    holder.style.height = FP.PAGE_H * k + 'px';
    holder.firstElementChild.style.transform = `scale(${k})`;
  };
})(window.frontPage);
