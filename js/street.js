// Ponto Final. The avenue: chapas, cars, motorbikes, trees, buildings and Mama's stall.
// Vehicles face left. Each has a side picture and an "edge" picture; stacking the edge picture from the far side
// to the near side gives the car its roof, windscreen and bonnet.
(() => {
const { TAU, lerp, clamp, shade } = PF, Q = 2;   // sprites are drawn at twice their size
const INK = '#2a2430';
const spr = (w, h, ox, oy, draw) => { const c = PF.canvas(w * Q, h * Q), g = c.getContext('2d'); g.scale(Q, Q); g.translate(ox, oy); g.lineJoin = 'round'; g.lineCap = 'round'; draw(g); return { c, w, h, ox, oy }; };
PF.put = (g, s, x, y, k = 1) => g.drawImage(s.c, x - s.ox * k, y - s.oy * k, s.w * k, s.h * k);
const poly = (g, p) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };

/* ---------- vehicles ---------- */
const vanBody = g => { g.beginPath(); g.moveTo(-139, -20); g.lineTo(-141, -44); g.quadraticCurveTo(-141, -58, -132, -64); g.lineTo(-104, -114); g.quadraticCurveTo(-100, -122, -88, -123); g.lineTo(124, -123); g.quadraticCurveTo(138, -122, 140, -106); g.lineTo(141, -20); g.closePath(); };
const arch = (g, x) => { g.beginPath(); g.arc(x, -18, 25, Math.PI, 0); g.lineTo(x + 25, -8); g.lineTo(x - 25, -8); g.closePath(); g.fill(); };
const WH = { chapa: [-92, 86], chapa2: [-92, 86], hatch: [-68, 66], sedan: [-78, 78], pickup: [-88, 86], txopela: [-58, 50] };
const cache = {};
const memo = (k, f) => cache[k] || (cache[k] = f());

const VAN = [{ body: '#f4f2ea', band: '#d3202f', text: 'PONTO FINAL', no: '7' }, { body: '#a9b9bd', band: '#1c5fa8', text: 'BAIXA', no: '21' }, { body: '#f4f2ea', band: '#1d8a4e', text: 'XIPAMANINE', no: '14' }, { body: '#efe9d8', band: '#e0851b', text: 'MUSEU', no: '3' }];
const vanLook = c => c.hero ? VAN[0] : VAN[1 + c.hue % 3];
const vanShell = (V, open, blank) => memo('van' + V.no + open + !!blank, () => spr(300, 140, 150, 130, g => {
  vanBody(g); g.fillStyle = V.body; g.fill(); g.save(); g.clip();
  g.fillStyle = 'rgba(60,50,70,.13)'; g.fillRect(-150, -40, 300, 40); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(-150, -119, 300, 3);
  g.fillStyle = V.band; g.fillRect(-150, -62, 300, 24); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(-150, -64.5, 300, 1.6); g.fillRect(-150, -37, 300, 1.6);
  g.fillStyle = '#8d8478'; g.globalAlpha = .28; for (let i = 0; i < 26; i++) g.fillRect(-140 + (i * 53 % 280), -24 - (i * 7 % 8), 6 + i % 9, 2); g.globalAlpha = 1;
  g.fillStyle = '#3b3740'; g.fillRect(-150, -23, 300, 8); g.restore();
  g.fillStyle = '#211d26'; for (const x of WH.chapa) arch(g, x);
  // lights and bumper
  g.fillStyle = '#ffeec0'; rr(g, -141, -58, 9, 12, 3); g.fill(); g.fillStyle = '#ff9d2e'; rr(g, -140, -45, 6, 6, 2); g.fill(); g.fillStyle = '#c81f2c'; rr(g, 134, -62, 7, 22, 2); g.fill(); g.fillStyle = '#ff9d2e'; g.fillRect(134, -68, 7, 6);
  g.strokeStyle = 'rgba(50,40,60,.4)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-49, -118); g.lineTo(-49, -24); g.moveTo(-117, -64); g.lineTo(-112, -26); g.moveTo(19, -118); g.lineTo(19, -24); g.stroke();
  g.fillStyle = '#555'; rr(g, -62, -60, 9, 3, 1); g.fill();
  // route number and route name behind the door
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.beginPath(); g.arc(-82, -50, 0, 0, TAU); g.fill();
  g.font = '19px "Lilita One"'; g.fillStyle = '#fff'; if (!blank) { if (V === VAN[0]) { g.font = '18px "Lilita One"'; g.fillText('FINAL', 109, -49.5, 44); } else g.fillText(V.text, 77, -49.5, 98); }
  g.beginPath(); g.arc(-84, -50, 11, 0, TAU); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke(); g.fillStyle = INK; g.font = '14px "Lilita One"'; if (!blank) g.fillText(V.no, -84, -49.5);
  if (V === VAN[0]) { g.font = '800 7.4px Nunito'; g.fillStyle = '#6b1a22'; g.fillText('Devagar se vai ao longe', 78, -30.5, 100); }
  // holes for the glass and the open door
  g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000';
  poly(g, [[-119, -67], [-98, -108], [-56, -108], [-56, -67]]); g.fill();
  for (const [a, b] of [[24, 74], [80, 130]]) { rr(g, a, -109, b - a, 41, 5); g.fill(); }
  if (open) { rr(g, -46, -115, 62, 92, 3); g.fill(); } else { rr(g, -42, -109, 54, 41, 5); g.fill(); }
  g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(190,225,235,.20)';
  poly(g, [[-119, -67], [-98, -108], [-56, -108], [-56, -67]]); g.fill(); rr(g, 24, -109, 50, 41, 5); g.fill(); rr(g, 80, -109, 50, 41, 5); g.fill(); if (!open) { rr(g, -42, -109, 54, 41, 5); g.fill(); }
  g.fillStyle = 'rgba(255,255,255,.22)'; for (const x of [34, 92, -92]) poly(g, [[x, -68], [x + 14, -108], [x + 24, -108], [x + 10, -68]]), g.fill();
  g.strokeStyle = 'rgba(40,34,46,.75)'; g.lineWidth = 2; for (const [a, b] of [[24, 74], [80, 130]]) { rr(g, a, -109, b - a, 41, 5); g.stroke(); g.beginPath(); g.moveTo((a + b) / 2, -109); g.lineTo((a + b) / 2, -68); g.stroke(); } poly(g, [[-119, -67], [-98, -108], [-56, -108], [-56, -67]]); g.stroke();
  if (open) { rr(g, -46, -115, 62, 92, 3); g.stroke(); g.fillStyle = '#4a4550'; g.fillRect(-46, -25, 62, 7); g.fillStyle = '#e8b52c'; g.fillRect(-46, -25, 62, 2); }
}));
const vanDoor = V => memo('door' + V.no, () => spr(80, 110, 40, 120, g => { g.fillStyle = V.body; rr(g, -33, -117, 66, 95, 5); g.fill(); g.fillStyle = V.band; g.fillRect(-33, -62, 66, 24); g.fillStyle = '#fff'; g.font = '18px "Lilita One"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('PONTO', 0, -49.5, 58); g.fillStyle = 'rgba(60,50,70,.12)'; g.fillRect(-33, -38, 66, 16); g.fillStyle = '#4d5a66'; rr(g, -27, -109, 54, 41, 5); g.fill(); g.fillStyle = 'rgba(255,255,255,.25)'; poly(g, [[-12, -68], [2, -109], [12, -109], [-2, -68]]); g.fill(); g.strokeStyle = 'rgba(40,34,46,.6)'; g.lineWidth = 1.6; rr(g, -33, -117, 66, 95, 5); g.stroke(); g.fillStyle = '#444'; rr(g, -28, -60, 10, 3.4, 1.5); g.fill(); }));
const vanEdge = V => memo('edge' + V.no, () => spr(300, 140, 150, 130, g => { vanBody(g); g.save(); g.clip(); g.fillStyle = shade(V.body, -.3); g.fillRect(-150, -130, 300, 130); g.fillStyle = V.body; g.fillRect(-96, -130, 300, 14); g.fillStyle = '#33475a'; poly(g, [[-134, -64], [-104, -118], [-90, -118], [-116, -64]]); g.fill(); g.fillStyle = shade(V.body, -.08); g.fillRect(-150, -66, 20, 12); g.fillStyle = '#2b2730'; g.fillRect(-150, -24, 300, 14); g.restore(); }));

const COL = ['#c8372d', '#2e6f9e', '#e9e4d6', '#3d8064', '#8b8f98', '#e8b23a', '#41465a', '#b9562f'];
const shapes = {
  hatch: g => { g.beginPath(); g.moveTo(-110, -16); g.lineTo(-111, -38); g.quadraticCurveTo(-108, -50, -66, -54); g.lineTo(-38, -83); g.quadraticCurveTo(-32, -88, -18, -88); g.lineTo(72, -88); g.quadraticCurveTo(88, -87, 98, -58); g.lineTo(111, -48); g.lineTo(111, -16); g.closePath(); },
  sedan: g => { g.beginPath(); g.moveTo(-131, -16); g.lineTo(-132, -38); g.quadraticCurveTo(-128, -50, -76, -54); g.lineTo(-44, -82); g.quadraticCurveTo(-38, -86, -24, -86); g.lineTo(46, -86); g.quadraticCurveTo(58, -85, 84, -57); g.lineTo(126, -52); g.lineTo(132, -40); g.lineTo(131, -16); g.closePath(); },
  pickup: g => { g.beginPath(); g.moveTo(-146, -20); g.lineTo(-147, -48); g.quadraticCurveTo(-144, -60, -92, -64); g.lineTo(-66, -98); g.quadraticCurveTo(-62, -102, -52, -102); g.lineTo(8, -102); g.quadraticCurveTo(18, -101, 20, -92); g.lineTo(24, -62); g.lineTo(147, -62); g.lineTo(147, -20); g.closePath(); },
  txopela: g => { g.beginPath(); g.moveTo(-76, -20); g.quadraticCurveTo(-82, -50, -62, -58); g.lineTo(-44, -100); g.quadraticCurveTo(-40, -106, -30, -106); g.lineTo(58, -106); g.quadraticCurveTo(74, -104, 77, -84); g.lineTo(80, -20); g.closePath(); },
};
const glass = { hatch: [[[-58, -55], [-34, -81], [6, -81], [6, -55]], [[13, -55], [13, -81], [68, -81], [84, -57]]], sedan: [[[-66, -55], [-40, -79], [0, -79], [0, -55]], [[7, -55], [7, -79], [44, -79], [66, -56]]], pickup: [[[-82, -65], [-61, -94], [-18, -94], [-18, -65]], [[-11, -65], [-11, -94], [8, -94], [12, -65]]], txopela: [[[-54, -60], [-40, -98], [-22, -98], [-22, -60]]] };
const carSide = (kind, hue) => memo(kind + hue, () => spr(310, 130, 155, 120, g => {
  const col = kind === 'txopela' ? ['#f2c21a', '#2c9a57', '#2f79b8'][hue % 3] : COL[hue % 8]; shapes[kind](g); g.fillStyle = col; g.fill(); g.save(); g.clip();
  g.fillStyle = 'rgba(30,20,40,.16)'; g.fillRect(-160, -36, 320, 40); g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(-160, -52, 320, 3); g.fillStyle = '#35313a'; g.fillRect(-160, -20, 320, 10); g.restore();
  g.fillStyle = '#211d26'; for (const x of WH[kind]) arch(g, x);
  for (const p of glass[kind]) { poly(g, p); g.fillStyle = '#3b5163'; g.fill(); g.save(); g.clip(); g.fillStyle = 'rgba(255,255,255,.16)'; const x = p[0][0] + 18; poly(g, [[x, -50], [x + 22, -110], [x + 34, -110], [x + 12, -50]]); g.fill(); g.restore(); }
  const bx = { hatch: 111, sedan: 132, pickup: 147, txopela: 78 }[kind];
  g.fillStyle = '#ffeec0'; rr(g, -bx, kind === 'pickup' ? -52 : -43, 10, 8, 3); g.fill(); g.fillStyle = '#c81f2c'; rr(g, bx - 7, kind === 'pickup' ? -58 : -48, 7, 11, 2); g.fill();
  g.strokeStyle = 'rgba(30,20,40,.35)'; g.lineWidth = 1.5; g.beginPath(); const d = { hatch: [9, -88], sedan: [3, -86], pickup: [-15, -100], txopela: [0, 0] }[kind]; if (d[1]) { g.moveTo(d[0], d[1] + 4); g.lineTo(d[0], -22); g.moveTo(d[0] - 66, -54); g.lineTo(d[0] - 62, -24); } g.stroke(); if (d[1]) { g.fillStyle = 'rgba(30,20,40,.5)'; rr(g, d[0] - 14, -47, 9, 3, 1); g.fill(); }
  if (kind === 'pickup') { for (let i = 0; i < 7; i++) { g.fillStyle = ['#5c9a3a', '#7db74a', '#e8a92e', '#4c8a34'][(i + hue) % 4]; g.beginPath(); g.ellipse(42 + i * 15, -68 - (i % 3) * 6, 12, 9, 0, 0, TAU); g.fill(); } g.fillStyle = col; g.fillRect(26, -63, 120, 8); }
  if (kind === 'txopela') { g.fillStyle = '#29242e'; rr(g, -14, -98, 78, 50, 6); g.fill(); g.save(); g.translate(22, -56); g.scale(.86, .86); g.translate(0, 0); PF.head(g, PF.look(hue + 3), 'calm', 0); g.restore(); g.fillStyle = shade(col, -.2); g.fillRect(-14, -50, 78, 6); }
}));
const carEdge = (kind, hue) => memo('e' + kind + hue, () => spr(310, 130, 155, 120, g => {
  const col = kind === 'txopela' ? '#2b2630' : COL[hue % 8]; shapes[kind](g); g.save(); g.clip(); g.fillStyle = shade(col, -.25); g.fillRect(-160, -120, 320, 120); g.fillStyle = shade(col, .06); g.fillRect(-160, -120, 320, { hatch: 40, sedan: 42, pickup: 26, txopela: 26 }[kind]);
  const f = glass[kind][0]; g.fillStyle = '#33475a'; poly(g, [[f[0][0] - 14, f[0][1]], [f[1][0] - 10, f[1][1] - 4], [f[1][0] + 10, f[1][1] - 4], [f[0][0] + 12, f[0][1]]]); g.fill(); g.fillStyle = '#2b2730'; g.fillRect(-160, -20, 320, 12); if (kind === 'pickup') { g.fillStyle = '#6c8f3d'; g.fillRect(26, -70, 130, 12); } g.restore();
}));
const wheel = memo('wheel', () => spr(44, 44, 22, 22, g => { g.fillStyle = '#1d1a20'; g.beginPath(); g.arc(0, 0, 19.5, 0, TAU); g.fill(); g.fillStyle = '#a9a7a4'; g.beginPath(); g.arc(0, 0, 11.5, 0, TAU); g.fill(); g.fillStyle = '#57545a'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(7 * Math.cos(i * TAU / 5), 7 * Math.sin(i * TAU / 5), 2.3, 0, TAU); g.fill(); } g.fillStyle = '#d9d6cf'; g.beginPath(); g.arc(0, 0, 3.4, 0, TAU); g.fill(); }));

// Draws one vehicle. V gives the screen place of a point: V.sx(x,z), V.sy(z), V.s(z)
PF.slices = 18;   // fewer on a slow computer
PF.vehicle = (g, c, V, o) => {
  const van = c.kind === 'chapa' || c.kind === 'chapa2', L = van ? vanLook(c) : null, edge = van ? vanEdge(L) : carEdge(c.kind, c.hue), n = PF.slices, half = c.wid / 2;
  const jig = c.v < .3 ? Math.sin(o.t * 38 + c.id) * .45 : Math.sin(o.t * 21 + c.id * 2) * Math.min(1, c.v * .12), pitch = clamp((c.acc || 0) * -.0035, -.016, .02);
  const near = c.z + half, X = V.sx(c.x, near), Y = V.sy(near), S = V.s(near);
  g.save(); g.globalAlpha = .27; g.fillStyle = '#1a1430'; const L2 = c.len * 30 * S; g.beginPath(); g.ellipse(V.sx(c.x, c.z) + 14 * S, V.sy(c.z) + 11 * S, L2 * 1.06, 34 * S, 0, 0, TAU); g.fill(); g.restore();
  for (let i = 0; i < n; i++) { const z = c.z - half + c.wid * i / n, k = V.s(z); g.save(); g.translate(V.sx(c.x, z), V.sy(z) + jig); g.rotate(pitch); PF.put(g, edge, 0, 0, k); g.restore(); }
  g.save(); g.translate(X, Y + jig); g.scale(S, S); g.rotate(pitch);
  if (van) {
    g.fillStyle = '#2c2631'; poly(g, [[-124, -66], [-100, -112], [134, -112], [134, -24], [-50, -24], [-50, -60]]); g.fill();
    if (o.inside) o.inside(g);
    PF.put(g, vanShell(L, !!c.hero), 0, 0);
    if (c.hero) PF.put(g, vanDoor(L), lerp(-15, 54, o.door), 0);
  } else PF.put(g, carSide(c.kind, c.hue), 0, 0);
  if (c.gone || c.acc < -.8 || c.v < .1 && o.red) { g.fillStyle = 'rgba(255,60,50,.8)'; const bx = c.len * 30; g.beginPath(); g.arc(bx - 4, van ? -50 : -43, 7, 0, TAU); g.fill(); }
  g.restore();
  for (const w of WH[c.kind]) { g.save(); g.translate(X + w * S, Y - 18 * S); g.scale(S, S); g.rotate(-c.x * 3.1); PF.put(g, wheel, 0, 0); g.restore(); }
};

// Just the side view, small: for the far lanes and the arrow at the edge of the screen.
PF.vehicleSide = (g, kind, hue, x, hero) => { const van = kind === 'chapa' || kind === 'chapa2', L = hero ? VAN[0] : VAN[1 + hue % 3]; if (van) { g.fillStyle = '#4a5663'; g.fillRect(-118, -112, 250, 60); PF.put(g, vanShell(L, false, !hero), 0, 0); } else PF.put(g, carSide(kind, hue), 0, 0); for (const w of WH[kind]) { g.save(); g.translate(w, -18); g.rotate(x * 3); PF.put(g, wheel, 0, 0); g.restore(); } };
PF.rr = rr;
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

/* ---------- Mama and her stall ---------- */
PF.stall = (g, s, V, t, st) => {
  const S = V.s(s.z), X = V.sx(s.x, s.z), Y = V.sy(s.z); g.save(); g.translate(X, Y); g.scale(S, S); g.lineCap = 'round'; g.lineJoin = 'round';
  g.save(); g.globalAlpha = .25; g.fillStyle = '#1a1430'; g.beginPath(); g.ellipse(22, 6, 112, 25, 0, 0, TAU); g.fill(); g.restore();
  // pole, then Mama behind the table
  g.strokeStyle = '#6b5a4a'; g.lineWidth = 5; g.beginPath(); g.moveTo(44, -6); g.lineTo(40, -196); g.stroke();
  const M = PF.MAMA, busy = st.busy; g.save(); g.translate(10, -14); g.scale(-1.04, 1.04);
  g.fillStyle = PF.capulana(g, 0); g.beginPath(); g.moveTo(-26, -34); g.quadraticCurveTo(-32, 4, -26, 10); g.lineTo(34, 10); g.quadraticCurveTo(40, -20, 20, -36); g.closePath(); g.fill();
  g.fillStyle = M.top; g.beginPath(); g.moveTo(-23, -28); g.quadraticCurveTo(-28, -62, -14, -74); g.quadraticCurveTo(2, -81, 15, -73); g.quadraticCurveTo(27, -58, 21, -28); g.closePath(); g.fill(); g.fillStyle = 'rgba(40,30,60,.13)'; g.fillRect(-23, -66, 9, 38);
  g.save(); g.translate(3, -91 + Math.sin(t * 2.2) * .8); g.rotate(busy ? .14 : .03); g.scale(1.1, 1.1); PF.head(g, M, st.ex || 'grin', t + .3); g.restore();
  const a = busy ? Math.sin(t * 15) : Math.sin(t * 3) * .35; g.strokeStyle = shade(M.top, -.06); g.lineWidth = 14; g.beginPath(); g.moveTo(13, -65); g.lineTo(27, -48); g.moveTo(-14, -65); g.lineTo(-22, -47); g.stroke();
  g.strokeStyle = M.skin; g.lineWidth = 9.5; g.beginPath(); g.moveTo(27, -48); g.lineTo(43 + a * 4, -47 - a * 5); g.moveTo(-22, -47); g.lineTo(-6, -38); g.stroke(); g.strokeStyle = '#c9ccd2'; g.lineWidth = 3; g.beginPath(); g.moveTo(43 + a * 4, -47 - a * 5); g.lineTo(58 + a * 4, -39 + a * 3); g.stroke(); g.restore();
  // table with cloth
  g.fillStyle = '#7a5434'; g.fillRect(-58, -34, 5, 36); g.fillRect(50, -34, 5, 36); g.fillStyle = '#8d6340'; rr(g, -64, -40, 124, 9, 2); g.fill();
  g.fillStyle = PF.capulana(g, 3); g.beginPath(); g.moveTo(-62, -36); g.lineTo(58, -36); g.lineTo(58, -14); for (let i = 0; i < 8; i++) g.quadraticCurveTo(58 - 15 * i - 7.5, -8, 58 - 15 * (i + 1), -14); g.closePath(); g.fill(); g.fillStyle = 'rgba(20,10,30,.18)'; g.fillRect(-62, -36, 120, 4);
  // the bowl of badjias, the bread, the sign
  g.fillStyle = '#2c86c4'; g.beginPath(); g.moveTo(-10, -52); g.lineTo(32, -52); g.lineTo(25, -40); g.lineTo(-3, -40); g.fill(); for (let i = 0; i < 11; i++) { const x = -5 + (i % 6) * 6.4 + (i > 5 ? 3 : 0), y = -54 - (i > 5 ? 5 : 0); g.fillStyle = '#86480f'; g.beginPath(); g.arc(x, y, 5, 0, TAU); g.fill(); g.fillStyle = '#cf8429'; g.beginPath(); g.arc(x - .8, y - 1, 3.6, 0, TAU); g.fill(); }
  g.fillStyle = 'rgba(225,238,245,.55)'; rr(g, 36, -70, 24, 30, 3); g.fill(); for (let i = 0; i < 4; i++) { g.fillStyle = '#dc9d50'; g.beginPath(); g.ellipse(43 + (i % 2) * 9, -45 - (i >> 1) * 9, 6.5, 4.4, 0, 0, TAU); g.fill(); }
  g.save(); g.translate(-36, -22); g.rotate(-.035); g.fillStyle = '#1f5b46'; rr(g, -31, -13, 62, 27, 2); g.fill(); g.strokeStyle = '#d9b06a'; g.lineWidth = 2.4; g.stroke(); g.fillStyle = '#fff6df'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '11.5px "Lilita One"'; g.fillText('PÃO COM', 0, -5.6); g.fillText('BADJIA', 0, 6.6); g.restore();
  // charcoal stove with the pan
  g.save(); g.translate(-84, 4); g.fillStyle = '#4b4650'; g.beginPath(); g.moveTo(-17, -26); g.lineTo(17, -26); g.lineTo(11, 0); g.lineTo(-11, 0); g.fill(); g.fillStyle = `rgba(255,${120 + 50 * Math.sin(t * 9)},40,.95)`; g.fillRect(-9, -11, 18, 5); g.fillStyle = '#222'; g.beginPath(); g.ellipse(0, -30, 24, 7.5, 0, 0, TAU); g.fill(); g.strokeStyle = '#222'; g.lineWidth = 4; g.beginPath(); g.moveTo(-22, -31); g.lineTo(-38, -36); g.stroke(); g.fillStyle = '#d9982c'; g.beginPath(); g.ellipse(0, -31, 20, 5.2, 0, 0, TAU); g.fill();
  for (let i = 0; i < 6; i++) { g.fillStyle = '#8d4d14'; g.beginPath(); g.arc(-13 + i * 5.2, -32 + Math.sin(t * 8 + i * 2) * 1.1 + (i % 2) * 2, 3.8, 0, TAU); g.fill(); }
  for (let i = 0; i < 4; i++) { const f = (t * .45 + i / 4) % 1; g.fillStyle = `rgba(255,255,255,${.24 * (1 - f)})`; g.beginPath(); g.arc(Math.sin(t * 1.4 + i * 2) * 9 * f, -40 - f * 80, 6 + f * 16, 0, TAU); g.fill(); } g.restore();
  // sun umbrella
  g.save(); g.translate(40, -196); g.rotate(-.06 + Math.sin(t * 1.1) * .012); const C = ['#e23b2e', '#ffd23f', '#1f8a70', '#fff4dc', '#e23b2e', '#ffd23f', '#1f8a70', '#fff4dc'], R = 112;
  for (let i = 0; i < 8; i++) { const x1 = -R * Math.cos(Math.PI * i / 8), x2 = -R * Math.cos(Math.PI * (i + 1) / 8); g.fillStyle = C[i]; g.beginPath(); g.moveTo(0, -46); g.quadraticCurveTo(x1 * .75, -40, x1, 4); g.quadraticCurveTo((x1 + x2) / 2, 13, x2, 4); g.quadraticCurveTo(x2 * .75, -40, 0, -46); g.fill(); }
  g.fillStyle = 'rgba(30,15,40,.13)'; g.beginPath(); g.moveTo(0, -46); g.quadraticCurveTo(R * .75, -40, R, 4); g.lineTo(0, 12); g.fill(); g.fillStyle = '#6b5a4a'; g.beginPath(); g.arc(0, -47, 4, 0, TAU); g.fill(); g.restore(); g.restore();
};
PF.MAMA = { skin: '#5f3621', top: '#f3efe6', scarf: true, print: 0, scarfFill: '#f0b429', woman: true };

/* ---------- small things in the way ---------- */
PF.prop = (g, q, V, t) => {
  const S = V.s(q.z); g.save(); g.translate(V.sx(q.x, q.z), V.sy(q.z)); g.scale(S, S);
  if (q.type === 'puddle') { g.fillStyle = 'rgba(60,80,105,.6)'; g.beginPath(); g.ellipse(0, 0, 58, 13, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(190,220,240,.55)'; g.beginPath(); g.ellipse(-10, -2, 32, 6, 0, 0, TAU); g.fill(); }
  else if (q.type === 'crate') { if (q.done) g.rotate(.22); g.fillStyle = 'rgba(26,20,48,.25)'; g.beginPath(); g.ellipse(6, 1, 36, 8, 0, 0, TAU); g.fill(); g.fillStyle = '#a4703c'; g.fillRect(-28, -29, 56, 29); g.fillStyle = '#c08a50'; for (let i = 0; i < 3; i++) g.fillRect(-28, -28 + i * 10, 56, 7); g.fillStyle = '#7c5129'; g.fillRect(-28, -29, 5, 29); g.fillRect(23, -29, 5, 29); for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? '#e8462f' : '#f3712f'; g.beginPath(); g.arc(-19 + i * 9.5, -31 - (i % 2) * 2, 6.4, 0, TAU); g.fill(); g.fillStyle = '#3f8f3a'; g.fillRect(-20 + i * 9.5, -38 - (i % 2) * 2, 3, 3); } }
  else { g.fillStyle = '#2b2831'; g.beginPath(); g.ellipse(0, 0, 32, 10, 0, 0, TAU); g.fill(); g.fillStyle = '#17141c'; g.beginPath(); g.ellipse(2, 1, 24, 6.5, 0, 0, TAU); g.fill(); g.rotate((q.done ? .7 : 0) + Math.sin(t * 2) * .03); g.strokeStyle = '#6d4a2e'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.lineTo(5, -48); g.moveTo(3, -24); g.lineTo(-10, -42); g.stroke(); for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? '#4e8f3c' : '#6fae4a'; g.beginPath(); g.ellipse(-12 + (i * 7) % 28, -44 - (i * 5) % 20, 8, 5, i, 0, TAU); g.fill(); } }
  g.restore();
};

/* ---------- traffic light ---------- */
PF.signal = (g, x, y, k, lamp, t) => {
  g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = 'rgba(26,20,48,.25)'; g.beginPath(); g.ellipse(8, 0, 22, 5, 0, 0, TAU); g.fill(); g.fillStyle = '#3a3a42'; g.fillRect(-4, -232, 8, 232); g.fillStyle = '#55555f'; g.fillRect(-4, -232, 3, 232); g.fillStyle = '#e9c235'; g.fillRect(-4, -34, 8, 10); g.fillRect(-4, -14, 8, 8);
  g.translate(0, -262); PF.lamps(g, lamp, t); g.restore();
};
PF.lamps = (g, lamp, t) => {
  g.fillStyle = '#20202a'; rr(g, -20, -48, 40, 104, 9); g.fill(); g.strokeStyle = '#f4f1e6'; g.lineWidth = 2.5; g.stroke();
  [['#ff3b30', '#4d1a1c', 'red', -30], ['#ffc21f', '#4d3f16', 'x', 4], ['#35e06c', '#16402a', 'green', 38]].forEach(([on, off, n, y]) => {
    const lit = lamp === n; if (lit) { g.save(); g.globalCompositeOperation = 'lighter'; const r = 44 + Math.sin(t * 7) * 3, gr = g.createRadialGradient(0, y, 4, 0, y, r); gr.addColorStop(0, on); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = .55; g.fillStyle = gr; g.beginPath(); g.arc(0, y, r, 0, TAU); g.fill(); g.restore(); }
    g.fillStyle = lit ? on : off; g.beginPath(); g.arc(0, y, 13.5, 0, TAU); g.fill(); g.fillStyle = `rgba(255,255,255,${lit ? .5 : .1})`; g.beginPath(); g.ellipse(-4, y - 5, 5, 3, -.5, 0, TAU); g.fill();
  });
};

/* ---------- trees ---------- */
const treeSpr = k => memo('tree' + k, () => spr(520, 470, 260, 450, g => {
  const r = new PF.Rng(k * 991 + 5), kind = ['flame', 'jaca', 'flame', 'green'][k % 4];
  g.strokeStyle = '#5d4636'; g.lineCap = 'round'; const br = (x, y, a, l, w) => { const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + x2) / 2 + r.r(-8, 8), (y + y2) / 2, x2, y2); g.stroke(); if (w > 4) { br(x2, y2, a - r.r(.35, .7), l * .6, w * .62); br(x2, y2, a + r.r(.35, .7), l * .6, w * .62); } };
  br(0, 0, -1.57 + r.r(-.08, .08), 172, 21); g.fillStyle = 'rgba(255,240,220,.7)'; g.fillRect(-11, -52, 22, 44);   // whitewashed foot
  const leaf = { flame: ['#3f7d3a', '#5a9a44', '#2f6632'], jaca: ['#5b8a4c', '#7aa65c', '#4a7440'], green: ['#2f6b3a', '#44884a', '#245731'] }[kind], fl = { flame: ['#e8331f', '#ff5a2a', '#ff8a3a'], jaca: ['#8a6fd0', '#a88be6', '#c5adf2'], green: null }[kind];
  for (let pass = 0; pass < 3; pass++) for (let i = 0; i < 46; i++) { const a = r.r(0, TAU), d = Math.sqrt(r.n()), x = Math.cos(a) * d * 205, y = -300 + Math.sin(a) * d * 82 - pass * 14 - (1 - Math.abs(x) / 230) * 30; g.fillStyle = leaf[[2, 0, 1][pass]]; g.beginPath(); g.ellipse(x, y, r.r(20, 36) - pass * 5, r.r(13, 22) - pass * 3, 0, 0, TAU); g.fill(); }
  if (fl) for (let i = 0; i < 210; i++) { const a = r.r(0, TAU), d = Math.sqrt(r.n()), x = Math.cos(a) * d * 212, y = -320 + Math.sin(a) * d * 80 - (1 - Math.abs(x) / 230) * 34; g.fillStyle = r.pick(fl); g.beginPath(); g.ellipse(x, y, r.r(5, 13), r.r(3, 7), 0, 0, TAU); g.fill(); }
}));
const palm = () => memo('palm', () => spr(300, 420, 150, 410, g => {
  g.strokeStyle = '#7b6350'; g.lineWidth = 13; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-10, -160, 12, -300); g.stroke(); g.strokeStyle = 'rgba(40,25,20,.25)'; g.lineWidth = 2; for (let i = 0; i < 20; i++) { g.beginPath(); g.moveTo(-10 + i * .7, -14 * i - 10); g.lineTo(6 + i * .7, -14 * i - 13); g.stroke(); }
  for (let i = 0; i < 11; i++) { const a = -Math.PI * (i + .2) / 10.6, ex = 12 + Math.cos(a) * 118, ey = -300 + Math.sin(a) * 64 + 46; g.strokeStyle = i % 2 ? '#4d8f45' : '#37763a'; g.lineWidth = 10; g.beginPath(); g.moveTo(12, -300); g.quadraticCurveTo(12 + Math.cos(a) * 80, -330 + Math.sin(a) * 58, ex, ey); g.stroke(); g.lineWidth = 2.4; for (let j = 3; j < 10; j++) { const q = j / 10, x = lerp(lerp(12, 12 + Math.cos(a) * 80, q), lerp(12 + Math.cos(a) * 80, ex, q), q), y = lerp(lerp(-300, -330 + Math.sin(a) * 58, q), lerp(-330 + Math.sin(a) * 58, ey, q), q); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 7, y + 20); g.stroke(); } }
  g.fillStyle = '#8a5a2a'; for (const [x, y] of [[4, -292], [18, -290], [11, -284]]) { g.beginPath(); g.arc(x, y, 8, 0, TAU); g.fill(); }
}));
PF.tree = (g, i, x, y, k, t) => { const s = i % 5 === 4 ? palm() : treeSpr(i % 5 * 3 + (i % 2)); g.save(); g.translate(x, y); g.fillStyle = 'rgba(26,20,48,.22)'; g.beginPath(); g.ellipse(20 * k, 4, 74 * k, 9, 0, 0, TAU); g.fill(); g.transform(1, 0, Math.sin(t * .7 + i) * .006, 1, 0, 0); PF.put(g, s, 0, 0, k); g.restore(); };

