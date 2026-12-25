// How a single photo, fact, quote or headline looks as a loose item. Used on the desk and by Left on the floor.
(function (FP) {
  'use strict';
  const el = FP.el;
  const LIST = { p: 'photos', f: 'facts', q: 'quotes', h: 'headlines' };

  // 'p3' -> { kind: 'p', index: 3, data: the photo }
  FP.item = function (story, id) {
    const kind = id[0], index = Number(id.slice(1));
    return { kind, index, data: story[LIST[kind]][index] };
  };

  // marks: crop outlines on a photo, in photo pixels. cut: word numbers to strike out in a quote.
  FP.card = function (story, id, { tag = 'article', onPhoto, marks = [], cut = [], foot = null, props = {}, wide = 178 } = {}) {
    const { kind, index, data } = FP.item(story, id);
    let body, h;
    if (kind === 'p') {
      const pc = (n, of) => (n / of * 100).toFixed(2) + '%';
      body = el(onPhoto ? 'button.print' : 'div.print', onPhoto && { type: 'button', 'aria-label': `Look closer: photo ${index + 1}, ${data.needed}`, onclick: onPhoto },
        data.missing ? el('span.gone', {}, `Missing: ${data.file}`) : el('img', { src: data.url, alt: '', draggable: false, width: data.w, height: data.h }),
        marks.map(r => el('i.crop-mark', { style: `left:${pc(r.x, data.w)};top:${pc(r.y, data.h)};width:${pc(r.w, data.w)};height:${pc(r.h, data.h)}` })));
      h = wide * data.h / data.w + 60;
    } else if (kind === 'q') {
      const words = FP.words(data.text).flatMap((w, i) => [cut.includes(i) ? el('del', {}, w) : w, ' ']);
      body = [el('p', {}, '\u201c', words.slice(0, -1), '\u201d'), el('p.who', {}, el('b', {}, data.name), data.role ? ', ' + data.role : '')];
      h = data.text.length * 151 / wide + 110;
    } else {
      body = el('p', {}, data);
      h = kind === 'f' ? data.length * 169 / wide + 80 : data.length * 267 / wide + 60;
    }
    // A fixed small tilt per item so things look handled but never jump about
    const tilt = (((index * 7 + kind.charCodeAt(0) * 3) % 9) - 4) * 0.3;
    return el(`${tag}.card.card-${kind}`, { 'data-item': id, 'data-h': Math.round(h), style: `--tilt:${tilt}deg`, ...props }, body, foot);
  };

  // Deals cards into columns, always adding to the shortest
  FP.columns = function (cards, n) {
    const cols = Array.from({ length: n }, () => el('div.col')), heights = cols.map(() => 0);
    for (const c of cards) {
      const i = heights.indexOf(Math.min(...heights));
      cols[i].append(c); heights[i] += Number(c.dataset.h);
    }
    return cols.filter(c => c.children.length);
  };

  FP.showPhoto = function (photo, closeLabel, buttons = () => []) {
    const d = FP.dialog('photo', photo.needed,
      photo.missing ? el('p', {}, `Missing: ${photo.file}`) : el('img', { src: photo.url, alt: photo.needed }),
      el('div.pair', {}, el('button.btn', { type: 'button', autofocus: true, onclick: () => d.close() }, closeLabel), buttons(() => d.close())));
  };
})(window.frontPage);
