/* Baxshi3D — procedural 3D models of Uzbek doston instruments (three.js r149, classic script). */
(function () {
  'use strict';
  var T = window.THREE;
  if (!T) { return; }
  var PI = Math.PI;

  // ---------- seeded random ----------
  function rng(seed) { var s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

  // ---------- textures ----------
  var texCache = {};
  function woodTex(key, base, dark, light, seed, lines) {
    if (texCache[key]) { return texCache[key]; }
    var c = document.createElement('canvas'); c.width = 512; c.height = 1024;
    var g = c.getContext('2d'); var r = rng(seed);
    g.fillStyle = base; g.fillRect(0, 0, 512, 1024);
    // broad tonal bands
    for (var b = 0; b < 14; b++) {
      var x0 = r() * 512, w = 20 + r() * 70;
      g.fillStyle = (r() < 0.5 ? dark : light); g.globalAlpha = 0.08 + r() * 0.1;
      g.fillRect(x0, 0, w, 1024);
    }
    // grain lines running along the length (vertical in the texture)
    for (var i = 0; i < (lines || 170); i++) {
      var x = r() * 512, amp = 2 + r() * 9, f = 0.002 + r() * 0.006, ph = r() * 6.28;
      g.beginPath();
      for (var y = 0; y <= 1024; y += 8) {
        var xx = x + Math.sin(y * f + ph) * amp + Math.sin(y * f * 3.1 + ph * 2) * amp * 0.3;
        if (y === 0) { g.moveTo(xx, y); } else { g.lineTo(xx, y); }
      }
      g.strokeStyle = r() < 0.75 ? dark : light; g.globalAlpha = 0.12 + r() * 0.3; g.lineWidth = 0.6 + r() * 1.8;
      g.stroke();
    }
    // pores
    g.globalAlpha = 0.18;
    for (var p = 0; p < 5000; p++) { g.fillStyle = dark; g.fillRect(r() * 512, r() * 1024, 1, 2 + r() * 4); }
    g.globalAlpha = 1;
    var t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.encoding = T.sRGBEncoding; t.anisotropy = 8;
    texCache[key] = t; return t;
  }
  function skinTex(key, ornament) {
    if (texCache[key]) { return texCache[key]; }
    var c = document.createElement('canvas'); c.width = c.height = 1024;
    var g = c.getContext('2d'); var r = rng(77);
    var grd = g.createRadialGradient(512, 512, 40, 512, 512, 520);
    grd.addColorStop(0, '#f1e4c6'); grd.addColorStop(0.75, '#e6d2a8'); grd.addColorStop(1, '#c9ab76');
    g.fillStyle = grd; g.fillRect(0, 0, 1024, 1024);
    for (var i = 0; i < 2600; i++) { // mottling of natural hide
      g.fillStyle = r() < 0.5 ? '#b89660' : '#fff6e0'; g.globalAlpha = 0.03 + r() * 0.05;
      g.beginPath(); g.arc(r() * 1024, r() * 1024, 2 + r() * 22, 0, 6.28); g.fill();
    }
    g.globalAlpha = 1;
    if (ornament) {
      g.translate(512, 512);
      g.strokeStyle = '#7a4a22'; g.lineWidth = 7; g.globalAlpha = 0.8;
      g.beginPath(); g.arc(0, 0, 470, 0, 6.28); g.stroke();
      g.lineWidth = 2.5; g.beginPath(); g.arc(0, 0, 450, 0, 6.28); g.stroke();
      g.fillStyle = '#9b3a22'; g.globalAlpha = 0.85;
      for (var k = 0; k < 8; k++) {
        g.save(); g.rotate(k * PI / 4);
        g.beginPath(); g.moveTo(0, -60); g.bezierCurveTo(40, -120, 30, -190, 0, -230); g.bezierCurveTo(-30, -190, -40, -120, 0, -60); g.fill();
        g.restore();
      }
      g.strokeStyle = '#8a5a2b'; g.globalAlpha = 0.6; g.lineWidth = 3;
      g.beginPath(); g.arc(0, 0, 52, 0, 6.28); g.stroke();
      g.beginPath(); g.arc(0, 0, 260, 0, 6.28); g.stroke();
    }
    var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8;
    texCache[key] = t; return t;
  }

  // ---------- materials ----------
  function mats() {
    return {
      body: new T.MeshPhysicalMaterial({ map: woodTex('mul', '#874a22', '#42210c', '#b06c38', 3), roughness: 0.42, clearcoat: 0.55, clearcoatRoughness: 0.35, side: T.DoubleSide }),
      top: new T.MeshPhysicalMaterial({ map: woodTex('top', '#a2622c', '#5a3014', '#c98a4f', 9, 220), roughness: 0.5, clearcoat: 0.4, clearcoatRoughness: 0.4 }),
      neck: new T.MeshPhysicalMaterial({ map: woodTex('wal', '#6a3d1f', '#341a0a', '#8c5630', 5), roughness: 0.45, clearcoat: 0.45, clearcoatRoughness: 0.4 }),
      dark: new T.MeshStandardMaterial({ color: 0x1d120a, roughness: 0.8 }),
      bone: new T.MeshStandardMaterial({ color: 0xece2cc, roughness: 0.4 }),
      gut: new T.MeshStandardMaterial({ color: 0xcdb98e, roughness: 0.6 }),
      string: new T.MeshStandardMaterial({ color: 0xe9e3d3, roughness: 0.35, metalness: 0.2 }),
      steel: new T.MeshStandardMaterial({ color: 0xcfcac0, roughness: 0.25, metalness: 0.9 }),
      brass: new T.MeshStandardMaterial({ color: 0xc8a465, roughness: 0.3, metalness: 1 }),
      skin: new T.MeshStandardMaterial({ map: skinTex('skin', false), roughness: 0.85, side: T.DoubleSide }),
      skinOrn: new T.MeshStandardMaterial({ map: skinTex('skinO', true), roughness: 0.85, side: T.DoubleSide }),
      hair: new T.MeshStandardMaterial({ color: 0xf2ecdf, roughness: 0.7 })
    };
  }

  // ---------- geometry helpers ----------
  function profile(fn, L, n) { var pts = []; for (var i = 0; i <= n; i++) { var t = i / n; pts.push(new T.Vector2(Math.max(0.0001, fn(t)), t * L)); } return pts; }
  function backBowl(pts, depth, mat) {
    var g = new T.LatheGeometry(pts, 72, PI / 2, PI); g.scale(1, 1, depth);
    var m = new T.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m;
  }
  function outlineShape(pts) {
    var s = new T.Shape(); s.moveTo(0, pts[0].y);
    for (var i = 0; i < pts.length; i++) { s.lineTo(pts[i].x, pts[i].y); }
    for (var j = pts.length - 1; j >= 0; j--) { s.lineTo(-pts[j].x, pts[j].y); }
    return s;
  }
  function soundboard(shape, mat, L) {
    var g = new T.ExtrudeGeometry(shape, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 2, curveSegments: 48 });
    var uv = g.attributes.uv; for (var i = 0; i < uv.count; i++) { uv.setXY(i, uv.getX(i) * 0.6 + 0.5, uv.getY(i) / L); }
    g.translate(0, 0, -0.012);
    var m = new T.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m;
  }
  function box(w, h, d, mat, x, y, z) { var m = new T.Mesh(new T.BoxGeometry(w, h, d), mat); m.position.set(x || 0, y || 0, z || 0); m.castShadow = m.receiveShadow = true; return m; }
  function cyl(r1, r2, h, mat, seg) { var m = new T.Mesh(new T.CylinderGeometry(r1, r2, h, seg || 20), mat); m.castShadow = true; return m; }
  function neck(w, len, y0, mat, frontZ) {
    var grp = new T.Group();
    var g = new T.BoxGeometry(w, len, 0.05); g.translate(0, y0 + len / 2, frontZ - 0.025);
    var uv = g.attributes.uv; for (var i = 0; i < uv.count; i++) { uv.setXY(i, uv.getX(i) * 0.15, uv.getY(i) * len * 0.3); }
    var front = new T.Mesh(g, mat); front.castShadow = true; grp.add(front);
    var hb = new T.CylinderGeometry(w / 2, w / 2, len, 20, 1, false, PI / 2, PI); hb.scale(1, 1, 1.25); hb.translate(0, y0 + len / 2, frontZ - 0.05);
    var back = new T.Mesh(hb, mat); back.castShadow = true; grp.add(back);
    return grp;
  }
  function string(a, b, r, mat) {
    var d = new T.Vector3().subVectors(b, a); var len = d.length();
    var m = new T.Mesh(new T.CylinderGeometry(r, r, len, 6), mat);
    m.position.copy(a).addScaledVector(d, 0.5);
    m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); return m;
  }
  function strings(grp, xs, pts, r, mat) { for (var i = 0; i < xs.length; i++) { for (var k = 0; k < pts.length - 1; k++) { var a = pts[k], b = pts[k + 1]; grp.add(string(new T.Vector3(xs[i] * (a[2] || 1), a[0], a[1]), new T.Vector3(xs[i] * (b[2] || 1), b[0], b[1]), r, mat)); } } }
  function frets(grp, y0, scale, n, w, frontZ, mat) {
    for (var i = 1; i <= n; i++) {
      var y = y0 - scale * (1 - Math.pow(2, -i / 12));
      var f = new T.Mesh(new T.TorusGeometry(w * 0.56, 0.006, 6, 24), mat);
      f.rotation.x = PI / 2; f.scale.set(1, 0.8, 1); f.position.set(0, y, frontZ - 0.035); grp.add(f);
    }
  }
  function peg(mat, side) {
    var g = new T.Group();
    var shaft = cyl(0.016, 0.02, 0.2, mat, 12); shaft.rotation.z = PI / 2; g.add(shaft);
    var knob = new T.Mesh(new T.SphereGeometry(0.05, 16, 12), mat); knob.scale.set(0.45, 1, 0.8); knob.position.x = side * 0.12; knob.castShadow = true; g.add(knob);
    return g;
  }
  function bow(M, len) {
    var g = new T.Group();
    var curve = new T.QuadraticBezierCurve3(new T.Vector3(0, 0, 0), new T.Vector3(0.22, len / 2, 0), new T.Vector3(0, len, 0));
    var stick = new T.Mesh(new T.TubeGeometry(curve, 40, 0.018, 8, false), M.neck); stick.castShadow = true; g.add(stick);
    g.add(string(new T.Vector3(0.01, 0.04, 0), new T.Vector3(0.01, len - 0.04, 0), 0.008, M.hair));
    return g;
  }

  // ---------- instruments ----------
  function pear(R, w, c, p) { return function (t) { if (t < c) { var u = (c - t) / c; return R * Math.sqrt(Math.max(0, 1 - u * u)); } var s = (t - c) / (1 - c); return w + (R - w) * Math.pow((Math.cos(s * PI) + 1) / 2, p || 0.9); }; }

  function dombra(M) {
    var grp = new T.Group(); var L = 1.55, w = 0.085;
    var pts = profile(pear(0.56, w, 0.36, 0.85), L, 80);
    grp.add(backBowl(pts, 0.72, M.body)); grp.add(soundboard(outlineShape(pts), M.top, L));
    var nl = 2.55, fz = 0.05; grp.add(neck(w * 2, nl, L - 0.06, M.neck, fz));
    var head = box(0.2, 0.36, 0.08, M.neck, 0, L + nl + 0.14, fz - 0.06); head.rotation.x = -0.18; grp.add(head);
    var nut = box(0.17, 0.018, 0.02, M.bone, 0, L + nl - 0.02, fz + 0.005); grp.add(nut);
    var pl = peg(M.neck, -1); pl.position.set(-0.13, L + nl + 0.12, fz - 0.07); grp.add(pl);
    var pr = peg(M.neck, 1); pr.position.set(0.13, L + nl + 0.2, fz - 0.08); grp.add(pr);
    var bridge = box(0.16, 0.022, 0.05, M.bone, 0, 0.34, 0.03); grp.add(bridge);
    var tail = box(0.08, 0.04, 0.025, M.bone, 0, 0.06, 0.01); grp.add(tail);
    var holes = [[-0.16, 0.95], [0.16, 0.95], [-0.1, 1.08], [0.1, 1.08], [0, 1.0], [0, 0.88]];
    holes.forEach(function (h) { var d = new T.Mesh(new T.CircleGeometry(0.022, 20), M.dark); d.position.set(h[0], h[1], 0.0085); grp.add(d); });
    var inlay = new T.Mesh(new T.RingGeometry(0.12, 0.13, 48), M.bone); inlay.position.set(0, 0.98, 0.0086); grp.add(inlay);
    strings(grp, [-0.025, 0.025], [[0.07, 0.02], [0.34, 0.058], [L + nl - 0.02, fz + 0.016], [L + nl + 0.16, fz - 0.03, 0.2]], 0.0035, M.string);
    return grp;
  }

  function dutor(M) {
    var grp = new T.Group(); var L = 1.15, w = 0.065;
    var pts = profile(pear(0.4, w, 0.42, 0.95), L, 80);
    grp.add(backBowl(pts, 0.85, M.body)); grp.add(soundboard(outlineShape(pts), M.top, L));
    var nl = 3.6, fz = 0.045; grp.add(neck(w * 2, nl, L - 0.05, M.neck, fz));
    frets(grp, L + nl - 0.03, 3.4, 15, w * 2, fz, M.gut);
    var head = box(0.15, 0.3, 0.07, M.neck, 0, L + nl + 0.12, fz - 0.05); head.rotation.x = -0.12; grp.add(head);
    grp.add(box(0.13, 0.016, 0.02, M.bone, 0, L + nl - 0.02, fz + 0.004));
    var pl = peg(M.neck, -1); pl.position.set(-0.1, L + nl + 0.08, fz - 0.06); grp.add(pl);
    var pr = peg(M.neck, 1); pr.position.set(0.1, L + nl + 0.17, fz - 0.06); grp.add(pr);
    grp.add(box(0.12, 0.02, 0.045, M.bone, 0, 0.26, 0.026));
    [[-0.08, 0.66], [0.08, 0.66], [0, 0.6]].forEach(function (h) { var d = new T.Mesh(new T.CircleGeometry(0.016, 16), M.dark); d.position.set(h[0], h[1], 0.0085); grp.add(d); });
    strings(grp, [-0.018, 0.018], [[0.05, 0.02], [0.26, 0.05], [L + nl - 0.02, fz + 0.015], [L + nl + 0.14, fz - 0.02, 0.2]], 0.003, M.string);
    return grp;
  }

  function tor(M) {
    var grp = new T.Group(); var L = 1.5, w = 0.07;
    function circ(y, c, R) { var d = (y - c) / R; return d * d < 1 ? R * Math.sqrt(1 - d * d) : 0; }
    var fn = function (t) { var y = t * L; var r = Math.max(circ(y, 0.45, 0.45), circ(y, 1.05, 0.3)); if (y > 1.05) { r = Math.max(r, w + (0.3 - w) * Math.pow(Math.max(0, 1 - (y - 1.05) / 0.45), 1.4)); } return Math.max(r, y > 0.02 ? 0.05 : 0); };
    var pts = profile(fn, L, 120);
    grp.add(backBowl(pts, 0.95, M.body)); grp.add(soundboard(outlineShape(pts), M.neck, L));
    var sk = new T.Mesh(new T.CircleGeometry(0.4, 64), M.skin); sk.position.set(0, 0.45, 0.0095); sk.receiveShadow = true; grp.add(sk);
    var nl = 2.3, fz = 0.05; grp.add(neck(w * 2, nl, L - 0.05, M.neck, fz));
    frets(grp, L + nl - 0.03, 2.2, 22, w * 2, fz, M.gut);
    var head = box(0.16, 0.55, 0.09, M.neck, 0, L + nl + 0.24, fz - 0.07); head.rotation.x = -0.35; grp.add(head);
    for (var i = 0; i < 3; i++) { var a = peg(M.neck, -1); a.position.set(-0.12, L + nl + 0.1 + i * 0.13, fz - 0.1 - i * 0.04); grp.add(a); var b = peg(M.neck, 1); b.position.set(0.12, L + nl + 0.16 + i * 0.13, fz - 0.12 - i * 0.04); grp.add(b); }
    grp.add(box(0.15, 0.016, 0.02, M.bone, 0, L + nl - 0.02, fz + 0.004));
    grp.add(box(0.14, 0.02, 0.05, M.bone, 0, 0.3, 0.035));
    strings(grp, [-0.04, -0.03, -0.004, 0.004, 0.03, 0.04], [[0.03, 0.015], [0.3, 0.062], [L + nl - 0.02, fz + 0.015], [L + nl + 0.2, fz - 0.05, 0.4]], 0.0025, M.steel);
    return grp;
  }

  function gijjak(M) {
    var grp = new T.Group(); var R = 0.5;
    var sg = new T.SphereGeometry(R, 64, 48, 0, 2 * PI, Math.acos(0.55), PI - Math.acos(0.55)); sg.rotateX(PI / 2);
    var shell = new T.Mesh(sg, M.body); shell.castShadow = shell.receiveShadow = true; shell.position.y = 0.55; grp.add(shell);
    var sk = new T.Mesh(new T.CircleGeometry(R * Math.sqrt(1 - 0.55 * 0.55), 64), M.skin); sk.position.set(0, 0.55, R * 0.55); grp.add(sk);
    var spike = cyl(0.03, 0.012, 0.5, M.steel, 12); spike.position.y = -0.15; grp.add(spike);
    var nk = cyl(0.045, 0.055, 2.3, M.neck, 24); nk.position.y = 0.55 + 1.15 + 0.2; grp.add(nk);
    var cap = cyl(0.07, 0.06, 0.25, M.neck, 24); cap.position.y = 3.15; grp.add(cap);
    var fin = new T.Mesh(new T.SphereGeometry(0.07, 16, 12), M.bone); fin.position.y = 3.32; grp.add(fin);
    for (var i = 0; i < 2; i++) { var a = peg(M.neck, -1); a.position.set(-0.1, 2.95 + i * 0.16, 0); grp.add(a); var b = peg(M.neck, 1); b.position.set(0.1, 3.03 + i * 0.16, 0); grp.add(b); }
    grp.add(box(0.12, 0.05, 0.03, M.bone, 0, 0.42, R * 0.55 + 0.02));
    strings(grp, [-0.024, -0.008, 0.008, 0.024], [[0.08, 0.22], [0.42, R * 0.55 + 0.045], [2.95, 0.05]], 0.003, M.steel);
    var bw = bow(M, 2.0); bw.position.set(0.62, 0.05, -0.3); bw.rotation.z = 0.2; grp.add(bw);
    return grp;
  }

  function qobiz(M) {
    var grp = new T.Group(); var L = 1.9;
    function circ(y, c, R) { var d = (y - c) / R; return d * d < 1 ? R * Math.sqrt(1 - d * d) : 0; }
    var fn = function (t) { var y = t * L; var r = Math.max(circ(y, 0.48, 0.48), circ(y, 1.3, 0.36)); r = Math.max(r, y > 0.6 && y < 1.3 ? 0.26 : 0); if (y > 1.3) { r = Math.max(r, 0.07 + 0.29 * Math.pow(Math.max(0, 1 - (y - 1.3) / 0.6), 1.2)); } return r; };
    var pts = profile(fn, L, 120);
    grp.add(backBowl(pts, 1.0, M.body));
    var lower = pts.filter(function (p) { return p.y <= 0.98; });
    var ls = outlineShape(lower); var lsk = new T.Mesh(new T.ShapeGeometry(ls, 48), M.skin); lsk.position.z = 0.004; grp.add(lsk);
    var upper = pts.filter(function (p) { return p.y >= 0.96; });
    var us = new T.Shape(); us.moveTo(0, upper[0].y); upper.forEach(function (p) { us.lineTo(p.x, p.y); }); for (var j = upper.length - 1; j >= 0; j--) { us.lineTo(-upper[j].x, upper[j].y); }
    var nk = neck(0.12, 0.7, L - 0.05, M.neck, 0.04); grp.add(nk);
    var scroll = new T.Mesh(new T.TorusGeometry(0.16, 0.045, 12, 32, PI * 1.1), M.neck); scroll.rotation.y = PI / 2; scroll.position.set(0, L + 0.68, -0.15); scroll.castShadow = true; grp.add(scroll);
    var pa = peg(M.neck, -1); pa.position.set(-0.1, L + 0.55, -0.02); grp.add(pa); var pb = peg(M.neck, 1); pb.position.set(0.1, L + 0.6, -0.02); grp.add(pb);
    grp.add(box(0.12, 0.05, 0.05, M.bone, 0, 0.55, 0.04));
    strings(grp, [-0.03, 0.03], [[0.05, 0.01], [0.55, 0.068], [L + 0.6, 0.05, 0.6]], 0.007, M.hair);
    var bw = bow(M, 1.8); bw.position.set(0.62, 0.05, -0.25); bw.rotation.z = 0.18; grp.add(bw);
    return grp;
  }

  function doira(M) {
    var grp = new T.Group(); var R = 1.05;
    var fg = new T.CylinderGeometry(R, R, 0.16, 96, 1, true); var uv = fg.attributes.uv; for (var i = 0; i < uv.count; i++) { uv.setXY(i, uv.getX(i) * 6, uv.getY(i) * 0.15); }
    var frame = new T.Mesh(fg, M.body); frame.rotation.x = PI / 2; frame.castShadow = true; grp.add(frame);
    var inner = new T.Mesh(new T.CylinderGeometry(R - 0.03, R - 0.03, 0.16, 96, 1, true), M.neck); inner.rotation.x = PI / 2; grp.add(inner);
    var lip = new T.Mesh(new T.TorusGeometry(R - 0.015, 0.018, 8, 96), M.body); lip.position.z = 0.08; grp.add(lip);
    var lip2 = lip.clone(); lip2.position.z = -0.08; grp.add(lip2);
    var sk = new T.Mesh(new T.CircleGeometry(R - 0.01, 96), M.skinOrn); sk.position.z = 0.079; sk.receiveShadow = true; grp.add(sk);
    for (var k = 0; k < 56; k++) {
      var a = k / 56 * 2 * PI; var ring = new T.Mesh(new T.TorusGeometry(0.045, 0.008, 6, 20), M.brass);
      ring.position.set(Math.cos(a) * (R - 0.08), Math.sin(a) * (R - 0.08), -0.02 + (k % 2) * 0.03);
      ring.rotation.set(0, PI / 2, a); grp.add(ring);
    }
    grp.rotation.x = -0.25;
    return grp;
  }

  var builders = { dombra: dombra, dutor: dutor, tor: tor, gijjak: gijjak, qobiz: qobiz, doira: doira };

  // ---------- viewer ----------
  function mount(canvas, opts) {
    opts = opts || {};
    var renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, preserveDrawingBuffer: !!opts.preserve });
    renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.9;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    var scene = new T.Scene();
    var camera = new T.PerspectiveCamera(28, 1, 0.1, 100);
    scene.add(new T.HemisphereLight(0xfff4e2, 0xb59c7c, 0.75));
    var key = new T.DirectionalLight(0xfff0dc, 2.1); key.position.set(-3, 6, 5); key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 6; key.shadow.bias = -0.0004;
    var sc = key.shadow.camera; sc.left = sc.bottom = -4; sc.right = sc.top = 4; sc.near = 0.5; sc.far = 20; scene.add(key);
    var fill = new T.DirectionalLight(0xdfe6ff, 0.55); fill.position.set(4, 2, 3); scene.add(fill);
    var rim = new T.DirectionalLight(0xffe2b8, 1.1); rim.position.set(2, 4, -5); scene.add(rim);
    var ground = new T.Mesh(new T.PlaneGeometry(30, 30), new T.ShadowMaterial({ opacity: 0.16 })); ground.rotation.x = -PI / 2; ground.receiveShadow = true; scene.add(ground);
    var M = mats();
    var holder = new T.Group(); scene.add(holder);
    var model = null, kind = null;
    var rotY = opts.angle != null ? opts.angle : -0.45, rotX = 0, vel = 0, dragging = false, lastX = 0, lastY = 0;
    var reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    var auto = opts.autoRotate !== false;
    function setKind(k) {
      if (k === kind || !builders[k]) { return; }
      kind = k; if (model) { holder.remove(model); }
      model = builders[k](M);
      model.traverse(function (o) { if (o.isMesh) { o.castShadow = true; } });
      var tilt = new T.Group(); tilt.add(model); tilt.rotation.z = k === 'doira' ? 0 : (opts.tilt != null ? opts.tilt : -0.12);
      var bb = new T.Box3().setFromObject(tilt); var ctr = bb.getCenter(new T.Vector3()); var size = bb.getSize(new T.Vector3());
      tilt.position.set(-ctr.x, -bb.min.y, -ctr.z);
      model = new T.Group(); model.add(tilt); holder.add(model);
      ground.position.y = 0;
      frame(size);
    }
    var lastSize = null;
    function frame(size) {
      lastSize = size || lastSize; if (!lastSize) { return; }
      var h = lastSize.y, wdt = Math.max(lastSize.x, lastSize.z) * 1.1;
      var fovV = camera.fov * PI / 180; var fovH = 2 * Math.atan(Math.tan(fovV / 2) * camera.aspect);
      var pad = opts.pad || 1.14;
      var dist = Math.max((h * pad / 2) / Math.tan(fovV / 2), (wdt * pad / 2) / Math.tan(fovH / 2)) + Math.max(lastSize.x, lastSize.z) / 2;
      camera.position.set(0, h * 0.56, dist); camera.lookAt(0, h * 0.5, 0);
      var s = Math.max(h, wdt) * 0.9; sc.left = sc.bottom = -s; sc.right = sc.top = s; sc.updateProjectionMatrix();
      key.position.set(-s * 0.5, h * 2.8, s * 1.2); key.target.position.set(0, 0, 0); key.target.updateMatrixWorld();
    }
    function resize() {
      var w = canvas.clientWidth || 300, h = canvas.clientHeight || 300;
      renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); frame();
    }
    function onDown(e) { dragging = true; lastX = e.clientX; lastY = e.clientY; vel = 0; canvas.setPointerCapture && canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing'; }
    function onMove(e) { if (!dragging) { return; } var dx = e.clientX - lastX, dy = e.clientY - lastY; lastX = e.clientX; lastY = e.clientY; vel = dx * 0.01; rotY += vel; rotX = Math.max(-0.35, Math.min(0.35, rotX + dy * 0.004)); }
    function onUp() { dragging = false; canvas.style.cursor = 'grab'; }
    canvas.style.cursor = 'grab'; canvas.style.touchAction = 'pan-y';
    canvas.addEventListener('pointerdown', onDown); canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp); canvas.addEventListener('pointercancel', onUp);
    var ro = window.ResizeObserver ? new ResizeObserver(resize) : null; if (ro) { ro.observe(canvas); }
    var raf = 0, alive = true;
    function tick() {
      if (!alive) { return; }
      var still = reduce && reduce.matches;
      if (!dragging) { vel *= 0.93; rotY += vel; if (auto && !still && Math.abs(vel) < 0.002) { rotY += 0.004; } }
      holder.rotation.y = rotY; holder.rotation.x = rotX * 0.5;
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    }
    setKind(opts.kind || 'dombra'); resize(); tick();
    return {
      setKind: setKind,
      setAngle: function (a) { rotY = a; },
      render: function () { holder.rotation.y = rotY; renderer.render(scene, camera); },
      destroy: function () { alive = false; cancelAnimationFrame(raf); if (ro) { ro.disconnect(); } renderer.dispose(); }
    };
  }

  window.Baxshi3D = { mount: mount, kinds: Object.keys(builders) };
})();
