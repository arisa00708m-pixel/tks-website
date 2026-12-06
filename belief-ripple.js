(() => {
  const rip = document.querySelector('.belief-ripple');
  if (!rip || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const section = rip.closest('.belief');
  if (!section) return;
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        rip.classList.add('is-active');
        observer.disconnect();
      }
    }, {threshold: .28});
    observer.observe(section);
  } else {
    rip.classList.add('is-active');
  }
})();
