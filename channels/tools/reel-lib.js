/**
 * Shared runtime for channel reels, on top of the explainer-video ExplainerStage.
 *
 * An episode's index.html calls setupReel({ scenes, theme, ... }). This reads script.json (what is said and
 * shown) and out/timeline.json (when, from narrate.py), and then:
 *   - groups consecutive beats with the same `scene` into runs and cross-fades between runs;
 *   - calls scenes[name](ctx, s) with a pure function of time, where
 *       s = { t, lt (seconds into the run), dur, p (0..1), k (beat index in the run), bt (seconds into
 *       that beat), beatAt(k) (local start of beat k), W, H, run };
 *   - draws the big word (beat.big) near the top, and the spoken line as a subtitle at the bottom with the
 *     current word highlighted, because most reels are watched muted;
 *   - exposes window.DUR, EVENTS, BGM and BGM_GAIN for build.mjs.
 */
import { ExplainerStage } from "/core/runtime/stage.js";
import { clamp, Easing } from "/core/runtime/motion.js";

const FONTS = [
  ["Baloo", "baloo-2-devanagari-800-normal.woff2", 800, "U+0900-097F,U+1CD0-1CF9,U+200C-200D,U+20A8,U+20B9,U+25CC,U+A830-A839,U+A8E0-A8FF"],
  ["Baloo", "baloo-2-latin-800-normal.woff2", 800, "U+0000-00FF,U+2000-206F,U+2190-21FF,U+2200-22FF"],
  ["Baloo", "baloo-2-devanagari-700-normal.woff2", 700, "U+0900-097F,U+200C-200D,U+20B9,U+25CC"],
  ["Baloo", "baloo-2-latin-700-normal.woff2", 700, "U+0000-00FF,U+2000-206F,U+2190-21FF,U+2200-22FF"],
  ["Mukta", "mukta-devanagari-800-normal.woff2", 800, "U+0900-097F,U+200C-200D,U+20B9,U+25CC"],
  ["Mukta", "mukta-latin-800-normal.woff2", 800, "U+0000-00FF,U+2000-206F,U+2190-21FF,U+2200-22FF"],
  ["Mukta", "mukta-devanagari-600-normal.woff2", 600, "U+0900-097F,U+200C-200D,U+20B9,U+25CC"],
  ["Mukta", "mukta-latin-600-normal.woff2", 600, "U+0000-00FF,U+2000-206F,U+2190-21FF,U+2200-22FF"],
  ["Tiro", "tiro-devanagari-hindi-devanagari-400-normal.woff2", 400, "U+0900-097F,U+200C-200D,U+20B9,U+25CC"],
  ["Tiro", "tiro-devanagari-hindi-latin-400-normal.woff2", 400, "U+0000-00FF,U+2000-206F,U+2190-21FF,U+2200-22FF"],
];

export const ease = Easing;
export const cl = clamp;
export const lerp = (a, b, t) => a + (b - a) * t;
export const ramp = (t, a, b, fn = Easing.easeInOutCubic) => fn(clamp((t - a) / (b - a), 0, 1));
/** Deterministic hash → 0..1 */
export const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export function backOut(x, s = 1.7) { x = clamp(x, 0, 1) - 1; return x * x * ((s + 1) * x + s) + 1; }

