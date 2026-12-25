/* The shadow theatre. Everything is a pure function of (scene, seconds), so the same code can play live or be
   rendered frame by frame. World is 1080 wide by 1920 tall; the cloth is y 0..1330, captions sit below it.
   Puppets are coloured leather: each piece is painted once to its own canvas with real punched holes, then laid
   on the lit cloth with "multiply", so light comes through it the way it does through hide. */
const Art = (() => {
  const GROUND = 1262, FL = { x: 540, y: 1196 }; // the lamp behind the cloth: the clue, in every scene
  const TAU = Math.PI * 2, INK = '#210a08';
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const seg = (t, a, b) => ease((t - a) / (b - a));
  const mix = (a, b, k) => a + (b - a) * k;
  const rnd = (i) => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
  let still = false; // reduced motion
  const sway = (t, sp = 1, ph = 0) => (still ? 0 : Math.sin(t * sp + ph));

  // ---------- leather pieces ----------
  const SS = 1.6;
  /** box = [x, y, w, h] in local units; paint(k) draws with helpers; returns a function that lays the piece down. */
  function piece(box, paint) {
    let cv;
    const make = () => {
      cv = document.createElement('canvas'); cv.width = box[2] * SS; cv.height = box[3] * SS;
      const c = cv.getContext('2d'); c.scale(SS, SS); c.translate(-box[0], -box[1]); c.lineJoin = c.lineCap = 'round';
      const k = {
        c,
        fill(d, col, w = 5) { const p = new Path2D(d); c.fillStyle = col; c.fill(p); if (w) { c.strokeStyle = INK; c.lineWidth = w; c.stroke(p); } },
        line(d, w = 5, col = INK) { c.strokeStyle = col; c.lineWidth = w; c.stroke(new Path2D(d)); },
        cut(fn) { c.save(); c.globalCompositeOperation = 'destination-out'; c.fillStyle = c.strokeStyle = '#000'; fn(c); c.restore(); },
        dot(x, y, r) { k.cut(() => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }); },
        dots(pts, n, r) { // evenly along a quadratic or straight run
          const [a, b, m] = pts;
          for (let i = 0; i < n; i++) { const u = n < 2 ? 0 : i / (n - 1), v = 1 - u;
            const q = m ? [v * v * a[0] + 2 * u * v * m[0] + u * u * b[0], v * v * a[1] + 2 * u * v * m[1] + u * u * b[1]] : [mix(a[0], b[0], u), mix(a[1], b[1], u)];
            k.dot(q[0], q[1], r); } },
        slit(d, w = 4) { k.cut(() => { c.lineWidth = w; c.stroke(new Path2D(d)); }); },
        flower(x, y, r) { for (let i = 0; i < 6; i++) k.dot(x + Math.cos(i * TAU / 6) * r, y + Math.sin(i * TAU / 6) * r, r * .36); k.dot(x, y, r * .34); },
        eye(x, y, s) { k.cut(() => { c.fill(new Path2D(`M${x - 20 * s},${y + 2 * s} Q${x},${y - 17 * s} ${x + 22 * s},${y} Q${x + 2 * s},${y + 14 * s} ${x - 20 * s},${y + 2 * s}Z`)); });
          c.fillStyle = INK; c.beginPath(); c.arc(x + 4 * s, y - 1 * s, 7.5 * s, 0, TAU); c.fill();
          k.line(`M${x - 26 * s},${y - 13 * s} Q${x},${y - 30 * s} ${x + 25 * s},${y - 15 * s}`, 5 * s); },
      };
      paint(k);
    };
    return (g, x = 0, y = 0, rot = 0, sc = 1, flip = 1) => {
      if (!cv) make();
      g.save(); g.translate(x, y); g.rotate(rot); g.scale(sc * flip, sc); g.drawImage(cv, box[0], box[1], box[2], box[3]); g.restore();
    };
  }
  const at = (g, x, y, rot, sc, flip, fn) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(sc * flip, sc); fn(); g.restore(); };
  const rod = (g, x1, y1, x2, y2) => { g.strokeStyle = 'rgba(40,14,8,.42)'; g.lineWidth = 5; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };

  // ---------- heads ----------
  const FACE = 'M-26,12 C-30,-6 -66,-28 -66,-78 C-66,-136 -22,-160 14,-152 C46,-146 58,-122 58,-104 L62,-92 L86,-66 C86,-58 76,-56 68,-56 L77,-46 L67,-40 L73,-31 L63,-25 C62,-8 40,-3 26,-6 L28,12 Z';
  const headBoy = piece([-130, -240, 250, 270], (k) => {
    k.fill(FACE, '#c8752f');
    k.fill('M58,-112 C40,-128 20,-112 -4,-112 C-18,-108 -16,-84 -26,-70 C-34,-52 -56,-46 -62,-58 C-76,-100 -62,-166 4,-164 C40,-163 60,-140 58,-112Z', '#2a0f12', 4);
    k.fill('M-24,-156 C-40,-176 -36,-206 -10,-218 C-20,-200 -4,-196 -2,-162Z', '#2a0f12', 4);
    k.slit('M-46,-92 Q-44,-138 0,-146', 3); k.slit('M-32,-88 Q-28,-124 14,-130', 3);
    k.eye(32, -82, 1); k.fill('M-16,-60 a9,12 0 1 0 1,0Z', '#c8752f', 4); k.dot(-14, -36, 5);
    k.dots([[-22, 4], [24, 4]], 6, 3.4);
  });
  const headFather = piece([-150, -260, 310, 400], (k) => {
    k.fill(FACE, '#b5622c');
    k.fill('M58,-118 C36,-128 8,-120 -10,-104 C-20,-84 -26,-58 -44,-40 C-70,-52 -80,-108 -62,-134 C-40,-172 48,-170 58,-118Z', '#8d6a52', 4);
    k.fill('M-34,-150 C-62,-168 -52,-214 -16,-212 C18,-210 22,-168 -2,-154Z', '#8d6a52', 4); k.slit('M-40,-172 Q-14,-160 6,-174', 4); k.slit('M-44,-190 Q-14,-178 8,-192', 4);
    k.fill('M70,-52 C40,-58 10,-58 -20,-72 C-34,-30 -10,40 34,112 C46,60 82,10 70,-52Z', '#9c7860', 5);
    k.slit('M0,-40 Q8,20 32,76', 4); k.slit('M22,-38 Q28,10 38,56', 4); k.slit('M44,-38 Q48,0 46,34', 4); k.line('M56,-40 L74,-44', 6);
    k.eye(32, -86, 1); k.line('M8,-112 L52,-98', 8); k.dots([[36, -132], [54, -128]], 3, 3.2);
  });
  const headYama = (smile) => piece([-190, -400, 400, 440], (k) => {
    k.fill(FACE, '#3d7a5e');
    // the crown: tall, tiered, jewelled
    k.fill('M-84,-104 C-92,-150 -70,-168 -66,-196 C-54,-262 -22,-300 4,-372 C24,-300 62,-262 66,-196 C68,-166 78,-150 72,-116 C30,-138 -34,-134 -84,-104Z', '#c98a1c', 6);
    k.dots([[-74, -126], [66, -130], [-4, -160]], 12, 5); k.dots([[-66, -166], [66, -166], [0, -192]], 10, 4); k.flower(0, -216, 17); k.dots([[-44, -226], [-8, -318], [-30, -270]], 7, 4); k.dots([[46, -226], [14, -318], [36, -270]], 7, 4);
    k.dot(4, -340, 7);
    k.fill('M-60,-104 C-110,-110 -140,-70 -120,-30 C-112,-54 -84,-50 -66,-62Z', '#a32920', 5); k.dots([[-118, -56], [-72, -84], [-106, -92]], 6, 4.4);
    k.eye(30, -84, 1.12);
    k.fill('M74,-58 C50,-66 18,-62 -4,-40 C-22,-24 -40,-34 -36,-50 C-52,-30 -40,-4 -14,-10 C18,-18 44,-44 74,-46Z', '#1d0c10', 3);
    if (smile) k.slit('M36,-24 Q56,-20 68,-36', 4); else k.slit('M44,-22 Q58,-34 68,-28', 4);
    k.fill('M-26,-44 a17,20 0 1 0 2,0Z', '#c98a1c', 5); k.dot(-25, -24, 7);
    k.dots([[-24, 5], [24, 5]], 6, 4);
  });
  const yamaSmile = headYama(true), yamaGrim = headYama(false);

  // ---------- bodies ----------
  const torso = (skin, sash, r) => piece([-110, -20, 220, 240], (k) => {
    k.fill('M-30,-6 C-74,2 -92,20 -86,52 C-74,92 -62,130 -66,200 L62,200 C58,140 76,92 82,52 C86,20 62,0 28,-6Z', skin);
    k.fill('M-78,26 C-20,60 30,120 66,190 L30,200 C2,140 -40,90 -84,64Z', sash, 4);
    k.dots([[-68, 46], [46, 188], [6, 104]], 13, 4); k.dots([[-34, 14], [40, 14], [4, 46]], 9, r);
    k.dots([[-52, 190], [20, 190]], 9, 4);
  });
  const boyTorso = torso('#c8752f', '#e9b23c', 3.6), fatherTorso = torso('#b5622c', '#ede0c0', 5), yamaTorso = torso('#3d7a5e', '#a32920', 6);
  const legPiece = (cloth, trim, skin) => piece([-90, -20, 200, 270], (k) => {
    k.fill('M-26,170 L-22,222 C-20,236 50,240 54,228 C46,214 20,214 16,204 L20,166Z', skin);
    k.fill('M-54,-8 C-66,60 -62,120 -48,186 L42,180 C56,120 58,60 50,-8Z', cloth);
    k.dots([[-48, 168], [42, 162]], 10, 4.2); k.slit('M-28,20 Q-34,90 -24,146', 3.4); k.slit('M0,10 Q-4,90 2,146', 3.4); k.slit('M26,20 Q32,90 26,144', 3.4);
    k.line('M-50,154 L46,148', 5, trim); k.dots([[-8, 226], [40, 228]], 4, 2.6);
  });
  const boyLeg = legPiece('#e8c15a', '#a32920', '#c8752f'), fatherLeg = legPiece('#e9dcbb', '#a32920', '#b5622c'), yamaLeg = legPiece('#a8301f', '#c98a1c', '#3d7a5e');
  const lapPiece = (cloth, skin) => piece([-180, -40, 360, 160], (k) => {
    k.fill('M-60,-22 C-110,-10 -164,40 -160,76 C-150,104 120,108 158,84 C168,50 110,-10 62,-22Z', cloth);
    k.fill('M20,84 C60,60 110,62 132,78 C120,102 60,104 20,96Z', skin, 4); k.dots([[-140, 66], [120, 52], [-10, 40]], 20, 4.4); k.slit('M-110,42 Q-50,6 -20,16', 4); k.slit('M104,34 Q60,2 26,14', 4); k.flower(-6, 62, 14);
  });
  const boyLap = lapPiece('#e8c15a', '#c8752f'), fatherLap = lapPiece('#e9dcbb', '#b5622c'), yamaLap = lapPiece('#a8301f', '#3d7a5e');
  const armPiece = (skin, gold) => [
    piece([-34, -26, 68, 150], (k) => { k.fill('M-20,-8 C-26,40 -18,80 -16,104 C-10,120 12,120 16,104 C20,70 26,30 20,-8 C12,-22 -12,-22 -20,-8Z', skin); k.dots([[-17, 40], [17, 40]], 5, 3.4); if (gold) k.line('M-19,54 L19,54', 6, gold); k.dot(0, 0, 5); }),
    piece([-34, -26, 90, 170], (k) => { k.fill('M-15,-8 C-20,30 -14,70 -10,92 C-16,112 -8,134 2,142 L10,120 L20,138 L22,114 L34,122 C32,104 22,92 14,86 C18,50 20,20 15,-8 C8,-18 -8,-18 -15,-8Z', skin); k.dots([[-11, 80], [13, 78]], 4, 3); k.dot(0, 0, 5); }),
  ];
  const boyArm = armPiece('#c8752f'), fatherArm = armPiece('#b5622c'), yamaArm = armPiece('#3d7a5e', '#c98a1c');
  const mace = piece([-60, -330, 120, 400], (k) => { k.fill('M-9,60 L-9,-190 L9,-190 L9,60Z', '#7a4a1c'); k.fill('M0,-316 C50,-300 58,-230 34,-196 L-34,-196 C-58,-230 -50,-300 0,-316Z', '#c98a1c', 6); k.flower(0, -248, 19); k.dots([[-32, -210], [32, -210]], 6, 4); k.dots([[0, -160], [0, 30]], 9, 3); });

  function arm(g, A, x, y, a, b) { // shoulder at x,y; a = upper angle, b = elbow bend (0 hangs down, minus = forward)
    at(g, x, y, a, 1, 1, () => { A[0](g); A[1](g, 0, 98, b); });
  }
  const CAST = {}; // puppets other stories bring: [head, torso, leg, lap, arm], with skirt: true when one piece covers both legs
  /** One puppet. p: x, y (feet or seat), s, f (1 faces right), sit, walk phase, aL/bL aR/bR arms, nod, lean. */
  function person(g, kind, p) {
    const K = CAST[kind] || { boy: [headBoy, boyTorso, boyLeg, boyLap, boyArm], father: [headFather, fatherTorso, fatherLeg, fatherLap, fatherArm], yama: [p.grim ? yamaGrim : yamaSmile, yamaTorso, yamaLeg, yamaLap, yamaArm] }[kind];
    const { x, y = GROUND, s = 1, f = 1, sit = 0, walk = null, nod = 0, lean = 0, aL = .12, bL = -.2, aR = -.12, bR = -.35 } = p;
    const hs = kind === 'boy' ? 1.16 : 1; // a child's head is bigger for his body
    at(g, x, y, 0, s, f, () => {
      const hip = sit ? -96 : -226;
      if (sit) K[3](g, 0, hip + 10);
      else if (K.skirt) K[2](g, 0, hip, walk == null ? 0 : Math.sin(walk) * .06);
      else { const w = walk == null ? .07 : Math.sin(walk) * .36, w2 = walk == null ? -.05 : -w; K[2](g, -8, hip, w2); K[2](g, 8, hip, w); }
      at(g, 0, hip + 4, lean, 1, 1, () => {
        arm(g, K[4], -58, -166, aL, bL);
        if (p.mace) at(g, -58, -166, aL, 1, 1, () => at(g, 0, 98, bL, 1, 1, () => mace(g, 8, 110, .1 - aL - bL)));
        K[1](g, 0, -198);
        K[0](g, 4, -198, nod, hs);
        arm(g, K[4], 54, -166, aR, bR);
      });
    });
  }

  // ---------- animals ----------
  const cow = piece([-270, -330, 560, 350], (k) => {
    for (const x of [-150, -112, 96, 134]) { k.fill(`M${x - 15},-120 L${x - 9},-10 L${x + 17},-10 L${x + 13},-120Z`, '#b98a62', 4); }
    k.fill('M-190,-214 C-210,-190 -204,-130 -170,-112 C-120,-84 90,-88 138,-118 C164,-140 170,-190 158,-212 C130,-240 100,-226 60,-212 C0,-196 -60,-206 -110,-226 C-140,-238 -174,-236 -190,-214Z', '#d3a679');
    for (let i = 0; i < 6; i++) k.slit(`M${-52 + i * 30},-190 Q${-66 + i * 30},-150 ${-46 + i * 30},-112`, 6); // the ribs show
    k.flower(-140, -172, 20); k.line('M-196,-200 C-234,-170 -226,-110 -232,-64', 7); k.fill('M-232,-70 C-250,-40 -240,-20 -230,-10 C-218,-24 -216,-50 -232,-70Z', '#3b1a14', 3);
    k.fill('M140,-214 C176,-222 196,-206 206,-196 C236,-186 262,-150 268,-116 C262,-98 236,-98 226,-112 C204,-126 176,-134 150,-124Z', '#d3a679');
    k.line('M196,-204 C196,-240 222,-250 226,-268', 9); k.fill('M186,-196 C160,-206 146,-190 140,-176 C162,-168 180,-176 186,-196Z', '#b98a62', 4); k.eye(220, -164, .62); k.dot(258, -116, 4); k.dots([[150, -200], [160, -132]], 7, 4);
  });
  const buffalo = piece([-400, -440, 860, 470], (k) => {
    for (const x of [-232, -170, 130, 190]) { k.fill(`M${x - 30},-170 L${x - 22},-14 L${x + 30},-14 L${x + 28},-170Z`, '#2c2a4a', 5); k.dots([[x - 16, -34], [x + 22, -34]], 4, 4); }
    k.fill('M-300,-300 C-340,-230 -310,-150 -250,-130 C-120,-100 100,-100 210,-140 C270,-180 280,-270 230,-320 C150,-370 40,-330 -60,-330 C-160,-334 -260,-350 -300,-300Z', '#3a3767', 6);
    k.fill('M-110,-336 C-60,-344 40,-344 84,-342 C98,-280 92,-210 76,-176 C20,-160 -60,-160 -100,-176 C-122,-230 -124,-290 -110,-336Z', '#a8301f', 5);
    k.dots([[-104, -322], [82, -328]], 13, 5); k.dots([[-92, -190], [70, -190], [-10, -172]], 13, 5); k.flower(-54, -254, 24); k.flower(26, -254, 24);
    k.line('M-312,-280 C-366,-220 -350,-140 -356,-90', 9);
    k.fill('M206,-322 C262,-352 322,-330 346,-286 C376,-240 400,-190 392,-160 C376,-134 336,-140 318,-158 C280,-176 232,-170 214,-190Z', '#3a3767', 6);
    k.fill('M286,-318 C250,-350 200,-352 176,-420 C240,-396 316,-386 326,-316Z', '#e0c79a', 5); k.fill('M318,-314 C350,-350 400,-346 438,-396 C434,-330 392,-300 342,-290Z', '#e0c79a', 5);
    k.slit('M212,-388 Q262,-364 300,-336', 4); k.eye(330, -248, .95); k.dot(380, -168, 6); k.dots([[222, -308], [226, -196], [206, -250]], 9, 5);
    k.fill('M232,-190 C222,-160 214,-140 210,-122 L262,-122 C258,-140 254,-164 250,-190Z', '#d99a22', 5); k.dot(236, -114, 8);
  });
  const elephant = piece([-250, -330, 540, 350], (k) => {
    for (const x of [-140, -84, 50, 104]) k.fill(`M${x - 28},-130 L${x - 26},-12 L${x + 26},-12 L${x + 28},-130Z`, '#6a5f86', 5);
    k.fill('M-190,-230 C-220,-150 -180,-100 -120,-96 C-40,-84 60,-84 124,-104 C150,-180 140,-250 90,-276 C10,-300 -140,-310 -190,-230Z', '#8377a3', 5);
    k.fill('M-110,-286 C-60,-300 20,-298 56,-288 C70,-230 62,-170 50,-140 L-100,-140 C-120,-190 -122,-240 -110,-286Z', '#a8301f', 5); k.dots([[-98, -160], [48, -160]], 11, 5); k.flower(-26, -224, 26); k.dots([[-102, -272], [50, -276]], 11, 4);
    k.fill('M96,-280 C150,-318 214,-290 220,-236 C226,-180 224,-120 250,-88 C262,-74 276,-84 272,-98 C292,-76 270,-46 240,-54 C196,-70 190,-120 180,-156 C150,-150 110,-160 100,-190Z', '#8377a3', 5);
    k.fill('M112,-262 C70,-250 66,-180 100,-156 C136,-170 150,-230 112,-262Z', '#6a5f86', 5); k.dots([[92, -226], [106, -176], [84, -198]], 5, 4); k.eye(178, -230, .62); k.fill('M186,-160 C206,-140 226,-140 240,-150 C224,-126 194,-130 180,-150Z', '#f3e3bd', 3); k.flower(160, -272, 12);
  });
  const horse = piece([-230, -360, 480, 380], (k) => {
    for (const [x, r] of [[-120, 0], [-82, 18], [76, -14], [112, 26]]) k.fill(`M${x - 18},-150 L${x - 8 + r},-70 L${x - 12 + r / 2},-10 L${x + 18 + r / 2},-10 L${x + 10 + r},-74 L${x + 20},-150Z`, '#b8492d', 4);
    k.fill('M-156,-210 C-180,-160 -150,-120 -104,-122 C-30,-108 50,-110 110,-124 C146,-150 150,-196 128,-226 C60,-236 -20,-214 -70,-226 C-110,-236 -140,-236 -156,-210Z', '#d4613b', 5);
    k.fill('M74,-196 C96,-250 110,-300 150,-328 L158,-350 L170,-326 C196,-312 218,-280 232,-250 C226,-230 206,-230 196,-242 C180,-256 170,-250 162,-236 C156,-200 146,-170 126,-146Z', '#d4613b', 5);
    k.fill('M148,-334 C110,-320 84,-260 66,-206 L88,-214 C100,-260 120,-296 156,-316Z', '#2a0f12', 4); k.eye(180, -292, .56); k.fill('M-156,-206 C-210,-200 -216,-130 -196,-80 C-180,-120 -170,-150 -146,-170Z', '#2a0f12', 4);
    k.fill('M-60,-226 L50,-226 C60,-190 52,-164 40,-146 L-48,-146 C-62,-170 -68,-200 -60,-226Z', '#e9b23c', 4); k.dots([[-48, -160], [40, -160]], 8, 4); k.flower(-4, -196, 16); k.dots([[166, -262], [150, -190]], 6, 4);
  });

  // ---------- things ----------
  const gate = piece([-340, -900, 680, 920], (k) => { // a stepped stone gateway, gopuram style, with a kalash on top
    k.fill('M-290,0 L-290,-520 L-186,-520 L-186,0Z M290,0 L290,-520 L186,-520 L186,0Z', '#5b1d28', 7);
    k.fill('M-326,-500 L-326,-566 L326,-566 L326,-500Z', '#7d2a2e', 7); k.dots([[-306, -533], [306, -533]], 22, 7);
    k.fill('M-262,-566 L-232,-656 L232,-656 L262,-566Z', '#5b1d28', 7); k.fill('M-206,-656 L-176,-736 L176,-736 L206,-656Z', '#7d2a2e', 7); k.fill('M-146,-736 C-140,-810 140,-810 146,-736Z', '#5b1d28', 7);
    k.fill('M-18,-790 C-34,-812 -20,-836 0,-838 L0,-872 L4,-838 C22,-836 34,-812 18,-790Z', '#d99a22', 5);
    for (let i = -3; i <= 3; i++) k.flower(i * 64, -610, 21); for (let i = -2; i <= 2; i++) k.flower(i * 62, -696, 18); k.dots([[-110, -756], [110, -756]], 11, 5);
    for (const m of [-1, 1]) { for (let i = 0; i < 5; i++) k.flower(m * 238, -66 - i * 92, 25); k.dots([[m * 204, -14], [m * 204, -486]], 23, 4.4); k.dots([[m * 274, -14], [m * 274, -486]], 23, 4.4); }
  });
  const door = piece([-190, -700, 380, 710], (k) => {
    k.fill('M-184,0 L-184,-504 L184,-504 L184,0Z', '#40131f', 6);
    k.slit('M0,-498 L0,0', 6); for (const m of [-1, 1]) for (let r = 0; r < 4; r++) { k.flower(m * 92, -84 - r * 120, 28); k.dots([[m * 30, -22 - r * 120], [m * 154, -22 - r * 120]], 9, 4); }
    k.fill('M-40,-290 a18,18 0 1 0 1,0Z', '#d99a22', 5); k.fill('M40,-290 a18,18 0 1 0 1,0Z', '#d99a22', 5);
  });
  const tree = piece([-330, -900, 660, 920], (k) => {
    k.fill('M-50,0 C-30,-160 -46,-300 -30,-420 L30,-420 C40,-300 26,-160 60,0Z', '#6d3420', 6); k.slit('M-14,-30 Q-4,-200 -8,-390', 5); k.slit('M20,-40 Q14,-200 12,-380', 4);
    const L = [[0, -760, 120], [-150, -650, 120], [150, -650, 120], [-220, -510, 100], [220, -510, 100], [0, -560, 150], [-96, -470, 100], [100, -470, 100]];
    for (const [x, y, r] of L) { let d = ''; const n = 10; for (let i = 0; i <= n; i++) { const a = i * TAU / n, b = a - TAU / n / 2; const X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r; d += i ? `Q${x + Math.cos(b) * r * 1.2},${y + Math.sin(b) * r * 1.2} ${X},${Y}` : `M${X},${Y}`; } k.fill(d + 'Z', '#5f7d33', 5); }
    for (const [x, y, r] of L) { for (let i = 0; i < 10; i++) { const a = i * TAU / 10 + .3; k.dot(x + Math.cos(a) * r * .68, y + Math.sin(a) * r * .68, 7); } k.flower(x, y, r * .26); }
  });
  const altar = piece([-190, -150, 380, 160], (k) => { k.fill('M-120,0 L-150,-44 L-180,-44 L-180,-84 L180,-84 L180,-44 L150,-44 L120,0Z', '#93381f', 6); k.dots([[-166, -64], [166, -64]], 17, 6); k.dots([[-126, -24], [126, -24]], 14, 5); k.fill('M-110,-84 L-60,-104 L70,-88 L110,-100 L120,-84Z', '#4a2013', 4); });
  const palace = piece([-330, -540, 660, 560], (k) => {
    k.fill('M-300,0 L-300,-190 L-220,-190 L-220,-240 L-110,-240 L-110,-300 L110,-300 L110,-240 L220,-240 L220,-190 L300,-190 L300,0Z', '#a33f3a', 6);
    for (const [x, y, r] of [[0, -300, 92], [-166, -240, 48], [166, -240, 48], [-262, -190, 34], [262, -190, 34]]) { k.fill(`M${x - r},${y} C${x - r * .96},${y - r * .9} ${x - r * .5},${y - r * 1.5} ${x - r * .22},${y - r * 1.9} L${x},${y - r * 2.3} L${x + r * .22},${y - r * 1.9} C${x + r * .5},${y - r * 1.5} ${x + r * .96},${y - r * .9} ${x + r},${y}Z`, '#d99a22', 5); k.dots([[x - r * .8, y - r * .24], [x + r * .8, y - r * .24]], 7, r * .07); k.flower(x, y - r * .8, r * .22); }
    for (let i = 0; i < 7; i++) k.cut((c) => c.fillRect(-256 + i * 78, -108, 44, 88)); k.dots([[-280, -150], [280, -150]], 26, 5); k.dots([[-96, -266], [96, -266]], 10, 6);
  });
  const coins = piece([-220, -190, 440, 200], (k) => { for (let r = 0; r < 6; r++) for (let i = 0; i < 9 - r * 1.5; i++) { const x = -176 + r * 33 + i * 44, y = -20 - r * 27; k.fill(`M${x - 27},${y} a27,18 0 1 0 54,0 a27,18 0 1 0 -54,0Z`, '#eab02c', 4); k.dots([[x - 10, y], [x + 10, y]], 3, 3); } });
  const hills = piece([-900, -330, 1800, 350], (k) => { k.fill('M-900,20 L-900,-120 C-760,-240 -640,-230 -520,-110 C-420,-280 -250,-330 -110,-140 C20,-250 160,-260 260,-120 C380,-310 560,-310 660,-130 C740,-220 840,-200 900,-150 L900,20Z', '#7c3d4e', 5); k.dots([[-880, -112], [-530, -110], [-690, -270]], 20, 5); k.dots([[-506, -104], [-120, -128], [-320, -400]], 28, 5); k.dots([[-96, -126], [252, -108], [90, -320]], 24, 5); k.dots([[272, -104], [652, -118], [470, -420]], 28, 5); });
  const wheel = piece([-300, -300, 600, 600], (k) => { // years: moons waxing and waning around a wheel
    k.fill('M-280,0 a280,280 0 1 0 560,0 a280,280 0 1 0 -560,0Z M-190,0 a190,190 0 1 1 380,0 a190,190 0 1 1 -380,0Z', '#2f5d63', 6);
    for (let i = 0; i < 12; i++) { const a = i * TAU / 12, x = Math.cos(a) * 235, y = Math.sin(a) * 235; k.dot(x, y, 27); const f = Math.cos(a) * 24; k.c.fillStyle = '#2f5d63'; k.c.beginPath(); k.c.arc(x + f, y, 26, 0, TAU); k.c.save(); k.c.clip(); k.c.beginPath(); k.c.arc(x, y, 29, 0, TAU); k.c.fill(); k.c.restore(); }
    for (let i = 0; i < 60; i++) { const a = i * TAU / 60; k.dot(Math.cos(a) * 270, Math.sin(a) * 270, 3.4); k.dot(Math.cos(a) * 200, Math.sin(a) * 200, 3); }
  });
  function flames(g, x, y, s, t, col = ['#d2451e', '#f08a24', '#ffd766']) {
    for (let l = 0; l < 3; l++) for (let i = -2; i <= 2; i++) {
      const h = (190 - Math.abs(i) * 46) * (1 - l * .26) * s * (1 + .12 * sway(t, 7 + i, i * 2 + l)), w = (44 - l * 10) * s, X = x + i * 40 * s * (1 - l * .22), dx = 14 * s * sway(t, 4.3, i + l);
      g.fillStyle = col[l]; g.beginPath(); g.moveTo(X - w, y); g.bezierCurveTo(X - w * 1.1, y - h * .5, X + dx - 6, y - h * .6, X + dx, y - h); g.bezierCurveTo(X + dx + 8, y - h * .5, X + w * 1.1, y - h * .4, X + w, y); g.fill();
    }
  }
  function moon(_, x, y, r) { const g = MG; g.save(); g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(255,252,226,.92)'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.fillStyle = 'rgba(120,120,150,.25)'; for (const [a, b, c] of [[-.3, -.2, .2], [.25, .3, .28], [.3, -.35, .13]]) { g.beginPath(); g.arc(x + a * r, y + b * r, c * r, 0, TAU); g.fill(); } g.restore(); }
  let MG;
  function stars(_, t, n = 46) { const g = MG; g.save(); g.globalCompositeOperation = 'source-over'; g.fillStyle = '#fff6cf'; for (let i = 0; i < n; i++) { const x = -300 + rnd(i) * 1680, y = 150 + rnd(i + 99) * 640; g.globalAlpha = .35 + .5 * Math.abs(sway(t, .7, i)); g.beginPath(); g.arc(x, y, 2.5 + rnd(i + 7) * 4, 0, TAU); g.fill(); } g.restore(); }
  const ground = (g, col = 'rgba(48,14,10,.86)') => { g.fillStyle = col; g.beginPath(); g.moveTo(-2000, 1340); g.lineTo(-2000, GROUND - 6); for (let x = -2000; x <= 3100; x += 60) g.quadraticCurveTo(x + 15, GROUND - 14, x + 60, GROUND - 6); g.lineTo(3100, 1340); g.fill(); };

  // ---------- the light ----------
  const MOOD = { // centre, middle, edge of the lit cloth
    day: ['#fff0b8', '#f2a53c', '#8a2f14'], anger: ['#ffe2a0', '#ee6a2c', '#6d0f12'], dusk: ['#ffe7b4', '#e8896a', '#4b2350'],
    night: ['#fdeec4', '#7fa3a8', '#18304a'], deep: ['#f7e7bd', '#5e7f96', '#101c38'], court: ['#fff0c0', '#dba14e', '#5a1f2e'],
    grave: ['#f3dcae', '#8c5a52', '#1c0f1e'], riches: ['#fff3b0', '#f1b52e', '#7d3a0c'], calm: ['#fff6d6', '#e9c27a', '#6b4a3a'],
  };
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const blend = (a, b, k) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(mix(v, B[i], k)).toString(16).padStart(2, '0')).join(''); };
  let weave;
  function cloth(g, m, t, dim, L, R) {
    const fk = still ? 1 : 1 + .018 * Math.sin(t * 9) + .014 * Math.sin(t * 14.7 + 1);
    const gr = g.createRadialGradient(FL.x, FL.y - 330, 40, FL.x, FL.y - 330, 1060 * fk);
    gr.addColorStop(0, m[0]); gr.addColorStop(.42, m[1]); gr.addColorStop(1, m[2]);
    g.fillStyle = gr; g.fillRect(L, 0, R - L, 1332);
    if (dim > 0) { g.fillStyle = `rgba(12,4,8,${dim})`; g.fillRect(L, 0, R - L, 1332); }
  }
  function overlay(g, t, L, R) {
    if (!weave) { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); for (let i = 0; i < 128; i += 4) { x.fillStyle = `rgba(60,20,10,${.05 + rnd(i) * .07})`; x.fillRect(0, i, 128, 1.6); x.fillRect(i, 0, 1.6, 128); } weave = g.createPattern(c, 'repeat'); }
    g.fillStyle = weave; g.fillRect(L, 0, R - L, 1332);
    for (const [x, w] of [[-420, 60], [120, 40], [905, 50], [1500, 60]]) { const s = g.createLinearGradient(x - w, 0, x + w, 0); s.addColorStop(0, 'rgba(50,10,8,0)'); s.addColorStop(.45, 'rgba(50,10,8,.13)'); s.addColorStop(.55, 'rgba(255,240,200,.09)'); s.addColorStop(1, 'rgba(50,10,8,0)'); g.fillStyle = s; g.fillRect(x - w, 0, w * 2, 1332); }
  }
  function flame(g, x, y, s, t, glow = 1) {
    const f = still ? 1 : 1 + .05 * Math.sin(t * 11) + .04 * Math.sin(t * 17.3), dx = 3 * s * sway(t, 5.1);
    g.save(); g.globalCompositeOperation = 'lighter';
    const r = 150 * s * f, gr = g.createRadialGradient(x, y - 24 * s, 2, x, y - 24 * s, r); gr.addColorStop(0, `rgba(255,214,120,${.62 * glow})`); gr.addColorStop(.35, `rgba(255,150,50,${.2 * glow})`); gr.addColorStop(1, 'rgba(255,120,30,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r - 24 * s, r * 2, r * 2); g.restore();
    const drop = (w, h, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(x + dx, y - h * f); g.bezierCurveTo(x + dx + w * .4, y - h * .62, x + w, y - h * .4, x + w * .86, y - h * .16); g.bezierCurveTo(x + w * .6, y + h * .08, x - w * .6, y + h * .08, x - w * .86, y - h * .16); g.bezierCurveTo(x - w, y - h * .4, x + dx - w * .4, y - h * .62, x + dx, y - h * f); g.fill(); };
    drop(19 * s, 78 * s, '#ff9a2e'); drop(14 * s, 60 * s, '#ffd35a'); drop(8.5 * s, 38 * s, '#fffbe4');
  }
  function lampStand(g, x, y, s) {
    g.save(); g.translate(x, y); g.scale(s, s); const br = g.createLinearGradient(-60, 0, 60, 0); br.addColorStop(0, '#5d3410'); br.addColorStop(.42, '#f0c062'); br.addColorStop(1, '#6b3b12'); g.fillStyle = br;
    g.fill(new Path2D('M-62,-4 C-56,34 -26,46 -10,48 L-10,120 C-14,134 -44,138 -52,154 L52,154 C44,138 14,134 10,120 L10,48 C26,46 56,34 62,-4 C40,8 -40,8 -62,-4Z'));
    g.fillStyle = '#3a1a08'; g.beginPath(); g.ellipse(0, -4, 60, 11, 0, 0, TAU); g.fill(); g.restore();
  }

  // ---------- scenes ----------
  // t = seconds in the scene, d = its length, n = line number inside it, u = seconds in that line
  const breathe = (t, ph = 0) => .02 * sway(t, 1.5, ph);
  const S = {
    hook: { m: 'grave', draw(g, { t, n }) {
      hills(g, 540, GROUND, 0, 1);
      person(g, 'yama', { x: 742, s: 1.38, f: -1, grim: 1, mace: 1, nod: .05 + breathe(t), aR: -.5, bR: -.5 });
      rod(g, 300, 900, 300, 1400);
      person(g, 'boy', { x: 262, s: .92, nod: -.2 + breathe(t, 2), aR: -.9, bR: -1.1 });
    } },
    hookb: { m: 'grave', draw(g, { t }) { // the other opening: same stage, but Death is folding his hands
      hills(g, 540, GROUND, 0, 1);
      person(g, 'yama', { x: 760, s: 1.34, f: -1, lean: .2, nod: .12 + breathe(t), aR: -0.51, bR: -2.31, aL: -1.16, bL: -1.02 });
      person(g, 'boy', { x: 262, s: .92, nod: -.2 + breathe(t, 2), aR: -.2, bR: -.4 });
    } },
    boy: { m: 'day', draw(g, { t }) { tree(g, 900, GROUND, breathe(t) * .4, .86); person(g, 'boy', { x: 420, s: 1.5, nod: -.06 + breathe(t), aR: -.25, bR: -.5 }); } },
    yagna: { m: 'day', draw(g, { t }) {
      tree(g, 960, GROUND, breathe(t) * .4, .92);
      altar(g, 560, GROUND, 0, 1.05); flames(g, 560, GROUND - 92, 1.35, t);
      person(g, 'father', { x: 236, s: 1.36, sit: 1, nod: breathe(t), aR: -1.15 + .1 * sway(t, 1.8), bR: -.35, aL: -.5, bL: -.8 });
    } },
    cows: { m: 'day', draw(g, { t, d }) {
      const x = mix(1500, 640, seg(t, 0, d * .8));
      hills(g, 540, GROUND, 0, .9);
      for (const [i, o] of [[0, 0], [1, 420], [2, 800]]) cow(g, x + o, GROUND + 8, .014 * sway(t, 2.4, i * 2), 1.02, -1);
      person(g, 'father', { x: 170, s: 1.22, nod: breathe(t), aR: -1.35, bR: -.2 });
    } },
    ask: { m: 'day', draw(g, { t }) {
      altar(g, 900, GROUND, 0, .9); flames(g, 900, GROUND - 78, .95, t);
      person(g, 'father', { x: 754, s: 1.42, f: -1, nod: -.04 + breathe(t), aR: -.3, bR: -.5 });
      rod(g, 300, 980, 300, 1400); person(g, 'boy', { x: 290, s: 1.02, nod: -.22 + breathe(t, 1), aR: mix(-.2, -1.35, seg(t, 1.6, 2.6)), bR: mix(-.3, -.75, seg(t, 1.6, 2.6)) });
    } },
    ask2: { m: 'dusk', draw(g, { t, d }) { // each asking, he is one step closer
      const k = seg(t, d * .3, d * .42) + seg(t, d * .66, d * .78);
      person(g, 'father', { x: 806, s: 1.46, f: 1, nod: .1 + breathe(t), aR: -.2, bR: -.4 });
      person(g, 'boy', { x: 210 + k * 118, s: 1.02, nod: -.24, walk: (k % 1) > .02 ? k * 9 : null, aR: -1.2 - .15 * k, bR: -.6 });
    } },
    curse: { m: 'anger', draw(g, { t, d }) {
      const k = seg(t, d * .28, d * .36), sh = k * (still ? 0 : Math.sin(t * 42) * 7 * Math.max(0, 1 - (t - d * .36) * .9));
      flames(g, 540, GROUND, 1 + k * 3.4, t);
      person(g, 'father', { x: 700 + sh, s: 1.5 + k * .34, f: -1, lean: k * .1, nod: k * .06, aR: mix(-.4, -1.85, k), bR: mix(-.5, .1, k), aL: k * .6 });
      person(g, 'boy', { x: 290 - k * 30, s: 1, lean: -k * .14, nod: -.1, aR: -.2, bR: -.3 });
    } },
    walk: { m: 'dusk', draw(g, { t, d }) {
      const p = t * 90; for (const i of [-1, 0, 1]) hills(g, 540 - (p * .35) % 1800 + i * 1800, GROUND, 0, 1);
      moon(g, 820, 330, 74); for (let i = 0; i < 4; i++) tree(g, 1240 - ((p + i * 640) % 2560), GROUND, 0, .5 + .1 * (i % 2));
      person(g, 'boy', { x: 520, s: 1.12, walk: t * 4.4, nod: .02 * sway(t, 8.8), aR: -.3 + .3 * sway(t, 4.4), bR: -.4, aL: -.3 * sway(t, 4.4) });
    } },
    door: { m: 'night', draw(g, { t }) {
      stars(g, t); door(g, 650, GROUND, 0, 1.3); gate(g, 650, GROUND, 0, 1.3);
      person(g, 'boy', { x: mix(-60, 238, seg(t, 0, 1.7)), s: .82, walk: t < 1.7 ? t * 6 : null, nod: -.3 * seg(t, 1.7, 2.4), aR: -.2, bR: -.4 });
    } },
    wait1: { m: 'night', draw(g, { t, d }) {
      stars(g, t); moon(g, mix(180, 480, t / d), mix(470, 260, t / d), 66); door(g, 756, GROUND, 0, 1.2); gate(g, 756, GROUND, 0, 1.2);
      person(g, 'boy', { x: 250, s: 1.02, sit: 1, f: 1, nod: breathe(t), aR: -.55, bR: -.7, aL: -.3, bL: -.8 });
    } },
    wait2: { m: 'deep', draw(g, { t, d }) {
      stars(g, t); const a = mix(Math.PI * 1.15, Math.PI * 1.85, t / d); moon(g, 400 + Math.cos(a) * 380, 760 + Math.sin(a) * 500, 60); door(g, 756, GROUND, 0, 1.2); gate(g, 756, GROUND, 0, 1.2);
      person(g, 'boy', { x: 250, s: 1.02, sit: 1, nod: .2 + breathe(t), lean: .04, aR: -.55, bR: -.7, aL: -.3, bL: -.8 });
    } },
    return: { m: 'deep', draw(g, { t, d }) {
      stars(g, t); hills(g, 540, GROUND, 0, 1.1); const k = seg(t, 0, d), x = mix(1000, 760, k), s = mix(.26, .5, k), b = .02 * sway(t, 4);
      at(g, x, GROUND - 30, b, s, -1, () => { person(g, 'yama', { x: -20, y: -262, s: 1.15, sit: 1, grim: 1, mace: 1, aR: -.8, bR: -.5 }); buffalo(g); });
      person(g, 'boy', { x: 196, s: 1.04, sit: 1, nod: -.12 * seg(t, d * .5, d * .8), aR: -.55, bR: -.7, aL: -.3, bL: -.8 });
    } },
    yama: { m: 'grave', draw(g, { t, d }) { // he fills the cloth
      const k = seg(t, 0, d * .9), b = .012 * sway(t, 3);
      at(g, 640, GROUND + 60, b, mix(1, 1.12, k), -1, () => { person(g, 'yama', { x: -20, y: -262, s: 1.2, sit: 1, grim: 1, mace: 1, aR: -.8, bR: -.5 }); buffalo(g); });
    } },
    bow: { m: 'court', draw(g, { t }) {
      const k = seg(t, 2.4, 4.4); gate(g, 1010, GROUND, 0, 1.05);
      person(g, 'yama', { x: 742, s: 1.38, f: -1, lean: k * .34, nod: k * .2, aR: mix(-.1, -0.51, k), bR: mix(-.2, -2.31, k), aL: mix(.1, -1.16, k), bL: mix(-.2, -1.02, k) });
      person(g, 'boy', { x: 220, s: 1, nod: -.12, sit: 0, aR: -.2, bR: -.4 });
    } },
    boons: { m: 'court', draw(g, { t }) {
      person(g, 'yama', { x: 760, s: 1.38, f: -1, nod: .06 + breathe(t), aR: -1.5, bR: -.4 }); person(g, 'boy', { x: 210, s: 1, nod: -.24 + breathe(t, 1), aR: -.3, bR: -.6 });
      for (let i = 0; i < 3; i++) { const k = seg(t, .4 + i * .7, 1.1 + i * .7); if (k > 0) boon(g, 150 + i * 165, 380 + 22 * sway(t, 1.4, i) + (1 - k) * 160, k, t, 1); }
    } },
    boon1: { m: 'dusk', draw(g, { t }) {
      const k = seg(t, 3.2, 5.2); tree(g, 540, GROUND, 0, .98); boons3(g, t, 0);
      person(g, 'father', { x: 790, s: 1.38, f: -1, nod: k * .16, lean: k * .08, aR: mix(-.3, -1.25, k), bR: mix(-.4, -.15, k) }); person(g, 'boy', { x: mix(130, 330, k), s: 1, walk: k > 0 && k < 1 ? t * 6 : null, nod: -.16, aR: mix(-.2, -1.3, k), bR: -.3 });
    } },
    boon2: { m: 'riches', draw(g, { t }) {
      altar(g, 540, GROUND, 0, 1.15); flames(g, 540, GROUND - 100, 2.1 + .2 * sway(t, 1), t); boons3(g, t, 1);
      person(g, 'yama', { x: 860, s: 1.38, f: -1, nod: breathe(t), aR: -1.45, bR: -.3 }); person(g, 'boy', { x: 190, s: .98, nod: -.16, aR: -1.2, bR: -.4 });
    } },
    third: { m: 'court', draw(g, { t }) {
      boons3(g, t, 2); person(g, 'yama', { x: 770, s: 1.38, f: -1, nod: .06 + breathe(t), aR: -.5, bR: -.7 }); person(g, 'boy', { x: 250, s: 1.06, nod: -.26 + breathe(t, 1), aR: mix(-.2, -1.5, seg(t, 3, 4.4)), bR: -.5 });
    } },
    question: { m: 'deep', draw(g, { t, d, n, u }) { // one figure: there, and not there
      const v = n ? .5 : mix(1, .12, .5 - .5 * Math.cos(seg(t, 1.6, 2.4) * Math.PI)) ; stars(g, t, 60);
      g.globalAlpha = n ? .18 : v < .2 ? .16 + .5 * Math.abs(sway(t, .9)) : v; person(g, 'father', { x: 640, y: GROUND - 70, s: 1.7, sit: 1, f: -1, nod: breathe(t), aR: -.5, bR: -.8, aL: -.4, bL: -.8 }); g.globalAlpha = 1;
      person(g, 'boy', { x: 190, s: .98, nod: -.14, aR: -.9, bR: -.5 });
    } },
    fade: { m: 'grave', draw(g, { t, d }) { const k = seg(t, 0, d); at(g, 500, 1580, 0, mix(2.7, 3.1, k), 1, () => { yamaTorso(g, 0, -200); (t < d * .55 ? yamaSmile : yamaGrim)(g, 4, -198, mix(0, .1, k)); }); } },
    refuse: { m: 'grave', draw(g, { t, n }) {
      person(g, 'yama', { x: 760, s: 1.38, grim: 1, f: n === 1 ? 1 : -1, nod: .1 + breathe(t), aR: n === 1 ? -.3 : -1.7, bR: n === 1 ? -.4 : -.7 }); person(g, 'boy', { x: 250, s: 1.04, nod: -.24, aR: n === 2 ? -1.3 : -.3, bR: -.6 });
    } },
    gold: { m: 'riches', draw(g, { t, n, u }) {
      const k = n ? seg(u, 0, .9) : 0, k2 = n ? seg(u, .6, 1.4) : 0, k3 = n ? seg(u, 1.4, 2.1) : 0;
      elephant(g, mix(1500, 820, k2), GROUND - 10, .012 * sway(t, 3), 1.28, -1); horse(g, mix(-500, 190, k3), GROUND - 20, .02 * sway(t, 5), 1);
      coins(g, 470, mix(1700, GROUND, k), 0, 1.25); person(g, 'boy', { x: 470, y: GROUND - 196 * k, s: .72, nod: -.1, aR: -.2, bR: -.3 });
      for (let i = 0; i < 26 && n; i++) { const y = ((u * 420 + rnd(i) * 1500) % 1500) - 100; g.fillStyle = 'rgba(180,110,10,.8)'; g.beginPath(); g.ellipse(rnd(i + 40) * 1080, y, 15, 15 * Math.abs(sway(t, 5, i)) + 2, 0, 0, TAU); g.fill(); }
      if (!n) person(g, 'yama', { x: 790, s: 1.38, f: -1, nod: .1, aR: -1.6, bR: -.2 });
    } },
    land: { m: 'day', draw(g, { t }) { palace(g, 580, GROUND - 60 + (1 - seg(t, 0, 1)) * 500, 0, 1.62); person(g, 'boy', { x: 300, s: .66, nod: -.2, aR: -.2 }); } },
    life: { m: 'calm', draw(g, { t }) {
      wheel(g, 540, 640, still ? 0 : t * .5, 1.45); person(g, 'boy', { x: 540, y: GROUND - 120, s: 1.02, sit: 1, nod: breathe(t), aR: -.5, bR: -.7, aL: -.3, bL: -.8 });
    } },
    choice: { m: 'riches', draw(g, { t }) {
      const p = [[305, 380], [775, 380], [305, 800], [775, 800]]; const b = (i) => 14 * sway(t, 1.3, i * 1.7);
      coins(g, p[0][0], p[0][1] + 90 + b(0), 0, .9); palace(g, p[1][0], p[1][1] + 110 + b(1), 0, .56); wheel(g, p[2][0], p[2][1] + b(2), still ? 0 : t * .4, .6); boon(g, p[3][0], p[3][1] + b(3), 1, t, 1.35);
    } },
    reject: { m: 'calm', draw(g, { t, n, u }) { // the riches slide away; he stays
      const k = seg(t, 1.6, 5.5); elephant(g, mix(780, 1700, k), GROUND, .012 * sway(t, 3), 1.15, 1); horse(g, mix(190, -600, k), GROUND, 0, .95, -1); coins(g, 900, mix(GROUND, 1720, k), 0, 1);
      person(g, 'boy', { x: 500, s: mix(1.1, 1.42, seg(t, 3, 7)), nod: -.08 + breathe(t), aR: mix(-.2, -1.5, seg(t, 4.4, 5.4)), bR: mix(-.3, -.1, seg(t, 4.4, 5.4)) });
    } },
    yield: { m: 'court', draw(g, { t, n }) { person(g, 'yama', { x: 750, s: 1.38, f: -1, grim: !n && t < 2.4, lean: .1 * seg(t, 2.4, 4), nod: .08 + breathe(t), aR: mix(-.2, -1.2, seg(t, 3, 4.4)), bR: -.6 }); person(g, 'boy', { x: 230, s: 1.02, nod: -.26, aR: -.3, bR: -.5 }); } },
    teach: { m: 'calm', draw(g, { t, n, u }) {
      tree(g, 540, GROUND, breathe(t) * .3, 1.1);
      person(g, 'yama', { x: 800, s: 1.5, sit: 1, f: -1, nod: .1 + breathe(t), aR: -1.25, bR: -.7, aL: -.4, bL: -.8 });
      if (n === 1) g.globalAlpha = 1 - .75 * seg(u, .2, 2) + .75 * seg(u, 3, 4);
      person(g, 'boy', { x: 236, s: 1.08, sit: 1, nod: -.14 + breathe(t, 1), aR: -.6, bR: -1.4, aL: -.5, bL: -1.3 }); g.globalAlpha = 1;
    }, over(g, { t, n }) { if (n >= 1) flame(g, 240, GROUND - 190, .62, t + 2, seg(n > 1 ? 9 : t, 0, 1)); } },
    parade: { m: 'day', draw(g, { t, n, u }) {
      const k = [seg(t, .2, 1.4), seg(t, .8, 2), seg(t, 1.4, 2.6)], out = n > 1 ? seg(u, 1.2, 3) : 0; g.globalAlpha = 1 - out;
      person(g, 'yama', { x: 812, y: GROUND + (1 - k[2]) * 700, s: 1.38, f: -1, nod: breathe(t) }); person(g, 'father', { x: 212, y: GROUND + (1 - k[0]) * 700, s: 1.24, nod: breathe(t, 2) }); person(g, 'boy', { x: 460, y: GROUND + (1 - k[1]) * 700, s: .96, nod: breathe(t, 4) }); g.globalAlpha = 1;
    } },
    reveal: { m: 'day', raw: true, draw() {} }, you: { m: 'day', raw: true, draw() {} },
  };
  function boon(g, x, y, k, t, s) { g.save(); g.globalAlpha *= k; g.translate(x, y); g.scale(s, s); lotus(g); g.restore(); }
  const lotus = piece([-90, -90, 180, 170], (k) => { for (const a of [-1.15, 1.15, -.6, .6, 0]) { k.c.save(); k.c.rotate(a); k.fill('M0,40 C-36,10 -30,-44 0,-80 C30,-44 36,10 0,40Z', '#d14a5c', 4); k.dots([[0, 10], [0, -50]], 5, 4.4); k.c.restore(); } });
  function boons3(g, t, used) { for (let i = 0; i < 3; i++) { g.globalAlpha = i < used ? .25 : 1; boon(g, 160 + i * 140, 220 + 10 * sway(t, 1.4, i), 1, t, i === used ? 1.05 : .72); } g.globalAlpha = 1; }

  // the last two scenes: the cloth goes up and the lamp that made every shadow is standing there
  function finale(g, key, c, L, R) {
    const { t, n, u } = c, you = key === 'you';
    g.fillStyle = '#12060a'; g.fillRect(L, 0, R - L, 1340);
    const lift = you ? 1 : seg(t, .1, 2.6), z = you ? 1 : mix(.62, 1, seg(t, 1, 6));
    const gy = 900, gr = g.createRadialGradient(540, gy - 90, 10, 540, gy - 90, 780); gr.addColorStop(0, 'rgba(240,140,50,.62)'); gr.addColorStop(.4, 'rgba(150,52,24,.34)'); gr.addColorStop(1, 'rgba(18,6,10,0)'); g.fillStyle = gr; g.fillRect(L, 0, R - L, 1340);
    if (!you) { // puppets hanging, seen from the working side of the cloth
      const h = n ? 1 - seg(u, .2, 1.6) * .82 : 1; g.save(); g.globalAlpha = h * seg(t, .6, 2);
      const lim = { aR: .06, bR: .05, aL: -.06, bL: 0, nod: .22 };
      rod(g, 170, 0, 170, 560); rod(g, 912, 0, 912, 420); person(g, 'yama', { x: 912, y: 1130 + (n ? seg(u, .2, 1.6) * 260 : 0), s: 1.12, f: -1, ...lim, lean: .03 * sway(t, 1.1) }); person(g, 'boy', { x: 176, y: 1130 + (n ? seg(u, .2, 1.6) * 260 : 0), s: .96, ...lim, lean: .04 * sway(t, 1.3, 1) }); g.restore();
    } else { // someone sitting, facing you; the lamp is where the heart is
      const k = seg(t, .3, 2.6); g.globalAlpha = k; g.fillStyle = '#26090c'; g.strokeStyle = 'rgba(255,176,84,.75)'; g.lineWidth = 5;
      const p = new Path2D('M540,250 C632,250 664,330 654,418 C668,418 670,462 648,476 C640,528 616,560 598,580 C598,628 616,648 664,664 C760,690 832,716 852,800 C876,900 884,1010 902,1090 C960,1130 1040,1180 1040,1250 C1040,1330 40,1330 40,1250 C40,1180 120,1130 178,1090 C196,1010 204,900 228,800 C248,716 320,690 416,664 C464,648 482,628 482,580 C464,560 440,528 432,476 C410,462 412,418 426,418 C416,330 448,250 540,250Z'); g.fill(p); g.stroke(p);
      const q = g.createRadialGradient(540, 880, 10, 540, 880, 400); q.addColorStop(0, `rgba(255,170,70,${.75 * k})`); q.addColorStop(1, 'rgba(255,120,30,0)'); g.save(); g.clip(p); g.fillStyle = q; g.fillRect(0, 280, 1080, 1060); g.restore(); g.globalAlpha = 1;
    }
    if (!you) lampStand(g, 540, mix(FL.y, gy, seg(t, .6, 5)) + 6, 1.15 * z * 1.6); else { g.globalAlpha = 1 - seg(t, 0, 1.4); lampStand(g, 540, gy + 6, 1.84); g.globalAlpha = 1; }
    flame(g, 540, you ? gy : mix(FL.y, gy, seg(t, .6, 5)), (you ? 2 : 2 * z), t, 1);
    if (lift < 1) { g.save(); g.translate(0, -lift * 1360); cloth(g, MOOD.day, t, 0, L, R); overlay(g, t, L, R); valance(g, L, R, 1318); g.restore(); }
  }
  function valance(g, L, R, y) { g.fillStyle = '#7d1420'; g.fillRect(L, y - 26, R - L, 40); g.fillStyle = '#e9b23c'; for (let x = Math.floor(L / 40) * 40; x < R; x += 40) { g.beginPath(); g.arc(x, y - 6, 6, 0, TAU); g.fill(); } }
  function pelmet(g, L, R) { // the cloth hem across the top of the stage
    g.fillStyle = '#7d1420'; g.beginPath(); g.moveTo(L, 0); for (let x = Math.floor(L / 120) * 120; x < R + 120; x += 120) { g.lineTo(x, 66); g.quadraticCurveTo(x + 60, 122, x + 120, 66); } g.lineTo(R, 0); g.fill();
    g.strokeStyle = '#e9b23c'; g.lineWidth = 5; g.beginPath(); for (let x = Math.floor(L / 120) * 120; x < R + 120; x += 120) { g.moveTo(x, 62); g.quadraticCurveTo(x + 60, 118, x + 120, 62); } g.stroke(); g.fillStyle = '#e9b23c'; for (let x = Math.floor(L / 120) * 120; x < R + 120; x += 120) { g.beginPath(); g.arc(x, 72, 9, 0, TAU); g.fill(); g.beginPath(); g.arc(x + 60, 66, 7, 0, TAU); g.fill(); }
  }

  /** c = {key, prev, t, d, n, u, T}. Draws one frame into g, already scaled to the world; L..R is the visible width. */
  function frame(g, c, L, R) {
    const s = S[c.key]; g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#12060a'; g.fillRect(L, 0, R - L, 1920);
    if (s.raw) finale(g, c.key, c, L, R);
    else {
      const k = seg(c.t, 0, .9), A = MOOD[s.m], B = c.prev && S[c.prev] ? MOOD[S[c.prev].m] : A, m = A.map((h, i) => blend(B[i], h, k));
      cloth(g, m, c.T, 0, L, R);
      g.save(); g.beginPath(); g.rect(L, 0, R - L, 1332); g.clip();
      // a puppet brought to the cloth starts big and faint and lands sharp, as a real shadow does
      const a = seg(c.t, 0, .5), z = mix(1.16, 1, seg(c.t, 0, .75)); g.translate(FL.x, FL.y); g.scale(z, z); g.translate(-FL.x, -FL.y);
      g.globalCompositeOperation = 'multiply'; MG = g;
      layer(g, a, () => s.draw(LG, c), L, R); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
      if (s.over) s.over(g, c);
      if (s.diya) { g.fillStyle = '#7a3516'; g.strokeStyle = INK; g.lineWidth = 4; const p = new Path2D('M494,1204 C500,1252 580,1252 586,1204 C560,1214 520,1214 494,1204Z'); g.fill(p); g.stroke(p); }
      g.restore(); g.save(); g.globalCompositeOperation = 'multiply'; ground(g); g.restore();
      overlay(g, c.T, L, R); flame(g, FL.x, FL.y, 1, c.T); valance(g, L, R, 1322);
    }
    pelmet(g, L, R);
  }
  // Puppets are drawn normally on a clear layer, then the whole layer is multiplied onto the light.
  let LC, LG;
  function layer(g, a, draw, L, R) {
    const tr = g.getTransform(), cv = g.canvas; if (!LC) { LC = document.createElement('canvas'); LG = LC.getContext('2d'); }
    if (LC.width !== cv.width || LC.height !== cv.height) { LC.width = cv.width; LC.height = cv.height; }
    LG.setTransform(1, 0, 0, 1, 0, 0); LG.globalAlpha = 1; LG.clearRect(0, 0, LC.width, LC.height); LG.setTransform(tr); LG.lineJoin = LG.lineCap = 'round';
    draw(); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = a; g.drawImage(LC, 0, 0); g.restore();
  }
  /** Between parts: nothing but the lamp, exactly where it always is. */
  function lone(g, T, L, R) { g.globalAlpha = 1; g.fillStyle = '#12060a'; g.fillRect(L, 0, R - L, 1920); flame(g, FL.x, FL.y, 1, T); pelmet(g, L, R); }
  /** Another story's puppets and scenes: Art.extend((kit) => ({ cast, scenes })). See ../diary/scenes.js. */
  function extend(make) {
    const kit = { piece, at, rod, person, torso, legPiece, lapPiece, armPiece, FACE, INK, GROUND, TAU, seg, mix, clamp, rnd, sway, breathe, tree, hills, horse, coins, moon, stars, flame };
    const { cast, scenes } = make(kit); Object.assign(CAST, cast); for (const k in scenes) S[k] = { diya: true, ...scenes[k] };
  }
  return { extend, frame, lone, scenes: Object.keys(S), calm(v) { still = v; } };
})();
if (typeof window !== 'undefined') window.Art = Art;
