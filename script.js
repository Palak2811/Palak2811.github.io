// ---- typewriter name ----
(function () {
  var el = document.getElementById('typed');
  if (!el) return;
  var word = 'Palak';
  var i = 0;
  (function tick() {
    if (i <= word.length) {
      el.textContent = word.slice(0, i++);
      setTimeout(tick, 130);
    }
  })();
})();

// ---- nav ----
var nav = document.getElementById('nav');
var toggle = document.getElementById('navToggle');
var links = document.getElementById('navLinks');

window.addEventListener('scroll', function () {
  nav.classList.toggle('scrolled', window.scrollY > 20);
});

toggle.addEventListener('click', function () {
  var open = links.classList.toggle('open');
  toggle.setAttribute('aria-expanded', String(open));
});
links.addEventListener('click', function (e) {
  if (e.target.tagName === 'A') links.classList.remove('open');
});

// ---- experience tabs ----
document.querySelectorAll('.tab').forEach(function (tab) {
  tab.addEventListener('click', function () {
    document.querySelectorAll('.tab').forEach(function (t) { t.classList.remove('active'); });
    document.querySelectorAll('.panel').forEach(function (p) { p.classList.remove('active'); });
    tab.classList.add('active');
    document.getElementById(tab.dataset.panel).classList.add('active');
  });
});

