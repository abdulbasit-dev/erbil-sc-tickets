/* 3D stadium engine (three.js). Imperative by design: React mounts it through StadiumView. */
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { ENGINE_STRINGS, CURRENCY } from '../i18n/engine';

let LANG = 'en';
const tr = (k, v = {}) =>
  ((ENGINE_STRINGS[LANG] && ENGINE_STRINGS[LANG][k]) ?? k)
    .replace(/\{(\w+)\}/g, (_, x) => v[x] ?? '')
    // keep number ranges (e.g. seats 13–14) in reading order inside right-to-left text
    .replace(/\d+[–-]\d+/g, (m) => (LANG == 'en' ? m : '\u2066' + m + '\u2069'));

// ---- names & prices (edit freely) ----
const CFG = {
  ground: 'FRANSO HARIRI STADIUM',
  club: 'ERBIL SC',
  opp: 'AL ZAWRAA',
  est: 'EST. 1968',
  kick: 'FRI 4 DEC',
  cur: 'IQD ',
  sponsors: [
    ['ERBIL SC', '#ffc72c', '#111'],
    ['YELLOW CASTLE', '#111111', '#ffc72c'],
    ['HEWLER', '#ffc72c', '#111'],
    ['SINCE 1968', '#111111', '#ffffff'],
  ],
};
const FONT = '"Krona One","Arial Black",sans-serif';
export async function createStadium(root, opts = {}) {
  LANG = opts.lang || 'en';
  try {
    await Promise.race([document.fonts.load('20px "Krona One"'), new Promise((r) => setTimeout(r, 2500))]);
  } catch (e) {}
  return init(root, opts);
}

