(() => {
  const home = document.querySelector('.home-entry');
  if (!home) return;
  const ar = document.documentElement.lang === 'ar';
  const operations = document.querySelector('[data-operations-showcase]');
  const services = [...(operations?.querySelectorAll('[data-ops-service]') || [])];
  const validServices = new Set(services.map(item => item.dataset.opsService));
  const defaultService = services.find(item => item.open)?.dataset.opsService || services[0]?.dataset.opsService;
  const explorer = document.querySelector('[data-sector-explorer]');
  const tabs = [...(explorer?.querySelectorAll('[data-sector-tab]') || [])];
  const panels = [...(explorer?.querySelectorAll('[data-sector-panel]') || [])];
  const controls = explorer?.querySelector('.sector-controls');
  const links = [...document.querySelectorAll('.page-index a')];
  const sections = links.map(link => document.getElementById(new URL(link.href).hash.slice(1))).filter(Boolean);

  function chooseService(key) {
    if (!validServices.has(key)) return;
    services.forEach(service => { service.open = service.dataset.opsService === key; });
  }
  function chooseSector(key, updateURL = false) {
    if (!tabs.some(tab => tab.dataset.sectorTab === key)) key = tabs[0]?.dataset.sectorTab;
    tabs.forEach(tab => {
      const active = tab.dataset.sectorTab === key;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
    });
    panels.forEach(panel => { panel.hidden = panel.dataset.sectorPanel !== key; });
    if (updateURL) {
      const url = new URL(location.href);
      url.searchParams.set('sector', key);
      history.replaceState(history.state, '', url);
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  }
  function syncFromURL() {
    const url = new URL(location.href);
    const requested = url.searchParams.get('service');
    chooseService(validServices.has(requested) ? requested : defaultService);
    if (tabs.length) chooseSector(url.searchParams.get('sector'));
  }
  if (controls && tabs.length === panels.length) {
    controls.hidden = false;
    controls.setAttribute('role', 'tablist');
    tabs.forEach((tab, index) => {
      tab.setAttribute('role', 'tab');
      tab.addEventListener('click', () => chooseSector(tab.dataset.sectorTab, true));
      tab.addEventListener('keydown', event => {
        let next;
        if (event.key === 'Home') next = 0;
        if (event.key === 'End') next = tabs.length - 1;
        if (event.key === 'ArrowRight') next = (index + (ar ? -1 : 1) + tabs.length) % tabs.length;
        if (event.key === 'ArrowLeft') next = (index + (ar ? 1 : -1) + tabs.length) % tabs.length;
        if (next === undefined) return;
        event.preventDefault();
        tabs[next].focus();
        chooseSector(tabs[next].dataset.sectorTab, true);
      });
    });
    panels.forEach((panel,index) => {
      panel.setAttribute('role','tabpanel');
      panel.setAttribute('aria-labelledby',tabs[index].id);
      panel.tabIndex = 0;
    });
  }
  document.addEventListener('click', event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a[href]');
    if (!link) return;
    const url = new URL(link.href);
    const pathIsHome = ar ? /^\/(?:index\.html)?\/?$/.test('/' + url.pathname.slice("/eight-oclock-preview/".length)) : /^\/en(?:\.html)?\/?$/.test('/' + url.pathname.slice("/eight-oclock-preview/".length));
    const service = url.searchParams.get('service');
    if (url.origin !== location.origin || !pathIsHome || url.hash !== '#operations' || !validServices.has(service)) return;
    event.preventDefault();
    const currentSector = new URL(location.href).searchParams.get('sector');
    if (!url.searchParams.has('sector') && tabs.some(tab => tab.dataset.sectorTab === currentSector)) url.searchParams.set('sector',currentSector);
    history.pushState(null,'',url);
    window.dispatchEvent(new PopStateEvent('popstate'));
    const heading = operations.querySelector('h2');
    heading?.setAttribute('tabindex','-1');
    heading?.focus({preventScroll:true});
    operations.scrollIntoView({block:'start'});
  });
  window.addEventListener('popstate',syncFromURL);
  syncFromURL();

  if ('IntersectionObserver' in window && sections.length) {
    let scheduled = false;
    const setActive = () => {
      scheduled = false;
      const top = (document.querySelector('.site-head')?.getBoundingClientRect().height || 88) + (document.querySelector('.page-index')?.getBoundingClientRect().height || 64) + 28;
      let current;
      for (const section of sections) if (section.getBoundingClientRect().top <= top) current = section.id;
      links.forEach(link => {
        if (link.hash === '#' + current) link.setAttribute('aria-current','true');
        else link.removeAttribute('aria-current');
      });
    };
    const schedule = () => { if (!scheduled) { scheduled = true; requestAnimationFrame(setActive); } };
    window.addEventListener('scroll',schedule,{passive:true});
    window.addEventListener('resize',schedule,{passive:true});
    setActive();
  }
})();
