/* =====================================================================
   THE BIRTHDAY PREMIERE - stylebycidd
   Files: index.html + index.css + script.js + photo.jpg + music.mp3
   Keep ALL of them in the SAME folder.
   ===================================================================== */

/* ---------------------------------------------------------------------
   EDIT ONLY THIS BLOCK (everything between CONFIG = { and the closing };)
   --------------------------------------------------------------------- */
const CONFIG = {

  // WHO IS IT FOR
  name: "Momo",
  age: "",                  // optional, e.g. 21 ("" = hide)
  fromName: "Ayan",         // sender name (ticket + end of the letter)
  date: "",                 // optional, e.g. "26 DECEMBER" ("" = hide)

  // MOVIE TEXT
  movieTitle: "THE BIRTHDAY PREMIERE",
  tagline: "One legend. One cake. Zero regrets.",

  // GENRE: "romance" (rose + gold), "action" (red + gold), "comedy" (purple + yellow)
  genre: "romance",

  // TRAILER LINES: leave [] for the default lines. Start a line with # for a BIG gold card.
  trailerLines: [],

  // PHOTO + MUSIC (put both files in the same folder)
  photo: "photo.jpg",
  photoCaption: "The star of the show \u2728",
  photoFocus: "50% 30%",   // which part stays visible when the photo is cropped
  music: "music.mp3",       // "" = no music
  musicLoop: true,
  sound: true,              // little sound effects on/off

  // THE LETTER - each line below is one paragraph (keep the quotes and commas)
  message: [
    "Happy Birthday, Momo! \ud83c\udf82\u2728",
    "Somehow, every year you manage to become even more amazing. You have this beautiful smile, such a kind heart, and a joyful energy that makes everyone around you feel lighter and happier. It's honestly unfair how easily you can turn a bad day into a good one just by being there.",
    "Thank you for being such a close and special person, my favorite person to laugh with, share inside jokes with, and have those late-night talks with. Whether we're making crazy memories or just doing absolutely nothing, everything feels better and more fun when you're around.",
    "You are caring without even trying, you listen like nobody else, and you make people feel valued. That's your real magic, Momo. Never change that.",
    "Today is all about you, so no stress, no overthinking, just cake, laughter, and lots of pampering because you truly deserve the best. I hope this year gives you back all the happiness you give to others, and much more.",
    "Here's to another year of your beautiful smile, your kindness, and all the memories we're yet to make.",
    "Happy Birthday once again, Momo!"
  ],
  signOff: "\u2014",        // small line above the sender name ("" = none)

  // COLORS (optional, "" = use the genre colors)
  colors: { gold: "", accent: "", curtain: [] },

  // small text on the last screen ("" = hide)
  brand: "made with love by stylebycidd"
};
/* ---------------------------------------------------------------------
   DO NOT EDIT BELOW THIS LINE
   --------------------------------------------------------------------- */

(() => {
'use strict';

const $ = id => document.getElementById(id);
const wait = ms => new Promise(r => setTimeout(r, ms));
const rand = (a, b) => a + Math.random() * (b - a);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const vib = ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} };

/* ------------------------------------------------------------------ */
/*  GENRES                                                             */
/* ------------------------------------------------------------------ */
const GENRES = {
  action: {
    gold: '#ffc84a', accent: '#ff3b3b', curtain: ['#3d040e', '#7a0c1f', '#b3182f'],
    lines: ['A birthday film', 'In a world where cake is dangerous...', 'one legend refuses to get older.', '#{name}', '#IT\'S YOUR DAY']
  },
  romance: {
    gold: '#ffd9a0', accent: '#ff5c9a', curtain: ['#4a0f2a', '#8a1b4f', '#c9356f'],
    lines: ['A birthday film', 'Some people make the whole world brighter...', 'and today, the world celebrates one of them.', '#{name}', '#IT\'S YOUR DAY']
  },
  comedy: {
    gold: '#ffe14a', accent: '#7a5cff', curtain: ['#2a0f55', '#4b21a8', '#7a4de0'],
    lines: ['A birthday film', 'Warning: the following person is getting older.', 'Side effects include cake, chaos and zero regrets.', '#{name}', '#IS A YEAR WISER (ALLEGEDLY)']
  }
};
const G = GENRES[CONFIG.genre] || GENRES.action;
const userColors = CONFIG.colors || {};
const theme = {
  gold: userColors.gold || G.gold,
  accent: userColors.accent || G.accent,
  curtain: (userColors.curtain && userColors.curtain.length === 3) ? userColors.curtain : G.curtain
};
(function applyTheme() {
  const r = document.documentElement.style;
  r.setProperty('--gold', theme.gold);
  r.setProperty('--accent', theme.accent);
  r.setProperty('--c1', theme.curtain[0]);
  r.setProperty('--c2', theme.curtain[1]);
  r.setProperty('--c3', theme.curtain[2]);
})();

