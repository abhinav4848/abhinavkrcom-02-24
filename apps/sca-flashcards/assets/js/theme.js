// Apply before styles and content load, avoiding a light flash at night.
(() => {
  const root = document.documentElement;
  const system = window.matchMedia?.('(prefers-color-scheme: dark)');
  const stored = window.SCA.storage.read('sca-theme', null);
  let preference = stored === 'light' || stored === 'dark' ? stored : null;
  let button = null;
  function apply(theme) {
    root.dataset.theme = theme;
    if (!button) return;
    const dark = theme === 'dark';
    window.SCA.dom.pressed(button, dark);
    button.setAttribute('aria-label', dark ? 'Turn off night mode' : 'Turn on night mode');
    button.title = dark ? 'Switch to day mode' : 'Switch to night mode';
    window.SCA.dom.select('#theme-label').textContent = dark ? 'Day mode' : 'Night mode';
  }
  apply(preference || (system?.matches ? 'dark' : 'light'));
  system?.addEventListener?.('change', event => {
    if (!preference) apply(event.matches ? 'dark' : 'light');
  });
  window.SCA.theme = {
    bind(control) {
      if (!control) return;
      button = control;
      apply(root.dataset.theme);
      button.addEventListener('click', () => {
        preference = root.dataset.theme === 'dark' ? 'light' : 'dark';
        window.SCA.storage.write('sca-theme', preference);
        apply(preference);
      });
    }
  };
})();
