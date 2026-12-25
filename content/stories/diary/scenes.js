/* The puppets and scenes of "The Diary", added to the shadow theatre in ../nachiketa/art.js.
   The clue is in the pictures: in every happy scene she looks at him, and he looks at the house, the shop, the car.
   The rope is saris from a window sill, for climbing down. Never draw it near a neck or a ceiling. */
window.Art.extend((kit) => {
  const { piece, at, person, torso, legPiece, lapPiece, armPiece, FACE, INK, GROUND, TAU, seg, mix, rnd, sway, breathe, tree, hills, horse, moon, stars } = kit;
  const SKIN = '#c8752f', RED = '#b3202c', GOLD = '#e9b23c';

  // ---------- heads ----------
  const smileLine = (k) => k.line('M40,-22 Q54,-16 66,-30', 4);
  const womanFace = (k) => { k.fill(FACE, SKIN); k.eye(32, -82, 1.05); k.line('M10,-76 L0,-70', 5); smileLine(k); k.c.fillStyle = RED; k.c.beginPath(); k.c.arc(50, -112, 6, 0, TAU); k.c.fill(); };
  const headGirl = piece([-150, -210, 270, 460], (k) => {
    k.fill('M-50,-60 C-92,-20 -96,60 -84,130 C-80,168 -92,190 -86,226 C-66,216 -60,190 -62,150 C-60,90 -46,40 -22,0Z', '#2a0f12', 4); // the braid
    for (let i = 0; i < 6; i++) k.slit(`M${-88 + i * 2},${40 + i * 27} Q-72,${54 + i * 27} -58,${36 + i * 27}`, 3.5);
    womanFace(k); k.fill('M58,-114 C36,-126 14,-116 -8,-104 C-20,-84 -26,-50 -44,-34 C-78,-46 -84,-112 -60,-142 C-34,-176 50,-172 58,-114Z', '#2a0f12', 4);
    k.slit('M-50,-84 Q-44,-138 14,-146', 3); k.slit('M-38,-66 Q-26,-122 26,-132', 3); k.fill('M-16,-42 a10,13 0 1 0 1,0Z', GOLD, 4); k.flower(-62, -86, 13);
    k.dots([[-22, 4], [24, 4]], 7, 3.6);
  });
  const headBride = piece([-170, -220, 300, 480], (k) => {
    womanFace(k); k.fill('M58,-114 C36,-126 14,-116 -4,-106 C-20,-90 -40,-120 -50,-140 C-20,-172 50,-168 58,-114Z', '#2a0f12', 4);
    k.fill('M44,-158 C0,-190 -70,-180 -92,-120 C-112,-50 -120,60 -132,196 C-100,224 -60,220 -30,206 C-46,120 -30,50 -26,2 C-34,-40 -30,-84 -8,-112 C8,-130 30,-140 50,-138Z', RED, 5); // the veil
    k.dots([[44, -148], [-20, -20], [-40, -130]], 14, 4.6); k.dots([[-24, 20], [-38, 196]], 11, 4.6); k.dots([[-124, 180], [-44, 194]], 7, 5); for (let i = 0; i < 4; i++) k.flower(-74 - i * 5, -70 + i * 66, 13);
    k.line('M44,-142 L52,-124', 5, GOLD); k.fill('M52,-128 a9,9 0 1 0 1,0Z', GOLD, 3);
    k.c.strokeStyle = GOLD; k.c.lineWidth = 5; k.c.beginPath(); k.c.arc(78, -40, 14, 0, TAU); k.c.stroke(); k.line('M66,-46 Q20,-50 -14,-66', 3, GOLD);
    k.dots([[-22, 4], [24, 4]], 7, 4);
  });
  const manFace = (k, skin) => { k.fill(FACE, skin); k.eye(32, -84, 1); k.line('M12,-112 L52,-104', 7); };
  const hair = 'M60,-116 C40,-132 12,-122 -10,-112 C-20,-96 -22,-70 -34,-52 C-62,-48 -80,-98 -62,-138 C-40,-182 40,-186 66,-146 C72,-134 68,-122 60,-116Z';
  const headBoyM = piece([-130, -230, 250, 260], (k) => {
    manFace(k, '#b96a2c'); k.fill(hair, '#1d0c10', 4); k.slit('M-46,-100 Q-36,-150 24,-160', 3); k.slit('M-30,-88 Q-16,-134 40,-144', 3);
    k.fill('M74,-52 C58,-62 40,-58 30,-46 C44,-44 60,-46 74,-46Z', '#1d0c10', 3); smileLine(k); k.dots([[-22, 4], [24, 4]], 5, 3.4);
  });
  const headGroom = piece([-160, -280, 300, 330], (k) => {
    manFace(k, '#b96a2c'); k.fill('M74,-52 C58,-62 40,-58 30,-46 C44,-44 60,-46 74,-46Z', '#1d0c10', 3); smileLine(k);
    k.fill('M66,-108 C30,-128 -20,-122 -62,-92 C-92,-120 -88,-186 -40,-208 C10,-230 74,-206 82,-158 C84,-134 78,-116 66,-108Z', '#c2371f', 5); // the wedding turban
    k.slit('M-70,-120 Q-10,-170 76,-150', 5); k.slit('M-66,-150 Q-10,-200 62,-186', 5); k.dots([[-58, -100], [64, -118], [0, -134]], 10, 4.4);
    k.fill('M50,-176 C40,-220 54,-250 74,-266 C80,-236 78,-206 66,-172Z', GOLD, 4); k.flower(58, -168, 11); k.fill('M-66,-100 C-104,-70 -112,-10 -104,36 C-84,34 -74,0 -52,-60Z', '#c2371f', 4);
    for (let i = 0; i < 4; i++) k.line(`M${20 + i * 15},-112 L${22 + i * 15},-92`, 4, GOLD);
  });
  const headDad = piece([-140, -230, 270, 260], (k) => {
    manFace(k, '#b5622c'); k.fill('M52,-138 C30,-140 -2,-128 -14,-110 C-22,-88 -24,-66 -36,-50 C-66,-50 -80,-100 -62,-136 C-44,-170 36,-176 52,-138Z', '#b9a08c', 4); k.slit('M-50,-92 Q-40,-138 20,-150', 3);
    k.fill('M78,-54 C58,-70 34,-64 20,-40 C36,-34 60,-38 78,-44Z', '#b9a08c', 4); k.line('M44,-24 L60,-24', 4);
    k.c.strokeStyle = INK; k.c.lineWidth = 5; k.c.beginPath(); k.c.arc(36, -84, 24, 0, TAU); k.c.moveTo(12, -84); k.c.lineTo(-20, -78); k.c.stroke(); k.dots([[-22, 4], [24, 4]], 5, 3.4);
  });

  // ---------- bodies ----------
  const skirt = (cloth, trim, skin) => piece([-150, -20, 300, 270], (k) => {
    k.fill('M-6,196 L-2,224 C6,238 62,240 66,230 C58,216 38,214 34,196Z', skin, 4); k.fill('M-52,-10 C-74,50 -118,130 -128,206 C-70,226 70,226 124,204 C112,130 70,50 50,-10Z', cloth);
    k.dots([[-120, 190], [116, 188], [0, 214]], 21, 5); k.dots([[-114, 160], [108, 158], [0, 184]], 17, 4); k.line('M-122,174 Q0,204 116,172', 6, trim);
    for (const x of [-3, -1, 1, 3]) k.slit(`M${x * 9},20 Q${x * 18},90 ${x * 25},146`, 3.6); for (let i = -2; i <= 2; i++) k.flower(i * 36, 112, 11);
  });
  const lap = (cloth, skin) => lapPiece(cloth, skin);
  const cast = {
    girl: Object.assign([headGirl, torso('#2f8a7c', GOLD, 4), skirt('#2f8a7c', GOLD, SKIN), lap('#2f8a7c', SKIN), armPiece(SKIN, GOLD)], { skirt: true }),
    bride: Object.assign([headBride, torso(RED, GOLD, 5), skirt(RED, GOLD, SKIN), lap(RED, SKIN), armPiece(SKIN, GOLD)], { skirt: true }),
    him: [headBoyM, torso('#4a5f96', '#33426e', 4), legPiece('#4b3a34', '#2a1a18', '#2a1a18'), lap('#4b3a34', '#2a1a18'), armPiece('#4a5f96')],
    groom: [headGroom, torso('#ecd9a4', RED, 5), legPiece('#ecd9a4', RED, '#8a2a1c'), lap('#ecd9a4', '#8a2a1c'), armPiece('#ecd9a4', GOLD)],
    dad: [headDad, torso('#eadfc6', '#cdb994', 4), legPiece('#eadfc6', '#b59a6a', '#6d3420'), lap('#eadfc6', '#6d3420'), armPiece('#eadfc6')],
  };

  // ---------- things ----------
  const house = piece([-330, -820, 660, 840], (k) => { // two floors, as he will write down
    k.fill('M-290,0 L-290,-690 L290,-690 L290,0Z', '#b4532f', 6); k.fill('M-320,-690 L-320,-734 L320,-734 L320,-690Z', '#7d2a2e', 6); k.dots([[-300, -712], [300, -712]], 22, 6);
    k.fill('M-312,-334 L-312,-374 L312,-374 L312,-334Z', '#7d2a2e', 6); k.dots([[-296, -354], [296, -354]], 22, 5);
    for (let i = 0; i < 14; i++) k.fill(`M${-296 + i * 44},-374 L${-296 + i * 44},-430 L${-282 + i * 44},-430 L${-282 + i * 44},-374Z`, '#8f3a26', 3); k.fill('M-310,-428 L-310,-446 L310,-446 L310,-428Z', '#7d2a2e', 4);
    for (const [x, y] of [[-190, -640], [0, -640], [190, -640], [-190, -280], [190, -280]]) { k.fill(`M${x - 62},${y + 178} L${x - 62},${y + 30} Q${x},${y - 34} ${x + 62},${y + 30} L${x + 62},${y + 178}Z`, '#7d2a2e', 5); for (const m of [-1, 1]) k.cut((c) => { c.fillRect(x + m * 27 - 21, y + 38, 42, y < -500 ? 124 : 128); }); }
    k.fill('M-66,0 L-66,-230 Q0,-300 66,-230 L66,0Z', '#40131f', 6); k.slit('M0,-250 L0,0', 5); k.flower(-33, -130, 18); k.flower(33, -130, 18);
  });
  const shop = piece([-330, -640, 660, 660], (k) => {
    k.fill('M-290,0 L-290,-560 L290,-560 L290,0Z', '#8f4a2a', 6); k.fill('M-300,-610 L-300,-500 L300,-500 L300,-610Z', '#7d1420', 6); k.dots([[-282, -596], [282, -596]], 26, 4);
    k.cut((c) => c.fillRect(-250, -396, 500, 250)); // the lit counter
    k.fill('M-250,-306 L250,-306 L250,-318 L-250,-318Z', '#5b2a16', 0);
    for (let r = 0; r < 2; r++) for (let i = 0; i < 8; i++) { const x = -222 + i * 63, y = r ? -146 : -318, c = ['#c2371f', '#2f8a7c', '#d99a22', '#4a5f96'][(i + r) % 4]; k.fill(`M${x - 20},${y} L${x - 22},${y - 46} Q${x},${y - 66} ${x + 22},${y - 46} L${x + 20},${y}Z`, c, 3); }
    k.fill('M-290,0 L-290,-146 L290,-146 L290,0Z', '#6d3420', 6); for (let i = -2; i <= 2; i++) k.flower(i * 106, -72, 24);
    for (let i = 0; i < 10; i++) k.fill(`M${-310 + i * 62},-500 L${-248 + i * 62},-500 L${-248 + i * 62},-430 Q${-279 + i * 62},-396 ${-310 + i * 62},-430Z`, i % 2 ? '#e9b23c' : '#b3202c', 4);
  });
  const car = piece([-260, -170, 520, 190], (k) => {
    k.fill('M-236,-40 C-244,-84 -200,-92 -150,-96 C-116,-140 -70,-154 0,-154 C70,-154 104,-130 134,-98 C196,-94 236,-84 236,-40Z', '#3f5f9a', 6);
    k.cut((c) => { c.fill(new Path2D('M-126,-98 C-100,-128 -70,-138 -16,-138 L-16,-98Z M4,-98 L4,-138 C60,-138 88,-124 108,-98Z')); }); k.line('M-224,-62 L224,-62', 4); k.dots([[-200, -50], [200, -50]], 18, 3);
    for (const x of [-138, 138]) { k.fill(`M${x - 40},-34 a40,40 0 1 0 80,0 a40,40 0 1 0 -80,0Z`, '#1d0c10', 4); for (let i = 0; i < 6; i++) k.dot(x + Math.cos(i * TAU / 6) * 20, -34 + Math.sin(i * TAU / 6) * 20, 6); }
  });
  const boat = piece([-150, -190, 300, 220], (k) => { k.fill('M-130,-40 C-90,16 90,16 130,-40Z', '#7d2a2e', 5); k.dots([[-96, -20], [96, -20]], 11, 5); k.line('M0,-40 L0,-180', 7); k.fill('M8,-176 C70,-140 86,-90 90,-54 L8,-54Z', '#ecd9a4', 4); k.dots([[24, -70], [74, -70]], 5, 4); });
  const wall = piece([-420, -1300, 840, 1320], (k) => { // the back of the house, her window high up
    k.fill('M-380,0 L-380,-1300 L420,-1300 L420,0Z', '#a4525a', 7); for (let r = 0; r < 13; r++) k.dots([[-350, -60 - r * 96], [390, -60 - r * 96]], 9, 3.4);
    k.fill('M-170,-700 L-170,-1010 Q0,-1160 170,-1010 L170,-700Z', '#40131f', 7); k.cut((c) => c.fill(new Path2D('M-134,-716 L-134,-1000 Q0,-1112 134,-1000 L134,-716Z')));
    k.fill('M-206,-672 L-206,-712 L206,-712 L206,-672Z', '#40131f', 6); k.dots([[-186, -692], [186, -692]], 14, 5);
    for (const m of [-1, 1]) { k.fill(`M${m * 170},-700 L${m * 250},-724 L${m * 250},-1000 L${m * 170},-1016Z`, '#7d2a2e', 5); k.flower(m * 210, -860, 22); }
  });
  const jhumar = (g, x0, y0, x1, y1, dip, n, t) => { // wedding lights and marigolds on a string
    for (let i = 0; i <= n; i++) { const u = i / n, x = mix(x0, x1, u), y = mix(y0, y1, u) + dip * 4 * u * (1 - u); g.fillStyle = i % 2 ? '#e08a1c' : '#b3202c'; g.globalAlpha *= .8 + .2 * sway(t, 5, i); g.beginPath(); g.arc(x, y, 13, 0, TAU); g.fill(); g.globalAlpha = 1; }
  };
  const SARI = ['#ffd23f', '#ff7a5c', '#6fe0c4', '#ffb0d0', '#fff0b8'];
  function rope(g, x, y0, y1, n, t) { // saris knotted end to end
    const h = (y1 - y0) / n;
    for (let i = 0; i < n; i++) { const a = y0 + i * h, s = 5 * sway(t, 1.4, i * .6) * (i / n), w = 24; g.fillStyle = SARI[i % 5]; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(x + s - 7, a); g.bezierCurveTo(x + s - w, a + h * .3, x + s - w, a + h * .7, x + s - 7, a + h); g.lineTo(x + s + 7, a + h); g.bezierCurveTo(x + s + w, a + h * .7, x + s + w, a + h * .3, x + s + 7, a); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.ellipse(x + s, a, 18, 12, 0, 0, TAU); g.fill(); g.stroke(); }
  }
  const book = piece([-430, -330, 860, 660], (k) => {
    k.fill('M-410,-290 L410,-290 L410,300 L-410,300Z', '#6b1f22', 7); k.fill('M-386,-300 Q-190,-326 0,-290 Q190,-326 386,-300 L386,276 Q190,250 0,286 Q-190,250 -386,276Z', '#f7e8c4', 5);
    k.line('M0,-288 L0,284', 5); for (const m of [-1, 1]) for (let r = 0; r < 7; r++) k.line(`M${m * 34},${-206 + r * 66} L${m * 356},${-212 + r * 66}`, 2, 'rgba(120,70,40,.45)');
  });
  const shut = piece([-60, -80, 120, 160], (k) => { k.fill('M-50,-70 L50,-70 L50,70 L-50,70Z', '#6b1f22', 5); k.line('M-34,-70 L-34,70', 5, GOLD); k.flower(10, 0, 17); });
  const ink = (g, s, x, y, size, k = 1, col = '#40131f', max = 700) => { // handwriting that appears from the left
    if (k <= 0) return; g.save(); g.font = `400 ${size}px "Yatra One"`; g.textAlign = 'left'; const w = Math.min(max, g.measureText(s).width); g.beginPath(); g.rect(x - 8, y - size * 1.2, (w + 16) * k, size * 1.8); g.clip(); g.fillStyle = col; g.fillText(s, x, y, max); g.restore();
  };
  const scrawl = (g, x, y, w, i) => { g.strokeStyle = 'rgba(64,19,31,.75)'; g.lineWidth = 6; g.beginPath(); for (let u = 0; u <= 1; u += .02) { const X = x + u * w, Y = y + Math.sin(u * 60 + i) * 9 + Math.sin(u * 23 + i * 3) * 7; if (u) g.lineTo(X, Y); else g.moveTo(X, Y); } g.stroke(); };
  function note(g, s, k) { // a slip from the diary, laid over the memory
    if (k <= 0) return; g.save(); g.globalAlpha = k; g.translate(540, 370 + (1 - k) * -60); g.rotate(-.035); g.fillStyle = '#f7e8c4'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.rect(-390, -88, 780, 176); g.fill(); g.stroke(); g.font = '400 78px "Yatra One"'; g.textAlign = 'center'; g.fillStyle = '#8c1420'; g.fillText(s, 0, 28, 720); g.restore();
  }
  function lake(g, t) {
    hills(g, 540, 900, 0, .95); g.fillStyle = '#5f93a0'; g.fillRect(-300, 890, 1700, 240); g.strokeStyle = 'rgba(255,240,200,.55)'; g.lineWidth = 5;
    for (let i = 0; i < 16; i++) { const x = rnd(i) * 1100, y = 915 + rnd(i + 30) * 190, w = 60 + rnd(i + 60) * 80; g.beginPath(); g.moveTo(x + 14 * sway(t, 1.2, i), y); g.lineTo(x + w + 14 * sway(t, 1.2, i), y); g.stroke(); }
  }

  // ---------- scenes ----------
  const two = (g, t, x, o = {}) => { person(g, 'girl', { x, s: 1.22, nod: -.1 + breathe(t), aR: -.35, bR: -.5, ...o.g }); person(g, 'him', { x: x + 262, s: 1.3, nod: -.06 + breathe(t, 2), aR: -.2, bR: -.35, ...o.h }); };
  const houseScene = (g, { t, d }) => { const k = seg(t, 0, 1.6); house(g, 815, GROUND, 0, 1.12); two(g, t, mix(-120, 150, k), { g: { walk: k < 1 ? t * 6 : null }, h: { walk: k < 1 ? t * 6 : null, nod: mix(0, -.32, seg(t, 1.5, 2.3)), aR: mix(-.2, -2.0, seg(t, d * .55, d * .7)), bR: -.15 } }); };
  const shopScene = (g, { t, d }) => { shop(g, 790, GROUND, 0, 1.12); person(g, 'dad', { x: 800, y: GROUND - 150, s: .82, f: -1, nod: breathe(t, 4) }); two(g, t, 150, { h: { nod: mix(-.02, -.16, seg(t, d * .4, d * .6)), aR: -.6, bR: -1.2 } }); };
  const lakeScene = (g, { t, d }) => { // a car goes by across the water; his head goes with it
    lake(g, t); boat(g, 240 + 20 * t, 1010, .03 * sway(t, 1.3), .8); const u = (t + 1.5) % 7 / 7, x = mix(-250, 1350, u); car(g, x, 890, .008 * sway(t, 20), .62);
    person(g, 'girl', { x: 250, s: 1.36, sit: 1, nod: -.06 + breathe(t), aR: -.5, bR: -.7 }); person(g, 'him', { x: 800, s: 1.42, sit: 1, f: x < 800 ? -1 : 1, nod: -.16 + breathe(t, 2), aR: -.5, bR: -.6 }); void d;
  };
  const close = (g, t, z = 1) => { g.save(); g.translate(540, 700); g.scale(z, z); g.rotate(.012 * sway(t, .9)); g.translate(-540, -700); book(g, 540, 720, 0, 1.16); };
  const scenes = {
    window: { m: 'night', draw(g, { t, d }) {
      stars(g, t); moon(g, 150, 330, 58); wall(g, 760, GROUND + 60, 0, .96);
      const y = mix(1010, 1090, seg(t, .6, d)), b = .03 * sway(t, 1.6); person(g, 'bride', { x: 640, y, s: 1.08, lean: b, nod: .16 + b, aR: -2.85, bR: -.2, aL: -2.55, bL: -.45, walk: t * 2.2 }); rope(g, 726, 660, 1215, 7, t);
      horse(g, 170, GROUND - 6, .016 * sway(t, 3), .74); person(g, 'groom', { x: 164, y: GROUND - 118, s: .66, sit: 1, nod: breathe(t), aR: -.6, bR: -.5 }); jhumar(g, -20, 860, 330, 830, 60, 14, t);
    } },
    happy: { m: 'calm', draw(g, { t }) {
      tree(g, 560, GROUND, breathe(t) * .4, 1.12); person(g, 'girl', { x: 260, s: 1.42, nod: -.08 + breathe(t), aR: mix(-.3, -1.15, seg(t, .6, 1.6)), bR: -.4 }); person(g, 'him', { x: 820, s: 1.5, f: -1, nod: .02 + breathe(t, 2), aR: mix(-.3, -1.15, seg(t, .6, 1.6)), bR: -.4 });
      for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#d14a5c' : '#e08a1c'; g.beginPath(); g.ellipse(rnd(i) * 1080 + 40 * sway(t, 1, i), (t * 110 + rnd(i + 20) * 1200) % 1240, 13, 8, t + i, 0, TAU); g.fill(); }
    } },
    house: { m: 'day', draw: houseScene }, shop: { m: 'day', draw: shopScene }, lake: { m: 'dusk', draw: lakeScene },
    rhouse: { m: 'grave', draw: houseScene, over(g, c) { note(g, 'घर, दो मंज़िल का', seg(c.t, c.d * .5, c.d * .62)); } },
    rshop: { m: 'grave', draw: shopScene, over(g, c) { note(g, 'दुकान, बड़े बाज़ार में', seg(c.t, c.d * .5, c.d * .62)); } },
    rlake: { m: 'grave', draw: lakeScene, over(g, c) { note(g, 'गाड़ी, पिता से लेनी है', seg(c.t, c.d * .36, c.d * .48)); } },
    diary: { m: 'court', draw(g, { t, d, n }) {
      jhumar(g, -20, 210, 1100, 210, 130, 30, t); const k = seg(t, .3, d * .5);
      person(g, 'bride', { x: 330, s: 1.9, y: GROUND + 150, nod: mix(0, .2, k) + breathe(t), aR: mix(-.4, -1.0, k), bR: -.75, aL: -.3, bL: -.8 }); at(g, 690, 850, .1 + .02 * sway(t, 1), .56, 1, () => { book(g); for (let i = 0; i < 6; i++) { scrawl(g, -350, -216 + i * 66, 250, i); scrawl(g, 50, -216 + i * 66, 230 + 40 * rnd(i), i + 9); } }); void n;
    } },
    tie: { m: 'night', draw(g, { t, d }) {
      stars(g, t, 20); at(g, 800, GROUND + 130, 0, 1.2, 1, () => wall(g)); const n = 1 + Math.floor(seg(t, .3, d * .85) * 5);
      person(g, 'bride', { x: 250, s: 1.62, y: GROUND + 60, nod: .16 + breathe(t), aR: -1.2 + .18 * sway(t, 7), bR: -.5, aL: -1.1 - .18 * sway(t, 7), bL: -.6 }); rope(g, 690, 742, 742 + n * 82, n, t);
    } },
    father: { m: 'night', draw(g, { t }) {
      stars(g, t); wall(g, 900, GROUND + 60, 0, .96); rope(g, 860, 660, 1215, 7, t); const k = seg(t, 0, 1.2);
      person(g, 'bride', { x: 830, y: mix(1090, GROUND, k), s: 1.26, f: -1, nod: -.12 + breathe(t), lean: -.1 * seg(t, 1.4, 1.9), aR: -.6, bR: -1.4 }); person(g, 'dad', { x: 230, s: 1.42, nod: breathe(t, 3), aR: .1, bR: -.2 });
    } },
    payal: { m: 'deep', draw(g, { t, d }) { // he kneels and holds out his hand for the anklets
      stars(g, t); wall(g, 940, GROUND + 60, 0, .96); const k = seg(t, .2, 1.6), h = seg(t, d * .4, d * .6);
      person(g, 'bride', { x: 790, s: 1.46, f: -1, nod: mix(-.1, .26, k) + breathe(t), aR: mix(-.6, -.35, h), bR: mix(-1.4, -.5, h) });
      person(g, 'dad', { x: 270, y: GROUND + 24, s: 1.42, sit: 1, nod: mix(0, -.2, k) + breathe(t, 3), lean: .16 * k, aR: mix(-.3, -1.2, k), bR: -.25 });
      for (let i = 0; i < 9; i++) { g.fillStyle = '#d99a22'; g.beginPath(); g.arc(716 + i * 11, 1224 + 9 * Math.sin(i / 8 * Math.PI) + 3 * sway(t, 9, i), 7, 0, TAU); g.fill(); }
    } },
    last: { m: 'grave', draw(g, { t, d }) { close(g, t, mix(1, 1.1, seg(t, 0, d))); for (let i = 0; i < 6; i++) scrawl(g, 140, 500 + i * 76, 330 - 60 * rnd(i), i); ink(g, 'लड़की,', 590, 690, 130, 1, '#8c1420', 330); ink(g, 'ठीक है।', 590, 840, 130, 1, '#8c1420', 340); g.restore(); } },
    truth: { m: 'anger', draw(g, { t, d }) {
      close(g, t, mix(1, 1.06, seg(t, 0, d))); const L = [['घर', 0], ['दुकान', .5], ['गाड़ी', 1]]; L.forEach(([s, a], i) => ink(g, `${i + 1}. ${s}`, 150, 540 + i * 160, 104, seg(t, a, a + .5), '#40131f', 340)); ink(g, '4. लड़की', 580, 660, 104, seg(t, 1.6, 2.2), '#8c1420', 360); ink(g, 'ठीक है', 640, 800, 92, seg(t, 2.2, 2.8), '#8c1420', 300); g.restore();
    } },
    read: { m: 'deep', draw(g, { t, d }) { // the night before: he comes in, and leaves it where she will find it
      stars(g, t, 24); const k = seg(t, 0, d * .45), a = seg(t, d * .45, d * .62), b = seg(t, d * .68, d * 1.05);
      g.fillStyle = '#5b1d28'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.rect(640, 1010, 360, 40); g.fill(); g.stroke(); for (const x of [664, 940]) { g.beginPath(); g.rect(x, 1050, 34, 220); g.fill(); g.stroke(); }
      const x = mix(-60, 390, k) - 110 * b; person(g, 'dad', { x, s: 1.5, nod: .14 + breathe(t), walk: k < 1 ? t * 5 : null, aR: mix(-.7, -1.35, a) + 1.1 * b, bR: mix(-1.1, -.2, a) });
      const c = mix(0, 1, a); shut(g, mix(x + 210, 820, c), mix(1010, 936, c), mix(.2, 0, c), .95);
    } },
    empty: { m: 'court', draw(g, { t, d }) {
      at(g, 760, GROUND + 130, 0, 1.2, 1, () => wall(g)); jhumar(g, -20, 210, 1100, 210, 130, 30, t); rope(g, 760, 536, 620, 1, t); const k = seg(t, 0, 1.3);
      person(g, 'groom', { x: mix(-160, 236, k), s: 1.5, walk: k < 1 ? t * 6 : null, nod: mix(0, .12, seg(t, d * .5, d * .7)) + breathe(t), aR: mix(-.2, -1.2, seg(t, d * .55, d * .75)), bR: -.3 });
      g.fillStyle = '#5b1d28'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.rect(660, 1040, 360, 40); g.fill(); g.stroke(); for (const x of [684, 960]) { g.beginPath(); g.rect(x, 1080, 34, 200); g.fill(); g.stroke(); } shut(g, 830, 966, 0, .95);
    } },
    line: { m: 'calm', draw(g, { t, d }) { close(g, t, mix(1, 1.08, seg(t, 0, d))); ink(g, 'लड़की,', 150, 620, 96, 1, '#a08468', 300); ink(g, 'ठीक है।', 150, 740, 96, 1, '#a08468', 320); ink(g, 'दूल्हा,', 590, 640, 116, seg(t, 1.6, 2.2), '#8c1420', 330); ink(g, 'ठीक नहीं', 590, 780, 108, seg(t, 2.2, 2.9), '#8c1420', 340); ink(g, 'है।', 590, 910, 108, seg(t, 2.8, 3.1), '#8c1420', 330); g.restore(); } },
  };
  return { cast, scenes };
});
