// Pixel-art meadow behind the page. Every piece is drawn once per resize;
// CSS handles the day/night change and all movement.
(function () {
  var scene = document.getElementById('scene');
  if (!scene) return;

  var DAY = {
    far: '#d8c5cb', near: '#a9cb85', ground: '#b8d68c', leaf: '#7ba46a', shade: '#67905a',
    trunk: '#7d5a3c', blade: '#d6e39a', tuft: '#9fc07c', stem: '#7ba46a', eye: '#ffd92e',
    petals: ['#ff8fb0', '#b97cff', '#ff8562', '#9bd8d3', '#ffd92e']
  };
  var NIGHT = {
    far: '#1a2d49', near: '#173a40', ground: '#14313a', leaf: '#1f4d49', shade: '#183f3e',
    trunk: '#2c2a36', blade: '#1f4448', tuft: '#1b3f43', stem: '#1f4d49', eye: '#8f8650',
    petals: ['#7d5570', '#5f4c93', '#7d5350', '#48747f', '#8f8650']
  };

  // seeded so the meadow looks the same on every load and in both themes
  function seeded(s) {
    return function () { s = (s * 16807) % 2147483647; return s / 2147483647; };
  }

  function prepare(id, w, h, px) {
    var c = document.getElementById(id);
    c.width = w; c.height = h;
    c.style.width = w * px + 'px'; c.style.height = h * px + 'px';
    var ctx = c.getContext('2d');
    return function (color, x, y, rw, rh) {
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(rw), Math.round(rh));
    };
  }

  function tree(box, c, x, base, r) {
    var h = r * 2, trunk = Math.round(r * 0.8);
    box(c.trunk, x - 1, base - trunk, r > 6 ? 3 : 2, trunk);
    for (var i = 0; i < h; i++) {
      var t = (i - i % 2) / (h - 1);
      var half = Math.max(1, Math.round(r * Math.sin(Math.PI * Math.pow(t * 0.86 + 0.07, 0.8))));
      var y = base - trunk - h + i;
      box(c.leaf, x - half, y, half * 2, 1);
      if (i > 3) box(c.shade, x + half - Math.ceil(half / 3), y, Math.ceil(half / 3), 1);
    }
  }

  function flower(box, c, x, y, petal) {
    box(c.stem, x + 1, y + 4, 2, 2);
    box(petal, x, y, 4, 4);
    box(petal, x - 1, y + 1, 6, 2);
    box(c.eye, x + 1, y + 1, 2, 1);
  }

  function hill(box, color, x, w, steps, horizon) {
    for (var i = 0; i < steps; i++) {
      box(color, x + w * 0.11 * i, horizon - 2 * (i + 1), w * (1 - 0.2 * i), 2 * (i + 1));
    }
  }

  function land(id, c, w, h, horizon, px) {
    var box = prepare(id, w, h, px), rnd = seeded(77), i;
    hill(box, c.far, -w * 0.06, w * 0.32, 4, horizon);
    hill(box, c.far, w * 0.63, w * 0.34, 4, horizon);
    hill(box, c.near, w * 0.27, w * 0.24, 3, horizon);
    box(c.ground, 0, horizon, w, h - horizon);

    var depth = h - horizon, area = w * depth;
    for (i = 0; i < area / 260; i++) box(c.blade, rnd() * w, horizon + 3 + rnd() * depth, 4 + rnd() * 5, 1);
    for (i = 0; i < area / 420; i++) box(c.tuft, rnd() * w, horizon + 4 + rnd() * depth, 2, 2);

    var small = w * px < 700;
    var edgeRoom = w * px > 1380; // below this the left trees would sit behind the hero icons
    (small ? [[0.05, 2, 5], [0.93, 3, 5]] : [[edgeRoom ? 0.026 : 0.25, 6, 8], [edgeRoom ? 0.33 : 0.36, 3, 5], [0.68, 3, 5], [edgeRoom ? 0.072 : 0.3, 2, 6], [0.455, 9, 7], [0.95, 5, 6]]).forEach(function (t) {
      tree(box, c, Math.round(w * t[0]), horizon + t[1], t[2]);
    });

    var count = Math.max(5, Math.round(w / 20));
    for (i = 0; i < count; i++) {
      flower(box, c, Math.round((i + 0.2 + rnd() * 0.6) * w / count),
        Math.round(horizon + 5 + rnd() * (depth * 0.6)), c.petals[i % c.petals.length]);
    }
  }

  function disc(id, r, px, color, craters) {
    var box = prepare(id, r * 2, r * 2, px);
    for (var y = 0; y < r * 2; y++) {
      var dy = y + 0.5 - r, half = Math.round(Math.sqrt(r * r - dy * dy));
      box(color, r - half, y, half * 2, 1);
    }
    (craters || []).forEach(function (k) { box('#c3cfdd', k[0], k[1], k[2], k[2]); });
  }

  function stars(id, seed, w, h, px) {
    var box = prepare(id, w, h, px), rnd = seeded(seed);
    for (var i = 0; i < w * h / 1500; i++) {
      box(rnd() > 0.8 ? '#a9f0e4' : '#dbe6f2', rnd() * w, rnd() * h, 1, 1);
    }
  }

  function build() {
    var vw = window.innerWidth, vh = window.innerHeight;
    var px = vw < 700 ? 4 : 5;
    var w = Math.ceil(vw / px), depth = Math.round(vh * (vw < 700 ? 0.1 : 0.19) / px), above = 24;
    land('landDay', DAY, w, depth + above, above, px);
    land('landNight', NIGHT, w, depth + above, above, px);
    scene.style.setProperty('--ground', depth * px + 'px');
    disc('sun', 9, px, '#ff5a00');
    disc('moon', 8, px, '#eaf3fb', [[4, 4, 3], [10, 6, 2], [6, 10, 2], [11, 11, 1]]);
    stars('starsA', 11, Math.ceil(vw / 3), Math.ceil(vh * 0.75 / 3), 3);
    stars('starsB', 29, Math.ceil(vw / 3), Math.ceil(vh * 0.75 / 3), 3);
    ['cloudA', 'cloudB', 'cloudC'].forEach(function (id) {
      var box = prepare(id, 22, 8, px);
      [[0, 3, 22, 3], [2, 1, 5, 3], [9, 1, 4, 2], [14, 2, 4, 2], [2, 6, 18, 1]].forEach(function (r) {
        box('#fffaf3', r[0], r[1], r[2], r[3]);
      });
    });
  }

  var rnd = seeded(5);
  for (var i = 0; i < 12; i++) {
    var f = document.createElement('i');
    f.className = 'firefly';
    f.style.cssText = 'left:' + (4 + rnd() * 92).toFixed(1) + '%;bottom:' + (3 + rnd() * 20).toFixed(1) +
      '%;animation-delay:-' + (rnd() * 7).toFixed(1) + 's';
    scene.appendChild(f);
  }

  // sink the meadow while the middle sections are being read, so it stays clear of the text
  function settle() {
    var y = window.scrollY, vh = window.innerHeight;
    var left = document.documentElement.scrollHeight - vh - y;
    scene.classList.toggle('low', y > vh * 0.4 && left > 80);
  }
  window.addEventListener('scroll', settle, { passive: true });

  // mobile browsers fire resize as the address bar hides; ignore those
  var lastW = window.innerWidth, lastH = window.innerHeight;
  window.addEventListener('resize', function () {
    if (window.innerWidth === lastW && Math.abs(window.innerHeight - lastH) < 120) return;
    lastW = window.innerWidth; lastH = window.innerHeight;
    build();
    settle();
  });
  build();
  settle();
})();
