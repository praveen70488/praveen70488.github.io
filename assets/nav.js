// Clipbeam website menu: links in one row when they fit; otherwise behind the "Menu" button (a native popover).
// Measured, not a fixed breakpoint, so adding a link moves the switch point by itself.
(() => {
  const header = document.querySelector('header.top');
  if (!header) return;
  const inner = header.querySelector('.wrap');
  const menu = header.querySelector('.site-menu');
  const btn = header.querySelector('.menu-btn');
  if (!inner || !menu || !btn) return;
  // 11 Dec 2026: before this runs, CSS shows the row on wide screens (min-width 790px; the row needs about 780px with the theme switch; was 680px), so the menu does not
  // jump from the Menu button to the row on every page load; this script only corrects the guess.
  const native = Object.prototype.hasOwnProperty.call(HTMLElement.prototype, 'popover');
  const isOpen = () => (native ? menu.matches(':popover-open') : menu.classList.contains('open'));
  const close = () => { if (native) { if (isOpen()) menu.hidePopover(); } else { menu.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); } };
  let lastW = 0;
  function layout() {
    const w = inner.clientWidth;
    const wasWide = header.classList.contains('is-wide');
    if (!wasWide && w <= lastW) { lastW = w; return; }   // collapsed: measure again only when the header got wider
    const open = isOpen();
    header.classList.add('is-measuring', 'is-wide');
    header.classList.remove('is-narrow');
    menu.removeAttribute('popover');
    const fits = inner.scrollWidth <= inner.clientWidth;
    if (!fits) {
      header.classList.remove('is-wide');
      header.classList.add('is-narrow');
      menu.setAttribute('popover', 'auto');
      if (open && native) menu.showPopover();
    }
    requestAnimationFrame(() => header.classList.remove('is-measuring'));
    lastW = w;
  }
  // Browsers without the popover feature: a plain show/hide toggle
  if (!native) btn.addEventListener('click', () => { const o = menu.classList.toggle('open'); btn.setAttribute('aria-expanded', String(o)); });
  // a link to a section of the same page: close the menu so the section is not covered
  menu.addEventListener('click', (e) => { if (e.target.closest('a') && !header.classList.contains('is-wide')) close(); });
  new ResizeObserver(layout).observe(inner);
  layout();

  // 11 Dec 2026: on a page whose sections the menu links to (#features, #plans), highlight the section on screen,
  // so "Features" or "Pricing" lights up after a click instead of "Home" staying lit. Home keeps aria-current="page".
  const norm = (p) => p.replace(/index\.html$/, '');
  const secs = [...menu.querySelectorAll('a[href*="#"]')].map((a) => {
    const u = new URL(a.href, location.href);
    return norm(u.pathname) === norm(location.pathname) ? [a, document.getElementById(decodeURIComponent(u.hash.slice(1)))] : null;
  }).filter((x) => x && x[1]);
  if (secs.length) {
    let tick = 0;
    const spy = () => {
      tick = 0;
      const line = header.offsetHeight + 48;   // just under the sticky menu
      let cur = null;
      for (const [a, sec] of secs) { const r = sec.getBoundingClientRect(); if (r.top <= line && r.bottom > line) cur = a; }
      for (const [a] of secs) { if (a === cur) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current'); }
    };
    addEventListener('scroll', () => { if (!tick) tick = requestAnimationFrame(spy); }, { passive: true });
    addEventListener('hashchange', spy);
    spy();
  }
})();
