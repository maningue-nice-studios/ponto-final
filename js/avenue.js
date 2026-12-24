// Ponto Final. The far side of Avenida Eduardo Mondlane, as Natu remembers it: Cinema Charlot, a side street,
// Prédio Marçal with the Casa da Bíblia below, Rua José Macamo, and the corner of Ponto Final.
// We stand on the south pavement and look north, so west is on the left and the chapas in front of us go west.
(() => {
const { TAU, lerp, shade } = PF, { spr, poly, rr, memo, hand } = PF.kit;

/* ---------- building blocks ---------- */
const wins = {};   // windows that light up at night, one list per building
const kit = (name, g, seed) => {
  const r = new PF.Rng(seed), W = wins[name] = [];
  const K = { r,
    pane(x, y, w, h, o = {}) { g.fillStyle = o.frame || 'rgba(60,45,50,.55)'; g.fillRect(x - 1.6, y - 1.6, w + 3.2, h + 3.2); g.fillStyle = o.glass || '#4a5c68'; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(255,255,255,.17)'; poly(g, [[x, y + h], [x + w * .45, y], [x + w * .75, y], [x + w * .28, y + h]]); g.fill(); g.strokeStyle = o.bar || 'rgba(235,230,215,.75)'; g.lineWidth = 1.2; g.beginPath(); for (let i = 1; i < (o.n || 2); i++) { g.moveTo(x + w * i / (o.n || 2), y); g.lineTo(x + w * i / (o.n || 2), y + h); } g.stroke(); if (o.lit !== false) W.push([x, y, w, h]); },
    // rain has run down these walls for fifty years
    grime(x, y, w, h, n = 14, a = .26) { for (let i = 0; i < n; i++) { const q = x + r.n() * w, l = h * r.r(.35, 1), s = g.createLinearGradient(0, y, 0, y + l); s.addColorStop(0, `rgba(62,54,52,${a * r.r(.5, 1)})`); s.addColorStop(1, 'rgba(62,54,52,0)'); g.fillStyle = s; g.fillRect(q, y, r.r(2, 11), l); } },
    flake(x, y, w, h, col, n = 5) { for (let i = 0; i < n; i++) { g.fillStyle = col; const a = x + r.n() * w, b = y + r.n() * h; g.beginPath(); g.ellipse(a, b, r.r(3, 11), r.r(2, 6), r.r(0, 3), 0, TAU); g.fill(); } },
    laundry(x, y, w) { g.strokeStyle = 'rgba(240,235,225,.8)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y); g.stroke(); let q = x + 2; while (q < x + w - 6) { const s = r.r(5, 10); if (r.n() < .82) { g.fillStyle = r.pick(['#e2574a', '#f7f3ea', '#3d86ba', '#f2c23c', '#7fbf9d', '#d98bb0', '#f7f3ea', '#4a5a8c']); g.fillRect(q, y, Math.min(s, x + w - q), r.r(8, 13)); } q += s + 1.5; } },
    grille(x, y, w, h, st = 5) { g.strokeStyle = 'rgba(238,234,222,.72)'; g.lineWidth = 1; g.beginPath(); for (let q = x; q <= x + w; q += st) { g.moveTo(q, y); g.lineTo(q, y + h); } for (let q = y; q <= y + h; q += st * 2) { g.moveTo(x, q); g.lineTo(x + w, q); } g.stroke(); },
    ac(x, y) { g.fillStyle = '#e1dfd6'; g.fillRect(x, y, 13, 9); g.fillStyle = '#8c8a86'; g.beginPath(); g.arc(x + 5, y + 4.5, 3, 0, TAU); g.fill(); g.fillStyle = 'rgba(70,55,55,.3)'; g.fillRect(x + 3, y + 9, 2, 10); },
    dish(x, y) { g.strokeStyle = '#77727a'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 7); g.stroke(); g.fillStyle = '#dcd9d0'; g.beginPath(); g.ellipse(x + 2, y - 10, 6, 7, .6, 0, TAU); g.fill(); },
    tank(x, y) { g.fillStyle = '#26232b'; rr(g, x, y - 18, 19, 18, 4); g.fill(); g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(x + 3, y - 15, 3, 13); },
    mast(x, y, h = 24) { g.strokeStyle = '#6d6870'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - h); for (let i = 0; i < 3; i++) { g.moveTo(x - 6 + i, y - h + 3 + i * 4); g.lineTo(x + 6 - i, y - h + 3 + i * 4); } g.stroke(); },
    // a pierced concrete wall that lets the air through
    pierced(x, y, w, h, wall, hole = '#55504e') { g.fillStyle = hole; g.fillRect(x, y, w, h); g.strokeStyle = wall; g.lineWidth = 2; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.beginPath(); for (let q = -h; q < w + h; q += 8) { g.moveTo(x + q, y); g.lineTo(x + q + h, y + h); g.moveTo(x + q + h, y); g.lineTo(x + q, y + h); } g.stroke(); g.restore(); g.strokeRect(x, y, w, h); },
    balcony(x, y, w, h, o) { // deep, in shade, with a parapet; people live here
      g.fillStyle = o.back; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(35,25,40,.30)'; g.fillRect(x, y, w, h * .3); const dw = Math.min(15, w * .3); K.pane(x + w * .08, y + h * .22, dw, h * .72, { n: 1 }); K.pane(x + w * .5, y + h * .22, w * .38, h * .42); if (r.n() < .5) K.laundry(x + 3, y + h * .36, w - 8); if (r.n() < (o.cage === undefined ? .3 : o.cage)) K.grille(x + 1, y + 2, w - 2, h * .66); g.fillStyle = o.rail; g.fillRect(x - 1, y + h * .64, w + 2, h * .36); g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(x - 1, y + h * .64, w + 2, 1.6); K.grime(x, y + h * .66, w, h * .34, 4, .3); if (r.n() < .22) K.ac(x + w - 17, y + h * .7); },
    shop(x, w, h, name, col, o = {}) { // ground floor
      g.fillStyle = o.wall || '#5d5050'; g.fillRect(x, -h, w, h); g.fillStyle = '#2f2a33'; g.fillRect(x + 4, -h + 16, w - 8, h - 16); if (o.shut) { g.fillStyle = '#8c9094'; g.fillRect(x + 5, -h + 17, w - 10, h - 17); g.strokeStyle = 'rgba(40,40,50,.35)'; g.lineWidth = 1; g.beginPath(); for (let q = -h + 20; q < 0; q += 3.6) { g.moveTo(x + 5, q); g.lineTo(x + w - 5, q); } g.stroke(); }
      else { const d = Math.min(17, w * .28); g.fillStyle = '#4b5a63'; g.fillRect(x + 7, -h + 19, w - d - 15, h - 25); W.push([x + 7, -h + 19, w - d - 15, h - 25]); for (let q = x + 10; q < x + w - d - 12; q += 9) { g.fillStyle = r.pick(o.goods || ['#e0a03a', '#c9543f', '#7fb3ac', '#efe6d0', '#6d86b5']); g.fillRect(q, -14 - r.r(0, 9), 6.5, 11); } g.fillStyle = '#1d1920'; g.fillRect(x + w - d - 5, -h + 19, d, h - 19); if (o.bars) K.grille(x + 7, -h + 19, w - d - 15, h - 22, 4.5); }
      g.fillStyle = col; g.fillRect(x + 1, -h + 1, w - 2, 15.5); K.grime(x, -h + 1, w, 16, 3, .2); if (name) hand(g, name, x + w / 2, -h + 9.3, 11.5, w - 10, o.ink || '#fff8e6', null, seed + x | 0); },
    awning(x, w, y, a, b) { for (let i = 0, n = Math.round(w / 11); i < n; i++) { g.fillStyle = i % 2 ? a : b; const s = w / n; poly(g, [[x + i * s, y], [x + (i + 1) * s, y], [x + (i + 1) * s + 1, y + 11], [x + i * s - 1, y + 11]]); g.fill(); } },
  }; return K;
};
const B = {};      // name: [width, drawing]. Heights are kept inside 340.
const add = (name, w, seed, draw) => { B[name] = { w, get: () => memo('ave-' + name, () => spr(w + 40, 356, 20, 346, g => draw(g, kit(name, g, seed)))) }; };

/* ---------- the corner of Ponto Final ---------- */
add('cafe', 336, 11, (g, K) => {
  // the white block behind it, with the pierced stair tower
  g.fillStyle = '#e6e2d2'; g.fillRect(34, -214, 214, 214); g.fillStyle = '#d9d4c3'; g.fillRect(120, -244, 58, 244); g.fillStyle = '#7fa79b'; for (const y of [-214, -178, -142, -106]) g.fillRect(34, y, 214, 3); g.fillRect(118, -246, 62, 4); K.pierced(136, -232, 26, 134, '#b9b3a4', '#4c4748'); for (const y of [-204, -168, -132]) for (const x of [50, 78, 100, 190, 218]) K.pane(x, y + 3, x === 78 || x === 218 ? 15 : 11, x === 78 ? 21 : 14, { n: 2 }); K.grime(34, -214, 214, 90, 18, .22); K.grime(120, -244, 58, 60, 6); g.fillStyle = '#cfc9b8'; g.fillRect(42, -232, 9, 18); K.ac(62, -157); K.mast(206, -214, 30); K.tank(222, -214);
  // the old café: one floor, lilac and blue, columns, a round corner
  const LI = '#a7a3dc', BL = '#4a4aa6'; g.fillStyle = '#2a2632'; g.fillRect(6, -66, 324, 66); g.fillStyle = '#3d3745'; g.fillRect(16, -60, 190, 52); K.pane(32, -58, 24, 48); K.pane(72, -56, 44, 30, { n: 3 }); K.pane(138, -58, 24, 48); K.pane(176, -56, 32, 30); g.fillStyle = '#ffdf9a'; g.globalAlpha = .28; g.fillRect(214, -60, 104, 46); g.globalAlpha = 1; for (const [x, c] of [[232, '#c9543f'], [262, '#e0a03a'], [292, '#6d86b5']]) { g.fillStyle = '#e8e0cf'; g.fillRect(x - 8, -27, 18, 2.5); g.fillRect(x, -27, 2.4, 15); g.fillStyle = c; g.beginPath(); g.arc(x + 14, -32, 4.4, 0, TAU); g.fill(); g.fillRect(x + 10, -28, 8.6, 13); }
  g.fillStyle = LI; g.fillRect(0, -106, 214, 42); g.fillStyle = BL; g.fillRect(-3, -72, 218, 6); g.fillRect(-3, -110, 218, 5); for (const x of [0, 70, 140, 204]) { g.fillStyle = LI; g.fillRect(x, -116, 14, 12); g.fillStyle = BL; g.fillRect(x - 2, -119, 18, 4); } K.grime(0, -104, 214, 30, 12, .2);
  g.fillStyle = BL; for (const x of [4, 92, 104, 196]) { g.fillStyle = '#5d5cb8'; g.fillRect(x, -66, 7, 66); g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(x + 1.4, -66, 1.8, 66); g.fillStyle = '#e8c23f'; g.fillRect(x - 1, -66, 9, 3.4); }
  g.fillStyle = LI; g.fillRect(6, -14, 200, 14); g.fillStyle = BL; g.fillRect(6, -15, 200, 2.6); g.fillRect(6, -4, 200, 4);
  // round corner: slats in two blues and the name in the game's own letters
  g.fillStyle = LI; g.beginPath(); g.ellipse(268, -7, 62, 8, 0, 0, TAU); g.fill(); g.fillRect(206, -15, 124, 9); g.fillStyle = '#5d5cb8'; for (const x of [212, 262, 316]) g.fillRect(x, -62, 6, 52);
  g.fillStyle = '#26365f'; g.beginPath(); g.moveTo(204, -120); g.quadraticCurveTo(268, -112, 332, -120); g.lineTo(332, -62); g.quadraticCurveTo(268, -50, 204, -62); g.fill(); g.save(); g.clip(); for (let i = 0; i < 30; i++) { const a = -1.5 + i * 3 / 29, x = 268 + Math.sin(a) * 64, w = Math.max(1, 5.4 * Math.cos(a)); g.fillStyle = ['#7ab4dc', '#8fc3e4', '#7ab4dc', '#2f62b0', '#2f62b0', '#4378c0'][i % 6]; g.fillRect(x - w / 2, -122, w, 74); } g.restore();
  hand(g, 'Ponto Final', 268, -87, 29, 112, '#8f1626', '#fff3da', 4); K.grime(206, -116, 124, 46, 6, .14);
  // the board on the roof: Johannesburg one way, the airport the other
  g.strokeStyle = '#8b3a34'; g.lineWidth = 3.4; g.beginPath(); for (const x of [236, 256, 280, 300]) { g.moveTo(x, -118); g.lineTo(x, -150); } g.stroke(); g.fillStyle = '#6fa9ab'; g.fillRect(198, -155, 140, 20); g.strokeStyle = '#e9efe6'; g.lineWidth = 1.4; g.strokeRect(200, -153, 136, 16); g.fillStyle = '#f4f6ea'; g.font = '800 11px Nunito'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('JOHANN.', 236, -144); g.fillText('AEROP.', 299, -144); g.beginPath(); g.arc(268.5, -144.6, 3.6, 0, TAU); g.fill(); for (const s of [-1, 1]) { const x = 268 + s * 63; poly(g, [[x + s * 2, -144.6], [x - s * 4, -149], [x - s * 4, -140]]); g.fill(); }
});
add('esquina', 104, 21, (g, K) => { // the little old shop beside it
  g.fillStyle = '#d8b98f'; g.fillRect(0, -92, 104, 92); g.fillStyle = '#c9a477'; g.fillRect(-2, -96, 108, 7); for (const x of [0, 92]) { g.fillStyle = '#d8b98f'; g.fillRect(x, -106, 12, 14); g.fillStyle = '#a8714c'; for (let i = 0; i < 9; i++) g.fillRect(x + 1 + (i % 2) * 5, -88 + i * 9, 6, 4); } K.flake(12, -88, 80, 22, 'rgba(168,100,70,.45)', 7); K.shop(12, 80, 62, 'SANDES E SUMOS', '#dba92f', { ink: '#6b1f1f' }); K.awning(12, 80, -46, '#c8402f', '#f3ead6'); K.grime(0, -92, 104, 40, 8);
});
add('flores', 236, 31, (g, K) => { // tall block with a garden painted on its blank side
  const H = 334; g.fillStyle = '#d6b27c'; g.fillRect(0, -H, 116, H); g.fillStyle = '#dcd9d0'; g.fillRect(116, -H + 6, 116, H - 6); K.grime(0, -H, 116, 160, 14, .3); for (let f = 0; f < 7; f++) for (let c = 0; c < 2; c++) { const x = 12 + c * 52, y = -H + 18 + f * 40; g.fillStyle = '#8f3d30'; g.fillRect(x - 3, y - 3, 44, 27); K.pane(x, y, 38, 21, { n: 4, frame: '#7a3329' }); if (K.r.n() < .3) K.grille(x, y, 38, 21, 4); if (K.r.n() < .3) K.ac(x + 26, y + 24); }
  g.save(); g.beginPath(); g.rect(120, -H + 10, 108, 176); g.clip(); g.fillStyle = '#3d8f5b'; g.fillRect(120, -H + 10, 108, 176); g.fillStyle = '#2f7a4c'; for (let i = 0; i < 16; i++) { g.beginPath(); g.ellipse(120 + (i * 41) % 110, -H + 16 + (i * 59) % 172, 26, 8, i * .7, 0, TAU); g.fill(); }
  const flower = (x, y, s, n, a, b) => { for (let i = 0; i < n; i++) { g.save(); g.translate(x, y); g.rotate(i * TAU / n); g.fillStyle = a; g.beginPath(); g.ellipse(0, -s * .66, s * .32, s * .52, 0, 0, TAU); g.fill(); g.restore(); } g.fillStyle = b; g.beginPath(); g.arc(x, y, s * .34, 0, TAU); g.fill(); }; flower(150, -H + 50, 32, 9, '#f4c534', '#7a4320'); flower(198, -H + 84, 30, 5, '#e2564b', '#ffd97a'); flower(146, -H + 122, 28, 5, '#ef8f3c', '#8a2b3a'); flower(200, -H + 148, 26, 9, '#f6efe0', '#e2a12c'); g.restore(); K.grime(118, -H + 6, 112, 210, 9, .2); K.grime(118, -148, 112, 120, 8, .16);
  K.shop(2, 58, 48, 'TECIDOS', '#2f6f8f'); K.shop(60, 56, 48, 'BAZAR', '#a83a2f'); g.fillStyle = '#efe9da'; g.fillRect(-4, -54, 124, 6); K.dish(30, -H); K.tank(80, -H); K.mast(60, -H, 9);
});
add('varandas', 264, 41, (g, K) => { // the grey block at the corner of Rua José Macamo
  const H = 322; g.fillStyle = '#948b80'; g.fillRect(24, -H, 240, H); g.fillStyle = '#cfbd9b'; g.fillRect(0, -H + 14, 26, H - 14); for (let f = 0; f < 6; f++) { K.pane(6, -H + 26 + f * 42, 12, 17); } K.grime(0, -H + 14, 26, 150, 5, .3); for (let f = 0; f < 6; f++) for (let c = 0; c < 4; c++) K.balcony(32 + c * 58, -H + 10 + f * 43, 50, 37, { back: K.r.pick(['#d9cba6', '#c9d6c4', '#e2d4b4', '#d2c4a2']), rail: '#a79d90', cage: .35 }); K.grime(24, -H, 240, 240, 30, .3); g.fillStyle = '#7a7168'; g.fillRect(-8, -60, 280, 9); K.shop(20, 82, 51, 'FERRAGEM', '#8f2f2a'); K.shop(102, 80, 51, 'ALFAIATE PONTO E LINHA', '#2f5f86'); K.shop(182, 82, 51, '', '#8a8378', { shut: true }); g.fillStyle = '#5d5650'; g.fillRect(110, -H - 13, 56, 13); K.mast(60, -H, 16); K.mast(210, -H, 14); K.dish(180, -H);
});

/* ---------- between Rua José Macamo and the cinema ---------- */
add('marcal', 292, 51, (g, K) => { // Prédio Marçal, with the Casa da Bíblia on the ground floor
  const H = 326, D = '#5e3b34', fl = 6, st = 43; g.fillStyle = '#d8c9ab'; g.fillRect(0, -H, 292, H); g.fillStyle = '#c3b0a4'; g.fillRect(140, -H, 62, H); K.grime(140, -H, 62, 250, 9, .32); g.fillStyle = D; for (const x of [0, 134, 202, 286]) g.fillRect(x, -H, 6, H - 60); g.fillRect(0, -H - 4, 292, 6);
  for (let f = 0; f < fl; f++) { const y = -H + 6 + f * st; g.fillStyle = f % 3 === 2 ? '#e9d69c' : '#eae3d0'; g.fillRect(6, y, 128, st - 13); g.fillRect(208, y, 78, st - 13); g.fillStyle = 'rgba(40,28,38,.24)'; g.fillRect(6, y, 128, 8); g.fillRect(208, y, 78, 8); K.pane(16, y + 9, 44, 14, { n: 3 }); K.pane(76, y + 9, 46, 14, { n: 3 }); K.pane(220, y + 9, 52, 14, { n: 3 }); if (f % 2) K.laundry(20, y + 10, 100); else K.laundry(214, y + 11, 62); if (f === 4) K.grille(8, y + 1, 124, st - 16, 5); if (f === 0) K.grille(210, y + 1, 74, st - 16, 5);
    g.fillStyle = K.r.pick(['#b9aa98', '#d8d2c4', '#c6b7a6']); g.fillRect(6, y + st - 14, 128, 11); g.fillStyle = K.r.pick(['#b9aa98', '#d8d2c4']); g.fillRect(208, y + st - 14, 78, 11); K.grime(6, y + st - 13, 128, 11, 7, .35); g.fillStyle = D; g.fillRect(6, y + st - 3, 128, 3); g.fillRect(208, y + st - 3, 78, 3); g.fillStyle = D; g.fillRect(150, y + 8, 42, 22); K.pane(154, y + 11, 34, 16, { n: 2 }); if (f % 3 === 1) K.ac(172, y - 6); if (K.r.n() < .5) K.ac(50 + f * 8, y + 2); }
  // name of the building above the canopy
  g.fillStyle = '#4b2f2a'; rr(g, 128, -72, 86, 15, 2); g.fill(); hand(g, 'PRÉDIO MARÇAL', 171, -64.2, 11.5, 78, '#f3dfae', null, 6); g.fillStyle = '#6a4a40'; g.fillRect(-10, -58, 316, 7); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(-4, -51, 304, 5);
  K.shop(4, 74, 51, 'PAPELARIA', '#8a5a2c', { bars: true }); g.fillStyle = '#403840'; g.fillRect(80, -51, 24, 51); g.fillStyle = '#7d5a3c'; g.fillRect(84, -44, 16, 44);
  K.shop(106, 122, 51, 'CASA DA BÍBLIA', '#27507a', { ink: '#fbf4df', goods: ['#7a2f2f', '#2f3f6a', '#3d5f4a', '#6a4a2f', '#2a2a34'] }); K.shop(230, 58, 51, 'FOTO SOL', '#c98a24'); K.tank(24, -H - 4); K.mast(80, -H - 4, 8); K.dish(252, -H - 4);
});
add('jardim', 116, 61, (g, K) => { // front garden: wall, railings, leaves
  g.fillStyle = '#3f6b41'; for (let i = 0; i < 26; i++) { g.fillStyle = K.r.pick(['#3f6b41', '#54834c', '#32573a']); g.beginPath(); g.ellipse(K.r.r(2, 114), -K.r.r(18, 62), K.r.r(12, 22), K.r.r(9, 16), 0, 0, TAU); g.fill(); } g.fillStyle = '#e8e3d6'; g.fillRect(-2, -20, 120, 20); for (const x of [0, 38, 76, 110]) g.fillRect(x, -38, 7, 38); g.strokeStyle = '#34303a'; g.lineWidth = 1.7; g.beginPath(); for (let x = 9; x < 110; x += 5) { g.moveTo(x, -36); g.lineTo(x, -19); } g.moveTo(2, -33); g.lineTo(114, -33); g.stroke(); K.grime(-2, -20, 120, 18, 9, .28);
});
const palm = (g, x, h, s) => { g.strokeStyle = '#7d6a55'; g.lineWidth = 6 * s; g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x - 5, -h * .5, x + 3, -h); g.stroke(); for (let i = 0; i < 11; i++) { const a = -Math.PI * (i + .2) / 10.6, ex = x + 3 + Math.cos(a) * 42 * s, ey = -h + Math.sin(a) * 25 * s + 18 * s; g.strokeStyle = i % 2 ? '#4d8545' : '#376d3a'; g.lineWidth = 5 * s; g.beginPath(); g.moveTo(x + 3, -h); g.quadraticCurveTo(x + 3 + Math.cos(a) * 29 * s, -h - 11 * s + Math.sin(a) * 21 * s, ex, ey); g.stroke(); } };
const fence = (g, K, w) => { g.fillStyle = '#eae5d8'; g.fillRect(0, -17, w, 17); for (let x = 0; x < w; x += 34) g.fillRect(x, -33, 6, 33); g.fillRect(w - 6, -33, 6, 33); g.strokeStyle = '#34303a'; g.lineWidth = 1.6; g.beginPath(); for (let x = 8; x < w - 6; x += 5) { g.moveTo(x, -31); g.lineTo(x, -16); } g.moveTo(0, -28); g.lineTo(w, -28); g.stroke(); K.grime(0, -17, w, 15, 10, .3); };
const villa = (name, seed, roof) => add(name, 176, seed, (g, K) => { // one of the two modernist houses beside the cinema
  g.fillStyle = '#e4e1da'; g.fillRect(14, -112, 104, 112); g.fillStyle = '#d3d2cd'; g.fillRect(84, -140, 74, 140); g.fillStyle = '#b9b8b4'; g.fillRect(80, -143, 82, 5); g.fillRect(10, -115, 78, 4); K.pierced(94, -128, 14, 76, '#c9c7c0', '#5d5a5c'); K.pane(118, -126, 30, 22); K.pane(118, -78, 30, 24); K.pane(26, -100, 42, 20, { n: 3 }); g.fillStyle = 'rgba(40,30,45,.42)'; g.fillRect(22, -66, 56, 50); K.pane(30, -58, 34, 30, { n: 3 }); g.fillStyle = '#eceae4'; g.fillRect(12, -72, 72, 8); g.fillRect(74, -66, 4, 60);
  if (roof) { g.fillStyle = '#a6573f'; poly(g, [[2, -112], [26, -134], [80, -134], [86, -112]]); g.fill(); g.strokeStyle = 'rgba(70,25,20,.3)'; g.lineWidth = 1.2; g.beginPath(); for (let x = 8; x < 84; x += 6) { g.moveTo(x, -112); g.lineTo(lerp(x, 53, .3), -134); } g.stroke(); } K.grime(14, -112, 104, 70, 10, .22); K.grime(84, -138, 74, 90, 8, .24); K.dish(140, -140); palm(g, roof ? 150 : 34, 118, 1.05); palm(g, roof ? 170 : 60, 92, .85); g.fillStyle = '#4b7a45'; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(10 + i * 19, -24 - (i * 7) % 11, 14, 9, 0, 0, TAU); g.fill(); } fence(g, K, 176);
});
villa('vivenda1', 71, false); villa('vivenda2', 72, true);

/* ---------- Cinema Charlot ---------- */
add('cinema', 412, 81, (g, K) => {
  const Y = '#e3bd63', O = '#c9622c', H = 252; g.fillStyle = Y; g.fillRect(0, -H, 412, H - 60); g.fillStyle = '#9d8f86'; g.fillRect(104, -H + 8, 298, 30); g.fillStyle = '#6f6269'; g.fillRect(104, -H + 8, 298, 10); g.fillStyle = O; for (const x of [176, 250, 326]) g.fillRect(x, -H + 8, 6, 30); g.fillStyle = Y; g.fillRect(-4, -H - 4, 420, 8); g.fillRect(0, -H + 36, 412, 10);
  // the wall behind the fins
  g.fillStyle = '#8f5b38'; g.fillRect(6, -H + 46, 400, 122); g.fillStyle = '#d6ac57'; g.fillRect(6, -H + 100, 400, 7); for (let c = 0; c < 11; c++) for (const y of [-H + 60, -H + 116]) K.pane(14 + c * 36, y, 26, y < -H + 100 ? 26 : 38, { n: 2 });
  for (let i = 0; i < 34; i++) { const x = 8 + i * 12; g.fillStyle = O; g.fillRect(x, -H + 45, 4.6, 124); g.fillStyle = 'rgba(255,220,170,.35)'; g.fillRect(x, -H + 45, 1.3, 124); g.fillStyle = 'rgba(60,20,20,.3)'; g.fillRect(x + 4.6, -H + 45, 2.4, 124); } K.grime(0, -H, 412, 60, 20, .22); K.grime(8, -H + 46, 396, 110, 18, .16);
  // the name
  g.fillStyle = '#efebe0'; g.fillRect(126, -H + 74, 142, 27); g.strokeStyle = '#3b3640'; g.lineWidth = 2; g.strokeRect(126, -H + 74, 142, 27); g.save(); g.translate(197, -H + 88); g.scale(1.22, 1); hand(g, 'CHARLOT', 0, 0, 25, 106, '#3b3640', null, 5); g.restore();
  // a reel of film
  g.fillStyle = '#efebe0'; g.beginPath(); g.arc(300, -H + 88, 19, 0, TAU); g.fill(); g.fillStyle = '#3b3640'; g.beginPath(); g.arc(300, -H + 88, 16, 0, TAU); g.fill(); g.fillStyle = '#efebe0'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(300 + Math.cos(i * TAU / 5 - 1.57) * 9, -H + 88 + Math.sin(i * TAU / 5 - 1.57) * 9, 4.2, 0, TAU); g.fill(); } g.beginPath(); g.arc(300, -H + 88, 2.4, 0, TAU); g.fill();
  // canopy with tonight's film
  g.fillStyle = '#4c4246'; g.fillRect(0, -62, 412, 62); g.fillStyle = Y; g.fillRect(-10, -84, 440, 22); g.fillStyle = '#f3efe2'; g.fillRect(122, -81, 292, 15); g.strokeStyle = 'rgba(60,50,60,.3)'; g.lineWidth = 1; g.beginPath(); for (let x = 130; x < 414; x += 9) { g.moveTo(x, -81); g.lineTo(x, -66); } g.stroke(); hand(g, 'HOJE: É COMO NOS FILMES', 268, -73, 14, 270, '#a02028', null, 8); g.fillStyle = '#d9d5c8'; g.fillRect(0, -82, 116, 17); g.fillStyle = '#3b3640'; for (let x = 3; x < 114; x += 8) { g.fillRect(x, -80, 4, 2.6); g.fillRect(x, -70, 4, 2.6); } hand(g, 'FILMES', 58, -74, 11, 60, '#7a2028', null, 2);
  g.fillStyle = '#a89686'; g.fillRect(0, -62, 116, 62); g.fillStyle = 'rgba(60,45,45,.18)'; for (let x = 0; x < 116; x += 14) g.fillRect(x, -62, 1, 62); const poster = (x, a, b, f) => { g.fillStyle = '#efe9da'; g.fillRect(x, -50, 32, 40); g.fillStyle = a; g.fillRect(x + 2, -48, 28, 36); g.fillStyle = b; f(x); }; poster(38, '#2c3b6b', '#ffd23f', x => { g.beginPath(); g.arc(x + 16, -34, 8, 0, TAU); g.fill(); g.fillRect(x + 5, -22, 22, 3); }); poster(76, '#a8322e', '#fff3da', x => { poly(g, [[x + 6, -16], [x + 16, -44], [x + 26, -16]]); g.fill(); g.fillStyle = '#2a2430'; g.fillRect(x + 5, -20, 22, 3); });
  for (let i = 0; i < 6; i++) { const x = 132 + i * 44; K.pane(x, -50, 32, 48, { n: 2, frame: '#ece6d8', glass: '#51646f' }); } g.fillStyle = O; g.fillRect(118, -56, 294, 4); g.fillStyle = '#5a5359'; for (const x of [250, 396]) g.fillRect(x, -62, 9, 62);
  for (const x of [20, 96, 176, 252, 330]) { g.fillStyle = '#b8352c'; g.fillRect(x, -12, 30, 12); g.fillStyle = '#4f8747'; for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(x + 4 + i * 6, -15 - (i % 2) * 4, 5.5, 4.5, 0, 0, TAU); g.fill(); } }
});
add('sapato', 208, 91, (g, K) => { // the pale block next to the cinema
  const H = 300; g.fillStyle = '#d3dbe0'; g.fillRect(0, -H, 208, H); for (let f = 0; f < 5; f++) for (let c = 0; c < 2; c++) K.balcony(8 + c * 100, -H + 10 + f * 48, 92, 41, { back: '#b9c9d2', rail: f % 2 ? '#eceff0' : '#dfe4e6', cage: .45 }); K.grime(0, -H, 208, 200, 22, .24); K.shop(4, 100, 50, 'SAPATARIA PÉ LEVE', '#2b6aa0', {}); K.shop(104, 100, 50, 'PADARIA PÃO QUENTE', '#d59a26', { ink: '#5a2414' }); K.awning(104, 100, -34, '#d8b23a', '#fbf3dd'); K.dish(40, -H); K.tank(150, -H); K.mast(96, -H, 20);
});

