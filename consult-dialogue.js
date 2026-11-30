(() => {
  const scene = document.querySelector('[data-consult-dialogue]');
  if (!scene) return;
  const replay = scene.querySelector('.consult-dialogue-replay');
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  let observer;
  function play() {
    if (!motion.matches) return;
    observer?.disconnect();
    scene.classList.remove('is-playing');
    // Restart the scene on replay without moving keyboard focus.
    void scene.offsetWidth;
    scene.classList.add('is-playing');
    replay.hidden = false;
  }
  function initialize() {
    observer?.disconnect();
    scene.classList.remove('is-playing');
    replay.hidden = true;
    if (!motion.matches) {
      delete scene.dataset.ready;
      return;
    }
    scene.dataset.ready = '';
    if (!('IntersectionObserver' in window)) {
      play();
      return;
    }
    observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) play();
    }, {threshold: .4});
    observer.observe(scene);
  }
  replay.addEventListener('click', play);
  motion.addEventListener('change', initialize);
  initialize();
})();
