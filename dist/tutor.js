(() => {
  'use strict';

  const supportedLinks = /^#(?:home|guide|intro|(?:learn|notes)(?:\/[a-z0-9-]+)?|experiments(?:\/(?:everyday|principles|prediction|search))?|bakery|forensics|(?:qubit|dna|seed|weather|bloom|frost|path|maize|polar|led|camera|solar)(?:\/[123])?)$/;
  const maxTurns = 40;
  const memoryLimit = 96;
  let topicMap;
  function topicInfo(id) {
    if (!topicMap) {
      const collections = [window.QPlayAtlasTopics, window.QPlayPracticeTopics, window.QPlayExtraTopics, window.QPlayPhysicsTopics,
        window.QPlayTechnologyTopics, window.QPlayQuantumTopics, window.QPlayDnaTopics];
      topicMap = new Map(collections.flatMap(items => items || []).map(item => [item.id,item]));
    }
    return topicMap.get(id);
  }

  const compact = text => String(text || '').normalize('NFKC').toLowerCase().replace(/[\s.?!,？！，]/gu,'');

  function splitQuestions(text) {
    const paired = window.QPlayEverydayLanguage?.split(text);
    if (paired) return paired;
    const parts = text.split(/[?？]+|[.!。！]+(?=\s|$)|\n+/u).map(part => part.trim()).filter(Boolean);
    const intents = parts.flatMap(part => {
      // Keep “차이를 예로 설명해 줘” together. Split when a definition and an
      // example are both requested, including speech without punctuation.
      const pair = part.match(/^(.+?)(?:의?\s*(?:개념|뜻|정의|원리)\s*(?:과|와|하고|이랑|이랑요|과요)|\s*(?:이?\s*무엇(?:인가요|이고|이며|인지)|이?\s*뭐(?:예요|에요|고)|이?\s*뭔(?:가요|지)|(?:무슨\s*)?뜻인지(?:랑|와|하고)?|설명해\s*(?:주고|주시고|줘요)|알려\s*(?:주고|주시고|줘요)))\s*[,，]?\s*(?:그리고\s*|또\s*|함께\s*)?((?:실제\s*|적용\s*|사용\s*|다른\s*|관련\s*|현실\s*|일상\s*)*(?:예시|예제|사례|예는|예도|예를|예로).*)$/u);
      if (pair) {
        const first = part.slice(0,part.lastIndexOf(pair[2])).replace(/[,，\s]+$/u,'');
        const intent = /원리/.test(first) ? '의 원리를 알려 줘' : '이란 무엇인가요';
        return [pair[1].trim() + intent, pair[2].trim()];
      }
      // Avoid splitting numeric values (e.g. 0.25) and multi-concept comparisons.
      return part.split(/(?<=(?:인가요|하나요|되나요|뭐예요|뭐에요|뭔가요|어요|예요|일까요))[,，]?\s+(?:그리고\s+|그럼\s+|다음으로\s+)?(?=\S)/u);
    }).map(part => {
      const text = part.trim();
      const unfamiliar = text.match(/^(.{1,65}?)(?:이?라는\s*(?:말|용어|개념|단어)(?:을|를|은|는)?|이?란\s*(?:말|용어|개념)(?:을|를)?)[\s,]*(?:처음\s*(?:봐요|봅니다|들어봐요|듣는데요|들었어요)|잘\s*몰라요)/u);
      return unfamiliar ? unfamiliar[1].trim() + '이란 무엇인가요' : text;
    }).filter(Boolean);
    if (intents.length < 2) return intents;
    const discourse = /^(?:아하|아|네|예|오케이|좋아(?:요)?|고마워(?:요)?|감사합니다|(?:그건|그거|그것은|그내용은|이건|이해는)?(?:이제|잘)?(?:알겠(?:습니다|어요|어)|이해했(?:습니다|어요|어))|(?:이번엔|그럼|이제|잠깐|새로)?(?:다른|새로운|다음|새)질문(?:이에요|입니다|이예요|할게요|할래요|해볼게요)|다른걸물어볼게요)$/u;
    const questions = intents.filter(part => !discourse.test(compact(part)) &&
      !/^(?:그럼요|그러면요|어때요|어떻게돼요|한두문장(?:으?로|만)?(?:요|해주세요|부탁해요)?|(?:한|두|1|2)문장(?:으?로|만)?(?:요|해주세요|부탁해요)?)$/u.test(compact(part)));
    return questions.length ? questions : [intents[intents.length-1]];
  }

  // A short request for a named concept should never be resolved to a
  // more specific neighbour (e.g. circuit depth instead of circuit).
  function exactDefinition(question) {
    const q=compact(question),m=q.match(/^(.{1,42}?)(?:은|는|이|가|란|이란)?(?:대체)?(?:뭐죠|뭐예요|뭐에요|뭐야|뭡니까|뭔가요|무엇인가요|무슨뜻이죠|무슨뜻이에요)$/u);
    if(!m)return null;
    topicInfo('');
    const alias=m[1], values=[...topicMap.values()];
    const choices=values.filter(t=>compact(t.name)===alias);
    const hits=choices.length?choices:values.filter(t=>t.aliases?.some(a=>compact(a)===alias));
    if(hits.length!==1)return null;
    const t=hits[0],deep=window.QPlayDeep;
    return deep?.byId(t.entry)||deep?.byId('learn-'+t.id+'-intro')||null;
  }

  function explicitExampleSubject(question) {
    const match = question.trim().match(/^(.{1,55}?)(?:의|에\s*(?:관한|대한))\s*(?:(?:구체적인|간단한|다양한|대표적인|실제|현실|응용|실생활|쉬운|다른)\s*)*(?:예시|예제|사례|예)(?:를|을|로|도|는|은)?\s*(?:(?:한\s*번|하나(?:만)?|한\s*가지|두\s*개|두\s*가지|여러\s*개|여러\s*가지|더|좀)\s*)?(?:(?:알려|보여|들어|들려|설명해|말해)\s*(?:줘|주세요|줄래|주실래요|줄래요|줄\s*수\s*있나요|봐)|뭐(?:예요|야)|있나요|있어|요)?[?？.!]*$/u);
    return match?.[1].trim();
  }

  function exampleCount(q) {
    const number = q.match(/(?:예시|사례|예제)(?:를|는|도|가|이|만)?(\d+|한|두|세|네|다섯|여러)(?:개|가지)/u)
      || q.match(/(\d+|한|두|세|네|다섯|여러)(?:개|가지)(?:의|정도의)?(?:예시|사례|예제)/u);
    if (number) return Math.max(1,Number(number[1]) || ({한:1,두:2,세:3,네:4,다섯:5,여러:3})[number[1]]);
    return /(?:예시|사례|예제)(?:를|는|도)?(?:모두|전부)|(?:모든|준비된모든)(?:예시|사례|예제)/u.test(q) ? Infinity : 1;
  }

  function recalledExample(q, history) {
    const ordinal = q.match(/(첫|두|세|네|다섯|[1-9]\d*)(?:번?째)(?:예시?|사례)/u);
    const position = ordinal ? Number(ordinal[1]) || ({첫:1,두:2,세:3,네:4,다섯:5})[ordinal[1]] : /(?:첫|처음)(?:의)?(?:예시?|사례)/u.test(q) ? 1 : null;
    return position ? history.shown[position-1] : history.last?.example.text;
  }

  // Match elliptical follow-ups only. Specific nouns, numbers or conditions in a
  // free-text question are evidence and must not be discarded to take a generic edge.
  const followupForms = [
    ['change', /^(?:다른|다음|반대)조건(?:에선|에서는|이라면|이면)(?:요|어때요|어떻게돼요)?$/u],
    ['why', /^(?:그건|그게|이건|이게|그것은|그게도대체|그결과가|방금말한게)?(?:왜|어째서)(?:그렇|그럴|그래|그런|그렇게|되는|되|돼|그|거|건|이|에|예|까|가|는|어|지|요|죠|나|하|게|것|가요|데|대)*$/u],
    ['why', /^(?:그|그런|이|그렇게되는|그런결과가나온|방금말한)?(?:원인|이유|까닭)(?:를|을|가|이|는|은|뭐|무엇|뭔|인가|인지|예|에|죠|야|나|까|요|지|데)*$/u],
    ['change', /^(?:그|이|다른|방금말한|앞의|이때의)?(?:조건|설정|가정|매개변수|입력값)(?:을|이|면|만|하나|조금|반대로|다르게|다른걸로|바꾸면|바꿔서|바꿔보면|바꾼다면|달리하면|다르면|하면|어떻게|어떤|얼마나|뭐가|무엇이|차이|결과|가|나|달라|바뀌|돼|돼요|될|되|거|예|에|요|죠|까|나)*$/u],
    ['change', /^(?:반대로|거꾸로|다르게)(?:하면|해보면|하면어떻게돼|하면어떻게되죠|하면어떨까)(?:요|죠)?$/u],
    ['compare', /^(?:둘사이에|두경우사이에|두방법사이에)(?:어떤|무슨)?차이(?:가|점이)?(?:있을까|있어|있나요|나나요|날까|가나요)(?:요)?$/u],
    ['compare', /^(?:(?:그|이|두|둘의|두방법의|두경우의|두가지의))?(?:차이점|차이)(?:을|를)?비교해(?:봐|보면|주실래요|주세요|줘요|줘)?$/u],
    ['compare', /^비교해(?:보면|봤을때)(?:어떻게|뭐가|무엇이)(?:달라|다르|다른데|다른가).{0,5}$/u],
    ['compare', /^(?:(?:그|이|둘|이둘|그둘|두경우|두방법|두가지|아까거|앞의것|다른방법|기존방식|고전방식)(?:은|는|이|를|을|의|과|와|랑|하고|이랑)?)?(?:뭐가|무엇이|어떻게|어디가|어떤|무슨)?(?:달라|다르|다른|차이|비교)(?:해|해보|하|면|는|이|가|점|뭐|무엇|뭔|인지|인가|에|예|요|죠|까|야|나|있어)*$/u],
    ['check', /^(?:이|그)?(?:답|정답|정확도)(?:은|는|을|를|이|가)?(?:어떻게|어디서|무엇으로)(?:확인|검증|알아보).{0,10}$/u],
    ['check', /^(?:그걸|이걸|그거|그것을|그결과를|이결과는|그결과는|이내용을|그게맞는지|직접|실제로)?(?:직접|어떤방법으로|어떻게|실제로)?(?:확인|검증|점검|시험|테스트|연습|계산해보|계산을확인|확인해볼|확인문제).{0,14}$/u],
    ['limit', /^(?:그|이|어떤|어떠한|그방법의|이방법의|그방식의|이방식의|어디까지가|언제나|항상)?(?:한계|예외|제약|단점|성립|통하).{0,14}$/u],
    ['limit', /^(?:언제나|항상)(?:그런가요?|그래요?|맞나요?|맞아요?|그래|그런거예요)$/u],
    ['limit', /^(?:언제|어떨때)(?:그말이|그방법이|이설명이|그설명이|이게|그게)?(?:잘)?(?:안|통하지않|성립하지않|맞지않|틀리|어긋나|깨지|조심).{0,13}$/u],
    ['apply', /^(?:(?:그걸|이걸|그거|그게|이게|그것을|그원리를|그방법을)?(?:일상에서|생활에서는|실생활에선|현실에선|우리생활에서|실제로|현실에서|실생활에서|연구에서)?)(?:어디에|어떻게|언제|어디서|어디|뭐에|무엇에|무슨|어떤)?(?:쓰|써|활용|적용|쓸모|쓸|사용).{0,15}$/u],
    ['detail', /^(?:(?:조금만|조금|좀|한단계|더|그부분을|이부분을|그과정을|이과정을|그원리를|그방법을|방금내용을|한번))*(?:자세|구체|깊이|설명을이어|이어설명|어떻게계산|계산은어떻게|원리는|어떻게되는|어떻게작동).{0,16}$/u],
    ['example', /^(?:그걸|이걸|그것을|이것을|그주제에서|이주제에서|실제로|구체적인|쉬운|실제|새로운|또다른|다른)?(?:한가지|하나|다른|실제|구체적인|또다른)?(?:예|예시|예제|사례)(?:를|는|로|도|하나|한가지|만|더|좀|들어|보여|들려|말해|알려|요|있어|줘|봐)*$/u],
    ['continue', /^(?:더|계속|이어서|그다음)(?:얘기|이야기|설명|진행|들려)(?:해|해봐|해봐요|해주세요|해줘요?|줘요?|주세요|해줄래요)?$/u],
    ['continue', /^(?:다음질문|그다음질문|그다음|다음|다음단계|그다음단계|이어서|계속)(?:은|는|이|가|요|죠|뭐|예|에|뭔|알려|보|해|주|줘|세|설명|야|나|까)*$/u]
  ];
  function followupKind(question) {
    const q = compact(question)
      .replace(/^(?:(?:그렇다면|그러면|그다음에|그러니까|그럼|그래서|이번엔|이번에는|혹시|근데|그런데|좋아|그러고나서|그다음으로))+/u,'')
      .replace(/(?:궁금(?:해요|해|합니다)|부탁해요|설명해(?:주세요|줘요|줘|줄래요)|알려(?:주세요|줘요|줘|줄래요)|말해(?:주세요|줘요|줘)|(?:주실래요|주세요|줘요|줄래요|줘))$/u,'');
    if (/^(?:구체적인|구체적으로|실제|다른|쉬운)?예(?:를|시|제)(?:들|보|로)/u.test(q)) return 'example';
    return followupForms.find(([,pattern]) => pattern.test(q))?.[0] || '';
  }

  // Only resolve a standalone choice. A numbered example, measurement or old
  // question still belongs to the example ledger, calculator or chat history.
  function suggestedChoice(question) {
    const match = compact(question).match(/^(?:(?:그|이|저)중(?:에서|에)?|방금추천한|추천질문중(?:에서)?|추천질문)?(?:(첫|두|세|네|다섯|둘|셋|넷)(?:번?째)|([1-9])(?:번째|번|번째질문))(?:(?:것|거|걸|질문|항목|추천질문)(?:으로|로|을|를|이|부터)?)?(?:으로|로|이|가|부터)?(?:궁금(?:해|해요|합니다)|할래요?|할게요|해볼래요|해줘요?|해주세요|갈게요|알려줘요?|알려주세요|볼래요|부탁해요|이요|요)?$/u);
    return match ? Number(match[2]) || ({첫:1,두:2,둘:2,세:3,셋:3,네:4,넷:4,다섯:5})[match[1]] : null;
  }

  function asksForSimpler(q) {
    const rest = q.replace(/^(?:(?:음|아직도|아직|정말|잘|좀|조금더|조금|솔직히|그게|그건|이게|다시))+/u,'')
      .replace(/^(?:(?:방금말한|방금나온|방금|앞의|그|이)?(?:내용|설명|이야기|말))(?:이|을|를|은|는)?/u,'')
      .replace(/^(?:잘|좀|조금더|조금|다시|더)/u,'');
    return /^(?:모르겠(?:어|어요|는데|는데요|습니다)|이해(?:가|를)?(?:잘)?안(?:가|가요|돼|돼요|되는데요|됩니다)|이해하기어려워요|헷갈(?:려|려요|립니다)|어려(?:워|워요|운데요)|어렵(?:다|네요|습니다)|무슨(?:말|뜻)(?:이야|이에요|이죠|인지|인가요|이야기예요)|쉽게(?:다시)?(?:말|설명|풀어)?(?:해|해줘요?|해주세요|줘요?|주세요|부탁해요)|힌트(?:를|만)?(?:좀|하나|만)*(?:줘요?|주세요|요)?)$/u.test(rest);
  }

  function asksForQuestions(q) {
    const rest = q.replace(/^(?:(?:그럼|그러면|이어서|다음엔|다음에는|이번엔|이제|여기서|혹시))+/u,'');
    return /^(?:(?:어떤|무슨|뭔)(?:다음)?질문(?:을|이|이더)?(?:하면|할까|할수있|하는게|물어보면|있|할만|해보면)|(?:어떤걸|뭘|뭐|무엇을)물어보(?:지|면|는게|면될까|면돼)|(?:다음|추천|이어갈|물어볼만한)질문(?:을|좀|이)?(?:추천|골라|알려|보여|뭐|무엇)|질문(?:을)?(?:하나)?추천).{0,12}$/u.test(rest);
  }

  const newDirection = /^(?:또|그럼|그러면|이제)?(?:(?:그거|이거|그것|그건|이건|지금주제)말고)?(?:다른|새로운|새|딴)(?:이야기|얘기|질문|주제)(?:로|을|를|는|도|좀|하나|더|대신|해|줘|주세요|할래|볼래|보고싶어|해주세요|가자|갈래|있어|없어|뭐|어떤게|있나|바꿔|바꿀래|넘어가|옮겨가|자|볼까|요)*$/u;
  const acknowledgements = /^(?:음|아|아하|네|예|응|좋아|좋아요|그렇군요|그렇구나|알겠어|알겠어요|알겠습니다|이해했어|이해했어요|이해됐어|이해됐어요|이제알겠어요|음그렇군요|아그렇구나)$/u;

  function ordinalNumber(word) {
    return Number(word) || ({첫:1,처음:1,한:1,두:2,세:3,네:4,다섯:5,여섯:6})[word];
  }

  function historyQuery(question) {
    const q = compact(question);
    if(/^(?:다시|아까|맨)?(?:처음|맨처음)(?:(?:이야기|얘기|질문|주제|설명))(?:로|으로)?(?:되?돌아|가보|다시보)/u.test(q))
      return {kind:'주제',ordinal:1,tail:''};
    if (/(?:예시|사례|(?:첫|두|세|네|[1-9]\d*)번?째예(?:와|랑|를|로|는|도))/u.test(q)) return null;
    const match = q.match(/^(?:아까|맨|그때|전에)?(첫|처음|한|두|세|네|다섯|[1-9]\d*)(?:번?째|에)?(?:물어본|다룬|했던|본|한|나온|말한)?(질문|답변|개념|주제|답)(.*)$/u);
    if (match) return {kind:match[2],ordinal:ordinalNumber(match[1]),tail:match[3]};
    const previous=q.match(/^(?:그|바로|한단계|직전|방금|아까|그보다)?(?:그전|이전|전단계|전|앞선|앞의|직전|방금전)(?:에|의)?(?:물어본|다룬|말한|했던|본)?(질문|답변|개념|주제|답)?(?:으?로)?(다시.*|돌아.*|보여.*|가보.*|왜.*|쉽게.*|$)/u);
    if (previous) return {kind:previous[1] || '질문',previous:true,tail:previous[2]};
    const named=q.match(/^(?:(?:아까|전에|앞에서|좀전에|이전에|다시)(?:말한|본|이야기한|얘기한|다룬|물어본|했던|나온)?)(.{1,46}?)(?:이야기|얘기|질문|주제|부분|설명)?(?:으?로|부터|을|를)?(?:다시)?(?:돌아|가보|이어|다시보|다시들려|다시말해)(.*)$/u);
    return named ? {kind:'주제',named:named[1],tail:named[2]} : null;
  }

  function exampleCommand(question, previous, examples) {
    const q = compact(question).replace(/^(?:(?:일단|우선|먼저)(?:은|는)?)+/u,'');
    if (!previous?.topic || previous.other) return '';
    const afterExample = ['example','exampleDetail','exampleEnd'].includes(previous.intent);
    if (/^(?:그|이)주제에서(?:또)?(?:다른|새로운)?(?:예시?|사례)(?:하나|한가지)?(?:만|더)?(?:들려|알려|보여|들어)/u.test(q)) return 'next';
    const referred = /(?:첫(?:번째)?|처음|(?:두|세|네|다섯|[1-9]\d*)번?째|마지막|직전|방금|아까|이전|그|이)(?:의|말한|본|든|에(?:본|든|나온|말한|들었던))?(?:예시?|사례)/u.test(q);
    if (referred && /왜|원리|다시풀|무슨뜻|더자세|자세히|쉽게|어떻게/u.test(q)
        || previous.intent === 'example' && /^(?:근데|그런데)?(?:왜(?:요|죠|그래요|그런거예요|그렇죠)|어떻게그렇죠)$/u.test(q)) return 'detail';
    if (referred && /다시|보여|읽어|말해|뭐였|무엇이었|였죠|였나요/u.test(q)
        || afterExample && /^(?:방금거|그거|그것|같은거)다시/u.test(q)) return 'replay';
    if (/^(?:(?:그러면|그럼|또|다른|쉬운|실제|구체적으로|한가지|하나)*)?(?:예시?|사례)(?:를|로)?(?:들면|든다면|들자면|들어보면)(?:요|뭐가있어|뭐가있나요|어떤게있어요)?$/u.test(q)) return 'next';
    if (exampleCount(q) > 1 && /(?:예시|사례|예제)/u.test(q)) return 'next';
    if (/^(?:그럼|그러면|이번엔|한번)?(?:또(?:다른)?(?:거|예시?|사례)?|다른(?:거|것|예시?|사례)|딴(?:거|걸|예시?|사례)|하나(?:만)?더|한가지(?:만)?더|예시하나만더|그거말고|그것말고|다음(?:거|것|예시|사례))(?:는|은|가|이|도|요|죠|가요|있|없|어|나|을까|나요|주세요|줄래|줄수|알려|보여|들어|들려|말해|줘|줄|사례|하나|예시|가능|예를|궁금해|한번|만|더|해|잖아|는지|겠어)*$/u.test(q)) return 'next';
    if (/^(?:예시|사례|예제|예)(?:를|는|로|도|하나|한가지|만|좀|다른|또|더|다음|한번|알려|보여|들어|말해|들려|봐|요|줘|주세요|부탁해요|줄래|줄래요|줄수있나요)*$/u.test(q)) return 'next';
    if (/(?:분야|에서는|에서|쪽|생활속).{0,12}(?:예시|사례|예(?:를|하나|한가지))|(?:예시|사례).{0,8}(?:분야|쪽)/u.test(q)) return 'next';
    if (/^(?:(?:그것|그거|그개념|이것|이개념|방금말한것)(?:의|에대한|에서|으로|을|를)?|실험에서|실험)(?:실제|실험)?(?:예시?|사례)(?:를|로|는|도)?/u.test(q)) return 'next';
    const namedTag = examples.some(example => (example.tags || []).some(tag => q.includes(compact(tag))));
    if (namedTag && /(?:말고|빼고|제외|대신|쪽은|에서는요|쪽예|쪽사례|분야예|분야사례|예시|사례)/u.test(q)) return 'next';
    return '';
  }

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function button(className, text) {
    const node = element('button', className, text);
    node.type = 'button';
    return node;
  }

  function chatIcon() {
    const icon = element('span', 'q-tutor-icon');
    icon.setAttribute('aria-hidden', 'true');
    return icon;
  }

  const desktop = window.matchMedia('(min-width:761px)');
  const rooms = new Map();
  let pageRoom = null;
  let pageStage = 0;
  let pageContext = {};
  let navigationVersion = 0;
  let floating = null;

  function selectedRoom() {
    return rooms.get(pageRoom) || rooms.get('general');
  }

  function setPage(id, stage = 2, context = {}) {
    const oldRoute = pageContext.route || pageRoom || pageContext.label;
    const newRoute = context?.route || id || context?.label;
    if (oldRoute !== newRoute) navigationVersion++;
    pageRoom = id || null;
    pageStage = id ? stage : 0;
    pageContext = context || {};
    floating?.syncRoom();
  }

  function mountGlobal(host) {
    if (floating) return floating;
    const viewport = window.visualViewport;
    const launch = button('q-tutor-launch');
    launch.append(chatIcon(), element('span', '', '양자 챗봇'));
    launch.setAttribute('aria-haspopup', 'dialog');
    launch.setAttribute('data-tutor-ui', '');
    const dialog = element('dialog', 'q-tutor-dialog');
    dialog.id = 'qplay-chat-dialog';
    dialog.setAttribute('data-tutor-ui', '');
    dialog.setAttribute('aria-label', '양자 챗봇');
    launch.setAttribute('aria-controls', dialog.id);
    host.append(launch, dialog);

    let activeRoom = null;
    let opener = null;
    let modal = false;
    let expanded = false;
    let undoingHistory = false;
    let nativeRequested = false;
    let ownsNativeScreen = false;
    const root = document.documentElement;
    const historyKey = 'qplayChatExpanded';

    function reflectOpen() {
      launch.setAttribute('aria-expanded', String(dialog.open));
      launch.setAttribute('aria-label', dialog.open ? '양자 챗봇 접기' : '양자 챗봇 열기');
      root.classList.toggle('q-tutor-modal-open', dialog.open && modal);
      root.classList.toggle('q-tutor-expanded', dialog.open && expanded);
      dialog.dataset.expanded = String(dialog.open && expanded);
      if (activeRoom) {
        const label = expanded ? '축소' : '전체 화면';
        activeRoom.expand.textContent = label;
        activeRoom.expand.setAttribute('aria-pressed', String(expanded));
        activeRoom.grip.setAttribute('aria-pressed', String(expanded));
        activeRoom.grip.setAttribute('aria-label', expanded ? '아래로 밀거나 눌러 화면 축소' : '위로 밀거나 눌러 전체 화면으로 보기');
      }
    }

    function rememberMobileExpansion() {
      const history = window.history;
      if (!modal || !history || undoingHistory || history.state?.[historyKey]) return;
      // A same-URL entry lets the system Back button undo just the expansion.
      // The site's hash still identifies the actual experiment and stage.
      try { history.pushState({...history.state, [historyKey]:true}, ''); }
      catch { /* The visible size controls also work on restricted local files. */ }
    }

    function releaseNativeScreen() {
      if (!ownsNativeScreen || document.fullscreenElement !== root) return;
      ownsNativeScreen = false;
      Promise.resolve(document.exitFullscreen()).catch(() => {});
    }

    async function requestNativeScreen() {
      if (modal || !root.requestFullscreen || document.fullscreenEnabled === false ||
          document.fullscreenElement || nativeRequested) return;
      nativeRequested = true;
      try {
        await root.requestFullscreen();
        if (document.fullscreenElement === root) {
          ownsNativeScreen = true;
          if (!expanded || modal) releaseNativeScreen();
        }
      } catch { /* Embedded browsers may only allow the in-page split view. */ }
      finally { nativeRequested = false; }
    }

    function setExpanded(value, {gesture=false, changeHistory=true}={}) {
      if (!dialog.open || value === expanded) return;
      expanded = value;
      reflectOpen();
      fit();
      if (expanded) {
        if (changeHistory && modal) rememberMobileExpansion();
        if (gesture && !modal) requestNativeScreen();
      } else {
        releaseNativeScreen();
        if (changeHistory && !undoingHistory && window.history?.state?.[historyKey]) {
          undoingHistory = true;
          window.history.back();
        }
      }
    }

    function syncRoom() {
      const next = selectedRoom();
      dialog.dataset.labStage = String(pageStage);
      if (!next) return;
      if (activeRoom !== next) {
        const replaceFocus = dialog.open && (modal || dialog.contains(document.activeElement));
        activeRoom = next;
        dialog.replaceChildren(next.panel);
        reflectOpen();
        if (replaceFocus) next.heading.focus({preventScroll:true});
      }
      next.refresh();
    }

    function fit() {
      if (!modal || !viewport || viewport.scale !== 1) {
        dialog.style.removeProperty('--q-tutor-vh');
        dialog.style.removeProperty('--q-tutor-kb');
        return;
      }
      const covered = Math.max(0,window.innerHeight - viewport.height - viewport.offsetTop);
      dialog.style.setProperty('--q-tutor-vh', viewport.height + 'px');
      dialog.style.setProperty('--q-tutor-kb', covered + 'px');
    }

    function show(previousFocus) {
      modal = !desktop.matches;
      if (modal) dialog.showModal();
      else dialog.show();
      fit();
      reflectOpen();
      if (previousFocus && dialog.contains(previousFocus)) previousFocus.focus({preventScroll:true});
      else if (modal) activeRoom?.heading.focus({preventScroll:true});
      else if (activeRoom) {
        const finder=activeRoom.panel.querySelector('.q-find-view');
        const focusTarget=finder && !finder.hidden ? finder.querySelector('input') : activeRoom.input;
        focusTarget.focus({preventScroll:true});
      }
    }

    function open() {
      syncRoom();
      if (dialog.open) return;
      opener = document.activeElement;
      show();
    }

    function close(restoreFocus = true, changeHistory = true) {
      if (!dialog.open) return;
      setExpanded(false, {changeHistory});
      dialog.close();
      reflectOpen();
      if (restoreFocus) {
        const visibleOpener = opener?.isConnected && opener !== document.body && opener.getClientRects().length;
        (visibleOpener ? opener : launch).focus({preventScroll:true});
      }
      opener = null;
    }

    function dismissStep() {
      if (expanded) setExpanded(false);
      else close();
    }

    launch.addEventListener('click', () => dialog.open ? close() : open());
    dialog.addEventListener('cancel', event => { event.preventDefault(); dismissStep(); });
    document.addEventListener('keydown', event => {
      if (dialog.open && !modal && !event.defaultPrevented && event.key === 'Escape') {
        event.preventDefault();
        dismissStep();
      }
    });
    document.addEventListener('fullscreenchange', () => {
      if (document.fullscreenElement === root && nativeRequested) ownsNativeScreen = true;
      if (document.fullscreenElement === root && (!expanded || modal)) releaseNativeScreen();
      else if (!document.fullscreenElement && ownsNativeScreen) {
        // Escape via browser chrome can end fullscreen without a key event.
        ownsNativeScreen = false;
        if (!modal) setExpanded(false);
      }
    });
    dialog.addEventListener('click', event => {
      if (modal && event.target === dialog) { close(); return; }
      const link = event.target.closest('a[href^="#"]');
      if (!link || (expanded && !modal && !link.hasAttribute('data-site-guide-link')) ||
          event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      // When a new route is pushed, Back should restore its preceding chat view.
      close(false, link.hash === window.location?.hash);
    });
    window.addEventListener('popstate', event => {
      const wasUndoing = undoingHistory;
      undoingHistory = false;
      if (event.state?.[historyKey] && !desktop.matches) {
        open();
        setExpanded(true, {changeHistory:false});
      } else if (wasUndoing) {
        if (expanded && modal) rememberMobileExpansion();
      } else if (expanded && modal) setExpanded(false, {changeHistory:false});
    });
    desktop.addEventListener('change', () => {
      if (dialog.open && modal === desktop.matches) {
        const previousFocus = document.activeElement;
        dialog.close();
        show(previousFocus);
        if (modal && expanded) {
          releaseNativeScreen();
          rememberMobileExpansion();
        }
      }
    });
    viewport?.addEventListener('resize', fit);
    viewport?.addEventListener('scroll', fit);
    floating = {open, close, syncRoom, isOpen:() => dialog.open,
      size:value=>setExpanded(value ?? !expanded, {gesture:true})};
    createGeneral(host);
    reflectOpen();
    syncRoom();
    if (!desktop.matches && window.history?.state?.[historyKey]) {
      open();
      setExpanded(true, {changeHistory:false});
    }
    return floating;
  }

  function mount(host, config) {
    const general = config.id === 'general';
    const title = '양자 챗봇';
    const panel = element('aside', 'q-tutor');
    const titleId = 'q-tutor-title-' + config.id;
    panel.setAttribute('aria-labelledby', titleId);
    panel.setAttribute('data-tutor-panel', '');
    const head = element('div', 'q-tutor-head');
    const heading = element('h2', '', title);
    heading.id = titleId;
    heading.tabIndex = -1;
    const reset = button('q-tutor-reset', '대화 초기화');
    reset.hidden = true;
    const expand = button('q-tutor-expand', '전체 화면');
    expand.setAttribute('aria-pressed', 'false');
    expand.addEventListener('click', () => floating?.size());
    const close = button('q-tutor-close', '닫기');
    close.setAttribute('aria-label', '양자 챗봇 닫기');
    head.append(chatIcon(), heading, reset, expand, close);

    const grip = button('q-tutor-grip');
    grip.setAttribute('aria-pressed', 'false');
    grip.setAttribute('aria-label', '위로 밀거나 눌러 전체 화면으로 보기');
    let swipe = null;
    let didDrag = false;
    grip.addEventListener('pointerdown', event => {
      if (event.button !== 0 || event.isPrimary === false) return;
      swipe = {id:event.pointerId, x:event.clientX, y:event.clientY};
      didDrag = false;
      if (event.isTrusted) grip.setPointerCapture?.(event.pointerId);
    });
    grip.addEventListener('pointerup', event => {
      if (!swipe || swipe.id !== event.pointerId) return;
      const dx = event.clientX - swipe.x, dy = event.clientY - swipe.y;
      swipe = null;
      if (Math.abs(dy) >= 40 && Math.abs(dy) > Math.abs(dx)) {
        didDrag = true;
        floating?.size(dy < 0);
      }
    });
    grip.addEventListener('pointercancel', () => { swipe = null; didDrag = false; });
    grip.addEventListener('click', event => {
      if (!didDrag || event.detail === 0) floating?.size();
      didDrag = false;
    });

    const conditions = element('p', 'q-tutor-state');
    const stateValue = element('span');
    const contextTitle = element('strong', '', general ? '현재 페이지' : '현재 실험');
    conditions.append(contextTitle, stateValue);

    const log = element('div', 'q-tutor-log');
    log.setAttribute('role', 'log');
    log.setAttribute('aria-live', 'polite');
    log.setAttribute('aria-label', title + ' 대화');
    log.tabIndex = 0;
    const greeting = element('p', 'q-tutor-greeting', config.greeting || (config.id === 'qubit'
      ? '큐비트나 회로가 무엇인지 물어보세요. 직접 측정한 뒤에는 방금 나온 결과도 함께 살펴볼 수 있어요.'
      : '하플로타입이나 빈칸 복원이 무엇인지 물어보세요. 비교표에서 글자를 누르면 두 방법이 그 글자를 고른 이유를 살펴볼 수 있어요.'));
    const starters = config.greeting ? config.prompts : config.id === 'qubit'
      ? ['회로는 뭐예요?', '큐비트와 비트는 어떻게 달라요?', '지금 측정 기록을 설명해 줘']
      : ['하플로타입은 뭐예요?', '왜 이 글자를 골랐어?', '어느 쪽이 더 정확해요?'];
    log.append(greeting);

    const prompts = element('div', 'q-tutor-prompts');
    prompts.setAttribute('role', 'group');
    prompts.setAttribute('aria-label', '추천 질문');
    const form = element('form', 'q-tutor-form');
    const label = element('label', '', general ? '양자에 대해 궁금한 점' : '실험과 양자에 대해 궁금한 점');
    const input = element('input', 'q-tutor-input');
    input.id = 'q-tutor-input-' + config.id;
    input.type = 'text';
    input.autocomplete = 'off';
    input.maxLength = 800;
    input.placeholder = '질문을 입력하세요';
    label.htmlFor = input.id;
    const send = button('q-tutor-send', '전송');
    send.type = 'submit';
    send.setAttribute('aria-label', '질문 보내기');
    send.disabled = true;
    form.append(label, input, send);
    panel.append(grip, head, conditions, log, prompts, form);
    window.QPlayQuestions?.mount({panel,head,conditions,log,prompts,form,input,reset,close,config,ask});

    let labMemory = {};
    let conceptMemory = null;
    const history = [];
    const seenRows = new Set();
    let visibleQuestions = [];
    let clarificationCount = 0;
    let turnNumber = 0;
    let historyPosition = null;
    const exampleHistory = new Map();
    let latest = null;
    let activeAction = null;
    let context = null;
    let currentPageLabel = null;
    let lastNavigation = -1;
    let quizInProgress = null;
    function homeOrientation() {
      const home = general && (pageContext.route === 'home' || pageContext.label === '체험실 홈');
      return home ? window.QPlaySiteGuide?.prompts[0] : null;
    }
    function defaultPrompts() {
      if (general) {
        const suggestions = window.QPlayMissionTutor?.prompts(pageContext);
        const orientation = homeOrientation();
        if (orientation) return [orientation, ...(suggestions || []), ...starters].slice(0,3);
        if (suggestions?.length) return [...suggestions, ...starters].slice(0,3);
        if (pageContext.bakery) return window.QPlayBakeryTutor.prompts;
      }
      if (pageRoom && window.QPlayComparisonTutor && typeof pageContext.comparison === 'function') {
        const {method,current,limit}=window.QPlayComparisonTutor.prompts;
        const check=window.QPlayComparisonTutor.checkPrompt(pageRoom);
        return [method,pageStage===1 ? limit : current,check || starters[0]].filter(Boolean);
      }
      if (general && pageContext.question) return ['이 글의 확인 질문은?', '이 글의 핵심은?', starters[0]];
      if (!general && pageRoom === config.id && pageStage === 3 && pageContext.record) {
        return ['이 페이지의 제출 기록은?', ...starters.slice(0,2)];
      }
      return starters;
    }

    function refresh() {
      if (rooms.get(config.id)?.panel === panel && selectedRoom()?.panel === panel) {
        const label = pageContext.label || (general ? '양자 질문' : '현재 실험');
        if (currentPageLabel !== label || lastNavigation !== navigationVersion) {
          const leavingGuidedTopic = Boolean(conceptMemory?.missionArea || conceptMemory?.siteIntent);
          const missionPage = window.QPlayMissionTutor?.page(pageContext);
          if (leavingGuidedTopic) conceptMemory = null;
          currentPageLabel = label;
          lastNavigation = navigationVersion;
          quizInProgress = null;
          if (!greeting.hidden || leavingGuidedTopic || missionPage) showPrompts(defaultPrompts());
        } else if (!greeting.hidden && pageContext.bakery) {
          showPrompts(defaultPrompts());
        }
        if (general) stateValue.textContent = label;
        else contextTitle.textContent = label;
      }
      if (general) return;
      const description = config.describe();
      const key = config.contextKey ? config.contextKey() : description;
      stateValue.textContent = description;
      if (context !== null && context !== key && latest?.usesRecord) {
        activeAction?.remove();
        activeAction = null;
        latest.note.textContent = '실험 기록이 바뀌었습니다. 다음 질문은 현재 화면을 기준으로 답합니다.';
      }
      context = key;
    }

    function showPrompts(values) {
      prompts.replaceChildren();
      visibleQuestions = [...new Set(values.filter(Boolean))].slice(0,3);
      for (const text of visibleQuestions) {
        const suggestion = button('q-tutor-prompt', text);
        suggestion.addEventListener('click', () => ask(text));
        prompts.append(suggestion);
      }
    }

    function openTutor() {
      if (selectedRoom()?.panel !== panel) setPage(general ? null : config.id);
      floating?.open();
    }
    close.addEventListener('click', () => floating?.close());
    host.addEventListener('tutoropen', openTutor);

    function addControls(reply, controls, note) {
      if (reply.action && typeof reply.action.run === 'function') {
        const action = button('q-tutor-action', reply.action.label);
        const alternatives = element('span', 'q-tutor-action-wrap');
        const labLink = element('a', 'q-tutor-link q-tutor-direct-link', '2단계에서 직접 실험하기');
        labLink.href = '#' + config.id + '/2';
        alternatives.append(action, labLink);
        activeAction = alternatives;
        action.addEventListener('click', () => {
          refresh();
          if (activeAction !== alternatives || pageRoom !== config.id || pageStage !== 2) return;
          activeAction = null;
          action.disabled = true;
          host.dispatchEvent(new Event('tutorlabaction', {bubbles:true}));
          reply.action.run();
          refresh();
          alternatives.remove();
          note.textContent = '실험에 반영했습니다. 바뀐 결과를 이어서 물어보세요.';
        }, {once:true});
        controls.append(alternatives);
      }
      const sourcesByUrl = new Map();
      for (const source of [reply.link,...(reply.sources || [])]) {
        if (source?.label && source.href && !sourcesByUrl.has(source.href)) sourcesByUrl.set(source.href,source);
      }
      const references = [...sourcesByUrl.values()];
      for (const target of references.filter(item => supportedLinks.test(item.href)).slice(0,2)) {
        const link = element('a', 'q-tutor-link', target.label);
        link.setAttribute('href', target.href);
        if (reply.memory?.siteIntent) link.setAttribute('data-site-guide-link', '');
        controls.append(link);
      }
      const sources = references.filter(item => /^https:\/\//u.test(item.href));
      for (const source of sources.slice(0,reply.multiExample ? 3 : 1)) {
        const link = element('a', 'q-tutor-link', source.label);
        link.href = source.href;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        controls.append(link);
      }
    }

    function answerPageQuestion(question) {
      const q = question.normalize('NFKC').replace(/\s+/gu,'');
      if (general && pageContext.question) {
        if (/(?:이글|이장|이단원|이페이지|현재글|현재단원|지금읽는글|지금읽는단원).*(?:핵심|요약|중요|한줄)/u.test(q) && pageContext.summary) {
          const lesson = window.QPlayLearn?.matchTutorQuestion?.(pageContext.question);
          return {text:pageContext.summary, memory:lesson?.memory, followups:['이 글의 확인 질문은?', '더 쉽게 설명해 줘']};
        }
        const quiz = /^(?:(?:이글|이장|이단원|이페이지|현재글)(?:의|에서|에나온)?)?(?:확인질문|확인문제|연습문제|퀴즈)/u.test(q);
        const asksAnswer = /정답|해설|(?:질문|문제)(?:의)?답|답(?:은|을|이뭐|이에요|알려|을알려)/u.test(q);
        if (asksAnswer && (quiz || quizInProgress === pageContext.question)) {
          const detail = window.QPlayLearn?.matchTutorQuestion?.(pageContext.question);
          quizInProgress = null;
          return detail || {text:pageContext.answer, followups:['이 글의 핵심은?']};
        }
        if (quiz) {
          quizInProgress = pageContext.question;
          return {text:pageContext.question, followups:['정답을 설명해 줘', '이 글의 핵심은?']};
        }
      }
      if (!general && pageRoom === config.id && pageStage === 3 && pageContext.record &&
          /(?:이페이지|이단계|현재페이지|여기|내가|방금|마지막|최근)?(?:의)?제출(?:한)?(?:기록|결과)|(?:이페이지|이단계)의?결과/u.test(q)) {
        const record = pageContext.record();
        const text = record
          ? [record.label, record.text].filter(Boolean).join('\n')
          : '아직 이 실험에서 제출해 둔 기록이 없어요. 2단계에서 조건을 골라 결과를 확인해 보세요.';
        return {text, link:{label:'실험 2단계 열기',href:'#'+config.id+'/2'},followups:starters, usesRecord:true};
      }
      quizInProgress = null;
      return null;
    }

    function exampleReply(question, reference, reply, command) {
      if (!command && reply?.memory?.intent !== 'example') return null;
      const topic = reply?.memory?.topic || reference?.topic;
      const examples = window.QPlayFaq?.examples(topic) || [];
      if (!examples.length) return null;
      if (!exampleHistory.has(topic)) exampleHistory.set(topic,{shown:[],last:null});
      const history = exampleHistory.get(topic);
      const q = compact(question);
      if (command==='next' && reference?.topic===topic && reference.rowId) {
        const previousText=window.QPlayDeep?.byId(reference.rowId)?.a;
        if(previousText && !history.shown.includes(previousText) && examples.some(example=>example.text===previousText)){
          history.shown.push(previousText);
        }
      }
      const remaining = examples.filter(example => !history.shown.includes(example.text));
      const metadata = reply || history.last?.reply || {};
      const memory = {topic,intent:'example'};
      const other = (metadata.followups || []).filter(s => !/(?:예시|예를|예로|사례|example)/iu.test(s));
      const basic = ['이 개념을 쉽게 설명해 줘',...other];
      const followups = () => [history.shown.length < examples.length ? '다른 예시도 알려 줘' : '첫 번째 예시 다시 보여 줘',
        '방금 예시의 원리는 뭐예요?', ...other];
      if (command === 'detail' || command === 'replay') {
        if (!history.last) return null;
        const key = recalledExample(q,history);
        const selected = examples.find(item => item.text === key);
        if (!selected) return {...metadata,memory,text:'그 순서의 사례는 아직 보지 않았어요. 다음 사례를 먼저 살펴볼까요?', followups:followups()};
        const detail = selected.detail || window.QPlayTutorLanguage?.answer('원리는 무엇인가요?',memory,config.id)?.text;
        const explanation = command === 'detail' && detail;
        const answer = {...metadata,text:explanation || selected.text, sources:selected.sources,
          memory:{topic,intent:explanation ? 'exampleDetail' : 'example',exampleText:selected.text},
          followups:remaining.length ? ['다른 예시도 알려 줘',...basic] : basic};
        history.last = {example:selected,reply:answer};
        return answer;
      }

      const split = q.match(/^(.*?)(?:말고|빼고|제외하고|제외한|대신)(.*)$/u);
      const negative = split ? split[1] : '';
      const positive = split ? split[2] : q;
      const tagScore = (example,text) => (example.tags || []).reduce((n,t) => {
        const tag = compact(t);
        return n + (tag && text.includes(tag) ? tag.length : 0);
      },0);
      const allowed = examples.filter(example => !tagScore(example,negative));
      const preferred = allowed.filter(example => tagScore(example,positive)).sort((a,b) => tagScore(b,positive)-tagScore(a,positive));
      const field = positive.match(/(주방|요리|농업|육종|우주|의료|의학|병원|금융|화장품|건축|스포츠|자동차|반도체|전자제품|휴대폰|스마트폰|자연현상|자연)(?:에서|에는|에선|에도|분야|쪽|속|의사례|예시|사례)/u)?.[1];
      const fieldGroups = {농업:['재배','농작물','시험밭','관측소'],육종:['작물','품종','유전형'],자연:['태양','핵융합','붕괴','원자핵'],자연현상:['태양','핵융합','붕괴','원자핵'],
        의학:['의료','mri','자기공명'],의료:['의학','mri','자기공명'],병원:['mri','자기공명'],휴대폰:['스마트폰','플래시메모리'],스마트폰:['휴대폰','플래시메모리']};
      const related = field ? allowed.filter(item => [field,...(fieldGroups[field] || [])].some(tag =>
        compact([item.text,...(item.tags || [])].join(' ')).includes(tag))) : [];
      if (field && !related.length && !preferred.length) {
        return {...metadata,memory:{topic,intent:'exampleEnd'},
          text:'요청하신 분야에서 이 개념이 쓰인 사례는 현재 문답에서 확인하기 어려워요. 준비된 실제 사례를 보거나 다른 분야를 지정해 주세요.',
          followups:[...(remaining.length ? ['다른 예시도 알려 줘'] : ['첫 번째 예시 다시 보여 줘']), ...basic]};
      }
      const pool = preferred.length ? preferred : (related.length ? related : allowed);
      const requested = exampleCount(q);
      const selected = pool.filter(example => !history.shown.includes(example.text)).slice(0,requested);
      if (!selected.length) {
        const domain = (preferred.length || related.length) && remaining.length;
        return {...metadata,memory:{topic,intent:'exampleEnd'},
          text:domain ? '말씀하신 분야에서 준비한 사례는 이미 살펴봤어요. 다른 분야의 사례를 이어서 보거나 앞서 본 사례의 원리를 물어보세요.'
            : '이 주제에서 요청하신 조건에 맞는 새로운 사례는 여기까지예요. 앞서 본 사례를 다시 보거나, 그 사례가 작동하는 원리를 물어보세요.',
          followups:[...(remaining.length ? ['다른 예시도 알려 줘'] : []), ...(history.last ? ['첫 번째 예시 다시 보여 줘'] : []),...basic]};
      }
      const offset = history.shown.length;
      history.shown.push(...selected.map(item => item.text));
      const last = selected[selected.length-1];
      const text = selected.length > 1 ? selected.map((item,i) => (offset+i+1)+'. '+item.text).join('\n\n') : last.text;
      const sources = new Map();
      for (const item of selected) {
        for (const source of item.sources || reply?.sources || examples[0]?.sources || []) sources.set(source.href,source);
      }
      const answer = {...metadata,text,sources:[...sources.values()], multiExample:selected.length > 1,
        memory:{...memory,exampleText:last.text},followups:followups()};
      history.last = {example:last,reply:answer};
      return answer;
    }

    function freshTopicRows(topic, excluded, limit) {
      const result = [];
      for (const row of window.QPlayDeep?.rows() || []) {
        if (row.topic !== topic || row.kind === 'worked' || seenRows.has(row.id) || excluded.has(row.id)) continue;
        if (history.some(ref => ref.text === row.a)) continue;
        result.push(row);
        if (result.length === limit) break;
      }
      return result;
    }

    function deepReply(row) {
      const deep = window.QPlayDeep;
      const links = deep.related(row);
      const fresh = links.filter(({row:next}) => !seenRows.has(next.id) && next.id !== row.id);
      const suggestions = fresh.length ? fresh.map(edge => edge.row) :
        freshTopicRows(row.topic,new Set([row.id,...links.map(edge => edge.row.id)]),3);
      const prompts = (suggestions.length ? suggestions : links.map(edge => edge.row)).map(next => next.q);
      if (prompts.length<3 && /^(?:daily_|life-)/u.test(row.topic)) {
        const omitted=new Set([row.id,...suggestions.map(r=>r.id)]);
        for(const candidate of freshTopicRows(row.topic,omitted,3-prompts.length))prompts.push(candidate.q);
      }
      if (prompts.length < 3) prompts.push('다른 예시도 알려 줘');
      if (prompts.length < 3 && seenRows.size) prompts.push('직전 질문으로 돌아가 줘');
      const topic = topicInfo(row.topic);
      return {text:row.a,sources:deep.sources?.(row) || row.sources || topic?.sources, link:topic?.link,
        memory:{topic:row.topic,intent:'deep',rowId:row.id},followups:prompts};
    }

    function memoryReply(ref) {
      if (!ref) return null;
      const topic = topicInfo(ref.memory.topic);
      return {text:ref.text, memory:{...ref.memory}, sources:ref.sources || topic?.sources, link:ref.link || topic?.link,
        followups:ref.followups};
    }

    function remembered(request) {
      if (!request) return null;
      if (request.named) {
        const names = [...new Set(history.map(ref => ref.memory.topic))].map(id => topicInfo(id)).filter(Boolean);
        const named = names.flatMap(topic => [topic.name,...(topic.aliases || [])].map(alias => ({id:topic.id,word:compact(alias)})))
          .filter(alias => alias.word && request.named.includes(alias.word)).sort((a,b) => b.word.length-a.word.length)[0];
        return named ? history.findLast(ref => ref.memory.topic === named.id) : null;
      }
      if (request.kind === '개념' || request.kind === '주제') {
        if (request.previous) {
          const current = history.find(ref => ref.number === historyPosition);
          return history.findLast(ref => ref.number < (current?.number ?? Infinity) && ref.memory.topic !== current?.memory.topic);
        }
        const distinct = history.filter((ref,index) => !index || ref.memory.topic !== history[index-1].memory.topic);
        return distinct[request.ordinal-1];
      }
      if (request.previous) return history.findLast(ref => ref.number < (historyPosition ?? Infinity));
      return history.find(ref => ref.number === request.ordinal);
    }

    function comparePastTurn(question,reference) {
      const q = compact(question);
      if (/(?:예시|사례|(?:번?째|첫)예)/u.test(q) || !/(?:지금|현재|이번|방금|직전|마지막|이번거|이거)/u.test(q) ||
          !/(?:차이|비교|다른|다르|달라|같아|공통)/u.test(q)) return null;
      const old=q.match(/(첫|두|세|네|다섯|[1-9]\d*)번?째/);
      if(!old) return null;
      const left=history.find(entry=>entry.number===ordinalNumber(old[1]));
      const right=history.find(entry=>entry.number===historyPosition);
      if (!left || !right || left===right) return {text:'어떤 두 질문 또는 계산 조건을 비교할까요? 두 조건을 함께 적어 주세요.',memory:reference,followups:defaultPrompts()};
      const lines=[left,right].map(entry=>entry.number+'번째 질문 · '+entry.question+'\n'+entry.text);
      const difference=window.QPlayQubitParameters?.compare?.(
        window.QPlayDeep?.byId(left.memory.rowId),window.QPlayDeep?.byId(right.memory.rowId));
      if (typeof difference === 'string' && difference) lines.unshift(difference);
      const cited=[...(left.sources || []),...(right.sources || [])];
      return {text:lines.join('\n\n'),memory:reference,link:right.link,sources:[...new Map(cited.map(item=>[item.href,item])).values()],
        followups:[left.number+'번째 질문으로 돌아가 줘',right.number+'번째 질문으로 돌아가 줘',...(right.followups || [])]};
    }

    function comparedExamples(question, reference) {
      if (!reference?.topic) return null;
      const q = compact(question);
      if (!/(?:첫|처음|두|세|네|[1-9]\d*)번?째|처음(?:본|예)|첫예|직전예|방금예|앞(?:의)?예/u.test(q)
          || !/(?:예|사례)/u.test(q) || !/차이|비교|달라|달랐|다른|다르|같아|같은|같나/u.test(q)) return null;
      const topic = reference.topic;
      const ledger = exampleHistory.get(topic);
      const requested = [...q.matchAll(/(처음|첫|두|세|네|다섯|[1-9]\d*)번?째/gu)].map(m => ordinalNumber(m[1]));
      const index = requested[0] || 1;
      const other = requested[1] || (reference.exampleText ? ledger?.shown.indexOf(reference.exampleText)+1 : ledger?.shown.length);
      const examples = window.QPlayFaq?.examples(topic) || [];
      const first = examples.find(item => item.text === ledger?.shown[index-1]);
      const second = examples.find(item => item.text === ledger?.shown[(other || 0)-1]);
      if (!first || !second || first === second) return {text:'비교할 두 사례를 골라 주세요. 다른 사례를 본 다음 “첫 번째와 두 번째 사례는 뭐가 달라요?”라고 물으면 함께 설명할 수 있어요.',
        memory:reference,followups:['다른 예시도 알려 줘','방금 예시 다시 보여 줘']};
      const pair = topic === 'tunnel' ? new Set([...(first.tags || []),...(second.tags || [])].map(compact)) : new Set();
      const contrastId = pair.has('현미경') && pair.has('알파') ? 'ph-stm-natural' : pair.has('현미경') && pair.has('다이오드') ? 'ph-diode-stm' : '';
      const contrast = contrastId && window.QPlayDeep?.byId(contrastId);
      if (contrast) return {...deepReply(contrast),memory:{topic,intent:'deep',rowId:contrast.id,exampleText:second.text}};
      const observations = [first,second].map((item,i) => (i ? other : index)+'번째 사례 · '+item.text);
      const sources = [...new Map([...(first.sources || []),...(second.sources || [])].map(item => [item.href,item])).values()];
      return {text:observations.join('\n\n'),sources,link:topicInfo(topic)?.link, memory:{topic,intent:'exampleCompare',exampleText:second.text},
        followups:['첫 번째 예시의 원리는 뭐예요?',other+'번째 예시의 원리는 뭐예요?','다른 예시도 알려 줘']};
    }

    function deepContinuation(kind,ref) {
      const deep = window.QPlayDeep;
      if (!deep || !ref?.topic || ref.other || !kind) return null;
      const parent = deep.byId(ref.rowId);
      if (!parent) {
        const introductory = deep.start(ref.topic,kind,ref.exampleText || ref.hint || '');
        if (introductory && !seenRows.has(introductory.id)) return deepReply(introductory);
        if (kind === 'continue') {
          const [next] = freshTopicRows(ref.topic,new Set(),1);
          if (next) return deepReply(next);
        }
        return null;
      }
      const related = deep.related(parent);
      const next = kind === 'continue' ? related.find(edge => !seenRows.has(edge.row.id)) : related.find(edge => edge.intent === kind);
      if (next && !seenRows.has(next.row.id)) return deepReply(next.row);
      const open = related.filter(({row}) => !seenRows.has(row.id));
      const alternatives = !open.length ? freshTopicRows(parent.topic,new Set([parent.id]),3) : [];
      if (kind === 'continue') {
        if (alternatives.length) return deepReply(alternatives[0]);
        const choices = clarification([], {newTopic:true});
        return {...choices,text:'‘'+(topicInfo(parent.topic)?.name || '이 주제')+'’에서 바로 이어지는 설명은 함께 살펴봤어요. 어떤 주제로 넘어갈까요?',memory:ref};
      }
      const followups = (open.length ? open.map(edge => edge.row) : alternatives.length ? alternatives : related.map(edge => edge.row)).map(row => row.q);
      if (followups.length < 3) followups.push('다른 예시도 알려 줘');
      const promptsByKind = {why:'어느 문장의 이유가 궁금한가요?',change:'바꾸고 싶은 조건과 값을 적어 주세요.',compare:'어떤 두 대상이나 조건을 비교할까요?',
        check:'직접 확인하고 싶은 결과나 계산을 적어 주세요.',apply:'어느 분야에 적용할지 알려 주세요.',limit:'어떤 조건에서도 성립하는지 궁금한 부분을 적어 주세요.'};
      return {text:next ? '그 설명은 앞서 살펴봤어요. 다시 읽거나 아래 질문에서 다른 방향으로 이어가 보세요.'
        : (promptsByKind[kind] || '더 살펴보고 싶은 부분을 골라 주세요.')+' 아래 질문으로도 이어갈 수 있어요.',
        memory:ref,followups:next ? [next.row.q,...followups] : followups};
    }

    function saveAnswer(question,reply,position) {
      conceptMemory = reply.memory || null;
      if (!conceptMemory) return;
      if (!conceptMemory.hint) conceptMemory = {...conceptMemory,hint:question+' '+reply.text};
      if (conceptMemory.rowId) seenRows.add(conceptMemory.rowId);
      if (position != null) {
        historyPosition = position;
        return;
      }
      historyPosition = ++turnNumber;
      history.push({number:turnNumber,question,memory:conceptMemory,text:reply.text,sources:reply.sources,
        link:reply.link,followups:reply.followups});
      if (history.length > memoryLimit) history.splice(1,1); // Retain the first question and recent turns.
    }

    // Offer other paths as questions. A suggestion never stands in for an
    // answer about an unfamiliar phenomenon or for a missing lab observation.
    function clarification(related = [], {newTopic = false, menu = false} = {}) {
      const topic = !newTopic && topicInfo(conceptMemory?.topic);
      const routes = [
        '빛은 왜 광자라고도 부르나요?', '큐비트와 비트는 어떻게 달라요?', '양자 터널링이 뭐예요?',
        '양자 회로는 무엇인가요?', '양자 얽힘은 뭐예요?', '양자점의 색은 왜 달라지죠?',
        '양자 간섭이란 무엇인가요?', '스핀은 무슨 뜻이에요?', 'LED에서 빛이 나는 원리는요?',
        '카메라가 빛을 네 배 모으면 사진의 상대적인 흔들림도 네 배 작아지나요?',
        '물 위의 번쩍임은 왜 선글라스를 돌리면 약해져요?', '지붕의 태양광 패널은 물을 데워서 전기를 만드나요?'
      ];
      const past = new Set(history.map(ref => ref.question));
      const known = topic ? freshTopicRows(topic.id,new Set(),6).map(row => row.q) : [];
      if (topic && (menu || clarificationCount>0)) {
        const parent=window.QPlayDeep?.byId(conceptMemory?.rowId);
        for(const edge of window.QPlayDeep?.related(parent) || []) if(!seenRows.has(edge.row.id))known.unshift(edge.row.q);
      }
      const start = (3 * clarificationCount++) % routes.length;
      const rotated = [...routes.slice(start),...routes.slice(0,start)];
      const orientation = !topic && !related.length && !newTopic ? homeOrientation() : null;
      const options = [...new Set([...related,...known.slice(0,menu?3:1),...(!general && !newTopic ? defaultPrompts() : []),...rotated])];
      const unseen = options.filter(q => !visibleQuestions.includes(q) && !past.has(q));
      const firstChoice = orientation && !past.has(orientation) ? [orientation] : clarificationCount===1 ? related.slice(0,1) : [];
      const followups = [...new Set([...firstChoice,...unseen,...options])].slice(0,3);
      const text = menu
        ? (topic ? '방금 이야기한 ‘'+topic.name+'’에서 이어갈 질문이나 다른 양자 주제를 골라 보세요.' : '아래에서 궁금한 질문을 하나 골라 보세요. 평소 눈여겨본 현상을 직접 적어도 좋아요.')
        : newTopic ? '다음에는 어떤 이야기를 해 볼까요? 아래에서 고르거나 궁금했던 주제를 적어 주세요.'
        : related.length ? '어떤 뜻에 가까운가요? 아래 질문을 고르거나 궁금한 조건을 덧붙여 주세요.'
        : topic ? '그 질문은 어떤 상황을 떠올리며 하셨나요? 한 가지 단서를 더 주시거나, 앞서 살펴본 ‘'+topic.name+'’에서 이어갈 질문을 골라 주세요.'
        : clarificationCount === 1 ? '궁금한 점을 조금 더 알려 주세요. 양자 실험이나 현상 이름을 적어 주셔도 좋아요. 아래 질문에서 시작해 볼까요?'
        : (!general && config.emptyHelp) || '떠올린 장면이나 낯선 단어 하나를 알려 주실래요? 아래에서 살펴볼 양자 질문을 골라도 좋아요.';
      return {text,followups,keepContext:true,offersChoice:true};
    }

    function simplerReply(question, ref) {
      const topic = topicInfo(ref?.topic);
      if (!topic || ref.other) return null;
      const row = window.QPlayDeep?.byId(ref.rowId);
      if (row?.kind === 'worked') {
        return {text:'방금 계산한 문제에서 어느 부분을 다시 볼까요? 조건을 바꿔 보거나 계산 과정을 이어서 살펴볼 수 있어요.',
          followups:deepReply(row).followups,keepContext:true,memory:ref};
      }
      const lastExample = exampleHistory.get(ref.topic)?.last?.example;
      if (ref.intent === 'example' && lastExample?.detail && !history.some(turn => turn.text === lastExample.detail)) {
        return exampleReply(question,ref,null,'detail');
      }
      if (topic.simple && !history.some(turn => turn.memory.topic === topic.id && turn.text === topic.simple)) {
        return {text:topic.simple,link:topic.link,sources:topic.sources,followups:topic.followups,
          memory:{topic:topic.id,intent:'simple'}};
      }
      const example = exampleReply(question,ref,null,'next');
      if (example && example.memory.intent !== 'exampleEnd') return example;
      return clarification();
    }

    function answerOne(question, studyAnswer = window.QPlayLearn?.matchTutorQuestion?.(question)) {
      if (studyAnswer) {
        saveAnswer(question, studyAnswer, null);
        quizInProgress = null;
        labMemory = {};
        clarificationCount = 0;
        return studyAnswer;
      }
      const smallTalk = compact(question);
      if (newDirection.test(smallTalk)) return clarification([], {newTopic:true});
      if (asksForQuestions(smallTalk)) return clarification([], {menu:true});
      const methodReply=window.QPlayComparisonTutor?.answer(question,{
        page:pageRoom,stage:pageStage,read:pageContext.comparison,previous:conceptMemory
      });
      // Preserve curated, exact questions and their follow-ups when a broad
      // comparison phrase happens to appear inside a more specific question.
      const broadComparison=['method','metric','limit'].includes(methodReply?.memory?.intent);
      if (methodReply && !(broadComparison && window.QPlayDeep?.exact(question,conceptMemory?.topic))) {
        saveAnswer(question,methodReply,null);
        labMemory={};
        clarificationCount=0;
        return methodReply;
      }
      if (asksForSimpler(smallTalk) && !quizInProgress && !latest?.usesRecord) {
        if (!conceptMemory?.topic) return clarification();
        const reply = simplerReply(question,conceptMemory);
        if (reply) {
          if (!reply.keepContext) {
            saveAnswer(question,reply,null);
            clarificationCount = 0;
          }
          return reply;
        }
      }
      if (acknowledgements.test(smallTalk)) {
        return {text:'이어서 어떤 점이 궁금하세요? 아래 질문을 고르거나 생각난 질문을 적어 주세요.',
          followups:visibleQuestions.length ? visibleQuestions : defaultPrompts(),keepContext:true};
      }
      if (/^(?:안녕|안녕하세요|반가워|반가워요|하이|hello|hi|챗봇안녕|양자챗봇안녕)$/u.test(smallTalk)) {
        return {text:general ? '반가워요! 무엇이 궁금하세요? 양자 현상의 뜻이나 실제 사례를 물어봐도 좋아요.' : '반가워요! 지금 고른 실험의 조건과 결과, 관련 양자 개념을 물어보세요.', followups:defaultPrompts()};
      }
      if (/^(?:고마워요?|고맙습니다|감사(?:해요|합니다)|땡큐|thanks|thankyou)$/u.test(smallTalk)) {
        return {text:'언제든 이어서 물어보세요.',followups:visibleQuestions.length ? visibleQuestions : defaultPrompts()};
      }
      if (/^(?:무슨질문(?:을)?(?:할수있|하면돼)|뭘물어보면(?:돼|되)|(?:챗봇)?사용법|어떻게질문(?:해|하)|도움말|help)/u.test(smallTalk)) {
        return {text:general ? '궁금한 개념 이름과 하고 싶은 질문을 적어 보세요. 예를 들면 “터널링이 뭐예요?”, 이어서 “자연에서 볼 수 있는 예도 있어요?”라고 물을 수 있어요.' : '“지금 결과를 설명해 줘”처럼 현재 실험에 대해 물어보거나, 개념 이름을 적고 쉬운 설명이나 예시를 요청해 보세요.',followups:defaultPrompts()};
      }
      const deep = window.QPlayDeep;
      const pageReply = answerPageQuestion(question);
      const pastComparison = !pageReply && comparePastTurn(question,conceptMemory);
      if (pastComparison) return pastComparison;
      const recall = !pageReply && historyQuery(question);
      const prior = remembered(recall);
      const reference = prior?.memory || conceptMemory;
      let prompt = question;
      if (recall) {
        if (!prior) return {text:'이 대화에서 다시 열 질문을 찾기 어려워요. 주제 이름이나 질문에 나온 말을 적어 주세요.',followups:defaultPrompts()};
        prompt = recall.tail.replace(/^(?:(?:으?로|을|를|에|은|는|도|다시|되?돌아가서|되?돌아와서|가서|그때|그리고))+/u,'');
        const simpleReturn = /^(?:(?:되?돌아(?:가|와)|가보|이어가|보여|들려|말해|설명해|알려)(?:볼)?|가|와|보|볼|봐|해|다시|자|고싶|주세|주실래|줘|줄래|할래|래|까|죠|요|워|어|라|봐)*$/u;
        if (!prompt || simpleReturn.test(prompt)) {
          const restored = memoryReply(prior);
          saveAnswer(prior.memory.hint || question,restored,prior.number);
          return restored;
        }
      }
      // An authored question can give a term a narrower meaning (e.g. a
      // particular circuit or unit). Keep that answer, then retry other input
      // with recognised subject names while preserving the rest of the question.
      const rawDeep = !pageReply && deep?.exact(prompt,reference?.topic);
      const rawFaq = !pageReply && window.QPlayFaq?.exact(prompt,[],reference?.topic);
      const variantInput = prompt;
      const variants = !pageReply && window.QPlayTermMatcher?.resolve(prompt);
      const spellsOut = window.QPlayNatural?.wantsFullName(prompt);
      if (!rawDeep && !rawFaq && variants?.changed && !spellsOut) prompt = variants.text;
      const phrasing = compact(prompt);
      const examples = window.QPlayFaq?.examples(reference?.topic) || [];
      const command = exampleCommand(prompt,reference,examples);
      const roomQuery = (config.id==='dna' && /(?:지금|현재|이번|내가|표본).{0,18}(?:빈칸|가린자리|복원할자리).{0,9}(?:어디|몇번째|몇번|어느위치)/u.test(phrasing)) ||
        (config.id==='qubit' && /(?:[1-4]|한|두|세|네)(?:개(?:의)?)?큐비트|큐비트(?:[1-4]|한|두|세|네)개/u.test(phrasing) &&
          /[01]{2,4}.{0,20}(?:확률|퍼센트|경우)/u.test(phrasing) && !/%|편향|가정|얽힘|독립|위상|조건부|각자리/u.test(phrasing));
      const explicitRecord = roomQuery || /(?:지금|현재|방금|여기서|화면|이번실험|내가|내실험|내가고른).{0,20}(?:측정|기록|결과|고른|선택|제출|뽑은|설정|조건)|내(?:측정|실험|제출|추출)기록/iu.test(phrasing);
      const kind = followupKind(prompt);
      // Lab introductions sometimes refer to "my choice" while explicitly asking
      // how two *methods* work. Actual measurements and submitted results still
      // belong to the live lab, even when a prior chat card describes that topic.
      const aboutMethods = /내가고른.{1,30}(?:과|와|하고).{1,30}(?:어떻게다른|왜따로|어떤원리|차이가무엇)/u.test(phrasing);
      const deepExact = !pageReply && (!explicitRecord || aboutMethods || general) ? rawDeep || (variants?.changed && deep?.exact(prompt,reference?.topic)) : null;
      const currentRecord = !general && explicitRecord && !(deepExact && aboutMethods) &&
        !(kind && reference?.rowId && /방금말한|앞의설명|방금이야기한/u.test(phrasing));
      const exact = !pageReply && !currentRecord ? rawFaq || (!deepExact && variants?.changed && window.QPlayFaq?.exact(prompt,variants.ids,reference?.topic)) : null;
      const recognised = !pageReply && !currentRecord && !deepExact &&
        (spellsOut ? (!exact && window.QPlayNatural?.fullName(variantInput,variants)) :
        (!exact || (variants?.ids.length === 2 && !exact.memory?.other)) &&
        window.QPlayNatural?.termAnswer(variantInput,variants,reference));
      if (recognised && (!exact || recognised.memory?.other)) {
        // Preserve the text of an exact comparison and remember both subjects.
        const reply = exact ? {...exact,memory:recognised.memory} : recognised;
        if (!reply.keepContext) { saveAnswer(variantInput,reply,null); labMemory = {}; clarificationCount = 0; }
        return reply;
      }
      const authored = !pageReply && !exact && !currentRecord ? deepExact || window.QPlayLabChoices?.match(prompt,
        reference?.siteIntent ? {topic:'qplay_lab_choice'} : reference) ||
        window.QPlayEverydayLanguage?.match(prompt,reference) || exactDefinition(prompt) : null;
      const subject = !pageReply && !currentRecord && !exact && !authored ? explicitExampleSubject(prompt) : null;
      const subjectReply = subject ? window.QPlayTutorLanguage?.answer((window.QPlayNatural?.rewrite(subject) || subject)+'이란 무엇인가요?',null,config.id) : null;
      const namedExample = subjectReply?.memory?.topic && !subjectReply.memory.other
        ? {...subjectReply,memory:{topic:subjectReply.memory.topic,intent:'example'}} : null;
      const comparison = !pageReply && !currentRecord && !exact && !authored ? comparedExamples(prompt,reference) : null;
      const currentRow = deep?.byId(reference?.rowId);
      const assumption = !pageReply && !currentRecord && !authored && !exact ? window.QPlayNatural?.guard(prompt,reference) : null;
      const suppliedValue = currentRow && !currentRecord && /[0-9]|(?:한|두|세|네|다섯|여섯|일곱|여덟|아홉|열|스무|서른)(?:개|번|회|큐비트|샷)/u.test(phrasing) &&
        /^(?:그럼|그러면|그렇다면|이번엔|이번에는|이제|반대로|대신|[0-9]|(?:한|두|세|네|다섯|여섯|일곱|여덟|아홉|열|스무|서른)(?:개|번|회|큐비트|샷)|둘다|모두|그(?:값|조건|횟수|두자리|두가지|경우|실험)|여기서|아까|각각|횟수|측정횟수|반복횟수|장벽폭|확률|거리|간격|각도|온도|큐비트수를|큐비트개수를)/u.test(phrasing)
        && /(?:면|늘리|줄이|바꿔|바꾸|바뀌|변경|이라면|으로는|에서는|일때|번은|회는|개는|도면|도는|샷은|일땐|로요|으로요|번이면|개면|이면|로하면)/u.test(phrasing);
      const substituted = currentRow && !assumption && !pageReply && !currentRecord && !authored && !exact
        ? window.QPlayLabParameters?.withConditions(currentRow,prompt) || deep.withConditions?.(currentRow,prompt) : null;
      const labClaim = !pageReply && !currentRecord && !authored && !exact && !assumption && !substituted && !comparison && !namedExample && !command && !suppliedValue && (!kind || reference?.labScope)
        ? window.QPlayLabIntents?.answer(prompt,reference,config.id) : null;
      const matched = authored || substituted || (!labClaim && !assumption && !pageReply && !currentRecord && !exact && !namedExample && !command && !kind && !suppliedValue
        ? deep?.match(prompt,reference?.topic) : null);
      const barrierQuestion = reference?.topic === 'tunnel' && !/[0-9]|태양|알파|다이오드/u.test(phrasing) &&
        /(?:장벽|막|벽)(?:이|을|의)?(?:의폭을|폭을|더|조금|많이|아주|훨씬)*(?:두껍|두꺼|두텁|넓히|넓어|폭을넓|폭이넓|폭을늘|폭이늘)/u.test(phrasing);
      const specificExample = !pageReply && !currentRecord && !exact && !matched && !kind && !namedExample && reference?.topic === 'tunnel' &&
        /현미경|탐침/.test(reference.exampleText || '') && /(?:탐침|간격|거리|시료)/u.test(phrasing) && /넓히|늘리|멀어|멀리|띄우|좁히|줄이|가까/u.test(phrasing)
        && !/[0-9]|알파|태양|다이오드|플래시/u.test(phrasing) ? deep?.byId('ph-stm-gap') : (!pageReply && !currentRecord && !exact && !matched && barrierQuestion ? deep?.byId('ph-barrier-wide') : null);
      const cannotSubstitute = suppliedValue && !matched && !exact && !pageReply;
      const preferRecord = !assumption && !pageReply && !exact && !matched && !specificExample && !comparison && !namedExample && !command && !cannotSubstitute && !general
        && (currentRecord || (!kind && Boolean(config.prefersLive?.(prompt, reference ? {} : labMemory))));
      let labReply = preferRecord ? config.answer(prompt,labMemory) : null;
      const graph = matched || specificExample ? deepReply(matched || specificExample) : null;
      const asksExamples = command || namedExample || /(?:예시|사례|실제예|예를들어|예로설명)/u.test(phrasing);
      const graphExample = kind === 'example' && Boolean(currentRow?.next?.example) && !/방금|처음|첫|번?째|다시|모두|[0-9]|또다른|다른예/u.test(phrasing);
      const branch = !labClaim && !pageReply && !labReply && !comparison && !graph && !exact && (!asksExamples || graphExample) && !cannotSubstitute
        ? deepContinuation(kind,reference) : null;
      const openConcept = !(pageReply || labReply || graph || branch || comparison || cannotSubstitute || exact || namedExample);
      const natural = labClaim || (openConcept && !command && !kind ? window.QPlayNatural?.answer(prompt,reference) : null);
      const interpreted = window.QPlayNatural?.rewrite(prompt) || prompt;
      const baseline = pageReply || labReply || graph || branch || comparison || cannotSubstitute ? null : exact || namedExample || natural ||
        window.QPlayTutorLanguage?.answer(interpreted, reference, config.id);
      const concept = openConcept && !natural && !assumption && !currentRecord && !command && !kind && !asksExamples
        ? window.QPlaySemantic?.refine(prompt,reference,config.id,baseline) || baseline : baseline;
      const sameSubject = !concept?.memory?.topic || concept.memory.topic === reference?.topic;
      const contextual = command && sameSubject && (command !== 'next' || !concept?.memory?.other);
      const selection = !pageReply && !labReply && !graph && !branch && !specificExample && !comparison && !concept?.memory?.other
        ? exampleReply(prompt,reference,concept,contextual ? command : '') : null;
      const parameterHelp = cannotSubstitute ? {text:'말씀한 값으로는 바로 이어서 계산할 조건을 하나로 정하기 어려워요. 어떤 항목의 값을 바꾸는지 이름과 단위를 함께 적어 주실래요?',
        memory:reference,followups:deep.related(currentRow).map(({row}) => row.q)} : null;
      const explanation = pageReply || assumption || comparison || graph || selection || branch || parameterHelp || concept;
      if (!explanation && !labReply && !preferRecord) labReply = config.answer(question, labMemory);
      let reply = explanation || labReply;
      if (!reply) {
        const newer = deep?.suggestions?.(prompt,reference?.topic) || [];
        const older = window.QPlayFaq?.suggestions(prompt,reference?.topic) || [];
        const related = [...new Set([...newer.slice(0,2).map(item => typeof item === 'string' ? item : item.q),...older].filter(Boolean))];
        const english = window.QPlayEnglish;
        const alternatives = english?.isEnglish(question) ? english.search(question).slice(0,3).map(row=>english.forms(row)[0]) : [];
        reply = clarification(alternatives.length ? alternatives : related);
      } else if (reply.keepContext && reply.text === latest?.text) {
        // A second clarification with the same message should offer fresh
        // questions, while retaining any limits specific to the user's query.
        const choices = clarification(reply.followups || []);
        reply = {...reply,text:reply.text+' 다른 방향으로 이어갈 질문도 골라 보세요.',followups:choices.followups};
      } else if (!reply.keepContext) {
        clarificationCount = 0;
      }
      if (explanation) {
        // Keep one path into the deeper graph visible next to existing topic suggestions.
        if (!explanation.memory?.rowId && explanation.memory?.topic && !explanation.memory.other && !pageReply && !selection && !comparison && !parameterHelp) {
          const intro = deep?.start(explanation.memory.topic,'continue',prompt+' '+explanation.text);
          if (intro && intro.a !== explanation.text && !seenRows.has(intro.id)) {
            const original = explanation.followups || [];
            reply = {...explanation,followups:[original[0],intro.q,...original.slice(1)].filter(Boolean)};
          }
        }
        // A clarification keeps the last evidence and position available for the next attempt.
        if (explanation === parameterHelp || explanation.keepContext || (branch && branch.memory === reference)) conceptMemory = reference;
        else saveAnswer(prompt,reply,null);
        labMemory = {};
      } else if (labReply) {
        conceptMemory = null;
        labMemory = labReply.memory || {};
      }
      return {...reply, usesRecord:Boolean(pageReply?.usesRecord || (labReply && !general))};
    }

    function hasAuthoredQuestion(question) {
      const catalogue = window.QPlayQuestions;
      return catalogue?.isContentQuestion(question) ||
        catalogue?.isContentQuestion(window.QPlayEnglish?.exactQuestion(question)) ||
        Boolean(window.QPlayLearn?.matchTutorQuestion?.(question));
    }

    function ask(value, focusAnswer = true, displayQuestion = '') {
      const entered = String(value || '').trim().slice(0, input.maxLength);
      if (!entered) return;
      openTutor();
      const choice = !quizInProgress && (suggestedChoice(entered) ||
        (latest?.offersChoice && followupKind(entered) === 'continue' ? 1 : null));
      const picked = choice && visibleQuestions[choice-1];
      const selected = picked || entered;
      const english = window.QPlayEnglish;
      const missions = window.QPlayMissionTutor;
      const guideContext = pageContext.route || !pageRoom ? pageContext : {...pageContext,route:pageRoom};
      const siteGuide = window.QPlaySiteGuide;
      const visitorAnswer = siteGuide?.answer(selected,{context:guideContext,previous:conceptMemory});
      const siteReply = visitorAnswer && !hasAuthoredQuestion(selected) ? visitorAnswer : null;
      const missionReply = !siteReply && missions?.answer(selected,{context:pageContext,previous:conceptMemory,followup:Boolean(followupKind(selected) || asksForSimpler(compact(selected)))});
      const labIntent = !siteReply && !missionReply && window.QPlayLabIntents?.misconception?.(selected,conceptMemory,pageRoom);
      const useRoomGuide = !siteReply && !missionReply && !labIntent && pageRoom;
      const dailyExplanation = useRoomGuide && window.QPlayEverydayFollowup?.(pageRoom,selected);
      const guideReply = useRoomGuide && (dailyExplanation ? {text:dailyExplanation} : missions?.labGuide(selected,pageRoom));
      // Retain the room's more specific comparison, e.g. the active BB84 mode
      // and its live numbers, when it already answers the same intention.
      const comparisonReply = guideReply && window.QPlayComparisonTutor?.answer(selected,{
        page:pageRoom,stage:pageStage,read:pageContext.comparison,previous:conceptMemory
      });
      let roomOrientation = null;
      if (!visitorAnswer && !missionReply && !guideReply && !labIntent && (pageRoom || missions?.page(pageContext))) {
        const homeIntent = siteGuide?.answer(selected,{context:{route:'home'},previous:null})?.memory?.siteIntent;
        if (['activities','beginner','overview','guide'].includes(homeIntent) && !hasAuthoredQuestion(selected)) {
          roomOrientation = pageRoom ? missions?.labGuide('이 실험의 목적은 무엇인가요?',pageRoom)
            : missions?.answer('이 실험의 목적은 무엇인가요?',{context:pageContext});
        }
      }
      const localReply = siteReply || missionReply || labIntent || comparisonReply || guideReply || roomOrientation || (!missions && general && pageContext.bakery
        ? window.QPlayBakeryTutor.answer(selected, pageContext.bakery) : null);
      const mapped = localReply ? null : english?.equivalentQuestion(selected,conceptMemory);
      const question = mapped || selected;
      // For a full question without a reliable bilingual match, offer actual
      // catalogue entries. An isolated familiar noun is insufficient evidence.
      const unresolved = !localReply && !mapped && english?.isEnglish(selected) &&
        (selected.match(/[a-z]+/giu) || []).length >= 5 &&
        !window.QPlayNatural?.wantsFullName(selected);
      const options = unresolved ? english.search(selected).slice(0,3).map(row=>english.forms(row)[0]) : [];
      const exactAnswer = localReply || window.QPlayLearn?.matchTutorQuestion?.(question);
      const wholeFaq = window.QPlayFaq?.exact(question,[],conceptMemory?.topic);
      const wholeDeep = !wholeFaq && (window.QPlayDeep?.exact(question,conceptMemory?.topic) ||
        ((question.match(/[?？]/gu)||[]).length<=1 && window.QPlayEverydayCalc?.match(question)));
      // A statement can supply assumptions for the question after the period.
      // Keep the two together when dropping the first would change the calculation.
      const jointCondition = /[.。]\s/u.test(question) && (question.match(/[?？]/gu)||[]).length<=1 &&
        window.QPlayNatural?.guard(question,conceptMemory);
      const parts = exactAnswer || wholeFaq || wholeDeep || jointCondition ? [question] : splitQuestions(question);
      const replies = choice && !picked
        ? [{text:'지금 추천한 질문은 '+visibleQuestions.length+'개예요. 아래 질문을 고르거나 궁금한 점을 직접 적어 주세요.',followups:visibleQuestions}]
        : unresolved ? [{...clarification(options), ...(options.length ? {followups:options} : {}), text:options.length
          ? '질문의 조건까지 일치하는 문항을 찾기 어려웠어요. 아래 영어 질문 중 궁금한 내용과 가까운 것을 골라 주세요.'
          : '질문의 조건을 조금 더 알려 주세요. ‘질문 찾기’에서 영어 문항을 골라도 한국어로 설명해 드려요.'}]
        : parts.length > 1 ? parts.map(part => answerOne(part + '?')) : [answerOne(question, exactAnswer)];
      const reply = replies[replies.length - 1];
      activeAction?.remove();
      activeAction = null;
      greeting.hidden = true;
      reset.hidden = false;
      const turn = element('div', 'q-tutor-turn');
      const asked = element('p', 'q-tutor-question', picked ? entered+' · '+picked : displayQuestion || entered);
      const answer = element('p', 'q-tutor-answer', [...new Set(replies.map(item => item.text))].join('\n\n'));
      answer.tabIndex = -1;
      const controls = element('div', 'q-tutor-controls');
      const note = element('p', 'q-tutor-note');
      note.setAttribute('role', 'status');
      latest = {note,text:reply.text,offersChoice:reply.offersChoice || reply.keepContext,usesRecord:replies.some(item => item.usesRecord)};
      addControls(reply, controls, note);
      turn.append(asked, answer, controls, note);
      log.append(turn);
      if (log.children.length > maxTurns + 1) greeting.nextElementSibling.remove();
      showPrompts(reply.followups?.length ? reply.followups : defaultPrompts());
      if (focusAnswer) answer.focus({preventScroll:true});
      // Keep the start of a long reply visible without moving the experiment viewport.
      log.scrollTop += turn.getBoundingClientRect().top - log.getBoundingClientRect().top;
    }

    form.addEventListener('submit', event => {
      event.preventDefault();
      ask(input.value, !desktop.matches);
      input.value = '';
      send.disabled = true;
      if (desktop.matches) input.focus({preventScroll:true});
    });
    input.addEventListener('input', () => { send.disabled = !input.value.trim(); });
    reset.addEventListener('click', () => {
      labMemory = {};
      conceptMemory = null;
      latest = null;
      activeAction = null;
      history.length = 0;
      historyPosition = null;
      turnNumber = 0;
      seenRows.clear();
      clarificationCount = 0;
      exampleHistory.clear();
      quizInProgress = null;
      log.replaceChildren(greeting);
      greeting.hidden = false;
      reset.hidden = true;
      input.value = '';
      send.disabled = true;
      showPrompts(defaultPrompts());
      (desktop.matches ? input : heading).focus({preventScroll:true});
    });
    showPrompts(starters);
    refresh();
    rooms.set(config.id, {panel, heading, expand, grip, input, ask, refresh});
    floating?.syncRoom();
    return {ask, refresh};
  }

  function createGeneral(host) {
    return mount(host, {
      id:'general',
      greeting:'어디서 시작할지, 실험 결과를 어떻게 읽을지, 궁금한 양자 개념을 물어보세요. 한국어나 영어로 질문하면 한국어로 답해요.',
      prompts:['양자 컴퓨터와 양자 컴퓨팅은 어떻게 달라요?', '큐비트와 비트는 어떻게 달라요?', '양자 터널링이 뭐예요?'],
      emptyHelp:'빛이나 전자에 관한 현상인지, 양자 컴퓨터에서 일어나는 일인지 알려 주시겠어요?',
      answer(question) {
        const q = compact(question);
        if (!/(?:지금|현재|이번|내가|방금|내|화면)(?:의|방금|막)?(?:실험|측정|선택|조합|제출|기록|결과|고른|뽑은)|(?:실험|측정|추출|제출)기록/u.test(q)) return null;
        return {text:'선택한 조건과 측정 기록은 각 실험의 2단계에서 읽을 수 있어요. 체험 목록에서 하던 실험을 열고 “지금 결과를 설명해 줘”라고 물어보세요.',link:{label:'체험 목록 열기',href:'#experiments'}};
      }
    });
  }

  window.QPlayTutor = {
    mount, mountGlobal, setPage,
    open:() => floating?.open(),
    isOpen:() => Boolean(floating?.isOpen()),
    ask:question => selectedRoom()?.ask(question)
  };
})();
