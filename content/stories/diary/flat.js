/* The modern look for "The Diary": full-frame flat illustration, no puppets, no lamp. Everything is a pure function of time.
   window.Flat.frame(g, { key, prev, t, d, b, n, u, T }) draws one 1080x1920 picture. The lower third is kept dark for captions.
   The clue is in the eyes: she looks at him; he looks at the shop, the house, the road. The rope is saris, for climbing down only. */
(() => {
  const TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k;
  const seg = (t, a, b) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); }, rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const sway = (t, f = 1, p = 0) => Math.sin(t * f + p);
  const P = (g, d, f, s, w) => { const p = new Path2D(d); if (f) { g.fillStyle = f; g.fill(p); } if (s) { g.strokeStyle = s; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(p); } };
  const E = (g, x, y, a, b, f, r = 0) => { g.fillStyle = f; g.beginPath(); g.ellipse(x, y, Math.max(0, a), Math.max(0, b), r, 0, TAU); g.fill(); };
  const R = (g, x, y, w, h, f, r = 0) => { g.fillStyle = f; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  const lin = (g, x0, y0, x1, y1, ...s) => { const q = g.createLinearGradient(x0, y0, x1, y1); s.forEach((c, i) => q.addColorStop(i / (s.length - 1), c)); return q; };
  const glow = (g, x, y, r, col, a = 1) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${col},${a})`); q.addColorStop(.4, `rgba(${col},${a * .38})`); q.addColorStop(1, `rgba(${col},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
  const at = (g, x, y, r, s, fn) => { g.save(); g.translate(x, y); g.rotate(r); if (Array.isArray(s)) g.scale(...s); else g.scale(s, s); fn(); g.restore(); };
  const line = (g, pts, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
  const sky = (g, ...s) => { g.fillStyle = lin(g, 0, 0, 0, 1500, ...s); g.fillRect(0, 0, 1080, 1920); };
  const stars = (g, t, n = 60, h = 800) => { for (let i = 0; i < n; i++) { g.globalAlpha = .35 + .45 * Math.abs(sway(t, .8 + rnd(i), i)); E(g, rnd(i) * 1080, rnd(i + 99) * h, 1.6 + 2.2 * rnd(i + 7), 1.6 + 2.2 * rnd(i + 7), '#fff'); } g.globalAlpha = 1; };
  const bokeh = (g, t, n, cols, y0, y1, r = 60, a = .3) => { for (let i = 0; i < n; i++) { g.globalAlpha = a * (.6 + .4 * sway(t, .6 + rnd(i), i)); const q = r * (.4 + rnd(i + 3)); E(g, rnd(i + 40) * 1160 - 40 + 14 * sway(t, .3, i), mix(y0, y1, rnd(i + 80)), q, q, cols[i % cols.length]); } g.globalAlpha = 1; };
  const string = (g, x0, y0, x1, y1, sag, t, n = 11) => { g.strokeStyle = 'rgba(40,20,30,.7)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + sag, x1, y1); g.stroke(); for (let i = 1; i < n; i++) { const u = i / n, v = 1 - u, x = v * v * x0 + 2 * u * v * (x0 + x1) / 2 + u * u * x1, y = v * v * y0 + 2 * u * v * ((y0 + y1) / 2 + sag) + u * u * y1; glow(g, x, y + 12, 46, '255,214,130', .5 + .2 * sway(t, 2, i)); E(g, x, y + 12, 8, 10, '#fff0c0'); } };
  const petal = (g, x, y, r, a, col) => at(g, x, y, a, r, () => P(g, 'M0,-1 C.8,-.5 .7,.6 0,1 C-.7,.6 -.8,-.5 0,-1Z', col));
  const heart = (g, x, y, r, a) => { if (a <= 0) return; g.globalAlpha = a; at(g, x, y, 0, r, () => P(g, 'M0,.9 C-1.5,-.1 -.9,-1.1 0,-.4 C.9,-1.1 1.5,-.1 0,.9Z', '#ff5d73')); g.globalAlpha = 1; };

  // ---------- faces ----------
  const HER = { skin: '#e8ab7e', shade: '#d18d62', lip: '#c9414f', hair: '#2b1719', hi: '#5b3230' }, HIM = { skin: '#d99c6c', shade: '#bd7f52', lip: '#a9584c', hair: '#1f1416', hi: '#49312e' }, DAD = { skin: '#c98c5e', shade: '#ab7046', lip: '#94534a', hair: '#8f8a88', hi: '#c9c4c0' };
  /** o: turn -1..1 (which way the face looks), gx/gy where the eyes look, eyes open 0..1, smile -1..1, open (mouth) 0..1, brow (worry) 0..1 */
  function features(g, c, o, man) {
    const T = (o.turn || 0) * 21, gx = (o.gx ?? o.turn ?? 0) * 6.5, gy = (o.gy || 0) * 5, op = clamp(o.eyes ?? 1, 0, 1.25), sm = o.smile ?? .5, wr = o.brow || 0;
    for (const s of [-1, 1]) {
      const w = 1 - .13 * s * Math.sign(T) * Math.min(1, Math.abs(T) / 14), x = s * 31 + T, y = 6;
      E(g, x + s * 11, y + 40, 17 * w, 10, man ? 'rgba(214,90,60,.13)' : 'rgba(240,92,92,.27)');
      at(g, x, y, 0, [w, 1], () => {
        if (op < .18) { P(g, sm > .3 ? 'M-17,2 Q0,-12 17,2' : 'M-17,-2 Q0,9 17,-2', null, '#24120f', 5); if (!man) line(g, [[s * 16, 0], [s * 23, -4]], 4, '#24120f'); }
        else {
          const h = 11.5 * op; g.save(); const p = new Path2D(`M-18,${1} C-10,${-h - 3} 8,${-h - 3} 18,${-1} C10,${h} -8,${h} -18,1Z`); g.clip(p); g.fillStyle = '#fffaf4'; g.fill(p); E(g, gx, gy - 1, 9.6, 10.6, '#4a2716'); E(g, gx, gy - 1, 5, 5.6, '#160a08'); E(g, gx + 3.2, gy - 4.6, 3, 3, '#fff'); g.fillStyle = 'rgba(60,20,10,.16)'; g.fillRect(-20, -h - 4, 40, 6); g.restore();
          P(g, `M-18,1 C-10,${-h - 3} 8,${-h - 3} 18,-1`, null, '#24120f', man ? 3.6 : 5); if (!man) { line(g, [[s * 17, -1], [s * 25, -7]], 4.4, '#24120f'); P(g, `M-13,${h * .52} Q0,${h + 1} 13,${h * .5}`, null, 'rgba(50,20,15,.55)', 2); }
        }
        const by = -24 - 3 * (op - 1) * 3; at(g, 0, by, s * (-.02 + wr * .3), 1, () => P(g, man ? 'M-21,4 C-12,-7 8,-8 21,0 C8,-3 -10,1 -21,4Z' : 'M-19,3 C-10,-6 8,-7 20,0 C8,-3 -8,0 -19,3Z', c.hair, c.hair, man ? 4 : 2.2));
      });
    }
    P(g, `M${T * 1.35 - 7},42 Q${T * 1.5 + 1},49 ${T * 1.35 + 9},41`, null, c.shade, 4);
    const mx = T * 1.08, my = 66, mw = 19 + 5 * Math.max(0, sm), m = o.open > .05 ? .3 + .7 * o.open : 0, q = sm * 14;
    if (m > .05) { P(g, `M${mx - mw},${my - q * .4} Q${mx},${my + q * .4 - 1} ${mx + mw},${my - q * .4} Q${mx},${my + 12 + 20 * m} ${mx - mw},${my - q * .4}Z`, '#6d1f25'); g.save(); g.clip(new Path2D(`M${mx - mw},${my - q * .4} Q${mx},${my + q * .4 - 1} ${mx + mw},${my - q * .4} Q${mx},${my + 12 + 20 * m} ${mx - mw},${my - q * .4}Z`)); if (sm > .2) R(g, mx - mw, my - 8, mw * 2, 13, '#fff'); g.restore(); P(g, `M${mx - mw},${my - q * .4} Q${mx},${my + q * .4 - 1} ${mx + mw},${my - q * .4}`, null, c.lip, 3.4); }
    else if (man) P(g, `M${mx - mw},${my - q * .5} Q${mx},${my + q} ${mx + mw},${my - q * .7}`, null, '#6b2f28', 4.4);
    else { P(g, `M${mx - mw + 3},${my - q * .4} C${mx - 8},${my - 7} ${mx - 3},${my - 7} ${mx},${my - 4} C${mx + 3},${my - 7} ${mx + 8},${my - 7} ${mx + mw - 3},${my - q * .4} C${mx + 9},${my + 9 + q * .4} ${mx - 9},${my + 9 + q * .4} ${mx - mw + 3},${my - q * .4}Z`, c.lip); P(g, `M${mx - mw + 3},${my - q * .4} Q${mx},${my + q * .5} ${mx + mw - 3},${my - q * .4}`, null, '#7c1f2c', 2.4); }
  }
  const HER_FACE = 'M-73,-34 C-77,30 -56,70 -24,93 C-10,102 10,102 24,93 C56,70 77,30 73,-34 C68,-104 -68,-104 -73,-34Z', HIS_FACE = 'M-75,-36 C-78,30 -68,66 -36,93 C-16,107 16,107 36,93 C68,66 78,30 75,-36 C70,-106 -70,-106 -75,-36Z';
  function headHer(g, o = {}) {
    const T = (o.turn || 0) * 10; E(g, -73 - T * .4, 14, 11, 17, HER.shade); E(g, 73 - T * .4, 14, 11, 17, HER.shade); P(g, HER_FACE, HER.skin); features(g, HER, o, 0);
    P(g, `M${-8 + T},-104 C-70,-112 -104,-70 -92,20 C-88,52 -84,70 -88,96 C-66,60 -72,14 -62,-14 C-54,-44 -24,-62 ${-8 + T},-104Z`, HER.hair); P(g, `M${-12 + T},-106 C60,-116 104,-72 92,20 C88,52 86,72 90,98 C66,60 74,14 64,-16 C54,-48 14,-66 ${-12 + T},-106Z`, HER.hair);
    P(g, `M${-20 + T},-92 C-62,-78 -80,-40 -80,10`, null, HER.hi, 4); P(g, `M${6 + T},-94 C54,-80 78,-44 80,6`, null, HER.hi, 4); for (const s of [-1, 1]) { E(g, s * 74 - T * .4, 40, 4.5, 4.5, '#ffd66e'); E(g, s * 74 - T * .4, 51, 6, 7, '#ffd66e'); }
  }
  const hairBack = (g, t = 0, wet) => { const w = 7 * sway(t, 1.3); P(g, `M0,-116 C-90,-122 -116,-60 -106,30 C-104,110 -132,170 ${-116 + w},270 C-90,318 -30,300 0,290 C30,300 92,318 ${118 + w},268 C132,170 104,110 106,30 C116,-60 90,-122 0,-116Z`, HER.hair); for (const x of [-92, 92]) P(g, `M${x},40 C${x * 1.02},120 ${x * 1.24},170 ${x * 1.1 + w},252`, null, wet ? '#7a5a58' : HER.hi, 5); };
  function headHim(g, o = {}) { // clean fade, soft textured fringe, neat short beard
    const T = (o.turn || 0) * 10; E(g, -75 - T * .4, 12, 12, 19, HIM.shade); E(g, 75 - T * .4, 12, 12, 19, HIM.shade); P(g, HIS_FACE, HIM.skin);
    g.save(); g.clip(new Path2D(HIS_FACE)); P(g, `M-84,-6 C-70,14 -66,34 -52,46 C-34,52 ${T - 24},44 ${T * 2.1},50 C${T + 26},44 36,52 54,46 C66,34 70,14 84,-6 L90,130 L-90,130Z`, 'rgba(45,24,20,.8)'); E(g, T * 2.2, 67, 27, 11, HIM.skin); g.restore();
    features(g, HIM, o, 1);
    P(g, 'M-79,-2 C-86,-50 -78,-86 -52,-100 L52,-100 C78,-86 86,-50 79,-2 C70,-20 68,-38 62,-52 L-62,-52 C-68,-38 -70,-20 -79,-2Z', '#35211f');
    P(g, `M-70,-46 C-96,-92 -76,-138 -30,-146 C6,-164 66,-154 84,-118 C96,-92 86,-62 70,-44 C64,-62 52,-72 38,-76 C26,-62 6,-58 ${-8 + T},-72 C-24,-56 -50,-58 -70,-46Z`, HIM.hair); for (const d of ['M-52,-72 C-58,-106 -30,-128 4,-132', 'M-20,-80 C-16,-108 16,-128 48,-126', 'M22,-82 C36,-102 56,-108 72,-98']) P(g, d, null, HIM.hi, 4.5);
  }
  function headDad(g, o = {}, safa) {
    const T = (o.turn || 0) * 10; E(g, -75 - T * .4, 12, 12, 19, DAD.shade); E(g, 75 - T * .4, 12, 12, 19, DAD.shade); P(g, HIS_FACE, DAD.skin); features(g, DAD, o, 1);
    const f = T * 2.1; P(g, `M${f - 38},62 C${f - 26},44 ${f - 8},46 ${f},51 C${f + 8},46 ${f + 26},44 ${f + 38},62 C${f + 20},62 ${f + 8},60 ${f},60 C${f - 8},60 ${f - 20},62 ${f - 38},62Z`, '#d8d2cc'); for (const s of [-1, 1]) { g.strokeStyle = '#3a2a28'; g.lineWidth = 4; g.beginPath(); g.roundRect(s * 31 + f - 24, -14, 48, 38, 14); g.stroke(); P(g, `M${s * 31 + f + s * 6},30 Q${s * 40 + f},36 ${s * 48 + f},30`, null, 'rgba(120,70,45,.6)', 3); } line(g, [[f - 7, 2], [f + 7, 2]], 4, '#3a2a28'); for (const y of [-58, -48]) P(g, `M${f - 26},${y} Q${f},${y - 4} ${f + 26},${y}`, null, 'rgba(120,70,45,.45)', 3);
    if (safa) { P(g, 'M-86,-34 C-108,-96 -72,-156 0,-160 C72,-156 108,-96 86,-34 C52,-72 -52,-72 -86,-34Z', '#d8632f'); for (const d of ['M-88,-50 C-50,-104 30,-110 84,-62', 'M-90,-80 C-50,-134 30,-138 86,-92', 'M-70,-118 C-30,-152 30,-154 66,-128']) P(g, d, null, '#ffc46b', 7); P(g, 'M-78,-44 C-110,0 -112,80 -96,150 C-84,156 -74,150 -68,142 C-82,80 -80,10 -62,-40Z', '#d8632f'); }
    else P(g, 'M-80,0 C-94,-80 -60,-130 4,-130 C66,-130 96,-80 80,0 C72,-30 66,-52 48,-66 C10,-58 -36,-60 -58,-52 C-70,-36 -74,-20 -80,0Z', DAD.hair);
  }
  const RED = '#c21f3a', GOLD = '#f3c04f', beadRow = (g, a, b, c, n, r, col) => { for (let i = 0; i <= n; i++) { const u = i / n, v = 1 - u; E(g, v * v * a[0] + 2 * u * v * c[0] + u * u * b[0], v * v * a[1] + 2 * u * v * c[1] + u * u * b[1], r, r, col); } };
  const veilBack = (g, t = 0) => { const w = 10 * sway(t, 1.1); P(g, `M0,-142 C-110,-146 -136,-50 -128,60 C-124,190 -168,300 ${-172 + w},470 L${172 + w},470 C168,300 124,190 128,60 C136,-50 110,-146 0,-142Z`, '#9c1530'); P(g, `M-126,60 C-122,190 -166,300 ${-168 + w},468`, null, GOLD, 9); P(g, `M126,60 C122,190 166,300 ${168 + w},468`, null, GOLD, 9); };
  function headBride(g, o = {}) {
    const T = (o.turn || 0) * 10; E(g, -73 - T * .4, 14, 11, 17, HER.shade); E(g, 73 - T * .4, 14, 11, 17, HER.shade); P(g, HER_FACE, HER.skin); features(g, HER, o, 0);
    P(g, `M${T},-100 C-60,-104 -92,-66 -80,14 C-70,-20 -40,-52 ${T},-76 C40,-52 70,-20 80,14 C92,-66 60,-104 ${T},-100Z`, HER.hair); P(g, `M0,-142 C-104,-144 -128,-46 -110,70 C-100,40 -98,-16 -78,-46 C-54,-84 54,-84 78,-46 C98,-16 100,40 110,70 C128,-46 104,-144 0,-142Z`, RED); P(g, 'M-106,58 C-100,-10 -84,-88 0,-90 C84,-88 100,-10 106,58', null, GOLD, 9); beadRow(g, [-98, 20], [98, 20], [0, -190], 18, 3.6, '#fff1c2');
    const f = T * 1.7; line(g, [[f * .7, -90], [f, -56]], 4, GOLD); E(g, f, -46, 11, 13, GOLD); E(g, f, -46, 5, 6, '#2f9d6a'); E(g, f, -28, 4.5, 5.5, '#fff1c2'); E(g, f, -10, 5, 5, RED); beadRow(g, [f, -72], [-76, -14], [-44, -58], 9, 3.4, GOLD); beadRow(g, [f, -72], [76, -14], [44, -58], 9, 3.4, GOLD);
    const nx = f * 1.55 + 13; g.strokeStyle = GOLD; g.lineWidth = 3.4; g.beginPath(); g.arc(nx + 4, 52, 13, 0, TAU); g.stroke(); E(g, nx + 4, 65, 4, 4, RED); P(g, `M${nx + 16},50 Q${nx + 34},46 72,26`, null, GOLD, 2);
    for (const s of [-1, 1]) { const x = s * 76 - T * .4; E(g, x, 36, 7, 7, GOLD); P(g, `M${x - 13},62 C${x - 12},42 ${x + 12},42 ${x + 13},62Z`, GOLD); for (const q of [-9, 0, 9]) E(g, x + q, 67, 3.2, 3.2, '#fff1c2'); }
  }

  // ---------- bodies: origin at the base of the neck, head centre 118 above it ----------
  /** Elbows hang down, and bend outward when the hand is raised. */
  const elbow = (a, b, L, out) => { const dx = b[0] - a[0], dy = b[1] - a[1], q = Math.hypot(dx, dy) || 1, h = Math.sqrt(Math.max(0, L * L - q * q / 4)), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], c = [1, -1].map((k) => [m[0] - dy / q * h * k, m[1] + dx / q * h * k]); const v = (p) => (b[1] < a[1] - 40 ? p[0] * out : p[1] + p[0] * out * .35); return v(c[0]) > v(c[1]) ? c[0] : c[1]; };
  function hand(g, x, y, r, skin, s = 1, k = 'rest') { at(g, x, y, r, s, () => { if (k === 'fist') { E(g, 8, 0, 21, 19, skin); for (const q of [-8, 1, 10]) line(g, [[20, q], [27, q + 1]], 8, skin); return; } P(g, 'M-14,-13 C4,-20 24,-17 34,-10 C44,-6 48,0 42,5 C34,14 10,19 -14,14Z', skin); for (const q of [-7, 1, 8]) line(g, [[28, q], [50 - Math.abs(q - 1), q * 1.2]], 10, skin); line(g, [[4, -12], [22, -25]], 10, skin); }); }
  function arm(g, a, b, o) { const L = o.L || 118, e = elbow(a, b, L, o.dir ?? 1), w = o.w || 46, r = Math.atan2(b[1] - e[1], b[0] - e[0]), c = o.cuff ?? .84, cu = [mix(e[0], b[0], c), mix(e[1], b[1], c)]; if (c < 1) line(g, [e, b], w * .62, o.skin); if (o.front) o.front(); hand(g, b[0], b[1], r, o.skin, w / 46 * .95, o.hand); line(g, [a, e], w, o.col); g.lineCap = 'round'; line(g, [e, cu], w * .86, o.col); if (o.trim) at(g, cu[0], cu[1], r, 1, () => R(g, -2, -w * .43, 12, w * .86, o.trim, 5)); if (o.bangles) for (let i = 0; i < 5; i++) at(g, mix(e[0], b[0], .62 + i * .065), mix(e[1], b[1], .62 + i * .065), r, 1, () => R(g, -4, -w * .37, 7, w * .74, i % 2 ? GOLD : '#d42a45', 3)); if (o.watch) at(g, mix(e[0], b[0], .9), mix(e[1], b[1], .9), r, 1, () => { R(g, -9, -w * .34, 18, w * .68, '#2a2f3a', 5); E(g, 0, 0, 10, 10, '#e9edf2'); }); }
  const neck = (g, c, w) => { P(g, `M${-w},-50 L${w},-50 L${w + 5},8 Q0,42 ${-w - 5},8Z`, c.skin); P(g, `M${-w},-44 Q0,2 ${w},-44 L${w},-26 Q0,22 ${-w},-26Z`, c.shade); };
  const denim = '#6f93bf';
  /** who: girl, him, bride, dad. L and R are where her or his hands are, in body units; null hides an arm. */
  function person(g, who, x, y, s, o = {}) {
    at(g, x, y, o.lean || 0, s, () => {
      const t = o.t || 0, br = 2.4 * sway(t, 1.7, x); g.translate(0, br); const H = (f, c) => at(g, o.hx || 0, -118 + (o.hy || 0), o.tilt || 0, 1, () => f(g, { ...o, eyes: o.eyes ?? ((t + x * .01) % 3.4 < .13 ? 0 : 1) }, c));
      const A = (side, wd, sh, op) => { const h = o[side < 0 ? 'L' : 'R']; if (h) arm(g, [side * sh, 56], h, { dir: side, w: wd, hand: h[3], ...op }); }, back = o.behind;
      if (who === 'girl') {
        at(g, o.hx || 0, -118 + (o.hy || 0), (o.tilt || 0) * .5, 1, () => hairBack(g, t, o.wet)); const J = { col: '#ff8a7a', skin: HER.skin, trim: '#ffb3a6', bracelet: 1 }; if (back) A(back, 42, 88, J);
        P(g, 'M-84,360 L84,360 L98,900 L-98,900Z', denim); P(g, 'M-34,-4 C-62,12 -98,18 -108,62 C-104,140 -84,200 -80,250 L-88,372 L88,372 L80,250 C84,200 104,140 108,62 C98,18 62,12 34,-4Z', '#fff4e8');
        neck(g, HER, 25); P(g, 'M-36,-6 C-20,34 20,34 36,-6 L44,0 C26,52 -26,52 -44,0Z', '#fff4e8'); for (const q of [-1, 1]) P(g, `M${q * 38},-2 C${q * 66},12 ${q * 100},18 ${q * 110},64 C${q * 106},140 ${q * 88},200 ${q * 84},260 L${q * 92},388 L${q * 40},392 C${q * 46},250 ${q * 28},120 ${q * 38},-2Z`, '#ff8a7a'); P(g, 'M-38,0 C-30,120 -46,250 -41,388', null, '#ffb3a6', 5); P(g, 'M38,0 C30,120 46,250 41,388', null, '#ffb3a6', 5); P(g, 'M-24,14 Q0,60 24,14', null, GOLD, 2.6); E(g, 0, 40, 5, 5, GOLD);
        H(headHer); for (const q of [-1, 1]) if (q !== back) A(q, 42, 90, J);
      } else if (who === 'him') {
        const J = { col: '#2f4a63', skin: HIM.skin, trim: '#223547', watch: 1, cuff: .8, L: 126 }; if (back) A(back, 54, 118, { ...J, watch: 0 });
        P(g, 'M-108,392 L108,392 L122,900 L-122,900Z', '#2a2d38'); P(g, 'M-40,-6 C-76,12 -126,20 -138,70 C-132,170 -112,240 -110,410 L110,410 C112,240 132,170 138,70 C126,20 76,12 40,-6Z', '#fbf6ee');
        neck(g, HIM, 33); P(g, 'M-44,-8 C-24,30 24,30 44,-8 L52,-2 C30,50 -30,50 -52,-2Z', '#fbf6ee'); P(g, 'M-44,2 C-24,42 24,42 44,2', null, '#e2d8c8', 4); for (const q of [-1, 1]) { P(g, `M${q * 44},-8 C${q * 78},10 ${q * 128},20 ${q * 140},72 C${q * 134},170 ${q * 116},240 ${q * 116},424 L${q * 46},424 C${q * 56},260 ${q * 34},120 ${q * 44},-8Z`, '#2f4a63'); P(g, `M${q * 42},-10 C${q * 60},-4 ${q * 74},14 ${q * 72},40 L${q * 46},96 C${q * 38},60 ${q * 36},20 ${q * 42},-10Z`, '#3d5d7a'); P(g, `M${q * 48},100 C${q * 50},240 ${q * 54},300 ${q * 48},420`, null, '#b9c6d2', 3.4); }
        H(headHim); for (const q of [-1, 1]) if (q !== back) A(q, 54, 118, J);
      } else if (who === 'bride') {
        at(g, o.hx || 0, -118 + (o.hy || 0), (o.tilt || 0) * .4, 1, () => veilBack(g, t)); const J = { col: RED, skin: HER.skin, cuff: .3, bangles: 1 }; if (back) A(back, 42, 88, J);
        if (!o.noSkirt) { P(g, 'M-84,296 C-130,460 -210,640 -250,900 L250,900 C210,640 130,460 84,296Z', RED); for (let i = -3; i <= 3; i++) P(g, `M${i * 22},310 C${i * 34},480 ${i * 56},680 ${i * 70},900`, null, '#a3152f', 6); for (const y of [430, 560, 690]) for (let i = -4; i <= 4; i++) E(g, i * (y - 60) / 17, y + 14 * Math.cos(i * .5), 6, 6, GOLD); }
        P(g, 'M-80,222 L80,222 L86,304 L-86,304Z', HER.skin); P(g, 'M-34,-4 C-62,12 -98,18 -106,62 C-104,130 -92,180 -84,240 Q0,262 84,240 C92,180 104,130 106,62 C98,18 62,12 34,-4 C20,60 -20,60 -34,-4Z', RED); P(g, 'M-84,234 Q0,256 84,234', null, GOLD, 10); P(g, 'M-88,300 Q0,322 88,300', null, GOLD, 15);
        neck(g, HER, 25); P(g, 'M-34,-2 C-18,60 18,60 34,-2 L30,-6 L-30,-6Z', HER.skin); P(g, 'M-32,-24 Q0,8 32,-24 L34,2 Q0,40 -34,2Z', GOLD); beadRow(g, [-30, -8], [30, -8], [0, 24], 8, 4.6, RED); beadRow(g, [-34, 8], [34, 8], [0, 50], 11, 4, '#fff1c2'); beadRow(g, [-46, 6], [46, 6], [0, 220], 20, 4.4, GOLD); E(g, 0, 116, 15, 17, GOLD); E(g, 0, 116, 7, 8, '#2f9d6a');
        P(g, 'M-104,40 C-60,90 40,190 92,300 L60,316 C0,220 -70,140 -112,110Z', '#d8344f'); P(g, 'M-104,40 C-60,90 40,190 92,300', null, GOLD, 6); H(headBride); for (const q of [-1, 1]) if (q !== back) A(q, 42, 90, J);
      } else {
        const J = { col: '#f4ead6', skin: DAD.skin, cuff: .9, L: 124 }; if (back) A(back, 54, 112, J); P(g, 'M-112,360 L112,360 L132,900 L-132,900Z', '#f4ead6'); P(g, 'M-40,-6 C-76,12 -122,20 -134,70 C-130,170 -116,240 -118,430 L118,430 C116,240 130,170 134,70 C122,20 76,12 40,-6Z', '#f4ead6'); neck(g, DAD, 31);
        P(g, 'M-42,-8 C-80,12 -110,20 -116,60 C-112,170 -106,260 -108,400 L108,400 C106,260 112,170 116,60 C110,20 80,12 42,-8 L30,16 L0,22 L-30,16Z', '#7c2440'); P(g, 'M-40,-24 L-34,12 L0,22 L34,12 L40,-24 L46,-6 L36,26 L0,34 L-36,26 L-46,-6Z', '#94304f'); P(g, 'M0,24 L0,398', null, '#5e1830', 4); for (let i = 0; i < 6; i++) E(g, 9, 58 + i * 58, 5.5, 5.5, GOLD); P(g, 'M52,86 L86,84 L84,100 L54,102Z', '#d8632f'); H(headDad, o.safa); for (const q of [-1, 1]) if (q !== back) A(q, 54, 112, J);
      }
    });
  }

  // ---------- things ----------
  function umbrella(g, x, y, r, s) { at(g, x, y, r, s, () => { line(g, [[0, -150], [0, 310]], 9, '#5b3a2e'); P(g, 'M-250,0 C-240,-120 -120,-190 0,-192 C120,-190 240,-120 250,0 Q208,-34 166,0 Q124,-34 83,0 Q42,-34 0,0 Q-42,-34 -83,0 Q-124,-34 -166,0 Q-208,-34 -250,0Z', '#ffb52e'); P(g, 'M0,-192 C-60,-150 -84,-70 -83,0 Q-124,-34 -166,0 C-160,-90 -90,-160 0,-192Z', '#ff9a1f'); P(g, 'M0,-192 C60,-150 84,-70 83,0 Q124,-34 166,0 C160,-90 90,-160 0,-192Z', '#ff9a1f'); line(g, [[0, -192], [0, -212]], 8, '#5b3a2e'); }); }
  const rain = (g, t, n, a = .5) => { g.strokeStyle = `rgba(222,236,255,${a})`; g.lineWidth = 3; g.beginPath(); for (let i = 0; i < n; i++) { const x = rnd(i) * 1200 - 40, y = (rnd(i + 200) * 1960 + t * (1700 + 700 * rnd(i + 50))) % 1960 - 40; g.moveTo(x, y); g.lineTo(x - 10, y + 52); } g.stroke(); };
  function wheel(g, x, y, r, a) { at(g, x, y, 0, 1, () => { g.strokeStyle = '#17181d'; g.lineWidth = r * .27; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); g.strokeStyle = '#c4cbd4'; g.lineWidth = r * .07; g.beginPath(); g.arc(0, 0, r * .82, 0, TAU); g.stroke(); for (let i = 0; i < 10; i++) line(g, [[0, 0], [Math.cos(a + i * TAU / 10) * r * .8, Math.sin(a + i * TAU / 10) * r * .8]], 2.6, 'rgba(210,216,224,.75)'); E(g, 0, 0, r * .24, r * .24, '#8b939e'); E(g, 0, 0, r * .11, r * .11, '#2a2d35'); }); }
  /** A classic Indian roadster, facing right. Ground is y 0. */
  function bike(g, a) {
    line(g, [[-160, -92], [-40, -120], [70, -118]], 24, '#23262e'); wheel(g, -200, -92, 84, a); wheel(g, 226, -92, 84, a);
    P(g, 'M-306,-112 C-300,-206 -200,-226 -126,-176 L-140,-162 C-196,-200 -272,-186 -288,-108Z', '#8f1d2c'); E(g, -306, -150, 11, 16, '#ff4a3d');
    P(g, 'M136,-160 C160,-214 262,-216 306,-148 L292,-140 C256,-192 176,-190 150,-150Z', '#8f1d2c'); for (const q of [0, 12]) line(g, [[226 + q, -92], [168 + q, -292]], 11, q ? '#e6ebf0' : '#a4adb8');
    line(g, [[-200, -92], [-112, -214]], 14, '#a4adb8'); line(g, [[-172, -132], [-128, -196]], 24, '#d9dfe6'); // shock absorber
    line(g, [[-20, -70], [-70, -58], [-330, -66]], 26, '#aeb7c1'); line(g, [[-140, -64], [-330, -66]], 32, '#d5dbe2'); line(g, [[-150, -70], [-316, -73]], 7, '#fff');
    P(g, 'M-92,-168 L88,-172 L100,-72 C60,-46 -60,-46 -98,-76Z', '#3a3f4a'); E(g, -36, -92, 40, 34, '#b8c0ca'); E(g, -36, -92, 26, 21, '#8b939e'); E(g, 56, -90, 26, 24, '#b8c0ca'); at(g, 34, -188, -.1, 1, () => { for (let i = 0; i < 6; i++) R(g, -42 + i, -42 + i * 13, 84 - i * 2, 8, '#c9d0d9', 3); }); line(g, [[80, -196], [112, -150], [92, -86], [20, -66]], 18, '#d5dbe2');
    P(g, 'M-28,-232 C-10,-302 60,-322 142,-300 C176,-288 184,-262 170,-240 C120,-222 30,-216 -28,-232Z', '#a8202f'); P(g, 'M0,-250 C30,-290 90,-300 140,-284', null, 'rgba(255,255,255,.45)', 9); P(g, 'M10,-238 C60,-232 120,-236 164,-248', null, GOLD, 5); E(g, 74, -262, 24, 13, GOLD);
    P(g, 'M-262,-236 C-250,-262 -120,-266 -30,-240 C-24,-226 -34,-214 -54,-212 L-236,-206 C-256,-212 -266,-222 -262,-236Z', '#3b2420'); P(g, 'M-248,-238 C-190,-252 -110,-252 -44,-234', null, '#6b463d', 5); P(g, 'M-118,-210 L-34,-214 L-40,-158 L-104,-156Z', '#8f1d2c');
    line(g, [[176, -292], [150, -338], [104, -344]], 13, '#d5dbe2'); line(g, [[126, -342], [94, -346]], 20, '#23262e'); E(g, 206, -286, 34, 36, '#c9d0d9'); E(g, 218, -286, 24, 31, '#fff6cf'); E(g, 172, -350, 20, 14, '#c9d0d9', -.4); line(g, [[-20, -58], [44, -50]], 13, '#8b939e');
  }
  const cup = (g, x, y, s, t) => at(g, x, y, 0, s, () => { P(g, 'M-34,-40 L34,-40 L24,44 Q0,52 -24,44Z', '#c26a3d'); E(g, 0, -40, 34, 9, '#8a4526'); E(g, 0, -39, 27, 6, '#5a2a16'); P(g, 'M-28,-10 Q0,-2 28,-10', null, '#a5532d', 5); for (const q of [-10, 10]) { g.globalAlpha = .4; P(g, `M${q},-56 C${q - 18 + 6 * sway(t, 2, q)},-80 ${q + 18},-100 ${q + 8 * sway(t, 1.5, q)},-134`, null, '#fff', 7); g.globalAlpha = 1; } });
  const diary = (g, x, y, r, s, open) => at(g, x, y, r, s, () => { if (!open) { R(g, -92, -124, 190, 252, '#4a1620', 14); R(g, -98, -130, 184, 250, '#7d2233', 14); R(g, -98, -130, 26, 250, '#5d1826', 10); R(g, 34, -130, 14, 250, GOLD, 0); g.strokeStyle = GOLD; g.lineWidth = 4; g.strokeRect(-56, -100, 78, 190); return; } P(g, 'M-246,-150 L246,-150 L246,160 L-246,160Z', '#7d2233'); P(g, 'M0,-140 C-60,-164 -180,-160 -234,-146 L-234,146 C-180,134 -60,130 0,150Z', '#fff6e2'); P(g, 'M0,-140 C60,-164 180,-160 234,-146 L234,146 C180,134 60,130 0,150Z', '#f7ead0'); P(g, 'M0,-140 L0,150', null, '#d4bf9a', 5); for (let i = 0; i < 7; i++) for (const q of [-206, 30]) { let d = `M${q},${-106 + i * 34}`; const n = 5 + Math.floor(rnd(i + q) * 4); for (let k = 0; k < n; k++) d += ` q10,${-13 + 6 * rnd(i * 9 + k)} 20,0`; P(g, d, null, '#3b4f86', 4.4); } });
  function crowd(g, y, s, t, col = '#1c1024') { // the baraat as silhouettes against its own lights
    at(g, 0, y, 0, s, () => {
      const man = (x, h, p, up) => { const j = -16 * Math.abs(sway(t, 5.4, p)); E(g, x, -h + j, 25, 29, col); P(g, `M${x - 27},${-h - 8 + j} C${x - 34},${-h - 48 + j} ${x + 34},${-h - 48 + j} ${x + 27},${-h - 8 + j}Z`, col); P(g, `M${x - 44},0 C${x - 46},${-h * .5} ${x - 52},${-h + 34 + j} ${x},${-h + 26 + j} C${x + 52},${-h + 34 + j} ${x + 46},${-h * .5} ${x + 44},0Z`, col); if (up) for (const q of [-1, 1]) line(g, [[x + q * 38, -h + 58 + j], [x + q * 70, -h + 14 + j], [x + q * (52 + 14 * sway(t, 5.4, p)), -h - 52 + j]], 19, col); };
      man(-20, 250, 0, 1); man(90, 268, 1.2, 0); man(700, 262, .5, 1); man(810, 240, 2, 1); man(910, 270, 3.1, 1);
      const j = 7 * sway(t, 2.7); at(g, 400, j, 0, 1, () => { // the groom, on his mare, under the umbrella
        P(g, 'M-160,-150 C-170,-214 -80,-226 20,-216 C70,-214 104,-250 130,-312 C140,-348 176,-356 196,-338 L250,-286 C256,-268 240,-258 222,-264 L186,-272 C178,-220 160,-170 140,-150 C120,-116 -120,-110 -160,-150Z', col); for (const [x, q] of [[-138, 0], [-104, 1.6], [96, .8], [126, 2.4]]) line(g, [[x, -160], [x + 6 * sway(t, 4, q), -76], [x + 14 * sway(t, 4, q), -4]], 24, col); P(g, 'M-158,-190 C-216,-180 -214,-90 -196,-56 C-184,-100 -176,-140 -146,-160Z', col); P(g, 'M160,-346 L170,-392 L186,-346Z', col);
        P(g, 'M-60,-200 C-70,-300 -54,-376 0,-384 C54,-376 66,-300 56,-200Z', col); E(g, 2, -418, 30, 34, col); P(g, 'M-34,-428 C-40,-484 44,-484 38,-428Z', col); P(g, 'M22,-466 C16,-506 28,-534 46,-546 C52,-514 46,-486 34,-462Z', col); line(g, [[30, -340], [96, -280], [150, -290]], 22, col);
        line(g, [[-70, -210], [-52, -610]], 9, col); P(g, 'M-230,-566 C-216,-660 -120,-706 -50,-708 C20,-706 116,-660 130,-566 Q84,-590 40,-566 Q-4,-590 -50,-566 Q-96,-590 -140,-566 Q-186,-590 -230,-566Z', '#d92f55'); for (let i = 0; i < 9; i++) E(g, -230 + i * 45, -556 + 4 * sway(t, 5, i), 6, 9, GOLD); });
      for (const x of [170, 610]) { line(g, [[x, 0], [x, -520]], 9, col); for (let i = 0; i < 7; i++) { const a = -Math.PI * i / 6, X = x + 74 * Math.cos(a), Y = -520 + 74 * Math.sin(a); glow(g, X, Y, 90, '255,206,110', .75); E(g, X, Y, 12, 12, '#fff3c4'); } }
    });
  }
  const firework = (g, x, y, r, u, col) => { if (u < 0 || u > 1) return; const k = 1 - (1 - u) ** 3; for (let i = 0; i < 18; i++) { const a = i * TAU / 18; g.globalAlpha = 1 - u; line(g, [[x + Math.cos(a) * r * k * .55, y + Math.sin(a) * r * k * .55 + 40 * u * u], [x + Math.cos(a) * r * k, y + Math.sin(a) * r * k + 60 * u * u]], 5, i % 2 ? col : '#fff3d0'); } g.globalAlpha = 1; };
  function villa(g, x, y, s) { at(g, x, y, 0, s, () => {
    R(g, -420, -760, 840, 760, '#e8d5c0'); R(g, -420, -760, 840, 760, lin(g, -420, 0, 420, 0, 'rgba(120,60,80,.4)', 'rgba(120,60,80,0)')); R(g, -450, -800, 900, 50, '#c9a98c', 6); R(g, -450, -400, 900, 34, '#c9a98c', 4);
    for (const X of [-330, -90, 150]) { R(g, X - 10, -690, 200, 240, '#a57f66', 10); R(g, X, -680, 180, 220, lin(g, 0, -680, 0, -460, '#ffe9a8', '#ffc765'), 8); R(g, X + 86, -680, 8, 220, '#a57f66'); } for (let i = 0; i < 30; i++) R(g, -430 + i * 29, -452, 9, 54, '#fff'); R(g, -440, -460, 880, 12, '#fff', 4);
    for (const X of [-370, 190]) { R(g, X - 10, -330, 200, 240, '#a57f66', 10); R(g, X, -320, 180, 220, lin(g, 0, -320, 0, -100, '#ffe9a8', '#ffc765'), 8); R(g, X + 86, -320, 8, 220, '#a57f66'); } R(g, -100, -330, 200, 330, '#7a3f2c', 8); R(g, -86, -316, 82, 316, '#94513a', 4); R(g, 4, -316, 82, 316, '#94513a', 4); E(g, -16, -160, 7, 7, GOLD); E(g, 16, -160, 7, 7, GOLD); }); }
  const hills = (g, y, col, p, a) => { g.fillStyle = col; g.beginPath(); g.moveTo(-10, 1920); for (let x = -10; x <= 1100; x += 20) g.lineTo(x, y - a * (Math.sin((x + p) * .0052) + .5 * Math.sin((x + p) * .0121 + 1))); g.lineTo(1100, 1920); g.fill(); };
  function rope(g, pts, t) { for (let i = 0; i + 1 < pts.length; i++) { line(g, [pts[i], pts[i + 1]], 26, ['#e98a2f', '#d94f7a', '#3fa58c', '#f0c14b', '#7a5fc0'][i % 5]); } for (const p of pts.slice(1, -1)) E(g, p[0], p[1], 21, 17, '#fff0d8', .3 * sway(t, 1)); }
  function shop(g, t) { R(g, 500, 180, 700, 1450, '#8a5f58'); R(g, 540, 560, 640, 640, lin(g, 0, 560, 0, 1200, '#ffe2a0', '#f5b25e')); for (const y of [690, 830, 970, 1110]) { R(g, 540, y, 640, 14, '#7a4b34'); for (let i = 0; i < 9; i++) { const h = 50 + 46 * rnd(i + y); R(g, 552 + i * 62, y - h, 46, h, ['#d9576b', '#5f9ea0', '#e8a33d', '#7a5fc0', '#6aa56a', '#f3ead8'][Math.floor(rnd(i * 3 + y) * 6)], 7); } } R(g, 520, 216, 700, 112, '#7d2233', 10); g.font = '700 64px "Baloo 2"'; g.textAlign = 'center'; g.fillStyle = '#ffe9b8'; g.fillText('गुप्ता स्टोर', 880, 292); for (let i = 0; i < 9; i++) P(g, `M${500 + i * 80},500 h80 v66 q-40,44 -80,0Z`, i % 2 ? '#fff4e4' : '#d9374f'); glow(g, 800, 780, 560, '255,205,120', .34 + .03 * sway(t, 3)); }
  const lakeBg = (g, t) => { sky(g, '#5b3f86', '#c65f8e', '#ff9a76', '#ffd08a'); glow(g, 540, 800, 620, '255,226,160', .85); E(g, 540, 800, 104, 104, '#fff1c4'); hills(g, 880, '#7d4a86', 200, 60); R(g, 0, 910, 1080, 1010, lin(g, 0, 910, 0, 1500, '#e98a86', '#6b3f7a')); for (let i = 0; i < 34; i++) { const y = 925 + i * 17, w = (30 + 90 * rnd(i)) * (1 + .3 * sway(t, 1.6, i)); g.globalAlpha = .55; R(g, 540 - w + 60 * (rnd(i + 5) - .5) * (i / 9), y, w * 2, 6, '#ffe6b0', 3); } g.globalAlpha = 1; };

  // ---------- the pictures ----------
  const S = {
    window(g, { t, d }) {
      sky(g, '#0d1436', '#27265c', '#6b3f74'); stars(g, t); E(g, 170, 300, 62, 62, '#fff3d8'); glow(g, 170, 300, 260, '255,240,200', .35); firework(g, 230, 560, 190, (t * .7) % 1.25, '#ff7aa8'); firework(g, 90, 720, 130, (t * .7 + .6) % 1.25, '#7fd8ff'); firework(g, 330, 380, 150, (t * .7 + .95) % 1.25, '#ffd45e'); glow(g, 190, 1230, 480, '255,176,90', .75); crowd(g, 1400, .52, t);
      P(g, 'M470,-20 L1100,-20 L1100,1940 L470,1940Z', lin(g, 470, 0, 1080, 0, '#7b4b6a', '#54345a')); for (let i = 0; i < 26; i++) R(g, 500 + (i % 4) * 150 + 60 * (Math.floor(i / 4) % 2), 60 + Math.floor(i / 4) * 230, 90, 8, 'rgba(255,220,220,.07)', 4); R(g, 440, 1330, 700, 26, '#8d5a78', 6);
      R(g, 640, 190, 340, 420, '#3d2340', 16); R(g, 662, 212, 296, 376, lin(g, 0, 212, 0, 588, '#ffdf96', '#ff9d52'), 10); P(g, 'M662,212 h120 C770,330 740,450 662,520Z', '#d9576b'); P(g, 'M958,212 h-90 C880,330 900,450 958,520Z', '#d9576b'); R(g, 610, 590, 400, 34, '#a87590', 8); glow(g, 810, 420, 460, '255,190,110', .45); for (let i = 0; i < 12; i++) E(g, 636 + i * 32, 632 + 12 * Math.sin(i * .52 * 2), 14, 14, i % 2 ? '#ff9a1f' : '#ffcf3f');
      const q = 12 * sway(t, 1.7), y = mix(860, 950, seg(t, 1, d + .6)); rope(g, [[812, 596], [806, 700], [800 + q * .3, 810], [796 + q * .6, 930], [790 + q, 1050], [786 + q * 1.3, 1170], [784 + q * 1.8, 1290]], t);
      person(g, 'bride', 612 + q * .6, y, 1.08, { t, lean: .05 * sway(t, 1.7), turn: -.55, gx: -.7, gy: .8, smile: -.2, brow: .8, eyes: 1.1, tilt: -.06, L: [126, 74, 1, 'fist'], R: [168, -96, 1, 'fist'] }); 
    },
    face(g, { t, d }) {
      sky(g, '#1b1440', '#4a2a62', '#8a4468'); bokeh(g, t, 26, ['#ffb84d', '#ff6f91', '#ffe08a', '#c77dff'], 200, 1300, 74, .42); const z = mix(1, 1.08, seg(t, 0, d));
      at(g, 540, 900, 0, z, () => person(g, 'bride', 0, 150, 2.9, { t, turn: .3, gx: -.2, gy: mix(.2, 1, seg(t, d * .3, d * .7)), eyes: mix(1, .62, seg(t, d * .4, d * .75)), smile: mix(.35, -.35, seg(t, d * .3, d * .7)), brow: mix(.2, .9, seg(t, d * .3, d * .7)), tilt: mix(-.02, .07, seg(t, 0, d)) }));
      const u = clamp((t - d * .5) / 1.6); if (u > 0) { const X = 540 + mix(118, 104, u) * z, Y = 752 + mix(0, 165, u * u); E(g, X, Y, 9, 14, 'rgba(230,246,255,.95)'); }
    },
    meet(g, { t, d }) {
      sky(g, '#33275e', '#a54f7c', '#ffb07a'); bokeh(g, t, 22, ['#ffcf7a', '#ff9f8a', '#fff0c0'], 380, 1200, 64, .4); string(g, -20, 250, 560, 300, 170, t); string(g, 520, 290, 1100, 230, 170, t); const k = seg(t, .2, 1.2), l = seg(t, d * .45, d * .7);
      person(g, 'girl', 300, 900, 1.62, { t, turn: .8, tilt: mix(0, .09, l), smile: mix(.4, 1, l), open: l * .45, eyes: l > .8 ? 0 : 1, L: null, R: [116, 196, 1] }); person(g, 'him', 800, 880, 1.62, { t, turn: -.8, tilt: -.04 - .03 * l, smile: .8, open: .25 * l, L: [-116, 206, 1] });
      R(g, -20, 1270, 1120, 60, '#7a4630', 8); R(g, -20, 1322, 1120, 700, '#5a3022'); cup(g, 478, 1226, 1.05, t); cup(g, 608, 1226, 1.05, t + 1); for (let i = 0; i < 4; i++) { const u = (t * .3 + i / 4) % 1; heart(g, 540 + 60 * (rnd(i) - .5) + 14 * sway(t, 2, i), 1040 - 420 * u, 15 + 12 * rnd(i), k * Math.sin(u * Math.PI)); }
    },
    rain(g, { t, d }) {
      sky(g, '#38406f', '#6d6596', '#b98aa0'); shop(g, t); rain(g, t * .8, 60, .25); const k = seg(t, d * .22, d * .5), look = seg(t, d * .74, d * .84);
      person(g, 'girl', 320, 1010, 1.6, { t, turn: .75, gy: -.2, tilt: mix(.05, -.03, k), smile: mix(.1, .9, k), eyes: 1.05, open: .2 * k, R: [mix(104, 98, k), mix(210, -8, k), 1, 'fist'] });
      person(g, 'him', 790, 985, 1.6, { t, turn: mix(-.75, .5, look), gx: mix(-.8, 1, look), gy: mix(0, -.5, look), tilt: mix(-.05, .03, look), smile: mix(.8, .4, look), behind: 0, L: [mix(-92, -170, k), mix(-30, 150, seg(t, d * .5, d * .6)), 1, 'fist'], R: [130, 330, 1] });
      umbrella(g, mix(646, 460, k), mix(512, 540, k), mix(.02, -.04, k), mix(1.36, 1.46, k)); rain(g, t, 120, .55); 
      for (let i = 0; i < 26; i++) { const u = (t * 2.2 + rnd(i)) % 1, x = rnd(i + 30) * 1080; g.globalAlpha = 1 - u; g.strokeStyle = '#dfeaff'; g.lineWidth = 3; g.beginPath(); g.ellipse(x, 1330 + 60 * rnd(i + 60), 22 * u, 7 * u, 0, 0, TAU); g.stroke(); } g.globalAlpha = 1;
    },
    bike(g, { t, d }) {
      const v = t * 620; sky(g, '#4d3b86', '#d3628a', '#ff9d6c', '#ffd591'); glow(g, 760, 760, 640, '255,232,170', .9); E(g, 760, 760, 116, 116, '#fff3cc'); hills(g, 900, '#a8557f', v * .05, 70); hills(g, 980, '#7d3f70', v * .12 + 400, 58); R(g, 0, 1090, 1080, 900, '#4b3350'); R(g, 0, 1090, 1080, 14, '#f0a57a');
      for (let i = 0; i < 5; i++) { const x = 1300 - ((v * .55 + i * 330) % 1650); line(g, [[x, 1096], [x + 8, 780]], 20, '#4a2740'); for (let k = 0; k < 7; k++) P(g, `M0,0 q60,-50 150,14 q-80,-20 -150,-14Z`.replace('M0,0', `M${x + 8},${780}`), null); for (let k = 0; k < 7; k++) at(g, x + 8, 780, k * TAU / 7 + .06 * sway(t, 3, k), 1, () => P(g, 'M0,0 C40,-34 100,-30 150,16 C100,2 40,6 0,0Z', '#4a2740')); }
      for (let i = 0; i < 7; i++) R(g, 1250 - ((v * 1.5 + i * 230) % 1610), 1344, 140, 14, '#ffd9a0', 6);
      const b = 5 * sway(t, 17), fly = seg(t, d * .15, d * .42); E(g, 540, 1296, 420, 22, 'rgba(20,8,30,.45)');
      at(g, 530, 1288 + b, .006 * sway(t, 9), 1.3, () => {
        const hipG = [-150, -262], hipH = [-22, -262];
        // she sits behind him, arms open
        at(g, hipG[0] - 6, hipG[1] - 236, -.05, .92, () => { at(g, 0, -118, 0, 1, () => { const w = 18 * sway(t, 7); P(g, `M10,-108 C-90,-116 -110,-50 -108,20 C-150,40 -210,${30 + w} -290,${10 + w} C-230,${70 + w} -260,${90 + w} -320,${96 + w} C-220,${130 + w} -120,130 -40,110 L60,-20Z`, HER.hair); }); });
        line(g, [hipG, [-20, -214], [-56, -92]], 56, '#5b7ca6'); P(g, 'M-90,-100 L-36,-100 L-6,-76 L-10,-62 L-90,-62Z', '#fff');
        at(g, hipG[0] - 6, hipG[1] - 236, -.05, .92, () => { arm(g, [-60, 60], [mix(20, -250, fly), mix(170, -40 + 12 * sway(t, 5), fly)], { col: '#f4796a', skin: HER.skin, w: 42, dir: -1, trim: '#ffb3a6', L: 126 }); P(g, 'M-32,-6 C-70,10 -92,40 -88,100 C-84,170 -76,230 -70,276 L74,276 C82,200 92,120 84,60 C78,20 56,6 32,-6Z', '#ff8a7a'); P(g, 'M34,-4 C62,20 76,120 66,276 L36,276 C48,160 30,60 20,20Z', '#fff4e8'); neck(g, HER, 25); at(g, 0, -118, mix(0, -.13, fly), 1, () => headHer(g, { turn: .85, smile: 1, open: .6 * fly, eyes: fly > .6 ? 0 : 1 })); });
        bike(g, t * 11);
        line(g, [hipH, [104, -224], [44, -84]], 64, '#2a2d38'); P(g, 'M12,-92 L74,-92 L112,-64 L108,-48 L12,-48Z', '#fff'); P(g, 'M12,-60 L108,-60 L108,-48 L12,-48Z', '#c9505c');
        at(g, hipH[0] + 22, hipH[1] - 246, .07, .95, () => { P(g, 'M-40,-6 C-86,12 -112,50 -108,110 C-104,190 -92,240 -88,290 L88,290 C98,210 112,130 104,66 C96,20 70,6 40,-6Z', '#2f4a63'); P(g, 'M30,-4 C70,20 88,140 82,290 L52,290 C62,170 44,70 20,24Z', '#fbf6ee'); neck(g, HIM, 33); at(g, 4, -118, 0, 1, () => headHim(g, { turn: .9, smile: .9, open: .2 })); arm(g, [30, 66], [128, 182], { col: '#3a5976', skin: HIM.skin, w: 54, dir: 1, trim: '#223547', L: 112, hand: 'fist', cuff: .82 }); if (fly < .98) return; });
        at(g, hipG[0] - 6, hipG[1] - 236, -.05, .92, () => arm(g, [44, 66], [mix(196, 214, fly), mix(196, 150, fly)], { col: '#ff8a7a', skin: HER.skin, w: 42, dir: 1, trim: '#ffb3a6', L: 126 }));
      });
      for (let i = 0; i < 16; i++) petal(g, 1180 - ((t * 760 + rnd(i) * 1300) % 1300), 300 + rnd(i + 20) * 850 + 30 * sway(t, 3, i), 13, t * 4 + i, i % 2 ? '#ffd0d6' : '#ff7d8f');
    },
    house(g, { t, d, b }) {
      sky(g, '#2a2a60', '#7d4a86', '#ff9f80'); stars(g, t, 30, 420); glow(g, 640, 800, 760, '255,196,120', .4); villa(g, 600, 1330, mix(1.2, 1.27, seg(t, 0, d))); R(g, 0, 1320, 1080, 700, '#3f2a4a'); for (const x of [-10, 1040]) for (let i = 0; i < 6; i++) E(g, x + 60 * (rnd(i) - .5), 1230 + 50 * rnd(i + 4), 74, 62, '#3c5a4a');
      const up = seg(t, d * .28, d * .4), shy = seg(t, d * .52, d * .66);
      person(g, 'him', 780, 1080, 1.4, { t, turn: mix(-.7, -.1, up), gx: mix(-.8, .5, up), gy: mix(0, -1.3, up), tilt: mix(-.03, .09, up), smile: .75, open: .35 * up, L: [-130, 320, 1], R: [mix(130, 196, up), mix(320, -10, up), -1] });
      person(g, 'girl', 340, 1110, 1.4, { t, turn: mix(.8, .3, shy), gx: mix(.9, .3, shy), gy: mix(-.2, 1.1, shy), eyes: mix(1, .55, shy), tilt: mix(-.02, .1, shy), smile: mix(.5, 1, shy), L: [-84, 330, 1], R: [mix(100, 74, shy), mix(320, -46, shy), 1] }); if (shy) for (let i = 0; i < 4; i++) { const u = (t * .36 + i / 4) % 1; heart(g, 340 + 170 * (rnd(i + 2) - .5), 720 - 260 * u, 17 + 10 * rnd(i), shy * Math.sin(u * Math.PI)); }
    },
    ring(g, { t, d }) {
      lakeBg(g, t); const k = seg(t, .2, d * .3), h = seg(t, d * .5, d * .72);
      person(g, 'girl', mix(290, 330, h), 940, 1.66, { t, turn: .8, gy: mix(.9, -.1, h), tilt: mix(.03, .1, h), smile: mix(.5, 1, h), open: mix(.5, .1, h), eyes: mix(1.12, .1, h), brow: .25, L: [-84, 330, 1], R: [146, 150, 1] });
      person(g, 'him', mix(800, 748, h), 915, 1.66, { t, turn: -.8, gy: mix(.7, 0, h), tilt: mix(-.03, -.09, h), smile: .9, L: [-150, mix(230, 178, k), 1], R: [-104, 252, 1] }); const X = 566, Y = 1196; if (k > .5) { glow(g, X, Y, 170 * (1 + .2 * sway(t, 5)), '255,250,220', .9); at(g, X, Y, t * .7, 1, () => P(g, 'M0,-52 L7,-7 L52,0 L7,7 L0,52 L-7,7 L-52,0 L-7,-7Z', '#fff')); }
      for (let i = 0; i < 8; i++) { const u = (t * .28 + i / 8) % 1; heart(g, 540 + 620 * (rnd(i) - .5) + 20 * sway(t, 1.6, i), 480 - 300 * u, 14 + 16 * rnd(i + 3), k * Math.sin(u * Math.PI)); }
    },
    odd(g, { t, n, u }) { // the first cold picture
      sky(g, '#0c1430', '#1d2b52', '#34486c'); stars(g, t, 40, 600); line(g, [[930, 1500], [930, 330]], 20, '#0a1024'); P(g, 'M930,336 C930,250 830,240 800,280', null, '#0a1024', 18); P(g, 'M740,290 L860,290 L838,330 L762,330Z', '#0a1024'); g.globalAlpha = .28 + .03 * sway(t, 9); P(g, 'M764,330 L836,330 L1010,1500 L420,1500Z', lin(g, 0, 330, 0, 1500, '#ffeab0', 'rgba(255,234,176,0)')); g.globalAlpha = 1; glow(g, 800, 336, 200, '255,236,180', .8); const k = n ? seg(u, .1, .5) : 0, j = n ? 0 : 5 * sway(t, 13);
      person(g, 'girl', mix(170, 250, seg(t, 0, 2)), 960, 1.5, { t, turn: .8, gy: n ? 0 : .5, brow: n ? .3 : .7, smile: n ? .15 : -.1, eyes: 1.05, L: [-84, 330, 1], R: n ? [120, 200, 1] : [90, 330, 1] });
      person(g, 'him', 730, 960, 1.62, { t, turn: mix(.1, -.75, k), gx: mix(0, -.9, k), gy: mix(1.3, 0, k), eyes: n ? .72 : .62, tilt: mix(.05, -.06, k), smile: mix(.05, .85, k), open: .3 * k, L: [mix(-60, -30, k), 214, 1], R: null }); if (!k) diary(g, 690, 1290, -.05, .72, 1); else diary(g, 700, 1270, .12, .8);
      at(g, 730, 960, 0, 1.62, () => arm(g, [118, 56], n ? [36, 196] : [52 + j, 188 + j * .5], { col: '#2f4a63', skin: HIM.skin, trim: '#223547', cuff: .8, L: 126, w: 54, dir: 1, hand: 'fist', watch: 1 })); if (!n) line(g, [[806 + j * 1.6, 1282 + j], [842 + j * 1.6, 1200 + j]], 10, '#ffd66e');
    },
    find(g, { t, d, b, u }) {
      if (!b) { sky(g, '#1a1446', '#5a2a6a', '#c65a5a'); stars(g, t, 40, 500); for (const [x, y, r, p, c] of [[230, 470, 260, 0, '#ff7aa8'], [840, 380, 300, .5, '#ffd45e'], [540, 640, 220, .85, '#7fd8ff']]) firework(g, x, y, r, (t * .9 + p) % 1.2, c); glow(g, 540, 1080, 760, '255,170,80', .85); bokeh(g, t, 18, ['#ffcf5e', '#ff8a5e'], 900, 1300, 44, .5); crowd(g, 1400, 1.18, t); return; }
      sky(g, '#6b2c4c', '#b2525a', '#eaa066'); for (let i = 0; i < 9; i++) { const x = 60 + i * 120, l = 260 + 120 * Math.abs(i - 4) / 4; for (let q = 0; q < l / 34; q++) E(g, x + 5 * sway(t, 1.2, i + q * .2), 20 + q * 34, 17, 16, (q + i) % 2 ? '#ff9a1f' : '#ffcf3f'); }
      R(g, 60, 1040, 960, 60, '#6e3524', 12); R(g, 110, 1100, 860, 760, '#54261c'); R(g, 230, 560, 300, 470, '#6e3524', 150); R(g, 252, 584, 256, 430, lin(g, 252, 584, 508, 1014, '#cfe3ee', '#8fb4cc'), 130); const z = seg(u, 0, 2.2); glow(g, 700, 940, 420, '255,236,180', .8); at(g, 700, 940, 0, mix(1, 1.18, z), () => diary(g, 0, -20, .06, 1.05)); for (let i = 0; i < 6; i++) E(g, 300 + i * 27, 1026, 16, 12, i % 2 ? '#d42a45' : GOLD);
    },
    page(g, { t, d, u }) {
      sky(g, '#4b1f3f', '#8f3d4c', '#d98a5c'); bokeh(g, t, 16, ['#ffb84d', '#ffe08a'], 200, 1000, 60, .3); const k = seg(t, d * .3, d * .55), q = k * 5 * Math.sin(t * 47);
      person(g, 'bride', 540, 880, 2.05, { t, turn: .05, gx: mix(-.7 + .5 * sway(t, 3), 0, k), gy: mix(1.4, .7, k), eyes: mix(.72, 1.22, k), brow: k, smile: -.15 - .3 * k, open: .35 * k, tilt: .03, hx: q * .15 }); diary(g, 540 + q, 1330 + q * .6, .004 * q, 1.18, 1); for (const s of [-1, 1]) hand(g, 540 + s * 292 + q, 1370, s < 0 ? .2 : Math.PI - .2, HER.skin, s < 0 ? 1.7 : [1.7, -1.7]);
      g.fillStyle = `rgba(30,8,40,${.32 * k})`; g.fillRect(0, 0, 1080, 1920);
    },
    father(g, { t, d }) { night(g, t); const k = seg(t, .1, 1); person(g, 'bride', mix(860, 790, k), mix(860, 960, k), 1.5, { t, turn: -.8, eyes: mix(1, 1.22, seg(t, d * .35, d * .5)), brow: .9, smile: -.3, open: .4 * seg(t, d * .4, d * .5), tilt: -.03, L: [-60, 110, 1], R: [40, 130, 1] }); person(g, 'dad', 300, 935, 1.56, { t, safa: 1, turn: .8, smile: -.05, brow: .35, eyes: .92, L: [-120, 330, 1], R: [120, 330, 1] }); },
    payal(g, { t, d, b }) {
      if (!b) { night(g, t); person(g, 'bride', 800, 960, 1.5, { t, turn: -.8, eyes: 1.1, brow: .9, smile: -.2, L: [-60, 110, 1], R: [40, 130, 1] }); person(g, 'dad', 330, 935, 1.66, { t, safa: 1, turn: .75, tilt: .07, smile: .3, brow: .7, eyes: .8, open: .16 + .14 * sway(t, 11), L: [-120, 330, 1], R: [mix(120, 246, seg(t, .1, .8)), mix(330, 70, seg(t, .1, .8)), 1] }); return; }
      const z = seg(t, d * .35, d); sky(g, '#141a40', '#2b2f60', '#4a3f68'); glow(g, 560, 900, 700, '255,196,140', .35); R(g, 0, 1230, 1080, 800, '#2a2444'); for (let i = 0; i < 40; i++) line(g, [[rnd(i) * 1080, 1250 + 60 * rnd(i + 9)], [rnd(i) * 1080 + 6, 1228 + 60 * rnd(i + 9)]], 5, '#3d5a52');
      at(g, 540, 900, 0, mix(1, 1.07, z), () => { g.translate(-540, -900); P(g, 'M330,-20 L880,-20 C920,300 960,560 990,700 Q640,800 250,700 C280,560 310,300 330,-20Z', RED); for (const x of [380, 500, 620, 740, 860]) P(g, `M${x},0 C${x + (x - 620) * .1},300 ${x + (x - 620) * .3},520 ${x + (x - 620) * .42},730`, null, '#a3152f', 9); P(g, 'M250,690 Q640,790 990,690', null, GOLD, 30); beadRow(g, [262, 640], [980, 640], [630, 740], 22, 8, '#fff1c2');
        for (const [x, f] of [[470, -1], [740, 1]]) { P(g, `M${x - 52},740 C${x - 48},880 ${x - 50},990 ${x - 46},1080 L${x + 46},1080 C${x + 50},990 ${x + 48},880 ${x + 52},740Z`, HER.skin); P(g, `M${x - 48},1060 C${x - 60 + f * 40},1140 ${x - 74 + f * 50},1220 ${x - 40 + f * 60},1246 L${x + 70 + f * 60},1246 C${x + 96 + f * 40},1210 ${x + 60},1130 ${x + 48},1060Z`, HER.skin); for (let i = 0; i < 5; i++) E(g, x + f * 62 - 40 + i * 25, 1244 - 3 * Math.abs(i - 2), 14, 13, HER.skin); P(g, `M${x + f * 52 - 40},1200 q36,-26 78,4`, null, '#a8322c', 6); const s = b > 1 ? 3 * sway(t, 30) * Math.max(0, 1 - (t % 1.5) * 1.4) : 0; P(g, `M${x - 56},1046 Q${x},1094 ${x + 56},1046`, null, '#e8edf4', 13); for (let i = 0; i < 9; i++) { const v = i / 8; E(g, x - 54 + v * 108 + s, 1064 + 44 * 4 * v * (1 - v) * .5, 9, 11, '#fff'); E(g, x - 54 + v * 108 + s, 1068 + 22 * 4 * v * (1 - v), 3, 3, '#8b93a4'); } }
        const m = seg(t, d * .28, d * .5); arm(g, [mix(-460, -330, m), 1240], [mix(120, 372, m), mix(1180, 1096, m)], { col: '#f4ead6', skin: DAD.skin, w: 96, dir: 1, L: 372, cuff: .8 }); arm(g, [mix(-420, -300, m), 1500], [mix(200, 470, m), mix(1300, 1150, m)], { col: '#fff6e4', skin: DAD.skin, w: 100, dir: 1, L: 440, cuff: .8 }); });
    },
  };
  const night = (g, t) => { sky(g, '#0d1436', '#27265c', '#5d3c70'); stars(g, t, 50); E(g, 520, 330, 64, 64, '#fff3d8'); glow(g, 520, 330, 380, '255,240,210', .4); P(g, 'M900,-20 L1100,-20 L1100,1940 L860,1940Z', '#46305a'); rope(g, [[960, -10], [956, 150], [962, 310], [956, 470], [960, 630]], t); hills(g, 1220, '#1b2145', 100, 40); for (let i = 0; i < 9; i++) { const x = 40 + i * 100, y = 1160 + 40 * rnd(i); E(g, x, y, 80, 74, '#18203f'); } };
  window.Flat = { key: (k) => !!S[k], frame(g, c) {
    const draw = (k, o) => { g.save(); S[k](g, { ...c, ...o }); g.restore(); }; g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; draw(c.key);
    if (c.prev && c.t < .22) { g.fillStyle = `rgba(255,236,214,${.55 * (1 - c.t / .22)})`; g.fillRect(0, 0, 1080, 1920); }
    g.fillStyle = lin(g, 0, 1270, 0, 1920, 'rgba(18,8,26,0)', 'rgba(18,8,26,.72)', 'rgba(18,8,26,.86)', 'rgba(18,8,26,.94)'); g.fillRect(0, 1270, 1080, 650); g.fillStyle = lin(g, 0, 0, 0, 220, 'rgba(10,5,20,.4)', 'rgba(10,5,20,0)'); g.fillRect(0, 0, 1080, 220);
  } };
})();