/* ---------- the rest of the avenue, invented in the same style ---------- */
add('grelhas', 276, 101, (g, K) => { // pierced walls, pink bands
  const H = 236; g.fillStyle = '#d9c0b4'; g.fillRect(0, -H, 276, H); for (let f = 0; f < 4; f++) for (let c = 0; c < 4; c++) { const x = 8 + c * 67, y = -H + 14 + f * 44; K.pierced(x, y, 38, 30, '#cfc9a8', '#77706a'); K.pane(x + 43, y + 2, 15, 26, { n: 2 }); if (K.r.n() < .25) K.ac(x + 42, y + 18); } g.fillStyle = '#b8b09a'; for (let c = 0; c < 5; c++) g.fillRect(1 + c * 67, -H, 5, H - 50); K.grime(0, -H, 276, 170, 34, .32); K.shop(2, 90, 50, 'MERCEARIA DA ESQUINA', '#2f7a50'); K.shop(92, 90, 50, 'BARBEARIA CORTE FINO', '#a8322e'); K.shop(182, 92, 50, 'SALÃO TRANÇA BOA', '#7a4a8c'); K.tank(40, -H); K.tank(62, -H); K.mast(190, -H, 26);
});
add('rosa', 300, 111, (g, K) => { // six floors, long balconies
  const H = 306; g.fillStyle = '#d5a79a'; g.fillRect(0, -H, 300, H); for (let f = 0; f < 6; f++) for (let c = 0; c < 4; c++) { if (c === 2) { K.pane(166, -H + 16 + f * 42, 20, 20); K.pane(192, -H + 16 + f * 42, 20, 20); continue; } K.balcony([6, 82, 0, 222][c], -H + 8 + f * 42, 72, 37, { back: K.r.pick(['#e6d3a8', '#cfdcd6', '#eadfcb', '#e0b98a']), rail: c === 3 ? '#cbb9ac' : '#c98f84', cage: .4 }); } g.fillStyle = '#9d4f45'; g.fillRect(158, -H, 5, H - 50); g.fillRect(215, -H, 5, H - 50); K.grime(0, -H, 300, 230, 34, .3); K.shop(2, 98, 50, 'TECIDOS ARCO-ÍRIS', '#b5472f', { goods: ['#e2574a', '#f2c23c', '#3d86ba', '#7fbf9d', '#d98bb0'] }); K.shop(100, 98, 50, 'FARMÁCIA', '#23805a'); K.shop(198, 100, 50, '', '#8a8378', { shut: true }); K.mast(40, -H, 18); K.dish(120, -H); K.dish(260, -H); K.tank(176, -H);
});
add('oitao', 226, 121, (g, K) => { // low old shops with a curved gable and a tin roof
  g.fillStyle = '#9a8f88'; poly(g, [[4, -84], [24, -112], [206, -112], [222, -84]]); g.fill(); g.strokeStyle = 'rgba(50,40,45,.28)'; g.lineWidth = 1.2; g.beginPath(); for (let x = 10; x < 220; x += 7) { g.moveTo(x, -84); g.lineTo(lerp(x, 113, .12), -112); } g.stroke(); K.flake(30, -110, 160, 22, 'rgba(150,80,45,.4)', 9);
  g.fillStyle = '#d4a08a'; g.fillRect(0, -88, 226, 88); g.beginPath(); g.moveTo(66, -88); g.lineTo(66, -104); g.quadraticCurveTo(84, -106, 88, -120); g.quadraticCurveTo(113, -152, 138, -120); g.quadraticCurveTo(142, -106, 160, -104); g.lineTo(160, -88); g.fill(); g.fillStyle = '#efe2cd'; g.fillRect(-2, -92, 70, 5); g.fillRect(158, -92, 70, 5); g.fillStyle = '#4a4650'; g.beginPath(); g.ellipse(113, -114, 7, 11, 0, 0, TAU); g.fill(); g.strokeStyle = '#efe2cd'; g.lineWidth = 3; g.stroke(); K.shop(4, 72, 60, 'MECÂNICO', '#3a6f86', { shut: true }); K.shop(78, 70, 60, 'FRUTAS E LEGUMES', '#3f8a4a', { goods: ['#e2574a', '#f2c23c', '#6fae4a', '#ef8f3c'] }); K.shop(150, 72, 60, 'ELECTRO TIO ZECA', '#c07a22'); K.awning(78, 70, -44, '#3f8a4a', '#f3ead6'); K.grime(0, -88, 226, 60, 18, .24);
});

