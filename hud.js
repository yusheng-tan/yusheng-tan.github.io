// The status corner, read like Terraria's info accessories: the watch tells Chicago's time, the
// compass where that is, and the weather radio its temperature. The minimap opens into the full
// world map, as the game's M key does, where coins mark how many visits came from each region.
(() => {
  const status = document.querySelector('.status');
  if (!status) return;
  const out = {};
  status.querySelectorAll('[data-info]').forEach((el) => { out[el.dataset.info] = el; });
  const set = (k, text) => { if (out[k] && out[k].textContent !== text) out[k].textContent = text; };

  // ── only where there is sky enough beside the panels; where there isn't (phones, narrow
  // windows) the top bar carries a Map button instead, so the world map is never out of reach ──
  const panel = document.querySelector('.panel');
  const tab = document.querySelector('.map-tab');
  function fit() {
    status.classList.remove('is-off');
    const s = status.getBoundingClientRect();
    if (s.width) status.classList.toggle('is-off', s.left < panel.getBoundingClientRect().right + 24);
    if (tab) tab.hidden = !!s.width && !status.classList.contains('is-off');
  }
  fit();
  addEventListener('resize', fit);

  // Chicago on the tiles: 0.4 degrees a pixel, from 180 W and 84 N
  const TW = 900, TH = 360, CX = (-87.63 + 180) / 0.4, CY = (84 - 41.88) / 0.4;

  // ── minimap: three zoom steps about Chicago, like the frame's own buttons ──
  const map = status.querySelector('.minimap');
  const world = map.querySelector('.map-world');
  const STEPS = [1, 2, 4], HOME = 1, MID = 116;
  let step = HOME;
  const btn = (k) => map.querySelector(`[data-map="${k}"]`);
  function show() {
    const s = STEPS[step];
    world.style.setProperty('--s', s);
    world.style.setProperty('--tx', `${MID - CX * s}px`);
    world.style.setProperty('--ty', `${MID - CY * s}px`);
    btn('out').disabled = step === 0;
    btn('in').disabled = step === STEPS.length - 1;
  }
  btn('out').addEventListener('click', () => { step = Math.max(0, step - 1); show(); });
  btn('in').addEventListener('click', () => { step = Math.min(STEPS.length - 1, step + 1); show(); });
  btn('reset').addEventListener('click', () => { step = HOME; show(); });
  show();

  // ── the full map: fit the world to the screen, then drag to move and scroll or pinch to zoom ──
  const dlg = document.querySelector('.worldmap');
  const view = dlg.querySelector('.wm-view');
  const full = dlg.querySelector('.wm-world');
  const me = dlg.querySelector('.wm-me');
  let fs = 1, fx = 0, fy = 0, fitS = 1, coins = [];
  function place() {
    // keep some of the world on screen whichever way it is dragged
    const w = TW * fs, h = TH * fs, vw = view.clientWidth, vh = view.clientHeight;
    fx = w <= vw ? (vw - w) / 2 : Math.min(0, Math.max(vw - w, fx));
    fy = h <= vh ? (vh - h) / 2 : Math.min(0, Math.max(vh - h, fy));
    full.style.transform = `translate(${fx}px, ${fy}px) scale(${fs})`;
    me.style.transform = `translate(${fx + CX * fs}px, ${fy + CY * fs}px)`;
    // coins too close to tell apart join the biggest one near them, and part again on zooming in
    const groups = [];
    for (const c of coins) {
      const sx = fx + c.x * fs + (c.home ? 30 : 0), sy = fy + c.y * fs;
      const g = groups.find((g) => Math.abs(g.sx - sx) < 34 && Math.abs(g.sy - sy) < 26);
      if (g) { g.all.push(c); c.el.hidden = true; continue; }
      groups.push({ sx, sy, all: [c] });
      c.el.hidden = false;
      c.el.style.transform = `translate(${fx + c.x * fs}px, ${sy}px)`;
    }
    for (const { all } of groups) {
      const [lead] = all, n = all.reduce((s, c) => s + c.n, 0);
      const where = all.length === 1 ? lead.where : all.map((c) => c.region).join(', ');
      setText(lead.count, n.toLocaleString('en-US'));
      setText(lead.label, where);
      const src = `img/hud/coin-${coin(n)}.png`;
      if (!lead.img.src.endsWith(src)) lead.img.src = src;
      lead.el.setAttribute('aria-label', `${where}: ${plural(n, 'visit')}`);
    }
  }
  const setText = (el, t) => { if (el.textContent !== t) el.textContent = t; };
  function zoomAt(k, px, py) {
    const s = Math.min(fitS * 10, Math.max(fitS, fs * k));
    fx = px - (px - fx) * (s / fs); fy = py - (py - fy) * (s / fs); fs = s;
    place();
  }
  // the minimap names what it opens until the visitor has opened it once
  const seen = () => { try { return !!localStorage.getItem('mapSeen'); } catch (e) { return false; } };
  status.classList.toggle('map-seen', seen());
  function openMap() {
    if (dlg.open) return;
    dlg.showModal();
    status.classList.add('map-seen');
    try { localStorage.setItem('mapSeen', '1'); } catch (e) { /* the hint stays */ }
    // the whole world across the screen, Chicago in the middle; on a tall phone screen the world
    // would be a thin strip, so it opens taller (60% of the height) and is dragged sideways
    fitS = Math.min(view.clientWidth / TW, view.clientHeight / TH);
    fs = Math.max(fitS, view.clientHeight * 0.6 / TH);
    fx = view.clientWidth / 2 - CX * fs; fy = view.clientHeight / 2 - CY * fs;
    place();
  }
  // Closing hands focus back to what opened the map. That ring is only wanted when the map was
  // opened from the keyboard on that button (Enter or Space); after a click, a tap or the M key the
  // button would light up with a ring nobody asked for, so it lets go of focus instead
  let fromKeys = false;
  const opener = (e) => { fromKeys = e.detail === 0; openMap(); };
  map.querySelector('.map-open').addEventListener('click', opener);
  if (tab) tab.addEventListener('click', opener);
  dlg.addEventListener('close', () => {
    if (!fromKeys) requestAnimationFrame(() => { if (document.activeElement !== document.body) document.activeElement.blur(); });
    fromKeys = false;
  });
  // touch screens have no wheel or Esc key: the hint names what they do have
  if (matchMedia('(pointer: coarse)').matches) dlg.querySelector('.wm-hint').textContent = 'Pinch to zoom, drag to move';
  dlg.querySelector('.wm-close').addEventListener('click', () => dlg.close());
  addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() !== 'm' || e.metaKey || e.ctrlKey || e.altKey) return;
    dlg.open ? dlg.close() : openMap();
  });
  view.addEventListener('wheel', (e) => {
    e.preventDefault();
    const r = view.getBoundingClientRect();
    zoomAt(Math.exp(-e.deltaY * 0.002), e.clientX - r.left, e.clientY - r.top);
  }, { passive: false });
  // one finger drags, two pinch
  const pts = new Map();
  let pinch = 0;
  // the browser's own image drag would cancel the pointer partway through
  view.addEventListener('dragstart', (e) => e.preventDefault());
  view.addEventListener('pointerdown', (e) => {
    view.setPointerCapture(e.pointerId);
    pts.set(e.pointerId, [e.clientX, e.clientY]);
    view.classList.add('is-dragging');
  });
  view.addEventListener('pointermove', (e) => {
    if (!pts.has(e.pointerId)) return;
    const [lx, ly] = pts.get(e.pointerId);
    pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 1) { fx += e.clientX - lx; fy += e.clientY - ly; place(); return; }
    const [a, b] = [...pts.values()];
    const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
    const r = view.getBoundingClientRect();
    if (pinch) zoomAt(d / pinch, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top);
    pinch = d;
  });
  const lift = (e) => {
    pts.delete(e.pointerId); pinch = 0;
    if (!pts.size) view.classList.remove('is-dragging');
  };
  view.addEventListener('pointerup', lift);
  view.addEventListener('pointercancel', lift);
  // arrow keys and +/- for those without a mouse
  dlg.addEventListener('keydown', (e) => {
    const step = 60, c = [view.clientWidth / 2, view.clientHeight / 2];
    const k = { ArrowLeft: [step, 0], ArrowRight: [-step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] }[e.key];
    if (k) { fx += k[0]; fy += k[1]; place(); e.preventDefault(); }
    else if (e.key === '+' || e.key === '=') zoomAt(1.25, ...c);
    else if (e.key === '-') zoomAt(0.8, ...c);
  });
  addEventListener('resize', () => { if (dlg.open) { fitS = Math.min(view.clientWidth / TW, view.clientHeight / TH); fs = Math.max(fs, fitS); place(); } });

  // ── visits: everyone else counts each time they open the site (a refresh in the same tab does
  // not), the owner's browsers never after their first; kept by the Cloudflare counter and shown as
  // the game's coins, which change at every hundred as in the game: copper up to 99, silver from
  // 100, gold from 10,000, platinum from 1,000,000 ──
  // the counter's addresses, tried in turn: its own domain first (workers.dev is blocked in
  // mainland China), then workers.dev
  const apis = (dlg.dataset.counter || '').split(/\s+/).filter(Boolean);
  async function ask(path, method) {
    for (const api of apis) {
      try {
        const r = await fetch(`${api}/${path}`, { method, signal: AbortSignal.timeout(6000) });
        if (r.ok) return r.json();
      } catch (e) { /* try the next address */ }
    }
    return null;
  }
  const total = dlg.querySelector('.wm-total');
  const names = new Intl.DisplayNames(['en'], { type: 'region' });
  const coin = (n) => (n >= 1e6 ? 'platinum' : n >= 1e4 ? 'gold' : n >= 100 ? 'silver' : 'copper');
  const plural = (n, w) => `${n.toLocaleString('en-US')} ${w}${n === 1 ? '' : 's'}`;
  function drawCoins({ total: t, places }) {
    const box = dlg.querySelector('.wm-places');
    box.textContent = '';
    coins = places.filter((p) => p.lat <= 84 && p.lat >= -60).map((p) => {
      let country = p.country;
      try { country = names.of(p.country); } catch (e) { /* keep the code */ }
      const where = p.region && p.region !== p.country ? `${p.region}, ${country}` : country;
      const el = document.createElement('span');
      el.className = 'wm-place';
      el.tabIndex = 0;
      el.setAttribute('role', 'img');
      el.setAttribute('aria-label', `${where}: ${plural(p.n, 'visit')}`);
      el.innerHTML = `<img src="img/hud/coin-${coin(p.n)}.png" alt="" draggable="false"><span class="wm-count"></span><span class="wm-where"></span>`;
      box.append(el);
      const x = (p.lon + 180) / 0.4, y = (84 - p.lat) / 0.4;
      // the home region sits beside the head rather than under it
      const home = Math.hypot(x - CX, y - CY) < 8;
      if (home) el.classList.add('is-home');
      return { el, x, y, n: p.n, where, region: p.region || country, home,
        img: el.querySelector('img'), count: el.querySelector('.wm-count'), label: el.querySelector('.wm-where') };
    }).sort((a, b) => b.n - a.n);
    total.textContent = `${plural(t, 'visit')} from ${plural(places.length, 'region')}`;
    total.hidden = !t;
    place();
  }
  async function visitors() {
    if (!apis.length) return;
    // opening the site once with ?me marks a browser as the owner's
    let counted = true;
    // a local preview never counts, only the published site
    const local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
    if (!local) try {
      if (new URLSearchParams(location.search).has('me')) localStorage.setItem('owner', '1');
      counted = !!localStorage.getItem('owner') || !!sessionStorage.getItem('counted');
    } catch (e) { /* storage blocked: only read the counts */ }
    // the map works without coins if no address answers
    const data = await ask(counted ? 'stats' : 'hit', counted ? 'GET' : 'POST');
    if (!data) return;
    drawCoins(data);
    if (!counted) try { sessionStorage.setItem('counted', '1'); } catch (e) { /* counted again on refresh */ }
  }
  visitors();

  // ── gold watch: Chicago's time and zone, e.g. 5:17 PM CDT ──
  const clock = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' });
  const tick = () => set('time', clock.format(new Date()));
  tick();
  setInterval(tick, 1000);

  // ── weather radio: Chicago's temperature and sky now, from Open-Meteo, every 15 minutes ──
  const SKY = [[0, 'Clear'], [1, 'Mostly clear'], [2, 'Partly cloudy'], [3, 'Cloudy'], [45, 'Fog'], [51, 'Drizzle'],
    [61, 'Rain'], [66, 'Freezing rain'], [71, 'Snow'], [77, 'Snow grains'], [80, 'Showers'], [85, 'Snow showers'], [95, 'Thunderstorm']];
  const sky = (code) => { let t = ''; for (const [c, name] of SKY) if (code >= c) t = name; return t; };
  // the sky shows it too: snow, rain or a storm falls past the panels, cloud greys the sky;
  // ?weather=snow (or rain, storm, cloudy, clear) shows one on any day
  const kind = (code) => code >= 95 ? 'storm' : (code >= 71 && code <= 77) || code === 85 || code === 86 ? 'snow'
    : code >= 51 ? 'rain' : code === 3 || code === 45 || code === 48 ? 'cloudy' : 'clear';
  const forced = new URLSearchParams(location.search).get('weather');
  if (forced) document.documentElement.dataset.weather = forced;
  async function weather() {
    try {
      const r = await fetch('https://api.open-meteo.com/v1/forecast?latitude=41.88&longitude=-87.63&current=temperature_2m,weather_code&temperature_unit=fahrenheit&timezone=America%2FChicago');
      const { current } = await r.json();
      const f = current.temperature_2m, c = (f - 32) * 5 / 9;
      set('weather', `${Math.round(f)}\u00b0F (${Math.round(c)}\u00b0C), ${sky(current.weather_code)}`);
      if (!forced) document.documentElement.dataset.weather = kind(current.weather_code);
    } catch (e) { /* keep the last reading */ }
  }
  weather();
  setInterval(weather, 15 * 60 * 1000);
})();
