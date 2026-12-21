(() => {
  'use strict';

  const modes = {spread:'동전과 중첩', phase:'부호와 간섭', linked:'함께 움직이는 얽힘'};
  const ordinals = ['첫', '두', '세', '네'];
  const fmt = n => n.toLocaleString('ko-KR');
  const signature = s => [s.n, s.mode, s.inverse, s.mode === 'phase' && s.marked].join('/');
  function settingsLabel(s) {
    const mark = s.mode === 'phase' ? (s.marked ? ' · 표시 남기기' : ' · 표시 없이') : '';
    return `${s.n}큐비트 · ${modes[s.mode]}${mark} · ${s.inverse ? '되감아 측정' : '바로 측정'}`;
  }

  // Only exact endpoints of our ideal circuits receive 0% or 100%.
  function percent(p, exact = true) {
    if (!exact && p < 0.00005) return '0.01% 미만';
    if (!exact && p > 0.99995) return '99.99% 초과';
    return Number((100 * p).toFixed(2)) + '%';
  }
  function eventTotal(values, outcome) {
    if (outcome.word !== undefined) return values[parseInt(outcome.word, 2)];
    const mask = values.length >> (outcome.place + 1);
    return values.reduce((sum,value,i) => sum + (Number(Boolean(i & mask)) === outcome.bit ? value : 0), 0);
  }
  function outcomeName(outcome) {
    return outcome.word === undefined ? `${ordinals[outcome.place]} 번째 자리의 ${outcome.bit}` : `결과 ${outcome.word}`;
  }

  const shotNumber = /([+−-]?\d[\d,]*(?:\.\d+)?)\s*(?:번|회|샷)(?!째)/;
  function countIn(question) {
    const explicit = question.match(shotNumber);
    if (explicit) return Number(explicit[1].replaceAll(',', '').replace('−','-'));
    const words = {한:1, 두:2, 세:3, 네:4, 다섯:5, 여섯:6, 일곱:7, 여덟:8, 아홉:9, 열:10, 백:100, 천:1000};
    const written = question.match(/(한|두|세|네|다섯|여섯|일곱|여덟|아홉|열|백|천)\s*(?:번|회)(?!째)\s*(?:동안|측정|던지|뽑|재면|했|해|이면|이라면|으로|만|씩|에서|은|[?？]|$)/);
    // “한 번도” / “한 번이라도” describe an event across trials, not the trial count.
    return written ? words[written[1]] : null;
  }
  function requestedOutcome(q, n, fallback) {
    // “네 큐비트에서 1111” names the register size. An ordinal names a particular bit.
    const place = q.match(/(첫|두|세|네|[1-4])(?:번?째(?:자리|비트|큐비트)|자리)(?:의|가|는|에서)?(?:나온|나오는|나올)?([01])(?![01])/)
      || q.match(/(첫)(?:비트|큐비트)(?:의|가|는|에서)?(?:나온|나오는|나올)?([01])(?![01])/);
    if (place) {
      const pos = Number(place[1]) || ordinals.indexOf(place[1]) + 1;
      return pos <= n ? {value:{place:pos-1, bit:Number(place[2])}} : {error:`지금 조건에는 ${n}자리만 있어요. 왼쪽부터 어떤 자리를 살펴볼까요?`};
    }
    if (/(앞면|뒷면)/.test(q)) return {value:{place:0, bit:q.includes('앞면') ? 0 : 1}};
    const match = /(?<![\d.,+-])([01]+)(?![\d.,]|번|회|샷|개|큐비트|큐빗|자리|번째|%)/.exec(q);
    const word = match?.[1];
    if (!word) return {value:fallback};
    if (word.length === n) return {value:{word}};
    if (word.length === 1) {
      if (/(전체|전부|모두)/.test(q)) return {value:{word:word.repeat(n)}};
      return {ambiguous:word};
    }
    return {error:`현재 ${n}큐비트에서는 결과를 ${n}자리로 적어요. 질문의 ${word}는 ${word.length}자리예요. 화면에 있는 조합을 골라 주세요.`};
  }

  function requestedQubits(question) {
    const numberWords = {한:1, 하나:1, 두:2, 둘:2, 세:3, 셋:3, 네:4, 넷:4, 다섯:5, 여섯:6, 일곱:7, 여덟:8, 아홉:9, 열:10};
    const leading = question.match(/(?<![\d.])([+−-]?\d+(?:\.\d+)?)\s*(?:개(?:의)?\s*)?큐(?:비트|빗)|(?<![가-힣])(한|두|세|네|다섯|여섯|일곱|여덟|아홉|열)\s*(?:개(?:의)?\s*)?큐(?:비트|빗)/u);
    const trailing = question.match(/큐(?:비트|빗)(?:가|를|는|의)?\s*([+−-]?\d+(?:\.\d+)?|한|두|세|네|다섯|여섯|일곱|여덟|아홉|열)\s*개/u);
    const counted = question.match(/큐(?:비트|빗)(?:가|를|는)?\s*(하나|둘|셋|넷)(?=\s|이면|이라면|라면|일|로|이|을|은|는|[?.!]|$)/u);
    const token = leading?.[1] || leading?.[2] || trailing?.[1] || counted?.[1];
    return token === undefined ? null : numberWords[token] ?? Number(token.replace('−','-'));
  }

  function scenario(q, previous, askedN) {
    const settings = {...previous};
    if (askedN !== null) settings.n = askedN;
    if (!Number.isInteger(settings.n) || settings.n < 1 || settings.n > 4) return {error:'이 실험대에서는 1~4큐비트 회로를 비교할 수 있어요. 몇 개로 계산할까요?'};
    if (/얽힘|얽히|얽혀|얽힌/.test(q) && /(이면|이라면|일때|에서|으로|어때|어떻|그래|하면|어지면|어도|혀도|이라도)/.test(q)) {
      if (settings.n === 1) return {error:'두 큐비트가 어떻게 함께 움직이는지 보려면 최소 두 개가 필요해요. 큐비트 수를 2개 이상으로 골라 주세요.'};
      settings.mode = 'linked';
      settings.inverse = false;
    }
    if (/독립|따로준비|동전과중첩으로/.test(q)) {settings.mode='spread'; settings.inverse=false;}
    if (/표시없이|표시를?없애|표시를?지우|부호를?빼/.test(q)) {settings.mode='phase'; settings.marked=false;}
    else if (/표시를?남기|표시를?하면|표시를?넣/.test(q)) {settings.mode='phase'; settings.marked=true;}
    const direct = /바로측정|바로읽|그냥측정|되감지않|되감기전|되돌리기전/.test(q);
    if (!direct && /되감|되돌|다시합|역회로/.test(q)) {
      if (settings.mode === 'spread') {settings.mode='phase'; settings.marked=false;}
      settings.inverse=true;
    }
    if (direct) settings.inverse=false;
    if (settings.n === 1 && settings.mode === 'linked') {settings.mode='spread'; settings.inverse=false;}
    return {settings};
  }

  function asksResultCount(text) {
    return /(?:가능한|나올수있는|실제로나온|관측된|기록된|측정된|지금까지나온)?(?:결과|조합|비트열|문자열)(?:의|가|를|은|는|이|들|만)*(?:총|모두)?(?:몇가지|몇개|몇종류|개수|의수)|몇(?:가지|개)의?(?:결과|조합|비트열)|가능한경우의수/u.test(text);
  }
  function makeTutor({read, distributions, measure, applySettings}) {
    const describe = () => {
      const s = read();
      return settingsLabel(s) + ` · 각각 ${fmt(s.shots)}회 측정`;
    };
    function answer(question, prior = {}) {
      const normalized = question.normalize('NFKC').trim().toLowerCase();
      const q = normalized.replace(/\s+/g,'');
      const s = read();
      const mem = prior?.revision === s.revision ? prior : {};
      const requested = countIn(normalized);
      const askedN = requestedQubits(normalized);
      const directRecord = /내기록|측정기록|방금|실제기록|이번결과|지금(?:측정|결과)|지금.*(?:기록|결과)/.test(q);
      if (/날씨|강수|비가?올|주식|로또|복권|점심|기온|씨앗|dna|유전자|하플로타입|큐빔/.test(q)) return null;
      const theoryLink = {label:'측정 횟수와 드문 결과', href:'#learn/shots'};
      // Requests for a person, product, date or price cannot be inferred from a lab record.
      if (/누가(?:만들|발명|발견|개발|정했)|만든사람|발명자|개발자|가격|판매|구매|언제(?:발명|발견|개발)|몇년도|출시일/.test(q)) return null;
      if (/(?:이실험|여기서)(?:의)?(?:목적|목표|무엇을배|뭘배|왜하는)|왜동전(?:으로|과|이랑)비교/.test(q)) {
        return {text:'동전과 큐비트는 바로 읽으면 둘 다 반반처럼 보일 수 있어요. 여기서는 읽기 전에 회로를 되감았을 때도 둘이 같은지 비교합니다. 먼저 ‘동전과 중첩’에서 관측 비율을 보고, ‘부호와 간섭’에서 ‘표시 없이’와 ‘다시 합쳐 측정’을 골라 보세요.',
          followups:['회로를 되감으면?','지금 측정 기록을 설명해 줘'],link:{label:'측정 전 되감기와 간섭',href:'#learn/interference'}};
      }
      if (/(?:뭐|뭘|무엇|어디|어느버튼)[^?]{0,6}(?:누르|누르면|눌러|클릭)|어떻게(?:실험|시작|사용)|(?:실험|측정)(?:은|을)?어떻게(?:시작|하|해)|(?:뭐|무엇)부터(?:하|해)|실험(?:순서|하는법|방법)/.test(q)) {
        return {text:`지금은 ${settingsLabel(s)}이에요. ‘각각 10회 측정’을 누르면 동전과 큐비트 기록이 나란히 생겨요. 그다음 ‘각각 100회 측정’을 눌러 각 카드의 누적 관측 비율이 어떻게 바뀌는지 보세요.`,
          followups:['지금 측정 기록을 설명해 줘','이 막대는 무슨 뜻이야?'], link:theoryLink};
      }
      if (/막대|세로눈금|색눈금|0회인데|아직측정(?:을)?안했|안쟀는데|안재도|안했는데.*(?:%|퍼센트)/.test(q)) {
        const reading = s.shots ? `지금은 각각 ${fmt(s.shots)}회를 측정했어요. 카드의 횟수를 누적 횟수로 나누면 색 막대의 비율이 됩니다.`
          : '지금은 0회라 관측 비율이 아직 비어 있어요. 측정하기 전부터 보이는 세로 눈금은 이 회로로 예상한 이론 확률입니다.';
        return {text:`색 막대는 직접 센 비율이고, 세로 눈금은 같은 조건을 여러 번 되풀이할 때 예상하는 비율이에요. ${reading}`, followups:['지금 측정 기록을 설명해 줘','왜 딱 반반이 안 돼요?'],link:theoryLink};
      }
      const sizeQuestion = asksResultCount(q) || /몇가지|몇개의?조합|조합(?:의)?(?:수|개수)|가능한(?:결과|숫자|조합|비트열).*(?:몇|개수)|(?:결과|조합|비트열).*(?:총몇|모두몇)|어떤조합.*(?:가능|나올)|나올수있는조합|조합(?:이|은|은모두)?몇개/.test(q);
      const hasOdds = /확률|(?:몇번|몇회)나|한번도/.test(q);
      if (sizeQuestion && !hasOdds && /(?:실제로|지금까지|측정에서|기록에서|화면에서|방금)(?:나온|나왔|본|나타난|측정한|관측한)|관측된|측정된|기록된|기록(?:의|에서|된)?(?:결과|조합|비트열)|나온(?:결과|조합|비트열)|(?:결과|조합|비트열)(?:이|가|은|는)?(?:몇가지|몇개|몇종류)(?:나왔|나온|관측)/u.test(q)) {
        if(!s.shots) return {text:'현재 화면에는 측정 기록이 0회라 실제로 관측한 결과 종류도 0가지예요. 처음 측정하면 각 표에서 한 번 이상 나온 조합을 셀 수 있어요.',followups:['지금 측정 기록을 설명해 줘'],link:theoryLink};
        const count=key=>Array.from(s.results[key]).filter(value=>value>0).length;
        return {text:`현재 화면에서 각각 ${fmt(s.shots)}회 측정했어요. 한 번 이상 기록된 서로 다른 조합은 큐비트가 ${count('quantum')}가지, 동전이 ${count('control')}가지예요. 이 수는 표에 실제로 나타난 종류를 센 값이에요.`,followups:['지금 측정 기록을 설명해 줘'],link:theoryLink};
      }
      if (sizeQuestion && !hasOdds && /조합|큐비트|큐빗|비트열|가능한(?:숫자|결과)|나올수있는/.test(q)) {
        const {settings,error} = scenario(q, /지금|현재|화면/.test(q) ? s : (mem.settings || s), askedN);
        if (error) return {text:error};
        const count = 2 ** settings.n;
        const d = distributions(settings.n,settings.mode,settings.inverse,settings.marked);
        const possible = Array.from(d.quantum, (prob,index) => prob > 1e-12 ? index.toString(2).padStart(settings.n,'0') : null).filter(word=>word!==null);
        const outcomes = possible.length === count ? '모두 나올 수 있어요.'
          : `${possible.join(', ')} ${possible.length}가지만 나올 수 있어요.`;
        const hypothetical = signature(settings) !== signature(s);
        const prefix = hypothetical ? `현재 화면은 ${s.n}큐비트예요. 질문의 조건을 가정해 계산할게요. ` : '';
        const remembered = {n:settings.n, mode:settings.mode, inverse:settings.inverse, marked:settings.marked};
        return {text:`${prefix}큐비트 ${settings.n}개를 한 번 읽으면 ${settings.n}자리 결과 하나가 남아요. 각 자리에 0과 1을 쓸 수 있어서 서로 다른 비트열은 ${count}가지예요. ‘${settingsLabel(settings)}’ 조건에서는 그중 ${outcomes}`,
          memory:{revision:s.revision,settings:remembered,kind:'rate'},
          followups:['지금 측정 기록을 설명해 줘','회로를 되감으면?'],link:{label:'큐비트와 측정',href:'#learn/qubit'}};
      }
      // A subject name by itself never selects the probability calculator.
      const missCue = /한번도|하나도안|전혀안|안나[왔오와올온옴]|안(?:뜨|떠|볼|보|봤|뽑)|못(?:볼|보|봤|본|뽑|나오|나올)|(?:보|뽑|나오)지(?:도)?(?:못|않)|없었|빗나|미관측|고장/.test(q);
      const seenCue = /적어도|한번이라도|한번이상|한번은|최소한번|최소1번|한차례라도/.test(q);
      const eventContext = /확률|결과|조합|비트열|측정|추출|던지|관측|고장|[01](?:이|가|만|은|는|을|를)/.test(q);
      const outcomeCue = ((missCue || seenCue) && eventContext) || /앞면|뒷면|반반|50%|[01](?:이|가|만|은|는|을|를)|첫자리|전체[01]/.test(q);
      const reading = /(?:측정|관측|실험)(?:한|하면|할때|값|결과|횟수|기록|비율)|(?:결과|비율|숫자)(?:는|가|이|를|만)?(?:왜|어떻|어때|얼마|달라|바뀌|변|나와)|왜(?:매번|자꾸|계속)?(?:달라|바뀌|흔들)|(?:지금|현재|이번)(?:회로|조건|설정|분포)|실제로.*나/.test(q);
      const changing = /되감|되돌|다시합|역회로|바로측정|바로읽|따로준비|독립.*(?:하면|이면)|표시(?:를)?(?:없이|남기|넣|없애)|얽(?:힘|히|혀|힌).*(?:이면|하면|혀도|힐때|일때|으로)|(?:\d+큐(?:비트|빗)|큐(?:비트|빗)\d+개).*(?:면|에서|늘리|바꾸)/.test(q);
      const labSubject = /큐비트|큐빗|동전|회로|간섭|얽힘|관측|측정|조합|비트열|실험/.test(q);
      const odds = /확률|기댓값|기대횟수|관측비율|나올비율/.test(q) && (labSubject || outcomeCue || /^(?:(?:그럼|그|이론|실제|지금|현재|나올|그럴|한번나올))*확률/.test(q));
      const continuation = mem.settings && /^(?:(?:그럼|그러면|그건|그게|그렇다면))?(?:왜요?|왜죠|왜그래요?|왜그런가요|얼마나|몇번|몇회|어때요?)[?？.!]*$/.test(q);
      const compareSpeed = labSubject && /항상.*(정확|빠르|좋)|더빠른|더빨라|더정확|속도.*(차이|빠르)/.test(q);
      const shortCount = /^(?:그럼|그러면|그렇다면)?[+−-]?[\d,.]+(?:회|번|샷)(?:씩|만)?(?:더|면|이면|이라면|할때|에서는|은|은요)?[?？.!]*$/.test(q);
      const asksForTrials = requested !== null && (outcomeCue || labSubject || shortCount || (mem.settings && /(?:번|회)(?:이면|면|이라면)/.test(q)));
      if (!(directRecord || outcomeCue || reading || changing || odds || continuation || compareSpeed || asksForTrials || /^[01]+[?？]?$/.test(q))) return null;
      if (compareSpeed) {
        return {text:'이 실험에서는 동전과 큐비트가 각 조합을 내는 비율을 비교해요. 회로를 되감으면 분포가 어떻게 달라지는지는 확인할 수 있어요. 실행 시간이나 예측 정확도를 비교하는 실험은 여기서 수행하지 않아요.',followups:['동전과 큐비트의 확률을 비교해 줘'],link:{label:'큐비트와 측정',href:'#learn/qubit'}};
      }
      if (requested !== null && (!Number.isSafeInteger(requested) || requested <= 0)) {
        return {text:'측정 횟수는 1 이상의 정수로 적어 주세요. 예를 들어 “37번이면?”으로 물을 수 있어요.',memory:mem};
      }
      const {settings, error} = scenario(q, directRecord ? s : (mem.settings || s), askedN);
      if (error) return {text:error};
      const expected = {n:settings.n, mode:settings.mode, inverse:settings.inverse, marked:settings.marked};
      const hypothesis = signature(expected) !== signature(s);
      const targetIndex = expected.mode === 'phase' && expected.marked ? 2 ** (expected.n-1) : 0;
      const lastTarget = mem.settings?.n === expected.n ? mem.outcome : null;
      const fallback = lastTarget || {word:targetIndex.toString(2).padStart(expected.n,'0')};
      const selection = requestedOutcome(q, expected.n, fallback);
      const side = q.includes('동전') && !/큐비트|큐빗|양자|비교|차이|다른|달라/.test(q) ? 'control'
        : /양자|큐비트쪽|큐빗쪽/.test(q) ? 'quantum' : (mem.side || 'quantum');
      let kind = directRecord ? 'record' : (mem.kind || 'rate');
      if (missCue || /없어/.test(q)) kind='miss';
      else if (seenCue) kind='seen';
      else if (/[01]만(?:나|뜨)|매번같|전부같|항상같/.test(q)) kind='all';
      else if (/비교|차이|반반|50%|왜달라|왜다르/.test(q)) kind='compare';
      else if (/기대|평균|몇개|몇번나/.test(q)) kind='mean';
      else if (/한번에|한번나올확률/.test(q)) kind='rate';
      if (requested !== null && (kind==='record' || kind==='rate' || kind==='compare')) kind='mean';
      const trials = requested ?? ((!directRecord && mem.kind === kind && mem.trials) || s.shots || 10);
      const memory = {revision:s.revision, settings:expected, side, kind, trials};
      if (selection.ambiguous !== undefined) {
        const bit=selection.ambiguous, whole=bit.repeat(expected.n);
        return {text:`${expected.n}큐비트에서 “${bit}”는 한 자리를 가리킬 수도, 모든 자리가 같은 결과를 가리킬 수도 있어요. 어느 쪽인지 골라 주세요.`,memory,followups:[`첫 자리의 ${bit}`,`전체 ${whole}`]};
      }
      if (selection.error) return {text:selection.error,memory};
      const outcome = selection.value;
      memory.outcome = outcome;
      const d = hypothesis ? distributions(expected.n,expected.mode,expected.inverse,expected.marked) : s.dist;
      const probability = key => {
        const p = eventTotal(d[key],outcome);
        // Round-off from repeated Hadamard gates can move exact endpoints slightly.
        return p >= 1-1e-12 ? 1 : p <= 1e-12 ? 0 : p;
      };
      const p = probability(side), other = probability(side === 'quantum' ? 'control' : 'quantum');
      const sideName = side === 'quantum' ? '큐비트' : '동전', otherName = side === 'quantum' ? '동전' : '큐비트';
      const focus = outcomeName(outcome);
      if (continuation && q.includes('왜') && ['mean','miss','seen','all'].includes(mem.kind)) {
        const explanation = mem.kind === 'mean' ? `한 번의 확률이 ${percent(p)}라서 ${fmt(trials)}회 한 묶음에서 기대하는 횟수는 그 확률에 ${fmt(trials)}을 곱해서 구해요. 실제 한 묶음에서 나온 횟수는 달라질 수 있어요.`
          : mem.kind === 'all' ? `매번 ${focus}를 보려면 첫 번째부터 마지막까지 모두 그 결과가 나와야 해요. 회로를 새로 준비하므로 한 번 나올 확률 ${percent(p)}를 ${fmt(trials)}번 곱해요.`
          : `한 번 측정해 ${focus}를 지나칠 확률이 ${percent(1-p)}예요. 매번 새로 준비하므로 ${fmt(trials)}번 모두 지나치려면 그 확률을 ${fmt(trials)}번 곱해요.${mem.kind==='seen' ? ' 적어도 한 번 만날 확률은 전체에서 그 값을 빼면 돼요.' : ''}`;
        return {text:explanation,memory,link:theoryLink,followups:['그럼 100번이면?','지금 측정 기록을 설명해 줘']};
      }
      const observations = hypothesis ? '이 조합은 가상 조건으로 계산한 값이에요.'
        : s.shots ? `화면 기록에서는 ${sideName} 쪽 ${fmt(s.shots)}회 중 ${fmt(eventTotal(s.results[side],outcome))}회, ${otherName} 쪽 ${fmt(eventTotal(s.results[side === 'quantum'?'control':'quantum'],outcome))}회 나왔어요.`
        : '현재 화면에는 아직 측정 기록이 없어요.';
      const fluctuations = /반반|딱절반|반으로|어긋|들쭉날쭉|오락가락|흔들|왜.*(?:달라|다르|바뀌|매번|똑같지)/.test(q);
      const lines=[];
      if (fluctuations && !expected.inverse && p > 0 && p < 1) {
        lines.push('확률은 매번 지켜야 하는 횟수표가 아니에요. 같은 준비를 반복해도 한 번씩 뽑힌 결과가 다른 만큼 관측 비율이 움직여요. 횟수를 늘리면 대체로 이론값 가까이에 모입니다.');
      }
      lines.push(`${settingsLabel(expected)}에서 ${focus}의 한 번 확률은 ${sideName} ${percent(p)}, ${otherName} ${percent(other)}예요.`);
      if (kind === 'miss' || kind === 'seen' || kind === 'all') {
        const zero = Math.pow(1-p,trials);
        const chance = kind==='miss' ? zero : kind==='seen' ? -Math.expm1(trials*Math.log1p(-p)) : Math.pow(p,trials);
        const label = {miss:'한 번도 보지 못할', seen:'한 번 이상 볼', all:'매번 볼'}[kind];
        lines.push(`같은 회로를 매번 새로 준비해 ${fmt(trials)}회 측정할 때 ${sideName} 쪽에서 관심 결과를 ${label} 확률은 ${percent(chance, p===0 || p===1)}예요.`);
      } else if (kind === 'mean') {
        const mean = Number((trials*p).toFixed(2));
        lines.push(`같은 회로로 ${fmt(trials)}회씩 여러 묶음을 재면, ${sideName} 쪽에서 ${focus}는 한 묶음당 평균 ${fmt(mean)}회 나와요.`);
      }
      if (expected.inverse) {
        if (s.mode==='spread' && hypothesis && expected.mode==='phase' && !expected.marked) {
          lines.push('동전과 중첩에서 만든 상태를 되감는 과정은 ‘부호와 간섭’에서 표시 없이 다시 합치는 회로로 실험할 수 있어요.');
        }
        lines.push(expected.mode==='linked'
          ? '얽힌 가능성을 만든 조작을 거꾸로 적용하면 큐비트는 처음의 모든 자리 0으로 돌아와요. 같은 동전 값을 복사해서 준비한 기록에는 두 갈래가 남아요.'
          : '두 갈래의 진폭을 다시 합칠 때 부호가 맞는 쪽은 커지고 반대인 쪽은 사라져요. 그래서 큐비트 쪽은 한 조합에 모여요.');
      } else if (expected.mode === 'linked') {
        lines.push('바로 읽으면 양쪽 모두 모든 자리가 0인 조합과 모든 자리가 1인 조합만 반반으로 나와요.');
      } else if (kind==='rate' || kind==='record' || kind==='compare') {
        lines.push(`바로 읽을 때는 ${2**expected.n}가지 조합이 고르게 나와요. 실제로 센 비율은 측정할 때마다 달라질 수 있어요.`);
      }
      lines.push(observations);
      const answer = {text:lines.join(' '),memory,followups:['그럼 100번이면?',expected.inverse?'바로 측정하면?':'회로를 되감으면?'],link:theoryLink};
      if (hypothesis) {
        answer.action = {label:'이 조건으로 실험하기',run:()=>{if(read().revision===s.revision) applySettings(expected);}};
      } else if ((requested!==null || kind==='miss' || kind==='seen' || kind==='all') && trials<=1000) {
        answer.action={label:`각각 ${fmt(trials)}회 더 측정`,run:()=>{if(read().revision===s.revision) measure(trials);}};
      }
      return answer;
    }
    const prefersLive = question => {
      const text=question.normalize('NFKC');
      const q=text.replace(/\s+/gu,'');
      return asksResultCount(q) && (requestedQubits(text)!==null || /현재|지금|화면|방금|기록에서|관측된|측정된|실제로나온|나온(?:결과|조합)/u.test(q));
    };
    return {id:'qubit', describe, answer, prefersLive, contextKey:()=>{const s=read();return s.revision+'/'+s.shots;},
      prompts:['지금 측정 기록을 설명해 줘','이 결과가 한 번도 안 나올 확률은?','회로를 되감으면 어떻게 돼?']};
  }

  window.QPlayQubitTutor = makeTutor;
})();
