'use strict';

(() => {
  const { normalize, words, escapeRegex } = window.SCA.text;

  function createSearch(cards, settings) {
    const aliasByTerm = new Map();
    settings.aliases.forEach((group, index) => {
      for (const term of group) aliasByTerm.set(normalize(term), index);
    });
    const alternatives = [...aliasByTerm.keys()].sort((a, b) => b.length - a.length);
    const aliasPattern = new RegExp(`\\b(${alternatives.map(escapeRegex).join('|')})\\b`, 'g');
    const canonical = value => normalize(value).replace(aliasPattern, term => `synonym${aliasByTerm.get(term)}`);

    function indexText(value) {
      const raw = normalize(value);
      const canonicalText = canonical(value);
      return { raw, canonical: canonicalText, words: words(value), aliases: new Set(canonicalText.split(' ').filter(isAlias)) };
    }

    const index = new Map(cards.map((card, order) => [card.id, {
      order,
      title: indexText(card.title),
      collection: indexText(card.section),
      body: indexText(`${card.title} ${card.section} ${card.text}`)
    }]));

    function isAlias(value) { return /^synonym\d+$/.test(value); }

    function matches(entry, clause) {
      if (clause.exact) return entry.raw.includes(clause.value);
      if (clause.alias) return entry.aliases.has(clause.value);
      return entry.words.some(word => word.includes(clause.value));
    }

    function compile(value = '') {
      const input = value.replace(/[\u201c\u201d]/g, '"');
      const clauses = [];
      const terms = new Set();

      function addHighlights(text) {
        for (const word of words(text)) if (word.length > 1) terms.add(word);
        const tokens = new Set(canonical(text).split(' '));
        settings.aliases.forEach((group, i) => {
          if (tokens.has(`synonym${i}`)) for (const term of group) terms.add(term);
        });
      }

      for (const match of input.matchAll(/"([^"]+)"/g)) {
        clauses.push({ value: normalize(match[1]), exact: true });
        addHighlights(match[1]);
      }
      const unquoted = input.replace(/"[^"]*"/g, ' ');
      for (const term of canonical(unquoted).split(' ').filter(Boolean)) {
        clauses.push({ value: term, exact: false, alias: isAlias(term) });
      }
      addHighlights(unquoted);

      const highlightTerms = [...terms].filter(Boolean).sort((a, b) => b.length - a.length);
      const highlightWords = [...new Set(highlightTerms.flatMap(words))].filter(word => word.length > 1);
      const pattern = highlightTerms.length ? new RegExp(highlightTerms.map(escapeRegex).join('|'), 'gi') : null;
      const canonicalQuery = canonical(value);
      const rawQuery = normalize(value);
      const aliasQuery = isAlias(canonicalQuery);

      function ranges(text) {
        return pattern ? [...text.matchAll(pattern)].map(match => ({ start: match.index, end: match.index + match[0].length })) : [];
      }

      return {
        value,
        active: clauses.length > 0,
        ranges,
        matchesWord(value) {
          const text = normalize(value);
          return highlightWords.some(term => text.includes(term));
        },
        titleMatches: card => clauses.every(clause => matches(index.get(card.id).title, clause)),
        score(card) {
          const entry = index.get(card.id);
          let score = 0;
          for (const clause of clauses) {
            if (!matches(entry.body, clause)) return null;
            score += matches(entry.title, clause) ? settings.titleScore
              : matches(entry.collection, clause) ? settings.collectionScore : settings.bodyScore;
          }
          const titlePhrase = aliasQuery ? entry.title.aliases.has(canonicalQuery)
            : entry.title.raw.includes(rawQuery)
              || ` ${entry.title.canonical} `.includes(` ${canonicalQuery} `);
          if (clauses.length && titlePhrase) score += settings.phraseBonus;
          return score;
        },
        snippet(card) {
          const first = ranges(card.text)[0]?.start ?? 0;
          const start = Math.max(0, first - settings.snippetContext);
          const end = start + settings.snippetLength;
          return (start ? '\u2026' : '') + card.text.slice(start, end).replace(/\s+/g, ' ')
            + (end < card.text.length ? '\u2026' : '');
        }
      };
    }

    function find(query, filters, saved) {
      const results = cards.filter(card =>
        (!filters.section || card.section === filters.section)
        && (!filters.system || card.systems.includes(filters.system))
        && (!filters.savedOnly || saved.has(card.id))
        && (filters.includeContents || !card.contents))
        .map(card => ({ card, score: query.score(card) }))
        .filter(result => result.score !== null);

      results.sort((a, b) => {
        if (filters.sort === 'title') return a.card.title.localeCompare(b.card.title, 'en', { numeric: true });
        const order = index.get(a.card.id).order - index.get(b.card.id).order;
        return filters.sort === 'sequence' ? order : b.score - a.score || order;
      });
      return results.map(result => result.card);
    }

    return { compile, find };
  }

  window.SCA.createSearch = createSearch;
})();
