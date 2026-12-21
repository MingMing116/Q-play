(() => {
  'use strict';
  const topic = 'qplay_lab_choice';
  const url = (label, href) => ({label, href});
  const all = url('열두 가지 체험 보기', '#experiments');
  const daily = url('생활 속 양자 네 가지', '#experiments/everyday');
  const lab = (title, id) => url(title, '#' + id + '/1');

  const entries = [
    ['first', '양자를 오늘 처음 접했는데 어떤 체험부터 할까요?',
      ['뭐부터 해요?', '처음 왔어요', '뭘 해봐야 할지 모르겠어요', '초보자용 실험 추천해 줘', '실험을 골라 주세요'],
      '눈앞의 변화를 보려면 편광 선글라스에서 같은 표적 밝기로 두 렌즈를 써 보세요. 렌즈를 돌릴 때 물 위의 눈부심이 어떻게 달라지나요? 계산에 관심이 있다면 1~4큐비트 실험대에서 숨은 부호를 동전과 큐비트가 얼마나 잘 읽는지 비교해 보세요.',
      [lab('편광 선글라스 열기','polar'),lab('1~4큐비트 실험대 열기','qubit')], {example:'daily', detail:'qubit', apply:'polar'}],
    ['daily', '내 휴대폰이나 집에 있는 물건으로 시작할 체험이 있나요?',
      ['일상생활과 관련된 체험을 추천해 줘', '일상에서 양자가 쓰이는 예를 실험하고 싶어', '물건으로 양자를 배우려면 어디로 가요?'],
      '어두운 사진의 잡음은 카메라, 원하는 색의 조명에 필요한 빛은 LED, 물 위의 눈부심과 광자 통신은 선글라스, 햇빛의 에너지 손실은 태양전지에서 비교해요. 궁금한 물건을 고르고 두 방식에서 무엇을 똑같이 맞추는지 먼저 찾아보세요.',
      [daily],{example:'camera', compare:'ledsolar', change:'polar'}],
    ['research','농업 연구에서 양자를 어떻게 시험하는지 보려면 어떤 실험을 열까요?',
      ['농업이랑 양자는 어디서 같이 체험해요?', '작물 연구에 쓸 만한 비교 실험을 추천해 줘'],
      '유전형 데이터 복원에서 같은 벼 DNA 표본에 이웃 다수결, 고전 전수 비교, 양자 회로를 적용해 보세요. 가린 두 염기를 열면 각 방법이 실제로 몇 자리를 맞혔는지 알 수 있어요.',
      [lab('유전형 데이터 복원 실험 열기','dna'),lab('씨앗 한 봉지 열기','seed')],{apply:'dna', compare:'seed', example:'maize'}],
    ['polar','선글라스 하나를 돌리는 체험에서는 뭘 먼저 예상해요?',
      ['안경으로 할 수 있는 체험을 골라 줘', '렌즈 각도 실험은 어디 있나요?'],
      '표적을 같은 밝기로 보면서 회색 렌즈와 편광 렌즈에 남은 눈부심을 예상하세요. 렌즈를 반사광의 편광 방향과 나란히 하거나 직각으로 돌려 차이를 보세요. 광자 통신 탭에서는 모르는 기준으로 신호를 중간 측정했을 때 공개 비트에 생기는 오류를 비교해요.',
      [lab('편광 선글라스 열기','polar')],{check:'repeat', compare:'lensbasis', example:'daily'}],
    ['camera','휴대폰으로 밤에 찍은 사진이 지글거리는 이유를 체험할 수 있어요?',
      ['야간 사진으로 양자를 배울 실험 있어요?', '어두운 사진과 관련된 실험을 열고 싶어요'],
      '스마트폰 야간 카메라에서 같은 약한 빛을 전하로 읽을 때와 광자를 하나씩 셀 때를 비교해 보세요. 입력 신호를 그대로 두고 읽기 잡음을 낮추면 두 방식의 신호대잡음비가 어떻게 변할까요?',
      [lab('스마트폰 야간 카메라 열기','camera')],{check:'repeat', compare:'twoCounts', apply:'one'}],
    ['ledsolar','LED와 태양전지는 어떤 순서로 체험하면 연결이 잘 보일까요?',
      ['전기를 빛으로 바꾸는 것과 빛을 전기로 바꾸는 걸 같이 보고 싶어요', '태양전지랑 전구 체험은 어떤 점이 연결돼요?'],
      '먼저 LED에서 원하는 색을 같은 출력으로 만들 때 필터가 버리는 빛을 확인하세요. 이어 태양전지에서 같은 빛을 두 설계에 비추고 띠틈에 남길 수 있는 에너지를 비교해 보세요. 둘 다 반도체의 에너지 간격을 빛의 에너지와 맞추는 설계예요.',
      [lab('LED 색과 밝기 열기','led'),lab('태양전지와 빛의 색 열기','solar')],{detail:'led', change:'solar', check:'one'}],
    ['led','색과 밝기를 따로 바꿔 보는 실험을 하고 싶어요.',
      ['색전등 실험은 어디 있죠?', 'LED에서 색과 밝기 중 뭐를 먼저 봐요?'],
      'LED에서 원하는 색의 출력을 정하고, 광대역 광원과 필터를 쓰는 방법과 원하는 색을 직접 내는 방법을 비교하세요. 광대역 광원에 원하는 색이 이미 많이 섞여 있다면 두 방법의 출력 차이는 어떻게 될까요?',
      [lab('LED 색과 밝기 열기','led')],{compare:'ledsolar', change:'solar', check:'one'}],
    ['solar','어떤 색의 빛으로 태양전지가 작동하는지 시험해 보고 싶어요.',
      ['태양전지 패널로 할 수 있는 체험은 어디예요?', '햇빛 색에 따라 전기를 만드는지 보려면요?'],
      '같은 수의 짧은 파장과 긴 파장 광자를 단일층과 두 층 태양전지에 비춰 보세요. 짧은 파장의 비중을 바꾸고 두 설계가 띠틈에 남기는 에너지를 비교하세요. 긴 파장만 남길 때도 위층이 도움이 되는지 확인해 보세요.',
      [lab('태양전지와 빛의 색 열기','solar')],{why:'ledsolar', change:'led', check:'one'}],
    ['qubit','동전과 큐비트의 차이가 드러나는 체험은 어디 있나요?',
      ['큐비트를 처음 만져 보고 싶어요', '반반으로 나오는 두 실험의 차이를 직접 보고 싶어'],
      '1~4큐비트 실험대에서 숨긴 부호를 바로 측정하는 경우와 다시 합친 뒤 측정하는 경우를 비교하세요. 동전 혼합에는 위상 부호가 담기지 않지만 큐비트는 위상 정보를 간섭으로 읽어 낼 수 있어요.',
      [lab('1~4큐비트 실험대 열기','qubit')],{check:'repeat', compare:'lensbasis', example:'path'}],
    ['dna','벼 DNA의 빈칸을 두 가지 방법으로 채점해 보려면요?',
      ['벼 DNA 체험에서 어느 쪽이 이기는지 보고 싶어요', '두 방법을 실제 정답으로 비교하는 체험을 추천해 주세요'],
      '같은 네 후보를 이웃 다수결, 고전 전수 비교, 한 층 양자 회로로 평가하세요. 가린 두 글자를 열고 몇 자리를 맞혔는지 세면 후보를 자주 뽑는 일과 그 후보가 정확한지를 구별할 수 있어요.',
      [lab('유전형 데이터 복원 실험 열기','dna')],{compare:'holdout', example:'research', check:'one'}],
    ['seed','희귀한 씨앗을 조금만 남겨야 하는 문제를 풀고 싶어요.',
      ['보존할 씨앗을 고르는 체험은요?', '한 봉지가 없어졌을 때 제일 잘 버티는 걸 찾아보고 싶어요'],
      '세 봉지 중 하나를 잃어도 몇 가지 변이를 지킬 수 있는지를 채점하세요. 20개 조합을 모두 평가한 최적값, 균일하게 뽑을 때의 평균, 회로가 하나를 뽑을 때의 기대값을 같은 변이 수 단위로 읽어요.',
      [lab('씨앗 한 봉지 열기','seed')],{compare:'maize', change:'weather', detail:'one'}],
    ['weather','기상관측소를 줄였을 때 관측망이 달라지는 체험이 있나요?',
      ['날씨 지도에서 내가 관측할 위치를 고르고 싶어', '지도에서 빈 기온을 메우는 실험을 하고 싶어요'],
      '같은 네 후보에서 과거 점수 1위, 회로 추출, 균등 선택을 나란히 보세요. 새 기간의 기온으로 계산한 평균 복원 오차가 작을수록 좋은 결과예요.',
      [lab('기상관측소 지도 열기','weather')],{compare:'bloom', change:'maize', check:'one'}],
    ['bloom','봄에 벚꽃이 언제 피는지 예측하는 실험은 어디 있나요?',
      ['꽃 피는 날을 맞혀 보고 싶어요', '일상에서 볼 수 있는 계절 변화를 체험하고 싶어요'],
      '벚꽃의 개화 달력에서 날씨 단서를 바꾸고 두 예보를 채점해요. 같은 자료를 두 유사도 곡선으로 계산해 검증 세 해의 날짜 오차를 비교해 보세요. 회전 커널도 고전 코사인 제곱 공식으로 계산할 수 있어요.',
      [lab('벚꽃의 개화 달력 열기','bloom')],{compare:'weather', example:'frost', check:'one'}],
    ['frost','한 번이라도 추운 날이 올 확률을 체험으로 보고 싶어요.',
      ['일주일에 영하가 한 번이라도 있을지 직접 뽑고 싶어요', '날씨 확률 실험은 어디로 들어가요?'],
      '영하 확률의 추정 호출 예산을 고르세요. 고전 표본 추정과 양자 진폭 추정이 같은 상태 준비·역준비 호출 수로 원래 일주일 위험에 얼마나 다가가는지 %p 단위 오차를 보세요.',
      [lab('일주일의 영하 확률 열기','frost')],{compare:'target', change:'bloom', detail:'path'}],
    ['path','여러 후보 중 정답을 강조하는 양자 탐색을 직접 보고 싶어요.',
      ['경로를 골라 그로버 탐색을 해 보고 싶어요', '양자 알고리즘이 어느 경로를 더 많이 뽑는지 확인하려면요?'],
      '같은 DNA 조건에서 확인한 후보를 기억하는 고전 탐색과 그로버 회로를 비교하세요. 회로의 반복 수를 바꿔, 맞는 경로를 확인하는 데 드는 평균 호출이 언제 줄고 언제 늘어나는지 보세요.',
      [lab('팬게놈의 갈림길 열기','path')],{compare:'seed', check:'repeat', detail:'qubit'}],
    ['maize','시험밭을 두 곳만 남기는 문제로 양자를 배우고 싶어요.',
      ['옥수수 연구에서 어느 땅을 고를지 체험해 보고 싶어요', '실제처럼 다음 해로 성능을 채점하는 실험이 있나요?'],
      '과거 대표성 1위·회로 추출·균등 선택을 나란히 보세요. 한 해만 본 순위와 세 해의 평균 수량 오차(t/ha)를 대조하면 대표성 점수가 다른 해에도 통하는지 볼 수 있어요.',
      [lab('옥수수 시험지 고르기 열기','maize')],{compare:'holdout', change:'weather', check:'one'}],
    ['lensbasis','선글라스의 각도와 큐비트의 측정 기준은 어디가 닮았나요?',
      ['편광판 돌리기랑 큐비트 읽기가 뭐가 같아요?', '렌즈 방향과 측정 방향을 비교해 줘'],
      '표적을 같은 밝기로 유지한 채 편광 렌즈의 통과축을 돌리면 물에서 반사된 빛 중 눈에 들어오는 몫이 달라져요. 광자 통신 탭에서는 개별 광자를 어떤 축으로 읽느냐에 따라 이후 읽기 결과가 바뀌어요. 큐비트도 기준을 바꾸고 읽어야 숨은 부호가 드러나요.',
      [lab('편광 선글라스 열기','polar'),url('측정 기준 고르기','#learn/basis')],{example:'polar', check:'qubit', limit:'repeat'}],
    ['twoCounts','카메라에서 광자를 세는 것과 선글라스에서 통과 수를 세는 것은 같아요?',
      ['사진 픽셀의 광자 수와 렌즈 광자 수를 비교해 줘','두 광자 실험의 시행 조건 차이는?'],
      '선글라스에서는 표적 밝기를 맞춘 뒤 남은 반사광을 비교해요. 카메라에서는 검출할 평균 신호를 맞춘 뒤 일반 전하 판독과 광자 계수의 신호대잡음비를 비교해요. 하나는 불필요한 빛을 줄이고, 다른 하나는 작은 신호의 구별을 돕는 설계예요.',
      [lab('편광 선글라스 열기','polar'),lab('스마트폰 야간 카메라 열기','camera')],{example:'camera', check:'repeat', change:'polar'}],
    ['holdout','벼 DNA와 옥수수 시험지에서 정답을 뒤에 공개하는 이유는 같나요?',
      ['DNA랑 시험밭은 뭘 숨겨 두고 평가해요?', '두 농업 실험에서 추천과 채점을 구분해 줘'],
      '벼 DNA에서는 가린 두 글자, 옥수수 시험지에서는 선택 이후의 다음 해 수확량이 채점 기준입니다. 두 실험 모두 답을 미리 보고 방법을 고르면 새 사례를 얼마나 잘 맞힐지 평가하기 어려워져요. 추천 후보가 얼마나 자주 나오는지는 다른 수치이므로 따로 적으세요.',
      [lab('유전형 데이터 복원 실험 열기','dna'),lab('옥수수 시험지 고르기 열기','maize')],{apply:'dna', example:'maize', check:'one'}],
    ['target','영하 실험과 DNA 경로 실험에서 “더 자주 나왔다”는 말은 같은 뜻인가요?',
      ['서리를 더 자주 뽑는 것과 경로를 더 자주 찾는 건 뭐가 달라요?', '위험한 주를 강조하면 실제 날씨도 바뀌어요?'],
      '영하 실험은 원래 날씨의 위험도에 대한 추정 오차가 기준이에요. 경로 실험은 목표 경로 하나를 검증하는 데 든 호출 수가 기준이에요. 강조한 상태의 적중률만 보면 서로 다른 두 목표를 놓치기 쉬워요.',
      [lab('일주일의 영하 확률 열기','frost'),lab('팬게놈의 갈림길 열기','path')],{example:'frost', compare:'path', check:'repeat'}],
    ['repeat','친구랑 같은 체험을 했는데 숫자가 다르면 뭘 비교해야 해요?',
      ['같은 실험을 두 번 해도 결과가 좀 달라요. 뭘 적어 두죠?', '어떻게 하면 친구랑 실험을 공정하게 비교해요?'],
      '두 사람이 조건과 비용을 똑같이 맞췄는지 보세요. 선글라스는 표적을 같은 밝기로 본 뒤 남은 반사광을 비교해요. 큐비트에서는 같은 읽기 방법으로 숨긴 부호를 얼마나 자주 맞혔는지 이론 확률과 관측 비율을 따로 보세요.',
      [lab('편광 선글라스 열기','polar'),lab('1~4큐비트 실험대 열기','qubit')],{example:'camera', apply:'one', compare:'frost'}],
    ['one','실험 결과를 한 문장으로 정리하려면 어떻게 해요?',
      ['뭘 기록하면 좋을까요?', '체험이 끝나면 어떤 질문을 스스로 해봐요?'],
      '“무엇을 똑같이 맞추고, 어느 조건을 바꿨더니, 어떤 수치가 얼마나 달라졌다”라고 써 보세요. LED라면 목표색 출력을 같게 두고 필터가 통과시키는 색의 비율을 바꿔요. DNA라면 회로가 자주 뽑은 후보와 숨긴 정답을 대조해 보세요.',
      [lab('LED 색과 밝기 열기','led'),lab('유전형 데이터 복원 실험 열기','dna')],{example:'led', check:'dna', change:'first'}]
  ];
  const rows = entries.map(([id, q, variants, a, sources, edges]) => ({
    id:'pick-' + id, topic, kind:'concept', q, variants, a, sources,
    next:Object.fromEntries(Object.entries(edges).map(([intent, target]) => [intent, 'pick-' + target]))
  }));
  (window.QPlayAtlasTopics ||= []).push({
    id:topic, name:'체험 고르기와 결과 기록', aliases:['체험 고르기','실험 추천','체험 추천','입문자용 체험','실험실 길잡이'],
    entry:rows[0].id, definition:rows[0].a, simple:rows[1].a, why:rows.at(-1).a, how:rows[0].a,
    example:rows[3].a, limits:rows.at(-2).a, sources:[all,daily],
    followups:[rows[1].q,rows[2].q,rows.at(-1).q]
  });
  // Route requests for a place to start separately from scientific questions
  // about those same devices. A shorter interest is sufficient after a recommendation.
  const byChoice = new Map(rows.map(row => [row.id.slice(5), row]));
  const interests = [
    ['polar', /선글라스|안경|편광판|눈부심/], ['led', /led|엘이디|표시등|발광다이오드/],
    ['solar', /태양전지|태양광|태양패널/], ['camera', /카메라|야경|야간사진|밤사진|휴대폰|스마트폰|핸드폰/],
    ['path', /팬게놈|판게놈|갈림길|그로버/], ['dna', /유전형|dna|디엔에이|염기/],
    ['maize', /옥수수|시험밭|시험지/], ['seed', /씨앗|종자|봉지/],
    ['bloom', /벚꽃|개화|꽃피/], ['frost', /영하|서리/], ['weather', /관측소|관측망/],
    ['qubit', /큐비트|동전/], ['research', /농업|농사|농촌|작물|육종|유전체/],
    ['daily', /일상|생활속|생활에서|주변물건|집안|집에서|실생활/]
  ];
  const pairRoutes = [
    ['led','solar','ledsolar'], ['polar','qubit','lensbasis'], ['polar','camera','twoCounts'],
    ['frost','path','target'], ['dna','maize','holdout']
  ];
  const navigationPhrases = [
    /(?:무엇|어디|어떤거|뭐|뭘|어느것)(?:부터|로시작)|(?:무슨|어떤|어느)(?:실험|체험)(?:부터|을하|이좋|이적합)/u,
    /추천(?:해|좀|할|부탁|받)|(?:체험|실험)추천$|골라(?:줘|주|볼)|고를까|고르려|안내해|찾아(?:줘|볼)/u,
    /열까요|열어|어디(?:에?있|에서?해|서해|로가|서시작|로들어|서찾)|들어(?:가면|갈까)/u,
    /(?:실험|체험|해볼만한것|해볼거리)(?:이|은|도|을)?(?:있나|있을까|있어|해보고싶|할수있|하고싶|하려면)/u,
    /(?:해보고싶|해볼수있|해볼만한)(?:실험|체험)/u
  ];
  function chooseLab(question, memory) {
    const text = String(question || '').normalize('NFKC').toLowerCase().replace(/[\s,.!?？·]/gu,'');
    if (!text) return null;
    const hasLab = /실험|체험|실습|실험실|시뮬레이터/.test(text);
    const selection = navigationPhrases.some(pattern => pattern.test(text));
    const shortInterest = /^(?:그럼|그러면|다음엔|이번엔|그중에|혹시)?(.{2,20}?)(?:쪽은|쪽으로|쪽이좋|쪽이궁금|쪽이요|쪽할래|거할래|로해볼래|로할래|부터할래|쪽체험|쪽으로해|도있나|도있을까|도있어|예도있|하고싶|이좋겠|이요|은요|는요)[가-힣]{0,6}$/u.test(text);
    const fresh = /^(?:양자(?:를|가|에)?)?(?:처음왔|뭐부터해|어디서시작|뭘해봐야|어디부터보)/u.test(text);
    const inGuide = memory?.topic === topic || String(memory?.rowId || '').startsWith('pick-');
    const matches = interests.filter(([, pattern]) => pattern.test(text)).map(([id]) => id);
    const asksConditions = /[0-9]|광자|통과|파장|에너지|밴드갭|각도|온도|회로|확률|측정값|전류|전압|노출|잡음|오차|정확도|원리|방출|반사|정답|왜|몇|어떻게/u.test(text);
    const explicit = (hasLab && selection) || fresh;
    const continues = shortInterest || /연결되는것도|관련된것도|다른.{1,8}예도/.test(text);
    if (!explicit && !(inGuide && matches.length && continues && !asksConditions)) return null;
    if (matches.length) {
      const pair = pairRoutes.find(([a,b]) => matches.includes(a) && matches.includes(b));
      return byChoice.get(pair ? pair[2] : matches[0]);
    }
    return explicit && (fresh || /시작|추천|골라|처음|입문|초보|뭐부터|무엇부터|뭘해|어떤체험|어떤실험/.test(text)) ? byChoice.get('first') : null;
  }
  window.QPlayLabChoices = {match:chooseLab};
  (window.QPlayDeepPacks ||= []).push(rows);
})();
