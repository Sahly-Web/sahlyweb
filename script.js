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
  var chatOpen = $('#chatOpen'); if (chatOpen) chatOpen.addEventListener('click', function () { $('#chatFab').click(); });
  var mbChat = $('#mbChat'); if (mbChat) mbChat.addEventListener('click', function () { $('#chatFab').click(); });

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


  /* ---------- شات بسيط (رسائل نصية بس) ---------- */
  (function () {
    var fab = $('#chatFab'), box = $('#chatBox'), msgs = $('#chatMsgs'), form = $('#chatForm'), inp = $('#chatIn'), cst = $('#chatSt'), timer = null, seen = -1, last = Date.now();
    var sid = ''; try { sid = localStorage.getItem('sw_chat'); if (!sid || !/^[A-Za-z0-9]{16,40}$/.test(sid)) { sid = ''; var a = new Uint8Array(20); (window.crypto || window.msCrypto).getRandomValues(a); for (var i = 0; i < a.length; i++) sid += 'abcdefghijkmnpqrstuvwxyz23456789'.charAt(a[i] % 32); localStorage.setItem('sw_chat', sid); } } catch (e) { sid = ''; }
    if (!sid) { fab.hidden = true; return; }
    /* ---- شات سريع: رسالتك تظهر فورًا + رد تلقائي فوري + فحص أسرع بعد ما تبعت ---- */
    var serverList = [], pend = [], acks = [], vcount = 0, fastUntil = 0, typingEl = null, tmo = null;
    var WA_NUM = '01500522825';
    function autoReply(t) {
      var s = String(t).toLowerCase();
      if (/سعر|اسعار|أسعار|بكام|كام|تكلف|تكلفة|price|cost/.test(s)) return 'رد تلقائي: الأسعار المعلنة: بورتفوليو 500 جنيه، متجر إلكتروني من 750 جنيه، وسيستم مخصص من 5000 جنيه. السعر لا يشمل الدومين. بنأكد باقي التفاصيل معاك هنا أو على واتساب ' + WA_NUM + '.';
      return 'رد تلقائي: وصلتنا رسالتك. هنرد عليك هنا. لو حابب تكلمنا مباشرة، واتساب ' + WA_NUM + '.';
    }
    function bubble(cls, text) { var p = document.createElement('p'); p.className = 'cb ' + cls; p.textContent = text; return p; }
    function render() {
      var note = msgs.querySelector('.chat-note');
      msgs.innerHTML = ''; if (note) msgs.appendChild(note);
      var vi = 0;
      serverList.forEach(function (m) {
        msgs.appendChild(bubble(m.from === 'owner' ? 'o' : 'v', m.msg));
        if (m.from !== 'owner') { vi++; acks.forEach(function (a) { if (a.k === vi) msgs.appendChild(bubble('o auto', a.msg)); }); }
      });
      pend.forEach(function (p) {
        var b = bubble('v', p.msg); if (p.fail) b.classList.add('fail'); msgs.appendChild(b);
        if (p.ack) msgs.appendChild(bubble('o auto', p.ack));
      });
      if (typingEl) msgs.appendChild(typingEl);
      msgs.scrollTop = msgs.scrollHeight;
    }
    function draw(list) {
      var v = list.filter(function (m) { return m.from !== 'owner'; }).length;
      pend = pend.filter(function (p) { if (!p.fail && v > p.base) { acks.push({ k: p.base + 1, msg: p.ack || autoReply(p.msg) }); return false; } return true; });
      // الرد التلقائي يتثبت مكانه بعد رسالة الزائر لما تظهر من الخادم
      if (v !== vcount || list.length !== serverList.length) { serverList = list; vcount = v; render(); }
    }
    function poll() {
      if (box.hidden || document.hidden) return Promise.resolve();
      if (Date.now() - last > 30 * 60 * 1000) { stop(); return Promise.resolve(); }
      return fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'chat_poll', sid: sid }) }).then(function (r) { return r.json(); }).then(function (d) { if (d && d.ok) draw(d.messages); }).catch(function () {});
    }
    function loop() { tmo = setTimeout(function () { poll().then(function () { if (tmo !== null) loop(); }); }, Date.now() < fastUntil ? 3000 : 10000); }
    function start() { stop(); poll().then(function () { loop(); }); }
    function stop() { if (tmo) clearTimeout(tmo); tmo = null; }
    fab.addEventListener('click', function () { box.hidden = !box.hidden; fab.setAttribute('aria-expanded', String(!box.hidden)); if (!box.hidden) { last = Date.now(); start(); setTimeout(function () { inp.focus(); }, 50); } else stop(); });
    $('#chatClose').addEventListener('click', function () { box.hidden = true; fab.setAttribute('aria-expanded', 'false'); stop(); fab.focus(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !box.hidden) { box.hidden = true; fab.setAttribute('aria-expanded', 'false'); stop(); fab.focus(); } });
    form.addEventListener('submit', function (e) {
      e.preventDefault(); var t = inp.value.trim(); if (!t) return;
      var item = { msg: t, base: vcount, fail: false, ack: '' }; pend.push(item);
      inp.value = ''; cst.textContent = ''; last = Date.now(); fastUntil = Date.now() + 3 * 60 * 1000;
      typingEl = document.createElement('p'); typingEl.className = 'cb o typing'; typingEl.setAttribute('aria-label', 'بنكتب...'); typingEl.innerHTML = '<i></i><i></i><i></i>';
      render();
      setTimeout(function () { typingEl = null; item.ack = autoReply(t); render(); }, 700);
      fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'chat_send', sid: sid, msg: t, name: $('#chatName').value, website: form.website.value }) })
        .then(function (r) { return r.json(); })
        .then(function (d) {
          if (d && d.ok) { start(); }
          else { item.fail = true; typingEl = null; render(); cst.textContent = d && d.error === 'rate' ? 'رسائل كتير. جرّب بعد شوية.' : 'مبعتتش. جرّب تاني أو كلمنا على واتساب.'; }
        })
        .catch(function () { item.fail = true; typingEl = null; render(); cst.textContent = 'مفيش اتصال. جرّب تاني.'; });
    });
  })();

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

  /* زر للأعلى */
  var totop = document.getElementById('totop');
  if (totop) {
    var onScrollTop = function () { totop.classList.toggle('show', window.scrollY > 600); };
    window.addEventListener('scroll', onScrollTop, { passive: true }); onScrollTop();
    totop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }); });
  }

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
