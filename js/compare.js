// Two to four pages on the same story, side by side.
(function (FP) {
  'use strict';
  const el = FP.el;

  FP.canCompare = works => works.length >= 2 && works.length <= 4 && works.every(w => w && FP.stories[w.storyId] && FP.outlet(w.outletId) && w.storyId === works[0].storyId)
    && new Set(works.map(w => w.id)).size === works.length;

  FP.showCompare = function (works) {
    FP.store.setOpen('compare:' + works.map(w => w.id).join(','));
    const full = el('button.btn', { type: 'button', onclick: FP.goFullscreen }, 'Fullscreen');
    const leave = () => {
      window.removeEventListener('resize', size); document.removeEventListener('fullscreenchange', sync);
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      FP.showStart();
    };
    const sync = () => { full.hidden = !!document.fullscreenElement || !document.fullscreenEnabled; };
    const pages = works.map(w => {
      const holder = el('div.page-holder'), name = `${FP.outlet(w.outletId).name}: ${w.headline.text.trim() || 'no headline'}`;
      return { w, holder, node: el('figure', {}, holder, el('button.btn', { type: 'button', 'aria-label': `Closer: ${name}`, onclick: () => closer(w) }, 'Closer')) };
    });
    const bar = el('nav.press-nav', { 'aria-label': 'Compare' }, el('b.compare-title', {}, FP.stories[works[0].storyId].title), full,
      el('button.btn', { type: 'button', onclick: leave }, 'All pages'));
    const row = el('div.compare-row', {}, pages.map(p => p.node));
    const app = document.getElementById('app');
    app.className = 'press compare';
    app.replaceChildren(bar, row);
    pages.forEach(p => { FP.drawPage(p.holder, p.w); p.holder.addEventListener('click', () => closer(p.w)); });

    function size() {
      const wide = (row.clientWidth - 48 - (pages.length - 1) * 20) / pages.length, high = row.clientHeight - 66;
      pages.forEach(p => FP.scalePage(p.holder, Math.max(160, Math.min(wide, high * FP.PAGE_W / FP.PAGE_H))));
    }
    window.addEventListener('resize', size);
    document.addEventListener('fullscreenchange', sync);
    sync(); size();
    bar.querySelector('button:not([hidden])').focus();
  };

  function closer(work) {
    const holder = el('div.page-holder-big');
    const d = FP.dialog('closer', FP.outlet(work.outletId).name, el('button.btn', { type: 'button', onclick: () => d.close() }, 'Close'), holder);
    FP.drawPage(holder, work);
    FP.scalePage(holder, Math.min(1000, window.innerWidth - 80));
    d.scrollTop = 0;
  }
})(window.frontPage);
