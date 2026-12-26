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
// talking(who, t): how open the speaker's mouth is (0 … 1) while one of their lines plays, else 0. A syllable-rate
// flap with a slower wobble and short closures, so it reads as speech rather than a metronome.
function talking(who, t) {
  const l = TL.find((x) => x.voice === who && t >= x.start + 0.1 && t < x.end - 0.15);
  if (!l) return 0;
  const u = t - l.start;
  const f = 0.5 + 0.5 * Math.sin(2 * Math.PI * 6.2 * u + 1.6 * Math.sin(2 * Math.PI * 1.7 * u));
  const gap = Math.sin(2 * Math.PI * 0.9 * u + 0.7) > 0.86 ? 0.15 : 1;
  return clamp(f * gap);
}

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
  if (l.hideCap) { capEl.style.opacity = 0; capEl.dataset.line = ''; if (window.chachaBubble) chachaBubble(null, t); return; }
  if (l.bubble) { capEl.style.opacity = 0; capEl.dataset.line = ''; if (window.chachaBubble) chachaBubble(l.hideBubble ? null : l, t); return; }
  if (window.chachaBubble) chachaBubble(null, t);
  // "a|b|c": the line's caption beats, shown one at a time, each for its share of the letters
  const beats = l.text.split('|');
  const w = beats.map((b) => b.length), tot = w.reduce((x, y) => x + y, 0);
  const u = clamp((t - l.start - 0.1) / Math.max(0.3, l.end - l.start - 0.3));
  let bi = 0, acc = 0;
  for (; bi < beats.length - 1; bi++) { acc += w[bi] / tot; if (u < acc) break; }
  const html = beats[bi].replace(l.key, `<span class="k">${l.key}</span>`);
  const tag = `${l.start}#${bi}`;
  const b0 = l.start + (tot ? (w.slice(0, bi).reduce((x, y) => x + y, 0) / tot) * (l.end - l.start - 0.3) : 0);
  if (capEl.dataset.line !== tag) { capEl.innerHTML = html; capEl.dataset.line = tag; }
  capEl.style.top = `${CAP_Y[l.scene]}px`;
  const k = clamp((t - (beats.length > 1 ? b0 : l.start)) / 0.16);
  capEl.style.opacity = k;
  capEl.style.transform = `translateY(${(1 - k) * 12}px) scale(${0.96 + 0.04 * k})`;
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

