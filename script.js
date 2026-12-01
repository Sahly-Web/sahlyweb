(function () {
  // رابط الخادم (Google Apps Script). ده رابط عام، مفيش فيه أي سر.
  var API = 'https://script.google.com/macros/s/AKfycby2yoRs_vKL4BVb-CLpWY-BtDqwsPdtj-Ab3MLwWtlg_V1hoM_DLvChvHgkKGn65iX1dQ/exec';
  var $ = function (s) { return document.querySelector(s); };

  /* ---------- مشغل الفيديو ---------- */
  var modal = $('#modal'), player = $('#player'), mtitle = $('#mtitle'), mlink = $('#mlink');
  function openVideo(id, t) {
    player.innerHTML = '';
    var f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?autoplay=1&rel=0&playsinline=1';
    f.title = t; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true;
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    player.appendChild(f);
    mtitle.textContent = t;
    mlink.href = 'https://www.youtube.com/watch?v=' + id;
    if (typeof modal.showModal === 'function') modal.showModal(); else modal.setAttribute('open', '');
  }
  function closeVideo() { player.innerHTML = ''; if (modal.open) modal.close(); }
  $('#mclose').addEventListener('click', closeVideo);
  modal.addEventListener('close', function () { player.innerHTML = ''; });
  modal.addEventListener('click', function (e) { if (e.target === modal) closeVideo(); });
  var rail = $('#rail');
  rail.addEventListener('click', function (e) {
    var b = e.target.closest('.thumb'); if (b) openVideo(b.dataset.id, b.dataset.title);
  });
  function ago(d) {
    try { return new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(d + 'T12:00:00')); } catch (e) { return d; }
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function renderVideos(list) {
    if (!list || !list.length) return;
    rail.innerHTML = list.slice(0, 3).map(function (v) {
      return '<article class="vid"><button type="button" class="thumb" data-id="' + esc(v.id) + '" data-title="' + esc(v.title) + '" aria-label="شغّل الفيديو: ' + esc(v.title) + '"><img src="https://i.ytimg.com/vi/' + esc(v.id) + '/hqdefault.jpg" alt="" loading="lazy" width="270" height="480"><span class="play" aria-hidden="true">▶</span></button><h3>' + esc(v.title) + '</h3><span class="date">' + ago(v.published) + '</span></article>';
    }).join('');
  }
  // أحدث الفيديوهات من قناة يوتيوب (بدون تعديل يدوي). لو الخادم مش متاح بتفضل القائمة الموجودة في الصفحة.
  fetch(API + '?action=videos').then(function (r) { return r.json(); }).then(function (d) { if (d && d.ok) renderVideos(d.videos); }).catch(function () {});

  /* قايمة الموبايل + زر الشات في الشريط السفلي */
  var bg = $('#burger'), topEl = $('#top');
  if (bg) {
    bg.addEventListener('click', function () { var o = topEl.classList.toggle('open'); bg.setAttribute('aria-expanded', o); });
    document.querySelectorAll('#mainNav a').forEach(function (a) { a.addEventListener('click', function () { topEl.classList.remove('open'); bg.setAttribute('aria-expanded', 'false'); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { topEl.classList.remove('open'); bg.setAttribute('aria-expanded', 'false'); } });
  }

  /* ---------- اختيار الباقة يملأ النموذج ---------- */
  document.querySelectorAll('.pick').forEach(function (b) {
    b.addEventListener('click', function () {
      var r = document.querySelector('input[name=service][value=' + b.dataset.svc + ']'); if (r) r.checked = true;
      $('#order').scrollIntoView({ behavior: 'smooth' });
      setTimeout(function () { $('#f-name').focus({ preventScroll: true }); }, 600);
    });
  });

  // أحداث إحصائيات (GoatCounter): بتتجاهل لو السكريبت مش متحمّل
  function gc(name, title) { try { if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: name, title: title || name, event: true }); } catch (e) {} }
  document.addEventListener('click', function (ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest('a[href*="wa.me"]') : null;
    if (!a) return;
    var sec = a.closest('section,header,footer,form'); var id = sec ? (sec.id || sec.tagName.toLowerCase()) : 'page';
    gc('wa-click/' + id, 'WhatsApp click: ' + id);
  });

  /* ---------- نموذج الطلب (إرسال موثوق: إعادة محاولة + حفظ محلي + إعادة إرسال تلقائي) ---------- */
  var form = $('#orderForm'), st = $('#status'), btn = $('#submitBtn'), brief = $('#f-brief');
  brief.addEventListener('input', function () { $('#count').textContent = brief.value.length + ' / 1500'; });
  var ref = document.referrer || '';
  var QKEY = 'sw_pending_orders';
  function qGet() { try { var a = JSON.parse(localStorage.getItem(QKEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function qSet(a) { try { localStorage.setItem(QKEY, JSON.stringify(a.slice(-5))); } catch (e) {} }
  function qAdd(b) { var a = qGet().filter(function (x) { return x.cid !== b.cid; }); a.push(b); qSet(a); }
  function qDel(cid) { qSet(qGet().filter(function (x) { return x.cid !== cid; })); }
  function newCid() { return 'o' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  function digits(s) { return String(s).replace(/[٠-٩]/g, function (c) { return c.charCodeAt(0) - 1632; }).replace(/[۰-۹]/g, function (c) { return c.charCodeAt(0) - 1776; }); }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  // محاولة واحدة بمهلة 20 ثانية. بترجع true بس لو الخادم رد ok.
  function tryOnce(body) {
    var ctl = ('AbortController' in window) ? new AbortController() : null;
    var timer = ctl ? setTimeout(function () { ctl.abort(); }, 20000) : null;
    return fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body), signal: ctl ? ctl.signal : undefined })
      .then(function (r) { return r.json(); })
      .then(function (d) { if (timer) clearTimeout(timer); return !!(d && d.ok); })
      .catch(function () { if (timer) clearTimeout(timer); return false; });
  }
  // 3 محاولات بفواصل 1.5 ثانية ثم 4 ثواني.
  function sendReliable(body) {
    return tryOnce(body).then(function (ok) {
      if (ok) return true;
      return wait(1500).then(function () { return tryOnce(body); }).then(function (ok2) {
        if (ok2) return true;
        return wait(4000).then(function () { return tryOnce(body); });
      });
    });
  }
  function flushQueue() {
    var q = qGet(); if (!q.length) return;
    q.reduce(function (p, b) { return p.then(function () { return tryOnce(b).then(function (ok) { if (ok) qDel(b.cid); }); }); }, Promise.resolve());
  }
  flushQueue();
  window.addEventListener('online', flushQueue);
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var n = form.name, p = form.phone;
    var ph = digits(p.value);
    n.classList.toggle('bad', n.value.trim().length < 2);
    p.classList.toggle('bad', ph.replace(/\D/g, '').length < 7);
    if (n.classList.contains('bad') || p.classList.contains('bad')) { st.className = 'status err'; st.textContent = 'من فضلك اكتب الاسم ورقم موبايل صحيح.'; return; }
    btn.disabled = true; st.className = 'status'; st.textContent = 'بنبعت الطلب...';
    var body = { action: 'order', cid: newCid(), name: n.value, phone: ph, service: form.service.value, brief: brief.value, website: form.website.value, deadline: form.deadline.value, ref: ref };
    qAdd(body); // نحفظ نسخة قبل الإرسال عشان ما يضيعش
    sendReliable(body).then(function (ok) {
      if (ok) {
        qDel(body.cid); gc('order_ok', 'Order sent');
        st.className = 'status ok'; st.textContent = 'وصلنا طلبك. هنتواصل معاك قريب على الرقم اللي كتبته.';
        form.reset(); $('#count').textContent = '0 / 1500';
        return;
      }
      gc('order_failed', 'Order send failed (saved locally)');
      var svc = { portfolio: 'بورتفوليو / موقع شخصي (500 جنيه)', store: 'متجر إلكتروني (من 750 جنيه)', system: 'سيستم مخصص (من 5000 جنيه)' }[body.service] || body.service;
      var t = 'أهلاً سهلي ويب، عايز عرض سعر.%0a' +
        'الاسم: ' + encodeURIComponent(n.value) + '%0a' +
        'رقمي: ' + encodeURIComponent(ph) + '%0a' +
        'محتاج: ' + encodeURIComponent(svc) +
        (brief.value ? '%0aالتفاصيل: ' + encodeURIComponent(brief.value.slice(0, 400)) : '') +
        (body.deadline ? '%0aالميعاد المطلوب: ' + encodeURIComponent(body.deadline) : '');
      st.className = 'status err';
      st.innerHTML = 'النت أو الخادم مش ثابتين دلوقتي. طلبك محفوظ على جهازك وهنبعته تلقائيًا أول ما الاتصال يرجع (سيب الصفحة مفتوحة). ولو مستعجل، <a class="link" href="https://wa.me/201500522825?text=' + t + '" target="_blank" rel="noopener noreferrer">ابعت نفس الطلب على واتساب من هنا</a>.';
      form.reset(); $('#count').textContent = '0 / 1500';
      setTimeout(flushQueue, 30000); setTimeout(flushQueue, 90000);
    }).then(function () { btn.disabled = false; });
  });



  /* ---------- تسجيل الزيارة ---------- */
  try {
    if (!localStorage.getItem('sw_owner')) {
      var vid = localStorage.getItem('sw_vid');
      if (!vid) { vid = 'v' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); localStorage.setItem('sw_vid', vid); }
      fetch(API, { method: 'POST', mode: 'no-cors', keepalive: true, headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'visit', vid: vid, page: location.pathname, ref: ref, lang: navigator.language, screen: screen.width + 'x' + screen.height, ua: navigator.userAgent }) }).catch(function () {});
    }
  } catch (e) {}
})();