export async function setupReel(cfg) {
  await Promise.all(FONTS.map(async ([fam, file, weight, range]) => {
    const f = new FontFace(fam, `url(/channels/fonts/${file})`, { weight: String(weight), unicodeRange: range });
    await f.load(); document.fonts.add(f);
  }));
  const script = await (await fetch("/ep/script.json")).json();
  const tl = await (await fetch("/ep/out/timeline.json")).json();
  const beats = script.beats.map((b, i) => ({ ...b, ...tl.beats[i], i }));
  // A beat "owns" screen time from its start until the next beat starts.
  beats.forEach((b, i) => { b.until = i + 1 < beats.length ? beats[i + 1].start : Math.min(tl.duration, b.end + 0.5); });
  beats[0].start = 0;
  const runs = [];
  for (const b of beats) {
    const last = runs[runs.length - 1];
    if (last && last.scene === b.scene) last.beats.push(b);
    else runs.push({ scene: b.scene, beats: [b] });
  }
  runs.forEach((r, i) => { r.start = r.beats[0].start; r.end = i + 1 < runs.length ? runs[i + 1].beats[0].start : tl.duration; r.i = i; });

  const theme = {
    bigFont: "Baloo", bigSize: 128, bigColor: "#FFF4E6", bigStroke: "rgba(40,10,30,0.55)", bigY: 380,
    subFont: "Mukta", subSize: 52, subColor: "#FFFFFF", subHi: "#FFD349", subY: 1500, subShadow: "rgba(0,0,0,0.6)",
    fade: 0.55, ...cfg.theme,
  };
  const events = [];
  runs.forEach((r, i) => { if (i > 0) events.push({ t: +(r.start + 0.02).toFixed(3), sfx: cfg.cutSfx || "whoosh", gain: 0.32 }); });
  // cfg.shotEvery: scenes cut to a new framing every N seconds (the scene draws the framing); mark each cut.
  if (cfg.shotEvery) runs.forEach((r) => { for (let c = r.start + cfg.shotEvery; c < r.end - 0.6; c += cfg.shotEvery) events.push({ t: +c.toFixed(3), sfx: "click", gain: 0.14 }); });
  beats.forEach((b) => {
    if (b.sfx) events.push({ t: +(b.start + (b.sfxAt || 0)).toFixed(3), sfx: b.sfx, gain: b.sfxGain ?? 0.5 });
    else if (b.big) events.push({ t: +(b.start + 0.05).toFixed(3), sfx: "pop", gain: 0.28 });
  });
  window.DUR = tl.duration; window.EVENTS = events; window.BGM = cfg.bgm || script.bgm || "minimal_pad"; window.BGM_GAIN = cfg.bgmGain ?? 0.2;

  const stage = new ExplainerStage({ id: script.id, title: script.title, duration: tl.duration, fps: 30, bg: cfg.bg || "#000", aspect: "9:16" });
  const W = stage.W, H = stage.H;
  const off = document.createElement("canvas"); off.width = W; off.height = H;
  const octx = off.getContext("2d");

  function sceneState(r, t) {
    const lt = t - r.start;
    let k = 0;
    for (let j = 0; j < r.beats.length; j++) if (t >= r.beats[j].start - 0.001) k = j;
    return { t, lt, dur: r.end - r.start, p: clamp(lt / (r.end - r.start), 0, 1), k, bt: t - r.beats[k].start,
      beatAt: (j) => r.beats[Math.min(j, r.beats.length - 1)].start - r.start, W, H, run: r, beat: r.beats[k], beats: r.beats };
  }
  function drawScene(ctx, r, t) {
    const fn = cfg.scenes[r.scene];
    ctx.save();
    if (fn) fn(ctx, sceneState(r, t));
    else { ctx.fillStyle = "#222"; ctx.fillRect(0, 0, W, H); }
    ctx.restore();
  }

  function wrap(ctx, words, maxW) {
    const lines = [[]]; let w = 0;
    const space = ctx.measureText(" ").width;
    for (const word of words) {
      const ww = ctx.measureText(word).width;
      if (lines[lines.length - 1].length && w + space + ww > maxW) { lines.push([]); w = 0; }
      lines[lines.length - 1].push(word); w += (w ? space : 0) + ww;
    }
    return lines;
  }

  // One word at a time, big and bouncy (theme.subMode = "word"). Uses Whisper's word times from
  // timeline.json when there are any, spread over the script's words.
  function drawWord(ctx, b, t) {
    const words = b.text.split(/\s+/).filter(Boolean);
    const tl = (b.words && b.words.length) ? b.words : null;
    const startOf = (j) => {
      if (tl) return tl[Math.round(j * (tl.length - 1) / Math.max(1, words.length - 1))];
      return b.start + (b.end - b.start) * j / words.length;
    };
    let j = -1;
    for (let q = 0; q < words.length; q++) if (t >= startOf(q) - 0.04) j = q;
    if (j < 0 || t > b.end + 0.25) return;
    const ws = startOf(j), pop = backOut(ramp(t, ws - 0.04, ws + 0.14, (x) => x), 2.2);
    ctx.save();
    ctx.translate(W / 2, theme.subY); ctx.scale(0.7 + 0.3 * pop, 0.7 + 0.3 * pop);
    ctx.font = `800 ${theme.wordSize || 112}px Baloo`;
    const m = ctx.measureText(words[j]).width, fit = Math.min(1, 900 / m); ctx.scale(fit, fit);
    ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
    ctx.shadowColor = "rgba(0,0,0,0.45)"; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
    ctx.lineWidth = 18; ctx.strokeStyle = theme.wordStroke || "#3B1A12"; ctx.strokeText(words[j], 0, 0);
    ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
    ctx.fillStyle = theme.wordColor || "#FFF3C4"; ctx.fillText(words[j], 0, 0);
    ctx.restore();
  }

  // 2–3 words at a time (theme.subMode = "chunk"): the spoken word in yellow, the rest white, thick black outline.
  function drawChunk(ctx, b, t) {
    // Prefer the words that were actually spoken (timeline "spoken": [[word, time], ...], from narrate.py).
    const sp = (b.spoken && b.spoken.length) ? b.spoken : null;
    const words = sp ? sp.map((x) => x[0]) : b.text.split(/\s+/).filter(Boolean);
    const tl = (b.words && b.words.length) ? b.words : null;
    const startOf = (j) => sp ? sp[j][1] : tl ? tl[Math.round(j * (tl.length - 1) / Math.max(1, words.length - 1))] : b.start + (b.end - b.start) * j / words.length;
    // group into chunks of up to 3 words / 16 letters, breaking after punctuation
    const chunks = []; let cur = [];
    words.forEach((w, j) => { cur.push(j); const len = cur.map((q) => words[q].length).reduce((x, y) => x + y, 0);
      if (cur.length === 3 || len > 16 || /[,।!?:]$/.test(w)) { chunks.push(cur); cur = []; } });
    if (cur.length) chunks.push(cur);
    let j = -1; for (let q = 0; q < words.length; q++) if (t >= startOf(q) - 0.04) j = q;
    if (j < 0 || t > b.end + 0.3) return;
    const ch = chunks.find((c) => c.includes(j));
    const cs = startOf(ch[0]), pop = backOut(ramp(t, cs - 0.04, cs + 0.14, (x) => x), 2);
    ctx.save(); ctx.translate(W / 2, theme.subY); ctx.scale(0.85 + 0.15 * pop, 0.85 + 0.15 * pop);
    ctx.font = `800 ${theme.wordSize || 92}px Baloo`; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
    const space = ctx.measureText(" ").width, ws = ch.map((q) => ctx.measureText(words[q]).width);
    const total = ws.reduce((x, y) => x + y, 0) + space * (ch.length - 1), fit = Math.min(1, 960 / total);
    ctx.scale(fit, fit);
    let x = -total / 2;
    ch.forEach((q, i) => {
      ctx.lineWidth = 16; ctx.strokeStyle = "#000000"; ctx.strokeText(words[q], x, 0);
      ctx.fillStyle = q === j ? (theme.wordHi || "#F4C543") : "#FFFFFF"; ctx.fillText(words[q], x, 0);
      x += ws[i] + space;
    });
    ctx.restore();
  }

  function drawSubtitle(ctx, b, t) {
    if (!b.text || cfg.subtitles === false) return;
    if (theme.subMode === "word") return drawWord(ctx, b, t);
    if (theme.subMode === "chunk") return drawChunk(ctx, b, t);
    const spoken = b.end - b.start;
    const a = Math.min(ramp(t, b.start - 0.05, b.start + 0.2), 1 - ramp(t, b.until - 0.12, b.until + 0.05));
    if (a <= 0) return;
    const words = b.text.split(/\s+/);
    ctx.save();
    ctx.font = `800 ${theme.subSize}px ${theme.subFont}`;
    const lines = wrap(ctx, words, 900);
    // Word timing proportional to characters: close enough for a highlight.
    const lens = words.map((w) => w.length + 2); const tot = lens.reduce((x, y) => x + y, 0);
    let acc = 0; const wStart = lens.map((l) => { const s = acc / tot; acc += l; return b.start + s * spoken; });
    const lh = theme.subSize * 1.32;
    const y0 = theme.subY - (lines.length - 1) * lh;
    ctx.globalAlpha = a;
    ctx.textBaseline = "alphabetic";
    let wi = 0;
    lines.forEach((ln, li) => {
      const widths = ln.map((w) => ctx.measureText(w).width);
      const space = ctx.measureText(" ").width;
      const total = widths.reduce((x, y) => x + y, 0) + space * (ln.length - 1);
      let x = W / 2 - total / 2;
      ln.forEach((word, j) => {
        const cur = t >= wStart[wi] && (wi + 1 >= words.length || t < wStart[wi + 1]);
        ctx.lineJoin = "round"; ctx.lineWidth = 10; ctx.strokeStyle = theme.subShadow;
        ctx.strokeText(word, x, y0 + li * lh);
        ctx.fillStyle = cur ? theme.subHi : theme.subColor;
        ctx.fillText(word, x, y0 + li * lh);
        x += widths[j] + space; wi++;
      });
    });
    ctx.restore();
  }

  function drawBig(ctx, b, t) {
    if (!b.big) return;
    const inP = ramp(t, b.start, b.start + 0.45, (x) => x);
    const outA = 1 - ramp(t, b.until - 0.18, b.until + 0.02);
    const a = Math.min(clamp(inP * 2.2, 0, 1), outA);
    if (a <= 0) return;
    const sc = 0.82 + 0.18 * backOut(inP);
    const o = cfg.bigStyle ? cfg.bigStyle(b) || {} : {};
    const y = (o.y ?? b.bigY ?? cfg.bigY?.[b.scene] ?? theme.bigY);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(W / 2, y); ctx.scale(sc, sc);
    ctx.font = `${o.weight || 800} ${o.size || theme.bigSize}px ${o.font || theme.bigFont}`;
    let m = ctx.measureText(b.big).width;
    const fit = Math.min(1, 940 / m);
    ctx.scale(fit, fit);
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.lineJoin = "round"; ctx.lineWidth = 16; ctx.strokeStyle = o.stroke || theme.bigStroke;
    if (o.glow) { ctx.shadowColor = o.glow; ctx.shadowBlur = 30; }
    ctx.strokeText(b.big, 0, 0); ctx.shadowBlur = 0;
    ctx.fillStyle = o.color || b.bigColor || theme.bigColor;
    ctx.fillText(b.big, 0, 0);
    ctx.restore();
    stage.frameTexts.push({ text: b.big, role: "headline", x0: W / 2 - m * fit / 2, x1: W / 2 + m * fit / 2, y0: y - 70, y1: y + 70, alpha: a });
  }

  stage.start((t, st) => {
    const ctx = st.ctx;
    let ri = 0;
    for (let j = 0; j < runs.length; j++) if (t >= runs[j].start) ri = j;
    const r = runs[ri];
    const lt = t - r.start;
    if (ri > 0 && lt < theme.fade && r.beats[0].cut !== true) {
      drawScene(ctx, runs[ri - 1], t);
      octx.setTransform(1, 0, 0, 1, 0, 0); octx.clearRect(0, 0, W, H);
      drawScene(octx, r, t);
      ctx.save(); ctx.globalAlpha = Easing.easeInOutCubic(lt / theme.fade); ctx.drawImage(off, 0, 0); ctx.restore();
    } else drawScene(ctx, r, t);
    if (cfg.overlay) { ctx.save(); cfg.overlay(ctx, { t, W, H, run: r, script }); ctx.restore(); }
    const bi = beats.findIndex((b) => t >= b.start && t < b.until);
    if (bi >= 0) { drawBig(ctx, beats[bi], t); drawSubtitle(ctx, beats[bi], t); }
  });
  return { stage, beats, runs, script, W, H };
}

/* ---------- small drawing helpers shared by episodes ---------- */
export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
export function glow(ctx, x, y, r, color, a = 1) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color); g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
}
export function label(ctx, text, x, y, { size = 44, font = "Mukta", weight = 800, color = "#fff", align = "center", alpha = 1, stroke = null } = {}) {
  ctx.save(); ctx.globalAlpha *= alpha; ctx.font = `${weight} ${size}px ${font}`; ctx.textAlign = align; ctx.textBaseline = "middle";
  if (stroke) { ctx.lineJoin = "round"; ctx.lineWidth = size * 0.18; ctx.strokeStyle = stroke; ctx.strokeText(text, x, y); }
  ctx.fillStyle = color; ctx.fillText(text, x, y); ctx.restore();
}
