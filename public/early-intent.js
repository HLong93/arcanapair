// Preserve an early click/tap on the prerendered sample CTA before React hydrates.
(() => {
  if (window.__apHydrated) return;
  const onClick = (event) => {
    if (window.__apHydrated) {
      document.removeEventListener('click', onClick, true);
      return;
    }
    const el =
      event.target instanceof Element
        ? event.target
        : event.target && event.target.parentElement;
    const target = el ? el.closest('.ap-sample-pair') : null;
    if (!target) return;
    window.__apEarlySampleClick = {
      trusted: Boolean(event.isTrusted),
      path: location.pathname,
    };
  };
  document.addEventListener('click', onClick, true);
})();
