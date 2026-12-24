// Ponto Final. The people, drawn from a small skeleton: hips, back, two-part arms and legs.
// Units are pixels at scale 1, feet at 0,0, facing right (the caller flips).
(() => {
const { clamp, lerp, TAU } = PF;
const SKIN = ['#6b3f26', '#7d4a2c', '#573220', '#8d5a38', '#4a2a1b', '#744528'];
const shade = PF.shade = (hex, k) => { // k<0 darker, k>0 lighter
  const n = parseInt(hex.slice(1), 16), f = v => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k);
  return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`;
};

// Capulana cloth: a few printed patterns, drawn once and repeated.
const prints = {};
PF.capulana = (ctx, i) => {
  i = i % 5; if (!prints[i]) {
    const c = PF.canvas(48, 48), g = c.getContext('2d');
    const P = [['#d8322a', '#ffd23c', '#1d2a5b'], ['#0f6e8c', '#ffb02e', '#f7f0dc'], ['#6a1b5d', '#ff7f32', '#ffe08a'], ['#0c7a4d', '#ffe04a', '#c92a2a'], ['#1f3c88', '#f05a28', '#fff1c9']][i];
    g.fillStyle = P[0]; g.fillRect(0, 0, 48, 48);
    for (const [x, y] of [[12, 12], [36, 36], [60, 12], [12, 60]]) {
      g.fillStyle = P[1]; g.beginPath(); g.arc(x, y, 10, 0, TAU); g.fill(); g.fillStyle = P[2]; g.beginPath(); g.arc(x, y, 5.5, 0, TAU); g.fill();
      g.fillStyle = P[1]; g.beginPath(); g.arc(x, y, 2, 0, TAU); g.fill();
    }
    g.strokeStyle = P[2]; g.lineWidth = 3; g.beginPath(); g.moveTo(24, 36); g.lineTo(36, 24 - 12); g.moveTo(0, 36); g.lineTo(12, 48); g.moveTo(36, 0); g.lineTo(48, 12); g.stroke();
    g.fillStyle = P[1]; for (const [x, y] of [[36, 12], [12, 36]]) { g.beginPath(); g.moveTo(x, y - 7); g.lineTo(x + 7, y); g.lineTo(x, y + 7); g.lineTo(x - 7, y); g.fill(); }
    prints[i] = c;
  }
  return ctx.createPattern(prints[i], 'repeat');
};

// Passers-by and passengers are made up from a number.
const looks = {};
PF.look = i => looks[i] || (looks[i] = (() => {
  const r = new PF.Rng(i * 7919 + 13), woman = r.n() < .5;
  return {
    skin: r.pick(SKIN), woman, top: r.pick(['#f2efe6', '#e8503a', '#2f7fb8', '#f4b52e', '#3c9a5f', '#d9d2ff', '#ff9bb0', '#28324e', '#8fd0c8']),
    legs: r.pick(['#2b3a5c', '#4b4f58', '#7a5a3c', '#1f2430', '#6f7f93']), print: r.i(0, 4), skirt: woman && r.n() < .75,
    hair: r.pick(['short', 'short', 'bald', 'afro']), scarf: woman && r.n() < .45, braids: woman && r.n() < .6, cap: !woman && r.n() < .3 ? r.pick(['#1f4f8a', '#222', '#3b8f4e']) : null,
    size: r.r(.93, 1.05), load: r.n() < .22 ? r.pick(['basin', 'sack']) : null, kid: r.n() < .12,
  };
})());
PF.ZITO = { skin: '#74452a', top: '#ffc21f', stripe: '#c22b2b', legs: '#1d6f7a', shoe: '#f6f3ea', cap: '#d3202f', pouch: true, size: 1.08, hair: 'short' };

const limb = (g, x1, y1, x2, y2, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };

// Head and face. ex: grin, shout, gasp, calm, sad, chew
PF.head = (g, L, ex, t, o = {}) => {
  const s = L.skin, blink = (t * .37 + (L.print || 0) * .21) % 1 > .965;
  g.fillStyle = shade(s, -.18); g.fillRect(-5, 8, 10, 12);
  if (L.braids && !L.scarf) { g.strokeStyle = '#1a1210'; g.lineWidth = 3.4; g.lineCap = 'round'; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(-4 - i * 1.6, -9 + i); g.quadraticCurveTo(-16 - i * .4, -2, -13 - i * .8 + Math.sin(t * 4 + i) * 1.5, 17 - i * 1.4); g.stroke(); } }
  if (L.hair === 'afro' && !L.scarf && !L.cap) { g.fillStyle = '#19110f'; g.beginPath(); g.arc(-2, -6, 19, 0, TAU); g.fill(); }
  g.fillStyle = s; g.beginPath(); g.ellipse(1, 0, 13.6, 15.4, 0, 0, TAU); g.fill();
  g.beginPath(); g.ellipse(14, 3, 3.4, 3, 0, 0, TAU); g.fill();                     // nose
  g.fillStyle = shade(s, -.14); g.beginPath(); g.ellipse(-5.5, 2, 3.2, 4.4, 0, 0, TAU); g.fill();  // ear
  g.fillStyle = 'rgba(255,220,180,.16)'; g.beginPath(); g.ellipse(6, -5, 6, 5, .4, 0, TAU); g.fill();
  if (L.scarf) {
    g.fillStyle = L.scarfFill || PF.capulana(g, (L.print || 0) + 2); g.beginPath(); g.moveTo(14, -6); g.quadraticCurveTo(13, -20, -2, -19); g.quadraticCurveTo(-17, -17, -13, 1); g.quadraticCurveTo(-2, -9, 14, -6); g.fill();
    g.beginPath(); g.ellipse(-15, -2, 6, 4, .8, 0, TAU); g.fill();
  } else if (L.cap) {
    g.fillStyle = L.cap; g.beginPath(); g.moveTo(14, -6); g.quadraticCurveTo(13, -19, -1, -18.5); g.quadraticCurveTo(-15, -18, -14, -3); g.quadraticCurveTo(-2, -9, 14, -6); g.fill();
    g.fillStyle = shade(L.cap, -.25);
    if (L === PF.ZITO) { g.beginPath(); g.ellipse(-16, -3, 9, 3.4, .25, 0, TAU); g.fill(); g.fillStyle = shade(L.cap, .3); g.beginPath(); g.arc(-1, -18, 2, 0, TAU); g.fill(); }
    else { g.beginPath(); g.ellipse(17, -6.5, 9, 3, .08, 0, TAU); g.fill(); }
  } else if (L.hair === 'short' || L.braids) { g.fillStyle = '#1a1210'; g.beginPath(); g.moveTo(13, -7); g.quadraticCurveTo(12, -18, -1, -17.5); g.quadraticCurveTo(-15, -17, -12.5, 0); g.quadraticCurveTo(-7, -9, 13, -7); g.fill(); }
  // eyes
  const wide = ex === 'gasp' || ex === 'shout' ? 1.25 : 1, look = o.look || .8;
  for (const [x, w] of [[3.6, 3.3], [10.5, 2.7]]) {
    if (blink || ex === 'chew' && t % 2 < 1.4) { g.strokeStyle = '#23120b'; g.lineWidth = 1.8; g.beginPath(); g.arc(x, -2.4, w * .8, .15 * Math.PI, .85 * Math.PI); g.stroke(); continue; }
    g.fillStyle = '#fdf3e3'; g.beginPath(); g.ellipse(x, -2, w, 3.4 * wide, 0, 0, TAU); g.fill();
    g.fillStyle = '#1b0f0a'; g.beginPath(); g.arc(x + look, -1.8, 2.25, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + look + .8, -2.7, .7, 0, TAU); g.fill();
  }
  g.strokeStyle = '#1f110b'; g.lineWidth = 2; g.lineCap = 'round'; const br = ex === 'gasp' ? -3 : ex === 'sad' ? 1.4 : ex === 'shout' ? -1 : 0;
  g.beginPath(); g.moveTo(.4, -8 + br + (ex === 'sad' ? 1 : 0)); g.lineTo(6, -8.6 + br); g.moveTo(9, -8.6 + br); g.lineTo(13, -7.6 + br + (ex === 'sad' ? 1.4 : 0)); g.stroke();
  // mouth
  if (ex === 'shout' || ex === 'gasp') { g.fillStyle = '#4a130f'; g.beginPath(); g.ellipse(8, 8.2, ex === 'gasp' ? 3 : 4.6, ex === 'gasp' ? 3.8 : 4.3, 0, 0, TAU); g.fill(); g.fillStyle = '#f6ece0'; g.fillRect(5.6, 5.2, 4.8, 1.3); }
  else if (ex === 'grin') { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(2.5, 5.6); g.quadraticCurveTo(8, 7.4, 12.6, 5.2); g.quadraticCurveTo(9, 12.4, 2.5, 5.6); g.fill(); g.strokeStyle = '#3a1812'; g.lineWidth = 1.1; g.stroke(); }
  else { g.strokeStyle = '#3a1812'; g.lineWidth = 1.9; g.beginPath(); if (ex === 'sad') g.arc(8, 11.5, 4, 1.2 * Math.PI, 1.8 * Math.PI); else if (ex === 'chew') g.ellipse(8, 7.5, 2.6, 1.2 + Math.sin(t * 12), 0, 0, TAU); else g.arc(7.5, 4.5, 4.4, .2 * Math.PI, .8 * Math.PI); g.stroke(); }
};

PF.bread = (g, n, sc = 1) => {   // a pãozinho filled with n badjias
  g.save(); g.scale(sc, sc); g.fillStyle = '#a9642a'; g.beginPath(); g.ellipse(0, 4, 15, 6.5, 0, 0, TAU); g.fill();
  for (let i = 0; i < n; i++) { const x = -11 + 22 * (n > 1 ? i / (n - 1) : .5), y = -2 - (i % 2) * 2.6; g.fillStyle = '#7e4312'; g.beginPath(); g.arc(x, y, 5, 0, TAU); g.fill(); g.fillStyle = '#c67a26'; g.beginPath(); g.arc(x - 1, y - 1.2, 3.5, 0, TAU); g.fill(); g.fillStyle = '#5f9a37'; g.fillRect(x + 1, y - 2, 1.8, 1.8); }
  g.fillStyle = '#e0a052'; g.beginPath(); g.ellipse(0, n ? -7.5 : -1.5, 14.5, 6.4, 0, Math.PI, TAU); g.quadraticCurveTo(0, n ? -4.5 : 1.5, -14.5, n ? -7.5 : -1.5); g.fill();
  g.fillStyle = 'rgba(255,240,200,.45)'; g.beginPath(); g.ellipse(-4, n ? -10.5 : -4.5, 6, 1.7, -.1, 0, TAU); g.fill(); g.restore();
};

// P: ph step phase, run 0 (still) .. 1 (walk) .. 2 (flat out), lean, mode for the arms, ex face, t time, carry number of badjias
PF.person = (g, L, P) => {
  const t = P.t || 0, run = P.run || 0, r = clamp(run - 1, 0, 1), w = clamp(run, 0, 1), k = L.size || 1; g.save(); g.scale(k * (L.kid ? .74 : 1), k * (L.kid ? .74 : 1)); g.lineCap = 'round'; g.lineJoin = 'round';
  const TH = 27, SH = 27, legs = [];
  for (const o of [0, Math.PI]) {
    const a = (P.ph || 0) + o; let th = Math.sin(a) * (.42 + .62 * r) * w + .14 * r, kn = .1 + Math.max(0, Math.cos(a + .25)) * (.55 + 1.25 * r) * w;
    if (P.air) { th = o ? -.75 : 1.05; kn = o ? .9 : .75; } if (P.mode === 'grab') { th = o ? -.55 : .7; kn = o ? 1.25 : 1.2; }
    if (P.mode === 'knees') { th = o ? .25 : .42; kn = .55; } if (P.mode === 'sit') { th = 1.45; kn = 1.35 + (o ? .12 : 0); }
    const kx = TH * Math.sin(th), ky = TH * Math.cos(th), fx = kx + SH * Math.sin(th - kn), fy = ky + SH * Math.cos(th - kn); legs.push({ kx, ky, fx, fy, fa: th - kn });
  }
  let hip = -lerp(Math.max(legs[0].fy, legs[1].fy) + 4, 55 - Math.cos((P.ph || 0) * 2) * 4, P.air || P.mode ? 0 : r * .8); if (P.mode === 'sit') hip = -22;
  const lean = (P.lean || 0) + (P.mode === 'knees' ? .75 : 0), breath = Math.sin(t * (P.mode === 'knees' ? 9 : 2.6)) * (P.mode === 'knees' ? 1.6 : .7) * (1 - w);
  const nx = Math.sin(lean) * 37, ny = hip - Math.cos(lean) * 37 + breath, sx = Math.sin(lean) * 31, sy = hip - Math.cos(lean) * 31 + breath;
  const shoe = (l, far) => { g.save(); g.translate(l.fx, hip + l.fy); g.rotate(-l.fa * .6 * (P.air || r ? 1 : .3)); g.fillStyle = far ? shade(L.shoe || '#3b2a20', -.3) : (L.shoe || '#3b2a20'); g.beginPath(); g.moveTo(-6, 4.5); g.lineTo(12, 4.5); g.quadraticCurveTo(13, -1, 5, -3.5); g.lineTo(-5, -5); g.quadraticCurveTo(-8, 0, -6, 4.5); g.fill(); g.restore(); };
  const leg = (l, far) => {
    const lc = far ? shade(L.legs || '#334', -.28) : (L.legs || '#334'), sk = far ? shade(L.skin, -.25) : L.skin;
    if (L.skirt) { limb(g, l.kx * .7, hip + l.ky, l.fx, hip + l.fy - 2, 9, sk); shoe(l, far); return; }
    limb(g, l.kx, hip + l.ky, l.fx, hip + l.fy - 2, 9.5, sk); limb(g, 0, hip, l.kx, hip + l.ky, 15.5, lc);
    limb(g, l.kx, hip + l.ky, lerp(l.kx, l.fx, L === PF.ZITO ? .55 : .86), hip + lerp(l.ky, l.fy, L === PF.ZITO ? .55 : .86), 13, lc); shoe(l, far);
  };
  const arm = (o, far) => {
    let a = -Math.sin((P.ph || 0) + o) * (.5 + .75 * r) * w + lean * .5, e = .28 + 1.25 * r; const m = P.mode;
    if (P.air) { a = far ? 1.9 : -1.1; e = .5; }
    if (m === 'wave' && !far) { a = -2.7 + Math.sin(t * 13) * .28; e = -.3; } if (m === 'both') { a = 2.5 + Math.sin(t * 12 + o) * .25; e = .3; }
    if (m === 'grab') { a = far ? -.6 : 1.95 + (P.reach || 0) * .1; e = far ? .8 : .05; }
    if (m === 'offer' && !far) { a = 1.15 + Math.sin(t * 6) * .05; e = .35; } if (m === 'knees') { a = .15; e = .1; }
    if (P.carry && !far && m !== 'grab') { a = lerp(.35, .15, r) + Math.sin((P.ph || 0)) * .12 * w; e = 1.75; } if (m === 'eat' && !far) { a = .75; e = 2.15 + Math.sin(t * 5) * .06; }
    if (L.load && far && !P.carry) { a = 2.75; e = .5; } if (m === 'hang' && !far) { a = 2.2; e = .3; } if (m === 'slap' && !far) { a = 1.5 + Math.abs(Math.sin(t * 10)) * .5; e = .2; }
    const U = 19, F = 19, ex = sx + U * Math.sin(a), ey = sy + 3 + U * Math.cos(a), hx = ex + F * Math.sin(a + e), hy = ey + F * Math.cos(a + e), sk = far ? shade(L.skin, -.25) : L.skin;
    limb(g, ex, ey, hx, hy, 8, sk); limb(g, sx, sy + 3, lerp(sx, ex, .8), lerp(sy + 3, ey, .8), 12, far ? shade(L.top, -.28) : shade(L.top, -.05)); g.fillStyle = sk; g.beginPath(); g.arc(hx, hy, 5.4, 0, TAU); g.fill();
    if (L === PF.ZITO && far) { g.save(); g.translate(hx, hy); g.rotate(-.5); for (let i = 0; i < 3; i++) { g.fillStyle = ['#7fb069', '#e07a5f', '#8ecae6'][i]; g.fillRect(-2 + i * 2.6, -13 + i, 3.6, 13); } g.restore(); }   // banknotes folded between the fingers
    if (P.carry && !far) { g.save(); g.translate(hx + 4, hy - 5); g.rotate(-.25); PF.bread(g, P.carry, .9); g.restore(); }
  };
  if (P.mode === 'sit') legs.reverse();
  arm(Math.PI, true); leg(legs[1], true); leg(legs[0], false);
  // back and shirt
  g.save(); g.translate(0, hip); g.rotate(lean); const wd = L.woman ? 12.5 : 14;
  if (L.skirt) { g.save(); g.fillStyle = PF.capulana(g, L.print); g.beginPath(); g.moveTo(-11, -9); g.lineTo(12, -9); const sw = Math.sin(P.ph || 0) * 5 * w; g.quadraticCurveTo(17, 14, 14 + Math.abs(sw), 40); g.lineTo(-14 - Math.abs(sw) * .6, 40); g.quadraticCurveTo(-17, 14, -11, -9); g.fill(); g.restore(); }
  g.fillStyle = L.top; g.beginPath(); g.moveTo(-10.5, 3); g.quadraticCurveTo(-wd - 1, -18, -wd + 2, -33 - breath); g.quadraticCurveTo(0, -40, wd - 2, -33 - breath); g.quadraticCurveTo(wd + 2, -18, 11.5, 3); g.quadraticCurveTo(0, 6, -10.5, 3); g.fill();
  if (L.stripe) { g.save(); g.clip(); g.fillStyle = L.stripe; g.fillRect(-20, -21, 40, 7); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(-20, -40, 11, 50); g.restore(); } else { g.save(); g.clip(); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(-20, -42, 11, 50); g.restore(); }
  if (L.pouch) { g.strokeStyle = '#2a2230'; g.lineWidth = 3; g.beginPath(); g.moveTo(-10, -30); g.lineTo(10, -4); g.stroke(); g.fillStyle = '#2f2a3d'; g.beginPath(); g.roundRect(4, -7, 13, 11, 3); g.fill(); g.fillStyle = '#ffcf4a'; g.fillRect(6, -4, 9, 1.8); }
  g.restore();
  g.save(); g.translate(nx + 2, ny - 13); g.rotate(lean * .35 + (P.nod || 0)); PF.head(g, L, P.ex || 'calm', t, P); g.restore();
  if (L.load === 'basin') { g.fillStyle = '#2f86c9'; g.beginPath(); g.moveTo(nx - 22, ny - 40); g.lineTo(nx + 26, ny - 40); g.lineTo(nx + 17, ny - 29); g.lineTo(nx - 13, ny - 29); g.fill(); for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#ff9f1c' : '#f6c453'; g.beginPath(); g.arc(nx - 14 + i * 6.4, ny - 42 - (i % 2) * 3, 5, 0, TAU); g.fill(); } }
  if (L.load === 'sack') { g.fillStyle = '#e9e2cf'; g.beginPath(); g.roundRect(nx - 22, ny - 45, 46, 17, 8); g.fill(); g.fillStyle = '#c9462f'; g.fillRect(nx - 22, ny - 39, 46, 3); }
  arm(0, false); g.restore();
};
})();
