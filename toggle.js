// Dithered day/night switch: the sun rolls across the pill and wanes into a
// crescent moon while a dithered band of dawn sweeps the whole page.
(function () {
  var root = document.documentElement;
  var button = document.getElementById('themeToggle');
  var ctx = button.querySelector('canvas').getContext('2d');
  var W = 88, H = 40, R = H / 2, KNOB = R - 3, DURATION = 900;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  var system = window.matchMedia('(prefers-color-scheme: light)');

  var BAYER = [
    0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26,
    12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22,
    3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25,
    15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21
  ];
  function threshold(x, y) { return (BAYER[(y & 7) * 8 + (x & 7)] + 0.5) / 64; }

  var CREAM = [255, 243, 219], ORANGE = [245, 134, 31], EMBER = [207, 98, 16];
  var NAVY = [34, 57, 114], DEEP = [14, 24, 52], INK = [8, 13, 30];
  var STARS = [[12, 13], [19, 27], [25, 9], [31, 19], [37, 31], [42, 12], [9, 22], [28, 33], [48, 24], [60, 8]];
  var CRATERS = [[0.05, 0.25, 0.24], [-0.3, 0.62, 0.16], [0.15, -0.35, 0.17], [-0.5, -0.1, 0.12]];

  // p: 0 = day, 1 = night
  function draw(p) {
    var img = ctx.createImageData(W, H);
    var kx = R + p * (W - 2 * R);
    var edge = -12 + p * (W + 24);
    var a = p * 2.2, lx = -Math.sin(a) * 0.9, ly = Math.sin(a) * 0.42, lz = Math.cos(a);

    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
      var cx = x + 0.5, cy = y + 0.5, b = threshold(x, y);
      var ex = Math.max(R - cx, cx - (W - R), 0);
      var rim = R - Math.hypot(ex, cy - R);
      if (rim < 0) continue;

      var nx = (cx - kx) / KNOB, ny = (cy - R) / KNOB, d2 = nx * nx + ny * ny;
      var night = (edge - cx) / 22 + 0.5 > b;
      var c;
      if (d2 <= 1) {
        // the knob is shaded as a sphere, then dithered to two tones
        var lit = nx * lx + ny * ly + Math.sqrt(1 - d2) * lz;
        if (lit * 2.4 + 0.05 > b) {
          c = CREAM;
          if (p > 0.12) CRATERS.forEach(function (k) {
            if (Math.hypot(nx - k[0], ny - k[1]) < k[2] && b < 0.55) c = night ? DEEP : EMBER;
          });
        } else if (p < 0.12) c = ORANGE;
        else c = (0.42 - Math.hypot(nx - 0.25, ny) * 0.4) > b ? NAVY : INK;
      } else {
        var shade = Math.max((3.5 - rim) / 4, (1.35 - Math.sqrt(d2)) * 1.6);
        c = shade > b ? (night ? DEEP : EMBER) : (night ? NAVY : ORANGE);
      }
      img.data.set([c[0], c[1], c[2], 255], (y * W + x) * 4);
    }
    STARS.forEach(function (s) {
      if (edge - s[0] > 14 && Math.hypot(s[0] - kx, s[1] - R) > KNOB + 2) {
        img.data.set([255, 243, 219, 255], (s[1] * W + s[0]) * 4);
      }
    });
    ctx.putImageData(img, 0, 0);
  }

  // dithered edges for the page sweep, handed to CSS as mask images
  function ditherEdge(fadeRight) {
    var c = document.createElement('canvas'), cols = 24, cell = 4;
    c.width = cols * cell; c.height = 8 * cell;
    var g = c.getContext('2d');
    for (var y = 0; y < 8; y++) for (var x = 0; x < cols; x++) {
      var t = (x + 0.5) / cols;
      if ((fadeRight ? 1 - t : t) > threshold(x, y)) g.fillRect(x * cell, y * cell, cell, cell);
    }
    return 'url(' + c.toDataURL() + ')';
  }
  root.style.setProperty('--edge-night', ditherEdge(true));
  root.style.setProperty('--edge-day', ditherEdge(false));

  function saved() { try { return localStorage.getItem('theme'); } catch (e) { return null; } }
  function apply(theme) {
    root.dataset.theme = theme;
    button.setAttribute('aria-checked', String(theme === 'dark'));
  }

  var pos = root.dataset.theme === 'dark' ? 1 : 0, frame = 0;
  function roll(target) {
    cancelAnimationFrame(frame);
    if (reduced.matches) { pos = target; draw(pos); return; }
    var from = pos, start;
    frame = requestAnimationFrame(function step(now) {
      if (start === undefined) start = now;
      var t = Math.min(1, (now - start) / DURATION);
      var eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      pos = from + (target - from) * eased;
      draw(pos);
      if (t < 1) frame = requestAnimationFrame(step);
    });
  }

  var sweep = null, wanted = root.dataset.theme;
  function change(theme) {
    wanted = theme;
    var target = theme === 'dark' ? 1 : 0;
    // without View Transitions the page cross-fades through its normal CSS
    if (reduced.matches || !document.startViewTransition) { apply(theme); roll(target); return; }
    root.classList.remove('to-dark', 'to-light');
    root.classList.add('sweeping', 'to-' + theme);
    var mine = sweep = document.startViewTransition(function () { apply(theme); });
    mine.ready.then(function () { roll(target); }, function () { roll(target); });
    mine.finished.finally(function () {
      if (sweep === mine) root.classList.remove('sweeping', 'to-dark', 'to-light');
    });
  }

  button.addEventListener('click', function () {
    var next = wanted === 'light' ? 'dark' : 'light';
    try { localStorage.setItem('theme', next); } catch (e) { /* storage blocked: lasts for this visit */ }
    change(next);
  });
  system.addEventListener('change', function (e) {
    if (!saved()) change(e.matches ? 'light' : 'dark');
  });
  apply(root.dataset.theme);
  draw(pos);
})();
