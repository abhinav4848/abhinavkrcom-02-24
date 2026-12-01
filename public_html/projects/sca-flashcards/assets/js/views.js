'use strict';

(() => {
  const { select: $, element, button } = window.SCA.dom;

  function createViews(geometry, onOpen) {
    function highlighted(text, query) {
      const fragment = document.createDocumentFragment();
      let start = 0;
      for (const range of query.ranges(text)) {
        fragment.append(document.createTextNode(text.slice(start, range.start)));
        fragment.append(element('mark', '', text.slice(range.start, range.end)));
        start = range.end;
      }
      fragment.append(document.createTextNode(text.slice(start)));
      return fragment;
    }

    function badge(card) {
      const node = element('span', 'section-badge', card.section);
      node.dataset.section = card.section;
      return node;
    }

    function cardAction(card, className) {
      const node = button(className, undefined, () => onOpen(card.id));
      node.dataset.id = card.id;
      node.setAttribute('aria-label', `${card.title}, ${card.section}`);
      return node;
    }

    function renderCard(card, query) {
      const node = cardAction(card, 'card');
      const thumbnail = element('div', 'thumbnail');
      const crop = element('div', 'thumbnail-crop');
      crop.style.aspectRatio = geometry.aspectRatio(card, true);
      const image = element('img');
      Object.assign(image, { src: card.image, alt: '', loading: 'lazy', decoding: 'async' });
      crop.append(image);
      thumbnail.append(crop);
      const body = element('div', 'card-content');
      const title = element('h3');
      if (card.number) title.append(element('span', 'card-number', `${card.number}.`));
      title.append(highlighted(card.title, query));
      body.append(badge(card), title);
      if (query.active) {
        const snippet = element('p');
        snippet.append(highlighted(query.snippet(card), query));
        body.append(snippet);
        if (!query.titleMatches(card)) {
          body.append(element('span', 'match-label', 'Includes a match in card text or collection'));
        }
      }
      body.append(element('div', 'topic-meta', card.systems.slice(0, 2).join(' \u00b7 ') || 'General revision'));
      node.append(thumbnail, body);
      return node;
    }

    function relatedCard(item) {
      const node = cardAction(item.card, 'related-card');
      node.append(badge(item.card), element('strong', '', item.card.title), element('small', '', item.reason));
      return node;
    }

    function relatedGroup(section, list, items) {
      $(section).hidden = !items.length;
      $(list).replaceChildren(...items.map(relatedCard));
    }

    return {
      card: renderCard, highlighted,
      related(suggestions) {
        relatedGroup('#same-topic', '#same-list', suggestions.same);
        relatedGroup('#connected', '#connected-list', suggestions.other);
      }
    };
  }

  window.SCA.createViews = createViews;
})();
