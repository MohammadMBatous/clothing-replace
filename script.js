const $ = s => document.querySelector(s);
const cv = $('#cv'), cx = cv.getContext('2d');
let F = "'Cairo',sans-serif";
const PAL = [
  { n: 'كرفت', bg: '#151515', ac: '#e02d3d', l: 'arc' },
  { n: 'عنابي', bg: '#e6d9b5', ac: '#5a1424', l: 'arc' },
  { n: 'زمردي', bg: '#0f3d32', ac: '#d4af37', l: 'glow' },
  { n: 'ملكي', bg: '#0b1f4b', ac: '#3e7bfa', l: 'glow' },
  { n: 'بنفسجي', bg: '#2a1245', ac: '#c77dff', l: 'frame' },
  { n: 'مشمشي', bg: '#fff1e0', ac: '#f26b1d', l: 'arc' },
  { n: 'وردي', bg: '#ffe4ec', ac: '#d81b60', l: 'glow' },
  { n: 'تركوازي', bg: '#d9f7f3', ac: '#00838f', l: 'arc' },
  { n: 'فحمي', bg: '#3b3a3f', ac: '#e02d3d', l: 'frame' },
  { n: 'ليموني', bg: '#f4f9d0', ac: '#556b2f', l: 'glow' },
  { n: 'ناصع', bg: '#ffffff', ac: '#151515', l: 'arc' },
  { n: 'أصفر', bg: '#ffd60a', ac: '#151515', l: 'frame' },
  { n: 'زيتي', bg: '#2f3b2a', ac: '#c9b27c', l: 'arc' },
  { n: 'سماوي', bg: '#e3f2ff', ac: '#0d47a1', l: 'frame' },
  { n: 'أحمر داكن', bg: '#ae2430', ac: '#151515', l: 'glow' },
  { n: 'رملي', bg: '#c8a97e', ac: '#3b3a3f', l: 'arc' },
  { n: 'ذهبي ملكي', bg: '#14110c', ac: '#c9a227', l: 'circle' },
  { n: 'عاجي', bg: '#f7f1e5', ac: '#8c1c2b', l: 'slant' },
  { n: 'بحري', bg: '#0a2540', ac: '#00c2a8', l: 'rings' },
  { n: 'مرجاني', bg: '#fff5f0', ac: '#ff5a5f', l: 'circle' },
  { n: 'أسود مائل', bg: '#101114', ac: '#e02d3d', l: 'stripes' },
  { n: 'نعناعي', bg: '#e8fbf1', ac: '#0f8b5f', l: 'dots' },
  { n: 'نيلي', bg: '#1b1f3b', ac: '#ffb703', l: 'corners' },
  { n: 'رصاصي', bg: '#eceff1', ac: '#263238', l: 'slant' },
  { n: 'عنبري', bg: '#2b1810', ac: '#ff9f1c', l: 'rings' },
  { n: 'ثلجي', bg: '#f2f7fb', ac: '#1565c0', l: 'stripes' },
  { n: 'ياقوتي', bg: '#3a0a1a', ac: '#f4c7a1', l: 'dots' },
  { n: 'كحلي', bg: '#0f172a', ac: '#38bdf8', l: 'corners' }
];
const KEYS = ['name', 'desc', 'scan', 'q1', 'q2', 'logo', 'cut'];
const st = {
  w: 1080, h: 1080, bg: PAL[0].bg, ac: PAL[0].ac, autoLay: PAL[0].l, layout: 'auto', logoMode: 'auto',
  name: $('#name').value, desc: $('#desc').value, scan: $('#scan').value, scale: 1, ts: 1, ds: 1, gs: 1,
  src: null, cut: null, logo: null, q1: null, q2: null,
  edit: false, exp: false, nc: null, dc: null, sc: null, act: null, hits: {},
  off: Object.fromEntries(KEYS.map(k => [k, { x: 0, y: 0 }]))
};

