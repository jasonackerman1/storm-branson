// Banner: a ballfield photo shows right away (CSS background). The video
// loads behind it and fades in only once it's actually playing, so the
// banner is never empty. If it never plays (Low Power Mode,
// blocked, slow connection), the photo just stays.
(function () {
  var media = document.getElementById('banner-media');
  var pageBg = document.getElementById('page-bg');
  var breakdown = document.querySelector('.roster-head');
  if (!media || !pageBg) return;

  // The background ends (fully faded) just above "The Breakdown". The cards
  // above it change height as data loads, so keep re-measuring.
  function sizeBg() {
    if (!breakdown) return;
    var top = breakdown.getBoundingClientRect().top - pageBg.offsetParent.getBoundingClientRect().top;
    pageBg.style.height = Math.max(200, Math.round(top - 8)) + 'px';
  }
  sizeBg();
  window.addEventListener('resize', sizeBg);
  window.addEventListener('load', sizeBg);
  if (window.ResizeObserver) new ResizeObserver(sizeBg).observe(document.querySelector('main') || document.body);

  // Keep the dashed route line level with the centers of the two logos.
  var route = document.querySelector('.route');
  var logos = document.querySelectorAll('.wordmark, .boa-logo');
  function alignRoute() {
    if (!route || logos.length < 2) return;
    var r = route.getBoundingClientRect();
    var a = logos[0].getBoundingClientRect(), b = logos[1].getBoundingClientRect();
    var logoMid = ((a.top + a.height / 2) + (b.top + b.height / 2)) / 2;
    route.style.setProperty('--route-offset', (r.top + r.height / 2 - logoMid).toFixed(1) + 'px');
  }
  alignRoute();
  window.addEventListener('resize', alignRoute);
  window.addEventListener('load', alignRoute);
  logos.forEach(function (img) { img.addEventListener('load', alignRoute); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(alignRoute);
  if (window.ResizeObserver && route) new ResizeObserver(alignRoute).observe(route.parentNode);

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var saveData = navigator.connection && navigator.connection.saveData;
  if (reduceMotion || saveData) return;

  // Generic ballfield footage (Mixkit, free, no credit needed), stored in the
  // repo. The Ballparks of America Vimeo video (1196142378) is on hold with the
  // Branson header; it's in git history if the trip comes back.
  var video = document.createElement('video');
  video.muted = true;
  video.defaultMuted = true;
  video.loop = true;
  video.autoplay = true;
  video.playsInline = true;
  video.setAttribute('muted', '');
  video.setAttribute('playsinline', '');
  video.setAttribute('aria-hidden', 'true');
  video.preload = 'auto';
  video.poster = 'media/banner.jpg?v=3';
  video.src = 'media/banner.mp4?v=3';
  // Fade in only once frames are moving, so the photo never flashes to black.
  video.addEventListener('timeupdate', function onTime() {
    if (video.currentTime > 0.25) { media.classList.add('video-on'); video.removeEventListener('timeupdate', onTime); }
  });
  media.appendChild(video);
  var p = video.play();
  if (p && p.catch) p.catch(function () {});
})();