/* ---------- side streets, seen down their length ---------- */
const side = (name, seed, draw) => { B[name] = { w: 166, get: () => memo('ave-' + name, () => spr(206, 356, 20, 346, g => { const K = kit(name, g, seed); draw(g, K); })) }; };
const lane = (g) => { g.fillStyle = '#c4a47c'; g.fillRect(-6, -36, 178, 36); g.fillStyle = '#7b7880'; poly(g, [[12, 0], [70, -36], [98, -36], [156, 0]]); g.fill(); g.fillStyle = 'rgba(245,238,220,.7)'; for (const [a, b, w] of [[-34, -29, 1], [-25, -17, 1.8], [-12, 0, 3]]) { g.fillRect(84 - w / 2, a, w, b - a); } };
const leafy = (g, K, x, y, w, h, col) => { for (let i = 0; i < 34; i++) { g.fillStyle = K.r.pick(col); const a = K.r.r(0, TAU), d = Math.sqrt(K.r.n()); g.beginPath(); g.ellipse(x + Math.cos(a) * d * w, y + Math.sin(a) * d * h, K.r.r(10, 20), K.r.r(7, 13), 0, 0, TAU); g.fill(); } };
const GR = ['#33593a', '#426f45', '#578350', '#2c4d35'];
side('guerra', 131, (g, K) => { // Avenida Guerra Popular: big trees and a market on both pavements
  g.fillStyle = '#c9b79f'; g.fillRect(-14, -124, 40, 120); g.fillRect(140, -112, 40, 108); g.fillStyle = '#b59f8a'; g.fillRect(24, -90, 16, 80); g.fillRect(128, -84, 14, 76); for (const [x, y] of [[-6, -112], [-6, -84], [150, -98], [150, -70]]) K.pane(x, y, 16, 14); lane(g); g.strokeStyle = '#4e3b30'; for (const [x, h, w] of [[8, 84, 8], [158, 80, 8], [46, 58, 5], [122, 58, 5]]) { g.lineWidth = w; g.beginPath(); g.moveTo(x, -6); g.lineTo(x + 2, -h); g.stroke(); } leafy(g, K, 84, -96, 56, 26, GR); leafy(g, K, 8, -120, 46, 32, GR); leafy(g, K, 158, -118, 44, 32, GR);
  for (const [x, y, s, c] of [[-2, -8, 1, '#d8443c'], [30, -20, .7, '#f0b52e'], [150, -8, 1, '#2f86c9'], [126, -21, .68, '#3f8a4a'], [54, -29, .45, '#d8443c'], [108, -29, .45, '#f0b52e']]) { g.save(); g.translate(x + 8, y); g.scale(s, s); g.strokeStyle = '#6b5a4a'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -34); g.stroke(); g.fillStyle = c; g.beginPath(); g.moveTo(-22, -30); g.quadraticCurveTo(0, -50, 22, -30); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.moveTo(-8, -31); g.quadraticCurveTo(-3, -42, 0, -41); g.lineTo(3, -31); g.fill(); g.fillStyle = '#8b6236'; g.fillRect(-15, -12, 30, 4); g.fillRect(-13, -9, 2, 9); g.fillRect(11, -9, 2, 9); for (let i = 0; i < 5; i++) { g.fillStyle = ['#e2574a', '#ef8f3c', '#6fae4a', '#f2c23c'][i % 4]; g.beginPath(); g.arc(-11 + i * 5.5, -15, 3.4, 0, TAU); g.fill(); } g.restore(); }
});
side('macamo', 141, (g, K) => { // Rua José Macamo: pale apartment houses, parked cars
  for (const [x, h, w, c] of [[-14, 136, 38, '#e2cf95'], [24, 104, 20, '#d8c8ac'], [142, 126, 38, '#e6d9c0'], [122, 98, 20, '#dcc68e']]) { g.fillStyle = c; g.fillRect(x, -h, w, h - 4); K.grime(x, -h, w, 50, 4, .25); for (let y = -h + 10; y < -30; y += 24) K.pane(x + w * .25, y, w * .5, 11); } lane(g); leafy(g, K, 84, -52, 34, 15, GR); g.strokeStyle = '#4e3b30'; g.lineWidth = 4; g.beginPath(); g.moveTo(34, -14); g.lineTo(35, -46); g.moveTo(138, -12); g.lineTo(138, -44); g.stroke(); leafy(g, K, 34, -58, 18, 12, GR); leafy(g, K, 138, -56, 18, 12, GR); for (const [x, y, s, c] of [[34, -9, .9, '#8c9297'], [52, -20, .6, '#ab4a40'], [128, -10, .9, '#d9d4c3']]) { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = c; rr(g, -11, -15, 22, 13, 4); g.fill(); g.fillStyle = '#3b4751'; g.fillRect(-8, -13, 16, 5); g.fillStyle = '#b3222d'; g.fillRect(-10, -7, 4, 3); g.fillRect(6, -7, 4, 3); g.fillStyle = '#1f1b24'; g.fillRect(-9, -3, 5, 4); g.fillRect(4, -3, 5, 4); g.restore(); }
});
side('leonor', 151, (g, K) => { // the road beside the cinema: its long wall on one side, gardens on the other
  g.fillStyle = '#cfae72'; poly(g, [[-20, -200], [44, -96], [44, -28], [-20, -2]]); g.fill(); g.fillStyle = 'rgba(70,50,40,.2)'; for (let i = 0; i < 5; i++) { const x = -14 + i * 12; g.fillRect(x, lerp(-60, -46, i / 5), 5, 26 - i * 3); } g.fillStyle = '#d8c8ac'; g.fillRect(130, -92, 50, 88); K.pane(142, -80, 18, 14); lane(g); g.strokeStyle = '#4e3b30'; g.lineWidth = 5; g.beginPath(); g.moveTo(134, -12); g.lineTo(135, -58); g.moveTo(110, -28); g.lineTo(110, -52); g.stroke(); leafy(g, K, 140, -78, 32, 24, GR); leafy(g, K, 106, -60, 18, 13, GR); leafy(g, K, 78, -46, 20, 10, GR);
});

