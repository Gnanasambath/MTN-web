/* MTN Techno Marketing — futuristic layer scripts (scroll reveal, progress bar, card spotlight) */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Scroll progress bar ---------- */
  if (!reduce) {
    var bar = document.createElement('div');
    bar.className = 'fx-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
    var ticking = false;
    var update = function () {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(window.scrollY / h, 1) : 0) + ')';
      ticking = false;
    };
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  /* ---------- Scroll reveal ---------- */
  if (!reduce && 'IntersectionObserver' in window) {
    var targets = [
      '.section-head', '.split > *', '.cat-card', '.product-card', '.why-card',
      '.brand-grid > *', '.contact-grid > *', '.form-card', '.catalogue-card',
      '.cnc-inner > *', '.cta-strip-inner', '.product-category-block > h2',
      '.product-category-block > p', '.filter-bar'
    ];
    var els = document.querySelectorAll(targets.join(','));
    if (els.length) {
      document.documentElement.classList.add('fx');
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
      els.forEach(function (el) {
        var sibs = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
        el.style.setProperty('--d', (sibs % 4) * 90 + 'ms');
        el.setAttribute('data-fx', '');
        io.observe(el);
      });
      /* Safety net: never leave on-screen content hidden if the observer is slow */
      var sweep = function () {
        document.querySelectorAll('[data-fx]:not(.in)').forEach(function (el) {
          var r = el.getBoundingClientRect();
          if (r.top < window.innerHeight) el.classList.add('in');
        });
      };
      var sweepTimer = 0;
      window.addEventListener('scroll', function () {
        clearTimeout(sweepTimer);
        sweepTimer = setTimeout(sweep, 250);
      }, { passive: true });
      setTimeout(sweep, 1500);
    }
  }

  /* ---------- Card spotlight follows the pointer (mouse devices only) ---------- */
  if (window.matchMedia && window.matchMedia('(hover: hover)').matches) {
    var raf = 0;
    document.addEventListener('pointermove', function (ev) {
      var card = ev.target.closest && ev.target.closest('.cat-card, .product-card');
      if (!card || raf) return;
      raf = requestAnimationFrame(function () {
        var r = card.getBoundingClientRect();
        card.style.setProperty('--mx', (ev.clientX - r.left) + 'px');
        card.style.setProperty('--my', (ev.clientY - r.top) + 'px');
        raf = 0;
      });
    }, { passive: true });
  }
})();