const rgb = x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16));
const hex = a => '#' + a.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
const lum = x => { const [r, g, b] = rgb(x); return (.299 * r + .587 * g + .114 * b) / 255 };
const ink = x => lum(x) > .58 ? '#151515' : '#ffffff';
const mix = (a, b, t) => { const p = rgb(a), q = rgb(b); return hex(p.map((v, i) => v + (q[i] - v) * t)) };
const rg = (x, a) => `rgba(${rgb(x).join(',')},${a})`;
const hsl = (h, s, l) => {
  h = ((h % 360) + 360) % 360;
  const a = s * Math.min(l, 1 - l), f = n => { const k = (n + h / 30) % 12; return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)) * 1 };
  return hex([f(0) * 255, f(8) * 255, f(4) * 255]);
};
const toHsl = (r, g, b) => {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  let h = 0, s = 0;
  if (d) { s = d / (1 - Math.abs(2 * l - 1)); h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60 }
  return [h, s, l];
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = (a, b) => a + Math.random() * (b - a);

let raf;
const draw = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(render) };

const loadFile = (f, cb) => { const i = new Image(); i.onload = () => cb(i); i.src = URL.createObjectURL(f) };
const local = location.protocol === 'file:';
const A = window.ASSETS || {};
const asset = (src, cb) => { if (!src) return; const i = new Image(); if (src.slice(0, 5) !== 'data:') i.crossOrigin = 'anonymous'; i.onload = () => cb(i); i.src = src };
const SAMPLE = 'شركة كرفت متخصصون في تجارة كافة أصناف الزي العربي امسح الرمز للتواصل معنا ابتثجحخدذرزسشصضطظعغفقكلمنهوي ةىءآأإؤئ CRAFT 0123456789';
const loadFont = f => Promise.all([400, 600, 700, 900].map(w => document.fonts.load(`${w} 20px "${f}"`, SAMPLE + st.name + st.desc + st.scan).catch(() => 0)));

function cutout(img, remove, tol) {
  const sc = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.round(img.naturalWidth * sc), h = Math.round(img.naturalHeight * sc);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(img, 0, 0, w, h);
  const id = x.getImageData(0, 0, w, h), d = id.data;
  let hasA = false;
  for (let i = 3; i < d.length; i += 4 * 61) if (d[i] < 250) { hasA = true; break }
  if (!remove && !hasA) return c;
  if (!hasA) {
    const ed = [];
    for (let i = 0; i < w; i += 3) ed.push(i, (h - 1) * w + i);
    for (let j = 0; j < h; j += 3) ed.push(j * w, j * w + w - 1);
    const med = ch => { const a = ed.map(p => d[p * 4 + ch]).sort((u, v) => u - v); return a[a.length >> 1] };
    const br = med(0), bg = med(1), bb = med(2);
    const dist = p => { const o = p * 4; return Math.hypot(d[o] - br, d[o + 1] - bg, d[o + 2] - bb) };
    const m = new Uint8Array(w * h), stk = [];
    const push = p => { if (!m[p] && dist(p) <= tol) { m[p] = 1; stk.push(p) } };
    for (let i = 0; i < w; i++) { push(i); push((h - 1) * w + i) }
    for (let j = 0; j < h; j++) { push(j * w); push(j * w + w - 1) }
    while (stk.length) {
      const p = stk.pop(), px = p % w;
      if (px > 0) push(p - 1);
      if (px < w - 1) push(p + 1);
      if (p >= w) push(p - w);
      if (p < w * (h - 1)) push(p + w);
    }
    for (let p = 0; p < w * h; p++) {
      if (m[p]) { d[p * 4 + 3] = 0; continue }
      const px = p % w;
      if ((px > 0 && m[p - 1]) || (px < w - 1 && m[p + 1]) || (p >= w && m[p - w]) || (p < w * (h - 1) && m[p + w]))
        d[p * 4 + 3] = Math.min(255, 255 * dist(p) / (tol * 1.8));
    }
    x.putImageData(id, 0, 0);
  }
  let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (let y = 0; y < h; y++) for (let xx = 0; xx < w; xx++) if (d[(y * w + xx) * 4 + 3] > 12) {
    if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  if (x1 <= x0 || y1 <= y0) return c;
  const o = document.createElement('canvas'); o.width = x1 - x0 + 1; o.height = y1 - y0 + 1;
  o.getContext('2d').drawImage(c, x0, y0, o.width, o.height, 0, 0, o.width, o.height);
  return o;
}

function processImage() {
  if (!st.src) return;
  st.cut = cutout(st.src, $('#rm').checked, +$('#tol').value);
  draw();
}

function dominant() {
  if (!st.cut) return null;
  const c = document.createElement('canvas'), n = 56;
  c.width = c.height = n;
  const x = c.getContext('2d', { willReadFrequently: true });
  const r = Math.min(n / st.cut.width, n / st.cut.height);
  x.drawImage(st.cut, 0, 0, st.cut.width * r, st.cut.height * r);
  const d = x.getImageData(0, 0, n, n).data, b = {};
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 200) continue;
    const [, s, l] = toHsl(d[i], d[i + 1], d[i + 2]);
    if (l > .93 || l < .05) continue;
    const k = (d[i] >> 5) + ',' + (d[i + 1] >> 5) + ',' + (d[i + 2] >> 5), wt = 1 + s * 2;
    const e = b[k] || (b[k] = { n: 0, r: 0, g: 0, b: 0 });
    e.n += wt; e.r += d[i] * wt; e.g += d[i + 1] * wt; e.b += d[i + 2] * wt;
  }
  const top = Object.values(b).sort((p, q) => q.n - p.n)[0];
  return top ? toHsl(top.r / top.n, top.g / top.n, top.b / top.n) : null;
}