// ---------------- speech bubbles ----------------
// Lines with a bubble are spoken by a character (voice: 'chacha' | 'bunty') and shown in that character's bubble:
// Chacha's on the left with a saffron label, Bunty's on the right with a blue one.
const SPEAKERS = { chacha: ['फ़ॉरवर्ड चाचा', '#D9772B', 'left'], bunty: ['बंटी', '#3E6FB0', 'right'] };
const bubbleEl = document.createElement('div');
bubbleEl.style.cssText = 'position:absolute;background:#FFF6E4;color:#2A1A10;border:6px solid #1E1410;border-radius:40px;padding:26px 34px 20px;font-family:Tiro,serif;font-size:60px;line-height:1.22;text-align:center;box-shadow:0 12px 0 rgba(0,0,0,.35);opacity:0;text-wrap:balance;';
const bubbleWho = document.createElement('div');
bubbleWho.style.cssText = 'position:absolute;top:-34px;color:#fff;font-family:Mukta,sans-serif;font-weight:700;font-size:32px;padding:4px 20px;border-radius:16px;border:4px solid #1E1410;';
const bubbleTxt = document.createElement('div');
bubbleEl.appendChild(bubbleWho); bubbleEl.appendChild(bubbleTxt);
document.body.appendChild(bubbleEl);
window.chachaBubble = (l, t) => {
  if (!l) { bubbleEl.style.opacity = 0; return; }
  const [who, col, side] = SPEAKERS[l.voice] || SPEAKERS.chacha;
  const html = l.key ? l.bubble.replace(l.key, `<span style="color:#C9362B">${l.key}</span>`) : l.bubble;
  if (bubbleTxt.dataset.line !== String(l.start)) { bubbleTxt.innerHTML = html; bubbleTxt.dataset.line = String(l.start); }
  bubbleWho.textContent = who; bubbleWho.style.background = col;
  bubbleWho.style.left = side === 'left' ? '40px' : ''; bubbleWho.style.right = side === 'right' ? '40px' : '';
  bubbleEl.style.left = side === 'left' ? '40px' : '110px'; bubbleEl.style.right = side === 'left' ? '110px' : '40px';
  bubbleEl.style.borderColor = col;
  const k = clamp((t - l.start) / 0.25);
  bubbleEl.style.opacity = k;
  bubbleEl.style.top = `${(window.CHACHA_Y || 372)}px`;
  bubbleEl.style.transformOrigin = side === 'left' ? '15% 100%' : '85% 100%';
  bubbleEl.style.transform = `scale(${0.85 + 0.15 * backOut(k)})`;
};
// Chacha himself: a 50-something North Indian uncle, drawn after a real person (the user's photos, with their OK):
// a round warm face with deep brown skin, a bald crown with short grey-black hair at the sides, thin rectangular
// glasses, a thick black moustache and a wide smile. Hindu markers: a red roli tilak with rice grains, a rudraksha
// mala, a red-yellow kalava. A white band-collar kurta, a red-and-white checked gamchha on one shoulder, chappals,
// his phone held high. No green anywhere. mood: 'proud' | 'shock' | 'sheepish'. safa: 1 puts on a red festive safa.
// outfit: 'kurta' (white band-collar kurta, red checked gamchha) | 'sadri' (cream kurta, charcoal checked Nehru jacket
// with a pen in the pocket, white pyjama) | 'dhoti' (cream kurta, brown Nehru jacket, white dhoti, white angocha).
let CHACHA_N = 0;
function chacha(parent, x, y, sc = 1, outfit = window.CHACHA_OUTFIT || 'sadri') {
  const g = el('g', { 'data-cut': 1 }, parent);
  const n = CHACHA_N++;
  const skin = '#B07850', skinD = '#925A38';
  const kurta = outfit === 'kurta' ? '#F8F5EE' : '#F1E6C8', kurtaD = outfit === 'kurta' ? '#DCD4C4' : '#D6C8A2';
  const ink = { stroke: INK, 'stroke-width': 4, 'stroke-linejoin': 'round' };
  if (outfit === 'dhoti') {
    // a white dhoti: full, draped legs with folds, brown juttis
    el('path', { d: 'M-70,-110 C-90,-66 -80,-24 -62,-8 L-14,-8 L-4,-80 L4,-80 L14,-8 L62,-8 C80,-24 90,-66 70,-110Z', fill: '#FBF8F2', ...ink }, g);
    el('path', { d: 'M-34,-92 C-44,-60 -38,-30 -42,-12 M34,-92 C44,-60 38,-30 42,-12', stroke: '#DCD4C4', 'stroke-width': 4, fill: 'none' }, g);
    el('path', { d: 'M-74,-8 L-12,-8 L-14,6 L-80,6 C-82,0 -80,-6 -74,-8Z M12,-8 L74,-8 C80,-6 82,0 80,6 L14,6Z', fill: '#7A3E1C', ...ink }, g);
  } else {
    // pyjama legs and chappals
    el('path', { d: 'M-60,-110 L-62,-8 L-16,-8 L-6,-100 L6,-100 L16,-8 L62,-8 L60,-110Z', fill: '#FBF8F2', ...ink }, g);
    el('path', { d: 'M-40,-90 L-40,-14 M40,-90 L40,-14', stroke: '#E4DED2', 'stroke-width': 3 }, g);
    el('path', { d: 'M-76,-8 L-12,-8 L-12,6 L-80,6Z M12,-8 L76,-8 L80,6 L12,6Z', fill: '#6B3A1E', ...ink }, g);
  }
  // a knee-length kurta: straight sides, a straight hem with side slits, a band collar, buttons
  el('path', { d: 'M-88,-318 C-104,-290 -108,-250 -106,-200 C-104,-160 -100,-130 -98,-96 L98,-96 C100,-130 104,-160 106,-200 C108,-250 104,-290 88,-318 C56,-336 -56,-336 -88,-318Z', fill: kurta, ...ink }, g);
  el('path', { d: 'M-96,-98 L-100,-140 M96,-98 L100,-140', stroke: INK, 'stroke-width': 3.5, 'stroke-linecap': 'round' }, g);
  el('path', { d: 'M-92,-190 C-60,-170 60,-170 92,-190', stroke: kurtaD, 'stroke-width': 6, fill: 'none', opacity: 0.6 }, g);
  el('path', { d: 'M0,-318 L0,-226', stroke: kurtaD, 'stroke-width': 5 }, g);
  el('path', { d: 'M-30,-336 L-28,-314 L28,-314 L30,-336', fill: kurta, ...ink }, g);
  [-298, -274, -250].forEach((yy) => el('circle', { cx: 0, cy: yy, r: 5, fill: '#C9A24A', stroke: INK, 'stroke-width': 2 }, g));
  if (outfit !== 'kurta') {
    // a sleeveless Nehru jacket over the kurta: band collar, five buttons, a pen in the chest pocket, hip pockets
    const body = 'M-92,-314 C-110,-260 -114,-200 -108,-150 C-60,-140 60,-140 108,-150 C114,-200 110,-260 92,-314 C60,-334 -60,-334 -92,-314Z';
    const jc = outfit === 'sadri' ? '#4E5058' : '#6A4630', jl = outfit === 'sadri' ? '#7A7C86' : '#8A6248';
    const clip = el('clipPath', { id: `chj${n}` }, g); el('path', { d: body }, clip);
    el('path', { d: body, fill: jc }, g);
    const chk = el('g', { 'clip-path': `url(#chj${n})`, opacity: outfit === 'sadri' ? 0.55 : 0.3 }, g);
    for (let k = -120; k <= 120; k += 16) el('path', { d: `M${k},-340 L${k},-120`, stroke: jl, 'stroke-width': 1.6 }, chk);
    for (let k = -330; k <= -120; k += 16) el('path', { d: `M-120,${k} L120,${k}`, stroke: jl, 'stroke-width': 1.6 }, chk);
    el('path', { d: body, fill: 'none', ...ink }, g);
    el('path', { d: 'M0,-322 L0,-144', stroke: INK, 'stroke-width': 3 }, g);
    el('path', { d: 'M-32,-338 L-30,-318 L30,-318 L32,-338', fill: jc, ...ink }, g);
    [-300, -272, -244, -216, -188].forEach((yy) => el('circle', { cx: 0, cy: yy, r: 5.5, fill: '#D8C48A', stroke: INK, 'stroke-width': 2 }, g));
    el('path', { d: 'M-74,-184 l34,-2 M40,-186 l34,2', stroke: INK, 'stroke-width': 3.5, 'stroke-linecap': 'round' }, g);
    el('rect', { x: -66, y: -274, width: 9, height: 34, rx: 3, fill: '#2B5FA8', stroke: INK, 'stroke-width': 2 }, g);
    el('rect', { x: -62, y: -276, width: 3, height: 16, fill: '#D8C48A' }, g);
    el('rect', { x: -78, y: -250, width: 42, height: 24, rx: 3, fill: jc, stroke: INK, 'stroke-width': 3 }, g);
  }
  // the other arm, hanging relaxed at his side
  el('path', { d: 'M-82,-302 Q-120,-240 -116,-162', stroke: INK, 'stroke-width': 46, 'stroke-linecap': 'round', fill: 'none' }, g);
  el('path', { d: 'M-82,-302 Q-120,-240 -116,-162', stroke: kurta, 'stroke-width': 38, 'stroke-linecap': 'round', fill: 'none' }, g);
  el('path', { d: 'M-134,-170 L-98,-168', stroke: kurtaD, 'stroke-width': 4 }, g);
  el('circle', { cx: -116, cy: -144, r: 20, fill: skin, ...ink }, g);
  if (outfit === 'kurta') {
    // gamchha: red-and-white check over the left shoulder, hanging down the front
    const gm = el('g', {}, g);
    el('path', { d: 'M-90,-320 C-60,-340 -34,-336 -30,-318 L-40,-150 L-84,-156 Z', fill: '#C0392B', ...ink }, gm);
    [0, 1, 2, 3, 4, 5].forEach((k) => el('path', { d: `M${-84 + k * 2},${-300 + k * 26} L${-34 - k * 1},${-300 + k * 26}`, stroke: '#FBF0E4', 'stroke-width': 5, opacity: 0.85 }, gm));
    [0, 1].forEach((k) => el('path', { d: `M${-72 + k * 20},-326 L${-68 + k * 16},-156`, stroke: '#FBF0E4', 'stroke-width': 5, opacity: 0.85 }, gm));
    [-78, -64, -50].forEach((fx) => el('path', { d: `M${fx},-154 l-2,18`, stroke: '#C0392B', 'stroke-width': 4 }, gm));
  } else if (outfit === 'dhoti') {
    // a white angocha with a thin grey stripe over the left shoulder
    el('path', { d: 'M-94,-322 C-64,-342 -36,-338 -32,-320 L-44,-170 L-88,-176 Z', fill: '#FBF8F2', ...ink }, g);
    el('path', { d: 'M-86,-196 L-46,-192 M-86,-186 L-46,-182', stroke: '#8A8A8A', 'stroke-width': 3 }, g);
  }
  // rudraksha mala
  for (let k = 0; k < 15; k++) { const a = Math.PI * (0.15 + 0.7 * (k / 14)); el('circle', { cx: Math.cos(a) * 46, cy: -312 + Math.sin(a) * 40, r: 6, fill: '#6B3A1E', stroke: INK, 'stroke-width': 1.5 }, g); }
  // head: round and full, a broad jaw
  const head = el('g', {}, g);
  el('rect', { x: -22, y: -350, width: 44, height: 28, fill: skin }, head);
  el('ellipse', { cx: -74, cy: -402, rx: 14, ry: 20, fill: skin, ...ink }, head);
  el('ellipse', { cx: 74, cy: -402, rx: 14, ry: 20, fill: skin, ...ink }, head);
  el('path', { d: 'M0,-490 C46,-490 76,-460 76,-412 C76,-372 56,-336 0,-334 C-56,-336 -76,-372 -76,-412 C-76,-460 -46,-490 0,-490Z', fill: skin, ...ink }, head);
  // bald crown with a shine; short grey-black hair at the sides, cropped close
  el('ellipse', { cx: -16, cy: -470, rx: 26, ry: 8, fill: '#FFFFFF', opacity: 0.22, transform: 'rotate(-12 -16 -470)' }, head);
  el('path', { d: 'M-76,-404 C-80,-438 -72,-458 -58,-468 C-64,-446 -66,-426 -64,-400Z M76,-404 C80,-438 72,-458 58,-468 C64,-446 66,-426 64,-400Z', fill: '#2E2A28', stroke: INK, 'stroke-width': 2.5 }, head);
  el('path', { d: 'M-72,-430 l4,-8 M-70,-414 l4,-8 M70,-432 l-4,-8 M72,-416 l-4,-8', stroke: '#8A847E', 'stroke-width': 2.5, opacity: 0.7, 'stroke-linecap': 'round' }, head);
  // a festive red safa, worn only for celebrations
  const safa = el('g', { opacity: 0 }, head);
  el('path', { d: 'M-80,-440 C-84,-496 -40,-524 4,-522 C52,-520 86,-494 80,-440 C40,-458 -40,-458 -80,-440Z', fill: '#D2232A', ...ink }, safa);
  [0, 1, 2].forEach((k) => el('path', { d: `M${-76 + k * 4},${-458 - k * 20} C-30,${-476 - k * 20} 30,${-478 - k * 18} ${76 - k * 6},${-460 - k * 20}`, stroke: '#A3171D', 'stroke-width': 5, fill: 'none' }, safa));
  el('path', { d: 'M-76,-446 C-40,-462 40,-462 78,-446', stroke: '#E8B23A', 'stroke-width': 6, fill: 'none' }, safa);
  el('path', { d: 'M30,-510 C50,-560 90,-560 84,-520 C76,-540 56,-536 44,-506Z', fill: '#D2232A', ...ink }, safa);
  el('path', { d: 'M40,-512 C56,-548 80,-548 80,-528', stroke: '#E8B23A', 'stroke-width': 4, fill: 'none' }, safa);
  // tilak: a red vertical stroke with rice grains, on the high forehead
  el('path', { d: 'M0,-462 L0,-434', stroke: '#C8283A', 'stroke-width': 9, 'stroke-linecap': 'round' }, head);
  el('ellipse', { cx: 0, cy: -442, rx: 3, ry: 5, fill: '#FFF8E8' }, head);
  el('ellipse', { cx: -4, cy: -450, rx: 2.5, ry: 4, fill: '#FFF8E8', transform: 'rotate(-20 -4 -450)' }, head);
  const brows = el('path', { stroke: '#1E1A18', 'stroke-width': 7, fill: 'none', 'stroke-linecap': 'round' }, head);
  const eyes = el('g', {}, head);
  el('circle', { cx: -26, cy: -410, r: 7.5, fill: '#1E1410' }, eyes); el('circle', { cx: 26, cy: -410, r: 7.5, fill: '#1E1410' }, eyes);
  // thin rectangular glasses
  el('rect', { x: -48, y: -424, width: 40, height: 28, rx: 7, fill: '#FFFFFF', 'fill-opacity': 0.06, stroke: '#3A2E24', 'stroke-width': 3.5 }, head);
  el('rect', { x: 8, y: -424, width: 40, height: 28, rx: 7, fill: '#FFFFFF', 'fill-opacity': 0.06, stroke: '#3A2E24', 'stroke-width': 3.5 }, head);
  el('path', { d: 'M-8,-414 q8,-5 16,0 M-48,-414 L-70,-410 M48,-414 L70,-410', stroke: '#3A2E24', 'stroke-width': 3.5, fill: 'none' }, head);
  el('path', { d: 'M-34,-420 l8,-3 M22,-420 l8,-3', stroke: '#FFFFFF', 'stroke-width': 3, opacity: 0.6, 'stroke-linecap': 'round' }, head);
  // a broad nose
  el('path', { d: 'M-2,-396 q-10,16 -2,20 q8,4 14,-2', stroke: skinD, 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' }, head);
  // a thick black moustache, a little grey at the edges
  el('path', { d: 'M-50,-360 C-42,-382 -12,-384 0,-374 C12,-384 42,-382 50,-360 C34,-366 14,-362 0,-358 C-14,-362 -34,-366 -50,-360Z', fill: '#1E1A18', stroke: INK, 'stroke-width': 2 }, head);
  el('path', { d: 'M-46,-364 q-4,2 -6,6 M46,-364 q4,2 6,6', stroke: '#8A8480', 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' }, head);
  const teeth = el('path', { fill: '#FFFDF6', stroke: INK, 'stroke-width': 2 }, head);
  const mouth = el('path', { stroke: '#5A2018', 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round' }, head);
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
    pose(t, { mood = 'proud', phoneUp = 1, bob = 1, safa: safaOn = 0 } = {}) {
      const b = Math.sin(t * 5) * 6 * bob;
      g.setAttribute('transform', `translate(${x},${y + (mood === 'proud' ? -Math.abs(b) : 0)}) scale(${sc})`);
      safa.setAttribute('opacity', safaOn);
      const hx = lerp(100, 150, phoneUp), hy = lerp(-170, -450, phoneUp);
      const d = `M86,-300 Q${hx + 34},${(hy - 300) / 2 + 20} ${hx},${hy}`;
      arm.setAttribute('d', d); armInk.setAttribute('d', d);
      hand.setAttribute('cx', hx); hand.setAttribute('cy', hy);
      const ang = Math.atan2(hy + 300, hx - 86);
      kalava.setAttribute('transform', `translate(${hx - Math.cos(ang) * 22},${hy - Math.sin(ang) * 22}) rotate(${(ang * 180) / Math.PI + 90})`);
      phone.setAttribute('transform', `translate(${hx},${hy - 44}) rotate(${10 + Math.sin(t * 6) * 6 * phoneUp})`);
      brows.setAttribute('d', mood === 'sheepish' ? 'M-46,-438 q18,8 32,4 M14,-434 q18,-4 32,-4' : mood === 'shock' ? 'M-46,-450 q18,-14 32,0 M14,-450 q18,-14 32,0' : 'M-46,-436 q18,-10 32,0 M14,-436 q18,-10 32,0');
      teeth.setAttribute('d', mood === 'proud' ? 'M-24,-354 Q0,-352 24,-354 Q0,-330 -24,-354Z' : '');
      mouth.setAttribute('d', mood === 'shock' ? 'M-12,-350 q12,22 24,0 q-12,-10 -24,0' : mood === 'sheepish' ? 'M-18,-348 q18,-6 36,4' : 'M-26,-354 Q0,-326 26,-354');
      const tk = talking('chacha', t);
      if (tk > 0.05) { const h = 4 + 14 * tk; teeth.setAttribute('d', ''); mouth.setAttribute('d', `M-16,-352 a16,${h} 0 1,0 32,0 a16,${h} 0 1,0 -32,0`); mouth.setAttribute('fill', '#5A2018'); } else mouth.setAttribute('fill', 'none');
      head.setAttribute('transform', `rotate(${mood === 'sheepish' ? -8 : Math.sin(t * 3) * 3} 0 -340)`);
    },
  };
}

// Bunty: Chacha's 16-year-old nephew. Slim, a mustard T-shirt, jeans and white sneakers, a swept fringe with short
// sides, white earbuds, a kalava on his wrist, phone always in hand. mood: 'phone' (eyes down at it) | 'roll' (eye-roll)
// | 'smug' | 'grumpy' | 'wow'. phoneUp: 0 phone at the waist … 1 held up to show.
function bunty(parent, x, y, sc = 1) {
  const g = el('g', { 'data-cut': 1 }, parent);
  const skin = '#C98A5A', skinD = '#A86E42', shirt = '#E0A82E', shirtD = '#B8861E';
  const ink = { stroke: INK, 'stroke-width': 4, 'stroke-linejoin': 'round' };
  // jeans and sneakers
  el('path', { d: 'M-50,-190 L-56,-14 L-16,-14 L-6,-160 L6,-160 L16,-14 L56,-14 L50,-190Z', fill: '#3E5A8A', ...ink }, g);
  el('path', { d: 'M-30,-150 L-30,-30 M30,-150 L30,-30', stroke: '#2E4670', 'stroke-width': 3 }, g);
  el('path', { d: 'M-66,-16 L-8,-16 L-6,4 L-70,4 C-74,-4 -72,-12 -66,-16Z M8,-16 L66,-16 C72,-12 74,-4 70,4 L6,4Z', fill: '#FBFBF8', ...ink }, g);
  el('path', { d: 'M-66,-2 L-8,-2 M8,-2 L66,-2', stroke: '#C9362B', 'stroke-width': 4 }, g);
  // T-shirt
  el('path', { d: 'M-62,-330 C-80,-300 -84,-240 -60,-180 L60,-180 C84,-240 80,-300 62,-330 C30,-348 -30,-348 -62,-330Z', fill: shirt, ...ink }, g);
  el('path', { d: 'M-20,-340 Q0,-322 20,-340', stroke: shirtD, 'stroke-width': 6, fill: 'none' }, g);
  el('path', { d: 'M-58,-260 L58,-260', stroke: '#FBF0D4', 'stroke-width': 10 }, g);
  // left arm hanging, kalava at the wrist
  el('path', { d: 'M-60,-320 Q-92,-260 -84,-200', stroke: INK, 'stroke-width': 34, 'stroke-linecap': 'round', fill: 'none' }, g);
  el('path', { d: 'M-60,-320 Q-92,-260 -84,-200', stroke: shirt, 'stroke-width': 26, 'stroke-linecap': 'round', fill: 'none' }, g);
  el('circle', { cx: -84, cy: -190, r: 16, fill: skin, ...ink }, g);
  el('rect', { x: -98, y: -214, width: 28, height: 10, rx: 3, fill: '#C8283A', stroke: INK, 'stroke-width': 2 }, g);
  // head
  const head = el('g', {}, g);
  el('rect', { x: -16, y: -360, width: 32, height: 28, fill: skin }, head);
  el('ellipse', { cx: -58, cy: -404, rx: 11, ry: 17, fill: skin, ...ink }, head);
  el('ellipse', { cx: 58, cy: -404, rx: 11, ry: 17, fill: skin, ...ink }, head);
  el('circle', { cx: -60, cy: -398, r: 7, fill: '#FFFFFF', stroke: INK, 'stroke-width': 2 }, head);
  el('circle', { cx: 60, cy: -398, r: 7, fill: '#FFFFFF', stroke: INK, 'stroke-width': 2 }, head);
  el('ellipse', { cx: 0, cy: -408, rx: 56, ry: 66, fill: skin, ...ink }, head);
  // short sides, a swept fringe on top
  el('path', { d: 'M-56,-420 C-60,-470 -20,-492 16,-488 C50,-484 66,-456 58,-420 C50,-446 40,-454 30,-456 C10,-440 -20,-442 -40,-452 C-48,-440 -52,-430 -56,-420Z', fill: '#1E1612', stroke: INK, 'stroke-width': 3 }, head);
  el('path', { d: 'M-30,-476 C0,-500 40,-490 60,-466 C30,-470 0,-466 -24,-452Z', fill: '#2A1E18' }, head);
  const brows = el('path', { stroke: '#1E1612', 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round' }, head);
  const eyeW = [-22, 22].map((ex) => el('ellipse', { cx: ex, cy: -410, rx: 11, ry: 9, fill: '#FFFFFF', stroke: INK, 'stroke-width': 2 }, head));
  const pupils = [-22, 22].map((ex) => el('circle', { cx: ex, cy: -410, r: 5.5, fill: '#1E1612' }, head));
  el('path', { d: 'M-2,-396 q5,10 0,14', stroke: skinD, 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' }, head);
  const mouth = el('path', { stroke: '#7A2E22', 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round' }, head);
  // right arm with the phone
  const armInk = el('path', { stroke: INK, 'stroke-width': 34, 'stroke-linecap': 'round', fill: 'none' }, g);
  const arm = el('path', { stroke: shirt, 'stroke-width': 26, 'stroke-linecap': 'round', fill: 'none' }, g);
  const hand = el('circle', { r: 16, fill: skin, ...ink }, g);
  const phone = el('g', {}, g);
  el('rect', { x: -22, y: -42, width: 44, height: 82, rx: 9, fill: '#2A2A32', ...ink }, phone);
  el('rect', { x: -15, y: -34, width: 30, height: 60, rx: 3, fill: '#E8F2FF' }, phone);
  return {
    g,
    pose(t, { mood = 'phone', phoneUp = 0, bob = 0 } = {}) {
      g.setAttribute('transform', `translate(${x},${y - Math.abs(Math.sin(t * 5)) * 6 * bob}) scale(${sc})`);
      const hx = lerp(70, 120, phoneUp), hy = lerp(-250, -420, phoneUp);
      const d = `M58,-320 Q${hx + 26},${(hy - 320) / 2 + 30} ${hx},${hy}`;
      arm.setAttribute('d', d); armInk.setAttribute('d', d);
      hand.setAttribute('cx', hx); hand.setAttribute('cy', hy);
      phone.setAttribute('transform', `translate(${hx - 4},${hy - 36}) rotate(${-8 + 18 * phoneUp})`);
      const look = { phone: [6, 5], roll: [0, -6], smug: [-4, 0], grumpy: [0, 2], wow: [0, 0] }[mood];
      pupils.forEach((p, i) => { p.setAttribute('cx', (i ? 22 : -22) + look[0]); p.setAttribute('cy', -410 + look[1]); });
      eyeW.forEach((e) => e.setAttribute('ry', mood === 'wow' ? 12 : mood === 'smug' ? 6 : 9));
      brows.setAttribute('d', mood === 'roll' ? 'M-36,-432 q14,-8 26,-2 M10,-434 q14,-6 26,2' : mood === 'grumpy' ? 'M-36,-428 q14,6 26,6 M10,-422 q14,0 26,-6' : mood === 'wow' ? 'M-36,-440 q14,-12 26,0 M10,-440 q14,-12 26,0' : mood === 'smug' ? 'M-36,-430 q14,-4 26,0 M10,-436 q14,-8 26,-2' : 'M-36,-428 q14,-6 26,0 M10,-428 q14,-6 26,0');
      mouth.setAttribute('d', mood === 'wow' ? 'M-10,-374 q10,18 20,0 q-10,-8 -20,0' : mood === 'smug' ? 'M-18,-374 Q4,-362 20,-380' : mood === 'grumpy' ? 'M-16,-370 q16,-8 32,0' : mood === 'roll' ? 'M-14,-372 l28,0' : 'M-14,-374 q14,6 28,0');
      head.setAttribute('transform', `rotate(${mood === 'phone' ? 8 : mood === 'roll' ? -6 : Math.sin(t * 2) * 2} 0 -350)`);
    },
  };
}
// Their home courtyard at dusk: a plastered back wall with a doorway, a mango-leaf toran over it, शुभ-लाभ painted
// in red on either side, a tulsi chaura with a lit diya, and a charpai. Origin: the courtyard floor's middle.
function aangan(parent) {
  const g = el('g', {}, parent);
  el('rect', { x: -600, y: -600, width: 2300, height: 1400, fill: radial('dusk2', [[0, '#F2A65A'], [0.5, '#B8566A'], [1, '#3A2E5A']], '50%', '90%', '90%') }, g);
  el('path', { d: 'M-200,560 L1280,560 L1280,1560 L-200,1560Z', fill: '#E8CDA0', stroke: INK, 'stroke-width': 4 }, g);
  el('path', { d: 'M-200,560 L1280,560', stroke: '#B8946A', 'stroke-width': 14 }, g);
  dotsAlong(g, 'M-200,600 L1280,600', '#B8946A', 26, 4, 0.6);
  // doorway, toran, शुभ-लाभ
  el('path', { d: 'M420,1560 L420,880 C420,820 660,820 660,880 L660,1560Z', fill: '#5A3A22', stroke: INK, 'stroke-width': 5 }, g);
  el('path', { d: 'M440,1560 L440,890 C440,846 640,846 640,890 L640,1560Z', fill: '#2A1A10' }, g);
  el('path', { d: 'M390,840 Q540,880 690,840', stroke: '#8A5A22', 'stroke-width': 5, fill: 'none' }, g);
  for (let i = 0; i < 9; i++) { const lx = 405 + i * 34, ly = 846 + Math.sin((i / 8) * Math.PI) * 18; el('path', { d: `M${lx},${ly} c-10,18 -6,40 0,50 c6,-10 10,-32 0,-50Z`, fill: i % 2 ? '#4F8A3A' : '#E8962E', stroke: INK, 'stroke-width': 2 }, g); }
  [['शुभ', 150], ['लाभ', 690]].forEach(([w, cx]) => { const tx = el('text', { x: cx, y: 1300, 'text-anchor': 'middle', 'font-family': 'Tiro', 'font-size': 72, fill: '#B4362B' }, g); tx.textContent = w; });
  [[150, 1200], [690, 1200]].forEach(([sx, sy]) => { const sw = el('g', { transform: `translate(${sx},${sy})` }, g); el('path', { d: 'M-26,-26 L-26,0 L26,0 L26,26 M0,-26 L0,26 M-26,0 L-26,26 M0,-26 L26,-26 M26,0 L26,-26 M0,26 L-26,26', stroke: '#B4362B', 'stroke-width': 7, fill: 'none', 'stroke-linecap': 'round' }, sw); [[-13, -13], [13, -13], [-13, 13], [13, 13]].forEach(([dx, dy]) => el('circle', { cx: dx, cy: dy, r: 4, fill: '#B4362B' }, sw)); });
  // tulsi chaura with a diya
  const tc = el('g', { transform: 'translate(985,1560)' }, g);
  el('path', { d: 'M-90,0 L-80,-170 L80,-170 L90,0Z', fill: '#E8C870', stroke: INK, 'stroke-width': 4 }, tc);
  el('path', { d: 'M-100,-170 L100,-170 L100,-196 L-100,-196Z', fill: '#D9A84A', stroke: INK, 'stroke-width': 4 }, tc);
  el('path', { d: 'M-30,-120 C-30,-150 30,-150 30,-120 L30,-60 L-30,-60Z', fill: '#B4362B', stroke: INK, 'stroke-width': 3 }, tc);
  for (let i = 0; i < 14; i++) { const a = -Math.PI / 2 + (i - 6.5) * 0.18, r = 40 + (i % 3) * 22; el('ellipse', { cx: Math.cos(a) * r * 0.9, cy: -210 + Math.sin(a) * r - 40, rx: 14, ry: 8, fill: '#4F8A3A', stroke: '#2E4A1E', 'stroke-width': 2, transform: `rotate(${(a * 180) / Math.PI + 90} ${Math.cos(a) * r * 0.9} ${-210 + Math.sin(a) * r - 40})` }, tc); }
  el('path', { d: 'M0,-196 L0,-300', stroke: '#3E5A2E', 'stroke-width': 6 }, tc);
  el('path', { d: 'M-22,-60 C-18,-46 18,-46 22,-60Z', fill: '#B8562A', stroke: INK, 'stroke-width': 2 }, tc);
  const flame = el('path', { fill: '#FFB43A', filter: GLOW }, tc);
  // charpai
  const cp = el('g', { transform: 'translate(-60,1560)' }, g);
  el('rect', { x: -170, y: -120, width: 340, height: 20, rx: 6, fill: '#8A5A2E', stroke: INK, 'stroke-width': 4 }, cp);
  for (let i = 0; i < 12; i++) el('path', { d: `M${-160 + i * 28},-118 l14,14`, stroke: '#D9C08A', 'stroke-width': 4 }, cp);
  [-160, 146].forEach((lx) => el('rect', { x: lx, y: -100, width: 16, height: 100, fill: '#6B4220', stroke: INK, 'stroke-width': 3 }, cp));
  el('rect', { x: -600, y: 1560, width: 2300, height: 1200, fill: '#C9A878' }, g);
  dotsAlong(g, 'M-600,1566 L1700,1566', '#8A6A45', 26, 3, 0.6);
  return { g, flicker(t) { flame.setAttribute('d', `M-6,-62 C-7,-78 ${-2 + Math.sin(t * 9) * 3},-90 0,-98 C${2 + Math.sin(t * 7) * 3},-90 7,-78 6,-62Z`); } };
}
// The bet card: Chacha against Bunty, each with his stake, and the viewer's question.
function betCard(parent, chachaStake, buntyStake) {
  const g = el('g', { opacity: 0 }, parent);
  el('rect', { x: -400, y: -400, width: 940, height: 2700, fill: '#D9772B' }, g);
  el('rect', { x: 540, y: -400, width: 940, height: 2700, fill: '#D9477A' }, g);
  el('path', { d: 'M470,-400 L610,-400 L610,2300 L470,2300Z', fill: '#1E1410', transform: 'skewX(-6)' }, g);
  const vs = el('g', { transform: 'translate(540,880)' }, g);
  el('circle', { r: 110, fill: '#F4C452', stroke: '#1E1410', 'stroke-width': 10 }, vs);
  el('text', { y: 30, 'text-anchor': 'middle', 'font-family': 'Mukta', 'font-weight': 700, 'font-size': 96, fill: '#1E1410' }, vs).textContent = 'VS';
  const c = chacha(g, 270, 1450, 1.0), b = (window.RIVAL === 'bunty' ? bunty : pinky)(g, 810, 1450, 1.1);
  [[chachaStake, 270, '#FFF6E4'], [buntyStake, 810, '#FFF6E4']].forEach(([s, x, col]) => {
    const lines = s.split('\n');
    lines.forEach((ln, i) => { const tx = el('text', { x, y: 1540 + i * 62, 'text-anchor': 'middle', 'font-family': 'Mukta', 'font-weight': 700, 'font-size': 54, fill: col, stroke: '#1E1410', 'stroke-width': 1.5 }, g); tx.textContent = ln; });
  });
  return { g, c, b };
}
// The running score, top right: Chacha against Bunty across the series.
function scoreBoard(parent) {
  const g = el('g', { opacity: 0 }, parent);
  el('rect', { x: -170, y: -44, width: 340, height: 88, rx: 20, fill: '#1E1410', stroke: '#F4C452', 'stroke-width': 5 }, g);
  const tx = el('text', { y: 16, 'text-anchor': 'middle', 'font-family': 'Mukta', 'font-weight': 700, 'font-size': 42, fill: '#FFF6E4' }, g);
  return { g, set(c, b) { tx.innerHTML = `<tspan fill="#F2A65A">चाचा ${c}</tspan> : <tspan fill="#F29AB8">${b} पिंकी</tspan>`; } };
}

// Pinky: Chacha's 17-year-old niece. Bubbly and quick, and always respectful ("चाचा जी", "आप"). A pink kurti over
// white churidar, a yellow dupatta on one shoulder, a long plait with a red ribbon over the other, a small bindi, gold
// jhumkas, a kalava and glass bangles, kolhapuri chappals, and a phone in a pink cover.
// mood: 'phone' | 'giggle' (eyes squeezed shut, laughing) | 'tease' (a wink) | 'wow' | 'pout' | 'namaste' (hands folded).
function pinky(parent, x, y, sc = 1) {
  const g = el('g', { 'data-cut': 1 }, parent);
  const skin = '#D29A6A', skinD = '#B07848', kurti = '#E8608E', kurtiD = '#C04470';
  const ink = { stroke: INK, 'stroke-width': 4, 'stroke-linejoin': 'round' };
  // churidar and chappals
  el('path', { d: 'M-40,-150 L-46,-14 L-14,-14 L-6,-150Z M6,-150 L14,-14 L46,-14 L40,-150Z', fill: '#FBF8F2', ...ink }, g);
  [-40, -30, -22, 22, 30, 40].forEach((lx) => el('path', { d: `M${lx < 0 ? lx - 4 : lx + 4},-60 q${lx < 0 ? 14 : -14},6 ${lx < 0 ? 28 : -28},0`, stroke: '#D8D0C4', 'stroke-width': 3, fill: 'none' }, g));
  el('path', { d: 'M-58,-14 L-6,-14 L-6,2 L-62,2Z M6,-14 L58,-14 L62,2 L6,2Z', fill: '#A8642E', ...ink }, g);
  // kurti, flared, with a border of dots and a neckline
  el('path', { d: 'M-56,-330 C-74,-300 -80,-250 -70,-210 L-96,-110 L96,-110 L70,-210 C80,-250 74,-300 56,-330 C28,-346 -28,-346 -56,-330Z', fill: kurti, ...ink }, g);
  dotsAlong(g, 'M-94,-118 L94,-118', '#FFF1DC', 14, 3.4);
  el('path', { d: 'M-20,-338 Q0,-310 20,-338', stroke: kurtiD, 'stroke-width': 6, fill: 'none' }, g);
  for (let i = 0; i < 8; i++) el('circle', { cx: -50 + (i % 4) * 33 + (i > 3 ? 16 : 0), cy: -270 + (i > 3 ? 60 : 0), r: 6, fill: '#FBE2EC' }, g);
  // dupatta over the left shoulder
  el('path', { d: 'M-58,-334 C-30,-346 10,-344 20,-326 L-20,-200 C-40,-150 -60,-120 -64,-100 L-92,-110 C-84,-150 -70,-220 -58,-334Z', fill: '#F2C94A', ...ink }, g);
  dotsAlong(g, 'M-90,-112 C-82,-150 -70,-220 -60,-330', '#D9772B', 14, 3);
  // the plait over the right shoulder, with a red ribbon
  const plait = el('g', {}, g);
  for (let k = 0; k < 7; k++) el('ellipse', { cx: 46 + k * 2, cy: -330 + k * 26, rx: 14 - k * 0.6, ry: 16, fill: '#1E1612', stroke: INK, 'stroke-width': 2 }, plait);
  el('path', { d: 'M48,-152 l-12,22 M48,-152 l12,22', stroke: '#C8283A', 'stroke-width': 7, 'stroke-linecap': 'round' }, plait);
  // arms: both move (folded hands for namaste)
  const armL = [el('path', { stroke: INK, 'stroke-width': 30, 'stroke-linecap': 'round', fill: 'none' }, g), el('path', { stroke: kurti, 'stroke-width': 22, 'stroke-linecap': 'round', fill: 'none' }, g)];
  const handL = el('circle', { r: 14, fill: skin, ...ink }, g);
  const bangles = el('g', {}, g);
  ['#C8283A', '#F2C94A', '#3E6FB0'].forEach((c, k) => el('rect', { x: -12, y: -4 + k * 7, width: 24, height: 5, rx: 2, fill: c, stroke: INK, 'stroke-width': 1 }, bangles));
  // head
  const head = el('g', {}, g);
  el('rect', { x: -14, y: -362, width: 28, height: 28, fill: skin }, head);
  el('ellipse', { cx: 0, cy: -410, rx: 54, ry: 62, fill: skin, ...ink }, head);
  // hair: center parting, framing the face, swept back to the plait
  el('path', { d: 'M-56,-400 C-64,-470 -20,-482 0,-478 C20,-482 64,-470 56,-400 C50,-440 30,-456 0,-458 C-30,-456 -50,-440 -56,-400Z', fill: '#1E1612', stroke: INK, 'stroke-width': 3 }, head);
  el('path', { d: 'M0,-478 L0,-456', stroke: '#C8283A', 'stroke-width': 3, opacity: 0.6 }, head);
  // jhumkas
  [-54, 54].forEach((ex) => { el('circle', { cx: ex, cy: -392, r: 5, fill: '#E8B83A', stroke: INK, 'stroke-width': 1.5 }, head); el('path', { d: `M${ex - 9},-372 Q${ex},-392 ${ex + 9},-372Z`, fill: '#E8B83A', stroke: INK, 'stroke-width': 1.5 }, head); });
  el('circle', { cx: 0, cy: -438, r: 5.5, fill: '#A3262B' }, head);
  const brows = el('path', { stroke: '#1E1612', 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round' }, head);
  const eyeOpen = el('g', {}, head);
  const eyeW = [-20, 20].map((ex) => el('ellipse', { cx: ex, cy: -410, rx: 12, ry: 11, fill: '#FFFFFF', stroke: INK, 'stroke-width': 2 }, eyeOpen));
  const pupils = [-20, 20].map((ex) => el('circle', { cx: ex, cy: -409, r: 6.5, fill: '#2A1A12' }, eyeOpen));
  [-20, 20].forEach((ex) => el('path', { d: `M${ex - 12},-416 l-6,-5 M${ex + 12},-416 l6,-5`, stroke: '#1E1612', 'stroke-width': 3, 'stroke-linecap': 'round' }, eyeOpen));
  const sparkle = [-20, 20].map((ex) => el('circle', { cx: ex + 3, cy: -413, r: 2.6, fill: '#FFFFFF' }, eyeOpen));
  const eyeShut = el('path', { stroke: '#1E1612', 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round' }, head);
  el('circle', { cx: -34, cy: -388, r: 11, fill: '#F08A8A', opacity: 0.45 }, head);
  el('circle', { cx: 34, cy: -388, r: 11, fill: '#F08A8A', opacity: 0.45 }, head);
  el('path', { d: 'M-2,-398 q4,8 0,12', stroke: skinD, 'stroke-width': 3.5, fill: 'none', 'stroke-linecap': 'round' }, head);
  const mouth = el('path', { stroke: '#8A2A2A', 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round' }, head);
  const laugh = el('path', { fill: '#8A2A2A', stroke: '#8A2A2A', 'stroke-width': 2 }, head);
  // right arm with the phone (pink cover)
  const armR = [el('path', { stroke: INK, 'stroke-width': 30, 'stroke-linecap': 'round', fill: 'none' }, g), el('path', { stroke: kurti, 'stroke-width': 22, 'stroke-linecap': 'round', fill: 'none' }, g)];
  const handR = el('circle', { r: 14, fill: skin, ...ink }, g);
  const kalava = el('rect', { width: 24, height: 8, rx: 3, fill: '#C8283A', stroke: INK, 'stroke-width': 1.5 }, g);
  const phone = el('g', {}, g);
  el('rect', { x: -20, y: -38, width: 40, height: 74, rx: 9, fill: '#F29AB8', ...ink }, phone);
  el('rect', { x: -14, y: -30, width: 28, height: 54, rx: 3, fill: '#E8F2FF' }, phone);
  el('circle', { cx: -12, cy: 26, r: 4, fill: '#F2C94A' }, phone);
  const setArm = (paths, sx, sy, hx, hy, bend) => { const d = `M${sx},${sy} Q${(sx + hx) / 2 + bend},${(sy + hy) / 2 + 20} ${hx},${hy}`; paths.forEach((p) => p.setAttribute('d', d)); };
  return {
    g,
    pose(t, { mood = 'phone', phoneUp = 0, bob = 0 } = {}) {
      const bounce = mood === 'giggle' ? Math.abs(Math.sin(t * 9)) * 6 : 0;
      g.setAttribute('transform', `translate(${x},${y - bounce - Math.abs(Math.sin(t * 5)) * 6 * bob}) scale(${sc})`);
      const nam = mood === 'namaste';
      // left arm: by her side, or folded to the chest for namaste
      const lh = nam ? [-8, -300] : mood === 'giggle' ? [-30, -360] : [-80, -170];
      setArm(armL, -50, -322, lh[0], lh[1], nam ? -40 : -30);
      handL.setAttribute('cx', lh[0]); handL.setAttribute('cy', lh[1]);
      bangles.setAttribute('transform', `translate(${lh[0] + (nam ? -12 : 0)},${lh[1] + 16})`);
      // right arm: the phone, or folded for namaste
      const rh = nam ? [8, -300] : [lerp(64, 110, phoneUp), lerp(-230, -420, phoneUp)];
      setArm(armR, 50, -322, rh[0], rh[1], nam ? 40 : 26);
      handR.setAttribute('cx', rh[0]); handR.setAttribute('cy', rh[1]);
      kalava.setAttribute('x', rh[0] - 12 + (nam ? 12 : 0)); kalava.setAttribute('y', rh[1] + 12);
      phone.setAttribute('opacity', nam ? 0 : 1);
      phone.setAttribute('transform', `translate(${rh[0]},${rh[1] - 32}) rotate(${-8 + 18 * phoneUp})`);
      // face
      const shut = mood === 'giggle' || mood === 'namaste';
      eyeOpen.setAttribute('opacity', shut ? 0 : 1);
      eyeShut.setAttribute('d', shut ? 'M-32,-410 q12,-10 24,0 M8,-410 q12,-10 24,0' : mood === 'tease' ? 'M8,-410 q12,-8 24,0' : '');
      if (mood === 'tease') { eyeW[1].setAttribute('opacity', 0); pupils[1].setAttribute('opacity', 0); sparkle[1].setAttribute('opacity', 0); } else { [eyeW[1], pupils[1], sparkle[1]].forEach((e) => e.setAttribute('opacity', 1)); }
      const look = { phone: [5, 5], giggle: [0, 0], tease: [-3, 0], wow: [0, -1], pout: [-4, 2], namaste: [0, 0] }[mood];
      pupils.forEach((p, i) => { p.setAttribute('cx', (i ? 20 : -20) + look[0]); p.setAttribute('cy', -409 + look[1]); });
      eyeW.forEach((e) => e.setAttribute('ry', mood === 'wow' ? 14 : 11));
      brows.setAttribute('d', mood === 'wow' ? 'M-32,-440 q12,-10 24,0 M8,-440 q12,-10 24,0' : mood === 'pout' ? 'M-32,-430 q12,4 24,6 M8,-424 q12,-2 24,-6' : mood === 'tease' ? 'M-32,-434 q12,-6 24,0 M8,-438 q12,-8 24,-2' : 'M-32,-432 q12,-8 24,0 M8,-432 q12,-8 24,0');
      const open = mood === 'giggle' || mood === 'wow';
      laugh.setAttribute('d', mood === 'giggle' ? 'M-18,-382 Q0,-356 18,-382Z' : mood === 'wow' ? 'M-9,-378 a9,11 0 1,0 18,0 a9,11 0 1,0 -18,0' : '');
      mouth.setAttribute('d', open ? '' : mood === 'pout' ? 'M-10,-376 q10,-6 20,0' : mood === 'tease' ? 'M-16,-380 Q4,-366 20,-384' : 'M-16,-380 Q0,-366 16,-380');
      const tk = talking('pinky', t);
      if (tk > 0.05) { const h = 3 + 10 * tk; laugh.setAttribute('d', ''); mouth.setAttribute('d', `M-10,-378 a10,${h} 0 1,0 20,0 a10,${h} 0 1,0 -20,0`); mouth.setAttribute('fill', '#8A2A2A'); } else mouth.setAttribute('fill', 'none');
      head.setAttribute('transform', `rotate(${mood === 'phone' ? 7 : mood === 'tease' ? -7 : mood === 'giggle' ? Math.sin(t * 9) * 3 : Math.sin(t * 2) * 2} 0 -350)`);
      plait.setAttribute('transform', `rotate(${Math.sin(t * 3) * 2 + (mood === 'giggle' ? Math.sin(t * 9) * 3 : 0)} 46 -330)`);
    },
  };
}
SPEAKERS.pinky = ['पिंकी', '#D9477A', 'right'];

// ---------------- Ram Raja (Orchha) and other royal pieces ----------------
// Ram as king, shown through his royal symbols (no drawn face): a gold chhatra (royal umbrella) with a fringe,
// a crown on a cushion, and his bow with an arrow, on a saffron field. Used for any deity-as-king moment.
function ramRajaSymbols(parent) {
  const g = el('g', {}, parent);
  el('circle', { r: 300, fill: '#FFE7A8', opacity: 0.35, filter: SOFT }, g);
  // chhatra
  el('path', { d: 'M0,-300 L0,-40', stroke: '#8A5A12', 'stroke-width': 10 }, g);
  el('path', { d: 'M-210,-200 Q0,-330 210,-200 Z', fill: '#E8B23A', stroke: INK, 'stroke-width': 5 }, g);
  for (let i = 0; i < 15; i++) { const x = -200 + i * 28.5; el('path', { d: `M${x},-200 l14,26 l14,-26`, fill: '#C8283A', stroke: INK, 'stroke-width': 2 }, g); }
  dotsAlong(g, 'M-190,-212 Q0,-318 190,-212', '#FFF4D6', 18, 4);
  el('circle', { cx: 0, cy: -310, r: 14, fill: GOLD, stroke: INK, 'stroke-width': 3 }, g);
  // crown on a cushion
  el('ellipse', { cx: 0, cy: 70, rx: 120, ry: 34, fill: '#C8283A', stroke: INK, 'stroke-width': 4 }, g);
  dotsAlong(g, 'M-110,74 Q0,104 110,74', '#F4C452', 14, 3);
  el('path', { d: 'M-80,50 L-90,-50 L-45,-10 L0,-80 L45,-10 L90,-50 L80,50Z', fill: GOLD, stroke: INK, 'stroke-width': 5, 'stroke-linejoin': 'round' }, g);
  [-45, 0, 45].forEach((x, i) => el('circle', { cx: x, cy: i === 1 ? 0 : 14, r: 11, fill: i === 1 ? '#C8283A' : '#3E6FB0', stroke: INK, 'stroke-width': 2 }, g));
  dotsAlong(g, 'M-78,40 L78,40', '#FFF4D6', 14, 3);
  // a pair of chamaras (royal fly-whisks) either side: the signs of a king
  [-1, 1].forEach((sd) => {
    el('path', { d: `M${sd * 170},120 L${sd * 210},-60`, stroke: '#8A5A22', 'stroke-width': 10, 'stroke-linecap': 'round' }, g);
    el('path', { d: `M${sd * 210},-60 C${sd * 260},-120 ${sd * 250},-200 ${sd * 210},-230 C${sd * 170},-200 ${sd * 160},-120 ${sd * 210},-60Z`, fill: '#FFF8E8', stroke: INK, 'stroke-width': 3 }, g);
  });
  return g;
}
// A policeman in khaki, front-on, at "present arms": rifle upright in front of him. salute(k): 0 at ease … 1 presenting.
function policeman(parent, x, y, sc = 1) {
  const g = el('g', { 'data-cut': 1 }, parent);
  const kh = '#B89A5E', khD = '#8A7240', skin = '#B97A4F';
  const ink = { stroke: INK, 'stroke-width': 4, 'stroke-linejoin': 'round' };
  el('path', { d: 'M-44,-200 L-50,-12 L-12,-12 L-4,-170 L4,-170 L12,-12 L50,-12 L44,-200Z', fill: kh, ...ink }, g);
  el('path', { d: 'M-58,-14 L-10,-14 L-10,4 L-62,4Z M10,-14 L58,-14 L62,4 L10,4Z', fill: '#1E1410', ...ink }, g);
  el('path', { d: 'M-60,-340 C-76,-300 -78,-240 -62,-196 L62,-196 C78,-240 76,-300 60,-340 C30,-356 -30,-356 -60,-340Z', fill: kh, ...ink }, g);
  el('rect', { x: -62, y: -214, width: 124, height: 18, fill: '#6B4A2A', stroke: INK, 'stroke-width': 3 }, g);
  el('rect', { x: -10, y: -214, width: 20, height: 18, fill: '#C9A24A', stroke: INK, 'stroke-width': 2 }, g);
  el('path', { d: 'M-40,-300 L-20,-300 M20,-300 L40,-300', stroke: khD, 'stroke-width': 6 }, g);
  el('path', { d: 'M-60,-334 L-30,-334 M30,-334 L60,-334', stroke: '#C8283A', 'stroke-width': 8 }, g);
  const head = el('g', {}, g);
  el('rect', { x: -14, y: -368, width: 28, height: 26, fill: skin }, head);
  el('ellipse', { cx: 0, cy: -408, rx: 50, ry: 56, fill: skin, ...ink }, head);
  el('path', { d: 'M-38,-376 C-24,-388 -8,-388 0,-380 C8,-388 24,-388 38,-376 C24,-382 10,-378 0,-374 C-10,-378 -24,-382 -38,-376Z', fill: '#1E1612' }, head);
  [-18, 18].forEach((ex) => el('circle', { cx: ex, cy: -410, r: 6, fill: '#1E1612' }, head));
  el('path', { d: 'M-30,-428 q12,-6 22,0 M8,-428 q12,-6 22,0', stroke: '#1E1612', 'stroke-width': 5, fill: 'none' }, head);
  // peaked khaki cap with a badge (never a round cap)
  el('path', { d: 'M-54,-446 C-50,-490 50,-490 54,-446Z', fill: kh, ...ink }, head);
  el('path', { d: 'M-58,-446 L58,-446 L64,-434 L-30,-434Z', fill: '#1E1410', ...ink }, head);
  el('circle', { cx: 0, cy: -466, r: 10, fill: '#C9A24A', stroke: INK, 'stroke-width': 2 }, head);
  const armL = el('path', { stroke: kh, 'stroke-width': 26, 'stroke-linecap': 'round', fill: 'none' }, g);
  const armR = el('path', { stroke: kh, 'stroke-width': 26, 'stroke-linecap': 'round', fill: 'none' }, g);
  const rifle = el('g', {}, g);
  el('rect', { x: -8, y: -250, width: 16, height: 280, rx: 4, fill: '#5A3A22', stroke: INK, 'stroke-width': 3 }, rifle);
  el('rect', { x: -5, y: -330, width: 10, height: 90, fill: '#4A4A52', stroke: INK, 'stroke-width': 2 }, rifle);
  return {
    g,
    pose(t, salute = 1) {
      g.setAttribute('transform', `translate(${x},${y}) scale(${sc})`);
      const ry = lerp(-60, -250, ease(salute)), rx = lerp(70, 0, ease(salute));
      rifle.setAttribute('transform', `translate(${rx},${ry + 160}) rotate(${lerp(8, 0, salute)})`);
      armR.setAttribute('d', `M52,-330 Q${lerp(80, 50, salute)},${lerp(-260, -280, salute)} ${rx + 10},${ry + 20}`);
      armL.setAttribute('d', `M-52,-330 Q${lerp(-80, -30, salute)},${lerp(-260, -240, salute)} ${lerp(-70, -12, salute)},${lerp(-150, ry + 110, salute)}`);
    },
  };
}
// Orchha's Ram Raja temple, drawn from photos of the real front: a white-washed palace with saffron-orange
// ornament. A tall central gateway: a big scalloped (multi-foil) arch over a glowing doorway, orange bulb ornaments
// either side, a deep eave on brackets, a row of arched windows above, and a semicircular latticed crown with small
// orange domes and a yellow flag. Maroon sandstone at the base, two old cannons flanking the steps, a black-and-white
// chequered floor, and long white wings with orange-framed windows on both sides.
function orchhaTemple(parent) {
  const g = el('g', {}, parent);
  const W = '#F7F1E6', Wd = '#E6DCCB', O = '#E2763A', Ol = '#F3B07A', Od = '#B8562A', M = '#8A3A2A';
  const ink = { stroke: INK, 'stroke-width': 3.5, 'stroke-linejoin': 'round' };
  // side wings
  [[-160, 340], [740, 1240]].forEach(([x0, x1]) => {
    el('path', { d: `M${x0},1500 L${x0},1010 L${x1},1010 L${x1},1500Z`, fill: W, ...ink }, g);
    for (let x = x0 + 12; x < x1 - 10; x += 34) el('path', { d: `M${x},1010 l0,-16 l20,0 l0,16`, fill: W, ...ink }, g);
    for (let row = 0; row < 2; row++) {
      const y = 1080 + row * 170;
      el('path', { d: `M${x0},${y - 20} L${x1},${y - 20} L${x1},${y - 6} L${x0},${y - 6}Z`, fill: O, ...ink }, g);
      for (let x = x0 + 50; x < x1 - 60; x += 110) {
        el('path', { d: `M${x},${y + 90} L${x},${y + 30} C${x},${y + 4} ${x + 50},${y + 4} ${x + 50},${y + 30} L${x + 50},${y + 90}Z`, fill: '#3A2416', stroke: O, 'stroke-width': 9 }, g);
      }
    }
  });
  // the lit stone courtyard in front
  el('rect', { x: -400, y: 1500, width: 1900, height: 900, fill: '#B8A88E' }, g);
  el('ellipse', { cx: 540, cy: 1560, rx: 520, ry: 120, fill: '#FFE2A8', opacity: 0.35, filter: SOFT }, g);
  // maroon sandstone base across the whole front
  el('rect', { x: -200, y: 1430, width: 1480, height: 90, fill: M, ...ink }, g);
  // the central gateway block
  el('path', { d: 'M300,1500 L300,860 L780,860 L780,1500Z', fill: W, ...ink }, g);
  // upper storey: arched windows between orange pilasters, a latticed semicircular crown, small orange domes
  el('rect', { x: 300, y: 860, width: 480, height: 200, fill: Wd, ...ink }, g);
  for (let k = 0; k < 5; k++) {
    const x = 330 + k * 86;
    el('rect', { x: x - 10, y: 900, width: 10, height: 150, fill: O }, g);
    el('path', { d: `M${x + 6},1050 L${x + 6},950 C${x + 6},916 ${x + 66},916 ${x + 66},950 L${x + 66},1050Z`, fill: '#2A1A10', stroke: O, 'stroke-width': 8 }, g);
  }
  el('path', { d: 'M330,860 C330,660 750,660 750,860Z', fill: W, ...ink }, g);
  el('path', { d: 'M370,860 C370,710 710,710 710,860Z', fill: Ol, stroke: O, 'stroke-width': 10 }, g);
  for (let x = 390; x < 700; x += 40) el('path', { d: `M${x},862 L${x},${860 - Math.sqrt(Math.max(0, 170 * 170 - (x - 540) * (x - 540))) * 0.85}`, stroke: O, 'stroke-width': 5 }, g);
  for (let y = 760; y < 860; y += 34) el('path', { d: `M372,${y} L708,${y}`, stroke: O, 'stroke-width': 4, opacity: 0.8 }, g);
  [[330, 880], [750, 880], [430, 760], [650, 760]].forEach(([cx, cy], k) => {
    const r = k < 2 ? 46 : 30;
    el('path', { d: `M${cx - r},${cy} C${cx - r},${cy - r * 1.4} ${cx + r},${cy - r * 1.4} ${cx + r},${cy}Z`, fill: O, ...ink }, g);
    el('path', { d: `M${cx},${cy - r * 1.05} L${cx},${cy - r * 1.4}`, stroke: INK, 'stroke-width': 3 }, g);
    el('circle', { cx, cy: cy - r * 1.45, r: 6, fill: GOLD, stroke: INK, 'stroke-width': 2 }, g);
  });
  // the deep eave on brackets
  el('path', { d: 'M230,1080 L850,1080 L800,1112 L280,1112Z', fill: O, ...ink }, g);
  for (let x = 300; x < 790; x += 44) el('path', { d: `M${x},1112 l10,26 l10,-26`, fill: Od, ...ink }, g);
  // ground floor: orange bulb ornaments either side, the scalloped arch, the glowing doorway
  [370, 710].forEach((cx) => {
    el('rect', { x: cx - 56, y: 1150, width: 112, height: 280, fill: Ol, stroke: O, 'stroke-width': 6 }, g);
    el('path', { d: `M${cx - 50},1250 C${cx - 60},1180 ${cx + 60},1180 ${cx + 50},1250 C${cx + 40},1270 ${cx - 40},1270 ${cx - 50},1250Z`, fill: O, ...ink }, g);
    el('path', { d: `M${cx},1176 L${cx},1156`, stroke: INK, 'stroke-width': 3 }, g);
    el('path', { d: `M${cx - 36},1330 L${cx - 36},1290 C${cx - 36},1270 ${cx + 36},1270 ${cx + 36},1290 L${cx + 36},1330Z`, fill: '#3A2416', stroke: O, 'stroke-width': 6 }, g);
  });
  el('path', { d: 'M430,1430 L430,1250 C430,1150 650,1150 650,1250 L650,1430Z', fill: O, ...ink }, g);
  // scallops around the arch
  for (let k = 0; k <= 12; k++) { const a = Math.PI + (k / 12) * Math.PI; el('circle', { cx: 540 + Math.cos(a) * 104, cy: 1250 + Math.sin(a) * 100, r: 13, fill: Od, stroke: INK, 'stroke-width': 2 }, g); }
  el('path', { d: 'M460,1430 L460,1260 C460,1180 620,1180 620,1260 L620,1430Z', fill: '#F2C45A', stroke: Od, 'stroke-width': 6 }, g);
  el('path', { d: 'M490,1430 L490,1280 C490,1230 590,1230 590,1280 L590,1430Z', fill: '#2A1A10', ...ink }, g);
  const glow = el('path', { d: 'M500,1430 L500,1300 C500,1260 580,1260 580,1300 L580,1430Z', fill: '#FFC86A', opacity: 0.55, filter: GLOW }, g);
  // a toran of marigolds across the doorway
  for (let k = 0; k < 9; k++) { const x = 470 + k * 17.5, y = 1240 + Math.sin((k / 8) * Math.PI) * 14; el('circle', { cx: x, cy: y, r: 7, fill: k % 2 ? '#F2A93A' : '#E8632E', stroke: INK, 'stroke-width': 1.5 }, g); }
  // steps and a chequered floor
  el('path', { d: 'M440,1430 L640,1430 L660,1460 L420,1460Z', fill: '#E8E0D2', ...ink }, g);
  el('path', { d: 'M410,1460 L670,1460 L690,1490 L390,1490Z', fill: '#E8E0D2', ...ink }, g);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 14; c++) if ((r + c) % 2 === 0) el('rect', { x: 330 + c * 30, y: 1496 + r * 22, width: 30, height: 22, fill: '#1E1410' }, g);
  // the two cannons flanking the steps: Ram is the king of Orchha
  [[300, -1], [780, 1]].forEach(([cx, dir]) => {
    const cn = el('g', { transform: `translate(${cx},1500) scale(${dir},1)` }, g);
    el('circle', { cx: -20, cy: -16, r: 22, fill: '#6B4A2A', stroke: INK, 'stroke-width': 3 }, cn);
    el('path', { d: 'M-50,-46 L80,-30 L80,-10 L-50,-20Z', fill: '#2A2A2E', ...ink }, cn);
    el('circle', { cx: 80, cy: -20, r: 11, fill: '#2A2A2E', ...ink }, cn);
  });
  // festival lights along the crown, the eave and the wings' rooflines (they twinkle)
  const lights = el('g', {}, g);
  const lightPaths = ['M330,858 C330,664 750,664 750,858', 'M230,1078 L850,1078', 'M-160,1008 L340,1008', 'M740,1008 L1240,1008', 'M300,1150 L300,1430', 'M780,1150 L780,1430'];
  lightPaths.forEach((d) => dotsAlong(lights, d, '#FFE28A', 22, 4.5));
  lights.setAttribute('filter', GLOW);
  // the yellow flag on top
  el('path', { d: 'M540,690 L540,560', stroke: INK, 'stroke-width': 5 }, g);
  const flag = el('path', { fill: '#F2C94A', stroke: INK, 'stroke-width': 3 }, g);
  dotsAlong(g, 'M300,1428 L780,1428', '#FFF4E2', 16, 3, 0.7);
  return {
    g,
    animate(t) {
      flag.setAttribute('d', `M540,560 Q${580},${568 + Math.sin(t * 6) * 8} ${630},${576 + Math.sin(t * 6 + 1) * 10} L540,610Z`);
      glow.setAttribute('opacity', (0.45 + 0.15 * Math.sin(t * 3)).toFixed(2));
      lights.setAttribute('opacity', (0.75 + 0.25 * Math.sin(t * 4)).toFixed(2));
    },
  };
}
// A forwarded image on Chacha's phone, filling the screen: the hook's first frame. content: an SVG group to show.
function forwardPhone(parent) {
  const g = el('g', {}, parent);
  el('rect', { x: 90, y: 300, width: 900, height: 1500, rx: 70, fill: '#1E1E26', stroke: '#000', 'stroke-width': 6 }, g);
  el('rect', { x: 130, y: 380, width: 820, height: 1340, rx: 24, fill: '#EDE3D2' }, g);
  const card = el('g', {}, g);
  el('rect', { x: 170, y: 470, width: 740, height: 1050, rx: 26, fill: '#FFFDF6', stroke: '#C9C0B0', 'stroke-width': 3 }, card);
  el('text', { x: 200, y: 520, 'font-family': 'Mukta', 'font-weight': 500, 'font-size': 32, fill: '#7A7268' }, card).textContent = '↪↪ कई बार फ़ॉरवर्ड किया गया';
  el('rect', { x: 200, y: 545, width: 680, height: 700, rx: 16, fill: '#E8962E' }, card);
  const art = el('g', {}, card);
  const caption = el('text', { x: 540, y: 1320, 'text-anchor': 'middle', 'font-family': 'Tiro', 'font-size': 54, fill: '#1E1410' }, card);
  const caption2 = el('text', { x: 540, y: 1390, 'text-anchor': 'middle', 'font-family': 'Tiro', 'font-size': 54, fill: '#B4362B' }, card);
  el('text', { x: 870, y: 1490, 'text-anchor': 'end', 'font-family': 'Mukta', 'font-weight': 500, 'font-size': 28, fill: '#9A9288' }, card).textContent = 'सुबह 6:02 ✓✓';
  return { g, art, setCaption(a, b) { caption.textContent = a; caption2.textContent = b; } };
}
