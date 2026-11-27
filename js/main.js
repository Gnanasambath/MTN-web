/* ==========================================================================
   MTN Techno Marketing — Site Scripts
   ========================================================================== */

document.addEventListener('DOMContentLoaded', function () {
 
 
  /* ---------- Homepage image slider ---------- */
  var slides = document.querySelectorAll('.image-slider .slide');
  if (slides.length > 1) {
    var current = 0;
    setInterval(function () {
      slides[current].classList.remove('active');
      current = (current + 1) % slides.length;
      slides[current].classList.add('active');
    }, 4000);
  }



  /* ---------- Nav dropdown (Products categories) ---------- */
  document.querySelectorAll('[data-dropdown]').forEach(function (item) {
    var toggle = item.querySelector('.dropdown-toggle');
    if (!toggle) return;
    toggle.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      var isOpen = item.classList.toggle('open');
      toggle.setAttribute('aria-expanded', isOpen);
      /* close any other open dropdowns */
      document.querySelectorAll('[data-dropdown].open').forEach(function (other) {
        if (other !== item) {
          other.classList.remove('open');
          var t = other.querySelector('.dropdown-toggle');
          if (t) t.setAttribute('aria-expanded', 'false');
        }
      });
    });
  });
  document.addEventListener('click', function (e) {
    document.querySelectorAll('[data-dropdown].open').forEach(function (item) {
      if (!item.contains(e.target)) {
        item.classList.remove('open');
        var t = item.querySelector('.dropdown-toggle');
        if (t) t.setAttribute('aria-expanded', 'false');
      }
    });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      document.querySelectorAll('[data-dropdown].open').forEach(function (item) {
        item.classList.remove('open');
      });
    }
  });

  /* ---------- WhatsApp float + greeting bubble: only show after scrolling
     past the first screen, so it never sits on top of hero text/buttons
     on short phones ---------- */
  var waFloat = document.querySelector('.whatsapp-float');
  var waBubble = document.querySelector('#waBubble');
  var waBubbleClose = document.querySelector('#waBubbleClose');
  var waBubbleDismissed = false;
  try { waBubbleDismissed = sessionStorage.getItem('waBubbleDismissed') === '1'; } catch (e) {}

  if (waFloat) {
    var waShow = function () {
      var pastFold = window.scrollY > window.innerHeight * 0.6;
      waFloat.classList.toggle('show', pastFold);
      if (waBubble && pastFold && !waBubbleDismissed) {
        waBubble.classList.add('show');
      } else if (waBubble) {
        waBubble.classList.remove('show');
      }
    };
    waShow();
    window.addEventListener('scroll', waShow, { passive: true });
  }
  if (waBubbleClose && waBubble) {
    waBubbleClose.addEventListener('click', function () {
      waBubble.classList.remove('show');
      waBubbleDismissed = true;
      try { sessionStorage.setItem('waBubbleDismissed', '1'); } catch (e) {}
    });
  }

  /* ---------- Exit-intent lead capture popup ---------- */
  var exitOverlay = document.querySelector('#exitModalOverlay');
  if (exitOverlay) {
    var EXIT_SUPPRESS_DAYS = 7;
    var exitShown = false;
    var canShowExit = function () {
      try {
        if (sessionStorage.getItem('exitPopupShownThisSession') === '1') return false;
        var until = localStorage.getItem('exitPopupSuppressedUntil');
        if (until && Date.now() < Number(until)) return false;
      } catch (e) {}
      return true;
    };
    var openExitModal = function () {
      if (exitShown || !canShowExit()) return;
      exitShown = true;
      exitOverlay.classList.add('open');
      document.body.style.overflow = 'hidden';
      try { sessionStorage.setItem('exitPopupShownThisSession', '1'); } catch (e) {}
    };
    var closeExitModal = function () {
      exitOverlay.classList.remove('open');
      document.body.style.overflow = '';
    };

    /* Desktop: mouse leaving toward the top of the window */
    document.addEventListener('mouseout', function (e) {
      if (!e.relatedTarget && e.clientY <= 0) openExitModal();
    });
    /* Touch devices don't have exit-intent — fall back to a time delay */
    setTimeout(openExitModal, 45000);

    exitOverlay.querySelectorAll('.modal-close').forEach(function (btn) {
      btn.addEventListener('click', closeExitModal);
    });
    exitOverlay.addEventListener('click', function (e) {
      if (e.target === exitOverlay) closeExitModal();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && exitOverlay.classList.contains('open')) closeExitModal();
    });
    var neverShow = exitOverlay.querySelector('#exitModalNeverShow');
    if (neverShow) {
      neverShow.addEventListener('click', function () {
        try {
          localStorage.setItem('exitPopupSuppressedUntil', String(Date.now() + EXIT_SUPPRESS_DAYS * 86400000));
        } catch (e) {}
        closeExitModal();
      });
    }
  }

  /* ---------- Mobile nav ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.querySelector('.main-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      nav.classList.toggle('open');
      var isOpen = nav.classList.contains('open');
      toggle.setAttribute('aria-expanded', isOpen);
      toggle.textContent = isOpen ? '\u2715' : '\u2630';
    });
    nav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        nav.classList.remove('open');
        toggle.textContent = '\u2630';
      });
    });
  }

  /* ---------- Mark active nav link ---------- */
  var path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.main-nav a[href]').forEach(function (a) {
    var href = a.getAttribute('href').split('/').pop();
    if (href === path) a.classList.add('active');
  });

  /* ---------- Optional Google Sheets / Excel Webhook URL ----------
     Paste your Google Apps Script Web App URL (see google-apps-script-excel.gs)
     below to automatically append every Contact / Enquiry submission as a row
     in a spreadsheet (which can be opened/downloaded as Excel .xlsx).
     Leave empty ('') to use Netlify Forms alone (exportable as CSV/Excel
     directly from the Netlify Dashboard -> Forms). ---------- */
  var SPREADSHEET_WEBHOOK_URL = '';

  /* ---------- Generic form validation & Netlify + Spreadsheet submission ---------- */
  document.querySelectorAll('form[data-validate]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var valid = true;
      form.querySelectorAll('[required]').forEach(function (input) {
        var field = input.closest('.field');
        var ok = input.value && input.value.trim().length > 0;
        if (input.type === 'email' && ok) {
          ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value);
        }
        if (input.type === 'tel' && ok) {
          ok = /^[\d\s()+\-]{7,}$/.test(input.value);
        }
        if (field) field.classList.toggle('invalid', !ok);
        if (!ok) valid = false;
      });
      if (!valid) {
        var firstInvalid = form.querySelector('.invalid input, .invalid select, .invalid textarea');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      var submitBtn = form.querySelector('button[type="submit"]');
      var originalBtnText = submitBtn ? submitBtn.textContent : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';
      }

      var formData = new FormData(form);
      if (!formData.get('form-name') && form.getAttribute('name')) {
        formData.set('form-name', form.getAttribute('name'));
      }

      var payloadObj = {
        submitted_at: new Date().toISOString(),
        form_name: formData.get('form-name') || 'enquiry',
        page_url: window.location.href
      };
      formData.forEach(function (value, key) {
        if (key !== 'bot-field' && key !== 'form-name') {
          payloadObj[key] = value;
        }
      });

      /* Save a local browser backup */
      try {
        var existing = JSON.parse(localStorage.getItem('mtn_enquiries_backup') || '[]');
        existing.push(payloadObj);
        localStorage.setItem('mtn_enquiries_backup', JSON.stringify(existing));
      } catch (err) {}

      var requests = [];
      /* 1. Submit to Netlify Forms */
      if (form.hasAttribute('data-netlify')) {
        requests.push(
          fetch('/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams(formData).toString()
          }).catch(function () {})
        );
      }

      /* 2. Optional: Submit to Google Sheets / Excel Webhook */
      if (SPREADSHEET_WEBHOOK_URL) {
        requests.push(
          fetch(SPREADSHEET_WEBHOOK_URL, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify(payloadObj)
          }).catch(function () {})
        );
      }

      Promise.all(requests).finally(function () {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalBtnText;
        }
        form.style.display = 'none';
        var success = form.parentElement.querySelector('.form-success');
        if (success) success.classList.add('show');
        form.reset();
      });
    });

    form.querySelectorAll('input,select,textarea').forEach(function (input) {
      input.addEventListener('input', function () {
        var field = input.closest('.field');
        if (field) field.classList.remove('invalid');
      });
    });
  });

  /* ---------- Prefill quote form from ?category= query param ---------- */
  var params = new URLSearchParams(window.location.search);
  var catParam = params.get('category');
  var catSelect = document.querySelector('#qCategory');
  if (catParam && catSelect) {
    Array.from(catSelect.options).forEach(function (opt) {
      if (opt.value === catParam) opt.selected = true;
    });
  }
  var productParam = params.get('product');
  var msgField = document.querySelector('#qMessage');
  if (productParam && msgField && !msgField.value) {
    msgField.value = 'Enquiry regarding: ' + productParam + '\n\n';
  }

  /* ---------- Product catalogue filter (products.html) ---------- */
  var chips = document.querySelectorAll('.filter-chip');
  var blocks = document.querySelectorAll('.product-category-block');
  if (chips.length && blocks.length) {
    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        chips.forEach(function (c) { c.classList.remove('active'); });
        chip.classList.add('active');
        var target = chip.getAttribute('data-target');
        blocks.forEach(function (block) {
          if (target === 'all' || block.getAttribute('data-cat') === target) {
            block.style.display = '';
          } else {
            block.style.display = 'none';
          }
        });
        if (target !== 'all') {
          var el = document.querySelector('.product-category-block[data-cat="' + target + '"]');
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
    /* Deep-link support: #category-id or ?category=category-id activates the matching chip.
       This must run AFTER the listeners above are attached, or the .click() below is a no-op
       — that ordering bug was why links like products.html#drills weren't filtering. */
    var deepLinkTarget = window.location.hash ? window.location.hash.replace('#', '') : params.get('category');
    if (deepLinkTarget) {
      var matchChip = document.querySelector('.filter-chip[data-target="' + deepLinkTarget + '"]');
      if (matchChip) matchChip.click();
    }
  }

  /* ---------- Product detail modal ---------- */
  var modal = document.querySelector('#productModal');
  if (modal) {
    var modalImg = modal.querySelector('.modal-img');
    var modalCat = modal.querySelector('.pc-cat');
    var modalTitle = modal.querySelector('h3');
    var modalEnquire = modal.querySelector('.modal-enquire');
    var modalClose = modal.querySelector('.modal-close');

    document.querySelectorAll('[data-view-product]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var name = btn.getAttribute('data-name');
        var cat = btn.getAttribute('data-cat-label');
        var img = btn.getAttribute('data-img');
        if (modalTitle) modalTitle.textContent = name;
        if (modalCat) modalCat.textContent = cat;
        if (modalImg) modalImg.src = img;
        if (modalEnquire) modalEnquire.href = 'quote.html?product=' + encodeURIComponent(name);
        modal.classList.add('open');
        document.body.style.overflow = 'hidden';
      });
    });
    function closeModal() {
      modal.classList.remove('open');
      document.body.style.overflow = '';
    }
    if (modalClose) modalClose.addEventListener('click', closeModal);
    modal.addEventListener('click', function (e) {
      if (e.target === modal) closeModal();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeModal();
    });
  }

  /* ---------- Footer year ---------- */
  var yearEl = document.querySelector('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

});