const fmt = s => String(s)
  .replace(/\{name\}/g, CONFIG.name)
  .replace(/\{age\}/g, CONFIG.age)
  .replace(/\{from\}/g, CONFIG.fromName);

document.title = CONFIG.movieTitle + ' \u00b7 ' + CONFIG.name;

/* ------------------------------------------------------------------ */
/*  SOUND (all synthesized, no files needed)                           */
/* ------------------------------------------------------------------ */
let soundOn = true;                       // master switch (speaker button)
const sfxOn = CONFIG.sound !== false;   // sound effects from CONFIG
let actx = null, lastFW = 0;

function ac() {
  if (!soundOn || !sfxOn) return null;
  try {
    if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume();
  } catch (e) { return null; }
  return actx;
}
function tone(freq, dur, type = 'sine', vol = .12, slide = 0, delay = 0) {
  const a = ac(); if (!a) return;
  const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq + slide), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(a.destination);
  o.start(t); o.stop(t + dur + 0.05);
}
function noise(dur, vol = .2, freq = 1500, delay = 0, type = 'lowpass') {
  const a = ac(); if (!a) return;
  const len = Math.floor(a.sampleRate * dur);
  const buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const s = a.createBufferSource(); s.buffer = buf;
  const f = a.createBiquadFilter(); f.type = type; f.frequency.value = freq;
  const g = a.createGain(), t = a.currentTime + delay;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(a.destination);
  s.start(t);
}
const SFX = {
  tear()     { noise(.4, .3, 3000, 0, 'highpass'); tone(300, .2, 'sawtooth', .05, -200); },
  whoosh()   { noise(.9, .1, 1200, 0, 'bandpass'); },
  curtain()  { noise(2.3, .07, 700); tone(110, 2, 'sine', .05, 20); },
  tick()     { tone(240, .07, 'square', .04); },
  boom()     { tone(80, .6, 'sine', .35, -55); noise(.5, .22, 400); },
  blow()     { noise(.7, .18, 1400, 0, 'bandpass'); },
  chime()    { [784, 988, 1175, 1568].forEach((f, i) => tone(f, .55, 'sine', .11, 0, i * .09)); },
  firework() {
    const n = performance.now(); if (n - lastFW < 90) return; lastFW = n;
    noise(.5, .12, 2200, .02); tone(rand(700, 1100), .3, 'sine', .04, -500);
  }
};

/* ---- background song (music.mp3) ---- */
let bgm = null, bgmStarted = false, fadeTimer = null, bgmTarget = .5;

function initMusic() {
  if (!CONFIG.music || bgm) return;
  bgm = new Audio(CONFIG.music);
  bgm.loop = CONFIG.musicLoop !== false;
  bgm.preload = 'auto';
  bgm.volume = 0;
}

/* smoothly move the song volume (0 - 1) */
function fadeMusic(target) {
  bgmTarget = target;
  if (!bgm) return;
  clearInterval(fadeTimer);
  fadeTimer = setInterval(() => {
    const d = bgmTarget - bgm.volume;
    if (Math.abs(d) < .025) { bgm.volume = bgmTarget; clearInterval(fadeTimer); return; }
    bgm.volume = Math.max(0, Math.min(1, bgm.volume + Math.sign(d) * .02));
  }, 50);
}

function startMusic() {
  if (!CONFIG.music || bgmStarted || !soundOn) return;
  initMusic();
  bgmStarted = true;
  const p = bgm.play();
  if (p && p.catch) p.catch(() => { bgmStarted = false; });
  fadeMusic(bgmTarget);
}

/* phones only allow sound after a touch: the first touch anywhere unlocks it */
window.addEventListener('pointerup', () => { ac(); startMusic(); });

document.addEventListener('visibilitychange', () => {
  if (!bgm || !bgmStarted) return;
  if (document.hidden) bgm.pause();
  else if (soundOn) bgm.play().catch(() => {});
});

