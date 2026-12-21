(() => {
  'use strict';

  // Korean particles attach to names, while an English alias must be a complete word.
  // Keep original word boundaries when matching a whitespace-insensitive spelling.
  function normalize(value) {
    return String(value || '').normalize('NFKC').toLowerCase()
      .replace(/[‘’']/gu, '').replace(/[“”"「」]/gu, '')
      .replace(/큐빗|큐빝|큐빋/gu, '큐비트').replace(/뭔가여|뭔가용/gu, '뭔가요').trim();
  }
  const pack = text => normalize(text).replace(/\s+/gu, '');
  function searchable(value) {
    const original = normalize(value);
    const offsets = [];
    let compact = '';
    for (let i = 0; i < original.length; i++) {
      if (/\s/u.test(original[i])) continue;
      compact += original[i];
      offsets.push(i);
    }
    return {original, compact, offsets};
  }

  function mentioned(query, topics) {
    const hits = [];
    for (const topic of topics) {
      for (const alias of new Set([topic.name, ...topic.aliases])) {
        const term = pack(alias);
        if (!term) continue;
        let at = query.compact.indexOf(term);
        while (at >= 0) {
          const end = at + term.length;
          const before = query.original[query.offsets[at]-1] || '';
          const after = query.original[query.offsets[end-1]+1] || '';
          if (!(/^[a-z]/.test(term) && /[a-z]/.test(before)) &&
              !(/[a-z]$/.test(term) && /[a-z]/.test(after))) hits.push({topic,at,end});
          at = query.compact.indexOf(term, end);
        }
      }
    }
    // “큐비트” contains “비트”. Reserve the longer occurrence; a separate “비트” still counts.
    hits.sort((a,b) => (b.end-b.at) - (a.end-a.at) || a.at-b.at);
    const spans = [];
    for (const hit of hits) {
      if (!spans.some(other => hit.at < other.end && hit.end > other.at)) spans.push(hit);
    }
    const chosen = spans.sort((a,b) => a.at-b.at).map(h => h.topic);
    return [...new Set(chosen)];
  }

  function liveRequest(q) {
    return /(?:[-+]?\d[\d,.]*|열|백|천)번(?!째)|\d[\d,.]*(?:회|샷)|표본[abc]|[②①]|(?:첫|두|세|네|[1-4]|7|13)번째(?:빈칸|글자|자리|염기)|[01]{2,}이?(?:가|는|을|를|이나|나올|나오|안나|의확률)|미관측확률|지금까지|방금|실험기록|측정기록|추출기록|내기록|(?:지금|현재|이번|내가고른).*(?:결과|확률|측정|기록|막대|후보|표본|조건)|(?:이|두)막대|[몇얼]마나?나왔|몇번나|어떤버튼|뭘누|처음에.*(?:눌|누르)|(?:[acgt](?:를|을|가)|이(?:글자|염기|짝)).*(?:고른|골랐|선택|추천)|두(?:방법|후보).*(?:지금|이번|어느쪽)|지금.*(?:달라|다르)|(?:[1-4]큐비트|큐비트[1-4]개).*(?:몇개|몇가지|조합수|늘리면|이면)|단서(?:를)?(?:끄|켜|꺼|켜서)|(?:결합|표시)(?:을|를)?(?:빼면|하면|끄면|켜면|없애면)|되감으면|되돌리면|바로측정하면|한번도안|실제연구|논문결과|실제벼/.test(q);
  }

  const comparator = /비교|차이|다른점|다른건|다른거|어떻게다르|어떻게다른|뭐가다르|뭐가다른|무엇이다르|어디가다르|무슨차|뭐가달라|무엇이달라|뭐가다릅|구별|구분|어떻게가려|같은건가|같은거|같나요|같아|달라|다른가|다르죠|differe|compar|versus|vs\.?/;
  const facetMatchers = [
    ['example', /예시|예제|예를|예로|예하나|다른예|실제예|한가지더|하나(?:만)?더|사례|가령|일상에서|실생활|실험예|구체적인쓰임|쓰임새하나|example/],
    ['simple', /쉽게|더쉽|쉬운말|비유|analogy|analogies|풀어서|어려워|어렵네|어렵다|무슨말|다시말|간단히|간단하게|한줄|한문장|한마디|중학생|어린이|아이에게|초등|초보|잘모르겠|이해가안|이해안|설명을다시|더자세|simpler|simply|inplain|eli5/],
    ['why', /왜|이유|필요|목적|무슨역할|어떤역할|역할|어디에(?:쓰|사용)|어디(?:에)?쓸|언제쓰|무엇에쓰|무슨쓸모|어떤도움|어떤이점|장점|어디에활용|why|purpose|usedfor/],
    ['how', /원리|작동|동작|과정|무슨일을해|어떤일을해|어떻게(?:바꿔|바꾸|추정|하|되|돼|쓰|쓰이|읽|측정|계산|구|만들|알|정|가려|가르|구별|찾)|방법|howdo|howis|howare|howcan|mechanism/],
    ['definition', /뭐|무엇|뭔가|뭔지|뭔데|머에요|머예요|머야|어떤뜻|뜻|의미|정의|개념|이란|란무|란말|알려|설명|어떤거|어떤건|어떤것|궁금|가르쳐|정리해|what|meaning|define|definition|explain|tellmeabout/]
  ];
  const intentOf = q => facetMatchers.find(([, pattern]) => pattern.test(q))?.[0];
  const unhandled = /가격|얼마(?:예요|에요|죠)|어디서사|주가|주식|언제출시|언제발명|발명한사람|누가발명|최초|역사|영화추천|영업시간|몇년|뉴스|대통령|날씨|점심|저녁메뉴|돈벌|맛집|몇와트|몇개까지|몇명이|몇킬로|언제까지|판매가|만드는회사|어느회사/;
  const standalone = /^(?:그럼|그러면|그렇다면|이번엔|그래서|그럼혹시|혹시)?(?:[!?.,]*)(?:이|가|은|는|란|도|요|이요|은요|는요|이죠|인지)?[?!.,]*$/;

  function isEllipsis(q) {
    const rest = q.replace(/^(?:(?:그럼|그러면|그렇다면|그중|그중에|그건|그거|그걸|그게|그것도|그쪽은|이건|이게|이걸|다시|좀더|좀|조금|아까말한것|그말은|더|그런데|이번엔|둘을|둘의|둘은|잘모르겠는데|잘모르겠어|이해가안되는데|다른|한가지더))+/,'');
    return /^(?:구체적인쓰임|쓰임새|실험예|생활속|일상에서|일상생활|실생활|예를|예시|예하나|예로|다른예|또다른|하나만더|한개더|하나더|한가지더|사례|실제예|비유|쉽게|쉬운말|중학생|고등학생|아이에게|어린이|초등|초보|한줄|한문장|단순히|간단|무슨말|무슨뜻|더자세|자세히|다시말|설명|어떻게(?:돼|되|해|작동|동작|쓰|읽)|왜(?:요|죠|그|필요|쓰|중요|이런|저런|[?!]|$)|이유|어떤의미|이해가안|어렵|장점|한계|이점|좋은점|단점|차이|비교|예컨대|why|howso|example|analogy|simpler|whatdoyoumean)/.test(rest);
  }

  function namedAnswer(query, matches, prior, topics, labId) {
    let candidates = matches.length ? matches : prior ? [prior] : [];
    // Some misconceptions specify both parts of a relationship without naming a
    // glossary entry. Select only these distinctive meanings, then check its own prompts.
    const linked = /^(?:그중|그중에|그럼|그러면|그걸|거기서|그때|그쪽|그대로)/.test(query.compact);
    if (prior && linked && !candidates.includes(prior)) {
      const detailed = prior.questions?.some(row => row.patterns.some(fragment =>
        pack(fragment).length >= 5 && query.compact.includes(pack(fragment))));
      if (detailed) candidates = [...candidates,prior];
    }
    const unsaid = [
      ['sampling_probability', /(?:(?:자주|많이).{0,5}(?:뽑|나[와오온])|뽑히|뽑힌|뽑으면|추출확률|확률이높).*(?:정답|맞|정확|틀릴|틀려|틀린|틀리)/, 'dna'],
      ['measurement', /(?:같은큐비트|한큐비트|동일한큐비트).*(?:다시읽|연속으로읽|반복측정)|읽기전.*(?:값이이미정해|이미값이정해)/],
      ['computer', /(?:모든|가능한)(?:가능한)?답.*(?:한번에|한꺼번에).*(?:볼|보|읽|얻)/],
      ['imputation', /(?:dna|유전자|염기).*(?:편집|고치는|바꾸는|바꾸나)/, 'dna'],
      ['entanglement', /(?:빛보다빠르|초광속|즉시통신|초광속통신)/]
    ];
    for (const [id, cue, room] of unsaid) {
      if ((!room || labId === room) && cue.test(query.compact)) {
        const topic = topics.find(t => t.id === id);
        if (topic && !candidates.includes(topic)) candidates = [...candidates,topic];
      }
    }
    let best = null;
    for (const topic of candidates) {
      for (const question of topic.questions || []) {
        for (const fragment of question.patterns) {
          const term = pack(fragment);
          if (term && query.compact.includes(term) && (!best || term.length > best.length)) {
            best = {topic,text:question.answer,length:term.length};
          }
        }
      }
    }
    return best;
  }

  function aboutAdvantage(q) {
    return /(?:왜|무슨이점|무슨장점).{0,6}양자(?:를|방식|연산|계산|컴퓨터).{0,7}(?:써|쓰|이용|사용)|양자(?:방식|연산|계산)(?:이|을|은|의|에는)?.*(?:장점|이점|이득|뭐가좋|뭐가더좋|왜좋|왜쓰|왜써)|양자(?:를|방식을|컴퓨터를)왜(?:쓰|써)|양자방식(?:이|은|는)?.*(?:항상|무조건).*(?:더정확|더빠|더빨|좋)/.test(q);
  }

  function namesUnknownSubtopic(q, topic) {
    if (topic.id !== 'quantum') return false;
    // A recognized umbrella noun alone cannot explain an unfamiliar compound noun.
    return /(?:양자|quantum)(?!역학|물리|라는|이라는|라니|라는게|라는말|자체|개념|뜻|의미|는|란|가|를|과|의|에서|에관해|에대해|이란|이무엇|이뭔|이뭐)[가-힣a-z]{2,}(?:이란|란|라는|은|는|가|이|란말|뜻|의미)(?:뭘|뭐|뭔|무엇|어떤|궁금|무슨|알려|뜻)/.test(q);
  }

  function asksAboutPriorPair(q, topic) {
    let rest = q;
    for (const alias of [topic.name,...topic.aliases].map(pack).sort((a,b) => b.length-a.length)) {
      if (alias && rest.includes(alias)) { rest = rest.replace(alias,''); break; }
    }
    // A prior partner can fill an omitted noun in “그럼 비트랑은?”. If the user
    // actually supplied a different, unsupported second subject, ask for clarification.
    return /^(?:(?:그럼|그러면|그렇다면|그것|그거|그게|그것과|둘|둘의|아까말한거|이거|이게|이랑|하고|하곤|랑|와|과|이|가|는|은|도|의|요|뭐가|뭐|뭔|무엇이|무슨|어떤|어디가|어떻게|달라|달라요|다른가요|다른가|다른점|다른지|다르냐|다를까|다를까요|다르잖아|다르나요|다른데|다릅니까|다르죠|다르|차이가|차이점|차이는|차이|비교하면|비교해줘|비교|같나요|같은가|같은거|한줄로|예로|예를들어|설명해줘|알려줘|[?!.·,]))+$/.test(rest);
  }

  function response(topic, text, intent, other, options) {
    const followups = options || topic.followups || [];
    return {text, link:topic.link, sources:topic.sources, followups, memory:{topic:topic.id, other:other?.id, intent}};
  }
  const compareEntry = (a,b) => a.compare?.[b.id] || b.compare?.[a.id];
  function compared(a,b,facet) {
    const entry = compareEntry(a,b);
    if (entry && typeof entry !== 'string' && entry[facet]) return entry[facet];
    if (facet === 'example') return [a.example,b.example].filter(Boolean).join('\n\n');
    if (facet === 'simple' && entry && typeof entry !== 'string' && entry.simple) return entry.simple;
    if (entry) return typeof entry === 'string' ? entry : entry.text;
    return [a.simple || a.definition,b.simple || b.definition].join('\n\n');
  }
  function comparison(a,b,facet) {
    return response(a,compared(a,b,facet),'compare',b,
      [facet === 'example' ? '차이를 한 줄로 말해 줘' : '둘의 차이를 예로 들어 줘', ...(a.followups || [])].slice(0,3));
  }

  function explain(topic,facet,q) {
    if (facet === 'limits') {
      const benefit = topic.benefits || topic.why;
      if (topic.limits && benefit && /장점|이점|좋은점/.test(q)) return benefit + '\n\n' + topic.limits;
      return topic.limits || null;
    }
    return topic[facet] || topic.simple || topic.definition;
  }

  // Use full questions as evidence for everyday phrasing that omits the technical term.
  // A near match needs substantial character overlap and a lead over the next topic.
  const questionKey = value => pack(value).replace(/[?!.,·？]/gu,'')
    .replace(/^(?:그렇다면|이번엔|그러면|그럼|혹시|그런데)/u,'')
    .replace(/(?:알려주세요|알려줘요|알려줘)$/u,'알려')
    .replace(/(?:뭔가요|뭐예요|뭐에요|뭐야|무엇인가요|무엇이죠)$/u,'뭐')
    .replace(/(?:인가요|입니까|이죠)$/u,'인가').replace(/(?:나요|까요|죠|요)$/u,'');
  const triples = value => new Set(Array.from({length:Math.max(0,value.length-2)},(_,i) => value.slice(i,i+3)));
  let phraseIndex;
  function authoredQuestion(value,topics) {
    const key = questionKey(value);
    if (!key) return null;
    if (!phraseIndex) phraseIndex = topics.flatMap(topic => (topic.utterances || []).map(text => {
      const key = questionKey(text);
      return {topic,key,grams:triples(key)};
    }));
    const exact = phraseIndex.find(row => row.key === key);
    if (exact) return exact.topic;
    if (key.length < 10) return null;
    const grams = triples(key);
    const scores = new Map();
    for (const row of phraseIndex) {
      if (Math.min(key.length,row.key.length) / Math.max(key.length,row.key.length) < .80) continue;
      let same = 0;
      for (const part of grams) if (row.grams.has(part)) same++;
      const score = 2 * same / (grams.size + row.grams.size);
      if (score >= .78 && score > (scores.get(row.topic) || 0)) scores.set(row.topic,score);
    }
    const ranked = [...scores].sort((a,b) => b[1] - a[1]);
    return ranked.length && (!ranked[1] || ranked[0][1]-ranked[1][1] >= .09) ? ranked[0][0] : null;
  }

  function answerOne(value, previous, labId, topics) {
    const query = searchable(value), q = query.compact;
    if (!q) return null;
    const prior = topics.find(topic => topic.id === previous?.topic);
    let matches = mentioned(query, topics);
    if (/(?:농업|농작물|디지털육종|작물연구).{0,10}양자|양자.{0,10}(?:농업|농작물|디지털육종|작물연구)/.test(q)
        && matches.every(t=>t.id==='quantum' || t.id==='quantum_agriculture')) {
      const agriculture = topics.find(t=>t.id==='quantum_agriculture');
      if (agriculture) matches=[agriculture];
    }
    const named = matches.map(topic => topic.id);
    const faq = window.QPlayFaq;
    const exact = faq?.exact(value,named,prior?.id);
    if (exact) return exact;
    const key = questionKey(value);
    const continues = prior?.continuations?.some(cue => questionKey(cue) === key);
    const authored = continues ? prior : authoredQuestion(value,topics);
    const surveyedHistory = matches.some(t => t.id === 'quantum_history')
      && /예시|사례|설명|쉽게|무슨뜻|뭐예요|이란|어떻게시작/.test(q)
      && !/가격|뉴스|주가|몇년|발명자|최초.{0,8}(?:회사|장치)/.test(q);
    if (!authored && (liveRequest(q) || (!surveyedHistory && unhandled.test(q)))) return null;
    // 'MRI에서 양자랑 어떤 관련이 있어요?' asks about the specific technique.
    if (matches.length > 1 && !/(?:차이|비교|vs|어떻게다르)/.test(q)) {
      matches = matches.filter(t => t.id !== 'quantum');
    }
    if (authored && (continues || !comparator.test(q))) matches = [authored];
    else if (authored && !matches.includes(authored)) matches = [authored,...matches];
    if (!authored && aboutAdvantage(q)) {
      const advantage = topics.find(topic => topic.id === 'advantage');
      if (advantage) matches = [advantage];
    }
    const peer = topics.find(topic => topic.id === previous?.other);
    const wantsLimits = /한계|단점|어려운점/.test(q);
    // “크기가 다르면 색도 달라요?” asks what a change does to a single subject.
    // An explicit comparison (“양자점과 LED는 왜 달라요?”) still has two subjects.
    const changesProperty = matches.length === 1 && /(?:에따라|바꾸면|바뀌면|달라지면|다르면|작아지면|커지면|줄이면|늘리면|변하면).{0,18}(?:달라|다르|바뀌|변하|어때|어떻)/u.test(q);
    const facet = wantsLimits ? 'limits' : intentOf(q) || (changesProperty ? 'how' : null);
    const compares = (comparator.test(q) && !changesProperty) || (matches.length > 1 && /말고.*(?:안되|안돼|될까|가능)/.test(q)) ||
      (previous?.topic && /(?:이랑|랑|와|과|하고)(?:은|는|도|요)?[?!]*$/.test(q));
    const lookup = !authored && faq?.match(value,named,prior?.id);
    if (lookup) return lookup;
    const special = namedAnswer(query, matches, prior, continues ? [prior] : topics, labId);
    if (special) return response(special.topic,special.text,'specific');
    if (prior && !matches.length && facet === 'example' && isEllipsis(q)) {
      if (peer && previous.intent === 'compare') return comparison(prior,peer,facet);
      return response(prior,prior.example || prior.simple || prior.definition,'example');
    }
    if (compares) {
      if (!matches.length && (!prior || !isEllipsis(q))) return null;
      const first = matches[0] || prior;
      const omittedPartner = first && (!matches.length || asksAboutPriorPair(q,first) || /^(?:그럼|그러면)?(?:그거|그것|그게|이거|방금말한것)(?:랑|하고|와|과|하곤|는|은)/.test(q));
      const previousOptions = [prior,peer].filter(topic => topic && topic !== first);
      const rememberedPartner = omittedPartner && previousOptions.find(t => compareEntry(first,t));
      const second = matches[1] || rememberedPartner || (omittedPartner ? previousOptions[0] : null);
      if (first && second && first !== second) {
        if (matches.length === 1 && second === prior) return comparison(prior,first,facet);
        return comparison(first,second,facet);
      }
      if (!first) return null;
      const candidates = topics.filter(t => t !== first && compareEntry(first,t)).slice(0,3);
      if (!candidates.length) return null;
      return response(first,`어떤 개념과 비교할까요? 아래에서 질문을 고르거나 비교할 두 개념의 이름을 적어 주세요.`,'chooseComparison',null,
        candidates.map(t => `${first.name} · ${t.name} 차이는?`));
    }
    if (!matches.length) {
      if (!prior || !facet || !isEllipsis(q)) return null;
      if (peer && previous.intent === 'compare') return comparison(prior,peer,facet);
      const text = explain(prior,facet,q);
      return text ? response(prior,text,facet) : null;
    }
    if (matches.length === 1 && prior && previous.intent === 'chooseComparison' && prior !== matches[0]) {
      return comparison(prior,matches[0],facet);
    }
    const explicitDefinition = /뭐(?:고|며)|무엇이며|무엇이고|뭔지랑|각각.*(?:뭐|뜻|설명)|둘다.*(?:뜻|설명)|두개념.*(?:뜻|설명)/.test(q);
    if (matches.length > 1 && explicitDefinition) {
      const pair = matches.slice(0,2);
      return response(pair[1],pair.map(t => t.definition).join('\n\n'),'definition',null,
        [`${pair[0].name} · ${pair[1].name} 차이는?`, ...(pair[1].followups || [])].slice(0,3));
    }
    const topic = matches.find(t => [t.name,...t.aliases].some(term => {
      const word = pack(term);
      return q.includes(word+'은') || q.includes(word+'는') || q.includes(word+'란');
    })) || matches[matches.length-1];
    if (namesUnknownSubtopic(q,topic)) return null;
    const stripped = [topic.name, ...topic.aliases].map(pack).sort((a,b)=>b.length-a.length)
      .find(term => term && q.includes(term));
    const bare = matches.length === 1 && stripped && standalone.test(q.replace(stripped,''));
    if (!facet && !bare && !authored) return null;
    // In the DNA lab a short “그럼 이웃 다수결은?” continues the currently selected base.
    if (bare && !facet && !prior && labId === 'dna' && /^(?:그럼|그러면|이번엔)/.test(q)) return null;
    const mode = facet || 'definition';
    const text = explain(topic,mode,q);
    return text ? response(topic,text,mode) : null;
  }

  function answer(question, previous, labId) {
    const topics = [...(window.QPlayPracticeTopics || []), ...(window.QPlayExtraTopics || []), ...(window.QPlayPhysicsTopics || []), ...(window.QPlayTechnologyTopics || []), ...(window.QPlayQuantumTopics || []), ...(window.QPlayDnaTopics || []), ...(window.QPlayAtlasTopics || [])];
    if (!topics.length) return null;
    return answerOne(question,previous,labId,topics);
  }
  window.QPlayTutorLanguage = {answer};
})();
