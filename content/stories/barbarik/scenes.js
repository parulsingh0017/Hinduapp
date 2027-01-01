/* The puppets and scenes of "बर्बरीक", added to the shadow theatre in ./art.js (a copy of ../nachiketa/art.js).
   Leather puppets in profile: Krishna (blue, peacock feather) and Barbarik (Bhima's grandson, three glowing arrows).
   Nothing gory: the gift of his head is a rising light, and the head appears only as Khatu Shyam's shrine shows it. */
window.Art.extend((kit) => {
  const { piece, at, person, torso, legPiece, lapPiece, armPiece, FACE, INK, GROUND, TAU, seg, mix, rnd, sway, breathe, tree, hills, moon, stars, flame } = kit;
  const GOLD = '#e9b23c', BLUE = '#3b5d9e', SKIN = '#a85a2a', RED = '#a8301f', SAFFRON = '#f08a24';
  const bead = (k, x, y, r, col = GOLD, w = 2.5) => { const c = k.c; c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = w; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); if (w) c.stroke(); };

  // ---------- heads ----------
  const feather = (k, x, y, s = 1, a = .35) => { const c = k.c; c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s);
    k.fill('M0,0 C-26,-50 -20,-120 0,-170 C20,-120 26,-50 0,0Z', '#2e8a6e', 4); k.line('M0,0 L0,-160', 3);
    bead(k, 0, -118, 17, GOLD, 3); bead(k, 0, -118, 10, '#1e4fa0', 0); bead(k, 0, -118, 4.5, '#0e1e3a', 0); c.restore(); };
  const headKrishna = piece([-170, -420, 330, 450], (k) => {
    k.fill(FACE, BLUE); k.eye(32, -84, 1); k.line('M40,-24 Q54,-16 66,-30', 4);  // a half smile
    k.fill('M58,-112 C40,-126 18,-118 -2,-114 C-18,-104 -22,-80 -34,-62 C-44,-48 -62,-52 -68,-66 C-80,-118 -54,-168 4,-168 C40,-166 60,-142 58,-112Z', '#1d0c10', 4);
    k.fill('M-64,-118 C-70,-170 -40,-206 4,-212 C44,-210 66,-176 62,-130 C30,-146 -30,-142 -64,-118Z', GOLD, 5);  // the crown band
    k.dots([[-56, -134], [56, -140], [0, -160]], 11, 4.4); bead(k, 4, -190, 10, '#c8283a', 3);
    feather(k, 20, -200, 1.05, .32);
    k.fill('M-10,-98 L2,-130 L14,-98Z', '#f2e6c8', 3); k.dot(2, -106, 3);  // tilak
    bead(k, -8, -40, 9); bead(k, -8, -22, 5);  // earring
  });
  const headBarbarik = piece([-170, -440, 330, 470], (k) => {
    k.fill(FACE, SKIN); k.eye(32, -86, 1.05); k.line('M10,-114 L54,-104', 8);  // a warrior's brow
    k.fill('M74,-52 C58,-64 36,-60 22,-46 C8,-58 -8,-56 -16,-44 C0,-38 14,-40 24,-34 C40,-42 60,-44 74,-40Z', '#1d0c10', 3);  // curled moustache
    k.fill('M58,-116 C40,-126 16,-116 -4,-112 C-20,-98 -24,-72 -40,-52 C-52,-42 -70,-52 -74,-70 C-86,-124 -54,-172 4,-170 C42,-168 60,-144 58,-116Z', '#1d0c10', 4);
    // a tall warrior's mukut: tiered, with a point
    k.fill('M-70,-120 C-80,-170 -58,-196 -50,-230 C-40,-290 -10,-330 6,-400 C22,-330 52,-290 60,-230 C64,-196 74,-170 66,-124 C30,-144 -34,-142 -70,-120Z', '#c98a1c', 6);
    k.dots([[-62, -140], [58, -146], [-2, -170]], 12, 5); k.dots([[-52, -190], [54, -194], [2, -220]], 10, 4); k.flower(2, -250, 18); k.dot(6, -360, 7);
    bead(k, -10, -40, 10, GOLD); bead(k, -10, -20, 6, '#c8283a');
  });
  const torsoK = torso(BLUE, '#e9c03c', 4), torsoB = torso(SKIN, RED, 4.6);
  const legK = legPiece('#e8c15a', RED, BLUE), legB = legPiece('#7a2a5a', GOLD, SKIN);
  const lapK = lapPiece('#e8c15a', BLUE), lapB = lapPiece('#7a2a5a', SKIN);
  const armK = armPiece(BLUE, GOLD), armB = armPiece(SKIN, GOLD);
  // soldiers for the armies: one plain head, two colours of cloth
  const headSoldier = piece([-100, -240, 200, 270], (k) => { k.fill(FACE, '#b5622c'); k.eye(32, -84, .9); k.fill('M-66,-112 C-70,-170 -20,-190 20,-182 C50,-176 66,-150 60,-118 C20,-134 -30,-132 -66,-112Z', '#6b4a2a', 4); });
  const torsoS1 = torso('#b5622c', '#3e6fb0', 3.6), torsoS2 = torso('#b5622c', '#c8402f', 3.6), legS = legPiece('#e9dcbb', '#5a2a1a', '#b5622c'), armS = armPiece('#b5622c');
  const cast = {
    krishna: [headKrishna, torsoK, legK, lapK, armK],
    barbarik: [headBarbarik, torsoB, legB, lapB, armB],
    pandava: [headSoldier, torsoS1, legS, lapK, armS],
    kaurava: [headSoldier, torsoS2, legS, lapK, armS],
  };

  // ---------- props ----------
  const bow = piece([-40, -260, 120, 520], (k) => { k.line('M0,-250 Q110,0 0,250', 12, '#7a4a1c'); k.line('M0,-250 Q110,0 0,250', 6, '#c98a1c'); k.line('M0,-250 L0,250', 2.5, '#f2e6c8'); for (const y of [-120, 0, 120]) k.dots([[30, y - 10], [40, y + 10]], 2, 3.4); });
  const arrowP = piece([-120, -20, 250, 40], (k) => { k.fill('M-110,-4 L90,-4 L90,4 L-110,4Z', '#7a4a1c', 2); k.fill('M90,-14 L124,0 L90,14Z', '#ffd766', 3); k.fill('M-110,0 L-126,-14 L-96,-4Z', '#c8283a', 2); k.fill('M-110,0 L-126,14 L-96,4Z', '#c8283a', 2); });
  const leaf = piece([-40, -50, 80, 100], (k) => { k.fill('M0,-46 C26,-44 36,-14 0,30 L0,44 M0,30 C-36,-14 -26,-44 0,-46Z', '#4f7a43', 3); k.line('M0,-40 L0,36', 2.5); });
  const leafHole = piece([-40, -50, 80, 100], (k) => { k.fill('M0,-46 C26,-44 36,-14 0,30 L0,44 M0,30 C-36,-14 -26,-44 0,-46Z', '#4f7a43', 3); k.line('M0,-40 L0,36', 2.5); k.dot(0, -8, 9); });
  const tent = piece([-160, -200, 320, 210], (k) => { k.fill('M-150,0 L0,-180 L150,0Z', '#c8642f', 5); k.line('M0,-180 L0,-230', 5); k.fill('M0,-230 L60,-214 L0,-198Z', '#c8283a', 3); k.dots([[-120, -20], [120, -20]], 9, 4.4); k.slit('M-40,0 L0,-80 L40,0', 4); });
  const temple = piece([-300, -980, 600, 1000], (k) => {  // Khatu Shyam's mandir: a white shikhara, a saffron nishan on top
    k.fill('M-260,0 L-260,-380 L-170,-380 L-120,-620 L0,-860 L120,-620 L170,-380 L260,-380 L260,0Z', '#d9a86a', 6);  // sandstone: a white puppet would vanish on the lit cloth
    for (let i = 0; i < 7; i++) k.slit(`M${-110 + i * 5},${-600 + i * 36} L${110 - i * 5},${-600 + i * 36}`, 4);
    k.dots([[-250, -370], [250, -370]], 18, 5); k.dots([[-240, -40], [240, -40]], 18, 4.4);
    k.line('M0,-860 L0,-940', 6); k.fill('M0,-940 L90,-918 L0,-892Z', SAFFRON, 4);
    k.fill('M-80,0 L-80,-220 Q0,-300 80,-220 L80,0Z', '#3a1a0c', 5);
  });
  const nishan = piece([-10, -330, 120, 340], (k) => { k.line('M0,0 L0,-320', 7, '#7a4a1c'); k.fill('M0,-320 L100,-290 L4,-250Z', SAFFRON, 4); k.dot(34, -290, 6); });
  // the sheesh, as the shrine shows it: a dark, front-facing face, crowned and garlanded with marigolds
  const sheesh = piece([-220, -330, 440, 560], (k) => {
    for (let i = 0; i < 22; i++) { const a = Math.PI * (.08 + .84 * i / 21); bead(k, Math.cos(a) * 160, 30 + Math.sin(a) * 150, 24, i % 2 ? SAFFRON : '#f7c23a', 3); }
    k.fill('M-120,0 C-120,-110 -60,-150 0,-150 C60,-150 120,-110 120,0 C120,100 60,150 0,150 C-60,150 -120,100 -120,0Z', '#2c3a66', 6);
    k.fill('M-110,-80 L-100,-240 L-56,-150 L0,-300 L56,-150 L100,-240 L110,-80 C50,-110 -50,-110 -110,-80Z', '#c98a1c', 6); k.dots([[-96, -104], [96, -104], [0, -140]], 13, 5); k.flower(0, -190, 20);
    feather(k, 60, -230, 1.0, .3);
    for (const x of [-46, 46]) { k.fill(`M${x - 32},-10 Q${x},-44 ${x + 32},-10 Q${x},20 ${x - 32},-10Z`, '#fff6dc', 4); bead(k, x, -10, 14, '#1d0c10', 0); bead(k, x + 4, -15, 4, '#ffffff', 0); }
    k.fill('M-12,-66 L12,-66 L0,-30Z', '#c8283a', 2); k.line('M-24,70 Q0,88 24,70', 7, '#c8283a');
  });

  // ---------- small helpers ----------
  const glow = (g, x, y, r, a = 1, col = '255,214,120') => { g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(x, y, 2, x, y, r); gr.addColorStop(0, `rgba(${col},${.7 * a})`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); };
  const camp = (g, t) => { stars(g, t, 30); moon(g, 860, 300, 60); for (let i = 0; i < 4; i++) tent(g, 110 + i * 290, GROUND - 160, 0, .62); };
  const pair = (g, t, o = {}) => {  // Krishna on the left, Barbarik on the right, by a camp fire
    person(g, 'krishna', { x: 250, s: 1.32, nod: breathe(t), aR: -.2, bR: -.4, ...o.k });
    person(g, 'barbarik', { x: 820, s: 1.36, f: -1, nod: breathe(t, 2), aR: -.2, bR: -.4, ...o.b });
    if (!o.noBow) bow(g, o.bx ?? 700, GROUND - 330, 0, .9);
  };
  const threeArrows = (g, x, y, t, a = 1) => { for (let i = 0; i < 3; i++) { arrowP(g, x, y - i * 34, -1.5 + .04 * sway(t, 2, i), .9); if (a) glow(g, x + 2, y - 120 - i * 34, 60 * a); } };
  const tree2 = (g, t) => tree(g, 540, GROUND, .01 * sway(t, .8), 1.15);
  const LEAVES = Array.from({ length: 34 }, (_, i) => { const a = rnd(i + 3) * TAU, r = Math.sqrt(rnd(i + 40)); return [540 + Math.cos(a) * 330 * r, 520 + Math.sin(a) * 220 * r, rnd(i + 80) * TAU]; });

  // ---------- scenes (line "s" keys in script.reel-barbarik.json) ----------
  const scenes = {
    ask: { m: 'anger', draw(g, { t }) {  // the shock: Krishna's hand out, Barbarik recoiling
      camp(g, t); pair(g, t, { k: { aR: -1.5 + .05 * sway(t, 2), bR: -.1, lean: .06 }, b: { lean: -.08, nod: -.1, aR: -.6, bR: -1.2 } });
    }, over(g, { t }) { flame(g, 540, GROUND - 8, 1.4, t); } },
    who: { m: 'night', draw(g, { t, d }) {  // closer on the warrior
      camp(g, t); const z = mix(1, 1.12, seg(t, 0, d));
      at(g, 540, GROUND, 0, z, 1, () => { g.translate(-540, -GROUND); person(g, 'barbarik', { x: 560, s: 1.7, f: -1, nod: breathe(t), aR: -.3, bR: -.5 }); bow(g, 380, GROUND - 420, 0, 1.15); });
    }, over(g, { t }) { flame(g, 900, GROUND - 8, 1.1, t); } },
    arrows: { m: 'night', draw(g, { t }) {
      camp(g, t); person(g, 'barbarik', { x: 600, s: 1.6, f: -1, nod: -.08 + breathe(t), aR: -2.3, bR: -.2 }); bow(g, 420, GROUND - 400, 0, 1.1);
    }, over(g, { t, d }) { const a = seg(t, .4, 1.2); glow(g, 560, 500, 160 * a, a); threeArrows(g, 560, 560, t, 0); } },
    power: { m: 'anger', draw(g, { t, d }) {  // one arrow across a whole army: they fall in a wave
      hills(g, 540, GROUND, 0, .9); const x0 = mix(-200, 1400, seg(t, .3, d * .8));
      for (let i = 0; i < 9; i++) { const x = 60 + i * 120, down = seg(x0, x - 40, x + 40); at(g, x, GROUND, 0, 1, 1, () => { g.rotate(down * 1.3); person(g, 'kaurava', { x: 0, y: 0, s: .62, f: -1, aR: -.2, bR: -.3 }); }); }
      arrowP(g, x0, GROUND - 160, 0, 1.2);
    }, over(g, { t, d }) { const x0 = mix(-200, 1400, seg(t, .3, d * .8)); glow(g, x0 + 60, GROUND - 160, 120); } },
    test: { m: 'day', draw(g, { t }) { tree2(g, t); for (const [x, y, r] of LEAVES) leaf(g, x, y, r, .9); person(g, 'krishna', { x: 830, s: 1.22, f: -1, nod: breathe(t), aR: -1.6, bR: -.3 }); person(g, 'barbarik', { x: 200, s: 1.26, nod: breathe(t, 2), aR: -1.5, bR: -.1 }); bow(g, 300, GROUND - 360, 0, .85); } },
    hide: { m: 'day', draw(g, { t, d }) {  // close on his foot as the leaf goes under it
      const k = seg(t, .4, 1.4); at(g, 540, 700, 0, 1.9, 1, () => { g.translate(-540, -700); tree2(g, t); person(g, 'krishna', { x: 560, s: 1.2, f: -1, nod: .1, aR: -.5, bR: -.9 }); leaf(g, mix(700, 600, k), mix(1100, GROUND - 10, k), mix(0, 1.5, k), 1.3); });
    } },
    shot: { m: 'day', draw(g, { t, d }) {  // the arrow spirals through the tree; every leaf it passes gets a hole
      tree2(g, t); const u = seg(t, 0, d * .95);
      for (let i = 0; i < LEAVES.length; i++) { const [x, y, r] = LEAVES[i]; (u > i / LEAVES.length ? leafHole : leaf)(g, x, y, r, .9); }
      const a = u * TAU * 2.2, rr = mix(330, 40, u); arrowP(g, 540 + Math.cos(a) * rr, 520 + Math.sin(a) * rr * .66, a + Math.PI / 2, .9);
      person(g, 'barbarik', { x: 160, s: 1.1, nod: breathe(t, 2), aR: -1.5, bR: -.05 }); person(g, 'krishna', { x: 900, s: 1.06, f: -1, nod: breathe(t) });
    } },
    hover: { m: 'day', draw(g, { t }) {  // it stops, circling his foot
      at(g, 540, 700, 0, 1.9, 1, () => { g.translate(-540, -700); tree2(g, t); person(g, 'krishna', { x: 560, s: 1.2, f: -1, nod: -.06 + breathe(t), aR: -.9, bR: -1.4 }); leaf(g, 600, GROUND - 10, 1.5, 1.3); const a = t * 4; arrowP(g, 600 + Math.cos(a) * 90, GROUND - 60 + Math.sin(a) * 24, a + Math.PI / 2, .8); });
    }, over(g, { t }) { glow(g, 540, 1130, 150, .7 + .3 * Math.sin(t * 6)); } },
    vow: { m: 'grave', draw(g, { t }) { camp(g, t); person(g, 'barbarik', { x: 560, s: 1.7, f: -1, nod: .06 + breathe(t), aR: -1.1, bR: -1.6 }); } },
    sides: { m: 'grave', draw(g, { t, d }) {  // two armies; he jumps from side to side, and both shrink to nothing
      const shrink = seg(t, d * .5, d * .95);
      for (let i = 0; i < 4; i++) { if (i / 4 < 1 - shrink) { person(g, 'pandava', { x: 60 + i * 80, s: .7, aR: -.3 }); person(g, 'kaurava', { x: 1020 - i * 80, s: .7, f: -1, aR: -.3 }); } }
      const side = Math.floor(t / .9) % 2, hop = Math.abs(Math.sin((t / .9) * Math.PI));
      person(g, 'barbarik', { x: side ? 380 : 700, y: GROUND - hop * 60, s: 1.16, f: side ? 1 : -1, nod: breathe(t), aR: -1.9, bR: -.2 });
    } },
    ask2: { m: 'anger', draw(g, { t }) { camp(g, t); pair(g, t, { k: { aR: -1.5, bR: -.1, lean: .06, nod: .06 }, b: { nod: -.04 } }); }, over(g, { t }) { flame(g, 540, GROUND - 8, 1.2, t); } },
    choice: { m: 'grave', draw(g, { t }) { camp(g, t); pair(g, t, { k: { aR: -1.5, bR: -.1 }, b: { nod: -.18 } }); } },
    give: { m: 'calm', draw(g, { t, d }) {  // he kneels, hands folded; a light rises round him
      camp(g, t); person(g, 'krishna', { x: 260, s: 1.3, nod: .14 + breathe(t), aR: -.5, bR: -.7 });
      person(g, 'barbarik', { x: 760, s: 1.34, f: -1, sit: 1, nod: .16 + breathe(t, 2), aR: -1.0, bR: -1.9, aL: -1.0, bL: -1.9 });
    }, over(g, { t, d }) { const a = seg(t, d * .2, d * .9); glow(g, 760, 900, mix(120, 900, a), .5 + .5 * a, '255,236,180'); } },
    hill: { m: 'dusk', draw(g, { t }) {  // the sheesh on a hill, the war far below
      hills(g, 540, GROUND, 0, 1); for (let i = 0; i < 10; i++) { person(g, i < 5 ? 'pandava' : 'kaurava', { x: 80 + i * 100, s: .32 + .02 * sway(t, 3, i), f: i < 5 ? 1 : -1, aR: -1 - .5 * Math.abs(sway(t, 4, i)) }); }
      sheesh(g, 540, 560, .02 * sway(t, .9), .8);
    }, over(g, { t }) { glow(g, 540, 560, 280, .8); } },
    khatu: { m: 'riches', draw(g, { t }) {  // Khatu Shyam today: the temple, the nishan flags, the crowd
      temple(g, 540, GROUND, 0, 1.05); sheesh(g, 540, GROUND - 150, 0, .32);
      for (let i = 0; i < 7; i++) nishan(g, 40 + i * 165, GROUND + 20, .1 * sway(t, 3, i), .9);
    }, over(g, { t }) { glow(g, 540, GROUND - 150, 220, .9); } },
    q: { m: 'riches', draw(g, { t }) { sheesh(g, 540, 700, .02 * sway(t, .9), 1.35); }, over(g, { t }) { glow(g, 540, 700, 360, .8 + .2 * Math.sin(t * 2)); } },
  };
  return { cast, scenes };
});
