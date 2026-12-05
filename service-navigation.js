(() => {
  'use strict';
  const header = document.querySelector('.site-head');
  const navigation = header?.querySelector('#primary');
  if (!header || !navigation || navigation.querySelector('.service-nav')) return;
  const serviceLink = [...navigation.querySelectorAll('a[href]')].find(link => {
    try { return new URL(link.href).hash === '#operations'; } catch { return false; }
  });
  if (!serviceLink) return;

  const ar = document.documentElement.lang === 'ar';
  const home = ar ? '/eight-oclock-preview/' : '/eight-oclock-preview/en.html';
  const language = ar ? 'ar' : 'en';
  const compact = window.matchMedia('(max-width: 980px)');
  const copy = ar ? {
    open: 'استكشف جميع الخدمات', close: 'إغلاق قائمة الخدمات',
    title: 'ماذا يحتاج موقعك؟', intro: 'اختر المجال المناسب، وتعرّف على نطاق الخدمة.',
    operations: 'التشغيل الميداني', people: 'الأفراد والتوظيف', advisory: 'حلول الأعمال',
    manpower: 'توريد القوى العاملة', maintenance: 'صيانة المباني', cleaning: 'خدمات النظافة', facility: 'تشغيل المرافق والإشراف',
    workforce: 'تخطيط القوى العاملة', recruitment: 'الاستقدام الدولي',
    setup: 'تأسيس الأعمال والتوسع', improvement: 'تحسين العمليات', compliance: 'الامتثال والتوثيق', growth: 'استشارات النمو',
    operationsNote: 'كوادر وخدمات تدعم العمل اليومي في موقعك.',
    peopleNote: 'من تحديد الاحتياج إلى استقطاب المرشحين.',
    advisoryNote: 'دعم تأسيس أعمالك وتنظيمها وتطويرها.',
    portfolio: 'استكشف قطاعاتنا', enquiry: 'ناقش احتياجك معنا',
  } : {
    open: 'Explore all services', close: 'Close service menu',
    title: 'What does your site need?', intro: 'Choose an area and explore the scope of our services.',
    operations: 'On-site operations', people: 'People & recruitment', advisory: 'Business solutions',
    manpower: 'Manpower supply', maintenance: 'Building maintenance', cleaning: 'Cleaning services', facility: 'Facility operations & supervision',
    workforce: 'Workforce planning', recruitment: 'International recruitment',
    setup: 'Business setup & expansion', improvement: 'Operations improvement', compliance: 'Compliance & documentation', growth: 'Growth advisory',
    operationsNote: 'People and services for day-to-day work on site.',
    peopleNote: 'From defining roles to sourcing candidates.',
    advisoryNote: 'Support to establish, organise and develop your business.',
    portfolio: 'Explore our sectors', enquiry: 'Discuss your requirements',
  };

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }
  function link(text, href, className = '') {
    const node = element('a', className, text);
    node.href = href.startsWith('/eight-oclock-preview/services/') ? href + '.html' : href;
    return node;
  }

  const wrapper = element('div', 'service-nav');
  serviceLink.before(wrapper);
  wrapper.append(serviceLink);
  serviceLink.classList.add('service-nav__overview');

  const trigger = element('button', 'service-nav__toggle');
  trigger.type = 'button';
  trigger.setAttribute('aria-expanded', 'false');
  trigger.setAttribute('aria-controls', 'service-navigation-panel');
  trigger.setAttribute('aria-label', copy.open);
  const icon = element('span', 'service-nav__icon');
  icon.setAttribute('aria-hidden', 'true');
  trigger.append(icon);

  const panel = element('div', 'service-nav__panel');
  panel.id = 'service-navigation-panel';
  panel.hidden = true;
  panel.setAttribute('aria-labelledby', 'service-navigation-heading');
  const inner = element('div', 'container service-nav__inner');
  const heading = element('div', 'service-nav__heading');
  const title = element('h2', '', copy.title);
  title.id = 'service-navigation-heading';
  heading.append(title, element('p', '', copy.intro));

  const groups = element('div', 'service-nav__groups');
  const definitions = [
    {title: copy.operations, note: copy.operationsNote, items: ['manpower', 'maintenance', 'cleaning', 'facility'].map(key => [copy[key], '/eight-oclock-preview/services/' + language + '-' + key])},
    {title: copy.people, note: copy.peopleNote, items: ['workforce', 'recruitment'].map(key => [copy[key], '/eight-oclock-preview/services/' + language + '-' + key])},
    {title: copy.advisory, note: copy.advisoryNote, items: [['setup', copy.setup], ['operations', copy.improvement], ['compliance', copy.compliance], ['growth', copy.growth]].map(([key,label]) => [label, '/eight-oclock-preview/services/' + language + '-' + key])},
  ];
  definitions.forEach(group => {
    const section = element('div', 'service-nav__group');
    section.append(element('h3', '', group.title), element('p', '', group.note));
    const links = element('ul', 'service-nav__links');
    group.items.forEach(([label, href]) => {
      const item = element('li');
      item.append(link(label, href));
      links.append(item);
    });
    section.append(links);
    groups.append(section);
  });
  const footer = element('div', 'service-nav__footer');
  footer.append(
    link(copy.portfolio, ar ? '/eight-oclock-preview/portfolio-sectors.html' : '/eight-oclock-preview/en-portfolio-sectors.html'),
    link(copy.enquiry, (ar ? '/eight-oclock-preview/contact.html' : '/eight-oclock-preview/en-contact.html'), 'service-nav__contact'),
  );
  inner.append(heading, groups, footer);
  panel.append(inner);
  wrapper.append(trigger, panel);

  function setOpen(open, returnFocus = false) {
    panel.hidden = !open;
    trigger.setAttribute('aria-expanded', String(open));
    trigger.setAttribute('aria-label', open ? copy.close : copy.open);
    wrapper.classList.toggle('is-open', open);
    header.classList.toggle('service-navigation-open', open);
    if (returnFocus) trigger.focus();
  }
  trigger.addEventListener('click', () => setOpen(panel.hidden));
  trigger.addEventListener('keydown', event => {
    if (event.key !== 'ArrowDown') return;
    event.preventDefault();
    setOpen(true);
    panel.querySelector('a')?.focus();
  });
  // Capture Escape before the mobile header disclosure sees it. One Escape
  // closes this panel; a subsequent Escape closes the parent navigation.
  wrapper.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || panel.hidden) return;
    event.preventDefault();
    event.stopPropagation();
    setOpen(false, true);
  }, true);
  wrapper.addEventListener('focusout', event => {
    if (event.relatedTarget && !wrapper.contains(event.relatedTarget)) setOpen(false);
  });
  document.addEventListener('click', event => {
    if (!wrapper.contains(event.target) || event.target.closest('a')) setOpen(false);
  });
  header.querySelector('.menu-toggle')?.addEventListener('click', () => setOpen(false));
  compact.addEventListener('change', () => setOpen(false));
  window.addEventListener('pagehide', () => setOpen(false));
})();
