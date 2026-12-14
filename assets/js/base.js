
/* UEH.ISB LP — header, menu, tabs, video, reveal, count-up, form */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var header = document.getElementById('header');
  var menuBtn = header.querySelector('.menu-btn');
  var mcta = document.getElementById('mobile-cta');
  var hero = document.querySelector('.aih, .hero');
  var reg = document.getElementById('dang-ky');

  /* chạy fn khi el sắp vào màn hình (cách ~800px) — các carousel nhân bản nhiều thẻ chỉ dựng khi cần:
     DOM lúc tải trang nhỏ hơn, không có tác vụ dài lúc mở trang (Lighthouse: DOM size / TBT) */
  function whenNear(el, fn) {
    if (!('IntersectionObserver' in window)) { fn(); return; }
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); fn(); } }, { rootMargin: '800px 0px' });
    io.observe(el);
  }

  /* --cw = bề ngang màn KHÔNG tính thanh cuộn (100vw thì tính cả thanh cuộn → carousel tràn viền bị lệch) */
  function setCW() { document.documentElement.style.setProperty('--cw', document.documentElement.clientWidth + 'px'); }
  setCW(); window.addEventListener('resize', setCW);

  /* header state + mobile CTA after hero */
  function onScroll() {
    var y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 24);
    /* sticky "Đăng ký tư vấn": hiện sau hero; ẩn khi section form đã vào màn hình (và suốt phần dưới nó) */
    var regTop = reg ? reg.getBoundingClientRect().top : Infinity;
    if (mcta && hero) mcta.classList.toggle('is-shown', y > hero.offsetHeight * 0.6 && regTop > window.innerHeight * 0.9);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* mobile menu */
  var openedT = 0;
  function setMenu(open) {
    /* .is-opened: hiệu ứng mở đã xong → hover dùng transition riêng (không trễ) cho mượt */
    clearTimeout(openedT); header.classList.remove('is-opened');
    if (open) openedT = setTimeout(function () { header.classList.add('is-opened'); }, 1000);
    header.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', open);
    menuBtn.setAttribute('aria-label', open ? 'Đóng menu' : 'Mở menu');
  }
  menuBtn.addEventListener('click', function () { setMenu(!header.classList.contains('is-open')); });
  header.querySelectorAll('.nav a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { setMenu(false); } });

  /* menu ngang (≥1024, không phải burger): bấm mục → cuộn mượt có gia tốc (vào chậm – giữa nhanh – ra chậm), thời lượng theo quãng đường */
  var navAnim = 0;
  function stopNav() { if (navAnim) { cancelAnimationFrame(navAnim); navAnim = 0; document.documentElement.style.scrollBehavior = ''; } }
  ['wheel', 'touchstart', 'keydown'].forEach(function (t) { window.addEventListener(t, stopNav, { passive: true }); });   /* người dùng tự cuộn → dừng */
  header.querySelectorAll('.nav a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (getComputedStyle(menuBtn).display !== 'none' || reduce) return;   /* đang dùng burger menu / giảm chuyển động: giữ như cũ */
      var el = document.querySelector(a.getAttribute('href')); if (!el) return;
      e.preventDefault(); stopNav();
      var pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      var from = window.scrollY, max = document.documentElement.scrollHeight - window.innerHeight;
      var to = Math.max(0, Math.min(max, el.getBoundingClientRect().top + from - pad)), dist = to - from;
      if (Math.abs(dist) < 2) return;
      var D = Math.max(700, Math.min(1400, 450 + Math.abs(dist) * 0.12)), t0 = 0;
      document.documentElement.style.scrollBehavior = 'auto';
      function ease(p) { return p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; }
      function stepNav(t) {
        if (!t0) t0 = t;
        var p = Math.min(1, (t - t0) / D);
        window.scrollTo(0, from + dist * ease(p));
        if (p < 1) navAnim = requestAnimationFrame(stepNav);
        else { navAnim = 0; document.documentElement.style.scrollBehavior = ''; if (history.replaceState) history.replaceState(null, '', a.getAttribute('href')); }
      }
      navAnim = requestAnimationFrame(stepNav);
    });
  });

  /* thanh tiến độ đọc trang (giống isp-landing-2026): scaleX theo tỉ lệ đã cuộn, cập nhật 1 lần mỗi khung hình */
  var prog = document.querySelector('.scroll-progress span');
  if (prog) {
    /* dịch thanh (translateX) thay vì scaleX: không bị kéo giãn/răng cưa khi đảo chiều cuộn;
       giá trị hiển thị đuổi theo đích từng khung hình → mượt cả khi cuộn lên */
    var pCur = 0, pTarget = 0, pRun = false;
    function target() {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      pTarget = max > 0 ? Math.max(0, Math.min(1, window.scrollY / max)) : 0;
    }
    function paint() { prog.style.transform = 'translate3d(' + ((pCur - 1) * 100).toFixed(3) + '%,0,0)'; }
    function step() {
      var d = pTarget - pCur;
      if (Math.abs(d) < 0.0005 || reduce) { pCur = pTarget; paint(); pRun = false; return; }
      pCur += d * 0.25; paint();
      requestAnimationFrame(step);
    }
    function kick() { target(); if (!pRun) { pRun = true; requestAnimationFrame(step); } }
    window.addEventListener('scroll', kick, { passive: true });
    window.addEventListener('resize', kick);
    target(); pCur = pTarget; paint();
  }

  /* active nav link */
  var links = Array.prototype.slice.call(header.querySelectorAll('.nav a'));
  var groups = { 'gioi-thieu': ['gioi-thieu', 'tong-quan'], 'chuong-trinh': ['ung-dung', 'chuong-trinh'], 'chia-se': ['chia-se', 'chan-dung'], 'trai-nghiem': ['trai-nghiem'], 'tuyen-sinh': ['tuyen-sinh', 'dang-ky'] };   /* hero = Giới thiệu; 3,5 năm + chuyên ngành = Chương trình học */
  if ('IntersectionObserver' in window) {
    var navIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var id = en.target.id, key = null;
        Object.keys(groups).forEach(function (k) { if (groups[k].indexOf(id) > -1) key = k; });
        links.forEach(function (a) { a.classList.toggle('is-active', key && a.getAttribute('href') === '#' + key); });
        if (window.__navInd) window.__navInd();
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('main section[id]').forEach(function (s) { navIO.observe(s); });
  }

  /* logo marquee: nhân đôi để chạy liền mạch */
  document.querySelectorAll('.logo-marquee__track').forEach(function (t) {
    Array.prototype.slice.call(t.children).forEach(function (c) { var k = c.cloneNode(true); k.setAttribute('aria-hidden', 'true'); t.appendChild(k); });
  });

  /* hero title: hiện từng dòng khi hero vào khung nhìn (chạy lại khi cuộn quay lên) */
  var heroTitle = document.querySelector('.hero__title');
  var heroVisual = document.querySelector('.hero__visual');
  if (heroTitle) {
    if ('IntersectionObserver' in window && !reduce) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { heroTitle.classList.toggle('is-in', en.isIntersecting); if (heroVisual && en.isIntersecting) heroVisual.classList.add('is-in'); });   /* hình chỉ hiện 1 lần, không tắt/bật lại khi cuộn */
      }, { threshold: 0.35 }).observe(heroTitle);
    } else { heroTitle.classList.add('is-in'); if (heroVisual) heroVisual.classList.add('is-in'); }
  }

  /* carousel chia sẻ (v3, 2026-11-10): cả dải card nằm trong 1 "rail" và trượt bằng DUY NHẤT 1 transform (compositor) —
     không dùng scroll nên không bị snap/giật. Vòng lặp: 2 bộ bản sao mỗi bên; chỉ nhảy ngầm về bộ giữa khi đã dừng hẳn.
     Bấm mũi tên liên tục: đích mới nối tiếp từ vị trí đang chạy (transition tự đổi hướng), không khựng. Vuốt / kéo được. */
  document.querySelectorAll('[data-slider]').forEach(function (sl) { whenNear(sl, function () {
    var track = sl.querySelector('.slider__track');
    var prevB = sl.querySelector('[data-prev]'), nextB = sl.querySelector('[data-next]');
    var dotsBox = sl.querySelector('.slider__dots');
    var originals = [].slice.call(track.children), n = originals.length;
    var rail = document.createElement('div'); rail.className = 'slider__rail';
    function cloneSet() {
      var f = document.createDocumentFragment();
      originals.forEach(function (c) {
        var k = c.cloneNode(true);
        k.setAttribute('aria-hidden', 'true'); k.setAttribute('data-clone', '');
        k.querySelectorAll('a,button').forEach(function (a) { a.setAttribute('tabindex', '-1'); });
        f.appendChild(k);
      });
      return f;
    }
    rail.appendChild(cloneSet()); rail.appendChild(cloneSet());
    originals.forEach(function (c) { rail.appendChild(c); });
    rail.appendChild(cloneSet()); rail.appendChild(cloneSet());
    track.appendChild(rail);
    /* tải + giải mã sẵn mọi ảnh trong dải (kể cả bản sao) → lúc trượt tới không phải decode ảnh giữa chừng (gây khựng) */
    rail.querySelectorAll('img').forEach(function (im) { im.decoding = 'async'; });   /* ảnh ngoài khung để lazy (trước: ép tải + giải mã ~20 ảnh ngay khi mở trang → nặng, chậm LCP) */
    var cards = [].slice.call(rail.children), BASE = 2 * n;   /* chỉ số card đầu của bộ gốc */
    var pos = BASE, step = 0, per = 1, moving = false, settleT = null;
    var DUR = 750, EASE = 'cubic-bezier(.22,.61,.36,1)';
    function measure() {
      var a = cards[0].getBoundingClientRect(), b = cards[1].getBoundingClientRect();
      step = b.left - a.left;
      var cs = getComputedStyle(track), inner = track.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      per = Math.max(1, Math.round((inner + (step - a.width)) / step));
    }
    function markCur() {   /* card đang nằm trong khung → .is-cur */
      cards.forEach(function (c, i) { c.classList.toggle('is-cur', i >= pos && i < pos + per); });
    }
    /* ≤767: cuộn GỐC của trình duyệt (scroll-snap, có quán tính như Study Tour) thay vì kéo dải card bằng JS */
    var smallMq = window.matchMedia('(max-width: 767px)'), nAnim = 0;
    function native() { return smallMq.matches; }
    function cardX(i) { return cards[i].offsetLeft - cards[0].offsetLeft; }
    function scrollToPos(animate) {
      var to = cardX(pos), from = track.scrollLeft;
      if (nAnim) { cancelAnimationFrame(nAnim); nAnim = 0; }
      if (!animate || reduce || Math.abs(to - from) < 1) {
        track.classList.remove('is-anim'); track.classList.add('is-jump'); track.scrollLeft = to; void track.offsetWidth;
        requestAnimationFrame(function () { track.classList.remove('is-jump'); });
        moving = false; sl.classList.remove('is-moving'); return;
      }
      var t0 = 0, D = 600; track.classList.add('is-anim');
      function stepF(t) {
        if (!t0) t0 = t;
        var p = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - p, 3);
        track.scrollLeft = from + (to - from) * e;
        if (p < 1) { nAnim = requestAnimationFrame(stepF); return; }
        nAnim = 0; track.classList.remove('is-anim'); moving = false; sl.classList.remove('is-moving');
        if (!touching) normalize();
      }
      nAnim = requestAnimationFrame(stepF);
    }
    function setX(animate) {
      if (!animate) { rail.classList.add('is-jump'); requestAnimationFrame(function () { requestAnimationFrame(function () { rail.classList.remove('is-jump'); }); }); }
      markCur();
      if (native()) { rail.style.transition = 'none'; rail.style.transform = 'none'; scrollToPos(animate); return; }
      rail.style.transition = animate && !reduce ? 'transform ' + DUR + 'ms ' + EASE : 'none';
      rail.style.transform = 'translate3d(' + (-pos * step) + 'px,0,0)';
    }
    /* cuộn gốc: đang cuộn → cập nhật card hiện tại + chấm; dừng hẳn → về bộ card giữa (bản sao giống hệt, không thấy nhảy) */
    var touching = false, nST = 0;
    track.addEventListener('touchstart', function () { touching = true; if (nAnim) { cancelAnimationFrame(nAnim); nAnim = 0; track.classList.remove('is-anim'); moving = false; sl.classList.remove('is-moving'); } }, { passive: true });
    track.addEventListener('touchend', function () { touching = false; }, { passive: true });
    track.addEventListener('touchcancel', function () { touching = false; }, { passive: true });
    track.addEventListener('scroll', function () {
      if (!native() || nAnim || track.classList.contains('is-jump')) return;
      var x = track.scrollLeft, b = 0;
      for (var i = 0; i < cards.length; i++) if (Math.abs(cardX(i) - x) < Math.abs(cardX(b) - x)) b = i;
      if (b !== pos) { pos = b; markCur(); sync(); }
      clearTimeout(nST); nST = setTimeout(function () { if (!touching && !nAnim) normalize(); }, 'onscrollend' in window ? 400 : 180);
    }, { passive: true });
    track.addEventListener('scrollend', function () { if (native() && !touching && !nAnim) { clearTimeout(nST); normalize(); } });
    function page() { return Math.floor((((pos - BASE) % n) + n) % n / per); }
    function sync() { var c = page(); [].forEach.call(dotsBox.children, function (d, i) { d.setAttribute('aria-selected', i === c); }); }
    function normalize() {   /* về bộ gốc (cùng nội dung) — chỉ khi đứng yên */
      var off = pos - BASE;
      if (off < 0 || off >= n) { pos = BASE + ((off % n) + n) % n; setX(false); void rail.offsetWidth; }
    }
    /* chữ của card mới vào khung hiện lần lượt — Web Animations (chạy trên compositor, không ép tính lại bố cục) */
    var revealDone = Promise.resolve();
    function reveal(dir) {
      if (reduce || !rail.animate || window.matchMedia('(max-width: 767px)').matches) { revealDone = Promise.resolve(); return; }   /* ≤767: chữ hiện sẵn, kéo/vuốt không chạy hiệu ứng */
      var list = [];
      for (var k = 0; k < per; k++) {
        var c = cards[pos + k]; if (!c) continue;
        [].forEach.call(c.querySelectorAll('.testi__head, blockquote, figcaption'), function (el, j) {
          list.push(el.animate([{ opacity: 0, transform: 'translate3d(' + (dir * 16) + 'px,0,0)' }, { opacity: 1, transform: 'none' }],
            { duration: 550, delay: 260 + j * 110 + k * 110, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }).finished);
        });
      }
      revealDone = Promise.all(list).catch(function () {});
    }
    function go(delta) {
      clearTimeout(settleT);
      var target = pos + delta;
      if (target < per || target > cards.length - 2 * per) { normalize(); target = pos + delta; }   /* hết vùng đệm: về bộ giữa trước */
      pos = target; moving = true; sl.classList.add('is-moving');
      setX(true); sync(); reveal(delta > 0 ? 1 : -1);
    }
    rail.addEventListener('transitionend', function (e) {
      if (e.target !== rail || e.propertyName !== 'transform') return;
      moving = false; sl.classList.remove('is-moving');
      var mark = revealDone; mark.then(function () { if (!moving && mark === revealDone) normalize(); });   /* đợi chữ hiện xong mới nhảy ngầm */
    });
    function to(i) { var cur = page(); if (i !== cur) go((i - cur) * per); }
    function build() {
      measure();
      dotsBox.innerHTML = '';
      var pages = Math.max(1, Math.ceil(n / per));
      for (var i = 0; i < pages; i++) {
        var d = document.createElement('button');
        d.type = 'button'; d.className = 'slider__dot'; d.setAttribute('role', 'tab'); d.setAttribute('aria-label', 'Trang ' + (i + 1));
        (function (p) { d.addEventListener('click', function () { to(p); }); })(i);
        dotsBox.appendChild(d);
      }
      pos = BASE + page() * per; setX(false); sync();
      track.style.touchAction = native() ? 'pan-x pan-y' : 'pan-y';
      if (!native()) track.scrollLeft = 0;
    }
    if (prevB) prevB.addEventListener('click', function () { go(-per); });
    if (nextB) nextB.addEventListener('click', function () { go(per); });
    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(per); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(-per); }
    });
    /* chỉ tính lại khi BỀ NGANG đổi (thanh địa chỉ mobile co/giãn lúc cuộn cũng bắn 'resize' → trước đây rail bị đặt lại giữa lúc kéo) */
    var rt, lastW = window.innerWidth;
    window.addEventListener('resize', function () {
      if (window.innerWidth === lastW) return;
      lastW = window.innerWidth; clearTimeout(rt); rt = setTimeout(function () { if (sx === null) build(); }, 120);
    });
    /* khung trượt đổi bề ngang mà innerWidth không đổi (thanh cuộn ẩn/hiện, font tải xong…) → đo lại, tránh lệch card */
    if ('ResizeObserver' in window) { var trW = 0; new ResizeObserver(function () { var w = track.clientWidth; if (!w || Math.abs(w - trW) < 1) return; var first = !trW; trW = w; if (first) return; clearTimeout(rt); rt = setTimeout(function () { if (sx === null) build(); }, 60); }).observe(track); }
    build();

    /* vuốt / kéo: rail đi theo ngón tay TỪ VỊ TRÍ ĐANG HIỂN THỊ (kể cả khi đang trượt dở), thả ra qua 1/6 card thì sang trang */
    var sx = null, sy = 0, dx = 0, drag = false, baseX = 0, refPos = 0;
    function curX() { var t = getComputedStyle(rail).transform; if (!t || t === 'none') return -pos * step; return new DOMMatrixReadOnly(t).m41; }
    function align(i) { return BASE + Math.round((i - BASE) / per) * per; }
    track.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (native() && e.pointerType !== 'mouse') return;   /* mobile: để trình duyệt tự cuộn (mượt, có quán tính) */
      sx = e.clientX; sy = e.clientY; dx = 0; drag = false;
    });
    track.addEventListener('pointermove', function (e) {
      if (sx === null) return;
      var mx = e.clientX - sx, my = e.clientY - sy;
      if (!drag) {
        if (Math.abs(mx) < 8 || Math.abs(mx) < Math.abs(my)) return;
        drag = true; try { track.setPointerCapture(e.pointerId); } catch (err) {}
        /* chốt vị trí thật đang hiển thị, dừng trượt dở; đưa về bộ card giữa (bản sao giống hệt → không thấy nhảy) */
        var x = curX(), k = align(-x / step), off = 0, ref = moving ? pos : k;   /* đang trượt dở → mốc là card ĐANG TRƯỢT TỚI (vuốt liên tiếp: mỗi lần +1 card) */
        while (k + off < n) off += n;
        while (k + off > cards.length - 2 * per) off -= n;
        baseX = x - off * step; pos = k + off; refPos = ref + off;
        if (native()) { baseX = -track.scrollLeft; track.classList.add('is-anim'); } else { rail.style.transition = 'none'; rail.style.transform = 'translate3d(' + baseX + 'px,0,0)'; }
        moving = false; sl.classList.remove('is-moving'); clearTimeout(settleT); markCur();
        sx = e.clientX;   /* bám tay từ đây, không cộng dồn 8px ngưỡng */
      }
      dx = e.clientX - sx;
      if (native()) track.scrollLeft = -(baseX + dx); else rail.style.transform = 'translate3d(' + (baseX + dx) + 'px,0,0)';
    });
    function endDrag() {
      if (sx === null) return; sx = null;
      if (!drag) return; drag = false;
      var dir = dx < -step / 6 ? 1 : dx > step / 6 ? -1 : 0;
      var from = baseX + dx, target = dir ? refPos + dir * per : align(-from / step);
      target = Math.max(per, Math.min(cards.length - 2 * per, target));
      pos = target; setX(true); sync();
      if (Math.abs(-pos * step - from) > 0.5) { moving = true; sl.classList.add('is-moving'); }
      if (dir) reveal(dir);
    }
    track.addEventListener('pointerup', endDrag); track.addEventListener('pointercancel', endDrag);
    track.addEventListener('click', function (e) { if (Math.abs(dx) > 8) { e.preventDefault(); e.stopPropagation(); dx = 0; } }, true);
    track.style.touchAction = native() ? 'pan-x pan-y' : 'pan-y';   /* mobile: cho cuộn ngang gốc */

    /* tự trượt: mỗi 4,5s; chỉ khi trong màn hình; dừng khi hover / focus / tab ẩn; tương tác thì đếm lại */
    if (!reduce && 'IntersectionObserver' in window) {
      var AUTO = 4500, autoT = null, inView = false, hold = false;
      function arm() { clearTimeout(autoT); if (inView && !hold && !document.hidden) autoT = setTimeout(function () { if (sx !== null || touching) { arm(); return; } go(per); arm(); }, AUTO); }   /* đang chạm/kéo thì không tự trượt */
      new IntersectionObserver(function (es) { inView = es[0].isIntersecting; arm(); }, { threshold: 0.4 }).observe(sl);
      sl.addEventListener('mouseenter', function () { hold = true; clearTimeout(autoT); });
      sl.addEventListener('mouseleave', function () { hold = false; arm(); });
      sl.addEventListener('focusin', function () { hold = true; clearTimeout(autoT); });
      sl.addEventListener('focusout', function () { hold = false; arm(); });
      sl.addEventListener('click', arm);
      track.addEventListener('pointerup', arm);
      document.addEventListener('visibilitychange', arm);
    }

    /* cuộn tới carousel: các card đang hiển thị xuất hiện lần lượt */
    if ('IntersectionObserver' in window && !reduce) {
      sl.classList.add('cards-pre');
      var cio = new IntersectionObserver(function (es) {
        if (!es[0].isIntersecting) return;
        cio.disconnect();
        for (var k = 0; k < per; k++) cards[pos + k].style.setProperty('--d', (0.15 + k * 0.18) + 's');
        sl.classList.remove('cards-pre'); sl.classList.add('cards-in');
        setTimeout(function () {
          sl.classList.remove('cards-in');
          cards.forEach(function (c) { c.style.removeProperty('--d'); });
        }, 2600);
      }, { threshold: 0.3 });
      cio.observe(sl);
    }
  }); });

  /* spotlight cursor */
  document.querySelectorAll('.spot').forEach(function (el) {
    el.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect();
      el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      el.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  /* count-up */
  function countUp(el) {
    var end = parseInt(el.dataset.count, 10);
    var node = null;
    for (var i = 0; i < el.childNodes.length; i++) { if (el.childNodes[i].nodeType === 3 && el.childNodes[i].nodeValue.trim()) { node = el.childNodes[i]; break; } }
    if (!node || reduce || end < 2) return;
    /* giữ bề ngang số = bề ngang giá trị cuối trong lúc đếm → khối số không co giãn, chữ bên cạnh không nhảy dòng */
    if (!el.style.minWidth && !el.classList.contains('bignum')) { var wFin = el.getBoundingClientRect().width; if (wFin) { if (getComputedStyle(el).display === 'inline') el.style.display = 'inline-block'; el.style.minWidth = Math.ceil(wFin) + 'px'; } }
    var t0 = null, dur = 1400;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1);
      node.nodeValue = Math.round(end * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
      else el.style.minWidth = '';   /* đếm xong: bỏ khoá bề ngang → số ôm sát dấu + */
    }
    requestAnimationFrame(step);
  }

  /* count-up số thập phân (3,5 năm): 0,0 → 3,5 kiểu vi-VN */
  function countDec(el) {
    var end = parseFloat(el.dataset.countDec);
    if (reduce || !end) return;
    var t0 = null, dur = 1600;
    el.textContent = '0,0';
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1);
      el.textContent = (end * (1 - Math.pow(1 - p, 4))).toFixed(1).replace('.', ',');
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* card xuất hiện lần lượt: các card vào viewport cùng lúc được xếp trễ 0,18s */
  var rises = document.querySelectorAll('.rise');
  if ('IntersectionObserver' in window && !reduce) {
    var rio = new IntersectionObserver(function (entries) {
      var n = 0;
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var d = n++ * 0.18;
        en.target.style.setProperty('--d', d + 's');
        en.target.classList.add('is-in');
        var nums = en.target.querySelectorAll('[data-count]');
        if (nums.length) setTimeout(function () { nums.forEach(countUp); }, d * 1000 + 150);
        rio.unobserve(en.target);
        setTimeout(function () { en.target.style.removeProperty('--d'); }, 2200);
      });
    }, { threshold: 0.25, rootMargin: '0px 0px -8% 0px' });
    rises.forEach(function (el) { rio.observe(el); });
  } else {
    rises.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* reveal + count-up số liệu */
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-in');
        en.target.querySelectorAll('[data-count]').forEach(countUp);
        en.target.querySelectorAll('[data-count-dec]').forEach(countDec);
        if (en.target.dataset.count) countUp(en.target);
        io.unobserve(en.target);
      });
    }, { threshold: 0.15 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* form validation → trang đăng ký thành công */
  ['reg-form', 'modal-form'].forEach(function (fid) {
  var form = document.getElementById(fid);
  if (form) {
    var FIELD = 'input:not([type=radio]),select,textarea';
    function check(f) {
      var el = f.querySelector(FIELD);
      if (!el) return true;
      var ok = el.checkValidity();
      f.classList.toggle('is-invalid', !ok);
      el.setAttribute('aria-invalid', !ok);
      return ok;
    }
    form.querySelectorAll('.field').forEach(function (f) {
      var el = f.querySelector(FIELD);
      if (!el) return;
      el.addEventListener('change', function () { if (el.value) check(f); });
      el.addEventListener('blur', function () { if (el.value) check(f); });
      el.addEventListener('input', function () { if (f.classList.contains('is-invalid')) check(f); });
    });
    var cBox = form.querySelector('[name="consent"]'), cE = form.querySelector('.consent__err');
    if (cBox && cE) cBox.addEventListener('change', function () { if (cBox.checked) cE.hidden = true; });
    form.addEventListener('submit', function (e) {
      var bad = null;
      form.querySelectorAll('.field').forEach(function (f) { if (!check(f) && !bad) bad = f; });
      var consent = form.querySelector('[name="consent"]'), cErr = form.querySelector('.consent__err');
      if (cErr) cErr.hidden = consent.checked;
      if (bad || !consent.checked) {
        e.preventDefault();
        if (bad) bad.querySelector(FIELD).focus(); else consent.focus();
        return;
      }
      /* TODO tích hợp: gửi dữ liệu về CRM/Google Sheet tại đây, sau đó chuyển trang */
      e.preventDefault();
      window.location.href = 'dang-ky-thanh-cong.html';
    });
  }
  });
  /* bản đồ trao đổi quốc tế: chip "Tất cả" + 14 quốc gia ↔ ghim trên bản đồ, tooltip.
     "Tất cả": tooltip tự chạy lần lượt từng nước (dừng khi rê chuột) · bấm 1 nước: giữ nước đó, ngừng tự chạy */
  var xm = document.querySelector('.xmap');
  if (xm) {
    var stage = xm.querySelector('.xmap__stage'), tip = xm.querySelector('.xmap__tip');
    var CONT = { asia: 'Châu Á', europe: 'Châu Âu', america: 'Châu Mỹ' };
    var chips = [].slice.call(xm.querySelectorAll('.xmap__chip')), allChip = xm.querySelector('.xmap__chip--all');
    var order = chips.filter(function (b) { return b.dataset.c !== 'all'; }).map(function (b) { return b.dataset.c; });
    var cur = null, pinned = null, auto = true, hovering = false, idx = -1, xIn = false, cycT = null;
    function hot(c, on) { xm.querySelectorAll('[data-c="' + c + '"]').forEach(function (el) { el.classList.toggle('is-hot', on); }); }
    function mapShown() { return stage && getComputedStyle(stage).display !== 'none'; }
    function place(c) {
      var pin = xm.querySelector('.xmap__pin[data-c="' + c + '"]'); if (!pin) return;
      var pr = pin.querySelector('.xmap__dot').getBoundingClientRect(), sr = stage.getBoundingClientRect();
      tip.innerHTML = pin.dataset.name + '<small>' + CONT[pin.dataset.k] + '</small>';
      tip.style.left = (pr.left + pr.width / 2 - sr.left) + 'px';
      tip.style.top = (pr.top - sr.top) + 'px';
    }
    function setCur(c) {
      if (cur && cur !== c) hot(cur, false);
      cur = c;
      if (!c) { tip.classList.remove('is-shown'); return; }
      place(c); tip.classList.add('is-shown'); hot(c, true);
    }
    function press(c) { chips.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.c === c); }); }
    function tick() {
      if (!auto || hovering || !xIn || reduce || document.hidden || !mapShown()) return;
      idx = (idx + 1) % order.length; setCur(order[idx]);
    }
    function startCycle() { clearInterval(cycT); cycT = setInterval(tick, 2200); }
    function choose(c) {
      if (c === 'all') { pinned = null; auto = true; press('all'); setCur(null); idx = -1; tick(); startCycle(); return; }
      pinned = c; auto = false; idx = order.indexOf(c); press(c); setCur(c);
    }
    chips.forEach(function (b) { b.addEventListener('click', function () { choose(b.dataset.c); }); });
    xm.querySelectorAll('.xmap__pin').forEach(function (el) {
      el.addEventListener('click', function () { choose(el.dataset.c); });
      el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(el.dataset.c); } });
    });
    /* rê chuột lên ghim / chip quốc gia: xem tạm nước đó (tạm dừng tự chạy); rời ra thì về nước đang giữ hoặc chạy tiếp */
    xm.querySelectorAll('.xmap__pin,.xmap__chip:not(.xmap__chip--all)').forEach(function (el) {
      function enter() { hovering = true; if (mapShown()) setCur(el.dataset.c); }
      function leave() { hovering = false; if (pinned) setCur(pinned); }
      el.addEventListener('mouseenter', enter); el.addEventListener('mouseleave', leave);
      el.addEventListener('focus', enter); el.addEventListener('blur', leave);
    });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { xIn = es[0].isIntersecting; if (xIn && auto && !cur) tick(); }, { threshold: 0.3 }).observe(xm);
    else xIn = true;
    startCycle();
    window.addEventListener('resize', function () { if (cur && mapShown()) place(cur); else if (!mapShown()) setCur(null); });
  }
  /* gallery hoạt động: tab nhóm + accordion (hover/focus/bấm để mở; tự chuyển theo thanh tiến trình, dừng khi hover) */
  var ax = document.querySelector('.actx');
  if (ax) {
    var mobile = window.matchMedia('(max-width: 1023px)');
    function deck() { return ax.querySelector('.actx__deck:not([hidden])'); }
    function activate(p) {
      var d = p.parentElement;
      d.querySelectorAll('.actx__panel').forEach(function (o) {
        var on = o === p; o.classList.toggle('is-active', on); o.setAttribute('aria-expanded', on);
      });
    }
    function next() {
      var d = deck(), cur = d.querySelector('.actx__panel.is-active'), nx = cur.nextElementSibling;
      if (!nx || nx.hasAttribute('data-clone')) nx = d.firstElementChild;   /* bỏ qua ảnh nhân bản của dải trôi mobile */
      activate(nx);
    }
    ax.querySelectorAll('.actx__panel').forEach(function (p) {
      /* chuột: rê vào là mở (trễ 70ms tránh nhảy khi lướt qua). Cảm ứng: chạm là mở ngay (pointerup) — không phụ thuộc hover (iPad/màn cảm ứng 1024) */
      p.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'mouse' || mobile.matches) return; clearTimeout(ax._t); ax._t = setTimeout(function () { activate(p); }, 70); });
      p.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') clearTimeout(ax._t); });
      p.addEventListener('pointerup', function (e) { if (e.pointerType !== 'mouse') { clearTimeout(ax._t); activate(p); } });
      p.addEventListener('focus', function () { activate(p); });
      p.addEventListener('click', function () { activate(p); });
      p.querySelector('.actx__bar').addEventListener('animationend', function () { if (p.classList.contains('is-active')) next(); });
    });
    ax.addEventListener('mouseenter', function () { ax.classList.add('is-paused'); });
    ax.addEventListener('mouseleave', function () { ax.classList.remove('is-paused'); });
    ax.addEventListener('focusin', function () { ax.classList.add('is-paused'); });
    ax.addEventListener('focusout', function () { ax.classList.remove('is-paused'); });
    ax.querySelectorAll('.actx__tab').forEach(function (b) {
      b.addEventListener('click', function () {
        ax.dataset.cat = b.dataset.cat;
        ax.querySelectorAll('.actx__tab').forEach(function (o) { o.setAttribute('aria-pressed', o === b); });
        ax.querySelectorAll('.actx__deck').forEach(function (d) {
          var on = d.dataset.cat === b.dataset.cat;
          d.hidden = !on;
          if (on) { activate(d.firstElementChild); d.scrollLeft = 0; }
        });
      });
    });
    /* chỉ tự chạy khi khối đang trong màn hình */
    if ('IntersectionObserver' in window && !reduce) {
      new IntersectionObserver(function (es) {
        ax.classList.toggle('is-auto', es[0].isIntersecting && !mobile.matches);
      }, { threshold: 0.4 }).observe(ax);
    }
  }
  /* ≤1023: hàng thẻ vuốt ngang (Study Tour, gallery hoạt động) → carousel có chấm + tự chạy */
  (function () {
    var small = window.matchMedia('(max-width: 1023px)'), AUTO = 4500;
    /* carousel vòng lặp vô hạn: nhân bản 1 bộ card trước + 1 bộ sau; tới card cuối thì trượt tiếp sang card đầu (cùng chiều),
       đứng yên trên bản sao thì nhảy ngầm về card gốc tương ứng */
    function snap(sc, host, replay) {
      var orig = [].slice.call(sc.children), n = orig.length;
      function mk(c) {
        var k = c.cloneNode(true); k.setAttribute('data-clone', ''); k.setAttribute('aria-hidden', 'true'); k.tabIndex = -1;
        if (replay) k.classList.remove('is-in'); else { k.classList.remove('rise'); k.classList.add('is-in'); }
        return k;
      }
      orig.slice().reverse().forEach(function (c) { sc.insertBefore(mk(c), sc.firstChild); });
      orig.forEach(function (c) { sc.appendChild(mk(c)); });
      var dots = document.createElement('div'); dots.className = 'snap-dots'; dots.setAttribute('role', 'tablist');
      host.after(dots);
      orig.forEach(function (c, i) {
        var d = document.createElement('button'); d.type = 'button'; d.className = 'slider__dot'; d.setAttribute('role', 'tab'); d.setAttribute('aria-label', 'Card ' + (i + 1));
        d.addEventListener('click', function () { var c0 = cur(); go(c0 - real(c0) + i); arm(); });
        dots.appendChild(d);
      });
      var stops = [], timer = 0, hold = false, inView = false, st;
      function real(i) { return ((i % n) + n) % n; }
      function cur() { var x = sc.scrollLeft, b = 0; stops.forEach(function (s, i) { if (Math.abs(s - x) < Math.abs(stops[b] - x)) b = i; }); return b; }
      function jump(i) {   /* nhảy tức thì (tắt snap 1 khung hình để không bị kéo lệch) */
        if (replay && stops.length) {   /* card đang hiện → bản tương ứng ở vị trí mới cũng hiện sẵn (không chạy lại hiệu ứng khi nhảy ngầm) */
          var kids = sc.children, dl = i - cur();
          [].forEach.call(kids, function (k, j) { var t = kids[j + dl]; if (!t || t === k) return; if (k.classList.contains('is-in')) t.classList.add('is-in'); if (k.classList.contains('is-cur')) t.classList.add('is-cur'); });
        }
        sc.classList.add('is-jump'); sc.scrollLeft = stops[i]; void sc.offsetWidth;
        requestAnimationFrame(function () { sc.classList.remove('is-jump'); if (replay) refreshCur(); });
      }
      function refreshCur() {   /* sau khi nhảy ngầm: tính lại trạng thái theo vị trí thật (card ngoài khung không giữ trạng thái cũ) */
        if (!small.matches || reduce) return;
        var a = sc.getBoundingClientRect();
        [].forEach.call(sc.children, function (k) {
          var b = k.getBoundingClientRect(), r = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) / (b.width || 1);
          k.classList.toggle('is-cur', r >= 0.55);
          if (r === 0) k.classList.remove('is-in');
        });
      }
      function build() {
        var r = stops.length ? real(cur()) : 0, kids = [].slice.call(sc.children), x0 = kids[0].offsetLeft;
        stops = kids.map(function (k) { return k.offsetLeft - x0; });
        dots.hidden = n < 2 || !small.matches;
        if (small.matches && !hold) jump(n + r);
        sync();
      }
      function mark(c) { [].forEach.call(dots.children, function (d, i) { d.setAttribute('aria-selected', i === c); }); }
      function sync() { if (anim) return; mark(real(cur())); }   /* đang trượt bằng nút/tự chạy thì chấm đã đặt trước, không ghi đè */
      function normalize() { if (hold || down || anim) return; var i = cur(); if (i < n || i >= 2 * n) jump(n + real(i)); }
      /* trượt tự viết (không dùng scrollTo smooth: kết hợp scroll-snap hay bị bỏ qua/trễ) */
      var anim = 0;
      function stopAnim() { if (anim) { cancelAnimationFrame(anim); anim = 0; sc.classList.remove('is-anim'); } }
      function go(i) {
        i = Math.max(0, Math.min(stops.length - 1, i));
        var from = sc.scrollLeft, to = stops[i], t0 = 0, D = 600;
        stopAnim();
        mark(real(i));   /* chấm đổi ngay khi card bắt đầu trượt → 2 chuyển động chạy cùng lúc, cùng 600ms */
        if (reduce || Math.abs(to - from) < 1) { jump(i); return; }
        sc.classList.add('is-anim');
        function step(t) {
          if (!t0) t0 = t;
          var p = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - p, 3);
          sc.scrollLeft = from + (to - from) * e;
          if (p < 1) anim = requestAnimationFrame(step);
          else { anim = 0; sc.classList.remove('is-anim'); normalize(); sync(); }
        }
        anim = requestAnimationFrame(step);
      }
      function arm() {
        clearTimeout(timer);
        if (reduce || !small.matches || !inView || hold || document.hidden || sc.offsetParent === null || n < 2) return;
        timer = setTimeout(function () { go(cur() + 1); arm(); }, AUTO);
      }
      /* cuộn dừng hẳn → về card gốc nếu đang ở bản sao, cập nhật chấm, đếm lại thời gian tự chạy */
      var lastDot = -1;
      sc.addEventListener('scroll', function () {
        /* kéo / vuốt: chấm đổi ngay khi card qua nửa khung (không đợi thả tay + dừng cuộn); khi trượt bằng nút thì chấm đã đặt sẵn */
        if (!anim) { var c = real(cur()); if (c !== lastDot) { lastDot = c; mark(c); } }
        clearTimeout(st); st = setTimeout(settle, 'onscrollend' in window ? 400 : 160);   /* có scrollend thì dùng nó; hẹn giờ chỉ là dự phòng */
      }, { passive: true });
      function settle() { clearTimeout(st); normalize(); sync(); arm(); }
      sc.addEventListener('scrollend', function () { if (!hold) settle(); });
      sc.addEventListener('touchstart', function () { stopAnim(); hold = true; clearTimeout(timer); }, { passive: true });
      sc.addEventListener('touchend', function () { hold = false; arm(); }, { passive: true });
      sc.addEventListener('touchcancel', function () { hold = false; arm(); }, { passive: true });
      /* chuột: kéo để trượt (cảm ứng dùng cuộn gốc của trình duyệt) */
      var down = false, moved = false, x0 = 0, s0 = 0;
      sc.addEventListener('dragstart', function (e) { e.preventDefault(); });
      sc.addEventListener('pointerdown', function (e) {
        if (e.pointerType !== 'mouse' || e.button !== 0 || !small.matches) return;
        stopAnim(); down = true; moved = false; x0 = e.clientX; s0 = sc.scrollLeft; hold = true; clearTimeout(timer);
      });
      window.addEventListener('pointermove', function (e) {
        if (!down) return;
        var dx = e.clientX - x0;
        if (!moved && Math.abs(dx) > 5) { moved = true; sc.classList.add('is-drag'); }
        if (moved) sc.scrollLeft = s0 - dx;
      });
      window.addEventListener('pointerup', function (e) {
        if (!down) return;
        down = false; hold = false;
        if (moved) {
          var dx = e.clientX - x0, i0 = 0;
          stops.forEach(function (s, i) { if (Math.abs(s - s0) < Math.abs(stops[i0] - s0)) i0 = i; });
          go(dx < -30 ? i0 + 1 : dx > 30 ? i0 - 1 : cur());
          setTimeout(function () { sc.classList.remove('is-drag'); }, 600);
        }
        arm();
      });
      sc.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
      if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { inView = es[0].isIntersecting; arm(); }, { threshold: 0.4 }).observe(sc);
      document.addEventListener('visibilitychange', arm);
      /* chỉ tính lại khi BỀ NGANG đổi: trên mobile thanh địa chỉ co/giãn lúc cuộn cũng bắn 'resize' (đổi chiều cao) → trước đây card bị nhảy giữa lúc kéo */
      var rt, lastW = window.innerWidth;
      window.addEventListener('resize', function () {
        if (window.innerWidth === lastW) return;
        lastW = window.innerWidth;
        clearTimeout(rt); rt = setTimeout(function () { if (!hold) build(); arm(); }, 150);
      });
      window.addEventListener('load', build);
      build();
      /* ≤1023 (replay): mỗi lần card trượt vào khung là chạy lại hiệu ứng xuất hiện như lần đầu; ra khỏi khung hẳn thì reset */
      if (replay && !reduce && 'IntersectionObserver' in window) {
        /* (1) theo chiều NGANG trong carousel (root = khung trượt, cuộn trang lên/xuống không ảnh hưởng):
               ≥55% = card chính → chữ + logo hiện; ra ngoài khung hẳn → reset để lần sau trượt vào chạy lại */
        var hio = new IntersectionObserver(function (es) {
          es.forEach(function (en) {
            var k = en.target;
            if (!small.matches) { k.classList.add('is-cur'); return; }
            if (sc.classList.contains('is-jump')) return;
            var r = en.intersectionRatio;
            k.classList.toggle('is-cur', r >= 0.55);
            if (r === 0) k.classList.remove('is-in');
          });
        }, { root: sc, threshold: [0, 0.55] });
        /* (2) theo màn hình: card thấy được (≥25%, giống hiệu ứng chung của trang) → hiện; chỉ BẬT, không tắt khi cuộn trang */
        var vio = new IntersectionObserver(function (es) {
          es.forEach(function (en) {
            var k = en.target;
            if (!en.isIntersecting || k.classList.contains('is-in')) return;
            if (small.matches) { k.style.setProperty('--d', '0s'); k.classList.add('is-in'); }
          });
        }, { threshold: 0.25 });
        [].forEach.call(sc.children, function (k) { hio.observe(k); vio.observe(k); });
      }
      return { dots: dots, go: function (d) { go(cur() + d); arm(); } };
    }
    var tours = document.querySelector('.tours');
    if (tours) {
      /* mũi tên 2 bên (giống slider Chia sẻ) — bọc track trong khung lưới [‹] [card] [›] */
      var wrap = document.createElement('div'); wrap.className = 'snap-wrap';
      tours.parentNode.insertBefore(wrap, tours);
      function arrow(dir) {
        var b = document.createElement('button'); b.type = 'button';
        b.className = 'slider__btn snap-btn slider__btn--' + (dir < 0 ? 'prev' : 'next');
        b.setAttribute('aria-label', dir < 0 ? 'Xem Study Tour trước' : 'Xem Study Tour tiếp theo');
        b.innerHTML = '<i class="ph-bold ph-arrow-right' + (dir < 0 ? ' is-flip' : '') + '" aria-hidden="true"></i>';
        return b;
      }
      var pv = arrow(-1), nx = arrow(1);
      wrap.appendChild(pv); wrap.appendChild(tours); wrap.appendChild(nx);
      var tc = snap(tours, wrap, true);
      pv.addEventListener('click', function () { tc.go(-1); });
      nx.addEventListener('click', function () { tc.go(1); });
    }
    /* gallery hoạt động ≤1023: dải ảnh tự trôi liên tục, lặp vô hạn; vuốt / kéo chuột được, thả tay 1,5s thì trôi tiếp */
    var axs = document.querySelector('.actx');
    if (axs) whenNear(axs, function () {
      var SPEED = 60, IDLE = 1500;   /* px/giây (2026-11-11: 36 → 60, trôi nhanh hơn) */
      /* 3 bản ảnh liền nhau (gốc + 2 bản sao): vị trí luôn giữ ở bản giữa → kéo/vuốt nhanh vẫn còn ảnh 2 bên, không phải nối vòng giữa lúc tay đang kéo */
      axs.querySelectorAll('.actx__deck').forEach(function (d) {
        var src = [].slice.call(d.children);
        for (var r = 0; r < 2; r++) src.forEach(function (c) {
          var k = c.cloneNode(true); k.setAttribute('data-clone', ''); k.setAttribute('aria-hidden', 'true'); k.tabIndex = -1;
          k.classList.remove('is-active'); d.appendChild(k);
        });
      });
      var pos = 0, last = 0, pausedUntil = 0, held = false, hover = false, axIn = false;
      function dk() { return axs.querySelector('.actx__deck:not([hidden])'); }
      function half(d) { var c = d.querySelector('[data-clone]'); return c ? c.offsetLeft - d.firstElementChild.offsetLeft : 0; }
      function wrapPos(d) { var h = half(d); if (h > 0) { while (pos >= 2 * h) pos -= h; while (pos < h) pos += h; } }   /* giữ trong bản giữa [h, 2h) */
      /* vòng lặp chỉ chạy khi cần (≤1023 + gallery trong màn hình + tab đang mở) — trước chạy liên tục cả trên desktop */
      var ticking = false;
      function tick(t) {
        if (!(small.matches && axIn && !reduce && !document.hidden)) { ticking = false; last = 0; return; }
        var d = dk(), dt = last ? Math.min(t - last, 64) / 1000 : 0; last = t;
        if (d && !held && !hover && t > pausedUntil) { pos += SPEED * dt; wrapPos(d); d.scrollLeft = pos; }
        requestAnimationFrame(tick);
      }
      function kick() { if (!ticking && small.matches && axIn && !reduce && !document.hidden) { ticking = true; last = 0; requestAnimationFrame(tick); } }
      document.addEventListener('visibilitychange', kick);
      if (small.addEventListener) small.addEventListener('change', kick);
      function pause() { pausedUntil = performance.now() + IDLE; }
      axs.querySelectorAll('.actx__deck').forEach(function (d) {
        /* người dùng cuộn (kéo / quán tính) → chỉ bám theo vị trí, KHÔNG ghi đè scrollLeft (ghi đè làm khựng quán tính);
           còn trôi quán tính thì còn hoãn tự trôi; dừng hẳn mới đưa về bản giữa (ảnh giống hệt nên không thấy nhảy) */
        var idleT = 0;
        d.addEventListener('scroll', function () {
          if (!(held || hover || performance.now() < pausedUntil)) return;
          pos = d.scrollLeft; pause();
          clearTimeout(idleT); idleT = setTimeout(function () { if (held) return; var p0 = pos; wrapPos(d); if (pos !== p0) d.scrollLeft = pos; }, 180);
        }, { passive: true });
        d.addEventListener('touchstart', function () { held = true; pos = d.scrollLeft; }, { passive: true });
        d.addEventListener('touchend', function () { held = false; pause(); }, { passive: true });
        d.addEventListener('touchcancel', function () { held = false; pause(); }, { passive: true });
        d.addEventListener('wheel', pause, { passive: true });
        /* chuột rê lên dải ảnh → dừng trôi; rời ra → trôi tiếp */
        d.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') hover = true; });
        d.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') { hover = false; pause(); } });
        var dn = false, mv = false, x0 = 0, s0 = 0;
        d.addEventListener('dragstart', function (e) { e.preventDefault(); });
        d.addEventListener('pointerdown', function (e) {
          if (e.pointerType !== 'mouse' || e.button !== 0 || !small.matches) return;
          dn = true; mv = false; held = true; x0 = e.clientX; s0 = d.scrollLeft;
        });
        window.addEventListener('pointermove', function (e) {
          if (!dn) return;
          var dx = e.clientX - x0;
          if (!mv && Math.abs(dx) > 5) { mv = true; d.classList.add('is-drag'); }
          if (mv) d.scrollLeft = s0 - dx;
        });
        window.addEventListener('pointerup', function () {
          if (!dn) return; dn = false; held = false; pause();
          setTimeout(function () { d.classList.remove('is-drag'); }, 50);
        });
        d.addEventListener('click', function (e) { if (mv) { e.preventDefault(); e.stopPropagation(); mv = false; } }, true);
      });
      axs.querySelectorAll('.actx__tab').forEach(function (b) { b.addEventListener('click', function () { setTimeout(function () { var d = dk(); if (d) { pos = half(d); d.scrollLeft = pos; } }, 0); }); });
      /* khởi đầu ở bản giữa */
      function startMid() { var d = dk(); if (d && small.matches) { pos = half(d); d.scrollLeft = pos; } }
      startMid(); window.addEventListener('load', startMid);
      if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { axIn = es[0].isIntersecting; kick(); }, { threshold: 0.2 }).observe(axs);
    });
  })();
  /* Leadership: vệt sáng lộ trình chỉ chạy khi đang trong màn hình */
  var road = document.querySelector('.road');
  if (road && 'IntersectionObserver' in window && !reduce) {
    new IntersectionObserver(function (es) { road.classList.toggle('is-in-view', es[0].isIntersecting); }, { threshold: 0.3 }).observe(road);
  }
  /* Leadership: vẽ mũi tên bo góc bằng SVG theo kích thước thật của từng khối */
  if (road) {
    var NS = 'http://www.w3.org/2000/svg';
    var steps = [].slice.call(road.querySelectorAll('.road__step'));
    steps.forEach(function (st) {
      var svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'road__shape'); svg.setAttribute('aria-hidden', 'true');
      /* gradient chéo lấy màu từ biến CSS --ga / --gb của từng cấp */
      var id = 'road-g-' + (steps.indexOf(st) + 1), cs = getComputedStyle(st);
      var defs = document.createElementNS(NS, 'defs'), g = document.createElementNS(NS, 'linearGradient');
      g.setAttribute('id', id); g.setAttribute('x1', '0'); g.setAttribute('y1', '0'); g.setAttribute('x2', '1'); g.setAttribute('y2', '1');
      [['0', '--ga'], ['1', '--gb']].forEach(function (c) {
        var stop = document.createElementNS(NS, 'stop');
        stop.setAttribute('offset', c[0]); stop.setAttribute('stop-color', cs.getPropertyValue(c[1]).trim());
        g.appendChild(stop);
      });
      defs.appendChild(g); svg.appendChild(defs);
      var path = document.createElementNS(NS, 'path'); path.style.fill = 'url(#' + id + ')';
      svg.appendChild(path);
      st.insertBefore(svg, st.firstChild);
      var sh = document.createElement('span'); sh.className = 'road__sheen'; sh.setAttribute('aria-hidden', 'true');
      svg.after(sh);   /* vệt sáng: nằm trên hình, dưới chữ; cắt theo đúng hình mũi tên */
    });
    /* đa giác → path bo góc (mỗi đỉnh 1 bán kính riêng) */
    function rounded(pts) {
      var n = pts.length, d = '';
      for (var i = 0; i < n; i++) {
        var p = pts[i], a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n];
        var la = Math.hypot(p[0] - a[0], p[1] - a[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]);
        var r = Math.min(p[2], la / 2, lb / 2);
        var x1 = p[0] + (a[0] - p[0]) / la * r, y1 = p[1] + (a[1] - p[1]) / la * r;
        var x2 = p[0] + (b[0] - p[0]) / lb * r, y2 = p[1] + (b[1] - p[1]) / lb * r;
        d += (i ? 'L' : 'M') + x1.toFixed(1) + ' ' + y1.toFixed(1) + 'Q' + p[0] + ' ' + p[1] + ' ' + x2.toFixed(1) + ' ' + y2.toFixed(1);
      }
      return d + 'Z';
    }
    var desk = window.matchMedia('(min-width: 1024px)');
    function draw() {
      var dep = parseFloat(getComputedStyle(road).getPropertyValue('--depth')) || 30;
      steps.forEach(function (st, i) {
        var w = st.offsetWidth, h = st.offsetHeight, R = 12, SH = 8, TIP = 3, NOTCH = 2;   /* góc = 12px như form */   /* mũi nhọn: đỉnh gần như sắc, vai bo nhẹ */
        var pts;
        if (desk.matches) {
          pts = [[0, 0, R], [w - dep, 0, SH], [w, h / 2, TIP], [w - dep, h, SH], [0, h, R]];
          if (i > 0) pts.push([dep, h / 2, NOTCH]);           /* rãnh lõm bên trái (khớp mũi khối trước) */
        } else {   /* ≤1023: mũi tên chỉ xuống, khối sau có rãnh lõm phía trên */
          var dv = Math.min(dep, 28);
          pts = [[0, 0, R]];
          if (i > 0) pts.push([w / 2, dv, NOTCH]);
          pts.push([w, 0, R], [w, h - dv, SH], [w / 2, h, TIP], [0, h - dv, SH]);
        }
        var svg = st.querySelector('.road__shape');
        svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
        var dd = rounded(pts);
        svg.querySelector('path').setAttribute('d', dd);
        st.querySelector('.road__sheen').style.clipPath = "path('" + dd + "')";
      });
    }
    draw(); road.classList.add('has-shape');
    if ('ResizeObserver' in window) new ResizeObserver(draw).observe(road); else window.addEventListener('resize', draw);
  }
  /* bản đồ ≤767: hiện ĐỦ bản đồ (2026-11-11 user: bỏ cắt khung trên/dưới); chỉ dời nhãn TP.HCM sang trái chấm */
  (function () {
    var svg = document.querySelector('.xmap__svg'); if (!svg) return;
    var full = svg.getAttribute('viewBox'), mq = window.matchMedia('(max-width: 767px)');
    var lbl = svg.querySelector('.xmap__origin text');
    var desk = window.matchMedia('(min-width: 1024px)'), stg = svg.parentElement;   /* ≥1024: kéo giãn lấp khung (≥1280 theo chiều cao cột trái, 1024–1279 khung 3:2); tablet: tỉ lệ gốc */
    var marks = [].slice.call(svg.querySelectorAll('.xmap__pin, .xmap__origin'));
    marks.forEach(function (g) { g.dataset.t = g.getAttribute('transform') || ''; });
    function crop() {
      /* ≥1024: bản đồ KÉO GIÃN lấp đầy khung cột phải (không cắt, không tràn); ghim + chấm TP.HCM bù tỉ lệ để vẫn tròn */
      var r = stg.getBoundingClientRect(), fill = desk.matches && getComputedStyle(stg).display !== 'none' && r.width > 0 && r.height > 0;
      svg.setAttribute('viewBox', full);
      svg.setAttribute('preserveAspectRatio', fill ? 'none' : 'xMidYMid meet');
      var vb = svg.viewBox.baseVal, sx = r.width / vb.width, sy = r.height / vb.height;
      marks.forEach(function (g) { g.setAttribute('transform', g.dataset.t + (fill ? ' scale(1 ' + (sx / sy).toFixed(4) + ')' : '')); });
      var key = (fill ? 'f' : 'm') + (mq.matches ? 1 : 0);
      if (lbl) { lbl.setAttribute('text-anchor', mq.matches ? 'end' : 'start'); lbl.setAttribute('x', mq.matches ? '-13' : '13'); }
      if (key === crop.last) return; crop.last = key;   /* chỉ báo resize khi chế độ thay đổi */
      window.dispatchEvent(new Event('resize'));
    }
    if (mq.addEventListener) mq.addEventListener('change', crop); else mq.addListener(crop);
    if ('ResizeObserver' in window) new ResizeObserver(function () { crop(); }).observe(stg); else window.addEventListener('resize', crop);
    crop();
  })();
  /* nhãn chữ trong bản đồ SVG: giữ cỡ hiển thị 15px ở mọi kích thước màn (SVG co giãn theo bề ngang) */
  document.querySelectorAll('.xmap__svg').forEach(function (svg) {
    var vb = svg.viewBox.baseVal;
    function fit() {
      var r = svg.getBoundingClientRect(), par = svg.getAttribute('preserveAspectRatio') || '', k = par === 'none' ? r.width / (vb && vb.width || 1) : Math.min(r.width / (vb && vb.width || 1), r.height / (vb && vb.height || 1));   /* SVG giữ tỉ lệ → hệ số thật = min(ngang, dọc) */
      if (!k) return;
      svg.querySelectorAll('.xmap__origin text').forEach(function (t) {
        t.style.fontSize = (16 / k).toFixed(2) + "px";   /* nhãn bản đồ: 16px trên màn (bội số 4) */
        t.style.strokeWidth = (4 / k).toFixed(2) + 'px';
        t.setAttribute('y', (7 + 20 / k).toFixed(1));
      });
    }
    fit();
    if ('ResizeObserver' in window) new ResizeObserver(fit).observe(svg); else window.addEventListener('resize', fit);
  });

  /* 3 khía cạnh: hover / focus từng dòng → cột phải hiện icon tương ứng; tự xoay vòng khi không tương tác */
  var corp = document.querySelector('.corp__wide');
  if (corp && corp.querySelector('.corp__visual')) {
    var items = [].slice.call(corp.querySelectorAll('.aspects--text li')), ics = [].slice.call(corp.querySelectorAll('.corp__visual i')), cur = 0, cycT = null, held = false;
    function setOn(i) {
      cur = i;
      items.forEach(function (li, k) { li.classList.toggle('is-on', k === i); });
      ics.forEach(function (ic, k) { ic.classList.toggle('is-on', k === i); });
    }
    function cycle() { clearInterval(cycT); if (!reduce) cycT = setInterval(function () { if (!held) setOn((cur + 1) % items.length); }, 2600); }
    items.forEach(function (li, k) {
      li.addEventListener('mouseenter', function () { held = true; setOn(k); });
      li.addEventListener('focus', function () { held = true; setOn(k); });
      li.addEventListener('blur', function () { held = false; });
    });
    corp.querySelector('.aspects--text').addEventListener('mouseleave', function () { held = false; cycle(); });
    cycle();
  }

  /* hero desktop: đặt ảnh KV sao cho phần hình thật (tóc/vai, bắt đầu ở 11,26% bề ngang ảnh) cách chữ đúng 32px */
  var kvBox = document.querySelector('.hero--kv .hero__kvbox'), kvTitle = document.querySelector('.hero--kv .hero__copy');
  if (kvBox && kvTitle) {
    var deskQ = window.matchMedia('(min-width: 1024px)');
    /* giữ kích thước ảnh. Dời chữ + ảnh để: chữ cách chi tiết ảnh 28px (tính cả máy bay/chim trang trí, 6,5% ảnh)
       và lề trái của chữ = lề phải tính từ cạnh ảnh ghép (95% ảnh) */
    var DL = 0.065, PR = 0.95, GAP = 56;   /* máy bay trang trí cách chữ 56px */
    function placeKV() {
      if (!deskQ.matches) {
        kvBox.style.translate = ''; kvTitle.style.translate = ''; kvBox.style.width = ''; kvBox.style.marginLeft = ''; kvBox.style.marginRight = '';
        /* ≤1023 màn dọc: phóng ảnh để hero (ảnh + tiêu đề) gần kín 1 màn hình; tối đa tràn sát 2 mép màn (mép ảnh vốn trong suốt) */
        if (window.innerHeight > window.innerWidth) {
          var hero2 = kvBox.closest('.hero--kv'), vis = kvBox.parentElement, cs2 = getComputedStyle(hero2);
          var used = parseFloat(cs2.paddingTop) + parseFloat(cs2.paddingBottom) + kvTitle.getBoundingClientRect().height + 16;
          var maxH = window.innerHeight - used, ratio = 1954 / 1690, vw2 = document.documentElement.clientWidth;
          var w = Math.max(240, Math.min(maxH * ratio, vw2 * 1.08));
          var vr = vis.getBoundingClientRect();
          kvBox.style.width = w.toFixed(1) + 'px';
          kvBox.style.marginLeft = ((vr.width - w) / 2).toFixed(1) + 'px'; kvBox.style.marginRight = '0px';
        }
        return;
      }
      kvBox.style.translate = '0px 0px'; kvTitle.style.translate = '0px 0px'; kvBox.style.width = '';
      /* hero thấp (vd. màn dọc giữ tỉ lệ 2:1): thu ảnh theo chiều cao để không bị cắt */
      var heroEl = kvBox.closest('.hero--kv'), hh = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 64;
      var avail = heroEl.clientHeight - hh - 32, r0 = kvBox.getBoundingClientRect();
      if (r0.height > avail && avail > 200) kvBox.style.width = (r0.width * avail / r0.height).toFixed(1) + 'px';
      var r = kvBox.getBoundingClientRect(), tl = kvTitle.querySelector('.hero__title').getBoundingClientRect().left, tr = 0;
      kvTitle.querySelectorAll('.hero__title, .hero__actions').forEach(function (el) {
        var rg = document.createRange(); rg.selectNodeContents(el);
        [].forEach.call(rg.getClientRects(), function (q) { if (q.right > tr) tr = q.right; });
      });
      var vw = document.documentElement.clientWidth;
      var pad = Math.max(24, (vw - (tr - tl) - GAP - (PR - DL) * r.width) / 2);
      var dx = Math.round(pad - tl);
      kvTitle.style.translate = dx + 'px 0px';
      kvBox.style.translate = Math.round(tr + dx + GAP - (r.left + DL * r.width)) + 'px 0px';
    }
    placeKV();
    window.addEventListener('resize', placeKV);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(placeKV);
    var kvImg = kvBox.querySelector('img');
    if (kvImg && !kvImg.complete) kvImg.addEventListener('load', placeKV);   /* ảnh tải xong mới có chiều cao thật */
    if ('ResizeObserver' in window) new ResizeObserver(function () { requestAnimationFrame(placeKV); }).observe(kvBox.closest('.hero--kv'));
  }

  /* Tuyển sinh: chọn tổ hợp → hiện 3 môn của tổ hợp đó */
  var chipBox = document.querySelector('.pass__chips');
  if (chipBox) {
    var subj = document.querySelector('.pass__subjects');
    var chips = [].slice.call(chipBox.querySelectorAll('[role=tab]'));
    function pick(b, focus) {
      chips.forEach(function (c) { var on = c === b; c.setAttribute('aria-selected', on); c.tabIndex = on ? 0 : -1; });
      if (focus) b.focus();
      subj.setAttribute('aria-label', 'Môn học của tổ hợp ' + b.textContent);
      /* đổi môn: thay CHỮ ngay lập tức, giữ nguyên các ô <li> (không animation, không dựng lại danh sách)
         → Safari iOS không phải vẽ lại cả tấm vé (vé có filter drop-shadow) theo từng khung hình = hết nháy */
      var names = b.dataset.subj.split('|'), lis = subj.children;
      while (lis.length > names.length) subj.removeChild(subj.lastElementChild);
      names.forEach(function (t, i) {
        if (lis[i]) { if (lis[i].textContent !== t) lis[i].textContent = t; }
        else { var li = document.createElement('li'); li.textContent = t; subj.appendChild(li); }
      });
    }
    chips.forEach(function (c, i) {
      c.tabIndex = c.getAttribute('aria-selected') === 'true' ? 0 : -1;
      c.addEventListener('click', function () { pick(c); });
      c.addEventListener('keydown', function (e) {
        var k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (k) { e.preventDefault(); pick(chips[(i + k + chips.length) % chips.length], true); }
      });
    });
  }

  /* hiện lần lượt khi cuộn tới: [data-stagger="selector các con"] (+ data-stagger-step ms) */
  document.querySelectorAll('[data-stagger]').forEach(function (box) {
    var items = box.querySelectorAll(box.dataset.stagger), step = +box.dataset.staggerStep || 90;
    items.forEach(function (el, i) { el.classList.add('stg'); el.style.setProperty('--stg-d', (i * step) + 'ms'); });
    if (reduce || !('IntersectionObserver' in window)) { box.classList.add('is-in'); return; }
    var o = new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { box.classList.add('is-in'); o.disconnect(); }
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
    o.observe(box);
  });
})();



