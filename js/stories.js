// Finds stories by looking in stories/story-1, story-2, story-3 and so on.
// Adding a folder with the next number is all it takes to add a story.
(function (FP) {
  'use strict';
  const BATCH = 8;
  const found = new Set();

  FP.addStory = function (story) {
    const src = document.currentScript.src;
    const id = src.match(/stories\/([^/]+)\/story\.js/)[1];
    found.add(id);
    const problems = [];
    for (const key of ['title', 'summary', 'subject', 'date'])
      if (typeof story[key] !== 'string' || !story[key]) problems.push(`"${key}" is missing`);
    for (const key of ['facts', 'photos', 'quotes', 'headlines'])
      if (!Array.isArray(story[key]) || !story[key].length) problems.push(`"${key}" is missing`);
    if (!problems.length) {
      story.photos.forEach((p, i) => { if (!p || !p.file) problems.push(`photo ${i + 1} has no file name`); });
      story.quotes.forEach((q, i) => { if (!q || !q.text || !q.name) problems.push(`quote ${i + 1} needs a name and text`); });
      for (const key of ['facts', 'headlines'])
        story[key].forEach((t, i) => { if (typeof t !== 'string') problems.push(`${key.slice(0, -1)} ${i + 1} is not text`); });
    }
    if (problems.length) { FP.storyErrors.push(`stories/${id}/story.js: ${problems.join(', ')}.`); return; }
    story.id = id;
    story.base = src.replace(/story\.js.*$/, 'photos/');
    story.photos.forEach((p, i) => { p.needed = p.needed || `Photo ${i + 1}`; });
    story.facts = story.facts.map(FP.smart);
    story.headlines = story.headlines.map(FP.smart);
    story.quotes.forEach(q => { q.text = FP.smart(q.text); q.name = FP.smart(q.name); q.role = FP.smart(q.role || ''); });
    FP.stories[id] = story;
  };

  const tryFolder = id => new Promise(done => {
    const s = document.createElement('script');
    s.src = `stories/${id}/story.js`;
    s.onload = () => {
      if (!found.has(id)) FP.storyErrors.push(`stories/${id}/story.js has a typing mistake in it. Check for a missing comma or quote mark near your last change.`);
      done(true);
    };
    s.onerror = () => done(false);
    document.head.append(s);
  });

  FP.loadStories = async function () {
    for (let start = 1; ; start += BATCH) {
      const ids = Array.from({ length: BATCH }, (_, i) => `story-${start + i}`);
      const hits = await Promise.all(ids.map(tryFolder));
      if (!hits.slice(-3).some(Boolean)) break;   // three empty numbers in a row at the end: no more stories
    }
  };

  // Loads a story's photos so their real shape is known before the page is drawn.
  FP.loadPhotos = story => Promise.all(story.photos.map(p => p.w ? null : new Promise(done => {
    const img = new Image();
    p.url = story.base + encodeURIComponent(p.file);
    img.onload = () => { p.w = img.naturalWidth || 1500; p.h = img.naturalHeight || 1000; done(); };
    img.onerror = () => { p.w = 1500; p.h = 1000; p.missing = true; done(); };
    img.src = p.url;
  })));
})(window.frontPage);
