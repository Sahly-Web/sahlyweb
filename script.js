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
    rail.innerHTML = list.map(function (v) {
      return '<article class="vid"><button type="button" class="thumb" data-id="' + esc(v.id) + '" data-title="' + esc(v.title) + '" aria-label="شغّل الفيديو: ' + esc(v.title) + '"><img src="https://i.ytimg.com/vi/' + esc(v.id) + '/hqdefault.jpg" alt="" loading="lazy" width="270" height="480"><span class="play" aria-hidden="true">▶</span></button><h3>' + esc(v.title) + '</h3><span class="date">' + ago(v.published) + '</span></article>';
    }).join('');
  }
  // أحدث الفيديوهات من قناة يوتيوب (بدون تعديل يدوي). لو الخادم مش متاح بتفضل القائمة الموجودة في الصفحة.
  fetch(API + '?action=videos').then(function (r) { return r.json(); }).then(function (d) { if (d && d.ok) renderVideos(d.videos); }).catch(function () {});
  function slide(dir) { rail.scrollBy({ left: dir * -(rail.clientWidth * 0.8), behavior: 'smooth' }); }
  $('#vnext').addEventListener('click', function () { slide(1); });
  $('#vprev').addEventListener('click', function () { slide(-1); });

  /* ---------- تبديل الكلمة (من غير كتابة حرف حرف عشان ما تتقطعش) ---------- */
  var words = ['موقع', 'متجر إلكتروني', 'سيستم', 'بورتفوليو'], wi = 0, tEl = $('#typed');
  tEl.textContent = words[0];
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    setInterval(function () { wi = (wi + 1) % words.length; tEl.textContent = words[wi]; }, 2400);
  }
  /* قايمة الموبايل + زر الشات في الشريط السفلي */
  var bg = $('#burger'), topEl = $('#top');
  if (bg) {
    bg.addEventListener('click', function () { var o = topEl.classList.toggle('open'); bg.setAttribute('aria-expanded', o); });
    document.querySelectorAll('#mainNav a').forEach(function (a) { a.addEventListener('click', function () { topEl.classList.remove('open'); bg.setAttribute('aria-expanded', 'false'); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { topEl.classList.remove('open'); bg.setAttribute('aria-expanded', 'false'); } });
  }
  var mbChat = $('#mbChat'); if (mbChat) mbChat.addEventListener('click', function () { $('#chatFab').click(); });

  /* ---------- ظهور تدريجي + شريط التقدم + الهيدر ---------- */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.08 }) : null;
  document.querySelectorAll('.reveal').forEach(function (el) { if (io) io.observe(el); else el.classList.add('in'); });
  var prog = $('#progress'), top = $('#top'), totop = $('#totop');
  function onScroll() {
    var h = document.documentElement, max = h.scrollHeight - h.clientHeight;
    prog.style.transform = 'scaleX(' + (max > 0 ? h.scrollTop / max : 0) + ')';
    top.classList.toggle('stuck', h.scrollTop > 10);
    totop.classList.toggle('show', h.scrollTop > 600);
  }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  totop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });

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
      var svc = { portfolio: 'بورتفوليو / موقع شخصي (500 جنيه)', store: 'متجر إلكتروني (750 جنيه)', system: 'سيستم مخصص (من 5000 جنيه)' }[body.service] || body.service;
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
    function draw(list) {
      if (list.length === seen) return; seen = list.length;
      var note = msgs.querySelector('.chat-note');
      msgs.innerHTML = ''; if (note) msgs.appendChild(note);
      list.forEach(function (m) { var p = document.createElement('p'); p.className = 'cb ' + (m.from === 'owner' ? 'o' : 'v'); p.textContent = m.msg; msgs.appendChild(p); });
      msgs.scrollTop = msgs.scrollHeight;
    }
    function poll() {
      if (box.hidden || document.hidden) return;
      if (Date.now() - last > 30 * 60 * 1000) { stop(); return; }
      fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'chat_poll', sid: sid }) }).then(function (r) { return r.json(); }).then(function (d) { if (d && d.ok) draw(d.messages); }).catch(function () {});
    }
    function start() { stop(); poll(); timer = setInterval(poll, 10000); }
    function stop() { if (timer) clearInterval(timer); timer = null; }
    msgs.insertAdjacentHTML('beforeend', '');
    fab.addEventListener('click', function () { box.hidden = !box.hidden; fab.setAttribute('aria-expanded', String(!box.hidden)); if (!box.hidden) { last = Date.now(); start(); setTimeout(function () { inp.focus(); }, 50); } else stop(); });
    $('#chatClose').addEventListener('click', function () { box.hidden = true; fab.setAttribute('aria-expanded', 'false'); stop(); fab.focus(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !box.hidden) { box.hidden = true; fab.setAttribute('aria-expanded', 'false'); stop(); fab.focus(); } });
    form.addEventListener('submit', function (e) {
      e.preventDefault(); var t = inp.value.trim(); if (!t) return;
      $('#chatSend').disabled = true; cst.textContent = '';
      fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'chat_send', sid: sid, msg: t, name: $('#chatName').value, website: form.website.value }) })
        .then(function (r) { return r.json(); })
        .then(function (d) { if (d && d.ok) { inp.value = ''; last = Date.now(); seen = -1; poll(); } else cst.textContent = d && d.error === 'rate' ? 'رسائل كتير. جرّب بعد شوية.' : 'مبعتتش. جرّب تاني أو كلمنا على واتساب.'; })
        .catch(function () { cst.textContent = 'مفيش اتصال. جرّب تاني.'; })
        .then(function () { $('#chatSend').disabled = false; });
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
