/**
 * =============================================================
 * forms.js — ExpoAxis v2
 * FAQ accordion, contact form, newsletter, cookie banner.
 * =============================================================
 */

'use strict';

/* ============================================================
   FAQ ACCORDION
   One item open at a time. Clicking the open item closes it.
   ============================================================ */

/**
 * Toggles a FAQ accordion item open or closed.
 * @param {HTMLButtonElement} btn - The clicked .faq-question button
 */
function toggleFaq(btn) {
  var item   = btn.closest('.faq-item');
  var answer = item.querySelector('.faq-answer');
  var isOpen = item.classList.contains('active');

  // Close all items
  document.querySelectorAll('.faq-item').forEach(function(i) {
    i.classList.remove('active');
    i.querySelector('.faq-answer').style.maxHeight = null;
    i.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
  });

  // Open this one if it was closed
  if (!isOpen) {
    item.classList.add('active');
    answer.style.maxHeight = answer.scrollHeight + 'px';
    btn.setAttribute('aria-expanded', 'true');
  }
}


/* ============================================================
   CONTACT FORM — EmailJS browser delivery
   ============================================================ */
(function initContactForm() {
  var form = document.querySelector('.contact-form');
  if (!form) return;

  var status = form.querySelector('.form-success');
  var submitButton = form.querySelector('[type="submit"]');
  var digitalService = form.querySelector('#c-digital-service');
  var showName = form.querySelector('#c-show');
  var exhibitionFields = form.querySelector('[data-request-fields="exhibition"]');
  var digitalFields = form.querySelector('[data-request-fields="digital"]');
  var honeypot = form.querySelector('#c-website');
  var emailJsInitialized = false;

  var FALLBACK = {
    successMsg: 'Your enquiry has been sent. We will be in touch soon.',
    setupMsg: 'The contact form is being set up. Please contact us by phone or WhatsApp for now.',
    sendingMsg: 'Sending your enquiry…',
    networkError: 'We could not send your enquiry. Please try again or contact us by phone or WhatsApp.'
  };

  function msg(key) {
    var path = 'contact.form.' + key;
    var text = (window.I18n && window.I18n.t) ? window.I18n.t(path) : path;
    return text === path ? (FALLBACK[key] || '') : text;
  }

  function showMessage(text, isError) {
    if (!status) return;
    status.textContent = text;
    status.classList.toggle('form-error', !!isError);
    status.classList.add('show');
  }

  function updateRequestFields() {
    var selected = form.querySelector('input[name="request_type"]:checked');
    var isDigital = selected && selected.value === 'Digital services';
    [
      { element: exhibitionFields, visible: !isDigital },
      { element: digitalFields, visible: !!isDigital }
    ].forEach(function (item) {
      if (!item.element) return;
      item.element.classList.toggle('is-collapsed', !item.visible);
      item.element.setAttribute('aria-hidden', item.visible ? 'false' : 'true');
      item.element.inert = !item.visible;
    });
    if (showName) {
      showName.disabled = !!isDigital;
      showName.required = !isDigital;
      showName.setAttribute('aria-required', isDigital ? 'false' : 'true');
    }
    var size = form.querySelector('#c-size');
    if (size) size.disabled = !!isDigital;
    if (digitalService) {
      digitalService.disabled = !isDigital;
      digitalService.required = !!isDigital;
      digitalService.setAttribute('aria-required', isDigital ? 'true' : 'false');
    }
  }

  form.querySelectorAll('input[name="request_type"]').forEach(function (choice) {
    choice.addEventListener('change', updateRequestFields);
  });
  updateRequestFields();

  form.addEventListener('submit', async function(e) {
    e.preventDefault();
    if (!form.reportValidity()) return;

    if (honeypot && honeypot.value.trim()) {
      showMessage(msg('successMsg'), false);
      form.reset();
      updateRequestFields();
      return;
    }

    var config = window.EXPOAXIS_EMAILJS_CONFIG || {};
    var configured = config.publicKey && config.serviceId && config.templateId &&
      !/YOUR_|PASTE_/i.test(config.publicKey + config.serviceId + config.templateId);
    if (!configured) {
      showMessage(msg('setupMsg'), true);
      return;
    }
    if (!window.emailjs || typeof window.emailjs.sendForm !== 'function') {
      showMessage(msg('networkError'), true);
      return;
    }

    var submitLabel = submitButton ? (submitButton.querySelector('[data-i18n]') || submitButton) : null;
    var originalButtonText = submitLabel ? submitLabel.textContent : '';
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.setAttribute('aria-busy', 'true');
      if (submitLabel) submitLabel.textContent = msg('sendingMsg');
    }
    if (status) status.classList.remove('show', 'form-error');

    try {
      if (!emailJsInitialized) {
        window.emailjs.init({ publicKey: config.publicKey });
        emailJsInitialized = true;
      }
      await window.emailjs.sendForm(config.serviceId, config.templateId, form);
      form.reset();
      updateRequestFields();
      showMessage(msg('successMsg'), false);
    } catch (error) {
      console.error('EmailJS contact form submission failed:', error);
      showMessage(msg('networkError'), true);
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.removeAttribute('aria-busy');
        if (submitLabel) submitLabel.textContent = originalButtonText;
      }
    }
  });
})();


