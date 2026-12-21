(() => {
  'use strict';

  const link = {label:'두 DNA 빈칸을 함께 푸는 원리', href:'#learn/optimization'};
  const pct = p => (p * 100).toFixed(1) + '%';
  const score = c => c.cost.toFixed(3);
  const siteName = site => site === 0 ? '첫 번째 빈칸(7번째 글자)' : '두 번째 빈칸(13번째 글자)';
  const prompts = ['왜 이 글자를 골랐어?', '두 방법은 무엇이 달라요?', '어느 쪽이 더 정확해요?'];

  function readSite(q) {
    if (/(첫번째|첫째|첫칸|첫자리|첫글자|첫빈칸|첫염기|[17]번째|[17]번(?:째|자리|빈칸))/.test(q)) return 0;
    if (/(두번째|둘째|둘쨋|두째|둘째칸|두번쨰|2번째|13번째|(?:2|13)번(?:째|자리|빈칸))/.test(q)) return 1;
    return null;
  }

  function readMethod(q) {
    const classic = /이웃|다수결|기존방식|통계방식|하플로타입/.test(q);
    const circuit = /퀴임퓨터|큐임퓨터|quimputer|양자/.test(q);
    if (classic && !circuit) return 'classic';
    if (circuit && !classic) return 'quantum';
    if (classic || circuit || /두방법|둘다|둘중|비교|차이|다른점|뭐가달/.test(q)) return 'both';
    return null;
  }

  function explainChoice(state, site, method) {
    const {baseline: vote, circuitChoice: best, candidates, matches, total} = state;
    const lines = [];
    if (method !== 'quantum') {
      const pick = site === null ? vote.name : siteName(site) + '에 ' + vote.letters[site];
      lines.push('이웃 다수결은 ' + pick + '를 추천해요. 양옆의 글자가 같은 ' + matches +
        '개 중 ' + vote.count + '개가 ' + vote.name + '여서 이 짝의 표가 가장 많습니다.');
    }
    if (method !== 'classic') {
      const others = candidates.filter(c => c.bits !== best.bits && (site === null || c.bits[site] !== best.bits[site]));
      const rival = others.reduce((a,b) => a.cost <= b.cost ? a : b);
      const pick = site === null ? best.name : siteName(site) + '의 ' + best.letters[site];
      lines.push('양자 복원 모형의 추천은 ' + pick + '입니다. DNA ' + total + '개에서 얻은 ' +
        (state.lambda ? '자리별 단서와 두 글자가 함께 나타나는 경향' : '자리별 단서') +
        '으로 네 짝을 비교했어요. 점수가 낮을수록 단서에 잘 맞습니다. ' +
        '회로에서 가장 자주 나오는 '+best.name+'의 확률은 '+pct(best.probability)+'이고 점수는 ' + score(best) + ', ' +
        (site === null ? '나머지 중 최저점 ' : '이 자리가 다른 후보 중 최저점 ') + rival.name + '는 ' + score(rival) + '이에요.');
    }
    return lines.join('\n');
  }

  function accuracy(state,site) {
    if (!state.truth) return state.name + '의 모의 정답은 아직 가려져 있어요. ' +
      '현재는 두 방법의 추천과 회로의 추출 확률을 볼 수 있습니다. 맞힌 자리를 세려면 정답을 먼저 열어 주세요.';
    const {truth, baseline, optimal, circuitChoice} = state;
    if (site !== null) {
      const verdict = c => c.letters[site] + (c.letters[site] === truth.letters[site] ? '(맞음)' : '(틀림)');
      return state.name + ' ' + siteName(site) + '의 모의 정답은 ' + truth.letters[site] +
        '입니다. 이웃 다수결은 ' + verdict(baseline) + ', 전수 최저점은 ' + verdict(optimal) + ', 회로 최빈은 ' + verdict(circuitChoice) + '입니다.';
    }
    const count = c => c.letters.filter((base,i) => base === truth.letters[i]).length;
    return state.name + '의 모의 정답은 ' + truth.name + '입니다. 빈칸 2개 중 이웃 다수결(' +
      baseline.name + ')은 ' + count(baseline) + '개, 전수 최저점(' + optimal.name + ')은 ' + count(optimal) + '개, 회로 최빈(' + circuitChoice.name + ')은 ' +
      count(circuitChoice) + '개를 맞혔어요. 이 결과는 지금 선택한 교육용 표본과 단서 설정에 해당합니다.';
  }

  function formatMissing(p,n) {
    const v = 100 * Math.exp(n * Math.log1p(-p));
    if (v > 0 && v < 0.01) return '0.01% 미만';
    if (v === 0 && p < 1) return '0.01% 미만';
    return v.toFixed(2) + '%';
  }

  function create(getState, actions) {
    function describe() {
      const s = getState();
      return s.name + ' · 결합 ' + (s.lambda ? '켬' : '끔') + ' · 각 방식 ' + s.draws + '회 · 정답 ' +
        (s.truth ? '공개' : '가림');
    }

    function answer(question, previous = {}) {
      const s = getState(), q = String(question).replace(/①/g,'첫번째').replace(/②/g,'두번째').normalize('NFKC').toLowerCase().replace(/\s+/gu,'');
      const memory = previous?.revision === s.revision ? previous : {};
      const explicitSite = readSite(q);
      const site = explicitSite ?? memory.site ?? null;
      const explicitMethod = readMethod(q);
      const method = explicitMethod || memory.method || 'both';
      function reply(text,topic,extra={}) {
        return {text, link, memory:{revision:s.revision, site, method, topic}, ...extra};
      }
      function action(label,callback) {
        return {label, run() { if (getState().revision === s.revision) callback(); }};
      }
      if (/날씨|강수|비가?올|점심|로또|시세|가격|판매|구매|발명자|개발자|누가(?:만들|발명|개발)|언제(?:발견|발명|개발)|몇년도|출시일/.test(q)) return null;
      if (/(?:빈칸|가린(?:자리|위치|글자)|복원할(?:자리|위치)).*(?:어디|어느위치|몇번째|몇번)|(?:어디|몇번째|어느위치).*(?:빈칸|가렸|복원)/.test(q)) {
        return reply(s.name + '에서 가린 자리는 ' + siteName(0) + '과 ' + siteName(1) + '예요. 같은 두 자리에서 이웃 다수결과 양자 복원 모형이 고른 글자를 비교해 보세요.', 'choice',
          {followups:['첫 번째 빈칸은 왜 그렇게 골랐어요?', '두 번째 빈칸은 왜 그렇게 골랐어요?']});
      }
      if (/(?:이실험|여기서)(?:의)?(?:목적|목표|무엇을배|뭘배|왜하는)|왜두방법.*비교/.test(q)) {
        return reply('같은 DNA에서 두 자리를 가렸을 때, 양끝이 맞는 이웃에서 가장 흔한 두 칸 조합과 전체 표의 점수에서 고른 조합이 어디서 달라지는지 보는 실험이에요. 같은 점수표의 전수 최저점과 회로 최빈도 대조하세요. 두 줄의 네모를 비교하고 모의 정답을 열어 어느 추천이 맞는지 확인해 보세요.',
          'guide',{followups:['두 방법은 무엇이 달라요?','어느 쪽이 더 정확해요?']});
      }
      if (/(?:뭐|뭘|무엇|어디|어느버튼)[^?]{0,6}(?:누르|누르면|눌러|클릭)|어떻게(?:실험|시작|사용)|실험(?:은|을)?어떻게(?:시작|하|해)|(?:뭐|무엇)부터(?:하|해)|실험(?:순서|하는법|방법)/.test(q)) {
        return reply(`지금은 ${s.name}예요. 먼저 ‘이웃 다수결’과 ‘양자 복원 모형’ 줄의 네모난 글자를 비교하세요. 궁금한 네모를 누르면 그 자리를 고른 이유가 나와요. 어느 쪽이 맞았는지 보려면 모의 정답을 열어 비교하세요.`,
          'guide',{followups:['첫 번째 빈칸은 왜 그렇게 골랐어요?','두 번째 빈칸은 왜 그렇게 골랐어요?','어느 쪽이 더 정확해요?']});
      }
      if (/막대|세로눈금|0회인데|아직(?:안뽑|뽑지않)|안뽑았는데.*(?:%|퍼센트)/.test(q)) {
        const record = s.draws ? `지금까지 각 방식으로 ${s.draws}회 뽑아 이 짝은 무작위 ${s.randomHits}회, 회로 ${s.circuitHits}회 나왔어요.`
          : '추출 기록은 아직 0회예요. ‘각 방식으로 20번 뽑기’를 누르면 실제로 센 횟수가 생깁니다.';
        return reply(`두 막대는 ${s.name}에서 추천한 짝 ${s.circuitChoice.name}를 한 번 뽑을 이론 확률이에요. 무작위 쪽은 25.0%, 회로 쪽은 ${pct(s.circuitChoice.probability)}예요. ${record}`,
          'sampling',{followups:['지금 추출 기록은?','그럼 37번 뽑으면?','어느 쪽이 더 정확해요?']});
      }
      const namedSample = q.match(/표본([abc])/);
      if (namedSample && s.name.slice(-1).toLowerCase() !== namedSample[1]) {
        const name = namedSample[1].toUpperCase();
        return reply('화면에는 ' + s.name + '의 조건이 열려 있어요. 표본 ' + name + '로 바꾸면 그 표본의 후보를 비교할 수 있습니다.','choice',
          {action:action('표본 ' + name + ' 열기', () => actions.select('ABC'.indexOf(name)))});
      }
      const inLab = /표본|이웃다수결|다수결|유전형데이터복원|양자복원모형|quimputer|큐임퓨터|퀴임퓨터|회로|무작위|후보|점수|비글|beagle|희귀변이|빈칸|dna|염기|이글자|두방법|두방식|결합단서|추천(?:한)?짝|두자리|이실험|이체험|모의정답/.test(q);
      if (/실제벼|실제연구|연구결과|비글|beagle|희귀변이/.test(q) || (/논문/.test(q) && inLab)) {
        const note = window.QPlayCatalog.find(item => item.id === 'dna');
        return reply(note.study + ' 이 실험 화면의 두 빈칸은 교육용 표본입니다.', 'study',
          {link:{label:'유전형 데이터 복원 실험 연구 노트',href:'#notes/dna'}, followups:['지금 표본에서는 누가 더 정확해요?']});
      }
      if (/더빠|속도|실행시간|빠른가|빠른지/.test(q) && (inLab || /^(?:(?:그러면|그럼)?(?:어느쪽이|둘중에|둘중누가|누가))?더빠/.test(q))) {
        return reply('이 체험에서는 네 후보를 모두 채점한 다음, 회로가 각 후보를 뽑을 확률을 계산해요. 두 방법의 실행 시간을 재지 않았기 때문에 여기서 속도 차이를 판단하기는 어렵습니다.', 'speed',
          {followups:['추천한 짝이 나올 확률은?','어느 쪽이 더 정확해요?']});
      }
      const coupling = /결합|두자리사이|함께나타|짝단서|연관성|단서/.test(q);
      const switching = /끄|꺼|끈|켜|켠|키면|없애|빼|뺀|뺐|없이|바꾸|바뀌|바꿔|바꾼|달라져|반대/.test(q);
      if (coupling && switching) {
        let next = 1 - s.lambda;
        if (/끄|꺼|끈|없애|빼|뺀|뺐|없이/.test(q)) next = 0;
        else if (/켜|켠|키면/.test(q)) next = 1;
        const alternative = actions.alternative(next);
        const setting = next ? '켠' : '끈';
        const extra = {followups:['어느 쪽이 더 정확해요?','두 번째 빈칸은 왜 그렇게 골랐어요?']};
        if (next !== s.lambda) extra.action = action('결합을 ' + (next ? '켜서' : '꺼서') + ' 비교', () => actions.setCoupling(next));
        return reply(s.name + '에서 두 빈칸의 결합 단서를 ' + setting + ' 조건으로 계산하면 이웃 다수결은 ' + s.baseline.name +
          '입니다. 양자 복원 모형의 현재 추천은 ' + s.circuitChoice.name + ', ' + setting + ' 조건의 추천은 ' + alternative.circuitChoice.name +
          '이고 그 조건에서 회로가 추천한 짝을 한 번 뽑을 확률은 ' + pct(alternative.circuitChoice.probability) + '예요.', 'coupling', extra);
      }
      const shortFollowup = /^(?:(?:그럼|그러면|그래서|그런데|그건|그거|그방법은|그쪽은))?(?:왜|왜요|왜그래|왜그래요|왜그렇죠|어떻게|어때|어때요|이유는|이유는요)[?？.!]*$/.test(q);
      if (shortFollowup && q.includes('왜') && memory.topic === 'sampling') {
        return {...reply('무작위 추출은 네 후보를 같은 비율로 뽑아요. 회로에서는 DNA 단서로 매긴 점수에 따라 후보마다 나올 확률이 달라져요. 여러 번 뽑아 센 횟수에는 우연한 차이도 들어갑니다.', 'sampling'),
          memory,followups:['지금 추출 기록은?','그럼 37번 뽑으면?']};
      }
      const locusFollowup = explicitSite !== null && !/왜|이유|고른|골랐|선택|추천/.test(q);
      const selectionVsTruth = /왜|어떻게|인데|는데|해도|여도/.test(q) && /자주|많이(?:뽑|나)|확률.*높|좋은후보|좋은짝/.test(q) &&
        /틀릴|틀려|틀렸|틀리|정답|정확|맞지않|못맞/.test(q);
      if (selectionVsTruth) {
        const extra = {followups:['지금 표본에서는 누가 더 정확해요?','추천한 짝이 나올 확률은?']};
        if (!s.truth) extra.action = action('모의 정답 공개', actions.reveal);
        return reply('회로에서 자주 뽑힌다는 것은 그 짝이 우리가 준 단서와 점수 기준에 잘 맞는다는 뜻이에요. 단서가 부족하거나 이 표본의 주변 DNA가 흔한 패턴과 다르면, 점수가 좋은 후보도 실제 빈칸을 틀릴 수 있어요. 정확도는 가려 둔 정답과 글자를 직접 비교해야 알 수 있어요.', 'accuracy',extra);
      }
      const asksAccuracy = /정답|정확|우수|이점|장점|우위|우월|맞혔|맞췄|맞았|맞아|맞나|맞는|맞아요|틀렸|틀린|낫나|더나은|더좋|믿어|성능/.test(q);
      const accuracyScope = inLab || explicitSite !== null || /(?:누가|어느쪽|둘중|이자리|이거|이게|어느방법|어느방식|뭐가|그럼).*(?:맞|정확|틀|낫|좋)|^(?:모의)?정답/.test(q);
      if ((asksAccuracy && accuracyScope) || (locusFollowup && memory.topic === 'accuracy')) {
        const extra = {followups:['첫 번째 빈칸은 맞았어요?','두 번째 빈칸은 맞았어요?']};
        if (!s.truth) extra.action = action('모의 정답 공개', actions.reveal);
        const general = /항상|이점|장점|우위|우수|우월|더좋|더나은/.test(q)
          ? '전체 참조 표로 점수를 계산하면 양끝이 일치하는 이웃만 센 조합 빈도와 다른 후보가 나올 수 있어요. 추출 확률은 후보가 나올 가능성이고, 정확도는 가려 둔 염기와 맞는지를 비교한 결과예요. ' : '';
        return reply(general + accuracy(s,site), 'accuracy', extra);
      }
      const requested = q.match(/(-?[\d,]+(?:\.\d+)?)\s*(?:번|회|샷)(?!째|자리|빈칸)/);
      const explicitPair = q.match(/(?<![a-z])([acgt])[·,\-/]?([acgt])(?![a-z])/i);
      const code = q.match(/(?<!\d)([01]{2})(?!\d|번째|회|번|샷)/);
      const sampling = /확률|몇번|몇회|추출|뽑|기록|관측|나왔|나오|안나|드물|자주|기댓|기대횟|평균몇/.test(q) || !!requested;
      const trialScope = inLab || explicitSite !== null || explicitPair || code || /뽑|추출|측정기록|실험기록|관측기록|지금기록|지금까지|나온횟수/.test(q) ||
        (memory.topic === 'sampling' && /(?:한번도|하나도|한번이라도|한번이상|적어도|최소한번).{0,12}확률/.test(q)) ||
        /^(?:(?:그럼|그러면|그렇다면))?(?:[+−-]?[\d,.]+(?:번|회|샷)(?:더|씩)?(?:이면|면|은|이라면)?|(?:(?:한번도안나올|나올|그|이론|지금|현재))*확률은?)[?？.!]*$/.test(q);
      if ((sampling && trialScope) || (memory.topic === 'sampling' && locusFollowup)) {
        let n = requested ? Number(requested[1].replace(/,/g,'')) : null;
        if (n === 0 && /0회(?:나올|나온|나왔|일확률)/.test(q)) n = null;
        if (n !== null && (!Number.isSafeInteger(n) || n < 1 || n > 1000000 ||
            !/^-?(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(requested[1]))) {
          return reply('기대 횟수를 계산할 시행 수를 1~1,000,000회 사이의 정수로 입력해 주세요.', 'sampling');
        }
        const prior = memory.topic === 'sampling' ? memory : {};
        const recorded = /기록|관측|실측|실제로|지금까지|나왔/.test(q);
        const miss = /한번도|하나도안|전혀안|안(?:나|뽑|볼|보|봤)|못(?:볼|보|봤|본|뽑|나오|나올)|(?:보|뽑|나오)지(?:도)?(?:못|않)|없을|없었|제로|(?<![\d,])0회/.test(q);
        const seen = /적어도|한번이라도|한번이상|한번은|최소한번|최소1번|한차례라도/.test(q);
        const mean = /기댓|기대|평균|예상횟/.test(q);
        const metric = miss ? 'miss' : seen ? 'seen' : recorded ? 'record' : mean ? 'mean' :
          n !== null ? (['miss','seen'].includes(prior.metric) ? prior.metric : 'mean') : /확률/.test(q) ? 'rate' : 'record';
        const rememberN = n ?? prior.n ?? null;
        const candidate = explicitPair ? s.candidates.find(c => c.letters.join('').toLowerCase() === explicitPair[1]+explicitPair[2]) :
          code ? s.candidates.find(c => c.bits === code[1]) :
          s.candidates.find(c => c.bits === prior.pairBits) || (method === 'classic' ? s.baseline : s.circuitChoice);
        if (!candidate) return reply('이 표본에서 가린 두 자리는 '+s.candidates.map(c => c.name).join(', ')+' 네 짝이 가능해요.', 'sampling');
        const samplingSite = explicitPair || code ? null : explicitSite ??
          (/이글자|이염기|이자리/.test(q) ? site : prior.samplingSite ?? null);
        const baseInQuery = q.replace(/표본[abc]/g,'').match(/(?<![a-z])([acgt])(?![a-z])/i);
        const base = samplingSite === null ? null : baseInQuery ? baseInQuery[1].toUpperCase() :
          (samplingSite === prior.samplingSite ? prior.base : null) || candidate.letters[samplingSite];
        if (base && !s.candidates.some(c => c.letters[samplingSite] === base)) {
          return reply(siteName(samplingSite)+'에서 이 실험이 비교하는 글자는 '+
            [...new Set(s.candidates.map(c => c.letters[samplingSite]))].join(', ')+'예요.', 'sampling');
        }
        const p = base ? s.candidates.reduce((sum,c) => sum + (c.letters[samplingSite] === base ? c.probability : 0),0) : candidate.probability;
        const uniform = base ? .5 : .25;
        const label = base ? siteName(samplingSite) + '에 ' + base + '가 나올' : candidate.name + '를 뽑을';
        const target = base ? '이 글자가' : '이 짝이';
        let text = s.name + '에서 한 번 추출할 때 ' + label + ' 이론 확률은 무작위 ' + pct(uniform) + ', 양자 회로 ' + pct(p) + '입니다.';
        if (base) text += ' 네 짝 중 이 자리에 ' + base + '가 들어간 두 후보의 확률을 더했어요.';
        const reps = rememberN ?? (s.draws || 20);
        if (metric === 'miss') {
          text += ' 같은 조건에서 독립적으로 ' + reps + '번 뽑아 ' + target + ' 한 번도 나오지 않을 확률은 무작위 ' +
            formatMissing(uniform,reps) + ', 양자 회로 ' + formatMissing(p,reps) + '예요.';
        } else if (metric === 'seen') {
          const chance = prob => {
            const value = -100 * Math.expm1(reps * Math.log1p(-prob));
            return value > 99.99 && prob < 1 ? '99.99% 초과' : value.toFixed(2) + '%';
          };
          text += ` 같은 조건에서 ${reps}번 독립적으로 뽑아 ${target} 한 번 이상 나올 확률은 무작위 ${chance(uniform)}, 양자 회로 ${chance(p)}예요.`;
        } else if (metric === 'mean') {
          text += ' 각각 ' + reps + '번 뽑을 때 기대 횟수는 무작위 ' + (reps * uniform).toFixed(2) +
            '회, 양자 회로 ' + (reps*p).toFixed(2) + '회입니다. 실제 기록은 뽑을 때마다 달라질 수 있어요.';
        } else {
          if (base || candidate.bits !== s.circuitChoice.bits) text += ' 화면의 추출 기록은 현재 추천 짝 ' + s.circuitChoice.name + '만 집계해요.';
          if (s.draws) {
            text += ' 지금까지 각 방식 ' + s.draws + '회에서 ' + s.circuitChoice.name +
              '가 나온 횟수는 무작위 ' + s.randomHits + '회, 양자 회로 ' + s.circuitHits + '회예요.';
          } else text += ' 현재 추출 기록은 0회입니다.';
        }
        const drawN = n ?? 20;
        const extra = {memory:{revision:s.revision, site,method,topic:'sampling',pairBits:candidate.bits,
          samplingSite,base,n:rememberN,metric}, followups:['그럼 37번 뽑으면?','한 번도 안 나올 확률은?','지금 추출 기록은?']};
        if (!base && candidate.bits === s.circuitChoice.bits && drawN <= 1000)
          extra.action = action('각 방식 ' + drawN + '회 추가 추출',()=>actions.draw(drawN));
        return reply(text,'sampling',extra);
      }
      const methodFollowup = /^(?:(?:그럼|그러면|이제))?(?:이웃다수결|이웃방식|기존방식|양자방식|양자복원모형|양자쪽|통계방식|quimputer|두방법)(?:은|는|의경우는|은어때요)?[?？.!]*$/.test(q);
      const choice = explicitSite !== null || methodFollowup || /이글자|왜이걸|왜이거|왜이짝/.test(q) ||
        (inLab && /다른|차이|달라|비교|같은|점수|고른|골랐|고르|추천|왜|이유|선택|무슨짝/.test(q)) ||
        (shortFollowup && memory.topic === 'choice');
      if (!choice) return null;
      if (site === null && /이글자|이염기|이자리|이칸|이걸왜|왜이걸/.test(q)) {
        return reply('어느 빈칸을 볼까요? 첫 번째는 DNA의 7번째, 두 번째는 13번째 글자예요. 비교 표에서 궁금한 글자를 직접 눌러도 됩니다.', 'choice',
          {followups:['첫 번째 빈칸은 왜 그렇게 골랐어요?','두 번째 빈칸은 왜 그렇게 골랐어요?']});
      }
      return reply(s.name + '에서 ' + (site === null ? '가린 두 자리를 함께 봅니다.' : 'DNA의 ' + (site === 0 ? '7번째' : '13번째') + ' 글자를 살펴볼게요.') + '\n' +
        explainChoice(s,site,method), 'choice',
        {followups:[site === 0 ? '그럼 두 번째는?' : '그럼 첫 번째는?',method === 'classic' ? '양자 방식은?' : '이웃 다수결은?','두 자리의 단서를 끄면?']});
    }
    return {id:'dna', prompts, describe, answer};
  }

  window.QPlayDnaTutor = {create};
})();
