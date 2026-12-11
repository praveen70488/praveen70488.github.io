// Clipbeam website menu: links in one row when they fit; otherwise behind the "Menu" button (a native popover).
// Measured, not a fixed breakpoint, so adding a link moves the switch point by itself.
(() => {
  const header = document.querySelector('header.top');
  if (!header) return;
  const inner = header.querySelector('.wrap');
  const menu = header.querySelector('.site-menu');
  const btn = header.querySelector('.menu-btn');
  if (!inner || !menu || !btn) return;
  // 11 Dec 2026: before this runs, CSS shows the row on wide screens (min-width 680px; the row needs about 665px), so the menu does not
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
})();
