// Ponto Final. Things that stand in the street: Mama's stall, crates and puddles, lights, lamp posts and trees.
(() => {
const { TAU, lerp, clamp, shade } = PF, Q = 2;   // sprites are drawn at twice their size
const INK = '#2a2430';
const spr = (w, h, ox, oy, draw) => { const c = PF.canvas(w * Q, h * Q), g = c.getContext('2d'); g.scale(Q, Q); g.translate(ox, oy); g.lineJoin = 'round'; g.lineCap = 'round'; draw(g); return { c, w, h, ox, oy }; };
PF.put = (g, s, x, y, k = 1) => g.drawImage(s.c, x - s.ox * k, y - s.oy * k, s.w * k, s.h * k);
const poly = (g, p) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
const rr = PF.rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const cache = {}, memo = (k, f) => cache[k] || (cache[k] = f());
// Letters painted by hand: each one a little crooked, squeezed to fit max.
const hand = (g, text, x, y, size, max, fill, edge, seed = 1) => {
  const r = new PF.Rng(seed * 97 + text.length); g.save(); g.font = `${size}px "Lilita One"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  const w = [...text].map(c => g.measureText(c).width + size * .035), all = w.reduce((a, b) => a + b, 0), k = Math.min(1, max / all); g.translate(x, y); g.scale(k, 1); let q = -all / 2;
  [...text].forEach((c, i) => { g.save(); g.translate(q + w[i] / 2, r.r(-.05, .05) * size); g.rotate(r.r(-.07, .07)); const s = r.r(.94, 1.07); g.scale(s, s); if (edge) { g.strokeStyle = edge; g.lineWidth = size * .2; g.strokeText(c, 0, 0); } g.fillStyle = fill; g.fillText(c, 0, 0); g.restore(); q += w[i]; }); g.restore();
};
PF.kit = { spr, poly, rr, memo, hand, INK };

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
// The yellow posts of the avenue. Names: the two street plates, if there is room for them.
PF.signal = (g, x, y, k, lamp, t, names) => {
  g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = 'rgba(26,20,48,.25)'; g.beginPath(); g.ellipse(8, 0, 22, 5, 0, 0, TAU); g.fill(); g.fillStyle = '#5a534e'; g.fillRect(-9, -7, 18, 7);
  g.fillStyle = '#d69a24'; g.fillRect(-4.5, -326, 9, 322); g.fillStyle = 'rgba(255,240,190,.4)'; g.fillRect(-3, -326, 2.4, 322); g.fillStyle = 'rgba(96,52,24,.5)'; for (const [q, w, h] of [[-26, 9, 12], [-70, 5, 7], [-118, 6, 5], [-190, 4, 9], [-318, 9, 6]]) g.fillRect(-4.5, q, w, h);
  if (names) names.forEach((n, i) => { g.save(); g.translate(5, -176 + i * 21); g.fillStyle = '#24508c'; rr(g, 0, -9, 118, 18, 2.5); g.fill(); g.strokeStyle = '#f4f1e6'; g.lineWidth = 1.4; rr(g, 2, -7, 114, 14, 1.5); g.stroke(); g.fillStyle = '#fff'; g.font = '800 10.5px Nunito'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, 59, .8, 106); g.restore(); });
  g.translate(0, -262); PF.lamps(g, lamp, t); g.restore();
};
// The stop where everybody is waiting.
PF.busStop = (g, x, y, k, name) => {
  g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = 'rgba(26,20,48,.25)'; g.beginPath(); g.ellipse(6, 0, 18, 4, 0, 0, TAU); g.fill(); g.fillStyle = '#8b8d92'; g.fillRect(-3, -214, 6, 214); g.fillStyle = 'rgba(110,60,30,.45)'; g.fillRect(-3, -30, 6, 13); g.fillRect(-3, -122, 4, 8);
  g.fillStyle = '#24508c'; rr(g, -37, -262, 74, 60, 5); g.fill(); g.strokeStyle = '#f4f1e6'; g.lineWidth = 2.4; rr(g, -34, -259, 68, 54, 3.5); g.stroke(); g.fillStyle = '#f4f1e6'; rr(g, -19, -254, 38, 25, 4); g.fill(); g.fillStyle = '#24508c'; for (let i = 0; i < 3; i++) g.fillRect(-15 + i * 11, -250, 8, 9); g.fillStyle = '#f4f1e6'; for (const q of [-10, 10]) { g.beginPath(); g.arc(q, -228, 4.4, 0, TAU); g.fill(); }
  g.font = '11.5px "Lilita One"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(name.toUpperCase(), 0, -214.5, 62); g.restore();
};
PF.lamps = (g, lamp, t) => {
  g.fillStyle = '#c9c8c2'; rr(g, -26, -54, 52, 116, 17); g.fill(); g.fillStyle = '#1e1d26'; rr(g, -21.5, -49.5, 43, 107, 14); g.fill();
  [['#ff3b30', '#4d1a1c', 'red', -30], ['#ffc21f', '#4d3f16', 'x', 4], ['#35e06c', '#16402a', 'green', 38]].forEach(([on, off, n, y]) => {
    const lit = lamp === n; if (lit) { g.save(); g.globalCompositeOperation = 'lighter'; const r = 44 + Math.sin(t * 7) * 3, gr = g.createRadialGradient(0, y, 4, 0, y, r); gr.addColorStop(0, on); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = .55; g.fillStyle = gr; g.beginPath(); g.arc(0, y, r, 0, TAU); g.fill(); g.restore(); }
    g.fillStyle = lit ? on : off; g.beginPath(); g.arc(0, y, 13.5, 0, TAU); g.fill(); g.fillStyle = `rgba(255,255,255,${lit ? .5 : .1})`; g.beginPath(); g.ellipse(-4, y - 5, 5, 3, -.5, 0, TAU); g.fill();
  });
};

/* ---------- the strip in the middle: small trees and lamp posts with two arms ---------- */
const treeSpr = k => memo('tree' + k, () => spr(330, 330, 165, 315, g => {
  const r = new PF.Rng(k * 991 + 5), kind = ['green', 'yellow', 'green', 'flame', 'green'][k % 5]; g.strokeStyle = '#54402f'; g.lineCap = 'round';
  const br = (x, y, a, l, w) => { const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + x2) / 2 + r.r(-7, 7), (y + y2) / 2, x2, y2); g.stroke(); if (w > 3.6) { br(x2, y2, a - r.r(.3, .65), l * .56, w * .62); br(x2, y2, a + r.r(.3, .65), l * .56, w * .62); } };
  br(0, 0, -1.57 + r.r(-.12, .12), 128, 13); g.fillStyle = 'rgba(245,236,220,.75)'; g.fillRect(-7, -36, 14, 32);   // whitewashed foot
  const leaf = { green: ['#3a6b3b', '#4f8447', '#2c5633'], yellow: ['#567f3e', '#6d974a', '#446b36'], flame: ['#3f7d3a', '#5a9a44', '#2f6632'] }[kind], fl = { yellow: ['#f0c42d', '#ffdc5a'], flame: ['#e8331f', '#ff5a2a', '#ff8a3a'] }[kind], wide = kind === 'flame' ? 128 : 104, tall = kind === 'flame' ? 46 : 62;
  for (let pass = 0; pass < 3; pass++) for (let i = 0; i < 44; i++) { const a = r.r(0, TAU), d = Math.sqrt(r.n()); g.fillStyle = leaf[[2, 0, 1][pass]]; g.beginPath(); g.ellipse(Math.cos(a) * d * wide, -214 + Math.sin(a) * d * tall - pass * 9, r.r(14, 25) - pass * 4, r.r(9, 16) - pass * 2, 0, 0, TAU); g.fill(); }
  if (fl) for (let i = 0; i < 120; i++) { const a = r.r(0, TAU), d = Math.sqrt(r.n()); g.fillStyle = r.pick(fl); g.beginPath(); g.ellipse(Math.cos(a) * d * wide * 1.04, -230 + Math.sin(a) * d * tall, r.r(4, 9), r.r(2.4, 5), 0, 0, TAU); g.fill(); }
}));
PF.tree = (g, i, x, y, k, t) => { const s = treeSpr(i % 5); g.save(); g.translate(x, y); g.fillStyle = 'rgba(26,20,48,.22)'; g.beginPath(); g.ellipse(14 * k, 3, 52 * k, 8, 0, 0, TAU); g.fill(); g.transform(1, 0, Math.sin(t * .7 + i) * .008, 1, 0, 0); PF.put(g, s, 0, 0, k); g.restore(); };
const post = () => memo('post', () => spr(120, 350, 60, 344, g => { g.fillStyle = '#8a8d92'; poly(g, [[-5, 0], [-2.4, -326], [2.4, -326], [5, 0]]); g.fill(); g.fillStyle = 'rgba(255,255,255,.3)'; poly(g, [[-3, 0], [-1.6, -326], [-.4, -326], [-1, 0]]); g.fill(); g.strokeStyle = '#8a8d92'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(-40, -334); g.quadraticCurveTo(-12, -334, 0, -322); g.quadraticCurveTo(12, -334, 40, -334); g.stroke(); g.fillStyle = '#c9c7bd'; rr(g, -56, -338, 22, 7, 3); g.fill(); rr(g, 34, -338, 22, 7, 3); g.fill(); g.fillStyle = '#6f6a66'; g.fillRect(-7, -10, 14, 10); }));
PF.lampPost = (g, x, y, k, night) => { PF.put(g, post(), x, y, k); if (night > .05) { g.save(); g.globalCompositeOperation = 'lighter'; for (const q of [-45, 45]) { const X = x + q * k, Y = y - 331 * k, s = g.createRadialGradient(X, Y, 1, X, Y, 34); s.addColorStop(0, `rgba(255,214,140,${.9 * night})`); s.addColorStop(1, 'rgba(255,180,90,0)'); g.fillStyle = s; g.fillRect(X - 34, Y - 34, 68, 68); } g.restore(); } };
PF.warmTrees = () => { for (let i = 0; i < 5; i++) treeSpr(i); post(); };
})();