$('sound').addEventListener('click', () => {
  soundOn = !soundOn;
  $('sound').textContent = soundOn ? '\ud83d\udd0a' : '\ud83d\udd07';
  if (bgm && bgmStarted) { soundOn ? bgm.play().catch(() => {}) : bgm.pause(); }
  else if (soundOn) startMusic();
  if (soundOn) { ac(); tone(660, .12, 'sine', .08); }
});


/* ------------------------------------------------------------------ */
/*  CANVAS FX : dust, confetti, fireworks, sparkle trail               */
/* ------------------------------------------------------------------ */
const fx = $('fx'), ctx = fx.getContext('2d');
let W = 0, H = 0, DPR = 1;
const P = [];            // particles
const D = [];            // ambient dust
let ts = 1, tsTarget = 1; // time scale (slow-mo)
const COLORS = ['#ffc84a', '#ff4fa3', '#ff3b5c', '#7de3ff', '#b98cff', '#fff4d6', '#8dff9e'];

function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  W = window.innerWidth; H = window.innerHeight;
  fx.width = W * DPR; fx.height = H * DPR;
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  D.length = 0;
  for (let i = 0; i < 46; i++) D.push({ x: rand(0, W), y: rand(0, H), r: rand(.6, 2.2), vx: rand(-.12, .12), vy: rand(-.35, -.05), a: rand(.1, .5), ph: rand(0, 6) });
}
window.addEventListener('resize', resize);
resize();

function add(p) { if (P.length < 900) P.push(p); }

function confetti(x, y, n = 80, power = 1, spread = Math.PI * 2, dir = -Math.PI / 2) {
  for (let i = 0; i < n; i++) {
    const a = dir + (Math.random() - .5) * spread, s = (3 + Math.random() * 9) * power;
    add({
      t: 'c', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, g: .18, drag: .985,
      life: 150 + Math.random() * 110, max: 260, w: 6 + Math.random() * 6, h: 3 + Math.random() * 5,
      r: Math.random() * 6, vr: (Math.random() - .5) * .4, flip: Math.random() * 6, vf: .1 + Math.random() * .2,
      col: COLORS[(Math.random() * COLORS.length) | 0]
    });
  }
}

function launch(x, ty) {
  const col = COLORS[(Math.random() * COLORS.length) | 0], frames = 46;
  add({ t: 'r', x, y: H + 10, vx: rand(-.5, .5), vy: -(H + 10 - ty) / frames, life: frames, max: frames, col });
}

function explode(x, y, col) {
  SFX.firework();
  const heart = Math.random() < .3, n = heart ? 90 : 80, c2 = COLORS[(Math.random() * COLORS.length) | 0];
  if (heart) col = '#ff4fa3';
  for (let i = 0; i < n; i++) {
    let vx, vy;
    if (heart) {
      const t = i / n * Math.PI * 2;
      vx = 16 * Math.pow(Math.sin(t), 3) * .24;
      vy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * .24;
    } else {
      const a = Math.random() * Math.PI * 2, s = rand(1, 6.5);
      vx = Math.cos(a) * s; vy = Math.sin(a) * s;
    }
    add({ t: 's', x, y, px: x, py: y, vx, vy, g: heart ? .03 : .06, drag: .965, life: rand(55, 90), max: 90, col: Math.random() < .7 ? col : c2, size: rand(1.6, 2.8) });
  }
  add({ t: 'g', x, y, vx: 0, vy: 0, life: 12, max: 12, col, size: 90 });
}

function star(x, y, r, rot) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = rot + i * Math.PI / 4, rr = i % 2 ? r * .35 : r;
    ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.closePath(); ctx.fill();
}

function drawDust(dt) {
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = '#ffe9b0';
  for (const d of D) {
    d.x += d.vx * dt * 60; d.y += d.vy * dt * 60; d.ph += dt * 2;
    if (d.y < -5) { d.y = H + 5; d.x = rand(0, W); }
    if (d.x < -5) d.x = W + 5;
    if (d.x > W + 5) d.x = -5;
    ctx.globalAlpha = d.a * (.6 + .4 * Math.sin(d.ph));
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, 6.283); ctx.fill();
  }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
}