// ---- scroll reveal ----
var io = new IntersectionObserver(function (entries) {
  entries.forEach(function (en) {
    if (en.isIntersecting) {
      en.target.classList.add('visible');
      io.unobserve(en.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });

// ---- contact phone: receiver lifts when scrolled into view ----
(function () {
  var phone = document.getElementById('contactPhone');
  if (!phone) return;
  var hand = document.getElementById('phoneLift');
  var cord = document.getElementById('phoneCord');
  var LOOPS = 30, STEPS = LOOPS * 12, RADIUS = 6;

  // lift: 0 = receiver on the hook, 1 = fully raised
  function draw(lift) {
    var deg = -9 * lift, rise = -88 * lift, a = deg * Math.PI / 180;
    hand.setAttribute('transform', 'translate(0 ' + rise + ') rotate(' + deg + ' 330 200)');

    // cord runs from the base to the receiver's left cup, wherever that is now
    var ox = 190 - 330, oy = 252 - 200;
    var x3 = 330 + ox * Math.cos(a) - oy * Math.sin(a);
    var y3 = 200 + ox * Math.sin(a) + oy * Math.cos(a) + rise;
    var p = [[206, 386], [70, 470 - 20 * lift], [105, 330 - 60 * lift], [x3, y3]];
    var d = '';
    for (var i = 0; i <= STEPS; i++) {
      var t = i / STEPS, u = 1 - t, pos = [0, 0], tan = [0, 0];
      for (var k = 0; k < 2; k++) {
        pos[k] = u*u*u*p[0][k] + 3*u*u*t*p[1][k] + 3*u*t*t*p[2][k] + t*t*t*p[3][k];
        tan[k] = u*u*(p[1][k]-p[0][k]) + 2*u*t*(p[2][k]-p[1][k]) + t*t*(p[3][k]-p[2][k]);
      }
      var len = Math.hypot(tan[0], tan[1]) || 1, tx = tan[0] / len, ty = tan[1] / len;
      var r = RADIUS * Math.min(1, t * 12, u * 12), th = t * LOOPS * Math.PI * 2;
      var along = r * Math.cos(th), across = r * Math.sin(th);
      d += (i ? 'L' : 'M') + (pos[0] + tx * along - ty * across).toFixed(1) + ' ' +
        (pos[1] + ty * along + tx * across).toFixed(1);
    }
    cord.setAttribute('d', d);
  }

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { draw(1); return; }
  draw(0);

  new IntersectionObserver(function (entries, obs) {
    if (!entries.some(function (en) { return en.isIntersecting; })) return;
    obs.disconnect();
    var start;
    requestAnimationFrame(function step(now) {
      if (start === undefined) start = now;
      var t = Math.max(0, (now - start) / 1000 - 0.5); // brief pause on the hook
      // damped spring: rises, overshoots slightly, settles
      var done = t > 2.4;
      draw(done ? 1 : 1 - Math.exp(-3.4 * t) * (Math.cos(4 * t) + 0.85 * Math.sin(4 * t)));
      if (!done) requestAnimationFrame(step);
    });
  }, { threshold: 0.5 }).observe(phone);
})();

// ---- particle field ----
(function () {
  var canvas = document.getElementById('particles');
  if (!canvas || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var ctx = canvas.getContext('2d');
  var dots = [];
  var mouse = { x: -999, y: -999 };
  var w, h;

  function resize() {
    var r = canvas.getBoundingClientRect();
    w = canvas.width = r.width * devicePixelRatio;
    h = canvas.height = r.height * devicePixelRatio;
    ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
    w = r.width; h = r.height;
    var count = Math.min(140, Math.round(w * h / 9000));
    dots = [];
    for (var i = 0; i < count; i++) {
      dots.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25,
        r: Math.random() * 1.6 + 0.6
      });
    }
  }

  canvas.addEventListener('mousemove', function (e) {
    var r = canvas.getBoundingClientRect();
    mouse.x = e.clientX - r.left;
    mouse.y = e.clientY - r.top;
  });
  canvas.addEventListener('mouseleave', function () { mouse.x = mouse.y = -999; });

  function frame() {
    ctx.clearRect(0, 0, w, h);
    var light = document.documentElement.dataset.theme === 'light';
    var accent = light ? 'rgba(11,95,89,' : 'rgba(94,234,212,';
    var idle = light ? 'rgba(120,96,110,.4)' : 'rgba(147,167,189,.45)';
    for (var i = 0; i < dots.length; i++) {
      var d = dots[i];
      d.x += d.vx; d.y += d.vy;
      if (d.x < 0 || d.x > w) d.vx *= -1;
      if (d.y < 0 || d.y > h) d.vy *= -1;

      var dx = d.x - mouse.x, dy = d.y - mouse.y;
      var md = Math.sqrt(dx * dx + dy * dy);
      var near = md < 120;

      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fillStyle = near ? accent + '.9)' : idle;
      ctx.fill();

      for (var j = i + 1; j < dots.length; j++) {
        var o = dots[j];
        var ex = d.x - o.x, ey = d.y - o.y;
        var dist = Math.sqrt(ex * ex + ey * ey);
        if (dist < 90) {
          ctx.beginPath();
          ctx.moveTo(d.x, d.y);
          ctx.lineTo(o.x, o.y);
          ctx.strokeStyle = accent + (0.16 * (1 - dist / 90)) + ')';
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(frame);
  }

  window.addEventListener('resize', resize);
  resize();
  frame();
})();

// ---- visitor number ----
// The all-time count lives on Abacus. Each browser is counted once and keeps its number.
(function () {
  var HOST = 'palak2811.github.io';
  var KEY = 'visitorNumber';
  var SHOW = false; // still counting; set to true to reveal the line in the footer
  var line = document.getElementById('visitor');
  // local previews must not add to the real count
  if (!line || location.hostname !== HOST) return;

  function show(n) {
    if (!SHOW) return;
    document.getElementById('visitorNum').textContent = n.toLocaleString('en');
    line.hidden = false;
  }

  try {
    var saved = Number(localStorage.getItem(KEY));
    if (saved > 0) { show(saved); return; }
  } catch (e) {
    return; // storage blocked: we'd recount this visitor on every load
  }

  fetch('https://abacus.jasoncameron.dev/hit/' + HOST + '/visitors')
    .then(function (res) {
      if (!res.ok) throw new Error('visitor count: HTTP ' + res.status);
      return res.json();
    })
    .then(function (data) {
      if (!(data.value > 0)) return;
      show(data.value);
      localStorage.setItem(KEY, data.value);
    })
    .catch(function () {}); // the line just stays hidden
})();
