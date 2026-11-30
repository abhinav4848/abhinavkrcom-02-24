'use strict';

// Classic scripts intentionally support both file:// and ordinary PHP hosting.
window.SCA = window.SCA || {};

(() => {
  const normalize = value => String(value).toLowerCase().normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const words = value => normalize(value).split(' ').filter(Boolean);
  const select = selector => document.querySelector(selector);

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function button(className, text, action) {
    const node = element('button', className, text);
    node.type = 'button';
    node.addEventListener('click', action);
    return node;
  }

  function pressed(control, value, activeClass) {
    control.setAttribute('aria-pressed', String(value));
    if (activeClass) control.classList.toggle(activeClass, value);
  }

  const storage = {
    read(key, fallback) {
      try {
        const value = localStorage.getItem(key);
        if (value === null) return fallback;
        try { return JSON.parse(value); } catch { return value; }
      } catch { return fallback; }
    },
    write(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
    }
  };

  function createGeometry(settings) {
    const visibleHeight = card => card.displayHeight || Math.round(card.height * settings.cropRatio);
    return {
      visibleHeight,
      aspectRatio: (card, cropped = false) => `${card.width} / ${cropped ? visibleHeight(card) : card.height}`,
      fit(card, container, zoom) {
        const padding = settings.imagePadding * 2;
        const fit = Math.min(container.clientWidth - padding,
          (container.clientHeight - padding) * card.width / visibleHeight(card));
        const width = zoom ? card.width * zoom : Math.max(settings.minimumImageWidth, fit);
        return { width, height: width * visibleHeight(card) / card.width };
      },
      wordBox(word, card) {
        return { left: `${word.x / card.width * 100}%`, top: `${word.y / card.height * 100}%`,
          width: `${word.w / card.width * 100}%`, height: `${word.h / card.height * 100}%` };
      }
    };
  }

  Object.assign(window.SCA, {
    text: { normalize, words, escapeRegex: value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') },
    dom: { select, element, button, pressed },
    storage,
    createGeometry
  });
})();