function stepParticles(k) {
  for (let i = P.length - 1; i >= 0; i--) {
    const p = P[i];
    p.life -= k;
    if (p.life <= 0) {
      if (p.t === 'r') explode(p.x, p.y, p.col);
      P.splice(i, 1); continue;
    }
    p.px = p.x; p.py = p.y;
    if (p.drag) { const d = Math.pow(p.drag, k); p.vx *= d; p.vy *= d; }
    p.vy += (p.g || 0) * k;
    p.x += p.vx * k; p.y += p.vy * k;
    if (p.vr !== undefined) p.r += p.vr * k;
    if (p.vf !== undefined) p.flip += p.vf * k;

    if (p.t === 'c') {
      const a = Math.min(1, p.life / 60);
      ctx.globalAlpha = a; ctx.globalCompositeOperation = 'source-over';
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.scale(1, Math.cos(p.flip));
      ctx.fillStyle = p.col; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    } else if (p.t === 's') {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = Math.min(1, p.life / (p.max * .5));
      ctx.strokeStyle = p.col; ctx.lineWidth = p.size; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(p.px, p.py); ctx.lineTo(p.x, p.y); ctx.stroke();
    } else if (p.t === 'r') {
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1;
      ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(p.x, p.y, 2.4, 0, 6.283); ctx.fill();
      add({ t: 's', x: p.x, y: p.y, px: p.x, py: p.y, vx: rand(-.3, .3), vy: rand(.5, 1.5), g: .02, drag: .95, life: 18, max: 18, col: '#ffd98a', size: 1.5 });
    } else if (p.t === 'g') {
      ctx.globalCompositeOperation = 'lighter';
      const a = p.life / p.max;
      const gr = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
      gr.addColorStop(0, p.col); gr.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = a * .5; ctx.fillStyle = gr;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, 6.283); ctx.fill();
    } else if (p.t === 't') {
      ctx.globalCompositeOperation = 'lighter';
      const a = p.life / p.max;
      ctx.globalAlpha = a; ctx.fillStyle = p.col;
      star(p.x, p.y, p.size * (.4 + a * .6), p.r);
    }
  }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
}

/* sparkle trail on touch / mouse */
let lastTrail = 0;
window.addEventListener('pointermove', e => {
  const n = performance.now();
  if (n - lastTrail < 28) return;
  lastTrail = n;
  add({ t: 't', x: e.clientX + rand(-6, 6), y: e.clientY + rand(-6, 6), vx: rand(-.4, .4), vy: rand(.2, .9), g: .02, life: 32, max: 32, size: rand(3, 7), col: Math.random() < .5 ? theme.gold : '#ffffff', r: rand(0, 3), vr: .1 });
}, { passive: true });
window.addEventListener('pointerdown', e => {
  for (let i = 0; i < 7; i++) {
    const a = rand(0, 6.28), s = rand(1, 3.4);
    add({ t: 't', x: e.clientX, y: e.clientY, vx: Math.cos(a) * s, vy: Math.sin(a) * s, g: .05, drag: .95, life: 34, max: 34, size: rand(3, 6), col: i % 2 ? theme.gold : '#ff9fd0', r: 0, vr: .15 });
  }
});

/* film grain */
(function grain() {
  const g = $('grain'), gx = g.getContext('2d');
  g.width = g.height = 200;
  const img = gx.createImageData(200, 200);
  setInterval(() => {
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) { const v = Math.random() * 255; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; }
    gx.putImageData(img, 0, 0);
  }, 90);
})();

/* ------------------------------------------------------------------ */
/*  HELPERS                                                            */
/* ------------------------------------------------------------------ */
const app = $('app');
function shake(ms = 450) {
  app.classList.remove('shake'); void app.offsetWidth; app.classList.add('shake');
  setTimeout(() => app.classList.remove('shake'), ms);
}
function flash() {
  const f = $('flash'); f.classList.add('on');
  requestAnimationFrame(() => requestAnimationFrame(() => f.classList.remove('on')));
}

/* ------------------------------------------------------------------ */
/*  SCENE MANAGER                                                      */
/* ------------------------------------------------------------------ */
let currentId = null, currentEl = null;
const ENTER = {};
function goTo(id) {
  const next = $('s-' + id);
  if (currentEl) currentEl.classList.remove('active');
  currentEl = next; currentId = id;
  next.classList.add('active');
  fadeMusic({ ticket: .5, theater: .4, cake: .9, photo: .8, letter: .7 }[id] || .6);
  if (ENTER[id]) ENTER[id]();
}