/* UEH.ISB ASIA Co-op — quả cầu chấm tương tác ở góc KV hero.
   - Tự xoay chậm, nghiêng theo con trỏ trong hero
   - Kéo (chuột / vuốt ngang) để quay, có quán tính
   - Chấm gần con trỏ phồng lên và đẩy ra ngoài
   - Ẩn các chấm nằm dưới 2 ảnh (Petronas + team) để quả cầu nằm "sau" ảnh như KV gốc
   - prefers-reduced-motion: vẽ 1 khung tĩnh */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* dùng chung cho mọi canvas[data-globe] (hero + footer). data-r = bán kính (tỉ lệ cạnh ngắn), data-occlude="none" = không che chấm */
  function initGlobe(canvas) {
  if (!canvas.getContext) return;
  var hero = canvas.closest('.hero, .footer') || canvas.parentElement;   /* vùng bắt con trỏ để nghiêng */
  var ctx = canvas.getContext('2d');

  /* hình học theo khung canvas (0..1): tâm, bán kính, vùng ảnh che */
  var CX = 0.5, CY = 0.5, R = parseFloat(canvas.dataset.r) || 0.337;
  var ds = canvas.dataset, deskMq = window.matchMedia('(min-width: 768px)');
  function opt(k, d) {   /* ≥768 dùng data-desk-* nếu có (vd. footer: chấm nhỏ, dày hơn), còn lại data-* gốc */
    var dk = 'desk' + k.charAt(0).toUpperCase() + k.slice(1);
    var v = deskMq.matches && ds[dk] != null ? ds[dk] : ds[k];
    v = parseFloat(v); return isNaN(v) ? d : v;
  }
  var DOT = opt('dot', 1);                                     /* hệ số cỡ chấm */
  var AMIN = parseFloat(canvas.dataset.alphaMin) || 0.15;     /* độ đậm tối thiểu (chấm mặt sau) */
  var OCCLUDE = canvas.dataset.occlude === 'none' ? [] : [
    [-1, -1, 0.521, 0.455],   /* ảnh Petronas (trái-trên) */
    [0.521, -1, 0.798, 0.252] /* ảnh team (phải-trên) */
  ];

  /* điểm trên mặt cầu: các vòng vĩ độ, mật độ giống KV */
  var pts = [];
  function build() {
    pts = []; DOT = opt('dot', 1);
    var RINGS = Math.round(opt('rings', 30));      /* số vòng vĩ độ (mật độ dọc) */
    var PER = opt('per', 54);                       /* số chấm trên vòng xích đạo (mật độ ngang) */
    for (var i = 1; i < RINGS; i++) {
      var lat = Math.PI * i / RINGS - Math.PI / 2;
      var n = Math.max(6, Math.round(Math.cos(lat) * PER));
      for (var j = 0; j < n; j++) {
        var lon = 2 * Math.PI * (j + (i % 2) * 0.5) / n;
        pts.push([Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon)]);
      }
    }
  }
  build();
  if (deskMq.addEventListener) deskMq.addEventListener('change', function () { build(); if (typeof draw === 'function') draw(); });

  var W = 0, H = 0, dpr = 1;
  function resize() {
    var r = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!running) draw();
  }

  /* trạng thái xoay */
  var rotY = 0.6, rotX = -0.35;      /* góc hiện tại */
  var tiltX = 0, tiltY = 0;          /* nghiêng theo con trỏ (mục tiêu) */
  var curTX = 0, curTY = 0;
  var velY = 0.0055, AUTO = 0.0055;  /* rad / frame */
  var drag = null;
  var mouse = null;                  /* vị trí con trỏ trong canvas (px) */

  function occluded(x, y) {
    var u = x / W, v = y / H;
    for (var k = 0; k < OCCLUDE.length; k++) {
      var o = OCCLUDE[k];
      if (u > o[0] && u < o[2] && v > o[1] && v < o[3]) return true;
    }
    return false;
  }

  /* vẽ GỘP: chấm cùng mức độ đậm (12 mức) tô chung 1 lần → ~12 lệnh fill/khung thay vì ~1.100 (nhẹ CPU, nhất là mobile) */
  var LV = 12, buckets = [];
  for (var b = 0; b < LV; b++) buckets.push([]);
  function draw() {
    if (!W) return;
    ctx.clearRect(0, 0, W, H);
    var s = Math.min(W, H), cx = CX * W, cy = CY * H, rad = R * s;
    var ax = rotX + curTX, ay = rotY + curTY;
    var cyA = Math.cos(ay), syA = Math.sin(ay), cxA = Math.cos(ax), sxA = Math.sin(ax);
    var hover = mouse ? 0.22 * s : 0, k0 = DOT * Math.max(0.6, s / 460);
    for (var b = 0; b < LV; b++) buckets[b].length = 0;
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i];
      /* quay quanh Y rồi X */
      var x = p[0] * cyA + p[2] * syA;
      var z = -p[0] * syA + p[2] * cyA;
      var y = p[1] * cxA - z * sxA;
      z = p[1] * sxA + z * cxA;
      var depth = (z + 1) / 2;                 /* 0 = sau, 1 = trước */
      var px = cx + x * rad, py = cy + y * rad;
      var size = 0.35 + depth * depth * 1.25;
      var alpha = AMIN + depth * (0.95 - AMIN);
      if (hover) {
        var dx = px - mouse.x, dy = py - mouse.y, d = Math.sqrt(dx * dx + dy * dy);
        if (d < hover && depth > 0.35) {
          var f = 1 - d / hover; f = f * f;
          var push = f * 0.045 * s;
          px += dx / (d || 1) * push; py += dy / (d || 1) * push;
          size += f * 0.6; alpha = Math.min(1, alpha + f * 0.25);
        }
      }
      if (occluded(px, py)) continue;
      buckets[Math.min(LV - 1, Math.round(alpha * (LV - 1)))].push(px, py, size * k0);
    }
    ctx.fillStyle = '#fff';
    for (var b = 0; b < LV; b++) {
      var a = buckets[b]; if (!a.length) continue;
      ctx.globalAlpha = b / (LV - 1);
      ctx.beginPath();
      for (var q = 0; q < a.length; q += 3) { ctx.moveTo(a[q] + a[q + 2], a[q + 1]); ctx.arc(a[q], a[q + 1], a[q + 2], 0, Math.PI * 2); }
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  var running = false, visible = true, raf = 0;
  function tick() {
    raf = 0;
    if (!drag) {
      velY += (AUTO - velY) * 0.02;           /* quán tính trở về tốc độ tự xoay */
      rotY += velY;
    }
    curTX += (tiltX - curTX) * 0.06;
    curTY += (tiltY - curTY) * 0.06;
    draw();
    if (running) raf = requestAnimationFrame(tick);
  }
  var ready = false;
  function start() { if (!ready || reduce || running || !visible || document.hidden) return; running = true; raf = requestAnimationFrame(tick); }
  function stop() { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; }

  /* nghiêng theo con trỏ trong toàn hero */
  hero.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch') return;
    var r = hero.getBoundingClientRect();
    tiltY = ((e.clientX - r.left) / r.width - 0.5) * 0.6;
    tiltX = ((e.clientY - r.top) / r.height - 0.5) * -0.4;
    var c = canvas.getBoundingClientRect();
    var mx = e.clientX - c.left, my = e.clientY - c.top;
    mouse = (mx > -40 && my > -40 && mx < c.width + 40 && my < c.height + 40) ? { x: mx, y: my } : null;
    if (reduce) draw();
  });
  hero.addEventListener('pointerleave', function () { tiltX = tiltY = 0; mouse = null; if (reduce) draw(); });

  /* kéo để quay */
  canvas.addEventListener('pointerdown', function (e) {
    drag = { x: e.clientX, t: performance.now() };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', function (e) {
    if (!drag) return;
    var dx = e.clientX - drag.x, now = performance.now();
    var dRot = dx * 0.008;
    rotY += dRot;
    velY = dRot / Math.max(1, (now - drag.t) / 16.7);
    drag.x = e.clientX; drag.t = now;
    if (reduce) draw();
  });
  function endDrag() { drag = null; }
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) {
      visible = en[0].isIntersecting; visible ? start() : stop();
    }).observe(canvas);
  }
  document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(canvas);
  else window.addEventListener('resize', resize);

  resize();
  /* vẽ 1 khung tĩnh ngay; chỉ bắt đầu xoay khi trang đã tải xong (không tranh CPU với lúc vẽ nội dung đầu trang) */
  function go() { setTimeout(function () { ready = true; start(); }, 600); }
  if (document.readyState === 'complete') go(); else window.addEventListener('load', go, { once: true });
  }

  document.querySelectorAll('canvas[data-globe]').forEach(initGlobe);
})();