function harmony(mode) {
  const dm = dominant();
  if (!dm) return;
  const [h, s] = dm, neutral = s < .12;
  const bg = mode ? hsl(h + 180, clamp(s, .15, .35), .92) : hsl(h, clamp(s, .2, .45), .9);
  const ac = neutral ? '#e02d3d' : mode ? hsl(h, clamp(s, .4, .7), .28) : hsl(h + 20, clamp(s, .35, .7), .24);
  setColors(bg, ac, 'arc');
}

function setColors(bg, ac, lay) {
  st.bg = bg; st.ac = ac;
  if (lay) st.autoLay = lay;
  $('#cbg').value = bg; $('#cac').value = ac;
  draw();
}

function tint(img, col, w, h) {
  const c = document.createElement('canvas');
  c.width = Math.round(w * st.scale); c.height = Math.round(h * st.scale);
  const x = c.getContext('2d');
  x.drawImage(img, 0, 0, c.width, c.height);
  x.globalCompositeOperation = 'source-in';
  x.fillStyle = col; x.fillRect(0, 0, c.width, c.height);
  return c;
}

const wrap = (t, w) => {
  const ls = []; let l = '';
  for (const x of t.split(' ')) {
    const n = l ? l + ' ' + x : x;
    if (cx.measureText(n).width > w && l) { ls.push(l); l = x } else l = n;
  }
  if (l) ls.push(l);
  return ls;
};

function block(a, col, m, rec) {
  const W = st.w, H = st.h, fx = n => st.off[n].x * W, fy = n => st.off[n].y * H;
  cx.save();
  cx.direction = 'rtl'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillStyle = col;
  let ns = m * .07;
  cx.font = `900 ${ns}px ${F}`;
  while (cx.measureText(st.name).width > a.w && ns > 8) { ns -= 2; cx.font = `900 ${ns}px ${F}` }
  ns *= st.ts;
  const ds = m * .03 * st.ds, ss = m * .026;
  cx.font = `600 ${ds}px ${F}`;
  const nc = st.nc || col, dc = st.dc || col, scc = st.sc || col;
  const items = [
    ['name', st.name, ns, 900, ns * 1.35, 1, nc],
    ...wrap(st.desc, a.w).map(t => ['desc', t, ds, 600, ds * 1.6, .9, dc]),
    ['scan', st.scan, ss, 700, ss * 2.4, .7, scc]
  ];
  let y = a.cy - items.reduce((s, i) => s + i[4], 0) / 2;
  const bd = {}, pd = m * .01;
  for (const [n, t, sz, wt, hh, al, cl] of items) {
    cx.font = `${wt} ${sz}px ${F}`; cx.globalAlpha = al; cx.fillStyle = cl;
    const x = a.x + a.w / 2 + fx(n), yy = y + fy(n);
    cx.fillText(t, x, yy + hh / 2);
    const tw = cx.measureText(t).width, b = bd[n] || (bd[n] = [1e9, 1e9, -1e9, -1e9]);
    b[0] = Math.min(b[0], x - tw / 2); b[1] = Math.min(b[1], yy);
    b[2] = Math.max(b[2], x + tw / 2); b[3] = Math.max(b[3], yy + hh);
    y += hh;
  }
  cx.restore();
  for (const n in bd) { const b = bd[n]; rec(n, b[0] - pd, b[1], b[2] - b[0] + pd * 2, b[3] - b[1]) }
}

