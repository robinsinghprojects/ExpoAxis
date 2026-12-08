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
   CONTACT FORM — mail app handoff (no API)
   Opens the visitor's default email app with the form details.
   The visitor must press Send in their email app.
   ============================================================ */
(function initContactForm() {
  var form = document.querySelector('.contact-form');
  if (!form) return;

  /* Feedback copy lives in js/i18n.js under contact.form.* so the messages
     follow the active language. I18n.t() returns the key on a miss, so fall
     back to English rather than printing a raw key at the user. */
  var FALLBACK = {
    successMsg: 'Your email app should open with the message. Press Send there. If it does not open, email:'
  };

  function msg(key) {
    var path = 'contact.form.' + key;
    var text = (window.I18n && window.I18n.t) ? window.I18n.t(path) : path;
    if (text === path) text = FALLBACK[key];
    return text;
  }

  form.addEventListener('submit', function(e) {
    e.preventDefault();

    var data = new FormData(form);
    var recipient = 'robin.singh@expoaxis.com';
    var name = (data.get('name') || '').toString().trim();
    var subject = 'ExpoAxis website enquiry' + (name ? ' - ' + name : '');
    var fields = [
      ['Name', 'name'],
      ['Company', 'company'],
      ['Email', 'email'],
      ['Phone', 'phone'],
      ['Show / event', 'show'],
      ['Stand size', 'size']
    ];
    var lines = fields.map(function(field) {
      var value = (data.get(field[1]) || '').toString().trim();
      return field[0] + ': ' + (value || '—');
    });
    lines.push('', 'Project details:', (data.get('message') || '').toString().trim());

    var mailto = 'mailto:' + recipient +
      '?subject=' + encodeURIComponent(subject) +
      '&body=' + encodeURIComponent(lines.join('\n'));
    var success = form.querySelector('.form-success');

    if (success) {
      success.classList.remove('form-error');
      success.classList.add('show');
      success.replaceChildren();
      var icon = document.createElement('i');
      icon.className = 'fas fa-envelope-open-text';
      icon.setAttribute('aria-hidden', 'true');
      icon.style.cssText = 'color:var(--orange);margin-right:8px;';
      success.appendChild(icon);
      success.appendChild(document.createTextNode(msg('successMsg') + ' '));
      var emailLink = document.createElement('a');
      emailLink.href = mailto;
      emailLink.textContent = recipient;
      success.appendChild(emailLink);
    }

    window.location.href = mailto;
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
