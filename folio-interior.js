(() => {
  const root = document.querySelector('#main.folio-interior');
  if (!root) return;
  const respectsMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const zoom = root.querySelector('.field-map-toggle');
  if (zoom) {
    const viewport = document.getElementById(zoom.getAttribute('aria-controls'));
    zoom.hidden = false;
    zoom.addEventListener('click', () => {
      const enlarged = viewport.classList.toggle('is-zoomed');
      zoom.setAttribute('aria-pressed', String(enlarged));
      zoom.textContent = enlarged ? zoom.dataset.small : zoom.dataset.large;
      if (enlarged) {
        viewport.tabIndex = 0;
        viewport.setAttribute('role', 'region');
        viewport.setAttribute('aria-label', viewport.querySelector('img').alt);
      } else {
        viewport.removeAttribute('tabindex');
        viewport.removeAttribute('role');
        viewport.removeAttribute('aria-label');
      }
      viewport.scrollLeft = (viewport.scrollWidth - viewport.clientWidth) / 2;
    });
  }

  const links = [...root.querySelectorAll('.folio-chapters a')];
  const chapters = links.map(link => document.getElementById(link.hash.slice(1)));
  if (links.length) {
    let ticking = false;
    const update = () => {
      ticking = false;
      const readAt = Math.min(window.innerHeight * .36, 280);
      let current = null;
      chapters.forEach(section => {
        if (section && section.getBoundingClientRect().top <= readAt) current = section;
      });
      links.forEach((link, index) => {
        if (current && chapters[index] === current) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    };
    const schedule = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, {passive:true});
    window.addEventListener('resize', schedule);
  }

  if (!('IntersectionObserver' in window) || !Element.prototype.animate) return;
  const reveal = new IntersectionObserver(entries => {
    entries.forEach(({target, isIntersecting}) => {
      if (!isIntersecting) return;
      reveal.unobserve(target);
      if (respectsMotion.matches) return;
      const photo = target.querySelector('img');
      if (photo) {
        photo.animate([{transform:'scale(1.035)'},{transform:'scale(1)'}], {
          duration:850, easing:'cubic-bezier(.22,.68,.24,1)'
        });
      }
    });
  }, {threshold:.15});
  root.querySelectorAll('.folio-service-photo,.folio-about-photo,.folio-career-photo').forEach(el => reveal.observe(el));
})();