/* ------------------------------------------------------------------ */
/*  SCENE 1 : TICKET                                                   */
/* ------------------------------------------------------------------ */
ENTER.ticket = () => {
  $('presents').textContent = CONFIG.fromName ? CONFIG.fromName + ' presents' : 'A BIRTHDAY FILM';
  $('tTitle').textContent = CONFIG.movieTitle;
  $('tName').textContent = CONFIG.name;
  const seat = 'ABCDEFGH'[(Math.random() * 8) | 0] + (1 + ((Math.random() * 18) | 0));
  $('tMeta').textContent = [CONFIG.age ? 'AGE ' + CONFIG.age : '', CONFIG.date, 'SEAT ' + seat].filter(Boolean).join('  \u00b7  ');
  $('tNo').textContent = 'N\u00ba ' + String((Math.random() * 9000 + 1000) | 0);
};

(function setupTicket() {
  const ticket = $('ticket'), stub = $('stub');
  let down = false, torn = false, moved = false, sx = 0, dx = 0;

  ticket.addEventListener('pointerdown', e => {
    if (torn) return;
    down = true; moved = false; sx = e.clientX; dx = 0;
    stub.style.transition = 'none';
    try { ticket.setPointerCapture(e.pointerId); } catch (err) {}
  });
  ticket.addEventListener('pointermove', e => {
    if (!down || torn) return;
    dx = Math.max(0, e.clientX - sx);
    if (dx > 6) moved = true;
    stub.style.transform = 'translate(' + dx + 'px,' + (-dx * .12) + 'px) rotate(' + (dx * .12) + 'deg)';
    if (dx > 110) tear();
  });
  const up = () => {
    if (!down || torn) return;
    down = false;
    if (!moved) { tear(); return; }
    stub.style.transition = 'transform .5s cubic-bezier(.2,1.6,.4,1)';
    stub.style.transform = '';
  };
  ticket.addEventListener('pointerup', up);
  ticket.addEventListener('pointercancel', up);

  function tear() {
    if (torn) return;
    torn = true; down = false;
    SFX.tear(); vib(60); shake(500);
    stub.style.transition = 'transform .9s cubic-bezier(.4,0,1,1),opacity .9s';
    stub.style.transform = 'translate(' + window.innerWidth + 'px,-60vh) rotate(80deg)';
    stub.style.opacity = 0;
    ticket.classList.add('torn');
    confetti(window.innerWidth / 2, window.innerHeight * .45, 60, .8);
    startMusic();
    setTimeout(flash, 650);
    setTimeout(() => goTo('theater'), 950);
  }
})();

/* ------------------------------------------------------------------ */
/*  SCENE 2 : THEATER + TRAILER                                        */
/* ------------------------------------------------------------------ */
let skipped = false;

ENTER.theater = async () => {
  skipped = false;
  const s = $('s-theater'), card = $('card');
  s.classList.remove('open');
  card.className = 'card';
  SFX.whoosh();
  await wait(1100); if (skipped) return;
  s.classList.add('open'); SFX.curtain();
  await wait(2900); if (skipped) return;

  const lines = (CONFIG.trailerLines && CONFIG.trailerLines.length) ? CONFIG.trailerLines : G.lines;
  const cards = lines.map(l => {
    const big = l.charAt(0) === '#';
    const text = esc(fmt(big ? l.slice(1) : l));
    return { big, html: big ? '<span class="big">' + text + '</span>' : '<span>' + text + '</span>' };
  });
  cards.push({
    big: true, last: true,
    html: '<span class="big">' + esc(fmt(CONFIG.movieTitle)) + '</span>' + (CONFIG.tagline ? '<em>' + esc(fmt(CONFIG.tagline)) + '</em>' : '')
  });

  for (const c of cards) {
    card.className = 'card';
    card.innerHTML = c.html;
    void card.offsetWidth;
    card.classList.add('show');
    if (c.big) { shake(500); SFX.boom(); flash(); vib(40); } else { SFX.tick(); }
    await wait(c.last ? 3200 : (c.big ? 2300 : 1900)); if (skipped) return;
    card.classList.add('out');
    await wait(450); if (skipped) return;
  }
  goTo('cake');
};

$('skip').addEventListener('click', () => {
  if (skipped) return;
  skipped = true;
  goTo('cake');
});

/* ------------------------------------------------------------------ */
/*  SCENE 3 : CAKE                                                     */
/* ------------------------------------------------------------------ */
let blown = false;

