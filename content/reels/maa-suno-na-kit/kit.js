/* Shared world for the baby-narrated pregnancy series "माँ, सुनो ना…" (docs/reels/maa-suno-na).
   An episode's reel.html defines EP, VARIANT, BEATS and CAP_Y, loads this file, then draws its own scenes and calls runReel(SCENES).
   Kept in one place so the baby, the womb, the cord, the shadow play and the light look the same in every episode. */
const FPS = 30, LEAD = 0.4, END_LEN = (window.EP && EP.endLen) || 3.2;
const SPOKEN = window.LINE_DURATIONS;
let cursor = LEAD;
const TL = BEATS.map((b, i) => {
  const words = b.text.split(/\s+/).filter(Boolean).length;
  const d = SPOKEN ? SPOKEN[i] + (/[।!?…—]\s*$/.test(b.text) ? 0.45 : 0.05) + (b.silence ? 0.6 : 0) : Math.max(1.6, words * 0.42 + 0.4);
  const item = { ...b, start: +cursor.toFixed(2), end: +(cursor + d).toFixed(2) };
  cursor += d;
  return item;
});
const END_START = cursor + 0.5;
const DURATION = +(END_START + END_LEN).toFixed(2);
const RUNS = [];
for (const l of TL) {
  const last = RUNS[RUNS.length - 1];
  if (last && last.scene === l.scene) last.end = l.end;
  else RUNS.push({ scene: l.scene, start: l.start, end: l.end });
}
RUNS[0].start = 0;
RUNS[RUNS.length - 1].end = END_START;
RUNS.push({ scene: 'end', start: END_START, end: DURATION + 1 });
window.REEL = { fps: FPS, duration: DURATION, lines: TL, runs: RUNS, variant: VARIANT };
const at = (name) => (TL.find((l) => l.beat === name) || { start: 1e9 }).start;
const endOf = (name) => (TL.find((l) => l.beat === name) || { end: 1e9 }).end;
const beatK = (name, t, d = 0.8) => clamp((t - at(name)) / d);
const during = (name, t) => clamp((t - at(name)) / Math.max(0.1, endOf(name) - at(name)));