/* ---------- where everything stands ---------- */
// The three lights of the round trip, in the order the chapa meets them. "west" runs away from the light, to the left.
PF.LIGHTS = [
  { name: 'Ponto Final', street: 'Av. Guerra Popular', side: 'guerra', stop: true, west: ['cafe', 'esquina', 'flores', 'varandas'] },
  { name: 'Rua José Macamo', street: 'Rua José Macamo', side: 'macamo', west: ['marcal', 'jardim', 'vivenda2', 'vivenda1'] },
  { name: 'Cinema Charlot', street: 'Rua Dona Leonor', side: 'leonor', west: ['cinema', 'sapato', 'jardim', 'grelhas', 'oitao', 'rosa'] },
];
PF.lightAt = n => PF.LIGHTS[(n - 1) % PF.LIGHTS.length];
const EAST = ['rosa', 'oitao', 'grelhas', 'jardim', 'sapato', 'oitao', 'rosa'];   // east of Ponto Final, before the first light
PF.BG = 19.2;                                    // pixels a metre on the far side
const GAP = [13.2, 4.6];                         // where the side street meets the avenue, metres past the stop line
// Lays the buildings out from the lights the chapa has met so far: [{ S, n }], oldest first.
PF.layout = J => {
  const out = [], W = PF.BG, put = (name, x) => out.push({ name, x, w: B[name].w });
  J.forEach((j, i) => {
    const L = PF.lightAt(j.n), right = (j.S - GAP[0]) * W, stop = J[i + 1] ? (J[i + 1].S - GAP[1]) * W : right - 1500; put(L.side, right + 2);
    let x = right; const list = L.west.concat(['jardim', 'grelhas', 'oitao', 'sapato', 'jardim', 'rosa']); for (const b of list) { if (x - B[b].w < stop - 6) { if (b === 'jardim') break; continue; } x -= B[b].w; put(b, x); }
    while (x - 116 > stop - 6) { x -= 116; put('jardim', x); }
    if (!i && j.n === 1) { let q = (j.S - GAP[1]) * W; for (const b of EAST) { put(b, q); q += B[b].w; } } else if (!i) { let q = (j.S - GAP[1]) * W; for (const b of PF.lightAt(j.n + 2).west.slice().reverse()) { put(b, q); q += B[b].w; } }
  });
  return out;
};
PF.building = (g, name, x, y, night) => { const s = B[name].get(); PF.put(g, s, x, y); if (night > .05) { const r = new PF.Rng(name.length * 7 + 3); g.save(); g.globalAlpha = night; for (const [a, b, w, h] of wins[name]) if (r.n() < .42) { g.fillStyle = r.n() < .7 ? '#ffd77a' : '#ffe9b8'; g.fillRect(x + a, y + b, w, h); } g.restore(); } };
PF.warm = () => { for (const k in B) B[k].get(); PF.warmCars(); PF.warmTrees(); };
})();