function qr(img, x, y, q) {
  cx.save();
  cx.fillStyle = '#fff'; cx.beginPath(); cx.roundRect(x, y, q, q, q * .09); cx.fill();
  if (img) { const p = q * .07; cx.drawImage(img, x + p, y + p, q - 2 * p, q - 2 * p) }
  else {
    cx.strokeStyle = '#9a9a9a'; cx.lineWidth = q * .015; cx.setLineDash([q * .05, q * .04]);
    cx.beginPath(); cx.roundRect(x + q * .08, y + q * .08, q * .84, q * .84, q * .05); cx.stroke();
    cx.setLineDash([]); cx.fillStyle = '#8a8a8a'; cx.font = `700 ${q * .2}px ${F}`;
    cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText('QR', x + q / 2, y + q / 2);
  }
  cx.restore();
}

function render() {
  const W = st.w, H = st.h, k = st.scale, m = Math.min(W, H), pad = m * .05;
  const land = W / H > 1.25, lay = st.layout === 'auto' ? st.autoLay : st.layout;
  const hs = {};
  const ox = n => st.off[n].x * W, oy = n => st.off[n].y * H;
  const rec = (n, x, y, w, h) => { hs[n] = { x, y, w, h, cx: x + w / 2 - ox(n), cy: y + h / 2 - oy(n) } };
  cv.width = Math.round(W * k); cv.height = Math.round(H * k);
  cx.setTransform(k, 0, 0, k, 0, 0);
  cx.imageSmoothingQuality = 'high';
  const g = cx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, st.bg); g.addColorStop(1, mix(st.bg, '#000000', .16));
  cx.fillStyle = g; cx.fillRect(0, 0, W, H);

  const arcOn = lay === 'arc', flat = lay === 'corners', sol = arcOn || flat;
  const zoneCol = ink(sol || (lay === 'slant' && !land) ? st.ac : st.bg);
  if (!st.nc) $('#cnm').value = zoneCol;
  if (!st.dc) $('#cds').value = zoneCol;
  if (!st.sc) $('#csc').value = zoneCol;
  let box, qa, qb, ta, reg;

  let lw = m * .3, lh = 0;
  const lg = st.logo, ar = lg ? lg.naturalHeight / lg.naturalWidth : 0;
  if (lg) { lh = lw * ar; if (lh > H * .12) { lh = H * .12; lw = lh / ar } } else lh = m * .06;

  if (land) {
    const sw = W * .2, q = Math.min(sw - pad, H * .34);
    if (sol) { cx.fillStyle = st.ac; cx.fillRect(0, 0, sw, H); cx.fillRect(W - sw, 0, sw, H) }
    box = { x: sw + pad * .5, y: pad * 1.5 + lh, w: W - 2 * sw - pad, h: H - lh - pad * 2.5 };
    qa = [(sw - q) / 2, H / 2 - q - pad * .3, q]; qb = [(sw - q) / 2, H / 2 + pad * .3, q];
    ta = { x: W - sw + pad * .3, w: sw - pad * .6, cy: H / 2 };
    reg = { x0: sw, x1: W - sw, y0: 0, y1: H };
  } else {
    const q = Math.min(W * .2, H * .16), zh = Math.max(q + pad * 2, H * .2), z0 = H - zh;
    if (arcOn) {
      cx.fillStyle = st.ac; cx.beginPath(); cx.moveTo(0, z0 + zh * .04);
      cx.quadraticCurveTo(W / 2, z0 - zh * .22, W, z0 + zh * .04);
      cx.lineTo(W, H); cx.lineTo(0, H); cx.closePath(); cx.fill();
    } else if (flat) {
      cx.fillStyle = st.ac; cx.fillRect(0, z0, W, zh); cx.fillRect(0, z0 - m * .02, W, m * .007);
    }
    const top = pad * 1.5 + lh;
    box = { x: pad, y: top, w: W - 2 * pad, h: (arcOn ? z0 + zh * .16 : z0 - pad * .3) - top };
    qa = [pad, z0 + (zh - q) / 2, q]; qb = [W - pad - q, z0 + (zh - q) / 2, q];
    ta = { x: pad * 2 + q, w: W - 2 * (pad * 2 + q), cy: z0 + zh / 2 + (arcOn ? zh * .02 : 0) };
    reg = { x0: 0, x1: W, y0: 0, y1: z0 };
  }

  const rw = reg.x1 - reg.x0, rh = reg.y1 - reg.y0;
  const bcx = box.x + box.w / 2, bcy = box.y + box.h / 2, br = Math.min(box.w, box.h);

  if (lay === 'circle') {
    cx.fillStyle = st.ac; cx.beginPath(); cx.arc(bcx, bcy, br * .46, 0, Math.PI * 2); cx.fill();
    cx.strokeStyle = rg(st.ac, .45); cx.lineWidth = m * .005;
    cx.beginPath(); cx.arc(bcx, bcy, br * .54, 0, Math.PI * 2); cx.stroke();
  }
  if (lay === 'slant') {
    cx.fillStyle = rg(st.ac, .35); cx.beginPath();
    cx.moveTo(reg.x0, H * .54); cx.lineTo(reg.x1, H * .32); cx.lineTo(reg.x1, H); cx.lineTo(reg.x0, H); cx.closePath(); cx.fill();
    cx.fillStyle = st.ac; cx.beginPath();
    cx.moveTo(reg.x0, H * .62); cx.lineTo(reg.x1, H * .4); cx.lineTo(reg.x1, H); cx.lineTo(reg.x0, H); cx.closePath(); cx.fill();
  }
  if (lay === 'stripes') {
    cx.save(); cx.beginPath(); cx.rect(reg.x0, reg.y0, rw, rh); cx.clip();
    cx.translate(reg.x0 + rw / 2, reg.y0 + rh / 2); cx.rotate(-Math.PI / 7);
    cx.fillStyle = st.ac;
    const sp = m * .14, n = Math.ceil(Math.hypot(rw, rh) / sp / 2) + 1;
    for (let i = -n; i <= n; i++) { cx.globalAlpha = i % 2 ? .12 : .26; cx.fillRect(i * sp - m * .045, -(W + H), m * .09, (W + H) * 2) }
    cx.restore();
  }
  if (lay === 'rings') {
    cx.save(); cx.beginPath(); cx.rect(reg.x0, reg.y0, rw, rh); cx.clip();
    const rgd = cx.createRadialGradient(bcx, bcy, 0, bcx, bcy, br * .5);
    rgd.addColorStop(0, rg(st.ac, .35)); rgd.addColorStop(1, rg(st.ac, 0));
    cx.fillStyle = rgd; cx.fillRect(0, 0, W, H);
    cx.strokeStyle = st.ac; cx.lineWidth = m * .004;
    for (let i = 1; i <= 5; i++) { cx.globalAlpha = .6 - i * .09; cx.beginPath(); cx.arc(bcx, bcy, br * (.18 + i * .13), 0, Math.PI * 2); cx.stroke() }
    cx.restore();
  }
  if (lay === 'dots') {
    cx.save(); cx.beginPath(); cx.rect(reg.x0, reg.y0, rw, rh); cx.clip();
    cx.fillStyle = rg(st.ac, .4);
    const sp = m * .04;
    for (let y = reg.y0 + sp / 2; y < reg.y1; y += sp) for (let x = reg.x0 + sp / 2; x < reg.x1; x += sp) {
      cx.beginPath(); cx.arc(x, y, m * .0045, 0, Math.PI * 2); cx.fill();
    }
    const fd = cx.createRadialGradient(bcx, bcy, 0, bcx, bcy, br * .5);
    fd.addColorStop(0, rg(st.bg, .95)); fd.addColorStop(1, rg(st.bg, 0));
    cx.fillStyle = fd; cx.fillRect(0, 0, W, H);
    cx.restore();
  }
  if (flat) {
    const t = m * .24;
    cx.fillStyle = rg(st.ac, .3);
    cx.beginPath(); cx.moveTo(reg.x0, 0); cx.lineTo(reg.x0 + t * 1.35, 0); cx.lineTo(reg.x0, t * 1.35); cx.closePath(); cx.fill();
    cx.beginPath(); cx.moveTo(reg.x1, 0); cx.lineTo(reg.x1 - t * 1.35, 0); cx.lineTo(reg.x1, t * 1.35); cx.closePath(); cx.fill();
    cx.fillStyle = st.ac;
    cx.beginPath(); cx.moveTo(reg.x0, 0); cx.lineTo(reg.x0 + t, 0); cx.lineTo(reg.x0, t); cx.closePath(); cx.fill();
    cx.beginPath(); cx.moveTo(reg.x1, 0); cx.lineTo(reg.x1 - t, 0); cx.lineTo(reg.x1, t); cx.closePath(); cx.fill();
  }

  if (lay === 'glow') {
    const cxm = box.x + box.w / 2, cym = box.y + box.h / 2, r = Math.min(box.w, box.h) * .62;
    const rgd = cx.createRadialGradient(cxm, cym, 0, cxm, cym, r);
    rgd.addColorStop(0, rg(st.ac, .6)); rgd.addColorStop(1, rg(st.ac, 0));
    cx.fillStyle = rgd; cx.fillRect(0, 0, W, H);
  }
  if (lay === 'frame') {
    cx.strokeStyle = st.ac; cx.lineWidth = m * .009;
    cx.beginPath(); cx.roundRect(pad * .5, pad * .5, W - pad, H - pad, m * .03); cx.stroke();
    cx.globalAlpha = .4; cx.lineWidth = m * .003;
    cx.beginPath(); cx.roundRect(pad * .9, pad * .9, W - pad * 1.8, H - pad * 1.8, m * .022); cx.stroke();
    cx.globalAlpha = 1;
  }

  if (st.cut) {
    const c = st.cut, r = Math.min(box.w / c.width, box.h / c.height), gw = c.width * r * st.gs, gh = c.height * r * st.gs;
    const bx = box.x + (box.w - gw) / 2 + ox('cut'), by = box.y + (box.h - gh) / 2 + oy('cut');
    rec('cut', bx, by, gw, gh);
    cx.save();
    cx.shadowColor = 'rgba(0,0,0,.4)'; cx.shadowBlur = m * .04 * k; cx.shadowOffsetY = m * .014 * k;
    cx.drawImage(c, bx, by, gw, gh);
    cx.restore();
  } else {
    cx.save(); cx.fillStyle = rg(ink(st.bg), .45); cx.direction = 'rtl'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
    cx.font = `700 ${m * .04}px ${F}`; cx.fillText('ارفع صورة القطعة', box.x + box.w / 2, box.y + box.h / 2); cx.restore();
  }

  const mode = st.logoMode, lcol = { white: '#ffffff', dark: '#151515', red: '#e02d3d' }[mode] || (mode === 'auto' && lum(st.bg) < .5 ? '#ffffff' : null);
  const lx = (W - lw) / 2 + ox('logo'), ly = pad + oy('logo');
  if (lg) {
    const src = lcol ? tint(lg, lcol, lw, lh) : lg;
    cx.drawImage(src, lx, ly, lw, lh);
    rec('logo', lx, ly, lw, lh);
  } else {
    cx.save(); cx.fillStyle = lcol || '#e02d3d'; cx.textAlign = 'center'; cx.textBaseline = 'top';
    cx.font = `900 ${lh}px ${F}`;
    const tx = W / 2 + ox('logo'), tw = cx.measureText('CRAFT').width;
    cx.fillText('CRAFT', tx, ly); cx.restore();
    rec('logo', tx - tw / 2, ly, tw, lh);
  }

  const qx = (n, a, img) => { const x = a[0] + ox(n), y = a[1] + oy(n); qr(img, x, y, a[2]); rec(n, x, y, a[2], a[2]) };
  qx('q1', qa, st.q1); qx('q2', qb, st.q2);
  block(ta, zoneCol, m, rec);

  st.hits = hs;
  if (st.edit && !st.exp) {
    cx.save();
    const d = m * .012;
    cx.setLineDash([d, d]);
    for (const n of KEYS) {
      const h = hs[n];
      if (!h) continue;
      cx.lineWidth = m * (st.act === n ? .006 : .003);
      cx.strokeStyle = '#ffffff'; cx.lineDashOffset = 0; cx.strokeRect(h.x, h.y, h.w, h.h);
      cx.strokeStyle = '#000000'; cx.lineDashOffset = d; cx.strokeRect(h.x, h.y, h.w, h.h);
    }
    cx.restore();
  }
}

