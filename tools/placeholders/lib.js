// Draws rough composition sketches to stand in for real photographs.
// Not used by the site itself. Run with: node make.js story-1
const SKIN = ['#8d5a3c', '#c98f6b', '#e0b08c', '#6b4430', '#d9a27c'];

// A simple figure. x = centre, y = feet, h = height.
// Hands and feet are given as [dx, dy] offsets from the shoulder / hip, in units of h.
function person(x, y, h, o = {}) {
  const top = o.top || '#4a5560', legs = o.legs || '#2b3138', skin = o.skin || SKIN[2], hair = o.hair || '#2a211c';
  const lean = (o.lean || 0) * h, d = o.dir || 1;
  const hip = [x, y - h * 0.47], sh = [x + lean, y - h * 0.8], head = [x + lean * 1.25, y - h * 0.91];
  const w = h * 0.085;
  const hands = o.hands || [[-0.13, 0.3], [0.13, 0.3]];
  const feet = o.feet || [[-0.07, 0.47], [0.07, 0.47]];
  const limb = (a, off, col, wd, bend = 0) => {
    const b = [a[0] + off[0] * h * d, a[1] + off[1] * h];
    const m = [(a[0] + b[0]) / 2 + bend * h * d, (a[1] + b[1]) / 2 + Math.abs(bend) * h * 0.4];
    return `<path d="M${a} Q${m} ${b}" fill="none" stroke="${col}" stroke-width="${wd}" stroke-linecap="round"/>`;
  };
  const hand = off => `<circle cx="${sh[0] + off[0] * h * d}" cy="${sh[1] + h * 0.03 + off[1] * h}" r="${w * 0.42}" fill="${skin}"/>`;
  const S = [sh[0], sh[1] + h * 0.03];
  return `<g>
    ${limb(hip, feet[0], legs, w * 1.05)}${limb(hip, feet[1], legs, w * 1.05)}
    ${limb(S, hands[0], top, w * 0.72, 0.03)}${hand(hands[0])}
    <path d="M${sh[0] - w},${sh[1]} L${sh[0] + w},${sh[1]} L${hip[0] + w * 0.85},${hip[1]} L${hip[0] - w * 0.85},${hip[1]} Z" fill="${top}" stroke="${top}" stroke-width="${w * 0.6}" stroke-linejoin="round"/>
    ${o.vest ? `<path d="M${sh[0] - w},${sh[1] + h * .09} L${sh[0] + w},${sh[1] + h * .09} L${sh[0] + w},${sh[1] + h * .15} L${sh[0] - w},${sh[1] + h * .15} Z" fill="${o.vest}"/>` : ''}
    <circle cx="${head[0]}" cy="${head[1]}" r="${h * 0.062}" fill="${skin}"/>
    <path d="M${head[0] - h * .066},${head[1] - h * .003} a${h * .066},${h * .07} 0 0 1 ${h * .132},0 q${-h * .06},${-h * .035} ${-h * .132},0Z" fill="${hair}"/>
    ${o.cap ? `<path d="M${head[0] - h * .075},${head[1] - h * .025} h${h * .15} l${-h * .02},${-h * .055} h${-h * .11}Z" fill="${o.cap}"/>` : ''}
    ${limb(S, hands[1], top, w * 0.72, o.bend ?? 0.03)}${hand(hands[1])}
  </g>`;
}

function rng(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }

function crowd(x0, x1, y0, y1, n, h, cols, seed) {
  const r = rng(seed), out = [];
  for (let i = 0; i < n; i++) {
    const t = i / n, y = y0 + (y1 - y0) * t, x = x0 + (x1 - x0) * r(), hh = h * (0.55 + 0.45 * t);
    const c = cols[Math.floor(r() * cols.length)];
    const up = r() > 0.72;
    out.push(`<path d="M${x - hh * .13},${y} L${x - hh * .1},${y - hh * .72} h${hh * .2} L${x + hh * .13},${y}Z" fill="${c}"/><circle cx="${x}" cy="${y - hh * .86}" r="${hh * .09}" fill="${c}"/>`);
    if (up) out.push(`<path d="M${x + hh * .08},${y - hh * .7} l${hh * .08},${-hh * .42}" stroke="${c}" stroke-width="${hh * .06}" stroke-linecap="round"/><rect x="${x + hh * .12}" y="${y - hh * 1.2}" width="${hh * .08}" height="${hh * .11}" fill="#e9f1f2"/>`);
  }
  return out.join('');
}

