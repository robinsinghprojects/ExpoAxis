/**
 * =============================================================
 * animations.js — ExpoAxis v2
 * IntersectionObserver scroll reveals + animated counters.
 * =============================================================
 */

'use strict';

(function initAnimations() {

  /* ----------------------------------------------------------
     SCROLL REVEAL
     Watches elements with .reveal / .reveal-left / .reveal-right
     / .reveal-scale and adds .visible when they enter viewport.
     ---------------------------------------------------------- */
  var revealObs = new IntersectionObserver(
    function(entries) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObs.unobserve(entry.target); // fire once
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  document
    .querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale')
    .forEach(function(el) { revealObs.observe(el); });


  /* ----------------------------------------------------------
     ANIMATED COUNTERS
     Elements with data-count="N" count from 0 → N when 50%
     visible. Appends any text in data-suffix after the number.
     ---------------------------------------------------------- */

  /**
   * Animates a single counter element from 0 to target.
   * @param {HTMLElement} el     - The element to animate
   * @param {number}      target - The final count value
   */
  function animateCounter(el, target) {
    var suffix   = el.getAttribute('data-suffix') || '';
    var duration = 1600;  // ms
    var start    = null;

    function step(timestamp) {
      if (!start) start = timestamp;
      var progress = Math.min((timestamp - start) / duration, 1);
      // Ease-out cubic
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target) + suffix;
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  var counterObs = new IntersectionObserver(
    function(entries) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) {
          var el     = entry.target;
          var target = parseInt(el.getAttribute('data-count'), 10);
          if (!isNaN(target)) {
            animateCounter(el, target);
          }
          counterObs.unobserve(el);
        }
      });
    },
    { threshold: 0.5 }
  );

  document
    .querySelectorAll('[data-count]')
    .forEach(function(el) { counterObs.observe(el); });

})();
