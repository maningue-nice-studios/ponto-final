// Ponto Final. Shared helpers: maths, random numbers, canvases and every word in the game.
var PF = {};
PF.TAU = Math.PI * 2;
PF.clamp = (v, a, b) => v < a ? a : v > b ? b : v;
PF.lerp = (a, b, t) => a + (b - a) * t;
PF.damp = (a, b, k, dt) => b + (a - b) * Math.exp(-k * dt);
PF.ease = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
PF.back = t => { t = PF.clamp(t, 0, 1) - 1; return 1 + t * t * (2.7 * t + 1.7); };

// Small seeded generator, so a round can be replayed exactly.
PF.Rng = class {
  constructor(seed) { this.s = (seed >>> 0) || 1; }
  n() { let t = this.s += 0x6D2B79F5; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  r(a, b) { return a + (b - a) * this.n(); }
  i(a, b) { return Math.floor(this.r(a, b + 1)); }
  pick(l) { return l[Math.floor(this.n() * l.length)]; }
};

// Older browsers have no roundRect.
if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) { r = Math.min(+r || 0, Math.abs(w) / 2, Math.abs(h) / 2); this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r); this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath(); };
PF.canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };

// Everything people shout stays in Portuguese, with one word or two of Changana. In English mode a translation sits underneath.
PF.SAY = {
  out:    ['Já volto!', "Back in a second!"],
  order:  ['Pão com badjia, Mama!', 'Bread with badjia, Mama!'],
  serve:  ['Está quentinha!', "It's nice and hot!"],
  full:   ['Vai, vai! Corre!', 'Go, go! Run!'],
  thanks: ['Khanimambo, Mama!', 'Thank you, Mama!'],
  hurry:  ['Zito! Vamos embora!', "Zito! We're leaving!"],
  green:  ['Verde! Corre!', "It's green! Run!"],
  famba:  ['Famba, famba!', 'Go, go!'],
  wait:   ['Espera por mim!', 'Wait for me!'],
  sorry:  ['Desculpa!', 'Sorry!'],
  careful:['Cuidado, pá!', 'Watch out, man!'],
  hungry: ['Então, e as badjias?', 'So where are the badjias?'],
  nice:   ['Maningue nice!', 'Very, very nice!'],
  good:   ['Boa, Zito!', 'Nice one, Zito!'],
  early:  ['Chegou o mata-bicho!', "Breakfast is here!"],
  almost: ['Quase!', 'So close!'],
  bye:    ['Tchau, Zito!', 'Bye, Zito!'],
  yum:    ['Hmm, quentinha!', 'Mmm, still warm!'],
  careca: ['Careca gelada!', 'Cold bald head!'],
  today:  ['Hoje não!', 'Not today!'],
  hat:    ['Obrigado pelo boné!', 'Thanks for the cap!'],
  hey:    ['O meu boné!', 'My cap!'],
  stay:   ['Come comigo, filho.', 'Come and eat with me, son.'],
};
PF.T = {
  pt: {
    sub: 'A corrida do semáforo', play: 'Toca para jogar', keyplay: 'Espaço para jogar',
    how1: 'Salta do chapa', how2: 'Compra pão com badjia', how3: 'Volta antes do verde',
    keys: 'Setas: correr     Espaço: saltar', touch: 'Arrasta à esquerda: correr     Toca à direita: saltar',
    safe: 'Só no jogo! Na rua de verdade, espera sempre no passeio.',
    best: 'Recorde', lights: 'Semáforos', light: 'Semáforo', money: 'MT', jump: 'SALTA!',
    go: 'Vai buscar as badjias!', run: 'CORRE!',
    r3: 'POR UM TRIZ!', r2: 'Que corrida!', r1: 'Sem pressa', r0: 'Sem badjia!',
    driver: 'Uma para o motorista: ele espera por ti', missed: 'O chapa foi-se embora!',
    missed2: 'Mas ainda há badjia.', sooner: 'Da próxima vez, corre mais cedo.', again: 'Outra vez', newbest: 'Novo recorde!', got: 'badjias',
    paused: 'Pausa', hungry2: 'Dois semáforos sem badjia. Os passageiros foram a pé!',
    m: 'som', by: 'Maningue Nice Studios', map: 'Dados do mapa © contribuidores do OpenStreetMap',
  },
  en: {
    sub: 'The red light run', play: 'Tap to play', keyplay: 'Press Space to play',
    how1: 'Jump out of the chapa', how2: 'Buy bread with badjia', how3: 'Get back before green',
    keys: 'Arrows: run     Space: jump', touch: 'Drag on the left: run     Tap on the right: jump',
    safe: 'Only in the game! On a real street, always wait on the pavement.',
    best: 'Best', lights: 'Lights', light: 'Light', money: 'MT', jump: 'JUMP!',
    go: 'Go and get the badjias!', run: 'RUN!',
    r3: 'BY A FINGERTIP!', r2: 'What a run!', r1: 'No rush', r0: 'No badjia!',
    driver: 'One for the driver: he waits for you', missed: 'The chapa left without you!',
    missed2: 'But there is still badjia.', sooner: 'Next time, start running sooner.', again: 'Again', newbest: 'New best!', got: 'badjias',
    paused: 'Paused', hungry2: 'Two lights with no badjia. The passengers walked!',
    m: 'sound', by: 'Maningue Nice Studios', map: 'Map data © OpenStreetMap contributors',
  },
};
