(() => {
  'use strict';

  // Translate a recognizable question into the existing Korean chat route.
  // In particular, a named topic alone is insufficient to translate a longer
  // question: a detail we didn't recognize could change the answer.
  function normalize(value) {
    return String(value || '').normalize('NFKC').toLowerCase()
      .replace(/[’‘]/gu, "'").replace(/[-‐‑–—]/gu, ' ')
      .replace(/\bwhat['’]s\b/gu, 'what is').replace(/\bhow['’]s\b/gu, 'how is')
      .replace(/\b(can't|cannot)\b/gu, 'can not').replace(/\bdoesn't\b/gu, 'does not')
      .replace(/[?!.:,;"()]/gu, ' ').replace(/\s+/gu, ' ').trim()
      .replace(/^(?:so |okay |ok |then |and |but |hey |please |in that case )+/u, '')
      .replace(/\b(?:on earth|in the world|in practice though|out of curiosity|if you don't mind|as a beginner)\b/gu,' ').replace(/\s+/gu, ' ').trim()
      .replace(/ (?:please|exactly|actually)$/u, '').trim();
  }

  // Look only at a complete request for the previous subject; don't drop a
  // trailing clause such as "in my solar cell at 1000 nm".
  const followups = [
    [/^(?:(?:can|could|would) you |please )?(?:(?:give|show|tell) (?:(?:me|us) )?|share )?(?:an? |one |another |some |more |a few )?(?:other |more |different |concrete |practical |specific |real (?:world |life )?|everyday |simple )*(?:example|examples)(?: of (?:it|that|this))?$/u, '다른 예시는요?'],
    [/^(?:(?:can|could|would) you )?(?:explain (?:it|this|that|this concept|that idea)(?: (?:again|more))? (?:simply|in (?:simple|plain|simpler) (?:english|terms|words)|like i(?: am|'m) (?:five|a beginner))|(?:make|put) (?:it|that) (?:simpler|in simple terms)|say (?:it|that) more simply|a simpler explanation)$/u,'좀 더 쉽게 설명해 주세요'],
    [/^(?:why|why (?:is|was) that|why (?:is|was) that (?:so|the case)|why does (?:that|this|it) (?:happen|work)|what makes that happen|how come)$/u,'왜 그런가요?'],
    [/^(?:how does (?:it|that|this) (?:actually )?work|what is going on there|what is the mechanism behind (?:that|it))$/u,'어떻게 작동하나요?'],
    [/^(?:where (?:is|can) (?:it|this|that) (?:be )?(?:used|applied)(?: in (?:practice|real life|everyday life|the real world))?|what (?:is|can) (?:it|this|that) (?:be )?used for|does (?:it|this|that) have (?:any )?(?:practical|real world) (?:uses|applications)|how (?:is|can) (?:it|this|that) (?:be )?used in practice)$/u, '어디에 쓰이죠?'],
    [/^(?:does (?:that|this) mean (?:it (?:always )?(?:runs|is) faster|(?:it can )?(?:solve |speed up )(?:every|any) problem(?: faster)?|every computation (?:is|will be) faster)|is it (?:therefore )?(?:always|necessarily) faster|will it (?:always )?make (?:everything|all calculations|every problem) (?:run )?faster)$/u, '그럼 모든 문제를 항상 더 빨리 계산하나요?'],
    [/^(?:(?:can|could) you )?(?:tell me more|(?:explain|describe) (?:this|that|it) in more detail|go into more detail|go on|continue)$/u, '조금 더 자세히 알려 주세요'],
    [/^(?:what (?:are|about) (?:its|the) (?:limitations|limits|drawbacks)|what are the downsides|when does (?:that|it|this) fail|what are the caveats)$/u, '어떤 한계가 있나요?'],
    [/^(?:what (?:are|were) my (?:current )?(?:measurement )?results(?: so far)?|how did i do|(?:can|could) you (?:explain|summarize|interpret) (?:my|these|the current) (?:measurement |lab |experiment )?(?:results|measurements|readings)|what do my (?:results|measurements) mean)$/u, '지금 내 측정 결과를 설명해 줘'],
    [/^(?:which (?:options?|settings?|combination) (?:did i (?:choose|pick|select)|am i using)|what (?:are my (?:current )?(?:settings|choices)|did i (?:choose|pick|select)))(?: (?:in|for) this (?:lab|experiment))?$/u, '지금 내가 고른 조건은 무엇인가요?'],
    [/^(?:go back to|(?:can|could) we (?:go|come) back to|revisit) (?:the|my|our) (?:previous|last) question$/u,'이전 질문으로 돌아가 줘'],
    [/^(?:what about (?:a |the )?thicker (?:barrier|wall)|what(?: happens)? if (?:the|that) (?:barrier|wall) (?:is|gets|were) (?:wider|thicker)|what happens if (?:we|i) (?:make the barrier thicker|increase the barrier width))$/u, '그럼 장벽을 두껍게 하면요?']
  ];

  // Specific relationships that have an existing answer, including situations
  // whose question is recognizable even when the scientific term is implicit.
  const specific = [
    [/^(?:what are (?:some |the )?(?:everyday |real world |practical |potential )?(?:uses|applications)(?: of| for) (?:quantum comput(?:ing|ation|ers?)|qubits)|(?:what (?:is|are)|where (?:is|are)) quantum comput(?:ing|ation|ers?) (?:actually |really )?(?:used for|used|applied)(?: (?:today|in practice|in real life|in the real world))?)$/u,'양자컴퓨팅은 어디에 쓰이나요?'],
    [/^(?:is quantum (?:computing|computation|computer hardware) (?:always|necessarily) faster(?: than (?:a |the )?(?:classical|traditional|conventional) comput(?:ing|ation|ers?))?|(?:can|will|does) (?:a |using )?quantum comput(?:ing|ers?|ation) (?:always |automatically )?(?:(?:make|solve) (?:every problem|everything|all (?:problems|calculations)) (?:run )?faster|speed up (?:every problem|everything|all (?:problems|calculations))))$/u,'양자컴퓨팅을 쓰면 계산이 무조건 더 빨라요?'],
    [/^(?:what makes (?:computation|computing) on a quantum computer different from classical (?:computation|computing)|how (?:is|does) (?:quantum computing|computing with qubits) (?:different|differ) from (?:classical computing|classical computation|computing with (?:classical )?bits))$/u,'양자 계산과 고전 계산은 뭐가 다르나요?'],
    [/^(?:do (?:the )?(?:quantum )?circuit depth and (?:the )?(?:number of gates|gate count) (?:mean the same thing|measure the same thing)|is (?:the )?(?:quantum )?circuit depth (?:just |the same as )?(?:the )?(?:number of gates|gate count))$/u,'양자 회로 깊이는 게이트 개수랑 같은 건가요?'],
    [/^(?:in relative phase relative to what|what (?:exactly )?is relative phase (?:relative to|measured against)|what is the reference for relative phase)$/u,'상대위상에서 상대라는 말은 무엇을 기준으로 하나요?'],
    [/^(?:does (?:a |the )?(?:tunnell?ing particle|electron|particle) (?:lose (?:any |some )?energy (?:when (?:it )?tunnell?ing|when it tunnels|as it tunnels|while tunnell?ing|crossing (?:the|a) barrier)|come out (?:of (?:the |a )?barrier )?with less energy(?: (?:when|after) tunnell?ing)?)|is energy lost (?:when|during) tunnell?ing)$/u,'터널링한 입자는 장벽을 통과하면서 에너지를 잃나요?'],
    [/^(?:why|how) can (?:a quantum |a |an )?(?:particle|electron) (?:get|go|pass|make it) through (?:a |the |an? energy )?barrier(?: (?:without|despite not) (?:having )?enough energy(?: to (?:get|go) (?:over|past) it)?)?$/u,'터널링의 원리를 알려줘'],
    [/^(?:is (?:a |the )?qpu (?:the (?:whole|entire) quantum computer|just (?:a |one )?(?:part|component) of (?:the|a) quantum computer)(?: or just (?:one|a) (?:part|component))?|is (?:a |the )?qpu (?:and|the same as) (?:a |the )?quantum computer)$/u,'QPU와 양자 컴퓨터는 같은 장치인가요?'],
    [/^(?:what (?:happens in|does) grover(?:'s)? (?:search|algorithm)(?: do)? (?:when|if) (?:there (?:are no|is no) marked (?:items?|candidates?|states?)|none of the (?:candidates|states|items) (?:is|are) marked|nothing is marked)|can grover(?:'s)? (?:algorithm|search) find (?:an answer|a solution) (?:when|if) (?:there is none|nothing is marked))$/u,'그로버 탐색의 조건을 만족하는 후보가 하나도 없으면요?'],
    [/^(?:if (?:we|you|i) impute a missing genotype (?:have (?:we|you|i) edited|does (?:this|that|it) (?:change|edit)) the (?:dna|genome) of (?:that|the) (?:plant|sample)|does (?:genotype imputation|imputing a missing genotype|filling in a missing genotype) (?:actually |physically )?(?:change|edit|alter) (?:the |a |that )?(?:plant's |sample's )?(?:dna|genome))$/u,'DNA 빈칸 복원은 유전자를 실제로 고치는 기술이에요?'],
    [/^(?:if (?:the )?neighbou?rs vote on the two missing sites in the genotype lab are they choosing each site separately|does (?:neighbou?r voting|the neighbou?r majority vote) (?:in the genotype lab )?(?:pick|choose|impute) (?:the two sites|each missing site) (?:separately|independently))$/u,'이웃 다수결은 두 위치에서 표가 많은 글자를 따로 고르는 건가요?'],
    [/^(?:when (?:scientists|we|you) teleport a quantum state does the physical object disappear and reappear|does quantum teleportation (?:actually )?(?:transport|teleport|move) (?:matter|the (?:physical )?(?:object|particle)(?: itself)?))$/u,'양자 순간이동에서 물건이 한꺼번에 사라지고 다시 나타나나요?'],
    [/^why (?:change|vary|control) (?:the )?(?:brightness|intensity) and (?:the )?frequency (?:separately|independently) in (?:a |the )?photoelectric(?: effect)? experiment$/u,'광전 효과 실험에서 밝기와 진동수를 따로 바꾸는 이유가 뭐예요?'],
    [/^can (?:a |the )?quantum computer (?:read|see|print|retrieve|output) (?:all|every) (?:the )?(?:possible )?(?:answers?|results?|solutions?) (?:at once|simultaneously|in one go)$/u,'양자 컴퓨터로 모든 답을 한 번에 읽을 수 있어요?'],
    [/^what (?:is|are) the difference(?:s)? between precision and recall$/u,'정밀도와 재현율의 차이는 무엇인가요?']
  ];

  // A scientific question may introduce a setup in one clause and name the
  // observable in another. Every slot in a frame must be present; require
  // enough independent clues to distinguish it from adjacent teaching cards.
  // Frames point to the same Korean question used by the lesson.
  const relationships = [
    ["얽힘을 쓰면 보내고 싶은 비트를 멀리 있는 사람에게 고를 수 있어요?", /\b(?:entangl\w*|bell pair)\b/u, /\b(?:messag\w*|communicat\w*|signal\w*|send information)\b/u, /\b(?:faster than light|instantaneous\w*|instantly|far away|distant|at will)\b/u],
    ["얽힌 두 큐비트는 무조건 똑같은 값만 보여요?", /\b(?:entangl\w*|bell pair)\b/u, /\b(?:match\w*|identical|same (?:bits?|values?|outcomes?|results?))\b/u, /\b(?:always|necessarily|must|guarantee\w*)\b/u],
    ["CNOT을 써서 아무 큐비트나 둘로 복사할 수 있어요?", /\b(?:cnot|controlled not)\b/u, /\b(?:qubits?|quantum state)\b/u, /\b(?:cop\w*|clon\w*|duplicat\w*)\b/u, /\b(?:arbitrary|unknown|any)\b/u],
    ["양자 복제 불가 원리가 있는데 같은 중첩을 두 번 준비해도 되나요?", /\b(?:no cloning|cloning theorem|cloning principle)\b/u, /\b(?:prepar\w*|generat\w*|creat\w*)\b/u, /\b(?:same|identical|known state)\b/u, /\b(?:twice|two|again|repeated\w*|many times)\b/u],
    ["샷 수를 늘리면 장치의 체계적인 판독 오류도 사라져요?", /\b(?:shots?|trials?|samples?)\b/u, /\b(?:more|increas\w*|many|additional)\b/u, /\b(?:detector bias|systematic|readout error|calibration error)\b/u, /\b(?:remov\w*|eliminat\w*|cancel\w*|averag\w*|disappear\w*|fix\w*)\b/u],
    ["샷을 추가한다는 건 같은 큐비트를 그대로 계속 읽는다는 뜻인가요?", /\b(?:shots?|trials?)\b/u, /\b(?:same qubit|single qubit|same preparation)\b/u, /\b(?:measur\w*|read\w*)\b/u, /\b(?:over and over|again|repeated\w*|multiple times|several times)\b/u],
    ["간섭에는 반드시 입자 두 개가 동시에 도착해야 해요?", /\b(?:interfer\w*)\b/u, /\b(?:two (?:different )?(?:particles|photons|electrons)|second (?:particle|photon|electron))\b/u, /\b(?:simultaneous\w*|same time|together)\b/u, /\b(?:need|requir\w*|necessary|must)\b/u],
    ["터널링에서 전자보다 무거운 입자는 통과하기 어려워요?", /\b(?:tunnel\w*)\b/u, /\b(?:heavier|greater mass|higher mass|more massive)\b/u, /\b(?:electron|particle)\b/u, /\b(?:likely|probabilit\w*|harder|easier|pass|transmit\w*)\b/u],
    ['큐비트 두 개를 재면 한 번에 숫자를 몇 개 얻어요?', /\b(?:two|2) qubits?\b/u, /\b(?:measur\w*|read\w*|observ\w*)\b/u, /\b(?:once|single shot|one shot|single run|one run|one trial)\b/u, /\b(?:how (?:much|many)|amount|number of)\b/u, /\b(?:information|bits?|results?|outcomes?|values?|digits?)\b/u],
    ['비트 하나를 바꾸면 홀짝은 꼭 반대예요?', /\b(?:parity|even or odd)\b/u, /\b(?:flip\w*|invert\w*|toggl\w*|revers\w*|chang\w*)\b/u, /\b(?:only |just |exactly )?(?:one|a single) bit\b/u],
    ['씨앗 한 봉지 실험에선 표시할 조합은 누가 먼저 골랐나요?', /\bseeds?\b/u, /\b(?:mark\w*|oracle|target\w*)\b/u, /\b(?:every|all|exhaustive\w*|in advance|beforehand|precomput\w*|already)\b/u, /\b(?:score\w*|scoring|evaluat\w*|check\w*|enumerat\w*|rank\w*)\b/u, /\b(?:combinations?|sets?|groups?|candidates?)\b/u],
    ['양자 회로 그림의 가로선 하나는 무엇을 뜻해요?', /\bcircuit(?:s|ry)?\b/u, /\b(?:wires?|horizontal lines?|horizontal tracks?|lines? in (?:a |the )?(?:circuit|diagram))\b/u, /\b(?:represents?|stand(?:s)? for|denotes?|means?|refers? to|what (?:is|are))\b/u],
    ['중첩을 만들려면 큐비트가 적어도 두 개 필요해요?', /\bsuperposition\b/u, /\b(?:one|single|lone|individual|two|second|another|multiple|several) (?:more )?qubits?\b/u, /\b(?:need|require|enough|suffice|make|put|prepare|form|create|possible|possible with)\b/u],
    ['얽힘 게이트를 거친 두 큐비트는 언제나 얽힌 상태인가요?', /\b(?:entangling (?:gate|operation)|controlled not|cnot|controlled z gate)\b/u, /\bentangl(?:ed|ement)\b/u, /\b(?:must|always|definitely|guarantee[ds]?|necessarily|every input|any input|regardless)\b/u],
    ['판독 오류가 0을 1로 읽을 때와 반대일 때 꼭 같은 확률인가요?', /\b(?:read ?out|read error|read mistakes?|measurement error|misread)\b/u, /\b(?:zero|0)\b/u, /\b(?:one|1)\b/u, /\b(?:symmetr\w*|equally|same|as often|both ways|both directions|other way)\b/u],
    ['그로버 탐색은 답이 여러 개일 때 어느 하나만 특별히 좋아하나요?', /\bgrover\b/u, /\b(?:many|several|multiple|equally|more than one)\b/u, /\b(?:answers?|matches|marked|solutions?|targets?)\b/u, /\b(?:favor\w*|favour\w*|prefer\w*|likely|equally (?:often|probable|likely)|bias\w*|special)\b/u],
    ['양자 시뮬레이터에서 진폭을 바로 볼 수 있는데 실제 칩에서도 볼 수 있나요?', /\b(?:amplitudes?|state ?vector)\b/u, /\b(?:real|physical|actual|lab)\b/u, /\b(?:hardware|processor|qpu|device|chip|quantum computer)\b/u, /\b(?:look|read|print|access|inspect|display\w*|see|extract|show\w*)\b/u],
    ['양자 키 분배의 오류는 전부 도청의 증거인가요?', /\b(?:qkd|bb84|quantum key distribution)\b/u, /\b(?:errors?|loss|noise|mismatch\w*)\b/u, /\b(?:eavesdrop\w*|intercept\w*|spying|listening in|spy)\b/u],
    ['이중 슬릿에서 화면을 더 멀리 두면 무엇이 커져요?', /\b(?:(?:double|two) slits?|fraunhofer)\b/u, /\b(?:screen|detector plane)\b/u, /\b(?:further|farther|far away|increas\w* the distance|double the distance)\b/u, /\b(?:separation|distance between|spacing|width|fringes?|pattern)\b/u],
    ['살아 있는 경우가 절반이면 그게 곧 슈뢰딩거 고양이 상태예요?', /\b(?:cat|schr[oö]dinger)\b/u, /\b(?:coin|toss|random\w*|half the time|fifty fifty)\b/u, /\b(?:live|alive|dead|classical mixture)\b/u],
    ['재조합이 하플로타입 단서를 어떻게 바꾸나요?', /\bhaplotypes?\b/u, /\b(?:recombin\w*|crossing over|crossovers?)\b/u, /\b(?:clues?|effect|impact|change\w*|alter\w*|link\w*|break\w*|shuffl\w*)\b/u],
    ['양자 지우개로 검출 뒤 과거에 광자가 지난 구멍을 바꾸나요?', /\b(?:quantum eraser|delayed choice)\b/u, /\b(?:past|earlier|later|before|already|after|retroactive\w*)\b/u, /\b(?:path|slit|opening|route|history)\b/u, /\b(?:change\w*|alter\w*|rewrit\w*|affect\w*|determin\w*)\b/u],
    ['상대 위상은 간섭에 어떤 영향을 주나요?', /\b(?:phase|phases)\b/u, /\b(?:paths?|waves?|amplitudes?|branches|arms)\b/u, /\b(?:recombin\w*|meet|add|overlap\w*|interfer\w*|come together|reinforc\w*|cancel\w*)\b/u],
    ['고전 컴퓨터도 상관된 비트를 만들 수 있나요?', /\b(?:shared (?:random\w*|coin)|same (?:classical )?random\w*|common (?:coin|random\w*))\b/u, /\b(?:classical|ordinary|bits?)\b/u, /\b(?:agree\w*|match\w*|correlat\w*|same value|same (?:bit|number|outcome))\b/u],
    ['양자 컴퓨팅은 노트북으로도 해 볼 수 있나요?', /\b(?:real|physical|actual|hardware)\b/u, /\b(?:qpu|quantum (?:chip|processor|device|computer)|qubits?)\b/u, /\b(?:need|require\w*|without|necessary|necessary for|must)\b/u, /\b(?:tiny|small|simple|simulat\w*|laptop|home)\b/u, /\b(?:circuit|run|experiment|try|test)\b/u],
    ['QFT 한 번으로 모든 주파수와 위상을 화면에 표시할 수 있나요?', /\b(?:qft|quantum fourier transform)\b/u, /\b(?:all|every|each|entire|whole|full|list|table)\b/u, /\b(?:coefficients?|amplitudes?|frequencies|spectrum|phases?)\b/u, /\b(?:read\w*|extract|list|print|see|give|output|table|measure|display)\b/u],
    ['양자내성암호는 일반 컴퓨터에서 되나요?', /\b(?:post quantum cryptography|post quantum encryption|quantum resistant cryptography|pqc)\b/u, /\b(?:need|require\w*|necessary|must|run|use)\b/u, /\b(?:quantum (?:chips?|computers?|hardware|processors?)|qpus?|classical computers?|ordinary computers?)\b/u],
    ['위상을 비교하려면 같은 실험 안에 비교 대상이 있어야 하나요?', /\b(?:global|absolute) phase\b/u, /\b(?:observable|measur\w*|detect\w*|identif\w*)\b/u, /\b(?:reference|relative|phase difference)\b/u]
  ];
  function relationQuestion(query) {
    // A numeric change belongs to the calculator. Binary outcome labels are
    // appropriate only in the dedicated readout-asymmetry question.
    if (/[\d]/u.test(query)) {
      const binaryLabels = /(?:read ?out|misread|measurement error)/u.test(query) && !/\b(?!0\b|1\b)\d|\d[%°]|percent/u.test(query);
      const onePair = /\b2 qubits?\b/u.test(query) && !/\d/u.test(query.replace(/\b2 qubits?\b/u, ''));
      if (!binaryLabels && !onePair) return null;
    }
    if (/\b(?:price|stock|invest|politic\w*|cures?|treat\w*|tomorrow|yesterday's|latest|rankings?)\b/u.test(query)) return null;
    const hits = relationships.filter(([, ...slots]) => slots.every(slot => slot.test(query)));
    return hits.length === 1 ? hits[0][0] : null;
  }

  // Handle a frequent misconception without changing a question about a
  // specific binomial probability into one about expected counts. Keep the
  // fair-coin route only for the claim of exactly half the tosses.
  function fairCoinGuarantee(query) {
    if (!/\bfair (?:coin|toss)/u.test(query) || !/\b(?:must|always|guarantee\w*|necessarily|have to)\b/u.test(query) || !/\bheads\b/u.test(query)) return null;
    const small = ['zero','one','two','three','four','five','six','seven','eight','nine','ten'];
    const numeric = query.replace(/\b(?:zero|one|two|three|four|five|six|seven|eight|nine|ten)\b/gu, n=>String(small.indexOf(n)));
    const times = numeric.match(/\b(\d+)\s*(?:times|tosses|flips|trials)\b/u);
    const heads = numeric.match(/\b(\d+)\s*(?:heads|of (?:the |my |those )?(?:flips|tosses|trials)\s+(?:(?:be|come up|show)\s+)?heads)\b/u);
    const half = /\b(?:exactly |always )?half\b/u.test(query) || times && heads && Number(times[1])===2*Number(heads[1]);
    return half ? '같은 확률이라고 동전을 던져 얻은 비율이 매번 꼭 반반인가요?' : null;
  }

  function lookup(rules, query) {
    return rules.find(([expression]) => expression.test(query))?.[1] || null;
  }

  // Protect the full wording and use the term matcher on English text. Local
  // terms below are unambiguous only inside the closed question frames.
  const plainTerms = [
    [/\bshots?\b/gu,'샷'],
    [/\b(?:regular|ordinary|classical|conventional) bits?\b|\bbits?\b/gu,'고전 비트'],
    [/\bbeam ?splitters?\b/gu,'빔 분할기'],
    [/\b(?:quantum )?circuits?\b/gu,'양자 회로'],
    [/\b(?:quantum )?gates?\b/gu,'양자 게이트']
  ];
  function subjects(query) {
    const terms = [];
    function add(korean, surface) {
      terms.push({korean, surface});
      return '{' + (terms.length - 1) + '}';
    }
    let mask = '', offset = 0;
    for (const match of window.QPlayTermMatcher?.resolve(query)?.mentions || []) {
      mask += query.slice(offset,match.start) + add(match.canonical,query.slice(match.start,match.end));
      offset = match.end;
    }
    mask += query.slice(offset);
    for (const [pattern, name] of plainTerms) mask = mask.replace(pattern, raw => add(name, raw));
    // Preserve order even when an added plain term came before a registered one.
    const ordered = [];
    mask = mask.replace(/\{(\d+)\}/gu, (_,i) => {
      ordered.push(terms[Number(i)]);
      return ordered.length === 1 ? '@' : '#';
    });
    return {mask,terms:ordered};
  }

  function particle(name, closed, open) {
    const code = name.charCodeAt(name.length-1) - 0xac00;
    return name + (code >= 0 && code < 11172 && code % 28 ? closed : open);
  }

  function toKorean(raw) {
    if (!/[a-z]/iu.test(raw) || /[가-힣]/u.test(raw)) return null;
    let query = normalize(raw);
    const basic = lookup(followups, query) || lookup(specific, query) || relationQuestion(query) || fairCoinGuarantee(query);
    if (basic) return basic;
    // A setup sentence may precede an independent vocabulary question. Only
    // use the last clause when it actually contains a named subject.
    const suffix = String(raw).match(/[.!?]\s*((?:what (?:does|is|are)|what['’]s|how do(?:es)?) [^.!?]{2,140})[?!.]*$/iu);
    if (suffix && subjects(normalize(suffix[1])).terms.length) {
      const tail = toKorean(suffix[1].replace(/\s+(?:here|in (?:this|that) context)\s*$/iu,''));
      if (tail) return tail;
    }
    if (/[\d{}@#]/u.test(query)) return null;
    query = query.replace(/^(?:(?:can|could|would) you (?:please )?(?:tell|explain to|show) me |i(?: am|'m) (?:wondering|curious) (?:about )?)/u, '')
      .replace(/\b(?:actually|basically|exactly)\b/gu, ' ').replace(/\s+/gu, ' ').trim();
    let {mask,terms} = subjects(query);
    if (!terms.length || terms.length > 2) return null;
    mask = mask.replace(/\b(?:a|an|the)\s+/gu, '').replace(/\s+/gu,' ').trim();
    const [one, two] = terms;
    if (two) {
      if (/^(?:(?:what (?:is|are) )?(?:difference(?:s)?|distinction) between @ and #|how (?:is @ (?:different from|unlike)|does @ (?:differ from|compare (?:with|to))|do i distinguish @ from) #|(?:compare|contrast) @ (?:with|to|and) #|(?:is|are) @ (?:and # (?:different|same(?: thing)?|alike)|(?:same (?:thing )?as|like|different (?:than|from)) #)|do @ and # mean same thing|@ (?:versus|vs) #)$/u.test(mask)) {
        if (new Set([one.korean,two.korean]).size === 2 && [one,two].every(t=>['고전 비트','큐비트'].includes(t.korean))) return '큐비트와 비트는 어떻게 달라요?';
        return particle(one.korean,'과','와')+' '+particle(two.korean,'은','는')+' 어떻게 달라요?';
      }
      return null;
    }
    if (/^(?:is @ (?:same thing|same thing as that|same as (?:that|it))|does @ mean same thing|(?:is|was) (?:it|that|this) (?:really )?same (?:thing )?as @)$/u.test(mask)) return one.korean+'도 결국 같은 말인가요?';
    if (/^(?:what does @ stand for|what is @ (?:short for|an abbreviation of)|(?:full name|full form) of @|expand @)$/u.test(mask)) return one.surface.toUpperCase()+'가 무슨 약자인가요?';
    const simple=/\b(?:simply|simpler?|plain|beginners?|layman's|newbie|five|child)\b/u.test(mask);
    const clean = mask.replace(/\b(?:in (?:simpler?|plain|layman's) (?:terms|words|language|english)|for (?:absolute |complete )?(?:beginners?|newbies?)|(?:like|as if) i(?: am|'m| were) (?:a )?(?:child|beginner|five)|in (?:one|a single) sentence|simply|briefly)\b/gu,' ').replace(/\s+/gu,' ').trim()
      .replace(/^(?:could|can|would) you (?:please )?/u, '');
    if (/^(?:@|what (?:is|are) @|what does @ mean|what @ (?:means|is)|meaning of @|what (?:does @ refer to|do people mean by @)|(?:explain|define|describe|introduce|break down) @(?: to me| for me)?|(?:give me )?(?:definition|overview|explanation) of @|(?:tell me|teach me) about @|help me (?:understand|make sense of) @)$/u.test(clean)) {
      if (simple) return particle(one.korean,'을','를')+' 쉽게 설명해 줘';
      return one.korean==='양자 컴퓨팅' ? '양자컴퓨팅이 뭐예요?' : particle(one.korean,'이란','란')+' 무엇인가요?';
    }
    if (/^(?:how (?:does|do) @ work|how is @ performed|how do (?:we|you) perform @|what is (?:principle|mechanism) (?:of|behind) @|what does @ do|how exactly does @ work|describe (?:how @ works|mechanism of @)|explain how @ works)$/u.test(clean)) {
      return one.korean==='빔 분할기' && clean==='what does @ do' ? '빔 분할기는 무엇인가요?' : particle(one.korean,'은','는')+' 어떻게 작동하나요?';
    }
    if (/^(?:what (?:is|are) (?:some )?(?:practical |everyday |real world )?(?:uses|applications) (?:for|of) @|what (?:is|are) @ (?:good|used) for|what can (?:we|people|i) (?:do with|use) @(?: for)?|where (?:(?:is|are) @|can @ be) (?:used|applied)(?: in practice)?|where (?:do|can) (?:people|we|scientists) use @)$/u.test(clean)) return particle(one.korean,'은','는')+' 어디에 쓰이나요?';
    if (/^(?:(?:give|show) (?:me |us )?|share |can i (?:get|see|have) |what (?:is|are) )?(?:one |some |real world |everyday |practical |simple |another )*(?:examples?|applications?) of @(?: in (?:practice|real life))?$/u.test(clean)) return one.korean+'의 실제 예를 들어 줘';
    if (/^what (?:are|is) (?:limits|limitations|drawbacks|weaknesses) of @$/u.test(clean)) return one.korean+'의 한계는 무엇인가요?';
    return null;
  }

  window.QPlayEnglishPhrasing = {toKorean};
})();
