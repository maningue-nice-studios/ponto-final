// Ponto Final. Chapas, cars, txopelas and motorbikes: old, much used, much loved.
// Vehicles face left. Each has a side picture and an "edge" picture; stacking the edge picture from the far side
// to the near side gives the car its roof, windscreen and bonnet. Chapas also have a back, with a slogan on the window.
(() => {
const { TAU, lerp, clamp, shade } = PF, { spr, poly, rr, memo, hand, INK } = PF.kit;

// ---------------------------------------------------------------------------------------------------------------
// THE CHAPAS. One line each, so it is easy to add more. The first is always Zito's; the others drive in the traffic.
//   slogan  what is painted on the back window and above the windows     route, no  the stripe along the side
//   body    paint     band  stripe     odd  the panel that came from another van     load  what is tied to the roof
// ---------------------------------------------------------------------------------------------------------------
PF.CHAPAS = [
  { slogan: 'É COMO NOS FILMES', route: 'PONTO FINAL', no: '7', body: '#ece7d8', band: '#c42832', odd: '#a9c3c6', load: ['bag', 'basins', 'cage', 'can'] },
  { slogan: 'SOU PAI GRANDE AKI', route: 'XIPAMANINE', no: '14', body: '#dfe3dc', band: '#2b7f50', odd: '#e8d9a8', load: ['mattress', 'bag', 'chairs'] },
  { slogan: 'TÁ-ME A OLHAR ASSIM PORQUÊ?', route: 'MUSEU', no: '3', body: '#e9e1cb', band: '#c97a22', odd: '#c4c9cd', load: ['sack', 'sack', 'can', 'bag'] },
  { slogan: 'BOLEIA, SÓ AMANHÃ', route: 'BAIXA', no: '21', body: '#b7c4c5', band: '#2f659c', odd: '#ece7d8', load: ['chairs', 'basins', 'bag'] },
];
const vanNo = c => c.hero ? 0 : 1 + c.hue % (PF.CHAPAS.length - 1);

const WH = { chapa: [-97, 86], chapa2: [-97, 86], hatch: [-70, 66], sedan: [-80, 78], pickup: [-92, 86], txopela: [-58, 50] };
const arch = (g, x, r = 25) => { g.beginPath(); g.arc(x, -18, r, Math.PI, 0); g.lineTo(x + r, -8); g.lineTo(x - r, -8); g.closePath(); g.fill(); };

/* ---------- a hard life: rust, dents, filler and scratches ---------- */
const rust = (g, r, x, y, n = 7, s = 4) => { for (let i = 0; i < n; i++) { g.fillStyle = r.pick(['rgba(122,62,28,.75)', 'rgba(150,84,38,.6)', 'rgba(96,46,24,.6)']); g.beginPath(); g.ellipse(x + r.r(-1, 1) * s * 2.6, y + r.r(-.6, .8) * s, r.r(.5, 1.5) * s * .62, r.r(.4, 1) * s * .42, r.r(-.3, .3), 0, TAU); g.fill(); } };
const drip = (g, x, y, h) => { const q = g.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, 'rgba(130,72,34,.6)'); q.addColorStop(1, 'rgba(130,72,34,0)'); g.fillStyle = q; g.fillRect(x, y, 2.4, h); };
const dent = (g, x, y, w, h, a = 0) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = 'rgba(40,30,50,.17)'; g.beginPath(); g.ellipse(0, 0, w, h, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(0, 1, w, h, 0, .35, 2.7); g.stroke(); g.strokeStyle = 'rgba(40,30,50,.28)'; g.beginPath(); g.ellipse(0, 0, w, h, 0, 3.5, 5.9); g.stroke(); g.restore(); };
const scratch = (g, r, x, y, w) => { g.strokeStyle = 'rgba(70,60,70,.3)'; g.lineWidth = 1; g.beginPath(); for (let i = 0; i < 3; i++) { const q = y + i * 2.6; g.moveTo(x + r.r(0, 5), q); g.lineTo(x + w + r.r(-7, 4), q + r.r(-1.5, 1.5)); } g.stroke(); };
const filler = (g, p, col = 'rgba(196,142,126,.72)') => { poly(g, p); g.fillStyle = col; g.fill(); };
const dust = (g, w) => { const q = g.createLinearGradient(0, -48, 0, -16); q.addColorStop(0, 'rgba(150,98,60,0)'); q.addColorStop(1, 'rgba(150,98,60,.42)'); g.fillStyle = q; g.fillRect(-w, -48, w * 2, 40); };

/* ---------- the chapa: flat nose, upright windows, sliding door ---------- */
const vanBody = g => { g.beginPath(); g.moveTo(-139, -19); g.lineTo(-141, -46); g.quadraticCurveTo(-141, -60, -138, -68); g.lineTo(-134, -76); g.lineTo(-115, -119); g.quadraticCurveTo(-112, -127, -100, -128); g.lineTo(127, -128); g.quadraticCurveTo(138, -127, 139, -115); g.lineTo(141, -60); g.lineTo(141, -19); g.closePath(); };
const FRONT = [[-123, -73], [-107, -108], [-57, -108], [-57, -73]], REAR = [[22, 53], [57, 92], [96, 131]], TOP = -108, SILL = -73;
const vanShell = (n, open, blank) => memo('van' + n + open + !!blank, () => spr(300, 150, 150, 138, g => {
  const V = PF.CHAPAS[n], r = new PF.Rng(n * 31 + 9); vanBody(g); g.fillStyle = V.body; g.fill(); g.save(); g.clip();
  // the front door and a corner came from other vans
  poly(g, [[-125, -70], [-108, -111], [-54, -111], [-54, -20], [-125, -20]]); g.fillStyle = V.odd; g.globalAlpha = .85; g.fill(); g.globalAlpha = 1;
  g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(-150, -127, 300, 3); g.fillStyle = 'rgba(60,45,60,.13)'; g.fillRect(-150, -112.5, 300, 1.8); g.fillStyle = 'rgba(60,50,70,.1)'; g.fillRect(-150, -40, 300, 40);
  // the stripe, faded and patched
  g.fillStyle = V.band; g.fillRect(-150, -63, 300, 24); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(-150, -66, 300, 1.7); g.fillRect(-150, -37.6, 300, 1.7);
  for (let i = 0; i < 9; i++) { g.fillStyle = `rgba(255,248,230,${r.r(.07, .2)})`; g.fillRect(r.r(-140, 120), -63, r.r(8, 38), 24); } g.fillStyle = V.odd; g.globalAlpha = .55; g.fillRect(-124, -63, 7, 24); g.globalAlpha = 1;
  dust(g, 150); filler(g, [[104, -39], [140, -37], [140, -21], [111, -22]]); filler(g, [[-140, -44], [-129, -47], [-126, -28], [-140, -25]], 'rgba(150,146,150,.6)');
  dent(g, 124, -52, 11, 7, .2); dent(g, -132, -53, 6, 9); dent(g, 38, -31, 13, 4.5, -.05); scratch(g, r, 24, -45, 34); scratch(g, r, -112, -33, 24);
  rust(g, r, 62, -25, 9); rust(g, r, 128, -24, 9); rust(g, r, -70, -24, 8); rust(g, r, -124, -29, 5, 3); rust(g, r, 20, -26, 6, 3); drip(g, 54, SILL + 2, 13); drip(g, 94, SILL + 2, 17); drip(g, -60, SILL + 2, 11); drip(g, 132, -112, 16); g.fillStyle = '#35313a'; g.fillRect(-150, -23, 300, 8); g.restore();
  g.fillStyle = '#1f1b24'; for (const x of WH.chapa) arch(g, x); g.strokeStyle = 'rgba(60,40,50,.4)'; g.lineWidth = 1.6; for (const x of WH.chapa) { g.beginPath(); g.arc(x, -18, 26, Math.PI, 0); g.stroke(); }
  // lights, one of them taped, and the bumpers
  g.fillStyle = '#efe6c4'; rr(g, -142, -60, 9, 13, 2.5); g.fill(); g.strokeStyle = '#5b5660'; g.lineWidth = 1.6; g.stroke(); g.fillStyle = '#f0932b'; rr(g, -141, -45, 7, 5, 1.5); g.fill();
  g.fillStyle = '#b3222d'; rr(g, 134, -65, 7, 20, 1.5); g.fill(); g.fillStyle = '#f0932b'; g.fillRect(134, -71, 7, 6); g.fillStyle = '#e4573d'; g.fillRect(133, -57, 8, 4); g.fillStyle = '#4d4851'; rr(g, -146, -31, 22, 10, 4); g.fill(); rr(g, 122, -30, 23, 9, 3); g.fill(); g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(-144, -30, 18, 2);
  // joins, hinges, handles, the rail the door slides on
  g.strokeStyle = 'rgba(45,35,55,.5)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-50, -120); g.lineTo(-50, -24); g.moveTo(-124, -70); g.lineTo(-122, -44); g.moveTo(19, -120); g.lineTo(19, -24); g.moveTo(-54, -110); g.lineTo(-54, -24); g.stroke(); g.lineWidth = 2.4; g.strokeStyle = 'rgba(45,35,55,.45)'; g.beginPath(); g.moveTo(22, -68.6); g.lineTo(130, -68.6); g.stroke(); g.fillStyle = '#4a454e'; rr(g, -68, -69, 10, 3.2, 1.4); g.fill();
  if (!blank) {
    // the slogan, painted above the windows by somebody's cousin
    hand(g, V.slogan, open ? 77 : 40, -118.6, open ? 11.5 : 12.4, open ? 108 : 176, n % 2 ? '#1f3f74' : '#a81f2b', null, n + 2);
    if (n) hand(g, V.route, 76, -50.6, 18, 104, '#fff8ea', null, n); else hand(g, 'FINAL', 108, -50.6, 18, 46, '#fff8ea', null, 1);
    // stickers: a star, a heart, a ball
    g.fillStyle = '#f2c230'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - 1.57, q = i % 2 ? 2.6 : 6; g.lineTo(-68 + Math.cos(a) * q, -32 + Math.sin(a) * q); } g.fill(); g.fillStyle = '#d63a4a'; g.beginPath(); g.moveTo(-80, -27); g.bezierCurveTo(-90, -34, -84, -40, -80, -35); g.bezierCurveTo(-76, -40, -70, -34, -80, -27); g.fill();
  }
  g.beginPath(); g.arc(-88, -51, 11, 0, TAU); g.fillStyle = '#fbf6e8'; g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke(); if (!blank) hand(g, V.no, -88, -50.6, 14, 17, INK, null, n);
  // holes for the glass and the open door
  const front = () => poly(g, FRONT), rear = ([a, b]) => rr(g, a, TOP, b - a, SILL - TOP, 2.5);
  g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; front(); g.fill(); for (const p of REAR) { rear(p); g.fill(); } if (open) { rr(g, -46, -111, 62, 88, 2); g.fill(); } else { rr(g, -43, TOP, 56, SILL - TOP, 2.5); g.fill(); }
  g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(190,220,225,.18)'; front(); g.fill(); for (const p of REAR) { rear(p); g.fill(); } if (!open) { rr(g, -43, TOP, 56, SILL - TOP, 2.5); g.fill(); }
  g.fillStyle = 'rgba(255,255,255,.2)'; for (const x of [30, 66, 105, -92]) { poly(g, [[x, SILL - 1], [x + 12, TOP + 1], [x + 20, TOP + 1], [x + 8, SILL - 1]]); g.fill(); }
  // black rubber, sliding panes, a cracked corner with tape
  g.strokeStyle = '#2f2933'; g.lineWidth = 3; front(); g.stroke(); g.beginPath(); g.moveTo(-101, -108); g.lineTo(-101, -73); g.stroke(); for (const p of REAR) { rear(p); g.stroke(); } g.lineWidth = 1.5; for (const [a, b] of REAR) { g.beginPath(); g.moveTo((a + b) / 2, TOP); g.lineTo((a + b) / 2, SILL); g.stroke(); }
  if (!open) { g.lineWidth = 3; rr(g, -43, TOP, 56, SILL - TOP, 2.5); g.stroke(); } g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1; g.beginPath(); g.moveTo(131, -101); g.lineTo(119, -94); g.lineTo(111, -97); g.moveTo(119, -94); g.lineTo(117, -84); g.stroke(); g.fillStyle = 'rgba(214,190,140,.9)'; g.save(); g.translate(125, -98); g.rotate(-.5); g.fillRect(-8, -2, 16, 4); g.restore();
  if (open) { g.strokeStyle = '#2f2933'; g.lineWidth = 2.4; rr(g, -46, -111, 62, 88, 2); g.stroke(); g.fillStyle = '#4a4550'; g.fillRect(-46, -26, 62, 7); g.fillStyle = '#c99a2a'; g.fillRect(-46, -26, 62, 2.2); }
  // the mirror
  g.strokeStyle = '#2f2933'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(-122, -78); g.lineTo(-131, -86); g.stroke(); g.fillStyle = '#2f2933'; rr(g, -137, -98, 9, 16, 3); g.fill();
}));
const vanDoor = n => memo('door' + n, () => spr(80, 115, 40, 122, g => {
  const V = PF.CHAPAS[n], r = new PF.Rng(n + 40); rr(g, -33, -114, 66, 91, 3); g.fillStyle = shade(PF.CHAPAS[n].body, -.05); g.fill(); g.save(); g.clip(); g.fillStyle = V.band; g.fillRect(-33, -63, 66, 24); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(-33, -66, 66, 1.7); g.fillRect(-33, -37.6, 66, 1.7); for (let i = 0; i < 4; i++) { g.fillStyle = `rgba(255,248,230,${r.r(.08, .2)})`; g.fillRect(r.r(-33, 20), -63, r.r(6, 20), 24); }
  dust(g, 40); dent(g, 16, -31, 9, 4); rust(g, r, -20, -26, 6, 3); rust(g, r, 24, -27, 5, 3); drip(g, -22, -72, 10); g.restore(); hand(g, 'PONTO', 0, -50.6, 18, 56, '#fff8ea', null, 3);
  g.fillStyle = '#4d5a66'; rr(g, -28, TOP, 56, SILL - TOP, 2.5); g.fill(); g.fillStyle = 'rgba(255,255,255,.22)'; poly(g, [[-12, SILL], [2, TOP], [12, TOP], [-2, SILL]]); g.fill(); g.strokeStyle = '#2f2933'; g.lineWidth = 3; rr(g, -28, TOP, 56, SILL - TOP, 2.5); g.stroke(); g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, TOP); g.lineTo(0, SILL); g.stroke(); g.strokeStyle = 'rgba(40,34,46,.65)'; g.lineWidth = 1.7; rr(g, -33, -114, 66, 91, 3); g.stroke(); g.fillStyle = '#444'; rr(g, -29, -69, 11, 3.6, 1.5); g.fill();
}));
const vanEdge = n => memo('edge' + n, () => spr(300, 150, 150, 138, g => { const V = PF.CHAPAS[n]; vanBody(g); g.save(); g.clip(); g.fillStyle = shade(V.body, -.34); g.fillRect(-150, -140, 300, 140); g.fillStyle = shade(V.body, -.03); g.fillRect(-104, -140, 300, 15); g.fillStyle = 'rgba(130,80,45,.35)'; g.fillRect(20, -140, 26, 15); g.fillRect(-60, -140, 14, 15);
  g.fillStyle = '#33475a'; poly(g, [[-138, -73], [-112, -124], [-101, -124], [-122, -73]]); g.fill(); g.fillStyle = V.band; g.fillRect(-150, -63, 14, 24); g.fillStyle = '#2b2730'; g.fillRect(-150, -31, 300, 20); g.restore(); }));
