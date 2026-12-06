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
  const horizon = chapter.querySelector('.sunrise-horizon');
  const shimmer = chapter.querySelector('.sunrise-horizon-shimmer');
  const sun = chapter.querySelector('.sunrise-sun');
  const halo = chapter.querySelector('.sunrise-halo');
  const wordmark = chapter.querySelector('.sunrise-wordmark');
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
    const progress = Math.max(0, Math.min(1, (top - chapter.getBoundingClientRect().top) / travel));
    const position = progress * (panels.length + 1);
    const step = Math.max(0, Math.min(panels.length, Math.floor(position)));
    show(step);
    // Option 2: the blue horizon draws first, then the sun rises, glows,
    // and resolves into the TK SYSTEMS logo. Fully scroll-linked and reversible.
    const clamp = v => Math.max(0, Math.min(1, v));
    const ease = v => { const t = clamp(v); return t*t*(3-2*t); };
    const line = ease(position / 1.35);
    const sunrise = ease((position - .75) / 1.65);
    const afterglow = ease((position - 2.05) / 1.1);
    const type = ease((position - 2.8) / .9);
    horizon.style.strokeDashoffset = String(100 - line * 100);
    shimmer.style.strokeDashoffset = String(100 - line * 100);
    shimmer.style.opacity = String(.07 + .42 * line);
    sun.style.transform = `translateY(${(1-sunrise)*65}px)`;
    sun.style.opacity = String(sunrise);
    halo.style.opacity = String(afterglow * .85);
    halo.style.transform = `scale(${.77 + afterglow*.23})`;
    wordmark.style.opacity = String(type);
    wordmark.style.transform = `translateY(${(1-type)*10}px)`;
    chapter.style.setProperty('--relation-copy-rise', (step < panels.length ? position - step : 0).toFixed(3));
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
