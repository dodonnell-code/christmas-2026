(() => {
const $ = id => document.getElementById(id), cv = $('c'), g = cv.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = x => (x = clamp(x), x * x * (3 - 2 * x)), seg = (t, a, b) => ease((t - a) / (b - a));
const mix = (a, b, k) => a + (b - a) * k, rnd = n => { const x = Math.sin(n * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
let W, H, U;
function size() {
  const d = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; U = Math.min(W, H * .62);
  cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
}
addEventListener('resize', size); size();

/* ---------- sound: everything is synthesized ---------- */
let ac, bus, loud = true, notes = [];
function audio() {
  if (!ac) {
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    ac = new A(); bus = ac.createGain(); bus.gain.value = loud ? .5 : 0; bus.connect(ac.destination);
  }
  if (ac.state !== 'running') ac.resume();
}
function tone(f, at, len, vol, type = 'sine') {
  if (!ac) return; const t = ac.currentTime + at, o = ac.createOscillator(), v = ac.createGain();
  o.type = type; o.frequency.value = f; v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(vol, t + .008);
  v.gain.exponentialRampToValueAtTime(.0005, t + len); o.connect(v).connect(bus); o.start(t); o.stop(t + len + .05); notes.push(o);
}
const bell = (m, at, vol = .2) => { const f = 440 * 2 ** ((m - 69) / 12); tone(f, at, 1.1, vol); tone(f * 2.76, at, .4, vol * .3); tone(f * 5.4, at, .15, vol * .15); };
function noise(at, len, vol, f0, f1) {
  if (!ac) return; const t = ac.currentTime + at, b = ac.createBuffer(1, ac.sampleRate * len, ac.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = ac.createBufferSource(), q = ac.createBiquadFilter(), v = ac.createGain(); s.buffer = b; q.type = 'lowpass';
  q.frequency.setValueAtTime(f0, t); q.frequency.exponentialRampToValueAtTime(f1, t + len);
  v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(vol, t + len * .35); v.gain.linearRampToValueAtTime(0, t + len);
  s.connect(q).connect(v).connect(bus); s.start(t); notes.push(s);
}
function howl() {
  if (!ac) return;
  for (const [k, dly, vol] of [[1, 0, .22], [.8, .7, .08]]) {
    const t = ac.currentTime + dly, o = ac.createOscillator(), l = ac.createOscillator(), lg = ac.createGain(), v = ac.createGain(), q = ac.createBiquadFilter();
    o.type = 'triangle'; q.type = 'bandpass'; q.frequency.value = 650 * k; q.Q.value = .8;
    o.frequency.setValueAtTime(260 * k, t); o.frequency.exponentialRampToValueAtTime(610 * k, t + .6);
    o.frequency.linearRampToValueAtTime(570 * k, t + 1.8); o.frequency.exponentialRampToValueAtTime(300 * k, t + 2.9);
    l.frequency.value = 5; lg.gain.value = 9; l.connect(lg).connect(o.frequency);
    v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(vol * 3, t + .5); v.gain.linearRampToValueAtTime(vol * 2, t + 1.9); v.gain.linearRampToValueAtTime(0, t + 2.9);
    o.connect(q).connect(v).connect(bus); o.start(t); l.start(t); o.stop(t + 3); l.stop(t + 3); notes.push(o, l);
  }
}
// Jingle Bells (1857, public domain)
const JB = [[64,1],[64,1],[64,2],[64,1],[64,1],[64,2],[64,1],[67,1],[60,1.5],[62,.5],[64,4]];
const JB2 = [[65,1],[65,1],[65,1.5],[65,.5],[65,1],[64,1],[64,1],[64,.5],[64,.5],[67,1],[67,1],[65,1],[62,1],[60,4]];
function tune(list, beat) { let at = 0; for (const [m, n] of list) { bell(m + 12, at); bell(m, at, .07); at += n * beat; } }
function hush() { notes.forEach(o => { try { o.stop(); } catch (e) {} }); notes = []; }
$('snd').onclick = () => {
  loud = !loud; $('snd').textContent = loud ? '🔊' : '🔇';
  $('snd').setAttribute('aria-label', loud ? 'Turn sound off' : 'Turn sound on'); audio(); if (bus) bus.gain.value = loud ? .5 : 0;
};

/* ---------- drawing pieces ---------- */
function sky(a, b) { const s = g.createLinearGradient(0, 0, 0, H); s.addColorStop(0, a); s.addColorStop(1, b); g.fillStyle = s; g.fillRect(0, 0, W, H); }
function disc(x, y, r, c) { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
function poly(c, ...p) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill(); }
function glow(x, y, r, c) { const s = g.createRadialGradient(x, y, 0, x, y, r); s.addColorStop(0, c); s.addColorStop(1, 'rgba(255,182,39,0)'); g.fillStyle = s; g.fillRect(x - r, y - r, r * 2, r * 2); }
function stars() { for (let i = 0; i < 70; i++) { g.globalAlpha = .35 + .5 * Math.abs(Math.sin(tm * .8 + i)); disc(rnd(i) * W, rnd(i + 99) * H * .6, .6 + rnd(i + 7) * 1.3, '#fff'); } g.globalAlpha = 1; }
function pine(x, y, h, c, snow) {
  g.fillStyle = '#3b2430'; g.fillRect(x - h * .035, y - h * .1, h * .07, h * .1);
  for (let i = 2; i >= 0; i--) {
    const w = h * (.17 + i * .08), ty = y - h + i * h * .25, by = ty + h * .42; poly(c, x, ty, x + w, by, x - w, by);
    if (snow) poly(snow, x, ty, x + w * .45, ty + h * .19, x + w * .12, ty + h * .15, x - w * .1, ty + h * .21, x - w * .45, ty + h * .19);
  }
}
function hills(y, amp, off, c, f) { g.fillStyle = c; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W + 8; x += 8) g.lineTo(x, y + Math.sin((x + off) * f) * amp + Math.sin((x + off) * f * 2.3) * amp * .4); g.lineTo(W, H); g.fill(); }
function forest(off, y, n, h, c, snow) { const gap = U * .26; for (let i = Math.floor(off / gap) - 2; i * gap - off < W + gap; i++) pine(i * gap - off + rnd(i + n) * gap * .5, y + rnd(i * 3 + n) * U * .03, h * (.7 + rnd(i * 7 + n) * .5), c, snow); }
function snowfall(wind = 14, n = 90) {
  g.globalAlpha = .8;
  for (let i = 0; i < n; i++) { const x = ((rnd(i + 11) * W + Math.sin(tm + i) * 14 - tm * wind * (.5 + rnd(i))) % W + W) % W; disc(x, (rnd(i + 31) * H + tm * (24 + rnd(i) * 50)) % H, 1 + rnd(i + 5) * 2.4, '#eaf3ff'); }
  g.globalAlpha = 1;
}
function gift(lift) {
  const s = U * .44, on = taps || lift, peek = taps * .035 + lift * 2.6;
  g.save(); g.translate(W / 2 + Math.sin(shake * 40) * shake * s * .09, H * .79); g.rotate(Math.sin(shake * 34) * shake * .09);
  if (on) glow(0, -s * .85, s * (1 + taps * .35 + lift * 3), `rgba(255,214,110,${.3 + taps * .18})`);
  g.fillStyle = '#d3263a'; g.fillRect(-s / 2, -s * .78, s, s * .78);
  g.fillStyle = '#b31a30'; g.fillRect(s * .22, -s * .78, s * .28, s * .78);
  g.fillStyle = '#ffb627'; g.fillRect(-s * .1, -s * .78, s * .2, s * .78);
  if (on) { const q = Math.min(peek, .12); g.fillStyle = '#fff3c4'; g.fillRect(-s * .48, -s * (.78 + q), s * .96, s * q); }
  g.translate(0, -s * (.78 + peek)); g.rotate(lift * 1.2 + taps * .02);
  g.fillStyle = '#e8394c'; g.fillRect(-s * .56, -s * .2, s * 1.12, s * .22); g.fillStyle = '#ffc94f'; g.fillRect(-s * .1, -s * .2, s * .2, s * .22);
  g.lineWidth = s * .085; g.strokeStyle = '#ffb627'; g.lineJoin = 'round';
  for (const k of [-1, 1]) { g.beginPath(); g.moveTo(0, -s * .2); g.bezierCurveTo(k * s * .12, -s * .62, k * s * .52, -s * .56, k * s * .36, -s * .3); g.quadraticCurveTo(k * s * .24, -s * .18, 0, -s * .2); g.stroke(); }
  disc(0, -s * .23, s * .09, '#ffc94f'); g.restore();
}
function car(x, y, s) {
  g.save(); g.translate(x, y + Math.sin(tm * 14) * s * .006);
  const b = g.createLinearGradient(s * .5, 0, s * 1.6, 0); b.addColorStop(0, 'rgba(255,231,150,.65)'); b.addColorStop(1, 'rgba(255,231,150,0)');
  g.fillStyle = b; g.beginPath(); g.moveTo(s * .49, -s * .2); g.lineTo(s * 1.6, -s * .42); g.lineTo(s * 1.6, s * .06); g.closePath(); g.fill();
  g.fillStyle = '#ffb627'; g.fillRect(-s * .3, -s * .62, s * .22, s * .13); g.fillStyle = '#12b5c9'; g.fillRect(-s * .06, -s * .67, s * .2, s * .18);
  g.lineWidth = s * .045; g.strokeStyle = '#ff7eb0'; g.beginPath(); g.arc(s * .24, -s * .58, s * .075, 0, TAU); g.stroke();
  poly('#d3263a', -s * .46, -s * .26, -s * .4, -s * .49, s * .22, -s * .49, s * .34, -s * .29, s * .5, -s * .25, s * .51, -s * .07, -s * .48, -s * .07);
  poly('#ffe9a8', -s * .36, -s * .45, -s * .1, -s * .45, -s * .1, -s * .29, -s * .4, -s * .29); poly('#ffe9a8', -s * .06, -s * .45, s * .19, -s * .45, s * .28, -s * .29, -s * .06, -s * .29);
  for (const px of [-.28, -.18, .04, .15]) { disc(px * s, -s * .345, s * .038, '#3b2430'); g.fillStyle = '#3b2430'; g.fillRect((px - .045) * s, -s * .325, s * .09, s * .035); }
  for (const wx of [-.29, .3]) {
    disc(wx * s, -s * .06, s * .098, '#1a1330'); disc(wx * s, -s * .06, s * .045, '#c8d6ea');
    const dx = Math.cos(tm * 12) * s * .045, dy = Math.sin(tm * 12) * s * .045;
    g.strokeStyle = '#1a1330'; g.lineWidth = s * .015; g.beginPath(); g.moveTo(wx * s - dx, -s * .06 - dy); g.lineTo(wx * s + dx, -s * .06 + dy); g.stroke();
  }
  g.restore();
}
// Sitting wolf facing right; the head pivots up to howl. Origin at the feet.
const body = new Path2D('M-34 0 C-52 -4 -62 -16 -70 -10 C-82 -2 -78 10 -60 10 C-46 12 -30 8 -20 4 L34 4 C38 2 36 -4 28 -5 L22 -6 C24 -22 28 -34 29 -50 C32 -64 34 -76 30 -88 C22 -104 0 -102 -8 -88 C-14 -72 -34 -56 -40 -34 C-44 -20 -42 -8 -34 0 Z');
const head = new Path2D('M-22 16 C-26 0 -24 -16 -14 -24 L-18 -44 L-2 -30 L6 -45 L11 -25 C18 -21 24 -16 28 -12 L50 -5 C55 -3 54 3 50 4 L34 7 C24 9 20 14 18 24 C6 36 -14 32 -22 16 Z');
const jaw = new Path2D('M14 8 L42 8 C47 10 45 14 40 15 L12 24 Z');
function wolf(x, y, s, up, c) {
  g.save(); g.translate(x, y); g.scale(s / 140, s / 140); g.fillStyle = c; g.fill(body); g.translate(12, -92); g.rotate(-up * .95); g.fill(head);
  if (up > .3) { g.rotate(up * .32); g.fill(jaw); } else { g.fillStyle = '#ffb627'; g.beginPath(); g.ellipse(17, -11, 3.4, 2.2, .3, 0, TAU); g.fill(); }
  g.restore();
}
function wave(y, k, amp, c) { g.fillStyle = c; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W + 6; x += 6) g.lineTo(x, y + Math.sin(x * .018 + k * 2.1) * amp + Math.sin(x * .041 - k * 1.6) * amp * .45); g.lineTo(W, H); g.fill(); }
function tube(d, w, c, hi) { const p = new Path2D(d); g.lineCap = 'round'; g.lineWidth = w; g.strokeStyle = c; g.stroke(p); g.lineWidth = w * .24; g.strokeStyle = hi; g.save(); g.translate(0, -w * .2); g.stroke(p); g.restore(); }
function gable(x, w, h, r) {
  g.fillStyle = '#8a4a2b'; g.fillRect(x - w / 2, -h, w, h + 30); g.strokeStyle = '#6f3820'; g.lineWidth = 1.5;
  for (let i = 10; i < h; i += 10) { g.beginPath(); g.moveTo(x - w / 2, -i); g.lineTo(x + w / 2, -i); g.stroke(); }
  poly('#8a4a2b', x - w / 2, -h + 1, x, -h - r, x + w / 2, -h + 1);
  g.lineJoin = g.lineCap = 'round';
  g.lineWidth = 12; g.strokeStyle = '#1f5f52'; g.beginPath(); g.moveTo(x - w / 2 - 9, -h + 6); g.lineTo(x, -h - r); g.lineTo(x + w / 2 + 9, -h + 6); g.stroke();
  g.lineWidth = 6; g.strokeStyle = '#fff'; g.beginPath(); g.moveTo(x - w / 2 - 8, -h); g.lineTo(x, -h - r - 6); g.lineTo(x + w / 2 + 8, -h); g.stroke();
}
function pane(x, y, w = 13, h = 17) { g.fillStyle = '#5a2c18'; g.fillRect(x - w / 2 - 2, y - 2, w + 4, h + 4); g.fillStyle = '#ffd874'; g.fillRect(x - w / 2, y, w, h); g.fillStyle = '#5a2c18'; g.fillRect(x - .8, y, 1.6, h); }
function arch(r, y, c) { g.fillStyle = c; g.beginPath(); g.arc(0, y, r, Math.PI, 0); g.lineTo(r, 10); g.lineTo(-r, 10); g.fill(); }
function lodge(y) {
  const k = Math.min(W * .98, H * .62) / 400; g.save(); g.translate(W / 2, y); g.scale(k, k);
  for (const [x, h] of [[-186, 105], [186, 115], [-158, 70], [160, 72]]) pine(x, 4, h, '#12504a', '#eaf3ff');
  gable(-98, 96, 66, 34); gable(98, 96, 66, 34); gable(0, 124, 92, 58);
  for (const x of [-128, -98, -68, 68, 98, 128]) { pane(x, -60); pane(x, -31); }
  for (const x of [-40, 40]) { pane(x, -78); pane(x, -46); }
  poly('#ffd874', -24, -94, 0, -128, 24, -94); g.strokeStyle = '#5a2c18'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -128); g.lineTo(0, -94); g.moveTo(-24, -94); g.lineTo(24, -94); g.stroke();
  arch(23, -34, '#5a2c18'); arch(18, -33, '#ffd874');
  disc(0, -74, 12, '#5a2c18'); disc(0, -71, 4.6, '#fff'); for (const [x, q] of [[-6, -76], [-2.2, -80], [2.2, -80], [6, -76]]) disc(x, q, 2.1, '#fff');
  tube('M-140 -52 C-185 -60 -196 -28 -160 -22 C-128 -16 -126 2 -150 24', 15, '#ff5d8f', '#ffb3cb');
  tube('M140 -54 C190 -60 196 -32 160 -26 C130 -20 124 0 152 24', 15, '#ffb627', '#ffe19a');
  tube('M52 -70 C92 -58 60 -38 78 -24 C96 -12 86 6 72 24', 14, '#2f6fe4', '#9fc3ff');
  g.restore();
}
function oval(x, y, a, b, c) { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, TAU); g.fill(); }
function floater(x, y, s) { // wolf pup in sunglasses and an inner tube
  g.save(); g.translate(x, y + Math.sin(tm * 2.1) * s * .07); g.rotate(Math.sin(tm * 1.6) * .08); g.scale(s / 100, s / 100);
  const fur = '#8b9bb8', dk = '#64748f', ink = '#1a1330';
  poly(dk, -27, -62, -25, -98, -4, -76); poly(dk, 27, -62, 25, -98, 4, -76);
  oval(0, -18, 24, 30, fur); oval(0, -58, 31, 25, fur); oval(0, -47, 19, 14, '#eaf3ff'); oval(0, -53, 6, 4.4, ink);
  g.strokeStyle = ink; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.arc(0, -50, 9, .3, Math.PI - .3); g.stroke();
  for (const k of [-1, 1]) oval(k * 13, -66, 11, 7, ink); g.fillStyle = ink; g.fillRect(-5, -69, 10, 3);
  g.save(); g.translate(25, -24); g.rotate(-.9 + Math.sin(tm * 4) * .25); oval(16, 0, 20, 8, fur); g.restore();
  g.lineCap = 'butt'; g.lineWidth = 23; g.strokeStyle = '#ff5d8f'; g.beginPath(); g.ellipse(0, 4, 47, 12, 0, -.15, Math.PI + .15); g.stroke();
  g.strokeStyle = '#fff'; for (const q of [.35, 1.2, 1.95, 2.8]) { g.beginPath(); g.ellipse(0, 4, 47, 12, 0, q - .13, q + .13); g.stroke(); }
  g.restore();
}

/* ---------- particles ---------- */
let bits = [];
const CONF = ['#d3263a', '#ffb627', '#12b5c9', '#fff', '#ff7eb0'];
function confetti(x, y, n) { if (calm) return; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (Math.random() - .5) * 2.2, v = H * (.3 + Math.random() * .8); bits.push({ x, y, vx: Math.cos(a) * v * .6, vy: Math.sin(a) * v, r: 3 + Math.random() * 5, c: CONF[i % 5], l: 2.5, sq: 1 }); } }
function splash(x, y, n = 24) { for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (Math.random() - .5) * 1.5, v = H * (.15 + Math.random() * .4); bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 2 + Math.random() * 5, c: i % 3 ? '#8ff0f7' : '#fff', l: 1.3 }); } }
function stepBits(dt) {
  bits = bits.filter(p => (p.l -= dt) > 0);
  for (const p of bits) {
    p.vy += H * .9 * dt; p.x += p.vx * dt; p.y += p.vy * dt; g.globalAlpha = clamp(p.l * 2);
    if (p.sq) { g.fillStyle = p.c; g.save(); g.translate(p.x, p.y); g.rotate(p.l * 6); g.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); g.restore(); } else disc(p.x, p.y, p.r, p.c);
  }
  g.globalAlpha = 1;
}

