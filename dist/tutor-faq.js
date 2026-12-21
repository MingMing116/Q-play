(() => {
  'use strict';

  function key(value) {
    return String(value || '').normalize('NFKC').toLowerCase()
      .replace(/큐빗|큐빝/gu,'큐비트').replace(/텀널링|터널린/gu,'터널링')
      .replace(/[^가-힣a-z0-9]+/gu,'')
      .replace(/^(?:(?:그렇다면|그러면|그럼|혹시|그런데|이번엔|저기요|궁금한데))+/u,'')
      .replace(/(?:설명해|알려)(?:줄수있나요|주실래요|주세요|줘요|줘)$/u,'알려')
      .replace(/(?:뭔가요|뭐에요|뭐예요|뭐야|무엇인가요|무엇이죠)$/u,'뭐')
      .replace(/(?:할수있나요|할수있어요|가능한가요)$/u,'가능')
      .replace(/(?:인가요|인가봅니다|인지요)$/u,'인가')
      .replace(/(?:되나요|돼요)$/u,'돼')
      .replace(/(?:하나요|해요)$/u,'해')
      .replace(/(?:습니까|나요|까요|죠|요)$/u,'');
  }

  // Inverse-frequency character trigrams give distinctive Korean expressions
  // more weight than shared particles and sentence endings. No tokenizer download.
  function grams(value) {
    const features = new Set();
    for (let i=0; i+2<value.length; i++) features.add(value.slice(i,i+3));
    return features;
  }

  let index;
  function corpus() {
    if (index) return index;
    const topics = [...window.QPlayPracticeTopics, ...window.QPlayPhysicsTopics, ...window.QPlayTechnologyTopics,
      ...window.QPlayExtraTopics, ...window.QPlayQuantumTopics, ...window.QPlayDnaTopics, ...(window.QPlayAtlasTopics || [])];
    const banks = Object.assign({}, window.QPlayFaqPhysics, window.QPlayFaqTech,
      window.QPlayFaqIntro, window.QPlayFaqApplied,window.QPlayFaqPractice);
    const byId = new Map(topics.map(topic => [topic.id,topic]));
    const rows = [], forms = [], exact = new Map(), postings = new Map();
    for (const topic of topics) {
      for (const qa of banks[topic.id]?.qas || []) {
        const row = {topic,qa,cues:(qa.cues || []).map(key).filter(cue => cue.length >= 3)};
        rows.push(row);
        for (const value of new Set([qa.q,...(qa.variants || [])].map(key))) {
          if (!value) continue;
          const form = {row, value, grams:grams(value), weight:0};
          forms.push(form);
          if (!exact.has(value)) exact.set(value,[]);
          exact.get(value).push(row);
          for (const part of form.grams) {
            if (!postings.has(part)) postings.set(part,[]);
            postings.get(part).push(form);
          }
        }
      }
    }
    const weights = new Map();
    for (const [part,documents] of postings) {
      const weight = Math.log1p(forms.length / documents.length);
      weights.set(part,weight);
      for (const doc of documents) doc.weight += weight;
    }
    index = {banks,byId,rows,exact,postings,weights};
    return index;
  }

  function scopeRows(rows,named,previous) {
    const scoped = rows.filter(row => named.includes(row.topic.id));
    if (scoped.length) return scoped;
    if (!named.length && previous) {
      const remembered = rows.filter(row => row.topic.id === previous);
      if (remembered.length) return remembered;
    }
    return rows;
  }

  function exactMatch(question,named,previous) {
    const entries = corpus().exact.get(key(question));
    if (!entries) return null;
    const candidates = scopeRows(entries,named,previous);
    return candidates.every(row => row === candidates[0]) ? candidates[0] : null;
  }

  function ranked(question,named,previous) {
    const data = corpus(), value = key(question);
    if (value.length < 4) return [];
    const hits = new Map(), scores = new Map();
    let total = 0;
    for (const part of grams(value)) {
      const weight = data.weights.get(part);
      // An unfamiliar fragment cannot boost a short match to a long unrelated question.
      total += weight || 5;
      if (weight) for (const form of data.postings.get(part)) hits.set(form,(hits.get(form) || 0)+weight);
    }
    for (const [form,shared] of hits) {
      const score = 2*shared/(total + form.weight);
      const row = form.row;
      const scoped = named.includes(row.topic.id) || (!named.length && row.topic.id === previous);
      const adjusted = score + (scoped ? .045 : 0);
      if (adjusted > (scores.get(row) || 0)) scores.set(row,adjusted);
    }
    // Short context-sensitive fragments are useful only within the user's named
    // subject or the remembered one. A generic word cannot choose a topic alone.
    for (const row of data.rows) {
      if (!named.includes(row.topic.id) && (named.length || row.topic.id !== previous)) continue;
      for (const cue of row.cues) {
        if (value.includes(cue)) {
          const strength = Math.min(.93,.67 + .026*cue.length);
          scores.set(row,Math.max(scores.get(row) || 0,strength));
        }
      }
    }
    return [...scores].sort((a,b) => b[1]-a[1]);
  }

  function related(row) {
    const group = corpus().banks[row.topic.id]?.qas || [];
    const at = group.indexOf(row.qa);
    const next = group[(at+1)%group.length];
    return [...new Set([next !== row.qa ? next?.q : null, '다른 예를 들어 주세요', ...(row.topic.followups || [])].filter(Boolean))].slice(0,3);
  }

  function reply(row) {
    if (!row) return null;
    const {qa,topic} = row;
    const bank = corpus().banks[topic.id];
    return {text:qa.a,link:topic.link,sources:qa.sources || bank.sources || topic.sources,
      followups:related(row),memory:{topic:topic.id,intent:'faq'}};
  }

  function match(question,named,previous) {
    const results = ranked(question,named,previous);
    if (!results.length) return null;
    const [[row,score],runner] = results;
    const inContext = named.includes(row.topic.id) || (!named.length && row.topic.id === previous);
    // Prefer clarification on ties or when only the subject name is shared.
    if (score < (inContext ? .69 : .78) || (runner && score-runner[1] < .055)) return null;
    return reply(row);
  }

  function examples(id) {
    const {byId,banks} = corpus(), topic = byId.get(id) || window.QPlayAtlasTopics?.find(t=>t.id===id);
    if (!topic) return [];
    const bank = banks[id] || {};
    const out = topic.example ? [{text:topic.example,sources:topic.sources, ...bank.baseExample}] : [];
    const options=bank.examples || topic.examples || [];
    const combined=[...out,...options.map(item => {
      if(typeof item==='string') {
        const row=window.QPlayDeep?.byId(item);
        return row ? {text:row.a,sources:row.sources || topic.sources} : {text:item,sources:topic.sources};
      }
      return {sources:bank.sources || topic.sources,...item};
    })];
    // For atlas lessons without separate example cards, show the actual worked
    // example linked to the entrance, then a distinct case on the same subject.
    if(topic.entry && combined.length<3) {
      const entry=window.QPlayDeep?.byId(topic.entry);
      if(entry) {
        const linked=window.QPlayDeep.related(entry).filter(x=>x.intent==='example').map(x=>x.row);
        const rows=window.QPlayDeep.rows().filter(r=>r.topic===id && r.kind==='worked');
        for(const r of [...linked,...rows]) {
          if(combined.some(x=>x.text===r.a))continue;
          combined.push({text:r.a,sources:r.sources||topic.sources});
          if(combined.length>=3)break;
        }
      }
    }
    return [...new Map(combined.filter(item=>item.text).map(item=>[item.text,item])).values()];
  }

  function suggestions(question,previous) {
    return ranked(question,[],previous).filter(([,score]) => score >= .38).slice(0,3).map(([row]) => row.qa.q);
  }

  window.QPlayFaq = {exact:(q,named,previous) => reply(exactMatch(q,named,previous)), match, examples, suggestions};
})();
