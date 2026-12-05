(() => {
  const page = document.querySelector('.folio-interior');
  if (!page) return;

  const clock = page.querySelector('[data-folio-time]');
  if (clock && 'Intl' in window) {
    const format = new Intl.DateTimeFormat(document.documentElement.lang === 'ar' ? 'ar-SA' : 'en-GB', {
      hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Riyadh'
    });
    const refresh = () => { clock.textContent = format.format(new Date()); };
    refresh();
    let timer = window.setInterval(refresh, 30000);
    document.addEventListener('visibilitychange', () => {
      window.clearInterval(timer);
      if (!document.hidden) {
        refresh();
        timer = window.setInterval(refresh, 30000);
      }
    });
  }

  if (!('IntersectionObserver' in window)) return;

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const canAnimate = typeof Element.prototype.animate === 'function';
  const reveal = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue;
      reveal.unobserve(target);
      if (motion.matches || !canAnimate) continue;
      const dial = target.querySelector('.folio-dial b');
      if (dial) dial.animate([{transform:'rotate(201deg)'},{transform:'rotate(240deg)'}], {
        duration:850, easing:'cubic-bezier(.15,.67,.27,1)'
      });
      for (const [index, child] of Array.from(target.children).entries()) {
        child.animate([{transform:'translateY(9px)',opacity:.82},{transform:'translateY(0)',opacity:1}], {
          duration:450, delay:index * 55, easing:'cubic-bezier(.2,.7,.3,1)'
        });
      }
    }
  }, {threshold:.12});
  page.querySelectorAll('[data-folio-reveal]').forEach(section => reveal.observe(section));

  const links = Array.from(page.querySelectorAll('.folio-chapters a'));
  if (!links.length) return;
  const sections = links.map(link => document.getElementById(link.hash.slice(1)));
  const update = () => {
    const line = window.innerHeight * .4;
    const active = sections.reduce((current, section) =>
      section && section.getBoundingClientRect().top <= line ? section : current, null);
    links.forEach((link,i) => {
      if (active && sections[i] === active) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
  };
  const chapters = new IntersectionObserver(update, {rootMargin:'-15% 0px -55%'});
  sections.filter(Boolean).forEach(section => chapters.observe(section));
  update();
})();
