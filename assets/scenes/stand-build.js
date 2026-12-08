// Scrolls the build from the empty footprint to the finished stand.
window.Scenes = window.Scenes || {};

window.Scenes['stand-build'] = function (root, options) {
  options = options || {};
  root.dataset.beat = '0';
  return Stage.scene(root, {
    hold: options.hold || 3,
    beats: 4,
    scrub: true,
    phone: 'same',
    build: function (timeline, context) {
      var q = context.q;
      function reveal(selector, position, duration) {
        timeline.fromTo(q(selector),
          { autoAlpha: 0, y: 30, scale: 0.96 },
          { autoAlpha: 1, y: 0, scale: 1, duration: duration, ease: 'none' },
          position
        );
      }

      reveal('.build-platform', 0.02, 0.16);
      reveal('.build-frame', 0.27, 0.17);
      reveal('.build-panels', 0.50, 0.16);
      reveal('.build-branding', 0.66, 0.13);
      reveal('.build-finish', 0.82, 0.15);
      timeline.to(q('.stand-build__art'), { y: -7, scale: 1.018, duration: 0.85, ease: 'none' }, 0.1);
    }
  });
};

Stage.init();
