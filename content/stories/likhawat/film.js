/* Turns still pictures into moving shots. Each picture comes with a depth map, so the camera can really drift past the people instead of
   just zooming. Light flickers, petals and dust fall in front, and it is graded and grained like film. Pure function of time, like art.js. */
(() => {
  const W = 1080, H = 1920, DIR = '../../likhawat/pictures/', pic = {}, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = (x) => { const k = clamp(x); return k * k * (3 - 2 * k); };
  // which picture, per beat: [name, camera {z: zoom from-to, x/y: drift from-to, f: focus point}, light, what floats in front]
  const CUT = {
    left: [[0, 'left', { z: [1.2, 1.42], x: [-.5, .5], y: [.2, -.2], f: [.5, .22] }, 'fire', 'petal']],
    stir: [[0, 'stir', { z: [1.22, 1.08], x: [1, -1], y: [0, 0], f: [.5, .45] }, 'lamp', ''], [1, 'calm', { z: [1.03, 1.22], x: [-.4, .4], y: [0, -.2], f: [.5, .34] }, 'lamp', 'petal']],
    call: [[0, 'hisphone', { z: [1.05, 1.14], x: [-.8, .8], y: [0, 0], f: [.5, .35] }, 'lamp', 'dust'], [2, 'call', { z: [1.05, 1.16], x: [.8, -.8], y: [.2, 0], f: [.5, .4] }, 'lamp', 'dust']],
    gossip: [[0, 'gossip', { z: [1.06, 1.16], x: [.8, -.6], y: [0, 0], f: [.5, .38] }, 'lamp', '']],
    doubt: [[0, 'doubt', { z: [1.03, 1.2], x: [-.3, .3], y: [0, 0], f: [.5, .4] }, 'fire', '']],
    enter: [[0, 'enter', { z: [1.03, 1.26], x: [-.3, .3], y: [0, 0], f: [.5, .45] }, 'lamp', 'dust']],
    mehndi: [[0, 'mehndi', { z: [1.12, 1.12], x: [-1, 1], y: [.3, -.3], f: [.5, .5] }, 'lamp', 'dust']],
    mirror: [[0, 'mirror', { z: [1.03, 1.12], x: [0, 0], y: [0, 0], f: [.5, .4] }, 'lamp', 'dust']],
    paper: [[0, 'paper', { z: [1.05, 1.3], x: [.4, -.4], y: [.3, 0], f: [.5, .5] }, 'lamp', 'dust']],
    open: [[0, 'open', { z: [1.12, 1.3], x: [-.4, .4], y: [0, 0], f: [.5, .3] }, 'lamp', ''], [1, 'face', { z: [1.04, 1.16], x: [.3, -.3], y: [0, 0], f: [.5, .36] }, 'lamp', '']],
    mother: [[0, 'open', { z: [1.5, 1.68], x: [0, 0], y: [0, 0], f: [.5, .3] }, 'lamp', ''], [1, 'mother', { z: [1.02, 1.3], x: [0, 0], y: [0, 0], f: [.5, .32] }, 'fire', '']],
  };
  const SHAKE = { open: 1, mother: .6 };
  let gl, prog, loc, glc;
  const tex = (im) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
  const load = (src) => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => no(new Error('no picture ' + src)); im.src = src; });
  async function ready() {
    glc = document.createElement('canvas'); glc.width = W; glc.height = H; gl = glc.getContext('webgl', { preserveDrawingBuffer: true }); if (!gl) throw new Error('no webgl');
    const sh = (type, s) => { const o = gl.createShader(type); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, 'attribute vec2 p; varying vec2 v; void main(){ v = p*.5+.5; gl_Position = vec4(p,0.,1.); }'));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, `precision highp float; varying vec2 v; uniform sampler2D im, dm; uniform vec2 f, cam; uniform float z, glow; uniform vec3 warm;
      void main(){ vec2 u = f + (v-f)/z, q = u; for (int i=0;i<8;i++) q = u + cam*(texture2D(dm,q).r-.55);       // look for the point that lands here
        float d = texture2D(dm,q).r; vec3 c = texture2D(im,q).rgb; c *= 1. + glow*warm*(.35+.65*d);               // near things catch more of the firelight
        c = mix(c, c*c*(3.-2.*c), .22); c = mix(c, c*vec3(1.04,1.,.95), .6); vec2 e = v-.5; c *= 1.-.55*smoothstep(.32,.86,length(e*vec2(.95,.88))); gl_FragColor = vec4(c,1.); }`));
    gl.linkProgram(prog); gl.useProgram(prog); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(prog, 'p'), 2, gl.FLOAT, false, 0, 0);
    loc = Object.fromEntries(['im', 'dm', 'f', 'cam', 'z', 'glow', 'warm'].map((n) => [n, gl.getUniformLocation(prog, n)]));
    for (const n of new Set(Object.values(CUT).flat().map((c) => c[1]))) pic[n] = { im: tex(await load(`${DIR}${n}.jpg`)), dm: tex(await load(`${DIR}${n}.depth.jpg`)) };
    await document.fonts.load('700 80px "Kalam"', 'तुमसे');
  }
  const rnd = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
  function floats(g, kind, T) {
    const n = kind === 'petal' ? 16 : 34; g.save();
    for (let i = 0; i < n; i++) {
      const s = .4 + rnd(i, 1) * 1.1, sp = kind === 'petal' ? 90 + 90 * s : -14 * s, y = ((rnd(i, 2) * 2200 + T * sp) % 2200 + 2200) % 2200 - 140, x = rnd(i, 3) * W + Math.sin(T * (.6 + rnd(i, 4)) + i) * 46 * s;
      if (kind === 'petal') { g.globalAlpha = .55 + .35 * rnd(i, 7); g.save(); g.translate(x, y); g.rotate(T * (rnd(i, 5) - .5) * 3 + i); g.scale(1, .35 + .5 * Math.abs(Math.sin(T * 1.7 + i))); g.filter = s > 1.15 ? 'blur(5px)' : 'blur(1px)'; g.fillStyle = rnd(i, 6) > .5 ? '#e8871e' : '#b3202c'; g.beginPath(); g.ellipse(0, 0, 13 * s, 9 * s, 0, 0, 7); g.fill(); g.restore(); } else { g.globalAlpha = (.12 + .25 * rnd(i, 7)) * (.6 + .4 * Math.sin(T * 1.3 + i * 2)); g.fillStyle = '#ffe0ad'; g.beginPath(); g.arc(x, y, 2.2 * s, 0, 7); g.fill(); }
    }
    g.restore();
  }
  let noise; const grain = (g, T) => { if (!noise) noise = [0, 1, 2, 3].map((k) => { const c = document.createElement('canvas'); c.width = c.height = 360; const x = c.getContext('2d'), d = x.createImageData(360, 360); for (let i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = 255 * rnd(i, k + 9); d.data[i + 3] = 255; } x.putImageData(d, 0, 0); return c; }); g.save(); g.globalAlpha = .07; g.globalCompositeOperation = 'overlay'; g.fillStyle = g.createPattern(noise[Math.floor(T * 15) % 4], 'repeat'); g.fillRect(0, 0, W, H); g.restore(); };
  // her message, in lipstick, written on as he reads it
  function lipstick(g, k, box) {
    const L = ['तुमसे प्यार है।', 'इसीलिए', 'जा रही हूँ।']; g.save(); g.translate(box.x, box.y); g.rotate(-.05); g.font = `700 ${box.s}px "Kalam"`; g.textAlign = 'center';
    L.forEach((s, i) => { const q = clamp(k * L.length - i); if (!q) return; const w = g.measureText(s).width, y = i * box.s * 1.22; g.save(); g.beginPath(); g.rect(-w / 2 - 20, y - box.s * 1.2, (w + 40) * q, box.s * 1.8); g.clip(); g.fillStyle = 'rgba(60,0,10,.45)'; g.fillText(s, 4, y + 5); g.fillStyle = '#c40d30'; g.fillText(s, 0, y); g.globalAlpha = .22; g.fillStyle = '#ff9fb0'; g.fillText(s, -1.5, y - 2); g.restore(); }); g.restore();
  }
  let BOX = { x: 400, y: 880, s: 108 };
  function frame(g, o) { // o.beats = when each caption of this shot starts, in the shot's own seconds
    const list = CUT[o.key], i = Math.max(0, list.findLastIndex((c) => o.b >= c[0])), [from, name, cam, light, air] = list[i], st = from ? o.beats[from] - .1 : 0, en = i + 1 < list.length ? o.beats[list[i + 1][0]] - .1 : o.d, u = clamp((o.t - st) / (en - st)), k = u * .75 + ease(u) * .25, T = o.T, m = (a) => a[0] + (a[1] - a[0]) * k;
    const s = SHAKE[o.key] && name === 'open' ? .004 * SHAKE[o.key] : 0, jx = s * (Math.sin(T * 41) + Math.sin(T * 67 + 1)), jy = s * (Math.sin(T * 53 + 2) + Math.sin(T * 71)); const fl = light === 'fire' ? .1 * (Math.sin(T * 7.3) + Math.sin(T * 11.9 + 1) + .6 * Math.sin(T * 23)) : .025 * Math.sin(T * 2.1);
    const p = pic[name], z = m(cam.z) * (1 + .5 * Math.max(0, .12 - (o.t - st)) * (o.key === 'stir' || name === 'mother' ? 1 : 0)); // a tiny punch on the hard cuts
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, p.im); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, p.dm); gl.uniform1i(loc.im, 0); gl.uniform1i(loc.dm, 1);
    gl.uniform2f(loc.f, cam.f[0], 1 - cam.f[1]); gl.uniform2f(loc.cam, m(cam.x) * .022 + jx, m(cam.y) * .016 + jy); gl.uniform1f(loc.z, z); gl.uniform1f(loc.glow, fl); gl.uniform3f(loc.warm, 1, .62, .28); gl.drawArrays(gl.TRIANGLES, 0, 3); g.drawImage(glc, 0, 0);
    if (name === 'mirror' && o.beats[1]) { const a = (o.t - o.beats[1]) / 2.1; g.save(); const f = cam.f; g.translate(f[0] * W, f[1] * H); g.scale(z, z); g.translate(-f[0] * W, -f[1] * H); if (a > 0) lipstick(g, clamp(a), BOX); g.restore(); }
    if (air) floats(g, air, T); grain(g, T);
    const lo = g.createLinearGradient(0, 1240, 0, 1680); lo.addColorStop(0, 'rgba(12,4,8,0)'); lo.addColorStop(1, 'rgba(12,4,8,.6)'); g.fillStyle = lo; g.fillRect(0, 1240, W, 680);
    if (o.key === 'enter' && o.t < .35) { g.fillStyle = `rgba(0,0,0,${1 - o.t / .35})`; g.fillRect(0, 0, W, H); } // the noise of the wedding shuts behind him
  }
  /* The moving version: likhawat/cut.py has already cut the acted shots to the voice, one picture per frame. This lays the rest on top. */
  const AIR = { left: 'petal', stir: 'petal', enter: 'dust', mehndi: 'dust', mirror: 'dust', paper: 'dust', mother: 'dust', again: 'dust', shop: 'dust', phone: 'dust', train: 'dust' }; let now, from;
  const roll = async (T) => { now = await load(`${from}${String(Math.round(T * 30)).padStart(5, '0')}.jpg`); };
  // his mother's list, in her own hand: each line writes itself as he reads it out
  function letter(g, o) {
    const hers = o.key === 'deal', L = hers ? ['सौदा रद्द।'] : ['एक गाड़ी', '20 तोला सोना', 'दुकान के काग़ज़'], z = 1 + .06 * clamp(o.t / o.d); g.save(); g.filter = 'blur(16px) brightness(.55)'; g.drawImage(now, -40, -40, W + 80, H + 80); g.restore();
    g.save(); g.translate(540, 800); g.scale(z, z); g.rotate(-.035 + .003 * Math.sin(o.T * 9)); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 60; g.shadowOffsetY = 24; const p = g.createLinearGradient(-400, -480, 400, 480); p.addColorStop(0, '#f6e7c8'); p.addColorStop(1, '#dcc498'); g.fillStyle = p; g.fillRect(-410, -470, 820, 940); g.shadowColor = 'transparent';
    g.strokeStyle = 'rgba(120,85,45,.22)'; g.lineWidth = 3; for (let y = -330; y < 440; y += 96) { g.beginPath(); g.moveTo(-360, y); g.lineTo(360, y); g.stroke(); } g.fillStyle = 'rgba(90,60,30,.10)'; g.fillRect(-410, -4, 820, 5);
    g.textAlign = 'left'; g.fillStyle = '#1d2a5c'; g.font = '700 62px "Kalam"'; g.fillText(hers ? 'माँ जी,' : 'समधी जी,', -340, -345); g.font = '700 98px "Kalam"';
    if (o.key !== 'list' && !hers) { g.save(); g.filter = 'blur(24px)'; L.forEach((s, i) => g.fillText(s, -330, -140 + i * 192)); g.restore(); } else L.forEach((s, i) => { const k = clamp((o.t - (o.beats[i] ?? 9e9) + .1) / .55); if (!k) return; const y = -140 + i * 192, w = g.measureText(s).width; g.save(); g.beginPath(); g.rect(-350, y - 120, (w + 40) * k, 190); g.clip(); g.fillText(s, -330, y); g.restore(); });
    g.restore();
  }
  function clip(g, o) {
    if ((o.key === 'list' && o.b < 2) || (o.key === 'mother' && o.b < 1) || (o.key === 'recap' && o.b > 1) || (o.key === 'deal' && o.b < 1)) letter(g, o); // Part 1 shows only that it is a letter to the bride's father, in her hand
    else g.drawImage(now, 0, 0, W, H); if (o.key === 'mirror' && o.beats[1]) { const a = (o.t - o.beats[1]) / 2.1; if (a > 0) { const z = 1 + .08 * ease(clamp(o.t / o.d)); g.save(); g.translate(.6 * W, .35 * H); g.scale(z, z); g.translate(-.6 * W, -.35 * H); lipstick(g, clamp(a), BOX); g.restore(); } }
    if (AIR[o.key]) floats(g, AIR[o.key], o.T); grain(g, o.T); const lo = g.createLinearGradient(0, 1240, 0, 1680); lo.addColorStop(0, 'rgba(12,4,8,0)'); lo.addColorStop(1, 'rgba(12,4,8,.6)'); g.fillStyle = lo; g.fillRect(0, 1240, W, 680);
  }
  const clips = async (dir) => { from = dir; BOX = { x: 725, y: 985, s: 112 }; await document.fonts.load('700 80px "Kalam"', 'तुमसे'); };
  window.Film = { ready, frame, clips, clip, roll, box: (b) => { BOX = b; } };
})();
