/* Holiday Favorites: lights, snowfall, one-at-a-time playback, share, play/download tracking. */
(function () {
  'use strict';
  var STATS = 'https://music-stats.thegoodneighborguard.com/e';
  var sec = document.getElementById('holiday');
  if (!sec) return;

  /* ── tracking (fire-and-forget; never blocks playback/download) ── */
  var seenPlay = {};
  function track(song, type) {
    try {
      var body = JSON.stringify({ song: song, type: type });
      if (navigator.sendBeacon) navigator.sendBeacon(STATS, new Blob([body], { type: 'text/plain' }));
      else fetch(STATS, { method: 'POST', body: body, headers: { 'Content-Type': 'text/plain' }, keepalive: true }).catch(function () {});
    } catch (e) {}
  }

  /* ── lights ── */
  var colors = ['#ff3b4e', '#ffd23f', '#2fe07a', '#3da8ff', '#ff8a2b'];
  var lights = sec.querySelector('.xm-lights');
  var n = Math.max(10, Math.round(sec.clientWidth / 54));
  for (var i = 0; i < n; i++) {
    var b = document.createElement('i');
    b.style.setProperty('--c', colors[i % colors.length]);
    b.style.setProperty('--d', (i % 5) * 0.3 + 's');
    lights.appendChild(b);
  }

  /* ── players ── */
  var tiles = sec.querySelectorAll('.xm-tile');
  var toast = sec.querySelector('.xm-toast');
  var toastT;
  function say(msg) {
    toast.textContent = msg;
    clearTimeout(toastT);
    toastT = setTimeout(function () { toast.textContent = ''; }, 4000);
  }

  Array.prototype.forEach.call(tiles, function (tile) {
    var song = tile.getAttribute('data-song');
    var audio = tile.querySelector('audio');
    var art = tile.querySelector('[data-toggle]');
    var label = tile.querySelector('.xm-song').textContent;

    art.addEventListener('click', function () {
      if (audio.paused) audio.play().catch(function () { say('Tap the play button on the player to start.'); });
      else audio.pause();
    });
    audio.addEventListener('play', function () {
      Array.prototype.forEach.call(tiles, function (o) {
        var a = o.querySelector('audio');
        if (a !== audio && !a.paused) a.pause();
      });
      tile.classList.add('is-playing');
      art.setAttribute('aria-label', 'Pause ' + label);
      if (!seenPlay[song]) { seenPlay[song] = 1; track(song, 'play'); }
    });
    function stopped() { tile.classList.remove('is-playing'); art.setAttribute('aria-label', 'Play ' + label); }
    audio.addEventListener('pause', stopped);
    audio.addEventListener('ended', function () { stopped(); seenPlay[song] = 0; });
    audio.addEventListener('error', function () { say('Sorry, that song could not load. Try the Download button.'); });

    tile.querySelector('[data-dl]').addEventListener('click', function () { track(song, 'download'); say('Downloading ' + label + ' — enjoy! 🎅'); });

    tile.querySelector('[data-share]').addEventListener('click', function () {
      var btn = this, url = btn.getAttribute('data-url'), title = btn.getAttribute('data-title');
      track(song, 'share');
      if (navigator.share) {
        navigator.share({ title: title, text: 'Free Christmas comedy song: ' + label + ' 🎄', url: url }).catch(function () {});
        return;
      }
      var fb = 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(function () { say('Link copied! Paste it anywhere to share.'); },
          function () { window.open(fb, '_blank', 'noopener'); });
      } else window.open(fb, '_blank', 'noopener');
    });
  });

  /* ── snowfall (canvas; paused offscreen/hidden; off for reduced-motion) ── */
  var cv = sec.querySelector('.xm-snow');
  if (!cv.getContext || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var ctx = cv.getContext('2d'), W, H, flakes = [], raf = 0, visible = true;
  function size() {
    var r = sec.getBoundingClientRect();
    W = cv.width = Math.round(r.width); H = cv.height = Math.round(r.height);
    var count = Math.min(90, Math.round(W / 14));
    while (flakes.length < count) flakes.push(mk(true));
    flakes.length = count;
  }
  function mk(init) {
    return { x: Math.random() * (W || 800), y: init ? Math.random() * (H || 600) : -6, r: 1 + Math.random() * 2.6,
             v: 0.5 + Math.random() * 1.2, s: Math.random() * Math.PI * 2 };
  }
  function tick() {
    raf = 0;
    if (!visible || document.hidden) return;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(255,255,255,.85)';
    ctx.beginPath();
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.y += f.v; f.s += 0.02; f.x += Math.sin(f.s) * 0.5;
      if (f.y > H + 6) flakes[i] = f = mk(false);
      ctx.moveTo(f.x + f.r, f.y); ctx.arc(f.x, f.y, f.r, 0, 6.283);
    }
    ctx.fill();
    raf = requestAnimationFrame(tick);
  }
  function kick() { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(tick); }
  size();
  window.addEventListener('resize', size);
  document.addEventListener('visibilitychange', kick);
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; kick(); }).observe(sec);
  kick();
})();
