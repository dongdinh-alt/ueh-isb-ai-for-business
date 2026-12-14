/* UEH.ISB · AI for Business — hero entrance + tương tác các section mới.
   Chạy sau base.js (header, slider, reveal, count-up, form, map, gallery… của ASIA Co-op). */
(function () {
  'use strict';
  var doc = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var hasGSAP = typeof window.gsap !== 'undefined';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var isDesk = function () { return window.innerWidth >= 1024; };
  if (hasGSAP) { doc.classList.add('aih-go'); if (window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger); }

  /* =========================================================
     HEADER kiểu isp-landing-2026: pill trượt theo mục đang xem + ẩn khi cuộn xuống
     ========================================================= */
  var header = $('#header'), nav = $('#nav'), ind = $('.nav__indicator');
  window.__navInd = function () {
    if (!ind) return;
    var a = nav.querySelector('a.is-active');
    if (!a) { ind.style.opacity = 0; return; }
    ind.style.opacity = 1;
    ind.style.width = a.offsetWidth + 'px';
    ind.style.transform = 'translateX(' + a.offsetLeft + 'px)';
  };
  window.addEventListener('resize', window.__navInd);
  var lastY = window.scrollY;
  window.addEventListener('scroll', function () {
    var y = window.scrollY, dy = y - lastY;
    if (Math.abs(dy) > 6) {
      if (!header.classList.contains('is-open')) header.classList.toggle('is-hidden', dy > 0 && y > window.innerHeight * 0.9);
      lastY = y;
    }
  }, { passive: true });

  /* nút "magnetic" (giống ISP) */
  if (hasGSAP && finePointer && !reduce) {
    $$('.magnetic').forEach(function (el) {
      var xTo = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3' }), yTo = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3' });
      el.addEventListener('pointermove', function (e) { var r = el.getBoundingClientRect(); xTo((e.clientX - r.left - r.width / 2) * 0.25); yTo((e.clientY - r.top - r.height / 2) * 0.35); });
      el.addEventListener('pointerleave', function () { xTo(0); yTo(0); });
    });
  }

  /* =========================================================
     HERO
     ========================================================= */
  var hero = $('.aih');
  if (hero) initHero();

  function initHero() {
    var bars = $('.aih__bars', hero);
    /* data bars: nhịp ngẫu nhiên nhưng cố định (seed) để lần nào tải cũng giống nhau */
    var seed = 7; function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    var N = 42, frag = document.createDocumentFragment();
    for (var i = 0; i < N; i++) {
      var b = document.createElement('i');
      var env = Math.sin((i / (N - 1)) * Math.PI);                /* cao ở giữa, thấp 2 đầu */
      var h = 18 + env * 62 + rnd() * 22;
      b.style.setProperty('--h', Math.min(100, h).toFixed(1) + '%');
      b.style.setProperty('--s0', (0.45 + rnd() * 0.35).toFixed(2));
      b.style.setProperty('--t', (2.6 + rnd() * 3.2).toFixed(2) + 's');
      b.style.setProperty('--d', (-rnd() * 5).toFixed(2) + 's');
      frag.appendChild(b);
    }
    bars.appendChild(frag);

    /* tách chữ "Công nghệ" để chạy từng ký tự (giữ aria-label đọc nguyên cụm) */
    var major = $('.aih__major > span', hero);
    var txt = major.textContent;
    /* chữ đọc được giữ trong .sr-only (aria-label trên span không có role là sai ARIA) */
    major.innerHTML = '<span class="sr-only">' + txt + '</span>' + txt.split('').map(function (c) { return '<span class="ch" aria-hidden="true" style="display:inline-block">' + (c === ' ' ? '&nbsp;' : c) + '</span>'; }).join('');

    var glitch = $('[data-glitch]', hero);
    function doGlitch() { glitch.classList.remove('is-glitch'); void glitch.offsetWidth; glitch.classList.add('is-glitch'); }
    glitch.addEventListener('animationend', function (e) { if (e.target.classList.contains('gtx__base')) glitch.classList.remove('is-glitch'); });

    var show = ['.aih__bg img', '.aih__fin', '.aih__model', '.aih__robot-fly', '.aih__kicker>span', '.aih__major>span', '.aih__ai', '.aih__sub>span', '.aih__cta', '.aih__bars'];
    if (!hasGSAP || reduce) {
      show.forEach(function (s) { $$(s, hero).forEach(function (el) { el.style.opacity = 1; }); });
      $$('.aih__bg img, .aih__model img', hero).forEach(function (el) { el.style.transform = 'none'; el.style.filter = 'none'; });
      $('.aih__fin', hero).style.opacity = 0.85; bars.style.opacity = 0.85;
      if (!reduce) startIdle();
      return;
    }

    /* ---------- entrance ---------- */
    var q = function (s) { return hero.querySelector(s); };
    gsap.set(show.map(function (s) { return hero.querySelectorAll(s); }), { opacity: 1 });
    gsap.set(q('.aih__fin'), { opacity: 0.85 });
    var tl = gsap.timeline({ defaults: { ease: 'expo.out' }, delay: 0.1 });
    window.__heroTL = tl;   /* debug/QA: __heroTL.progress(1) để nhảy tới cuối */
    /* nền + model đã hiện sẵn từ CSS (tốt cho LCP) → chỉ chuyển từ trạng thái đầu (phóng/mờ) về rõ nét */
    tl.fromTo(q('.aih__bg img'), { scale: 1.14 }, { scale: 1, duration: 2, ease: 'power2.out' }, 0)   /* giữ style inline: CSS trạng thái đầu không được áp lại */
      .from(q('.aih__fin'), { opacity: 0, duration: 1.6, ease: 'power1.out' }, 0.2)
      .fromTo(bars, { clipPath: 'inset(100% 0 0 0)', opacity: 0.85 }, { clipPath: 'inset(0% 0 0 0)', duration: 1.8, ease: 'power3.out' }, 0.25)
      .fromTo(q('.aih__model img'), { y: 0, yPercent: 7, scale: 1.04, filter: 'blur(14px)', transformOrigin: '40% 100%' }, { y: 0, yPercent: 0, scale: 1, filter: 'none', duration: 1.8 }, 0.2)
      .from(q('.aih__kicker>span'), { yPercent: 115, duration: 1.1 }, 0.55)
      .from(q('.aih__major').querySelectorAll('.ch'), { yPercent: 110, opacity: 0, filter: 'blur(8px)', duration: 1.1, stagger: 0.045, clearProps: 'filter' }, 0.65)
      .fromTo(q('.aih__ai'), { opacity: 0 }, { keyframes: [{ opacity: 1, duration: 0.05 }, { opacity: 0.1, duration: 0.05 }, { opacity: 1, duration: 0.04 }, { opacity: 0.4, duration: 0.05 }, { opacity: 1, duration: 0.1 }], ease: 'none', onStart: doGlitch }, 1.05)
      .from(q('.aih__ai'), { scale: 1.06, duration: 1.2, transformOrigin: '52% 50%' }, 1.05)
      .from(q('.aih__sub>span'), { x: -40, opacity: 0, duration: 1 }, 1.3)
      .fromTo(q('.aih__cta'), { opacity: 0, scale: 0.86 }, { opacity: 1, scale: 1, duration: 1, clearProps: 'transform' }, 1.45)
      .fromTo(q('.aih__cta-br--l'), { x: 60 }, { x: 0, duration: 1.1, clearProps: 'transform' }, 1.45)
      .fromTo(q('.aih__cta-br--r'), { x: -60 }, { x: 0, duration: 1.1, clearProps: 'transform' }, 1.45)
      /* robot bay vào từ góc trên-trái, vệt đuôi kéo theo */
      .from(q('.aih__robot-fly'), { x: '-70%', y: '-85%', rotate: -28, scale: 0.55, opacity: 0, duration: 2.2, ease: 'power3.out' }, 0.75)
      .add(startIdle, 1.6);

    /* ---------- cuộn: các lớp trôi khác tốc độ ---------- */
    if (window.ScrollTrigger) {
      var st = { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.6 };
      gsap.to(q('.aih__model'), { yPercent: 10, ease: 'none', scrollTrigger: st });
      gsap.to(q('.aih__robot-fly'), { yPercent: -60, ease: 'none', scrollTrigger: st });
      gsap.to(q('.aih__copy'), { yPercent: -14, ease: 'none', scrollTrigger: st });
      gsap.to(q('.aih__bars'), { yPercent: 12, ease: 'none', scrollTrigger: st });
      gsap.to(q('.aih__bg img'), { yPercent: 8, ease: 'none', scrollTrigger: st });
    }

    /* ---------- chuột: parallax theo độ sâu (desktop) ---------- */
    if (finePointer) {
      var layers = $$('[data-depth]', hero).map(function (el) {
        return { d: parseFloat(el.dataset.depth), x: gsap.quickTo(el, 'x', { duration: 1.2, ease: 'power3' }), y: gsap.quickTo(el, 'y', { duration: 1.2, ease: 'power3' }) };
      });
      hero.addEventListener('pointermove', function (e) {
        if (!isDesk()) return;
        var r = hero.getBoundingClientRect(), nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
        layers.forEach(function (l) { l.x(-nx * l.d * 10); l.y(-ny * l.d * 7); });
      });
      hero.addEventListener('pointerleave', function () { layers.forEach(function (l) { l.x(0); l.y(0); }); });
    }

    function startIdle() {
      /* glitch theo đợt + khi rê chuột vào tiêu đề */
      (function loop() { setTimeout(function () { if (!document.hidden && inView) doGlitch(); loop(); }, 2800 + Math.random() * 2600); })();
      glitch.addEventListener('pointerenter', doGlitch);
      sparks();
    }
  }

  /* hero đang trong màn hình? (dừng hiệu ứng nền khi đã cuộn qua) */
  var inView = true;
  if (hero && 'IntersectionObserver' in window) new IntersectionObserver(function (en) { inView = en[0].isIntersecting; }, { threshold: 0 }).observe(hero);

  /* ---------- tia sáng bay ra từ đuôi robot (canvas) ---------- */
  function sparks() {
    var cv = $('.aih__sparks', hero), tail = $('.aih__trail', hero);
    if (!cv || !tail || reduce) return;
    var ctx = cv.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1), W = 0, H = 0, P = [];
    function size() { var r = cv.getBoundingClientRect(); W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    size(); window.addEventListener('resize', size);
    function frame() {
      requestAnimationFrame(frame);
      if (!inView || document.hidden) return;
      var cr = cv.getBoundingClientRect(), tr = tail.getBoundingClientRect();
      /* điểm gốc (sát thân robot) → điểm cuối vệt, theo bbox ảnh đuôi */
      /* vệt xoay xuống trái: gốc = góc trên-phải bbox, cuối = góc dưới-trái */
      var ox = tr.right - cr.left - tr.width * 0.04, oy = tr.top - cr.top + tr.height * 0.12;
      var ex = tr.left - cr.left + tr.width * 0.25, ey = tr.bottom - cr.top - tr.height * 0.25;
      var dx = ex - ox, dy = ey - oy, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len;
      for (var k = 0; k < 2; k++) {
        var t = Math.pow(Math.random(), 1.4) * 0.8, j = (Math.random() - 0.5) * 10;
        P.push({ x: ox + dx * t - uy * j, y: oy + dy * t + ux * j, vx: ux * (0.6 + Math.random() * 1.6), vy: uy * (0.6 + Math.random() * 1.6) + 0.15, life: 0, max: 40 + Math.random() * 50, r: 0.6 + Math.random() * 1.8 });
      }
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      for (var i = P.length - 1; i >= 0; i--) {
        var p = P[i]; p.life++; p.x += p.vx; p.y += p.vy; p.vx *= 0.985; p.vy *= 0.985;
        var a = 1 - p.life / p.max;
        if (a <= 0) { P.splice(i, 1); continue; }
        ctx.fillStyle = 'rgba(255,' + (150 + (a * 90 | 0)) + ',' + (160 + (a * 80 | 0)) + ',' + (a * 0.9).toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (0.5 + a * 0.6), 0, 6.283); ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';
    }
    requestAnimationFrame(frame);
  }

  /* =========================================================
     3 TRỤ CỘT: hiện cùng lúc (không ghim / không chạy theo cuộn).
     Mỗi thẻ 1 đám hạt three.js: nguyên tử AI (Technology-driven) · sách mở (Interdisciplinary)
     · địa cầu + 3 sao (Global alignment). Hạt tụ lại khi khối vào màn hình, lần lượt từng thẻ.
     ========================================================= */
  var pilBox = $('[data-pil]');
  if (pilBox) (function () {
    var cards = $$('.pil', pilBox);
    var hasGL = (function () { try { var c = document.createElement('canvas'); return !!(c.getContext('webgl') || c.getContext('experimental-webgl')); } catch (e) { return false; } })();
    if (!hasGL) { pilBox.classList.add('no-gl'); return; }

    /* three.js (~150 KB) chỉ tải khi khối sắp vào màn hình → không nằm trong lần tải đầu */
    var THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.149.0/build/three.min.js';
    function loadThree() {
      if (window.THREE) { init(); return; }
      var s = document.createElement('script');
      s.src = THREE_URL; s.async = true;
      s.onload = function () { try { init(); } catch (e) { pilBox.classList.add('no-gl'); } };
      s.onerror = function () { pilBox.classList.add('no-gl'); };
      document.head.appendChild(s);
    }
    if ('IntersectionObserver' in window) {
      var lio = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { lio.disconnect(); loadThree(); } }, { rootMargin: '300px 0px' });
      lio.observe(pilBox);
    } else loadThree();

    function init() {
      var small = window.matchMedia('(max-width: 767px)').matches;
      var N = small ? 1500 : 3400, TAU = Math.PI * 2;
      var seed = 21; function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
      function sph() { var u = rnd() * 2 - 1, t = rnd() * TAU, r = Math.sqrt(1 - u * u); return [r * Math.cos(t), u, r * Math.sin(t)]; }
      function rotX(p, a) { var c = Math.cos(a), s = Math.sin(a); return [p[0], p[1] * c - p[2] * s, p[1] * s + p[2] * c]; }
      function rotZ(p, a) { var c = Math.cos(a), s = Math.sin(a); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2]]; }
      function jit(p, j) { return [p[0] + (rnd() - 0.5) * j, p[1] + (rnd() - 0.5) * j, p[2] + (rnd() - 0.5) * j]; }
      function star(cx, cy, R) { /* điểm trên viền ngôi sao 5 cánh */
        var k = Math.floor(rnd() * 10), t = rnd(), a0 = -Math.PI / 2 + k * Math.PI / 5, a1 = a0 + Math.PI / 5;
        var r0 = k % 2 ? R * 0.42 : R, r1 = k % 2 ? R : R * 0.42;
        return [cx + (r0 * Math.cos(a0)) * (1 - t) + (r1 * Math.cos(a1)) * t, cy - ((r0 * Math.sin(a0)) * (1 - t) + (r1 * Math.sin(a1)) * t), (rnd() - 0.5) * 0.05];
      }
      var SHAPES = {
        atom: function () {
          if (rnd() < 0.2) { var s = sph(), r = 0.34 * Math.cbrt(rnd()); return [s[0] * r, s[1] * r, s[2] * r]; }
          var k = Math.floor(rnd() * 3), t = rnd() * TAU, p = [1.8 * Math.cos(t), 0.62 * Math.sin(t), 0];
          p = rotX(p, 0.35); p = rotZ(p, k * Math.PI / 3 + 0.3); return jit(p, 0.05);
        },
        book: function () {
          var side = rnd() < 0.5 ? -1 : 1, q = rnd(), u, v;
          if (q < 0.55) { u = 0.12 + rnd() * 0.76; v = -0.8 + Math.floor(rnd() * 9) * 0.2; if (u > 0.5 && Math.abs(v + 0.8) < 0.01) u *= 0.7; }  /* dòng chữ */
          else if (q < 0.85) { var e = rnd() * 4; if (e < 1) { u = 1; v = rnd() * 2 - 1; } else if (e < 2.5) { u = rnd(); v = -1; } else { u = rnd(); v = 1; } }  /* mép trang */
          else { u = rnd(); v = rnd() * 2 - 1; }
          var x = side * (0.06 + u * 1.3), z = 0.62 * Math.sin(u * Math.PI * 0.85) - 0.3, y = v * 1.08 - 0.12 * Math.sin(u * Math.PI);
          if (q > 0.97) { x = (rnd() - 0.5) * 0.08; y = rnd() * 2.16 - 1.08; z = -0.32; }  /* gáy sách */
          return rotX(jit([x, y, z], 0.02), -0.42);
        },
        globe: function () {
          var q = rnd(), cy = 0.32, R = 1.22, p;
          if (q < 0.12) return star((Math.floor(rnd() * 3) - 1) * 0.62, -1.55 + (Math.floor(rnd() * 3) === 1 ? 0.06 : 0), 0.22);
          if (q < 0.5) { var lon = Math.floor(rnd() * 8) * Math.PI / 8, t = rnd() * TAU; p = [Math.cos(t) * Math.cos(lon), Math.sin(t), Math.cos(t) * Math.sin(lon)]; }
          else if (q < 0.82) { var lat = (Math.floor(rnd() * 5) - 2) * 0.5, a = rnd() * TAU, rr = Math.cos(lat); p = [rr * Math.cos(a), Math.sin(lat), rr * Math.sin(a)]; }
          else p = sph();
          return jit([p[0] * R, p[1] * R + cy, p[2] * R], 0.02);
        }
      };
      /* sách & địa cầu cần nhìn gần chính diện → lắc ít hơn */
      var SWAY = { atom: 0.6, book: 0.28, globe: 0.32 };
      var PAL = ['#F32735', '#9A0808', '#FF8E99'];

      var VS = [
        'attribute vec3 from; attribute float rnd;',
        'uniform float uIn; uniform float uTime; uniform float uPR; uniform float uSize;',
        'varying float vA; varying float vR;',
        'void main(){',
        '  float t=smoothstep(0.0,1.0,clamp((uIn-rnd*0.35)/0.65,0.0,1.0));',
        '  vec3 p=mix(from,position,t);',
        '  p+=0.024*vec3(sin(uTime*1.3+rnd*40.0),cos(uTime*1.1+rnd*30.0),sin(uTime*0.9+rnd*20.0));',
        '  vec4 mv=modelViewMatrix*vec4(p,1.0);',
        '  gl_Position=projectionMatrix*mv;',
        '  gl_PointSize=uSize*uPR*(0.55+rnd*0.9)*(8.3/-mv.z);',
        '  vA=smoothstep(10.2,6.3,-mv.z)*t; vR=rnd;',
        '}'].join('\n');
      var FS = [
        'uniform vec3 cA; uniform vec3 cB; uniform vec3 cC; varying float vA; varying float vR;',
        'void main(){ float r=length(gl_PointCoord-0.5); if(r>0.5) discard;',
        '  float a=smoothstep(0.5,0.12,r);',
        '  vec3 col=vR<0.55?cA:(vR<0.82?cB:cC);',
        '  gl_FragColor=vec4(col,a*(0.15+0.85*vA)); }'].join('\n');

      var units = [], PR = Math.min(2, window.devicePixelRatio || 1);
      cards.forEach(function (card, ci) {
        var cvs = $('.pil__gl', card), kind = cvs.getAttribute('data-shape'), fn = SHAPES[kind];
        var pos = new Float32Array(N * 3), from = new Float32Array(N * 3), rr = new Float32Array(N);
        for (var i = 0; i < N; i++) {
          var p = fn(), s = sph(), d = 2.6 + rnd() * 1.6;   /* điểm xuất phát: tản ra ngoài khung */
          pos[i * 3] = p[0]; pos[i * 3 + 1] = p[1]; pos[i * 3 + 2] = p[2];
          from[i * 3] = s[0] * d; from[i * 3 + 1] = s[1] * d; from[i * 3 + 2] = s[2] * d; rr[i] = rnd();
        }
        var geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        geo.setAttribute('from', new THREE.BufferAttribute(from, 3));
        geo.setAttribute('rnd', new THREE.BufferAttribute(rr, 1));
        var pal = PAL;
        var uni = { uIn: { value: reduce ? 1 : 0 }, uTime: { value: 0 }, uPR: { value: PR }, uSize: { value: small ? 2.3 : 2.5 },
          cA: { value: new THREE.Color(pal[0]) }, cB: { value: new THREE.Color(pal[1]) }, cC: { value: new THREE.Color(pal[2]) } };
        var mat = new THREE.ShaderMaterial({ uniforms: uni, vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: false });
        var scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(34, 1, 0.1, 50), group = new THREE.Group();
        cam.position.set(0, 0, 8.3); group.add(new THREE.Points(geo, mat)); scene.add(group);
        var ren = new THREE.WebGLRenderer({ canvas: cvs, alpha: true, antialias: true });
        ren.setPixelRatio(PR);
        var u = { card: card, cvs: cvs, kind: kind, uni: uni, ren: ren, scene: scene, cam: cam, group: group, vis: false, t0: 0, delay: ci * 0.18,
          mx: 0, my: 0, rx: 0, ry: 0, hov: 0, hovT: 0 };
        u.size = function () { var w = cvs.clientWidth, h = cvs.clientHeight; if (!w) return; ren.setSize(w, h, false); uni.uSize.value = Math.max(1.6, Math.min(2.5, w / 112));   /* khung nhỏ → hạt nhỏ, không đặc thành khối */ cam.aspect = w / h; cam.updateProjectionMatrix(); };
        u.size();
        if ('ResizeObserver' in window) new ResizeObserver(u.size).observe(cvs); else window.addEventListener('resize', u.size);
        if (finePointer) {
          card.addEventListener('pointermove', function (e) { var r = cvs.getBoundingClientRect(); u.mx = (e.clientX - r.left) / r.width - 0.5; u.my = (e.clientY - r.top) / r.height - 0.5; });
          card.addEventListener('pointerenter', function () { u.hovT = 1; });
          card.addEventListener('pointerleave', function () { u.hovT = 0; u.mx = 0; u.my = 0; });
        }
        units.push(u);
      });

      function draw(u, now) {
        var t = now / 1000;
        if (!reduce) {
          if (u.t0) u.uni.uIn.value = Math.min(1, Math.max(0, (now - u.t0) / 1000 - u.delay) / 1.8);
          u.hov += (u.hovT - u.hov) * 0.08;
        }
        u.uni.uTime.value = t;
        u.rx += (u.my * 0.5 - u.rx) * 0.06; u.ry += (u.mx * 0.8 - u.ry) * 0.06;
        u.group.rotation.y = Math.sin(t * 0.3 + u.delay * 6) * SWAY[u.kind] + u.ry;
        u.group.rotation.x = u.rx + 0.08;
        u.group.scale.setScalar(1 + u.hov * 0.05);
        u.ren.render(u.scene, u.cam);
      }
      /* bắt đầu tụ hạt khi khối vào màn hình (1 lần) */
      var started = false;
      function start() { if (started) return; started = true; var n = performance.now(); units.forEach(function (u) { u.t0 = n; }); }
      if ('IntersectionObserver' in window) {
        var sio = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { sio.disconnect(); start(); } }, { threshold: 0.25 });
        sio.observe(pilBox);
        var vio = new IntersectionObserver(function (en) { en.forEach(function (e) { units.forEach(function (u) { if (u.cvs === e.target) u.vis = e.isIntersecting; }); }); }, { rootMargin: '100px' });
        units.forEach(function (u) { vio.observe(u.cvs); });
      } else { start(); units.forEach(function (u) { u.vis = true; }); }
      var now0 = performance.now();
      units.forEach(function (u) { draw(u, now0); });
      if (reduce) { window.addEventListener('resize', function () { setTimeout(function () { units.forEach(function (u) { u.size(); draw(u, performance.now()); }); }, 120); }); return; }
      (function loop() {
        requestAnimationFrame(loop);
        if (document.hidden) return;
        var n = performance.now();
        units.forEach(function (u) { if (u.vis) draw(u, n); });
      })();
    }
  })();


  /* =========================================================
     ỨNG DỤNG: tab ↔ bảng điều khiển, tự chuyển theo thanh tiến trình
     ========================================================= */
  var apps = $('[data-apps]');
  if (apps) {
    var tabs = $$('.apps__tab', apps), panels = $$('.apps__panel', apps), path = $('[data-apps-path]', apps), ai = 0;
    var cardMode = window.matchMedia('(max-width: 767px)');
    var cardIO = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-on'); cardIO.unobserve(e.target); } });
    }, { threshold: 0.5 }) : null;
    var dots = null;
    function cards() {   /* ≤767: 4 card trong slider vuốt ngang; biểu đồ trong card chạy khi card lộ ra; chấm báo vị trí */
      panels.forEach(function (p) { p.hidden = false; p.classList.remove('is-on'); if (cardIO) cardIO.observe(p); else p.classList.add('is-on'); });
      if (dots) return;
      var sc = $('.apps__screen', apps);
      dots = document.createElement('div'); dots.className = 'apps__dots'; dots.setAttribute('aria-hidden', 'true');
      panels.forEach(function (p, k) {
        var b = document.createElement('button'); b.type = 'button'; b.tabIndex = -1;
        b.addEventListener('click', function () { sc.scrollTo({ left: p.offsetLeft - panels[0].offsetLeft, behavior: reduce ? 'auto' : 'smooth' }); });
        dots.appendChild(b);
      });
      sc.after(dots);
      var q = false;
      function mark() { q = false; var step = panels[1].offsetLeft - panels[0].offsetLeft || 1, k = Math.round(sc.scrollLeft / step); [].forEach.call(dots.children, function (b, i) { b.classList.toggle('is-on', i === k); }); }
      sc.addEventListener('scroll', function () { if (!q) { q = true; requestAnimationFrame(mark); } }, { passive: true });
      mark();
    }
    function setApp(i, focus) {
      ai = (i + tabs.length) % tabs.length;
      if (cardMode.matches) return;
      tabs.forEach(function (t, k) { var on = k === ai; t.classList.toggle('is-on', on); t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; });
      panels.forEach(function (p, k) { var on = k === ai; p.hidden = !on; p.classList.remove('is-on'); if (on) { void p.offsetWidth; p.classList.add('is-on'); } });
      if (path) path.textContent = panels[ai].dataset.path;
      if (focus) tabs[ai].focus();
      if (window.innerWidth < 1024) { var t = tabs[ai], box = t.parentNode; box.scrollTo({ left: t.offsetLeft - box.offsetLeft - 16, behavior: reduce ? 'auto' : 'smooth' }); }
    }
    tabs.forEach(function (t, k) {
      t.addEventListener('click', function () { setApp(k); });
      t.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); setApp(ai + 1, true); }
        if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); setApp(ai - 1, true); }
      });
      $('.apps__prog', t).addEventListener('animationend', function () { if (t.classList.contains('is-on')) setApp(ai + 1); });
    });
    apps.addEventListener('pointerenter', function () { apps.classList.add('is-paused'); });
    apps.addEventListener('pointerleave', function () { apps.classList.remove('is-paused'); });
    apps.addEventListener('focusin', function () { apps.classList.add('is-paused'); });
    apps.addEventListener('focusout', function () { apps.classList.remove('is-paused'); });
    if (reduce) apps.style.setProperty('--apps-dur', '1e6s');
    /* chỉ bắt đầu đếm khi khối vào màn hình */
    apps.classList.add('is-paused');
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { if (!apps.matches(':hover')) apps.classList.toggle('is-paused', !en[0].isIntersecting); }, { threshold: 0.4 }).observe(apps);
    /* khung bên phải giữ cố định chiều cao = panel cao nhất (đổi tab không làm khung co giãn) */
    var scr = $('.apps__screen', apps), chrome = $('.apps__chrome', apps);
    function fixH() {
      scr.style.height = ''; scr.style.minHeight = '0px';
      if (cardMode.matches) { scr.style.minHeight = ''; return; }
      var keep = panels.map(function (p) { return p.hidden; }), max = 0;
      panels.forEach(function (p) { p.hidden = true; });
      panels.forEach(function (p) { p.hidden = false; max = Math.max(max, p.offsetHeight); p.hidden = true; });
      panels.forEach(function (p, k) { p.hidden = keep[k]; });
      scr.style.minHeight = '';
      scr.style.height = Math.max(scr.offsetHeight, chrome.offsetHeight + max) + 'px';
    }
    if (cardMode.matches) cards();
    if (cardMode.addEventListener) cardMode.addEventListener('change', function () { if (cardMode.matches) { cards(); fixH(); } else { if (cardIO) panels.forEach(function (p) { cardIO.unobserve(p); }); fixH(); setApp(ai); } });
    fixH();
    window.addEventListener('resize', fixH);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fixH);
    setApp(0);
  }

  /* =========================================================
     MẠNG NƠ-RON nền section tối (canvas, chỉ chạy khi thấy)
     ========================================================= */
  var net = $('[data-net]');
  if (net && !reduce) {
    var nx = net.getContext('2d'), nd = Math.min(2, window.devicePixelRatio || 1), NW = 0, NH = 0, nodes = [], vis = false, mouse = { x: -999, y: -999 };
    function nsize() {
      var r = net.getBoundingClientRect(); NW = r.width; NH = r.height; net.width = NW * nd; net.height = NH * nd; nx.setTransform(nd, 0, 0, nd, 0, 0);
      var n = Math.round(Math.min(90, NW * NH / 16000)); nodes = [];
      for (var i = 0; i < n; i++) nodes.push({ x: Math.random() * NW, y: Math.random() * NH, vx: (Math.random() - 0.5) * 0.25, vy: (Math.random() - 0.5) * 0.25 });
    }
    nsize(); window.addEventListener('resize', nsize);
    net.parentNode.parentNode.addEventListener('pointermove', function (e) { var r = net.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
    net.parentNode.parentNode.addEventListener('pointerleave', function () { mouse.x = mouse.y = -999; });
    new IntersectionObserver(function (en) { vis = en[0].isIntersecting; }).observe(net);
    (function draw() {
      requestAnimationFrame(draw);
      if (!vis || document.hidden) return;
      nx.clearRect(0, 0, NW, NH);
      var L = 130;
      for (var i = 0; i < nodes.length; i++) {
        var a = nodes[i]; a.x += a.vx; a.y += a.vy;
        if (a.x < 0 || a.x > NW) a.vx *= -1; if (a.y < 0 || a.y > NH) a.vy *= -1;
        var md = Math.hypot(a.x - mouse.x, a.y - mouse.y);
        for (var j = i + 1; j < nodes.length; j++) {
          var b = nodes[j], d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < L) { nx.strokeStyle = 'rgba(243,39,53,' + ((1 - d / L) * (md < 180 ? 0.55 : 0.22)).toFixed(3) + ')'; nx.lineWidth = 1; nx.beginPath(); nx.moveTo(a.x, a.y); nx.lineTo(b.x, b.y); nx.stroke(); }
        }
        nx.fillStyle = md < 180 ? 'rgba(255,170,178,.95)' : 'rgba(255,120,130,.55)';
        nx.beginPath(); nx.arc(a.x, a.y, md < 180 ? 2.2 : 1.4, 0, 6.283); nx.fill();
      }
    })();
  }

  /* =========================================================
     CẤU TRÚC CHƯƠNG TRÌNH: donut tín chỉ ↔ danh sách
     ========================================================= */
  var cs = $('[data-cs]');
  if (cs) {
    var segG = $('[data-cs-segs]', cs), csItems = $$('.cs__item', cs), csCenter = $('.cs__center', cs);
    var csNum = $('[data-cs-num]', cs), csLbl = $('[data-cs-lbl]', cs);
    var total = csItems.reduce(function (t, b) { return t + (+b.dataset.tc); }, 0);
    var R = 190, C0 = 220, GAP = 1.4, acc = -112, NS = 'http://www.w3.org/2000/svg', segs = [];
    function pt(a) { var r = a * Math.PI / 180; return (C0 + R * Math.cos(r)).toFixed(2) + ',' + (C0 + R * Math.sin(r)).toFixed(2); }
    csItems.forEach(function (b, i) {
      var sw = (+b.dataset.tc) / total * 360, a0 = acc + GAP / 2, a1 = acc + sw - GAP / 2; acc += sw;
      var el = document.createElementNS(NS, 'path');
      el.setAttribute('d', 'M' + pt(a0) + ' A' + R + ',' + R + ' 0 ' + (a1 - a0 > 180 ? 1 : 0) + ' 1 ' + pt(a1));
      el.setAttribute('pathLength', '1');
      el.setAttribute('class', 'cs__seg');
      el.style.setProperty('--c', b.style.getPropertyValue('--c'));
      el.style.setProperty('--i', i);
      segG.appendChild(el); segs.push(el);
    });
    var csCur = null, csHeld = false, csVis = false, csT = 0, csSeq = -1;
    function setCS(i) {
      if (i === csCur) return; csCur = i;
      cs.classList.toggle('has-on', i >= 0);
      segs.forEach(function (el, j) { el.classList.toggle('is-on', j === i); });
      csItems.forEach(function (b, j) { b.classList.toggle('is-on', j === i); b.setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
      if (i >= 0) {
        var b = csItems[i], hp = +b.dataset.hp;
        csNum.textContent = b.dataset.tc;
        csLbl.innerHTML = b.querySelector('.cs__name').firstChild.textContent.trim() + (hp ? '<small>' + hp + ' học phần</small>' : '');
      } else { csNum.textContent = cs.dataset.total || total; csLbl.textContent = 'Sinh viên'; }   /* tổng hiển thị lấy từ data-total (nội dung chốt), cung donut vẫn chia theo tín chỉ từng khối */
      csCenter.classList.remove('is-swap'); void csCenter.offsetWidth; csCenter.classList.add('is-swap');
    }
    function csCycle() {
      clearTimeout(csT); if (reduce) return;
      csT = setTimeout(function () {
        if (!csHeld && csVis && !document.hidden) { csSeq = csSeq >= csItems.length - 1 ? -1 : csSeq + 1; setCS(csSeq); }
        csCycle();
      }, csSeq === -1 ? 2200 : 2600);
    }
    function bind(el, i) {
      el.addEventListener('pointerenter', function () { csHeld = true; csSeq = i; setCS(i); });
      el.addEventListener('pointerleave', function () { csHeld = false; csCycle(); });
      el.addEventListener('click', function () { csSeq = i; setCS(i); csCycle(); });
    }
    csItems.forEach(function (b, i) { bind(b, i); b.addEventListener('focus', function () { csSeq = i; setCS(i); }); });
    segs.forEach(bind);
    setCS(-1);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { csVis = en[0].isIntersecting; }, { threshold: 0.3 }).observe(cs);
    else csVis = true;
    csCycle();
  }

  /* =========================================================
     LỘ TRÌNH 3.5 NĂM: rê / chạm / focus vào một năm để làm nổi năm đó (không chạy theo cuộn);
     icon AI LAB + dự án doanh nghiệp vẽ bằng hạt đỏ lấy mẫu từ glyph Phosphor
     ========================================================= */
  var road = $('[data-ltr]');
  if (road) {
    var rStages = $$('.stage', road), rHeld = -1, rHover = false;
    $$('.stage__chips', road).forEach(function (ul) { $$('li', ul).forEach(function (li, k) { li.style.setProperty('--k', k); }); });
    var rPaint = function () { rStages.forEach(function (s, i) { s.classList.toggle('is-on', i === rHeld); }); };
    rStages.forEach(function (s, i) {
      var card = $('.stage__card', s);
      s.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { rHover = true; rHeld = i; rPaint(); } });
      s.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') { rHover = false; rHeld = -1; rPaint(); } });
      s.addEventListener('click', function () { rHeld = rHeld === i && !rHover ? -1 : i; rPaint(); });
      s.addEventListener('focus', function () { rHeld = i; rPaint(); });
      s.addEventListener('blur', function () { if (!rHover) { rHeld = -1; rPaint(); } });
      if (finePointer) card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - r.left) + 'px'); card.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });

    $$('.lane__ic', road).forEach(function (box) {
      var cv = $('canvas', box), ic = $('i', box), lane = box.parentNode;
      if (!cv || !cv.getContext) return;
      var ctx = cv.getContext('2d'), pts = [], amb = [], S = 0, t0 = 0, vis = false, raf = 0, boost = 0, want = 0, first = true;
      var fam = getComputedStyle(ic).fontFamily;
      function sample() {
        var glyph = (getComputedStyle(ic, '::before').content || '').replace(/["']/g, '');
        S = cv.clientWidth; if (!glyph || glyph === 'none' || !S) return false;
        var dpr = Math.min(window.devicePixelRatio || 1, 2), pad = 8, fs = (S - pad * 2) * 0.92, step = S > 70 ? 3 : 2.6;
        cv.width = Math.round(S * dpr); cv.height = Math.round(S * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        var off = document.createElement('canvas'); off.width = off.height = S;
        var o = off.getContext('2d'); o.font = fs + 'px ' + fam; o.textAlign = 'center'; o.textBaseline = 'middle';
        o.fillStyle = '#000'; o.fillText(glyph, S / 2, S / 2 + fs * 0.02);
        var d = o.getImageData(0, 0, S, S).data, old = pts; pts = [];
        for (var y = step / 2; y < S; y += step) for (var x = step / 2; x < S; x += step) {
          if (d[((y | 0) * S + (x | 0)) * 4 + 3] > 120) {
            var a = Math.random() * Math.PI * 2, rr = S * (0.35 + Math.random() * 0.4);
            pts.push({ hx: x, hy: y, sx: S / 2 + Math.cos(a) * rr, sy: S / 2 + Math.sin(a) * rr, r: 0.6 + Math.random() * 0.5,
              ph: Math.random() * 6.28, dl: Math.random() * 0.45, hot: Math.random() < 0.16 });
          }
        }
        amb = [];
        for (var k = 0; k < 7; k++) amb.push({ a: Math.random() * 6.28, rr: S * (0.4 + Math.random() * 0.08), sp: (Math.random() < 0.5 ? -1 : 1) * (0.25 + Math.random() * 0.35), r: 0.6 + Math.random() * 0.5 });
        if (old.length) t0 = -1e9; // vẽ lại sau resize: không tụ lại từ đầu
        box.classList.add('is-pt');
        return true;
      }
      function draw(now) {
        var t = (now - t0) / 1000, time = now / 1000, c = S / 2;
        boost += (want - boost) * 0.08;
        ctx.clearRect(0, 0, S, S);
        for (var i = 0; i < pts.length; i++) {
          var p = pts[i], k = reduce ? 1 : Math.min(1, Math.max(0, (t - p.dl) / 1.1)); k = 1 - Math.pow(1 - k, 3);
          var jx = Math.sin(time * 1.7 + p.ph) * 0.45, jy = Math.cos(time * 1.3 + p.ph) * 0.45;
          var dx = p.hx - c, dy = p.hy - c, push = 1 + boost * 0.22;
          var x = p.sx + (c + dx * push + jx - p.sx) * k, y = p.sy + (c + dy * push + jy - p.sy) * k;
          ctx.globalAlpha = (0.35 + 0.65 * k) * (p.hot ? 0.75 + 0.25 * Math.sin(time * 3 + p.ph) : 1);
          ctx.fillStyle = p.hot ? '#FF9AA6' : '#F32735';
          ctx.fillRect(x - p.r, y - p.r, p.r * 2, p.r * 2);
        }
        ctx.fillStyle = '#FF4D5E';
        for (var j = 0; j < amb.length; j++) {
          var m = amb[j], an = m.a + time * m.sp * (1 + boost);
          ctx.globalAlpha = 0.55 * Math.min(1, Math.max(0, t - 0.6));
          ctx.beginPath(); ctx.arc(c + Math.cos(an) * m.rr, c + Math.sin(an) * m.rr, m.r, 0, 6.29); ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      function loop(now) { raf = 0; draw(now); if (vis && !document.hidden) raf = requestAnimationFrame(loop); }
      function start() { if (!raf && !reduce) raf = requestAnimationFrame(loop); }
      var ready = document.fonts && document.fonts.load ? document.fonts.load('40px ' + fam) : Promise.resolve();
      ready.then(function () {
        if (!sample()) return;
        t0 = performance.now();
        if (reduce) { draw(t0 + 5000); return; }
        if ('IntersectionObserver' in window) new IntersectionObserver(function (en) {
          vis = en[0].isIntersecting;
          if (vis && first) { first = false; t0 = performance.now(); } // tụ hạt khi lần đầu thấy
          if (vis) start();
        }, { rootMargin: '0px 0px -10% 0px' }).observe(box);
        else { vis = true; start(); }
        document.addEventListener('visibilitychange', function () { if (vis) start(); });
        lane.addEventListener('pointerenter', function () { want = 1; });
        lane.addEventListener('pointerleave', function () { want = 0; });
        var rs = 0;
        window.addEventListener('resize', function () { clearTimeout(rs); rs = setTimeout(function () { if (cv.clientWidth !== S && sample()) draw(performance.now()); }, 150); });
      });
    });
  }

  /* =========================================================
     VIDEO CHIA SẺ: thumbnail YouTube + phát ngay trong card
     ========================================================= */
  var vids = $$('[data-yt]');
  if (vids.length) {
    vids.forEach(function (a) {
      var img = $('img', a), id = a.dataset.yt;
      if (!img) return;
      /* maxresdefault không phải video nào cũng có (YouTube trả ảnh xám 120×90) → lùi về hqdefault */
      function check() { if (img.dataset.fb) return; if (!img.naturalWidth || img.naturalWidth <= 120) { img.dataset.fb = '1'; img.removeAttribute('srcset'); img.src = 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg'; } }
      img.addEventListener('load', check); img.addEventListener('error', check);
      if (img.complete) check();
    });
    /* bấm thumbnail → phát video ngay trong khung (không popup); chỉ 1 video chạy, rời khung là dừng */
    var playing = null;
    function stopVid() {
      if (!playing) return;
      var f = $('iframe', playing); if (f) f.remove();
      playing.classList.remove('is-playing'); playing = null;
    }
    var vio = 'IntersectionObserver' in window ? new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.target === playing && e.intersectionRatio < 0.5) stopVid(); });
    }, { threshold: [0, 0.5] }) : null;
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('[data-yt]');
      if (!a || a.classList.contains('is-playing')) return;
      e.preventDefault();
      stopVid();
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + a.dataset.yt + '?autoplay=1&rel=0&playsinline=1&modestbranding=1';
      f.title = a.getAttribute('aria-label') || 'Video';
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.allowFullscreen = true;
      a.appendChild(f); a.classList.add('is-playing'); playing = a;
      if (vio) { vio.disconnect(); vio.observe(a); }
    });
  }

  /* =========================================================
     FOOTER: thanh data lên xuống (cùng nhịp hero)
     ========================================================= */
  var fb = $('[data-fbars]');
  if (fb) {
    var fseed = 11; var frnd = function () { fseed = (fseed * 9301 + 49297) % 233280; return fseed / 233280; };
    var FN = 30, ff = document.createDocumentFragment();
    for (var fi = 0; fi < FN; fi++) {
      var bi = document.createElement('i'), env = Math.sin((fi / (FN - 1)) * Math.PI);
      bi.style.setProperty('--h', Math.min(100, 20 + env * 55 + frnd() * 25).toFixed(1) + '%');
      bi.style.setProperty('--s0', (0.45 + frnd() * 0.35).toFixed(2));
      bi.style.setProperty('--t', (2.6 + frnd() * 3.2).toFixed(2) + 's');
      bi.style.setProperty('--d', (-frnd() * 5).toFixed(2) + 's');
      ff.appendChild(bi);
    }
    fb.appendChild(ff);
  }

  /* =========================================================
     POPUP FORM
     ========================================================= */
  var modal = $('#consult-modal');
  if (modal && modal.showModal) {
    $$('[data-modal-open]').forEach(function (b) { b.addEventListener('click', function () { modal.showModal(); setTimeout(function () { var f = $('input', modal); if (f) f.focus(); }, 60); }); });
    $$('[data-modal-close]', modal).forEach(function (b) { b.addEventListener('click', function () { modal.close(); }); });
    modal.addEventListener('click', function (e) { if (e.target === modal) modal.close(); });
  } else {
    $$('[data-modal-open]').forEach(function (b) { b.addEventListener('click', function () { location.hash = '#dang-ky'; }); });
  }
})();
