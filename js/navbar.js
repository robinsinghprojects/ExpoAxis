/**
 * =============================================================
 * navbar.js — ExpoAxis v2
 * Sticky navbar, mobile menu toggle, scroll-triggered states,
 * back-to-top button visibility.
 * =============================================================
 */

'use strict';

(function initNavbar() {
  var navbar     = document.getElementById('navbar');
  var hamburger  = document.getElementById('hamburger');
  var mobileMenu = document.getElementById('mobileMenu');
  var backToTop  = document.getElementById('backToTop');
  var mobileClose= document.getElementById('mobileClose');

  if (!navbar) return;

  // Keep the Services category dropdowns self-contained and dismissible.
  document.querySelectorAll('.nav-services-dropdown[open]').forEach(function(menu) {
    menu.open = false;
  });
  document.querySelectorAll('.mobile-services-dropdown').forEach(function(menu) {
    menu.addEventListener('toggle', function() {
      if (mobileMenu) mobileMenu.classList.toggle('has-services-submenu-open', menu.open);
    });
  });
  document.addEventListener('click', function(event) {
    document.querySelectorAll('.nav-services-dropdown[open]').forEach(function(menu) {
      if (!menu.contains(event.target)) menu.open = false;
    });
  });
  document.addEventListener('keydown', function(event) {
    if (event.key !== 'Escape') return;
    document.querySelectorAll('[data-services-dropdown][open]').forEach(function(menu) {
      menu.open = false;
    });
  });


  /* ----------------------------------------------------------
     SCROLL HANDLER
     Adds .scrolled to navbar at 40px and shows back-to-top.
     ---------------------------------------------------------- */
  function handleScroll() {
    var scrolled = window.scrollY > 40;
    navbar.classList.toggle('scrolled', scrolled);

    if (backToTop) {
      backToTop.classList.toggle('visible', window.scrollY > 500);
    }
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll(); // run once on load (handles refresh at scroll position)


  /* ----------------------------------------------------------
     HAMBURGER — toggle mobile menu
     ---------------------------------------------------------- */
  if (hamburger && mobileMenu) {

    hamburger.addEventListener('click', function() {
      var isOpen = mobileMenu.classList.contains('open');
      if (isOpen) {
        closeMobileMenu();
      } else {
        openMobileMenu();
      }
    });

    // Close button inside mobile menu
    if (mobileClose) {
      mobileClose.addEventListener('click', closeMobileMenu);
    }

    // Close when a mobile nav link is clicked
    document.querySelectorAll('.mobile-nav-link').forEach(function(link) {
      link.addEventListener('click', function() {
        // Only close if it's an anchor link on the same page
        if (link.getAttribute('href').startsWith('#')) {
          closeMobileMenu();
        }
      });
    });

    // Close on Escape key
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && mobileMenu.classList.contains('open')) {
        closeMobileMenu();
      }
    });

    // Keep Tab inside the open panel — the page behind it is hidden
    document.addEventListener('keydown', function(e) {
      if (e.key !== 'Tab' || !mobileMenu.classList.contains('open')) return;

      var focusable = Array.prototype.filter.call(
        mobileMenu.querySelectorAll('a[href], button:not([disabled]), .mobile-services-summary'),
        function(element) { return element.getClientRects().length > 0; }
      );
      if (!focusable.length) return;

      var first = focusable[0];
      var last  = focusable[focusable.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });
  }

  /**
   * Opens the mobile overlay menu.
   */
  function openMobileMenu() {
    mobileMenu.classList.add('open');
    mobileMenu.setAttribute('aria-hidden', 'false');
    hamburger.classList.add('active');
    hamburger.setAttribute('aria-expanded', 'true');
    hamburger.setAttribute('aria-label', 'Close menu');
    document.body.style.overflow = 'hidden';

    // Move focus into the panel so screen reader and keyboard users land there
    var first = mobileMenu.querySelector('.mobile-nav-link');
    if (first) first.focus();
  }

  /**
   * Closes the mobile overlay menu.
   */
  function closeMobileMenu() {
    var hadFocus = mobileMenu.contains(document.activeElement);

    mobileMenu.querySelectorAll('.mobile-services-dropdown[open]').forEach(function(menu) {
      menu.open = false;
    });
    mobileMenu.classList.remove('has-services-submenu-open');

    mobileMenu.classList.remove('open');
    mobileMenu.setAttribute('aria-hidden', 'true');
    hamburger.classList.remove('active');
    hamburger.setAttribute('aria-expanded', 'false');
    hamburger.setAttribute('aria-label', 'Open menu');
    document.body.style.overflow = '';

    // Never leave focus stranded inside the now-hidden panel
    if (hadFocus) hamburger.focus();
  }


  /* ----------------------------------------------------------
     BACK TO TOP BUTTON
     ---------------------------------------------------------- */
  if (backToTop) {
    backToTop.addEventListener('click', function() {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

})();
