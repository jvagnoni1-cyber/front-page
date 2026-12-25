const { person: P, crowd, rng, SKIN } = require('./lib');
const night = '#18263a', sea = '#22405a', sand = '#6f6656', sandN = '#4b4a48';
const dots = (n, x0, x1, y0, y1, r0, r1, col, seed) => { const r = rng(seed); let s = ''; for (let i = 0; i < n; i++) s += `<circle cx="${x0 + (x1 - x0) * r()}" cy="${y0 + (y1 - y0) * r()}" r="${r0 + (r1 - r0) * r()}" fill="${col}"/>`; return s; };
const police = { top: '#27364f', legs: '#1b2536', vest: '#d7dde0' };

module.exports = [
  { file: 'photo-01.jpg', w: 1500, h: 1000, needed: 'Wide shot from the headland at night. Hundreds of people on the beach, a bonfire, phone lights, the surf behind them.',
    scene: `<rect width="1500" height="1000" fill="${night}"/><rect y="330" width="1500" height="200" fill="${sea}"/>
      <path d="M0,470 q180,-26 380,0 t380,0 t380,0 t380,0 v30 h-1520z" fill="#8fa9b5"/><path d="M0,520 L1500,490 V1000 H0Z" fill="${sandN}"/>
      <path d="M0,330 h330 l90,-60 h-420z" fill="#101a29"/>${dots(40, 0, 1500, 20, 250, 1, 3, '#cfd8dc', 7)}
      <circle cx="980" cy="640" r="120" fill="#7a5638"/><circle cx="980" cy="640" r="75" fill="#c9762f"/><path d="M930,660 q50,-190 100,0z" fill="#f2c14e"/>
      ${crowd(40, 1460, 540, 960, 230, 150, ['#1c222b', '#2d3038', '#3b3032', '#26323a', '#141a22'], 11)}` },

  { file: 'photo-02.jpg', w: 1000, h: 1500, needed: 'Tight, low, from behind the officer. A teenage boy has one arm up near her face. She is leaning back. Same moment as photo 3.',
    scene: `<rect width="1000" height="1500" fill="#1d2633"/><path d="M0,900 h1000 v600 h-1000z" fill="#3c3b3b"/>
      ${crowd(0, 1000, 850, 980, 16, 330, ['#12181f', '#1a2129'], 5)}
      ${P(330, 1560, 1330, { top: '#8f3230', legs: '#23272d', skin: SKIN[1], hands: [[-0.16, 0.26], [0.23, -0.17]], lean: 0.05, bend: 0.07 })}
      <path d="M560,1500 C560,900 640,760 800,740 C960,760 1000,900 1000,1500Z" fill="#27364f"/><rect x="612" y="960" width="388" height="80" fill="#d7dde0"/><text x="690" y="1020" font-family="Libre Franklin" font-weight="800" font-size="58" fill="#27364f">POLICE</text>
      <circle cx="830" cy="590" r="118" fill="${SKIN[2]}"/><path d="M712,600 a118,122 0 0 1 236,-20 q20,90 -40,130 q-120,20 -170,-20z" fill="#5a3b26"/><path d="M930,690 q60,40 40,110" stroke="#5a3b26" stroke-width="44" fill="none" stroke-linecap="round"/>` },

  { file: 'photo-03.jpg', w: 1500, h: 1000, needed: 'Side on, a few steps back. The boy is handing the officer her cap, which the wind has blown off. Same moment as photo 2.',
    scene: `<rect width="1500" height="1000" fill="#25313f"/><rect y="640" width="1500" height="360" fill="#5a564e"/><path d="M0,560 h1500 v80 h-1500z" fill="${sea}"/>
      ${crowd(20, 420, 640, 700, 12, 190, ['#161d26', '#1f2731'], 3)}${crowd(1150, 1490, 640, 700, 9, 190, ['#161d26', '#1f2731'], 9)}
      ${P(600, 850, 560, { top: '#8f3230', legs: '#23272d', skin: SKIN[1], hands: [[-0.1, 0.27], [0.29, -0.06]], bend: 0.05 })}
      ${P(925, 850, 545, { ...police, skin: SKIN[2], hair: '#5a3b26', hands: [[0.12, 0.27], [-0.2, 0.05]], lean: 0.03, bend: -0.03 })}
      <path d="M752,392 h92 l-10,-40 h-62z" fill="#101722"/><rect x="744" y="388" width="108" height="13" fill="#d7dde0"/>` },

  { file: 'photo-04.jpg', w: 1000, h: 1500, needed: 'Close-up of a teenage girl, 17, lit by torchlight. Mouth wide open, eyes shut. Could be singing, could be screaming.',
    scene: `<rect width="1000" height="1500" fill="#141b26"/><path d="M130,1500 C120,700 180,240 500,230 C830,240 880,700 870,1500Z" fill="#33201a"/>
      <path d="M240,1500 q30,-230 260,-240 q230,10 260,240z" fill="#2f5f63"/><rect x="410" y="1010" width="180" height="280" fill="#b37a58"/>
      <ellipse cx="500" cy="720" rx="255" ry="345" fill="${SKIN[2]}"/><path d="M500,375 C730,380 760,600 755,740 C750,900 660,1060 500,1065Z" fill="#b98663"/>
      <path d="M330,640 q60,40 120,4 M555,644 q60,36 118,-4" stroke="#33201a" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M320,560 q70,-50 140,-14 M545,546 q70,-36 140,14" stroke="#33201a" stroke-width="18" fill="none" stroke-linecap="round"/>
      <path d="M500,680 q-34,90 6,104" stroke="#9c6a4b" stroke-width="14" fill="none" stroke-linecap="round"/><ellipse cx="503" cy="910" rx="88" ry="104" fill="#5d2422"/><path d="M430,860 q73,-50 146,0 v14 h-146z" fill="#f0ece4"/>
      <path d="M260,500 C300,330 420,290 520,300 C400,340 330,420 262,620Z" fill="#33201a"/>` },

  { file: 'photo-05.jpg', w: 1500, h: 1000, needed: 'Ground-level detail. Broken bottles, a crushed cup and one rubber thong half buried in the sand.',
    scene: `<rect width="1500" height="1000" fill="#c2ab86"/><path d="M0,0 h1500 v230 q-400,60 -760,10 t-740,20z" fill="#8c9ba0"/>${dots(260, 0, 1500, 300, 1000, 2, 6, '#9b8664', 21)}
      <path d="M210,700 l40,-240 q8,-60 40,-60 v-120 h52 v120 q34,6 38,60 l8,110 l-52,-34 l-30,70 l-36,-20 l-10,110z" fill="#4e7350"/><path d="M450,740 l70,-90 l40,70z M590,800 l30,-120 l70,96z M400,820 l90,-20 l-40,60z M700,700 l46,-56 l30,70z" fill="#5f8a62"/>
      <path d="M980,560 l230,-70 l60,190 l-60,70 l-170,30 l-20,-90 l-50,-40z" fill="#b5302c"/><path d="M980,560 l230,-70 l14,40 l-226,76z" fill="#f0ece4"/>
      <path d="M760,860 q-10,-120 90,-120 q140,10 240,30 q80,40 10,90 q-160,30 -340,0z" fill="#2f5f8f"/><path d="M850,745 q70,50 30,105 M850,745 q80,0 130,40" stroke="#16293d" stroke-width="16" fill="none"/>` },

  { file: 'photo-06.jpg', w: 1500, h: 1000, needed: 'The surf club in daylight, the next morning. One front window smashed, a lifeguard tower on its side.',
    scene: `<rect width="1500" height="1000" fill="#a9c0c9"/><rect y="690" width="1500" height="310" fill="#cdb78f"/>
      <rect x="230" y="330" width="820" height="380" fill="#e9e2d2"/><path d="M190,330 h900 l-60,-110 h-780z" fill="#a8412f"/><rect x="230" y="395" width="820" height="60" fill="#2f5f8f"/><text x="300" y="441" font-family="Libre Franklin" font-weight="800" font-size="44" letter-spacing="3" fill="#fff">SKERRY BEACH SURF CLUB</text>
      <rect x="300" y="500" width="190" height="130" fill="#53707c"/><rect x="560" y="500" width="130" height="210" fill="#6b5a44"/><rect x="770" y="500" width="200" height="130" fill="#53707c"/><path d="M800,500 l40,44 l-34,24 l60,14 l-10,48 h70 l-14,-40 l58,-20 l-50,-24 l30,-46z" fill="#141a20"/>
      <g transform="rotate(78 1240 700)"><path d="M1160,820 l40,-200 M1320,820 l-40,-200 M1170,770 h140" stroke="#d8d2c4" stroke-width="16"/><rect x="1175" y="500" width="130" height="120" fill="#e0b13a"/><path d="M1160,500 h160 l-20,-34 h-120z" fill="#a8412f"/></g>` },

  { file: 'photo-07.jpg', w: 1500, h: 1000, needed: 'Two soaked teenagers in jeans sitting on the sand wrapped in foil blankets. A paramedic crouches beside them.',
    scene: `<rect width="1500" height="1000" fill="#1c2a3b"/><rect y="420" width="1500" height="110" fill="${sea}"/><rect y="525" width="1500" height="475" fill="#55524c"/><rect x="1130" y="300" width="370" height="270" fill="#d9dcd8"/><rect x="1130" y="420" width="370" height="40" fill="#b5302c"/><rect x="1180" y="272" width="120" height="28" fill="#3d7fb8"/>
      ${[[470, SKIN[2], '#2a211c'], [760, SKIN[0], '#17110e']].map(([x, s, h]) => `<path d="M${x - 150},830 q10,-330 150,-340 q150,10 160,340z" fill="#c9ccc6"/><path d="M${x - 60},830 l40,-300 l30,120 l50,-60 l-20,240z" fill="#9fa5a3"/><path d="M${x - 100},830 q30,-90 120,-70 l130,40 q40,30 0,50 h-250z" fill="#2c3f5c"/><circle cx="${x}" cy="440" r="66" fill="${s}"/><path d="M${x - 70},450 q-6,-90 70,-90 q80,0 70,90 l-20,-40 q-60,-14 -98,6z" fill="${h}"/><path d="M${x - 24},450 h12 M${x + 14},450 h12 M${x - 12},476 h24" stroke="#1b1512" stroke-width="6"/>`).join('')}
      <path d="M1000,840 q-40,-290 80,-320 q130,10 120,320z" fill="#2f6b58"/><rect x="1010" y="640" width="180" height="34" fill="#e8e25a"/><circle cx="1070" cy="462" r="60" fill="${SKIN[1]}"/><path d="M1008,456 q0,-70 64,-68 q62,4 60,70 l-30,-30z" fill="#59402c"/><path d="M1030,600 L890,660" stroke="#2f6b58" stroke-width="46" stroke-linecap="round"/><circle cx="880" cy="664" r="22" fill="${SKIN[1]}"/>` },

  { file: 'photo-08.jpg', w: 1500, h: 1000, needed: 'Sunrise. A line of teenagers with garbage bags working along the tide line, seen from a distance.',
    scene: `<rect width="1500" height="1000" fill="#e3b98d"/><circle cx="1080" cy="440" r="80" fill="#f6e3b0"/><rect y="440" width="1500" height="150" fill="#6f8d98"/><path d="M0,570 q200,-24 400,0 t400,0 t400,0 t400,0 v40 h-1600z" fill="#dfe3df"/><rect y="600" width="1500" height="400" fill="#a98e6c"/>
      ${[120, 300, 440, 640, 800, 1010, 1190, 1380].map((x, i) => P(x, 760 + (i % 3) * 28, 270, { top: ['#48525c', '#7d3b34', '#36586a', '#5b5b3d'][i % 4], legs: '#2a2d33', skin: SKIN[i % 5], lean: i % 2 ? 0.1 : 0.02, hands: [[-0.14, 0.27], [0.15, i % 2 ? 0.36 : 0.27]], dir: i % 3 ? 1 : -1 }) + `<path d="M${x - 78},${770 + (i % 3) * 28} q-14,-80 34,-108 q48,24 40,108z" fill="#17191c"/>`).join('')}` },

  { file: 'photo-09.jpg', w: 1500, h: 1000, needed: 'The ice-cream van sunk to its axles in wet sand, speakers still strapped to the roof. A seagull on top.',
    scene: `<rect width="1500" height="1000" fill="#b9d0d6"/><rect y="470" width="1500" height="130" fill="#6f98a5"/><rect y="590" width="1500" height="410" fill="#bfa67e"/>
      <g transform="rotate(-7 760 600)"><path d="M400,740 V360 q0,-40 40,-40 h520 q80,0 110,90 l40,120 q60,10 60,60 v150z" fill="#f1e6da"/><rect x="400" y="590" width="768" height="52" fill="#d9748a"/><rect x="480" y="390" width="330" height="150" fill="#3b4a52"/><path d="M460,390 h370 l24,40 h-418z" fill="#d9748a"/><path d="M930,390 h50 q40,10 64,130 h-114z" fill="#53707c"/>
      <path d="M560,320 l44,-120 h40 l44,120z" fill="#c98f4a"/><circle cx="624" cy="180" r="56" fill="#fff"/><rect x="760" y="220" width="110" height="100" fill="#1c1f22"/><circle cx="815" cy="270" r="34" fill="#4a4f54"/><rect x="885" y="250" width="80" height="70" fill="#1c1f22"/></g>
      <path d="M340,800 q100,-90 230,-60 q180,-40 330,-50 q220,-70 340,20 v140 h-900z" fill="#ab9068"/><circle cx="540" cy="752" r="60" fill="#22262a"/><path d="M440,770 q110,-40 230,0 v70 h-230z" fill="#ab9068"/>
      <g transform="translate(-105 92) rotate(-7 1050 216)"><path d="M1010,216 q30,-46 70,-30 q30,-10 26,-34 q24,-6 30,14 l24,8 l-24,8 q-8,64 -70,58z" fill="#fafafa"/><path d="M1010,216 q40,-24 70,4 z" fill="#8d979b"/></g>` },

  { file: 'photo-10.jpg', w: 1500, h: 1000, needed: 'The closed youth centre in town. Chain on the doors, weeds in the car park, a faded sign.',
    scene: `<rect width="1500" height="1000" fill="#c4c9c8"/><rect y="720" width="1500" height="280" fill="#7c7e7c"/><rect x="170" y="250" width="1160" height="480" fill="#a4603f"/><rect x="150" y="220" width="1200" height="44" fill="#4b4f50"/>
      <rect x="390" y="300" width="720" height="88" fill="#d9d3bd"/><text x="430" y="364" font-family="Libre Franklin" font-weight="800" font-size="58" fill="#8b9a94">PORT ANSELL YOUTH</text>
      <rect x="600" y="430" width="300" height="300" fill="#3d5a5a"/><path d="M750,430 v300" stroke="#223" stroke-width="8"/><path d="M700,580 q50,60 100,0 q-50,-40 -100,0" fill="none" stroke="#d2d5d3" stroke-width="14" stroke-dasharray="18 8"/><rect x="728" y="604" width="44" height="50" fill="#c79a3a"/>
      <rect x="240" y="450" width="260" height="170" fill="#8a7a5c"/><rect x="1000" y="450" width="260" height="170" fill="#8a7a5c"/><path d="M240,500 h260 M240,560 h260 M1000,500 h260 M1000,560 h260" stroke="#6f6148" stroke-width="6"/>
      ${[210, 480, 940, 1180, 1300].map(x => `<path d="M${x},850 q-20,-60 -34,-80 M${x},850 q0,-70 4,-104 M${x},850 q20,-50 44,-70" stroke="#5c7a45" stroke-width="10" fill="none" stroke-linecap="round"/>`).join('')}` }
];
