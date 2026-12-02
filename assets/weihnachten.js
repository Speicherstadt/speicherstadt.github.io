/* Christmas edition: snow on the roofs, the quay and the window sills,
   fairy lights along the stepped gables, a star on the spire, a small tree
   on a roof and gentle snowfall over the hero.
   Active from 1 December to 6 January only; ?weihnachten=1 / =0 forces it on or off.
   To remove it for good: delete this file, weihnachten.css and their two lines
   in index.html and en/index.html. Nothing else depends on it. */
(function () {
  var force = /[?&]weihnachten=([01])/.exec(location.search);
  var d = new Date(), m = d.getMonth() + 1, day = d.getDate();
  var season = m === 12 || (m === 1 && day <= 6);
  if (force ? force[1] !== '1' : !season) return;

  document.documentElement.classList.add('xmas');
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NS = 'http://www.w3.org/2000/svg';
  var rand = function (a, b) { return a + Math.random() * (b - a); };
  function el(name, attrs, parent) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function points(poly) {
    return poly.getAttribute('points').trim().split(/\s+/).map(function (p) {
      var xy = p.split(','); return [parseFloat(xy[0]), parseFloat(xy[1])];
    });
  }

  // snow cap on a horizontal roof edge, with a slightly lumpy top
  function cap(g, x1, x2, y, h) {
    var d = 'M' + (x1 - 1.5) + ' ' + (y + 1.2) + ' L' + (x1 - 1.5) + ' ' + (y - h * .5);
    var x = x1 - 1.5;
    while (x < x2 + 1.5) {
      var nx = Math.min(x + rand(8, 16), x2 + 1.5);
      d += ' Q' + ((x + nx) / 2).toFixed(1) + ' ' + (y - h * rand(.9, 1.6)).toFixed(1) + ' ' + nx.toFixed(1) + ' ' + (y - h * .5).toFixed(1);
      x = nx;
    }
    d += ' L' + (x2 + 1.5) + ' ' + (y + 1.2) + ' Z';
    el('path', { d: d }, g);
  }

  function snowOn(svg, opts) {
    var g = el('g', { 'class': 'xmas-snow' });
    var lights = opts.lights ? el('g', { 'class': 'xmas-lights' }) : null;
    [].forEach.call(svg.querySelectorAll('polygon'), function (poly) {
      var pts = points(poly);
      if (pts.length < 6) return;
      var bottom = Math.max.apply(null, pts.map(function (p) { return p[1]; }));
      for (var i = 0; i < pts.length - 1; i++) {
        var a = pts[i], b = pts[i + 1];
        if (a[1] === b[1] && a[1] < bottom && b[0] > a[0]) cap(g, a[0], b[0], a[1], opts.cap);
      }
      if (!lights) return;
      // bulbs along the gable outline, from eave to eave
      var line = pts.slice(1, -1), carry = 0, n = 0;
      for (var j = 0; j < line.length - 1; j++) {
        var p = line[j], q = line[j + 1];
        var len = Math.hypot(q[0] - p[0], q[1] - p[1]);
        for (var t = carry; t <= len; t += 11) {
          var x = p[0] + (q[0] - p[0]) * t / len, y = p[1] + (q[1] - p[1]) * t / len;
          var c = el('circle', { cx: x.toFixed(1), cy: (y - 8).toFixed(1), r: 2.1, 'class': 'bulb b' + (n++ % 4) }, lights);
          c.style.animationDuration = rand(4, 8).toFixed(1) + 's';
          c.style.animationDelay = (-rand(0, 8)).toFixed(1) + 's';
        }
        carry = t - len;
      }
    });
    // snow on the quay and on the window sills
    [].forEach.call(svg.querySelectorAll('rect'), function (r) {
      var x = +r.getAttribute('x'), y = +r.getAttribute('y'), w = +r.getAttribute('width'), h = +r.getAttribute('height');
      if (r.classList.contains('win') || r.classList.contains('dwin') || (r.getAttribute('rx') && w <= 14 && h <= 22 && y < opts.ground)) {
        el('rect', { x: x - 1.5, y: y + h - .5, width: w + 3, height: 2.2, rx: 1.1 }, g);
      } else if (y === opts.ground && w >= 1000) {
        cap(g, x, x + w, y, opts.cap * .9);
      }
    });
    svg.appendChild(g);
    if (lights) svg.appendChild(lights);
    return g;
  }

  var skyline = document.querySelector('.skyline');
  if (skyline) {
    snowOn(skyline, { cap: 4, ground: 300, lights: true });
    var deco = el('g', { 'class': 'xmas-deco' }, skyline);
    // star on the green spire
    var spire = [].filter.call(skyline.querySelectorAll('polygon'), function (p) { return points(p).length === 3; })[0];
    if (spire) {
      var top = points(spire).reduce(function (a, b) { return a[1] < b[1] ? a : b; });
      var sx = top[0], sy = top[1] + 6, s = ''; // star stays below the tip, never above it
      for (var k = 0; k < 10; k++) {
        var ang = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? 2.2 : 5.4;
        s += (sx + rr * Math.cos(ang)).toFixed(1) + ',' + (sy + rr * Math.sin(ang)).toFixed(1) + ' ';
      }
      el('circle', { cx: sx, cy: sy, r: 7, 'class': 'star-glow' }, deco);
      el('polygon', { points: s.trim(), 'class': 'star' }, deco);
    }
    // a small Christmas tree on the flat roof of the warehouse to the right of the moon side
    var roofs = [];
    [].forEach.call(skyline.querySelectorAll('polygon'), function (p) {
      var pts = points(p); if (pts.length < 6) return;
      var minY = Math.min.apply(null, pts.map(function (q) { return q[1]; }));
      var xs = pts.filter(function (q) { return q[1] === minY; }).map(function (q) { return q[0]; });
      roofs.push({ x1: Math.min.apply(null, xs), x2: Math.max.apply(null, xs), y: minY });
    });
    var roof = roofs.filter(function (r) { return r.x1 > 1100 && r.x1 < 1250; })[0] || roofs[roofs.length - 2];
    if (roof) {
      var tx = (roof.x1 + roof.x2) / 2, ty = roof.y - 3, tree = el('g', { 'class': 'tree' }, deco);
      el('rect', { x: tx - 1.5, y: ty - 4, width: 3, height: 5, fill: '#3a2a20' }, tree);
      [[13, 0, 13], [10, 9, 11], [7, 17, 9]].forEach(function (t) {
        el('path', { d: 'M' + (tx - t[0]) + ' ' + (ty - 3 - t[1]) + ' L' + tx + ' ' + (ty - 3 - t[1] - t[2] - 4) + ' L' + (tx + t[0]) + ' ' + (ty - 3 - t[1]) + ' Z', fill: '#2f5d4c' }, tree);
        el('path', { d: 'M' + (tx - t[0] + 1) + ' ' + (ty - 3 - t[1]) + ' Q' + tx + ' ' + (ty - 6 - t[1]) + ' ' + (tx + t[0] - 1) + ' ' + (ty - 3 - t[1]), fill: 'none', stroke: '#eef2f8', 'stroke-width': 1.6, 'stroke-linecap': 'round' }, tree);
      });
      [[-7, -6], [5, -8], [-3, -14], [4, -17], [-1, -23], [7, -2], [-9, -1]].forEach(function (o, i) {
        var c = el('circle', { cx: tx + o[0], cy: ty + o[1], r: 1.3, 'class': 'bulb b' + (i % 4) }, tree);
        c.style.animationDuration = rand(4, 8).toFixed(1) + 's';
        c.style.animationDelay = (-rand(0, 8)).toFixed(1) + 's';
      });
      el('circle', { cx: tx, cy: ty - 37, r: 2, 'class': 'star' }, tree);
    }
  }
  var dawn = document.querySelector('.dawn');
  if (dawn) snowOn(dawn, { cap: 3, ground: 168, lights: false });

  /* ---------- gentle snowfall over the hero ---------- */
  var hero = document.querySelector('.hero');
  if (!hero || still) return;
  var cv = document.createElement('canvas');
  cv.className = 'xmas-fall';
  cv.setAttribute('aria-hidden', 'true');
  hero.appendChild(cv);
  var ctx = cv.getContext('2d'), W = 0, H = 0, flakes = [], dpr = Math.min(window.devicePixelRatio || 1, 2);
  function size() {
    W = hero.clientWidth; H = hero.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var want = Math.round(Math.min(160, W * H / 9000));
    while (flakes.length < want) flakes.push(flake(true));
    flakes.length = want;
  }
  function flake(anywhere) {
    var r = rand(.6, 2.3);
    return { x: rand(0, W), y: anywhere ? rand(0, H) : -5, r: r, v: 10 + r * 11, a: rand(.35, .85), ph: rand(0, 6.3), sw: rand(.3, .9) };
  }
  var visible = true, last = 0;
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(hero);
  function frame(t) {
    requestAnimationFrame(frame);
    var dt = Math.min((t - last) / 1000, .05); last = t;
    if (!visible || document.hidden) return;
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.y += f.v * dt; f.ph += dt * f.sw; f.x += Math.sin(f.ph) * 8 * dt;
      if (f.y > H + 5) flakes[i] = f = flake(false);
      ctx.globalAlpha = f.a; ctx.fillStyle = '#f3f6fb';
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fill();
    }
  }
  size(); addEventListener('resize', size); requestAnimationFrame(frame);
})();