const tp = $('#tpls');
PAL.forEach((p, i) => {
  const b = document.createElement('button');
  b.type = 'button'; b.textContent = p.n;
  b.style.background = `linear-gradient(135deg,${p.bg} 50%,${p.ac} 50%)`;
  b.onclick = () => {
    tp.querySelectorAll('.on').forEach(e => e.classList.remove('on'));
    b.classList.add('on'); setColors(p.bg, p.ac, p.l);
  };
  tp.append(b);
});
tp.firstChild.classList.add('on');

const size = (w, h) => { st.w = clamp(+w || 1080, 300, 4000); st.h = clamp(+h || 1080, 300, 4000); draw() };
$('#preset').onchange = e => {
  if (e.target.value === 'custom') return;
  const [w, h] = e.target.value.split(',');
  $('#w').value = w; $('#h').value = h; size(w, h);
};
['#w', '#h'].forEach(s => $(s).oninput = () => { $('#preset').value = 'custom'; size($('#w').value, $('#h').value) });
$('#img').onchange = e => { if (e.target.files[0]) loadFile(e.target.files[0], i => { st.src = i; processImage() }) };
$('#rm').onchange = processImage;
let tm;
$('#tol').oninput = () => { clearTimeout(tm); tm = setTimeout(processImage, 120) };
$('#h1').onclick = () => harmony(0);
$('#h2').onclick = () => harmony(1);
$('#cbg').oninput = e => { st.bg = e.target.value; draw() };
$('#cac').oninput = e => { st.ac = e.target.value; draw() };
$('#lay').onchange = e => { st.layout = e.target.value; draw() };
$('#lg').onchange = e => { st.logoMode = e.target.value; draw() };
$('#rnd').onclick = () => {
  const h = rnd(0, 360), dark = Math.random() > .5;
  const lays = ['arc', 'glow', 'frame'];
  setColors(hsl(h, rnd(.3, .6), dark ? rnd(.1, .2) : rnd(.86, .94)), hsl(h + rnd(25, 180), rnd(.55, .85), dark ? rnd(.5, .65) : rnd(.28, .4)), lays[Math.floor(Math.random() * 3)]);
  tp.querySelectorAll('.on').forEach(e => e.classList.remove('on'));
};
[['#name', 'name'], ['#desc', 'desc'], ['#scan', 'scan']].forEach(([s, k]) => $(s).oninput = e => { st[k] = e.target.value; draw() });
$('#q1').onchange = e => { if (e.target.files[0]) loadFile(e.target.files[0], i => { st.q1 = i; draw() }) };
$('#q2').onchange = e => { if (e.target.files[0]) loadFile(e.target.files[0], i => { st.q2 = i; draw() }) };
[['#ts', 'ts'], ['#ds', 'ds'], ['#gs', 'gs']].forEach(([s, k]) => $(s).oninput = e => { st[k] = e.target.value / 100; draw() });
$('#font').onchange = e => {
  const f = e.target.value;
  loadFont(f).then(() => { F = `'${f}','Cairo',sans-serif`; draw() });
};
$('#scale').onchange = e => { st.scale = +e.target.value; draw() };

