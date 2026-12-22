/* Shared kit for the temple-secrets series "मंदिर का रहस्य: सच या मान्यता?" (docs/reels/mandir-rahasya).
   An episode's reel.html defines VARIANT, BEATS, CAP_Y and EP, loads this file, draws its own scenes and calls runReel(SCENES).
   Timeline, captions, camera and light come from the pregnancy series' kit; temples, the mystery meter, the countdown
   and the verdict stamp are this series' own. */
const FPS = 30, LEAD = 0.4, END_LEN = (window.EP && EP.endLen) || 3.2;
const SPOKEN = window.LINE_DURATIONS;
let cursor = LEAD;
const TL = BEATS.map((b, i) => {
  const words = (b.text || b.bubble || '').split(/\s+/).filter(Boolean).length;
  const d = SPOKEN ? SPOKEN[i] + (/[।!?…—]\s*$/.test(b.text) ? 0.45 : 0.05) + (b.silence ? 0.6 : 0) : Math.max(1.6, words * 0.42 + 0.4);
  // hold: a beat that lasts at least this long whatever is said (the countdown, the pause before the verdict).
  const dd = b.hold ? Math.max(d, b.hold) : d;
  const item = { ...b, start: +cursor.toFixed(2), end: +(cursor + dd).toFixed(2) };
  cursor += dd;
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

const INK = '#2E2218';
const SKIN = '#C9905F', SKIN_D = '#A9733F';
const GOLD = '#F4C452', SHADE = '#1E1410';
// The series palette: night indigo and lamp gold, stone, saffron, kumkum.
const NIGHT = '#1E2A44', NIGHT_D = '#121A30', STONE = '#C9B08A', STONE_D = '#8A7458', SAFFRON = '#D9772B', KUMKUM = '#A3362B', CREAM = '#EFE3C4';


// ---------------- grain ----------------
(function grain() {
  const c = document.createElement('canvas'); c.width = 540; c.height = 960;
  const g = c.getContext('2d'), im = g.createImageData(540, 960);
  for (let i = 0; i < im.data.length; i += 4) { const v = 200 + Math.random() * 55; im.data[i] = v; im.data[i + 1] = v * 0.97; im.data[i + 2] = v * 0.92; im.data[i + 3] = 255; }
  g.putImageData(im, 0, 0);
  const d = document.getElementById('grain'); d.style.backgroundImage = `url(${c.toDataURL()})`; d.style.backgroundSize = '1080px 1920px';
})();


// ---------------- drawing each scene ----------------
function shoot(cam, z, cx, cy) { cam.setAttribute('transform', `translate(540,960) scale(${z}) translate(${-cx},${-cy})`); return (x, y) => [540 + (x - cx) * z, 960 + (y - cy) * z]; }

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


// ---------------- frame ----------------
const capEl = document.getElementById('cap'), spotEl = document.getElementById('spot');
const endEl = document.getElementById('endcard'), badgeEl = document.getElementById('badge');
function caption(t) {
  const l = TL.find((x) => t >= x.start && t < x.end + 0.15);
  if (!l || t >= END_START) { capEl.style.opacity = 0; if (window.chachaBubble) chachaBubble(null, t); return; }
  if (l.bubble) { capEl.style.opacity = 0; capEl.dataset.line = ''; if (window.chachaBubble) chachaBubble(l, t); return; }
  if (window.chachaBubble) chachaBubble(null, t);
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


// ---------------- the series' own pieces ----------------
// A night sky with stars and a few lamps: the series' home ground, behind every temple.
function nightSky(parent, { stars = 70, horizon = 1500 } = {}) {
  const g = el('g', {}, parent);
  el('rect', { x: -600, y: -600, width: 2300, height: 3200, fill: radial(`sky${rnd().toFixed(6).slice(2)}`, [[0, '#33476E'], [0.55, '#1E2A44'], [1, '#0E1426']], '50%', '35%', '70%') }, g);
  const tw = [];
  for (let i = 0; i < stars; i++) tw.push({ c: el('circle', { cx: -200 + rnd() * 1480, cy: -200 + rnd() * (horizon - 300), r: 1.5 + rnd() * 3, fill: '#FFF4D6' }, g), p: rnd() * 6 });
  el('path', { d: `M-600,${horizon} Q540,${horizon - 60} 1700,${horizon} L1700,2600 L-600,2600Z`, fill: '#2A2418' }, g);
  dotsAlong(g, `M-600,${horizon} Q540,${horizon - 60} 1700,${horizon}`, '#8A7458', 26, 3, 0.6);
  return { g, twinkle(t) { tw.forEach((s) => s.c.setAttribute('opacity', (0.45 + 0.55 * Math.abs(Math.sin(t * 0.8 + s.p))).toFixed(2))); } };
}
// A north-Indian (Nagara) temple: plinth, a hall (mandapa) with pillars, a curved tower (shikhara) with stone
// courses, the ribbed amalaka on top, a kalash and a saffron flag. Origin at the middle of the plinth's base.
function nagaraTemple(parent, sc = 1, { flag = true } = {}) {
  const g = el('g', { 'data-cut': 1 }, parent);
  const stone = { fill: STONE, stroke: INK, 'stroke-width': 4 / sc, 'stroke-linejoin': 'round' };
  el('path', { d: 'M-330,0 L330,0 L310,-50 L-310,-50Z', ...stone }, g);
  el('path', { d: 'M-300,-50 L300,-50 L285,-80 L-285,-80Z', fill: STONE_D, stroke: INK, 'stroke-width': 4 / sc }, g);
  // the hall
  el('path', { d: 'M-300,-80 L-60,-80 L-60,-220 L-300,-220Z', ...stone }, g);
  [-280, -220, -160, -100].forEach((x) => el('rect', { x, y: -210, width: 22, height: 128, fill: STONE_D, stroke: INK, 'stroke-width': 3 / sc }, g));
  el('path', { d: 'M-320,-220 L-40,-220 L-90,-300 L-270,-300Z', ...stone }, g);
  el('path', { d: 'M-250,-300 L-110,-300 L-180,-360Z', ...stone }, g);
  // the sanctum and its tower
  el('path', { d: 'M-70,-80 L230,-80 L230,-250 L-70,-250Z', ...stone }, g);
  el('path', { d: 'M40,-160 C40,-200 120,-200 120,-160 L120,-80 L40,-80Z', fill: '#2A1A10', stroke: INK, 'stroke-width': 3 / sc }, g);
  el('path', { d: 'M-80,-250 C-80,-430 -20,-560 80,-640 C180,-560 240,-430 240,-250Z', ...stone }, g);
  for (let k = 1; k < 9; k++) { const y = -250 - k * 42, w = 160 * Math.sqrt(1 - Math.pow(k / 9.4, 2)) ; el('path', { d: `M${80 - w},${y} Q80,${y - 8} ${80 + w},${y}`, stroke: STONE_D, 'stroke-width': 4 / sc, fill: 'none' }, g); }
  el('path', { d: 'M80,-260 L80,-620', stroke: STONE_D, 'stroke-width': 6 / sc, opacity: 0.6 }, g);
  el('ellipse', { cx: 80, cy: -648, rx: 54, ry: 16, fill: STONE_D, stroke: INK, 'stroke-width': 4 / sc }, g);
  for (let k = -4; k <= 4; k++) el('path', { d: `M${80 + k * 11},-662 L${80 + k * 11},-634`, stroke: INK, 'stroke-width': 2 / sc, opacity: 0.5 }, g);
  el('path', { d: 'M66,-664 C60,-700 100,-700 94,-664Z', fill: GOLD, stroke: INK, 'stroke-width': 3 / sc }, g);
  el('circle', { cx: 80, cy: -706, r: 9, fill: GOLD, stroke: INK, 'stroke-width': 3 / sc }, g);
  let flagEl = null;
  if (flag) {
    el('path', { d: 'M80,-710 L80,-800', stroke: INK, 'stroke-width': 5 / sc }, g);
    flagEl = el('path', { fill: SAFFRON, stroke: INK, 'stroke-width': 3 / sc }, g);
  }
  dotsAlong(g, 'M-330,-6 L330,-6', CREAM, 18, 3, 0.7);
  dotsAlong(g, 'M-80,-256 C-80,-430 -20,-560 80,-640 C180,-560 240,-430 240,-256', CREAM, 22, 3, 0.55);
  g.setAttribute('transform', `scale(${sc})`);
  return {
    g,
    wave(t, dir = 1) { if (flagEl) flagEl.setAttribute('d', `M80,-800 Q${80 + dir * 40},${-790 + Math.sin(t * 6) * 8} ${80 + dir * 90},${-780 + Math.sin(t * 6 + 1) * 10} L80,-750Z`); },
  };
}
// A south-Indian (Dravida) vimana: a stepped pyramid of tiers, a dome on top, a kalash. Origin at the base middle.
function dravidaTemple(parent, sc = 1, tiers = 7) {
  const g = el('g', { 'data-cut': 1 }, parent);
  const stone = { fill: STONE, stroke: INK, 'stroke-width': 4 / sc, 'stroke-linejoin': 'round' };
  el('path', { d: 'M-300,0 L300,0 L290,-60 L-290,-60Z', ...stone }, g);
  el('path', { d: 'M-250,-60 L250,-60 L250,-260 L-250,-260Z', ...stone }, g);
  [-200, -120, -40, 40, 120, 200].forEach((x) => el('rect', { x: x - 12, y: -240, width: 24, height: 170, fill: STONE_D, stroke: INK, 'stroke-width': 3 / sc }, g));
  let y = -260, w = 260;
  for (let k = 0; k < tiers; k++) {
    const h = 64 - k * 3, nw = w - 30;
    el('path', { d: `M${-w},${y} L${w},${y} L${nw},${y - h} L${-nw},${y - h}Z`, ...stone }, g);
    for (let x = -nw + 30; x < nw - 20; x += 46) el('path', { d: `M${x},${y - 8} l12,-${h - 24} l12,${h - 24}Z`, fill: STONE_D, opacity: 0.7 }, g);
    y -= h; w = nw - 6;
  }
  el('path', { d: `M${-w + 20},${y} C${-w + 20},${y - 130} ${w - 20},${y - 130} ${w - 20},${y}Z`, ...stone }, g);
  el('path', { d: `M-12,${y - 96} C-16,${y - 140} 16,${y - 140} 12,${y - 96}Z`, fill: GOLD, stroke: INK, 'stroke-width': 3 / sc }, g);
  dotsAlong(g, 'M-300,-6 L300,-6', CREAM, 18, 3, 0.7);
  g.setAttribute('transform', `scale(${sc})`);
  return { g, top: y - 140 };
}
// The mystery meter: a folk-ornamented dial from "मान्यता" (left) to "सच" (right); the needle swings while
// we guess, then settles on the verdict. set(t, v, settled): v in -1 … 1.
function mysteryMeter(parent) {
  const g = el('g', { opacity: 0 }, parent);
  el('path', { d: 'M-260,0 A260,260 0 0 1 260,0 Z', fill: '#2A2418', stroke: GOLD, 'stroke-width': 8 }, g);
  const seg = [['#5A4A9A', -180, -120], ['#D9772B', -120, -60], ['#3E8A5A', -60, 0]];
  seg.forEach(([c, a0, a1]) => {
    const p = (a) => `${Math.cos((a * Math.PI) / 180) * 220},${Math.sin((a * Math.PI) / 180) * 220}`;
    const q = (a) => `${Math.cos((a * Math.PI) / 180) * 150},${Math.sin((a * Math.PI) / 180) * 150}`;
    el('path', { d: `M${p(a0)} A220,220 0 0 1 ${p(a1)} L${q(a1)} A150,150 0 0 0 ${q(a0)}Z`, fill: c, stroke: INK, 'stroke-width': 3 }, g);
  });
  [['मान्यता', -150], ['आधा सच', -90], ['सच', -30]].forEach(([s, a]) => {
    const tx = el('text', { x: Math.cos((a * Math.PI) / 180) * 290, y: Math.sin((a * Math.PI) / 180) * 290 + 14, 'text-anchor': 'middle', 'font-family': 'Mukta', 'font-weight': 700, 'font-size': 38, fill: CREAM }, g);
    tx.textContent = s;
  });
  dotsAlong(g, 'M-250,-4 A250,250 0 0 1 250,-4', GOLD, 22, 3.4);
  const needle = el('g', {}, g);
  el('path', { d: 'M-10,0 L0,-200 L10,0Z', fill: CREAM, stroke: INK, 'stroke-width': 3 }, needle);
  el('circle', { r: 22, fill: GOLD, stroke: INK, 'stroke-width': 4 }, g);
  return {
    g,
    set(t, v, settled) {
      const wob = settled ? Math.sin(t * 18) * 4 * Math.max(0, 1 - settled) : Math.sin(t * 7) * 70 + Math.sin(t * 13) * 18;
      const ang = settled ? lerp(wob, v * 60, ease(settled)) : wob;
      needle.setAttribute('transform', `rotate(${clamp(ang, -88, 88)})`);
    },
  };
}
// The verdict: a rubber stamp that slams down. kind: 'sach' | 'aadha' | 'manyata'.
function verdictStamp(parent, kind) {
  // galat: a physical claim that's false (the forward was wrong). Never used for a matter of faith: that's मान्यता.
  const [text, col] = { sach: ['सच', '#3E8A5A'], aadha: ['आधा सच', '#D9772B'], manyata: ['मान्यता', '#6A5AB0'], galat: ['ग़लत फ़ॉरवर्ड', '#B4362B'] }[kind];
  const g = el('g', { opacity: 0 }, parent);
  el('rect', { x: -300, y: -110, width: 600, height: 220, rx: 26, fill: '#FFF6E4', 'fill-opacity': 0.88, stroke: col, 'stroke-width': 18 }, g);
  el('rect', { x: -270, y: -82, width: 540, height: 164, rx: 16, fill: 'none', stroke: col, 'stroke-width': 5, 'stroke-dasharray': '14 10' }, g);
  const tx = el('text', { y: 44, 'text-anchor': 'middle', 'font-family': 'Tiro', 'font-size': text.length > 8 ? 84 : 130, fill: col }, g);
  tx.textContent = text;
  return {
    g,
    // k: 0 … 1 through the slam
    at(x, y, k, rot = -8) {
      const s = k <= 0 ? 0 : k < 0.35 ? lerp(2.4, 0.92, ease(k / 0.35)) : lerp(0.92, 1, ease((k - 0.35) / 0.3));
      g.setAttribute('transform', `translate(${x},${y}) rotate(${rot}) scale(${s})`);
      g.setAttribute('opacity', (k > 0 ? Math.min(1, k * 5) * 0.95 : 0).toFixed(2));
    },
  };
}
// The countdown before the verdict: "3 … 2 … 1", the viewer's moment to comment their guess.
function countdown(parent) {
  const g = el('g', { opacity: 0 }, parent);
  el('circle', { r: 120, fill: '#2A2418', stroke: GOLD, 'stroke-width': 10 }, g);
  const tx = el('text', { y: 44, 'text-anchor': 'middle', 'font-family': 'Mukta', 'font-weight': 700, 'font-size': 140, fill: GOLD }, g);
  const ring = el('circle', { r: 140, fill: 'none', stroke: SAFFRON, 'stroke-width': 10, 'stroke-dasharray': 880, 'stroke-linecap': 'round', transform: 'rotate(-90)' }, g);
  return {
    g,
    // k: 0 … 1 across the whole count
    at(x, y, k) {
      g.setAttribute('transform', `translate(${x},${y})`);
      g.setAttribute('opacity', (k > 0 && k < 1 ? 1 : 0).toFixed(2));
      tx.textContent = String(3 - Math.min(2, Math.floor(k * 3)));
      ring.setAttribute('stroke-dashoffset', (880 * ((k * 3) % 1)).toFixed(1));
    },
  };
}
// A row of diyas on the ground, flickering.
function diyaRow(parent, x0, x1, y, n = 7) {
  const fl = [];
  for (let i = 0; i < n; i++) {
    const x = lerp(x0, x1, i / (n - 1));
    el('path', { d: `M${x - 30},${y} C${x - 24},${y + 24} ${x + 24},${y + 24} ${x + 30},${y} C${x + 14},${y + 6} ${x - 14},${y + 6} ${x - 30},${y}Z`, fill: '#B8562A', stroke: INK, 'stroke-width': 3 }, parent);
    fl.push({ p: el('path', { fill: '#FFB43A', filter: GLOW }, parent), x, y, ph: rnd() * 6 });
  }
  return { flicker(t) { fl.forEach((f) => f.p.setAttribute('d', `M${f.x - 8},${f.y - 2} C${f.x - 9},${f.y - 22} ${f.x - 2 + Math.sin(t * 9 + f.ph) * 3},${f.y - 36} ${f.x},${f.y - 44} C${f.x + 2 + Math.sin(t * 7 + f.ph) * 3},${f.y - 36} ${f.x + 9},${f.y - 22} ${f.x + 8},${f.y - 2}Z`)); } };
}

// ---------------- Forward Chacha ----------------
// The WhatsApp uncle who forwards every miracle. His lines are speech bubbles (voice: 'chacha'), spoken in his voice.
const bubbleEl = document.createElement('div');
bubbleEl.id = 'chachabubble';
bubbleEl.style.cssText = 'position:absolute;left:60px;right:60px;top:330px;background:#FFF6E4;color:#2A1A10;border:6px solid #1E1410;border-radius:40px;padding:26px 34px 20px;font-family:Tiro,serif;font-size:60px;line-height:1.22;text-align:center;box-shadow:0 12px 0 rgba(0,0,0,.35);opacity:0;text-wrap:balance;';
const bubbleWho = document.createElement('div');
bubbleWho.style.cssText = 'position:absolute;left:40px;top:-34px;background:#D9772B;color:#fff;font-family:Mukta,sans-serif;font-weight:700;font-size:30px;padding:4px 18px;border-radius:16px;border:4px solid #1E1410;';
bubbleWho.textContent = 'फ़ॉरवर्ड चाचा';
const bubbleTxt = document.createElement('div');
bubbleEl.appendChild(bubbleWho); bubbleEl.appendChild(bubbleTxt);
document.body.appendChild(bubbleEl);
window.chachaBubble = (l, t) => {
  if (!l) { bubbleEl.style.opacity = 0; return; }
  const html = l.key ? l.bubble.replace(l.key, `<span style="color:#C9362B">${l.key}</span>`) : l.bubble;
  if (bubbleTxt.dataset.line !== String(l.start)) { bubbleTxt.innerHTML = html; bubbleTxt.dataset.line = String(l.start); }
  const k = clamp((t - l.start) / 0.25);
  bubbleEl.style.opacity = k;
  bubbleEl.style.top = `${(window.CHACHA_Y || 372)}px`;
  bubbleEl.style.transform = `scale(${0.85 + 0.15 * backOut(k)})`;
};
// Chacha himself: a 50-something North Indian uncle. No cap: a receding salt-and-pepper hairline, a thick moustache,
// reading glasses on his nose, a red roli tilak with rice grains, a rudraksha mala, a cream kurta-pyjama over a
// paunch, a red-and-white checked gamchha on one shoulder, a red-yellow kalava on his wrist, chappals, and his phone
// held high. No green anywhere. mood: 'proud' | 'shock' | 'sheepish'.
function chacha(parent, x, y, sc = 1) {
  const g = el('g', { 'data-cut': 1 }, parent);
  const skin = '#B97A4F', skinD = '#9A603A', kurta = '#F4EEDF', kurtaD = '#D9D0BC';
  const ink = { stroke: INK, 'stroke-width': 4, 'stroke-linejoin': 'round' };
  // pyjama legs and chappals
  el('path', { d: 'M-58,-80 L-64,-8 L-20,-8 L-12,-80Z M12,-80 L20,-8 L64,-8 L58,-80Z', fill: '#FBF8F2', ...ink }, g);
  el('path', { d: 'M-80,-8 L-14,-8 L-14,6 L-84,6Z M14,-8 L80,-8 L84,6 L14,6Z', fill: '#6B3A1E', ...ink }, g);
  // kurta over a round belly, side slits, buttons
  el('path', { d: 'M-96,-310 C-130,-250 -136,-150 -112,-62 L-8,-62 L-6,-84 L6,-84 L8,-62 L112,-62 C136,-150 130,-250 96,-310 C60,-336 -60,-336 -96,-310Z', fill: kurta, ...ink }, g);
  el('path', { d: 'M-108,-210 C-70,-160 70,-160 108,-210', stroke: kurtaD, 'stroke-width': 8, fill: 'none', opacity: 0.8 }, g);
  el('path', { d: 'M0,-326 L0,-230', stroke: kurtaD, 'stroke-width': 5 }, g);
  [-300, -276, -252].forEach((yy) => el('circle', { cx: 0, cy: yy, r: 5, fill: '#C9A24A', stroke: INK, 'stroke-width': 2 }, g));
  // gamchha: red-and-white check over the left shoulder, hanging down the front
  const gm = el('g', {}, g);
  el('path', { d: 'M-96,-320 C-60,-340 -20,-336 -6,-318 L-34,-150 L-84,-156 Z', fill: '#C0392B', ...ink }, gm);
  [0, 1, 2, 3, 4, 5].forEach((k) => el('path', { d: `M${-90 + k * 2},${-300 + k * 26} L${-14 - k * 4},${-300 + k * 26}`, stroke: '#FBF0E4', 'stroke-width': 5, opacity: 0.85 }, gm));
  [0, 1, 2].forEach((k) => el('path', { d: `M${-78 + k * 20},-326 L${-70 + k * 16},-156`, stroke: '#FBF0E4', 'stroke-width': 5, opacity: 0.85 }, gm));
  [-80, -66, -52, -38].forEach((fx) => el('path', { d: `M${fx},-154 l-2,18`, stroke: '#C0392B', 'stroke-width': 4 }, gm));
  // rudraksha mala
  for (let k = 0; k < 15; k++) { const a = Math.PI * (0.15 + 0.7 * (k / 14)); el('circle', { cx: Math.cos(a) * 46, cy: -318 + Math.sin(a) * 40, r: 6, fill: '#6B3A1E', stroke: INK, 'stroke-width': 1.5 }, g); }
  // head
  const head = el('g', {}, g);
  el('rect', { x: -20, y: -350, width: 40, height: 30, fill: skin }, head);
  el('ellipse', { cx: -72, cy: -404, rx: 14, ry: 20, fill: skin, ...ink }, head);
  el('ellipse', { cx: 72, cy: -404, rx: 14, ry: 20, fill: skin, ...ink }, head);
  el('ellipse', { cx: 0, cy: -410, rx: 70, ry: 80, fill: skin, ...ink }, head);
  el('path', { d: 'M-40,-470 C-20,-486 20,-486 40,-470', stroke: skinD, 'stroke-width': 5, fill: 'none', opacity: 0.6 }, head);
  // receding salt-and-pepper hair: sides and back only, a few strands on top
  el('path', { d: 'M-70,-400 C-76,-450 -60,-470 -46,-470 C-56,-440 -58,-420 -56,-392Z M70,-400 C76,-450 60,-470 46,-470 C56,-440 58,-420 56,-392Z', fill: '#4A4440', stroke: INK, 'stroke-width': 3 }, head);
  el('path', { d: 'M-66,-440 q6,-10 12,0 M58,-444 q6,-10 12,0', stroke: '#C9C4BE', 'stroke-width': 3, fill: 'none' }, head);
  el('path', { d: 'M-16,-488 q10,-10 22,-2 M4,-490 q10,-8 18,2', stroke: '#6A6460', 'stroke-width': 3, fill: 'none' }, head);
  // tilak: a red vertical stroke with rice grains
  el('path', { d: 'M0,-462 L0,-432', stroke: '#C8283A', 'stroke-width': 9, 'stroke-linecap': 'round' }, head);
  el('ellipse', { cx: 0, cy: -438, rx: 3, ry: 5, fill: '#FFF8E8' }, head);
  el('ellipse', { cx: -4, cy: -446, rx: 2.5, ry: 4, fill: '#FFF8E8', transform: 'rotate(-20 -4 -446)' }, head);
  const brows = el('path', { stroke: '#3A3430', 'stroke-width': 7, fill: 'none', 'stroke-linecap': 'round' }, head);
  const eyes = el('g', {}, head);
  el('circle', { cx: -26, cy: -410, r: 8, fill: '#2A1A12' }, eyes); el('circle', { cx: 26, cy: -410, r: 8, fill: '#2A1A12' }, eyes);
  // reading glasses, low on the nose
  el('circle', { cx: -26, cy: -404, r: 19, fill: '#FFFFFF', 'fill-opacity': 0.15, stroke: '#3A2A1E', 'stroke-width': 4 }, head);
  el('circle', { cx: 26, cy: -404, r: 19, fill: '#FFFFFF', 'fill-opacity': 0.15, stroke: '#3A2A1E', 'stroke-width': 4 }, head);
  el('path', { d: 'M-7,-406 q7,-5 14,0 M-45,-406 L-66,-412 M45,-406 L66,-412', stroke: '#3A2A1E', 'stroke-width': 4, fill: 'none' }, head);
  el('path', { d: 'M-4,-392 q6,12 0,16', stroke: skinD, 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' }, head);
  // a thick moustache, black going grey at the ends
  el('path', { d: 'M-46,-362 C-36,-380 -10,-382 0,-372 C10,-382 36,-380 46,-362 C30,-368 14,-364 0,-360 C-14,-364 -30,-368 -46,-362Z', fill: '#2E2824', stroke: INK, 'stroke-width': 2 }, head);
  el('path', { d: 'M-44,-364 q-4,4 -6,10 M44,-364 q4,4 6,10', stroke: '#9A948E', 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' }, head);
  const mouth = el('path', { stroke: '#7A2E22', 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round' }, head);
  // the phone arm: kurta sleeve, a kalava at the wrist
  const armInk = el('path', { stroke: INK, 'stroke-width': 46, 'stroke-linecap': 'round', fill: 'none' }, g);
  const arm = el('path', { stroke: kurta, 'stroke-width': 38, 'stroke-linecap': 'round', fill: 'none' }, g);
  const hand = el('circle', { r: 20, fill: skin, ...ink }, g);
  const kalava = el('g', {}, g);
  el('rect', { x: -20, y: -6, width: 40, height: 12, rx: 4, fill: '#C8283A', stroke: INK, 'stroke-width': 2 }, kalava);
  el('path', { d: 'M-18,0 L18,0', stroke: '#F2B544', 'stroke-width': 3 }, kalava);
  const phone = el('g', {}, g);
  el('circle', { cx: 0, cy: 0, r: 46, fill: '#BFE0FF', opacity: 0.3, filter: GLOW }, phone);
  el('rect', { x: -26, y: -50, width: 52, height: 96, rx: 10, fill: '#2A2A32', ...ink }, phone);
  el('rect', { x: -18, y: -40, width: 36, height: 70, rx: 4, fill: '#E8F2FF' }, phone);
  [-26, -12, 2, 16].forEach((yy, k) => el('rect', { x: k % 2 ? -12 : -14, y: yy, width: k % 2 ? 22 : 26, height: 8, rx: 3, fill: k % 2 ? '#F4C452' : '#9AB8DA' }, phone));
  return {
    g,
    pose(t, { mood = 'proud', phoneUp = 1, bob = 1 } = {}) {
      const b = Math.sin(t * 5) * 6 * bob;
      g.setAttribute('transform', `translate(${x},${y + (mood === 'proud' ? -Math.abs(b) : 0)}) scale(${sc})`);
      const hx = lerp(100, 150, phoneUp), hy = lerp(-170, -450, phoneUp);
      const d = `M86,-300 Q${hx + 34},${(hy - 300) / 2 + 20} ${hx},${hy}`;
      arm.setAttribute('d', d); armInk.setAttribute('d', d);
      hand.setAttribute('cx', hx); hand.setAttribute('cy', hy);
      const ang = Math.atan2(hy + 300, hx - 86);
      kalava.setAttribute('transform', `translate(${hx - Math.cos(ang) * 22},${hy - Math.sin(ang) * 22}) rotate(${(ang * 180) / Math.PI + 90})`);
      phone.setAttribute('transform', `translate(${hx},${hy - 44}) rotate(${10 + Math.sin(t * 6) * 6 * phoneUp})`);
      brows.setAttribute('d', mood === 'sheepish' ? 'M-46,-440 q18,8 32,4 M14,-436 q18,-4 32,-4' : mood === 'shock' ? 'M-46,-452 q18,-14 32,0 M14,-452 q18,-14 32,0' : 'M-46,-438 q18,-10 32,0 M14,-438 q18,-10 32,0');
      mouth.setAttribute('d', mood === 'shock' ? 'M-12,-350 q12,22 24,0 q-12,-10 -24,0' : mood === 'sheepish' ? 'M-18,-348 q18,-6 36,4' : 'M-22,-352 Q0,-332 22,-352');
      head.setAttribute('transform', `rotate(${mood === 'sheepish' ? -8 : Math.sin(t * 3) * 3} 0 -340)`);
    },
  };
}
