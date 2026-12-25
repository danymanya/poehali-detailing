(() => {
  const section = document.getElementById('services');
  if (!section) return;
  const track = section.querySelector('#services-carousel');
  const cards = [...track.querySelectorAll('.service')];
  const prev = section.querySelector('.services-prev');
  const next = section.querySelector('.services-next');
  const count = section.querySelector('.services-count');
  const progress = section.querySelector('.services-trackline span');
  if (!cards.length || !prev || !next) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const fmt = n => String(n).padStart(2, '0');
  function edges() {
    const rect = track.getBoundingClientRect();
    const visible = cards.map((card, i) => {
      const r = card.getBoundingClientRect();
      return Math.min(r.right, rect.right) - Math.max(r.left, rect.left) > r.width * .55 ? i + 1 : 0;
    }).filter(Boolean);
    return visible.length ? [visible[0], visible.at(-1), visible.length] : [1, 1, 1];
  }
  function update() {
    const max = Math.max(0, track.scrollWidth - track.clientWidth);
    const [first, last, visible] = edges();
    count.innerHTML = (first === last ? fmt(first) : fmt(first) + '–' + fmt(last)) + ' <span>/ ' + fmt(cards.length) + '</span>';
    prev.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft >= max - 2;
    const width = Math.max(100 * visible / cards.length, 100 / cards.length);
    progress.style.width = width + '%';
    progress.style.transform = 'translateX(' + (max ? track.scrollLeft / max * (100 - width) / width * 100 : 0) + '%)';
  }
  function move(direction) {
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    track.scrollBy({left: direction * (cards[0].getBoundingClientRect().width + gap), behavior: reduce.matches ? 'auto' : 'smooth'});
  }
  prev.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  track.addEventListener('keydown', e => {
    if (e.target !== track || !['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
    e.preventDefault();
    if (e.key === 'Home' || e.key === 'End') track.scrollTo({left: e.key === 'Home' ? 0 : track.scrollWidth, behavior: reduce.matches ? 'auto' : 'smooth'});
    else move(e.key === 'ArrowRight' ? 1 : -1);
  });
  let raf = 0;
  track.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; update(); }); }, {passive:true});
  if ('ResizeObserver' in window) new ResizeObserver(update).observe(track);
  else window.addEventListener('resize', update);
  update();
})();
