// Project files: one page saved to a file, so it can move between laptops.
(function (FP) {
  'use strict';

  const slug = t => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40).replace(/-$/, '');
  FP.fileName = work => ['front-page', slug(FP.stories[work.storyId].title), work.outletId, slug(work.headline.text) || 'no-headline'].join('_');

  FP.download = function (blob, name) {
    const url = URL.createObjectURL(blob), a = FP.el('a', { href: url, download: name });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  };

  FP.saveProject = function (work) {
    const file = { app: 'front-page', version: 1, story: FP.stories[work.storyId].title, work };
    FP.download(new Blob([JSON.stringify(file, null, 1)], { type: 'application/json' }), FP.fileName(work) + '.json');
  };

  // Rebuilds a page from a file, taking only what belongs in one. Throws a plain message if it cannot be used.
  function read(text) {
    let f;
    try { f = JSON.parse(text); } catch (e) { throw 'is not a Front Page project file.'; }
    const w = f && f.app === 'front-page' && f.work;
    if (!w || typeof w !== 'object') throw 'is not a Front Page project file.';
    const title = typeof f.story === 'string' ? f.story.slice(0, 80) : 'its story';
    const story = Object.prototype.hasOwnProperty.call(FP.stories, w.storyId) && FP.stories[w.storyId];
    if (!story) throw `needs the story \u201c${title}\u201d, which this copy of Front Page does not have.`;
    if (!FP.outlet(w.outletId)) throw 'uses an outlet this copy of Front Page does not have.';

    const str = (v, max) => typeof v === 'string' ? v.slice(0, max) : '';
    const num = (v, lo, hi, or) => typeof v === 'number' && isFinite(v) ? FP.clamp(v, lo, hi) : or;
    const oneOf = (v, list, or) => list.includes(v) ? v : or;
    const index = (v, list) => Number.isInteger(v) && v >= 0 && v < list.length;
    const picks = (v, list) => Array.isArray(v) ? [...new Set(v)].filter(i => index(i, list)) : [];
    const h = w.headline || {}, out = FP.newWork(w.storyId, w.outletId, str(w.line, 60));
    const photo = p => p && index(p.index, story.photos) ? {
      index: p.index, size: num(p.size, 0, 100, 50), cx: num(p.cx, 0, 1, 0.5), cy: num(p.cy, 0, 1, 0.5), zoom: num(p.zoom, 1, 6, 1),
      flip: p.flip === true, bright: num(p.bright, 40, 200, 100), contrast: num(p.contrast, 30, 220, 100), bw: p.bw === true
    } : null;
    const quote = q => {
      if (!q || !index(q.index, story.quotes)) return null;
      const words = FP.words(story.quotes[q.index].text), cut = picks(q.cut, words);
      return { index: q.index, cut: cut.length < words.length ? cut.sort((a, b) => a - b) : [], dots: q.dots !== false };
    };
    Object.assign(out, {
      id: /^[a-z0-9]{6,24}$/.test(w.id) ? w.id : out.id,
      saved: num(w.saved, 0, Date.now(), Date.now()),
      layout: oneOf(w.layout, ['poster', 'story', 'busy'], 'story'),
      headline: {
        text: str(h.text, 400), from: index(h.from, story.headlines) ? h.from : null, size: num(h.size, 0, 100, out.headline.size),
        face: oneOf(h.face, FP.FACES.map(x => x[0]), null), ink: oneOf(h.ink, FP.INKS.map(x => x[0]), null), place: oneOf(h.place, ['top', 'bottom'], 'bottom')
      },
      sub: str(w.sub, 1000), caption1: str(w.caption1, 2000), caption2: str(w.caption2, 2000), opening: str(w.opening, 10000),
      photo1: photo(w.photo1), photo2: photo(w.photo2), quote1: quote(w.quote1), quote2: quote(w.quote2),
      factBox: picks(w.factBox, story.facts).slice(0, 5), factText: picks(w.factText, story.facts),
      clock: { left: num(w.clock && w.clock.left, 0, 15 * 60 * 1000, 15 * 60 * 1000), endsAt: null }
    });
    if (Array.isArray(w.order)) {   // keep the student's own shuffle
      const known = new Set(out.order), theirs = [...new Set(w.order)].filter(i => known.has(i));
      out.order = [...theirs, ...out.order.filter(i => !theirs.includes(i))];
    }
    if (w.print && typeof w.print === 'object') {
      const words = [0, 1, 2].map(i => str(w.print.words && w.print.words[i], 24)), revealed = w.print.revealed === true && words.every(t => t.trim());
      const step = oneOf(w.print.step, ['page', 'words', 'floor'], 'page');
      out.print = { at: num(w.print.at, 0, Date.now(), Date.now()), words, revealed, step: step === 'floor' && !revealed ? 'words' : step };
    }
    return out;
  }

  const essence = w => JSON.stringify({ ...w, id: 0, saved: 0, clock: 0 });

  // Adds pages from files. Never replaces a page that is already here.
  FP.loadProjects = async function (files) {
    const added = [], problems = [];
    for (const f of files) {
      try {
        if (f.size > 1000000) throw 'is not a Front Page project file.';
        const w = read(await f.text()), here = FP.store.load(w.id);
        if (here && essence(here) === essence(w)) { added.push(here); continue; }
        if (here) w.id = FP.newWork(w.storyId, w.outletId, '').id;
        const saved = w.saved;
        if (!FP.store.save(w)) throw 'could not be stored. This browser is blocking storage.';
        w.saved = saved;
        added.push(w);
      } catch (m) { problems.push(`${f.name} ${typeof m === 'string' ? m : 'could not be read.'}`); }
    }
    return { added, problems };
  };
})(window.frontPage);
