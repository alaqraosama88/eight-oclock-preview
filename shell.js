(() => {
  const arabic = document.documentElement.lang === 'ar';
  const drawer = document.querySelector('.oc-drawer');

  if (drawer) {
    const trigger = drawer.querySelector('.oc-trigger');
    const panel = drawer.querySelector('.oc-panel');
    const dialog = document.createElement('dialog');

    // The same navigation is a native details disclosure without JS and in
    // browsers without modal support. The enhanced view uses browser focus
    // trapping, Escape handling and top-layer isolation.
    if (trigger && panel && typeof dialog.showModal === 'function') {
      const closeButton = panel.querySelector('.oc-dismiss');
      const primary = panel.querySelector('.oc-primary');
      const services = panel.querySelector('.oc-services');
      const small = window.matchMedia('(max-width: 800px)');
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
      let timer;

      dialog.className = 'oc-dialog';
      dialog.id = 'oc-site-menu';
      dialog.setAttribute('aria-label', arabic ? 'القائمة الرئيسية' : 'Main menu');
      document.body.append(dialog);
      dialog.append(panel);
      trigger.setAttribute('aria-haspopup', 'dialog');
      trigger.setAttribute('aria-controls', dialog.id);
      trigger.setAttribute('aria-expanded', 'false');

      function openMenu(fromKeyboard = false) {
        if (dialog.open) return;
        services.open = !small.matches;
        trigger.setAttribute('aria-expanded', 'true');
        document.documentElement.classList.add('oc-modal-open');
        dialog.showModal();
        dialog.scrollTop = 0;
        const target = fromKeyboard ? primary.querySelector('a') : closeButton;
        target.focus({ preventScroll: true });
      }

      function closeMenu(animate = true, restoreFocus = true) {
        if (!dialog.open) return;
        if (animate && !reduced.matches) {
          if (dialog.hasAttribute('data-closing')) return;
          dialog.setAttribute('data-closing', '');
          // Fallback for engines that drop animationend when a tab is hidden.
          timer = window.setTimeout(() => closeMenu(false), 270);
        } else {
          window.clearTimeout(timer);
          dialog.close();
          dialog.removeAttribute('data-closing');
          document.documentElement.classList.remove('oc-modal-open');
          trigger.setAttribute('aria-expanded', 'false');
          if (restoreFocus) trigger.focus({ preventScroll: true });
        }
      }

      trigger.addEventListener('click', event => {
        event.preventDefault();
        openMenu();
      });
      trigger.addEventListener('keydown', event => {
        if (event.key === 'ArrowDown') {
          event.preventDefault();
          openMenu(true);
        }
      });
      closeButton.addEventListener('click', () => closeMenu());
      dialog.addEventListener('cancel', event => {
        event.preventDefault();
        closeMenu();
      });
      dialog.addEventListener('animationend', event => {
        if (event.target === dialog && event.animationName === 'oc-drawer-leave') closeMenu(false);
      });
      dialog.addEventListener('click', event => {
        if (event.target.closest('a[href]')) closeMenu(false, false);
      });
      window.addEventListener('pagehide', () => closeMenu(false, false));
    }
  }

})();
