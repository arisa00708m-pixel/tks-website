(() => {
  const gallery = document.querySelector('[data-lab-gallery]');
  if (!gallery || typeof HTMLDialogElement === 'undefined') return;
  const stage = gallery.querySelector('.lab-gallery-stage');
  const viewport = gallery.querySelector('[data-lab-window]');
  const track = viewport.firstElementChild;
  const cards = [...track.children];
  const dialog = gallery.parentElement.querySelector('.lab-dialog');
  const content = dialog.querySelector('.lab-dialog-content');
  const controls = gallery.querySelector('.lab-gallery-controls');
  const back = controls.querySelector('[data-lab-back]');
  const forward = controls.querySelector('[data-lab-forward]');
  const hint = controls.querySelector('.lab-gallery-hint');
  const pin = matchMedia('(min-width:761px) and (min-height:620px) and (prefers-reduced-motion:no-preference)');
  const reduce = matchMedia('(prefers-reduced-motion:reduce)');
  const touch = matchMedia('(max-width:760px)');
  const clamp = (x, hi) => Math.max(0, Math.min(hi, x));
  let max = 0, run = 0, frame = 0;
  const pinned = () => gallery.classList.contains('is-pinned');
  function progress() {
    const x = viewport.scrollLeft;
    back.disabled = x < 2;
    forward.disabled = x > max - 2;
    gallery.style.setProperty('--lab-progress', max ? String(x / max) : '0');
  }
  function paint() {
    frame = 0;
    if (pinned()) {
      const distance = clamp(-gallery.getBoundingClientRect().top, run);
      const next = distance * max / (run || 1);
      if (Math.abs(viewport.scrollLeft - next) > .5) viewport.scrollLeft = next;
    }
    progress();
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(paint);
  }
  function measure() {
    const prior = pinned();
    max = Math.max(0, track.scrollWidth - viewport.clientWidth);
    gallery.classList.toggle('is-pinned', pin.matches && max > 8);
    if (prior && !pinned()) viewport.scrollLeft = 0;
    if (pinned() && stage.offsetHeight > innerHeight) gallery.classList.remove('is-pinned');
    run = Math.round(max * 1.12);
    gallery.style.setProperty('--lab-run', run + 'px');
    gallery.style.setProperty('--lab-stage', stage.offsetHeight + 'px');
    controls.hidden = reduce.matches || max < 2;
    hint.firstChild.textContent = pinned() ? 'SCROLL ' : 'SLIDE ';
    schedule();
  }
  function go(x, behavior = 'smooth') {
    const target = clamp(x, max);
    if (pinned()) {
      window.scrollTo({top:window.scrollY + gallery.getBoundingClientRect().top + (target * run / (max || 1)), behavior});
    } else viewport.scrollTo({left:target, behavior});
  }
  function advance(direction) {
    const stride = cards[0].offsetWidth + (parseFloat(getComputedStyle(track).columnGap) || 0);
    go(viewport.scrollLeft + direction * stride);
  }
  back.addEventListener('click', () => advance(-1));
  forward.addEventListener('click', () => advance(1));
  viewport.addEventListener('scroll', progress, {passive:true});
  window.addEventListener('scroll', schedule, {passive:true});
  window.addEventListener('resize', measure, {passive:true});
  pin.addEventListener('change', measure);
  reduce.addEventListener('change', measure);
  touch.addEventListener('change', measure);
  if (document.fonts) document.fonts.ready.then(measure);
  track.addEventListener('focusin', event => {
    const card = event.target.closest('.lab-show-card');
    if (!card || !pinned() || !event.target.matches(':focus-visible')) return;
    const past = clamp(-gallery.getBoundingClientRect().top, run) * max / (run || 1);
    const right = card.offsetLeft + card.offsetWidth + 12;
    const left = card.offsetLeft - 12;
    if (right > past + viewport.clientWidth || left < past) go(right > past + viewport.clientWidth ? right - viewport.clientWidth : left, 'instant');
  });
  track.addEventListener('click', event => {
    const trigger = event.target.closest('[data-lab-open]');
    if (!trigger) return;
    const template = trigger.parentElement.querySelector('template');
    if (!template) return;
    content.replaceChildren(template.content.cloneNode(true));
    dialog.showModal();
  });
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  gallery.classList.add('is-enhanced');
  if ('IntersectionObserver' in window && !reduce.matches) {
    const reveal = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) {entry.target.classList.add('is-in'); reveal.unobserve(entry.target);} });
    },{root:viewport,threshold:.12});
    cards.forEach((card,i) => {card.style.setProperty('--lab-enter', (i % 2 * 100) + 'ms'); reveal.observe(card);});
  }
  measure();
})();