function init(root, opts) {
  const $ = (id) => root.querySelector('#' + id),
    V = (x, y, z) => new THREE.Vector3(x, y, z),
    rnd = Math.random;
  const R = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  R.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  R.toneMapping = THREE.ACESFilmicToneMapping;
  R.toneMappingExposure = 0.95;
  $('app').appendChild(R.domElement);
  const S = new THREE.Scene();
  S.background = new THREE.Color(0x050307);
  S.fog = new THREE.Fog(0x0f0c06, 80, 520);
  const cam = new THREE.PerspectiveCamera(40, 1, 0.1, 4000);
  const ctl = new OrbitControls(cam, R.domElement);
  ctl.enableDamping = true;
  ctl.dampingFactor = 0.08;
  ctl.enablePan = false;
  const hemi = new THREE.HemisphereLight(0xfff1dc, 0x2a1a08, 1.05);
  S.add(hemi);
  const dirs = [];
  for (const [dx, dz] of [
    [0, 1],
    [0, -1],
    [1, 0],
    [-1, 0],
  ]) {
    const l = new THREE.DirectionalLight(0xfff0dc, 1.35);
    l.position.set(dx * 45, 90, dz * 45);
    l.target.position.set(-dx * 80, 0, -dz * 80);
    S.add(l, l.target);
    dirs.push(l);
  }
  const top = new THREE.DirectionalLight(0xfff4e6, 0.9);
  top.position.set(0, 100, 0);
  S.add(top);

  const M = (c, e = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, side: 2, ...e });
  const G = (c, k = 1, e = {}) => {
    const m = new THREE.MeshBasicMaterial({ color: c, side: 2, toneMapped: false, ...e });
    m.color.multiplyScalar(k);
    return m;
  };
  const add = (m) => (S.add(m), m);
  function canvasTex(w, h, draw) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    draw(c.getContext('2d'));
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = Math.min(8, R.capabilities.getMaxAnisotropy());
    return t;
  }

  // ---------- pitch ----------
  const pitchTex = canvasTex(2100, 1360, (g) => {
    g.scale(2, 2);
    for (let i = 0; i < 16; i++) {
      g.fillStyle = i % 2 ? '#2b4c2f' : '#35593a';
      g.fillRect((i * 1050) / 16, 0, 1050 / 16 + 1, 680);
    }
    for (let i = 0; i < 70000; i++) {
      g.fillStyle = rnd() < 0.5 ? 'rgba(0,20,0,.18)' : 'rgba(200,230,190,.07)';
      g.fillRect(rnd() * 1050, rnd() * 680, 1, 2.5);
    }
    g.strokeStyle = 'rgba(235,242,235,.72)';
    g.lineWidth = 1.7;
    const r = (x, y, w, h) => g.strokeRect(x, y, w, h),
      arc = (x, y, q, a, b) => {
        g.beginPath();
        g.arc(x, y, q, a, b);
        g.stroke();
      };
    r(2, 2, 1046, 676);
    g.beginPath();
    g.moveTo(525, 2);
    g.lineTo(525, 678);
    g.stroke();
    arc(525, 340, 91, 0, 7);
    r(2, 138, 165, 404);
    r(883, 138, 165, 404);
    r(2, 248, 55, 184);
    r(993, 248, 55, 184);
    arc(110, 340, 91, -0.93, 0.93);
    arc(940, 340, 91, Math.PI - 0.93, Math.PI + 0.93);
    g.fillStyle = '#eee';
    for (const x of [110, 940, 525]) {
      g.beginPath();
      g.arc(x, 340, 2.2, 0, 7);
      g.fill();
    }
  });
  const flat = (w, h, m, y) => {
    const p = add(new THREE.Mesh(new THREE.PlaneGeometry(w, h), m));
    p.rotation.x = -Math.PI / 2;
    p.position.y = y;
    return p;
  };
  const groundM = new THREE.MeshBasicMaterial({ color: 0x050307 });
  flat(3000, 3000, groundM, -0.3);
  flat(122, 86, M(0x1a2d1d, { side: 0 }), -0.04);
  flat(105, 68, M(0xffffff, { map: pitchTex, roughness: 1, side: 0 }), 0);

  // ---------- bowl path ----------
  const HX = 46,
    HZ = 28,
    R0 = 11,
    BAYS = [7, 3, 5, 3, 7, 3, 5, 3];
  const SEG = [
    ['North', (q) => [-HX + 2 * HX * q, -HZ, 0, -1]],
    ['NE', [1, -1, -Math.PI / 2]],
    ['East', (q) => [HX, -HZ + 2 * HZ * q, 1, 0]],
    ['SE', [1, 1, 0]],
    ['South', (q) => [HX - 2 * HX * q, HZ, 0, 1]],
    ['SW', [-1, 1, Math.PI / 2]],
    ['West', (q) => [-HX, HZ - 2 * HZ * q, -1, 0]],
    ['NW', [-1, -1, Math.PI]],
  ];
  function pt(k, q, off) {
    const s = SEG[k][1],
      r = R0 + off;
    if (typeof s == 'function') {
      const [x, z, nx, nz] = s(q);
      return [x + nx * r, z + nz * r, nx, nz];
    }
    const [cx, cz, a0] = s,
      a = a0 + (q * Math.PI) / 2,
      nx = Math.cos(a),
      nz = Math.sin(a);
    return [cx * HX + nx * r, cz * HZ + nz * r, nx, nz];
  }
  const segLen = (k, off) => (k % 2 ? ((R0 + off) * Math.PI) / 2 : k % 4 ? 2 * HZ : 2 * HX);
  function path(off) {
    const p = [];
    for (let k = 0; k < 8; k++)
      for (let i = 0; i < (k % 2 ? 20 : 24); i++) p.push(pt(k, i / (k % 2 ? 20 : 24), off));
    p.push(p[0]);
    return p;
  }
  function strip(o1, y1, o2, y2, mat) {
    const a = path(o1),
      b = path(o2),
      pos = [],
      uv = [],
      idx = [];
    let d = 0;
    a.forEach((p, i) => {
      if (i) d += Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]);
      pos.push(p[0], y1, p[1], b[i][0], y2, b[i][1]);
      uv.push(d, 0, d, 1);
      if (i) {
        const n = i * 2;
        idx.push(n - 2, n, n - 1, n - 1, n, n + 1);
      }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    const m = add(new THREE.Mesh(g, mat));
    m.userData.len = d;
    return m;
  }
  const o = new THREE.Object3D(),
    box = new THREE.BoxGeometry(1, 1, 1);
  function inst(geo, mat, list, parent = S) {
    const m = new THREE.InstancedMesh(geo, mat, list.length);
    list.forEach((a, i) => {
      o.position.set(a[0], a[1], a[2]);
      o.rotation.set(0, a[3], 0);
      o.scale.set(a[4] ?? 1, a[5] ?? 1, a[6] ?? 1);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    });
    parent.add(m);
    return m;
  }

  // ---------- text ribbons ----------
  function textTex(items, { bg = '#0a0608', fg = '#fff7e6', size = 27 } = {}) {
    return canvasTex(2048, 64, (k) => {
      k.fillStyle = bg;
      k.fillRect(0, 0, 2048, 64);
      k.textBaseline = 'middle';
      const w = 2048 / items.length;
      items.forEach((it, i) => {
        const [a, b = ''] = it.split('|');
        k.font = `${size}px ${FONT}`;
        const wa = k.measureText(a).width;
        k.font = `${size * 0.62}px ${FONT}`;
        const wb = b ? k.measureText(b).width + 14 : 0;
        let x = w * i + w / 2 - (wa + wb) / 2;
        k.fillStyle = fg;
        k.font = `${size}px ${FONT}`;
        k.fillText(a, x, 34);
        if (b) {
          k.globalAlpha = 0.75;
          k.font = `${size * 0.62}px ${FONT}`;
          k.fillText(b, x + wa + 14, 35);
          k.globalAlpha = 1;
        }
      });
    });
  }
  function ribbon(off, y1, y2, tex, k = 1) {
    tex.wrapS = THREE.RepeatWrapping;
    const m = strip(off, y1, off, y2, G(0xffffff, k, { map: tex }));
    const L = m.userData.len,
      n = Math.max(1, Math.round(L / ((y2 - y1) * 32)));
    tex.repeat.set(n / L, 1);
    return m;
  }
  const C = CFG.cur;

  // ---------- tiers, seats, sections ----------
  const TIERS = [
    { key: 'L', name: 'Lower', o: 0, y: 1.4, rows: 24, dr: 0.78, h: 0.4, price: 10000, num: 100 },
    { key: 'C', name: 'Club', o: 20.3, y: 12.25, rows: 2, dr: 0.95, h: 0.28, price: 50000, num: 300 },
    { key: 'U', name: 'Upper', o: 20.6, y: 19, rows: 22, dr: 0.8, h: 0.58, price: 5000, num: 200 },
  ];
  const seats = [],
    secs = {},
    stairs = [],
    railPts = [],
    dark = M(0x15120c),
    riser = M(0x1e1910);
  for (const [ti, t] of TIERS.entries()) {
    for (let row = 0; row < t.rows; row++) {
      const off = t.o + row * t.dr,
        y = t.y + row * t.h;
      strip(off - 0.42, y, off + t.dr - 0.42, y, dark);
      strip(off + t.dr - 0.42, y, off + t.dr - 0.42, y + t.h, riser);
      let g = 0;
      for (let k = 0; k < 8; k++) {
        const L = segLen(k, off),
          bl = L / BAYS[k];
        for (let b = 0; b < BAYS[k]; b++, g++) {
          const id = t.num + g + 1;
          const sec = (secs[id] ??= secs[id] = { id, t: ti, k, b, idx: [] });
          const w = bl - 1.2,
            n = Math.floor(w / 0.56),
            st = b * bl + 0.6 + (w - n * 0.56) / 2;
          for (let i = 0; i < n; i++) {
            const [x, z, nx, nz] = pt(k, (st + (i + 0.5) * 0.56) / L, off);
            sec.idx.push(seats.length);
            seats.push({
              x,
              y,
              z,
              nx,
              nz,
              ry: Math.atan2(nx, nz),
              t: ti,
              sec: id,
              row: row + 1,
              num: i + 1,
              f: (i + 0.5) / n,
              u: row / Math.max(1, t.rows - 1),
              q: (b + i / n) / BAYS[k],
            });
          }
          if (t.key != 'C')
            for (let j = 0; j < 2; j++) {
              const [x, z, nx, nz] = pt(k, b / BAYS[k], off - 0.42 + (j * t.dr) / 2);
              stairs.push([x, y + (j * t.h) / 2 + 0.02, z, Math.atan2(nx, nz), 1.05, 0.04, 0.1]);
            }
        }
      }
    }
    if (t.key != 'C')
      for (let k = 0; k < 8; k++)
        for (let b = 0; b < BAYS[k]; b++) {
          const a = [];
          for (let row = 0; row < t.rows; row += t.rows - 1) {
            const [x, z] = pt(k, b / BAYS[k], t.o + row * t.dr - 0.3);
            a.push(x, t.y + row * t.h + 1, z);
          }
          railPts.push(...a);
        }
  }
  for (const s of Object.values(secs)) {
    const t = TIERS[s.t];
    s.tier = t;
    s.price = Math.round(t.price * (s.k % 2 && t.key != 'C' ? 0.8 : 1));
    const cl = [];
    if (t.key == 'C') {
      const bx = [rnd() < 0.5, rnd() < 0.5, rnd() < 0.6];
      s.idx.forEach((i) => (seats[i].avail = bx[Math.min(2, Math.floor(seats[i].f * 3))]));
    } else {
      for (let c = 1 + Math.floor(rnd() * rnd() * 9); c--;)
        cl.push([
          Math.floor(rnd() * (t.rows - 3)),
          2 + Math.floor(rnd() * 3),
          rnd() * 0.75,
          0.12 + rnd() * 0.25,
        ]);
      s.idx.forEach((i) => {
        const e = seats[i];
        e.avail = cl.some(
          ([r, rl, f, fl]) => e.row - 1 >= r && e.row - 1 < r + rl && e.f >= f && e.f < f + fl,
        );
      });
    }
    s.avail = s.idx.filter((i) => seats[i].avail).length;
    let cx = 0,
      cy = 0,
      cz = 0;
    s.idx.forEach((i) => {
      cx += seats[i].x;
      cy += seats[i].y;
      cz += seats[i].z;
    });
    const n = s.idx.length;
    s.c = V(cx / n, cy / n, cz / n);
  }

  // seat model: pedestal, pan, curved back, rounded cap, number tag
  const back = new THREE.CylinderGeometry(0.6, 0.6, 0.48, 7, 1, true, -0.4, 0.8)
    .translate(0, 0.24, -0.6 + 0.21)
    .rotateX(0.13)
    .translate(0, 0.4, 0);
  const sg = mergeGeometries([
    new THREE.BoxGeometry(0.07, 0.36, 0.07).translate(0, 0.18, 0.06),
    new THREE.BoxGeometry(0.46, 0.06, 0.36).translate(0, 0.41, -0.03),
    back,
  ]);
  const tagG = new THREE.PlaneGeometry(0.12, 0.05)
    .translate(0, 0.37, 0.23)
    .rotateX(0.13)
    .translate(0, 0.4, 0);
  const sm = new THREE.InstancedMesh(sg, M(0xffffff, { roughness: 0.38 }), seats.length),
    tm = new THREE.InstancedMesh(tagG, new THREE.MeshBasicMaterial({ color: 0xcfc6c9 }), seats.length);
  const col = new THREE.Color(),
    hsl = new THREE.Color();
  seats.forEach((s, i) => {
    const t = TIERS[s.t];
    let L = 0.2 + 0.075 * s.u + (rnd() - 0.5) * 0.02;
    if (t.key == 'U') L += 0.07 * Math.pow(Math.max(0, Math.sin(s.q * Math.PI * 9 + s.u * 2.4)), 4);
    if (t.key == 'C') L = 0.24;
    s.c = hsl.setHSL(0.125, 0.95, L + 0.07, THREE.SRGBColorSpace).getHex();
    o.position.set(s.x, s.y, s.z);
    o.rotation.set(0, s.ry, 0);
    o.scale.set(1, 1, 1);
    o.updateMatrix();
    sm.setMatrixAt(i, o.matrix);
    tm.setMatrixAt(i, o.matrix);
    sm.setColorAt(i, col.set(s.c));
  });
  S.add(sm, tm);
  inst(box, M(0xa8979e, { emissive: 0x2a1a20 }), stairs);
  add(
    new THREE.LineSegments(
      new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(railPts, 3)),
      new THREE.LineBasicMaterial({ color: 0xd9cfd3 }),
    ),
  );

  // ---------- fascias, club boxes, glass ----------
  const W1 = [CFG.ground, `CLUB BOXES|FROM ${C}50,000`],
    W2 = [`LOWER TIER|FROM ${C}8,000`, CFG.ground],
    W3 = [`UPPER TIER|FROM ${C}4,000`, CFG.ground];
  ribbon(-0.5, 0, 1.35, textTex([`${CFG.club}|${CFG.est}`, '•', CFG.ground, '•']), 0.95);
  ribbon(18.9, 11.05, 12.25, textTex(W2, { size: 24 }), 0.9);
  ribbon(18.6, 16.85, 18.5, textTex(W1), 0.95);
  strip(18.6, 18.5, 20.3, 18.5, dark);
  ribbon(15.6, 37.3, 38.4, textTex(W3, { size: 24 }), 0.85);
  for (const [off, y] of [
    [-0.5, 1.36],
    [18.9, 12.27],
    [18.6, 18.52],
    [18.6, 16.8],
  ])
    strip(off, y, off, y + 0.06, G(0xffd27a, 1.6));
  strip(18.9, 12.25, 24, 12.25, dark);
  strip(24, 12.25, 24, 16.85, G(0x3a2a0c));
  strip(18.6, 16.85, 24, 16.85, M(0x120a0e));
  const lights = [],
    divs = [];
  for (let k = 0; k < 8; k++) {
    const nb = BAYS[k] * 3,
      L = segLen(k, 19.3);
    for (let i = 0; i < nb; i++) {
      const [x, z, nx, nz] = pt(k, (i + 0.5) / nb, 19.3),
        [dx, dz] = pt(k, i / nb, 21.4),
        ry = Math.atan2(nx, nz);
      lights.push([x, 16.7, z, ry, L / nb - 1.1, 0.07, 0.18]);
      divs.push([dx, 14.55, dz, ry, 0.16, 4.6, 5.1]);
    }
  }
  inst(box, G(0xfff1d6, 3), lights);
  inst(box, M(0x17130b), divs);
  const glass = new THREE.MeshBasicMaterial({
    color: 0xfff3d6,
    transparent: true,
    opacity: 0.08,
    depthWrite: false,
    side: 2,
  });
  strip(-0.5, 1.36, -0.5, 2.3, glass);
  strip(20.3, 18.5, 20.3, 19.5, glass);
  strip(18.95, 12.3, 18.95, 13.3, glass);
  strip(20.4, 18.4, 38.2, 31.4, M(0x100a0d));
  strip(38.2, 0, 38.2, 33.3, M(0x0b080b));

  // ---------- roof with trusses and light rings ----------
  const roof = new THREE.Group();
  S.add(roof);
  const roofY = (off) => 38.6 - (off - 15.6) * 0.1;
  const roofMesh = strip(15.6, 38.6, 42.5, 35.9, M(0x0c090d, { metalness: 0.4 }));
  S.remove(roofMesh);
  roof.add(roofMesh);
  const tp = [],
    ring = [16, 21, 26, 31, 36, 41];
  for (let k = 0; k < 8; k++) {
    const n = Math.max(2, Math.round(segLen(k, 30) / 6));
    for (let i = 0; i <= n; i++) {
      const q = i / n;
      let prev = null;
      ring.forEach((off, j) => {
        const [x, z] = pt(k, q, off),
          yt = roofY(off) - 0.15,
          yb = yt - 2.3 - (j == 0 ? -1.2 : 0);
        if (prev) {
          tp.push(
            prev[0],
            prev[1],
            prev[2],
            x,
            yt,
            z,
            prev[0],
            prev[3],
            prev[2],
            x,
            yb,
            z,
            ...(j % 2 ? [prev[0], prev[1], prev[2], x, yb, z] : [prev[0], prev[3], prev[2], x, yt, z]),
          );
        }
        tp.push(x, yt, z, x, yb, z);
        if (i < n) {
          const [x2, z2] = pt(k, (i + 1) / n, off);
          tp.push(x, yb, z, x2, yb, z2);
        }
        prev = [x, yt, z, yb];
      });
    }
  }
  roof.add(
    new THREE.LineSegments(
      new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(tp, 3)),
      new THREE.LineBasicMaterial({ color: 0x6f6650, transparent: true, opacity: 0.75 }),
    ),
  );
  const lamps = [],
    outer = [];
  for (let k = 0; k < 8; k++) {
    const n = Math.round(segLen(k, 16) / 2.6);
    for (let i = 0; i < n; i++) {
      const [x, z, nx, nz] = pt(k, (i + 0.5) / n, 16.2);
      lamps.push([x, 37.1, z, Math.atan2(nx, nz), 1.3, 0.14, 0.3]);
    }
    const m = Math.round(segLen(k, 42) / 3.2);
    for (let i = 0; i < m; i++) {
      const [x, z, nx, nz] = pt(k, (i + 0.5) / m, 42.6);
      outer.push([x, 35.9, z, Math.atan2(nx, nz), 0.9, 0.1, 0.2]);
    }
  }
  const lampM = G(0xfff6e8, 1.9),
    outM = G(0xfff2dc, 0.9);
  inst(box, lampM, lamps, roof);
  inst(box, outM, outer);

  // ---------- pitch-side: boards, goals, dugouts, screens ----------
  ribbon(
    -2.2,
    0,
    0.95,
    canvasTex(2048, 64, (k) => {
      CFG.sponsors.forEach(([n, bg, fg], i) => {
        k.fillStyle = bg;
        k.fillRect(i * 512, 0, 512, 64);
        k.fillStyle = fg;
        k.font = `25px ${FONT}`;
        k.textAlign = 'center';
        k.textBaseline = 'middle';
        k.fillText(n, i * 512 + 256, 34);
      });
    }),
    1.15,
  );
  const net = canvasTex(256, 256, (g) => {
    g.strokeStyle = 'rgba(255,255,255,.4)';
    for (let i = 0; i <= 256; i += 16) {
      g.beginPath();
      g.moveTo(i, 0);
      g.lineTo(i, 256);
      g.moveTo(0, i);
      g.lineTo(256, i);
      g.stroke();
    }
  });
  for (const e of [-1, 1]) {
    const nm = add(
      new THREE.Mesh(
        new THREE.BoxGeometry(2, 2.44, 7.32),
        new THREE.MeshBasicMaterial({ map: net, transparent: true, side: 2, depthWrite: false }),
      ),
    );
    nm.position.set(e * 53.5, 1.22, 0);
    for (const [w, h, d, y, z] of [
      [0.12, 2.44, 0.12, 1.22, -3.66],
      [0.12, 2.44, 0.12, 1.22, 3.66],
      [0.12, 0.12, 7.44, 2.44, 0],
    ]) {
      const p = add(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), G(0xdedede, 0.75)));
      p.position.set(e * 52.5, y, z);
    }
    for (const f of [-34, 34]) {
      const p = add(new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.5, 0.05), G(0xdddddd)));
      p.position.set(e * 52.5, 0.75, f);
      const fl = add(new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.35), G(0xffc72c)));
      fl.position.set(e * 52.5 - e * 0.26, 1.3, f);
    }
  }
  for (const x of [-9, 9]) {
    const d = add(
      new THREE.Mesh(
        new THREE.CylinderGeometry(1.4, 1.4, 8, 16, 1, true, 0, Math.PI * 0.6).rotateZ(Math.PI / 2),
        M(0x9fb2c4, { transparent: true, opacity: 0.3, depthWrite: false }),
      ),
    );
    d.rotation.y = 0;
    d.position.set(x, 0.15, -36.1);
    const l = [];
    for (let i = 0; i < 11; i++) l.push([x - 3.6 + i * 0.72, 0.6, -36.6, 0, 0.5, 0.8, 0.45]);
    inst(box, M(0x141217), l);
  }
  const scr = canvasTex(1024, 512, (k) => {
    k.fillStyle = '#07070a';
    k.fillRect(0, 0, 1024, 512);
    k.fillStyle = '#fff';
    k.textAlign = 'center';
    k.font = `58px ${FONT}`;
    k.fillText(CFG.club, 512, 170);
    k.font = `40px ${FONT}`;
    k.fillText('V  ' + CFG.opp, 512, 260);
    k.fillStyle = '#ffc72c';
    k.font = `30px ${FONT}`;
    k.fillText(CFG.kick, 512, 370);
  });
  for (const k of [1, 5]) {
    const [x, z, nx, nz] = pt(k, 0.5, 12);
    const s = add(new THREE.Mesh(new THREE.PlaneGeometry(10, 5), G(0xffffff, 1, { map: scr, side: 0 })));
    s.position.set(x, 30, z);
    s.rotation.y = Math.atan2(-nx, -nz);
    const bk = add(new THREE.Mesh(new THREE.BoxGeometry(10.6, 5.6, 0.6), M(0x0c0b0e)));
    bk.position.set(x + nx * 0.35, 30, z + nz * 0.35);
    bk.rotation.y = s.rotation.y;
  }

  // ---------- post: bloom + colour grade ----------
  const fx = new EffectComposer(R);
  fx.addPass(new RenderPass(S, cam));
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.55, 0.5, 0.82);
  fx.addPass(bloom);
  fx.addPass(new OutputPass());
  const grade = new ShaderPass({
    uniforms: {
      tDiffuse: { value: null },
      sat: { value: 1 },
      gain: { value: 1 },
      tint: { value: new THREE.Vector3(1, 1, 1) },
      vig: { value: 0.35 },
    },
    vertexShader:
      'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:
      'uniform sampler2D tDiffuse;uniform float sat,gain,vig;uniform vec3 tint;varying vec2 vUv;void main(){vec4 c=texture2D(tDiffuse,vUv);float l=dot(c.rgb,vec3(.2126,.7152,.0722));vec3 r=mix(vec3(l),c.rgb,sat)*tint*gain;float d=distance(vUv,vec2(.5));r*=1.-vig*d*d*1.5;gl_FragColor=vec4(r,c.a);}',
  });
  fx.addPass(grade);

  // ================= state =================
  const ST = {
    qty: 1,
    max: 60000,
    heat: false,
    access: false,
    match: false,
    day: false,
    season: false,
    live: true,
    admin: false,
    dyn: false,
    sales: false,
    edit: false,
  };
  const GATES = 'ABCDEFGH',
    SHORT = ['ERB', 'ZAW'];
  let mode = 'over',
    view = 'over',
    fly = null,
    cur = null,
    sel = [],
    focus = null,
    hover = null,
    yaw = 0,
    pitch = 0,
    pulse = false,
    boxSel = null,
    routeG = null,
    routeTex = null,
    routeInfo = null,
    saved = [],
    skipHash = false,
    hold = null;
  seats.forEach((s, i) => {
    s.i = i;
    s.st = s.avail ? 'free' : 'sold';
    s.off = TIERS[s.t].o + (s.row - 1) * TIERS[s.t].dr;
    s.rn = rnd() < 0.12;
  });
  const allSecs = Object.values(secs);
  for (const sec of allSecs) {
    sec.rows = {};
    sec.idx.forEach((i) => (sec.rows[seats[i].row] ??= []).push(i));
    sec.base = sec.price;
    if (sec.tier.key == 'L') {
      const r = sec.rows[1];
      if (r && r.length > 9)
        for (const a of [1, r.length - 3]) {
          Object.assign(seats[r[a]], { wc: 1, st: 'free' });
          Object.assign(seats[r[a + 1]], { comp: 1, st: 'free' });
        }
    }
  }
  const avail = (s) => s.st == 'free' && !(ST.season && s.rn);
  const soldR = (sec) =>
    sec.idx.reduce((a, i) => a + (seats[i].st == 'sold' || seats[i].st == 'held'), 0) / sec.idx.length;
  const freeN = (sec) => sec.idx.reduce((a, i) => a + avail(seats[i]), 0);
  const price = (sec) => (ST.dyn ? Math.round((sec.base * (0.8 + 0.6 * soldR(sec))) / 250) * 250 : sec.base);
  const money = (p) => CURRENCY[LANG]((Math.round(p / 250) * 250).toLocaleString('en-US'));
  const shown = (p) => (ST.season ? money(p * 19 * 0.8) : money(p));
  const per = () => (ST.season ? ' · ' + tr('season') : '');
  const label = (s) => tr(`${s.tier.name} {id}`, { id: s.id });

  // ================= colours =================
  const COL = {
    gold: 0x2ee66b,
    mine: 0xffffff,
    held: 0x3d9bff,
    held2: 0x15406f,
    blocked: 0x2a2a30,
    renew: 0x9a63ff,
    wc: 0x2f7bff,
    comp: 0x9fd0ff,
    hover: 0xfff0a8,
  };
  const hc = new THREE.Color();
  let pmin = 0,
    pmax = 1;
  function seatColor(s) {
    const sec = secs[s.sec];
    if (s.st == 'mine') return COL.mine;
    if (s.st == 'blocked') return ST.admin ? 0x4a4a55 : COL.blocked;
    if (sec !== cur) {
      if (sec === hover) return COL.hover;
      if (ST.admin && ST.sales)
        return hc
          .setHSL(0.62 * Math.max(0, Math.min(1, (1 - soldR(sec)) / 0.45)), 0.85, 0.45, THREE.SRGBColorSpace)
          .getHex();
      const p = price(sec);
      if (ST.heat)
        return p > ST.max
          ? 0x1e1216
          : hc
              .setHSL(
                Math.max(0, 0.33 * (1 - (p - pmin) / (pmax - pmin || 1))),
                0.8,
                0.42,
                THREE.SRGBColorSpace,
              )
              .getHex();
      if (p > ST.max) return hc.set(s.c).multiplyScalar(0.28).getHex();
      if (ST.access && avail(s) && (s.wc || s.comp)) return s.wc ? COL.wc : COL.comp;
      return s.c;
    }
    if (view == 'box') return s.c;
    if (s.st == 'held') return pulse ? COL.held : COL.held2;
    if (s.st == 'free' && ST.season && s.rn) return COL.renew;
    if (avail(s)) {
      if (ST.access && s.wc) return COL.wc;
      if (ST.access && s.comp) return COL.comp;
      return COL.gold;
    }
    return s.c;
  }
  function paint(list) {
    for (const i of list) sm.setColorAt(i, col.set(seatColor(seats[i])));
    sm.instanceColor.needsUpdate = true;
  }
  function refresh() {
    const ps = allSecs.filter((s) => s.tier.key != 'C').map(price);
    pmin = Math.min(...ps);
    pmax = Math.max(...ps);
    for (let i = 0; i < seats.length; i++) sm.setColorAt(i, col.set(seatColor(seats[i])));
    sm.instanceColor.needsUpdate = true;
  }

  // ================= view quality =================
  function viewInfo(s) {
    const t = TIERS[s.t],
      sec = secs[s.sec],
      notes = [];
    let sc = 92;
    const corner = sec.k % 2 == 1,
      end = sec.k == 2 || sec.k == 6;
    if (t.key == 'L') {
      if (s.row <= 3) {
        sc -= 14;
        notes.push('Low angle (front rows)');
      } else if (s.row >= 8 && s.row <= 18) sc += 4;
      if (s.row >= 21) {
        sc -= 4;
        notes.push('Club level overhead');
      }
    }
    if (t.key == 'U') {
      sc -= 6 + s.row * 0.7;
      if (s.row >= 16) notes.push('High up, far from pitch');
      if (s.row <= 2) {
        sc -= 5;
        notes.push('Glass rail in sightline');
      }
    }
    if (corner) {
      sc -= 10;
      notes.push('Angled view');
    }
    if (end) {
      sc -= 8;
      notes.push(t.key == 'L' && s.row <= 8 ? 'Goal net may block low view' : 'Behind the goal');
    }
    if (!end && !corner) {
      const h = (BAYS[sec.k] - 1) / 2,
        mid = Math.abs(sec.b - h) / h;
      sc -= mid * 8;
      if (mid < 0.3) notes.push('Near halfway line');
    }
    const roofS =
      t.key == 'C' || s.off >= 15.6 ? 'Under roof' : s.off >= 11 ? 'Partly covered' : 'Open to weather';
    const sun =
      ST.day && roofS != 'Under roof' && (sec.k <= 1 || sec.k == 7) ? 'Sun in your eyes (afternoon)' : null;
    return { score: Math.max(30, Math.min(99, Math.round(sc))), notes, roof: roofS, sun };
  }

  // ================= seat blocks =================
  function blockFrom(i, q) {
    const s = seats[i],
      r = secs[s.sec].rows[s.row],
      p = r.indexOf(i),
      ok = (j) => avail(seats[j]) || seats[j].st == 'mine';
    let best = null;
    for (let a = Math.max(0, p - q + 1); a <= p && a + q <= r.length; a++) {
      const w = r.slice(a, a + q);
      if (w.every(ok)) {
        const d = Math.abs(a + q / 2 - (p + 0.5));
        if (!best || d < best.d) best = { w, d };
      }
    }
    return best && best.w;
  }
  function bestBlock(sec, q) {
    let best = null;
    for (const r of Object.values(sec.rows))
      for (let a = 0; a + q <= r.length; a++) {
        const w = r.slice(a, a + q);
        if (!w.every((j) => avail(seats[j]))) continue;
        const sc = viewInfo(seats[w[q >> 1]]).score - Math.abs((a + q / 2) / r.length - 0.5) * 20;
        if (!best || sc > best.sc) best = { w, sc };
      }
    return best;
  }
  function bestOverall() {
    let best = null;
    for (const sec of allSecs) {
      if (sec.tier.key == 'C' || price(sec) > ST.max) continue;
      const b = bestBlock(sec, ST.qty);
      if (!b) continue;
      const sc = b.sc - price(sec) * 0.12;
      if (!best || sc > best.sc) best = { ...b, sc, sec };
    }
    return best;
  }
  function release() {
    const l = sel;
    sel.forEach((i) => {
      if (seats[i].st == 'mine') seats[i].st = 'free';
    });
    sel = [];
    paint(l);
    clearInterval(hold);
    hold = null;
  }
  function setSel(l) {
    release();
    sel = l;
    l.forEach((j) => (seats[j].st = 'mine'));
    paint(l);
  }

  // ================= camera =================
  const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);
  function go(p, t, { ms = 2000, via = null, done } = {}) {
    const pts = [cam.position.clone()];
    if (via) pts.push(via);
    pts.push(p);
    ctl.minDistance = 0;
    ctl.maxDistance = Infinity;
    ctl.minPolarAngle = 0;
    ctl.maxPolarAngle = Math.PI;
    ctl.minAzimuthAngle = -Infinity;
    ctl.maxAzimuthAngle = Infinity;
    fly = {
      c: new THREE.CatmullRomCurve3(pts, false, 'centripetal'),
      t0: ctl.target.clone(),
      t1: t.clone(),
      s: performance.now(),
      ms,
      done,
    };
    ctl.enabled = false;
    mode = 'fly';
  }
  function overPose() {
    const a = cam.aspect,
      el = 1.2,
      tn = Math.tan((cam.fov * Math.PI) / 360);
    let d;
    if (a >= 1) d = Math.max(172 / (2 * tn), 215 / (2 * tn * a));
    else d = Math.max(205 / (2 * tn), 172 / (2 * tn * a));
    return a >= 1 ? V(0, d * Math.sin(el), d * Math.cos(el)) : V(d * Math.cos(el), d * Math.sin(el), 0);
  }
  function standPose(s) {
    const t = s.tier,
      q = (s.b + 0.5) / BAYS[s.k],
      f = Math.max(1, Math.sqrt(1.25 / cam.aspect));
    const P = { L: [14, 4.4, 10, 9], C: [12, 8.5, 21, 14.5], U: [15, 15, 29, 25.5] }[t.key];
    const [x, z] = pt(s.k, q, -P[0] * f + (f - 1) * 4),
      [tx, tz] = pt(s.k, q, P[2]);
    return [V(x, P[1] + (f - 1) * 3, z), V(tx, P[3], tz)];
  }
  function limits(m) {
    ctl.enabled = !['seat', 'box', 'cmp'].includes(m);
    if (m == 'over' || m == 'route') {
      ctl.minDistance = m == 'over' ? 120 : 8;
      ctl.maxDistance = 900;
      ctl.minPolarAngle = 0;
      ctl.maxPolarAngle = m == 'over' ? 1.15 : 1.45;
      ctl.minAzimuthAngle = -Infinity;
      ctl.maxAzimuthAngle = Infinity;
      ctl.enableZoom = true;
    }
    if (m == 'stand') {
      const sp = new THREE.Spherical().setFromVector3(cam.position.clone().sub(ctl.target));
      ctl.minAzimuthAngle = sp.theta - 0.45;
      ctl.maxAzimuthAngle = sp.theta + 0.45;
      ctl.minPolarAngle = Math.max(0.3, sp.phi - 0.3);
      ctl.maxPolarAngle = Math.min(1.85, sp.phi + 0.12);
      ctl.minDistance = sp.radius * 0.45;
      ctl.maxDistance = sp.radius * 1.3;
      ctl.enableZoom = true;
    }
  }
  function setLook(dir) {
    yaw = Math.atan2(-dir.x, -dir.z);
    pitch = Math.asin(Math.max(-1, Math.min(1, dir.y)));
    cam.rotation.set(pitch, yaw, 0, 'YXZ');
  }
  function setCur(s) {
    const o = cur;
    cur = s;
    if (o && o !== s) paint(o.idx);
    if (s) paint(s.idx);
  }
  function toOverview() {
    clearRoute();
    release();
    setCur(null);
    focus = null;
    view = 'over';
    const p = overPose();
    go(p, V(0, 0, 0), {
      ms: 2200,
      via: cam.position
        .clone()
        .lerp(p, 0.5)
        .add(V(0, 40, 0)),
      done: () => {
        mode = 'over';
        limits('over');
      },
    });
    setHash('tickets');
    bar();
  }
  function toStand(s) {
    clearRoute();
    const from = mode;
    setCur(s);
    setHover(null);
    view = 'stand';
    const [p, t] = standPose(s);
    go(p, t, {
      ms: from == 'seat' || from == 'box' ? 1800 : 2300,
      via:
        from == 'over'
          ? cam.position
              .clone()
              .lerp(p, 0.55)
              .add(V(0, 25, 0))
          : from == 'seat' || from == 'box' || from == 'route'
            ? cam.position
                .clone()
                .lerp(p, 0.5)
                .add(V(0, 6, 0))
            : null,
      done: () => {
        mode = 'stand';
        limits('stand');
      },
    });
    setHash('section-' + s.id);
    bar();
  }
  function seatEye(s) {
    return V(s.x - s.nx * 0.1, s.y + 1.22, s.z - s.nz * 0.1);
  }
  function toSeat(i, far) {
    clearRoute();
    const s = seats[i];
    focus = i;
    setCur(secs[s.sec]);
    view = 'seat';
    const eye = seatEye(s),
      dir = V(s.x * 0.3, -1.5, s.z * 0.3)
        .sub(eye)
        .normalize();
    go(eye, eye.clone().addScaledVector(dir, 3), {
      ms: 2600,
      via: mode == 'over' || far ? V(s.x * 0.6, 60, s.z * 0.6) : V(s.x - s.nx * 7, s.y + 7, s.z - s.nz * 7),
      done: () => {
        mode = 'seat';
        limits('seat');
        setLook(dir);
      },
    });
    setHash(`seat-${s.sec}-${s.row}-${s.num}`);
    bar();
  }

  // ================= club boxes =================
  function boxOf(i) {
    const s = seats[i],
      sec = secs[s.sec],
      bi = Math.min(2, Math.floor(s.f * 3));
    return { sec, bi, idx: sec.idx.filter((j) => Math.min(2, Math.floor(seats[j].f * 3)) == bi) };
  }
  function toBox(i) {
    view = 'box';
    const b = (boxSel = boxOf(i)),
      qs = b.idx.map((j) => seats[j]);
    let cx = 0,
      cz = 0;
    qs.forEach((e) => {
      cx += e.x;
      cz += e.z;
    });
    cx /= qs.length;
    cz /= qs.length;
    const s = qs[0];
    const eye = V(cx + s.nx * 1.3, 14.6, cz + s.nz * 1.3),
      dir = V(-s.nx, -0.14, -s.nz).normalize();
    setCur(b.sec);
    view = 'box';
    go(eye, eye.clone().addScaledVector(dir, 3), {
      ms: 2400,
      via: V(cx - s.nx * 10, 16, cz - s.nz * 10),
      done: () => {
        mode = 'box';
        limits('box');
        setLook(dir);
      },
    });
    bar();
  }

  // ================= routes =================
  function sprite(text, bg) {
    const t = canvasTex(320, 96, (k) => {
      k.fillStyle = bg;
      k.beginPath();
      k.roundRect(4, 4, 312, 88, 24);
      k.fill();
      k.fillStyle = '#fff';
      k.font = `28px ${FONT}`;
      k.textAlign = 'center';
      k.textBaseline = 'middle';
      k.fillText(text, 160, 50);
    });
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true, toneMapped: false }),
    );
    sp.scale.set(7.5, 2.25, 1);
    sp.renderOrder = 999;
    return sp;
  }
  function clearRoute() {
    if (routeG) {
      S.remove(routeG);
      routeG = null;
      routeInfo = null;
    }
  }
  function showRoute() {
    const s = seats[focus],
      sec = secs[s.sec],
      k = sec.k,
      t = sec.tier,
      nb = BAYS[k],
      qc = (sec.b + 0.5) / nb,
      qa = (s.f < 0.5 ? sec.b : sec.b + 1) / nb,
      P = (q, off, y) => {
        const [x, z] = pt(k, q, off);
        return V(x, y, z);
      };
    const pts = [P(qc, 48, 0.5), P(qc, 40, 0.5), P(qc, 33, 0.5)],
      steps = [tr('Gate {g}', { g: GATES[k] }), tr('Concourse')];
    let note = '',
      cy = 3;
    if (t.key == 'L') {
      if (ST.access) {
        pts.push(P(qa, 12, 0.5), P(qa, -1.2, 0.5), P(qa, -1.2, 1.6));
        steps.push(tr('Pitch-level walkway'));
        if (s.row > 1) note = ' · ' + tr('has steps: pick a ♿ seat for step-free');
      } else {
        pts.push(P(qa, 24, 0.5), P(qa, 9.5, 5.3));
        steps.push(tr('Entrance {id}', { id: sec.id }));
      }
    }
    if (t.key == 'U') {
      pts.push(P(qc, 40, 19.2));
      pts.push(P(qa, 29.5, 25.4));
      steps.push(tr(ST.access ? 'Lift to upper concourse' : 'Stairs to upper concourse'), tr('Entrance {id}', { id: sec.id }));
      cy = 22;
      if (ST.access) note = ' · ' + tr('steps inside the tier');
    }
    if (t.key == 'C') {
      pts.push(P(qc, 33, 12.6), P(qc, 25, 12.6));
      steps.push(tr('Lift to club level'));
      cy = 15;
    }
    if (t.key != 'C') pts.push(P(qa, s.off, s.y + 0.2));
    pts.push(V(s.x, s.y + 0.2, s.z));
    steps.push(tr('Row {r}, seat {s}', { r: s.row, s: s.num }));
    clearRoute();
    routeG = new THREE.Group();
    const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.15),
      len = curve.getLength();
    routeTex = canvasTex(64, 8, (k) => {
      k.fillStyle = '#ffc72c';
      k.fillRect(0, 0, 40, 8);
    });
    routeTex.wrapS = THREE.RepeatWrapping;
    routeTex.repeat.set(len / 2.2, 1);
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 320, 0.32, 6),
      G(0xffffff, 1.6, { map: routeTex, depthTest: false, transparent: true }),
    );
    tube.renderOrder = 998;
    routeG.add(tube);
    const put = (sp, p) => {
      sp.position.copy(p);
      routeG.add(sp);
    };
    put(sprite(tr('GATE {g}', { g: GATES[k] }), '#b8860b'), P(qc, 48, 4));
    put(sprite(tr('WC'), '#2f6bd8'), P(Math.max(0, qc - 0.6 / nb), 34, cy));
    put(sprite(tr('FOOD'), '#d88a1f'), P(Math.min(1, qc + 0.6 / nb), 34, cy));
    put(sprite(tr('EXIT'), '#1f9a55'), P(qa, 40, cy + 2.5));
    put(sprite(tr('YOUR SEAT'), '#1f9a55'), V(s.x, s.y + 3, s.z));
    S.add(routeG);
    routeInfo = { steps, min: Math.max(2, Math.ceil(len / 1.1 / 60)), note };
    view = 'route';
    const p = P(qc, -26, 46),
      tg = P(qc, 16, 9);
    go(p, tg, {
      ms: 2200,
      via: cam.position
        .clone()
        .lerp(p, 0.5)
        .add(V(0, 15, 0)),
      done: () => {
        mode = 'route';
        limits('route');
      },
    });
    bar();
  }

  // ================= compare =================
  const camA = new THREE.PerspectiveCamera(50, 1, 0.1, 4000),
    camB = camA.clone();
  function poseCam(c, i) {
    const s = seats[i];
    c.position.copy(seatEye(s));
    c.lookAt(V(s.x * 0.3, -1.5, s.z * 0.3));
  }
  function seatLabel(i) {
    const s = seats[i],
      sec = secs[s.sec],
      v = viewInfo(s);
    return `<b>${tr('SECTION {id} · ROW {r}', { id: sec.id, r: s.row })} · ${tr('SEAT {s}', { s: s.num })}</b><br>${shown(price(sec))}${per()} · ${tr('View {v}/100', { v: v.score })} · ${tr(v.roof)}`;
  }
  function toCompare() {
    if (saved.length < 2) return toast(tr('Save two seats to compare'));
    poseCam(camA, saved[0]);
    poseCam(camB, saved[1]);
    view = mode = 'cmp';
    ctl.enabled = false;
    $('ca').innerHTML = seatLabel(saved[0]);
    $('cb').innerHTML = seatLabel(saved[1]);
    $('cmp').hidden = false;
    $('panel').hidden = true;
    bar();
  }
  function exitCompare() {
    $('cmp').hidden = true;
    if (focus !== null) {
      view = mode = 'seat';
      cam.rotation.set(pitch, yaw, 0, 'YXZ');
    } else {
      view = mode = 'over';
      limits('over');
    }
    bar();
  }
  function renderCompare() {
    const w = innerWidth,
      h = innerHeight,
      port = w < h;
    R.setScissorTest(true);
    [
      [camA, 0],
      [camB, 1],
    ].forEach(([c, j]) => {
      const x = port ? 0 : (j * w) / 2,
        y = port ? ((1 - j) * h) / 2 : 0,
        cw = port ? w : w / 2,
        ch = port ? h / 2 : h;
      c.aspect = cw / ch;
      c.updateProjectionMatrix();
      R.setViewport(x, y, cw, ch);
      R.setScissor(x, y, cw, ch);
      R.render(S, c);
    });
    R.setScissorTest(false);
    R.setViewport(0, 0, w, h);
  }
  function renderSaved() {
    $('cmpList').innerHTML =
      saved
        .map((i, n) => {
          const s = seats[i];
          return `<div class=row><span>${'AB'[n]} · ${tr('SECTION {id} · ROW {r}', { id: s.sec, r: s.row })} · ${tr('SEAT {s}', { s: s.num })}</span><button data-rm=${n}>✕</button></div>`;
        })
        .join('') || `<div class=m>${tr('Open a seat and tap “+ Compare”')}</div>`;
    $('cmpBtn').disabled = saved.length < 2;
  }

  // ================= matchday =================
  let fans = null,
    matchG = null,
    players = [],
    ball = null,
    carrier = 0,
    score = [0, 0],
    minute = 0,
    nextPass = 0;
  const ZERO = new THREE.Matrix4().makeScale(0, 0, 0),
    mtx = new THREE.Matrix4();
  function fanSet(i) {
    if (!fans) return;
    const s = seats[i];
    if (s.st == 'sold' || s.st == 'held') {
      sm.getMatrixAt(i, mtx);
      fans.setMatrixAt(i, mtx);
    } else fans.setMatrixAt(i, ZERO);
    fans.instanceMatrix.needsUpdate = true;
  }
  function buildMatch() {
    const fg = mergeGeometries([
      new THREE.BoxGeometry(0.36, 0.48, 0.24).translate(0, 0.66, 0.03),
      new THREE.BoxGeometry(0.19, 0.21, 0.19).translate(0, 1.03, 0.03),
    ]);
    fans = new THREE.InstancedMesh(fg, M(0xffffff, { roughness: 0.9 }), seats.length);
    const pal = [0xc8143c, 0xc8143c, 0xe9e4e6, 0x1b1a20, 0x8a0f25, 0xd9b08c];
    for (let i = 0; i < seats.length; i++) {
      fans.setColorAt(i, col.set(pal[Math.floor(rnd() * pal.length)]));
      fanSet(i);
    }
    S.add(fans);
    matchG = new THREE.Group();
    S.add(matchG);
    const pg = new THREE.CapsuleGeometry(0.33, 1.1, 4, 8).translate(0, 0.88, 0);
    for (let n = 0; n < 22; n++) {
      const team = n < 11 ? 0 : 1,
        m = new THREE.Mesh(pg, M(team ? 0xeef0f6 : 0xc8143c, { side: 0 }));
      m.position.set((team ? 1 : -1) * (5 + rnd() * 40), 0, (rnd() - 0.5) * 56);
      matchG.add(m);
      players.push({ m, team, t: m.position.clone() });
    }
    ball = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), G(0xffffff, 1.2));
    ball.position.y = 0.28;
    matchG.add(ball);
  }
  function tickMatch(dt, now) {
    for (const p of players) {
      if (p.m.position.distanceTo(p.t) < 1 || rnd() < 0.006)
        p.t.set((p.team ? 1 : -1) * (-8 + rnd() * 52), 0, (rnd() - 0.5) * 60);
      const d = p.t.clone().sub(p.m.position);
      p.m.position.addScaledVector(d.normalize(), Math.min(d.length(), 5.5 * dt));
    }
    const c = players[carrier].m.position;
    if (now > nextPass) {
      carrier = Math.floor(rnd() * 22);
      nextPass = now + 1200 + rnd() * 1800;
    }
    const to = V(c.x + 0.6, 0.28, c.z + 0.3),
      d = to.sub(ball.position);
    ball.position.addScaledVector(d.normalize(), Math.min(d.length(), 16 * dt));
  }
  const sctx = scr.image.getContext('2d');
  function drawScreen() {
    const k = sctx;
    k.fillStyle = '#07070a';
    k.fillRect(0, 0, 1024, 512);
    k.textAlign = 'center';
    k.fillStyle = '#fff';
    if (ST.match) {
      k.font = `120px ${FONT}`;
      k.fillText(`${score[0]} - ${score[1]}`, 512, 250);
      k.font = `44px ${FONT}`;
      k.fillText(`${SHORT[0]}`, 170, 250);
      k.fillText(`${SHORT[1]}`, 854, 250);
      k.fillStyle = '#ffc72c';
      k.font = `40px ${FONT}`;
      k.fillText(`${minute}'`, 512, 380);
    } else {
      k.font = `58px ${FONT}`;
      k.fillText(CFG.club, 512, 170);
      k.font = `40px ${FONT}`;
      k.fillText('V  ' + CFG.opp, 512, 260);
      k.fillStyle = '#ffc72c';
      k.font = `30px ${FONT}`;
      k.fillText(CFG.kick, 512, 370);
    }
    scr.needsUpdate = true;
  }
  setInterval(() => {
    if (!ST.match) return;
    minute = minute >= 90 ? 0 : minute + 1;
    if (minute == 0) score = [0, 0];
    if (rnd() < 0.035) {
      const t = rnd() < 0.55 ? 0 : 1;
      score[t]++;
      toast(tr('GOAL! {a} {x} - {y} {b}', { a: SHORT[0], x: score[0], y: score[1], b: SHORT[1] }));
    }
    drawScreen();
  }, 2000);

  // ================= day / night =================
  const sun = new THREE.DirectionalLight(0xfff2dc, 0);
  sun.position.set(-50, 95, 120);
  sun.castShadow = false;
  Object.assign(sun.shadow.camera, { left: -120, right: 120, top: 120, bottom: -120, near: 10, far: 420 });
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0006;
  S.add(sun);
  R.shadowMap.enabled = true;
  R.shadowMap.type = THREE.PCFSoftShadowMap;
  roofMesh.castShadow = true;
  S.traverse((o) => {
    if (o.isMesh) o.receiveShadow = true;
  });
  sm.receiveShadow = true;
  function setDay(d) {
    S.background.set(d ? 0x86afd6 : 0x050307);
    S.fog.color.set(d ? 0xa8c2da : 0x0f0c06);
    hemi.intensity = d ? 1.9 : 1.05;
    hemi.color.set(d ? 0xeaf3ff : 0xfff1dc);
    hemi.groundColor.set(d ? 0x5c5a50 : 0x2a1a08);
    dirs.forEach((l) => {
      l.intensity = d ? 0.35 : 1.35;
    });
    sun.intensity = d ? 2.8 : 0;
    sun.castShadow = d;
    lampM.color.set(0xfff6e8).multiplyScalar(d ? 0.9 : 1.9);
    outM.color.set(0xfff2dc).multiplyScalar(d ? 0.5 : 0.9);
    groundM.color.set(d ? 0x56604c : 0x050307);
    bloom.strength = d ? 0.18 : 0.55;
    R.toneMappingExposure = d ? 1.02 : 0.95;
    bar();
  }

  // ================= live updates (simulated server) =================
  let heldList = [];
  setInterval(() => {
    if (!ST.live) return;
    const now = performance.now(),
      ch = [];
    let soldHere = 0;
    for (let n = 0; n < 16; n++) {
      const i = Math.floor(rnd() * seats.length),
        s = seats[i];
      if (s.st == 'free' && s.t != 1 && !s.wc) {
        s.st = 'held';
        s.ht = now;
        heldList.push(i);
        ch.push(i);
      }
    }
    if (cur && cur.tier.key != 'C') {
      const fr = cur.idx.filter((i) => seats[i].st == 'free');
      for (let n = 0; n < 2 && fr.length; n++) {
        const i = fr[Math.floor(rnd() * fr.length)];
        seats[i].st = 'held';
        seats[i].ht = now;
        heldList.push(i);
        ch.push(i);
      }
    }
    heldList = heldList.filter((i) => {
      const s = seats[i];
      if (s.st != 'held') return false;
      if (now - s.ht < 9000) return true;
      s.st = rnd() < 0.6 ? 'sold' : 'free';
      if (s.st == 'sold' && cur && s.sec == cur.id) soldHere++;
      ch.push(i);
      return false;
    });
    paint(ch);
    ch.forEach(fanSet);
    if (soldHere && view == 'stand')
      toast(tr('{n} seats just sold in {id}', { n: soldHere, id: cur.id }));
    if (view == 'stand' || view == 'over') bar();
    stats();
  }, 2500);
  setInterval(() => {
    pulse = !pulse;
    if (cur) paint(cur.idx.filter((i) => seats[i].st == 'held'));
  }, 450);

  // ================= admin =================
  function stats() {
    if (!ST.admin) return;
    let sold = 0,
      rev = 0,
      held = 0,
      bl = 0;
    for (const sec of allSecs) {
      const p = price(sec);
      for (const i of sec.idx) {
        const st = seats[i].st;
        if (st == 'sold') {
          sold++;
          rev += p;
        } else if (st == 'held') held++;
        else if (st == 'blocked') bl++;
      }
    }
    $('stats').innerHTML = tr(
      'Sold <b>{p}%</b> ({n} seats)<br>Revenue <b>{rev}</b> this match<br>Held right now <b>{h}</b> · Blocked <b>{b}</b>',
      { p: ((sold / seats.length) * 100).toFixed(1), n: sold.toLocaleString('en-US'), rev: money(rev), h: held, b: bl },
    );
  }
  function exportJSON() {
    const key = (i) => `${seats[i].row}-${seats[i].num}`;
    const data = {
      venue: CFG.ground,
      generated: new Date().toISOString(),
      sections: allSecs.map((sec) => ({
        id: sec.id,
        tier: sec.tier.name,
        stand: SEG[sec.k][0],
        basePrice: sec.base,
        rows: Object.fromEntries(Object.entries(sec.rows).map(([r, a]) => [r, a.length])),
        blocked: sec.idx.filter((i) => seats[i].st == 'blocked').map(key),
        accessible: sec.idx.filter((i) => seats[i].wc).map(key),
      })),
    };
    const txt = JSON.stringify(data, null, 1);
    navigator.clipboard.writeText(txt).then(
      () => toast(tr('Venue JSON copied ({kb} KB)', { kb: Math.round(txt.length / 1024) })),
      () => toast(tr('Your browser blocked copying')),
    );
  }

  // ================= links =================
  let curHash = '';
  function setHash(h) {
    curHash = h || 'tickets';
    opts.onHash && opts.onHash(curHash);
  }
  function openHash(h) {
    h = h || '';
    curHash = h;
    let m = h.match(/^seat-(\d+)-(\d+)-(\d+)$/);
    if (m && secs[m[1]]) {
      const r = secs[m[1]].rows[m[2]] || [],
        i = r.find((j) => seats[j].num == +m[3]);
      if (i !== undefined) {
        if (avail(seats[i])) setSel([i]);
        else toast(tr('That seat is taken: view only'));
        toSeat(i, true);
        return;
      }
    }
    m = h.match(/^section-(\d+)$/);
    if (m && secs[m[1]]) toStand(secs[m[1]]);
  }

  function itemOf(i) {
    const s = seats[i],
      sec = secs[s.sec],
      p = price(sec);
    return {
      key: `${s.sec}-${s.row}-${s.num}`,
      section: s.sec,
      row: s.row,
      seat: s.num,
      tier: sec.tier.name,
      stand: SEG[sec.k][0],
      gate: GATES[sec.k],
      view: viewInfo(s).score,
      roof: viewInfo(s).roof,
      price: ST.season ? Math.round((p * 19 * 0.8) / 1000) * 1000 : p,
    };
  }
  function checkoutSel() {
    if (!sel.length) return;
    opts.onCheckout && opts.onCheckout({ season: ST.season, items: sel.map(itemOf) });
  }
  function checkoutBox() {
    const b = boxSel,
      n = b.idx.length,
      p = price(b.sec);
    opts.onCheckout &&
      opts.onCheckout({
        season: ST.season,
        box: true,
        items: [
          {
            key: `box-${b.sec.id}-${'ABC'[b.bi]}`,
            keys: b.idx.map((i) => `${seats[i].sec}-${seats[i].row}-${seats[i].num}`),
            section: b.sec.id,
            box: `${b.sec.id}-${'ABC'[b.bi]}`,
            guests: n,
            tier: 'Club box',
            stand: SEG[b.sec.k][0],
            gate: GATES[b.sec.k],
            price: (ST.season ? Math.round((p * 19 * 0.8) / 1000) * 1000 : p) * n,
          },
        ],
      });
  }
  const findKey = (k) => {
    const m = k.match(/^(\d+)-(\d+)-(\d+)$/);
    if (!m || !secs[m[1]]) return null;
    const r = secs[m[1]].rows[m[2]] || [];
    const i = r.find((j) => seats[j].num == +m[3]);
    return i === undefined ? null : i;
  };
  // ================= UI =================
  $('brand').textContent = CFG.ground;
  $('match').textContent = `${CFG.club} V ${CFG.opp} · ${CFG.kick}`;
  function legend() {
    const L = (c, k) => `<span class=leg><i style="background:${c}"></i>${tr(k)}</span>`;
    let l = L('#2ee66b', 'Available') + L('#3d9bff', 'Being held');
    if (ST.access) l += L('#2f7bff', '♿ Wheelchair') + L('#9fd0ff', 'Companion');
    if (ST.season) l += L('#9a63ff', 'Renewals');
    return `<div class=legs>${l}</div>`;
  }
  function bar() {
    const b = $('bar');
    const all = `<button data-a=all>${tr('← All sections')}</button>`;
    let h = '';
    if (view == 'over')
      h = `<div class=m>${tr('Tickets: {n} · up to {max}', { n: ST.qty, max: money(ST.max) })}${ST.season ? ' · ' + tr('per match · season mode') : ''} · ${tr('tap a section')}</div><div class=btns><button class=p data-a=best>${tr('Best available')}</button></div>`;
    else if (view == 'stand' && cur) {
      if (ST.admin && ST.edit)
        h = `<div><b>${tr('EDITING {id}', { id: cur.id })}</b><div class=m>${tr('Tap free seats to block or unblock them')}</div></div><div class=btns>${all}</div>`;
      else if (cur.tier.key == 'C')
        h = `<div><b>${tr('CLUB {id}', { id: cur.id })}</b><div class=m>${tr('Private boxes · tap a green box to look inside')}</div></div><div class=btns>${all}</div>`;
      else
        h = `<div><b>${label(cur).toUpperCase()}</b><div class=m>${tr('{n} available from {p}', { n: freeN(cur), p: shown(price(cur)) })}${per()}${ST.dyn ? ' · ' + tr('demand pricing') : ''}</div></div>${legend()}<div class=btns><button data-a=bt>${tr('Best {n} together', { n: ST.qty })}</button>${all}</div>`;
    } else if (view == 'seat' && focus !== null) {
      const s = seats[focus],
        sec = secs[s.sec],
        v = viewInfo(s),
        mine = sel.includes(focus),
        n = mine ? sel.length : 1,
        nums = mine ? sel.map((i) => seats[i].num) : [s.num],
        p = price(sec);
      const seatTxt = n > 1 ? tr('SEATS {a}–{b}', { a: Math.min(...nums), b: Math.max(...nums) }) : tr('SEAT {s}', { s: s.num });
      const info = [tr('View {v}/100', { v: v.score }), tr(v.roof), ...v.notes.map((x) => tr(x))];
      if (v.sun) info.push('☀ ' + tr(v.sun));
      h = `<div><b>${tr('SECTION {id} · ROW {r}', { id: sec.id, r: s.row })} · ${seatTxt}</b><div class=m>${tr(sec.tier.name + ' Tier')} · ${n > 1 ? n + ' × ' : ''}${shown(p)}${n > 1 ? ' = ' + shown(p * n) : ''}${per()}</div><div class=m>${info.join(' · ')}</div></div>
  <div class=btns><button data-a=route>${tr('Route')}</button><button data-a=cmp>${tr('+ Compare')}</button><button data-a=share>${tr('Share')}</button><button data-a=other>${tr('Other seats')}</button>${mine ? `<button class=p data-a=book>${tr(ST.season ? 'Season ticket' : 'Checkout')} · ${shown(p * n)}</button>` : ''}</div>`;
    } else if (view == 'box' && boxSel) {
      const bx = boxSel,
        n = bx.idx.length,
        free = bx.idx.every((i) => avail(seats[i])),
        p = price(bx.sec);
      h = `<div><b>${tr('BOX {id}', { id: `${bx.sec.id}-${'ABC'[bx.bi]}` })}</b><div class=m>${tr('{n} guests', { n })} · ${shown(p * n)} ${tr(ST.season ? 'season' : 'per match')}</div><div class=m>${tr('Private bar · 3-course dining · Padded seats · Parking pass')}</div></div><div class=btns><button data-a=other>${tr('← Back to section')}</button><button class=p data-a=bookbox ${free ? '' : 'disabled'}>${tr(free ? 'Book whole box' : 'Box already booked')}</button></div>`;
    } else if (view == 'route' && routeInfo)
      h = `<div><b>${tr('ROUTE TO YOUR SEAT')}</b><div class=m>${routeInfo.steps.join(LANG == 'en' ? ' → ' : ' ← ')}</div><div class=m>${tr('About {n} min walk', { n: routeInfo.min })}${routeInfo.note}</div></div><div class=btns><button data-a=back>${tr('Back to seat')}</button></div>`;
    else if (view == 'cmp') h = `<div class=btns><button data-a=xcmp>${tr('Exit compare')}</button></div>`;
    b.innerHTML = h || `<div class=m>${tr('Loading…')}</div>`;
  }
  function startHold(btn, txt) {
    let left = 600;
    clearInterval(hold);
    const tick = () => {
      btn.textContent = `${txt} · ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
      if (left-- <= 0) {
        clearInterval(hold);
        btn.textContent = 'Hold expired';
      }
    };
    tick();
    hold = setInterval(tick, 1000);
    btn.disabled = true;
    btn.classList.add('ok');
  }
  $('bar').onclick = (e) => {
    const a = e.target.dataset.a;
    if (!a) return;
    if (a == 'all') toOverview();
    if (a == 'other') {
      release();
      toStand(cur);
    }
    if (a == 'best') {
      const b = bestOverall();
      if (!b) return toast(tr('No {n} seats together under {max}', { n: ST.qty, max: money(ST.max) }));
      setSel(b.w);
      toSeat(b.w[b.w.length >> 1], true);
    }
    if (a == 'bt') {
      const b = bestBlock(cur, ST.qty);
      if (!b) return toast(tr('No {n} seats together in {id}', { n: ST.qty, id: cur.id }));
      setSel(b.w);
      toSeat(b.w[b.w.length >> 1]);
    }
    if (a == 'book') checkoutSel();
    if (a == 'bookbox') checkoutBox();
    if (a == 'route') showRoute();
    if (a == 'back') {
      clearRoute();
      toSeat(focus);
    }
    if (a == 'cmp') {
      if (saved.includes(focus)) return toast(tr('Already saved'));
      if (saved.length == 2) saved.shift();
      saved.push(focus);
      renderSaved();
      toast(
        tr(saved.length == 2 ? 'Saved. Open the menu ☰ to compare' : 'Saved seat A. Save one more to compare'),
      );
    }
    if (a == 'share') {
      const url = location.href;
      navigator.clipboard.writeText(url).then(
        () => toast(tr('Seat link copied')),
        () => toast(url),
      );
    }
    if (a == 'xcmp') exitCompare();
  };
  function toast(t) {
    const el = $('toast');
    el.textContent = t;
    el.classList.add('on');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove('on'), 2200);
  }
  function setHover(s) {
    if (hover === s) return;
    const o = hover;
    hover = s;
    if (o) paint(o.idx);
    if (s) paint(s.idx);
    $('tip').hidden = !s;
    if (s) {
      const r = soldR(s),
        wc = s.idx.filter((i) => seats[i].wc && avail(seats[i])).length;
      $('tip').innerHTML =
        `<b>${label(s)}</b>${tr('{n} seats from {p}', { n: freeN(s), p: shown(price(s)) })}${per()}${ST.admin && ST.sales ? ' · ' + tr('{x}% sold', { x: Math.round(r * 100) }) : ''}${ST.access && wc ? ` · ♿ ${wc}` : ''}${ST.dyn ? ' · ' + tr('demand ×{x}', { x: (price(s) / s.base).toFixed(2) }) : ''}`;
    }
  }
  // panel
  $('menuBtn').onclick = () => {
    $('panel').hidden = !$('panel').hidden;
    renderSaved();
    stats();
  };
  $('panel').addEventListener('change', (e) => {
    const k = e.target.dataset.k;
    if (!k) return;
    ST[k] = e.target.checked;
    if (k == 'match') {
      if (!fans) buildMatch();
      fans.visible = matchG.visible = ST.match;
      drawScreen();
    }
    if (k == 'day') setDay(ST.day);
    if (k == 'admin') {
      $('adm').hidden = !ST.admin;
      if (!ST.admin) {
        ST.sales = ST.edit = ST.dyn = false;
        $('adm')
          .querySelectorAll('input')
          .forEach((x) => (x.checked = false));
      }
      stats();
    }
    if (k == 'edit' && ST.edit) toast(tr('Open a section, then tap seats to block them'));
    refresh();
    bar();
  });
  $('panel').addEventListener('click', (e) => {
    const q = e.target.dataset.q;
    if (q) {
      ST.qty = Math.max(1, Math.min(6, ST.qty + +q));
      $('qty').textContent = ST.qty;
      bar();
    }
    const rm = e.target.dataset.rm;
    if (rm !== undefined) {
      saved.splice(+rm, 1);
      renderSaved();
    }
    if (e.target.id == 'bestBtn') {
      $('panel').hidden = true;
      $('bar').querySelector('[data-a=best]')?.click() ??
        (() => {
          const b = bestOverall();
          if (!b) return toast(tr('Nothing matches'));
          setSel(b.w);
          toSeat(b.w[b.w.length >> 1], true);
        })();
    }
    if (e.target.id == 'cmpBtn') toCompare();
    if (e.target.id == 'exp') exportJSON();
    if (e.target.id == 'unblock') {
      const l = seats.filter((s) => s.st == 'blocked').map((s) => ((s.st = 'free'), s.i));
      paint(l);
      stats();
      toast(tr('Unblocked {n} seats', { n: l.length }));
    }
  });
  let rq = 0;
  $('max').oninput = (e) => {
    ST.max = +e.target.value;
    $('maxv').textContent = money(ST.max);
    cancelAnimationFrame(rq);
    rq = requestAnimationFrame(() => {
      refresh();
      bar();
    });
  };

  // ================= input =================
  const ray = new THREE.Raycaster(),
    ndc = new THREE.Vector2();
  function pick(x, y) {
    ndc.set((x / innerWidth) * 2 - 1, (-y / innerHeight) * 2 + 1);
    ray.setFromCamera(ndc, cam);
    const h = ray.intersectObject(sm, false)[0];
    return h ? h.instanceId : null;
  }
  let down = null,
    dragging = false,
    pend = null;
  R.domElement.addEventListener('pointerdown', (e) => {
    down = [e.clientX, e.clientY, yaw, pitch];
    dragging = false;
  });
  addEventListener('pointerup', () => {
    down = null;
  });
  R.domElement.addEventListener('pointermove', (e) => {
    if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) dragging = true;
    if ((mode == 'seat' || mode == 'box') && down) {
      yaw = down[2] + (e.clientX - down[0]) * 0.0045;
      pitch = Math.max(-0.9, Math.min(0.6, down[3] + (e.clientY - down[1]) * 0.0045));
      cam.rotation.set(pitch, yaw, 0, 'YXZ');
      return;
    }
    if (mode == 'over' && !down && e.pointerType == 'mouse') pend = [e.clientX, e.clientY];
  });
  R.domElement.addEventListener('pointerleave', () => {
    if (mode == 'over') setHover(null);
  });
  R.domElement.addEventListener('click', (e) => {
    if (dragging || !['over', 'stand'].includes(mode)) return;
    const i = pick(e.clientX, e.clientY);
    if (i === null) return;
    const s = seats[i],
      sc = secs[s.sec];
    if (mode == 'over') {
      setHover(sc);
      setTimeout(() => toStand(sc), e.pointerType == 'mouse' ? 0 : 350);
      return;
    }
    if (sc !== cur) return toStand(sc);
    if (ST.admin && ST.edit) {
      if (s.st == 'blocked') s.st = 'free';
      else if (s.st == 'free') s.st = 'blocked';
      else return toast(tr('Only free seats can be blocked'));
      paint([i]);
      bar();
      stats();
      return;
    }
    if (sc.tier.key == 'C') return toBox(i);
    if (!avail(s))
      return toast(
        s.st == 'held'
          ? tr('Someone is holding this seat right now')
          : ST.season && s.rn
            ? tr('Reserved for a renewing season ticket holder')
            : tr('Seat not available. Pick a green seat'),
      );
    const blk = ST.qty > 1 ? blockFrom(i, ST.qty) : [i];
    if (!blk) return toast(tr('No {n} seats together here. Try “Best {n} together”', { n: ST.qty }));
    setSel(blk);
    toSeat(i);
  });

  // ================= loop =================
  function size() {
    cam.aspect = innerWidth / innerHeight;
    cam.fov = cam.aspect < 1 ? 55 : 40;
    cam.updateProjectionMatrix();
    R.setSize(innerWidth, innerHeight);
    fx.setSize(innerWidth, innerHeight);
    if (mode == 'over') {
      cam.position.copy(overPose());
      ctl.target.set(0, 0, 0);
      ctl.update();
    }
  }
  addEventListener('resize', size);
  size();
  limits('over');
  refresh();
  bar();
  renderSaved();
  drawScreen();
  const tv = new THREE.Vector3();
  let last = performance.now();
  const loop = () => {
    const now = performance.now(),
      dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (fly) {
      const k = Math.min(1, (now - fly.s) / fly.ms),
        e = ease(k);
      cam.position.copy(fly.c.getPoint(e));
      ctl.target.lerpVectors(fly.t0, fly.t1, ease(Math.min(1, k * 1.15)));
      cam.lookAt(ctl.target);
      if (k == 1) {
        const d = fly.done;
        fly = null;
        d && d();
      }
    } else if (ctl.enabled) ctl.update();
    if (pend && mode == 'over') {
      const i = pick(pend[0], pend[1]);
      setHover(i === null ? null : secs[seats[i].sec]);
      pend = null;
    }
    if (hover && mode == 'over') {
      tv.copy(hover.c).project(cam);
      const t = $('tip').style;
      t.left = ((tv.x + 1) / 2) * innerWidth + 'px';
      t.top = ((1 - tv.y) / 2) * innerHeight + 'px';
    }
    if (routeTex) routeTex.offset.x -= dt * 0.9;
    if (ST.match && matchG) tickMatch(dt, now);
    const t = THREE.MathUtils.smoothstep(cam.position.y, 45, 150),
      dy = ST.day ? 0.25 : 1;
    grade.uniforms.sat.value = 1 - 0.45 * t * dy;
    grade.uniforms.gain.value = 1 + 0.45 * t * dy;
    grade.uniforms.tint.value.set(1 + 0.05 * t * dy, 1, 1 - 0.12 * t * dy);
    S.fog.near = 60 + t * 3000;
    S.fog.far = (ST.day ? 900 : 480) + t * 4000;
    roof.visible = cam.position.y < 36.5;
    if (mode == 'cmp') renderCompare();
    else fx.render();
  };
  R.setAnimationLoop(loop);

  if (import.meta.env.DEV)
    window.__T = {
      ST,
      secs,
      seats,
      toStand: (id) => toStand(secs[id]),
      toSeat,
      setSel,
      bestOverall,
      showRoute,
      toBox,
      toCompare,
      saved,
      set: (k, v) => {
        const el = document.querySelector(`[data-k=${k}]`);
        el.checked = v;
        el.dispatchEvent(new Event('change', { bubbles: true }));
      },
      proj: (p) => {
        tv.copy(p).project(cam);
        return [((tv.x + 1) / 2) * innerWidth, ((1 - tv.y) / 2) * innerHeight];
      },
      mode: () => mode,
      click: (a) => $('bar').querySelector(`[data-a=${a}]`)?.click(),
    };

  return {
    setLang(l) {
      LANG = ENGINE_STRINGS[l] ? l : 'en';
      root.querySelectorAll('[data-t]').forEach((el) => (el.textContent = tr(el.dataset.t)));
      $('maxv').textContent = money(ST.max);
      const hv = hover;
      hover = null;
      if (hv) setHover(hv);
      bar();
      renderSaved();
      stats();
    },
    open(t) {
      t = t || 'tickets';
      if (t === curHash) return;
      if (t.startsWith('route-')) {
        curHash = t;
        const i = findKey(t.slice(6));
        if (i !== null) {
          toSeat(i, true);
          setTimeout(showRoute, 2900);
        }
        return;
      }
      if (t === 'tickets') {
        curHash = t;
        if (mode !== 'over' && mode !== 'fly') toOverview();
        return;
      }
      openHash(t);
    },
    pause() {
      R.setAnimationLoop(null);
    },
    resume() {
      size();
      last = performance.now();
      R.setAnimationLoop(loop);
    },
    setMatch(m) {
      CFG.opp = m.opp;
      CFG.kick = m.kick;
      SHORT[1] = m.code;
      $('match').textContent = `${CFG.club} V ${CFG.opp} · ${CFG.kick}`;
      drawScreen();
    },
    markSold(keys) {
      const ch = [];
      keys.forEach((k) => {
        const i = findKey(k);
        if (i !== null) {
          seats[i].st = 'sold';
          ch.push(i);
        }
      });
      sel = sel.filter((i) => !ch.includes(i));
      paint(ch);
      ch.forEach(fanSet);
    },
    route(k) {
      const i = findKey(k);
      if (i === null) return;
      toSeat(i, true);
      setTimeout(showRoute, 2900);
    },
    overview: () => toOverview(),
    release,
  };
}
