'use strict';

(() => {
  const { select: $, element, button, pressed } = window.SCA.dom;

  function createViewer({ library, related, views, geometry, settings, getQuery, getResults, onSystem, onSaved }) {
    const dialog = $('#viewer');
    let current = null;
    let zoom = 0;
    let version = 0;

    function navigation() {
      const results = getResults();
      return results.some(card => card.id === current?.id) ? results : library.studyCards;
    }

    function refreshSaved() {
      if (!current) return;
      const saved = library.saved.has(current.id);
      $('#save').textContent = saved ? '\u2605 Saved' : '\u2606 Save';
      pressed($('#save'), saved);
    }

    function resize() {
      if (!current) return;
      const size = geometry.fit(current, $('#image-scroll'), zoom);
      Object.assign($('#image-wrap').style, { width: `${size.width}px`, height: `${size.height}px` });
      $('#zoom-level').textContent = zoom ? `${Math.round(zoom * 100)}%` : 'Fit';
    }

    function move(delta) {
      const cards = navigation();
      const position = cards.findIndex(card => card.id === current?.id);
      if (cards[position + delta]) return open(cards[position + delta].id);
    }

    function changeZoom(direction) {
      if (!current) return;
      const base = zoom || parseFloat($('#image-wrap').style.width) / current.width;
      const next = base * (direction > 0 ? settings.zoomStep : 1 / settings.zoomStep);
      zoom = Math.max(settings.minimumZoom, Math.min(settings.maximumZoom, next));
      resize();
    }

    function close() {
      if (dialog.open) dialog.close();
      document.body.classList.remove('modal-open');
      history.replaceState(null, '', location.pathname + location.search);
      current = null;
      version += 1;
    }

    async function open(id) {
      const card = library.get(id);
      if (!card) return;
      current = card;
      zoom = 0;
      const requestVersion = ++version;
      const query = getQuery();
      $('#card-title').textContent = card.title;
      $('#card-section').textContent = card.section + (card.number ? ` \u00b7 Card ${card.number}` : '');
      Object.assign($('#card-image'), { src: card.image, alt: `${card.title} \u2014 ${card.section}` });
      $('#image-canvas').style.aspectRatio = geometry.aspectRatio(card);
      $('#original').href = card.image;
      $('#ocr-text').replaceChildren(views.highlighted(card.text, query));
      $('#source-note').textContent = `Source: ${card.source}. Text is automatically recognised and may contain errors. Suggestions help connect revision topics.`;
      $('#image-highlights').replaceChildren();
      $('#card-systems').replaceChildren(...card.systems.map(system => button('', system, () => {
        close();
        onSystem(system);
      })));
      views.related(related(card));
      refreshSaved();
      if (!dialog.open) {
        dialog.showModal();
        document.body.classList.add('modal-open');
      }
      history.replaceState(null, '', `#card=${card.id}`);
      resize();
      $('#image-scroll').scrollTo(0, 0);
      $('.related-pane').scrollTo(0, 0);
      const cards = navigation();
      const position = cards.findIndex(item => item.id === id);
      $('#position').textContent = `${position + 1} of ${cards.length}`;
      $('#prev').disabled = position <= 0;
      $('#next').disabled = position >= cards.length - 1;

      try {
        const details = await library.loadBoxes(id);
        if (requestVersion !== version) return;
        for (const line of details.lines) for (const word of line.words) {
          if (!query.matchesWord(word.text)) continue;
          const box = element('span', 'word-highlight');
          Object.assign(box.style, geometry.wordBox(word, card));
          $('#image-highlights').append(box);
        }
      } catch {
        // A missing overlay must not prevent reading the image or OCR text.
      }
    }

    $('#close').addEventListener('click', close);
    dialog.addEventListener('cancel', event => { event.preventDefault(); close(); });
    dialog.addEventListener('click', event => { if (event.target === dialog) close(); });
    for (const [selector, direction] of [['#prev', -1], ['#next', 1]]) {
      $(selector).addEventListener('click', () => move(direction));
    }
    for (const [selector, direction] of [['#zoom-out', -1], ['#zoom-in', 1]]) {
      $(selector).addEventListener('click', () => changeZoom(direction));
    }
    $('#fit').addEventListener('click', () => { zoom = 0; resize(); });
    $('#save').addEventListener('click', () => {
      if (!current) return;
      library.toggleSaved(current.id);
      onSaved();
    });
    window.addEventListener('resize', resize);

    return { open, close, move, resize, refreshSaved, get current() { return current; }, get isOpen() { return dialog.open; } };
  }

  window.SCA.createViewer = createViewer;
})();
