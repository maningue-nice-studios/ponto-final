// Ponto Final. Connects the page to the game: keys, touch, sound, size and the clock.
(() => {
  const cv = document.getElementById('game'), g = cv.getContext('2d', { alpha: false }), store = { get(k) { try { return localStorage.getItem('ponto-final.' + k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem('ponto-final.' + k, v); } catch (e) { /* private window: play on without saving */ } } };
  const lang = store.get('lang') || ((navigator.language || 'en').toLowerCase().startsWith('pt') ? 'pt' : 'en'), snd = new PF.Sound();
  const game = window.pontoFinal = new PF.Game({ lang, best: +store.get('best') || 0, sound: snd, save: v => store.set('best', v),
    tell: what => { (window.VISITS = window.VISITS || []).push(what); } }); /* counted by /visits.js on the studio's page, when it is there */ game.muted = snd.muted = store.get('mute') === '1'; document.documentElement.lang = lang;
  const keys = {}, tap = { jump: false, ok: false }, stick = { x: 0, y: 0, id: null };
  let W = 1280, scale = 1, limit = 2;
  const fit = () => { const w = innerWidth, h = innerHeight, r = Math.min(2, devicePixelRatio || 1); W = Math.max(1000, Math.min(1640, Math.round(720 * w / h))); const k = Math.min(w / W, h / 720); cv.style.width = W * k + 'px'; cv.style.height = 720 * k + 'px'; scale = Math.min(k * r, limit); cv.width = Math.round(W * scale); cv.height = Math.round(720 * scale); };
  addEventListener('resize', fit); fit();
  const setLang = l => { game.lang = l; document.documentElement.lang = l; store.set('lang', l); }, setMute = m => { game.muted = m; snd.mute(m); store.set('mute', m ? '1' : '0'); };
  const MAP = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd' };
  addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return; const k = MAP[e.code]; if (k) { keys[k] = true; e.preventDefault(); }
    if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); if (!e.repeat) { tap.jump = e.code === 'Space'; tap.ok = true; } } if (e.repeat) return; snd.wake(); game.touch = false;
    if (e.code === 'KeyM') setMute(!game.muted); if (e.code === 'KeyL') setLang(game.lang === 'pt' ? 'en' : 'pt'); if (e.code === 'Escape' || e.code === 'KeyP') { if (game.mode === 'play') game.mode = 'pause'; else if (game.mode === 'pause') game.mode = 'play'; }
  });
  addEventListener('keyup', e => { const k = MAP[e.code]; if (k) keys[k] = false; });
  const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * 720]; };
  const steer = (x, y) => { const dx = (x - 130) / 60, dy = (y - 590) / 60, m = Math.hypot(dx, dy); stick.x = m > .22 ? dx / Math.max(1, m) : 0; stick.y = m > .22 ? dy / Math.max(1, m) : 0; };
  cv.addEventListener('pointerdown', e => {
    e.preventDefault(); cv.focus(); snd.wake(); game.touch = e.pointerType === 'touch'; const [x, y] = at(e);
    if (game.mode === 'title' || game.mode === 'over') for (const b of game.hit || []) if (x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h) { if (b.id === 'lang') setLang(game.lang === 'pt' ? 'en' : 'pt'); else setMute(!game.muted); return; }
    if (game.mode !== 'play') { tap.ok = true; return; } if (x < W * .5) { stick.id = e.pointerId; stick.ox = x; stick.oy = y; if (Math.hypot(x - 130, y - 590) < 150) { stick.ox = 130; stick.oy = 590; steer(x, y); } } else tap.jump = true;
  });
  cv.addEventListener('pointermove', e => { if (e.pointerId !== stick.id) return; const [x, y] = at(e); steer(130 + x - stick.ox, 590 + y - stick.oy); });
  const off = e => { if (e.pointerId === stick.id) { stick.id = null; stick.x = stick.y = 0; } }; addEventListener('pointerup', off); addEventListener('pointercancel', off); cv.addEventListener('contextmenu', e => e.preventDefault());
  const rest = () => { for (const k in keys) keys[k] = false; if (game.mode === 'play') game.mode = 'pause'; }; addEventListener('blur', rest); document.addEventListener('visibilitychange', () => { if (document.hidden) rest(); });

  // On a slow computer: first simpler cars, then fewer pixels.
  let slow = 0, level = 0; const pace = dt => { if (dt <= 0 || dt >= .1) return; slow = PF.lerp(slow, dt > .024 ? 1 : 0, .02); if (slow > .6 && level < 3) { level++; slow = 0; PF.slices = [18, 10, 8, 6][level]; if (level > 1) { limit = [2, 2, 1, .7][level]; fit(); } } };
  let last = 0; const frame = now => {
    const dt = Math.min(.1, (now - last) / 1000 || 0); last = now; const pad = [...(navigator.getGamepads ? navigator.getGamepads() : [])].find(Boolean); let px = 0, pz = 0;
    if (pad) { px = Math.abs(pad.axes[0]) > .25 ? pad.axes[0] : 0; pz = Math.abs(pad.axes[1]) > .25 ? pad.axes[1] : 0; const b = pad.buttons.some((q, i) => i < 4 && q.pressed); if (b && !pad0.b) { tap.jump = tap.ok = true; } pad0.b = b; }
    game.stick = stick; game.update(dt, { x: (keys.r ? 1 : 0) - (keys.l ? 1 : 0) + stick.x + px, z: (keys.d ? 1 : 0) - (keys.u ? 1 : 0) + stick.y + pz, jump: tap.jump, ok: tap.ok }); tap.jump = tap.ok = false;
    g.setTransform(scale, 0, 0, scale, 0, 0); game.render(g, W); pace(dt); requestAnimationFrame(frame);
  }, pad0 = { b: false };
  const go = () => { PF.warm(); snd.prepare(); requestAnimationFrame(frame); };
  const fonts = document.fonts && document.fonts.load ? Promise.all([document.fonts.load('20px "Lilita One"'), document.fonts.load('800 20px Nunito')]) : Promise.resolve(); Promise.race([fonts, new Promise(r => setTimeout(r, 2500))]).then(go, go);
})();
