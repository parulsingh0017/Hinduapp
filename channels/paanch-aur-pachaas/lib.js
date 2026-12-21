import { ramp, lerp, hash, backOut, cl, rr, glow, label, ease } from "/channels/tools/reel-lib.js";

// Two worlds. Kid: kurzgesagt-cosmos / creature-fable brights. Real: llm-transformer-3d chalk on navy.
export const K = { sky: "#78EBF9", sky2: "#C9F6FF", grass: "#7BD389", grass2: "#4FB36B", sun: "#FFD349", coral: "#FF5770", paper: "#FFF8EC", ink: "#22304A", wood: "#C98A4B" };
export const R = { bg: "#0B1020", bg2: "#141B33", chalk: "#F2F2F2", dim: "rgba(242,242,242,0.35)", teal: "#2EC4B6", gold: "#FFB703", coral: "#FB5607", violet: "#8338EC" };

/* ---------- worlds ---------- */
export function kidWorld(ctx, W, H, t) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, K.sky); g.addColorStop(0.62, K.sky2); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  glow(ctx, 860, 520, 240, "rgba(255,240,170,0.9)"); ctx.fillStyle = K.sun; ctx.beginPath(); ctx.arc(860, 520, 90, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 4; i++) { // clouds drifting
    const x = ((hash(i) * 1400 + t * (14 + i * 5)) % 1500) - 200, y = 360 + hash(i + 9) * 380;
    ctx.fillStyle = "rgba(255,255,255,0.9)"; for (let j = 0; j < 4; j++) { ctx.beginPath(); ctx.arc(x + j * 50, y + (j % 2) * -22, 46 + (j % 2) * 14, 0, Math.PI * 2); ctx.fill(); }
  }
  ctx.fillStyle = K.grass2; ctx.beginPath(); ctx.ellipse(250, 1560, 700, 300, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = K.grass; ctx.beginPath(); ctx.ellipse(850, 1600, 720, 320, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(0, 1640, W, H - 1640);
}
export function realWorld(ctx, W, H, t, grid = 1) {
  const g = ctx.createRadialGradient(W / 2, 900, 100, W / 2, 900, 1200); g.addColorStop(0, R.bg2); g.addColorStop(1, R.bg); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalAlpha = 0.08 * grid; ctx.strokeStyle = R.chalk; ctx.lineWidth = 1;
  for (let x = 0; x <= W; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  for (let y = 0; y <= H; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.restore();
}
export function night(ctx, W, H, t) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#14204A"); g.addColorStop(1, "#3D4F8F"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 70; i++) { const a = 0.4 + 0.6 * Math.abs(Math.sin(t * (0.8 + hash(i) * 2) + i)); ctx.globalAlpha = a; ctx.fillStyle = "#FFF6D8"; ctx.beginPath(); ctx.arc(hash(i + 1) * W, hash(i + 2) * H * 0.85, 1.5 + hash(i + 3) * 3, 0, Math.PI * 2); ctx.fill(); }
  ctx.globalAlpha = 1;
}

/* ---------- Chintu, the channel's robot ---------- */
export function chintu(ctx, x, y, s, t, { wire = false, mood = "happy", wave = 0, look = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const bob = Math.sin(t * 3) * 6;
  ctx.translate(0, bob);
  const fill = (c) => { if (wire) { ctx.strokeStyle = R.teal; ctx.lineWidth = 4; ctx.stroke(); } else { ctx.fillStyle = c; ctx.fill(); } };
  if (wire) { ctx.shadowColor = R.teal; ctx.shadowBlur = 18; }
  // antenna
  ctx.strokeStyle = wire ? R.teal : K.ink; ctx.lineWidth = 8; ctx.lineCap = "round";
  const sw = Math.sin(t * 4) * 0.15;
  ctx.beginPath(); ctx.moveTo(0, -150); ctx.lineTo(Math.sin(sw) * 70, -150 - Math.cos(sw) * 70); ctx.stroke();
  ctx.beginPath(); ctx.arc(Math.sin(sw) * 70, -150 - Math.cos(sw) * 70, 18, 0, Math.PI * 2); fill(K.coral);
  // feet
  ctx.beginPath(); ctx.ellipse(-60, 150, 46, 22, 0, 0, Math.PI * 2); fill("#3A4A6B");
  ctx.beginPath(); ctx.ellipse(60, 150, 46, 22, 0, 0, Math.PI * 2); fill("#3A4A6B");
  // arms
  ctx.save(); ctx.translate(-135, 30); ctx.rotate(-0.5 - wave * (0.9 + Math.sin(t * 9) * 0.3)); rr(ctx, -18, -10, 36, 110, 18); fill("#BFD9F2"); ctx.restore();
  ctx.save(); ctx.translate(135, 30); ctx.rotate(0.5); rr(ctx, -18, -10, 36, 110, 18); fill("#BFD9F2"); ctx.restore();
  // body
  ctx.beginPath(); ctx.arc(0, 0, 155, 0, Math.PI * 2); fill("#E9F3FF");
  if (!wire) { ctx.fillStyle = "rgba(255,255,255,0.7)"; ctx.beginPath(); ctx.ellipse(-60, -80, 50, 26, -0.6, 0, Math.PI * 2); ctx.fill(); }
  // face screen
  rr(ctx, -105, -75, 210, 130, 50); fill(K.ink);
  if (wire) { // inside: a few layers of neurons
    ctx.shadowBlur = 0;
    for (let l = 0; l < 3; l++) for (let n = 0; n < 4; n++) {
      const nx = -60 + l * 60, ny = -50 + n * 28;
      for (let m = 0; m < 4 && l < 2; m++) { ctx.strokeStyle = `rgba(46,196,182,${0.15 + 0.3 * Math.abs(Math.sin(t * 3 + l + n + m))})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(nx, ny); ctx.lineTo(nx + 60, -50 + m * 28); ctx.stroke(); }
      ctx.fillStyle = R.gold; ctx.beginPath(); ctx.arc(nx, ny, 5, 0, Math.PI * 2); ctx.fill();
    }
  } else {
    const blink = (t % 3.2) < 0.12 ? 0.15 : 1;
    ctx.fillStyle = "#7FF7FF"; ctx.shadowColor = "#7FF7FF"; ctx.shadowBlur = 16;
    ctx.beginPath(); ctx.ellipse(-42 + look * 10, -15, 20, 24 * blink, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(42 + look * 10, -15, 20, 24 * blink, 0, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0; ctx.strokeStyle = "#7FF7FF"; ctx.lineWidth = 6;
    ctx.beginPath(); if (mood === "happy") ctx.arc(0, 15, 26, 0.25, Math.PI - 0.25); else { ctx.moveTo(-20, 30); ctx.lineTo(20, 30); } ctx.stroke();
  }
  ctx.restore();
}
export function bubble(ctx, x, y, w, h, text, { color = K.paper, ink = K.ink, size = 64, font = "Baloo", tail = "left", a = 1 } = {}) {
  ctx.save(); ctx.globalAlpha *= a;
  ctx.fillStyle = color; ctx.shadowColor = "rgba(0,0,0,0.18)"; ctx.shadowBlur = 20; rr(ctx, x - w / 2, y - h / 2, w, h, 40); ctx.fill();
  ctx.beginPath(); const tx = tail === "left" ? x - w / 4 : x + w / 4; ctx.moveTo(tx - 24, y + h / 2 - 4); ctx.lineTo(tx + (tail === "left" ? -40 : 40), y + h / 2 + 46); ctx.lineTo(tx + 24, y + h / 2 - 4); ctx.fill();
  ctx.shadowBlur = 0; label(ctx, text, x, y + 4, { size, font, color: ink }); ctx.restore();
}
export function tile(ctx, x, y, text, color, { size = 56, w = null, font = "Tiro", a = 1, glowC = null } = {}) {
  ctx.save(); ctx.globalAlpha *= a; ctx.font = `400 ${size}px ${font}`;
  const tw = w ?? ctx.measureText(text).width + 56;
  if (glowC) { ctx.shadowColor = glowC; ctx.shadowBlur = 30; }
  ctx.fillStyle = "rgba(20,27,51,0.9)"; rr(ctx, x - tw / 2, y - size * 0.85, tw, size * 1.7, 14); ctx.fill();
  ctx.shadowBlur = 0; ctx.strokeStyle = color; ctx.lineWidth = 4; ctx.stroke();
  label(ctx, text, x, y + 4, { size, font, weight: 400, color }); ctx.restore(); return tw;
}
export function block(ctx, x, y, text, color, rot = 0, a = 1) {
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.font = `800 64px Baloo`;
  const w = Math.max(150, ctx.measureText(text).width + 60);
  ctx.fillStyle = "rgba(0,0,0,0.15)"; rr(ctx, -w / 2 + 8, -54, w, 116, 22); ctx.fill();
  ctx.fillStyle = color; rr(ctx, -w / 2, -62, w, 116, 22); ctx.fill();
  label(ctx, text, 0, 0, { size: 64, font: "Baloo", color: "#fff" }); ctx.restore(); return w;
}


/* ---------- scenes every episode uses ---------- */
export const shared = {
  five(ctx, s) {
    const { W, H, t, lt } = s;
    kidWorld(ctx, W, H, t);
    // a birthday cake with five candles
    const up = backOut(ramp(lt, 0, 0.7, (x) => x));
    ctx.save(); ctx.translate(W / 2, 1180 + (1 - up) * 400);
    ctx.fillStyle = "#F7B2C4"; rr(ctx, -260, -60, 520, 200, 40); ctx.fill();
    ctx.fillStyle = K.paper; rr(ctx, -280, -90, 560, 70, 34); ctx.fill();
    ctx.fillStyle = "#E46F93"; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(-240 + i * 60, 40, 14, 0, Math.PI * 2); ctx.fill(); }
    for (let i = 0; i < 5; i++) {
      const cx = -160 + i * 80; ctx.fillStyle = [K.coral, K.sun, "#5B8CFF", K.grass2, "#B26BFF"][i]; rr(ctx, cx - 12, -200, 24, 110, 8); ctx.fill();
      const f = 1 + Math.sin(t * 11 + i) * 0.12; glow(ctx, cx, -225, 46, "rgba(255,200,80,0.8)");
      ctx.fillStyle = "#FFB020"; ctx.beginPath(); ctx.ellipse(cx, -225, 11, 20 * f, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  },  fifty(ctx, s) {
    const { W, H, t, lt } = s;
    // the toy world folds away diagonally, the real world is underneath
    realWorld(ctx, W, H, t, ramp(lt, 0.6, 1.4));
    const f = ease.easeInOutCubic(ramp(lt, 0, 0.75));
    if (f < 1) {
      ctx.save(); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W * (1 - f) * 2.2, 0); ctx.lineTo(0, H * (1 - f) * 1.4); ctx.closePath(); ctx.clip();
      kidWorld(ctx, W, H, t); ctx.restore();
      ctx.save(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 6; ctx.globalAlpha = 0.8; ctx.beginPath(); ctx.moveTo(W * (1 - f) * 2.2, 0); ctx.lineTo(0, H * (1 - f) * 1.4); ctx.stroke(); ctx.restore();
    }
    const a = ramp(lt, 0.7, 1.3);
    ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, 960); const sc = 1 + (1 - a) * 0.3; ctx.scale(sc, sc);
    ctx.shadowColor = R.gold; ctx.shadowBlur = 50; label(ctx, "50", 0, 0, { size: 520, font: "Tiro", weight: 400, color: R.chalk }); ctx.restore();
    chintu(ctx, 830, 1330, 0.6, t, { wire: true });
  },};

export function overlay(next, note = "") {
  return {
    overlay(ctx, { t, W, H, run }) {
    const world = run.beats[0].world;
    if (world === "kid" || world === "real" || world === "switch") {
      const kid = world === "kid";
      ctx.save(); ctx.fillStyle = kid ? K.coral : "rgba(255,183,3,0.15)"; ctx.strokeStyle = R.gold; ctx.lineWidth = kid ? 0 : 3;
      rr(ctx, 70, 236, 210, 70, 35); ctx.fill(); if (!kid) ctx.stroke(); ctx.restore();
      label(ctx, kid ? "5 साल" : "50 साल", 175, 273, { size: 40, font: kid ? "Baloo" : "Tiro", weight: kid ? 800 : 400, color: kid ? "#fff" : R.gold });
    }
    label(ctx, "पाँच और पचास", W - 80, 273, { size: 34, color: "rgba(255,255,255,0.75)", align: "right" });
    const a = ramp(t, window.DUR - 2.9, window.DUR - 2.4);
    if (a > 0) {
      ctx.globalAlpha = a; realWorld(ctx, W, H, t);
      label(ctx, "पाँच और पचास", W / 2, 640, { size: 110, font: "Baloo", color: R.chalk });
      label(ctx, "AI, दो बार समझिए", W / 2, 760, { size: 50, color: R.gold });
      chintu(ctx, W / 2, 1050, 0.8, t);
      label(ctx, "अगला: " + next, W / 2, 1330, { size: 46, color: R.chalk });
      if (note) label(ctx, note, W / 2, 1420, { size: 32, color: R.dim, weight: 600 });
      ctx.globalAlpha = 1;
    }
  }
  };
}
export function bigStyle(b) {
  if (b.scene === "fifty" || b.scene === "five") return { y: 9999 };
  if (b.world === "real" || b.world === "switch") return { font: "Tiro", weight: 400, color: R.chalk, stroke: "rgba(11,16,32,0.9)", glow: "rgba(255,183,3,0.45)" };
  return {};
}

export function parrot(ctx, x, y, s, t, { talk = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = "#2BB673"; ctx.beginPath(); ctx.ellipse(0, 0, 110, 160, 0.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#1E8F59"; ctx.beginPath(); ctx.ellipse(40, 40, 60, 120, 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#2BB673"; ctx.beginPath(); ctx.arc(-20, -150, 80, 0, Math.PI * 2); ctx.fill();
  const open = talk * Math.abs(Math.sin(t * 14)) * 0.5;
  ctx.fillStyle = "#FFB020"; ctx.beginPath(); ctx.moveTo(-90, -150); ctx.quadraticCurveTo(-150, -120 - open * 30, -100, -90 - open * 10); ctx.lineTo(-80, -130); ctx.fill();
  ctx.fillStyle = "#E8900A"; ctx.beginPath(); ctx.moveTo(-92, -125 + open * 30); ctx.quadraticCurveTo(-120, -105 + open * 40, -96, -95 + open * 30); ctx.lineTo(-84, -118); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(-40, -170, 18, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#000"; ctx.beginPath(); ctx.arc(-44, -170, 9, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
export function wave(ctx, x0, y, n, t, { color = "#FF5770", amp = 90, gap = 20, w = 12, seed = 0 } = {}) {
  for (let i = 0; i < n; i++) { const h = 20 + Math.abs(Math.sin(i * 0.7 + seed + t * 6) * Math.sin(i * 0.23 + seed)) * amp; ctx.fillStyle = color; rr(ctx, x0 + i * gap, y - h / 2, w, h, w / 2); ctx.fill(); }
}

// A flat dog (or, grey and pointier, a wolf), sitting, facing left.
export function dog(ctx, x, y, s, t, { wolf = false, alpha = 1 } = {}) {
  const fur = wolf ? "#8D939E" : "#C98A4B", dark = wolf ? "#5E636D" : "#8A5A2E", light = wolf ? "#D9DCE2" : "#F1D2A8";
  ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, y); ctx.scale(s, s);
  const wag = Math.sin(t * 8) * 0.3;
  ctx.save(); ctx.translate(120, 60); ctx.rotate(-0.9 + wag); ctx.fillStyle = fur; rr(ctx, -14, -110, 28, 120, 14); ctx.fill(); ctx.restore(); // tail
  ctx.fillStyle = fur; ctx.beginPath(); ctx.ellipse(40, 60, 120, 100, 0, 0, Math.PI * 2); ctx.fill();                                     // body
  ctx.fillStyle = light; ctx.beginPath(); ctx.ellipse(-30, 80, 50, 70, 0, 0, Math.PI * 2); ctx.fill();                                     // chest
  ctx.fillStyle = fur; rr(ctx, -50, 120, 44, 90, 20); ctx.fill(); rr(ctx, 10, 120, 44, 90, 20); ctx.fill();                                // legs
  ctx.beginPath(); ctx.arc(-60, -70, 80, 0, Math.PI * 2); ctx.fill();                                                                       // head
  ctx.fillStyle = dark;
  if (wolf) { ctx.beginPath(); ctx.moveTo(-110, -120); ctx.lineTo(-90, -200); ctx.lineTo(-60, -130); ctx.fill(); ctx.beginPath(); ctx.moveTo(-40, -130); ctx.lineTo(-10, -205); ctx.lineTo(10, -120); ctx.fill(); }
  else { ctx.beginPath(); ctx.ellipse(-130, -60, 30, 70, 0.3, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.ellipse(10, -60, 30, 70, -0.3, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = light; ctx.beginPath(); ctx.ellipse(-110, -40, wolf ? 64 : 52, 36, -0.1, 0, Math.PI * 2); ctx.fill();                  // snout
  ctx.fillStyle = "#22304A"; ctx.beginPath(); ctx.ellipse(-160, -52, 16, 12, 0, 0, Math.PI * 2); ctx.fill();                               // nose
  ctx.beginPath(); ctx.arc(-80, -95, 10, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(-30, -95, 10, 0, Math.PI * 2); ctx.fill(); // eyes
  ctx.restore();
}