// The back: 104 wide, seen square on. Its window is where the slogan belongs.
const vanBack = n => memo('back' + n, () => spr(116, 150, 6, 138, g => {
  const V = PF.CHAPAS[n], r = new PF.Rng(n + 70); g.beginPath(); g.moveTo(0, -19); g.lineTo(0, -114); g.quadraticCurveTo(1, -127, 12, -128); g.lineTo(92, -128); g.quadraticCurveTo(103, -127, 104, -114); g.lineTo(104, -19); g.closePath(); g.fillStyle = shade(V.body, -.1); g.fill(); g.save(); g.clip();
  g.fillStyle = V.band; g.fillRect(0, -58, 104, 20); dust2(g); dent(g, 78, -42, 13, 8); rust(g, r, 14, -26, 8); rust(g, r, 90, -27, 8); drip(g, 20, -70, 14); g.restore();
  rr(g, 7, -115, 90, 50, 5); g.fillStyle = '#2b3946'; g.fill(); g.strokeStyle = '#2f2933'; g.lineWidth = 3; g.stroke(); const L = lines(V.slogan), s = [30, 22, 16.5][L.length - 1]; L.forEach((t, i) => hand(g, t, 52, -90 + (i - (L.length - 1) / 2) * s * .93, s, 82, i % 2 ? '#fff6df' : '#ffd23f', '#8f1720', n + i));
  g.fillStyle = '#b3222d'; rr(g, 3, -58, 11, 22, 2); g.fill(); rr(g, 90, -58, 11, 22, 2); g.fill(); g.fillStyle = '#f0932b'; g.fillRect(3, -65, 11, 7); g.fillRect(90, -65, 11, 7); g.fillStyle = '#f7f2dd'; rr(g, 33, -46, 38, 12, 2); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.2; g.stroke(); g.fillStyle = INK; g.font = '800 8px Nunito'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(['PFL 007', 'XPM 014', 'MUS 003', 'BXA 021'][n % 4] + ' MC', 52, -39.6, 34); g.fillStyle = '#4d4851'; rr(g, -4, -31, 112, 10, 3); g.fill(); g.fillStyle = '#3a353e'; rr(g, 45, -62, 14, 4, 2); g.fill();
}));
const dust2 = g => { const q = g.createLinearGradient(0, -52, 0, -18); q.addColorStop(0, 'rgba(150,98,60,0)'); q.addColorStop(1, 'rgba(150,98,60,.5)'); g.fillStyle = q; g.fillRect(0, -52, 104, 40); };
const lines = s => { const w = s.split(' '), n = s.length < 11 ? 1 : s.length < 20 ? 3 : 3, aim = s.length / n, o = ['']; for (const x of w) { const c = o[o.length - 1]; if (c && (c + ' ' + x).length > aim * 1.35 && o.length < n) o.push(x); else o[o.length - 1] = c ? c + ' ' + x : x; } return o; };

