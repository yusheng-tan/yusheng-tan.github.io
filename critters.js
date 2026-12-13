// Sky and ground critters, using Terraria's own sprites (from terraria.wiki.gg) and motion modelled on
// the game's AI: harpies and the demon eye swoop on inertia, birds,
// butterflies, a dragonfly and a pixie cross the sky, fireflies drift at night, and on the grass slimes hop and critters wander. Pure decoration on two aria-hidden canvases; with reduced motion
// they are drawn once and stay still.
(() => {
  const sky = document.querySelector('.sky-critters');
  const ground = document.querySelector('.ground-critters');
  if (!sky || !ground || !sky.getContext) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fireflyColour = getComputedStyle(document.documentElement).getPropertyValue('--color-firefly').trim();

  // at dawn, dusk and night the clouds and trees take the light's colour. A CSS filter would do it,
  // but on eighteen drifting clouds the browser re-runs the filter for every one on every frame, so
  // the same colour matrices (the filter functions' own, from the Filter Effects spec) are baked into
  // the pictures once, and the filter is dropped
  const TINT = {
    dawn: [['sepia', 0.2], ['saturate', 1.4], ['hue', -30]],
    dusk: [['sepia', 0.35], ['saturate', 1.5], ['hue', -20], ['bright', 0.9]],
    night: [['bright', 0.5], ['saturate', 0.6]],
  }[document.documentElement.dataset.sky];
  function matrix([op, v]) {
    if (op === 'bright') return [v, 0, 0, 0, v, 0, 0, 0, v];
    if (op === 'sepia') { const a = 1 - v;
      return [0.393 + 0.607 * a, 0.769 - 0.769 * a, 0.189 - 0.189 * a, 0.349 - 0.349 * a, 0.686 + 0.314 * a, 0.168 - 0.168 * a, 0.272 - 0.272 * a, 0.534 - 0.534 * a, 0.131 + 0.869 * a]; }
    if (op === 'saturate') return [0.213 + 0.787 * v, 0.715 - 0.715 * v, 0.072 - 0.072 * v, 0.213 - 0.213 * v, 0.715 + 0.285 * v, 0.072 - 0.072 * v, 0.213 - 0.213 * v, 0.715 - 0.715 * v, 0.072 + 0.928 * v];
    const c = Math.cos(v * Math.PI / 180), s = Math.sin(v * Math.PI / 180);
    return [0.213 + c * 0.787 - s * 0.213, 0.715 - c * 0.715 - s * 0.715, 0.072 - c * 0.072 + s * 0.928,
      0.213 - c * 0.213 + s * 0.143, 0.715 + c * 0.285 + s * 0.140, 0.072 - c * 0.072 - s * 0.283,
      0.213 - c * 0.213 - s * 0.787, 0.715 - c * 0.715 + s * 0.715, 0.072 + c * 0.928 + s * 0.072];
  }
  function bake(im) {
    const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight;
    const g = c.getContext('2d'); g.drawImage(im, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height), px = d.data, ms = TINT.map(matrix);
    for (let i = 0; i < px.length; i += 4) {
      if (!px[i + 3]) continue;
      let r = px[i], gr = px[i + 1], b = px[i + 2];
      for (const m of ms) {
        const R = m[0] * r + m[1] * gr + m[2] * b, G2 = m[3] * r + m[4] * gr + m[5] * b, B = m[6] * r + m[7] * gr + m[8] * b;
        r = Math.min(255, Math.max(0, R)); gr = Math.min(255, Math.max(0, G2)); b = Math.min(255, Math.max(0, B));
      }
      px[i] = r; px[i + 1] = gr; px[i + 2] = b;
    }
    g.putImageData(d, 0, 0);
    im.src = c.toDataURL(); im.classList.add('baked');
  }
  if (TINT) for (const im of document.querySelectorAll('img.cloud, img.tree')) {
    if (im.complete && im.naturalWidth) bake(im); else im.addEventListener('load', () => bake(im), { once: true });
  }

  // sprite sheets: frames side by side, every sprite faces left as in the game's textures
  const SHEETS = {
    harpy: [6, 'harpy'], merchant: [16, 'merchant-walk'], traveller: [14, 'traveller'], bunny: [7, 'bunny'],
    green: [2, 'green-slime'], duck: [8, 'duck'], squirrel: [5, 'squirrel'], turtle: [7, 'turtle'],
    snail: [4, 'snail'], cat: [1, 'cat'], dog: [1, 'dog'], heart: [1, 'heart'],
    bird: [4, 'bird'], bluejay: [4, 'blue-jay'], cardinal: [4, 'cardinal'], monarch: [3, 'monarch'],
    sulphur: [3, 'sulphur'], dragonfly: [4, 'dragonfly'], pixie: [4, 'pixie'], eye: [2, 'demon-eye'],
  };
  // the page hands over a version for the sprite folder, so new art never comes from cache
  const spriteVersion = (document.currentScript && document.currentScript.dataset.v) || '';
  // the page's own art and the holiday sprites live in img/world: the player, and whatever
  // today's holiday (window.SEASON, from seasons.js) puts on the grass, on heads and in the sky
  const SEASON = window.SEASON || null;
  const WORLD = { player: [1, 'player'], board: [1, 'player-board'], zenith: [1, 'zenith'], sword: [1, 'flying-sword'] };
  // the guests who live along the ground, drawn in the game's manner by imgsrc/make_cast.py, from the
  // snow at the left end to the desert at the right
  const GUESTS = ['wolverine', 'eleven', 'harry', 'professorx', 'reborn', 'zoro', 'hanli', 'kiki', 'haku', 'rem', 'ram', 'rocket', 'deadpool', 'scofield', 'sheldon', 'chandler', 'daenerys', 'jotaro', 'dio', 'yui', 'goku', 'roshi', 'soldierboy', 'fengge', 'yongge', 'xushifu'];
  for (const k of GUESTS) WORLD[k] = [1, k];
  // the game's Christmas trees twinkle: their sheets hold the wiki's four frames side by side
  const PROP_FRAMES = { 'christmas-tree': 4, 'christmas-tree-lights': 4 };
  if (SEASON) for (const k of [...(SEASON.props || []), ...(SEASON.kites || []), SEASON.hats].filter(Boolean)) WORLD[k] = [PROP_FRAMES[k] || 1, k];
  const img = {};
  const sheetLoad = (dir, key, frames, file) => new Promise((done) => {
    const im = new Image();
    im.onload = () => { img[key] = { im, frames, w: im.width / frames, h: im.height }; done(); };
    im.onerror = done;
    im.src = `img/${dir}/${file}.png${spriteVersion ? '?v=' + spriteVersion : ''}`;
  });
  const load = [...Object.entries(SHEETS).map(([key, [frames, file]]) => sheetLoad('critters', key, frames, file)),
    ...Object.entries(WORLD).map(([key, [frames, file]]) => sheetLoad('world', key, frames, file))];
  // the canvases hold one pixel per art pixel and the browser scales them up crisp, so a frame
  // fills `px` squared fewer pixels than the screen shows (16 times fewer at 4x)
  function fit(cv, w, h, px) {
    cv.width = Math.ceil(w / px); cv.height = Math.ceil(h / px);
    cv.style.width = cv.width * px + 'px'; cv.style.height = cv.height * px + 'px';
    const g = cv.getContext('2d');
    g.setTransform(1 / px, 0, 0, 1 / px, 0, 0);
    g.imageSmoothingEnabled = false;
    g.px = px;
    return g;
  }
  // clear the whole backing store: a canvas is sized up to whole pixels, so clearing just w x h in
  // page pixels leaves its last row or column half cleared, and the feet drawn there build up
  // into a thin dark line along the grass
  function wipe(g) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, g.canvas.width, g.canvas.height); g.restore(); }
  const rand = (a, b) => a + Math.random() * (b - a);
  // the page-wide scale set in the head; sprites follow it in half steps so their pixels stay even
  const zoom = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--zoom')) || 1;
  const half = (v) => Math.max(1, Math.round(v * 2) / 2);
  // one scale for every critter, sky and ground alike, so their sizes compare as in the game:
  // 1.5x on wide screens (each art pixel exactly 3 px), 1x on phones
  const unitScale = () => (innerWidth >= 768 ? half(1.5 * zoom()) : 1);
  // positions land on whole art pixels
  const snap = (g, v) => Math.round(v / g.px) * g.px;

  // draw frame `i` of a sheet centred on (x, y); `right` mirrors it to face right
  function draw(g, key, i, x, y, right, scale = 1, crop = 0, turn = 1) {
    const s = img[key]; if (!s) return;
    const w = s.w * scale, h = s.h * scale;
    g.save();
    g.translate(snap(g, x), snap(g, y));
    if (right || turn !== 1) g.scale((right ? -1 : 1) * turn, 1);
    // crop leaves off the top rows, for a holiday hat that takes the place of the sprite's own
    g.drawImage(s.im, (i % s.frames) * s.w, crop, s.w, s.h - crop, -Math.round(s.w / 2) * scale, (crop - Math.round(s.h / 2)) * scale, w, h - crop * scale);
    g.restore();
  }

  // ── sky ──
  let sctx, VW, VH, zones, hudBottom, panel, SCALE, wide;
  const fliers = [];

  function layoutSky() {
    VW = innerWidth; VH = innerHeight;
    SCALE = unitScale();
    sctx = fit(sky, VW, VH, SCALE);
    const p = document.querySelector('.panel').getBoundingClientRect();
    panel = { l: p.left - 12, r: p.right + 12 };
    hudBottom = document.querySelector('.hud').getBoundingClientRect().bottom;
    const pad = 40;
    zones = [];
    if (panel.l - 2 * pad > 40) zones.push([pad, panel.l - pad]);
    if (VW - panel.r - 2 * pad > 40) zones.push([panel.r + pad, VW - pad]);
    wide = zones.length > 0;
    // no room beside the panels (phones): rest just off screen between visits
    if (!wide) zones.push([-160, -120], [VW + 120, VW + 160]);
  }
  const skyTop = () => Math.max(hudBottom + 50, 70);
  // stay in the sky: above the grass once the ground scrolls into view
  const skyFloor = () => Math.max(skyTop() + 80, Math.min(VH - 70, ground.parentElement.getBoundingClientRect().top - 90));

  // Wanderers (harpy, demon eye) use the game's bat-style flight: accelerate toward a point with
  // little braking, overshoot, swing back. On wide screens they roam a side margin; on phones they
  // rest off screen and now and then fly across.
  function waypoint(f) {
    if (!wide) {
      const z = f.x < VW / 2 ? zones[1] : zones[0];
      f.tx = rand(z[0], z[1]);
      f.ty = rand(skyTop(), VH * 0.7);
      f.until = performance.now() + rand(14000, 28000);
      return;
    }
    let z = zones.find(([a, b]) => f.x >= a - 120 && f.x <= b + 120) || zones[Math.floor(Math.random() * zones.length)];
    if (Math.random() < 0.08) z = zones[Math.floor(Math.random() * zones.length)];
    f.tx = rand(z[0], z[1]);
    f.ty = rand(skyTop(), skyFloor());
    f.until = performance.now() + rand(3500, 7000);
  }
  function makeWanderer(key) {
    return { kind: 'wander', key, x: 0, y: 0, vx: 0, vy: 0, right: false, accel: 170, max: 110, flap: Math.random() * 6 };
  }
  // fireflies come out at night, as in the game: a glowing speck that drifts slowly and blinks
  function makeFirefly() {
    return { ...makeWanderer('firefly'), accel: 30, max: 22, glow: Math.random() * 6 };
  }
  // speeds are per unit of scale, so bigger critters keep the same pace relative to their size
  function pace(f) {
    if (f.kind === 'wander') { f.accelS = f.accel * SCALE; f.maxS = f.max * SCALE; }
  }

  // Critters crossing the sky, each with its own way of flying: birds flap straight across with
  // a gentle rise and fall, butterflies flutter slowly and unevenly, the dragonfly darts and
  // hovers, the pixie drifts on long waves.
  const CROSSERS = [
    { key: 'bird', fly: 'bird', speed: 95, fps: 10, phone: true },
    { key: 'bluejay', fly: 'bird', speed: 110, fps: 10 },
    { key: 'cardinal', fly: 'bird', speed: 100, fps: 10 },
    { key: 'monarch', fly: 'butterfly', speed: 34, fps: 8, phone: true },
    { key: 'sulphur', fly: 'butterfly', speed: 30, fps: 8 },
    { key: 'dragonfly', fly: 'dart', speed: 230, fps: 20 },
    { key: 'pixie', fly: 'drift', speed: 55, fps: 8, night: true },
  ];
  function makeCrosser(c) {
    return { kind: 'cross', ...c, x: -999, y: 0, hidden: true, wait: rand(0.5, wide ? 9 : 14), frame: 0 };
  }
  function launch(c) {
    c.dir = Math.random() < 0.5 ? 1 : -1;
    c.x = c.dir > 0 ? -40 : VW + 40;
    c.base = rand(skyTop(), skyTop() + (skyFloor() - skyTop()) * 0.8);
    c.y = c.base; c.phase = Math.random() * 6; c.hidden = false; c.mode = 'dash'; c.left = 0; c.vy = 0;
  }
  function stepCrosser(c, dt, t) {
    if (c.hidden) { c.wait -= dt; if (c.wait <= 0) launch(c); return; }
    c.frame += dt * c.fps;
    const S = SCALE;
    if (c.fly === 'bird') {
      c.x += c.dir * c.speed * S * dt;
      c.y = c.base + Math.sin(c.x / (90 * S) + c.phase) * 10 * S;
    } else if (c.fly === 'butterfly') {
      c.x += c.dir * c.speed * S * dt * (0.6 + 0.8 * Math.abs(Math.sin(t / 900 + c.phase)));
      c.y = c.base + (Math.sin(t / 420 + c.phase) * 18 + Math.sin(t / 160 + c.phase * 2) * 5) * S;
    } else if (c.fly === 'dart') {
      c.left -= dt;
      if (c.left <= 0) {
        c.mode = c.mode === 'dash' ? 'hover' : 'dash';
        c.left = c.mode === 'dash' ? rand(0.2, 0.45) : rand(0.4, 1.1);
        c.vy = rand(-70, 70);
      }
      if (c.mode === 'dash') { c.x += c.dir * c.speed * S * dt; c.y += c.vy * S * dt; }
      else c.y += Math.sin(t / 60) * 0.4 * S;
      c.y = Math.max(skyTop(), Math.min(skyFloor(), c.y));
    } else {
      c.x += c.dir * c.speed * S * dt;
      c.y = c.base + Math.sin(t / 650 + c.phase) * 30 * S;
    }
    if (c.x < -80 || c.x > VW + 80) { c.hidden = true; c.wait = wide ? rand(4, 14) : rand(12, 26); }
  }

  function stepWanderer(f, dt, t) {
    if (t > f.until || (wide && Math.hypot(f.tx - f.x, f.ty - f.y) < 30)) waypoint(f);
    const dx = f.tx - f.x, dy = f.ty - f.y, d = Math.hypot(dx, dy) || 1;
    pace(f);
    f.vx += dx / d * f.accelS * dt;
    f.vy += dy / d * f.accelS * dt;
    const drag = d < 60 ? 1.6 : 0.35;
    f.vx -= f.vx * drag * dt; f.vy -= f.vy * drag * dt;
    const sp = Math.hypot(f.vx, f.vy);
    if (sp > f.maxS) { f.vx *= f.maxS / sp; f.vy *= f.maxS / sp; }
    f.x += f.vx * dt; f.y += f.vy * dt;
    f.flap += dt * 12.5;
    if (f.vx > 12) f.right = true; else if (f.vx < -12) f.right = false;
  }
  function stepFlier(f, dt, t) {
    if (f.kind === 'cross') stepCrosser(f, dt, t);
    else stepWanderer(f, dt, t);
  }
  function drawFlier(f) {
    if (f.hidden) return;
    if (f.kite) { drawKite(f); return; }
    if (f.kind === 'cross') { draw(sctx, f.key, Math.floor(f.frame), f.x, f.y, f.dir > 0, SCALE); return; }
    if (f.key === 'firefly') {
      const a = Math.max(0, Math.sin(f.glow + performance.now() / 700));
      if (!a) return;
      const x = snap(sctx, f.x), y = snap(sctx, f.y), u = 2 * SCALE;
      sctx.fillStyle = fireflyColour;
      sctx.globalAlpha = 0.25 * a; sctx.fillRect(x - u, y - u, 3 * u, 3 * u);
      sctx.globalAlpha = a; sctx.fillRect(x, y, u, u);
      sctx.globalAlpha = 1;
      return;
    }
    if (f.key === 'eye') {
      // the demon eye turns to look where it flies (its texture looks left)
      const s = img.eye; if (!s) return;
      const a = Math.atan2(f.vy, f.vx) + Math.PI;
      sctx.save(); sctx.translate(snap(sctx, f.x), snap(sctx, f.y)); sctx.rotate(a);
      sctx.drawImage(s.im, (Math.floor(f.flap / 2) % s.frames) * s.w, 0, s.w, s.h, -s.w * SCALE / 2, -s.h * SCALE / 2, s.w * SCALE, s.h * SCALE);
      sctx.restore();
      return;
    }
    draw(sctx, f.key, Math.floor(f.flap), f.x, f.y, f.right, SCALE);
  }
  function place(f) {
    if (f.kind !== 'wander') return;
    const z = zones[Math.floor(Math.random() * zones.length)];
    f.x = rand(z[0], z[1]); f.y = rand(skyTop(), VH - 100);
    waypoint(f);
  }


  // ── weather and holiday effects in the sky ──
  // Chicago's weather (hud.js sets data-weather): snow drifts, rain and storms streak down, a storm
  // flashes now and then. Holidays add hearts, petals or leaves, fireworks and kites. Fewer on
  // phones, where the sky lies over the text, and none of the busy ones there.
  const root = document.documentElement;
  const specks = [];
  let flash = 0, nextFlash = 0;
  const FALL = { heart: ['#ff6fa0', '#e0507f'], petal: ['#f7c6d9', '#ffd9e6', '#f6f3ec'], leaf: ['#e0902a', '#c4631a', '#d9452a', '#e8b030'] };
  function wantSpecks() {
    const w = root.dataset.weather;
    const want = { snow: wide ? 90 : 18, rain: wide ? 120 : 0, storm: wide ? 170 : 0 }[w] || 0;
    const fall = SEASON && SEASON.fall ? (wide ? 24 : 6) : 0;
    return { w, want, fall };
  }
  function makeSpeck(kind, top) {
    const sp = { kind, x: rand(0, VW), y: top ? rand(-VH, 0) : rand(0, VH), ph: Math.random() * 6 };
    if (kind === 'snow') { sp.vy = rand(26, 52); sp.size = Math.random() < 0.35 ? 3 : 2; }
    else if (kind === 'rain' || kind === 'storm') { sp.vy = rand(520, 700); sp.len = Math.random() < 0.5 ? 5 : 7; }
    else { sp.vy = rand(18, 34); sp.col = FALL[kind][Math.floor(Math.random() * FALL[kind].length)]; }
    return sp;
  }
  function stepSpecks(dt, t) {
    const { w, want, fall } = wantSpecks();
    const kinds = [[w, want], [SEASON && SEASON.fall, fall]];
    for (const [k, n] of kinds) {
      if (!k) continue;
      let have = 0;
      for (const sp of specks) if (sp.kind === k) have++;
      for (; have < n; have++) specks.push(makeSpeck(k, false));
    }
    const S = SCALE;
    for (let i = specks.length - 1; i >= 0; i--) {
      const sp = specks[i];
      const live = sp.kind === w ? want : sp.kind === (SEASON && SEASON.fall) ? fall : 0;
      sp.y += sp.vy * S * dt;
      if (sp.kind === 'rain' || sp.kind === 'storm') sp.x -= sp.vy * 0.12 * S * dt;
      else sp.x += Math.sin(t / 900 + sp.ph) * 14 * S * dt;
      if (sp.y > VH + 10 || sp.x < -20) {
        // a speck that has fallen through goes back to the top, unless there are now too many
        let same = 0; for (const o of specks) if (o.kind === sp.kind) same++;
        if (same > live) { specks.splice(i, 1); continue; }
        sp.y = -10; sp.x = rand(0, VW + 60);
      }
    }
    if (w === 'storm' && wide) {
      if (t > nextFlash) { flash = 0.12; nextFlash = t + rand(6000, 16000); }
      flash = Math.max(0, flash - dt * 0.6);
    } else flash = 0;
  }
  function drawSpecks() {
    const u = SCALE;
    for (const sp of specks) {
      const x = snap(sctx, sp.x), y = snap(sctx, sp.y);
      if (sp.kind === 'snow') {
        const z = sp.size * u;
        sctx.fillStyle = 'rgba(120, 150, 190, 0.45)'; sctx.fillRect(x + u, y + u, z, z);
        sctx.fillStyle = '#f7faff'; sctx.fillRect(x, y, z, z);
      }
      else if (sp.kind === 'rain' || sp.kind === 'storm') {
        sctx.fillStyle = 'rgba(190, 215, 255, 0.55)';
        for (let k = 0; k < sp.len; k++) sctx.fillRect(x - k * 0.5 * u, y + k * 2 * u, 2 * u, 2 * u);
      } else if (sp.kind === 'heart') {
        sctx.fillStyle = sp.col; const p = 2 * u;
        sctx.fillRect(x, y, p, p); sctx.fillRect(x + 2 * p, y, p, p);
        sctx.fillRect(x - p, y + p, 5 * p, p); sctx.fillRect(x, y + 2 * p, 3 * p, p); sctx.fillRect(x + p, y + 3 * p, p, p);
      } else {
        const tilt = Math.sin(performance.now() / 300 + sp.ph) > 0;
        sctx.fillStyle = sp.col; const p = 2 * u;
        sctx.fillRect(x, y, tilt ? 2 * p : p, tilt ? p : 2 * p);
      }
    }
    if (flash > 0) { sctx.fillStyle = `rgba(255, 255, 255, ${flash})`; sctx.fillRect(0, 0, VW, VH); }
  }

  // fireworks on the holidays that have them: a rocket climbs in the open sky beside the panels and
  // bursts into falling sparks, as the game's fireworks do
  const rockets = [], sparks = [];
  let nextRocket = 0;
  function stepFireworks(dt, t) {
    if (!(SEASON && SEASON.fireworks) || !wide) return;
    if (t > nextRocket) {
      nextRocket = t + rand(900, 2600);
      const z = zones[Math.floor(Math.random() * zones.length)];
      rockets.push({ x: rand(z[0], z[1]), y: VH + 10, vy: -rand(380, 520), top: rand(skyTop(), skyTop() + (VH - skyTop()) * 0.4),
        col: SEASON.fireworks[Math.floor(Math.random() * SEASON.fireworks.length)] });
    }
    const S = SCALE;
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.y += r.vy * dt;
      if (r.y <= r.top) {
        rockets.splice(i, 1);
        const n = 28;
        for (let k = 0; k < n; k++) {
          const a = (k / n) * Math.PI * 2 + rand(-0.1, 0.1), v = rand(60, 120) * S;
          sparks.push({ x: r.x, y: r.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rand(0.9, 1.4), col: r.col });
        }
      }
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      p.life -= dt; if (p.life <= 0) { sparks.splice(i, 1); continue; }
      p.vy += 60 * S * dt; p.vx *= 1 - dt * 0.8; p.vy *= 1 - dt * 0.8;
      p.x += p.vx * dt; p.y += p.vy * dt;
    }
  }
  function drawFireworks() {
    const u = 2 * SCALE;
    sctx.fillStyle = '#fff3c4';
    for (const r of rockets) sctx.fillRect(snap(sctx, r.x), snap(sctx, r.y), u, 2 * u);
    for (const p of sparks) {
      sctx.globalAlpha = Math.min(1, p.life * 1.5);
      sctx.fillStyle = p.col; sctx.fillRect(snap(sctx, p.x), snap(sctx, p.y), u, u);
    }
    sctx.globalAlpha = 1;
  }

  // kites (Qingming) wander the side sky slowly on a long string
  function makeKite(key) { return { ...makeWanderer(key), kite: true, accel: 20, max: 16 }; }
  function drawKite(f) {
    const s = img[f.key]; if (!s) return;
    const x = snap(sctx, f.x), y = snap(sctx, f.y);
    sctx.strokeStyle = 'rgba(60, 50, 40, 0.55)'; sctx.lineWidth = SCALE;
    sctx.beginPath(); sctx.moveTo(x, y + s.h * SCALE * 0.3); sctx.lineTo(x + (x < VW / 2 ? 60 : -60) * SCALE, VH); sctx.stroke();
    sctx.save(); sctx.translate(x, y); sctx.rotate(Math.sin(performance.now() / 800 + f.flap) * 0.08);
    sctx.drawImage(s.im, 0, 0, s.w, s.h, -s.w * SCALE / 2, -s.h * SCALE / 2, s.w * SCALE, s.h * SCALE);
    sctx.restore();
  }

  // ── ground ──
  let gctx, GW;
  // the game's textures already double every art pixel, so 1.5 draws each one as exactly 3 px
  let G = 1.5, GH = 200;
  const walkers = [];
  const hearts = [];
  const GRAVITY = 1080; // the game's 0.3 px per tick², in px/s²
  // the world is wider than the screen, as a Terraria world is: six screens, two each of snow, forest
  // and desert, and the view follows the player along it. x on the ground is in world pixels from
  // its left end; cam is where the screen's left edge is.
  const SPAN = 6;
  let WW = 0, cam = 0;
  const BIOME = (x) => (x < WW / 3 ? 'Snow' : x > WW * 2 / 3 ? 'Desert' : 'Forest');
  // the view moves in whole art pixels of both the terrain (2 px) and the sprites (G px)
  const camX = () => { const q = G === 1 ? 2 : 6; return Math.round(cam / q) * q; };
  const terrainWorld = document.querySelector('.terrain-world');
  function layWorld() {
    if (!terrainWorld) return;
    const set = (sel, x, w) => terrainWorld.querySelectorAll(sel).forEach((r) => { r.setAttribute('x', x); r.setAttribute('width', w); });
    set('.w-all', 0, WW); set('.w-snow', 0, WW / 3); set('.w-sand', WW * 2 / 3, WW / 3);
  }
  function layoutGround() {
    const before = WW;
    GW = ground.parentElement.clientWidth;
    G = unitScale();
    GH = Math.round(200 * G / 1.5);
    WW = SPAN * GW;
    if (before && before !== WW) {
      const k = WW / before;
      cam *= k; player.x *= k; if (player.target !== null) player.target *= k;
      walkers.forEach((w) => { w.x *= k; if (w.lo !== undefined) { w.lo *= k; w.hi *= k; } });
    }
    if (!before) cam = WW / 3;
    gctx = fit(ground, GW, GH, G);
    pctx = fit(layer, innerWidth, innerHeight, G);
    layWorld();
    plantTrees();
    placeProps();
  }
  // trees stand with their roots just under the grass, at the critters' scale, toward the edges
  function plantTrees() {
    const trees = [...document.querySelectorAll('.tree')];
    const foot = ground.parentElement.getBoundingClientRect();
    // in the open sky beside the panels: one per margin, a second on the right when there is room
    const L = panel.l + 12, R = panel.r - 12;
    const spots = !wide ? [GW * 0.07, GW * 0.9]
      : GW - R > 320 ? [L / 2, R + (GW - R) * 0.3, R + (GW - R) * 0.72] : [L / 2, (R + GW) / 2];
    trees.forEach((t, i) => {
      t.hidden = i >= spots.length;
      if (t.hidden) return;
      const w = t.naturalWidth * G, h = t.naturalHeight * G;
      t.style.width = w + 'px'; t.style.height = h + 'px';
      // rooted in the forest at the spots the first view shows; they scroll with the ground
      t.wx = WW / 3 + spots[i]; t.ww = w;
      t.style.top = Math.round(foot.top + scrollY - h + 10) + 'px';
    });
    moveTrees();
  }
  let treeCam = null;
  function moveTrees() {
    const c = camX(); treeCam = c;
    if (terrainWorld) {
      terrainWorld.setAttribute('transform', `translate(${-c} 0)`);
      terrainWorld.classList.add('placed');   // the snow and the desert may show now they are in place
    }
    for (const t of document.querySelectorAll('.tree')) {
      if (t.wx === undefined) continue;
      const x = t.wx - c;
      t.style.visibility = x < -t.ww || x > GW + t.ww ? 'hidden' : '';
      t.style.left = Math.round(x - t.ww / 2 + scrollX) + 'px';
    }
  }
  // one of each, as the game would have them: walk frames, pixels walked per frame (so feet never
  // slide), walking speed in px/s, how long they wander and rest, and which way the art faces.
  // Wide ground gets the whole cast, a phone's narrow strip the first six.
  const CAST = [
    { key: 'merchant', walk: [2, 14], idle: 0, air: 1, stride: 4, speed: 42, go: [1.5, 4.5], rest: [1.5, 5] },
    { key: 'green', slime: true },
    { key: 'bunny', walk: [1, 6], idle: 0, air: 4, stride: 6, speed: 80, go: [0.8, 2.5], rest: [1, 3.5] },
    { key: 'cat', walk: [0, 1], idle: 0, stride: 6, speed: 46, go: [1, 3], rest: [2, 6], bob: true },
    { key: 'duck', walk: [0, 8], idle: 0, stride: 3, speed: 30, go: [1.5, 4], rest: [1.5, 4] },
    { key: 'traveller', walk: [0, 14], idle: 0, stride: 4, speed: 52, go: [2, 5], rest: [1.5, 4], facesRight: true },
    { key: 'dog', walk: [0, 1], idle: 0, stride: 7, speed: 60, go: [1, 3.5], rest: [2, 5], bob: true },
    { key: 'squirrel', walk: [0, 5], idle: 0, stride: 6, speed: 95, go: [0.5, 1.6], rest: [1, 3] },
    { key: 'turtle', walk: [0, 7], idle: 0, stride: 3, speed: 14, go: [3, 7], rest: [2, 5] },
    { key: 'snail', walk: [0, 4], idle: 0, stride: 2, speed: 7, go: [5, 10], rest: [1, 3] },
  ];
  function makeWalkers() {
    const cast = GW < 768 ? CAST.slice(0, 6) : CAST;
    // spread them out along the ground rather than in a clump
    // Feng Ge, Yong Ge and Xu Shifu keep off the screen the page opens on: they stand just past its
    // sides, Xu Shifu to the left and the other two to the right, to be found by walking; the rest
    // spread along the whole ground
    const NEAR = { xushifu: -0.3, fengge: 1.25, yongge: 1.5 };
    const spread = GUESTS.filter((k) => !(k in NEAR));
    GUESTS.forEach((key) => {
      const i = spread.indexOf(key);
      const home = key in NEAR ? WW / 3 + GW * NEAR[key] : WW * (0.03 + 0.94 * (i + 0.5) / spread.length);
      const slow = key === 'professorx' || key === 'reborn';
      walkers.push({ key, kind: 'walker', walk: [0, 1], idle: 0, stride: 6, speed: slow ? 22 : key === 'rocket' ? 55 : 36, go: [1.5, 4], rest: [2, 6],
        bob: key !== 'professorx', facesRight: true, guest: true, lo: home - GW * (key in NEAR ? 0.08 : 0.4), hi: home + GW * (key in NEAR ? 0.08 : 0.4),
        x: home, dir: Math.random() < 0.5 ? -1 : 1, h: 0, vy: 0, vx: 0, timer: rand(0.5, 3), moving: false, dist: 0, jumps: 0, wobble: 0 });
    });
    cast.forEach((c, i) => walkers.push({ ...c, kind: c.slime ? 'slime' : 'walker', x: WW / 3 + (i + 0.5 + rand(-0.3, 0.3)) * GW * 1.6 / cast.length, dir: Math.random() < 0.5 ? -1 : 1, h: 0, vy: 0, vx: 0, timer: rand(0.5, 3), moving: false, dist: 0, jumps: 0, wobble: 0 }));
  }
  // jumps and gravity grow with the sprites, so a bigger slime hops just as high relative to itself
  function jump(w, vy, vx) { if (w.h > 0 || w.vy > 0) return; w.vy = vy * G / 1.5; w.vx = vx; }
  function stepWalker(w, dt) {
    const airborne = w.h > 0 || w.vy > 0;
    if (airborne) {
      w.vy -= GRAVITY * G / 1.5 * dt; w.h += w.vy * dt; w.x += w.vx * dt;
      if (w.h <= 0) { w.h = 0; w.vy = 0; if (w.kind === 'slime') { w.vx = 0; w.timer = rand(1.2, 2.8); } }
    } else if (w.kind === 'slime') {
      // sit and wobble, wobble faster just before a hop; every third hop is a big one
      w.timer -= dt;
      w.wobble += dt * (w.timer < 0.5 ? 13 : 6.5);
      if (w.timer <= 0) {
        if (Math.random() < 0.3) w.dir *= -1;
        w.jumps++;
        const big = w.jumps % 3 === 0;
        jump(w, big ? 470 : 340, w.dir * (big ? 150 : 120) * G);
      }
    } else {
      // town NPC and critter: stand a while, walk a while, now and then turn round
      w.timer -= dt;
      if (w.timer <= 0) {
        w.moving = !w.moving;
        w.timer = w.moving ? rand(...w.go) : rand(...w.rest);
        if (w.moving && Math.random() < 0.45) w.dir *= -1;
      }
      const top = w.speed * G;
      const want = w.moving ? top * w.dir : 0;
      w.vx += (want - w.vx) * Math.min(1, dt * 5);
      if (w.guest && w.moving) {
        for (const o of walkers) {
          if (o === w || !o.guest || Math.abs(o.x - w.x) > 24 * G || Math.sign(o.x - w.x) !== w.dir) continue;
          w.dir = -w.dir; w.vx *= 0.3; break;
        }
      }
      w.x += w.vx * dt;
      w.dist += Math.abs(w.vx * dt);
    }
    // the town folk and critters keep to the forest
    const lo = Math.max(40, w.lo ?? WW / 3 + 40), hi = Math.min(WW - 40, w.hi ?? WW * 2 / 3 - 40);
    if (w.x < lo) { w.x = lo; w.dir = 1; w.vx = Math.abs(w.vx); }
    if (w.x > hi) { w.x = hi; w.dir = -1; w.vx = -Math.abs(w.vx); }
  }
  function frameOf(w) {
    if (w.kind === 'slime') return w.h > 0 ? 1 : Math.floor(w.wobble) % 2;
    if (w.h > 0 && w.air !== undefined) return w.air;
    if (Math.abs(w.vx) < 3) return w.idle;
    return w.walk[0] + Math.floor(w.dist / (w.stride * G)) % w.walk[1];
  }
  function drawWalker(w) {
    const s = img[w.key]; if (!s) return;
    if (w.kind === 'slime') gctx.globalAlpha = 0.86; // slimes are see-through in the game
    // single-frame pets bob a pixel with each step
    const bob = w.bob && Math.abs(w.vx) > 3 ? (Math.floor(w.dist / (w.stride * G)) % 2) * G : 0;
    // feet rest on the grass line at the bottom of the canvas
    const fit = hatOn() && HAT_FIT[w.key];
    const mirrored = (w.dir > 0) !== !!w.facesRight;
    const top = GH - s.h * G - w.h - bob + 3;
    // a spin in place: the sprite narrows to its edge and widens again, back to front and round, twice
    let turn = 1;
    if (w.spin) { const p = (performance.now() - w.spin) / 1400; if (p >= 1) w.spin = 0; else turn = Math.cos(p * 4 * Math.PI) || 0.01; }
    draw(gctx, w.key, frameOf(w), w.x, top + s.h * G / 2, mirrored, G, fit ? fit.clip : 0, turn);
    gctx.globalAlpha = 1;
    if (fit) {
      // the hat's brim on the given row, centred on the head; its tip hangs back, away from the face
      const h = img[SEASON.hats];
      const cx = w.x + (mirrored ? -1 : 1) * (fit.cx + 0.5 - s.w / 2) * G;
      draw(gctx, SEASON.hats, 0, cx, top + (fit.brim + 1) * G - h.h * G / 2, w.dir < 0, G);
    }
  }


  // ── hats, props, the player and talk ──
  // a holiday hat goes on the two merchants, measured on their first frame (texture pixels, as the
  // art faces): the Merchant's own hat and feather are left off (rows above clip) and the holiday
  // hat's brim sits on row brim, centred on column cx
  const HAT_FIT = { merchant: { clip: 10, brim: 11, cx: 20 }, traveller: { clip: 0, brim: 8, cx: 17 } };
  const hatOn = () => !!(SEASON && SEASON.hats && img[SEASON.hats]);
  // Han Li's Green Bamboo Bee Cloud Swords circle him, as they do when he sets them flying: a ring
  // seen a little from above, the swords behind him drawn before him and the ones in front after,
  // each pointing the way it flies and shortened as it turns toward or away from the eye, with a faint trail
  const SWORDS = 8;
  function drawSwords(w, t, front) {
    const s = img.sword; if (!s) return;
    const cx = w.x, cy = GH - 14 * G - w.h, rx = 30 * G, ry = 8 * G;
    for (let i = 0; i < SWORDS; i++) {
      for (let k = 2; k >= 0; k--) {
        const a = t / 650 + i * 2 * Math.PI / SWORDS - k * 0.12;
        if ((Math.sin(a) > 0) !== front) continue;
        const x = cx + rx * Math.cos(a), y = cy + ry * Math.sin(a) - 8 * G;
        gctx.save();
        gctx.globalAlpha = k ? 0.25 / k : 1;
        gctx.translate(snap(gctx, x), snap(gctx, y));
        // the ring is flat, seen from the side: a sword at either end points at or away from the eye,
        // so it is drawn shorter, not turned upright; its slight tilt follows the ring
        const vx = -Math.sin(a), along = Math.max(0.3, Math.abs(vx));
        gctx.scale(vx < 0 ? -1 : 1, 1);
        gctx.rotate(Math.atan2(ry * Math.cos(a), rx) * (vx < 0 ? -1 : 1) * 0.6);
        const z = G;
        gctx.drawImage(s.im, 0, 0, s.w, s.h, -s.w * z * along / 2, -s.h * z / 2, s.w * z * along, s.h * z);
        gctx.restore();
      }
    }
  }


  // the holiday's props stand on the grass, spread along it, away from the edges
  let props = [];
  // anything taller than the gap under the last panel (the Christmas trees) stands beside the
  // panels, left and right in turn, so it never covers them; the rest spread across the opening view
  function placeProps() {
    const list = (SEASON && SEASON.props) || [];
    const panels = [...document.querySelectorAll('main .panel')];
    const foot = ground.parentElement.getBoundingClientRect();
    const box = panels.length ? panels[panels.length - 1].getBoundingClientRect() : null;
    const room = box ? foot.top - box.bottom - 6 : Infinity;
    const tall = (key) => img[key] && img[key].h * G > room;
    const low = list.filter((k) => !tall(k));
    let left = box ? box.left - foot.left - 6 : 0, right = box ? box.right - foot.left + 6 : GW, side = 0;
    props = list.map((key) => {
      if (!tall(key)) {
        const i = low.indexOf(key, 0); low[i] = null;
        return { key, x: WW / 3 + GW * (0.12 + 0.76 * (i + 0.5) / low.length) + (i % 2 ? 24 : -24) };
      }
      const w = img[key].w * G;
      const x = side++ % 2 ? (right += w) - w / 2 : (left -= w) + w / 2;
      return { key, x: WW / 3 + x };
    });
  }
  function drawProps() {
    const tick = still ? 0 : Math.floor(performance.now() / 250);   // the lights change every quarter second, as in the game
    for (const p of props) {
      const s = img[p.key]; if (!s) continue;
      draw(gctx, p.key, tick, p.x, GH - s.h * G / 2 + 3, false, G);
    }
  }

  // the player: Joy Boy, Terraria's starting character dressed as Luffy in the Wano arc (imgsrc/make_cast.py), in Terraspark Boots, with the Celestial Starboard
  // under their feet whenever they are off the ground, and the Zenith to swing (the wiki's own
  // renders). They move by the game's numbers, in its pixels per tick at 60 ticks a second (the
  // wiki's Movement speed and Wings pages): run 3 px/tick, +8% from the boots; the boots' sprint to
  // 6.75 builds at a fifth of the run acceleration; jump 5.01 px/tick held for 15 ticks against 0.4
  // gravity; flight once the jump ends, for the Starboard's 180 ticks plus the boots' 42, at its
  // rise rates, its 8 px/tick air speed and 4.5x air acceleration, 16 px/tick hovering, and a glide
  // at a third of gravity once the flight time is spent. Click him to play: ← → run, ↑ (or W)
  // jumps and, held, flies, ↓ hovers, Space (or J) swings the Zenith, Esc lets go; a click on the grass walks there.
  const TS = {
    run: 3 * 1.08, acc: 0.08 * 1.08, slow: 0.2, sprint: 6.75,
    jump: 5.01, jumpTicks: 15, gravity: 0.4, fall: 10, wing: 180 + 42,
    air: 8, airAcc: 4.5, hover: 16, hoverAcc: 16, hoverDamp: 0.8,
    fly: { ac: 5.01, ex: 5.01 * 4.5, accEx: 0.1, accAc: 0.15, accDe: 0.95 },
    boost: { ac: 5.01, ex: 5.01 * 3, accEx: 0.4, accAc: 0.2, accDe: 1 },
  };
  const player = { x: 0, h: 0, vx: 0, vy: 0, dir: 1, dist: 0, jump: 0, wing: TS.wing, flying: false, hovering: false, target: null, biome: '', auto: 0, swing: 0, cool: 0 };
  const input = { dir: 0, jump: false, pressed: false, up: false, down: false, attack: false };
  // the player is drawn on a canvas of their own over the whole page, so they can fly above the ground
  const layer = document.createElement('canvas');
  layer.className = 'player-layer'; layer.setAttribute('aria-hidden', 'true');
  document.body.appendChild(layer);
  let pctx;
  const tag = document.createElement('p');
  tag.className = 'biome-tag'; tag.setAttribute('aria-hidden', 'true');
  ground.parentElement.appendChild(tag);
  let tagTimer = 0;
  const dust = [];   // the boots' snow clouds and the Starboard's stars
  const blades = []; // the Zenith's spectral swords
  // one flight tick of a wing's vertical rates (upward positive)
  function wingStep(p, w) {
    if (p.vy < 0) p.vy += w.accEx + w.accDe;
    else if (p.vy < w.ac) p.vy += w.accEx + w.accAc;
    else if (p.vy <= w.ex) p.vy += w.accEx;
    if (p.vy > w.ex) p.vy = w.ex;
  }
  function tick(p, ceiling) {
    const onGround = p.h <= 0 && p.vy <= 0;
    const jumpHeld = input.jump || p.auto > 0;
    if (p.auto > 0) p.auto--;
    // horizontal: run, then sprint; in the air the Starboard sets the top speed and acceleration
    let dir = input.dir;
    if (dir) p.target = null;
    else if (p.target !== null) {
      const d = p.target - p.x;
      if (Math.abs(d) < 4 * G) { p.target = null; } else dir = Math.sign(d);
    }
    p.hovering = p.flying && input.down;
    let top = TS.sprint, acc = TS.acc, slow = TS.slow;
    if (!onGround) {
      if (p.hovering) { top = Math.max(top, TS.hover); acc *= TS.hoverAcc; }
      else { top = Math.max(top, TS.air); acc *= TS.airAcc; }
      slow *= 6; // the Starboard brakes hard in the air
    }
    if (dir) {
      const u = p.vx * dir;
      if (u < -slow) p.vx += dir * (acc + slow);
      else if (u < TS.run) p.vx += dir * acc;
      else if (u < top) p.vx += dir * acc * 0.2;
      else p.vx -= dir * Math.min(slow, u - top);
      p.dir = dir;
    } else if (Math.abs(p.vx) <= slow) p.vx = 0;
    else p.vx -= Math.sign(p.vx) * slow;
    // vertical
    if (onGround) { p.wing = TS.wing; if (input.pressed || p.auto > 0) { p.jump = TS.jumpTicks; p.vy = TS.jump; } }
    input.pressed = false;
    p.flying = false;
    if (p.jump > 0) {
      if (!jumpHeld) p.jump = 0; else { p.vy = TS.jump; p.jump--; }
    }
    if (p.jump === 0 && jumpHeld && !onGround && p.wing > 0) {
      p.flying = true;
      if (input.up) wingStep(p, TS.boost);
      wingStep(p, TS.fly);
      if (input.down) { p.vy *= TS.hoverDamp; if (p.vy > -1 && p.vy < 2) p.vy = 0; p.hovering = true; }
      p.wing -= input.down && !dir ? 0.5 : 1;
    } else if (!(p.h <= 0 && p.vy <= 0 && p.jump === 0)) {
      const glide = jumpHeld && p.wing <= 0 && p.vy < 0 && !input.down;
      p.vy -= glide ? TS.gravity / 3 : TS.gravity;
      const cap = glide ? TS.fall / 3 : TS.fall;
      if (p.vy < -cap) p.vy = -cap;
    }
    p.x += p.vx * G; p.h += p.vy * G;
    p.dist += Math.abs(p.vx * G);
    if (p.h <= 0) { p.h = 0; if (p.vy < 0) p.vy = 0; }
    if (p.h > ceiling) { p.h = ceiling; if (p.vy > 0) p.vy = 0; }
    if (p.x < 12 * G) { p.x = 12 * G; p.vx = 0; }
    if (p.x > WW - 12 * G) { p.x = WW - 12 * G; p.vx = 0; }
    // the boots' snow clouds while sprinting, the Starboard's stars while flying
    if (p.h <= 0 && Math.abs(p.vx) > TS.run + 0.3 && Math.random() < 0.5)
      dust.push({ x: p.x - p.dir * 6 * G, y: 0, vx: -p.vx * 0.15, vy: rand(0.3, 1), life: rand(0.4, 0.7), kind: 'cloud' });
    if (p.h > 0 && Math.random() < 0.6)
      dust.push({ x: p.x + rand(-10, 10) * G, y: p.h - 12 * G, vx: rand(-0.4, 0.4), vy: rand(-1.5, -0.4), life: rand(0.3, 0.6), kind: 'star' });
    // the Zenith: a swing, and a spectral sword thrown out in a loop and back, as long as J is held
    if (p.cool > 0) p.cool--;
    if (p.swing > 0) p.swing--;
    if (input.attack && p.cool <= 0) {
      p.swing = 18; p.cool = 12;
      blades.push({ t: 0, dir: p.dir, len: rand(150, 240) * G / 1.5, lift: rand(30, 110) * G / 1.5, loop: rand(-0.5, 0.5) });
    }
  }
  function stepPlayer(dt, ceiling) {
    const p = player;
    p.acc = (p.acc || 0) + dt;
    while (p.acc >= 1 / 60) { tick(p, ceiling); p.acc -= 1 / 60; }
    for (let i = dust.length - 1; i >= 0; i--) {
      const d = dust[i]; d.life -= dt; d.x += d.vx * G * 60 * dt; d.y += d.vy * G * 60 * dt;
      if (d.life <= 0) dust.splice(i, 1);
    }
    for (let i = blades.length - 1; i >= 0; i--) { blades[i].t += dt / 0.55; if (blades[i].t >= 1) blades.splice(i, 1); }
    // he goes anywhere across the window; the view only moves on when he nears either edge, so he
    // is never held in a box in the middle of it
    const sx = p.x - cam, edge = Math.max(70 * G, GW * 0.1);
    if (sx < edge) cam = p.x - edge; else if (sx > GW - edge) cam = p.x - (GW - edge);
    cam = Math.max(0, Math.min(WW - GW, cam));
    const b = BIOME(p.x);
    if (b !== p.biome) {
      if (p.biome) { tag.textContent = b; tag.classList.add('on'); tagTimer = 1.8; }
      p.biome = b;
    }
    if (tagTimer > 0) { tagTimer -= dt; if (tagTimer <= 0) tag.classList.remove('on'); }
    tag.style.left = Math.round(p.x - camX()) + 'px';
  }
  // where the grass is on screen, and how high the player may fly (to just under the top of the window)
  const groundTop = () => ground.getBoundingClientRect().top;
  // he may fly as high as the top of the page
  const ceilingOf = () => Math.max(0, groundTop() + scrollY + GH + 3 - 62 * G - 8);
  // control: off until the player is clicked; then the keys are the game's, and the page scrolls
  // to keep him in the middle of the window as he flies up and down it
  let control = false;
  const chip = document.createElement('p');
  chip.className = 'control-chip'; chip.hidden = true; chip.setAttribute('role', 'status');
  chip.textContent = 'Playing as Joy Boy. ← → run, ↑ jumps and flies, ↓ hovers, Space swings the Zenith. Esc to stop.';
  document.body.appendChild(chip);
  function setControl(on) {
    control = on; chip.hidden = !on;
    if (!on) { input.dir = 0; input.jump = input.down = input.up = input.attack = false; }
    if (on) { player.target = null; if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); }
  }
  // the reader's own scrolling (wheel, trackpad, touch) comes first: once they scroll, the page stays
  // where they put it until they next press one of his keys
  let ownScroll = false;
  const mine = () => { ownScroll = true; };
  addEventListener('wheel', mine, { passive: true });
  addEventListener('touchmove', mine, { passive: true });
  function follow(dt) {
    if (ownScroll) return;
    if (player.h <= 0 && player.vy === 0 && !followingDown) return;
    const foot = groundTop() + GH + 3 - player.h, VHh = innerHeight;
    const lo = VHh * 0.3, hi = VHh * 0.72;
    let d = 0;
    if (foot - 50 * G < lo) d = foot - 50 * G - lo; else if (foot > hi) d = foot - hi;
    followingDown = player.h > 0 || Math.abs(d) > 2;
    if (d) window.scrollTo({ top: scrollY + d * Math.min(1, dt * 10), behavior: 'instant' });
  }
  let followingDown = false;
  // the Zenith's handle sits at (3, 52) in its texture; its blade points up and to the right
  function drawZenith(g, x, y, angle, alpha, k = 0.75) {
    const s = img.zenith; if (!s) return;
    const u = G * k;
    g.save(); g.globalAlpha = alpha;
    g.translate(snap(g, x), snap(g, y)); g.rotate(angle + Math.PI / 4);
    g.drawImage(s.im, 0, 0, s.w, s.h, -3 * u, -52 * u, s.w * u, s.h * u);
    g.restore();
  }
  // the player's layer covers the whole window, so it is only redrawn when something on it changed
  let drawn = '';
  function drawPlayer() {
    const p = player, g = pctx; if (!g) return;
    if (!groundOn && !control && p.h <= 0 && !still) { if (drawn) { wipe(g); drawn = ''; } playerName.hidden = true; return; }
    const ox = ground.getBoundingClientRect().left - camX();
    const foot = groundTop() + GH + 3 - p.h;
    const now = `${ox}|${foot}|${p.x}|${p.dir}|${p.dist}|${p.vx}|${p.swing}|${g.canvas.width}x${g.canvas.height}`;
    if (now === drawn && !dust.length && !blades.length) return;
    drawn = now;
    wipe(g);
    // dust behind
    for (const d of dust) {
      g.globalAlpha = Math.min(1, d.life * 2.5);
      g.fillStyle = d.kind === 'cloud' ? dustColour : starColour;
      const z = (d.kind === 'cloud' ? 3 : 2) * G;
      g.fillRect(snap(g, ox + d.x), snap(g, foot + p.h - d.y - z), z, z);
    }
    g.globalAlpha = 1;
    const air = p.h > 0;
    const s = img.player; if (!s) return;
    const bob = !air && Math.abs(p.vx) > 0.5 ? (Math.floor(p.dist / (6 * G)) % 2) * G : 0;
    const cx = ox + p.x, cy = foot - s.h * G / 2 - bob;
    // both renders face right, the other way from the game's sheets
    if (air && img.board) draw(g, 'board', 0, cx + p.dir * 2 * G, cy + 7 * G, p.dir < 0, G);
    else draw(g, 'player', 0, cx, cy, p.dir < 0, G);
    // the player's name over their head, as the game shows it
    placeTag(playerName, cx, cy - s.h * G / 2 - 4);
    // the swing: from over the shoulder down to the front, in the hand
    if (p.swing > 0) {
      const k = 1 - p.swing / 18;
      const a = -2.4 + k * 3.2;
      const hx = cx + p.dir * 5 * G, hy = cy + 3 * G;
      g.save(); g.translate(hx, hy); g.scale(p.dir, 1);
      drawZenith(g, 0, 0, a, 1);
      g.restore();
    }
    // the spectral swords: out in a loop and back, turning as they go
    for (const b of blades) {
      // out and back on an arc above the grass, a little loop in it, the blade leading
      const t = b.t, S = Math.sin(Math.PI * t), C = Math.cos(Math.PI * t);
      const x = cx + b.dir * b.len * S;
      const y = cy - 6 * G - b.lift * S - b.loop * b.lift * Math.sin(2 * Math.PI * t);
      const dx = b.dir * b.len * Math.PI * C, dy = -b.lift * Math.PI * C - b.loop * b.lift * 2 * Math.PI * Math.cos(2 * Math.PI * t);
      drawZenith(g, x, y, Math.atan2(dy, dx), Math.min(1, (1 - t) * 3) * 0.8, 0.6);
    }
  }
  // names over heads are page text in the pixel font, not canvas text: the canvases are drawn one
  // pixel per art pixel and scaled up, which would smear letters that small
  const nameTag = (cls) => {
    const el = document.createElement('span');
    el.className = `name-tag ${cls}`; el.hidden = true; el.setAttribute('aria-hidden', 'true');
    document.body.appendChild(el);
    return el;
  };
  const playerName = nameTag('is-player'); playerName.textContent = 'Joy Boy';
  const hoverName = nameTag('is-hover');
  // centred over the head, but kept inside the window when he stands at the very end of the world
  const placeTag = (el, x, y) => {
    el.hidden = false;
    const half = el.offsetWidth / 2 + 4;
    x = Math.max(half, Math.min(innerWidth - half, x));
    el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) translate(-50%, -100%)`;
  };
  const css = getComputedStyle(document.documentElement);
  const dustColour = 'rgba(236, 244, 255, 0.9)';
  const starColour = '#ffe48a';

  // talk: click a town NPC and they say something, in the game's dialogue box
  const LINES = {
    merchant: [
      'Welcome! Yusheng’s papers are up in Publications. No refunds.',
      'I’d sell you a smartwatch, but he only wants the data in it.',
      'Lost? The bar at the top takes you to any section.',
    ],
    traveller: [
      'I’ve been all over. The world map shows where every visitor came from. Press M.',
      'Heard there’s a researcher here teaching language models to read sleep data.',
      'The sky here keeps Chicago’s hours and Chicago’s weather.',
    ],
  };
  Object.assign(LINES, {
    wolverine: ['Name’s Logan. Mind the claws, bub.', 'Snow suits me. Keeps the cigars cold.'],
    eleven: ['Friends don’t lie. The weather up there is real.', 'I closed a gate once. The menu bar is easier.'],
    harry: ['Is this platform nine and three-quarters? No? Wrong world again.', 'The Map shows every visitor. Better than the Marauder’s.'],
    professorx: ['I can read minds, but his research is easier: it’s in Publications.', 'Snow is no trouble. The chair has good tyres.'],
    reborn: ['Ciaossu. Your training starts now: read every section.', 'Leon says the sky follows Chicago’s weather.'],
    zoro: ['Which way is the desert? I’ve walked this forest three times.', 'Three swords. One footer. Plenty of room.'],
    hanli: ['Patience outlasts talent. My sword stays close.', 'Cultivation takes years. A PhD, five or so.'],
    kiki: ['I’m delivering a parcel to the Merchant. Have you seen him?', 'No wind for the broom today. I’ll walk.'],
    haku: ['Don’t forget your name. Joy Boy, isn’t it?', 'The river runs under the snow, if you listen.'],
    rem: ['Rem is here to help. Ram says read the papers first.', 'Rem likes this forest. It’s quiet.'],
    ram: ['Ram is the elder sister. Rem does the chores; Ram supervises.', 'Barusu? No. You’re Joy Boy.'],
    rocket: ['Raccoon? Where? Show me a raccoon.', 'I could make that Starboard go faster. Don’t ask how.'],
    deadpool: ['Hi! Yes, I know I’m in a footer. Best cameo on the page.', 'Desert, katanas, red suit. Terrible idea. Love it.'],
    scofield: ['Every plan needs a way out. Here, it’s the bar at the top.', 'The tattoos? A map. Of the footer, mostly.'],
    sheldon: ['You’re in my spot. Kidding. The ground is six screens wide.', 'Statistically, someone clicks me every day. Hello.'],
    jotaro: ['Yare yare daze.', 'Ora ora ora! ...Sorry. The squirrel startled me.'],
    dio: ['You expected a guest, but it was me, DIO!', 'ZA WARUDO! Time has stopped. Except for the snail.'],
    yui: ['Gitah and I are practising! Want to hear a song?', 'Tea and cake first, then band practice.'],
    goku: ['Hi, I’m Goku! You look strong. Wanna spar?', 'Kamehame... HA! Oops. Sorry about the cloud.'],
    roshi: ['Kamehameha? I invented it, you know.', 'Train hard, eat well, nap often. That’s the Turtle School way.'],
    soldierboy: ['What do you say, Gunpowder? Give them the Fourth of July?', 'No one’s the new me, pal.', 'You made those words up.',
      'Buddy, you think you look strong? You’re wearing a cape.', 'I led the 116th onto Omaha Beach. I fought for this country.'],
    fengge: ['这是个好事啊'],
    yongge: ['你好哥们，遇到什么问题了？', '奶茶店是吧？开之前认识我吗？开之前为什么不先问一下我呢？', '店开下来总共花费多少？', '毛利率是多少？',
      '哎哟我滴妈！加盟费79800，装修8w，设备7w，首批物料3w，哥们，这都26w了，你在想啥啊？', '公司总部哪里的？济南？你去总部了吗？',
      '总部有店吗？就是个样板间是吗？然后你就把钱交了？哎哟我滴妈呀！', '我问你，你觉得自己被割了吗？',
      '我说了多少遍，加盟你加盟的是他的品牌，就是这个牌子挂在这里，就有人进来消费。', '来，360度转一圈，我看看商圈，看下有没有挽救的机会',
      '噔~噔噔噔噔噔噔～什么商圈？不行啊哥们，你这就是个街边店啊。', '干不了哥们，这根本就没有人流啊，关了吧。',
      '一天就卖个100块钱你请六个人干嘛？不要钱啊？还早晚班。', '今天就关，现在就去把那六个员工开了，好吧？',
      '该起诉起诉，让他们把加盟费退回来，物料让他们回收了，打个8折7折都行。', '好吧哥们，我让法务整理一个流程给你，按上面的去做就行了。',
      '还有没有其他问题？行，那就这样，拜拜～'],
    xushifu: ['别光口头支持，真支持我就办张卡', '私信我“流量卡”获取下单链接', '明码标价，童叟无欺，售后无忧！', '记得按要求首充才有优惠哦！',
      '每月19元=103G+100分钟', '我是憨豆+姚明+胡歌的合体，笑起来像憨豆，哭起来像姚明，帅起来像胡歌'],
    daenerys: ['Daenerys Stormborn of House Targaryen, the First of Her Name.', 'Queen of the Andals and the First Men, Protector of the Seven Kingdoms.',
      'Khaleesi of the Great Grass Sea.', 'The Unburnt. Breaker of Chains.', 'Mother of Dragons.'],
    chandler: ['Could this footer BE any longer?', 'I make jokes when I’m uncomfortable. And in deserts.'],
  });
  const NAMES = { merchant: 'Merchant', traveller: 'Traveling Merchant', wolverine: 'Wolverine', eleven: 'Eleven', harry: 'Harry Potter',
    professorx: 'Professor X', reborn: 'Reborn', zoro: 'Roronoa Zoro', hanli: 'Han Li', kiki: 'Kiki', haku: 'Haku', rem: 'Rem', ram: 'Ram',
    rocket: 'Rocket', deadpool: 'Deadpool', scofield: 'Michael Scofield', sheldon: 'Sheldon Cooper', chandler: 'Chandler Bing', daenerys: 'Daenerys Targaryen', jotaro: 'Jotaro Kujo', dio: 'DIO', yui: 'Yui Hirasawa', goku: 'Goku', roshi: 'Master Roshi', soldierboy: 'Soldier Boy', fengge: '峰哥', yongge: '勇哥', xushifu: '徐师傅' };
  const said = {};
  const box = document.createElement('div');
  box.className = 'talk'; box.hidden = true; box.setAttribute('role', 'status');
  box.innerHTML = '<p class="talk-name"></p><p class="talk-line"></p><button class="talk-close" type="button">Close</button>';
  ground.parentElement.appendChild(box);
  let talking = null, hovered = null;
  function talk(w) {
    talking = w; w.moving = false; w.vx = 0; w.timer = 6;
    w.dir = player.x > w.x ? 1 : -1;
    box.querySelector('.talk-name').textContent = NAMES[w.key];
    said[w.key] = (said[w.key] || 0) + 1;
    const said1 = LINES[w.key][(said[w.key] - 1) % LINES[w.key].length];
    box.querySelector('.talk-line').textContent = said1;
    if (said1.includes('360度转一圈') && !still) w.spin = performance.now();         // Yong Ge does what he says
    box.hidden = false;
    placeBox();
  }
  function placeBox() {
    if (!talking) return;
    const sx = talking.x - camX();
    if (sx < -20 || sx > GW + 20) { hush(); return; }
    const s = img[talking.key];
    box.style.left = Math.round(Math.max(150, Math.min(GW - 150, talking.x - camX()))) + 'px';
    box.style.setProperty('--lift', Math.round(s.h * G + 6) + 'px');
  }
  function hush() { talking = null; box.hidden = true; }
  box.querySelector('.talk-close').addEventListener('click', (e) => { e.stopPropagation(); hush(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && talking) hush(); });

  // ── loop ──
  let last = performance.now(), groundOn = false;
  function frame(t) {
    const dt = Math.min(0.05, (t - last) / 1000); last = t;
    wipe(sctx);
    for (const f of fliers) { stepFlier(f, dt, t); drawFlier(f); }
    stepFireworks(dt, t); drawFireworks();
    stepSpecks(dt, t); drawSpecks();
    const live = control || player.h > 0 || groundOn;
    if (live) { stepPlayer(dt, ceilingOf()); if (control) follow(dt); }
    if (groundOn) {
      const c = camX();
      if (c !== treeCam) moveTrees();
      wipe(gctx);
      gctx.save(); gctx.translate(-c, 0);
      drawProps();
      for (const w of walkers) {
        if (w !== talking) stepWalker(w, dt);
        if (w.x < c - 80 || w.x > c + GW + 80) continue;
        if (w.key === 'hanli') drawSwords(w, t, false);
        drawWalker(w);
        if (w.key === 'hanli') drawSwords(w, t, true);
      }
      for (let i = hearts.length - 1; i >= 0; i--) {
        const h = hearts[i]; h.life -= dt; h.y -= 30 * dt;
        if (h.life <= 0) { hearts.splice(i, 1); continue; }
        gctx.globalAlpha = Math.min(1, h.life * 2);
        draw(gctx, 'heart', 0, h.x, h.y, false, G);
        gctx.globalAlpha = 1;
      }
      // the name of whoever is under the mouse, over their head
      if (hovered && NAMES[hovered.key] && img[hovered.key]) {
        const r = ground.getBoundingClientRect();
        hoverName.textContent = NAMES[hovered.key];
        placeTag(hoverName, r.left + hovered.x - c, r.top + GH + 3 - hovered.h - img[hovered.key].h * G - 2);
      } else hoverName.hidden = true;
      gctx.restore();
      if (talking) placeBox();
    }
    if (live) drawPlayer(); else playerName.hidden = true;
    requestAnimationFrame(frame);
  }
  function drawStill() {
    wipe(sctx);
    fliers.forEach((f) => {
      if (f.kind === 'cross') return;
      drawFlier(f);
    });
    wipe(gctx);
    gctx.save(); gctx.translate(-camX(), 0);
    moveTrees();
    drawProps();
    walkers.forEach((w) => drawWalker(w));
    gctx.restore();
    drawPlayer();
  }

  Promise.all(load).then(() => {
    layoutSky(); layoutGround();
    // phones get a smaller flock, since there everything flies over the text. The sky's hour (set
    // in the head) picks the cast as the game does: demon eyes and fireflies only at night, birds,
    // butterflies and the dragonfly only by day, harpies and the pixie at any hour
    const night = document.documentElement.dataset.sky === 'night';
    fliers.push(makeWanderer('harpy'));
    if (wide) fliers.push(makeWanderer(night ? 'eye' : 'harpy'));
    if (wide && night) fliers.push(makeWanderer('eye'));
    if (night) for (let i = 0; i < (wide ? 8 : 3); i++) fliers.push(makeFirefly());
    for (const c of CROSSERS) if ((wide || c.phone) && (!night || c.night)) fliers.push(makeCrosser(c));
    if (wide && SEASON && SEASON.kites) for (const k of SEASON.kites) fliers.push(makeKite(k));
    fliers.forEach(place);
    makeWalkers();
    player.x = cam + GW * 0.4; player.biome = BIOME(player.x);
    // the page can grow after fonts load; keep the trees rooted on the grass
    new ResizeObserver(plantTrees).observe(document.body);

    addEventListener('scroll', () => { if (still) drawStill(); }, { passive: true });
    addEventListener('resize', () => {
      layoutSky(); layoutGround();
      fliers.forEach((f) => { if (f.kind === 'wander' && (f.x > VW + 200 || f.y > VH)) place(f); });
      if (still) drawStill();
    });
    if (still) { drawStill(); return; }

    // click or tap someone: Joy Boy is played (or, on a touch screen, jumps); a townsperson talks; a
    // critter hops with a heart. A click on the bare grass walks him there. Each is found by the box
    // it is drawn in, so the one under the pointer is the one that answers. Clicks, not presses, so
    // a finger that starts a scroll on the grass does nothing. Links and the changelog keep theirs.
    // the townsfolk stand above the grass, over the page's empty margin, so a click there counts too
    const blank = (el) => el === document.body || el === document.documentElement || el.matches('main, .container');
    const free = (el) => !el.closest('a, button, summary, details, dialog, .talk, input, textarea, select');
    function onPlayer(x, y) {
      const s = img.player; if (!s || !pctx) return false;
      const sx = ground.getBoundingClientRect().left - camX() + player.x;
      const foot = groundTop() + GH + 3 - player.h;
      return Math.abs(x - sx) < 12 * G && y < foot + 4 && y > foot - s.h * G - 14;
    }
    function spriteAt(x, y) {
      const r = ground.getBoundingClientRect(), c = camX();
      let hit = null, best = Infinity;
      for (const w of walkers) {
        const s = img[w.key]; if (!s) continue;
        const sx = r.left + w.x - c, half = Math.max(s.w * G * 0.36, 9 * G);
        const foot = r.top + GH + 3 - w.h;
        if (Math.abs(x - sx) > half || y > foot + 6 || y < foot - s.h * G - 4) continue;
        const d = Math.abs(x - sx) + (LINES[w.key] ? 0 : 8);   // someone who talks wins a near tie
        if (d < best) { best = d; hit = w; }
      }
      return hit;
    }
    const reachable = (e) => {
      const top = ground.parentElement.getBoundingClientRect().top;  // the grass line
      return ground.parentElement.contains(e.target) || (blank(e.target) && e.clientY > top - 90 * G && e.clientY < top + 12);
    };
    let pointerKind = 'mouse';
    addEventListener('pointerdown', (e) => { pointerKind = e.pointerType || 'mouse'; }, true);
    addEventListener('click', (e) => {
      if (!free(e.target)) return;
      if (onPlayer(e.clientX, e.clientY)) {
        e.preventDefault();
        if (pointerKind === 'touch') { if (player.h <= 0) player.auto = TS.jumpTicks + 1; }
        else setControl(!control);
        return;
      }
      if (!reachable(e)) return;
      const w = spriteAt(e.clientX, e.clientY);
      if (w && LINES[w.key]) { talk(w); return; }
      if (w) { jump(w, 440, w.vx * 0.5); hearts.push({ x: w.x, y: GH - 110 * G / 1.5, life: 1.2 }); return; }
      if (!ground.parentElement.contains(e.target)) return;   // only the grass itself is walked to
      if (talking) hush();
      if (!control) player.target = e.clientX - ground.getBoundingClientRect().left + camX();
    });
    // with a mouse, the pointer turns to a hand over anyone who answers a click, and their name shows
    // over their head, as the game shows it on hover
    let pendingMove = null;
    addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      if (!pendingMove) requestAnimationFrame(() => {
        const m = pendingMove; pendingMove = null;
        const ok = free(m.target) && (onPlayer(m.x, m.y) || reachable(m));
        hovered = ok && !onPlayer(m.x, m.y) ? spriteAt(m.x, m.y) : null;
        document.documentElement.classList.toggle('over-someone', ok && (!!hovered || onPlayer(m.x, m.y)));
      });
      pendingMove = { x: e.clientX, y: e.clientY, clientY: e.clientY, target: e.target };
    }, { passive: true });
    // keys walk the player while the ground is on screen and nothing else wants them
    const typing = (el) => el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
    const held = new Set();
    // keys by where they sit on the keyboard (e.code), so they still work while a Chinese or other
    // input method is on, when e.key reads 'Process'
    const KEYS = { KeyA: -1, ArrowLeft: -1, KeyD: 1, ArrowRight: 1 };
    const JUMP = ['KeyW', 'ArrowUp'];
    const sync = () => {
      input.dir = Math.sign([...held].reduce((a, h) => a + (KEYS[h] || 0), 0));
      input.jump = JUMP.some((k) => held.has(k));
      input.down = held.has('KeyS') || held.has('ArrowDown');
      input.attack = held.has('KeyJ') || held.has('Space');
    };
    const GAME = new Set([...Object.keys(KEYS), ...JUMP, 'KeyS', 'ArrowDown', 'KeyJ', 'Space']);
    addEventListener('keydown', (e) => {
      if (!control || e.metaKey || e.ctrlKey || e.altKey || typing(document.activeElement) || document.querySelector('dialog[open]')) return;
      const k = e.code;
      if (k === 'Escape') { held.clear(); setControl(false); return; }
      if (!GAME.has(k)) return;
      // W, Space and the arrows would scroll the page; while he is played they are the game's
      if (JUMP.includes(k) && !e.repeat) input.pressed = true;
      if (!e.repeat) ownScroll = false;
      held.add(k); sync(); e.preventDefault(); e.stopImmediatePropagation();
    }, true);
    addEventListener('keyup', (e) => { held.delete(e.code); sync(); });
    addEventListener('blur', () => { held.clear(); sync(); });

    new IntersectionObserver(([e]) => {
      groundOn = e.isIntersecting;
      if (!groundOn) wipe(gctx);
    }, { rootMargin: '200px 0px' }).observe(ground.parentElement);

    requestAnimationFrame(frame);
  });
})();