$('#ed').onchange = e => {
  st.edit = e.target.checked;
  cv.style.touchAction = st.edit ? 'none' : '';
  cv.style.cursor = '';
  document.querySelectorAll('.ed').forEach(el => el.style.display = st.edit ? '' : 'none');
  draw();
};
$('#cnm').oninput = e => { st.nc = e.target.value; draw() };
$('#cds').oninput = e => { st.dc = e.target.value; draw() };
$('#csc').oninput = e => { st.sc = e.target.value; draw() };
$('#edr').onclick = () => {
  KEYS.forEach(k => st.off[k] = { x: 0, y: 0 });
  st.nc = null; st.dc = null; st.sc = null;
  draw();
};

let dg = null;
const view = () => {
  const r = cv.getBoundingClientRect(), s = Math.min(r.width / st.w, r.height / st.h);
  return { r, s, ox: (r.width - st.w * s) / 2, oy: (r.height - st.h * s) / 2 };
};
const hitAt = e => {
  if (!st.edit) return null;
  const { r, s, ox, oy } = view();
  const x = (e.clientX - r.left - ox) / s, y = (e.clientY - r.top - oy) / s;
  for (const n of KEYS) {
    const h = st.hits[n];
    if (h && x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return n;
  }
  return null;
};
cv.onpointerdown = e => {
  const n = hitAt(e);
  if (!n) return;
  dg = { n, x: e.clientX, y: e.clientY, s: view().s };
  st.act = n;
  cv.setPointerCapture(e.pointerId);
  cv.style.cursor = 'grabbing';
  e.preventDefault();
  draw();
};
cv.onpointermove = e => {
  if (dg) {
    const h = st.hits[dg.n], o = st.off[dg.n];
    if (h) {
      const dx = (e.clientX - dg.x) / dg.s, dy = (e.clientY - dg.y) / dg.s;
      o.x = clamp(o.x * st.w + dx, -h.cx, st.w - h.cx) / st.w;
      o.y = clamp(o.y * st.h + dy, -h.cy, st.h - h.cy) / st.h;
    }
    dg.x = e.clientX; dg.y = e.clientY;
    draw();
    return;
  }
  cv.style.cursor = hitAt(e) ? 'grab' : '';
};
const endDrag = () => { dg = null; st.act = null; cv.style.cursor = ''; draw() };
cv.onpointerup = endDrag;
cv.onpointercancel = endDrag;

const fail = () => alert('تعذّر تصدير الصورة. إن كانت الصفحة مفتوحة مباشرة من الجهاز فارفع الشعار والباركودين من الحقول بدل تحميلها تلقائياً، أو شغّل الصفحة عبر خادم محلي أو استضافة.');
$('#dl').onclick = () => {
  st.exp = true;
  render();
  st.exp = false;
  try {
    cv.toBlob(b => {
      if (!b) return fail();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(b); a.download = `craft-${st.w}x${st.h}.png`;
      document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    }, 'image/png');
  } catch (e) { fail() }
  draw();
};
$('#lgf').onchange = e => { if (e.target.files[0]) loadFile(e.target.files[0], i => { st.logo = i; draw() }) };
if (local && !A.logo) $('#note').hidden = false;

asset(A.logo || (local ? '' : 'logo.png'), i => { st.logo = i; draw() });
asset(A.qr1 || (local ? '' : 'qr-1.png'), i => { st.q1 = i; draw() });
asset(A.qr2 || (local ? '' : 'qr-2.png'), i => { st.q2 = i; draw() });
loadFont('Cairo').then(draw, draw);
draw();