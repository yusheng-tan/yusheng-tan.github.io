// Holidays, as the game has its seasonal events: on the right dates the town dresses up by itself
// and goes back afterwards. American and Chinese holidays across the year; each brings Terraria's own
// lights, streamers, lanterns or wreaths under the top bar, an event line on the HUD, and props, hats, fireworks or falling
// things that critters.js draws (it reads window.SEASON). ?holiday=<key> shows one on any day,
// ?holiday=none shows none.
(() => {
  // Chinese New Year, Dragon Boat, Qixi, Mid-Autumn and Double Ninth (lunar 1/1, 5/5, 7/7, 8/15,
  // 9/9), worked out from the lunar calendar for each year
  const LUNAR = {
    2026: ['02-17', '06-19', '08-19', '09-25', '10-18'], 2027: ['02-06', '06-09', '08-08', '09-15', '10-08'],
    2028: ['01-26', '05-28', '08-26', '10-03', '10-26'], 2029: ['02-13', '06-16', '08-16', '09-22', '10-16'],
    2030: ['02-03', '06-05', '08-05', '09-12', '10-05'], 2031: ['01-23', '06-24', '08-24', '10-01', '10-24'],
    2032: ['02-11', '06-12', '08-12', '09-19', '10-12'], 2033: ['01-31', '06-01', '08-01', '09-08', '10-01'],
    2034: ['02-19', '06-20', '08-20', '09-27', '10-20'], 2035: ['02-08', '06-10', '08-10', '09-16', '10-09'],
    2036: ['01-28', '05-30', '08-28', '10-04', '10-27'], 2037: ['02-15', '06-18', '08-17', '09-24', '10-17'],
    2038: ['02-04', '06-07', '08-07', '09-13', '10-07'], 2039: ['01-24', '05-27', '08-26', '10-02', '10-26'],
    2040: ['02-12', '06-14', '08-14', '09-20', '10-14'],
  };
  const day = (y, m, d) => new Date(y, m - 1, d);
  const add = (dt, n) => new Date(dt.getFullYear(), dt.getMonth(), dt.getDate() + n);
  // the nth weekday (0 = Sunday) of a month; n = -1 for the last
  function nth(y, m, wd, n) {
    if (n > 0) { const f = day(y, m, 1); return add(f, (wd - f.getDay() + 7) % 7 + 7 * (n - 1)); }
    const l = day(y, m + 1, 0); return add(l, -((l.getDay() - wd + 7) % 7));
  }
  // Easter Sunday (the Gregorian computus)
  function easter(y) {
    const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4;
    const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
    const month = Math.floor((h + l - 7 * m + 114) / 31), dd = ((h + l - 7 * m + 114) % 31) + 1;
    return day(y, month, dd);
  }

  // the fireworks' colours on New Year's Eve
  const LIGHTS = ['#ff4d4d', '#ffd34a', '#4dd26b', '#4da6ff', '#ff7ae0'];

  // every holiday in year y: its day, the days before and after it that it lasts, and its look:
  // garland runs along under the top bar, hang hangs from it, props stand on the grass, hats go on
  // the player and the town NPCs, fall is what drifts down
  function holidays(y) {
    const L = (LUNAR[y] || []).map((s) => { const [m, d] = s.split('-').map(Number); return day(y, m, d); });
    const list = [
      { key: 'newyear', garland: 'lights', name: 'New Year', on: day(y, 1, 1), before: 1, after: 1, fireworks: LIGHTS, hats: 'party-hat', props: ['party-present'] },
      { key: 'newyear', garland: 'lights', name: 'New Year', on: day(y + 1, 1, 1), before: 1, after: 0, fireworks: LIGHTS, hats: 'party-hat', props: ['party-present'] },
      { key: 'valentine', garland: 'streamer-pink', name: 'Valentine’s Day', on: day(y, 2, 14), before: 5, after: 0, fall: 'heart', props: ['rose', 'rose'] },
      { key: 'stpatrick', garland: 'streamer-green', name: 'St. Patrick’s Day', on: day(y, 3, 17), before: 4, after: 0, props: ['lucky-clover', 'lucky-clover', 'lucky-clover'], hats: 'leprechaun-hat' },
      { key: 'qingming', garland: 'streamer-green', name: 'Qingming Festival', on: day(y, 4, 4), before: 2, after: 2, kites: ['koi-kite', 'bunny-kite', 'goldfish-kite'], fall: 'petal' },
      { key: 'easter', garland: 'streamer-pink', name: 'Easter', on: easter(y), before: 6, after: 1, props: ['egg-pink', 'egg-blue', 'egg-pink', 'egg-blue'] },
      { key: 'mothers', garland: 'streamer-pink', name: 'Mother’s Day', on: nth(y, 5, 0, 2), before: 4, after: 0, props: ['rose', 'rose', 'rose'], fall: 'petal' },
      { key: 'memorial', garland: 'streamer-blue', name: 'Memorial Day', on: nth(y, 5, 1, -1), before: 2, after: 0, props: ['flag', 'flag'] },
      { key: 'fathers', garland: 'streamer-blue', name: 'Father’s Day', on: nth(y, 6, 0, 3), before: 4, after: 0, props: ['present'] },
      { key: 'july4', garland: 'streamer-blue', name: 'Independence Day', on: day(y, 7, 4), before: 4, after: 1, fireworks: ['#ff4d4d', '#f6f3ec', '#4da6ff'], props: ['flag', 'flag', 'flag'] },
      { key: 'labor', garland: 'streamer-blue', name: 'Labor Day', on: nth(y, 9, 1, 1), before: 2, after: 0, props: ['flag'] },
      { key: 'national', hang: 'chinese-lantern', name: 'National Day', on: day(y, 10, 1), before: 0, after: 6, fireworks: ['#ff4d4d', '#ffcf3a'], props: ['chinese-lantern'] },
      { key: 'halloween', hang: 'hanging-jack', name: 'Halloween', on: day(y, 10, 31), before: 13, after: 0, props: ['jack-o-lantern', 'jack-o-lantern', 'jack-o-lantern'] },
      { key: 'thanksgiving', hang: 'hanging-jack', name: 'Thanksgiving', on: nth(y, 11, 4, 4), before: 6, after: 1, props: ['roasted-bird', 'pumpkin-pie', 'jack-o-lantern'], fall: 'leaf' },
      { key: 'christmas', garland: 'lights', hang: 'holly', name: 'Christmas', on: day(y, 12, 25), before: 24, after: 5, props: ['christmas-tree', 'present', 'christmas-tree-lights', 'party-present', 'present', 'christmas-tree'], hats: 'santa-hat' },
    ];
    if (L.length) {
      list.push(
        { key: 'spring', hang: 'chinese-lantern', name: 'Spring Festival', on: L[0], before: 7, after: 12, fireworks: ['#ff4d4d', '#ffcf3a', '#ff9b2a'], props: ['chinese-lantern', 'chinese-lantern'] },
        { key: 'lantern', hang: 'chinese-lantern', name: 'Lantern Festival', on: add(L[0], 14), before: 1, after: 0, fireworks: ['#ff4d4d', '#ffcf3a'], props: ['chinese-lantern', 'chinese-lantern', 'chinese-lantern', 'chinese-lantern'] },
        { key: 'dragonboat', garland: 'streamer-green', name: 'Dragon Boat Festival', on: L[1], before: 5, after: 0, props: ['zongzi', 'zongzi', 'zongzi'] },
        { key: 'qixi', garland: 'streamer-pink', name: 'Qixi Festival', on: L[2], before: 4, after: 0, fall: 'heart', props: ['rose'] },
        { key: 'midautumn', hang: 'chinese-lantern', name: 'Mid-Autumn Festival', on: L[3], before: 7, after: 1, props: ['mooncake', 'mooncake', 'chinese-lantern'] },
        { key: 'chongyang', garland: 'streamer-green', name: 'Double Ninth Festival', on: L[4], before: 2, after: 0, props: ['daybloom', 'daybloom', 'daybloom'] },
      );
    }
    return list;
  }

  // today's holiday: of those whose span takes in today, the one whose own day is nearest
  function today(now) {
    const t = day(now.getFullYear(), now.getMonth() + 1, now.getDate());
    let best = null, gap = Infinity;
    for (const h of holidays(t.getFullYear())) {
      if (t < add(h.on, -h.before) || t > add(h.on, h.after)) continue;
      const g = Math.abs(t - h.on);
      if (g < gap) { gap = g; best = h; }
    }
    return best;
  }

  const ask = new URLSearchParams(location.search).get('holiday');
  let season = today(new Date());
  if (ask) {
    const y = new Date().getFullYear();
    season = ask === 'none' ? null : holidays(y).find((h) => h.key === ask) || season;
  }
  window.SEASON = season;
  if (!season) return;
  document.documentElement.dataset.holiday = season.key;

  // Terraria's own decorations hung under the top bar: Christmas lights or party streamers along
  // it, and lanterns, jack-o'-lanterns or holly wreaths hanging from its two ends
  const plank = document.querySelector('.plank');
  if (plank && season.garland) {
    const g = document.createElement('div');
    g.className = `garland ${season.garland === 'lights' ? 'lights' : 'streamer'}`;
    g.style.backgroundImage = `url(img/world/${season.garland}.png)`;
    g.setAttribute('aria-hidden', 'true');
    plank.appendChild(g);
  }
  if (plank && season.hang) {
    // one at each end of the bar, hanging mostly over the sky, so they never cover the text
    for (const side of ['left', 'right']) {
      const h = document.createElement('img');
      h.className = `hang hang-${season.hang} ${side}`; h.src = `img/world/${season.hang}.png`; h.alt = '';
      plank.appendChild(h);
    }
  }


  // the event line under the weather radio, as the game announces its events
  const info = document.querySelector('.status .info, .info');
  if (info) {
    const li = document.createElement('li');
    li.className = 'event';
    const icon = (season.props || season.kites || ['chinese-lantern'])[0];
    li.innerHTML = `<span class="event-icon" style="background-image:url(img/world/${icon}.png)"></span><span>${season.name}</span>`;
    info.appendChild(li);
  }
})();
