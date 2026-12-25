// Starts everything: load the stories, then go back to the open page if there is one.
(async function (FP) {
  'use strict';
  // If a story file was edited since this page was saved, drop what is gone and add what is new
  function tidy(work) {
    const story = FP.stories[work.storyId];
    for (const s of ['photo1', 'photo2']) if (work[s] && !story.photos[work[s].index]) work[s] = null;
    for (const s of ['quote1', 'quote2']) if (work[s] && !story.quotes[work[s].index]) work[s] = null;
    for (const s of ['factBox', 'factText']) work[s] = work[s].filter(i => story.facts[i]);
    if (work.headline.from !== null && !story.headlines[work.headline.from]) work.headline.from = null;
    for (const kind of ['photos', 'facts', 'quotes', 'headlines'])
      story[kind].forEach((_, i) => { if (!work.order.includes(kind[0] + i)) work.order.push(kind[0] + i); });
  }

  FP.openWork = async function (work) {
    tidy(work);
    await Promise.all([FP.loadPhotos(FP.stories[work.storyId]), loadFonts()]);
    work.print ? FP.showPrinted(work) : FP.showDesk(work);
  };
  FP.openCompare = async function (works) {
    works.forEach(tidy);
    await Promise.all([FP.loadPhotos(FP.stories[works[0].storyId]), loadFonts()]);
    FP.showCompare(works);
  };
  FP.startWork = (storyId, outletId, line) => FP.openWork(FP.newWork(storyId, outletId, line));

  // The page is measured to fit, so its fonts have to be ready first
  function loadFonts() { return Promise.all(
    ['Anton', 'League Gothic', 'Archivo Black', '700 {} Caslon Condensed', '400 {} Courier Prime', '700 {} Courier Prime', '700 {} Unifraktur Cook', 'Source Serif', 'italic {} Source Serif', 'Franklin']
      .map(f => { const name = f.split('{} ').pop(), style = f.includes('{}') ? f.split('{}')[0] : ''; return document.fonts.load(`${style}20px "${name}"`).catch(() => {}); })); }

  await FP.loadStories();
  const open = FP.store.open(), compared = open && open.startsWith('compare:') && open.slice(8).split(',').map(id => FP.store.load(id));
  if (compared && FP.canCompare(compared)) { FP.openCompare(compared); return; }
  const work = open && FP.store.load(open);
  if (work && FP.stories[work.storyId] && FP.outlet(work.outletId)) FP.openWork(work);
  else FP.showStart();
})(window.frontPage);
