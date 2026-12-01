'use strict';

// Application wiring only. Each component owns its state and responsibilities.
(() => {
  const { select: $, element, button, pressed } = window.SCA.dom;

  function createApp(catalog, config) {
    const library = window.SCA.createLibrary(catalog);
    const search = window.SCA.createSearch(library.cards, config.search);
    const related = window.SCA.createRelated(library.cards, config.related);
    const geometry = window.SCA.createGeometry(config.display);
    const state = { section: '', system: '', sort: 'relevance', savedOnly: false,
      includeContents: false, query: search.compile(''), shown: config.display.pageSize, results: [] };
    const views = window.SCA.createViews(geometry, id => viewer.open(id));
    const viewer = window.SCA.createViewer({
      library, related, views, geometry, settings: config.display,
      getQuery: () => state.query, getResults: () => state.results,
      onSystem: system => setFilters({ system, section: '' }),
      onSaved: () => state.savedOnly ? render(false) : renderControls()
    });

    function renderControls() {
      for (const tab of $('#sections').children) pressed(tab, tab.dataset.section === state.section, 'active');
      const chips = [
        [state.section, () => setFilters({ section: '' })],
        [state.system, () => setFilters({ system: '' })],
        [state.savedOnly ? 'Saved cards' : '', () => setFilters({ savedOnly: false })]
      ];
      $('#active-filters').replaceChildren(...chips.filter(([label]) => label)
        .map(([label, action]) => button('filter-chip', `${label} \u00d7`, action)));
      $('#saved-count').textContent = library.saved.size;
      pressed($('#saved-filter'), state.savedOnly);
      viewer.refreshSaved();
    }

    function render(reset = true) {
      if (reset) state.shown = config.display.pageSize;
      state.results = search.find(state.query, state, library.saved);
      $('#grid').replaceChildren(...state.results.slice(0, state.shown).map(card => views.card(card, state.query)));
      $('#empty').hidden = state.results.length > 0;
      $('#more').hidden = state.results.length <= state.shown;
      const count = state.results.length;
      $('#count').textContent = `${count} ${count === 1 ? 'card' : 'cards'}`
        + (count > state.shown ? ` \u00b7 showing ${state.shown}` : '');
      $('#result-title').textContent = state.query.value ? `Results for \u201c${state.query.value}\u201d`
        : state.savedOnly ? 'Your saved cards' : 'Browse the library';
      renderControls();
    }

    function setFilters(changes) {
      Object.assign(state, changes);
      $('#system').value = state.system;
      $('#sort').value = state.sort;
      $('#contents').checked = state.includeContents;
      render();
    }

    function setQuery(value) {
      $('#search').value = value;
      state.query = search.compile(value);
      render();
    }

    function clearFilters() {
      $('#search').value = '';
      state.query = search.compile('');
      setFilters({ system: '', section: '', savedOnly: false });
    }

    function syncHash() {
      const id = location.hash.match(/^#card=([a-f0-9]+)$/)?.[1];
      if (id) viewer.open(id); else if (viewer.isOpen) viewer.close();
    }

    function start() {
      $('#projects-nav').hidden = !['http:', 'https:'].includes(location.protocol);
      window.SCA.theme.bind($('#theme-toggle'));
      $('#total').textContent = library.cards.length;
      $('#sections').replaceChildren(...['', ...library.sections].map(section => {
        const tab = button('', section || 'All cards', () => setFilters({ section }));
        tab.dataset.section = section;
        if (section) tab.append(element('span', 'tab-count', library.counts.get(section)));
        return tab;
      }));
      for (const system of library.systems) {
        const option = element('option', '', system);
        option.value = system;
        $('#system').append(option);
      }
      $('#search').addEventListener('input', () => setQuery($('#search').value));
      for (const [selector, key, read] of [
        ['#system', 'system', control => control.value],
        ['#sort', 'sort', control => control.value],
        ['#contents', 'includeContents', control => control.checked]
      ]) $(selector).addEventListener('change', () => setFilters({ [key]: read($(selector)) }));
      $('#saved-filter').addEventListener('click', () => setFilters({ savedOnly: !state.savedOnly }));
      $('#more').addEventListener('click', () => { state.shown += config.display.pageSize; render(false); });
      $('#random').addEventListener('click', () => {
        if (state.results.length) viewer.open(state.results[Math.floor(Math.random() * state.results.length)].id);
      });
      for (const control of document.querySelectorAll('[data-query]')) {
        control.addEventListener('click', () => setQuery(control.dataset.query));
      }
      $('#reset').addEventListener('click', clearFilters);
      window.addEventListener('hashchange', syncHash);
      document.addEventListener('keydown', event => {
        if (event.target.matches('input,select,textarea')) return;
        if (event.key === '/' && !viewer.isOpen) { event.preventDefault(); $('#search').focus(); }
        if (viewer.isOpen && ['ArrowLeft', 'ArrowRight'].includes(event.key)) {
          event.preventDefault(); viewer.move(event.key === 'ArrowLeft' ? -1 : 1);
        }
      });
      render();
      syncHash();
    }

    return { start, setQuery, setFilters, clearFilters, viewer, library,
      getResults: () => state.results.slice(),
      getState: () => ({ section: state.section, system: state.system, sort: state.sort,
        includeContents: state.includeContents, savedOnly: state.savedOnly, shown: state.shown }) };
  }

  window.SCA.createApp = createApp;
  try {
    window.SCA.app = createApp(window.SCA_CATALOG, window.SCA_CONFIG);
    window.SCA.app.start();
  } catch (error) {
    $('#count').textContent = 'Unable to load the search index.';
    $('#grid').append(element('p', '', `${error.message}. Keep the project files together and rebuild the index if needed.`));
    console.error(error);
  }
})();
