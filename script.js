(function () {
  var modal = document.getElementById('modal');
  var player = document.getElementById('player');
  var title = document.getElementById('mtitle');
  var link = document.getElementById('mlink');
  function openVideo(id, t) {
    player.innerHTML = '';
    var f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?autoplay=1&rel=0&playsinline=1';
    f.title = t;
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.allowFullscreen = true;
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    player.appendChild(f);
    title.textContent = t;
    link.href = 'https://www.youtube.com/shorts/' + id;
    if (typeof modal.showModal === 'function') modal.showModal(); else modal.setAttribute('open', '');
  }
  function closeVideo() {
    player.innerHTML = '';
    if (modal.open) modal.close();
  }
  document.querySelectorAll('.thumb').forEach(function (b) {
    b.addEventListener('click', function () { openVideo(b.dataset.id, b.dataset.title); });
  });
  document.getElementById('mclose').addEventListener('click', closeVideo);
  modal.addEventListener('close', function () { player.innerHTML = ''; });
  modal.addEventListener('click', function (e) { if (e.target === modal) closeVideo(); });
})();
