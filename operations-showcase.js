(() => {
  // Native <details> preserves all content and keyboard interaction without JS.
  document.querySelectorAll('[data-operations-showcase]').forEach(section => {
    const services = [...section.querySelectorAll('[data-ops-service]')];
    const image = section.querySelector('[data-ops-visual]');
    const caption = section.querySelector('[data-ops-caption]');
    const media = section.querySelector('.ops-media');
    let imageVersion = 0;
    let transitionTimer;

    function updateVisual(service) {
      const title = service.querySelector('h3')?.textContent?.trim();
      if (caption && title) caption.textContent = title;
      if (!image || !media) return;
      const version = ++imageVersion;
      clearTimeout(transitionTimer);
      media.removeAttribute('data-changing');
      const sourceImage = service.querySelector('[data-ops-source]');
      const source = sourceImage?.getAttribute('src');
      const description = sourceImage?.getAttribute('alt');
      if (!source || image.getAttribute('src') === source) {
        if (description !== null && description !== undefined) image.alt = description;
        return;
      }
      const next = new Image();
      next.onload = () => {
        if (version !== imageVersion) return;
        clearTimeout(transitionTimer);
        media.setAttribute('data-changing', '');
        transitionTimer = window.setTimeout(() => {
          image.src = source;
          image.alt = description || '';
          media.removeAttribute('data-changing');
        }, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 130);
      };
      // A missing optional image leaves the current visual and content intact.
      next.src = source;
    }

    services.forEach(service => {
      service.addEventListener('toggle', () => {
        if (!service.open) return;
        // Fallback for browsers that do not support exclusive details[name].
        services.forEach(other => { if (other !== service) other.open = false; });
        updateVisual(service);
      });
    });
    function refreshActiveService() {
      const active = services.find(service => service.open);
      if (active) updateVisual(active);
    }
    document.addEventListener('8oclock-content-updated', refreshActiveService);
    refreshActiveService();
  });
})();