/* ---------- الحركة والتفاعل (مع احترام تقليل الحركة) ---------- */
(function () {
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;


  /* ظل الترويسة عند التمرير */
  var topEl2 = document.getElementById('top');
  if (topEl2) {
    var onScrollHdr = function () { topEl2.classList.toggle('scrolled', window.scrollY > 8); };
    window.addEventListener('scroll', onScrollHdr, { passive: true }); onScrollHdr();
  }

  /* الظهور عند التمرير + عدّادات الأرقام الحقيقية */
  var rv = document.querySelectorAll('.rv');
  var nums = document.querySelectorAll('[data-n]');
  if (reduced || !('IntersectionObserver' in window)) {
    rv.forEach(function (el) { el.classList.add('in'); });
    nums.forEach(function (el) { el.textContent = el.getAttribute('data-n'); });
    return;
  }
  function countUp(el) {
    var target = parseInt(el.getAttribute('data-n'), 10);
    if (!isFinite(target)) return;
    var t0 = null, dur = 1400;
    function tick(ts) {
      if (t0 === null) t0 = ts;
      var p = Math.min((ts - t0) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  var seen = typeof WeakSet !== 'undefined' ? new WeakSet() : null;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      var el = en.target;
      io.unobserve(el);
      el.classList.add('in');
      el.querySelectorAll('[data-n]').forEach(function (n) { if (!seen || !seen.has(n)) { if (seen) seen.add(n); countUp(n); } });
      if (el.hasAttribute('data-n') && (!seen || !seen.has(el))) { if (seen) seen.add(el); countUp(el); }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  rv.forEach(function (el) { io.observe(el); });
  /* لو عنصر فيه عداد ومش متعلم .rv */
  nums.forEach(function (el) { var p = el.closest('.rv'); if (!p) io.observe(el); });
})();
