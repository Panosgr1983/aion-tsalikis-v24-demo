/* HERO SLIDER — four illustrative automotive bodywork photographs.
   Autoplay 7s; pause on hover/focus; swipe; buttons; reduced-motion support. */
(function () {
  'use strict';
  var root = document.getElementById('heroSlider');
  if (!root) return;
  var slides = Array.prototype.slice.call(root.querySelectorAll('.hslide'));
  var dots = Array.prototype.slice.call(root.querySelectorAll('.hdots button'));
  var prevBtn = root.querySelector('.hprev');
  var nextBtn = root.querySelector('.hnext');
  if (slides.length < 2 || dots.length !== slides.length) return;

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var idx = 0, timer = null, paused = false, pointerInside = false, focusInside = false;
  var INTERVAL = 7000;

  function render() {
    slides.forEach(function (slide, i) {
      var active = i === idx;
      slide.classList.toggle('is-active', active);
      slide.setAttribute('aria-hidden', active ? 'false' : 'true');
      slide.inert = !active;
    });
    dots.forEach(function (dot, i) {
      dot.setAttribute('aria-pressed', i === idx ? 'true' : 'false');
    });
  }
  function stop() { if (timer) { clearInterval(timer); timer = null; } }
  function shouldPause() { return paused || pointerInside || focusInside || document.hidden; }
  function start() {
    stop();
    if (reduceMotion.matches || shouldPause()) return;
    timer = setInterval(function () { idx = (idx + 1) % slides.length; render(); }, INTERVAL);
  }
  function show(n, userAction) {
    idx = (n + slides.length) % slides.length;
    render();
    if (userAction) start();
  }
  if (prevBtn) prevBtn.addEventListener('click', function () { show(idx - 1, true); });
  if (nextBtn) nextBtn.addEventListener('click', function () { show(idx + 1, true); });
  dots.forEach(function (dot, i) { dot.addEventListener('click', function () { show(i, true); }); });

  root.addEventListener('mouseenter', function () { pointerInside = true; stop(); });
  root.addEventListener('mouseleave', function () { pointerInside = false; start(); });
  root.addEventListener('focusin', function () { focusInside = true; stop(); });
  root.addEventListener('focusout', function (e) {
    if (!root.contains(e.relatedTarget)) { focusInside = false; start(); }
  });
  document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });
  if (reduceMotion.addEventListener) reduceMotion.addEventListener('change', start);

  document.addEventListener('keydown', function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
    var r = root.getBoundingClientRect();
    if (!(r.bottom > 100 && r.top < window.innerHeight * .75)) return;
    if (e.key === 'ArrowRight') { show(idx + 1, true); }
    if (e.key === 'ArrowLeft') { show(idx - 1, true); }
  });

  var sx = 0, sy = 0, tracking = false;
  root.addEventListener('touchstart', function (e) {
    if (e.touches.length !== 1) return;
    sx = e.touches[0].clientX; sy = e.touches[0].clientY; tracking = true;
  }, { passive: true });
  root.addEventListener('touchend', function (e) {
    if (!tracking) return;
    tracking = false;
    var dx = e.changedTouches[0].clientX - sx;
    var dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) show(idx + (dx < 0 ? 1 : -1), true);
  }, { passive: true });

  render(); start();
})();
