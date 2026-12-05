(() => {
  const elements = document.querySelectorAll('[data-reveal]');
  if (!elements.length || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.06 });
  elements.forEach(element => {
    // Anything already in view remains visible when progressive enhancement starts.
    if (element.getBoundingClientRect().top < window.innerHeight) element.classList.add('is-visible');
    else observer.observe(element);
  });
  document.documentElement.classList.add('motion-ready');
})();
