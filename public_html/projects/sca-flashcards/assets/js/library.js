'use strict';

(() => {
  function createLibrary(catalog) {
    if (!Array.isArray(catalog?.cards)) throw new Error('Search index is missing');
    const cards = catalog.cards;
    const byId = new Map(cards.map(card => [card.id, card]));
    const stored = window.SCA.storage.read('sca-saved', []);
    const saved = new Set((Array.isArray(stored) ? stored : []).filter(id => byId.has(id)));
    const studyCards = cards.filter(card => !card.contents);
    const counts = new Map(catalog.sections.map(section => [section, 0]));
    for (const card of studyCards) counts.set(card.section, counts.get(card.section) + 1);
    const loads = new Map();

    function loadBoxes(id) {
      if (!byId.has(id)) return Promise.reject(new Error('Unknown flashcard'));
      if (window.SCA_OCR?.[id]) return Promise.resolve(window.SCA_OCR[id]);
      if (loads.has(id)) return loads.get(id);
      const promise = new Promise((resolve, reject) => {
        const script = window.SCA.dom.element('script');
        script.src = `assets/ocr/${id}.js`;
        script.onload = () => resolve(window.SCA_OCR?.[id] || { lines: [] });
        script.onerror = () => {
          loads.delete(id);
          reject(new Error('OCR boxes unavailable'));
        };
        document.head.append(script);
      });
      loads.set(id, promise);
      return promise;
    }

    return {
      cards, studyCards, saved, counts,
      sections: catalog.sections,
      systems: catalog.systems,
      get: id => byId.get(id),
      loadBoxes,
      toggleSaved(id) {
        if (!byId.has(id)) return;
        if (saved.has(id)) saved.delete(id); else saved.add(id);
        window.SCA.storage.write('sca-saved', [...saved]);
      }
    };
  }

  window.SCA.createLibrary = createLibrary;
})();
