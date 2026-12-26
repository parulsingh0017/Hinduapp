/* The puppets and scenes of "The Diary", added to the shadow theatre in ../nachiketa/art.js.
   The clue is in the pictures: in every happy scene she looks at him, and he looks at the house, the shop, the car.
   The rope is saris from a window sill, for climbing down. Never draw it near a neck or a ceiling. */
window.Art.extend((kit) => {
  const { piece, at, person, torso, legPiece, lapPiece, armPiece, FACE, INK, GROUND, TAU, seg, mix, rnd, sway, breathe, tree, hills, moon, stars } = kit;
  const SKIN = '#c8752f', RED = '#b3202c', GOLD = '#e9b23c';

  // ---------- heads ----------
  const smileLine = (k) => k.line('M40,-22 Q54,-16 66,-30', 4);
  // jewellery is solid gold on the leather, not punched, so it reads as jewellery
  const bead = (k, x, y, r, col = GOLD, w = 2.5) => { const c = k.c; c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = w; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); if (w) c.stroke(); };
  const beads = (k, [a, b, m], n, r, col, w) => { for (let i = 0; i < n; i++) { const u = i / (n - 1), v = 1 - u; bead(k, m ? v * v * a[0] + 2 * u * v * m[0] + u * u * b[0] : mix(a[0], b[0], u), m ? v * v * a[1] + 2 * u * v * m[1] + u * u * b[1] : mix(a[1], b[1], u), r, col, w); } };
  const lips = (k) => k.fill('M70,-48 L79,-44 L70,-39 L75,-32 L62,-29 C54,-34 54,-42 70,-48Z', '#b3142a', 2);
  const kajal = (k) => { k.eye(30, -82, 1.12); k.line('M4,-78 Q30,-102 56,-82', 5); k.line('M4,-78 L-8,-84', 5); };
  const jhumka = (k, x, y) => { bead(k, x, y, 8); k.fill(`M${x - 15},${y + 26} C${x - 14},${y + 6} ${x + 14},${y + 6} ${x + 15},${y + 26}Z`, GOLD, 3); for (const d of [-10, 0, 10]) bead(k, x + d, y + 32, 4, '#fff0c8', 2); };
  const headGirl = piece([-190, -210, 310, 470], (k) => { // open hair, small earrings, a little blush
    k.fill('M10,-170 C-80,-196 -118,-120 -112,-50 C-108,10 -150,50 -138,120 C-150,160 -128,200 -96,214 C-60,226 -30,200 -34,160 C-20,110 -40,50 -24,-10Z', '#2a1210', 4); for (const d of ['M-92,-40 Q-96,40 -114,90 Q-120,140 -96,190', 'M-66,-30 Q-64,40 -82,96 Q-90,140 -70,190', 'M-44,-10 Q-40,60 -54,110 Q-60,150 -48,180']) k.slit(d, 3);
    k.fill(FACE, SKIN); kajal(k); lips(k); k.c.fillStyle = 'rgba(214,60,70,.32)'; k.c.beginPath(); k.c.ellipse(30, -50, 17, 11, 0, 0, TAU); k.c.fill();
    k.fill('M59,-112 C52,-132 30,-140 6,-134 C-14,-116 -18,-86 -30,-56 C-40,-30 -66,-30 -78,-52 C-92,-116 -60,-172 6,-174 C46,-174 66,-146 59,-112Z', '#2a1210', 4); k.slit('M-56,-70 Q-46,-134 10,-158', 3); k.slit('M-38,-64 Q-24,-120 26,-154', 3); bead(k, -14, -40, 7); bead(k, -14, -26, 4);
  });
  /** A dulhan: hair parted and shown in front, the dupatta pinned back over a bun, matha patti, tikka, nath with its chain, jhumka, choker.
      No sindoor and no mangalsutra: she is not married yet. */
  const headBride = piece([-190, -230, 320, 520], (k) => {
    k.fill('M10,-178 C-60,-206 -128,-166 -134,-96 C-150,0 -150,120 -164,236 C-120,262 -70,256 -38,238 C-60,150 -52,60 -40,-10Z', '#a3121f', 5); // dupatta, the far side
    k.line('M-160,222 Q-100,250 -42,226', 9, GOLD); k.dots([[-150, 196], [-52, 202]], 8, 4.6); for (let i = 0; i < 5; i++) k.flower(-98 - i * 4, -60 + i * 56, 12);
    k.fill(FACE, SKIN); kajal(k); lips(k);
    k.fill('M59,-116 C44,-124 28,-126 12,-120 C-6,-108 -16,-84 -26,-58 C-34,-44 -50,-46 -58,-60 C-74,-112 -46,-168 12,-168 C44,-166 62,-142 59,-116Z', '#1d0c10', 4); // her hair
    k.slit('M-40,-80 Q-28,-128 20,-150', 3); k.slit('M-22,-76 Q-10,-112 34,-134', 3);
    for (let i = 0; i < 5; i++) bead(k, -34 - i * 7, -128 + i * 17, 9, '#fff3d6', 2); // gajra
    k.fill('M22,-172 C-20,-206 -96,-184 -116,-110 C-128,-60 -112,-10 -86,20 C-84,-40 -72,-110 -26,-146 C-10,-158 6,-166 22,-172Z', RED, 5); // dupatta, over the bun
    k.line('M20,-170 C-22,-160 -58,-124 -70,-66 C-76,-34 -80,-8 -84,18', 9, GOLD); beads(k, [[12, -164], [-80, -6], [-62, -130]], 12, 4, '#fff0c8', 2);
    beads(k, [[24, -164], [56, -120], [48, -148]], 6, 5); beads(k, [[52, -122], [-24, -70], [2, -124]], 11, 4); bead(k, 58, -108, 10); bead(k, 58, -108, 4.5, '#1f7a4d', 0); bead(k, 60, -94, 4, '#fff0c8', 2); // matha patti and tikka
    k.c.strokeStyle = GOLD; k.c.lineWidth = 5.5; k.c.beginPath(); k.c.arc(76, -36, 17, 0, TAU); k.c.stroke(); bead(k, 76, -19, 4.5, RED, 2); bead(k, 66, -22, 4, '#fff0c8', 2); // nath
    k.line('M62,-42 Q26,-40 -14,-62', 3.4, GOLD); jhumka(k, -14, -52);
    k.fill('M-32,-10 C-6,4 20,2 34,-8 L36,18 C14,30 -12,28 -34,16Z', GOLD, 4); beads(k, [[-28, 4], [30, 6], [4, 16]], 7, 5, '#b3142a', 2); beads(k, [[-32, 22], [34, 24], [2, 36]], 9, 4, '#fff0c8', 2);
  });
  const manFace = (k, skin) => { k.fill(FACE, skin); k.eye(32, -84, 1); k.line('M12,-112 L52,-104', 7); };
  const stubble = (k) => { k.fill('M73,-50 C62,-58 46,-56 36,-48 C46,-46 60,-46 73,-46Z', '#3a1c14', 0); k.fill('M-26,-60 C-22,-24 -4,2 26,-4 C48,-6 62,-14 63,-26 C50,-14 34,-12 18,-20 C2,-28 -8,-44 -12,-66Z', 'rgba(44,18,14,.72)', 0); };
  const headBoyM = piece([-130, -240, 260, 270], (k) => { // a fade, a quiff and a trimmed beard
    manFace(k, '#b96a2c'); stubble(k); k.fill('M-22,-62 C-58,-60 -72,-96 -60,-132 C-40,-148 -10,-140 -8,-112Z', 'rgba(44,18,14,.8)', 3);
    k.fill('M62,-112 C40,-122 10,-112 -14,-112 C-34,-112 -52,-120 -62,-134 C-54,-178 -6,-190 28,-188 C52,-206 84,-196 92,-168 C96,-144 80,-122 62,-112Z', '#1d0c10', 4); k.slit('M-44,-134 Q0,-170 60,-172', 3); k.slit('M-20,-124 Q20,-150 78,-154', 3); k.line('M42,-22 Q56,-15 68,-28', 4);
  });
  /** The dulha: pink safa with its tail, a kalgi, and a sehra of flowers falling over his face. */
  const safa = (k, a, b) => {
    k.fill('M70,-108 C34,-130 -22,-124 -62,-92 C-100,-118 -100,-194 -44,-218 C14,-242 84,-212 88,-160 C90,-134 82,-116 70,-108Z', a, 5);
    for (const [d, w] of [['M-76,-116 Q-10,-178 84,-146', 9], ['M-82,-150 Q-14,-212 76,-184', 9], ['M-60,-196 Q0,-226 50,-212', 7]]) k.line(d, w, b); k.slit('M-70,-100 Q-4,-150 80,-128', 3); k.slit('M-82,-134 Q-14,-196 82,-166', 3);
    k.fill('M-64,-104 C-112,-76 -128,20 -120,110 C-100,120 -84,112 -78,100 C-82,30 -70,-20 -46,-62Z', a, 4); k.line('M-118,94 L-80,88', 7, b);
  };
  const headGroom = piece([-170, -330, 330, 460], (k) => {
    manFace(k, '#b96a2c'); stubble(k); smileLine(k); safa(k, '#c22a50', GOLD);
    k.fill('M54,-186 C40,-236 56,-290 92,-316 C100,-270 96,-220 72,-178Z', '#fff3d6', 4); k.slit('M66,-196 Q68,-250 88,-292', 3); k.flower(60, -172, 14); bead(k, 60, -172, 9); bead(k, 60, -172, 4, '#1f7a4d', 0);
    k.line('M-6,-112 Q40,-134 82,-116', 9, GOLD); for (let i = 0; i < 6; i++) { const x = 6 + i * 16; beads(k, [[x, -108 - i % 2 * 4], [x + 3, -4 + 14 * Math.sin(i * .6)]], 9, 5.6, ['#fff3d6', '#f08a24', '#fff3d6'][i % 3], 1.8); bead(k, x + 3, 10 + 14 * Math.sin(i * .6), 7, '#b3142a', 2); }
    for (const [i, r] of [[0, 1], [1, 1]]) beads(k, [[-34 + i * 6, -4 + i * 8], [40, -2 + i * 10], [4, 20 + i * 12]], 9, 6 * r, i ? '#b3142a' : '#fff0c8', 2);
  });
  const headDad = piece([-140, -230, 270, 260], (k) => {
    manFace(k, '#b5622c'); k.fill('M52,-138 C30,-140 -2,-128 -14,-110 C-22,-88 -24,-66 -36,-50 C-66,-50 -80,-100 -62,-136 C-44,-170 36,-176 52,-138Z', '#b9a08c', 4); k.slit('M-50,-92 Q-40,-138 20,-150', 3);
    k.fill('M78,-54 C58,-70 34,-64 20,-40 C36,-34 60,-38 78,-44Z', '#b9a08c', 4); k.line('M44,-24 L60,-24', 4);
    k.c.strokeStyle = INK; k.c.lineWidth = 5; k.c.beginPath(); k.c.arc(36, -84, 24, 0, TAU); k.c.moveTo(12, -84); k.c.lineTo(-20, -78); k.c.stroke(); k.dots([[-22, 4], [24, 4]], 5, 3.4);
  });

  const headDadW = piece([-150, -260, 290, 400], (k) => {
    manFace(k, '#b5622c'); k.fill('M78,-54 C58,-70 34,-64 20,-40 C36,-34 60,-38 78,-44Z', '#b9a08c', 4); k.line('M44,-24 L60,-24', 4); safa(k, '#d96a2b', '#ffe0a0');
    k.c.strokeStyle = INK; k.c.lineWidth = 5; k.c.beginPath(); k.c.arc(36, -84, 24, 0, TAU); k.c.moveTo(12, -84); k.c.lineTo(-20, -78); k.c.stroke(); k.dots([[-22, 4], [24, 4]], 5, 3.4);
  });
  const headUncle = (a, b) => piece([-150, -260, 290, 400], (k) => { manFace(k, '#a85a28'); k.fill('M76,-54 C56,-66 38,-60 28,-44 C44,-42 60,-44 76,-46Z', '#1d0c10', 3); k.fill('M44,-30 Q58,-10 68,-32Z', '#fff3d6', 3); safa(k, a, b); });
  const headAunty = piece([-150, -210, 270, 260], (k) => {
    k.fill('M-50,-120 C-104,-126 -118,-60 -84,-40 C-60,-36 -44,-60 -40,-90Z', '#2a0f12', 4); k.fill(FACE, '#bd6c2e'); kajal(k); lips(k);
    k.fill('M59,-114 C40,-126 14,-118 -8,-104 C-20,-84 -26,-50 -44,-34 C-78,-46 -84,-112 -60,-142 C-34,-176 50,-172 59,-114Z', '#2a0f12', 4); for (let i = 0; i < 6; i++) bead(k, -96 + i * 9, -110 + Math.abs(i - 2) * 6, 8, '#fff3d6', 2); jhumka(k, -14, -52); bead(k, 52, -108, 6, RED, 0); beads(k, [[-26, 2], [30, 4], [4, 14]], 8, 5);
  });
  const headBand = piece([-130, -270, 260, 300], (k) => { // the brass band's cap and plume
    manFace(k, '#a85a28'); k.fill('M-34,-60 C-62,-62 -70,-96 -60,-120 L-20,-116Z', '#1d0c10', 3); k.fill('M-68,-112 L-72,-176 C-40,-196 40,-196 66,-176 L64,-112Z', '#b3142a', 5); k.fill('M20,-116 L64,-116 C92,-110 104,-100 104,-92 C76,-100 48,-102 20,-104Z', '#1d0c10', 4);
    k.line('M-68,-126 L64,-126', 8, GOLD); bead(k, 28, -152, 12); k.fill('M26,-172 C10,-210 20,-250 40,-262 C54,-236 50,-200 38,-172Z', '#fff3d6', 4); k.dots([[-22, 4], [24, 4]], 5, 3.4);
  });

  // ---------- bodies ----------
  const TRUNK = 'M-30,-6 C-74,2 -92,20 -86,52 C-74,92 -62,130 -66,200 L62,200 C58,140 76,92 82,52 C86,20 62,0 28,-6Z';
  const COAT = 'M-30,-6 C-74,2 -92,20 -86,52 C-74,92 -66,130 -70,200 L-84,318 L80,318 L66,200 C60,140 76,92 82,52 C86,20 62,0 28,-6Z';
  const brideTorso = piece([-120, -20, 240, 250], (k) => { // choli, the dupatta pleated across it, a long haar and a gold belt
    k.fill(TRUNK, '#a3121f'); beads(k, [[-70, 36], [72, 36], [0, 60]], 13, 4);
    k.fill('M-82,14 C-50,0 -40,0 -26,2 C10,60 46,120 64,176 L62,200 L10,200 C-16,130 -50,80 -88,56Z', RED, 4); k.line('M-28,4 C8,62 44,120 62,176', 8, GOLD); k.line('M-86,54 C-48,82 -16,132 8,198', 8, GOLD); for (const d of [0, 1, 2]) k.slit(`M${-68 + d * 13},${40 - d * 11} Q${-10 + d * 12},${90 - d * 6} ${22 + d * 12},194`, 3);
    beads(k, [[-30, 6], [34, 6], [4, 176]], 19, 5.5); k.fill('M-14,84 L22,84 L18,112 L4,124 L-10,112Z', GOLD, 3); bead(k, 4, 100, 7, '#1f7a4d', 2);
    k.fill('M-68,184 L64,184 L64,206 L-68,206Z', GOLD, 4); beads(k, [[-56, 195], [54, 195]], 9, 5, '#b3142a', 2);
  });
  const sherwani = piece([-120, -20, 240, 350], (k) => {
    k.fill(COAT, '#f0dcae'); k.line('M22,-2 C34,90 30,200 34,314', 6, GOLD); beads(k, [[24, 24], [31, 190]], 8, 5.5, '#b3142a', 2); for (let r = 0; r < 5; r++) for (let i = 0; i < 3; i++) k.flower(-50 + i * 26 + (r % 2) * 8, 40 + r * 56, 7);
    k.line('M-82,300 L78,300', 9, GOLD); k.fill('M-84,20 C-60,2 -46,0 -30,4 C-42,110 -44,210 -50,300 L-90,300 C-84,200 -76,110 -84,20Z', '#b3142a', 4); k.line('M-88,286 L-50,286', 7, GOLD); beads(k, [[-30, 0], [44, 0], [10, 124]], 17, 7, '#f08a24', 2);
  });
  const kurta = (col, vest, trim) => piece([-120, -20, 240, 350], (k) => { k.fill(COAT, col); k.line('M-82,304 L78,304', 5, trim); if (vest) { k.fill(TRUNK, vest, 5); k.line('M24,-4 C34,60 30,130 32,198', 5); for (let i = 0; i < 5; i++) bead(k, 30, 34 + i * 34, 4.5); k.fill('M44,56 L68,54 L66,72 L44,74Z', '#fff3d6', 3); } else { k.line('M24,0 L30,110', 5, trim); beads(k, [[26, 20], [30, 100]], 4, 4.5, trim, 2); } k.fill('M-30,-10 L30,-10 L34,10 L-34,10Z', vest || col, 4); });
  const longSleeve = (skin, cloth, trim) => [ // the cloth ends at the wrist; the hand is a hand
    armPiece(cloth)[0],
    piece([-34, -26, 90, 170], (k) => { k.fill('M-10,84 C-16,112 -8,134 2,142 L10,120 L20,138 L22,114 L34,122 C32,104 22,92 14,84Z', skin); k.fill('M-15,-8 C-20,30 -15,66 -13,92 L17,90 C18,60 20,20 15,-8 C8,-18 -8,-18 -15,-8Z', cloth); if (trim) k.line('M-13,84 L17,82', 7, trim); }),
  ];
  const jacket = (tee, denim, stitch) => piece([-120, -20, 240, 250], (k) => { // an open denim jacket over a plain tee
    k.fill(TRUNK, tee); k.fill('M-30,-6 C-74,2 -92,20 -86,52 C-74,92 -64,130 -68,206 L20,206 C8,140 16,70 26,16 L10,-6Z', denim, 5); k.fill('M60,2 C78,12 88,26 82,52 C76,92 60,140 64,204 L46,204 C46,130 56,60 60,2Z', denim, 4);
    k.fill('M-30,-10 L16,-8 L30,30 L2,18Z', stitch, 4); k.line('M-62,82 L2,84', 3, stitch); k.fill('M-48,62 L-8,62 L-10,100 L-28,108 L-46,100Z', denim, 3); bead(k, -28, 74, 4); k.line('M-66,190 L18,192', 4, stitch); for (let i = 0; i < 4; i++) bead(k, 14 - i, 48 + i * 40, 4);
  });
  const jeans = (col, shoe) => piece([-90, -20, 200, 280], (k) => { k.fill('M-32,200 C-36,226 -30,240 -20,240 L58,240 C66,226 44,214 26,206 L22,192Z', shoe, 4); k.line('M-28,234 L60,234', 6, '#fff8ea'); k.line('M6,212 L22,218', 3, '#fff8ea'); k.fill('M-50,-10 C-56,60 -48,130 -40,204 L26,204 C36,130 52,60 48,-10Z', col); k.line('M12,-4 C16,70 6,140 4,198', 3, 'rgba(255,220,150,.7)'); k.line('M-40,192 L26,192', 5, 'rgba(255,240,210,.5)'); });
  const lapJeans = (col, shoe) => piece([-180, -40, 360, 160], (k) => { k.fill('M-60,-22 C-110,-10 -164,40 -160,76 C-150,104 120,108 158,84 C168,50 110,-10 62,-22Z', col); k.fill('M60,78 C90,58 140,60 164,80 C150,102 90,106 60,96Z', shoe, 4); k.line('M-120,70 Q-30,30 60,82', 3, 'rgba(255,220,150,.7)'); k.line('M-40,-8 Q60,20 120,62', 3, 'rgba(255,220,150,.7)'); });
  const bandCoat = piece([-120, -20, 240, 250], (k) => { k.fill(TRUNK, '#b3142a'); for (let i = 0; i < 5; i++) k.line(`M-20,${34 + i * 32} L58,${28 + i * 32}`, 7, GOLD); beads(k, [[24, 24], [30, 176]], 6, 5); k.fill('M-92,8 L-40,-6 L-34,16 L-86,36Z', GOLD, 4); k.line('M-70,196 L64,196', 10, '#fff3d6'); });
  const lehenga = (cloth, trim, skin, w = 1) => piece([-230, -20, 460, 280], (k) => { // panels, buttis and a heavy zari border; alta and payal at the feet
    for (const x of [-26, 26]) { k.fill(`M${x - 16},200 L${x - 14},226 C${x},238 ${x + 40},238 ${x + 44},228 C${x + 34},218 ${x + 22},214 ${x + 16},200Z`, skin, 4); k.line(`M${x + 14},232 L${x + 40},231`, 5, '#b3142a'); beads(k, [[x - 14, 218], [x + 20, 217], [x + 2, 226]], 5, 4, GOLD, 2); }
    k.fill(`M-60,-12 C${-100 * w},60 ${-176 * w},130 ${-196 * w},206 C${-90 * w},232 ${90 * w},232 ${192 * w},204 C${172 * w},130 ${96 * w},60 58,-12Z`, cloth);
    k.line(`M${-188 * w},188 Q0,222 ${184 * w},186`, 22, trim); k.line(`M${-178 * w},160 Q0,192 ${174 * w},158`, 6, trim); beads(k, [[-184 * w, 190], [180 * w, 188], [0, 222]], 25, 5, '#b3142a', 1.5);
    for (const u of [-.72, -.36, 0, .36, .72]) { k.line(`M${u * 52},0 Q${u * 110 * w},80 ${u * 180 * w},170`, 4, trim); } for (let i = -3; i <= 3; i++) { bead(k, i * 40 * w, 126 - Math.abs(i) * 2, 9, trim); k.dots([[i * 40 * w - 12, 126 - Math.abs(i) * 2], [i * 40 * w + 12, 126 - Math.abs(i) * 2]], 2, 3); if (i < 3) bead(k, (i + .5) * 26 * w, 74, 6, trim); }
  });
  /** Arms with a sleeve to the elbow; `wrist` paints what she wears below it. */
  const sleeve = (skin, cloth, trim, wrist) => { const [, low] = armPiece(skin); void low; return [
    piece([-34, -26, 68, 150], (k) => { k.fill('M-20,-8 C-26,40 -18,80 -16,104 C-10,120 12,120 16,104 C20,70 26,30 20,-8 C12,-22 -12,-22 -20,-8Z', skin); k.fill('M-22,-8 C-28,30 -22,60 -20,84 L20,84 C22,56 28,30 22,-8 C12,-24 -12,-24 -22,-8Z', cloth); k.line('M-20,76 L20,76', 10, trim); k.dots([[-12, 10], [12, 54]], 4, 3); }),
    piece([-44, -26, 100, 210], (k) => { k.fill('M-15,-8 C-20,30 -14,70 -10,92 C-16,112 -8,134 2,142 L10,120 L20,138 L22,114 L34,122 C32,104 22,92 14,86 C18,50 20,20 15,-8 C8,-18 -8,-18 -15,-8Z', skin); wrist(k); })]; };
  const bangles = (k) => { // red and gold glass bangles, and mehndi to the fingertips
    for (let i = 0; i < 6; i++) k.line(`M${-14 + i * .5},${48 + i * 7.4} L${17 - i * .4},${46 + i * 7.4}`, 6, i % 3 ? '#c3142a' : GOLD);
    k.line('M-6,96 Q4,106 14,98', 3, '#6d1c0c'); k.line('M-4,108 L2,132', 3, '#6d1c0c'); k.line('M8,106 L16,126', 3, '#6d1c0c'); bead(k, 4, 104, 4, '#6d1c0c', 0);
  };
  const churi = (k) => { for (let i = 0; i < 4; i++) k.line(`M-12,${64 + i * 7} L15,${62 + i * 7}`, 5, i % 2 ? '#2f8a7c' : GOLD); };
  const riding = (cloth, shoe) => piece([-90, -30, 220, 260], (k) => { k.fill('M-50,-14 C-64,24 -30,56 14,60 L40,84 L34,176 L72,178 L88,64 C88,26 56,-8 44,-16Z', cloth); k.fill('M30,172 L26,200 C40,212 92,212 112,194 C92,196 80,184 74,172Z', shoe, 4); bead(k, 52, 194, 5); });
  const lap = (cloth, skin) => lapPiece(cloth, skin);
  const pyjama = (c, t, shoe) => legPiece(c, t, shoe);
  const cast = {
    girl: Object.assign([headGirl, jacket('#ffd9d2', '#d9576b', '#f6a5ac'), jeans('#5d86b4', '#fff3e0'), lapJeans('#5d86b4', '#fff3e0'), longSleeve(SKIN, '#d9576b', '#f6a5ac')], { ride: riding('#5d86b4', '#fff3e0') }),
    bride: Object.assign([headBride, brideTorso, lehenga(RED, GOLD, SKIN), lap(RED, SKIN), sleeve(SKIN, '#a3121f', GOLD, bangles)], { skirt: true }),
    him: Object.assign([headBoyM, jacket('#f7efe0', '#3f6590', '#6f95bd'), jeans('#33373f', '#fff3e0'), lapJeans('#33373f', '#fff3e0'), longSleeve('#b96a2c', '#3f6590', '#6f95bd')], { ride: riding('#33373f', '#fff3e0') }),
    groom: [headGroom, sherwani, pyjama('#f0dcae', GOLD, '#8a1c2c'), riding('#f0dcae', '#8a1c2c'), longSleeve('#b96a2c', '#f0dcae', GOLD)],
    dad: [headDad, kurta('#eadfc6', '#7a4a2c', '#b59a6a'), pyjama('#eadfc6', '#b59a6a', '#6d3420'), lap('#eadfc6', '#6d3420'), longSleeve('#b5622c', '#eadfc6')],
    dadw: [headDadW, kurta('#eadfc6', '#7a4a2c', '#b59a6a'), pyjama('#eadfc6', '#b59a6a', '#6d3420'), lap('#eadfc6', '#6d3420'), longSleeve('#b5622c', '#eadfc6')],
    band: [headBand, bandCoat, pyjama('#fff3d6', '#b3142a', '#1d0c10'), lap('#fff3d6', '#1d0c10'), longSleeve('#a85a28', '#b3142a', GOLD)],
    dholi: [headUncle('#2f8a7c', GOLD), kurta('#e08a1c', '#7a1f4a', GOLD), pyjama('#fff3d6', GOLD, '#6d3420'), lap('#fff3d6', '#6d3420'), longSleeve('#a85a28', '#e08a1c')],
    uncle: [headUncle('#c22a50', GOLD), kurta('#6a4a9a', null, GOLD), pyjama('#fff3d6', GOLD, '#6d3420'), lap('#fff3d6', '#6d3420'), longSleeve('#a85a28', '#6a4a9a')],
    aunty: Object.assign([headAunty, torso('#d9772b', '#c22a50', 4), lehenga('#c22a50', GOLD, '#bd6c2e', .82), lap('#c22a50', '#bd6c2e'), sleeve('#bd6c2e', '#d9772b', GOLD, churi)], { skirt: true }),
  };

  // ---------- the baraat ----------
  const ghodi = piece([-340, -620, 720, 640], (k) => { // the white mare, in velvet and gold
    const W = '#fff6e6', leg = (x, r) => { k.fill(`M${x - 28},-215 C${x - 26},-160 ${x - 18 + r},-140 ${x - 14 + r},-112 L${x - 12},-26 L${x + 14},-26 L${x + 14 + r},-112 C${x + 26 + r},-150 ${x + 30},-180 ${x + 30},-212Z`, W, 5); k.fill(`M${x - 14},-28 L${x - 20},0 L${x + 24},0 L${x + 15},-28Z`, '#6d3420', 4); beads(k, [[x - 14 + r * .5, -70], [x + 15 + r * .5, -70]], 4, 5); };
    k.fill('M-214,-318 C-290,-310 -300,-200 -276,-110 C-262,-96 -246,-110 -244,-130 C-250,-200 -236,-250 -204,-270Z', '#e4d2b4', 4); leg(-190, -10); leg(-140, 10); leg(150, 0);
    k.fill('M150,-220 C190,-196 226,-176 246,-150 L240,-84 L216,-88 L212,-136 C180,-150 150,-160 128,-180Z', W, 5); k.fill('M240,-86 L246,-62 L208,-62 L214,-88Z', '#6d3420', 4);
    k.fill('M-210,-330 C-256,-300 -256,-220 -205,-186 C-100,-160 60,-160 150,-180 C210,-205 220,-260 205,-300 C150,-345 60,-325 -20,-325 C-90,-325 -150,-350 -210,-330Z', W, 6);
    k.fill('M112,-236 C136,-330 160,-420 216,-480 L222,-520 L242,-486 C280,-470 312,-430 338,-388 C342,-362 314,-350 294,-362 C272,-380 256,-386 240,-380 C236,-330 226,-280 206,-224Z', W, 6);
    k.fill('M210,-486 C166,-460 132,-380 104,-300 L128,-296 C150,-370 180,-430 222,-462Z', '#e4d2b4', 4); for (let i = 0; i < 6; i++) bead(k, 190 - i * 14, -452 + i * 28, 9, i % 2 ? '#f08a24' : '#b3142a'); k.eye(268, -438, .7); k.dot(322, -376, 5);
    k.line('M236,-484 L262,-374', 7, GOLD); k.line('M252,-414 L326,-402', 7, GOLD); k.line('M264,-376 C230,-330 180,-330 120,-330', 6, '#b3142a'); beads(k, [[250, -484], [286, -446]], 4, 6); k.fill('M226,-500 C206,-540 214,-590 240,-606 C258,-570 254,-530 240,-496Z', '#c22a50', 4); bead(k, 232, -498, 10);
    beads(k, [[132, -270], [226, -290], [196, -160]], 13, 11, '#f08a24', 2.5); // marigolds round her neck
    k.fill('M-226,-330 C-140,-352 40,-336 112,-338 C126,-270 120,-190 104,-128 L-206,-128 C-232,-190 -240,-270 -226,-330Z', '#b3142a', 6); k.line('M-216,-150 L108,-150', 18, GOLD); beads(k, [[-206, -118], [104, -118]], 17, 8); k.line('M-226,-186 L112,-186', 6, GOLD); for (let i = 0; i < 5; i++) { k.flower(-172 + i * 60, -240, 22); bead(k, -172 + i * 60, -240, 7); }
  });
  const chhatri = piece([-210, -190, 420, 560], (k) => { k.line('M0,-150 L0,360', 9, GOLD); k.fill('M-190,-10 C-176,-110 -80,-160 0,-164 C80,-160 176,-110 190,-10 C150,-30 120,-30 95,-8 C70,-30 30,-30 0,-8 C-30,-30 -70,-30 -95,-8 C-120,-30 -150,-30 -190,-10Z', '#b3142a', 6); for (const x of [-95, 0, 95]) k.line(`M0,-160 Q${x * .8},-110 ${x},-12`, 5, GOLD); for (let i = 0; i <= 12; i++) { const x = -186 + i * 31; k.line(`M${x},${-16 + (i % 3 ? 0 : 4)} L${x},14`, 4, GOLD); bead(k, x, 18, 7); } bead(k, 0, -170, 13); for (const x of [-120, -46, 46, 120]) k.flower(x, -70 - (120 - Math.abs(x)) * .3, 14); });
  const horn = piece([-20, -60, 260, 120], (k) => { k.fill('M0,-7 L150,-9 C186,-14 206,-34 222,-50 L222,50 C206,34 186,14 150,9 L0,7Z', GOLD, 5); k.line('M40,8 C40,44 110,44 110,10', 8, GOLD); for (const x of [60, 76, 92]) k.line(`M${x},-8 L${x},-24`, 6, GOLD); });
  const dhol = piece([-120, -70, 240, 140], (k) => { k.fill('M-96,-50 C-40,-66 40,-66 96,-50 L96,50 C40,66 -40,66 -96,50Z', '#8a3a1c', 6); for (let i = 0; i < 6; i++) k.line(`M${-90 + i * 32},-52 L${-74 + i * 32},52 L${-58 + i * 32},-54`, 4, '#fff3d6'); k.fill('M-100,-54 L-82,-56 L-82,56 L-100,54Z', GOLD, 4); k.fill('M100,-54 L82,-56 L82,56 L100,54Z', GOLD, 4); });
  const jhaar = piece([-90, -330, 180, 900], (k) => { k.line('M0,-250 L0,540', 9, '#8a5a1c'); for (const [y, r] of [[-230, 26], [-170, 48], [-100, 70]]) { k.line(`M${-r},${y} Q0,${y + 40} ${r},${y}`, 6, GOLD); for (const u of [-1, -.5, 0, .5, 1]) bead(k, u * r, y - 14 + (1 - u * u) * 20, 10, '#fff3c0', 3); } bead(k, 0, -262, 13); }); // the tall lights carried on either side
  const torana = piece([-190, -1010, 400, 1030], (k) => { // the marigold gate at the bride's door
    for (const x of [-130, 130]) { k.fill(`M${x - 34},0 L${x - 34},-800 L${x + 34},-800 L${x + 34},0Z`, '#8a1c2c', 6); for (let i = 0; i < 25; i++) { bead(k, x - 18 + (i % 2) * 8, -20 - i * 31, 15, i % 3 ? '#f08a24' : '#ffd23f'); bead(k, x + 14 + (i % 2) * 8, -34 - i * 31, 15, i % 3 === 1 ? '#fff3d6' : '#f08a24'); } }
    k.fill('M-180,-780 L-180,-850 C-120,-960 120,-960 180,-850 L180,-780 C110,-860 -110,-860 -180,-780Z', '#8a1c2c', 6); beads(k, [[-166, -826], [166, -826], [0, -970]], 17, 15, '#f08a24'); for (let i = 0; i < 6; i++) beads(k, [[-84 + i * 34, -836], [-84 + i * 34, -740 + (i % 2) * 40]], 6, 9, i % 2 ? '#fff3d6' : '#f08a24', 2);
  });
  function baraat(g, t) { // x 0..900: relatives dancing, the dhol, the band, and him in the middle of it
    const hop = (p) => -Math.abs(Math.sin(t * 5 + p)) * 22, trot = -6 * Math.abs(sway(t, 4));
    for (const [x, y] of [[40, 620], [330, 540], [1010, 600]]) jhaar(g, x, y, .015 * sway(t, 2, x), 1.15);
    person(g, 'band', { x: 84, s: 1.12, y: GROUND - 20, nod: -.16 + .05 * sway(t, 5), aR: -1.5, bR: -.95, aL: -1.4, bL: -1.0, walk: t * 5 });
    chhatri(g, 520, 384 + trot, .03 * sway(t, 4), 1.02); at(g, 590, GROUND - 4 + trot, .012 * sway(t, 4), 1.1, 1, () => { ghodi(g); person(g, 'groom', { x: -40, y: -236, s: 1.12, sit: 1, nod: .02 + breathe(t), aR: -.55, bR: -.75, aL: -.3, bL: -.9 }); });
    person(g, 'dholi', { x: 300, y: GROUND + 14 + hop(1) * .5, s: 1.16, nod: .12 * sway(t, 10), lean: -.05, aL: -.5, bL: -.5 + .3 * sway(t, 20) }); dhol(g, 330, 1010 + hop(1) * .5, .08, .95); horn(g, 164, 652, -1.38 + .05 * sway(t, 5), .92); person(g, 'aunty', { x: 1150, y: GROUND + 14 + hop(0), s: 1.1, f: -1, lean: .05 * sway(t, 5), aR: -2.6 + .2 * sway(t, 5), bR: -.4, aL: 2.5 + .2 * sway(t, 5), bL: .4 });
  }
  const burst = (g, x, y, r, u, col) => { g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = col; g.lineCap = 'round'; g.lineWidth = 6 * (1 - u) + 1; g.globalAlpha = 1 - u; for (let i = 0; i < 16; i++) { const a = i * TAU / 16, p = r * Math.sqrt(u); g.beginPath(); g.moveTo(x + Math.cos(a) * p * .55, y + Math.sin(a) * p * .55 + 40 * u * u); g.lineTo(x + Math.cos(a) * p, y + Math.sin(a) * p + 60 * u * u); g.stroke(); } g.restore(); };
  const glow = (g, x, y, r, t) => { g.save(); g.globalCompositeOperation = 'lighter'; const q = g.createRadialGradient(x, y, 2, x, y, r); q.addColorStop(0, `rgba(255,220,130,${.5 + .06 * sway(t, 9, x)})`); q.addColorStop(1, 'rgba(255,150,40,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); };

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
  const table = (g, x, y) => { g.fillStyle = '#5b1d28'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.rect(x - 170, y, 360, 40); g.fill(); g.stroke(); for (const d of [-146, 130]) { g.beginPath(); g.rect(x + d, y + 40, 34, 1270 - y - 40); g.fill(); g.stroke(); } };
  const ink = (g, s, x, y, size, k = 1, col = '#40131f', max = 700) => { // handwriting that appears from the left
    if (k <= 0) return; g.save(); g.font = `400 ${size}px "Yatra One"`; g.textAlign = 'left'; const w = Math.min(max, g.measureText(s).width); g.beginPath(); g.rect(x - 8, y - size * 1.2, (w + 16) * k, size * 1.8); g.clip(); g.fillStyle = col; g.fillText(s, x, y, max); g.restore();
  };
  const scrawl = (g, x, y, w, i) => { g.strokeStyle = 'rgba(64,19,31,.75)'; g.lineWidth = 6; g.beginPath(); for (let u = 0; u <= 1; u += .02) { const X = x + u * w, Y = y + Math.sin(u * 60 + i) * 9 + Math.sin(u * 23 + i * 3) * 7; if (u) g.lineTo(X, Y); else g.moveTo(X, Y); } g.stroke(); };
  function note(g, s, k) { // a slip from the diary, laid over the memory
    if (k <= 0) return; g.save(); g.globalAlpha = k; g.translate(540, 370 + (1 - k) * -60); g.rotate(-.035); g.fillStyle = '#f7e8c4'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.rect(-390, -88, 780, 176); g.fill(); g.stroke(); g.font = '400 78px "Yatra One"'; g.textAlign = 'center'; g.fillStyle = '#8c1420'; g.fillText(s, 0, 28, 720); g.restore();
  }
  const umbrella = piece([-190, -170, 380, 420], (k) => { k.line('M0,-130 L0,210 C0,236 32,236 32,212', 8, '#6d3420'); k.fill('M-176,0 C-170,-96 -80,-142 0,-144 C80,-142 170,-96 176,0 C146,-22 116,-22 88,0 C60,-22 28,-22 0,0 C-28,-22 -60,-22 -88,0 C-116,-22 -146,-22 -176,0Z', '#e0a21c', 5); for (const x of [-88, 0, 88]) k.line(`M0,-142 Q${x * .8},-90 ${x},-2`, 4); });
  const bike = piece([-240, -260, 480, 280], (k) => {
    for (const x of [-140, 140]) { k.c.lineWidth = 17; k.c.strokeStyle = '#1d0c10'; k.c.beginPath(); k.c.arc(x, -62, 54, 0, TAU); k.c.stroke(); k.c.lineWidth = 4; k.c.strokeStyle = '#8a8f98'; for (let i = 0; i < 6; i++) { k.c.beginPath(); k.c.moveTo(x, -62); k.c.lineTo(x + Math.cos(i * TAU / 6) * 46, -62 + Math.sin(i * TAU / 6) * 46); k.c.stroke(); } bead(k, x, -62, 11, '#8a8f98'); }
    k.line('M140,-62 L96,-196', 12, '#8a8f98'); k.line('M-140,-62 L-40,-96 L60,-110', 11, '#8a8f98'); k.fill('M-66,-120 L46,-122 L36,-54 L-50,-52Z', '#6b7079', 5); for (let i = 0; i < 4; i++) k.line(`M-56,${-108 + i * 14} L38,${-108 + i * 14}`, 3);
    k.fill('M-10,-164 C14,-206 78,-206 102,-172 C96,-138 40,-128 -4,-134Z', '#b3202c', 5); k.line('M12,-168 Q50,-184 88,-168', 5, GOLD); k.fill('M-170,-168 C-120,-184 -40,-182 0,-164 L-6,-138 C-60,-144 -120,-142 -164,-146Z', '#2a1210', 5); k.line('M96,-196 L70,-228 L46,-226', 10, '#2a1210'); k.fill('M100,-214 a22,22 0 1 0 1,0Z', '#fff0b0', 5); k.line('M-40,-58 L-190,-50', 13, '#8a8f98');
  });
  const lamp = piece([-60, -900, 220, 920], (k) => { k.line('M0,0 L0,-820 C0,-880 70,-880 90,-846', 12, '#2a1a24'); k.fill('M58,-846 L122,-846 L108,-818 L72,-818Z', '#fff0b0', 5); k.fill('M-26,0 L-16,-46 L16,-46 L26,0Z', '#2a1a24', 4); });
  const bench = piece([-190, -190, 380, 210], (k) => { for (const y of [-176, -146]) k.fill(`M-170,${y} L170,${y} L170,${y + 20} L-170,${y + 20}Z`, '#8a5230', 4); k.fill('M-180,-104 L180,-104 L180,-80 L-180,-80Z', '#8a5230', 5); for (const x of [-140, 140]) k.fill(`M${x - 9},-176 L${x + 9},-176 L${x + 9},0 L${x - 9},0Z`, '#4a2a1c', 4); });
  const heart = (g, x, y, r, a, col = '#d1263f') => { if (a <= 0) return; g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(r, r); g.fillStyle = col; g.beginPath(); g.moveTo(0, .9); g.bezierCurveTo(-1.5, -.1, -.9, -1.1, 0, -.4); g.bezierCurveTo(.9, -1.1, 1.5, -.1, 0, .9); g.fill(); g.restore(); };
  const hearts = (g, x, y, t, n = 5) => { for (let i = 0; i < n; i++) { const u = (t * .32 + i / n) % 1; heart(g, x + (rnd(i) - .5) * 150 + 18 * Math.sin(t * 2 + i), y - u * 330, 13 + 13 * rnd(i + 9), Math.sin(u * Math.PI)); } };
  const phone = (g, x, y, r) => { g.save(); g.translate(x, y); g.rotate(r); g.fillStyle = '#1d0c10'; g.beginPath(); g.roundRect(-13, -34, 26, 68, 6); g.fill(); g.restore(); };
  const rainfall = (g, t, n = 90) => { g.save(); g.strokeStyle = 'rgba(214,236,255,.62)'; g.lineWidth = 3.4; g.beginPath(); for (let i = 0; i < n; i++) { const x = rnd(i) * 1200 - 40, y = (rnd(i + 200) * 1300 + t * (1500 + rnd(i + 50) * 500)) % 1300; g.moveTo(x, y); g.lineTo(x - 9, y + 46); } g.stroke(); g.restore(); };
  const EAR = { aR: -1.45, bR: -2.53 };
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
    window: { m: 'night', draw(g, { t, d }) { // the first frame is already the shock: she is halfway down the wall
      stars(g, t); moon(g, 150, 330, 58); at(g, 6, GROUND, 0, .3, 1, () => { g.translate(0, -GROUND); baraat(g, t); }); wall(g, 780, GROUND + 60, 0, .96);
      const y = mix(1010, 1100, seg(t, 1.6, d)), q = .03 * sway(t, 1.6);
      person(g, 'bride', { x: 650, y, s: 1.08, lean: q, nod: .12 + q, aR: -2.85, bR: -.2, aL: -2.55, bL: -.45, walk: t * 2.2 }); rope(g, 736, 660, 1215, 7, t);
    }, over(g, { t }) { glow(g, 160, 1080, 210, t); } },
    baraat: { m: 'night', draw(g, { t }) { // round the front, loud and golden
      stars(g, t); torana(g, 1010, GROUND, 0, 1.05); at(g, 6, GROUND, 0, .82, 1, () => { g.translate(0, -GROUND); baraat(g, t); });
    }, over(g, { t }) {
      for (const [x, y] of [[38, 560], [276, 494], [834, 544]]) glow(g, x, y, 190, t); for (const [x, y, p, c] of [[200, 300, 0, '#ffd23f'], [800, 280, .5, '#ff8fb0'], [500, 250, .8, '#9fe8ff']]) burst(g, x, y, 170, (t * .8 + p) % 1, c);
    } },
    face: { m: 'deep', draw(g, { t, d }) { // close on her, still holding the rope
      stars(g, t); const z = mix(1, 1.07, seg(t, 0, d)); at(g, 540, 700, 0, z, 1, () => { g.translate(-540, -700); at(g, 940, 1500, 0, 1.5, 1, () => wall(g)); person(g, 'bride', { x: 430, y: 1960, s: 2.75, nod: mix(.04, .2, seg(t, .8, 2.4)) + breathe(t), aR: -.5, bR: -.4 }); });
      const u = (t % 2.6) / 2.6; g.fillStyle = 'rgba(226,244,255,.95)'; g.beginPath(); g.ellipse(566 + 6 * u, 640 + 150 * u * u, 10, 15, 0, 0, TAU); if (t > .9) g.fill();
    } },
    rain: { m: 'dusk', draw(g, { t, d }) { // he gives up his umbrella
      shop(g, 840, GROUND, 0, 1.0); person(g, 'dad', { x: 900, y: GROUND - 134, s: .74, f: -1, nod: breathe(t, 4) }); const k = seg(t, d * .5, d * .68);
      person(g, 'girl', { x: 250, s: 1.4, nod: mix(.08, -.1, k) + breathe(t), aR: mix(-.2, -.95, k), bR: mix(-.3, -1.3, k) }); const away = t > d * .84; person(g, 'him', { x: 650, s: 1.48, f: away ? 1 : -1, nod: -.02 + breathe(t, 2), aR: away ? -.25 : mix(-.6, -1.25, k), bR: away ? -.4 : mix(-1.5, -.55, k) }); // the first clue: he turns to the shop
      umbrella(g, mix(600, 384, k), mix(560, 540, k), mix(.1, -.05, k), mix(1, 1.12, k)); 
    }, over(g, { t, d }) { rainfall(g, t); const k = seg(t, d * .7, d * .8); if (k) hearts(g, 440, 560, t, 4); } },
    call: { m: 'night', draw(g, { t, d }) { // one night, two rooms, and then the sun
      const k = seg(t, d * .25, d * .95); g.fillStyle = 'rgba(214,110,110,.4)'; g.fillRect(540, 0, 700, 1340); stars(g, t, 30); g.fillStyle = `rgba(255,190,90,${.55 * k})`; g.fillRect(-100, 0, 1300, 1340);
      g.fillStyle = '#ff9a3c'; g.beginPath(); g.arc(540, mix(980, 360, k), 86 * k, 0, TAU); g.fill(); moon(g, 540, mix(330, -200, k), 66);
      for (const x of [-10, 610]) { g.fillStyle = x < 0 ? '#5a6fa8' : '#c2566e'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.roundRect(x, 1130, 480, 150, 26); g.fill(); g.stroke(); }
      person(g, 'him', { x: 220, y: 1150, s: 1.42, sit: 1, nod: -.1 + .04 * sway(t, 2.2), ...EAR, aL: .1, bL: -.7 }); phone(g, 268, 668, .3); person(g, 'girl', { x: 860, y: 1150, s: 1.36, sit: 1, f: -1, nod: -.12 + .04 * sway(t, 2.5, 1), ...EAR, aL: .1, bL: -.7 }); phone(g, 814, 690, -.3);
      g.fillStyle = INK; g.fillRect(534, 0, 12, 1340);
    }, over(g, { t }) { hearts(g, 540, 900, t, 6); } },
    bike: { m: 'dusk', draw(g, { t, d }) {
      const p = t * 460; for (const i of [0, 1]) hills(g, 540 - (p * .16) % 1800 + i * 1800, 1090, 0, 1); g.fillStyle = '#6a4a58'; g.fillRect(-100, 1080, 1300, 260); g.fillStyle = '#ffe2a0'; for (let i = 0; i < 6; i++) g.fillRect(1150 - ((p * 1.6 + i * 260) % 1560), 1236, 120, 12);
      for (let i = 0; i < 3; i++) tree(g, 1300 - ((p + i * 560) % 1680), 1110, 0, .5); const b = 5 * sway(t, 13);
      at(g, 540, 1222 + b, .008 * sway(t, 9), 1.42, 1, () => { const fly = seg(t, d * .12, d * .32);
        person(g, 'girl', { x: -96, y: -60, s: .92, sit: 1, ride: 1, nod: -.24 * fly, lean: -.06 * fly, aR: mix(-1, -2.75, fly) + .1 * sway(t, 4), bR: mix(-.4, -.05, fly), aL: mix(-.4, 2.0, fly) + .1 * sway(t, 4, 1), bL: .05 }); bike(g);
        person(g, 'him', { x: 14, y: -66, s: .96, sit: 1, ride: 1, lean: .1, nod: -.06, aR: -1.05, bR: -.25 }); });
      for (let i = 0; i < 14; i++) { g.fillStyle = i % 2 ? '#d14a5c' : '#e08a1c'; g.beginPath(); g.ellipse(1150 - ((t * 620 + rnd(i) * 1300) % 1300), 260 + rnd(i + 20) * 700 + 30 * sway(t, 3, i), 13, 7, t * 3 + i, 0, TAU); g.fill(); }
    } },
    house: { m: 'dusk', draw: houseScene, over(g, { t, d }) { if (t > d * .62) hearts(g, 160, 620, t, 3); } },
    ring: { m: 'dusk', draw(g, { t, d }) {
      lake(g, t); g.fillStyle = '#ff8a3c'; g.beginPath(); g.arc(540, 700, 96, 0, TAU); g.fill(); boat(g, 880 - 16 * t, 990, .03 * sway(t, 1.3), .7); const k = seg(t, .3, d * .3), h = seg(t, d * .4, d * .5);
      person(g, 'girl', { x: 270, s: 1.44, nod: mix(0, .22, k) + breathe(t), aR: mix(-.2, -1.05, k), bR: mix(-.4, -.1, k), aL: mix(.1, -.9, h), bL: mix(-.2, -2.1, h) }); person(g, 'him', { x: 850, y: GROUND + 14, s: 1.46, sit: 1, f: -1, nod: mix(0, -.22, k), aR: mix(-.4, -1.62, k), bR: -.12 });
    }, over(g, { t, d }) { const k = seg(t, d * .28, d * .4); if (k) { glow(g, 560, 900, 120 * k, t * 2); hearts(g, 540, 820, t, 7); } } },
    odd: { m: 'deep', draw(g, { t, n, u }) { // the first cold scene: a street lamp, and him writing
      stars(g, t, 34); lamp(g, 700, GROUND, 0, 1.06); bench(g, 760, GROUND, 0, 1.15); const k = n ? seg(u, 0, .5) : 0;
      person(g, 'him', { x: 760, y: GROUND - 84, s: 1.3, sit: 1, f: -1, nod: mix(.26, -.1, k) + breathe(t), aR: mix(-.85, -.7, k) + (n ? 0 : .03 * sway(t, 11)), bR: mix(-.95, -.6, k) });
      if (!k) at(g, 604, 930, -.12, .24, 1, () => book(g)); else shut(g, 650, 990, .2, .8);
      person(g, 'girl', { x: mix(120, 250, seg(t, .4, 2)), s: 1.36, walk: t > .4 && t < 2 ? t * 5 : null, nod: -.02 + breathe(t, 1), aR: n ? -1.0 : -.2, bR: n ? -.6 : -.3 });
    }, over(g, { t }) { glow(g, 796, 384, 330, t * .4); } },
    rhouse: { m: 'grave', draw: houseScene, over(g, c) { note(g, 'घर, दो मंज़िल का', seg(c.t, c.d * .5, c.d * .62)); } },
    rshop: { m: 'grave', draw: shopScene, over(g, c) { note(g, 'दुकान, बड़े बाज़ार में', seg(c.t, c.d * .5, c.d * .62)); } },
    rlake: { m: 'grave', draw: lakeScene, over(g, c) { note(g, 'गाड़ी, पिता से लेनी है', seg(c.t, c.d * .36, c.d * .48)); } },
    diary: { m: 'court', draw(g, { t, n, u }) {
      jhumar(g, -20, 210, 1100, 210, 130, 30, t);
      if (!n) { const k = seg(t, .1, 1.5); table(g, 820, 1060); shut(g, 820, 986, 0, .95); person(g, 'bride', { x: mix(120, 330, k), s: 1.55, walk: k < 1 ? t * 5 : null, nod: mix(-.05, .16, k) + breathe(t), aR: mix(-.2, -1.15, seg(t, 1.4, 2.2)), bR: -.3 }); return; }
      const w = seg(u, 1.4, 2), q = 7 * w * Math.sin(t * 46); // her hands shake
      person(g, 'bride', { x: 330, s: 1.9, y: GROUND + 150, nod: .2 + breathe(t), aR: -1.0, bR: -.75, aL: -.3, bL: -.8 }); at(g, 690 + q, 850 + q * .6, .1 + q * .002, .56, 1, () => { book(g); for (let i = 0; i < 6; i++) { scrawl(g, -350, -216 + i * 66, 250, i); scrawl(g, 50, -216 + i * 66, 230 + 40 * rnd(i), i + 9); } });
    } },
    tie: { m: 'night', draw(g, { t, d }) {
      stars(g, t, 20); at(g, 800, GROUND + 130, 0, 1.2, 1, () => wall(g)); const n = 1 + Math.floor(seg(t, .3, d * .85) * 5);
      person(g, 'bride', { x: 250, s: 1.62, y: GROUND + 60, nod: .16 + breathe(t), aR: -1.2 + .18 * sway(t, 7), bR: -.5, aL: -1.1 - .18 * sway(t, 7), bL: -.6 }); rope(g, 690, 742, 742 + n * 82, n, t);
    } },
    father: { m: 'night', draw(g, { t }) {
      stars(g, t); wall(g, 900, GROUND + 60, 0, .96); rope(g, 860, 660, 1215, 7, t); const k = seg(t, 0, 1.2);
      person(g, 'bride', { x: 830, y: mix(1090, GROUND, k), s: 1.26, f: -1, nod: -.12 + breathe(t), lean: -.1 * seg(t, 1.4, 1.9), aR: -.6, bR: -1.4 }); person(g, 'dadw', { x: 230, s: 1.42, nod: breathe(t, 3), aR: .1, bR: -.2 });
    } },
    payal: { m: 'deep', draw(g, { t, d }) { // he kneels and holds out his hand for the anklets
      stars(g, t); wall(g, 940, GROUND + 60, 0, .96); const k = seg(t, .2, 1.6), h = seg(t, d * .4, d * .6);
      person(g, 'bride', { x: 790, s: 1.46, f: -1, nod: mix(-.1, .26, k) + breathe(t), aR: mix(-.6, -.35, h), bR: mix(-1.4, -.5, h) });
      person(g, 'dadw', { x: 270, y: GROUND + 24, s: 1.42, sit: 1, nod: mix(0, -.2, k) + breathe(t, 3), lean: .16 * k, aR: mix(-.3, -1.2, k), bR: -.25 });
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
      person(g, 'uncle', { x: mix(-320, 60, k), s: 1.34, walk: k < 1 ? t * 6 : null, nod: -.06 + breathe(t, 2), aR: -.3, bR: -.4 });
      person(g, 'groom', { x: mix(-160, 300, k), s: 1.5, walk: k < 1 ? t * 6 : null, nod: mix(0, .12, seg(t, d * .5, d * .7)) + breathe(t), aR: mix(-.2, -1.2, seg(t, d * .55, d * .75)), bR: -.3 });
      g.fillStyle = '#5b1d28'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.rect(660, 1040, 360, 40); g.fill(); g.stroke(); for (const x of [684, 960]) { g.beginPath(); g.rect(x, 1080, 34, 200); g.fill(); g.stroke(); } shut(g, 830, 966, 0, .95);
    } },
    line: { m: 'calm', draw(g, { t, d }) { close(g, t, mix(1, 1.08, seg(t, 0, d))); ink(g, 'लड़की,', 150, 620, 96, 1, '#a08468', 300); ink(g, 'ठीक है।', 150, 740, 96, 1, '#a08468', 320); ink(g, 'दूल्हा,', 590, 640, 116, seg(t, 1.6, 2.2), '#8c1420', 330); ink(g, 'ठीक नहीं', 590, 780, 108, seg(t, 2.2, 2.9), '#8c1420', 340); ink(g, 'है।', 590, 910, 108, seg(t, 2.8, 3.1), '#8c1420', 330); g.restore(); } },
  };
  return { cast, scenes };
});
