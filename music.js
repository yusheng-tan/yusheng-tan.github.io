// A music box for the owner's own songs. They live in music/ beside the page on the owner's own
// computer and are never published, so the button only appears where music/playlist.json can be
// read; on the public site it stays hidden. Music is off until the button is pressed, and then
// plays the list in order from the first song, round and round.
(() => {
  const btn = document.querySelector('.music-tab');
  const now = document.querySelector('.music-now');
  if (!btn || !now) return;
  const title = now.querySelector('.music-title');
  const next = now.querySelector('.music-next');
  let list = [], at = 0, audio = null;

  fetch('music/playlist.json', { cache: 'no-store' })
    .then((r) => (r.ok ? r.json() : []))
    .then((songs) => {
      list = Array.isArray(songs) ? songs.filter((s) => s && s.file) : [];
      if (list.length) btn.hidden = false;
    })
    .catch(() => {});

  function load(i) {
    at = (i + list.length) % list.length;
    const s = list[at];
    audio.src = 'music/' + encodeURIComponent(s.file);
    title.textContent = s.by ? `${s.title}, ${s.by}` : s.title;
  }
  function on() {
    if (!audio) {
      audio = new Audio();
      audio.preload = 'none';
      audio.addEventListener('ended', () => { load(at + 1); audio.play().catch(() => {}); });
      load(0);
    }
    audio.play().catch(() => {});
    btn.setAttribute('aria-pressed', 'true');
    now.hidden = false;
  }
  function off() {
    if (audio) audio.pause();
    btn.setAttribute('aria-pressed', 'false');
    now.hidden = true;
  }
  btn.addEventListener('click', () => (btn.getAttribute('aria-pressed') === 'true' ? off() : on()));
  next.addEventListener('click', () => { load(at + 1); audio.play().catch(() => {}); });
})();
