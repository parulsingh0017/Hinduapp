// @ts-nocheck -- ported from a plain three.js sketch; typed at the boundary in Shrine3D.tsx
/* eslint-disable */
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/**
 * The 3D garbhagriha. Every object is modelled in code (no downloaded models).
 * opts.image: a painting URL to enshrine instead of the shivling.
 * opts.onAction(act): called when a ritual is done (by tap or by perform()).
 */
export function createShrine(canvas, opts = {}) {
  
  // ---------------------------------------------------------------------------
  // Renderer, scene, camera
  // ---------------------------------------------------------------------------
  {
    const probe = document.createElement('canvas');
    if (!(probe.getContext('webgl2') || probe.getContext('webgl'))) throw new Error('WebGL is not available here');
  }
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#0b0302');
  scene.fog = new THREE.Fog('#0b0302', 4.5, 9);
  
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.18; // a hint of reflection; the lamps do the real lighting
  
  const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 30);
  const LOOK = new THREE.Vector3(0, 0.82, 0);
  const CAM_DIST = 2.55;
  const CAM_Y = 1.12;
  
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.45, 0.4, 0.92);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  
  // ---------------------------------------------------------------------------
  // Small helpers: canvas textures and materials
  // ---------------------------------------------------------------------------
  function canvasTex(w, h, draw, repeat) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    if (repeat) {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(repeat[0], repeat[1]);
    }
    return t;
  }
  
  const rand = (a, b) => a + Math.random() * (b - a);
  
  const brass = new THREE.MeshStandardMaterial({ color: '#c8933a', metalness: 1, roughness: 0.32, envMapIntensity: 1.4 });
  const darkBrass = new THREE.MeshStandardMaterial({ color: '#7a5320', metalness: 1, roughness: 0.45 });
  const copper = new THREE.MeshStandardMaterial({ color: '#b5653a', metalness: 1, roughness: 0.3 });
  const blackStone = new THREE.MeshStandardMaterial({ color: '#141210', metalness: 0, roughness: 0.18 });
  const greyStone = new THREE.MeshStandardMaterial({ color: '#3b3632', metalness: 0, roughness: 0.55 });
  
  const floorTex = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#2a1a14';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) {
      g.fillStyle = `rgba(${rand(60, 110)},${rand(40, 70)},${rand(30, 50)},${rand(0.04, 0.12)})`;
      g.beginPath();
      g.arc(rand(0, w), rand(0, h), rand(1, 7), 0, Math.PI * 2);
      g.fill();
    }
    g.strokeStyle = 'rgba(10,5,3,0.55)';
    g.lineWidth = 3;
    for (let i = 0; i <= 4; i++) {
      g.beginPath();
      g.moveTo(0, (i * h) / 4);
      g.lineTo(w, (i * h) / 4);
      g.moveTo((i * w) / 4, 0);
      g.lineTo((i * w) / 4, h);
      g.stroke();
    }
  }, [3, 3]);
  
  const wallTex = canvasTex(512, 512, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, 0, h);
    grd.addColorStop(0, '#3a0d08');
    grd.addColorStop(1, '#5a160c');
    g.fillStyle = grd;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(214,160,70,0.13)';
    g.lineWidth = 2;
    for (let y = 0; y < h; y += 64) {
      for (let x = (y / 64) % 2 ? 32 : 0; x < w; x += 64) {
        g.beginPath();
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * Math.PI * 2;
          g.ellipse(x + Math.cos(a) * 9, y + Math.sin(a) * 9, 9, 4, a, 0, Math.PI * 2);
        }
        g.stroke();
      }
    }
  }, [3, 2]);
  
  const mandalaTex = canvasTex(1024, 1024, (g, w) => {
    const c = w / 2;
    const grd = g.createRadialGradient(c, c, 0, c, c, c);
    grd.addColorStop(0, '#5e1b0e');
    grd.addColorStop(1, '#2a0905');
    g.fillStyle = grd;
    g.fillRect(0, 0, w, w);
    g.strokeStyle = 'rgba(226,170,80,0.55)';
    for (let ring = 1; ring <= 7; ring++) {
      const r = ring * 64;
      g.lineWidth = ring % 2 ? 3 : 1.5;
      g.beginPath();
      g.arc(c, c, r, 0, Math.PI * 2);
      g.stroke();
      const n = 8 + ring * 4;
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2;
        g.save();
        g.translate(c + Math.cos(a) * (r - 30), c + Math.sin(a) * (r - 30));
        g.rotate(a);
        g.beginPath();
        g.ellipse(0, 0, 22, 8, 0, 0, Math.PI * 2);
        g.stroke();
        g.restore();
      }
    }
  });
  
  const curtainTex = canvasTex(256, 512, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, w, 0);
    for (let i = 0; i <= 8; i++) grd.addColorStop(i / 8, i % 2 ? '#7d0f12' : '#4a070a');
    g.fillStyle = grd;
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#c99a3c';
    g.fillRect(0, h - 26, w, 10);
    g.fillRect(0, h - 10, w, 4);
  });
  
  // Tripundra: three ash lines and a red bindu on the front of the linga.
  const lingaTex = canvasTex(1024, 512, (g, w, h) => {
    g.fillStyle = '#16120f';
    g.fillRect(0, 0, w, h);
    // the lathe's u runs around the stone; 0.75 faces the camera
    const cx = w * 0.75;
    g.strokeStyle = 'rgba(235,228,214,0.92)';
    g.lineCap = 'round';
    g.lineWidth = 16;
    for (let i = 0; i < 3; i++) {
      g.beginPath();
      g.moveTo(cx - 120, h * 0.52 + i * 34);
      g.lineTo(cx + 120, h * 0.52 + i * 34);
      g.stroke();
    }
    g.fillStyle = '#c4161c';
    g.beginPath();
    g.ellipse(cx, h * 0.57, 16, 20, 0, 0, Math.PI * 2);
    g.fill();
  });
  
  function lathe(points, mat, segs = 64) {
    const geo = new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), segs);
    return new THREE.Mesh(geo, mat);
  }
  
  // ---------------------------------------------------------------------------
  // The room
  // ---------------------------------------------------------------------------
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.38, metalness: 0 }));
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);
  
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(6, 4.4), new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.9 }));
  wall.position.set(0, 2.2, -1.5);
  scene.add(wall);
  
  const mandala = new THREE.Mesh(new THREE.CircleGeometry(0.95, 96), new THREE.MeshStandardMaterial({ map: mandalaTex, roughness: 0.6, metalness: 0.2 }));
  mandala.position.set(0, 1.2, -1.48);
  scene.add(mandala);
  
  // Carved brass arch (prabhavali) with small spires along it.
  const arch = new THREE.Group();
  const archTube = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.045, 16, 96, Math.PI), brass);
  arch.add(archTube);
  const archTube2 = new THREE.Mesh(new THREE.TorusGeometry(1.08, 0.022, 12, 96, Math.PI), darkBrass);
  arch.add(archTube2);
  for (let k = 0; k <= 22; k++) {
    const a = (k / 22) * Math.PI;
    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.13, 10), brass);
    spire.position.set(Math.cos(a) * 1.13, Math.sin(a) * 1.13, 0);
    spire.rotation.z = a - Math.PI / 2;
    arch.add(spire);
  }
  const kirti = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.28, 12), brass);
  kirti.position.set(0, 1.3, 0);
  arch.add(kirti);
  for (const s of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.2, 16), brass);
    leg.position.set(s * 0.98, -0.6, 0);
    arch.add(leg);
  }
  arch.position.set(0, 1.2, -1.32);
  scene.add(arch);
  
  // Velvet curtains, gathered in folds.
  function curtain(side) {
    const geo = new THREE.PlaneGeometry(0.9, 3.2, 48, 8);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const y = p.getY(i);
      const gather = 1 - (y + 1.6) / 3.2; // more folds near the tie-back
      p.setZ(i, Math.sin(x * 26) * 0.05 * (0.6 + gather));
    }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: curtainTex, roughness: 0.75, side: THREE.DoubleSide }));
    m.position.set(side * 1.45, 1.75, -1.0);
    m.rotation.y = -side * 0.35;
    return m;
  }
  scene.add(curtain(-1), curtain(1));
  
  // Top beam
  const beam = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.16, 0.25), darkBrass);
  beam.position.set(0, 2.72, -0.6);
  scene.add(beam);
  
  // ---------------------------------------------------------------------------
  // Garlands of marigold (instanced flowers along hanging curves)
  // ---------------------------------------------------------------------------
  // a marigold head: a dense pom-pom whose surface ruffles in tight folds; folds are shaded darker
  function makeMarigoldGeo(detail) {
    const g = new THREE.IcosahedronGeometry(1, detail);
    const pos = g.attributes.position;
    const col = new Float32Array(pos.count * 3);
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).normalize();
      const phi = Math.atan2(v.z, v.x);
      const th = Math.acos(THREE.MathUtils.clamp(v.y, -1, 1));
      const ruffle = 0.15 * Math.sin(19 * phi + 7 * th) * Math.sin(15 * th) + 0.07 * Math.sin(41 * phi - 3 * th) * Math.cos(27 * th) + 0.03 * Math.sin(73 * phi + 11 * th);
      const r = 1 + ruffle;
      pos.setXYZ(i, v.x * r, v.y * r * 0.74 + 0.06, v.z * r);
      const shade = THREE.MathUtils.clamp(0.72 + ruffle * 2.2 + (v.y > 0 ? 0.08 : -0.12), 0.35, 1);
      col[i * 3] = shade;
      col[i * 3 + 1] = shade;
      col[i * 3 + 2] = shade;
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.computeVertexNormals();
    return g;
  }
  // a rose: three rings of cupped petals opening upward, darker towards the heart
  function makeRoseGeo() {
    const parts = [];
    // [radius, petals, turn, opening (fraction of the sphere the cup keeps), outward tilt, lift]
    const rings = [
      [0.3, 3, 0.0, 0.62, 0.0, 0.12],
      [0.55, 4, 0.7, 0.55, 0.18, 0.06],
      [0.78, 5, 0.25, 0.5, 0.35, 0.0],
      [1.0, 5, 0.9, 0.46, 0.55, -0.08],
    ];
    for (const [rad, n, turn, start, tilt, lift] of rings) {
      for (let k = 0; k < n; k++) {
        // a cupped petal: a slice of the lower half of a sphere, so it opens upward like a bowl
        const petal = new THREE.SphereGeometry(rad, 10, 8, 0, ((Math.PI * 2) / n) * 1.05, Math.PI * start, Math.PI * (0.97 - start));
        const mid = (((Math.PI * 2) / n) * 1.05) / 2;
        petal.rotateY(-mid);
        petal.rotateZ(tilt); // outer petals lean outward
        petal.translate(0, lift, 0);
        petal.rotateY(turn + (k * Math.PI * 2) / n);
        const pp = petal.attributes.position;
        const c = new Float32Array(pp.count * 3);
        for (let i = 0; i < pp.count; i++) {
          const shade = 0.4 + 0.6 * (rad / 1.0) * (0.55 + 0.45 * Math.min(1, Math.max(0, (pp.getY(i) + rad) / rad)));
          c[i * 3] = shade;
          c[i * 3 + 1] = shade;
          c[i * 3 + 2] = shade;
        }
        petal.setAttribute('color', new THREE.BufferAttribute(c, 3));
        parts.push(petal.toNonIndexed());
      }
    }
    const merged = mergeGeometries(parts);
    merged.computeVertexNormals();
    return merged;
  }
  const marigoldGeo = makeMarigoldGeo(2);
  const marigoldMat = new THREE.MeshStandardMaterial({ roughness: 0.8, vertexColors: true });
  const garlandPoints = [];
  function swag(a, b, sag, n) {
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const p = new THREE.Vector3().lerpVectors(a, b, t);
      p.y -= Math.sin(t * Math.PI) * sag;
      garlandPoints.push(p);
    }
  }
  const topY = 2.62;
  const xs = [-1.7, -0.85, 0, 0.85, 1.7];
  for (let i = 0; i < xs.length - 1; i++) swag(new THREE.Vector3(xs[i], topY, -0.5), new THREE.Vector3(xs[i + 1], topY, -0.5), 0.32, 30);
  // hanging strands at the swag ends
  for (const x of xs) for (let i = 0; i < 14; i++) garlandPoints.push(new THREE.Vector3(x, topY - i * 0.045, -0.5));
  // ring of flowers around the base on the floor
  for (let i = 0; i < 90; i++) {
    const a = (i / 90) * Math.PI * 2;
    garlandPoints.push(new THREE.Vector3(Math.cos(a) * 0.82, 0.03, Math.sin(a) * 0.82));
    garlandPoints.push(new THREE.Vector3(Math.cos(a + 0.03) * 0.9, 0.03, Math.sin(a + 0.03) * 0.9));
  }
  const garlands = new THREE.InstancedMesh(marigoldGeo, marigoldMat, garlandPoints.length);
  const tmpM = new THREE.Matrix4();
  const tmpQ = new THREE.Quaternion();
  const tmpS = new THREE.Vector3();
  const tmpV = new THREE.Vector3();
  const marigoldColors = ['#ff8a00', '#ffb000', '#ff6a00', '#ffc21a'].map((c) => new THREE.Color(c));
  garlandPoints.forEach((p, i) => {
    const s = rand(0.03, 0.04);
    tmpQ.setFromEuler(new THREE.Euler(rand(0, 6), rand(0, 6), rand(0, 6)));
    tmpM.compose(p, tmpQ, tmpS.set(s, s * 0.8, s));
    garlands.setMatrixAt(i, tmpM);
    garlands.setColorAt(i, marigoldColors[i % 4]);
  });
  scene.add(garlands);
  
  // ---------------------------------------------------------------------------
  // The Shivling: stepped pedestal, yoni with spout, black stone linga
  // ---------------------------------------------------------------------------
  const shrine = new THREE.Group();
  shrine.add(
    lathe(
      [
        [0, 0],
        [0.66, 0],
        [0.66, 0.08],
        [0.6, 0.08],
        [0.6, 0.16],
        [0.55, 0.16],
        [0.55, 0.22],
        [0, 0.22],
      ],
      greyStone,
    ),
  );
  const ringGeo = (r) => new THREE.TorusGeometry(r, 0.012, 8, 96);
  for (const [r, y] of [
    [0.66, 0.08],
    [0.6, 0.16],
  ]) {
    const band = new THREE.Mesh(ringGeo(r), brass);
    band.rotation.x = Math.PI / 2;
    band.position.y = y;
    shrine.add(band);
  }
  // yoni: a lipped dish in brass
  const YONI_TOP = 0.36;
  const yoni = lathe(
    [
      [0, 0.22],
      [0.42, 0.22],
      [0.5, 0.27],
      [0.52, 0.33],
      [0.5, YONI_TOP],
      [0.44, YONI_TOP],
      [0.42, 0.33],
      [0, 0.33],
    ],
    brass,
    96,
  );
  shrine.add(yoni);
  // spout pointing to the devotee's left (north)
  const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.42, 20, 1, false, 0, Math.PI), brass);
  spout.rotation.z = Math.PI / 2;
  spout.rotation.y = Math.PI / 2;
  spout.position.set(-0.62, 0.32, 0);
  spout.rotation.x = Math.PI;
  shrine.add(spout);
  // linga
  const linga = lathe(
    [
      [0, 0.33],
      [0.17, 0.33],
      [0.18, 0.45],
      [0.18, 0.62],
      [0.165, 0.7],
      [0.12, 0.76],
      [0.06, 0.785],
      [0, 0.79],
    ],
    new THREE.MeshStandardMaterial({ map: lingaTex, metalness: 0, roughness: 0.16 }),
    96,
  );
  shrine.add(linga);
  scene.add(shrine);
  const usePainting = !!opts.image;
  if (usePainting) {
    linga.visible = false;
    // a carved frame holding the deity's painting, standing on the pedestal
    const frame = new THREE.Group();
    const W = 0.62;
    const H = 0.84;
    const cutout = !!opts.cutout;
    // a cut-out murti keeps its own proportions and stands on the pedestal
    const tex = new THREE.TextureLoader().load(opts.image, (t) => {
      if (cutout && t.image && t.image.height) art.scale.x = (t.image.width / t.image.height) * (H / W);
    });
    tex.colorSpace = THREE.SRGBColorSpace;
    const art = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshStandardMaterial({ map: tex, roughness: cutout ? 0.4 : 0.55, metalness: 0, transparent: cutout, alphaTest: cutout ? 0.08 : 0 }));
    frame.add(art);
    const bar = (w, h, x, y) => {
      if (cutout) return;
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.05), brass);
      m.position.set(x, y, 0.01);
      frame.add(m);
    };
    bar(W + 0.1, 0.05, 0, H / 2 + 0.025);
    bar(W + 0.1, 0.05, 0, -H / 2 - 0.025);
    bar(0.05, H + 0.1, -W / 2 - 0.025, 0);
    bar(0.05, H + 0.1, W / 2 + 0.025, 0);
    const crown = new THREE.Mesh(new THREE.TorusGeometry(W / 2 + 0.03, 0.025, 10, 48, Math.PI), brass);
    crown.visible = !cutout;
    crown.position.set(0, H / 2 + 0.03, 0.01);
    frame.add(crown);
    const top = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.14, 12), brass);
    top.visible = !cutout;
    top.position.set(0, H / 2 + W / 2 + 0.1, 0.01);
    frame.add(top);
    frame.position.set(0, YONI_TOP + H / 2 + 0.06, -0.12);
    frame.rotation.x = -0.06;
    scene.add(frame);
  }
  
  // A little nag (serpent hood) is beyond this sketch; a brass trishul stands behind.
  const trishul = new THREE.Group();
  trishul.add(new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.25, 10), brass).translateY(0.62));
  const prong = (x, bend) => {
    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(x * 0.6, 1.2, 0), new THREE.Vector3(x * 1.3 + bend, 1.32, 0), new THREE.Vector3(x, 1.5, 0));
    return new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.012, 8), brass);
  };
  trishul.add(prong(-0.09, -0.04), prong(0.09, 0.04));
  const mid = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.32, 10), brass);
  mid.position.y = 1.4;
  trishul.add(mid);
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.2, 8), brass);
  bar.rotation.z = Math.PI / 2;
  bar.position.y = 1.2;
  trishul.add(bar);
  trishul.position.set(0.42, 0.2, -0.45);
  scene.add(trishul);
  trishul.visible = !usePainting;
  
  // Kalash above the linga, dripping water (jaladhari).
  const kalash = new THREE.Group();
  kalash.add(
    lathe(
      [
        [0, 0],
        [0.04, 0.01],
        [0.13, 0.08],
        [0.15, 0.15],
        [0.12, 0.23],
        [0.06, 0.27],
        [0.07, 0.3],
        [0, 0.3],
      ],
      copper,
    ),
  );
  for (const s of [-1, 1]) {
    const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 1.0, 6), darkBrass);
    chain.position.set(s * 0.1, 0.75, 0);
    chain.rotation.z = -s * 0.1;
    kalash.add(chain);
  }
  kalash.position.set(0, 1.46, 0);
  scene.add(kalash);

  // A copper lota for the devotee's own water offering: it comes in from the front right,
  // tilts towards the deity and pours, then withdraws. The pivot turns it to face the deity;
  // the body tilts in that plane.
  const lotaPivot = new THREE.Group();
  const lotaBody = new THREE.Group();
  lotaBody.add(
    lathe(
      [
        [0, 0],
        [0.045, 0],
        [0.085, 0.025],
        [0.105, 0.07],
        [0.1, 0.12],
        [0.07, 0.155],
        [0.045, 0.175],
        [0.044, 0.195],
        [0.058, 0.215],
        [0.066, 0.228],
        [0.06, 0.232],
        [0.04, 0.215],
        [0, 0.215],
      ],
      copper,
    ),
  );
  const lotaBand = new THREE.Mesh(new THREE.TorusGeometry(0.104, 0.006, 8, 48), brass);
  lotaBand.rotation.x = Math.PI / 2;
  lotaBand.position.y = 0.085;
  lotaBody.add(lotaBand);
  lotaPivot.add(lotaBody);
  const LOTA_HOME = new THREE.Vector3(0.36, 1.0, 0.34);
  lotaPivot.position.copy(LOTA_HOME);
  lotaPivot.rotation.y = Math.atan2(-LOTA_HOME.z, LOTA_HOME.x); // local -x faces the deity
  lotaPivot.visible = false;
  scene.add(lotaPivot);
  const LOTA_LIP = new THREE.Vector3(-0.064, 0.23, 0);
  let lotaT = -1; // seconds into the pour, or -1 when put away
  
  // ---------------------------------------------------------------------------
  // Flames: billboards with a flickering shader, each with its own light
  // ---------------------------------------------------------------------------
  const flameMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
    uniforms: { uTime: { value: 0 } },
    vertexShader: /* glsl */ `
      attribute float aSeed; attribute float aSize; attribute float aOn;
      uniform float uTime;
      varying vec2 vUv; varying float vSeed; varying float vOn;
      void main(){
        vUv = uv; vSeed = aSeed; vOn = aOn;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime; varying vec2 vUv; varying float vSeed; varying float vOn;
      void main(){
        vec2 p = vUv - vec2(0.5, 0.18);
        float t = uTime * 7.0 + vSeed * 13.0;
        p.x += sin(p.y * 9.0 - t) * 0.035 * p.y * 2.5 + sin(t * 0.7) * 0.01;
        float h = clamp(p.y / 0.78, 0.0, 1.0);
        float width = mix(0.2, 0.0, pow(h, 0.85)) * (1.0 + 0.08 * sin(t * 1.3));
        float d = abs(p.x) / max(width, 1e-3);
        float body = smoothstep(1.0, 0.25, d) * smoothstep(-0.06, 0.04, p.y) * (1.0 - smoothstep(0.7, 1.0, h));
        float core = smoothstep(0.55, 0.0, d) * smoothstep(0.42, 0.05, h) * smoothstep(-0.03, 0.06, p.y);
        vec3 col = mix(vec3(1.0, 0.35, 0.05), vec3(1.0, 0.75, 0.25), 1.0 - h);
        col = mix(col, vec3(1.0, 0.97, 0.85), core);
        float blue = smoothstep(0.08, 0.0, p.y) * smoothstep(0.3, 0.0, abs(p.x)) * 0.5;
        col += vec3(0.1, 0.25, 0.9) * blue;
        float a = (body + core * 0.6) * vOn;
        gl_FragColor = vec4(col * (1.15 + core * 1.5), a);
      }`,
  });
  
  const flames = []; // { mesh, light, on, target, base, wick }
  const flameGeo = new THREE.PlaneGeometry(1, 1);
  function addFlame(pos, size, lightPower) {
    const geo = flameGeo.clone();
    const n = geo.attributes.position.count;
    geo.setAttribute('aSeed', new THREE.BufferAttribute(new Float32Array(n).fill(Math.random()), 1));
    geo.setAttribute('aSize', new THREE.BufferAttribute(new Float32Array(n).fill(size), 1));
    geo.setAttribute('aOn', new THREE.BufferAttribute(new Float32Array(n).fill(0), 1));
    const mesh = new THREE.Mesh(geo, flameMat);
    mesh.scale.set(size * 0.55, size, 1);
    mesh.position.copy(pos).add(new THREE.Vector3(0, size * 0.32, 0));
    mesh.renderOrder = 10;
    scene.add(mesh);
    const light = new THREE.PointLight('#ff9a3c', 0, 4, 2);
    light.position.copy(pos).add(new THREE.Vector3(0, size * 0.4, 0.02));
    scene.add(light);
    const f = { mesh, light, on: 0, target: 0, power: lightPower, seed: Math.random() * 100 };
    flames.push(f);
    return f;
  }
  
  // Tall brass samai lamps, one each side, five wicks each.
  const lampGroups = [];
  function samai(x) {
    const g = new THREE.Group();
    g.add(
      lathe(
        [
          [0, 0],
          [0.2, 0],
          [0.2, 0.03],
          [0.12, 0.07],
          [0.05, 0.12],
          [0.035, 0.2],
          [0.05, 0.24],
          [0.03, 0.3],
          [0.03, 0.62],
          [0.06, 0.66],
          [0.035, 0.7],
          [0.03, 0.9],
          [0.04, 0.93],
          [0.17, 0.98],
          [0.2, 1.03],
          [0.19, 1.05],
          [0.16, 1.02],
          [0, 1.02],
        ],
        brass,
      ),
    );
    const top = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.22, 16), brass);
    top.position.y = 1.16;
    g.add(top);
    const bird = new THREE.Mesh(new THREE.SphereGeometry(0.04, 16, 12), brass);
    bird.scale.set(1, 0.8, 1.6);
    bird.position.y = 1.3;
    g.add(bird);
    g.position.set(x, 0, 0.3);
    scene.add(g);
    const fl = [];
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2 + Math.PI / 2;
      fl.push(addFlame(new THREE.Vector3(x + Math.cos(a) * 0.17, 1.04, 0.3 + Math.sin(a) * 0.17), 0.12, k === 0 ? 1.1 : 0.12));
    }
    lampGroups.push({ group: g, flames: fl });
  }
  samai(-0.66);
  samai(0.66);
  
  // Hanging oil lamps behind (always lit, dim) so the sanctum never goes fully dark.
  for (const x of [-0.62, 0.62]) {
    const cup = lathe(
      [
        [0, 0],
        [0.06, 0.01],
        [0.08, 0.04],
        [0.07, 0.05],
        [0, 0.04],
      ],
      brass,
    );
    cup.position.set(x, 2.02, -1.1);
    scene.add(cup);
    const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.62, 6), darkBrass);
    chain.position.set(x, 2.36, -1.1);
    scene.add(chain);
    const f = addFlame(new THREE.Vector3(x, 2.06, -1.1), 0.08, 0.45);
    f.target = 1;
    f.on = 1;
  }
  
  // ---------------------------------------------------------------------------
  // Bells: pendulums you can tap
  // ---------------------------------------------------------------------------
  const bells = [];
  function bell(x) {
    const pivot = new THREE.Group();
    pivot.position.set(x, 2.62, -0.2);
    const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.42, 6), darkBrass);
    chain.position.y = -0.21;
    pivot.add(chain);
    const body = lathe(
      [
        [0, 0],
        [0.035, 0],
        [0.05, -0.02],
        [0.065, -0.07],
        [0.075, -0.12],
        [0.1, -0.17],
        [0.1, -0.18],
        [0, -0.18],
      ],
      brass,
    );
    body.material = brass.clone();
    body.material.side = THREE.DoubleSide;
    body.position.y = -0.42;
    pivot.add(body);
    const clapper = new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 8), darkBrass);
    clapper.position.y = -0.58;
    pivot.add(clapper);
    scene.add(pivot);
    const b = { pivot, angle: 0, vel: 0, hit: body };
    bells.push(b);
    return b;
  }
  bell(-0.42);
  bell(0.42);
  
  // ---------------------------------------------------------------------------
  // Aarti thali in front, with a camphor flame
  // ---------------------------------------------------------------------------
  const thali = new THREE.Group();
  thali.add(
    lathe(
      [
        [0, 0],
        [0.2, 0],
        [0.23, 0.02],
        [0.235, 0.03],
        [0.22, 0.025],
        [0, 0.012],
      ],
      brass,
    ),
  );
  const heap = (color, x, z) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color, roughness: 1 }));
    m.position.set(x, 0.012, z);
    m.scale.y = 0.6;
    return m;
  };
  thali.add(heap('#c4161c', -0.1, 0.05), heap('#f2e6c8', 0.1, 0.06), heap('#f5b400', 0.0, -0.11));
  const aartiDiya = lathe(
    [
      [0, 0],
      [0.03, 0.005],
      [0.045, 0.03],
      [0.04, 0.035],
      [0, 0.02],
    ],
    brass,
  );
  thali.add(aartiDiya);
  const THALI_HOME = new THREE.Vector3(0.5, 0.24, 0.72);
  thali.position.copy(THALI_HOME);
  scene.add(thali);
  // a small stool under the thali
  const stool = lathe(
    [
      [0, 0],
      [0.14, 0],
      [0.09, 0.05],
      [0.05, 0.18],
      [0.15, 0.23],
      [0.16, 0.24],
      [0, 0.24],
    ],
    darkBrass,
  );
  stool.position.set(0.5, 0, 0.72);
  scene.add(stool);
  const aartiFlame = addFlame(new THREE.Vector3(), 0.09, 0.45);
  aartiFlame.light.distance = 2.4;
  aartiFlame.target = 0.3;
  
  // ---------------------------------------------------------------------------
  // Incense smoke and water drops
  // ---------------------------------------------------------------------------
  const smokeTex = canvasTex(64, 64, (g) => {
    const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grd.addColorStop(0, 'rgba(255,255,255,0.5)');
    grd.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grd;
    g.fillRect(0, 0, 64, 64);
  });
  const SMOKE = 46;
  const smokeGeo = new THREE.BufferGeometry();
  const smokePos = new Float32Array(SMOKE * 3);
  const smokeLife = new Float32Array(SMOKE).map(() => Math.random());
  smokeGeo.setAttribute('position', new THREE.BufferAttribute(smokePos, 3));
  const smoke = new THREE.Points(smokeGeo, new THREE.PointsMaterial({ map: smokeTex, size: 0.3, transparent: true, opacity: 0.05, depthWrite: false, color: '#c9bfb4' }));
  scene.add(smoke);
  const INCENSE = [new THREE.Vector3(-0.5, 0.45, 0.45), new THREE.Vector3(0.52, 0.45, 0.4)];
  for (const p of INCENSE) {
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.4, 5), new THREE.MeshStandardMaterial({ color: '#3a1f12' }));
    stick.position.copy(p).add(new THREE.Vector3(0, -0.2, 0));
    stick.rotation.z = 0.12;
    scene.add(stick);
    const ember = new THREE.Mesh(new THREE.SphereGeometry(0.006, 6, 4), new THREE.MeshBasicMaterial({ color: '#ff5a1a', toneMapped: false }));
    ember.position.copy(p);
    scene.add(ember);
    const holder = lathe(
      [
        [0, 0],
        [0.05, 0],
        [0.04, 0.05],
        [0, 0.05],
      ],
      brass,
    );
    holder.position.set(p.x, 0, p.z);
    scene.add(holder);
  }
  
  // Water: clear drops falling from the kalash's spout, as in a real abhishek; they splash where
  // they land, and during the offering the yoni's spout drains to the floor.
  const waterMat = new THREE.MeshStandardMaterial({ color: '#eaf6ff', emissive: '#7fb2e0', emissiveIntensity: 0.35, metalness: 0.15, roughness: 0.01, transparent: true, opacity: 0.78 });
  const DROPS = 90;
  const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(0.02, 12, 10), waterMat, DROPS);
  const dropState = Array.from({ length: DROPS }, () => ({ x: 0, y: -1, z: 0, v: 0, vx: 0, vz: 0, s: 1 }));
  drops.frustumCulled = false; // instances move every frame, so the start-up bounds would hide them
  scene.add(drops);
  const SPLASH = 160;
  const splashes = new THREE.InstancedMesh(new THREE.SphereGeometry(0.008, 6, 5), waterMat, SPLASH);
  const splashState = Array.from({ length: SPLASH }, () => ({ p: new THREE.Vector3(), v: new THREE.Vector3(), life: 0 }));
  splashes.frustumCulled = false; // instances move every frame, so the start-up bounds would hide them
  scene.add(splashes);
  const SPOUT_DROPS = 30;
  const spoutDrops = new THREE.InstancedMesh(new THREE.SphereGeometry(0.016, 10, 8), waterMat, SPOUT_DROPS);
  const spoutState = Array.from({ length: SPOUT_DROPS }, () => ({ y: -1, v: 0, x: 0, z: 0 }));
  spoutDrops.frustumCulled = false; // instances move every frame, so the start-up bounds would hide them
  scene.add(spoutDrops);
  let pouring = 0; // seconds of pouring left (abhishek)
  let draining = 0; // the spout keeps draining a little after the pour
  let splashNext = 0;
  let dropAcc = 0; // drops due from the kalash, so they fall one by one with gaps
  let lotaAcc = 0; // drops due from the lota while it pours
  function splash(x, y, z, n) {
    for (let k = 0; k < n; k++) {
      const sp = splashState[splashNext];
      splashNext = (splashNext + 1) % SPLASH;
      const a = Math.random() * Math.PI * 2, out = 0.25 + Math.random() * 0.55;
      sp.p.set(x, y + 0.01, z);
      sp.v.set(Math.cos(a) * out, 0.6 + Math.random() * 0.7, Math.sin(a) * out);
      sp.life = 0.35 + Math.random() * 0.25;
    }
  }
  
  // ---------------------------------------------------------------------------
  // Offered flowers: whole marigolds and roses that fall, tumble and stay
  // ---------------------------------------------------------------------------
  const MAX_FLOWERS = 260;
  const flowerMats = new THREE.MeshStandardMaterial({ roughness: 0.75, vertexColors: true, side: THREE.DoubleSide });
  const flowerMeshes = [new THREE.InstancedMesh(makeMarigoldGeo(3), marigoldMat, MAX_FLOWERS), new THREE.InstancedMesh(makeRoseGeo(), flowerMats, MAX_FLOWERS)];
  for (const m of flowerMeshes) {
    m.count = 0;
    scene.add(m);
  }
  const FLOWER_COLORS = [
    ['#ff8a00', '#ffa600', '#ff6f00', '#ffc21a', '#ff9500'].map((c) => new THREE.Color(c)),
    ['#b5121b', '#d1192b', '#9e0d1e', '#e0405a'].map((c) => new THREE.Color(c)),
  ];
  const petalState = [];

  function landY(x, z) {
    const r = Math.hypot(x, z);
    if (!usePainting && r < 0.17) return 0.79 - (r / 0.17) ** 2 * 0.09; // on top of the linga
    if (r < 0.5) return YONI_TOP - 0.02;
    if (r < 0.66) return 0.22;
    return 0.02;
  }
  function showerPetals(n) {
    for (let i = 0; i < n; i++) {
      const type = Math.random() < 0.7 ? 0 : 1; // 0 marigold, 1 rose
      const mesh = flowerMeshes[type];
      if (mesh.count >= MAX_FLOWERS) continue;
      const a = rand(0, Math.PI * 2);
      const r = Math.sqrt(Math.random()) * 0.55;
      petalState.push({
        type,
        idx: mesh.count,
        size: type === 0 ? rand(0.03, 0.04) : rand(0.032, 0.04),
        p: new THREE.Vector3(Math.cos(a) * r, rand(2.4, 3.4), Math.sin(a) * r * 0.8 + 0.05),
        v: new THREE.Vector3(rand(-0.1, 0.1), rand(-0.4, -0.1), rand(-0.1, 0.1)),
        rot: new THREE.Euler(rand(0, 6), rand(0, 6), rand(0, 6)),
        spin: new THREE.Vector3(rand(-3, 3), rand(-3, 3), rand(-3, 3)),
        landed: false,
        phase: rand(0, 6),
      });
      const pal = FLOWER_COLORS[type];
      mesh.setColorAt(mesh.count, pal[(Math.random() * pal.length) | 0]);
      mesh.count++;
      mesh.instanceColor.needsUpdate = true;
    }
  }

  
  // ---------------------------------------------------------------------------
  // Sound and touch feedback
  // ---------------------------------------------------------------------------
  const play = (_name, _vol) => {};
  const buzz = (_pattern) => {};
  
  // ---------------------------------------------------------------------------
  // Rituals
  // ---------------------------------------------------------------------------
  const done = new Set();
  function mark(act) {
    if (act === 'none' || done.has(act + ':sent')) return;
    done.add(act);
    opts.onAction?.(act);
  }
  
  let lit = false;
  function lightLamps() {
    if (lit) return;
    lit = true;
    play('chime', 0.6);
    buzz(30);
    // light the wicks one by one, left lamp then right
    lampGroups.forEach((lg, li) =>
      lg.flames.forEach((f, k) =>
        setTimeout(() => {
          f.target = 1;
          buzz(12);
        }, 250 + li * 900 + k * 160),
      ),
    );
    mark('diya');
  }
  
  function offerFlowers() {
    showerPetals(48);
    buzz([10, 40, 10, 40, 10]);
    mark('phool');
  }
  
  function offerWater() {
    pouring = 5.5;
    draining = 7.5;
    lotaT = 0;
    play('bowl', 0.35);
    buzz(20);
    mark('jal');
  }
  
  function ringBell(b = bells[(Math.random() * 2) | 0]) {
    b.vel += 5.5;
    play('ghanti', 0.9);
    buzz([45, 70, 30, 110, 18, 160, 10]);
    mark('ghanti');
  }
  
  let aarti = null; // { t }
  function doAarti() {
    if (aarti) return;
    if (!lit) lightLamps();
    aarti = { t: 0 };
    aartiFlame.target = 1;
    play('aarti-ghanta', 0.7);
    buzz([20, 300, 20, 300, 20, 300, 20]);
    mark('aarti');
  }
  
  // Tap the objects themselves.
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const tappables = [
    ...lampGroups.map((lg) => ({ obj: lg.group, act: lightLamps })),
    ...bells.map((b) => ({ obj: b.pivot, act: () => ringBell(b) })),
    { obj: thali, act: doAarti },
    { obj: stool, act: doAarti },
    { obj: kalash, act: offerWater },
    { obj: shrine, act: offerFlowers },
  ];
  let down = null;
  canvas.addEventListener('pointerdown', (e) => {
    down = { x: e.clientX, y: e.clientY, yaw: yawTarget };
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!down) return;
    yawTarget = THREE.MathUtils.clamp(down.yaw - (e.clientX - down.x) / 500, -0.35, 0.35);
  });
  canvas.addEventListener('pointerup', (e) => {
    const moved = down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8;
    down = null;
    if (moved) return;
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    for (const t of tappables) {
      if (ray.intersectObject(t.obj, true).length) {
        t.act();
        return;
      }
    }
  });
  
  // ---------------------------------------------------------------------------
  // Layout and loop
  // ---------------------------------------------------------------------------
  let yaw = 0;
  let yawTarget = 0;
  function resize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    bloom.resolution.set(w / 2, h / 2);
    camera.aspect = w / h;
    // keep the two lamps in view on a narrow phone
    const halfW = 0.92;
    const fovH = 2 * Math.atan(halfW / CAM_DIST);
    camera.fov = THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(fovH / 2) / camera.aspect)), 38, 66);
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();
  
  let raf = 0;
  let readySent = false;
  const clock = new THREE.Clock();
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let intro = 0;
  
  function tick() {
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    flameMat.uniforms.uTime.value = t;
    intro = Math.min(1, intro + dt / 2.5);
  
    // camera: slow breathing drift, plus a gentle look-around when dragged
    yaw += (yawTarget - yaw) * 0.06;
    if (!down) yawTarget *= 0.995;
    const drift = reduce ? 0 : Math.sin(t * 0.18) * 0.04;
    const dist = CAM_DIST + (1 - intro) * 1.2 - (aarti ? 0.25 : 0);
    camera.position.set(Math.sin(yaw + drift) * dist, CAM_Y + (1 - intro) * 0.4, Math.cos(yaw + drift) * dist);
    camera.lookAt(LOOK);
  
    // flames ramp up when lit, flicker always
    let lightSum = 0;
    for (const f of flames) {
      f.on += (f.target - f.on) * Math.min(1, dt * 3);
      const flick = 0.85 + 0.15 * Math.sin(t * 11 + f.seed) * Math.sin(t * 7.3 + f.seed * 2);
      f.light.intensity = f.on * f.power * flick;
      const a = f.mesh.geometry.attributes.aOn;
      if (Math.abs(a.array[0] - f.on) > 0.001) {
        a.array.fill(f.on);
        a.needsUpdate = true;
      }
      f.mesh.quaternion.copy(camera.quaternion);
      lightSum += f.on;
    }
    // the room warms as the lamps catch
    renderer.toneMappingExposure = 0.8 + Math.min(1, lightSum / 10) * 0.18;
  
    // bells swing as damped pendulums
    for (const b of bells) {
      b.vel += -b.angle * 30 * dt;
      b.vel *= 1 - 1.2 * dt;
      b.angle += b.vel * dt;
      b.pivot.rotation.z = b.angle * 0.35;
    }
  
    // aarti: the thali rises and circles clockwise three times before the linga
    if (aarti) {
      aarti.t += dt;
      const T = 9;
      const k = Math.min(1, aarti.t / T);
      const rise = Math.min(1, aarti.t / 0.8) * (1 - Math.max(0, (aarti.t - T + 0.8) / 0.8));
      const ang = k * Math.PI * 2 * 3;
      const centre = new THREE.Vector3(0, 0.55, 0.62);
      const target = centre.clone().add(new THREE.Vector3(Math.sin(ang) * 0.26, -Math.cos(ang) * 0.2, 0));
      thali.position.lerpVectors(THALI_HOME, target, rise);
      thali.rotation.x = 0.35 * rise;
      thali.scale.setScalar(1 - 0.25 * rise);
      if (aarti.t > T) {
        aarti = null;
        aartiFlame.target = 0.25;
        thali.position.copy(THALI_HOME);
        thali.rotation.x = 0;
        thali.scale.setScalar(1);
      }
    }
    aartiFlame.mesh.position.copy(thali.position).add(new THREE.Vector3(0, 0.07, 0));
    aartiFlame.light.position.copy(thali.position).add(new THREE.Vector3(0, 0.12, 0.05));
  
    // smoke: rise, curl, fade
    for (let i = 0; i < SMOKE; i++) {
      smokeLife[i] += dt * 0.22;
      if (smokeLife[i] > 1) smokeLife[i] = 0;
      const src = INCENSE[i % 2];
      const L = smokeLife[i];
      smokePos[i * 3] = src.x + Math.sin(L * 9 + i) * 0.05 * L + L * 0.08;
      smokePos[i * 3 + 1] = src.y + L * 1.4;
      smokePos[i * 3 + 2] = src.z + Math.cos(L * 7 + i) * 0.04 * L;
    }
    smokeGeo.attributes.position.needsUpdate = true;
  
    // water: one slow drip from the kalash always; a steady thread of drops during the offering
    pouring = Math.max(0, pouring - dt);
    draining = Math.max(0, draining - dt);
    const KALASH_SPOUT_Y = 1.45;
    dropAcc += 0.9 * dt;
    // the lota: come in, tilt to pour, hold, tilt back, withdraw
    let lotaPouring = false;
    if (lotaT >= 0) {
      lotaT += dt;
      const ease = (x) => x * x * (3 - 2 * x);
      const t = lotaT;
      const appear = ease(Math.min(1, t / 0.45)) * (1 - ease(Math.max(0, Math.min(1, (t - 4.9) / 0.5))));
      const tilt = 1.75 * ease(Math.max(0, Math.min(1, (t - 0.45) / 0.6))) * (1 - ease(Math.max(0, Math.min(1, (t - 4.3) / 0.6))));
      lotaPivot.visible = appear > 0.01;
      lotaPivot.scale.setScalar(Math.max(0.001, appear * 1.3));
      lotaPivot.position.set(LOTA_HOME.x, LOTA_HOME.y - (1 - appear) * 0.12, LOTA_HOME.z);
      lotaBody.rotation.z = tilt + (tilt > 1.6 ? Math.sin(t * 5) * 0.015 : 0);
      lotaPouring = tilt > 1.35;
      if (t > 5.45) {
        lotaT = -1;
        lotaPivot.visible = false;
      }
    }
    if (lotaPouring) lotaAcc += 28 * dt;
    lotaPivot.updateMatrixWorld(true);
    for (let i = 0; i < DROPS; i++) {
      const d = dropState[i];
      if (d.y < 0) {
        if (lotaAcc >= 1) {
          // from the lota's lip, aimed so the arc lands on the deity (linga top or pedestal)
          lotaAcc -= 1;
          const lip = lotaBody.localToWorld(tmpV.copy(LOTA_LIP));
          const tx = (Math.random() - 0.5) * 0.05, tz = (Math.random() - 0.5) * 0.05 + 0.02;
          const ty = landY(tx, tz);
          const FT = 0.4 + Math.random() * 0.06;
          d.x = lip.x; d.y = lip.y; d.z = lip.z;
          d.vx = (tx - lip.x) / FT;
          d.vz = (tz - lip.z) / FT;
          d.v = (lip.y - ty - 0.5 * 9.8 * FT * FT) / FT;
          d.s = 0.7 + Math.random() * 0.4;
        } else if (dropAcc >= 1) {
          dropAcc -= 1;
          d.x = (Math.random() - 0.5) * 0.004;
          d.z = (Math.random() - 0.5) * 0.004;
          d.vx = 0;
          d.vz = 0;
          d.y = KALASH_SPOUT_Y;
          d.v = 0.1 + Math.random() * 0.2;
          d.s = 0.8 + Math.random() * 0.45;
        }
      } else {
        d.v += 9.8 * dt;
        d.y -= d.v * dt;
        d.x += d.vx * dt;
        d.z += d.vz * dt;
        const floor = landY(d.x, d.z);
        if (d.y <= floor) {
          splash(d.x, floor, d.z, pouring > 0 ? 3 : 5);
          d.y = -1;
        }
      }
      // a falling drop stretches a little along its fall, the way real drops look in motion
      const stretch = d.y < 0 ? 1 : 1 + Math.min(1.4, d.v * 0.28);
      tmpM.compose(tmpV.set(d.x, d.y < 0 ? -5 : d.y, d.z), tmpQ.identity(), tmpS.set(d.s / Math.sqrt(stretch), d.s * stretch, d.s / Math.sqrt(stretch)));
      drops.setMatrixAt(i, tmpM);
    }
    drops.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < SPLASH; i++) {
      const sp = splashState[i];
      if (sp.life > 0) {
        sp.life -= dt;
        sp.v.y -= 9.8 * dt;
        sp.p.addScaledVector(sp.v, dt);
      }
      tmpM.compose(sp.life > 0 ? sp.p : tmpV.set(0, -5, 0), tmpQ.identity(), tmpS.setScalar(sp.life > 0 ? Math.min(1, sp.life * 3) : 1));
      splashes.setMatrixAt(i, tmpM);
    }
    splashes.instanceMatrix.needsUpdate = true;
    // the yoni's spout drains the offered water to the floor
    for (let i = 0; i < SPOUT_DROPS; i++) {
      const d = spoutState[i];
      if (d.y < 0) {
        if (draining > 0 && draining < 7 && Math.random() < 9 * dt * Math.min(1, draining / 2)) {
          d.x = -0.84 + (Math.random() - 0.5) * 0.01;
          d.z = (Math.random() - 0.5) * 0.02;
          d.y = 0.3;
          d.v = 0.05;
        }
      } else {
        d.v += 9.8 * dt;
        d.y -= d.v * dt;
        if (d.y <= 0.02) {
          splash(d.x, 0.02, d.z, 2);
          d.y = -1;
        }
      }
      tmpM.compose(tmpV.set(d.x, d.y < 0 ? -5 : d.y, d.z), tmpQ.identity(), tmpS.set(1, d.y < 0 ? 1 : 1 + Math.min(1.2, d.v * 0.3), 1));
      spoutDrops.setMatrixAt(i, tmpM);
    }
    spoutDrops.instanceMatrix.needsUpdate = true;
    linga.material.roughness = 0.16 - Math.min(1, pouring) * 0.1;
  
    // flowers: fall with a little drag and sway, settle upright where they land
    for (let i = 0; i < petalState.length; i++) {
      const s = petalState[i];
      if (!s.landed) {
        s.v.y -= 3.2 * dt;
        s.v.multiplyScalar(1 - 1.1 * dt);
        s.v.x += Math.sin(t * 2 + s.phase) * 0.12 * dt;
        s.p.addScaledVector(s.v, dt);
        s.rot.x += s.spin.x * dt;
        s.rot.y += s.spin.y * dt;
        s.rot.z += s.spin.z * dt;
        const ground = landY(s.p.x, s.p.z);
        if (s.p.y <= ground + s.size * 0.55) {
          s.p.y = ground + s.size * 0.55 + rand(0, 0.004);
          s.landed = true;
          s.rot.set(rand(-0.35, 0.35), rand(0, 6), rand(-0.35, 0.35));
        }
        tmpQ.setFromEuler(s.rot);
        tmpM.compose(s.p, tmpQ, tmpS.set(s.size, s.size, s.size));
        flowerMeshes[s.type].setMatrixAt(s.idx, tmpM);
      }
    }
    for (const m of flowerMeshes) m.instanceMatrix.needsUpdate = true;
  
    composer.render();
    raf = requestAnimationFrame(tick);
    if (!readySent) {
      readySent = true;
      opts.onReady?.();
    }
  }
  
  // A first few petals already offered, so the shrine looks tended.
  showerPetals(22);
  // today's lamp already lit: the sanctum opens with the lamps burning, quietly
  if (opts.lit) {
    lit = true;
    lampGroups.forEach((lg) => lg.flames.forEach((f) => { f.target = 1; f.on = 1; }));
  }
  for (const s of petalState) s.p.y = landY(s.p.x, s.p.z) + 0.3;
  tick();
  
  return {
    perform(act) {
      if (act === 'diya') lightLamps();
      if (act === 'phool') offerFlowers();
      if (act === 'jal') offerWater();
      if (act === 'ghanti') ringBell();
      if (act === 'aarti') doAarti();
    },
    dispose() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      renderer.dispose();
      pmrem.dispose();
    },
  };
}