// What is tied to the roof.
const ITEM = {
  bag: (g, r) => { g.fillStyle = '#efe9de'; rr(g, 0, -26, 40, 26, 5); g.fill(); g.save(); g.clip(); g.globalAlpha = .75; g.fillStyle = r.pick(['#c8323c', '#2d61a8']); for (let i = 0; i < 6; i++) g.fillRect(i * 8, -30, 3.6, 34); g.fillStyle = '#2d61a8'; for (let i = 0; i < 4; i++) g.fillRect(-2, -24 + i * 8, 46, 3); g.restore(); g.strokeStyle = '#3a3440'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(9, -26); g.quadraticCurveTo(20, -36, 31, -26); g.stroke(); return 44; },
  basins: g => { ['#d8443c', '#2f86c9', '#f0b52e'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.moveTo(-1 + i * 1.5, -6 - i * 7); g.lineTo(36 - i * 1.5, -6 - i * 7); g.lineTo(30, i * -7); g.lineTo(5, i * -7); g.fill(); }); return 39; },
  cage: g => { g.fillStyle = '#8b6236'; g.fillRect(0, -24, 38, 24); g.fillStyle = '#2c222a'; g.fillRect(3, -21, 32, 17); g.fillStyle = '#f5efe2'; g.beginPath(); g.ellipse(14, -10, 8, 6, 0, 0, TAU); g.ellipse(7, -16, 3.6, 4, 0, 0, TAU); g.fill(); g.fillStyle = '#d8322a'; g.fillRect(5, -22, 4, 3); g.fillStyle = '#c67a35'; g.beginPath(); g.ellipse(26, -9, 7, 6, 0, 0, TAU); g.fill(); g.strokeStyle = '#8b6236'; g.lineWidth = 1.7; g.beginPath(); for (let i = 1; i < 7; i++) { g.moveTo(i * 5.4, -22); g.lineTo(i * 5.4, -3); } g.stroke(); return 42; },
  can: g => { g.fillStyle = '#e8b721'; rr(g, 0, -22, 18, 22, 3); g.fill(); g.fillStyle = 'rgba(80,50,10,.25)'; g.fillRect(3, -14, 12, 9); g.fillStyle = '#2a2430'; g.fillRect(12, -26, 5, 5); return 22; },
  mattress: g => { g.fillStyle = '#d9a7a0'; rr(g, 0, -15, 78, 15, 6); g.fill(); g.fillStyle = '#f0e6da'; for (let i = 0; i < 9; i++) g.fillRect(6 + i * 8, -14, 3, 13); g.strokeStyle = '#6b4a2e'; g.lineWidth = 2; g.beginPath(); g.moveTo(22, -16); g.lineTo(22, 0); g.moveTo(56, -16); g.lineTo(56, 0); g.stroke(); return 82; },
  chairs: g => { g.strokeStyle = '#eef0ec'; g.lineWidth = 3; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(3 + i * 4, -30 + i * 3); g.lineTo(7 + i * 4, -8); g.lineTo(30 + i * 3, -8); g.lineTo(34 + i * 3, -28 + i * 3); g.stroke(); } g.fillStyle = '#e3e6e1'; rr(g, 4, -9, 36, 8, 3); g.fill(); return 44; },
  sack: g => { g.fillStyle = '#d9cba4'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-4, -20, 8, -22); g.lineTo(28, -22); g.quadraticCurveTo(40, -18, 35, 0); g.fill(); g.fillStyle = '#2d2830'; g.beginPath(); g.ellipse(18, -23, 11, 5, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(90,60,30,.4)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(6, -12); g.lineTo(30, -12); g.stroke(); return 39; },
};
const vanLoad = n => memo('load' + n, () => spr(240, 60, 90, 50, g => { const r = new PF.Rng(n + 5); g.strokeStyle = '#4b4650'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(-58, -7); g.lineTo(130, -7); for (const x of [-52, -8, 36, 80, 124]) { g.moveTo(x, -7); g.lineTo(x, 4); } g.stroke(); g.save(); g.translate(-50, -1); for (const k of PF.CHAPAS[n].load) { const w = ITEM[k](g, r); g.translate(w, 0); } g.restore(); g.strokeStyle = 'rgba(200,160,60,.9)'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(-54, -3); g.quadraticCurveTo(-26, -34, 4, -20); g.quadraticCurveTo(50, -34, 118, -3); g.stroke(); g.strokeStyle = '#6a646e'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(-58, -3); g.lineTo(130, -3); g.stroke(); }));

