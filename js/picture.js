// Saves a page as a PNG. The page is laid out by the browser off screen, then copied onto a canvas
// piece by piece from where the browser put it: boxes, borders, photos, then each word.
(function (FP) {
  'use strict';
  const el = FP.el, SCALE = 2;

  FP.drawPicture = async function (work) {
    const story = FP.stories[work.storyId], images = {};
    for (const s of ['photo1', 'photo2']) {
      const p = work[s] && story.photos[work[s].index];
      if (p && !p.missing) { const img = new Image(); img.src = p.url; await img.decode(); images[s] = img; }
    }
    const holder = el('div', { 'aria-hidden': 'true', style: `position:absolute;left:-5000px;top:0;width:${FP.PAGE_W}px;height:${FP.PAGE_H}px;color:#16181a` });
    document.body.append(holder);
    try {
      const { node } = FP.drawPage(holder, work), base = node.getBoundingClientRect();
      const canvas = el('canvas'); canvas.width = FP.PAGE_W * SCALE; canvas.height = FP.PAGE_H * SCALE;
      const ctx = canvas.getContext('2d');
      ctx.scale(SCALE, SCALE);
      ctx.imageSmoothingQuality = 'high';
      paint(node, { ctx, base, holder, work, story, images, baselines: {} });
      return canvas;
    } finally { holder.remove(); }
  };

  FP.savePng = async function (work, button) {
    button.disabled = true;
    try {
      const canvas = await FP.drawPicture(work);
      const blob = await new Promise((ok, no) => canvas.toBlob(b => b ? ok(b) : no(new Error('empty')), 'image/png'));
      FP.download(blob, FP.fileName(work) + '.png');
    } catch (e) {
      const local = location.protocol === 'file:';
      const d = FP.dialog('ask', 'Picture not saved', el('h2', {}, 'Picture not saved'),
        el('p', {}, local ? 'Browsers block this when Front Page is opened from a folder. It works once the site is on the web. Save project works either way.' : 'The browser could not make the picture. Save project still works.'),
        el('div.pair', {}, el('button.btn', { type: 'button', onclick: () => d.close() }, 'Close')));
    } finally { button.disabled = false; }
  };

  const snap = v => Math.round(v * SCALE) / SCALE;
  const clear = c => c === 'transparent' || /,\s*0\)$/.test(c) || /\/\s*0\)$/.test(c);

  function paint(node, job) {
    const { ctx, base } = job, cs = getComputedStyle(node), r = node.getBoundingClientRect();
    if (cs.display === 'none') return;
    const x = snap(r.left - base.left), y = snap(r.top - base.top), w = snap(r.right - base.left) - x, h = snap(r.bottom - base.top) - y;
    const side = s => ({ w: parseFloat(cs[`border${s}Width`]) || 0, style: cs[`border${s}Style`], color: cs[`border${s}Color`] });
    const b = { t: side('Top'), r: side('Right'), b: side('Bottom'), l: side('Left') };

    if (cs.borderTopLeftRadius === '50%') ring(ctx, x, y, w, b);
    else {
      if (!clear(cs.backgroundColor)) { ctx.fillStyle = cs.backgroundColor; ctx.fillRect(x, y, w, h); }
      if (Object.values(b).every(s => s.style === 'double' && s.w >= 3)) {   // two frames, one inside the other
        const t = Math.round(b.t.w / 3), gap = b.t.w - t;
        ctx.strokeStyle = b.t.color; ctx.lineWidth = t;
        for (const o of [t / 2, gap + t / 2]) ctx.strokeRect(x + o, y + o, w - 2 * o, h - 2 * o);
      } else {
        line(ctx, b.t, x, y, w, 'h', 1); line(ctx, b.b, x, y + h, w, 'h', -1);
        line(ctx, b.l, x, y, h, 'v', 1); line(ctx, b.r, x + w, y, h, 'v', -1);
      }
    }
    const clip = cs.overflowX !== 'visible';
    if (clip) { ctx.save(); ctx.beginPath(); ctx.rect(x + b.l.w, y + b.t.w, w - b.l.w - b.r.w, h - b.t.w - b.b.w); ctx.clip(); }
    const img = node.matches('.np-photo') && job.images[node.dataset.part];
    if (img) photo(job, node.dataset.part, img, x + b.l.w, y + b.t.w, node.clientWidth, node.clientHeight);
    else for (const kid of node.childNodes) kid.nodeType === 3 ? words(kid, node, cs, job) : kid.nodeType === 1 && paint(kid, job);
    if (clip) ctx.restore();
  }

  // One side of a box. dir is which way is inwards.
  function line(ctx, s, x, y, len, way, dir) {
    if (!s.w || s.style === 'none' || clear(s.color)) return;
    const bar = (off, thick) => {
      const o = dir > 0 ? off : -off - thick;
      way === 'h' ? ctx.fillRect(x, y + o, len, thick) : ctx.fillRect(x + o, y, thick, len);
    };
    ctx.fillStyle = s.color;
    if (s.style === 'double' && s.w >= 3) { const t = Math.round(s.w / 3); bar(0, t); bar(s.w - t, t); }
    else if (s.style === 'dashed') {
      const dash = s.w * 2, n = Math.max(1, Math.round((len - dash) / (s.w * 3))), step = (len - dash) / n, o = dir > 0 ? 0 : -s.w;   // both ends inked
      for (let i = 0; i <= n; i++) way === 'h' ? ctx.fillRect(x + i * step, y + o, dash, s.w) : ctx.fillRect(x + o, y + i * step, s.w, dash);
    } else bar(0, s.w);
  }

  function ring(ctx, x, y, size, b) {
    const t = b.t.w, c = size / 2;
    [[b.r, -1], [b.b, 1], [b.l, 3], [b.t, 5]].forEach(([s, q]) => {
      ctx.beginPath(); ctx.arc(x + c, y + c, c - t / 2, q * Math.PI / 4 - 0.01, (q + 2) * Math.PI / 4 + 0.01);
      ctx.strokeStyle = s.color; ctx.lineWidth = t; ctx.stroke();
    });
  }

  // The crop, flip and tones are done on the pixels, because Safari cannot filter while drawing
  function photo({ ctx, work, story }, slot, img, x, y, w, h) {
    const s = work[slot], p = story.photos[s.index], r = FP.cropRect(p, s, w / h);
    const c = el('canvas'); c.width = Math.round(w * SCALE); c.height = Math.round(h * SCALE);
    const k = c.getContext('2d');
    k.imageSmoothingQuality = 'high';
    if (s.flip) { k.translate(c.width, 0); k.scale(-1, 1); }
    k.drawImage(img, r.x, r.y, r.w, r.h, 0, 0, c.width, c.height);
    if (s.bw || s.bright !== 100 || s.contrast !== 100) {
      const data = k.getImageData(0, 0, c.width, c.height), d = data.data, br = s.bright / 100, co = s.contrast / 100;
      const tone = new Uint8ClampedArray(256).map((_, v) => (Math.min(255, v * br) - 127.5) * co + 127.5);
      for (let i = 0; i < d.length; i += 4) {
        if (s.bw) d[i] = d[i + 1] = d[i + 2] = d[i] * 0.2126 + d[i + 1] * 0.7152 + d[i + 2] * 0.0722;
        d[i] = tone[d[i]]; d[i + 1] = tone[d[i + 1]]; d[i + 2] = tone[d[i + 2]];
      }
      k.putImageData(data, 0, 0);
    }
    ctx.drawImage(c, x, y, w, h);
  }

  // How far the baseline sits below the top of a piece of text, for one font
  function baseline(font, holder, known) {
    if (known[font] === undefined) {
      const mark = el('span', { style: 'display:inline-block;width:0;height:0' }), test = el('div', { style: 'position:absolute;white-space:nowrap' }, 'x', mark);
      test.style.font = font; test.style.lineHeight = 'normal';
      holder.append(test);
      const range = document.createRange(); range.selectNodeContents(test.firstChild);
      known[font] = mark.getBoundingClientRect().bottom - range.getBoundingClientRect().top;
      test.remove();
    }
    return known[font];
  }

  function words(text, parent, cs, { ctx, base, holder, baselines }) {
    const font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`, size = parseFloat(cs.fontSize);
    const drop = baseline(font, holder, baselines), spaced = parseFloat(cs.letterSpacing) || 0, range = document.createRange();
    const shown = t => cs.textTransform === 'uppercase' ? t.toUpperCase() : cs.textTransform === 'lowercase' ? t.toLowerCase() : t;
    const put = (from, to) => {
      range.setStart(text, from); range.setEnd(text, to);
      const rects = [...range.getClientRects()].filter(r => r.width > 0);
      if (!rects.length) return;
      if (rects.length > 1 && to - from > 1) { letters(from, to); return; }   // a word broken over two lines
      ctx.fillText(shown(text.data.slice(from, to)), rects[0].left - base.left, rects[0].top - base.top + drop);
    };
    const letters = (from, to) => { let i = from; for (const ch of text.data.slice(from, to)) { put(i, i + ch.length); i += ch.length; } };
    ctx.font = font; ctx.fillStyle = cs.color; ctx.textBaseline = 'alphabetic';
    for (const m of text.data.matchAll(/\S+/g)) (spaced ? letters : put)(m.index, m.index + m[0].length);

    if (parent.closest('.np') && cs.textDecorationLine.includes('underline')) {
      range.selectNodeContents(text);
      const off = parseFloat(cs.textUnderlineOffset), rows = {};
      for (const r of range.getClientRects()) { const k = Math.round(r.top); rows[k] = rows[k] ? { left: Math.min(rows[k].left, r.left), right: Math.max(rows[k].right, r.right), top: r.top } : r; }
      for (const r of Object.values(rows)) ctx.fillRect(r.left - base.left, r.top - base.top + drop + (isNaN(off) ? size * 0.1 : off), r.right - r.left, Math.max(1, size / 16));
    }
  }
})(window.frontPage);
