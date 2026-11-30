(() => {
  const cards = [...document.querySelectorAll('#labor .consult-topic')];
  if (!cards.length || !('IntersectionObserver' in window)) return;
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting || entry.intersectionRatio < .55 || !motion.matches) continue;
      entry.target.closest('.consult-topic').classList.add('is-gesturing');
      observer.unobserve(entry.target);
    }
  }, {threshold: .55});
  function sync() {
    observer.disconnect();
    if (!motion.matches) return;
    for (const card of cards) {
      if (!card.classList.contains('is-gesturing')) observer.observe(card.querySelector('.labor-motion-art'));
    }
  }
  motion.addEventListener('change', sync);
  sync();
})();