/* ---------- cars, all of them older than the driver ---------- */
const COL = ['#ab4a40', '#5d839c', '#d9d4c3', '#6b8f77', '#95989d', '#c9a452', '#585d6c', '#a2664c', '#c8ccc9', '#7ba0ad', '#e2dccb', '#86586a'];
const shapes = {
  hatch: g => { g.beginPath(); g.moveTo(-110, -16); g.lineTo(-111, -46); g.lineTo(-107, -53); g.lineTo(-62, -57); g.lineTo(-38, -86); g.quadraticCurveTo(-35, -89, -26, -89); g.lineTo(84, -89); g.quadraticCurveTo(92, -89, 96, -82); g.lineTo(108, -54); g.lineTo(111, -48); g.lineTo(111, -16); g.closePath(); },
  sedan: g => { g.beginPath(); g.moveTo(-131, -16); g.lineTo(-132, -45); g.lineTo(-127, -53); g.lineTo(-72, -57); g.lineTo(-45, -85); g.quadraticCurveTo(-42, -88, -32, -88); g.lineTo(42, -88); g.quadraticCurveTo(51, -88, 56, -83); g.lineTo(76, -59); g.lineTo(126, -57); g.lineTo(132, -49); g.lineTo(131, -16); g.closePath(); },
  pickup: g => { g.beginPath(); g.moveTo(-146, -20); g.lineTo(-147, -52); g.lineTo(-142, -61); g.lineTo(-90, -65); g.lineTo(-68, -99); g.quadraticCurveTo(-65, -103, -56, -103); g.lineTo(6, -103); g.quadraticCurveTo(17, -103, 19, -94); g.lineTo(23, -62); g.lineTo(147, -62); g.lineTo(147, -20); g.closePath(); },
  txopela: g => { g.beginPath(); g.moveTo(-76, -20); g.quadraticCurveTo(-82, -50, -62, -58); g.lineTo(-44, -100); g.quadraticCurveTo(-40, -106, -30, -106); g.lineTo(58, -106); g.quadraticCurveTo(74, -104, 77, -84); g.lineTo(80, -20); g.closePath(); },
};
const glass = { hatch: [[[-54, -58], [-32, -83], [4, -83], [4, -58]], [[11, -58], [11, -83], [48, -83], [48, -58]], [[54, -58], [54, -83], [83, -83], [95, -58]]], sedan: [[[-64, -58], [-39, -82], [-1, -82], [-1, -58]], [[6, -58], [6, -82], [41, -82], [48, -78], [63, -58]]], pickup: [[[-82, -66], [-62, -96], [-18, -96], [-18, -66]], [[-11, -66], [-11, -96], [8, -96], [12, -66]]], txopela: [[[-54, -60], [-40, -98], [-22, -98], [-22, -60]]] };
const DOOR = { hatch: [[-56, 6], [8, 52]], sedan: [[-66, 2], [4, 62]], pickup: [[-84, -14], [-14, 18]] };
const taxi = (kind, i) => kind === 'sedan' && i % 4 === 1;
const paint = (kind, i) => kind === 'txopela' ? ['#e6b71f', '#d8ab22', '#efc232'][i % 3] : taxi(kind, i) ? '#e7bf2c' : COL[(i * 5 + (kind === 'hatch' ? 3 : 0)) % 12];
const carSide = (kind, hue, blank) => { const i = hue % 12; return memo(kind + i + !!blank, () => spr(310, 140, 155, 130, g => {
  const r = new PF.Rng(i * 17 + kind.length * 101), col = paint(kind, i), top = kind === 'pickup' ? -66 : -58; shapes[kind](g); g.fillStyle = col; g.fill(); g.save(); g.clip();
  if (taxi(kind, i)) { g.fillStyle = '#2f8a53'; g.fillRect(-160, -40, 320, 30); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(-160, -41.5, 320, 1.5); }
  const D = DOOR[kind]; if (D && i % 3 !== 1) { const [a, b] = D[i % 2]; poly(g, [[a, top], [b, top], [b, -20], [a + 5, -20]]); g.fillStyle = COL[(i * 7 + 2) % 12]; g.globalAlpha = .9; g.fill(); g.globalAlpha = 1; }   // a door from another car
  if (i % 4 === 2) filler(g, [[76, -56], [128, -56], [126, -34], [84, -30]]); if (i % 4 === 0) filler(g, [[-128, -50], [-98, -54], [-94, -34], [-126, -30]], 'rgba(120,118,126,.75)');
  g.fillStyle = 'rgba(30,20,40,.13)'; g.fillRect(-160, -36, 320, 40); g.fillStyle = 'rgba(255,255,255,.26)'; g.fillRect(-160, top + 4, 320, 2.4); dust(g, 160);
  dent(g, r.r(-110, -92), -41, 10, 6); if (i % 2) dent(g, r.r(84, 104), -42, 11, 7, .2); scratch(g, r, r.r(-40, 20), -40, 36); for (const x of WH[kind]) { rust(g, r, x - 27, -24, 5, 3); rust(g, r, x + 27, -24, 5, 3); } rust(g, r, 0, -21, 7, 3); g.fillStyle = '#35313a'; g.fillRect(-160, -20, 320, 10); g.restore();
  g.fillStyle = '#1f1b24'; for (const x of WH[kind]) arch(g, x, kind === 'txopela' ? 22 : 24);
  for (const p of glass[kind]) { poly(g, p); g.fillStyle = '#42535f'; g.fill(); g.save(); g.clip(); g.fillStyle = 'rgba(255,255,255,.15)'; const x = p[0][0] + 16; poly(g, [[x, -50], [x + 22, -110], [x + 34, -110], [x + 12, -50]]); g.fill(); g.restore(); g.strokeStyle = 'rgba(35,28,40,.75)'; g.lineWidth = 2; poly(g, p); g.stroke(); }
  const bx = { hatch: 111, sedan: 132, pickup: 147, txopela: 78 }[kind], hy = kind === 'pickup' ? -55 : -48; g.fillStyle = '#efe6c4'; rr(g, -bx, hy, 9, 10, 2); g.fill(); g.fillStyle = '#b3222d'; rr(g, bx - 7, hy - 4, 7, 13, 1.5); g.fill(); if (kind !== 'txopela') { g.fillStyle = '#5a5560'; rr(g, -bx - 5, -33, 24, 9, 3); g.fill(); rr(g, bx - 19, -33, 24, 9, 3); g.fill(); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(-bx - 3, -32, 20, 2); g.fillRect(bx - 17, -32, 20, 2); }
  g.strokeStyle = 'rgba(30,20,40,.42)'; g.lineWidth = 1.5; g.beginPath(); if (D) for (const [a, b] of D) { g.moveTo(a + 2, top); g.lineTo(a + 6, -24); g.moveTo(b, top); g.lineTo(b, -24); } g.stroke(); if (D) { g.fillStyle = 'rgba(30,20,40,.55)'; for (const [, b] of D) { rr(g, b - 14, top + 9, 9, 3, 1); g.fill(); } }
  if (taxi(kind, i)) { g.fillStyle = '#fbf6e8'; rr(g, -14, -100, 32, 13, 3); g.fill(); if (!blank) { hand(g, 'TÁXI', 32, -30, 13, 40, '#fff6df', null, i); hand(g, 'TÁXI', 2, -93, 10, 26, '#2a2430', null, i); } }
  else if (kind !== 'pickup' && kind !== 'txopela' && i % 4 === 3) { g.strokeStyle = '#4b4650'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(-26, -93); g.lineTo(54, -93); g.stroke(); g.save(); g.translate(-22, -94); g.scale(.9, .9); g.translate(ITEM.bag(g, r), 0); ITEM.can(g, r); g.restore(); }
  if (kind === 'pickup') { const what = i % 3; for (let q = 0; q < 7; q++) { if (what === 0) { g.fillStyle = ['#5c8a3a', '#7da74a', '#d99a2e', '#4c7a34'][(q + i) % 4]; g.beginPath(); g.ellipse(42 + q * 15, -68 - (q % 3) * 6, 12, 9, 0, 0, TAU); g.fill(); } else if (what === 1) { g.fillStyle = q % 2 ? '#d9cba4' : '#c9b78d'; rr(g, 28 + q * 16, -78 - (q % 2) * 5, 21, 20, 6); g.fill(); } } if (what === 2) { g.save(); g.translate(30, -61); g.translate(ITEM.chairs(g, r), 0); g.translate(ITEM.basins(g, r), 0); ITEM.bag(g, r); g.restore(); } g.fillStyle = col; g.fillRect(26, -63, 120, 8); g.fillStyle = 'rgba(30,20,40,.25)'; g.fillRect(26, -55, 120, 1.6); }
  if (kind === 'txopela') { g.fillStyle = '#29242e'; rr(g, -14, -98, 78, 50, 6); g.fill(); g.save(); g.translate(22, -70); g.scale(.86, .86); PF.head(g, PF.look(i + 3), 'calm', 0); g.restore(); g.fillStyle = '#2f8a53'; g.fillRect(-14, -50, 78, 6); }
})); };
const carEdge = (kind, hue) => { const i = hue % 12; return memo('e' + kind + i, () => spr(310, 140, 155, 130, g => {
  const col = kind === 'txopela' ? '#2b2630' : paint(kind, i); shapes[kind](g); g.save(); g.clip(); g.fillStyle = shade(col, -.27); g.fillRect(-160, -130, 320, 130); g.fillStyle = shade(col, .03); g.fillRect(-160, -130, 320, { hatch: 50, sedan: 52, pickup: 36, txopela: 36 }[kind]); g.fillRect(-160, -58, kind === 'pickup' ? 74 : 96, 6); if (kind === 'sedan') g.fillRect(76, -60, 60, 6);
  const f = glass[kind][0]; g.fillStyle = '#33475a'; poly(g, [[f[0][0] - 14, f[0][1]], [f[1][0] - 10, f[1][1] - 4], [f[1][0] + 10, f[1][1] - 4], [f[0][0] + 12, f[0][1]]]); g.fill(); g.fillStyle = '#2b2730'; g.fillRect(-160, -20, 320, 12); if (kind === 'pickup') { g.fillStyle = ['#66803f', '#b9a77d', '#4a4550'][i % 3]; g.fillRect(26, -70, 130, 12); } g.restore();
})); };
const wheel = k => memo('wheel' + k, () => spr(44, 44, 22, 22, g => {   // steel, hub cap, or rust and no cap at all
  g.fillStyle = '#1d1a20'; g.beginPath(); g.arc(0, 0, 19.5, 0, TAU); g.fill(); g.strokeStyle = 'rgba(150,110,80,.35)'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 17, 0, TAU); g.stroke(); g.fillStyle = ['#a19d98', '#c9c7c2', '#8a5d41'][k]; g.beginPath(); g.arc(0, 0, 11.5, 0, TAU); g.fill();
  if (k === 1) { g.fillStyle = '#8f8d8c'; for (let i = 0; i < 8; i++) { const a = i * TAU / 8; poly(g, [[4 * Math.cos(a), 4 * Math.sin(a)], [10 * Math.cos(a - .12), 10 * Math.sin(a - .12)], [10 * Math.cos(a + .12), 10 * Math.sin(a + .12)]]); g.fill(); } } else { g.fillStyle = '#4d484e'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(7 * Math.cos(i * TAU / 5), 7 * Math.sin(i * TAU / 5), 2.3, 0, TAU); g.fill(); } } g.fillStyle = k === 2 ? '#5d3d2c' : '#dedbd4'; g.beginPath(); g.arc(0, 0, 3.4, 0, TAU); g.fill();
}));