ENTER.cake = () => {
  $('hbName').textContent = CONFIG.name;
  $('s-cake').classList.add('cake-on');
  setTimeout(SFX.chime, 900);
  setTimeout(() => { if (!blown) $('cakeHint').classList.add('show'); }, 2300);
};

function blow() {
  if (blown || currentId !== 'cake') return;
  blown = true;
  SFX.blow(); vib(80);
  $('cake').classList.add('blown');
  $('cakeHint').classList.remove('show');
  setTimeout(() => {
    flash(); shake(700); SFX.boom(); SFX.chime();
    const r = $('cake').getBoundingClientRect();
    confetti(r.left + r.width / 2, r.top + r.height * .2, 160, 1.1);
    confetti(0, H * .7, 70, 1, 1.1, -Math.PI / 4);
    confetti(W, H * .7, 70, 1, 1.1, -Math.PI * .75);
    tsTarget = .3;
    setTimeout(() => { tsTarget = 1; }, 2600);
    $('hb').classList.add('show');
  }, 450);
  setTimeout(() => launch(W * .25, H * .25), 900);
  setTimeout(() => launch(W * .75, H * .3), 1300);
  setTimeout(() => floatEmoji(['\ud83c\udf88', '\ud83c\udf88', '\ud83c\udf89', '\u2728', '\ud83d\udc96'], $('s-cake'), 12), 1400);
  setTimeout(() => $('cakeNext').classList.add('show'), 3400);
}
$('cakeWrap').addEventListener('click', blow);
$('cakeNext').addEventListener('click', () => goTo('photo'));

/* ------------------------------------------------------------------ */
/*  SCENE 4 : THE PHOTO                                                */
/* ------------------------------------------------------------------ */
function floatEmoji(list, host, count = 14, sizeMin = 26, sizeMax = 54) {
  for (let i = 0; i < count; i++) {
    setTimeout(() => {
      const b = document.createElement('div');
      b.className = 'floaty';
      b.textContent = list[(Math.random() * list.length) | 0];
      b.style.left = rand(2, 92) + 'vw';
      b.style.fontSize = rand(sizeMin, sizeMax) + 'px';
      b.style.animationDuration = rand(6, 10) + 's';
      host.appendChild(b);
      setTimeout(() => b.remove(), 11000);
    }, i * 260);
  }
}

let photoTimer = null;

ENTER.photo = () => {
  $('phName').textContent = CONFIG.name;
  $('pcap').textContent = fmt(CONFIG.photoCaption || '');
  const img = $('photo'), fb = $('phFallback');
  if (CONFIG.photo) {
    img.style.objectPosition = CONFIG.photoFocus || '50% 30%';
    img.onload = () => { fb.style.display = 'none'; img.style.display = 'block'; };
    img.onerror = () => { img.style.display = 'none'; fb.style.display = 'grid'; };
    img.src = CONFIG.photo;
  }
  SFX.whoosh();
  setTimeout(SFX.chime, 1500);
  setTimeout(() => { if (currentId === 'photo') confetti(W / 2, H * .42, 50, .7); }, 1700);

  clearInterval(photoTimer);
  photoTimer = setInterval(() => {
    if (currentId !== 'photo') { clearInterval(photoTimer); return; }
    const r = $('pframe').getBoundingClientRect();
    for (let i = 0; i < 2; i++) {
      add({ t: 't', x: r.left + rand(-16, r.width + 16), y: r.top + rand(-16, r.height + 16), vx: rand(-.3, .3), vy: rand(-.7, -.1), g: -.004, life: 50, max: 50, size: rand(3, 8), col: Math.random() < .6 ? theme.gold : '#ffffff', r: rand(0, 3), vr: .08 });
    }
    if (Math.random() < .3) floatEmoji(['\ud83d\udc96', '\ud83d\udc9b', '\u2728', '\ud83c\udf80'], $('s-photo'), 1, 24, 44);
  }, 280);

  setTimeout(() => $('photoNext').classList.add('show'), 3600);
};

