(() => {
  'use strict';
  // Each plan uses the quantities, controls and held-out targets of the actual activity.
  const plans = {
    qubit: {
      name:'1~4큐비트 실험대', topic:'measurement',
      names:/큐비트실험|측정실험대|동전실험|동전던지|동전.{0,7}큐비트|측정과간섭/,
      clues:[/동전|앞면|뒷면|앞뒤/,/던지|던졌|던져|반반|반밖에|절반/,/큐비트|되감|회로를거꾸로/],
      start:'공정한 동전과 1큐비트를 골라 각각 10번 측정해 보세요. 두 카드에서 앞면과 0이 몇 번 나왔는지 적은 다음 같은 조건으로 1,000회를 더해 보세요.',
      choose:'가장 간단한 출발점은 큐비트 한 개와 바로 측정이에요. 동전과 비슷하게 보일 때 같은 준비를 다시 하고, 이번에는 측정 전에 회로를 되감아 비교해 보세요.',
      why:'동전을 읽는 일과 큐비트를 측정하는 일은 한 번에 결과 하나를 준다는 점이 같아요. 준비한 회로를 측정 전에 되감으면 큐비트의 두 가능성이 간섭해 이상적인 경우 처음 상태로 돌아가요.',
      check:'화면의 막대는 지금까지 0이 나온 횟수를 총 측정 횟수로 나눈 관측 비율이에요. 이론 눈금은 매번 같은 조건에서 예상하는 확률이에요. 10번 중 6번이 0이라면 관측은 60%이고 이론은 여전히 50%일 수 있어요.',
      fair:'같은 큐비트 수와 같은 준비를 쓰고, 두 방식의 측정 횟수도 맞추세요. 되감기 유무만 바꾸어 새 기록을 비교하면 어떤 조작이 분포를 바꿨는지 알 수 있어요.',
      change:'반복을 늘리면 표본 비율의 전형적인 흔들림이 줄어요. 매번 반드시 50%에 더 가까워지지는 않아요. 큐비트 수를 1개에서 4개로 늘리면 가능한 비트열은 2개에서 16개가 돼요. 어떤 비트열이 실제로 나오는지는 회로에도 달려 있어요.',
      limit:'앞서 앞면이 여러 번 나와도 다음에 뒷면이 나올 차례가 생기지는 않아요. 공정한 독립 동전이라면 다음 한 번의 앞면 확률은 여전히 절반입니다.'
    },
    dna: {
      name:'유전형 데이터 복원 실험', topic:'quimputer',
      names:/유전형데이터복원|quimputer|퀴임퓨터|큐임퓨터|유전형복원|dna빈칸|염기복원|벼dna/,
      clues:[/벼|유전자|유전형|염기|서열|dna/,/빈칸|두칸|빠진글자|빈자리|가린글자|지워진글자/,/옆자리|주변글자|같이나타|이웃다수결|하플로/],
      start:'벼의 21글자 서열에서 7번째와 13번째 빈칸을 찾으세요. 이웃 다수결이 추천한 글자 짝과 양자 복원 모형이 추천한 짝을 적고, 마지막에 가려 둔 모의 정답을 여세요.',
      choose:'먼저 주변 글자가 비슷한 표본에서 어느 짝이 자주 보였는지 살펴보세요. 양자 복원 모형은 자리별 단서와 두 글자가 함께 나타나는 경향을 점수에 넣어 네 짝을 비교해요. 두 기준이 서로 다른 답을 고른 자리가 비교 포인트예요.',
      why:'이웃 방식은 양끝이 일치하는 행에서 두 글자 조합의 최빈값을 골라요. 전체 표에서 빈도와 상관으로 점수를 계산하면 다른 조합을 고를 수 있어요. 그 점수표를 사용한 전수 비교와 회로 최빈은 여섯 조건 모두 같은 답을 냈어요.',
      check:'추천을 먼저 기록하고 모의 정답을 열어 7번째와 13번째 각각 맞았는지 확인하세요. 특정 짝을 뽑을 확률과 실제 정답을 맞힌 비율은 서로 다른 수치예요.',
      fair:'두 방법에서 같은 벼와 같은 두 칸을 가리고 같은 참조 표본을 쓰세요. 정답을 보기 전에 추천을 정하고, 다른 벼에서도 두 방법의 정답 수를 같은 기준으로 세어야 해요.',
      change:'표본을 바꾸거나 두 자리 사이의 연관 단서를 약하게 하면 후보의 순서도 바뀔 수 있어요. 벼를 그대로 두고 한 조건만 바꿔서 어떤 글자의 추천 또는 추출 확률이 달라졌는지 보세요.',
      limit:'교육용 표본의 네 후보 중 하나를 자주 얻어도 실제 벼 전체의 복원 정확도를 뜻하지 않아요. 새 표본에서 두 칸의 정답을 독립적으로 확인해야 합니다.'
    },
    seed: {
      name:'씨앗 한 봉지', topic:'al_backup',
      names:/씨앗|종자|콩봉지|한봉지|세봉지|씨보관/,
      clues:[/봉지|봉투|저장고|선반/,/잃|유실|사라|분실|없어|빠져|버리|버려/,/특징|특성|형질|다양성|세개만|보존/],
      start:'여섯 봉지에서 세 봉지를 고르고 담긴 특징의 종류를 세세요. 고른 봉지를 하나씩 번갈아 빼 보면서, 남은 두 봉지가 지키는 특징을 기록해 보세요.',
      choose:'무엇을 지키려는지 먼저 정하세요. 처음에 다양한 특징이 많아야 한다면 세 봉지의 서로 다른 특징을 세요. 한 봉지를 잃어도 버티는 게 목적이라면 셋 중 어느 봉지를 빼더라도 꼭 필요한 특징이 남는 조합을 고르세요.',
      why:'드문 특징이 한 봉지에만 있으면 그 봉지를 잃을 때 함께 사라져요. 두 봉지에 나누어 담긴 특징은 한 봉지가 없어져도 남아요. 그래서 같은 종류가 조금 겹치는 조합이 유실 대비에는 유리할 수 있어요.',
      check:'A·B·C를 골랐다고 하면 A를 잃었을 때 B·C가 지키는 특징을 세고, B를 잃거나 C를 잃은 경우도 세세요. 세 숫자 중 가장 작은 값이 최악의 유실에서 보장되는 종류 수예요.',
      fair:'한 봉지를 잃었을 때 지키는 특징 수를 비교하세요. 실제 세 봉지 조합 20개에서 균등하게 고른 평균과, 빈 번호 12개까지 포함한 32번호의 균등 평균을 따로 보고 회로와 비교해요.',
      change:'세 봉지 중 하나만 바꾸어 다시 세어 보세요. 처음의 총종류가 줄더라도, 중요한 특징이 두 봉지에 겹치면서 한 봉지 유실 뒤의 최소 보존 수는 늘 수 있어요.',
      limit:'목표가 다양성인지 유실 대비인지에 따라 좋은 조합이 달라요. 회로에서 자주 뽑힌다는 건 표시한 목표에 잘 맞는다는 뜻이에요. 실제 저장 수명이나 발아율은 이 조합 점수만으로 알 수 없어요.'
    },
    weather: {
      name:'기상관측소 지도', topic:'cost',
      names:/관측소|관측망|기온복원|기상관측|기온기록|기온계|온도계/,
      clues:[/도시|지역|지점|지도|장소/,/기온|온도|날씨측정/,/비어|빠진|빈곳|가린|어디에|네곳|4곳/],
      start:'다른 열다섯 관측소 중 네 곳을 남겨 안동·포항·부산·제주의 가려진 기온을 복원해요. 한 곳만 교체하면서 보지 않은 기간의 복원 오차가 몇 °C인지 비교하세요.',
      choose:'가까운 곳만 고르면 여러 관측소가 비슷한 정보를 줄 수 있어요. 실험의 후보 조합이 서로 보완되는 기록을 담는지 살펴보고, 고른 네 곳으로 가린 도시의 기온을 얼마나 가깝게 복원했는지 확인하세요.',
      why:'관측소를 고르는 점수는 과거 기록에서 만든 기준이에요. 같은 조합이 자주 뽑혀도 다른 기간, 다른 도시의 실제 기온을 잘 맞힌다는 보장은 없어요. 검증 기간의 온도 차이가 별도로 필요한 이유예요.',
      check:'후보의 추출 확률은 %이고 복원 오차는 °C예요. 조합 선택에 쓰지 않은 날짜의 실제 기온을 나중에 열어 예측과 비교하세요. 같은 검증 자료에서 °C 오차가 더 작은 쪽이 기온을 더 가깝게 맞혔어요.',
      fair:'두 방법 모두 가릴 도시, 네 후보와 날짜를 같게 두세요. 실제 기온을 나중에 열어 점수 1위와 회로의 평균 오차를 구하고, 같은 후보를 균등하게 골랐을 때의 오차도 보세요.',
      change:'선택한 네 곳 중 한 곳만 교체하고 나머지 조건을 유지하세요. 새 조합이 더 자주 뽑히는지와 검증 오차가 줄어드는지를 각각 기록하면 기준이 실제 목적과 맞는지 알 수 있어요.',
      limit:'한 도시에서 한 번 잘 맞힌 조합이 모든 지역과 계절에서 가장 나은 것은 아니에요. 안 본 날짜와 가린 지역별 오차를 살피고, 예측할 때 쓸 수 있었던 입력만 사용하세요.'
    },
    bloom: {
      name:'벚꽃의 개화 달력', topic:'kernel',
      names:/벚꽃|개화|꽃피|꽃이피|필까|꽃핀|꽃달력/,
      clues:[/꽃|봄날|올봄/,/핀날|날짜|며칠|피는|필지|언제|피었/,/닮은해|비슷한해|지난해들|겨울과봄/],
      start:'올해의 겨울과 봄 날씨를 읽고, 지난 여덟 해 중 가장 닮았다고 생각하는 한두 해를 고르세요. 그 해의 개화일로 예상 날짜를 제출하면 가려 둔 관측일과 비교할 수 있어요.',
      choose:'어떤 날씨 단서가 올해와 비슷한지 적고 참고할 해를 고르세요. 겨울이 비슷한 해와 봄이 비슷한 해가 다를 수 있어요. 두 해를 고르면 두 기록을 함께 써서 예상 날짜를 만들어요.',
      why:'두 방식이 서로 다른 날을 고를 수 있는 이유는 같은 날씨에서도 해마다 닮은 정도를 다르게 계산하기 때문이에요. 닮았다고 본 해에 큰 비중을 주면 그 해의 개화일 쪽으로 예상 날짜가 움직여요.',
      check:'모의 관측일을 열고 내 예상과 두 방법의 예상이 각각 며칠 이르거나 늦었는지 세세요. 실제 4월 6일이고 예상이 4월 3일이면 3일 빨랐고 절대오차는 3일이에요.',
      fair:'같은 과거 여덟 해와 올해 예측 시점에 알 수 있었던 겨울·봄 단서를 쓰세요. 올해 실제 개화일을 보고 닮은 해를 고르면 답을 미리 본 셈이에요. 날짜는 제출한 뒤에만 열어 평가하세요.',
      change:'올해 날씨를 고정하고 참고할 과거 해 하나만 교체해 보세요. 예측이 며칠 움직였는지와 관측일에 가까워졌는지를 따로 메모하면 한 해의 선택이 준 영향을 볼 수 있어요.',
      limit:'실험이 알려 주는 것은 주어진 날씨와 과거 기록에서 얻은 예상 날짜예요. 실제 올해 꽃이 정확히 언제 필지는 이 화면만으로 단정할 수 없어요. 여러 해를 차례로 가리고 며칠씩 빗나갔는지 확인할 수 있어요.'
    },
    frost: {
      name:'일주일의 영하 확률', topic:'amplitude',
      names:/영하|서리|냉해|얼음|영도아래|0도아래|0도밑|얼어|얼까|얼지|얼었|얼면/,
      clues:[/추운날|추위|얼|저온|꽁꽁/,/한주|일주일|하루라도|다음주|과수원/,/몇번|가능성|위험|자주|드물/],
      start:'초기 날씨와 호출 예산을 고르고 같은 7일 모형으로 고전 표본 추정과 양자 진폭 추정의 오차를 비교하세요. 15회와 31회에서 어느 쪽의 평균 오차가 작은지 읽어 보세요.',
      choose:'드문 영하 주를 많이 살펴보려면 날씨 조건을 정하고 강조 횟수만 바꿔 보세요. 실제 저온 위험을 알고 싶다면 회로의 추출 빈도와 구분해서 날씨 모형이 주는 원래 위험을 보세요.',
      why:'강조는 이미 가능한 날씨 경로 중 영하를 포함한 주를 뽑을 기회를 키워요. 실제로 더 추워진다는 뜻은 아니에요. 같은 날씨 모형에서 추출 방법만 바꾸므로 원래 위험은 그대로예요.',
      check:'20주 중 4주에서 하루라도 영하였다면 관측한 표본 비율은 20%예요. 강조해서 뽑은 표본이면 그 수치는 강조 회로의 분포를 반영해요. 원래 날씨 위험은 별도의 모형 값과 비교하세요.',
      fair:'같은 초기 날씨, 같은 7일 위험도, 같은 상태 준비·역준비 호출 수를 쓰세요. %p 단위 평균 오차를 재면 예산과 읽기 눈금에 따라 순위가 달라져요. 하루 영하 확률과 주간 위험은 서로 다른 사건이에요.',
      change:'한 주를 더 뽑는 것은 표본을 추가하는 일이에요. 강조 횟수를 더하는 일은 회로의 추출 확률 자체를 바꿔요. 너무 많이 강조하면 최적점을 지나 영하 경로를 뽑을 기회가 다시 줄 수도 있어요.',
      limit:'이 실험의 일주일은 모의 날씨 경로예요. 내일 실제 과수원이 얼지 확정할 수는 없어요. 하루도 영하가 아닌 경로의 확률을 1에서 빼면 모형 안에서 하루라도 영하일 위험을 얻어요.'
    },
    path: {
      name:'팬게놈의 갈림길', topic:'grover',
      names:/팬게놈|판게놈|갈림길|갈래길|경로탐색|dna지도|dna경로/,
      clues:[/여덟길|세갈래|길찾|갈래|지도|갈림/,/일치|단서|길을|맞는길|맞는경로/,/반복|강조|세자리|세곳|염기/],
      start:'세 갈림길에서 글자를 고르고 단서와 몇 곳 이상 맞아야 적중인지 정하세요. 검사한 후보를 기억하는 고전 탐색과 그로버가 통과 경로 하나를 확인하는 데 드는 평균 호출 수를 비교하세요.',
      choose:'무엇을 찾을지 먼저 정하세요. 단서 세 자리 모두가 맞는 길만 찾는지, 일부만 같아도 될지에 따라 표시할 길의 수가 달라져요. 이 수에 맞춰 강조 횟수를 고르세요.',
      why:'단서에 맞는 길에 표시를 하고 간섭을 일으키면 그 길이 측정될 확률이 달라져요. 정답을 미리 알려 주는 과정은 아니에요. 주어진 단서와 후보를 비교하는 규칙이 있어야 표시할 수 있어요.',
      check:'내 길이 몇 자리 맞았는지, 한 번 뽑을 이론 확률, 24번 중 실제 적중 횟수를 나눠 보세요. 셋 모두 맞는 길이 하나일 때는 강조 2회에서 약 94.5%, 3회에서 약 33.0%예요.',
      fair:'같은 단서와 같은 판정 장치를 사용하고, 고전 방식은 확인한 후보를 기억하게 하세요. 회로에서 표시·마지막 검증·실패 뒤 재시도를 모두 세면 두 방법의 첫 성공 비용을 비교할 수 있어요.',
      change:'강조를 더 한다고 항상 좋아지지는 않아요. 적중 길이 여덟 중 하나라면 두 번 강조한 뒤 세 번으로 늘릴 때 오히려 확률이 내려가요. 적중 기준을 완화하면 맞는 길의 수 자체도 달라져요.',
      limit:'이 지도는 세 갈림길의 여덟 후보에서 단서에 맞는 경로를 찾는 모형이에요. 적중 분포를 바꿀 수 있지만, 모든 실제 유전체 지도를 더 빠르고 정확하게 분석한다고 결론내릴 수는 없어요.'
    },
    maize: {
      name:'옥수수 시험지 고르기', topic:'al_holdout',
      names:/옥수수|시험밭|시험지|수확량|재배지|시험포|시험장소/,
      clues:[/밭|농장|들판|포장/,/수확|수량|재배|품종|환경|농사/,/두곳|두군데|네곳|내년|다음해|고르|남기/],
      start:'네 시험밭 중 A·B에서 한 곳, C·D에서 한 곳을 고르세요. 다른 환경을 얼마나 고르게 담았는지 보고, 같은 다음 해 날씨에서 수확량 예측을 검증해 보세요.',
      choose:'두 시험밭이 비슷한 환경만 반복하는지, 서로 다른 환경을 담는지 살펴보세요. 과거를 잘 대표하는 것이 첫 기준이고, 다음 해 수확량을 얼마나 가깝게 맞히는지는 별도로 평가할 기준이에요.',
      why:'과거에 다양한 환경을 골고루 담아도 내년이 유난히 덥거나 건조하면 그 해에 도움이 되는 밭이 달라질 수 있어요. 대표성 점수가 높을 때에도 다음 해 실제 수확량과의 차이를 따로 봐야 해요.',
      check:'두 곳을 고르기 전에 다음 해 실제 수량을 가려 두세요. 선택을 고정하고 다음 해 수확량 기록을 열어 예측과 얼마나 달랐는지 비교하세요. 회로의 추출 빈도는 이 수량 오차와 다른 값이에요.',
      fair:'같은 네 쌍·같은 다음 해를 쓰세요. 과거 자료로 쌍을 정하고 다음 해 수량은 마지막 검증에서만 열어 고전 1위·회로·균등 선택의 오차를 비교하세요. 이 교육 자료의 세 해 평균도 함께 보세요.',
      change:'같은 기후 시나리오에서 두 밭 중 하나만 바꿔 보세요. 대표성 점수가 오르는지와 다음 해 수량 오차가 줄어드는지를 따로 적으세요. 두 변화의 방향은 다를 수 있어요.',
      limit:'다음 해 실제 수확을 이 교육 모형만으로 확정할 수는 없어요. 어느 조합이 나은지는 예상 기후, 남긴 두 밭과 가려 뒀던 실제 수량을 비교해야 판단할 수 있어요.'
    }
  };
  const details={
    qubit:[[/같은결과|똑같은결과|같아보|구별|다른점|차이는|뭐가달라/,'why'],[/되감|거꾸로|원래대로|반대로돌/, 'why'],[/줄줄이|연속|나올차례|다음한번|다음동전|보상|몰아서|한쪽만나/,'limit'],[/막대|눈금|퍼센트|흔들|반반|딱절반/,'check']],
    dna:[[/베끼|정답.{0,8}(보기|보고|먼저|미리)|보고.{0,9}(정하|고르|고른|맞히)|실제글자를.*보/,'fair'],[/단골|따로|짝|두글자|함께|커플|흔한|겹쳐|옆자리|주변단서/,'why'],[/반듯|맞혔|맞았|진짜답|원본|채점|맞힌칸/,'check']],
    seed:[[/중복|겹치|백업|복사|보험|나눠|분산|한곳에|몰려|몰아|두봉지에|똑같은특징/,'why'],[/어느.{0,7}(빼|빠|잃)|최악|남는지|남을지|남은종류|하나씩|하나없|하나빠|통째로/,'check'],[/귀한|희귀|드문|지키|지킬|보호|우선|다양|많은것|가짓수|종류수/,'choose']],
    weather:[[/몰려|붙어|가까운|한쪽만|한곳만|중복|흩어|고루|골고루|멀리떨어|도시하나로/,'choose'],[/도씨|섭씨|몇도|온도차|작은오차|가린도시|숨긴도시/,'check'],[/왜.*자주|자주.*맞|많이.*정확|제일.*정확|높은확률/,'why']],
    bloom:[[/비중|가중|모두똑같|한표|힘을|멀고|가깝|가중치|더큰영향|더많이반영|영향이큰/,'why'],[/며칠|며칠차이|빗나|얼마나틀|일찍|늦게|빠른날/,'check'],[/닮|비슷|참고할해|겨울.{0,6}봄|지난해고/,'choose']],
    frost:[[/내일.{0,8}(일주일|한주)|하루.{0,7}(일주일|한주|7일)|하루라도|일곱배|7배/,'horizon'],[/빈도|자주(?:보|나|뽑|골)|날씨.*(?:바뀌|바꿔)|위험.*(?:커|증가|늘)|추워지|실제로.*얼|날씨까지/,'why'],[/0번|안나왔|안나온|없었|한번도|제로|한번이라도안/,'zero']],
    path:[[/더돌|계속돌|많이돌|많이반복|계속반복|지나|최적|지나치|넘으|넘기|계속누르|한번더|한바퀴더/,'change'],[/단서.{0,6}(느슨|완화|엄격|두개|두곳|세개)|일치.{0,5}(기준|조건)|몇곳|몇자리/,'choose'],[/한꺼번에|다읽|모든길.*보|답을.*(?:알고|미리)|표시.{0,6}(왜|어떻게)/,'why']],
    maize:[[/대표|고른환경|과거.*(?:잘|다양)|잘담|고르게|둘다비슷|한쪽환경|골고루|다양한환경/,'choose'],[/왜.*(?:내년|다음해)|올해.{0,8}내년|(?:덥|건조|습|추운|서늘).{0,12}(해|다음|올해)|좋은점수|점수.*(?:높|1위)/,'why'],[/킬로|수량오차|수확량차이|얼마나틀|얼마나맞|채점/,'check']]
  };
  const broadLab={
    qubit:/동전|되감|큐비트실험/,dna:/유전형데이터복원|염기|서열|quimputer|두빈칸/,seed:/봉지|씨앗|종자/,weather:/관측소|기온기록/,
    bloom:/꽃|개화/,frost:/서리|냉해|영하/,path:/갈림길|팬게놈|dna경로/,maize:/옥수수|시험밭|수확량/
  };
  const textOnly = v => String(v||'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}%]/gu,'');
  const promptByKind={start:'무엇부터 해보면 돼요?',choose:'여기서는 뭘 기준으로 골라야 해요?',why:'왜 그런 선택이 도움이 돼요?',check:'그게 맞는지 어떻게 확인해요?',fair:'양쪽을 공평하게 비교하려면요?',change:'하나만 바꾸면 무엇을 볼 수 있어요?',limit:'이 결과만으로 어디까지 알 수 있어요?'};
  const nextKind={start:['choose','check','fair'],choose:['why','check','change'],why:['check','change','limit'],check:['fair','change','limit'],fair:['check','limit','change'],change:['check','fair','limit'],limit:['fair','start','check']};
  const unknownSelection=/내가(?:고른|골랐|고른건|선택한|찍은|정한|만든)|내(?:조합|선택|점수|기록|결과|예측|봉지|밭|경로)|방금.{0,8}(?:결과|몇|어디|무엇|어느)|이번(?:선택|측정|조합)(?:이|은|으로|에선)|지금.{0,6}(?:몇|기록)/;
  const future=/실제로.{0,9}(?:언제|몇도|몇일|며칠|얼까|얼어|얼건|얼지|수확)|(?:올해|내년|다음주|다음해).{0,15}(?:정확히언제|진짜로|확실|단정|틀림없이)|미래를.{0,5}(?:확정|알수|맞힐)|(?:답|정답)(?:을)?(?:미리)?(?:알려줘|말해줘|찍어줘|말해봐)/;
  const leak=/미리(?:보|봐|알|보고|열|공개|쓰|써|넣)|나중(?:기록|자료|값|결과)(?:으로|을|를)?(?:고르|맞추|넣)|(?:보고|본뒤|본다음|보면서).{0,9}(?:골|고르|정하|예측|다시|맞추)|정답지|커닝|컨닝|답안지|몰래|시험지답|검증.{0,5}(?:섞|포함|넣|쓰면)|숨겨야|숨기는|가려야|보면안|봐도돼|보면반칙|답을본|새어나|누설|유출|누출|스포/;
  const fairness=/공평|공정|공통|똑같이두|같게|같이맞|같은조건|맞춰야|조건통일|동등|기준통일|진짜로더좋|제대로비교|제대로따지|비교.*(?:하려|어떻게|맞으려)|어떻게.*비교|반칙|불공정|무엇을고정|뭘고정/;
  const fresh=/무엇부터|어디부터|뭐부터|뭘먼저|처음|시작|하는법|해보려|해보면|어떻게해야|뭐하는|뭘하는|어떻게놀|어떤실험|사용법|어떻게해요|방법좀/;
  const choose=/고르|고를|골라|골랐|골라야|정하|정해야|선택|남겨|남길|남기|살려|살리|지키|지켜|지킬|보존|목표|기준|어떤게좋|어느게좋|뭐가좋|좋은조합|우선|추천|어디에|어느곳|어디가|어디를|무엇을|뭘중심/;
  const change=/바꾸|바뀌|바꿔|바꿀|교체|줄이|줄여|줄일|추가|늘리|늘려|늘릴|늘면|더하면|더해|더하|더뽑|더돌|더고르|더넣|다르게|한번더|다시하면|반복|계속하|횟수|하나만|딱하나/;
  const verify=/검증|확인|채점|점검|어디서봐|알아보|알아내|따져|제대로|얼마나맞|맞았는|맞는지|어떻게알|무엇을봐|뭘봐|어디를봐|눈금|막대|어떻게읽|해석|평가|오차/;
  const limits=/한계|단정|보장|항상|무조건|꼭맞|진짜(?:로)?맞|믿어도|믿을수|어디까지|현실|실전|현장|현업|실제에도/;
  const why=/왜|어째서|이유|도움|장점|의미|좋은점|어떤이득|무슨이득|무슨소용|쓸모|이점|효과|원리/;
  const continuing=/^(?:그래서|그러면|그럼|그건|그게|그렇게|이건|이게|그중|거기서|여기서|방금말한|다음은|다음엔|그다음|그리고|그걸|좀더|자세히|쉽게|왜요|다시|예를|예시|예제|예로)/;
  const alien=/광자|터널링|슈뢰딩거|불확정성|블로흐|편광|얽힘이란|중첩이란|양자역학이란|원자궤도|블랙홀|이중슬릿|초전도|큐비트란|양자컴퓨터란|프로그래밍|스마트폰|요리법|야구|축구|주식|로또|주가|부동산/;
  function inherited(reference) {
    if (plans[reference?.labScope]) return reference.labScope;
    const prefix=reference?.rowId?.match(/^(?:la|lp)-(qubit|dna|seed|weather|bloom|frost|path|maize)-/);
    if(prefix) return prefix[1];
    return '';
  }
  function lookup(q,reference,room) {
    const scoped=inherited(reference), here=plans[room] ? room : '';
    const ranks=Object.entries(plans).map(([key,plan])=>({key,score:(plan.names.test(q)?4:0)+plan.clues.filter(re=>re.test(q)).length})).sort((a,b)=>b.score-a.score);
    const first=ranks[0],second=ranks[1];
    if(first.score>=2 && first.score>second.score) return {key:first.key,named:true};
    if(first.score>=2 && first.score===second.score) {
      if(scoped===first.key||scoped===second.key)return {key:scoped,named:true};
      if(here===first.key||here===second.key)return {key:here,named:true};
      return null;
    }
    // One unmistakable noun is enough only with an actual task question.
    if(first.score && first.score>second.score && broadLab[first.key].test(q) && (choose.test(q)||verify.test(q)||fresh.test(q))) return {key:first.key,named:true};
    if(!alien.test(q) && (scoped||here))return {key:scoped||here,named:false};
    return null;
  }
  const gains={
    qubit:'차이는 회로를 되감고 나서 볼 수 있어요. 같은 준비를 하고 바로 읽으면 동전처럼 반반이지만, 이상적 되감기 뒤에는 큐비트가 처음 값으로 돌아가요. 이 활동에서 비교하는 값은 연산 시간이 아니라 측정 분포예요.',
    dna:'두 빈칸의 단서를 한 점수에 담고 유력한 짝을 더 자주 뽑을 수 있어요. 고전 방식으로도 같은 네 후보의 점수를 전부 계산할 수 있어요. 이 실험에서 확인할 차이는 추출 분포이고, 실제 이득은 새 벼에서 정확도와 비용까지 비교해야 알 수 있어요.',
    seed:'한 봉지를 잃어도 필요한 특징을 지키는 조합에 표시를 해 두면, 간섭을 이용해 그런 조합을 더 자주 뽑을 수 있어요. 여섯 봉지에서 세 개를 고르는 20개 조합은 직접 다 세어서도 검산할 수 있어요.',
    weather:'회로에 기준을 넣으면 원하는 관측망 후보를 자주 제시하게 할 수 있어요. 실제로 더 유용한 관측망인지는 이후 날짜의 기온 복원 오차로 확인해요. 후보가 잘 뽑혔다는 사실만으로 빨라졌다고 판단할 수는 없어요.',
    bloom:'날씨를 양자 상태에 담아 얼마나 닮았는지 재면, 과거 각 해에 주는 비중이 고전 거리와 달라져요. 그 차이가 예측을 개선했는지는 여러 해의 실제 개화일을 가리고 며칠씩 빗나갔는지 비교해야 알 수 있어요.',
    frost:'드문 영하 경로를 더 자주 만나서 적은 표본에서도 그 경로가 어떻게 생겼는지 살펴볼 수 있어요. 강조한 추출 빈도는 날씨 모형의 원래 위험과 달라요. 조건이 같으면 실제 저온 위험은 그대로예요.',
    path:'주어진 단서에 맞는 길이 드물 때 적절한 횟수로 강조하면 측정 한 번에 적중할 확률을 높일 수 있어요. 여덟 길은 직접 전부 비교할 수도 있어요. 실제 속도 이득을 재려면 단서 확인과 회로 실행 비용까지 계산해야 해요.',
    maize:'원하는 과거 환경을 고르게 담는 조합이 더 자주 나오도록 회로에 점수를 넣을 수 있어요. 그 빈도와 다음 해 수확량을 맞힌 정도는 다른 결과예요. 같은 조건에서 밭을 바꿔 두 결과를 각각 확인하세요.'
  };
  const examples={
    qubit:'공정한 동전을 열 번 던져 앞면이 여섯 번 나왔다면 관측 비율은 60%예요. 다음 한 번의 앞면 확률은 여전히 50%예요. 같은 방식으로 재준비한 큐비트를 읽을 때도 이론 눈금과 센 막대를 구분해요.',
    dna:'첫 모의 사례에서 G·T는 네 짝을 고르게 뽑을 때 25%지만 기본 회로에서는 약 46%예요. 이 말은 G·T를 더 자주 뽑는다는 뜻이고, 실제 벼의 46%를 맞혔다는 뜻은 아니에요.',
    seed:'가상의 예로 A와 C에만 특징 X가 있고 B에는 없다면, A·B·C에서 어느 하나를 빼도 X는 남아요. 반대로 X가 A에만 있다면 A를 잃는 순간 X도 사라져요.',
    weather:'가령 가린 도시에서 실제 12°C였는데 한 조합으로 10°C, 다른 조합으로 13°C를 예상했다면 오차 크기는 2°C와 1°C예요. 그 날짜에는 두 번째 조합이 더 가깝지만 여러 검증 날짜에서 다시 비교해야 해요.',
    bloom:'가령 실제로 4월 6일에 피었는데 두 방법이 각각 4월 5일과 4월 9일을 예상했다면, 첫 방법은 하루, 둘째는 사흘 빗나갔어요. 같은 해의 관측일에 대해 비교한 값이에요.',
    frost:'예컨대 고른 날씨에서 20주를 뽑아 그중 2주에 영하가 나타났다면 단순 표본 비율은 10%예요. 강조 후 6주에서 나타났다면 강조 표본의 30%예요. 날씨가 바뀐 것은 아니에요.',
    path:'여덟 길 중 하나만 세 자리 단서와 모두 맞는다면 무작위로 한 번 적중할 확률은 12.5%예요. 같은 단서로 두 번 강조하면 이론적으로 약 94.5%이고, 세 번이면 약 33.0%예요.',
    maize:'가령 대표성이 높은 조합 A의 수량 예측 오차가 0.8 t/ha이고 다른 조합 B가 0.5 t/ha라면, 그 해의 수확량을 더 가깝게 맞힌 건 B예요. 두 목표를 따로 기록해야 이 차이가 보입니다.'
  };
  const scopeKnown=new Set(['dna','weather','bloom','maize']);
  // Match the relation between the two operations. Either word on its own also
  // occurs in unrelated questions (e.g. reading a plot or picking a station).
  function misconception(question,reference,room) {
    const q=textOnly(question);
    const en=String(question||'').normalize('NFKC').toLowerCase();
    const wording=q+' '+en;
    const explicitQubit=/큐비트|\bqubits?\b/iu.test(en);
    const explicitWeather=/관측소|관측망|기온복원|\b(?:weather|temperature)\s+(?:stations?|sensors?)\b/iu.test(en);
    const explicitMaize=/옥수수|시험밭|시험포|\b(?:maize|corn|crop yield)\b/iu.test(en);
    const prior=inherited(reference) || reference?.comparison;
    const lab=explicitWeather?'weather':explicitMaize?'maize':explicitQubit?'qubit':
      prior || (plans[room] ? room : reference?.topic==='measurement' ? 'qubit' : '');
    const plan=plans[lab];
    if(!plan)return null;
    let text, followups, intent;
    if(lab==='qubit') {
      const measured=/측정|관측|들여다|엿보|엿봐|읽[고으어는었으기]|재[고면]|measure|measur|peek|read(?:out|ing)?|observ/iu.test(q);
      const inBetween=/중간|도중|먼저.{0,7}(?:읽|재|측정|관측)|(?:회로|연산|게이트)사이|한번읽|측정후|측정한뒤|측정한다음|\b(?:halfway|before|midway|middle|intermediate|between|mid[- ]circuit|after measur\w*)\b/iu.test(wording);
      const reversal=/되감|역회로|역연산|되돌|원상|복구|복원|처음.{0,8}돌아|rewind|revers|undo|restore/iu.test(q);
      // The introductory H–Z-measurement–H example has a particular input and
      // basis. Preserve other named preparations, multi-qubit circuits and
      // readout calibration for their own models.
      const otherCircuit=/(?:[2-9]|[1-9][0-9]+)\s*[- ]?\s*(?:큐비트|qubits?)|(?:여러|복수|두|세|네|다중)\s*큐비트|(?:multi[- ]?|(?:two|three|four|several|many)[- ])qubits?|(?:입력|비트열|bitstring|input)\s*[01]{2,}|얽힘|얽힌|벨\s*상태|bell state|entangl|판독.{0,20}(?:오류|보정)|(?:오류|오차)\s*(?:보정|정정)|readout.{0,20}(?:error|calibrat|mitigat)|error correction/iu.test(en);
      if(otherCircuit) return null;
      const xBasis=/(?:x|엑스)\s*(?:축|기저|기준|방향|[- ]?basis|[- ]?axis)|(?:x|엑스)(?:로|로만)\s*(?:읽|재|관측|측정)|measur\w* (?:it )?(?:in|along|on) (?:the )?x\b/iu.test(en);
      const yBasis=/(?:y|와이)\s*(?:축|기저|기준|방향|[- ]?basis|[- ]?axis)|(?:y|와이)(?:로|로만)\s*(?:읽|재|관측|측정)|measur\w* (?:it )?(?:in|along|on) (?:the )?y\b/iu.test(en);
      const prepared=/고유\s*상태|eigenstate|(?:0|1|제로|원|플러스|마이너스)\s*(?:상태|으로\s*준비)|\|[01+−-][⟩〉>]|(?:prepare\w*|start\w*)\s+(?:in |with |as )?(?:the )?(?:zero|one|plus|minus|[01])\s*state/iu.test(en);
      const record=/측정값|읽은값|결과|측정결과|outcome|record|result/iu.test(q) && /기억|기록|저장|알고|알면|적어|remember|record|save|know|keep/iu.test(q);
      if((xBasis || yBasis || prepared) && measured && (inBetween || reversal)) {
        intent='basisMeasurement';
        text='중간 측정이 상태를 바꾸는지는 그 직전의 상태와 측정 방향에 달려 있어요. 측정할 방향의 고유상태로 준비된 큐비트는 이상적인 측정 뒤에도 같은 상태입니다. '+
          (xBasis && !yBasis ? '예를 들어 0에 H를 걸어 만든 플러스 상태를 X축으로 읽으면 항상 +예요. 이 상태에 다시 H를 걸면 0이 나옵니다.'
          : yBasis && !xBasis ? '예를 들어 0에 H를 걸어 만든 플러스 상태를 Y축으로 읽으면 두 신호가 반반이에요. 어느 신호가 나와도 H를 한 번 더 걸고 Z축으로 읽으면 0과 1이 반반입니다.'
          : '예를 들어 0 상태를 Z축으로 읽으면 그대로 0이에요. 반면 0에 H를 걸어 만든 플러스 상태를 Z축으로 읽으면 0과 1 중 하나가 남습니다. 두 경우의 마지막 결과는 그 뒤에 적용한 회로에 따라 달라져요.');
      } else if(record && (reversal || reference?.labIntent==='midMeasurement')) {
        intent='measurementRecord';
        text='0이나 1을 적어 두면 그 순간 어떤 결과를 얻었는지는 알아요. 하지만 같은 0이 두 갈래의 부호가 같은 상태에서도, 반대인 상태에서도 나올 수 있어요. 기록 한 개로는 측정 전의 부호 차이를 알아내거나 임의의 원래 상태를 복구할 수 없어요.';
      } else if(measured && (inBetween || reversal) && !(/동전|\bcoins?\b/iu.test(en) && !explicitQubit && !reversal)) {
        intent='midMeasurement';
        text='1큐비트를 0과 1이 반반인 중첩으로 준비해 볼게요. 중간에 읽지 않고 준비 회로를 거꾸로 적용하면 두 갈래가 간섭해 처음의 0으로 돌아와요. 도중에 0·1로 측정하면 한 결과만 남아 그 간섭이 사라져요. 이때 같은 되감기 회로를 적용해 마지막에 읽으면 0과 1이 각각 50%예요.';
      } else return null;
      followups=['측정 결과를 기록하면 되돌릴 수 있나요?','큐비트 실험에서 두 방식을 공평하게 비교하려면요?'];
    } else if(lab==='weather' || lab==='maize') {
      const reuse=/같은|같던|동일|그대로|재사용|재활용|중복|다시쓰|겹치|돌려쓰|\b(?:same|overlap\w*|reus\w*|twice|again|both)\b/iu.test(wording);
      const select=/고르|고른|골라|선택|정한|정할|정하|학습|훈련|맞추|맞춘|변경|조정|선정|select|choos|chos|pick|train|fit|tun[ei]/iu.test(q);
      const evaluate=/성적|검증|평가|채점|테스트|시험점수|오차|검사|validat|test|scor|evaluat|assess|grade|accuracy/iu.test(q);
      const leakage=/데이터누수|자료누출|정보누설|표본내평가|검증자료재사용|data leakage|in[- ]sample (?:error|evaluat|test)|circular validat/iu.test(en);
      if(!(leakage || reuse && select && evaluate))return null;
      intent='heldoutSelection';
      const target=lab==='weather'?'관측소 네 곳':'시험밭 두 곳';
      const metric=lab==='weather'?'가려 둔 도시의 기온 오차(°C)':'다음 해 수량 오차(t/ha)';
      text='같은 해의 자료로 '+target+'을 고르고 그 자료로 다시 점수를 매기면, 그해에만 우연히 잘 맞는 조합도 좋은 성적을 받아요. 새해의 성능을 과대평가할 수 있어요. 앞선 기간으로 조합을 정한 뒤 고정하고, 선택에 한 번도 쓰지 않은 이후 기간의 기록으로 '+metric+'를 비교하세요. 검증 결과를 보고 조합을 바꿨다면 마지막 평가에는 새 기간이 필요해요.';
      followups=['고전과 양자 방법을 공평하게 비교하려면요?',lab==='weather'?'관측소 추출 확률과 기온 오차는 무엇이 달라요?':'과거의 대표성 점수가 높으면 내년에도 잘 맞나요?'];
    } else return null;
    // A saved exercise specifies its circuit or data split. Let its authored
    // answer retain those conditions, including when its English title is used.
    const savedQuestion=window.QPlayEnglish?.exactQuestion?.(question) || question;
    if (window.QPlayDeep?.exact(savedQuestion,reference?.topic) ||
        window.QPlayFaq?.exact(savedQuestion,[],reference?.topic) ||
        window.QPlayLearn?.matchTutorQuestion?.(savedQuestion)) return null;
    return {text,followups,sources:[{label:'Q-play · '+plan.name+' 연구 노트',href:'#notes/'+lab}],
      link:{label:plan.name+' 열기',href:'#'+lab+'/2'},memory:{topic:plan.topic,labScope:lab,labIntent:intent}};
  }
  function answer(question,reference,room) {
    const q=textOnly(question); if(!q)return null;
    const specific=misconception(question,reference,room);if(specific)return specific;
    if(alien.test(q) && !Object.values(plans).some(plan=>plan.names.test(q)))return null;
    const scope=lookup(q,reference,room);if(!scope)return null;
    const {key,named}=scope,plan=plans[key], history=reference?.labScope===key;
    // A prior authored branch owns generic follow-ups. Only explicit new lab decisions can supersede it.
    if(reference?.rowId && !named && !history && !leak.test(q) && !fairness.test(q) && !choose.test(q) && !unknownSelection.test(q))return null;
    let intent='', text='';
    if(key==='seed' && (named||history) && /(?:하나|한개|한쪽|그거|그게|봉지|봉투|그중|그것)(?:만|를|가|이|라도|라도하나)?(?:통째로)?(?:없어|없으|빠지|빠져|빠졌|사라|잃|날아가|잃어버|잃는)|유실되면|하나날려|하나분실/.test(q)) {
      intent='why';text='남은 두 봉지에 그 특징이 한 번이라도 있으면 지킬 수 있어요. 사라진 봉지에만 있었다면 그 특징은 함께 사라져요. 세 봉지 중 어느 하나가 없어져도 괜찮은지 보려면 한 봉지씩 차례로 빼서 꼭 지키려는 특징이 매번 남는지 확인하세요.';
    } else if(key==='seed' && (named||history) && /더남|뭐가남|무엇이남|남을까|남게돼|더많이살|무사할까|몇개나남/.test(q) && !unknownSelection.test(q)) {
      intent='check';text='처음에 담은 종류가 더 많은지, 한 봉지를 잃은 뒤에도 더 많이 남는지를 비교하고 싶으신가요? 유실 뒤라면 각 조합에서 한 봉지씩 번갈아 빼고 남은 종류를 세세요. 세 경우 중 가장 작은 숫자가 큰 쪽이 최악의 경우에도 더 많이 남겨요.';
    } else if(unknownSelection.test(q) && !/해야|한다면|한다고|어떻게|이유|왜(?:좋|중요)|미리|어디까지/.test(q)) {
      // In a mounted room the real state handler owns all such questions.
      if(plans[room])return null;
      intent='state';text='지금 대화에서는 '+plan.name+'에서 고른 항목이나 제출 기록을 확인할 수 없어요. 실험 2단계를 열어 같은 질문을 하면 현재 기록을 볼 수 있어요. 선택하신 조건을 여기에 적어도 판단 기준을 함께 살펴볼 수 있어요.';
    } else if(leak.test(q) && scopeKnown.has(key))intent='fair';
    else if(fairness.test(q))intent='fair';
    else if(/양자.{0,12}(?:장점|이점|좋|쓴이유|쓰는이유|유리|빠르|빨라|쓰면뭐)|(?:기존보다|고전보다|그냥해도|손으로해도|굳이양자|속도가|속도도|실행시간)|무슨이득|무슨장점/.test(q)){intent='why';text=gains[key];}
    else if((history||named) && /예를들|예시|사례|숫자로보|예로보|예로설명/.test(q)){intent='check';text=examples[key];}
    else if(future.test(q) && !leak.test(q))intent='limit';
    else if((key==='path'||key==='frost') && /더돌|돌면|한바퀴더|많이반복|계속강조|계속반복|반복을늘|강조를늘/.test(q))intent='change';
    else if(limits.test(q) && !/항상.*(?:돌|반복|뽑|늘)|무조건.*(?:늘|돌)/.test(q))intent='limit';
    else if(fresh.test(q))intent='start';
    else if(verify.test(q))intent='check';
    else if(change.test(q) && !/왜.*(?:변|바뀌)|왜.*(?:강조|반복)/.test(q))intent='change';
    else {
      const special=details[key].find(([pattern])=>pattern.test(q));
      if(special)intent=special[1];
      else if(choose.test(q))intent='choose';
      else if(why.test(q))intent='why';
      else if(continuing.test(q) && history)intent=(nextKind[reference.labIntent]||nextKind.start)[0];
      else if(named && /실험|하는거|어떤건|뭔가요|뭐에요|뭐예요|무슨뜻/.test(q))intent='start';
    }
    if(!intent)return null;
    if(!named && !history && !details[key].some(([pattern])=>pattern.test(q)) && !(key===room && (change.test(q)||/위험|실제로추워|더남|없어져/.test(q))) && !fresh.test(q) && !fairness.test(q) && !leak.test(q) && !choose.test(q) && !verify.test(q) && !/이실험|여기|이경우|이결과|이상황/.test(q)) return null;
    if(intent==='horizon')text='내일 영하는 하루의 사건이고, 일주일의 위험은 7일 중 한 번이라도 영하인 사건이에요. 여러 날 추위가 이어질 수 있어서 하루 확률에 7을 그대로 곱할 수 없어요. 7일 내내 영상일 확률을 1에서 빼서 계산해요.';
    if(intent==='zero')text='20주를 뽑아 영하인 주가 0개여도 원래 위험이 0%라는 뜻은 아니에요. 드문 사건은 작은 표본에서 한 번도 안 보일 수 있어요. 같은 조건으로 표본을 늘리고 날씨 모형의 원래 위험과 확인하세요.';
    const next=nextKind[intent]||nextKind.check;
    return {text:text||plan[intent],sources:[{label:'Q-play · '+plan.name+' 연구 노트',href:'#notes/'+key}],link:{label:plan.name+' 열기',href:'#'+key+'/2'},followups:next.map(i=>promptByKind[i]),memory:{topic:plan.topic,labScope:key,labIntent:intent}};
  }
  window.QPlayLabIntents={answer,misconception};
})();
