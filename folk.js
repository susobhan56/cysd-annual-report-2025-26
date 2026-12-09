/* folk.js — the report's illustrations, drawn in the manner of tribal wall
 * painting (the Saura idital of Odisha and its cousin, Warli): figures made
 * of two triangles and a circle, suns, trees, huts, bullocks, waves, grass.
 *
 * Every <svg data-scene="name"> (or element with data-scene, which gets an
 * <svg> put inside it) is drawn by SCENES[name]. Shapes take their colour
 * from the CSS `color` of the svg, so the same scene works white on mud,
 * indigo on mustard, or in a pillar colour on paper.
 *
 * Motion: parts that move sit in their own <g class="a-…"> (never on a group
 * that already carries a transform attribute, which CSS would override).
 * ar.css holds the keyframes. A drawing plays only while it is on screen
 * (class "play"), the small icons only while their card is hovered, and
 * nothing moves when the reader asks for reduced motion or presses Pause.
 */
(function () {
  'use strict';

  var NS = 'http://www.w3.org/2000/svg';
  function el(tag, attrs, p) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
    if (p) p.appendChild(e);
    return e;
  }
  function path(p, d, cls) { return el('path', { d: d, 'class': cls || 's' }, p); }
  function poly(p, pts, fill) {
    return el('polygon', { points: pts.map(function (q) { return q.join(','); }).join(' '), 'class': 'f', style: fill ? 'fill:' + fill : null }, p);
  }
  function circ(p, x, y, r, cls) { return el('circle', { cx: x, cy: y, r: r, 'class': cls || 'f' }, p); }
  /* a group that moves: class a-…, with --d as the phase (seconds) */
  function mover(p, cls, d) { return el('g', { 'class': cls, style: d ? '--d:' + d.toFixed(2) : null }, p); }
  /* placed group: translate/rotate/scale on the outside, motion on the inside */
  function grp(p, x, y, s, rot, flip, cls, d) {
    var outer = el('g', { transform: 'translate(' + x + ' ' + y + ')' + (rot ? ' rotate(' + rot + ')' : '') + ' scale(' + (flip ? -s : s) + ' ' + s + ')' }, p);
    return cls ? mover(outer, cls, d) : outer;
  }
  var seed = 7;
  function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }

  /* ── a person: feet at (x, y), about 46 units tall at s = 1 ── */
  var ARMS = {
    down: ['M-7 -36 L-10 -29 L-9 -21', 'M7 -36 L10 -29 L9 -21'],
    up: ['M-7 -36 L-12 -43 L-11 -51', 'M7 -36 L12 -43 L11 -51'],
    hips: ['M-7 -36 L-12 -30 L-5 -26', 'M7 -36 L12 -30 L5 -26'],
    pot: ['M-7 -36 L-10 -43 L-4 -49', 'M7 -36 L10 -43 L4 -49'],
    forward: ['M-7 -36 L-10 -29 L-9 -21', 'M7 -36 L13 -32 L20 -33'],
    flag: ['M-7 -36 L-10 -29 L-9 -21', 'M7 -36 L11 -41 L14 -44'],
    wave: ['M-7 -36 L-10 -29 L-9 -21', 'M7 -36 L13 -42 L15 -50'],
    cradle: ['M-7 -36 L-11 -29 L-2 -27', 'M7 -36 L11 -29 L2 -27'],
    stick: ['M-7 -36 L-10 -29 L-9 -21', 'M7 -36 L12 -28 L15 -26'],
    none: []
  };
  /* o.anim: class for the whole body (a-bob); o.step: legs step (dancing,
     walking) — legs move on their own so joined hands stay joined */
  function figure(p, x, y, s, o) {
    o = o || {};
    var G = grp(p, x, y, s, o.rot, o.flip, o.anim, o.d);
    var legs = o.legs || 'stand';
    var L = o.step ? mover(G, 'a-step', o.d || 0) : G;
    if (legs === 'walk') { path(L, 'M-2 -13 L-8 0 L-10 0'); path(L, 'M2 -13 L6 -6 L9 0 L11 0'); }
    else if (legs === 'dance') { path(L, 'M-2 -13 L-8 -6 L-6 0'); path(L, 'M2 -13 L8 -6 L6 0'); }
    else if (legs === 'sit') { path(L, 'M-3 -13 L8 -12 L9 0'); path(L, 'M3 -13 L12 -12 L13 0'); }
    else { path(L, 'M-2.5 -13 L-4 0 L-6 0'); path(L, 'M2.5 -13 L4 0 L6 0'); }
    poly(G, [[0, -25], [-7.5, -12], [7.5, -12]], o.skirt);
    poly(G, [[-7, -36], [7, -36], [0, -25]], o.top);
    circ(G, 0, -41.5, 4.4);
    if (o.bun) circ(G, 4.3, -44, 1.9);
    (ARMS[o.arms || 'down'] || []).forEach(function (d) { path(G, d); });
    if (o.arms === 'pot') path(G, 'M-6 -49 Q0 -63 6 -49 Z', 'f');
    if (o.arms === 'stick') path(G, 'M15 -27 L18 0');
    if (o.arms === 'cradle') { circ(G, 0, -31, 2.6); poly(G, [[-4, -29], [4, -29], [0, -24]]); }
    if (o.arms === 'flag') {
      path(G, 'M14 -62 L14 1');
      poly(mover(G, 'a-flag', o.d || 0), [[14, -62], [27, -57.5], [14, -53]]);
    }
    return G;
  }
  function child(p, x, y, s, o) { return figure(p, x, y, s * 0.62, o); }

  /* people standing in a line, holding hands; their legs step in turn */
  function row(p, x0, y, n, gap, s, o) {
    o = o || {};
    for (var i = 0; i < n; i++) {
      figure(p, x0 + i * gap, y, s, { arms: 'none', legs: o.legs || (i % 2 ? 'dance' : 'stand'), skirt: o.skirts ? o.skirts[i % o.skirts.length] : null, bun: i % 2 === 0, step: true, d: (i % 2) * 0.55 });
      if (i < n - 1) {
        var ax = x0 + i * gap + 7 * s, bx = x0 + (i + 1) * gap - 7 * s, sy = y - 36 * s;
        path(p, 'M' + ax + ' ' + sy + ' L' + ((ax + bx) / 2) + ' ' + (y - 28 * s) + ' L' + bx + ' ' + sy);
      }
    }
    if (o.ends !== false) {
      path(p, 'M' + (x0 - 7 * s) + ' ' + (y - 36 * s) + ' l' + (-4 * s) + ' ' + (7 * s) + ' l' + (1 * s) + ' ' + (7 * s));
      var xl = x0 + (n - 1) * gap;
      path(p, 'M' + (xl + 7 * s) + ' ' + (y - 36 * s) + ' l' + (4 * s) + ' ' + (7 * s) + ' l' + (-1 * s) + ' ' + (7 * s));
    }
  }

  /* the circle dance: feet toward the centre, heads out, hands joined;
     the whole circle turns slowly while the legs step */
  function ring(p, cx, cy, R, n, s, o) {
    o = o || {};
    var G = o.still ? p : mover(p, o.turn || 'a-turn');
    var figs = [];
    for (var i = 0; i < n; i++) {
      var a = -Math.PI / 2 + i * 2 * Math.PI / n;
      var f = { x: cx + R * Math.cos(a), y: cy + R * Math.sin(a), r: a + Math.PI / 2 };
      figure(G, f.x, f.y, s, { rot: f.r * 180 / Math.PI, arms: 'none', legs: i % 2 ? 'dance' : 'stand', skirt: o.skirts ? o.skirts[i % o.skirts.length] : null, bun: i % 2 === 0, step: true, d: (i % 2) * 0.55 });
      figs.push(f);
    }
    function at(f, lx, ly) {
      var c = Math.cos(f.r), sn = Math.sin(f.r);
      return [f.x + s * (lx * c - ly * sn), f.y + s * (lx * sn + ly * c)];
    }
    for (var j = 0; j < n; j++) {
      var A = at(figs[j], 7, -36), B = at(figs[(j + 1) % n], -7, -36);
      var h1 = at(figs[j], 13, -29), h2 = at(figs[(j + 1) % n], -13, -29);
      var m = [(h1[0] + h2[0]) / 2, (h1[1] + h2[1]) / 2];
      path(G, 'M' + A.join(' ') + ' L' + m.join(' ') + ' L' + B.join(' '));
    }
  }

  function sun(p, x, y, r, rays) {
    var n = rays || 14;
    var R = mover(p, 'a-spin');
    for (var i = 0; i < n; i++) {
      var a = i * 2 * Math.PI / n;
      path(R, 'M' + (x + (r + 3) * Math.cos(a)) + ' ' + (y + (r + 3) * Math.sin(a)) + ' L' + (x + (r + 10) * Math.cos(a)) + ' ' + (y + (r + 10) * Math.sin(a)));
    }
    circ(mover(p, 'a-pulse'), x, y, r);
  }
  function spiral(p, x, y, r) {
    var d = 'M' + x + ' ' + y;
    for (var t = 0; t < 6 * Math.PI; t += 0.3) {
      var rr = r * t / (6 * Math.PI);
      d += ' L' + (x + rr * Math.cos(t)).toFixed(1) + ' ' + (y + rr * Math.sin(t)).toFixed(1);
    }
    path(mover(p, 'a-spin slow'), d);
  }
  function tree(p, x, y, h) {
    var T = mover(p, 'a-sway', rnd() * 4);
    path(T, 'M' + x + ' ' + y + ' L' + x + ' ' + (y - h));
    for (var j = 0; j < 5; j++) {
      var ty = y - h * 0.3 - j * h * 0.15, len = h * (0.34 - j * 0.05);
      [-1, 1].forEach(function (side) {
        var ex = x + side * len, ey = ty - len * 0.75;
        path(T, 'M' + x + ' ' + ty + ' L' + ex + ' ' + ey);
        for (var k = 1; k <= 3; k++) {
          var t = k / 3, lx = x + (ex - x) * t, ly = ty + (ey - ty) * t;
          el('ellipse', { cx: lx, cy: ly - 2.4, rx: 1.6, ry: 3.4, 'class': 'f', transform: 'rotate(' + (side * -20) + ' ' + lx + ' ' + (ly - 2.4) + ')' }, T);
        }
      });
    }
    el('ellipse', { cx: x, cy: y - h - 3, rx: 1.8, ry: 4, 'class': 'f' }, T);
  }
  function palm(p, x, y, h) {
    var T = mover(p, 'a-sway', rnd() * 4);
    path(T, 'M' + x + ' ' + y + ' Q' + (x + 4) + ' ' + (y - h / 2) + ' ' + x + ' ' + (y - h));
    for (var i = 0; i < 7; i++) {
      var a = Math.PI + i * Math.PI / 6;
      path(T, 'M' + x + ' ' + (y - h) + ' Q' + (x + 9 * Math.cos(a)) + ' ' + (y - h - 10) + ' ' + (x + 18 * Math.cos(a)) + ' ' + (y - h + 14 * Math.sin(a) * -0.2 + 4));
    }
  }
  function hut(p, x, y, w, h) {
    var top = y - h * 0.55;
    path(p, 'M' + (x - w / 2) + ' ' + y + ' L' + (x - w / 2) + ' ' + top + ' M' + (x + w / 2) + ' ' + y + ' L' + (x + w / 2) + ' ' + top + ' M' + (x - w / 2 - 4) + ' ' + y + ' L' + (x + w / 2 + 4) + ' ' + y);
    poly(p, [[x - w / 2 - 7, top], [x, y - h], [x + w / 2 + 7, top]]);
    el('rect', { x: x - w * 0.13, y: y - h * 0.38, width: w * 0.26, height: h * 0.38, 'class': 'f' }, p);
  }
  function bird(p, x, y, s, flip) {
    var G = grp(p, x, y, s, 0, flip, 'a-hop', rnd() * 3);
    path(G, 'M-10 0 Q0 7 9 -1 L14 -4 L10 2 Q2 9 -10 0 Z', 'f');
    circ(G, 9, -4, 3);
    path(G, 'M11 -4 L16 -3');
    path(G, 'M-2 1 L-6 -8 L2 -1', 'f');
  }
  /* a bird in flight: the wings flap, the bird drifts */
  function flyer(p, x, y, s) {
    var D = mover(p, 'a-drift', rnd() * 6);
    var W = mover(D, 'a-flap', rnd());
    path(W, 'M' + (x - 8 * s) + ' ' + y + ' Q' + (x - 4 * s) + ' ' + (y - 5 * s) + ' ' + x + ' ' + y + ' Q' + (x + 4 * s) + ' ' + (y - 5 * s) + ' ' + (x + 8 * s) + ' ' + y);
  }
  function bullock(p, x, y, s, flip) {
    var G = grp(p, x, y, s, 0, flip, 'a-plod', rnd());
    poly(G, [[-17, -15], [15, -15], [3, -9], [-13, -8]]);
    [[-13, -8, -15, 0], [-9, -9, -8, 0], [4, -9, 3, 0], [9, -11, 11, 0]].forEach(function (l) { path(G, 'M' + l[0] + ' ' + l[1] + ' L' + l[2] + ' ' + l[3]); });
    poly(G, [[13, -15], [22, -22], [25, -18], [17, -11]]);
    path(G, 'M21 -21 L18 -28 M23 -20 L28 -26');
    path(G, 'M-17 -15 L-21 -6 L-20 -3');
  }
  function deer(p, x, y, s, flip) {
    var G = grp(p, x, y, s, 0, flip, 'a-graze', rnd() * 3);
    poly(G, [[-14, -16], [12, -16], [2, -10], [-10, -10]]);
    path(G, 'M-10 -10 L-18 -2 M-8 -10 L-6 0 M4 -10 L10 -1 M8 -12 L16 -4');
    poly(G, [[10, -16], [17, -26], [21, -24], [14, -14]]);
    path(G, 'M17 -26 L14 -36 M15 -31 L11 -33 M19 -25 L23 -35 M21 -30 L25 -31');
  }
  function fish(p, x, y, s, flip) {
    var G = grp(p, x, y, s, 0, flip, 'a-swim', rnd() * 3);
    el('ellipse', { cx: 0, cy: 0, rx: 11, ry: 5, 'class': 'f' }, G);
    poly(G, [[9, 0], [17, -6], [17, 6]]);
  }
  function waves(p, x, y, w, rows) {
    for (var r = 0; r < (rows || 3); r++) {
      var d = 'M' + x + ' ' + (y + r * 7);
      for (var i = 0; i < w; i += 12) d += ' q3 -4 6 0 t6 0';
      path(mover(p, 'a-ripple', r * 0.7), d);
    }
  }
  function grass(p, x, y, w) {
    var d = '';
    for (var i = x; i < x + w; i += 9) {
      var h = 5 + ((i * 7) % 5);
      d += 'M' + i + ' ' + y + ' l-2 ' + (-h * 0.7) + ' M' + i + ' ' + y + ' l0 ' + (-h) + ' M' + i + ' ' + y + ' l2 ' + (-h * 0.7) + ' ';
    }
    path(mover(p, 'a-grass'), d);
  }
  function pot(p, x, y, s) { var G = grp(p, x, y, s); path(G, 'M-7 0 Q-10 -9 -3 -12 L-3 -15 L3 -15 L3 -12 Q10 -9 7 0 Z', 'f'); }
  function triBand(p, cx, cy, r, n, size) {
    var G = mover(p, 'a-turn rev');
    for (var i = 0; i < n; i++) {
      var a = i * 2 * Math.PI / n, c = Math.cos(a), s = Math.sin(a), tx = -s, ty = c;
      var bx = cx + r * c, by = cy + r * s;
      poly(G, [[bx + tx * size / 2, by + ty * size / 2], [bx - tx * size / 2, by - ty * size / 2], [cx + (r - size) * c, cy + (r - size) * s]]);
    }
  }
  function goat(p, x, y, s, flip) {
    var G = grp(p, x, y, s, 0, flip, 'a-graze', rnd() * 3);
    poly(G, [[-11, -13], [9, -13], [2, -8], [-8, -8]]);
    path(G, 'M-8 -8 L-10 0 M-5 -8 L-4 0 M3 -8 L2 0 M7 -10 L8 0');
    poly(G, [[8, -13], [14, -19], [17, -16], [11, -10]]);
    path(G, 'M13 -18 Q11 -25 6 -24 M16 -15 L16 -11 M-11 -13 L-14 -17');
  }
  function mushroom(p, x, y, s) {
    var G = grp(p, x, y, s, 0, false, 'a-pulse', rnd() * 3);
    path(G, 'M-7 -6 Q0 -16 7 -6 Z', 'f');
    el('rect', { x: -1.7, y: -6, width: 3.4, height: 6, 'class': 'f' }, G);
  }
  function sprouts(p, x0, y, n, gap) {
    for (var i = 0; i < n; i++) {
      var x = x0 + i * gap, P = mover(p, 'a-sway', i * 0.5);
      path(P, 'M' + x + ' ' + y + ' L' + x + ' ' + (y - 16) + ' M' + x + ' ' + (y - 7) + ' l-6 -6 M' + x + ' ' + (y - 11) + ' l6 -6');
    }
  }
  function solar(p, x, y, s) {
    var G = grp(p, x, y, s);
    path(G, 'M0 0 L0 -22 M-6 0 L6 0');
    path(G, 'M-20 -20 L16 -32 L22 -20 L-14 -8 Z', 'o');
    path(G, 'M-17 -14 L19 -26 M-8 -23 L-2 -11 M4 -27 L10 -15');
    sun(G, 26, -48, 5, 10);
  }
  function drum(p, x, y, s) {
    var G = grp(p, x, y, s);
    el('rect', { x: -9, y: -26, width: 18, height: 26, rx: 2, 'class': 'o' }, G);
    path(G, 'M-9 -18 L9 -18 M-9 -8 L9 -8');
  }
  function sapling(p, x, y, s) {
    var G = grp(p, x, y, s, 0, false, 'a-sway', rnd() * 3);
    path(G, 'M0 0 L0 -16 M0 -8 L-6 -14 M0 -12 L6 -18');
    el('ellipse', { cx: -7, cy: -15, rx: 2, ry: 3.4, 'class': 'f' }, G);
    el('ellipse', { cx: 7, cy: -19, rx: 2, ry: 3.4, 'class': 'f' }, G);
  }
  /* a book, a slate: for learning */
  function book(p, x, y, s) {
    var G = grp(p, x, y, s);
    path(G, 'M0 0 L-12 -4 L-12 -18 L0 -14 L12 -18 L12 -4 Z M0 0 L0 -14', 's');
  }
  function plus(p, x, y, s) {
    var G = grp(p, x, y, s, 0, false, 'a-pulse');
    el('rect', { x: -2.5, y: -8, width: 5, height: 16, 'class': 'f' }, G);
    el('rect', { x: -8, y: -2.5, width: 16, height: 5, 'class': 'f' }, G);
  }

  /* ── scenes ───────────────────────────────────────── */
  var SCENES = {
    /* the opening: a circle dance around "44 years" */
    ring: function (svg) {
      svg.setAttribute('viewBox', '0 0 440 440');
      ring(svg, 220, 220, 120, 18, 0.95, {});
      circ(svg, 220, 220, 104, 'o thin');
      triBand(svg, 220, 220, 100, 40, 7);
      sun(svg, 52, 56, 11, 16);
      spiral(svg, 392, 52, 12);
      bird(svg, 392, 400, 1.1, true);
      fish(svg, 54, 404, 1.1);
      tree(svg, 32, 300, 70);
      tree(svg, 410, 300, 62);
      flyer(svg, 330, 34, 1.2); flyer(svg, 352, 22, 0.9);
      var t = el('text', { x: 220, y: 236, 'class': 'ring-num' }, svg); t.textContent = '44';
      var t2 = el('text', { x: 220, y: 268, 'class': 'ring-cap' }, svg); t2.textContent = 'YEARS';
      var t3 = el('text', { x: 220, y: 166, 'class': 'ring-cap small' }, svg); t3.textContent = 'SINCE 1982';
    },
    /* a frieze of village life along the ground */
    frieze: function (svg) {
      svg.setAttribute('viewBox', '0 0 1200 120');
      svg.setAttribute('preserveAspectRatio', 'xMidYMax meet');
      var g = 104;
      waves(svg, 0, g - 8, 120, 2); fish(svg, 40, g - 22, 0.8); fish(svg, 92, g - 26, 0.7, true);
      var plough = mover(svg, 'a-stroll');
      bullock(plough, 170, g, 1.1); bullock(plough, 200, g + 2, 1.1);
      path(plough, 'M222 ' + (g - 22) + ' L262 ' + (g - 14) + ' L270 ' + g);
      figure(plough, 280, g, 1, { arms: 'forward', legs: 'walk', flip: true, anim: 'a-bob', step: true });
      tree(svg, 340, g, 66); palm(svg, 380, g, 58);
      var walkers = mover(svg, 'a-stroll two');
      figure(walkers, 430, g, 0.95, { arms: 'pot', legs: 'walk', bun: true, anim: 'a-bob', step: true });
      figure(walkers, 462, g, 0.95, { arms: 'pot', legs: 'walk', bun: true, anim: 'a-bob', step: true, d: 0.4 });
      child(walkers, 488, g, 0.95, { arms: 'down', legs: 'walk', anim: 'a-bob', step: true, d: 0.2 });
      hut(svg, 560, g, 46, 62);
      figure(svg, 640, g, 1, { arms: 'up', legs: 'dance', anim: 'a-bob', step: true });
      row(svg, 680, g, 5, 30, 0.95, {});
      tree(svg, 870, g, 72); bird(svg, 868, g - 76, 0.7);
      flyer(svg, 910, 30, 1.2); flyer(svg, 935, 22, 0.9); flyer(svg, 955, 36, 1);
      hut(svg, 980, g, 40, 54);
      figure(svg, 1040, g, 1, { arms: 'flag' });
      sun(svg, 1120, 34, 12, 16);
      deer(svg, 1110, g, 1, true);
      waves(svg, 1150, g - 8, 60, 2);
      grass(svg, 0, g + 12, 1200);
    },
    /* chapter one: leaders with flags flanking people holding hands */
    leaders: function (svg) {
      svg.setAttribute('viewBox', '0 0 520 250');
      sun(svg, 260, 40, 16, 18);
      figure(svg, 92, 212, 1.5, { arms: 'flag' });
      figure(svg, 428, 212, 1.5, { arms: 'flag', flip: true, bun: true, d: 0.7 });
      row(svg, 170, 212, 6, 36, 1.15, { skirts: null });
      tree(svg, 30, 214, 90);
      tree(svg, 492, 214, 80);
      bird(svg, 196, 82, 0.9); flyer(svg, 330, 70, 1.3); flyer(svg, 352, 58, 1);
      grass(svg, 0, 230, 520);
    },
    /* chapter two: mothers and children at the creche, a health worker, a nutrition garden */
    care: function (svg) {
      svg.setAttribute('viewBox', '0 0 520 250');
      sun(svg, 70, 44, 15, 18);
      hut(svg, 250, 212, 70, 96);
      plus(svg, 250, 92, 0.9);
      figure(svg, 150, 212, 1.45, { arms: 'cradle', bun: true, anim: 'a-rock' });
      child(svg, 186, 212, 1.4, { arms: 'up', legs: 'dance', anim: 'a-bob', step: true });
      row(svg, 318, 212, 3, 26, 0.8, { ends: false });
      figure(svg, 420, 212, 1.4, { arms: 'pot', bun: true, anim: 'a-bob', d: 0.5 });
      tree(svg, 474, 214, 84);
      book(svg, 386, 120, 1.3);
      [40, 58, 76, 94].forEach(function (x, i) { var P = mover(svg, 'a-sway', i * 0.6); path(P, 'M' + x + ' 214 L' + x + ' 196 M' + x + ' 204 l-6 -6 M' + x + ' 200 l6 -6'); });
      flyer(svg, 330, 60, 1.3); flyer(svg, 354, 48, 1);
      grass(svg, 0, 230, 520);
    },
    /* chapter three: ploughing, carrying the harvest, goats, the market */
    harvest: function (svg) {
      svg.setAttribute('viewBox', '0 0 520 250');
      sun(svg, 476, 42, 15, 18);
      var plough = mover(svg, 'a-stroll short');
      bullock(plough, 56, 212, 1.35); bullock(plough, 92, 215, 1.35);
      path(plough, 'M118 186 L156 196 L164 214');
      figure(plough, 176, 212, 1.3, { arms: 'forward', legs: 'walk', flip: true, anim: 'a-bob', step: true });
      tree(svg, 236, 214, 92);
      figure(svg, 290, 212, 1.4, { arms: 'pot', legs: 'walk', bun: true, anim: 'a-bob', step: true, d: 0.3 });
      goat(svg, 334, 212, 1.15); goat(svg, 366, 214, 1.0, true);
      pot(svg, 404, 212, 1.1); pot(svg, 420, 212, 0.9);
      hut(svg, 462, 212, 50, 72);
      flyer(svg, 150, 64, 1.3); flyer(svg, 174, 52, 1);
      grass(svg, 0, 230, 520);
    },
    /* chapter four: forest, pond, planting, the sun's power */
    forest: function (svg) {
      svg.setAttribute('viewBox', '0 0 520 250');
      sun(svg, 470, 42, 15, 18);
      tree(svg, 34, 214, 96); tree(svg, 84, 214, 72);
      waves(svg, 112, 206, 108, 3); fish(svg, 146, 196, 0.9); fish(svg, 192, 200, 0.8, true);
      figure(svg, 254, 212, 1.35, { arms: 'forward', bun: true, anim: 'a-bob' });
      sapling(svg, 290, 214, 1.3); sapling(svg, 312, 214, 1.1);
      solar(svg, 362, 214, 1.4);
      figure(svg, 414, 212, 1.35, { arms: 'pot', legs: 'walk', bun: true, anim: 'a-bob', step: true, d: 0.4 });
      tree(svg, 476, 214, 88);
      bird(svg, 70, 116, 0.8); flyer(svg, 240, 64, 1.3); flyer(svg, 264, 52, 1);
      grass(svg, 0, 230, 520);
    },
    /* chapter five: the Gram Sabha under the tree, the Panchayat with its flag */
    sabha: function (svg) {
      svg.setAttribute('viewBox', '0 0 520 250');
      sun(svg, 56, 44, 15, 18);
      tree(svg, 262, 214, 116);
      figure(svg, 120, 212, 1.4, { arms: 'wave', bun: true, anim: 'a-bob' });
      [168, 200].forEach(function (x, i) { figure(svg, x, 212, 1.2, { legs: 'sit', arms: 'down', bun: i === 0, anim: 'a-bob', d: i * 0.6 }); });
      [324, 356].forEach(function (x, i) { figure(svg, x, 212, 1.2, { legs: 'sit', arms: 'down', flip: true, bun: i === 1, anim: 'a-bob', d: 0.3 + i * 0.6 }); });
      hut(svg, 446, 212, 58, 86);
      path(svg, 'M486 212 L486 112');
      poly(mover(svg, 'a-flag'), [[486, 112], [508, 119], [486, 126]]);
      flyer(svg, 170, 70, 1.3); flyer(svg, 194, 58, 1);
      grass(svg, 0, 230, 520);
    },
    /* youth: dancers between two flag bearers */
    youth: function (svg) {
      svg.setAttribute('viewBox', '0 0 320 160');
      sun(svg, 284, 30, 10, 14);
      figure(svg, 34, 140, 1.15, { arms: 'flag' });
      [86, 122, 158, 194].forEach(function (x, i) { figure(svg, x, 140, 1.1, { arms: 'up', legs: 'dance', bun: i % 2 === 1, anim: 'a-bob', step: true, d: i * 0.3 }); });
      figure(svg, 246, 140, 1.15, { arms: 'flag', flip: true, bun: true, d: 0.6 });
      flyer(svg, 120, 34, 1.1); flyer(svg, 142, 24, 0.8);
      grass(svg, 0, 154, 320);
    },
    /* a gathering: a speaker and an audience */
    's-ovc': function (svg) {
      svg.setAttribute('viewBox', '0 0 320 200');
      el('rect', { x: 120, y: 120, width: 80, height: 10, 'class': 'f' }, svg);
      figure(svg, 160, 120, 1.1, { arms: 'wave', anim: 'a-bob' });
      [40, 72, 104, 216, 248, 280].forEach(function (x, i) { figure(svg, x, 182, 0.95, { legs: 'sit', arms: 'down', flip: x > 160, bun: i % 2 === 0, anim: 'a-bob', d: i * 0.35 }); });
      sun(svg, 284, 34, 9); sun(svg, 36, 34, 9);
    },
    /* small pictures for the pillars and lists */
    'i-personal': function (svg) { svg.setAttribute('viewBox', '0 0 64 64'); figure(svg, 26, 60, 1.1, { arms: 'flag' }); },
    'i-social': function (svg) { svg.setAttribute('viewBox', '0 0 64 64'); figure(svg, 24, 60, 1.05, { arms: 'forward', bun: true }); child(svg, 46, 60, 1.05, { arms: 'up', anim: 'a-bob' }); },
    'i-economic': function (svg) { svg.setAttribute('viewBox', '0 0 64 64'); bullock(svg, 30, 54, 1.35); grass(svg, 4, 62, 56); },
    'i-ecological': function (svg) { svg.setAttribute('viewBox', '0 0 64 64'); tree(svg, 30, 62, 50); sun(svg, 52, 12, 5, 10); },
    'i-institutional': function (svg) { svg.setAttribute('viewBox', '0 0 64 64'); hut(svg, 32, 26, 22, 24); row(svg, 14, 62, 3, 18, 0.72, {}); },
    'i-youth': function (svg) { svg.setAttribute('viewBox', '0 0 64 64'); figure(svg, 32, 60, 1.1, { arms: 'up', legs: 'dance', anim: 'a-bob', step: true }); },
    'i-people': function (svg) { svg.setAttribute('viewBox', '0 0 64 64'); row(svg, 14, 60, 3, 18, 0.9, { ends: false }); },
    'i-sun': function (svg) { svg.setAttribute('viewBox', '0 0 64 64'); sun(svg, 32, 32, 12, 16); },
    'i-tree': function (svg) { svg.setAttribute('viewBox', '0 0 64 64'); tree(svg, 32, 62, 54); },
    'i-hut': function (svg) { svg.setAttribute('viewBox', '0 0 64 64'); hut(svg, 32, 58, 30, 44); },
    'i-bird': function (svg) { svg.setAttribute('viewBox', '0 0 64 64'); bird(svg, 32, 36, 1.5); },
    'i-spiral': function (svg) { svg.setAttribute('viewBox', '0 0 64 64'); spiral(svg, 32, 32, 22); },
    'i-book': function (svg) { svg.setAttribute('viewBox', '0 0 64 64'); book(svg, 32, 46, 2.1); sun(svg, 32, 12, 4, 10); },
    'i-home': function (svg) { svg.setAttribute('viewBox', '0 0 64 64'); hut(svg, 22, 60, 24, 38); figure(svg, 48, 60, 0.95, { arms: 'forward', bun: true }); },
    'i-hands': function (svg) { svg.setAttribute('viewBox', '0 0 64 64'); figure(svg, 20, 60, 1, { arms: 'forward' }); figure(svg, 44, 60, 1, { arms: 'forward', flip: true, bun: true }); },
    /* the story pictures, until the report's photos arrive */
    's-subhadra': function (svg) {
      svg.setAttribute('viewBox', '0 0 320 200');
      figure(svg, 160, 150, 1.6, { arms: 'flag', bun: true });
      [70, 100, 220, 250].forEach(function (x, i) { figure(svg, x, 170, 1.05, { arms: 'down', bun: i % 2 === 0, anim: 'a-bob', d: i * 0.3 }); });
      hut(svg, 286, 170, 32, 44); sun(svg, 40, 40, 10);
      grass(svg, 0, 186, 320);
    },
    's-burdipada': function (svg) {
      svg.setAttribute('viewBox', '0 0 320 200');
      path(svg, 'M40 150 L40 136 L60 136 L60 122 L80 122 L80 108 L100 108 L100 94');
      waves(svg, 20, 162, 280, 3);
      row(svg, 130, 128, 5, 34, 1.05, { skirts: null });
      sun(svg, 280, 36, 10);
      flyer(svg, 60, 40, 1.2); flyer(svg, 84, 30, 0.9);
    },
    's-bachhajujhha': function (svg) {
      svg.setAttribute('viewBox', '0 0 320 200');
      ring(svg, 160, 100, 34, 11, 0.62, {});
      pot(svg, 160, 108, 1.1);
      tree(svg, 40, 190, 70); tree(svg, 284, 190, 64);
    },
    's-kolnara': function (svg) {
      svg.setAttribute('viewBox', '0 0 320 200');
      hut(svg, 250, 176, 70, 96);
      var W = mover(svg, 'a-stroll short');
      figure(W, 80, 176, 1.2, { arms: 'down', legs: 'walk', anim: 'a-bob', step: true });
      figure(W, 120, 176, 1.2, { arms: 'forward', legs: 'walk', bun: true, anim: 'a-bob', step: true, d: 0.3 });
      figure(W, 160, 176, 1.2, { arms: 'wave', legs: 'walk', anim: 'a-bob', step: true, d: 0.6 });
      sun(svg, 40, 40, 10); grass(svg, 0, 190, 320);
    },
    's-jena': function (svg) {
      svg.setAttribute('viewBox', '0 0 320 200');
      el('rect', { x: 120, y: 112, width: 56, height: 38, 'class': 'o' }, svg);
      el('rect', { x: 126, y: 118, width: 44, height: 26, 'class': 'f a-blink' }, svg);
      path(svg, 'M148 150 L148 164 M128 164 L168 164');
      figure(svg, 98, 176, 1.25, { arms: 'forward' });
      [212, 242, 272].forEach(function (x, i) { figure(svg, x, 176, 1.05, { arms: 'down', bun: i === 1, anim: 'a-bob', d: i * 0.4 }); });
      hut(svg, 50, 176, 34, 50); sun(svg, 270, 40, 10); grass(svg, 0, 190, 320);
    },
    's-kausalya': function (svg) {
      svg.setAttribute('viewBox', '0 0 320 200');
      tree(svg, 48, 178, 92); tree(svg, 98, 178, 72);
      figure(svg, 156, 176, 1.25, { arms: 'down', bun: true, anim: 'a-bob' });
      figure(svg, 190, 176, 1.25, { arms: 'forward', anim: 'a-bob', d: 0.4 });
      sprouts(svg, 232, 178, 6, 14);
      sun(svg, 284, 36, 10); grass(svg, 0, 190, 320);
    },
    's-goniput': function (svg) {
      svg.setAttribute('viewBox', '0 0 320 200');
      hut(svg, 56, 176, 60, 74);
      goat(svg, 122, 176, 1.25); goat(svg, 158, 178, 1.1, true); goat(svg, 196, 176, 1.25); goat(svg, 230, 178, 1.0, true);
      figure(svg, 276, 176, 1.25, { arms: 'stick', bun: true, anim: 'a-bob' });
      sun(svg, 284, 36, 10); grass(svg, 0, 190, 320);
    },
    's-mushroom': function (svg) {
      svg.setAttribute('viewBox', '0 0 320 200');
      hut(svg, 256, 176, 76, 98);
      [26, 46, 66, 86, 106].forEach(function (x) { mushroom(svg, x, 178, 1.2); });
      [36, 56, 76, 96].forEach(function (x) { mushroom(svg, x, 156, 1); });
      figure(svg, 150, 176, 1.25, { arms: 'pot', bun: true, anim: 'a-bob' });
      figure(svg, 186, 176, 1.25, { arms: 'forward', bun: true, anim: 'a-bob', d: 0.5 });
      sun(svg, 40, 36, 10); grass(svg, 0, 190, 320);
    },
    's-kauguda': function (svg) {
      svg.setAttribute('viewBox', '0 0 320 200');
      waves(svg, 6, 168, 96, 3);
      el('rect', { x: 52, y: 146, width: 18, height: 16, 'class': 'f' }, svg);
      path(svg, 'M61 146 L61 118 L176 118 L176 140');
      var drip = mover(svg, 'a-blink');
      path(drip, 'M176 146 L176 152 M171 148 L169 154 M181 148 L183 154');
      figure(svg, 140, 176, 1.25, { arms: 'forward', bun: true, anim: 'a-bob' });
      sprouts(svg, 196, 178, 8, 14);
      sun(svg, 284, 36, 10); grass(svg, 0, 190, 320);
    },
    's-padmini': function (svg) {
      svg.setAttribute('viewBox', '0 0 320 200');
      hut(svg, 170, 176, 104, 112);
      el('rect', { x: 128, y: 150, width: 84, height: 26, 'class': 'o' }, svg);
      pot(svg, 146, 150, 0.8); pot(svg, 170, 150, 0.9); pot(svg, 194, 150, 0.8);
      figure(svg, 64, 176, 1.25, { arms: 'forward', anim: 'a-bob' });
      figure(svg, 262, 176, 1.25, { arms: 'wave', bun: true, anim: 'a-bob', d: 0.4 });
      sun(svg, 40, 36, 10); grass(svg, 0, 190, 320);
    },
    's-banabihari': function (svg) {
      svg.setAttribute('viewBox', '0 0 320 200');
      figure(svg, 82, 176, 1.3, { arms: 'forward', anim: 'a-bob' });
      el('rect', { x: 118, y: 158, width: 78, height: 18, 'class': 'o' }, svg);
      var W = mover(svg, 'a-ripple');
      path(W, 'M126 168 q4 -4 8 0 t8 0 M152 166 q4 -4 8 0 t8 0 M176 169 q4 -4 8 0');
      sprouts(svg, 218, 178, 6, 15);
      sun(svg, 40, 36, 10); grass(svg, 0, 190, 320);
    },
    's-siluan': function (svg) {
      svg.setAttribute('viewBox', '0 0 320 200');
      [34, 60, 86, 112].forEach(function (x) { drum(svg, x, 176, 1); });
      row(svg, 156, 176, 4, 28, 0.95, { ends: false });
      tree(svg, 290, 178, 82);
      sun(svg, 40, 36, 10); grass(svg, 0, 190, 320);
    },
    's-julko': function (svg) {
      svg.setAttribute('viewBox', '0 0 320 200');
      figure(svg, 86, 176, 1.35, { arms: 'forward', bun: true, anim: 'a-bob' });
      sprouts(svg, 136, 178, 11, 16);
      sun(svg, 40, 36, 10); flyer(svg, 220, 50, 1.2); grass(svg, 0, 190, 320);
    },
    's-kamalapadar': function (svg) {
      svg.setAttribute('viewBox', '0 0 320 200');
      row(svg, 46, 176, 4, 30, 1, { ends: false });
      pot(svg, 186, 176, 1); pot(svg, 206, 176, 0.85); pot(svg, 224, 176, 1);
      sprouts(svg, 248, 178, 4, 16);
      sun(svg, 284, 36, 10); grass(svg, 0, 190, 320);
    },
    's-silipada': function (svg) {
      svg.setAttribute('viewBox', '0 0 320 200');
      hut(svg, 60, 176, 56, 76);
      figure(svg, 132, 176, 1.25, { arms: 'pot', bun: true, anim: 'a-bob' });
      figure(svg, 166, 176, 1.25, { arms: 'forward', bun: true, anim: 'a-bob', d: 0.5 });
      pot(svg, 200, 176, 0.9); pot(svg, 218, 176, 0.9);
      sprouts(svg, 240, 178, 5, 15);
      sun(svg, 284, 36, 10); grass(svg, 0, 190, 320);
    },
    's-kapundi': function (svg) {
      svg.setAttribute('viewBox', '0 0 320 200');
      hut(svg, 66, 176, 60, 80);
      row(svg, 136, 176, 3, 28, 1.05, { ends: false });
      child(svg, 236, 176, 1.3, { arms: 'up', legs: 'dance', anim: 'a-bob', step: true });
      sun(svg, 284, 36, 10); grass(svg, 0, 190, 320);
    },
    's-dangapani': function (svg) {
      svg.setAttribute('viewBox', '0 0 320 200');
      hut(svg, 262, 176, 74, 94);
      figure(svg, 56, 176, 1.3, { arms: 'forward', bun: true, anim: 'a-bob' });
      [104, 134, 164, 194].forEach(function (x, i) { child(svg, x, 176, 1.3, { legs: 'sit', arms: i % 2 ? 'up' : 'down', anim: 'a-bob', d: i * 0.4 }); });
      book(svg, 148, 112, 1.4);
      sun(svg, 40, 36, 10); grass(svg, 0, 190, 320);
    },
    's-salimi': function (svg) {
      svg.setAttribute('viewBox', '0 0 320 200');
      poly(svg, [[20, 70], [120, 62], [112, 84], [28, 90]]);
      var F = mover(svg, 'a-ripple');
      [46, 62, 78, 94].forEach(function (x) { path(F, 'M' + x + ' 90 L' + (x - 2) + ' 150'); });
      waves(svg, 14, 160, 108, 2);
      tree(svg, 150, 178, 80);
      figure(svg, 214, 176, 1.35, { arms: 'flag' });
      figure(svg, 262, 176, 1.15, { arms: 'down', bun: true, anim: 'a-bob' });
      sun(svg, 284, 36, 10); grass(svg, 0, 190, 320);
    },
    's-buddamma': function (svg) {
      svg.setAttribute('viewBox', '0 0 320 200');
      hut(svg, 70, 176, 54, 76);
      figure(svg, 140, 176, 1.25, { arms: 'stick', bun: true });
      figure(svg, 196, 176, 1.25, { arms: 'forward', flip: true, bun: true, anim: 'a-bob' });
      figure(svg, 236, 176, 1.15, { arms: 'down', bun: true, anim: 'a-bob', d: 0.4 });
      plus(svg, 270, 70, 1.3);
      sun(svg, 40, 36, 9); grass(svg, 0, 190, 320);
    },
    's-takanbhata': function (svg) {
      svg.setAttribute('viewBox', '0 0 320 200');
      hut(svg, 240, 176, 80, 104);
      row(svg, 70, 176, 4, 26, 0.75, { ends: false });
      figure(svg, 40, 176, 1.25, { arms: 'forward', bun: true });
      figure(svg, 168, 176, 1.25, { arms: 'wave', bun: true, anim: 'a-bob' });
      sun(svg, 284, 34, 9); flyer(svg, 120, 44, 1.2);
      grass(svg, 0, 190, 320);
    }
  };

  /* play only what is on screen */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { en.target.classList.toggle('play', en.isIntersecting); });
  }, { rootMargin: '80px' }) : null;

  function draw(host) {
    var name = host.getAttribute('data-scene');
    if (!SCENES[name]) return;
    var svg = host;
    if (host.tagName.toLowerCase() !== 'svg') {
      svg = el('svg', { 'class': 'folk', 'aria-hidden': 'true', focusable: 'false' });
      host.insertBefore(svg, host.firstChild);
    } else {
      svg.classList.add('folk');
      if (!svg.hasAttribute('role')) svg.setAttribute('aria-hidden', 'true');
    }
    if (name.indexOf('i-') === 0) svg.classList.add('icon');
    seed = name.length * 31 + 7;
    SCENES[name](svg);
    if (io) io.observe(svg); else svg.classList.add('play');
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-scene]'), draw);
})();