/* tilt with your finger, tap the photo for a surprise */
(function setupPhoto() {
  const f = $('pframe');
  const tilt = (rx, ry) => { f.style.setProperty('--rx', rx + 'deg'); f.style.setProperty('--ry', ry + 'deg'); };
  window.addEventListener('pointermove', e => {
    if (currentId !== 'photo') return;
    tilt(((e.clientY / H) - .5) * -16, ((e.clientX / W) - .5) * 20);
  }, { passive: true });
  window.addEventListener('pointerup', () => tilt(0, 0));
  f.addEventListener('click', () => {
    f.classList.remove('pop'); void f.offsetWidth; f.classList.add('pop');
    SFX.tick(); vib(30);
    const r = f.getBoundingClientRect();
    confetti(r.left + r.width / 2, r.top + r.height / 2, 36, .7);
    floatEmoji(['\ud83d\udc96', '\ud83d\udc96', '\ud83d\udc9b', '\ud83e\udd70'], $('s-photo'), 6, 28, 50);
  });
})();

$('photoNext').addEventListener('click', () => goTo('letter'));

/* ------------------------------------------------------------------ */
/*  SCENE 5 : THE LETTER + MAKE A WISH                                 */
/* ------------------------------------------------------------------ */
let wished = false;

function getParagraphs() {
  const raw = CONFIG.message;
  const list = Array.isArray(raw) ? raw : String(raw || '').split(/\n+/);
  return list.map(s => fmt(String(s).trim())).filter(Boolean);
}

ENTER.letter = () => {
  $('lName').textContent = CONFIG.name;
  $('weName').textContent = CONFIG.name;
  $('brand').textContent = CONFIG.brand || '';

  const paras = getParagraphs();
  $('paras').innerHTML = paras.map(p =>
    '<p class="para">' + p.split(/\s+/).map((w, i) =>
      '<span class="w" style="--i:' + i + '">' + esc(w) + '</span>').join(' ') + '</p>'
  ).join('');
  $('sign').innerHTML = CONFIG.fromName
    ? (CONFIG.signOff ? '<span>' + esc(CONFIG.signOff) + '</span>' : '') + '<b>' + esc(CONFIG.fromName) + '</b>'
    : '';

  const sc = $('letterScroll'), paper = $('paper');
  const els = Array.prototype.slice.call(document.querySelectorAll('#paras .para'));
  let touched = false, rushed = false, ended = false;
  sc.addEventListener('touchstart', () => { touched = true; }, { passive: true });
  sc.addEventListener('wheel', () => { touched = true; }, { passive: true });

  /* keep the newest line in view (until you scroll yourself) */
  const follow = el => {
    if (touched) return;
    const r = el.getBoundingClientRect(), s = sc.getBoundingClientRect();
    const over = r.bottom - s.bottom + 36;
    if (over > 0) sc.scrollBy({ top: over, behavior: 'smooth' });
  };
  const finish = () => {
    if (ended) return;
    ended = true;
    $('sign').classList.add('in');
    $('wishBtn').classList.add('show');
    follow($('wishBtn'));
    SFX.chime();
  };

  /* tap the letter to show everything at once */
  paper.addEventListener('click', e => {
    if (e.target.closest('button') || ended) return;
    rushed = true;
    paper.classList.add('all');
    els.forEach(p => p.classList.add('in'));
    setTimeout(finish, 350);
  });

  (async () => {
    await wait(1900);
    for (const p of els) {
      if (rushed || currentId !== 'letter') break;
      p.classList.add('in');
      follow(p);
      SFX.tick();
      await wait(p.querySelectorAll('.w').length * 45 + 900);
    }
    if (!rushed) finish();
  })();
};

function makeWish() {
  if (wished) return;
  wished = true;
  SFX.chime(); vib(80); flash();
  $('s-letter').classList.add('done');
  $('wishEnd').classList.add('show');
  let n = 0;
  const iv = setInterval(() => {
    launch(rand(.12, .88) * W, rand(.12, .5) * H);
    if (++n > 26) clearInterval(iv);
  }, 340);
  confetti(W / 2, H * .6, 120, 1.2);
  floatEmoji(['\ud83c\udf88', '\ud83c\udf88', '\ud83d\udc96', '\u2b50', '\ud83c\udf80', '\u2728'], $('s-letter'), 26);
}
$('wishBtn').addEventListener('click', makeWish);
$('replay').addEventListener('click', () => location.reload());

/* ------------------------------------------------------------------ */
/*  MAIN LOOP                                                          */
/* ------------------------------------------------------------------ */
let last = performance.now();
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000);
  last = now;
  ts += (tsTarget - ts) * Math.min(1, dt * 6);
  const k = dt * 60 * ts;
  ctx.clearRect(0, 0, W, H);
  drawDust(dt);
  stepParticles(k);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

/* ---- start ---- */
goTo('ticket');

})();
