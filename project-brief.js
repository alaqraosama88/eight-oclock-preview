(() => {
  'use strict';
  const form = document.querySelector('#enquiry');
  const serviceField = form?.elements.namedItem('service');
  const messageField = form?.elements.namedItem('message');
  if (!form || !serviceField || !messageField || typeof HTMLDialogElement === 'undefined' || !HTMLDialogElement.prototype.showModal) return;

  const ar = document.documentElement.lang === 'ar';
  const text = ar ? {
    eyebrow: 'ملخص الطلب', title: 'نحدّد احتياج موقعك', intro: 'اختر الخدمة وعرّفنا بطبيعة موقعك. راجع الملخص قبل إضافته إلى استفسارك.',
    service: 'الخدمة', context: 'الموقع', choose: 'ما الذي يحتاجه موقعك؟', chooseHint: 'اختر الخدمة الأقرب إلى احتياجك. يمكنك توضيح التفاصيل في الخطوة التالية.',
    siteTitle: 'عرّفنا بطبيعة موقعك', siteHint: 'اختر نوع الموقع، وأضف أي تفاصيل تساعدنا على فهم طلبك.',
    emptyService: 'اختر الخدمة للبدء', emptySector: 'لم يُحدّد بعد', sector: 'نوع الموقع', notes: 'تفاصيل إضافية', optional: 'تفاصيل الموقع — اختياري',
    placeholder: 'مثل المدينة، حجم الفريق، أو نوع الأعمال المطلوبة', noteHint: 'حتى 400 حرف.',
    next: 'متابعة', continue: 'إضافة الملخص إلى الاستفسار', back: 'تعديل الخدمة', close: 'إغلاق', closeLabel: 'إغلاق ملخص الطلب',
    privacy: 'هذه معاينة تفاعلية فقط. لن تُرسل البيانات أو تُحفظ في هذه النسخة.', summary: 'ملخص احتياجك', noNotes: 'يمكنك إضافة التفاصيل في الاستفسار',
    edited: 'سبق أن عدّلت الملخص داخل رسالة الاستفسار. راجع رسالتك أو احذف الملخص السابق قبل إضافة ملخص جديد، حتى نحافظ على تعديلاتك.',
    tooLong: 'لا توجد مساحة كافية لإضافة الملخص إلى رسالتك الحالية. اختصر التفاصيل أو راجع رسالتك، ثم حاول مجددًا.',
    reviewMessage: 'مراجعة رسالتي', fieldService: 'الخدمة المطلوبة', fieldSector: 'نوع الموقع', fieldNotes: 'تفاصيل الموقع', ready: 'الملخص جاهز للمراجعة في نموذج الاستفسار.'
  } : {
    eyebrow: 'Project brief', title: 'Define your site requirements', intro: 'Choose a service and tell us about your site. Review your brief before adding it to your enquiry.',
    service: 'Service', context: 'Site context', choose: 'What does your site need?', chooseHint: 'Choose the service closest to your requirements. You can add more detail in the next step.',
    siteTitle: 'Tell us about your site', siteHint: 'Choose the setting and add anything that will help us understand your requirements.',
    emptyService: 'Choose a service to begin', emptySector: 'Not selected yet', sector: 'Site type', notes: 'Additional details', optional: 'Site details — optional',
    placeholder: 'For example: city, team size or the type of work required', noteHint: 'Up to 400 characters.',
    next: 'Continue', continue: 'Add brief to enquiry', back: 'Edit service', close: 'Close', closeLabel: 'Close project brief',
    privacy: 'This is an interactive preview. Data is not sent or saved in this version.', summary: 'Your requirements', noNotes: 'You can add more detail in your enquiry',
    edited: 'Your earlier brief has been edited in the enquiry message. Review your message or remove the earlier brief before adding a new one, so your edits are preserved.',
    tooLong: 'There is not enough room to add this brief to your current message. Shorten the details or review your message, then try again.',
    reviewMessage: 'Review my message', fieldService: 'Requested service', fieldSector: 'Site type', fieldNotes: 'Site details', ready: 'Your brief is ready to review in the enquiry form.'
  };
  const services = ar ? [
    ['manpower', 'توريد القوى العاملة', 'فرق العمل وفق الأدوار والورديات المطلوبة'],
    ['maintenance', 'صيانة المباني', 'أعمال الصيانة الوقائية والتصحيحية'],
    ['cleaning', 'خدمات النظافة', 'أعمال النظافة العامة والمتخصصة'],
    ['facility', 'تشغيل المرافق', 'التشغيل اليومي والإشراف الميداني']
  ] : [
    ['manpower', 'Manpower supply', 'Teams for the roles and shifts you need'],
    ['maintenance', 'Building maintenance', 'Preventive and corrective maintenance'],
    ['cleaning', 'Cleaning services', 'General and specialised cleaning'],
    ['facility', 'Facility operations', 'Day-to-day operations and site supervision']
  ];
  const sectors = ar ? [
    ['retail', 'تجزئة واستهلاك'], ['institutional', 'جهة حكومية أو مؤسسية'], ['commercial', 'مكاتب أو منشأة تجارية'], ['other', 'نوع آخر']
  ] : [
    ['retail', 'Retail & consumer'], ['institutional', 'Public & institutional'], ['commercial', 'Office & commercial'], ['other', 'Another setting']
  ];
  const serviceNames = new Map(services.map(([value,label]) => [value,label]));
  const sectorNames = new Map(sectors);
  const available = new Set(Array.from(serviceField.options, option => option.value));
  const state = { service: '', sector: '', notes: '', step: 0 };
  let opener;
  let generatedBrief = '';
  let lastSeenSectorQuery;
  let focusAfterClose;
  let previousOverflow;

  function element(tag, className, content) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (content != null) node.textContent = content;
    return node;
  }
  function button(label, className, callback) {
    const node = element('button', className, label);
    node.type = 'button';
    node.addEventListener('click', callback);
    return node;
  }
  function definition(label, value) {
    const group = element('div', 'brief-summary-item');
    group.append(element('dt', '', label), value);
    return group;
  }
  function selectedService(value) {
    return serviceNames.has(value) && available.has(value) ? value : '';
  }

  const dialog = element('dialog', 'project-brief');
  dialog.setAttribute('aria-labelledby', 'project-brief-title');
  dialog.setAttribute('aria-describedby', 'project-brief-intro');
  const layout = element('div', 'brief-layout');
  const aside = element('aside', 'brief-aside');
  aside.append(element('p', 'brief-eyebrow', text.eyebrow));
  const title = element('h2', '', text.title);
  title.id = 'project-brief-title';
  const intro = element('p', 'brief-intro', text.intro);
  intro.id = 'project-brief-intro';
  aside.append(title, intro);
  const summary = element('dl', 'brief-summary');
  summary.setAttribute('aria-label', text.summary);
  const summaryService = element('dd', '', text.emptyService);
  const summarySector = element('dd', '', text.emptySector);
  const summaryNotes = element('dd', 'brief-summary-notes', text.noNotes);
  summary.append(definition(text.service, summaryService), definition(text.sector, summarySector), definition(text.notes, summaryNotes));
  aside.append(summary, element('p', 'brief-privacy', text.privacy));

  const main = element('div', 'brief-main');
  const toolbar = element('div', 'brief-toolbar');
  const progress = element('nav', 'brief-progress');
  progress.setAttribute('aria-label', ar ? 'مراحل إعداد الطلب' : 'Brief stages');
  const serviceStep = button(text.service, '', () => showStep(0, true));
  const contextStep = button(text.context, '', () => { if (state.service) showStep(1, true); });
  progress.append(serviceStep, contextStep);
  const close = button(text.close, 'brief-close', () => dialog.close());
  close.setAttribute('aria-label', text.closeLabel);
  toolbar.append(progress, close);
  main.append(toolbar);

  const servicePanel = element('section', 'brief-panel');
  const serviceTitle = element('h3', '', text.choose);
  serviceTitle.tabIndex = -1;
  servicePanel.append(serviceTitle, element('p', 'brief-help', text.chooseHint));
  const serviceChoices = element('fieldset', 'brief-options');
  const serviceLegend = element('legend', 'brief-visually-hidden', text.service);
  serviceChoices.append(serviceLegend);
  for (const [value,label,description] of services) {
    if (!available.has(value)) continue;
    const choice = element('label', 'brief-choice');
    const radio = element('input');
    radio.type = 'radio';
    radio.name = 'brief-service';
    radio.value = value;
    const copy = element('span', 'brief-choice-copy');
    copy.append(element('strong', '', label), element('span', '', description));
    const mark = element('span', 'brief-selection-mark');
    mark.setAttribute('aria-hidden', 'true');
    choice.append(radio, copy, mark);
    radio.addEventListener('change', () => { state.service = value; updateSummary(); });
    serviceChoices.append(choice);
  }
  servicePanel.append(serviceChoices);

  const sitePanel = element('section', 'brief-panel');
  const siteTitle = element('h3', '', text.siteTitle);
  siteTitle.tabIndex = -1;
  sitePanel.append(siteTitle, element('p', 'brief-help', text.siteHint));
  const sectorChoices = element('fieldset', 'brief-sectors');
  sectorChoices.append(element('legend', '', text.sector));
  for (const [value,label] of sectors) {
    const choice = element('label', 'brief-sector');
    const radio = element('input');
    radio.type = 'radio';
    radio.name = 'brief-sector';
    radio.value = value;
    choice.append(radio, element('span', '', label));
    radio.addEventListener('change', () => { state.sector = value; clearError(); updateSummary(); });
    sectorChoices.append(choice);
  }
  sitePanel.append(sectorChoices);
  const notesLabel = element('label', 'brief-notes-label', text.optional);
  const notes = element('textarea', 'brief-notes');
  notes.rows = 3;
  notes.maxLength = 400;
  notes.placeholder = text.placeholder;
  notes.setAttribute('aria-describedby', 'project-brief-notes-hint');
  notes.addEventListener('input', () => { state.notes = notes.value; clearError(); updateSummary(); });
  notesLabel.append(notes);
  const notesHint = element('p', 'brief-note-hint', text.noteHint);
  notesHint.id = 'project-brief-notes-hint';
  sitePanel.append(notesLabel, notesHint);
  main.append(servicePanel, sitePanel);
  const error = element('p', 'brief-error');
  error.setAttribute('role', 'alert');
  error.hidden = true;
  const reviewMessage = button(text.reviewMessage, 'brief-review-message', () => finishAt(messageField));
  reviewMessage.hidden = true;
  main.append(error, reviewMessage);
  const actions = element('div', 'brief-actions');
  const back = button(text.back, 'brief-back', () => showStep(0, true));
  const next = button(text.next, 'brief-primary', () => {
    if (!state.service) return;
    if (!state.step) showStep(1, true);
    else applyBrief();
  });
  actions.append(back, next);
  main.append(actions);
  layout.append(aside, main);
  dialog.append(layout);
  document.body.append(dialog);

  function clearError() {
    error.textContent = '';
    error.hidden = true;
    reviewMessage.hidden = true;
  }
  function updateSummary() {
    summaryService.textContent = serviceNames.get(state.service) || text.emptyService;
    summarySector.textContent = sectorNames.get(state.sector) || text.emptySector;
    summaryNotes.textContent = state.notes.trim() || text.noNotes;
    contextStep.disabled = !state.service;
    next.disabled = !state.service || (state.step === 1 && !state.sector);
  }
  function showStep(step, focus) {
    state.step = step;
    servicePanel.hidden = step !== 0;
    sitePanel.hidden = step !== 1;
    serviceStep.setAttribute('aria-current', step === 0 ? 'step' : 'false');
    contextStep.setAttribute('aria-current', step === 1 ? 'step' : 'false');
    next.textContent = step === 0 ? text.next : text.continue;
    back.hidden = step === 0;
    clearError();
    updateSummary();
    if (focus) (step ? siteTitle : serviceTitle).focus({ preventScroll: true });
  }
  function open(trigger) {
    if (dialog.open || form.getAttribute('aria-busy') === 'true') return;
    opener = trigger;
    // A contextual trigger takes priority; otherwise respect a choice already
    // made in the actual enquiry, a service URL, or the previous brief.
    const linked = new URLSearchParams(location.search).get('service');
    state.service = selectedService(trigger.dataset.briefService) || selectedService(serviceField.value) || selectedService(linked) || state.service;
    const sectorQuery = new URLSearchParams(location.search).get('sector');
    const explicitSector = trigger.dataset.briefSector;
    if (sectorNames.has(explicitSector)) state.sector = explicitSector;
    else if (sectorQuery !== lastSeenSectorQuery && sectorNames.has(sectorQuery)) state.sector = sectorQuery;
    lastSeenSectorQuery = sectorQuery;
    serviceChoices.querySelectorAll('input').forEach(input => { input.checked = input.value === state.service; });
    sectorChoices.querySelectorAll('input').forEach(input => { input.checked = input.value === state.sector; });
    notes.value = state.notes;
    showStep(0, false);
    dialog.showModal();
    previousOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    (serviceChoices.querySelector('input:checked') || serviceChoices.querySelector('input') || serviceTitle).focus({ preventScroll: true });
  }
  function finishAt(control) {
    focusAfterClose = control;
    dialog.close();
  }
  function applyBrief() {
    if (!state.service || !state.sector) return;
    const lines = [text.eyebrow, text.fieldService + ': ' + serviceNames.get(state.service), text.fieldSector + ': ' + sectorNames.get(state.sector)];
    if (state.notes.trim()) lines.push(text.fieldNotes + ': ' + state.notes.trim());
    const brief = lines.join('\n');
    const current = messageField.value;
    let merged;
    if (generatedBrief && current.includes(generatedBrief)) {
      merged = current.replace(generatedBrief, () => brief);
    } else if (generatedBrief && current.includes(text.eyebrow + '\n')) {
      // Never replace a generated block after the visitor edits it themselves.
      error.textContent = text.edited;
      error.hidden = reviewMessage.hidden = false;
      return;
    } else {
      merged = current + (current.trim() ? '\n\n' : '') + brief;
    }
    const limit = messageField.maxLength > 0 ? messageField.maxLength : 1500;
    if (merged.length > limit) {
      error.textContent = text.tooLong;
      error.hidden = reviewMessage.hidden = false;
      return;
    }
    serviceField.value = state.service;
    serviceField.dispatchEvent(new Event('change', { bubbles: true }));
    messageField.value = merged;
    messageField.dispatchEvent(new Event('input', { bubbles: true }));
    generatedBrief = brief;
    const focus = ['name','email'].map(name => form.elements.namedItem(name)).find(control => control && !control.value.trim()) || messageField;
    finishAt(focus);
  }
  dialog.addEventListener('close', () => {
    document.documentElement.style.overflow = previousOverflow || '';
    if (focusAfterClose) {
      const control = focusAfterClose;
      focusAfterClose = undefined;
      const motion = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
      form.scrollIntoView({ behavior: motion, block: 'center' });
      control.focus({ preventScroll: true });
    } else if (opener?.isConnected) opener.focus({ preventScroll: true });
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
  document.addEventListener('click', event => {
    const trigger = event.target instanceof Element && event.target.closest('[data-open-brief], [data-brief-service]');
    if (!trigger || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    open(trigger);
  });
})();
