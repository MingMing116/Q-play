(() => {
  'use strict';

  // Keep source offsets so a replacement only touches the subject, never its
  // particles, a second subject, the requested operation or a numeric condition.
  const separator = /^[\s\-‐‑–]$/u;
  const word = /^[\p{L}\p{M}\p{N}_]$/u;
  const korean = /^[가-힣]$/u;
  const particle = /^(?:에서|에게|에선|으로|로|은|는|이|가|을|를|과|와|도|의|에|랑|하고|만|부터|까지|처럼|보다|밖에|라는|라고|라면|래요|란|인가|일까|일때|입니다|입니까|예요|요)/u;
  const joinedQuestion = /^(?:뭐|뭔|무엇|무슨|뜻|알려|설명|어디|어떻게|왜|차이|비교|예시|사례|원리|장점|단점|맞나|맞아|궁금)/u;
  const connector = /^(?:와|과|이?랑|하고|혹은|또는|대|vs)$/iu;
  let source, tree;

  function characters(value) {
    const result = [];
    let offset = 0;
    for (const original of value) {
      for (const ch of original.normalize('NFKC').toLowerCase()) {
        if (!separator.test(ch)) result.push({ch, start:offset, end:offset + original.length});
      }
      offset += original.length;
    }
    return result;
  }

  function index(records) {
    if (source === records) return tree;
    tree = {next:new Map()};
    for (const record of records) {
      for (const form of [record.canonical, ...record.aliases]) {
        const letters = characters(form);
        if (!letters.length) continue;
        let node = tree;
        for (const {ch} of letters) {
          if (!node.next.has(ch)) node.next.set(ch, {next:new Map()});
          node = node.next.get(ch);
        }
        if (!('record' in node)) node.record = record;
        else if (node.record?.id !== record.id || node.record?.canonical !== record.canonical) node.record = null;
      }
    }
    source = records;
    return tree;
  }

  function resolve(value) {
    const raw = String(value ?? '');
    const mentions = [], records = window.QPlayTermVariants?.records;
    if (!records?.length || !raw) return {text:raw, ids:[], mentions, changed:false};
    const letters = characters(raw), root = index(records);
    for (let i = 0; i < letters.length; i++) {
      const start = letters[i].start, before = raw[start-1] || '';
      // In an unspaced pair, the particle between already recognised terms is
      // a valid left boundary. Embedded strings in unknown words stay intact.
      if (word.test(before) && !(mentions.length && connector.test(raw.slice(mentions[mentions.length-1].end, start)))) continue;
      let node = root, best;
      for (let j = i; j < letters.length && (node = node.next.get(letters[j].ch)); j++) {
        if (!('record' in node)) continue;
        const end = letters[j].end;
        const after = raw[end] || '', tail = raw.slice(end);
        if (word.test(after) && !(korean.test(after) && (particle.test(tail) || joinedQuestion.test(tail)))) continue;
        best = {record:node.record, end, j};
      }
      if (!best) continue;
      // An ambiguous longer form also protects its shorter nested terms.
      if (best.record) mentions.push({id:best.record.id, canonical:best.record.canonical, definition:best.record.definition, start, end:best.end});
      i = best.j;
    }
    const ids = [...new Set(mentions.map(m => m.id))];
    let text = '', cursor = 0;
    for (const m of mentions) {
      text += raw.slice(cursor, m.start) + m.canonical;
      cursor = m.end;
    }
    text += raw.slice(cursor);
    return {text, ids, mentions, changed:text !== raw};
  }

  window.QPlayTermMatcher = {resolve};
})();