/* ---------- buildings on the other side ---------- */
const WALLS = ['#f0dcae', '#e7b28a', '#cfe0d2', '#f3c7b8', '#e9e2d2', '#b9d3dc', '#e8c86f', '#d99a86'];
const house = i => memo('b' + i, () => spr(330, 350, 0, 340, g => {
  const r = new PF.Rng(i * 53 + 11), wall = WALLS[i % 8], kind = i % 6, win = [], W = 318; g.fillStyle = wall;
  const pane = (x, y, w, h) => { g.fillStyle = '#4b6070'; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(255,255,255,.22)'; g.beginPath(); g.moveTo(x, y + h); g.lineTo(x + w * .5, y); g.lineTo(x + w * .8, y); g.lineTo(x + w * .3, y + h); g.fill(); win.push([x, y, w, h]); };
  const stain = (x, y, w, h) => { const s = g.createLinearGradient(0, y, 0, y + h); s.addColorStop(0, 'rgba(70,55,60,.20)'); s.addColorStop(1, 'rgba(70,55,60,0)'); g.fillStyle = s; g.fillRect(x, y, w, h); };
  if (kind === 0 || kind === 3) {           // modern block with deep balconies
    const fl = kind ? 6 : 5, H = fl * 46 + 38; g.fillRect(0, -H, W, H); stain(0, -H, W, 50); g.fillStyle = shade(wall, -.14); g.fillRect(0, -38, W, 38);
    for (let f = 0; f < fl; f++) for (let c = 0; c < 5; c++) { const x = 8 + c * 62, y = -H + 10 + f * 46; g.fillStyle = shade(wall, -.36); g.fillRect(x, y, 54, 34); pane(x + 7, y + 6, 17, 26); pane(x + 29, y + 6, 17, 18); if (r.n() < .4) { for (let k = 0; k < 4; k++) { g.fillStyle = r.pick(['#e8503a', '#fff', '#2f7fb8', '#ffc83d', '#7ac29a']); g.fillRect(x + 5 + k * 12, y + 14, 9, 13); } } g.fillStyle = kind ? r.pick(['#d2543a', '#d2543a', '#2f7f86']) : '#fbf5e6'; g.fillRect(x - 2, y + 23, 58, 14); g.fillStyle = 'rgba(0,0,0,.1)'; g.fillRect(x - 2, y + 35, 58, 3); if (r.n() < .25) { g.fillStyle = '#dcdcd8'; g.fillRect(x + 38, y + 24, 14, 10); g.fillStyle = '#888'; g.fillRect(x + 41, y + 27, 8, 4); } }
  } else if (kind === 1 || kind === 5) {    // corner shops
    const H = 132; g.fillRect(0, -H, W, H); stain(0, -H, W, 40); g.fillStyle = shade(wall, -.2); g.fillRect(0, -H - 8, W, 10); const NM = ['PADARIA', 'MERCEARIA', 'BARBEARIA', 'ALFAIATE', 'SAPATARIA', 'PAPELARIA', 'TALHO', 'FLORISTA'], CL = ['#c92f2a', '#1d6fa3', '#23805a', '#e0851b', '#7a3f8f', '#2b6f8a', '#b8322a', '#2f8a4e'], q = ((i / 6 | 0) * 4 + (kind === 5 ? 2 : 0)) % 8, N = [NM[q], NM[q + 1]], C = [CL[q], CL[q + 1]];
    for (let k = 0; k < 2; k++) { const x = 8 + k * 156; for (let c = 0; c < 3; c++) pane(x + 6 + c * 48, -118, 30, 30); g.fillStyle = C[k]; g.fillRect(x, -80, 146, 20); g.fillStyle = '#fff'; g.font = '15px "Lilita One"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(N[k], x + 73, -69.5); g.fillStyle = '#3c3440'; g.fillRect(x + 8, -56, 40, 56); g.fillStyle = '#5b4d50'; g.fillRect(x + 54, -52, 84, 40); g.fillStyle = r.pick(['#f1c04a', '#d9674a', '#8ec4c0']); for (let c = 0; c < 6; c++) g.fillRect(x + 58 + c * 13, -34, 9, 20); g.fillStyle = C[k]; for (let c = 0; c < 7; c++) { g.globalAlpha = c % 2 ? 1 : .55; g.beginPath(); g.moveTo(x + c * 21, -60); g.lineTo(x + c * 21 + 21, -60); g.lineTo(x + c * 21 + 19, -46); g.lineTo(x + c * 21 + 2, -46); g.fill(); } g.globalAlpha = 1; }
  } else if (kind === 2) {                  // old house with a veranda and a tin roof
    g.fillRect(18, -96, 282, 96); stain(18, -96, 282, 30); g.fillStyle = '#a8442f'; g.beginPath(); g.moveTo(4, -94); g.lineTo(48, -142); g.lineTo(270, -142); g.lineTo(314, -94); g.fill(); g.strokeStyle = 'rgba(60,20,20,.25)'; g.lineWidth = 1.5; for (let x = 20; x < 310; x += 10) { g.beginPath(); g.moveTo(x, -95); g.lineTo(lerp(x, 159, .28), -141); g.stroke(); }
    for (let c = 0; c < 4; c++) { pane(40 + c * 66, -76, 28, 44); g.fillStyle = '#2f7f86'; g.fillRect(32 + c * 66, -78, 8, 48); g.fillRect(68 + c * 66, -78, 8, 48); } g.fillStyle = '#fff7e6'; for (let c = 0; c < 6; c++) g.fillRect(20 + c * 55, -94, 5, 94); g.fillStyle = shade(wall, -.12); g.fillRect(8, -26, 302, 26); g.fillStyle = '#fff7e6'; g.fillRect(8, -29, 302, 4);
  } else {                                  // tower with sun-breakers
    const H = 322; g.fillRect(40, -H, 240, H); stain(40, -H, 240, 60); g.fillStyle = shade(wall, .25); g.fillRect(40, -H, 24, H); g.fillRect(256, -H, 24, H); for (let f = 0; f < 9; f++) for (let c = 0; c < 6; c++) pane(70 + c * 31, -H + 12 + f * 32, 24, 22); g.fillStyle = shade(wall, -.28); for (let c = 0; c < 7; c++) g.fillRect(66 + c * 31, -H, 4, H - 34); g.fillStyle = '#50404a'; g.fillRect(40, -34, 240, 34); g.fillStyle = '#e8c46a'; g.fillRect(60, -26, 60, 26);
  }
  PF.wins = PF.wins || {}; PF.wins[i] = win;
}));
PF.house = (g, i, x, y, k, night) => { const s = house(i); PF.put(g, s, x, y, k); if (night > .05) { const r = new PF.Rng(i * 7 + 3); g.save(); g.globalAlpha = night; for (const [a, b, w, h] of PF.wins[i]) if (r.n() < .45) { g.fillStyle = r.n() < .7 ? '#ffd77a' : '#ffe9b8'; g.fillRect(x + a * k, y + b * k, w * k, h * k); } g.restore(); } };
PF.warm = () => { for (let i = 0; i < 24; i++) house(i); for (let i = 0; i < 10; i++) if (i % 5 !== 4) treeSpr(i % 5 * 3 + (i % 2)); palm(); for (const V of VAN) { vanShell(V, false); vanEdge(V); } vanShell(VAN[0], true); vanDoor(VAN[0]); };
})();