// Draws one vehicle. V gives the screen place of a point: V.sx(x,z), V.sy(z), V.s(z). o.yaw turns its back towards us.
PF.slices = 18;   // fewer on a slow computer
PF.vehicle = (g, c, V, o) => {
  const van = c.kind === 'chapa' || c.kind === 'chapa2', L = van ? vanNo(c) : 0, edge = van ? vanEdge(L) : carEdge(c.kind, c.hue), n = PF.slices, half = c.wid / 2, yaw = o.yaw || 0, cs = Math.cos(yaw), sn = Math.sin(yaw), up = sn * .42;
  const jig = c.v < .3 ? Math.sin(o.t * 38 + c.id) * .45 : Math.sin(o.t * 21 + c.id * 2) * Math.min(1, c.v * .12), pitch = clamp((c.acc || 0) * -.0035, -.016, .02);
  const near = c.z + half, X = V.sx(c.x, near), Y = V.sy(near), S = V.s(near), turn = c.wid * 60 * S * sn;
  g.save(); g.globalAlpha = .27; g.fillStyle = '#1a1430'; const L2 = c.len * 30 * S; g.beginPath(); g.ellipse(V.sx(c.x, c.z) + 14 * S, V.sy(c.z) + 11 * S, L2 * 1.06, 34 * S, 0, 0, TAU); g.fill(); g.restore();
  for (let i = 0; i < n; i++) { const f = i / n, z = c.z - half + c.wid * f, k = V.s(z); g.save(); g.translate(V.sx(c.x, z) + turn * (1 - f), V.sy(z) + jig); if (yaw) g.transform(cs, up, 0, 1, 0, 0); g.rotate(pitch); PF.put(g, edge, 0, 0, k); g.restore(); }
  if (van) {
    const zf = c.z - half, kf = V.s(zf), nx = X + 140 * S * cs, ny = Y + 140 * S * up, fx = V.sx(c.x, zf) + turn + 140 * kf * cs, fy = V.sy(zf) + 140 * kf * up; if (fx - nx > 4) { g.save(); g.transform((fx - nx) / 104, (fy - ny) / 104, 0, S, nx, ny + jig); PF.put(g, vanBack(L), 0, 0); g.restore(); }
    const zm = c.z + half * .1, km = V.s(zm); g.save(); g.translate(V.sx(c.x, zm) + turn * .45, V.sy(zm) + jig); if (yaw) g.transform(cs, up, 0, 1, 0, 0); g.rotate(pitch); PF.put(g, vanLoad(L), 0, -127 * km, km); g.restore();
  }
  g.save(); g.translate(X, Y + jig); if (yaw) g.transform(cs, up, 0, 1, 0, 0); g.scale(S, S); g.rotate(pitch);
  if (van) {
    g.fillStyle = '#2c2631'; poly(g, [[-126, -71], [-106, -111], [134, -111], [134, -24], [-50, -24], [-50, -62]]); g.fill();
    if (o.inside) o.inside(g);
    PF.put(g, vanShell(L, !!c.hero), 0, 0);
    if (c.hero) PF.put(g, vanDoor(L), lerp(-15, 54, o.door), 0);
  } else PF.put(g, carSide(c.kind, c.hue), 0, 0);
  if (c.gone || c.acc < -.8 || c.v < .1 && o.red) { g.fillStyle = 'rgba(255,60,50,.8)'; const bx = c.len * 30; g.beginPath(); g.arc(bx - 4, van ? -54 : -46, 6.5, 0, TAU); g.fill(); }
  WH[c.kind].forEach((w, i) => { g.save(); g.translate(w, -18); g.rotate(-c.x * 3.1); PF.put(g, wheel(((c.hero ? 1 : c.id | 0) + i) % 3), 0, 0); g.restore(); });
  g.restore();
};
// Just the side view, small: for the far lanes and the arrow at the edge of the screen.
PF.vehicleSide = (g, kind, hue, x, hero) => { const van = kind === 'chapa' || kind === 'chapa2', L = vanNo({ hero, hue }); if (van) { g.fillStyle = '#4a5663'; g.fillRect(-120, -110, 254, 60); PF.put(g, vanLoad(L), 0, -127); PF.put(g, vanShell(L, false, !hero), 0, 0); } else PF.put(g, carSide(kind, hue, true), 0, 0); WH[kind].forEach((w, i) => { g.save(); g.translate(w, -18); g.rotate(x * 3); PF.put(g, wheel((hue + i) % 3), 0, 0); g.restore(); }); };
PF.vanBack = (g, n, x, y, k) => PF.put(g, vanBack(n), x, y, k);
PF.beam = (g, c, V, night) => {
  const near = c.z + c.wid / 2, X = V.sx(c.x, near), Y = V.sy(near), S = V.s(near);
  g.save(); g.globalCompositeOperation = 'lighter'; const fx = X - c.len * 30 * S, fy = Y - 46 * S, gr = g.createLinearGradient(fx, 0, fx - 230 * S, 0); gr.addColorStop(0, `rgba(255,232,170,${.26 * night})`); gr.addColorStop(1, 'rgba(255,220,150,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(fx, fy - 3); g.lineTo(fx - 230 * S, fy - 6 * S); g.lineTo(fx - 230 * S, fy + 60 * S); g.lineTo(fx, fy + 5); g.fill(); g.restore();
};
PF.moto = (g, m, V, t, night) => {
  const S = V.s(m.z), L = PF.look(m.look); g.save(); g.translate(V.sx(m.x, m.z), V.sy(m.z)); g.save(); g.globalAlpha = .27; g.fillStyle = '#1a1430'; g.beginPath(); g.ellipse(6, 2, 56 * S, 9 * S, 0, 0, TAU); g.fill(); g.restore();
  g.scale(-S, S); g.rotate(Math.sin(t * 30) * .08 * (m.wob > 0 ? 1 : .06)); g.lineCap = 'round';
  g.save(); g.translate(-8, -26); g.scale(.93, .93); PF.person(g, { ...L, skirt: false, load: null, kid: false, size: 1, cap: null, hair: 'bald', scarf: false, braids: false }, { mode: 'sit', t, ex: m.wob > 0 ? 'gasp' : 'calm' }); g.restore();
  // helmet
  g.save(); g.translate(-5, -106); g.fillStyle = COL[m.look % 8]; g.beginPath(); g.arc(0, 0, 17, Math.PI * .98, TAU * 1.02); g.lineTo(-15, 8); g.quadraticCurveTo(-18, 4, -17, 0); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(-4, -10, 6, 3, -.4, 0, TAU); g.fill(); g.restore();
  for (const x of [-36, 38]) { g.strokeStyle = '#1d1a20'; g.lineWidth = 6.5; g.beginPath(); g.arc(x, -17, 14, 0, TAU); g.stroke(); g.strokeStyle = '#8f8c92'; g.lineWidth = 1.2; for (let i = 0; i < 3; i++) { const a = i * TAU / 6 + m.x * 3; g.beginPath(); g.moveTo(x - 11 * Math.cos(a), -17 - 11 * Math.sin(a)); g.lineTo(x + 11 * Math.cos(a), -17 + 11 * Math.sin(a)); g.stroke(); } }
  g.fillStyle = COL[(m.look + 3) % 8]; g.beginPath(); g.moveTo(-42, -44); g.quadraticCurveTo(-10, -40, 2, -46); g.quadraticCurveTo(14, -58, 25, -50); g.lineTo(18, -34); g.lineTo(-12, -28); g.closePath(); g.fill(); g.fillStyle = '#26222c'; rr(g, -36, -49, 36, 7, 3); g.fill(); g.fillStyle = '#6d6a72'; rr(g, -8, -31, 22, 16, 4); g.fill();
  g.strokeStyle = '#6d6a72'; g.lineWidth = 4; g.beginPath(); g.moveTo(24, -52); g.lineTo(38, -17); g.moveTo(-12, -28); g.lineTo(-36, -17); g.moveTo(22, -54); g.lineTo(16, -66); g.stroke(); g.fillStyle = '#ffeec0'; g.beginPath(); g.arc(31, -48, 5.5, 0, TAU); g.fill(); g.restore();
  if (1) { g.save(); g.globalCompositeOperation = 'lighter'; const x = V.sx(m.x, m.z) - 34 * S, y = V.sy(m.z) - 48 * S, gr = g.createRadialGradient(x, y, 2, x, y, 26 + 30 * night); gr.addColorStop(0, 'rgba(255,240,190,.7)'); gr.addColorStop(1, 'rgba(255,220,150,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, 56, 0, TAU); g.fill(); g.restore(); }
};
PF.warmCars = () => { PF.CHAPAS.forEach((V, i) => { vanShell(i, false); vanEdge(i); vanBack(i); vanLoad(i); }); vanShell(0, true); vanDoor(0); };
})();