function wrap(text, max) {
  const lines = ['']; 
  for (const w of text.split(' ')) (lines[lines.length - 1] + ' ' + w).length > max ? lines.push(w) : lines[lines.length - 1] += (lines[lines.length - 1] ? ' ' : '') + w;
  return lines;
}

// Wraps a scene with its label so nobody mistakes it for a finished photo.
function frame(no, W, H, scene, needed) {
  const lines = wrap(needed, Math.floor((W - 56) / 16.4)), bh = 40 + lines.length * 34;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <g>${scene}</g>
  <g font-family="Courier Prime, monospace" font-weight="700">
    <rect x="0" y="${H - bh}" width="${W}" height="${bh}" fill="#3a3d40"/>
    ${lines.map((l, i) => `<text x="28" y="${H - bh + 46 + i * 34}" font-size="27" fill="#fff">${l}</text>`).join('')}
    <rect x="28" y="28" width="372" height="54" fill="#fff"/><text x="44" y="65" font-size="32" fill="#111">PLACEHOLDER ${no}</text>
  </g></svg>`;
}
// Text on signs
const T = (t, x, y, size, fill, o = '') => `<text x="${x}" y="${y}" font-family="Libre Franklin" font-weight="800" font-size="${size}" fill="${fill}" ${o}>${t}</text>`;
const R = (x, y, w, h, fill, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${o}/>`;
const C = (x, y, r, fill, o = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${o}/>`;
const D = (d, fill, o = '') => `<path d="${d}" fill="${fill}" ${o}/>`;
const L = (d, stroke, w, o = '') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" ${o}/>`;
const G = (tr, ...kids) => `<g transform="${tr}">${kids.join('')}</g>`;
const each = (list, fn) => list.map(fn).join('');

// A large face, drawn about 700 high. mouth: shout | grin | grimace | set
function face({ skin, shade, hair, mouth = 'set', eyes = 'open', beard, paint, top }) {
  const m = {
    shout: `<ellipse cx="503" cy="900" rx="90" ry="100" fill="#5d2422"/>${R(432, 818, 142, 26, '#f0ece4', 'rx="10"')}`,
    grin: D('M390,850 q112,150 226,0 q-112,40 -226,0z', '#5d2422') + D('M404,858 q100,40 198,0 l-10,26 q-90,26 -178,0z', '#f0ece4'),
    grimace: D('M398,872 q105,-50 210,0 q14,60 -20,88 q-85,-26 -170,0 q-34,-28 -20,-88z', '#5d2422') + D('M414,880 q89,-34 178,0 l-4,28 q-85,-20 -170,0z M430,940 q73,-20 146,0 l6,12 q-79,-22 -158,0z', '#f0ece4') + L('M372,820 q-30,60 -8,130 M634,820 q30,60 8,130', shade, 11),
    set: L('M425,900 q78,-26 156,0', '#5d2f26', 16)
  }[mouth];
  const e = {
    open: each([385, 615], x => `<ellipse cx="${x}" cy="650" rx="44" ry="24" fill="#f5f1ea"/>${C(x, 650, 20, '#2a1d17')}`),
    down: each([385, 615], x => L(`M${x - 50},650 q50,34 100,0`, '#2a1d17', 15) + L(`M${x - 46},628 q46,-14 92,0`, shade, 12)),
    shut: each([385, 615], x => L(`M${x - 50},662 q50,-46 100,0`, '#2a1d17', 15) + L(`M${x + (x < 500 ? -96 : 66)},640 l${x < 500 ? '30,14' : '30,-14'} M${x + (x < 500 ? -96 : 66)},672 l${x < 500 ? '30,-4' : '30,4'}`, shade, 9))
  }[eyes];
  return D('M150,1500 q30,-330 350,-350 q320,20 350,350z', top) + R(400, 960, 200, 240, shade) + `<ellipse cx="500" cy="710" rx="262" ry="345" fill="${skin}"/>`
    + D('M500,366 C740,372 768,600 760,740 C754,900 660,1050 500,1055Z', shade, 'opacity="0.55"') + (paint ? D('M262,560 h476 l14,120 h-502z', paint) + D('M290,860 q90,-40 90,90 q-40,30 -90,-90z', paint) : '')
    + (beard ? D('M245,740 q20,-20 60,20 q190,60 390,0 q40,-40 62,-20 q0,360 -256,400 q-250,-40 -256,-400z', beard) : '')
    + D('M236,640 q-20,-300 264,-310 q286,10 264,310 q-30,-150 -90,-170 q-180,40 -350,0 q-60,30 -88,170z', hair)
    + e + L('M330,592 q56,-34 112,-6 M558,586 q56,-28 112,6', hair, 17) + L('M500,680 q-36,90 8,106', shade, 14) + m;
}
// Side-on shark, nose at the right. About 1000 long before scaling.
const shark = (x, y, k, col = '#6d7c86', belly = '#d9dfe0', flip = 1) => G(`translate(${x} ${y}) scale(${k * flip} ${k})`,
  D('M-480,0 l-130,-170 q90,40 170,120 q200,-130 470,-120 q230,0 420,140 q-120,70 -330,80 q-330,30 -560,-30 q-60,40 -120,110z', col),
  D('M450,-30 q-130,72 -330,80 q-300,28 -500,-18 q250,-10 460,-20 q220,-10 370,-42z', belly), D('M-40,-160 l-60,-160 q130,40 190,166z', col), D('M90,30 l-110,170 q170,-50 210,-180z', col),
  C(330, -58, 13, '#10151a'), L('M180,-60 v60 M206,-66 v64 M232,-70 v66', '#4c5a63', 7), L('M430,-8 q-60,30 -130,22', '#33404a', 7));
// From above
const sharkTop = (x, y, k, rot, col) => G(`translate(${x} ${y}) rotate(${rot}) scale(${k})`, D('M150,0 q-60,-40 -150,-34 l-50,-60 l6,70 q-60,10 -100,18 l-50,-40 l10,46 l-10,46 l50,-40 q40,8 100,18 l-6,70 l50,-60 q90,6 150,-34z', col));
const surferTop = (x, y, k, rot, board = '#f2ead6') => G(`translate(${x} ${y}) rotate(${rot}) scale(${k})`, `<ellipse rx="100" ry="24" fill="${board}"/>`, R(-70, -12, 100, 24, '#1d2429', 'rx="10"'), C(42, 0, 13, '#c98f6b'), L('M20,-10 L46,-46 M20,10 L46,46', '#c98f6b', 9));
const tent = (x, y, w, col, dark = '#2a2f33') => { const h = w * 0.62; return D(`M${x - w / 2},${y} L${x},${y - h} L${x + w / 2},${y}Z`, col) + D(`M${x},${y - h} L${x + w / 2},${y} l${w * .14},${-h * .1} L${x + w * .12},${y - h * 1.02}Z`, '#0003') + D(`M${x - w * .13},${y} L${x},${y - h * .78} L${x + w * .13},${y}Z`, dark); };
const car = (x, y, w, col) => R(x, y - w * .27, w, w * .19, col, `rx="${w * .04}"`) + D(`M${x + w * .17},${y - w * .26} l${w * .1},${-w * .15} h${w * .36} l${w * .14},${w * .15}z`, col) + D(`M${x + w * .22},${y - w * .265} l${w * .075},${-w * .11} h${w * .13} v${w * .11}z M${x + w * .46},${y - w * .265} v${-w * .11} h${w * .14} l${w * .1},${w * .11}z`, '#2b3a44') + C(x + w * .2, y - w * .07, w * .075, '#16191b') + C(x + w * .79, y - w * .07, w * .075, '#16191b');
const tree = (x, y, h, col = '#4c6b44') => R(x - h * .035, y - h * .5, h * .07, h * .5, '#5a4636') + C(x, y - h * .68, h * .27, col) + C(x - h * .2, y - h * .56, h * .2, col) + C(x + h * .21, y - h * .55, h * .2, col);
// Sitting on the ground, knees up
const sit = (x, y, h, { top, legs = '#2b3138', skin, hair = '#2a211c', extra = '' }) => D(`M${x - h * .22},${y} q0,${-h * .62} ${h * .22},${-h * .64} q${h * .2},0 ${h * .2},${h * .64}z`, top) + L(`M${x},${y - h * .08} L${x + h * .3},${y - h * .34} L${x + h * .4},${y - h * .04}`, legs, h * .15) + C(x + h * .02, y - h * .77, h * .14, skin) + D(`M${x - h * .13},${y - h * .77} a${h * .15},${h * .16} 0 0 1 ${h * .3},0 q${-h * .15},${-h * .08} ${-h * .3},0z`, hair) + extra;

module.exports = { person, crowd, rng, frame, SKIN, T, R, C, D, L, G, each, face, shark, sharkTop, surferTop, tent, car, tree, sit };
