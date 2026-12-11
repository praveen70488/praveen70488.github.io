// Screenhow website: screenshot sliders. Native scroll-snap track; Previous/Next and dot buttons; the current
// screen is announced after scrolling settles. Without this script the track still scrolls and snaps.
(() => {
  document.querySelectorAll('.carousel').forEach((car) => {
    const track = car.querySelector('.c-track');
    const slides = [...track.children];
    const prev = car.querySelector('[data-dir="prev"]');
    const next = car.querySelector('[data-dir="next"]');
    const status = car.querySelector('[role="status"]');
    const box = car.querySelector('.c-markers');
    let pending = null;   // slide a click is scrolling to
    let settled = 0;
    let raf = 0;
    let timer = 0;
    const left = (s) => s.offsetLeft - (track.clientWidth - s.offsetWidth) / 2;
    const nearest = () => {
      let best = 0, dist = Infinity;
      slides.forEach((s, i) => { const d = Math.abs(left(s) - track.scrollLeft); if (d < dist) { dist = d; best = i; } });
      return best;
    };
    const dots = slides.map((s, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', s.dataset.markerName || `Show screen ${i + 1}`);
      b.addEventListener('click', () => go(i));
      box.append(b);
      return b;
    });
    const mark = (i) => dots.forEach((b, j) => b.setAttribute('aria-current', j === i ? 'true' : 'false'));
    function settle() {
      pending = null;
      const i = nearest();
      mark(i);
      const atStart = i === 0, atEnd = i === slides.length - 1;
      const had = document.activeElement;   // a button about to be disabled hands focus to the other one
      prev.disabled = atStart;
      next.disabled = atEnd;
      if (atStart && had === prev && !next.disabled) next.focus();
      if (atEnd && had === next && !prev.disabled) prev.focus();
      if (i !== settled) { status.textContent = `Screen ${i + 1} of ${slides.length}`; settled = i; }
    }
    function go(i) {
      i = Math.max(0, Math.min(slides.length - 1, i));
      pending = i;
      mark(i);
      const x = left(slides[i]);
      if (Math.abs(track.scrollLeft - x) < 1) { settle(); return; }
      track.scrollTo({ left: x });   // smooth only when reduced motion is not asked for (CSS)
    }
    prev.addEventListener('click', () => go((pending ?? nearest()) - 1));
    next.addEventListener('click', () => go((pending ?? nearest()) + 1));
    const hasEnd = 'onscrollend' in window;
    track.addEventListener('scroll', () => {
      if (pending === null && !raf) raf = requestAnimationFrame(() => { raf = 0; mark(nearest()); });
      if (!hasEnd) { clearTimeout(timer); timer = setTimeout(settle, 120); }
    }, { passive: true });
    if (hasEnd) track.addEventListener('scrollend', settle);
    mark(0);
    prev.disabled = true;
    next.disabled = slides.length < 2;
  });
})();
