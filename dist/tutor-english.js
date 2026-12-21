(() => {
  'use strict';

  // Preserve the case of scientific unit prefixes. 1 meV and 1 MeV are
  // different questions. Keep signs, decimal points and bit strings distinct.
  function key(text) {
    return String(text || '').normalize('NFKC').replace(/[’‘]/gu, "'")
      .replace(/[−–—]/gu, '-').replace(/(\d),(?=\d{3}(?:\D|$))/gu, '$1')
      .replace(/(\d)\s*°(?![CFK])/gu,'$1 degrees').replace(/(\d)\s*%/gu,'$1 percent')
      .replace(/\bMeV\b/gu, 'megaelectronvolts').replace(/\bmeV\b/gu, 'millielectronvolts')
      .replace(/\bMHz\b/gu, 'megahertz').replace(/\bmHz\b/gu, 'millihertz')
      .toLowerCase().replace(/[.,:;!?“”"‘’()]/gu, (c, i, s) =>
        c === '.' && /\d/u.test(s[i - 1] || '') && /\d/u.test(s[i + 1] || '') ? '.' : ' ')
      .replace(/\s+/gu, ' ').trim();
  }
  const isEnglish = text => /[a-z]/iu.test(text) && !/[가-힣ㄱ-ㅎㅏ-ㅣ]/u.test(text);
  const formsCache = new WeakMap();
  function forms(row) {
    if (formsCache.has(row)) return formsCache.get(row);
    let value = row.en;
    if (!value) {
      for (const source of window.QPlayEnglishSources || []) {
        value = source(row);
        if (value) break;
      }
    }
    const list = Array.isArray(value) ? value : value ? [value] : [];
    formsCache.set(row, list);
    return list;
  }
  // Collapse grammatical variants and domain synonyms before scoring. Keep
  // concepts such as phase, probability and amplitude as separate coordinates.
  const stop = new Set(('a an the is are was were be been being do did does have has had '+
    'what which who how when am i we us my me you your he she it its this these that those their them '+
    'to of in on at and or as from into for by with then if there they than some something someone anyone '+
    'please tell say suppose indeed actually really exactly simply just still also already much way '+
    'would should can could will may might get gets got getting going go put want wanted ask wonder '+
    'show explain let help happens happen happening happened means mean meaning becomes become becoming s m t').split(/\s+/u));
  const equivalent = new Map();
  const classes = [
    'qubit qubits qbit qbits', 'bit bits digit digits', 'gate gates', 'photon photons',
    'energy energies', 'particle particles', 'measurement measure measures measuring measured measurements',
    'difference differ differs different differently differences distinguish distinction distinguishable',
    'example examples illustration illustrate', 'application applications utilization',
    'apply applies applying applied', 'advantage advantages benefit benefits', 'electron electrons',
    'result results outcomes outcome', 'observation observations observed', 'color colour colours colors coloured colored',
    'polarization polarisation', 'tunneling tunnelling tunneled tunnelled tunnels tunnel',
    'neighbor neighbour neighbors neighbours neighbouring neighboring', 'signal signals',
    'sample samples specimen specimens', 'device devices apparatus', 'station stations',
    'candidate candidates choice choices', 'sensor sensors', 'probability probabilities chance chances odds likelihood',
    'barrier barriers', 'width thickness widths', 'thicker wider', 'height heights', 'narrow narrows narrower narrowed', 'shuffle shuffles shuffled shuffling',
    'layer layers', 'year years', 'week weeks', 'seed seeds', 'select selected selection choosing choose chosen pick picked selecting',
    'line lines wire wires wiring wired', 'represent represents signifies signify denotes denote', 'require need needs requires required necessary needing',
    'prepare prepared preparing prepares preparation create creates make making generate generated',
    'basis bases', 'state states', 'path paths route routes', 'record records recorded', 'interference interfere interfering interferes',
    'fringe fringes', 'spacing separation', 'screen screens', 'further farther', 'split splits splitting',
    'observer observers observe observing', 'readout readouts', 'error errors mistake mistakes incorrect misread misreads',
    'time times', 'out output outputs', 'real actual', 'processor processors qpu chip chips',
    'simulate simulation simulations simulates', 'simulator simulators', 'display displays see seeing look view inspect',
    'amplitude amplitudes', 'distribution distributions', 'know knowing known', 'same identical equally equal',
    'superposition superpositions superpose superposed', 'entangled entangles entangle entangling entanglement',
    'intercept intercepting intercepted eavesdrop eavesdrops eavesdropping eavesdropper eavesdropped',
    'prove proves demonstrate demonstrates proof', 'collect collected collecting collection', 'detect detected detects detecting detection',
    'valid qualifying qualify marked', 'many multiple several', 'particular specific', 'favor favors favour favours prefer prefers biased',
    'key keys', 'polarizer polariser polarizers', 'slit slits opening openings', 'run running runs',
    'slower slow', 'faster speedup speedups', 'increase increases increasing raising raise raised greater larger higher',
    'decrease decreases decreasing reduce reduces reduced reducing lower smaller shrink shrinking',
    'enough sufficient', 'pass passes transmit transmitted transmission', 'recombine recombining recombination',
    'clue clues evidence hints hint', 'affect affects influenced influence effect', 'change changed changes alter altering alters',
    'haplotype haplotypes', 'chromosome chromosomes', 'marker markers mark', 'interact interaction interacts',
    'eliminate eliminated eliminates disappear disappears vanish vanishes remove removed removes', 'number counts count counting counted', 'frequency frequencies', 'temperature temperatures',
    'alive live living', 'dead death', 'mapping map maps', 'laboratory lab', 'diagram diagrams schematic schematics', 'string strings',
    'guarantee guarantees guaranteed necessarily always certain certainty definitely',
    'trial trials shot shots', 'thermal heat', 'field fields', 'shape shapes', 'compare comparing comparison compares',
    'flip flipped flipping flips', 'correlation correlations correlated correlate', 'estimate estimated estimating estimates',
    'pair pairs', 'account accounts', 'exclude excluding excludes', 'training train trained', 'weight weights weighted',
    'detector detectors', 'fit fitting fitted', 'use uses using used', 'algorithm algorithms', 'direction directions',
    'operation operations', 'rotation rotate rotated rotates rotating', 'site sites', 'variant variants',
    'draw drawn drawing draws picture sketch depiction', 'model models', 'fixed constant', 'memory storage', 
    'position positions', 'register registers', 'additional extra', 'quanta quantum', 'source sources',
    'relay relays', 'cloning clone cloned', 'copy copied copies copying', 'protection protect protects',
    'violate violates violating violation break breaks breaking', 'restore recover finding find recoverable',
    'imply implies indicate indicates', 'double doubles doubled doubling',
    'level levels', 'twice twofold', 'diagrammatic graphical', 'rare uncommon infrequent',
    'zeroes zeros', 'amount quantity quantities', 'massless masslessness', 'surface surfaces'
  ];
  for (const family of classes) {
    const [base,...other] = family.split(' ');
    for (const word of [base,...other]) if (!equivalent.has(word)) equivalent.set(word,base);
  }
  const phrases = [
    [/\bquantum key distribution\b/gu, ' qkd '],
    [/\bquantum processing unit\b/gu, ' qpu '],
    [/\b(?:physical quantum processor|actual quantum processor|real quantum hardware)\b/gu, ' real processor '],
    [/\bquantum bit(s?)\b/gu, ' qubit$1 '],
    [/\b(?:at least|a minimum of|no fewer than)\b/gu,' minimum '],
    [/\b(?:at most|a maximum of|no more than)\b/gu,' maximum '],
    [/\b(?:by myself|in practice|in general|in fact|as a matter of fact|in other words|in this case|on its own)\b/gu,' '],
    [/\b(?:in a single shot|in one shot|a single time|just once)\b/gu, ' once '],
    [/\b(?:single shot|every single time|at all times|has to|have to|had to|have i got to|is it necessary to)\b/gu, m => m.includes('time')?' guarantee ':m.includes('shot')?' once ':' require '],
    [/\b(?:stands? for|is meant by)\b/gu, ' represent '],
    [/\b(?:get(?:s|ting)? rid of|do(?:es)? away with)\b/gu, ' eliminate '],
    [/\b(?:isn|aren|doesn|didn|wouldn|couldn|shouldn|hasn|haven|wasn|weren)'t\b|\b(?:can't|cannot)\b/gu,' not '],
    [/\b(?:not\s+mov(?:e|ing)|no motion|at rest)\b/gu,' motionless '],
    [/\b(?:every one of|all of) (?:the )?\b/gu, ' all '],
    [/\b(?:end(?:s|ed)? up|turn(?:s|ed)? out|out of curiosity|i was wondering|what happens to)\b/gu, ' '],
    [/\b(?:an? )?(?:fifty[- ]fifty|50[-/:]50|half (?:of )?the time)\b/gu, ' fiftyfifty '],
    [/\bschr[oö]dinger(?:'s)?\b/gu,' schrodinger '],
    [/\b(?:afterward|afterwards|after the fact|long after|later on)\b/gu,' after '],
    [/\b(?:goes|went|going|passes|passed) through\b/gu,' pass '],
    [/\b(?:require|need) (?:a |another )?second (?:one|qubit)\b/gu,' require two qubits '],
    [/\b(?:one single|a lone|a solitary|just a single)\b/gu,' single '],
    [/\b(?:a pair of|both of the)\b/gu, ' two '],
    [/\b(?:whether|rather than|instead of)\b/gu,' or ']
  ];
  function lexical(text) {
    let copy=text;
    for (const [pattern, replacement] of phrases) copy=copy.replace(pattern,replacement);
    return copy;
  }
  function words(normal) {
    const raw=lexical(normal).match(/[a-z]+|[+-]?\d+(?:\.\d+)?|[%°]/gu)||[];
    return [...new Set(raw.map(t=>equivalent.get(t)||t).filter(t=>!stop.has(t)))];
  }
  let index;
  function catalogue() {
    if (index) return index;
    const exact = new Map(), postings = new Map(), docs = [];
    for (const row of window.QPlayQuestions.rows()) {
      const english = forms(row);
      for (const form of english) {
        const k = key(form);
        if (!k) continue;
        if (!exact.has(k)) exact.set(k,row);
        else if (exact.get(k)?.q !== row.q) exact.set(k,null);
        // Worked cases are resolved exactly or by their numerical calculator.
        // The sparse word index is only for the smaller set of written explanations.
        if (!row.concept) continue;
        const tokens = words(k);
        const doc = {row, tokens, k, constraints:constraints(k)};
        docs.push(doc);
        for (const token of tokens) {
          if (!postings.has(token)) postings.set(token,[]);
          postings.get(token).push(doc);
        }
      }
    }
    return index = {exact,postings,size:docs.length};
  }

  const cardinals = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty thirty forty fifty sixty seventy eighty ninety hundred thousand million'.split(' ');
  const countWords = new Set(cardinals);
  const countValue = word => {
    const i = cardinals.indexOf(word);
    if (i < 0) return word;
    if (i <= 20) return String(i);
    return String([30,40,50,60,70,80,90,100,1000,1000000][i - 21]);
  };
  const unitPattern = /\b(?:millielectronvolts?|megaelectronvolts?|electronvolts?|ev|kev|nm|cm|mm|km|micrometers?|millimeters?|milliseconds?|nanoseconds?|megahertz|millihertz|khz|ghz|thz|tesla|kelvin|degrees?|percent|watts?|volts?)\b|[%°]/gu;
  const transitionPattern = /\b([01])\s*(?:to|→)\s*([01])\b/gu;
  function constraints(normal) {
    const text = lexical(normal);
    const directions = [...text.matchAll(transitionPattern)].map(m => m[1]+'>'+m[2]).sort();
    const rest = text.replace(transitionPattern,' ')
      .replace(/\b(?:one of (?:them|those|these)|(?:particular|specific|which|this|that) one)\b/gu, ' ');
    const numeric = rest.match(/[+-]?\d+(?:\.\d+)?|[a-z]+/gu) || [];
    // Bare "one" is often a pronoun. All other stated counts (including
    // signs, bit strings, and word numbers) must agree before giving an answer.
    const numbers = numeric.filter(t => /\d/u.test(t) || (t !== 'one' && countWords.has(t))).map(countValue);
    const units = (rest.match(unitPattern) || []).map(u => u === '%' ? 'percent' : u === '°' ? 'degree' : u.replace(/s$/u,''));
    const atoms = words(normal);
    return {
      numbers:numbers.join(' '), directions:directions.join(' '), units:units.join(' '),
      negative:/\b(?:no|not|never|without|except)\b/u.test(text),
      direction:atoms.includes('increase') ? 'up' : atoms.includes('decrease') ? 'down' : ''
    };
  }
  function compatible(a,b) {
    return a.numbers === b.numbers && a.directions === b.directions && a.units === b.units &&
      a.negative === b.negative && (!a.direction || !b.direction || a.direction === b.direction);
  }
  function rank(text, forAnswer) {
    const normal = key(text), tokens = words(normal);
    if (!tokens.length || (forAnswer && tokens.length < 2)) return [];
    const {postings,size} = catalogue(), byDoc = new Map();
    const weight = t => Math.log1p(size / (1 + (postings.get(t)?.length || 0)));
    const total = tokens.reduce((sum,t) => sum + weight(t),0);
    const signature = forAnswer ? constraints(normal) : null;
    for (const t of tokens) {
      for (const doc of postings.get(t) || []) byDoc.set(doc,(byDoc.get(doc) || 0) + weight(t));
    }
    const rows = new Map();
    for (const [doc,shared] of byDoc) {
      const coverage = shared / total;
      if (coverage < (forAnswer ? .48 : .34)) continue;
      if (forAnswer && !compatible(signature,doc.constraints)) continue;
      const docWeight = doc.tokens.reduce((sum,t) => sum + weight(t),0);
      const recall = shared / docWeight;
      if (forAnswer && recall < .46) continue;
      // Balance the fraction of each question covered by the common terms.
      // This keeps a short subject label from swallowing a distinct question.
      const score = 2 * coverage * recall / (coverage + recall);
      if (score > (rows.get(doc.row) || 0)) rows.set(doc.row,score);
    }
    return [...rows].sort((a,b) => b[1] - a[1]);
  }
  // These turns carry no named subject. Reusing the Korean command preserves
  // the experiment's current settings, the selected example and the chat history.
  const followups = [
    [/^(?:why|why is that|why does that happen|how come)$/u,'왜 그런가요?'],
    [/^(?:(?:can|could|would) you )?(?:please )?(?:give|show|tell)(?: me| us)? (?:an? |one |another |a different |one more |a real[- ]world |a practical )?example(?: please)?$|^(?:another|one more|different) (?:real[- ]world )?example$|^for example$/u,'다른 예시는요?'],
    [/^(?:where is it used|what is it used for|where can (?:i|we) use (?:it|this)|how is (?:it|this) used|what are (?:its|the) applications)$/u,'어디에 쓰이죠?'],
    [/^(?:what are (?:its|the) (?:limitations|limits|drawbacks)|does it always work|when does (?:it|this) fail)$/u,'어떤 한계가 있어요?'],
    [/^(?:(?:can|could|would) you )?(?:please )?(?:explain|say|put) (?:that|it|this) (?:more simply|in (?:simple|simpler|plain) (?:terms|words|language))$|^(?:simpler please|more simply|in simple terms)$/u,'더 쉽게 설명해 주세요'],
    [/^(?:what happens (?:if|when) (?:the )?barrier (?:is|gets|becomes) thicker|what if (?:the )?barrier (?:is|gets) (?:thicker|wider))$/u,'그럼 장벽을 두껍게 하면요?'],
    [/^(?:can|could) (?:i|we) see (?:the |my )?(?:current )?results$|^(?:explain|show) (?:me )?my (?:current )?(?:results|measurements)$/u,'지금 측정 기록을 설명해 줘'],
    [/^(?:next|continue|go on)$/u,'계속 설명해 주세요'],
    [/^(?:what can i ask next|suggest (?:a|another) question)$/u,'다음 질문을 추천해 줘'],
    [/^(?:what if|what about|how about) (?:it (?:is|were) |we use )?([+-]?\d+(?:\.\d+)?) (nm|ev|degrees|%|shots)(?: instead| now)?$/u,
      m=>'그럼 '+m[1]+' '+({degrees:'도',shots:'회',ev:'eV'}[m[2]] || m[2])+'라면요?']
  ];
  function exactQuestion(input) {
    return isEnglish(input) ? catalogue().exact.get(key(input))?.q || null : null;
  }
  function equivalentQuestion(input, previous) {
    if (!isEnglish(input)) return null;
    const normal=key(input), match=exactQuestion(input);
    if (match) return match;
    const lesson=window.QPlayLearn?.koreanQuestionForEnglish?.(input);
    if (lesson) return lesson;
    const polite=normal.replace(/^(?:please |can you please |could you please )/u,'').replace(/ please$/u,'');
    const shorter=catalogue().exact.get(polite);
    if (shorter) return shorter.q;
    const calc=window.QPlayEverydayCalc, deep=window.QPlayDeep;
    const prior=previous?.rowId && deep?.byId(previous.rowId);
    if (prior) {
      const revised=calc?.withConditions(prior,input);
      if (revised) {
        if (revised.a===calc.byId(revised.id)?.a) return revised.q;
        // A question about an observed count needs the prior distribution.
        // Preserve it as a follow-up instead of substituting the mean.
        const count=input.match(/(?:^|[^\w.])([+-]?\d+(?:\.\d+)?)(?:\s|$)/u);
        if (count) {
          const blocked=/block|reject|absorb/iu.test(input);
          const probability=/probability|chance|odds/iu.test(input);
          return '정확히 '+count[1]+'개가 '+(blocked?'차단':'통과')+(probability?'할 확률은 얼마예요?':'한다고 보장되나요?');
        }
      }
    }
    const calculated=calc?.match(input) || (/\d/u.test(input) && window.QPlayPhotonCalculator?.match(input));
    if (calculated) return calculated.q;
    for (const [re,ko] of followups) {
      const m=polite.match(re);
      if (m) return typeof ko==='function'?ko(m):ko;
    }
    // The original tutor already handles some English subject names and domain
    // calculators. Only replace additional phrasing with a close, distinct match.
    const phrasing=window.QPlayEnglishPhrasing?.toKorean(input,previous);
    if (phrasing) return phrasing;
    const candidates=rank(input,true);
    if (candidates[0]?.[1] >= .69 && candidates[0][1]-(candidates[1]?.[1]||0) >= .065) return candidates[0][0].q;
    return null;
  }
  function search(text) {
    if (!isEnglish(text)) return [];
    const hit=catalogue().exact.get(key(text));
    return hit ? [hit] : rank(text,false).slice(0,90).map(([r])=>r);
  }
  // Literal catalogue searches may need worked questions with particular values.
  // Keep this separate from conversational matching: a partial query can suggest
  // several numerical exercises without claiming that one is the requested answer.
  function workedSearch(text, subject) {
    const normalized = key(text);
    const tokens = normalized.split(' ').filter(w => w && !stop.has(w));
    if (!tokens.length) return [];
    const tests = tokens.map(t => {
      // Check a whole number or unit, so 50 does not match 500 or 0.50.
      const escaped = t.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&');
      return new RegExp('(?:^|[^a-z0-9.+-])'+escaped+'(?=$|[^a-z0-9.])','u');
    });
    const found = new Set();
    for (const [title,row] of catalogue().exact) {
      if (row && !row.concept && (!subject || row.topic===subject) && tests.every(test=>test.test(title))) found.add(row);
    }
    return [...found];
  }
  window.QPlayEnglish = {forms,exactQuestion,equivalentQuestion,search,workedSearch,isEnglish,key};
})();