/* ---------- the show ---------- */
const DRIVE = 1.8, WOLF = 12.2, FLOOD = 18, END = 20.6;
const caps = [[2.6, 4.9, 'Pack your bags.'], [5.2, 8, 'It will be cold. It will be January.'], [8.4, 11.7, 'Bring a swimsuit anyway.'], [12.8, 14.4, 'Wait…'], [17, 18.3, 'Did you hear that?']];
const cues = [[2.2, () => tune(JB, .42)], [14.3, howl], [17.6, () => noise(0, 3.6, .8, 300, 3500)], [END, finale]];
let mode = 'box', t = 0, tm = 0, taps = 0, shake = 0, cue = 0, last = 0;

function scenery() {
  sky('#12214d', '#3c5a9a'); stars(); disc(W * .14, H * .07, U * .07, '#fff3d0');
  hills(H * .66, U * .03, 0, '#5576b3', .012); forest(40, H * .72, 1, U * .5, '#17375c', '#b9cfee'); hills(H * .72, U * .025, 200, '#dfeaf9', .01);
  forest(170, H * .75, 9, U * .36, '#0d3b3a', '#eaf3ff'); hills(H * .75, U * .015, 90, '#f3f8ff', .014);
}
function drive() {
  const d = t - DRIVE, off = d * U * .55; sky('#12214d', '#4a67a8'); stars(); disc(W * .14, H * .07, U * .07, '#fff3d0');
  hills(H * .6, U * .06, off * .15, '#35508c', .008); forest(off * .4, H * .67, 3, U * .42, '#1a3c66', '#a9c2e6'); hills(H * .67, U * .03, off * .4, '#b9cdea', .009);
  forest(off * .8, H * .75, 5, U * .6, '#0d3b3a', '#eaf3ff'); g.fillStyle = '#dfeaf9'; g.fillRect(0, H * .745, W, H);
  g.fillStyle = '#39415f'; g.fillRect(0, H * .77, W, H * .1); g.fillStyle = '#ffd874'; const dsh = U * .24; for (let x = -((off * 1.6) % dsh); x < W; x += dsh) g.fillRect(x, H * .818, dsh * .5, 4);
  car(mix(-U * .6, W * .46, seg(d, 0, 2.2)) + seg(d, 9, 10.4) * W * 1.1, H * .85, U * .5); forest(off * 1.7 + 60, H * 1.02, 21, U * .34, '#082a2c', '#cfe0f5'); snowfall(160, 130);
}
function wolfScene() {
  const d = t - WOLF, z = 1 + d * .022, mx = W / 2, my = H * .5, r = U * .37;
  g.save(); g.translate(mx, H * .6); g.scale(z, z); g.translate(-mx, -H * .6);
  sky('#0d1840', '#35508c'); stars(); const up = seg(d, 1.4, 2.2) * (1 - seg(d, 5, 5.6));
  glow(mx, my, r * 1.9, 'rgba(255,220,150,.38)'); disc(mx, my, r, '#fff3d0'); for (const [x, y, q] of [[-.4, -.3, .15], [.3, -.5, .1], [.5, .2, .18]]) disc(mx + x * r, my + y * r, q * r, '#f3e2b4');
  if (up > .8) for (let i = 0; i < 3; i++) { const q = (d * .7 + i / 3) % 1; g.globalAlpha = (1 - q) * .75; g.lineWidth = 4; g.strokeStyle = '#ffb627'; g.beginPath(); g.arc(mx + U * .14, my - U * .13, U * (.05 + q * .45), -1.35, -.15); g.stroke(); }
  g.globalAlpha = 1; g.fillStyle = '#dfeaf9'; g.beginPath(); g.moveTo(-W, H * 1.2); g.quadraticCurveTo(mx, H * .3, W * 2, H * 1.2); g.fill();
  wolf(mx - U * .03, H * .755, U * .5, up, '#131b3d'); forest(0, H * .9, 31, U * .42, '#0d3b3a', '#eaf3ff'); g.fillStyle = '#eaf3ff'; g.fillRect(-W, H * .885, W * 3, H); g.restore(); snowfall(10);
}
function resort() {
  sky('#ffd27a', '#ffe9c2'); const r = Math.max(W, H);
  g.save(); g.translate(W / 2, H * .74); g.rotate(tm * .04); for (let i = 0; i < 16; i++) { g.rotate(TAU / 16); poly(i % 2 ? '#ffc55a' : '#ffd98c', 0, 0, r * 1.4, -r * .14, r * 1.4, r * .14); } g.restore();
  hills(H * .66, U * .03, 0, '#f3f8ff', .01); lodge(H * .735);
}
function finalWater() {
  const y = H * .755; wave(y, tm, 7, '#5fdbe6'); floater(W * .5 + Math.sin(tm * .5) * Math.min(W * .26, 260), y + U * .06, U * .25);
  wave(y + H * .035, tm * 1.1 + 2, 7, '#12b5c9'); wave(y + H * .09, tm * .9 + 4, 6, '#0a7f97');
}
function finale() {
  mode = 'final'; $('final').hidden = false; $('cap').className = '';
  tune(JB2, .3); noise(0, 1.2, .5, 4000, 400); confetti(W / 2, H * .6, 110); splash(W * .2, H * .78, 40); splash(W * .8, H * .78, 40);
}
function paint(dt) {
  g.clearRect(0, 0, W, H);
  if (mode === 'box' || (mode === 'show' && t < DRIVE)) {
    const k = mode === 'show' ? t : 0; scenery(); gift(seg(k, 0, 1.2)); snowfall();
    if (k) { g.globalAlpha = seg(k, .6, 1.7); sky('#fff3c4', '#fff'); g.globalAlpha = 1; }
  } else if (mode === 'show') {
    if (t < WOLF) drive(); else if (t < END - .9) wolfScene(); else resort();
    const fl = t - DRIVE; if (fl < .8) { g.globalAlpha = 1 - fl / .8; sky('#fff3c4', '#fff'); g.globalAlpha = 1; }
    const cut = 1 - Math.abs(t - WOLF) / .45; if (cut > 0) { g.globalAlpha = cut; g.fillStyle = '#0d1840'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
    if (t > FLOOD) {
      const y = t < END - .9 ? mix(H * 1.08, -H * .12, seg(t, FLOOD, END - 1)) : mix(-H * .12, H * .755, seg(t, END - .9, END));
      wave(y, tm * 2, 18, '#5fdbe6'); wave(y + H * .035, tm * 2.4 + 2, 16, '#12b5c9'); wave(y + H * .09, tm * 2 + 4, 14, '#0a7f97');
      g.globalAlpha = .5;
      for (let i = 0; i < 40; i++) { const h = H * 1.2, by = (((rnd(i) * h - tm * (120 + rnd(i + 3) * 200)) % h) + h) % h; if (by > y + 20) disc(rnd(i + 50) * W + Math.sin(tm * 3 + i) * 8, by, 3 + rnd(i + 9) * 9, '#bff6fa'); }
      g.globalAlpha = 1;
    }
  } else { resort(); finalWater(); }
  stepBits(dt);
}
function frame(now) {
  const dt = Math.min(.1, (now - last) / 1000 || 0); last = now; tm += calm ? dt * .3 : dt; shake = Math.max(0, shake - dt * 1.6);
  if (mode === 'show') {
    t += dt; while (cue < cues.length && t >= cues[cue][0]) cues[cue++][1]();
    if (mode === 'show') {
      const c = caps.find(c => t > c[0] && t < c[1]); if (c && $('cap').textContent !== c[2]) $('cap').textContent = c[2];
      $('cap').className = c ? 'on' : '';
    }
  }
  paint(dt); requestAnimationFrame(frame);
}

/* ---------- interaction ---------- */
$('open').onclick = () => {
  if (mode !== 'box') return; audio(); taps++; shake = calm ? 0 : .8; tone(90, 0, .3, .5); bell(72 + taps * 4, .03, .15); bell(76 + taps * 4, .1, .12);
  $('hint').textContent = ['', 'Something moved! Tap again', 'Almost open. One more tap!'][taps] || '';
  if (taps < 3) return;
  $('open').hidden = true; t = 0; cue = 0;
  if (calm) return finale();
  mode = 'show'; noise(0, 1.6, .5, 500, 6000); [72, 76, 79, 84, 88].forEach((m, i) => bell(m, .1 + i * .09)); confetti(W / 2, H * .6, 90);
};
$('again').onclick = () => { hush(); bits = []; taps = 0; t = 0; cue = 0; mode = 'box'; $('final').hidden = true; $('open').hidden = false; $('hint').textContent = 'Tap the box to open it'; };
cv.addEventListener('pointerdown', e => { if (mode !== 'final') return; splash(e.clientX, Math.max(e.clientY, H * .76)); audio(); noise(0, .5, .35, 3000, 500); });

let n = 0; document.querySelectorAll('h1 .l').forEach(s => { s.innerHTML = [...s.textContent].map(c => c === ' ' ? ' ' : `<i style="--n:${n++}">${c}</i>`).join(''); });
const d0 = new Date(), today = new Date(d0.getFullYear(), d0.getMonth(), d0.getDate()), left = Math.round((new Date(2027, 0, 15) - today) / 864e5);
$('count').textContent = left > 1 ? `${left} sleeps to go` : left === 1 ? 'One more sleep!' : left >= -3 ? 'It’s water park time!' : 'What a trip!';
requestAnimationFrame(frame);
})();
