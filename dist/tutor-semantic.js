(() => {
  'use strict';

  // Qualitative retrieval only. Exact records, worked problems and measured
  // lab state are resolved by the preceding layers. Index original teacher
  // explanations as a secondary field, since a learner frequently describes
  // a phenomenon in different words than the title of the lesson.
  const normalize=s=>String(s||'').normalize('NFKC').toLowerCase();
  const pack=s=>normalize(s).replace(/[^가-힣a-z0-9]+/gu,'');
  const common=new Set(('두개 하나 서로 하나가 서로의 것인지 것이 일이 만큼 때문 까닭 때 대로 번째 바로 해당 기준 같다 어떻게든 같은 왜냐하면 양자 큐비트 실험 경우 만약 모양 그냥 그렇다면 그러면 여기 여기서 이제 약간 어느 어떤 무슨 이런 저런 실제 정말 원래 만약 혹시 뜻 의미 개념 이유 설명 알려 궁금 왜 그냥 그럼 상황 무엇 어떤 어떻게 위해 대한 대해 대한 여러 있는 하는 해서 다들 그게 그걸 같은건 여기서 따로 있어 다음 그래도 쓰는 수가 뭐가 달라 한번 한가지 실제로 정도 앞으로 정확히 맞나 아주 없이 이때 만약 많이 아주 이걸 관련 있다고 대해서 ').split(/\s+/u));
  const single=new Set('빛 벽 폭 틈 점 칩 색 열 핵 축 쌍 밤 밭 컵 별 뇌 길 힘 암'.split(' '));
  const tails=/(?:으로써|으로서|이라고|이라고는|에서는|한테서|으로는|에서도|들에게|이라면|이라서|부터는|까지는|이라는|라는|라고|이어서|에서|에게|으로|부터|까지|보다|만큼|이라|이란|처럼|하고|마다|끼리|말고|에다|한테|로는|로도|라면|으면|으면요|인데|인가요|예요|이에요|은|는|이|가|을|를|에|도|의|만|로|와|과|랑)$/u;
  const verbal=/(?:하더라도|해버리|해버린|한다면|한다는|했다가|됐는데|한다면|하나요|한가요|할까요|했는데|하려면|되나요|되겠죠|할래요|하자는|하다가|한다고|합니다|해줘요|된다는|해지면|돼버려|이에요|이에여|인거야|나나요|하는지|하니까|하잖아|하더라|해지는|해지나|하는데|했나요|했어요|하던데|하는|하고|하면|해도|해야|하니|하죠|하네|하기|한다|하다|해요|했다|됐어|인데|일까|일까요|인가요|인지|인가|이고|나요|어요|아요|지요|인가|니까|네요|구나|는데|다면|다고|니까|어요|아요|잖아|요|죠)$/u;
  function stem(x) {
    let y=x.replace(tails,'');
    if(y.length<2 && !single.has(y)) y=x;
    let z=y.replace(verbal,'');
    if(z.length<2 && !single.has(z)) z=y;
    y=z.replace(tails,'');
    return y.length>=2 || single.has(y) ? y : z;
  }
  // Recurring operations and relationships across multiple lessons. A match
  // on just one verb such as "increase" is never sufficient to select a card.
  const axes={
    read:/측정|관측|판독|검출|읽(?:고|는|기|으면|을)|재(?:면|고|는)|재보|잰값|measure|readout/u,
    infer:/추정|예측|예보|예상|맞추|맞히|점치|forecast|predict/u,
    erase:/지워|지우|삭제|사라|없어|없애|상쇄|소거|취소|없어진|cancel|eras/u,
    grow:/늘리|늘려|늘어|증가|키우|커지|크게|높이|높아|많아|두껍|더넓|rise|increas/u,
    shrink:/줄이|줄여|줄어|감소|낮추|낮아|작아|좁히|얇게|감쇠|decreas/u,
    repeat:/반복|여러번|여러차례|자꾸|몇번이고|연달아|잇달아|되풀이|repea/u,
    twice:/두번|연속|또측정|재측정|잰직후|다시읽|다시재|직후|twice/u,
    reverse:/되감|되돌|되짚|거꾸로|역연산|원래대로|원상태|되풀이전|rewind|undo|uncompute/u,
    identical:/똑같|동일|항상같|같은값|일치|한치도|exactly|identical/u,
    vary:/달라|다르|다른|변하|바뀌|변경|바꾸|갈리|달랐|차이|change|different/u,
    compare:/비교|차이|다르|다른점|뭐가달라|어떻게달라|vs|versus|compare/u,
    out:/나오|나와|얻|출력|결과값|관찰값|outcome/u,
    random:/무작위|랜덤|우연|임의로|제멋대로|마구|멋대로|random/u,
    prop:/확률|비율|가능성|퍼센트|몇프로|빈도|얼마나자주|chance|probabil/u,
    spread:/표준편차|흔들|들쑥|널뛰|오르락|요동|흩어|산포|퍼짐|분산/u,
    joint:/함께|같이|동시에|짝지|한쌍|나란히|한꺼번|동시|맞물리|joint|together/u,
    independent:/독립|별개|따로따로|서로영향없|서로상관없/u,
    energy:/에너지|준위|들뜬|바닥상태|energy/u,
    emit:/방출|빛이난|빛을내|빛이나|발광|내뿜|내놓|내보내|emit/u,
    absorb:/흡수|삼키|빨아들이|받아들|absorb/u,
    signal:/통신|연락|메시지|메세지|신호|정보전달|문자|카톡|signal|messag/u,
    faster:/가속|더빠|더빨|빨라|속도|처리시간|단축|금방풀|speed|faster/u,
    accurate:/정확|정밀|성능|정답률|적중률|잘맞|맞히|오차|accurac/u,
    data:/데이터|자료|표본|점수표|관측값|기록|sample|dataset/u,
    missing:/빈칸|공란|결측|비어|잃어버|안적힌|구멍난|빠진|누락|missing/u,
    copy:/복사|복제|복붙|카피|복본|그대로하나더|clon|copy/u,
    save:/남기|남겨|저장|보존|유지|남아|살려|남는|retain/u,
    drop:/제외|버리|버렸|빼고|빼면|빼서|떼어|잃|제거|사라진|유실/u,
    select:/선택|골라|고르|뽑|가려내|선발|선별|선정|pick|choose/u,
    light:/광자|빛|photon/u,
    particle:/입자|알갱이|알맹이|particle/u,
    wave:/파동|물결|물질파|물결처럼|물결무늬|wave/u,
    wall:/장벽|벽을|벽에|벽이|벽너머|담장|언덕|울타리|barrier/u,
    cross:/통과|뚫|넘어|넘는|넘나|건너|반대편|너머|빠져나|traverse/u,
    pair:/쌍|짝|둘|두개|두입자|한쪽|상대쪽|pair/u,
    size:/크기|직경|지름|반지름|사이즈|크면|작으면|작아지|커지|size/u,
    obs:/사람|의식|눈으로|지켜보|눈을|쳐다보|아무도안|보는순간/u,
    fringe:/줄무늬|무늬|밝고어두|밝은줄|밝은띠|어두운줄|어두운띠|fringe/u,
    phase:/위상|박자|어긋난|어긋나|엇갈|엇박|phase/u,
    coupled:/얽힘|얽힌|한쪽.{0,9}다른쪽|두입자.{0,6}멀리|entangl/u,
    heat:/온도|뜨거|차갑|가열|식히|냉각|열에너지|열복사|temperature/u,
    color:/색깔|색상|파란색|푸른색|붉은색|빨간색|어떤색|색이|색을|색의|color/u,
    material:/재료|물질|고체|반도체|금속|결정|물체|소재/u,
    noise:/잡음|노이즈|오류|교란|뒤틀|깨지|흐트러|시끄러|불안정|noise/u,
    code:/부호|코드|암호|인코딩|code/u,
    advantage:/이점|장점|좋아|좋은점|유리|효율|쓸모|득|이득|강점|나은|benefit|advantage/u,
    scale:/한꺼번에|한번에|모든|모두|전부|늘어나|규모|엄청많|확장/u,
    direction:/방향|어느쪽|축을|기준을|기저|거리|각도|기울|기준축/u,
    split:/분리|나뉘|갈라|가르|쪼개|나눠|쪼갤|분할/u,
    block:/막으|막아|가리|덮으|닫으|차단|가려|차폐/u,
    similarity:/유사|닮|가까운|비슷|이웃|거리|similar|neighbor/u
  };
  function features(text) {
    const s=normalize(text), k=pack(s), words=new Set(), grams=new Set(), predicates=new Set();
    for(const token of s.match(/[가-힣]+|[a-z]+[0-9]*|[0-9]+[a-z]+/gu)||[]) {
      const word=stem(token);
      if((word.length<2 && !single.has(word)) || common.has(word))continue;
      words.add(word);
      if(/[가-힣]/u.test(word)) for(let i=0;i<word.length-1;i++) grams.add(word.slice(i,i+2));
    }
    for(const [id,pattern] of Object.entries(axes))if(pattern.test(k))predicates.add(id);
    return {words,grams,predicates};
  }
  const kind=[
    ['compare',/차이|비교|어떻게다[르른]|같은건가|같은뜻|뭐가달|versus|(?:^|\s)vs(?:\s|$)/u],
    ['example',/대표적|실생활|사례|예시|예를|현실에서도|어디서볼|example/u],
    ['limits',/무조건|항상|반드시|어디까지|가능|실패|한계|못할|보장|그때도|언제나|정말로|always/u],
    ['how',/원리|방법|어떻게|하는법|무슨수로|어떤식|일어나|how/u],
    ['why',/이유|왜|때문|어째서|왜그런|영향|도대체왜|why/u],
    ['definition',/무엇|뭔|뭐|뜻|정의|이란|란말|처음듣|간단히|뭘말|what|meaning/u]
  ];
  const intent=q=>kind.find(([,p])=>p.test(q))?.[0];
  const guard=/실시간|내일.*(?:어디|날씨|주가)|가격|가장최근|최신|판매가|주식|정치|대통령|로또|맛집|치료|진단|내(?:계좌|날씨|측정|기록|실험결과)|방금(?:측정|고른)|(?:(?:어느|어떤)기업|세계.{0,5}[1-3]위)|투자|처방|레시피|영업시간|출시|비밀번호.{0,5}알려|아무말|새로나온|forecasttomorrow|stockprice/u;
  const measured=/\d[\d.,]*\s*(?:%|퍼센트|번|회|개|주|일|년|초|분|샷|도(?:면|일|에서|로|라면)|nm\b|ev\b|thz\b|밀리|나노|마이크로|킬로)|(?:몇|얼마)(?:번|개|회|퍼센트|프로|년도|년|초|볼트|배|nm)|\d[-−+*×÷=]\d|확률.{0,8}(?:몇|계산)|구체적인값|수치.{0,8}(?:계산|알려)/iu;
  const generalLabels=new Set(['양자','큐비트','측정','확률','상태','양자상태','회로','양자회로','양자컴퓨터','동전','전자','에너지','광자','비트','양자역학']);
  // These paired cues denote a physical setting plus an operation. They
  // transfer vocabulary between a description and the terms used in class.
  const equivalent=[
    [/알갱이|알맹이|낱입자/gu,'입자'],[/물결|이랑과고랑/gu,'파동'],[/빛깔|색깔|색상/gu,'색'],[/밝고어두운(?:띠|줄)|어두운줄|밝은띠/gu,'줄무늬'],
    [/아무도보지|아무도지켜보지|사람이눈으로/gu,'사람이보'],[/장애물|담장|벽너머|벽의반대편/gu,'장벽'],[/넘어가|건너가|뚫고|뚫을/gu,'통과'],
    [/우연히|랜덤|제멋대로/gu,'무작위'],[/시행을|실행을|실행한|시행한/gu,'반복'],[/영구히|언제나|무조건|절대로/gu,'항상'],
    [/정답을맞히|정답률|잘맞히|잘맞추|덜틀리/gu,'정확'],[/에러|틀린결과|잘못읽/gu,'오류'],[/똑같|같은것|동일/gu,'같'],
    [/기록이비|데이터가비|빠진값|빈자리|누락/gu,'결측'],[/관측자료|측정기록|자료|기록표/gu,'데이터'],
    [/원래대로|되돌리|거꾸로/gu,'되감'],[/복붙|카피|복제/gu,'복사'],[/대표적인예|사용사례|쓰이는곳/gu,'사례'],
    [/주파수|초당진동수/gu,'진동수'],[/더커|커지|늘리|커져|늘어|높이|높아|많아/gu,'증가'],[/줄여|낮추|줄어|줄이|낮아|작아/gu,'감소'],
    [/쪼개|둘로나눠|나뉘|분리/gu,'갈라'],[/진동각|재는축|읽는기준|측정하는방향/gu,'측정축'],[/광자|빛입자/gu,'빛'],
    [/준비한|만들어둔/gu,'준비'],[/달궈|달군|뜨거운|뜨겁/gu,'가열'],[/축소|작게깎은/gu,'작은'],[/가짓수|경우의수/gu,'조합수'],
    [/시료|샘플/gu,'표본'],[/튕겨나오|뛰쳐나|튀어나|밖으로나/gu,'방출'],[/쌍|한짝/gu,'짝'],
    [/절대0도|0켈빈/gu,'절대영도'],[/뽑아|추출|선택|골라/gu,'고르'],[/골짜기|가장낮은곳/gu,'최솟값'],[/신호를보내|문자|메세지|카톡/gu,'메시지']
  ];
  function canonical(text) {
    let v=pack(text);
    for(const [pattern,replacement] of equivalent)v=v.replace(pattern,replacement);
    return v;
  }
  const descriptions=[
    ['double_slit',/한알|하나씩|한개씩|한개만|한번에하나|단일입자|singleparticle/u,/밝고어두|줄무늬|무늬|스크린|어두운띠|어두운줄/u,/하나씩/],
    ['double_slit',/틈|슬릿|구멍|좁은길/u,/덮으|닫으|닫히|막으|막아|한쪽.*가리/u,/한쪽 구멍/],
    ['double_slit',/틈|슬릿|구멍|전자|광자/u,/검출기|탐지기|감지기|어느길|흔적/u,/어느 구멍/],
    ['interference',/물결|파동|파도|진폭|가능성의물결/u,/서로.{0,12}(?:없|사라|지워|취소|상쇄)|마루.*골|골.*마루|위아래.*겹/u,/한 출구가 어두/],
    ['entanglement',/한쪽|한입자|두입자|둘사이|떨어진쌍/u,/맞은편|상대쪽|나머지쪽|다른쪽|저쪽/u,/항상 같은/],
    ['ap_blackbody',/온도|가열|뜨거|달군|달궈|지글|펄펄/u,/빛깔|달군쇠|붉은빛|빨갛|색이|무슨색|어떤색|색깔/u,/흑체 온도가 올라가면 분포|꼭대기|고온|온도.*파장/],
    ['quantum_dot',/나노|반도체|알갱이|입자|결정/u,/작[게아은]|크기|쪼개|지름|직경|크면/u,/크기가 다르면|작아질수록 색/],
    ['measurement',/읽|재면|측정|잰|판독/u,/같은(?:기준|축|방향).{0,10}(?:다시|곧바로|바로|연달아)|(?:다시|곧바로|바로|연달아).{0,10}같은(?:기준|축|방향)/u,/두 번 읽/],
    ['tunnel',/장벽|벽(?:너머|의너머|반대편|을통과|을뚫|뒤에서)|언덕너머/u,/에너지.{0,10}(?:받|빌|줄|변|얻|더)|에너지.{0,12}(?:늘|줄|부족|모자)|에너지보존/u,/에너지를 빌|에너지를 잃/],
    ['tunnel',/장벽|벽(?:너머|반대편|을통과|을뚫)|벽의반대/u,/입자|전자|원자|검출|발견|파동함수/u,/진짜 구멍/],
    ['zero_point',/바닥상태|가장낮은에너지|절대영도|최저에너지/u,/움직|흔들|진동|떨|운동|출렁/u,/열운동|고전 궤도/],
    ['sampling_probability',/자주|더많이|가장많이|가장흔/u,/정답|맞는답|정확|실제답|실제값/u,/많이 뽑히면 더 정확/],
    ['al_leak',/학습|훈련|연습|외웠던/u,/같은(?:자료|데이터|표본)|시험에도|검증에도|평가에도|시험에다시/u,/누출|누수|섞|검증/],
    ['pauli',/두전자|전자(?:두|2)개|전자.{0,4}둘/u,/같은(?:칸|자리|상태|오비탈)|한오비탈|같은방/u,/몇 개까지/],
    ['shots',/샷|던졌|던져|측정.{0,8}번|시행/u,/반반.{0,12}(?:안나|아니|아닌|다르|되지않)|(?:왜|어째서).{0,9}(?:반반|반씩)/u,/이론 확률과 관측 비율/],
    ['shots',/공평|공정|반반|앞면과뒷면/u,/쏠|치우|흔들|또앞|연속앞|더자주|더많|몰려/u,/이론 확률과 관측 비율/],
    ['decoherence',/환경|주변|바깥|외부/u,/위상|간섭|결맞|중첩.{0,10}(?:무너|사라|깨|흐트|잃)/u,/환경|간섭/],
    ['duality',/전자|광자|빛|물질파/u,/알갱이.*물결|물결.*알갱이|입자.*파동|파동.*입자/u,/파동|입자/],
    ['uncertainty',/위치|어디에있|어디있는지/u,/운동량|속도.*정확|얼마나빠른지/u,/측정기의 오차|위치.*운동량/],
    ['atomic_clock',/초를|시계|시각|시간표준/u,/세슘|원자.*진동|원자.*주파수/u,/시계.*원자|초를/],
    ['photoelectric',/금속|금속판|광전/u,/전자.{0,6}(?:튀어|빠져|방출|나오)|전자.{0,4}뽑/u,/밝게|밝기|오래 비추/],
    ['polarization',/선글라스|물표면|유리표면|편광필터/u,/눈부|반사|눈이부|눈을부시/u,/선글라스/],
    ['spin',/전자|양성자|입자|자석/u,/자전|빙글|빙빙|팽이|회전하는공/u,/팽이/],
    ['cloning',/미지|상태를몰|어떤상태인지|모르는상태|정체모를/u,/똑같|복사|복제|복붙|두벌/u,/미지의 양자 상태/],
    ['observer',/관찰|관측|측정|실험|전자/u,/사람의눈|사람(?:이|의)?(?:눈으로|쳐다|보기|봐|보는)|눈으로(?:보|본|봐)|의식이|아무도안|사람이안봐|누군가봐야/u,/의식|사람|생각/],
    ['basis',/같은상태|똑같은상태|같이준비|준비는같/u,/읽는방향|다른축|읽는기준|다른기준|측정축/u,/기준|축/],
    ['rewind',/되감|역연산|되돌|거꾸로/u,/중간에.*(?:재면|읽|측정)|(?:재고|읽고|측정한뒤).{0,9}돌/u,/중간|측정한/],
    ['error_correction',/오류|에러|오차|고장|틀린자리/u,/상태를안읽|값을안읽|비밀을|원래값|자료를안읽|들여다보지|복제하지/u,/읽지 않고/],
    ['quantum_ml',/양자|큐비트/u,/예보|예측모델|머신러닝|인공지능|모형/u,/예측이 더 정확/],
    ['matter_wave',/전자|중성자|입자/u,/회절|물질파|파장.*속도|속도.*파장/u,/파장|회절/],
    ['logical_qubit',/여러개|물리큐비트|여러큐비트|여러자리/u,/하나의정보|한논리|한덩어리|하나처럼|오류를견디/u,/물리|여러/],
    ['qkd',/열쇠|비밀키|비밀열쇠|키분배/u,/엿듣|가로채|몰래읽|도청|누가읽/u,/도청|오류/],
    ['superconducting',/저항|전류|회로/u,/초전도|조셉슨|쿠퍼쌍/u,/저항|조셉슨/],
    ['haplotype',/염색체|유전자형|이웃변이|인접변이/u,/같이(?:전해|물려|유전)|함께(?:물려|나타|전달)|한묶음/u,/하플로타입/]
  ];
  let db;
  const collect=()=>[window.QPlayAtlasTopics,window.QPlayPracticeTopics,window.QPlayExtraTopics,window.QPlayPhysicsTopics,window.QPlayTechnologyTopics,window.QPlayQuantumTopics,window.QPlayDnaTopics].flatMap(t=>t||[]);
  function initialize() {
    if(db)return db;
    const topics=new Map(collect().map(t=>[t.id,t])), docs=[], known=new Set();
    const byTopic=new Map(), names=new Map(), df={words:new Map(),grams:new Map(),predicates:new Map()},postings=new Map();
    const lex=new Map(), cueForms=new Map();
    for(const item of window.QPlaySemanticTerms||[]) {
      lex.set(item.id,item);
      for(const group of [...(item.groups||[]),...(item.claims||[]).flatMap(c=>c.cues||[])]) {
        for(const cue of group)if(!cueForms.has(cue))cueForms.set(cue,[pack(cue),canonical(cue)]);
      }
    }
    for(const t of topics.values()) names.set(t.id,[...new Set([t.name,...(t.aliases||[]),...(lex.get(t.id)?.anchors||[])].map(pack).filter(s=>s.length>=2))]);
    const banks=Object.assign({},window.QPlayFaqIntro,window.QPlayFaqTech,window.QPlayFaqPhysics,window.QPlayFaqApplied,window.QPlayFaqPractice);
    function add(t,row,q,a,alternatives,mode,sources) {
      if(!t || !q || !a || known.has(t.id+a))return;
      known.add(t.id+a);
      const head=features([q,...alternatives].join(' ')),body=features(a),id=docs.length;
      for(const group of ['words','grams','predicates']) {
        const values=new Set([...head[group],...body[group]]);
        for(const s of values) {
          df[group].set(s,(df[group].get(s)||0)+1);
          const token=group+':'+s; if(!postings.has(token))postings.set(token,[]);
          postings.get(token).push(id);
        }
      }
      const doc={t,row,q,a,mode:mode||intent(pack(q)),head,body,sources:sources||t.sources};
      if(!byTopic.has(t.id))byTopic.set(t.id,[]);
      byTopic.get(t.id).push(doc);
      docs.push(doc);
    }
    for(const row of window.QPlayDeep?.rows()||[]) {
      if(row.kind==='worked')continue;
      add(topics.get(row.topic),row,row.q,row.a,row.variants||[],null,row.sources);
    }
    for(const t of topics.values()) {
      const bank=banks[t.id];
      for(const r of bank?.qas||[])add(t,null,r.q,r.a,[...(r.variants||[]),...(r.cues||[])],null,bank.sources);
      for(const r of t.questions||[]) add(t,null,r.patterns[0],r.answer,r.patterns.slice(1),'specific',t.sources);
    }
    const weights={};
    for(const group of Object.keys(df)) {
      weights[group]=new Map([...df[group]].map(([key,n])=>[key,Math.min(5.5,Math.max(.35,Math.log1p((docs.length-n+.5)/(n+.5))))]));
    }
    db={topics,docs,names,lex,postings,weights,byTopic,cueForms};
    return db;
  }
  function weighted(query,head,body,weights) {
    let total=0,match=0,hits=0,questionHits=0;
    for(const token of query) {
      const weight=weights.get(token)||3.9; total+=weight;
      if(head.has(token)) {match+=weight;hits++;questionHits++;}
      else if(body.has(token)){match+=.64*weight;hits++;}
    }
    return {score:total?match/total:0,hits,questionHits};
  }
  function response(doc) {
    const row=doc.row, t=doc.t, next=row?window.QPlayDeep.related(row).map(x=>x.row.q):t.followups;
    return {text:doc.a,link:t.link,sources:doc.sources,followups:next||[],memory:{topic:t.id,intent:row?'deep':'specific',...(row?{rowId:row.id}:{})}};
  }
  function lookup(value,previous) {
    const data=initialize(), q=pack(value), terms=canonical(q), input=features(value), mode=intent(q);
    const includes=x=>{
      const pair=data.cueForms.get(x);
      return Boolean(pair && (q.includes(pair[0]) || terms.includes(pair[1])));
    };
    for(const [key,subject,operation,question] of descriptions) {
      if(!subject.test(q) || !operation.test(q))continue;
      if(key==='quantum_dot' && !/색|빛|발광|파장/u.test(q))continue;
      if(key==='quantum_ml' && !/항상|반드시|성능|우수|고전|더낫|더좋|정확|틀리/u.test(q))continue;
      const topic=data.topics.get(key);if(!topic)continue;
      const candidates=data.byTopic.get(key)||[];
      const doc=candidates.find(d=>d.mode==='specific' && question.test(d.q)) || candidates.find(d=>question.test(d.q));
      if(doc)return {direct:response(doc)};
    }
    const names=new Map(), concepts=new Set(), rawHits=[];
    for(const [id,terms] of data.names) {
      for(const key of terms) {
        const at=q.indexOf(key);if(at<0)continue;
        if(/^[a-z0-9]+$/u.test(key) && !new RegExp('(?:^|[^a-z0-9])'+key+'(?:$|[^a-z0-9])','iu').test(value))continue;
        rawHits.push({id,key,at,end:at+key.length});
      }
      const extras=data.lex.get(id);
      if(!extras)continue;
      for(const group of extras.groups||[])if(group.length>=2 && group.every(includes)){concepts.add(id);break;}
    }
    rawHits.sort((a,b)=>b.key.length-a.key.length);
    const kept=[];
    for(const hit of rawHits) {
      if(kept.some(prior=>prior.at<=hit.at && prior.end>=hit.end && prior.key.length>hit.key.length))continue;
      kept.push(hit);
      const intrinsic=generalLabels.has(hit.key)?.40:hit.key.length<=2?.60:.94;
      names.set(hit.id,Math.max(names.get(hit.id)||0,intrinsic));
    }
    for(const id of concepts)names.set(id,Math.max(names.get(id)||0,.96));
    for(const [id,strength] of names) {
      if(strength<.6 && !(previous?.topic===id && concepts.has(id)))continue;
      for(const claim of data.lex.get(id)?.claims||[]) {
        if((claim.cues||[]).some(c=>c.length>=2 && c.every(includes))) {
          const row=window.QPlayDeep.byId(claim.id);
          if(row?.topic===id)return {direct:response({row,t:data.topics.get(id),a:row.a,sources:row.sources})};
        }
      }
    }
    const ids=new Set();
    for(const group of ['words','grams','predicates'])for(const v of input[group])for(const id of data.postings.get(group+':'+v)||[])ids.add(id);
    const linked=/^(?:그래서|그러면|그럼|그건|그건왜|그게|이때|거기서|그중|그렇다면|이번엔|그런데|근데)/u.test(q);
    const candidates=[];
    for(const id of ids){
      const d=data.docs[id], name=names.get(d.t.id)||0, continuity=linked && previous?.topic===d.t.id;
      const w=weighted(input.words,d.head.words,d.body.words,data.weights.words);
      const g=weighted(input.grams,d.head.grams,d.body.grams,data.weights.grams);
      const p=weighted(input.predicates,d.head.predicates,d.body.predicates,data.weights.predicates);
      const relation=mode && (d.mode===mode || (mode==='why' && d.mode==='how'))?.038:0;
      let score=.40*w.score+.29*g.score+.15*p.score+.16*name+relation+(continuity?.044:0)+(concepts.has(d.t.id)?.13:0);
      if(names.size && !name && !continuity) score-=.055;
      if(d.row?.kind==='card' && d.mode==='definition' && mode!=='definition')score-=.038;
      if(w.hits===0 && !name && !continuity)score-=.10;
      candidates.push({d,score,name,concept:concepts.has(d.t.id),continuity,w,g,p});
    }
    candidates.sort((a,b)=>b.score-a.score);
    return {candidates,input,names,data,mode};
  }
  function refine(raw,previous,room,baseline) {
    if(!raw || raw.length>350 || guard.test(pack(raw)) || measured.test(raw))return baseline;
    const priorMode=baseline?.memory?.intent;
    if(baseline && (baseline.keepContext || baseline.memory?.rowId || baseline.memory?.other || !['definition','why','simple','how','limits','chooseComparison'].includes(priorMode))) return baseline;
    const analysis=lookup(raw,previous);if(analysis.direct)return analysis.direct;
    const {candidates,input}=analysis,best=candidates[0];
    if(!best)return baseline;
    const {score,d,name,w,g,p}=best, secondTopic=candidates.find(c=>c.d.t.id!==d.t.id);
    const lead=score-(secondTopic?.score||0);
    const claims=input.predicates.size;
    const anchored=name>=.6 || best.continuity;
    const enoughEvidence=w.hits>=2 || (w.hits>=1 && p.hits>=2 && g.score>=.25);
    const supported=(p.hits>=2 || (w.questionHits>=2 && w.score>=.46) || best.concept || (w.hits>=3 && g.score>=.27));
    // A title match on its own can support a definition. A new claim needs
    // additional content or operation evidence, including in the answer field.
    const confident=(anchored && score>=.43 && supported && enoughEvidence && (lead>=.015 || name>=.92)) ||
      (score>=.48 && supported && w.hits>=2 && g.score>=.34 && lead>=.042);
    if(confident && (!baseline || priorMode==='chooseComparison' || d.t.id!==baseline.memory.topic || (claims>=2 && d.a!==baseline.text)))return response(d);
    if(baseline && priorMode!=='chooseComparison')return baseline;
    if((anchored && score>=.29 && (p.hits>0 || w.hits>=2)) || (name>=.4 && lead>=.04 && score>=.34 && w.hits>=2) || (score>=.43 && lead>=.07 && w.hits>=3 && p.hits>=2)) {
      const questions=[...new Set(candidates.filter(c=>c.score>=score-.13 && (c.d.row || c.d.q.endsWith('?'))).slice(0,12).map(c=>c.d.q))].slice(0,3);
      if(!questions.length)return baseline;
      const topic=d.t, preview=topic.simple||topic.definition;
      return {text:'관련된 주제는 ‘'+topic.name+'’입니다. '+preview+' 아래에서 궁금한 조건과 가까운 질문을 골라 주세요.',
        link:topic.link,sources:topic.sources,followups:questions,memory:previous||null,keepContext:true};
    }
    return baseline;
  }
  window.QPlaySemantic={refine};
})();
