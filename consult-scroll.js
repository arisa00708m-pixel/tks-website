(() => {
  const chapter = document.querySelector('[data-consult-story]');
  if (!chapter) return;
  const stage = chapter.querySelector('.consult-story-stage');
  const overview = chapter.querySelector('.consult-story-overview');
  const number = chapter.querySelector('.consult-story-number');
  const panels = [...chapter.querySelectorAll('[data-consult-panel]')];
  const marks = [...chapter.querySelectorAll('.consult-story-index span')];
  const skip = chapter.querySelector('.consult-story-skip');
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const angles = [0, 78, 153, 231];
  let frame = 0, previous = -1, travel = 0, top = 16, active = false;

  function show(step) {
    if (previous === step) return;
    previous = step;
    chapter.dataset.step = step;
    panels.forEach((panel, i) => panel.classList.toggle('is-current', step === i));
    marks.forEach((mark, i) => {
      mark.classList.toggle('is-current', step === i);
      mark.classList.toggle('is-done', step > i);
    });
    if (step < panels.length) {
      number.textContent = String(step + 1).padStart(2, '0');
      chapter.style.setProperty('--story-angle', angles[step] + 'deg');
    }
  }

  function sync() {
    frame = 0;
    if (!active) return;
    const progress = (top - chapter.getBoundingClientRect().top) / travel;
    show(Math.max(0, Math.min(panels.length, Math.floor(progress * (panels.length + 1)))));
  }
  function schedule() {
    if (active && !frame) frame = requestAnimationFrame(sync);
  }

  function measure() {
    if (!motion.matches || innerHeight < 470) {
      active = false;
      delete chapter.dataset.enhanced;
      return;
    }
    chapter.dataset.enhanced = '';
    const height = stage.offsetHeight;
    if (height > innerHeight - 26) {
      active = false;
      delete chapter.dataset.enhanced;
      return;
    }
    active = true;
    top = Math.max(13, Math.round((innerHeight - height) * .43));
    travel = Math.round(Math.max(950, Math.min(innerHeight * 1.55, 1580)));
    chapter.style.setProperty('--story-top', top + 'px');
    chapter.style.setProperty('--story-height', height + 'px');
    chapter.style.setProperty('--story-travel', travel + 'px');
    sync();
  }

  function goToOverview(behavior) {
    if (!active) return;
    const start = window.scrollY + chapter.getBoundingClientRect().top - top;
    window.scrollTo({top:start + travel * .85, behavior});
  }
  skip.addEventListener('click', () => goToOverview('smooth'));
  overview.addEventListener('focusin', () => {
    if (active && previous !== panels.length) goToOverview('instant');
  });
  window.addEventListener('scroll', schedule, {passive:true});
  window.addEventListener('resize', measure, {passive:true});
  motion.addEventListener('change', measure);
  if (document.fonts) document.fonts.ready.then(measure);
  measure();
})();