// ---------------- helpers ----------------
const NS = 'http://www.w3.org/2000/svg';
const svg = document.getElementById('art');
function el(tag, attrs = {}, parent = svg) {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  parent.appendChild(e);
  return e;
}
function clamp(x, a = 0, b = 1) { return Math.max(a, Math.min(b, x)); }
const ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, k) => a + (b - a) * k;
const backOut = (x) => { x = clamp(x); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
// keyed(t, [[time, [values], duration]]): each key eases from the values before it, in order.
function keyed(t, keys) {
  let v = keys[0][1].slice();
  for (let i = 1; i < keys.length; i++) {
    const [ti, vi, di = 0.9] = keys[i];
    const k = ease((t - ti) / di);
    if (k <= 0) break;
    v = v.map((x, j) => lerp(x, vi[j], k));
  }
  return v;
}
const defs = el('defs');
function radial(id, stops, cx = '50%', cy = '50%', r = '50%') {
  const g = el('radialGradient', { id, cx, cy, r }, defs);
  stops.forEach(([o, c, op = 1]) => el('stop', { offset: o, 'stop-color': c, 'stop-opacity': op }, g));
  return `url(#${id})`;
}
function filter(id, build) { const f = el('filter', { id, x: '-50%', y: '-50%', width: '200%', height: '200%' }, defs); build(f); return `url(#${id})`; }
const GLOW = filter('glow', (f) => { el('feGaussianBlur', { stdDeviation: 10, result: 'b' }, f); const m = el('feMerge', {}, f); el('feMergeNode', { in: 'b' }, m); el('feMergeNode', { in: 'SourceGraphic' }, m); });
const SOFT = filter('soft', (f) => el('feGaussianBlur', { stdDeviation: 30 }, f));
const SHADOWBLUR = filter('shadowblur', (f) => el('feGaussianBlur', { stdDeviation: 3.5 }, f));
const SMOKE = filter('smoke', (f) => el('feGaussianBlur', { stdDeviation: 9 }, f));
const CUT = filter('cutout', (f) => el('feDropShadow', { dx: 0, dy: 8, stdDeviation: 7, 'flood-color': '#4A1410', 'flood-opacity': 0.35 }, f));
// A row of dots along a path: the folk ornament on every edge.
function dotsAlong(parent, d, color, gap = 18, r = 3.2, op = 1) {
  const p = el('path', { d, fill: 'none', stroke: 'none' }, parent);
  const L = p.getTotalLength();
  for (let s = gap / 2; s < L; s += gap) { const q = p.getPointAtLength(s); el('circle', { cx: q.x, cy: q.y, r, fill: color, opacity: op }, parent); }
  p.remove();
}
const ellipsePath = (cx, cy, rx, ry) => `M${cx - rx},${cy} a${rx},${ry} 0 1 0 ${rx * 2},0 a${rx},${ry} 0 1 0 ${-rx * 2},0`;
function pin(parent, x, y, r = 8) {
  el('circle', { cx: x, cy: y, r, fill: '#D9B25A', stroke: '#5A2E22', 'stroke-width': 2.5 }, parent);
  el('circle', { cx: x, cy: y, r: r * 0.35, fill: '#7A5416' }, parent);
}
// A paper tag hanging on a string from above: names a thing as the baby says it.
function tag(parent, text, x, y) {
  const g = el('g', { 'data-cut': 1, filter: CUT }, parent);
  el('line', { x1: 0, y1: -1600, x2: 0, y2: -34, stroke: '#FFF1DC', 'stroke-width': 2.5, opacity: 0.75 }, g);
  const w = text.length * 26 + 70;
  el('rect', { x: -w / 2, y: -34, width: w, height: 74, rx: 16, fill: '#FFF4E2', stroke: '#6B2A20', 'stroke-width': 3.5 }, g);
  dotsAlong(g, `M${-w / 2 + 14},28 L${w / 2 - 14},28`, '#E2A93E', 12, 2.4);
  el('circle', { cx: 0, cy: -20, r: 6, fill: '#D9B25A', stroke: '#6B2A20', 'stroke-width': 2 }, g);
  const tx = el('text', { x: 0, y: 18, 'text-anchor': 'middle', 'font-family': 'Tiro', 'font-size': 44, fill: '#6B1E18' }, g);
  tx.textContent = text;
  return { g, x, y };
}
const placeTag = (tg, t, show) => {
  const s = backOut(show);
  tg.g.setAttribute('transform', `translate(${tg.x + Math.sin(t * 1.1) * 6},${tg.y + Math.sin(t * 1.6) * 4}) rotate(${Math.sin(t * 1.3) * 3}) scale(${s})`);
  tg.g.setAttribute('opacity', clamp(show * 3));
};

const INK = '#5A2E22';
const SKIN = '#F4B896', SKIN_D = '#E39C78';
const GOLD = '#F2B544', SHADE = '#3A1A14';

// ---------------- the womb: one world, the camera moves inside it ----------------
const W = { root: el('g') };
W.cam = el('g', {}, W.root);
const WOMB = { cx: 540, cy: 1060, rx: 480, ry: 660 };
el('rect', { x: -1200, y: -1200, width: 3500, height: 4400, fill: radial('outside', [[0, '#8E3A32'], [1, '#4A1614']]) }, W.cam);
// The womb wall: warm light through a curtain, a scalloped paper edge, rows of dots.
el('ellipse', { cx: WOMB.cx, cy: WOMB.cy, rx: WOMB.rx + 46, ry: WOMB.ry + 46, fill: '#B4574A', stroke: INK, 'stroke-width': 4 }, W.cam);
for (let k = 0; k < 64; k++) {
  const a = (k / 64) * Math.PI * 2;
  el('circle', { cx: WOMB.cx + Math.cos(a) * (WOMB.rx + 22), cy: WOMB.cy + Math.sin(a) * (WOMB.ry + 22), r: 30, fill: '#C96A5A' }, W.cam);
}
el('ellipse', { cx: WOMB.cx, cy: WOMB.cy, rx: WOMB.rx, ry: WOMB.ry, fill: radial('womb', [[0, '#FFE6C8'], [0.55, '#F8C3A2'], [0.85, '#EE9C88'], [1, '#D9786C']], '50%', '45%', '55%'), stroke: INK, 'stroke-width': 4 }, W.cam);
dotsAlong(W.cam, ellipsePath(WOMB.cx, WOMB.cy, WOMB.rx - 26, WOMB.ry - 26), '#FFF1DC', 22, 3.4, 0.8);
dotsAlong(W.cam, ellipsePath(WOMB.cx, WOMB.cy, WOMB.rx - 52, WOMB.ry - 52), '#E2A93E', 30, 2.6, 0.55);
// Episodes draw on the wall behind the baby here (W.back) and in front of everything (W.front).
W.back = el('g', {}, W.cam);
// Floating specks in the fluid.
W.specks = [];
for (let i = 0; i < 46; i++) {
  const c = el('circle', { r: 2 + rnd() * 5, fill: '#FFF6E8', opacity: 0.25 + rnd() * 0.35 }, W.cam);
  W.specks.push({ c, x: WOMB.cx + (rnd() - 0.5) * 820, y: WOMB.cy + (rnd() - 0.5) * 1150, p: rnd() * 6, s: 0.4 + rnd() });
}

// The placenta (आँवल): a glowing round cushion on the right wall, its red roots spreading into the wall.
const PL = { x: 905, y: 700 };
W.placenta = el('g', { transform: `translate(${PL.x},${PL.y})` }, W.cam);
W.plGlow = el('circle', { r: 220, fill: '#FFB89A', opacity: 0.35, filter: SOFT }, W.placenta);
W.roots = el('g', {}, W.placenta);
for (let i = 0; i < 9; i++) {
  const a = -Math.PI * 0.35 + (i / 8) * Math.PI * 1.1;
  let x = Math.cos(a) * 120, y = Math.sin(a) * 120, d = `M${x},${y}`;
  for (let s = 0; s < 4; s++) { x += Math.cos(a + (rnd() - 0.5)) * 46; y += Math.sin(a + (rnd() - 0.5)) * 46; d += ` L${x.toFixed(1)},${y.toFixed(1)}`; }
  el('path', { d, stroke: '#9A2E2A', 'stroke-width': 9 - i % 3 * 2, fill: 'none', 'stroke-linecap': 'round' }, W.roots);
}
el('circle', { r: 135, fill: '#B84A3E', stroke: INK, 'stroke-width': 4 }, W.placenta);
for (let i = 0; i < 7; i++) {
  const a = (i / 7) * Math.PI * 2;
  el('circle', { cx: Math.cos(a) * 70, cy: Math.sin(a) * 70, r: 50, fill: '#C95E50', stroke: '#9A3A32', 'stroke-width': 3 }, W.placenta);
}
el('circle', { r: 46, fill: '#D9705E', stroke: '#9A3A32', 'stroke-width': 3 }, W.placenta);
dotsAlong(W.placenta, ellipsePath(0, 0, 112, 112), '#FFE2C2', 16, 3, 0.8);
W.plDots = [];
for (let i = 0; i < 16; i++) W.plDots.push(el('circle', { r: 9, fill: i % 3 ? GOLD : '#DDF1FF', stroke: INK, 'stroke-width': 2, opacity: 0, filter: GLOW }, W.placenta));

const BABY = { x: 520, y: 1170 };
// The baby: curled up, a big round head, a jointed paper puppet with brass pins.
// Neither boy nor girl: no hair ribbon, no pink or blue, one small wisp of hair.
W.babyGlow = el('ellipse', { cx: BABY.x, cy: BABY.y - 40, rx: 330, ry: 360, fill: '#FFF0D8', opacity: 0.55, filter: SOFT }, W.cam);
W.baby = el('g', {}, W.cam);
const B = {};
(function drawBaby(g) {
  B.body = el('g', { filter: CUT }, g);
  // Body: a bean curled forward, back to the right.
  el('path', { d: 'M-20,-70 C170,-130 270,80 160,205 C95,275 -40,265 -95,200 C-140,145 -120,40 -70,-20Z', fill: SKIN, stroke: INK, 'stroke-width': 4.5, 'stroke-linejoin': 'round' }, B.body);
  el('path', { d: 'M40,-60 C170,-60 220,90 150,190', stroke: SKIN_D, 'stroke-width': 10, fill: 'none', 'stroke-linecap': 'round', opacity: 0.5 }, B.body);
  // Legs folded up in front.
  B.leg = el('g', {}, B.body);
  el('path', { d: 'M120,170 L-60,150', stroke: INK, 'stroke-width': 82, 'stroke-linecap': 'round' }, B.leg);
  el('path', { d: 'M120,170 L-60,150', stroke: SKIN, 'stroke-width': 74, 'stroke-linecap': 'round' }, B.leg);
  // The shin and foot turn at the knee: that's the kick (kick(k), 0 folded … 1 stretched out).
  B.shin = el('g', {}, B.leg);
  el('path', { d: 'M-60,150 L40,245', stroke: INK, 'stroke-width': 66, 'stroke-linecap': 'round' }, B.shin);
  el('path', { d: 'M-60,150 L40,245', stroke: SKIN, 'stroke-width': 58, 'stroke-linecap': 'round' }, B.shin);
  B.foot = el('ellipse', { cx: 82, cy: 254, rx: 46, ry: 26, fill: SKIN, stroke: INK, 'stroke-width': 4, transform: 'rotate(15 82 254)' }, B.shin);
  [0, 1, 2, 3].forEach((k) => el('circle', { cx: 118 + k * 2, cy: 238 + k * 11, r: 7, fill: SKIN, stroke: INK, 'stroke-width': 2.5 }, B.shin));
  pin(B.leg, 120, 170); pin(B.shin, -60, 150);
  // The head.
  B.head = el('g', {}, g);
  el('circle', { cx: -70, cy: -195, r: 158, fill: SKIN, stroke: INK, 'stroke-width': 4.5 }, B.head);
  el('path', { d: 'M-150,-330 C-90,-372 10,-360 50,-300', stroke: SKIN_D, 'stroke-width': 9, fill: 'none', 'stroke-linecap': 'round', opacity: 0.45 }, B.head);
  el('path', { d: 'M-96,-350 c-6,-30 26,-44 40,-24 c10,14 -6,30 -18,20', stroke: '#7A4A32', 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round' }, B.head);
  el('path', { d: 'M62,-205 c26,-14 40,20 18,40 c-8,8 -20,6 -22,-4', fill: SKIN, stroke: INK, 'stroke-width': 4 }, B.head);
  el('circle', { cx: -150, cy: -150, r: 26, fill: '#EE8577', opacity: 0.4 }, B.head);
  el('circle', { cx: -10, cy: -150, r: 24, fill: '#EE8577', opacity: 0.35 }, B.head);
  B.brows = el('path', { stroke: '#8A5236', 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round' }, B.head);
  // Eyes: closed until about week 26-28 (setEyes(k): 0 closed … 1 open), then open, with a blink.
  B.closed = el('g', {}, B.head);
  el('path', { d: 'M-152,-196 q20,16 40,0 M-56,-200 q20,16 40,0', stroke: INK, 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round' }, B.closed);
  [[-152, -196], [-56, -200]].forEach(([ex, ey]) => [0, 1, 2].forEach((k) => el('path', { d: `M${ex + 8 + k * 12},${ey + 10} l${-2 + k * 2},7`, stroke: INK, 'stroke-width': 3, 'stroke-linecap': 'round' }, B.closed)));
  B.open = el('g', { opacity: 0 }, B.head);
  B.pupils = [];
  [[-132, -196], [-36, -200]].forEach(([ex, ey]) => {
    el('ellipse', { cx: ex, cy: ey, rx: 19, ry: 22, fill: '#3A2016', stroke: INK, 'stroke-width': 3 }, B.open);
    B.pupils.push(el('circle', { cx: ex + 6, cy: ey - 8, r: 6.5, fill: '#FFFFFF' }, B.open));
  });
  el('path', { d: 'M-86,-178 q-6,20 8,22', stroke: SKIN_D, 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round' }, B.head);
  B.mouth = el('ellipse', { cx: -88, cy: -128, rx: 15, ry: 4, fill: '#9A3A32', stroke: INK, 'stroke-width': 3 }, B.head);
  B.smile = el('path', { d: 'M-112,-134 Q-88,-108 -62,-134', stroke: '#9A3A32', 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round', opacity: 0 }, B.head);
  B.ask = el('text', { x: 120, y: -330, 'font-family': 'Tiro', 'font-size': 120, fill: '#FFF4E2', stroke: INK, 'stroke-width': 4, opacity: 0 }, B.head);
  B.ask.textContent = '?';
  // The arm: shoulder, elbow, a hand near the mouth.
  B.arm = el('g', {}, g);
  B.armUnder = el('path', { stroke: INK, 'stroke-width': 62, 'stroke-linecap': 'round', fill: 'none' }, B.arm);
  B.armSkin = el('path', { stroke: SKIN, 'stroke-width': 54, 'stroke-linecap': 'round', fill: 'none' }, B.arm);
  B.hand = el('g', {}, B.arm);
  el('circle', { r: 30, fill: SKIN, stroke: INK, 'stroke-width': 4 }, B.hand);
  [-22, -8, 6, 20].forEach((dx, k) => el('ellipse', { cx: dx, cy: -28 + Math.abs(dx) * 0.2, rx: 8, ry: 12, fill: SKIN, stroke: INK, 'stroke-width': 2.5 }, B.hand));
  B.elbowPin = el('g', {}, B.arm);
  B.shoulderPin = el('g', {}, B.arm);
  pin(B.shoulderPin, -30, -20);
  // What the food builds: gold bones along the spine and limbs, and a swirl in the head (drawn in at "bones").
  B.build = el('g', { opacity: 0, filter: GLOW }, g);
  B.boneDots = [];
  const spine = el('path', { d: 'M-10,-40 C120,-70 200,80 130,180', fill: 'none' }, B.build);
  const sL = spine.getTotalLength();
  for (let s = 0; s < sL; s += 22) { const q = spine.getPointAtLength(s); B.boneDots.push(el('rect', { x: q.x - 9, y: q.y - 6, width: 18, height: 12, rx: 5, fill: '#FFE7A8', stroke: '#C98A1E', 'stroke-width': 2 }, B.build)); }
  [['M110,168 L-55,150', 6], ['M-55,150 L35,240', 5], ['M-20,-28 L-95,40', 4], ['M-95,40 L-150,-70', 4]].forEach(([d, n]) => {
    const p = el('path', { d, fill: 'none' }, B.build); const L = p.getTotalLength();
    for (let k = 0; k <= n; k++) { const q = p.getPointAtLength((k / n) * L); B.boneDots.push(el('circle', { cx: q.x, cy: q.y, r: 7, fill: '#FFE7A8', stroke: '#C98A1E', 'stroke-width': 2 }, B.build)); }
  });
  B.brain = el('path', { d: 'M-150,-260 c20,-50 90,-60 120,-20 c40,-30 100,0 90,50 c30,30 0,80 -40,70 c-20,40 -90,40 -110,0 c-50,10 -80,-60 -60,-100 M-90,-250 c20,20 -10,50 20,70 M-10,-240 c-10,30 30,40 10,80', fill: 'none', stroke: '#FFE7A8', 'stroke-width': 7, 'stroke-linecap': 'round' }, B.build);
  B.brainL = B.brain.getTotalLength();
  B.brain.setAttribute('stroke-dasharray', B.brainL);
})(W.baby);
// Arm from shoulder through elbow to hand; hand position animates.
function setArm(hx, hy) {
  const sx = -30, sy = -20, ex = -95 + (hx + 178) * 0.2, ey = 70 + (hy + 40) * 0.2;
  const d = `M${sx},${sy} L${ex},${ey} L${hx},${hy}`;
  B.armUnder.setAttribute('d', d); B.armSkin.setAttribute('d', d);
  B.hand.setAttribute('transform', `translate(${hx},${hy}) rotate(${-30 + (hy + 95) * 0.2})`);
  B.elbowPin.innerHTML = ''; pin(B.elbowPin, ex, ey);
}
// The cord (नाल): a twisted golden string from the baby's belly to the placenta. It sways like a puppet string.
W.cordUnder = el('path', { fill: 'none', stroke: INK, 'stroke-width': 42, 'stroke-linecap': 'round' }, W.cam);
W.cord = el('path', { fill: 'none', stroke: '#E2A93E', 'stroke-width': 34, 'stroke-linecap': 'round' }, W.cam);
W.cordTwist = el('path', { fill: 'none', stroke: '#FBE2A0', 'stroke-width': 30, 'stroke-dasharray': '9 22', 'stroke-linecap': 'round' }, W.cam);
W.cordGlow = el('path', { fill: 'none', stroke: '#FFE7A8', 'stroke-width': 70, 'stroke-linecap': 'round', opacity: 0, filter: SOFT }, W.cam);
W.flow = [];
for (let i = 0; i < 18; i++) W.flow.push(el('circle', { r: i % 3 ? 11 : 9, fill: i % 3 ? GOLD : '#DDF1FF', stroke: INK, 'stroke-width': 2.5, opacity: 0, filter: GLOW }, W.cam));
const cordPath = (t) => {
  const s = Math.sin(t * 0.9) * 22, c = Math.cos(t * 0.7) * 18;
  return `M${BABY.x - 100},${BABY.y + 62} C${BABY.x - 230 + s},${BABY.y + 300} ${BABY.x + 260 + c},${BABY.y + 380} ${BABY.x + 300},${BABY.y + 120} S${PL.x - 150 - s},${PL.y + 170} ${PL.x - 112},${PL.y + 58}`;
};

W.front = el('g', {}, W.cam);

// ---------------- the shadow play: the mother's world on the womb wall ----------------
const S = { root: el('g', { opacity: 0 }) };
S.cam = el('g', {}, S.root);
el('rect', { x: -400, y: -400, width: 1900, height: 2700, fill: radial('screen', [[0, '#FFE7C4'], [0.6, '#F7BE98'], [1, '#D9786C']], '50%', '48%', '62%') }, S.cam);
dotsAlong(S.cam, 'M-50,520 Q540,330 1130,520', '#FFF4E2', 24, 4, 0.8);
dotsAlong(S.cam, 'M-50,1620 Q540,1800 1130,1620', '#FFF4E2', 24, 4, 0.8);
S.lamp = el('circle', { cx: 540, cy: 620, r: 420, fill: '#FFF3D6', opacity: 0.55, filter: SOFT }, S.cam);
S.figs = el('g', { filter: SHADOWBLUR }, S.cam);
// The mother, seated on the floor, facing right, her pallu over her head, a round belly. arm and roti are posed by the episode.
const shade = { fill: SHADE, opacity: 0.78 };
function maSeated(parent, x, y, sc = 1.45, { thali = true } = {}) {
  const g = el('g', { transform: `translate(${x},${y}) scale(${sc})` }, parent);
  el('ellipse', { cx: 30, cy: -28, rx: 175, ry: 46, ...shade }, g);
  el('path', { d: 'M-62,-60 C-84,-180 -64,-262 -12,-282 L34,-282 C64,-252 72,-204 62,-176 C150,-160 156,-70 92,-52Z', ...shade }, g);
  el('rect', { x: -2, y: -300, width: 34, height: 30, ...shade }, g);
  el('circle', { cx: 18, cy: -332, r: 52, ...shade }, g);
  el('path', { d: 'M66,-346 l18,14 l-16,6Z', ...shade }, g);
  el('path', { d: 'M-40,-372 C0,-404 60,-394 76,-352 L62,-346 C42,-380 0,-386 -28,-360 C-72,-300 -92,-200 -78,-90 L-98,-90 C-114,-222 -82,-332 -40,-372Z', ...shade }, g);
  const arm = el('path', { stroke: SHADE, 'stroke-width': 26, 'stroke-linecap': 'round', fill: 'none', opacity: 0.78 }, g);
  const roti = el('circle', { r: 16, ...shade }, g);
if (thali) {
    el('ellipse', { cx: 210, cy: -34, rx: 115, ry: 22, ...shade }, g);
    [[160, -54], [215, -58], [265, -52]].forEach(([x, y]) => el('ellipse', { cx: x, cy: y, rx: 26, ry: 14, ...shade }, g));
  }
  return { g, arm, roti, x, y, sc };
}
// Papa, seated on a stool, facing left. His arm (a path) is posed by the episode.
function paSeated(parent, x, y, sc = 1.45) {
  const g = el('g', { transform: `translate(${x},${y}) scale(${sc})`, opacity: 0 }, parent);
  el('path', { d: 'M-8,-306 C-52,-302 -74,-272 -72,-226 C-70,-170 -78,-110 -70,-56 L66,-56 C74,-120 74,-200 64,-250 C56,-290 30,-306 -8,-306Z', ...shade }, g);
  el('path', { d: 'M-70,-74 L-168,-70 C-190,-68 -194,-34 -172,-28 L-60,-30Z', ...shade }, g);
  el('path', { d: 'M-186,-56 L-150,-56 L-146,-6 L-188,-6Z', ...shade }, g);
  el('ellipse', { cx: -184, cy: -4, rx: 30, ry: 9, ...shade }, g);
  el('rect', { x: -50, y: -32, width: 110, height: 32, rx: 6, ...shade }, g);
  el('rect', { x: -16, y: -326, width: 30, height: 26, ...shade }, g);
  el('circle', { cx: 0, cy: -360, r: 50, ...shade }, g);
  el('path', { d: 'M-46,-372 C-40,-412 30,-420 50,-380 C56,-366 54,-350 48,-340 C40,-378 0,-392 -46,-372Z', ...shade }, g);
  el('path', { d: 'M-48,-366 l-14,14 l13,4Z', ...shade }, g);
  el('path', { d: 'M-46,-338 q-10,6 -20,0', stroke: SHADE, 'stroke-width': 6, fill: 'none', opacity: 0.78 }, g);
  el('ellipse', { cx: 34, cy: -356, rx: 9, ry: 13, ...shade }, g);
  const arm = el('path', { stroke: SHADE, 'stroke-width': 26, 'stroke-linecap': 'round', fill: 'none', opacity: 0.78 }, g);
  return { g, arm, x, y, sc };
}
// ---------------- grain ----------------
(function grain() {
  const c = document.createElement('canvas'); c.width = 540; c.height = 960;
  const g = c.getContext('2d'), im = g.createImageData(540, 960);
  for (let i = 0; i < im.data.length; i += 4) { const v = 200 + Math.random() * 55; im.data[i] = v; im.data[i + 1] = v * 0.97; im.data[i + 2] = v * 0.92; im.data[i + 3] = 255; }
  g.putImageData(im, 0, 0);
  const d = document.getElementById('grain'); d.style.backgroundImage = `url(${c.toDataURL()})`; d.style.backgroundSize = '1080px 1920px';
})();

// ---------------- drawing each scene ----------------
// Each scene returns its light: [x, y, radius] on screen, where the eye should go.
function shoot(cam, z, cx, cy) { cam.setAttribute('transform', `translate(540,960) scale(${z}) translate(${-cx},${-cy})`); return (x, y) => [540 + (x - cx) * z, 960 + (y - cy) * z]; }
// The womb's own life, every frame: specks drift, the baby floats and breathes, the cord sways, the placenta pulses.
function wombBase(t) {
  W.specks.forEach((s) => { s.c.setAttribute('cx', s.x + Math.sin(t * 0.4 * s.s + s.p) * 30); s.c.setAttribute('cy', s.y + Math.cos(t * 0.3 * s.s + s.p) * 40); });
  const bob = Math.sin(t * 1.1) * 10, rot = Math.sin(t * 0.6) * 2.5;
  W.baby.setAttribute('transform', `translate(${BABY.x},${BABY.y + bob}) rotate(${rot})`);
  const cp = cordPath(t);
  [W.cordUnder, W.cord, W.cordTwist, W.cordGlow].forEach((p) => p.setAttribute('d', cp));
  W.cordTwist.setAttribute('stroke-dashoffset', (-t * 6).toFixed(1));
  W.placenta.setAttribute('transform', `translate(${PL.x},${PL.y}) scale(${1 + 0.03 * Math.sin(t * 2.4)})`);
  setArm(-178, -40); // the resting pose; an episode moves the arm after this
}
// Gold food and pale-blue oxygen running down the cord from the placenta to the baby (on: 0 … 1).
// phase: how far the flow has run (in cord lengths); give it to slow the flow down without a jump.
function cordFlow(t, on, t0 = 0, phase = null) {
  const L = W.cord.getTotalLength();
  W.flow.forEach((d, i) => {
    const p = (((i / W.flow.length) + (phase === null ? (t - t0) * 0.22 : phase)) % 1 + 1) % 1;
    const q = W.cord.getPointAtLength(L * (1 - p));
    d.setAttribute('cx', q.x); d.setAttribute('cy', q.y);
    d.setAttribute('opacity', clamp(on).toFixed(2));
  });
}
const kick = (k) => B.shin.setAttribute("transform", `rotate(${100 * k} -60 150)`);
function setEyes(k, t = 0) {
  const blink = k > 0.9 && (t % 3.6) < 0.14;
  B.closed.setAttribute('opacity', (blink ? 1 : 1 - k).toFixed(2));
  B.open.setAttribute('opacity', (blink ? 0 : k).toFixed(2));
}

// ---------------- frame ----------------
const capEl = document.getElementById('cap'), spotEl = document.getElementById('spot');
const endEl = document.getElementById('endcard'), badgeEl = document.getElementById('badge');
function caption(t) {
  const l = TL.find((x) => t >= x.start && t < x.end + 0.15);
  if (!l || t >= END_START) { capEl.style.opacity = 0; return; }
  const html = l.text.replace(l.key, `<span class="k">${l.key}</span>`);
  if (capEl.dataset.line !== String(l.start)) { capEl.innerHTML = html; capEl.dataset.line = String(l.start); }
  capEl.style.top = `${CAP_Y[l.scene]}px`;
  const k = clamp((t - l.start) / 0.2);
  capEl.style.opacity = k;
  capEl.style.transform = `translateY(${(1 - k) * 12}px)`;
}
function runReel(SCENES) {
  const SCENE_ROOT = Object.fromEntries(Object.keys(SCENES).map((k) => [k, SCENES[k].root]));
  window.render = function (t) {
  let light = null, best = 0;
  for (const [name, root] of Object.entries(SCENE_ROOT)) {
    let o = 0;
    for (const r of RUNS) if (r.scene === name) {
      const fi = r.start <= 0 ? 1 : clamp((t - (r.start - 0.35)) / 0.7);
      const fo = clamp(((r.end + 0.35) - t) / 0.7);
      o = Math.max(o, Math.min(fi, fo));
    }
    root.setAttribute('opacity', o.toFixed(3));
    root.style.display = o > 0 ? '' : 'none';
    if (o > 0) {
      const l = SCENES[name].draw(t);
      if (o > best) { best = o; light = l; }
    }
  }
  const end = clamp((t - END_START) / 0.6);
  endEl.style.opacity = end;
  badgeEl.style.opacity = 1 - end;
  if (light) {
    const [x, y, r] = light;
    spotEl.style.background = `radial-gradient(circle at ${x}px ${y}px, rgba(40,10,6,0) ${r * 0.55}px, rgba(40,10,6,.38) ${r * 1.35}px)`;
  }
  spotEl.style.opacity = 1 - end;
  caption(t);
};
  window.render(0);
}

// ---------------- more of the mother's world, as shadows ----------------
// Night on the wall: the screen cools to indigo and a moon rises (setNight(k): 0 day … 1 night).
S.night = el('rect', { x: -400, y: -400, width: 1900, height: 2700, fill: '#1E2A44', opacity: 0 });
S.cam.insertBefore(S.night, S.lamp);
S.moon = el('g', { opacity: 0 });
S.cam.insertBefore(S.moon, S.lamp);
el('circle', { cx: 820, cy: 560, r: 120, fill: '#FFF1C8', opacity: 0.35, filter: SOFT }, S.moon);
el('circle', { cx: 820, cy: 560, r: 62, fill: '#FFF4D6', stroke: '#E2C27A', 'stroke-width': 3 }, S.moon);
el('circle', { cx: 846, cy: 544, r: 56, fill: '#2A3656', opacity: 0.9 }, S.moon);
for (let i = 0; i < 14; i++) el('circle', { cx: 80 + rnd() * 920, cy: 480 + rnd() * 380, r: 2 + rnd() * 3, fill: '#FFF4D6', opacity: 0.8 }, S.moon);
function setNight(k) {
  S.night.setAttribute('opacity', (0.62 * k).toFixed(2));
  S.moon.setAttribute('opacity', k.toFixed(2));
  S.lamp.setAttribute('fill', k > 0.5 ? '#C9D6FF' : '#FFF3D6');
}
// A bed (a charpai: wooden frame, woven top) under the lying mother.
function bedShadow(parent, x, y, sc = 1.45) {
  const g = el('g', { transform: `translate(${x},${y}) scale(${sc})` }, parent);
  el('rect', { x: -330, y: 0, width: 660, height: 26, rx: 6, ...shade }, g);
  [[-320, 26], [300, 26]].forEach(([lx, ly]) => el('rect', { x: lx, y: ly, width: 22, height: 90, ...shade }, g));
  el('ellipse', { cx: -270, cy: -12, rx: 70, ry: 24, ...shade }, g);
  return g;
}
// The mother lying down, facing right: on her back (belly up) or on her side (knees bent, belly forward).
// pose(k): 0 on her back … 1 on her side. pillow(k): a pillow between her knees.
function maLying(parent, x, y, sc = 1.45) {
  const g = el('g', { transform: `translate(${x},${y}) scale(${sc})` }, parent);
  const back = el('g', {}, g), side = el('g', {}, g);
  el('circle', { cx: -268, cy: -54, r: 44, ...shade }, back);
  el('path', { d: 'M-230,-70 C-160,-92 -110,-86 -70,-80 C-40,-170 90,-170 120,-80 C190,-70 260,-62 300,-56 L306,-34 C330,-60 330,-10 300,-8 L-230,-8Z', ...shade }, back);
  el('path', { d: 'M-300,-80 C-280,-120 -230,-112 -214,-84 L-232,-62Z', ...shade }, back);
  // On her side, seen from the front: shoulder up high, a dip at the waist, the hip up high, knees bent forward.
  el('circle', { cx: -262, cy: -58, r: 44, ...shade }, side);
  el('path', { d: 'M-226,-58 C-210,-124 -140,-154 -96,-120 C-66,-96 -36,-72 0,-72 C36,-72 60,-156 122,-152 C180,-148 200,-100 198,-72 C236,-74 274,-52 266,-16 L252,-8 L-230,-8 C-246,-24 -240,-44 -226,-58Z', ...shade }, side);
  el('path', { d: 'M-112,-112 C-84,-64 -64,-34 -46,-8', stroke: SHADE, 'stroke-width': 24, fill: 'none', 'stroke-linecap': 'round', opacity: 0.78 }, side);
  el('path', { d: 'M-296,-82 C-280,-124 -226,-116 -212,-88 L-230,-66Z', ...shade }, side);
  const pillow = el('ellipse', { cx: 226, cy: -46, rx: 44, ry: 20, fill: '#8A6A50', stroke: SHADE, 'stroke-width': 4, opacity: 0 }, side);
  return {
    g,
    pose(k) {
      back.setAttribute('opacity', (1 - ease(k * 1.6 - 0.3)).toFixed(2));
      side.setAttribute('opacity', ease(k * 1.6 - 0.3).toFixed(2));
      back.setAttribute('transform', `rotate(${-6 * Math.sin(k * Math.PI)} 0 -40)`);
      side.setAttribute('transform', `rotate(${6 * Math.sin(k * Math.PI)} 0 -40)`);
    },
    pillow(k) { pillow.setAttribute('opacity', (0.9 * k).toFixed(2)); },
  };
}
// The mother standing, facing right, her pallu over her head; holding a phone to her ear and a bag (go(k): 0 … 1).
function maStanding(parent, x, y, sc = 1.3) {
  const g = el('g', { transform: `translate(${x},${y}) scale(${sc})` }, parent);
  el('path', { d: 'M-50,-420 C-70,-330 -80,-180 -96,0 L96,0 C86,-120 80,-200 70,-250 C120,-270 120,-340 60,-360 C56,-390 40,-420 -50,-420Z', ...shade }, g);
  el('circle', { cx: 0, cy: -470, r: 50, ...shade }, g);
  el('path', { d: 'M46,-482 l18,14 l-16,6Z', ...shade }, g);
  el('path', { d: 'M-56,-500 C-20,-540 50,-530 58,-488 L44,-484 C30,-512 -10,-516 -40,-494 C-80,-420 -100,-300 -100,-170 L-118,-170 C-120,-320 -96,-440 -56,-500Z', ...shade }, g);
  const arm = el('path', { stroke: SHADE, 'stroke-width': 26, 'stroke-linecap': 'round', fill: 'none', opacity: 0.78 }, g);
  const phone = el('rect', { width: 22, height: 40, rx: 5, ...shade }, g);
  const bag = el('g', {}, g);
  el('path', { d: 'M-40,-250 L-70,-140', stroke: SHADE, 'stroke-width': 7, opacity: 0.78 }, bag);
  el('rect', { x: -100, y: -150, width: 70, height: 60, rx: 10, ...shade }, bag);
  return {
    g,
    go(k, t) {
      const hx = lerp(70, 40, k), hy = lerp(-250, -470, k);
      arm.setAttribute('d', `M20,-400 Q${lerp(90, 70, k)},${lerp(-330, -420, k)} ${hx},${hy}`);
      phone.setAttribute('x', hx - 4); phone.setAttribute('y', hy - 26); phone.setAttribute('opacity', (0.78 * k).toFixed(2));
      bag.setAttribute('opacity', k.toFixed(2));
    },
  };
}
// A doorway on the wall, and a clock with moving hands.
function doorShadow(parent, x, y, sc = 1.45) {
  const g = el('g', { transform: `translate(${x},${y}) scale(${sc})` }, parent);
  el('path', { d: 'M-90,0 L-90,-380 C-90,-440 90,-440 90,-380 L90,0 L70,0 L70,-370 C70,-418 -70,-418 -70,-370 L-70,0Z', ...shade }, g);
  return g;
}
function clockShadow(parent, x, y, r = 70) {
  const g = el('g', { transform: `translate(${x},${y})` }, parent);
  el('circle', { r, fill: 'none', stroke: SHADE, 'stroke-width': 12, opacity: 0.78 }, g);
  for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; el('circle', { cx: Math.cos(a) * r * 0.78, cy: Math.sin(a) * r * 0.78, r: 4, fill: SHADE, opacity: 0.78 }, g); }
  const hh = el('line', { x1: 0, y1: 0, stroke: SHADE, 'stroke-width': 10, 'stroke-linecap': 'round', opacity: 0.78 }, g);
  const mh = el('line', { x1: 0, y1: 0, stroke: SHADE, 'stroke-width': 7, 'stroke-linecap': 'round', opacity: 0.78 }, g);
  return {
    g,
    set(hours) {
      const a = (hours / 12) * Math.PI * 2 - Math.PI / 2, b = (hours % 1) * Math.PI * 2 - Math.PI / 2;
      hh.setAttribute('x2', Math.cos(a) * r * 0.45); hh.setAttribute('y2', Math.sin(a) * r * 0.45);
      mh.setAttribute('x2', Math.cos(b) * r * 0.7); mh.setAttribute('y2', Math.sin(b) * r * 0.7);
    },
  };
}
// Rings spreading from a point: a kick, a tap, a sound. k: 0 … 1 through one ring's life.
function ripples(parent, color = '#FFE7A8', n = 3) {
  const rs = [];
  for (let i = 0; i < n; i++) rs.push(el('circle', { fill: 'none', stroke: color, 'stroke-width': 8, opacity: 0, filter: GLOW }, parent));
  return {
    at(x, y, k, size = 160) {
      rs.forEach((c, i) => {
        const kk = clamp(k * 1.4 - i * 0.2);
        c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('r', (20 + size * kk).toFixed(1));
        c.setAttribute('opacity', (kk > 0 && kk < 1 ? (1 - kk) * 0.9 : 0).toFixed(2));
      });
    },
  };
}

// ---------------- the family, for the comic ("masti") episodes ----------------
// Papa lying on his back on his own charpai, head to the left, a big paunch; snores (snore(t, on)).
function papaLying(parent, x, y, sc = 1.2) {
  const g = el('g', { transform: `translate(${x},${y}) scale(${sc})` }, parent);
  el('circle', { cx: -262, cy: -50, r: 46, ...shade }, g);
  el('path', { d: 'M-300,-60 C-296,-100 -240,-108 -224,-80Z', ...shade }, g);
  el('path', { d: 'M-228,-66 C-170,-80 -120,-78 -80,-74 C-60,-190 110,-190 130,-74 C190,-66 260,-58 300,-52 L306,-30 C332,-56 330,-8 300,-8 L-228,-8Z', ...shade }, g);
  el('path', { d: 'M-232,-40 l-30,-6', stroke: SHADE, 'stroke-width': 6, opacity: 0.78 }, g);
  const mouth = el('ellipse', { cx: -232, cy: -30, rx: 8, ry: 4, fill: '#2A120C', opacity: 0.8 }, g);
  return {
    g,
    belly(k) { g.setAttribute('transform', `translate(${x},${y - 4 * k}) scale(${sc},${sc * (1 + 0.02 * k)})`); },
    mouth,
    // Where his mouth and his paunch are, in the scene.
    at: { mouth: [x - 232 * sc, y - 34 * sc], belly: [x + 25 * sc, y - 170 * sc] },
  };
}
// Dadi standing, a little bent, pallu over her head, a stick in one hand; the other hand raised to make her point.
function dadiStanding(parent, x, y, sc = 1.25, facing = -1) {
  const g = el('g', { transform: `translate(${x},${y}) scale(${sc * facing},${sc})` }, parent);
  el('path', { d: 'M-40,-380 C-70,-320 -84,-160 -90,0 L86,0 C84,-140 72,-260 56,-330 C40,-376 10,-392 -40,-380Z', ...shade }, g);
  el('circle', { cx: 38, cy: -410, r: 44, ...shade }, g);
  el('path', { d: 'M80,-418 l14,10 l-13,6Z', ...shade }, g);
  el('path', { d: 'M-10,-446 C24,-476 80,-466 88,-428 L74,-424 C62,-450 24,-454 0,-436 C-40,-380 -60,-280 -62,-150 L-80,-150 C-80,-290 -56,-400 -10,-446Z', ...shade }, g);
  el('path', { d: 'M50,-300 L120,-180 M120,-180 L130,0', stroke: SHADE, 'stroke-width': 12, 'stroke-linecap': 'round', fill: 'none', opacity: 0.78 }, g);
  const arm = el('path', { stroke: SHADE, 'stroke-width': 22, 'stroke-linecap': 'round', fill: 'none', opacity: 0.78 }, g);
  return {
    g,
    point(k, t) {
      const wag = k > 0.5 ? Math.sin(t * 10) * 10 : 0;
      arm.setAttribute('d', `M20,-330 Q${lerp(60, 110, k)},${lerp(-260, -390, k)} ${lerp(70, 120, k) + wag},${lerp(-200, -470, k)}`);
    },
  };
}
// A samosa, in colour (papa's paunch is full of them).
function samosa(parent) {
  const g = el('g', {}, parent);
  el('path', { d: 'M0,-44 L46,34 L-46,34Z', fill: '#D9932E', stroke: INK, 'stroke-width': 4, 'stroke-linejoin': 'round' }, g);
  el('path', { d: 'M0,-30 L30,26 M-14,0 L14,0', stroke: '#B8701E', 'stroke-width': 3 }, g);
  return g;
}
// A traffic light on a pole, for the jam on the cord. set(red) : true red, false green.
function trafficLight(parent) {
  const g = el('g', { filter: CUT }, parent);
  el('rect', { x: -6, y: 60, width: 12, height: 200, fill: '#4A4A52', stroke: INK, 'stroke-width': 3 }, g);
  el('rect', { x: -40, y: -70, width: 80, height: 140, rx: 16, fill: '#2E2E36', stroke: INK, 'stroke-width': 4 }, g);
  const red = el('circle', { cy: -32, r: 24, fill: '#5A1E1E' }, g), green = el('circle', { cy: 32, r: 24, fill: '#1E3A1E' }, g);
  return {
    g,
    set(isRed) {
      red.setAttribute('fill', isRed ? '#FF3A2E' : '#5A1E1E'); red.setAttribute('filter', isRed ? GLOW : '');
      green.setAttribute('fill', isRed ? '#1E3A1E' : '#3AE05A'); green.setAttribute('filter', isRed ? '' : GLOW);
    },
  };
}
// Comic text that pops up and floats (पीं-पीं!, खर्र…, धप!).
function popText(parent, text, size = 80, color = '#FFF4E2') {
  const tx = el('text', { 'font-family': 'Tiro', 'font-size': size, fill: color, stroke: INK, 'stroke-width': 4, opacity: 0, 'text-anchor': 'middle', 'paint-order': 'stroke' }, parent);
  tx.textContent = text;
  return {
    tx,
    at(x, y, k) { tx.setAttribute('x', x); tx.setAttribute('y', y - 40 * k); tx.setAttribute('opacity', (k > 0 && k < 1 ? Math.sin(k * Math.PI) : 0).toFixed(2)); tx.setAttribute('transform', `rotate(${-6 + 12 * k} ${x} ${y})`); },
  };
}
