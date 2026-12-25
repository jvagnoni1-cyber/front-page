// node make.js story-1   ->   writes stories/story-1/photos/*.jpg   (needs Playwright)
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const { frame } = require('./lib');
(async () => {
  const story = process.argv[2], scenes = require('./' + story + '.js');
  let data; global.frontPage = { addStory: s => { data = s; } };
  require(path.join(__dirname, '../../stories', story, 'story.js'));
  const photos = scenes.map((s, i) => ({ file: data.photos[i].file, needed: data.photos[i].needed, ...s }));
  const out = path.join(__dirname, '../../stories', story, 'photos'); fs.mkdirSync(out, { recursive: true });
  const font = n => fs.readFileSync(path.join(__dirname, '../../fonts', n)).toString('base64');
  const css = `@font-face{font-family:"Courier Prime";font-weight:700;src:url(data:font/woff2;base64,${font('courier-prime-bold.woff2')})}@font-face{font-family:"Libre Franklin";font-weight:100 900;src:url(data:font/woff2;base64,${font('franklin.woff2')})}body{margin:0}svg{display:block}`;
  const b = await chromium.launch(); const p = await b.newPage();
  for (const [i, s] of photos.entries()) {
    await p.setViewportSize({ width: s.w, height: s.h });
    await p.setContent(`<style>${css}</style>` + frame(String(i + 1).padStart(2, '0'), s.w, s.h, s.scene, s.needed));
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(out, s.file), type: 'jpeg', quality: 82 });
  }
  await b.close();
})();
