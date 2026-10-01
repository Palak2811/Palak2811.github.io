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
      ctx.fillStyle = near ? 'rgba(94,234,212,.9)' : 'rgba(147,167,189,.45)';
      ctx.fill();

      for (var j = i + 1; j < dots.length; j++) {
        var o = dots[j];
        var ex = d.x - o.x, ey = d.y - o.y;
        var dist = Math.sqrt(ex * ex + ey * ey);
        if (dist < 90) {
          ctx.beginPath();
          ctx.moveTo(d.x, d.y);
          ctx.lineTo(o.x, o.y);
          ctx.strokeStyle = 'rgba(94,234,212,' + (0.16 * (1 - dist / 90)) + ')';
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
