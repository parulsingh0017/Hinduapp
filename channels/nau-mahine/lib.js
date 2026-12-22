import { ramp, lerp, hash, backOut, cl, rr, glow, label, ease } from "/channels/tools/reel-lib.js";

// Womb palette (channel style: kurzgesagt-cosmos, re-coloured warm).
export const C = { deep: "#4A1730", rose: "#7A2E4A", mid: "#C45A6E", peach: "#FFB38A", glow: "#FFD9C2", baby: "#F7A072",
  babyHi: "#FFC9A3", babySh: "#D9775A", ray: "#E0694A", lilac: "#C692C6", cream: "#FFF4E6", gold: "#FFD349",
  coral: "#FF5770", plum: "#3D1A3A", plum2: "#24101F", stone: "#B9A792", stoneSh: "#8E7B67", skin: "#C68863", skinSh: "#A86E4C" };

/* ---------- backgrounds ---------- */
export function womb(ctx, W, H, t, warm = 0) {
  const g = ctx.createRadialGradient(W / 2, H * 0.47, 40, W / 2, H * 0.47, H * 0.75);
  g.addColorStop(0, warm ? "#FFC9A0" : C.peach); g.addColorStop(0.45, C.mid); g.addColorStop(1, C.deep);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // soft wall folds at the edges
  ctx.save(); ctx.globalAlpha = 0.1; ctx.strokeStyle = C.deep; ctx.lineWidth = 90;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(W / 2, H * 0.47, 620 + i * 140, 980 + i * 150, Math.sin(t * 0.2 + i) * 0.03, 0, Math.PI * 2); ctx.stroke(); }
  ctx.restore();
  // drifting particles
  for (let i = 0; i < 46; i++) {
    const x = hash(i) * W + Math.sin(t * 0.3 + i) * 30, y = ((hash(i + 50) * H - t * (8 + hash(i + 9) * 14)) % H + H) % H;
    const r = 2 + hash(i + 3) * 7;
    ctx.globalAlpha = 0.18 + hash(i + 7) * 0.3; ctx.fillStyle = C.glow;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
export function cellBg(ctx, W, H) {
  const g = ctx.createRadialGradient(W / 2, H * 0.48, 50, W / 2, H * 0.48, H * 0.7);
  g.addColorStop(0, "#5A2850"); g.addColorStop(1, C.plum2); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
export function camera(ctx, W, H, z, cx = W / 2, cy = H / 2, ox = 0, oy = 0) {
  ctx.translate(cx + ox, cy + oy); ctx.scale(z, z); ctx.translate(-cx, -cy);
}

/* ---------- the hand: palm + 5 fingers + webbing that recedes ---------- */
// sep 0 = paddle (hand plate), 1 = separate fingers. rays 0..1 = digital rays visible.
export function hand(ctx, x, y, s, sep, { rays = 0, pal = "baby", rot = 0, webMark = 0, chips = null } = {}) {
  const P = pal === "stone" ? { f: C.stone, hi: "#D8CBB8", sh: C.stoneSh } : pal === "skin" ? { f: C.skin, hi: "#DDA07A", sh: C.skinSh } : { f: C.baby, hi: C.babyHi, sh: C.babySh };
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const angs = [-1.05, -0.42, -0.12, 0.17, 0.46];           // thumb … little finger (radians from up)
  const natural = [0.62, 0.92, 1.0, 0.93, 0.74];
  const R = 100, Wf = 64;
  const fingers = angs.map((a0, i) => {
    const a = lerp(a0 * 0.85, a0, sep);
    const L = 150 * lerp(0.5, natural[i], ease.easeInOutCubic(cl(sep)));
    const bx = Math.sin(a) * R * 0.72, by = -Math.cos(a) * R * 0.72 + (i === 0 ? lerp(0, 40, sep) : 0);
    return { a, L, bx, by, tx: bx + Math.sin(a) * L, ty: by - Math.cos(a) * L };
  });
  const pt = (f, k) => [lerp(f.bx, f.tx, k), lerp(f.by, f.ty, k)];
  // wrist / forearm
  { const g = ctx.createLinearGradient(0, 40, 0, 230); g.addColorStop(0, P.f); g.addColorStop(1, pal === "stone" ? "rgba(185,167,146,0)" : "rgba(247,160,114,0)");
    ctx.fillStyle = g; rr(ctx, -62, 40, 124, 200, 60); ctx.fill(); }
  // web between neighbours, its edge falls from near the tips to the knuckles as sep grows
  const webK = lerp(0.9, 0.12, ease.easeInOutCubic(cl(sep)));
  const drawWeb = (fill) => {
    for (let i = 0; i < 4; i++) {
      const a = fingers[i], b = fingers[i + 1];
      const [ax, ay] = pt(a, webK), [bx2, by2] = pt(b, webK);
      const mx = (ax + bx2) / 2, my = (ay + by2) / 2 + lerp(-6, 26, sep);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(a.bx, a.by); ctx.lineTo(ax, ay);
      ctx.quadraticCurveTo(mx, my, bx2, by2); ctx.lineTo(b.bx, b.by); ctx.closePath();
      ctx.fillStyle = fill; ctx.fill();
    }
  };
  drawWeb(P.f);
  if (webMark > 0) { ctx.globalAlpha = webMark; drawWeb("#FFE6D6"); ctx.globalAlpha = 1; }
  // palm
  ctx.fillStyle = P.f; ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill();
  const plate = 1 - ramp(sep, 0.0, 0.45, (q) => q);
  // fingers as capsules
  for (const f of fingers) {
    ctx.save(); ctx.translate(f.bx, f.by); ctx.rotate(f.a);
    ctx.fillStyle = P.f; rr(ctx, -Wf / 2, -f.L - Wf / 2, Wf, f.L + Wf / 2, Wf / 2); ctx.fill();
    ctx.fillStyle = P.hi; ctx.globalAlpha = 0.55 * (1 - plate); rr(ctx, -Wf / 2 + 10, -f.L - Wf / 2 + 10, 16, f.L * 0.7, 8); ctx.fill();
    if (sep > 0.85 && pal !== "stone") { ctx.globalAlpha = (sep - 0.85) / 0.15 * 0.5; ctx.fillStyle = "#FFE3D3"; rr(ctx, -16, -f.L - 22, 32, 26, 12); ctx.fill(); } // nail bed
    ctx.restore();
  }
  if (plate > 0) {
    // the hand plate: one smooth fan-shaped paddle with only faint scallops
    ctx.save(); ctx.globalAlpha = plate; ctx.fillStyle = P.f;
    ctx.beginPath(); ctx.ellipse(-12, -62, 150, 128, -0.25, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = P.hi; ctx.globalAlpha = plate * 0.45; ctx.beginPath(); ctx.ellipse(-50, -110, 60, 26, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  if (webMark > 0 && webK > 0.2) { ctx.globalAlpha = webMark * 0.9; drawWeb("#FFE6D6"); ctx.globalAlpha = 1; }
  // digital rays: condensations that will become bone
  if (rays > 0) {
    for (const f of fingers) {
      ctx.save(); ctx.translate(f.bx, f.by); ctx.rotate(f.a);
      const g = ctx.createLinearGradient(0, 30, 0, -f.L);
      g.addColorStop(0, "rgba(224,105,74,0)"); g.addColorStop(0.3, C.ray); g.addColorStop(1, C.ray);
      ctx.globalAlpha = rays; ctx.strokeStyle = g; ctx.lineCap = "round"; ctx.lineWidth = 22;
      ctx.beginPath(); ctx.moveTo(0, 20); ctx.lineTo(0, -f.L * ramp(rays, 0, 1, (q) => q)); ctx.stroke();
      ctx.restore();
    }
  }
  // falling chips for the sculptor
  if (chips !== null) {
    for (let i = 0; i < 40; i++) {
      const f = fingers[1 + (i % 4) - (i % 4 === 3 ? 0 : 0)], g2 = fingers[Math.min(4, 1 + (i % 4))];
      const born = hash(i + 4) * 0.8, age = chips - born;
      if (age < 0 || age > 0.6) continue;
      const [ax, ay] = pt(fingers[i % 4], 0.3 + hash(i) * 0.6), [bx3, by3] = pt(fingers[(i % 4) + 1], 0.3 + hash(i) * 0.6);
      const cx = (ax + bx3) / 2 + (hash(i + 1) - 0.5) * 20, cy = (ay + by3) / 2;
      const k = age / 0.6;
      ctx.globalAlpha = 1 - k; ctx.fillStyle = i % 2 ? C.stone : C.stoneSh;
      ctx.save(); ctx.translate(cx + (hash(i + 2) - 0.5) * 260 * k, cy + 900 * k * k - 120 * k); ctx.rotate(k * 6 + i);
      ctx.beginPath(); ctx.moveTo(-10, -8); ctx.lineTo(12, -4); ctx.lineTo(6, 10); ctx.lineTo(-8, 7); ctx.closePath(); ctx.fill(); ctx.restore();
      void f; void g2;
    }
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

/* ---------- embryos ---------- */
export function embryo7(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y + Math.sin(t * 1.3) * 6); ctx.scale(s, s); ctx.rotate(Math.sin(t * 0.7) * 0.03);
  // cord
  ctx.strokeStyle = C.lilac; ctx.lineWidth = 16; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(20, 30); ctx.bezierCurveTo(160, 20, 150, -200, 300, -260); ctx.stroke();
  // curled body: circles along a spiral, tapering to the tail
  for (let i = 0; i <= 60; i++) {
    const u = i / 60, a = lerp(-2.2, 3.3, u), rad = lerp(70, 30, u);
    const px = Math.cos(a) * rad * 1.15, py = Math.sin(a) * rad * 1.05 + 10;
    const r = lerp(66, 7, Math.pow(u, 0.9));
    ctx.fillStyle = C.baby; ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
  }
  // head
  ctx.fillStyle = C.baby; ctx.beginPath(); ctx.arc(-38, -78, 82, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = C.babyHi; ctx.globalAlpha = 0.6; ctx.beginPath(); ctx.ellipse(-60, -112, 34, 22, -0.5, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
  // eye (pigment ring)
  ctx.fillStyle = "#6B2A3A"; ctx.beginPath(); ctx.arc(-70, -66, 13, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#A44E55"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(-70, -66, 20, 0, Math.PI * 2); ctx.stroke();
  // heart glow
  glow(ctx, -20, 30, 50, "rgba(255,87,112,0.6)", 0.6 + 0.4 * Math.sin(t * 13));
  // limb buds: tiny paddles
  ctx.fillStyle = C.babySh; ctx.beginPath(); ctx.ellipse(-82, 30, 22, 14, -0.8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-30, 96, 20, 12, -0.2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
export function embryo10(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y + Math.sin(t * 1.2) * 6); ctx.scale(s, s); ctx.rotate(-0.15 + Math.sin(t * 0.6) * 0.03);
  ctx.strokeStyle = C.lilac; ctx.lineWidth = 18; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(30, 70); ctx.bezierCurveTo(200, 120, 160, -220, 330, -300); ctx.stroke();
  ctx.fillStyle = C.baby;
  ctx.beginPath(); ctx.ellipse(30, 70, 95, 120, 0.35, 0, Math.PI * 2); ctx.fill();               // body
  ctx.beginPath(); ctx.arc(-40, -95, 105, 0, Math.PI * 2); ctx.fill();                            // head
  // leg, folded
  ctx.fillStyle = C.babySh; rr(ctx, -10, 150, 150, 52, 26); ctx.fill();
  ctx.fillStyle = C.baby; rr(ctx, 60, 120, 60, 120, 30); ctx.fill();
  // arm to face, with a tiny separated hand
  ctx.fillStyle = C.babySh; rr(ctx, -110, -10, 130, 44, 22); ctx.fill();
  hand(ctx, -112, -20, 0.22, 1, { rot: -0.9 });
  ctx.fillStyle = C.babyHi; ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.ellipse(-80, -150, 40, 26, -0.5, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
  ctx.fillStyle = "#6B2A3A"; ctx.beginPath(); ctx.ellipse(-92, -88, 16, 7, 0.1, 0, Math.PI * 2); ctx.fill();  // closed eye
  ctx.strokeStyle = C.babySh; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(-120, -48, 14, 0.2, 1.6); ctx.stroke();  // mouth hint
  ctx.restore();
}
export function card(ctx, x, y, w, h) {
  ctx.save(); ctx.shadowColor = "rgba(60,10,30,0.35)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 14;
  ctx.fillStyle = C.cream; rr(ctx, x, y, w, h, 46); ctx.fill(); ctx.restore();
}
export function pea(ctx, x, y, r) {
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r);
  g.addColorStop(0, "#B6E27A"); g.addColorStop(1, "#5E9A2E"); ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}
export function grape(ctx, x, y, r) {
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r * 1.2);
  g.addColorStop(0, "#D9F2A0"); g.addColorStop(1, "#7DAA3A"); ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(x, y, r * 0.86, r * 1.08, 0.2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#6B4A2A"; ctx.lineWidth = 8; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x + 10, y - r * 1.05); ctx.lineTo(x + 26, y - r * 1.35); ctx.stroke();
}
export function rice(ctx, x, y, s, rot = 0.3) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const g = ctx.createLinearGradient(0, -40, 0, 40); g.addColorStop(0, "#FFFDF5"); g.addColorStop(1, "#E6DCC5");
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, 190, 62, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
}
export function sparkles(ctx, x, y, k, n = 10, R = 160, color = C.gold) {
  if (k <= 0 || k >= 1) return;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + hash(i) * 0.4, d = R * ease.easeOutCubic(k) * (0.6 + hash(i + 2) * 0.6);
    ctx.globalAlpha = 1 - k; ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, 7 * (1 - k) + 2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}


/* ---------- heart ---------- */
export function beatPulse(t, bpm) { const ph = (t * bpm / 60) % 1; return Math.exp(-ph * 9) + 0.55 * (ph > 0.16 ? Math.exp(-(ph - 0.16) * 11) : 0); }
// loop 0 = straight heart tube, 1 = folded S; above 0.75 it becomes the four-chamber heart
export function heartTube(ctx, x, y, s, t, { loop = 0, bpm = 110 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const tubeA = 1 - ramp(loop, 0.7, 0.95, (q) => q), heartA = ramp(loop, 0.75, 1, (q) => q);
  if (tubeA > 0) {
    ctx.globalAlpha = tubeA;
    const L = Math.min(loop / 0.7, 1);
    for (let i = 0; i <= 80; i++) {
      const u = i / 80;
      const px = Math.sin(u * Math.PI * 1.6) * 130 * L, py = lerp(-230, 230, u) * lerp(1, 0.75, L) + Math.sin(u * Math.PI) * 40 * L;
      const wave = Math.pow(Math.max(0, Math.sin(2 * Math.PI * (t * bpm / 60 - u * 0.9))), 6);
      const r = 46 * (1 + 0.28 * wave);
      ctx.fillStyle = `rgb(${226 + 20 * wave | 0},${86 + 30 * wave | 0},${100 + 20 * wave | 0})`;
      ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = "rgba(255,210,210,0.5)"; ctx.beginPath(); ctx.ellipse(-14, -150 * lerp(1, 0.75, L), 12, 60, 0, 0, Math.PI * 2); ctx.fill();
  }
  if (heartA > 0) {
    const p = 1 + 0.07 * beatPulse(t, bpm);
    ctx.globalAlpha = heartA; ctx.scale(p, p);
    const heartPath = () => { ctx.beginPath(); ctx.moveTo(0, 210); ctx.bezierCurveTo(-260, 40, -220, -230, 0, -120); ctx.bezierCurveTo(220, -230, 260, 40, 0, 210); ctx.closePath(); };
    heartPath(); ctx.fillStyle = "#E05A6A"; ctx.fill();
    ctx.save(); heartPath(); ctx.clip();
    ctx.fillStyle = "#F08A92"; ctx.fillRect(-300, -260, 600, 220);                // atria, lighter
    ctx.strokeStyle = "#9E2F45"; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(-300, -40); ctx.lineTo(300, -40); ctx.moveTo(0, -200); ctx.lineTo(0, 220); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = "rgba(255,230,230,0.5)"; ctx.beginPath(); ctx.ellipse(-110, -110, 40, 22, -0.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
export function lentil(ctx, x, y, r) {
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
  g.addColorStop(0, "#FFB070"); g.addColorStop(1, "#D9652A"); ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.82, 0.2, 0, Math.PI * 2); ctx.fill();
}
export function endCard(ctx, W, H, t, sc, source) {
  const a = ramp(t, window.DUR - 2.9, window.DUR - 2.4);
  if (a <= 0) return;
  ctx.globalAlpha = a; ctx.fillStyle = C.cream; ctx.fillRect(0, 0, W, H);
  label(ctx, "नौ महीने", W / 2, 640, { size: 110, font: "Baloo", color: C.rose });
  label(ctx, "हर हफ़्ते, बच्चे की एक नई बात", W / 2, 760, { size: 44, color: C.mid });
  label(ctx, "जानकारी के लिए है, इलाज के लिए नहीं।", W / 2, 1000, { size: 42, color: C.deep });
  label(ctx, "अपनी डॉक्टर से ज़रूर पूछें।", W / 2, 1065, { size: 42, color: C.deep });
  label(ctx, source, W / 2, 1200, { size: 32, color: "#8A5A6A", weight: 600 });
  // Reels with health advice keep the stamp until a doctor reviews them; "advice": false marks a reel without any.
  if (!sc.reviewed_by && sc.advice !== false) label(ctx, "DRAFT · डॉक्टर का रिव्यू बाकी", W / 2, 1400, { size: 40, color: C.coral });
  ctx.globalAlpha = 1;
}
export function channelMark(ctx, W, sc) {
  label(ctx, "नौ महीने · हफ़्ता " + sc.week, W - 90, 270, { size: 34, color: "rgba(255,244,230,0.8)", align: "right" });
}

/* ---------- conception (drawn as a biology diagram) ---------- */
export function egg(ctx, x, y, r, t, { zona = 0 } = {}) {
  glow(ctx, x, y, r * 1.8, "rgba(255,220,180,0.55)");
  ctx.fillStyle = "#FFE3C2"; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = zona > 0 ? `rgba(255,211,73,${0.5 + 0.5 * zona})` : "rgba(255,200,150,0.6)"; ctx.lineWidth = r * 0.12;
  ctx.beginPath(); ctx.arc(x, y, r * 1.12, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = "rgba(220,150,120,0.55)"; ctx.beginPath(); ctx.arc(x - r * 0.15, y - r * 0.1, r * 0.28, 0, Math.PI * 2); ctx.fill();
}
export function sperm(ctx, x, y, ang, s, t, seed = 0, color = "#F2F2F2") {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(0, 0, 18, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = color; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-18, 0);
  for (let q = 1; q <= 10; q++) ctx.lineTo(-18 - q * 9, Math.sin(q * 0.9 + t * 12 + seed) * 8);
  ctx.stroke(); ctx.restore();
}

/* ---------- the grown-up viewer ---------- */
// A friendly torso (t-shirt lifted) showing the navel; innie or outie.
export function tummy(ctx, x, y, s, { skin = "#C68863", shirt = "#2E7D8C", outie = false, glowNavel = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = skin; rr(ctx, -230, -260, 460, 560, 200); ctx.fill();
  ctx.fillStyle = shirt; rr(ctx, -250, -330, 500, 230, 60); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.18)"; rr(ctx, -250, -140, 500, 30, 14); ctx.fill();
  if (glowNavel) glow(ctx, 0, 60, 120, "rgba(255,211,73,0.8)", glowNavel);
  ctx.fillStyle = "#8A5238";
  if (outie) { ctx.beginPath(); ctx.arc(0, 60, 22, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#B57552"; ctx.beginPath(); ctx.arc(-6, 54, 9, 0, Math.PI * 2); ctx.fill(); }
  else { ctx.beginPath(); ctx.ellipse(0, 60, 12, 22, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = "#A86E4C"; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 50, 26, 0.3, Math.PI - 0.3); ctx.stroke(); }
  ctx.restore();
}

// Warm paper background used by the "for everyone" episodes (12+).
export function paper(ctx, W, H) { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#FFF1E6"); g.addColorStop(1, "#F6CDBF"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
// A round cartoon baby face. mood: "happy" | "sleep" | "cry".
export function babyFace(ctx, x, y, s, t, { mood = "happy" } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = "#F7C79C"; ctx.beginPath(); ctx.arc(0, 0, 120, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#3A2A3A"; ctx.strokeStyle = "#3A2A3A"; ctx.lineWidth = 7; ctx.lineCap = "round";
  if (mood === "sleep") { for (const sx of [-40, 40]) { ctx.beginPath(); ctx.arc(sx, -14, 18, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); } }
  else if ((t % 3) < 0.15) { ctx.fillRect(-55, -15, 30, 6); ctx.fillRect(25, -15, 30, 6); }
  else { ctx.beginPath(); ctx.arc(-40, -12, 14, 0, Math.PI * 2); ctx.arc(40, -12, 14, 0, Math.PI * 2); ctx.fill(); }
  ctx.strokeStyle = "#8A4A2A";
  if (mood === "sleep") { ctx.beginPath(); ctx.ellipse(0, 40, 12, 8 + Math.sin(t * 2) * 2, 0, 0, Math.PI * 2); ctx.stroke(); }
  else { ctx.beginPath(); ctx.arc(0, 30, 24, 0.3, Math.PI - 0.3); ctx.stroke(); }
  ctx.fillStyle = "rgba(255,120,120,0.35)"; ctx.beginPath(); ctx.arc(-72, 25, 18, 0, Math.PI * 2); ctx.arc(72, 25, 18, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#3A2A3A"; ctx.beginPath(); ctx.arc(0, -118, 14, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
