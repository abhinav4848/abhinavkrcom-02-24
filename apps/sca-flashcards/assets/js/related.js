'use strict';

(() => {
  const { normalize, words } = window.SCA.text;

  function createRelated(cards, settings) {
    const connections = settings.connections;
    const reverse = new Map();
    for (const [topic, links] of Object.entries(connections)) {
      for (const link of links) {
        if (!reverse.has(link)) reverse.set(link, new Set());
        reverse.get(link).add(topic);
      }
    }
    const stop = new Set(settings.titleStopWords);
    const entries = cards.filter(card => !card.contents).map(card => ({
      card, titleWords: new Set(words(card.title))
    }));
    const order = new Map(cards.map((card, i) => [card.id, i]));
    const sort = list => list.sort((a, b) => b.score - a.score || order.get(a.card.id) - order.get(b.card.id));

    return function related(card) {
      const same = [], other = [];
      const topics = new Set(card.concepts);
      const priority = [...new Set(card.concepts.flatMap(topic => connections[topic] || []))];
      const connected = new Set(priority);
      for (const topic of topics) for (const link of reverse.get(topic) || []) connected.add(link);
      const titleWords = normalize(card.title).split(' ').filter(word => word.length > 3 && !stop.has(word));

      for (const entry of entries) {
        const candidate = entry.card;
        if (candidate.id === card.id) continue;
        const shared = candidate.concepts.filter(topic => topics.has(topic));
        const sameTitle = candidate.topic === card.topic;
        const collectionBonus = candidate.section !== card.section;
        if (sameTitle || shared.length) {
          same.push({ card: candidate, score: (sameTitle ? 60 : 40) + shared.length * 10 + (collectionBonus ? 12 : 0),
            reason: shared.length ? `Same topic \u00b7 ${shared[0]}` : 'Same topic' });
          continue;
        }
        const links = candidate.concepts.filter(topic => connected.has(topic));
        const system = candidate.systems.find(subject => card.systems.includes(subject));
        const overlap = titleWords.filter(word => entry.titleWords.has(word)).length;
        const rank = Math.min(...links.map(topic => priority.includes(topic) ? priority.indexOf(topic) : 20));
        const score = links.length * 24 + overlap * 7 + (system ? 7 : 0) + (collectionBonus ? 2 : 0)
          + (links.length ? Math.max(0, 35 - rank * 5) : 0);
        if (score > 4) other.push({ card: candidate, score,
          reason: links.length ? `Connected topic \u00b7 ${links[0]}` : overlap ? 'Related title' : `More in ${system}` });
      }

      const perTopic = new Map(), diversified = [];
      for (const item of sort(other)) {
        const topic = item.card.concepts.find(value => connected.has(value)) || item.card.topic;
        if ((perTopic.get(topic) || 0) >= settings.perTopicLimit) continue;
        perTopic.set(topic, (perTopic.get(topic) || 0) + 1);
        diversified.push(item);
        if (diversified.length === settings.connectedLimit) break;
      }
      return { same: sort(same).slice(0, settings.sameLimit), other: diversified };
    };
  }

  window.SCA.createRelated = createRelated;
})();
