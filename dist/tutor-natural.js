(() => {
  'use strict';

  // This layer recognises a small set of high-information relationships in ordinary
  // language. Exact authored questions, numerical solvers and the live experiment
  // keep precedence. Each route points back to a sourced teaching card.
  const rewritePairs = [
    [/큐빗|큐빝|큐빋|큐빛|큐비뜨|큐핏/gu,'큐비트'], [/슈뢰딩거|슈레딩거|슈뢰딩어/gu,'슈뢰딩거'],
    [/엔[텡탱]글먼트|인탱글먼트|엔탱글멘트/gu,'양자 얽힘'], [/수퍼포지션|슈퍼포지션|수퍼포지숀/gu,'중첩'],
    [/튜넬링|터넬링|턱널링|텀널링/gu,'터널링'], [/디코히런스|데코히런스|디코헤런스/gu,'결어긋남'],
    [/하드마드|하다마트/gu,'하다마드'], [/그로우버|그루버/gu,'그로버'], [/블록\s*(?:구면|스피어)|블로크\s*구/gu,'블로흐 구'],
    [/피델리티|피델러티|휘델리티/gu,'충실도'], [/큐에프티/gu,'QFT'], [/큐피이/gu,'QPE'],
    [/지에이치제트|지에이치지/gu,'GHZ'], [/브이큐이/gu,'VQE'], [/씨낫|시낫/gu,'CNOT'],
    [/힌젠베르크|하이젠버그|하이젠베르그/gu,'하이젠베르크'],
    [/머임|뭐임|뭐에욤|머에여|뭔가용|모에요|뭔가염|가뭐임/gu,'뭐예요'],
    [/(?:초딩|초등생|중딩)(?:도|이)?\s*(?:알게|이해하게|알아먹게)/gu,'쉽게'],
    [/quantum\s+entanglement/giu,'양자 얽힘'], [/wave[–-]?particle\s+duality/giu,'파동성과 입자성']
  ];
  function rewrite(text) {
    let value = String(text || '').normalize('NFKC');
    for (const [pattern,word] of rewritePairs) value=value.replace(pattern,word);
    return value;
  }
  const fold=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/[\s.,!?？’'":_–—-]+/gu,'');
  let cached;
  function catalogue() {
    if (!cached) {
      const ts=[window.QPlayPracticeTopics,window.QPlayExtraTopics,window.QPlayPhysicsTopics,window.QPlayTechnologyTopics,
        window.QPlayQuantumTopics,window.QPlayDnaTopics,window.QPlayAtlasTopics].flatMap(x=>x||[]);
      const ids=new Map(ts.map(t=>[t.id,t]));
      cached={ids,topics:ts};
    }
    return cached;
  }
  function response(t,text,intent='specific',additions=[]) {
    if (!t || !text) return null;
    return {text,link:t.link,sources:t.sources,followups:[...new Set([...additions,...(t.followups||[])])].slice(0,3),
      memory:{topic:t.id,intent}};
  }

  // A distinctive subject AND a second, independent claim must both be present.
  // Elliptical follow-ups may reuse the same subject from the immediately prior
  // turn. For example, "사람이 직접 눈으로 봐야 해요?" retains 'observer'.
  const routes=[
    ['at_qft',/qft|양자푸리에/u,/fft|고전(?:적)?푸리에/u,{row:'at-qft-learn-4'}],
    ['at_volume',/양자볼륨|퀀텀볼륨|quantumvolume/u,/속도|빨라|빨리|빠르|처리시간|얼마나빨/u,{text:'양자 볼륨은 무작위 회로를 어느 규모까지 정해진 성공 기준으로 실행하는지 나타내는 지표예요. 큰 값이 나와도 특정 알고리즘이 몇 초 만에 끝날지, 초당 얼마나 처리할지는 이 값만으로 알 수 없어요.'}],
    ['at_relax',/t1|티원|에너지완화시간/u,/(?:되면|만큼|지나면|지나서).{0,18}(?:죽|사라|없어|다풀|완전히|남)/u,{row:'at-relax-learn-3'}],
    ['at_depth',/회로(?:의)?깊이|회로층수/u,/게이트(?:의)?(?:갯수|개수|수)|조작수/u,{row:'at-depth-learn-0'}],
    ['at_layout',/하드웨어|칩에서|물리장치|장치에서/u,/(?:큐비트|상태).{0,12}(?:서로바꾸|자리(?:를)?교환|스왑|swap|자리(?:를)?바꾸)/u,{row:'at-layout-learn-1'}],
    ['at_fidelity',/충실도|fidelity/u,/1에가까|1에근접|거의1/u,{row:'at-fidelity-learn-0'}],
    ['at_surface',/표면부호|표면코드|surfacecode/u,/오류.{0,10}(?:보호|버티|견디|막아|막나|정정)/u,{row:'at-surface-learn-0'}],
    ['at_walk',/양자(?:랜덤|무작위)(?:워[크커]|걷기|보행)|quantumwalk/u,/실제동전|진짜동전/u,{row:'at-walk-learn-2'}],
    ['benchmark',/선택편향|선정편향|선발편향|편의표본|selectionbias/u,/무엇|뭔|뭐|정의|선택|어떻게|왜|예시|예를|골라|골라도|표본|왜곡/u,
      {text:'누가, 어떤 조건에서 자료에 포함되는지에 따라 결론이 한쪽으로 치우치는 게 선택 편향이에요. 수확량을 예측한 뒤 잘 맞은 밭만 골라 평균 오차를 내면 전체 밭에서의 성능을 실제보다 좋게 볼 수 있어요. 평가할 대상을 미리 정하고 빠진 자료가 무엇인지 확인해 보세요.',sources:[{label:'연구 방법 · 표본 선택과 선택 편향',href:'https://pmc.ncbi.nlm.nih.gov/articles/PMC9378569/'}]}],
    ['quantum_mechanics',/양자중력|quantumgravity|상대론|일반상대성/u,/중력|통합|양자역학|양자화|시공간|확립|완성|있어|무엇|뭐|무슨|뜻|이란/u,
      {when:/양자중력|quantumgravity|양자역학/u,text:'양자중력은 아인슈타인의 일반상대론이 설명하는 중력을 양자 이론과 함께 다루려는 연구 분야예요. 양자 효과와 강한 중력이 함께 중요한 상황, 예컨대 초기 우주의 극단적인 조건을 설명하는 것이 목표예요. 후보 이론은 여럿 있지만 완성된 하나의 이론이 실험으로 확립된 단계는 아니에요.',sources:[{label:'막스 플랑크 연구소 · 양자중력',href:'https://www.einstein-online.info/en/explandict/quantum-gravity/'}]}],
    ['quantum_mechanics',/평행우주|다세계|여러우주|manyworlds|paralleluniverses/u,/양자|계산|정답|분기|해석|실재|증거|실험|진짜|증명|컴퓨터/u,
      {text:'다세계 해석은 양자 상태의 시간 변화를 보편적으로 적용하고, 서로 다른 측정 결과를 서로 다른 가지에서 경험한다고 설명해요. 양자 컴퓨터에서 확인하는 것은 간섭을 거쳐 나온 측정 통계예요. 그 결과만으로 다른 우주에서 답을 받아 왔는지 판별할 수는 없어요.',sources:[{label:'스탠퍼드 철학 백과 · 양자역학의 다세계 해석',href:'https://plato.stanford.edu/entries/qm-manyworlds/'}]}],
    ['cnot',/cnot|제어not|제어낫|제어엑스|controllednot/u,/(?:제어|컨트롤|앞쪽|앞|첫|첫째|control).{0,8}0|0인제어/u,
      {text:'기본 기준에서 제어 큐비트가 0이면 CNOT은 표적 큐비트를 그대로 둬요. 예를 들어 앞자리를 제어로 쓰면 00은 00, 01은 01로 남습니다. 제어가 1일 때에만 뒷자리의 0과 1을 바꿔요.'}],
    ['cnot',/cnot|제어not|제어낫|제어엑스|controllednot/u,/(?:제어|컨트롤|앞쪽|앞|첫|첫째|control).{0,8}1|1인제어/u,
      {text:'기본 기준에서 제어 큐비트가 1이면 CNOT은 표적 큐비트에 X를 적용해요. 앞자리가 제어라면 10은 11로, 11은 10으로 바뀌고 제어의 1은 그대로예요.'}],
    ['tunnel',/터널링?현미경|주사터널|주사탐침|\bstm\b/u,/(?:탐침|팁|표면|시료|간격|거리).{0,14}(?:멀어|멀리|넓어|늘리|늘어|벌리|좁히|가까워|가까이|줄이)/u,{row:'ph-stm-gap'}],
    ['bell_test',/벨(?:의)?(?:테스트|실험|부등식)|belltest/u,/고전|미리|국소|숨은|local|hidden/u,{text:'벨 부등식은 두 입자의 측정값을 미리 정하는 국소 숨은 변수 모형에서 측정 기준을 독립적으로 고른다면, 두 쪽의 상관에 한계가 있다는 예측이에요. 실제 벨 실험에서는 이 한계를 넘는 상관이 관측됐습니다. 각자 보는 결과만으로 상대가 고른 측정 기준을 알아낼 수는 없어요.'}],
    ['decoherence',/결맞음|결어긋|데코히|디코히|decoher|coherence/u,/동전|혼합|그냥랜덤|단순확률|무작위로/u,
      {text:'환경과 상호작용하면 두 가능성의 상대 위상을 이용한 간섭을 그 계만의 측정에서 보기 어려워져요. 그래서 일부 결과 통계가 동전으로 섞어 만든 혼합 상태와 같아질 수 있습니다. 매 순간 실제 동전을 던졌다는 뜻은 아니에요.'}],
    ['haplotype',/하플로타입|해플로타입|일배체형|haplotype/u,/dna|벼|염기|유전자형|이웃/u,
      {when:/뭐|뜻|쉽게|로설명|무슨말|예를들|설명해줘|어떤뜻/u,text:'하플로타입은 같은 염색체 사본에서 여러 자리의 변이가 함께 나타나는 패턴이에요. 가령 벼에서 두 자리의 조합 A–C가 한 염색체에서 함께 자주 관찰됐다면, 한 자리가 가려졌을 때 주변 글자가 복원 후보를 좁히는 단서가 돼요. 그 패턴만으로 빈칸의 실제값이 확정되지는 않아요.'}],
    ['at_relax',/\bt[12]\b|t[12](?:이|가|란|은|는|시간)/u,/어떤시간|무슨시간|뭐|뜻|에너지|위상|이란|무엇|meaning/u,{facet:'definition'}],
    ['ap_blackbody',/흑체|검은물체|blackbody/u,/(?:흡수|먹|삼키|빨아들).{0,18}(?:빛을내|방출|내보|빛나|낼수|내뿜)|(?:빛을내|방출|빛나).{0,18}(?:흡수|먹|삼키|까맣)/u,
      {text:'흑체는 들어온 빛을 모두 흡수하는 이상적인 물체예요. 흡수와 별개로 절대온도가 0보다 높으면 자체의 열에너지로 빛을 방출합니다. 방출되는 파장별 세기는 온도에 달려 있어서 실온에서는 적외선이 주를 이뤄요.'}],
    ['ac_ancilla',/ancilla|보조큐비트|앤실라|안실라/u,/어디에|어디서|어떻게쓰|무슨일|어떤역할|뭐하는|어디다|용도|도우미|라는말맞|라는뜻맞/u,{facet:'definition'}],
    ['shots',/동전|coin/u,/공평|공정|반반|fair/u,
      {when:/이상한|이상하지|짝이안|왜딱|정확히반|편향|조작|반칙|고장/u,text:'공정한 동전의 50%는 매번 던질 때 앞면일 확률이에요. 몇 번을 묶어 세면 우연히 앞면이 더 많거나 적을 수 있어요. 같은 조건으로 독립 시행을 반복해 관측 비율과 흔들림을 살펴볼 수 있습니다.'}],
    ['quantum',/일상|평소|실생활|우리주변|everydaylife/u,/양자|quantum/u,
      {when:/어디|어떻게|어떤|쓰|사례|예|사용|효과|뭐가|뭐있/u,text:'LED에서는 전자와 정공이 재결합하면서 빛이 나고, 방출되는 빛의 에너지는 반도체의 에너지 구조와 관련돼요. 전자 현미경은 전자의 짧은 물질파 파장을 이용해 작은 구조를 살펴봅니다. 어떤 현상이 더 궁금한가요?',prompts:['LED에서 빛이 나는 원리는요?','전자도 파동인가요?','양자점의 색은 왜 달라지죠?']}],

    ['rewind',/양자회로|역회로|되감|역연산|양자컴퓨터|revers(?:ing|e)|quantumcircuit/u,
      /타임머신|시간여행|과거로|시간을거꾸로|시간이거꾸로|turnbacktime|timemachine|timetravel/u,
      {text:'회로를 되감는다는 건 앞에서 한 양자 연산의 역연산을 거꾸로 적용한다는 뜻이에요. 이상적인 회로에서 중간 측정이 없으면 준비한 상태로 돌아갈 수 있어요. 장치의 시계가 과거로 돌아가거나 이미 기록한 사건을 지우는 일과는 달라요.'}],
    ['measurement',/양자|관측|측정|실험|입자|전자|슬릿|photon|measurement/u,
      /(?:사람|누군가|인간|사람눈).{0,8}(?:직접)?(?:지켜봐|쳐다봐|바라봐|보고있|봐야|볼때|안봐|읽어야)|(?:사람|관측자|인간)의?(?:의식|생각|마음)|아무도.{0,4}(?:보지|안보|안봐)|humanconsciousness|consciousobserver|nobody(?:looks|watches)/u, {pattern:'사람이 봐'}],
    ['entanglement',/얽[힘힌혀]|벨쌍|entangl|다른쪽입자/u,
      /카톡|카카오톡|톡보내|톡을보내|문자|메시지|메세지|전보|신호|초광속|빛보다|먼(?:곳|데|거리).{0,8}(?:바로|대화|통신)|즉시.{0,5}(?:대화|연락|통신)|순식간.*통신|원격.*조종|원하는값.*보내|fasterthanlight|sendsignal|sendmessage|communicat/u,{text:'얽힌 두 입자를 멀리 나눠도 내 쪽 측정에서 원하는 결과를 고를 수 없어요. 상대가 혼자 보는 기록에도 내 메시지가 나타나지 않아요. 두 기록을 보통 통신으로 모아 비교한 뒤에야 상관이 드러납니다.'}],
    ['entanglement',/얽[힘힌혀]|벨쌍|entangl/u,
      /언제나.{0,8}(?:같|반대)|항상.{0,8}(?:같|반대)|무조건.{0,8}(?:같|반대)|always(?:equal|opposite|same)/u,{pattern:'항상 같은'}],
    ['teleport',/텔레포|순간이동|순간전송|teleport/u,
      /영화|사람|몸|택배|물체|화물|원자도움직|공간이동|스타트렉|물건|전자가날아|move(?:people|body|matter)|body|transportmatter/u,{pattern:'사람도'}],
    ['teleport',/텔레포|순간이동|teleport/u,/고전정보|고전통신|고전채널|광속|초광속|빛보다|카톡|톡보내|문자|메시지|메세지|즉시통신|instant|fasterthanlight|classical(?:communication|bits)/u,{pattern:'빛보다'}],
    ['teleport',/텔레포|순간이동|teleport/u,/두개|두곳|복사|복제|복사본|원본|카피|copy|original/u,{pattern:'원본이 남'}],
    ['computer',/양자컴|양자계산|큐비트|중첩|quantumcomput/u,/후보|가능성|경우의수|답|정답|해답|결과/u,{when:/전부.{0,12}(?:읽|보|꺼낼|출력|얻)|(?:답|정답|해답|결과|경우의수).{0,5}(?:모두|전부|한꺼번에|동시에).{0,12}(?:보|읽|꺼내|풀)|모든.{0,9}(?:답|후보).{0,12}(?:읽|얻|한꺼번에|동시에)/u,pattern:'모든 답'}],
    ['advantage',/양자컴|양자계산|양자방식|양자우월|양자우위|양자이점|quantumcomputer|quantumalgorithm/u,/무조건|언제나|뭐든|모든문제|전부|다더|만능|어떤문제든|무엇이든|항상|always|everything|allproblems/u,{when:/빨|빠|좋|우수|이겨|이기|낫|강|해결|정확|fast|better|solve|good/u,text:'모든 문제에서 더 빠르다는 보장은 없어요. 양자 우위는 지정한 과제와 정확도에서 고전 방식에 비해 어떤 계산 비용을 줄였는지 비교하는 말이에요. 입력을 준비하는 시간과 필요한 측정 횟수, 같은 조건의 고전 알고리즘까지 확인해야 해요.'}],
    ['computer',/양자컴|양자계산기|quantumcomput/u,/노트북|스마트폰|게임용|게이밍|집에한대|데스크톱|일반컴퓨터|슈퍼컴퓨터|replacemylaptop/u,
      {when:/대체|갈아치|쓸모없|사라|대신|모든|게임도|버려|필요없|replac/u,text:'양자 컴퓨터의 이점은 문제와 알고리즘에 따라 달라져요. 문서 작성이나 영상 표시처럼 일상 계산은 고전 컴퓨터가 맡고, 양자 회로가 맞는 부분이 있을 때 고전 컴퓨터가 입력 준비와 결과 해석을 함께 맡을 수 있어요.'}],
    ['qubit',/큐비트|qubits?/u,/(?:두값|둘다|두수|0과1|0이랑1|영과일).{0,11}(?:꺼내|읽|출력|볼수|둘다)|(?:측정|읽으).{0,7}둘다|readboth/u,{pattern:'둘 다 읽'}],
    ['superposition',/중첩|superposition/u,/반반|반씩|오대오|오십대오십|항상50|5050|fiftyfifty/u,{pattern:'항상 반반'}],
    ['cloning',/양자|상태|큐비트|qubit|quantum/u,/복붙|복사붙여넣|copyandpaste|복사기를|복사본.*원본|똑같.{0,8}복사|미지.{0,8}복제|perfectcopy/u,{pattern:'미지의 양자 상태를 복사'}],
    ['noise',/오류|오차|편향|잘못읽|잡음|노이즈|판독/u,/많이.{0,8}(?:재|측정|반복)|반복횟수|횟수.{0,6}(?:늘|키워)|샷수|샷을늘/u,{when:/없어|사라|해결|정확|제거|없앨|상쇄|줄/u,pattern:'측정 횟수만 늘리면 판독 오류'}],
    ['shots',/측정|실험|동전|큐비트|확률|랜덤|coin/u,/나올차례|나올때가|나와야.{0,3}균형|안나왔으니|계속.{0,4}앞면.{0,8}뒷면|이제.{0,5}차례|duefor/u,{pattern:'도박사의 오류'}],
    ['uncertainty',/불확정|불확실성원리|하이젠|위치.{0,5}운동량|uncertaintyprinciple|heisenberg/u,
      /기계|센서|기기|장비|장치|측정기|눈금|정밀|계측|더좋은|betterinstrument|bettermicroscope/u,{pattern:'측정기의 오차'}],
    ['spin',/스핀|spin/u,/자전|빙글|빙빙|팽이|회전하는공|회전하는작은|reallyspins|spinningball/u,{pattern:'팽이'}],
    ['orbital',/전자|오비탈|orbital/u,/태양계|행성처럼|행성궤도|정해진길|원자핵주위.{0,10}(?:빙글|원형|정해진궤도)|tinyplanet/u,{pattern:'행성'}],
    ['photon',/빛|광자|light|photon/u,/밝게|밝으면|밝을수록|밝아지|brighter|intensity/u,{when:/광자하나|한개|에너지|색깔|개수|색이|더많|더센|energy/u,pattern:'더 밝'}],
    ['photoelectric',/광전효과|광전자|금속판|photoelectric/u,/밝|세기|강하게|광량|빛을쎄게|오래비추|intensity|brighter/u,{pattern:'밝게'}],
    ['double_slit',/슬릿|두틈|두구멍|sli[t]s?/u,/하나씩|한알씩|한개씩|하나만|한번에한|혼자서|single(?:electron|photon)|oneatatime/u,{pattern:'하나씩'}],
    ['double_slit',/슬릿|구멍|두틈|doubleslit/u,/지났는지|지나갔는지|어느길|어느쪽|어느틈|경로정보|경로를|whichpath|whichslit|watchthepath/u,{pattern:'어느 구멍'}],
    ['double_slit',/슬릿|두구멍|두틈|doubleslit/u,/한쪽.*(?:닫|막)|하나.*막|oneslitclosed/u,{pattern:'한쪽 구멍'}],
    ['tunnel',/터널링|터널효과|tunnell?ing/u,/빌리|빌려|빌린|공짜에너지|잠시.{0,5}에너지|borrowenergy|borrowedenergy/u,{pattern:'에너지를 빌'}],
    ['tunnel',/터널링|터널효과|tunnell?ing/u,/내몸|사람도|사람이|벽뚫|벽통과|벽을.?뚫|사람.*벽|walkthrough/u,{pattern:'내 몸'}],
    ['quantum_eraser',/양자지우개|지연선택|quantumeraser/u,/과거|시간여행|먼저찍|기록.{0,6}바꿔|기록.{0,6}바꾸|retrocaus|past/u,{pattern:'과거를 바'}],
    ['zeno',/제논|제노|zeno/u,/시간|영원히|시계|time/u,{pattern:'시간이 멈'}],
    ['cloning',/복제불가|복제금지|복사불가|nocloning/u,/측정|디지털|복사|미지|양자상태|측정값|unknownstate/u,{pattern:'미지의 양자 상태를 복사'}],
    ['weak_measurement',/약한측정|약측정|weakmeasurement/u,/교란|안건드|건드리|방해|영향이|손실없이|nondisturb/u,{pattern:'방해가 없'}],
    ['tomography',/토모그래피|상태재구성|tomography/u,/단하나|같은큐비트|한개|한번|하나만|onecopy|singlecopy/u,{pattern:'하나를 여러'}],
    ['bloch',/블로흐|bloch/u,/화살표|실제방향|진짜위치|진짜공간|actualarrow/u,{pattern:'화살표가 정말'}],
    ['polarization',/편광|선글라스|polariz|polaris/u,/선글라스|눈부심|반사광|물표면|유리반사|sunglasses/u,{pattern:'선글라스'}],
    ['pauli',/배타원리|파울리|pauliexclusion/u,/서로.?밀|반발|전자끼리힘|repulsion/u,{pattern:'밀어내'}],
    ['zero_point',/영점|제로포인트|zeropoint/u,/무한|공짜|공짜전기|발전기|무한동력|퍼페추얼|freeenergy/u,{pattern:'무한 동력'}],
    ['magnetic_resonance',/mri|핵자기공명|자기공명영상/u,/엑스레이|xray|x선|방사선|방사능/u,{pattern:'x선'}],
    ['quantum_dot',/퀀텀닷|퀀텀도트|양자점|quantumdot/u,/티브이|티비|tv|텔레비전|모니터|디스플레이|화면|television/u,{pattern:'tv 안에'}],
    ['cryogenics',/초전도|양자컴|큐비트|quantumchip|양자칩/u,/냉장고|냉동|극저온|차갑|차가운|얼려|얼리|얼려야|냉각|얼음|fridge|refrigerat|socold/u,{pattern:'아주 차갑게'}],
    ['quantum_random',/난수|무작위수|randomnumber|qrng/u,/일반|가짜|의사|고전|게임|pseudo|난수함수/u,{pattern:'컴퓨터 난수'}],
    ['imputation',/유전형(?:데이터)?복원|대치|imputation|quimputer|퀴임퓨터/u,/편집|서열이.{0,5}바뀌|유전자.{0,8}고치|생물.{0,8}바뀌|editing/u,{pattern:'DNA를 바꾸는'}],
    ['benchmark',/양자우위|양자이점|양자가.{0,6}이겼|기존방법|고전모델|비교모델|정확도/u,/단한번|한번이겼|하나의예|한표본|한표에서|예제하나|항상우수|oneinstance/u,{pattern:'양자가 이겼'}],
    ['simulator',/사이트|웹페이지|qplay|이실험실|내노트북/u,/양자칩|실제양자|진짜양자|실물장치|양자컴퓨터에연결|quantumhardware/u,{pattern:'이 사이트'}],
    ['quantum_ml',/양자.{0,7}(?:학습|머신러닝|모델|ai|커널)|quantumml/u,/정확|무조건좋|무조건더|항상더|반드시더|매번이기|alwaysbetter/u,{pattern:'예측이 더 정확'}],
    ['error_correction',/오류정정|오류수정|오류보정|양자오류|qec/u,/복제|모르는상태|읽어버|안읽|읽지않|정보를보|직접읽|readout|copy/u,{pattern:'읽지 않고'}],
    ['shor',/쇼어|쇼르|shor/u,/모든암호|모든비밀번호|모든패스워드|전부풀|모두풀|암호라면다|everypassword/u,{pattern:'모든 비밀번호'}],
    ['pqc',/양자내성|양자이후암호|postquantum|pqc/u,/양자컴퓨터가필요|양자컴퓨터를사|양자장비|일반컴퓨터|내노트북|onlyquantum/u,{pattern:'컴퓨터가 있어야'}]
  ];

  const terms = [
    [/유령같은원격작용|서로멀리떨어진(?:두|입자|전자).{0,11}(?:함께|연결|한쌍)|spookyaction/u,'entanglement'],
    [/빛도입자고파동|빛은파동이야입자야|빛이파동인지입자인지|파동이면서.{0,6}입자|waveorparticle/u,'duality'],
    [/두(?:개의)?구멍.{0,13}(?:줄무늬|간섭무늬)|틈두개.{0,8}(?:줄무늬|무늬)|twoslits/u,'double_slit'],
    [/전자.{0,6}(?:구름처럼|구름모양|있을확률.{0,5}그림)|electroncloud/u,'orbital'],
    [/중첩.{0,12}(?:주변|환경).{0,10}(?:잃|사라|흐트)|환경.{0,12}(?:중첩|간섭).{0,10}(?:사라|잃|흐트)/u,'decoherence'],
    [/계단.{0,8}(?:에너지|준위)|에너지.{0,12}(?:계단식|띄엄띄엄)/u,'quantization'],
    [/(?:원자가|기체가|원소마다).{0,10}(?:특정색만|선무늬|고유한빛|색의지문)/u,'spectrum'],
    [/반반.{0,9}서로.{0,4}지워|가능성.{0,6}서로.{0,8}(?:지우|상쇄|보강)/u,'interference'],
    [/컴퓨터가.{0,10}양자회로.{0,12}(?:흉내|따라하|재현)/u,'simulator'],
    [/양자.{0,7}(?:첫걸음|시작하려|무슨공부부터|뭐부터배워)|양자(?:초보|왕초보|입문자인데)(?:어디서|뭐부터|시작)/u,'qubit'],
    [/(?:꿀벌|씨앗|작물|농업|육종).{0,10}(?:양자기술|양자컴퓨팅|양자컴퓨터).{0,10}(?:쓸|써|도움|활용)|양자.{0,4}컴퓨터.{0,8}(?:농업|농사|육종|작물).{0,8}(?:도움|써|쓸|쓰|활용)/u,'quantum_agriculture'],
    [/결측.{0,8}(?:메우|채우)|dna.{0,8}빈(?:칸|자리).{0,8}(?:메우|채우)|유전자형.{0,9}(?:복원|채우기)/u,'imputation'],
    [/같은염색체.{0,10}(?:같이|함께).{0,5}물려/u,'haplotype'],
    [/프리즘.{0,5}빛.{0,6}알갱이|빛.{0,4}에너지한묶음/u,'photon']
  ];

  // Full names are useful answers to acronym questions on their own; the
  // underlying concept's sources, mechanism and next questions remain available.
  const acronyms={
    qpu:['qpu','Quantum Processing Unit','양자 프로세서'],
    qae:['at_qae','Quantum Amplitude Estimation','양자 진폭 추정'],
    qnn:['quantum_ml','Quantum Neural Network','양자 신경망'],
    ftqc:['fault_tolerance','Fault-Tolerant Quantum Computing','결함 허용 양자 계산'],
    zne:['error_mitigation','Zero-Noise Extrapolation','영잡음 외삽'],
    stm:['tunnel','Scanning Tunneling Microscope','주사 터널링 현미경'],
    led:['led','Light-Emitting Diode','발광 다이오드'],
    qft:['at_qft','Quantum Fourier Transform','양자 푸리에 변환'],
    qpe:['at_qpe','Quantum Phase Estimation','양자 위상 추정'],
    qec:['error_correction','Quantum Error Correction','양자 오류 정정'],
    vqe:['vqe','Variational Quantum Eigensolver','변분 양자 고윳값 풀이'],
    qaoa:['qaoa','Quantum Approximate Optimization Algorithm','양자 근사 최적화 알고리즘'],
    qkd:['qkd','Quantum Key Distribution','양자 키 분배'],
    pqc:['pqc','Post-Quantum Cryptography','양자내성암호'],
    qrng:['quantum_random','Quantum Random Number Generator','양자 난수 생성기'],
    qml:['quantum_ml','Quantum Machine Learning','양자 머신러닝'],
    qdot:['quantum_dot','quantum dot','양자점'],
    ghz:['ac_ghz','Greenberger–Horne–Zeilinger','그린버거·혼·차일링거'],
    mri:['magnetic_resonance','Magnetic Resonance Imaging','자기공명영상'],
    nmr:['magnetic_resonance','Nuclear Magnetic Resonance','핵자기공명'],
    snp:['snp','Single Nucleotide Polymorphism','단일염기다형성'],
    ld:['ld','Linkage Disequilibrium','연관불평형'],
    mae:['al_mae','Mean Absolute Error','평균 절대 오차'],
    cnot:['cnot','Controlled NOT','제어 NOT 게이트']
  };

  function hasAlias(topic,alias) {
    return [topic.name,...(topic.aliases||[])].some(x=>fold(x)===fold(alias));
  }
  function resolveAcronym(short, item) {
    return catalogue().ids.get(item[0]) || catalogue().topics.find(t=>hasAlias(t,short)||hasAlias(t,item[2]));
  }
  function wantsFullName(raw) {
    return /약자|약어|준말|줄임말|줄인말|풀네임|풀어서(?:쓰|말)|원래(?:이름|영어)|stands?for|shortfor|fullname|fullform/u.test(fold(raw));
  }

  function fullName(raw, variants) {
    if (!wantsFullName(raw)) return null;
    const wording = rewrite(raw);
    const mention = variants?.mentions?.length === 1 ? variants.mentions[0] : null;
    let candidates = Object.entries(acronyms).filter(([short]) => wholeWord(short, wording));
    if (!candidates.length && mention) {
      candidates = Object.entries(acronyms).filter(([short, item]) =>
        item[0] === mention.id && (fold(item[2]) === fold(mention.canonical) || wholeWord(short, mention.canonical)));
    }
    if (candidates.length !== 1) return null;
    const [short, item] = candidates[0];
    const topic = resolveAcronym(short, item);
    if (!topic) return null;
    const specific = window.QPlayTermVariants?.records.find(r => r.id === item[0] && r.canonical === item[2]);
    return response(topic, short.toUpperCase()+'의 전체 이름은 '+item[1]+'입니다. '+(specific?.definition || topic.simple || topic.definition), 'definition');
  }

  const genericWords='what whats whatis whatare explain define tellmeabout helpmeunderstand 쉽게 그럼 혹시 근데 그러면 그 도대체 대체 일단 진짜 쉽게말해 먼저 가르쳐 궁금한데 이제 이번엔 그게 저기 입문자 초보 뜻 정의 정확히 한줄로 한문장으로 쉽게요 한마디로 용어 라는말 란말 이라는말 이라는건 이란게 처음들어 처음들었 이란 이라는 이게 뭐 무엇 무슨 의미 뭔 설명 정리 알려 말해 소개 줘 줄래 주세요 줄수있 줄수있을 주실래 주실수있 궁금 헷갈 헷갈리 알고싶 대해 대해서 관해 자체를 말하 인가 는지 인지 이죠 에요 예요 인가요 이야 이랑 은 는 이 가 에 좀 을 를 도 한 더 지 임 여 염 거 건 아 야 냐 까 까여 용 겠 는데 해 합니다 습니다 나요 요 지요 please briefly actually basically really inplainwords insimpleterms forbeginners mean means meaning the an a does is for again 이라는게 라는게'.split(' ');
  function generic(text, extra = []) {
    if(text.length>76)return false;
    // Word-break with an explicit table keeps repeated Korean endings bounded.
    const vocabulary = extra.length ? [...genericWords,...extra] : genericWords;
    const ends=new Uint8Array(text.length+1); ends[0]=1;
    for(let i=0;i<text.length;i++) if(ends[i]) {
      for(const word of vocabulary) if(text.startsWith(word,i))ends[i+word.length]=1;
    }
    return Boolean(ends[text.length]);
  }
  function clarify(text, prompts, previous) {
    return {text,followups:prompts,memory:previous || null,keepContext:true};
  }
  const wholeWord = (word,raw) => new RegExp('(?:^|[^a-z0-9])'+word+'(?=[^a-z0-9]|$)','iu').test(raw);
  const references = /가격|판매가|주식|주가|출시일|오늘뉴스|오늘가격|실시간|가장최근|최신뉴스|올해.{0,8}(?:가장|몇위)|지금.{0,6}(?:최고|1위|세계기록)|(?:내년|올해|내일).{0,30}(?:1위|순위|최고)|stockprice|currentprice|latestnews/u;
  const nonscience=/주차요금|축구경기|점심메뉴|오늘저녁메뉴|맛집추천|주식종목|연애운|사주팔자|로또번호/u;
  function answer(raw, previous) {
    const wording=rewrite(raw).toLowerCase(), query=fold(wording);
    const {ids,topics}=catalogue();
    if (/(?:내|우리|지금|현재|오늘|방금|실시간|이번).{0,22}(?:작업큐|대기열|작업|잡|서버|백엔드|클라우드|양자칩|양자장비)/u.test(query)
        && /대기시간|몇분|몇시간|몇명|몇번째|언제(?:끝|되|돌|시작)|돌아가고|가동중|접속자|고장났/u.test(query)) {
      return clarify('실제 장비의 대기열과 실행 상태는 시간에 따라 바뀌어요. 이 체험은 브라우저에서 실행되며 장비의 작업 기록을 받아오지 않아요. 장비 이름과 화면에 표시된 상태나 시간을 적어 주시면 그 표시가 무엇을 뜻하는지 설명할 수 있어요.', ['시뮬레이터와 실제 양자 장치는 어떻게 다른가요?','샷은 무엇인가요?'],previous);
    }
    if (/우리(?:동네|학교|가게|편의점)|근처(?:가게|편의점|매장)/u.test(query)
        && /재고|팔아|파나요|얼마|어디서살/u.test(query)) {
      return clarify('이 대화에서 매장의 재고나 가격을 확인할 수는 없어요. 제품 설명에서 궁금했던 양자 관련 표현을 적어 주시면 어떤 원리를 가리키는지 함께 살펴볼 수 있어요.', ['제품 포장에 양자라고만 쓰여 있으면 무엇을 물어봐야 해요?'],previous);
    }
    if (nonscience.test(query)) return clarify('양자 실험과 개념에 관한 질문을 도울 수 있어요. 궁금한 양자 현상이나 실험 이름을 알려 주세요.', ['양자 중첩이 뭐예요?','양자 난수는 어떻게 만들어요?'],previous);
    if (references.test(query) && /양자|quantum|큐비트|qpu|아이온큐|양자칩/u.test(query)) {
      return clarify('어떤 장치나 성능 지표가 궁금하세요? 제품 가격과 최신 순위를 확인하려면 해당 시점의 자료가 필요해요. 미래 순위를 정확히 예측할 수도 없어요.',
        ['양자 성능 검증이 뭐예요?','논리 큐비트와 물리 큐비트는 어떻게 달라요?'],previous);
    }
    if (wantsFullName(raw)) {
      const expanded = fullName(raw, window.QPlayTermMatcher?.resolve(raw));
      if (expanded) return expanded;
    }
    const core=window.QPlayCoreIntents?.match?.(raw);
    const coreRow=core && window.QPlayDeep?.byId(typeof core==='string'?core:core.id);
    if (coreRow) {
      const topic=ids.get(coreRow.topic);
      if(topic) return {...response(topic,coreRow.a,'deep'),sources:coreRow.sources,
        memory:{topic:topic.id,intent:'deep',rowId:coreRow.id},followups:window.QPlayDeep.related(coreRow).map(item=>item.row.q)};
    }
    for (const [id,subject,claim,info] of routes) {
      const t=ids.get(id);
      if (!t || (!subject.test(query) && !(previous?.topic===id && /^(?:그럼|그러면|그거|그건|근데|그러니까|그걸로)/u.test(query))) || !claim.test(query) || (info.when && !info.when.test(query))) continue;
      const r=info.row && window.QPlayDeep?.byId(info.row);
      if(r) return {...response(t,r.a,'deep'),sources:r.sources,memory:{topic:t.id,intent:'deep',rowId:r.id},
        followups:window.QPlayDeep.related(r).map(item=>item.row.q)};
      const text=info.text || (info.facet && t[info.facet]) || t.questions?.find(item=>item.patterns.includes(info.pattern))?.answer;
      if (text) {
        const reply=response(t,text,info.facet||'specific',info.prompts||[]);
        if(info.sources)reply.sources=info.sources;
        return reply;
      }
    }
    const candidates=Object.entries(acronyms).filter(([short])=>wholeWord(short,wording));
    if(candidates.length===1){
      const [short, item]=candidates[0], t=resolveAcronym(short,item);
      if(t && generic(query.replace(short,''))) return response(t,t.definition,'definition');
    }
    const clue=terms.find(([cue])=>cue.test(query));
    if(clue && !/\d|현금|얼마|구입|레시피|누구|언제출시/u.test(query)) {
      const t=ids.get(clue[1]);
      if(t) return response(t,t.definition,'definition');
    }
    // Match an explicit, single glossary term even if the learner omits a
    // standard sentence ending ('GHZ가 뭔 뜻임', '편광판... 그게 뭐임').
    // Requiring a closed list of leftover words stops a broad topic name from
    // answering a specific unrecognised claim attached to that name.
    for(const t of topics){
      for(const alias of [t.name,...(t.aliases||[])]) {
        const term=fold(alias);
        if(term.length<2 || !query.includes(term) || !generic(query.replace(term,''))) continue;
        if(/^[a-z0-9]+$/u.test(term) && !wholeWord(term,wording)) continue;
        return response(t,/쉽게|한줄|한문장|초보|쉬운|simple|plain/u.test(query)?t.simple || t.definition:t.definition,'definition');
      }
    }
    return null;
  }
  function guard(raw,previous) {
    const q=fold(rewrite(raw)), t=catalogue().ids.get('correlation');
    if(!t) return null;
    const jointPattern=/11|둘다1|모두1|전부1|함께1|동시에1|allones/u;
    const priorRow=previous?.rowId && window.QPlayDeep?.byId(previous.rowId);
    const priorJoint=priorRow && /^qb-ind/.test(priorRow.id) && jointPattern.test(fold(priorRow.q));
    const elliptical=priorJoint && /^(?:그럼|그러면|그렇다면|근데|반대로|이번엔|만약|독립)/u.test(q);
    const conditionMissing=/독립.{0,15}(?:모르|몰라|아닌|아니|않|없|안했|아닐|빼고|제외|불명|언급안|가정안|확인안)|독립여부(?:가|는)?불명|(?:상관|연관)(?:관계|성|정보|구조).{0,5}(?:모르|몰라|없|미지|주어지지않)|notindependent|without(?:assuming)?independen|unknowncorrelation/u.test(q);
    const both=jointPattern.test(q) || elliptical;
    if(!both || (!elliptical && !/큐비트|자리|비트|각각|확률|qubit/u.test(q))) return null;
    const parsePercent=text=>[...String(text).replaceAll('％','%').matchAll(/(\d+(?:\.\d+)?)\s*%/gu)].map(m=>Number(m[1])/100);
    const explicit=parsePercent(raw), percent=explicit.length?explicit:elliptical?parsePercent(priorRow.q):[];
    const numberContext=q+(elliptical?fold(priorRow.q):'');
    const two=/(?:두|2)(?:개|자리|큐비트)|큐비트(?:두|2)개|둘(?:다|의)/u.test(numberContext) && !/(?:[3-9]|세|네|다섯)(?:개|자리|큐비트)/u.test(q);
    const probabilities=percent.every(p=>p>=0&&p<=1), individually=/각각|각자리|첫(?:자리|째|번째).{0,20}두(?:자리|째|번째)/u.test(q);
    const allOneMarginals=/1(?:이|이나올|이될|일|인|확률|측정)|(?:두|각)자리의1/u.test(q) && !/0(?:이|이나올|이될|일|인|확률)|조건부|때(?:만|의확률)|첫째가1이면/u.test(q);
    const different=two && explicit.length===2 && explicit[0]!==explicit[1] && probabilities && individually && allOneMarginals;
    if(!conditionMissing && !different) return null;
    if(different && !conditionMissing && /독립|independen/u.test(q)) {
      const pct=n=>Number((n*100).toFixed(7))+'%';
      return response(t,'두 자리가 독립이고 각 자리에서 1일 확률이 '+pct(explicit[0])+', '+pct(explicit[1])+'라면, 11의 확률은 두 확률의 곱인 '+pct(explicit[0]*explicit[1])+'예요. 독립성이 주어졌기 때문에 첫째를 읽은 결과로 둘째의 확률을 바꿀 필요가 없어요.','specific');
    }
    let limit='';
    if((percent.length===1 || percent.length===2) && probabilities && two && !/0(?:이나올|이될|일|인|확률)/u.test(q)) {
      const a=percent[0], b=percent[1]??a, pct=x=>Number((100*x).toFixed(5))+'%';
      limit=' 두 자리의 1 확률만 알 때 11의 확률 범위는 '+pct(Math.max(0,a+b-1))+'에서 '+pct(Math.min(a,b))+'까지예요.';
    }
    return response(t,'독립성을 가정할 수 없다면 각 자리에서 1이 나올 확률만으로 모두 1일 확률을 한 값으로 정할 수 없어요.'+limit+' 함께 측정한 기록이나, 첫째가 1일 때 둘째도 1일 조건부 확률을 알려 주세요.','limits');
  }
  // The subject is explicit. Only closed introductory requests may use a bare
  // definition. Keep arbitrary claims, measurements and calculations on their
  // more specific routes.
  const introWords = '란 라는 라는건 라는게 이란말을 들어봤는데 라는용어가 어떤 개념 현상 방식 기법 장비 장치 탐색 기술 분야 계산법 말하는 뜻이고 뜻일까 뭘 부탁해 부탁해요 무슨뜻이에요 초보가 한문장으로 이라는말은 이라는말을 쉽게풀면요 이에요 가리키는건 표현을 영화에서 들었어요 말하는거예요 배워볼까하는데 부터 장비예요 좀알려주라'.split(' ');
  function termAnswer(raw, match, previous) {
    if (!match) return null;
    const {ids, mentions} = match;
    const q = fold(match.text);
    const topic = id => catalogue().ids.get(id);
    const facet = (id, mode) => {
      const t = topic(id);
      return t && response(t, t[mode] || t.definition, mode);
    };
    const faq = value => window.QPlayFaq?.exact(value, ['computing'], 'computing');
    // Polysemy is significant in Korean: an adoption application uses a
    // different meaning of '양자' from the one in this physics course.
    if (!ids.length && /입양|양부모|양아들|양자로들|가족관계증명/u.test(q) && /양자|입양/u.test(q) &&
        !/양자역학|물리|큐비트|quantum/u.test(q)) {
      return clarify('여기서 배우는 ‘양자’는 물리학 용어예요. 입양 절차는 이 체험에서 다루는 범위를 벗어나요. 물리에서 말하는 양자의 뜻이 궁금하면 아래 질문을 골라 주세요.', ['물리학에서 양자는 무슨 뜻인가요?'], previous);
    }
    // A number outside the recognised names is a supplied condition; let
    // the precise lab or calculation handler interpret it.
    if (/\d/u.test(q) && /\d/u.test(mentions.reduceRight((text, m) => text.slice(0,m.start) + text.slice(m.end), raw))) return null;
    const scope = ids.some(id => ['computing','computer','qpu','classicalcomputer'].includes(id));
    const comparing = /비교|차이|구별|구분|다르|다른|달라|동일|똑같|같은(?:뜻|말|장치|건|개념|거)|같나요|다르게|differ|compar|versus|vs/u.test(q);
    if (scope && /머신러닝|기계학습|machinelearning/u.test(q) && /뭐|무엇|어떤|어떻게|어디|학습|뜻/u.test(q))
      return facet('quantum_ml', /과정|원리|방법|어떻게학습/u.test(q) ? 'how' : 'definition');
    if (scope && /(?:에러|오류|오차)(?:정정|수정|교정|완화)/u.test(q)) {
      const correct = /정정|수정|교정/u.test(q), mitigate = /완화/u.test(q);
      if (correct && mitigate && comparing) return termPair(topic('error_correction'), topic('error_mitigation'), q);
      if (/어떤방식|어떻게|원리|무엇|뭐|뜻/u.test(q)) return facet(correct ? 'error_correction' : 'error_mitigation', 'definition');
    }
    if (ids.includes('superconducting') && /뭘로|만들|무슨재료|무슨물질|무엇으로/u.test(q)) return facet('superconducting','definition');
    if (ids.includes('qpu') && /역할|어떤일|무슨일|무슨기능|무엇을(?:하|해)/u.test(q)) return facet('qpu','how');
    if (scope && /시뮬레|모의실험|모사/u.test(q) && /노트북|집에서|일반컴퓨터|진짜큐비트|실제큐비트/u.test(q))
      return faq('양자 컴퓨팅은 노트북으로도 해 볼 수 있나요?');
    if (scope && /노이즈|잡음/u.test(q) && /무슨말|무슨뜻|뭐|무엇/u.test(q)) return facet('noise','definition');
    if (ids.includes('classicalcomputer') && /상관(?:된|관계가있는)|서로연관된/u.test(q) && /비트/u.test(q)) return facet('correlation','example');
    if (ids.length === 1 && mentions.length === 2 && comparing) {
      const [left, right] = mentions;
      if (left.canonical === right.canonical || left.definition || right.definition) {
        const t = topic(left.id);
        if (!t) return null;
        const text = left.canonical === right.canonical
          ? '두 표현은 여기서 ‘' + left.canonical + '’이라는 같은 뜻으로 쓰여요. ' + (left.definition || t.definition)
          : (left.definition || t.definition) + '\n\n' + (right.definition || t.definition);
        return response(t,text,'compare');
      }
    }
    if (ids.length === 2 && comparing) {
      const [first,second] = ids.map(topic);
      const pair = termPair(first,second,q);
      if (pair) return pair;
    }
    // In “QPU도 같은 말이에요?” the other subject is the one just discussed.
    if (ids.length === 1 && previous?.topic && previous.topic !== ids[0] &&
        /(?:도|그거랑|그것과|그거와|방금말한것과)(?:결국|역시|그러면)?(?:같은(?:뜻|말|개념|장치|거|건)|같나|똑같|차이|다른)/u.test(q)) {
      const pair = termPair(topic(ids[0]),topic(previous.topic),q);
      if (pair) return pair;
    }
    if (previous?.other && !ids.length && /^(?:그럼|그|그둘의|둘의|두개념의|그차이를|차이를|둘을|그둘을|그걸|그거)?(?:차이|차이를)?(?:쉬운|다른|구체적인|실제)?(?:예시|사례|예를|예로)/u.test(q)) {
      const pair = termPair(topic(previous.topic),topic(previous.other),'예시');
      if (pair) return pair;
    }
    if ((ids.length === 1 && ids[0] === 'computing') || (!ids.length && previous?.topic === 'computing')) {
      if (/무조건|항상|전부|모든(?:문제|계산)|언제나/u.test(q) && /빠르|빠른|빨라|빨리|가속|우위/u.test(q))
        return faq('양자컴퓨팅을 쓰면 계산이 무조건 더 빨라요?');
      const application = q.replace(/양자컴퓨팅(?:을|를|은|는|이|으로|로)?/u,'');
      if (/(?:실제|실생활|산업|응용|활용|적용)(?:사례|예시|예)|어디(?:에|서|에다|에서)?(?:쓰|써|쓸|사용|활용|적용)|뭐에(?:쓰|써|쓸)|뭘(?:하|해)|무엇을(?:하|해)|응용분야|활용분야/u.test(application))
        return faq('양자컴퓨팅은 어디에 쓰이나요?');
    }
    if (mentions.length === 2 && ids.length === 2) {
      const [left, right] = mentions;
      const between = fold(raw.slice(left.end,right.start)), tail = fold(raw.slice(right.end));
      if (/(?:알겠는데|알지만|알고있는데|아는데|말고|와달리|에서쓰는|안에서쓰는|에쓰이는|에서사용하는)$/u.test(between) &&
          generic(tail,introWords)) return response(topic(right.id),right.definition || topic(right.id)?.definition,'definition');
    }
    if (ids.length !== 1 || mentions.length !== 1) return null;
    const [m] = mentions;
    const t = topic(m.id);
    if (!t) return null;
    // Remove only the exact source span. General wording cannot erase an
    // unrecognised subtopic or a condition attached elsewhere in the sentence.
    const rest = fold(raw.slice(0,m.start) + raw.slice(m.end));
    if (/^(?:은|는|이|가|의)?(?:계산(?:을|은)?|작동(?:은|을)?|연산(?:을|은)?)?어떻게(?:해|하|작동|동작|계산|굴러가|되는|하나|하죠)(?:해|하|는|지|나요|죠|요|해요|되나요|는거예요|건가요|거야)*$/u.test(rest))
      return facet(t.id,'how');
    if (generic(rest, introWords)) {
      const simple = /쉽게|간단|한문장|한줄|simple|plain/u.test(rest);
      return response(t, m.definition || (simple && t.simple) || t.definition, simple ? 'simple' : 'definition');
    }
    return null;
  }
  function termPair(a, b, query) {
    if (!a || !b) return null;
    const entry = a.compare?.[b.id] || b.compare?.[a.id];
    if (!entry) return null;
    const text = typeof entry === 'string' ? entry :
      (/예시|사례|예를|예로/u.test(query) && entry.example) ||
      (/쉽게|간단|한줄/u.test(query) && entry.simple) || entry.text;
    const reply = response(a, text, 'compare', ['둘의 차이를 예로 들어 줘']);
    return reply && {...reply, memory:{...reply.memory, other:b.id}};
  }

  window.QPlayNatural={rewrite,answer,guard,termAnswer,wantsFullName,fullName};
})();
