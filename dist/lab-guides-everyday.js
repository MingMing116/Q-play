(() => {
  'use strict';

  window.QPlayEverydayGuides = Object.freeze({
    polar: {
      question: '렌즈를 돌리면 물속 표식과 눈부심은 어떻게 달라질까요? 같은 편광으로 통신할 때는 누군가 중간에 읽은 흔적이 남을까요?',
      principle: '편광 렌즈는 빛의 진동 방향을 고릅니다. 광자 통신에서는 읽는 방향이 수신값에 영향을 줍니다.',
      action: '반사광의 편광도를 80%로 두고 렌즈를 0°, 45°, 90°로 돌려 보세요. 이어 ‘광자 통신 비교’에서 통신선 오류율을 0%로 두고 ‘읽지 않음’과 ‘전부 읽기’의 공개 표본을 대조하세요.',
      reading: '편광도 80%에서 표식과 회색 렌즈의 눈부심은 각각 50입니다. 편광 렌즈의 눈부심은 0°에서 90, 45°에서 50, 90°에서 10으로 줄어듭니다. 통신에서는 보낸 값과 받은 값이 다른 자리를 세세요.',
      takeaway: '선글라스가 빛의 진동 방향을 고르는 효과는 파동광학으로 설명할 수 있습니다. 누군가 송신 기준을 모른 채 광자를 읽고 다시 보내면 일부 비트가 달라질 수 있습니다. 작은 표본에서는 흔적을 놓칠 수 있고, 통신선에 잡음이 있으면 잡음도 불일치를 만듭니다.'
    },
    led: {
      question: '표시등에서 같은 양의 빨간빛을 얻으려면, 여러 색을 내고 거르는 광원과 빨강을 직접 내는 광원은 각각 얼마나 많은 빛을 만들어야 할까요?',
      principle: '반도체의 에너지 간격으로 방출할 색을 고르면 필터에서 걸러지는 빛이 줄어듭니다.',
      action: '표시등에 도달할 빨간빛을 20 mW로 맞춘 뒤, 필터 앞 광원의 빨강 비중을 20%에서 100%로 바꿔 보세요.',
      reading: '빨간빛 20 mW가 필요하고 광원 속 빨강이 20%일 때, 필터 앞 광원은 100 mW를 내고 80 mW가 걸러집니다. 이상적인 색맞춤 LED는 20 mW를 냅니다. 빨강 비중이 100%면 두 광원의 출력이 같아집니다.',
      takeaway: 'LED는 반도체 재료의 에너지 간격에 맞는 색을 냅니다. 원하는 색에 빛을 집중시키면 필터에서 버리는 몫이 줄어듭니다. 여기서 잰 양은 빛의 출력입니다. 전기 소비량을 비교하려면 각 광원이 전기를 얼마나 효율적으로 빛으로 바꾸는지도 알아야 합니다.'
    },
    camera: {
      question: '같은 밤하늘을 같은 시간 동안 찍었는데, 빛을 읽는 방식만 바꿔도 어두운 부분이 더 잘 보일까요?',
      principle: '광자 하나하나를 세는 센서는 어두운 곳에서 작은 전하량을 읽을 때 더해지는 잡음을 줄일 수 있습니다.',
      action: '‘어두움 · 4전자’에서 읽기 잡음을 3전자로 두고 두 사진과 신호대잡음비를 비교하세요. 같은 장면에서 잡음만 0전자로 바꿔 보세요.',
      reading: '평균 신호 4전자, 읽기 잡음 3전자에서 신호대잡음비는 일반 판독 1.11, 이상적 광자 계수 2.00입니다. 값이 클수록 밝기 신호가 흔들림보다 큽니다. 0전자에서는 두 사진이 같아져도 얼룩은 남습니다.',
      takeaway: '두 센서 모두 광자를 검출합니다. 어두운 곳에서 광자를 하나씩 셀 수 있으면 모인 전하를 한꺼번에 읽을 때 더해지는 잡음을 피할 수 있습니다. 빛 자체가 띄엄띄엄 도착해 생기는 흔들림은 두 방식에 모두 남습니다.'
    },
    solar: {
      question: '같은 빛에서 같은 수의 전하 쌍을 만들면서도, 태양전지를 두 층으로 쌓으면 열로 잃는 에너지를 줄일 수 있을까요?',
      principle: '에너지 문턱이 서로 다른 두 층은 파란빛이 가진 에너지 중 더 많은 몫을 살릴 수 있습니다.',
      action: '적외선을 950 nm로 두고 파란 광자 수를 0개에서 50개로 올리세요. 각 조건에서 단일층과 두 층의 열, 전하 쌍 수, 쌍에 남은 에너지를 비교하세요.',
      reading: '파랑 50개와 950 nm 적외선 50개일 때 두 전지 모두 전하 100쌍을 만듭니다. 쌍에 남는 에너지는 단일층 112 eV, 두 층 146 eV로, 열로 가는 에너지가 34 eV 줄어듭니다.',
      takeaway: '두 전지 모두 반도체의 에너지 문턱을 이용합니다. 높은 문턱의 위층이 파란빛을 먼저 흡수하면 같은 광자에서 쌍에 더 많은 에너지가 남습니다. 이 값은 전기로 얻을 수 있는 에너지의 이상적 상한입니다.'
    }
  });

  // Short follow-ups often omit the device mentioned in the preceding turn.
  const followups = {
    polar: [
      [/도청|중간.{0,8}(읽|측정)|통신선.{0,8}(잡음|오류)|잡음.{0,10}(도청|구분)|eavesdrop|intercept|channel noise/,
        '중간에서 송신자와 다른 방향으로 광자를 읽으면, 다시 보낼 때 원래의 편광을 그대로 준비하기 어려워요. 그래서 송수신자가 같은 방향을 쓴 자리에서도 값이 어긋날 수 있어요. 통신선 자체에 잡음이 있어도 값이 달라져요. 공개한 표본의 오류만 보고 원인을 단정할 수는 없어요.'],
      [/렌즈.{0,10}(돌|회전|각도)|돌리면|돌리.{0,8}(왜|밝|어두)|눈부심.{0,8}(줄|남|변)|rotat(?:e|ing|ion)|turn.{0,12}(lens|glasses)|why.{0,20}glare/,
        '수면 반사광은 한 방향으로 더 많이 진동해요. 렌즈의 통과축을 그 방향에 맞추면 눈부심이 많이 남고, 직각으로 돌리면 줄어요. 물속 표식의 빛은 방향이 고르게 섞여 있어서 이 실험에서는 렌즈를 돌려도 표식 밝기가 같아요.']
    ],
    led: [
      [/필터.{0,12}(손실|빛|색|걸러|버리)|손실.{0,12}(왜|어디|생)|왜.{0,12}(손실|버리|걸러)|filter.{0,18}(loss|wast|block|lose)|why.{0,15}(loss|wast|lost)|where.{0,16}(light|energy).{0,6}go/,
        '빨간 표시등 앞의 필터는 들어온 빛 가운데 빨간 성분만 통과시켜요. 다른 색을 만드는 데 쓴 광출력은 표시등에 도달하지 않아요. 처음부터 빨강에 맞춘 LED를 쓰면 그만큼의 빛을 따로 만들 필요가 줄어요.'],
      [/전기.{0,8}(효율|소비|절약|적게)|전력.{0,10}(절약|같|비교)|전기료|전기세|electric(?:al|ity)|power bill/,
        '화면의 mW는 광원이 내는 빛의 출력이에요. 목표색에 빛을 모으면 같은 표시등에 필요한 광출력이 줄어요. 콘센트에서 실제로 끌어오는 전력을 알려면 두 광원이 각각 전력을 빛으로 바꾸는 효율도 알아야 해요.'],
      [/재료.{0,12}(색|파장)|색.{0,8}(정해|결정)|밴드갭.{0,10}(색|파장)|material.{0,16}colou?r|determin.{0,12}colou?r|band ?gap.{0,16}(colou?r|wavelength)/,
        'LED 안에서 전자가 더 낮은 에너지 상태로 내려갈 때 그 차이를 광자가 가져가요. 재료마다 이 에너지 간격이 달라서, 재료를 고르면 주로 내보낼 빛의 색도 고를 수 있어요.']
    ],
    camera: [
      [/얼룩|자글|거칠|광자.{0,8}(잡음|흔들)|잡음.{0,10}(남|여전)|grain|speckle|shot noise|noise.{0,12}(remain|still)|still.{0,12}nois/,
        '같은 밝기로 같은 시간 동안 찍어도 각 픽셀에 도착하는 광자 수는 조금씩 달라요. 이상적인 계수기로 하나씩 정확히 세어도 이 차이는 사진에 얼룩으로 남아요. 읽기 잡음을 0으로 두면 두 사진에 공통으로 남는 얼룩을 확인할 수 있어요.'],
      [/읽기.?잡음|판독.?잡음|read(?:out|ing)? noise/,
        '일반 센서는 픽셀에 모인 전하량을 전자회로로 읽어요. 이때 측정값에 더해지는 흔들림이 읽기 잡음이에요. 같은 수의 광자가 도착해도 이 흔들림 때문에 기록값이 달라질 수 있어요. 어두운 곳에서는 작은 신호에 비해 그 영향이 커요.'],
      [/신호.?대.?잡음비|\bsnr\b|signal.to.noise/,
        '신호대잡음비는 평균 밝기 신호가 한 번 촬영할 때의 흔들림보다 몇 배 큰지 알려줘요. 값이 클수록 희미한 밝기 차이를 알아보기 쉬워요. 두 사진에 같은 빛을 공급하므로 읽기 잡음만 바꿔 그 영향을 비교할 수 있어요.']
    ],
    solar: [
      [/흡수.{0,8}(못|안|되지)|통과.{0,8}(왜|하는)|문턱.{0,7}(아래|보다 낮)|below.{0,14}(gap|threshold)|not absorbed|pass through/,
        '광자 하나의 에너지가 재료의 문턱보다 작으면 전자·정공 한 쌍을 만들 수 없어요. 위층의 문턱만 넘지 못하면 아래층이 흡수할 수 있고, 두 층의 문턱에 모두 못 미치면 이 모형에서는 그대로 빠져나가요.'],
      [/두\s*층|2\s*층|윗?층.{0,8}(필요|쓰|역할)|two layers?|second layer|top layer|tandem/,
        '위층은 문턱이 높아서 파란 광자를 흡수할 때 한 쌍에 더 많은 에너지를 남겨요. 위층 문턱에 못 미친 빛은 아래층으로 가고, 거기 문턱을 넘으면 흡수돼요. 같은 빛으로 같은 수의 쌍을 만들어도 두 층에서는 열로 가는 몫이 줄 수 있어요.'],
      [/손실|열로|열이|열은|왜.{0,8}열|loss|losses|lost|waste heat|turn.{0,10}heat|why.{0,18}heat/,
        '이 모형에서 광자 하나가 흡수되면 전자·정공 한 쌍이 생겨요. 광자 에너지 중 재료의 문턱만큼이 쌍에 남고 초과분은 재료를 진동시키는 열이 돼요. 문턱에 못 미쳐 그대로 빠져나간 빛도 전기에 쓰이지 않지만, 화면에서는 열과 따로 셉니다.']
    ]
  };

  const labNames = {
    polar: /선글라스|편광|polariz|polaris|sunglasses/,
    led: /엘이디|발광 다이오드|\bleds?\b/,
    camera: /카메라|camera/,
    solar: /태양전지|태양 전지|solar|photovoltaic/
  };

  // A bare “loss” refers to this experiment only when the rest of the
  // question is conversational. An explicit new subject should keep routing.
  function asksAboutSolarLoss(text) {
    if (!/손실|열|loss|lost|heat/.test(text)) return true;
    if (/광자|밴드갭|태양\s*전지|적외선|문턱|두\s*층|단일층|photon|band ?gap|solar|photovoltaic|two layers?/.test(text)) return true;
    const words = text.replace(/[^가-힣a-z ]/g, ' ').split(/\s+/).filter(Boolean);
    const ko = /^(그럼|그러면|그런데|근데|그래서|여기|이때|왜|어떻|어디|무슨|어떤|생기|생겨|발생|되|돼|가요|가나|가죠|사라|바뀌|전환|이유|원인|까닭|에너지|빛|일부|나머지|손실|열|낭비|버려|줄어|잃어)/;
    const en = /^(why|how|where|what|then|so|the|a|is|does|do|it|this|that|some|of|as|to|into|in|go|going|turns?|becomes?|energy|light|loss(?:es)?|lost|heat|waste[ds]?|happens?|occurs?|comes?|causes?|from|get|there|here)$/;
    return words.every(word => ko.test(word) || en.test(word));
  }

  window.QPlayEverydayFollowup = (id, query) => {
    const text = String(query || '').normalize('NFKC').toLowerCase().trim();
    if (!Object.hasOwn(followups, id) || !text) return null;
    if (/지금.{0,12}(값|숫자|결과|기록)|얼마|몇\s*(개|쌍|배|도|퍼센트)|계산해|\d\s*(%|°|nm|mw|ev)|how (much|many)|my (result|record)|calculate|current (value|setting|result)/.test(text)) return null;
    if (Object.entries(labNames).some(([key, pattern]) => key !== id && pattern.test(text))) return null;
    const device = labNames[id].test(text) || /이\s*(?:장치|기기)|this (?:device|experiment)/.test(text);
    if (device && /양자\s*컴퓨터|quantum computer/.test(text) && /필요|쓰나|쓰는|쓰나요|쓸까|사용|들어가|들어있|need|require|use|contain/.test(text)) {
      return '이 체험 속 장치는 양자컴퓨터 없이 작동해요. ' + window.QPlayEverydayGuides[id].principle;
    }
    if (/빵집|오븐|감식반|큐비트|블랙홀|양자.?컴퓨|터널링|얽힘|중첩|bakery|forensic|qubit|black hole|quantum comput|tunnell?ing|entangl|superposition/.test(text)) return null;
    if (id === 'solar' && !asksAboutSolarLoss(text)) return null;
    const match = followups[id].find(([pattern]) => pattern.test(text));
    return match ? match[1] : null;
  };
})();