/* ============================================================
   NEWSLETTER FORM
   ============================================================ */
(function initNewsletterForm() {
  var form = document.querySelector('.newsletter-form');
  if (!form) return;

  form.addEventListener('submit', function(e) {
    e.preventDefault();
    var btn   = form.querySelector('[type="submit"]');
    var input = form.querySelector('input[type="email"]');
    var label = btn.querySelector('[data-i18n]') || btn;

    /* Swap only the label text and restore it afterwards — overwriting the
       whole button would drop its data-i18n binding for good. */
    var originalText = label.textContent;
    var done         = (window.I18n && window.I18n.t)
      ? window.I18n.t('blog.newsletterSubscribed')
      : 'Subscribed!';

    btn.disabled      = true;
    label.textContent = done;

    setTimeout(function() {
      input.value       = '';
      btn.disabled      = false;
      label.textContent = originalText;
    }, 3000);
  });
})();


/* ============================================================
   COOKIE CONSENT BANNER
   Shows 2 s after first visit; stores preference in localStorage.
   ============================================================ */

/** Hides the banner and saves acceptance to localStorage. */
function acceptCookies() {
  var banner = document.getElementById('cookieBanner');
  if (banner) banner.classList.remove('show');
  try { localStorage.setItem('expoaxis-cookies', 'accepted'); } catch(e) {}
}

/** Hides the banner and saves decline preference. */
function declineCookies() {
  var banner = document.getElementById('cookieBanner');
  if (banner) banner.classList.remove('show');
  try { localStorage.setItem('expoaxis-cookies', 'declined'); } catch(e) {}
}

(function initCookieBanner() {
  try {
    var pref = localStorage.getItem('expoaxis-cookies');
    if (pref) return; // already decided
  } catch(e) {}

  setTimeout(function() {
    var banner = document.getElementById('cookieBanner');
    if (banner) banner.classList.add('show');
  }, 2000);
})();


/* ============================================================
   PORTFOLIO FILTER
   ============================================================ */
(function initPortfolioFilter() {
  var filterBtns = document.querySelectorAll('.filter-btn');
  var cards      = document.querySelectorAll('.project-card[data-category]');

  if (!filterBtns.length || !cards.length) return;

  filterBtns.forEach(function(btn) {
    btn.addEventListener('click', function() {
      var filter = btn.getAttribute('data-filter');

      // Update active button
      filterBtns.forEach(function(b) { b.classList.remove('active'); });
      btn.classList.add('active');

      // Show / hide cards
      cards.forEach(function(card) {
        var cat    = card.getAttribute('data-category');
        var show   = filter === 'all' || cat === filter;
        card.style.display = show ? '' : 'none';
      });
    });
  });
})();
