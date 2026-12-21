(() => {
  'use strict';

  const sources = {
    sampling: ['NIST 통계 핸드북 · 반복 시행과 이항분포', 'https://www.itl.nist.gov/div898/handbook/eda/section3/eda366i.htm'],
    basis: ['IBM Quantum · 측정 기준 바꾸기', 'https://quantum.cloud.ibm.com/docs/en/qiskit/specify-observables-pauli'],
    readout: ['IBM Quantum Learning · 측정 오류와 보정', 'https://quantum.cloud.ibm.com/learning/en/courses/tools-for-quantum-advantage/error-mitigation'],
    single: ['IBM Quantum Learning · 한 큐비트의 상태와 측정', 'https://quantum.cloud.ibm.com/learning/en/courses/basics-of-quantum-information/single-systems/quantum-information'],
    mixture: ['IBM Quantum Learning · 순수 상태와 확률적 혼합', 'https://quantum.cloud.ibm.com/learning/en/courses/general-formulation-of-quantum-information/density-matrices/density-matrix-basics'],
    multiple: ['IBM Quantum Learning · 여러 큐비트의 상태', 'https://quantum.cloud.ibm.com/learning/en/courses/basics-of-quantum-information/multiple-systems/quantum-information'],
    search: ['IBM Quantum Learning · 그로버 탐색', 'https://quantum.cloud.ibm.com/learning/en/modules/computer-science/grovers'],
    optimization: ['Farhi 등 · 양자 근사 최적화 알고리즘과 최대 절단', 'https://arxiv.org/abs/1411.4028'],
    kernel: ['Havlíček 등 · 양자 상태로 유사도를 계산하는 방법', 'https://doi.org/10.1038/s41586-019-0980-2']
  };

  const lessons = [
    {
      slug:'qubit', level:'기초', label:'큐비트와 측정', title:'큐비트 하나에는 어떤 정보가 담길까요?',
      intro:'큐비트는 양자 정보를 나타내는 기본 단위입니다. 빛의 두 편광이나 전자의 두 스핀 상태처럼, 구별할 수 있는 두 상태를 정해 0과 1이라는 이름을 붙입니다.',
      sections:[
        ['결과를 남기는 순간', '0으로 준비한 큐비트를 0과 1을 구별하는 기준으로 읽으면 이상적인 장치에서는 늘 0입니다. 준비 방법을 바꾸면 두 결과가 모두 가능해집니다. 측정 한 번은 둘 중 한 값만 남기고, 그 값 하나로 준비 방법을 알아낼 수는 없습니다.'],
        ['준비와 측정 사이에 있는 것', '양자 게이트는 큐비트의 상태를 바꾸는 조작입니다. 0을 준비하고 하다마드라는 게이트를 한 번 적용하면, 같은 기준에서 0과 1이 각각 절반의 확률로 나옵니다. 준비부터 게이트와 측정까지의 순서를 그린 것이 양자 회로입니다.'],
        ['큐비트 수와 한 번에 얻는 기록', '큐비트 두 개를 각각 읽으면 00, 01, 10, 11 중 한 줄이 기록됩니다. 큐비트가 늘면 가능한 기록의 종류가 늘어납니다. 어떤 기록이 얼마나 자주 나오는지는 여러 큐비트를 함께 어떻게 준비했는지에 달려 있습니다.']
      ],
      example:{caption:'기본 기준에서 모두 측정했을 때', headers:['큐비트 수','가능한 기록 수','한 번의 기록 예'], rows:[['1개','2가지','0'],['2개','4가지','01'],['3개','8가지','110']]},
      question:'반반으로 준비한 큐비트에서 20회 중 9회가 0이었습니다. 0의 이론 확률이 바뀌었을까요?',
      englishQuestions:['I measured a 50/50 qubit 20 times and got 0 nine times. Did the theoretical probability of 0 change?', 'A qubit prepared for equal probabilities gave 9 zeros in 20 shots. Has the theoretical probability of zero changed?'],
      answer:'관측한 비율은 20번 중 9번, 즉 45%입니다. 준비와 측정 방법이 같다면 이론 확률은 여전히 50%입니다. 다음 20번에서는 다른 비율이 나올 수 있습니다.',
      notation:'순수한 한 큐비트의 상태를 |ψ⟩ = α|0⟩ + β|1⟩로 씁니다. |α|²와 |β|²가 이 기준에서 각 결과가 나올 확률이고 둘의 합은 1입니다.',
      lab:'qubit', connection:'큐비트 수에 따라 한 번에 얻는 기록의 길이를 확인할 수 있습니다.', source:'single'
    },
    {
      slug:'shots', level:'기초', label:'측정 횟수와 드문 결과', title:'같은 상태를 여러 번 준비해서 재는 이유는 뭘까요?',
      intro:'측정 한 번은 사건 하나를 기록합니다. 같은 조건에서 준비와 측정을 여러 번 반복하면 특정 결과가 나올 확률을 관측 비율로 추정할 수 있습니다. 회로를 한 번 실행해 기록 하나를 얻는 일을 샷(shot)이라고 합니다.',
      sections:[
        ['관측 비율은 얼마나 흔들릴까요?', '확률이 절반인 결과도 스무 번 중 꼭 열 번 나오지는 않습니다. 서로 독립인 시행에서 측정 횟수를 네 배로 늘리면, 여러 차례 실험했을 때 관측 비율이 흩어지는 폭은 보통 절반으로 줄어듭니다. 특정한 한 묶음의 비율은 잠시 참값에서 더 멀어질 수도 있습니다.'],
        ['보기 드문 결과를 찾는 경우', '어떤 결과가 100번 중 한 번꼴로 나온다고 해 봅시다. 100번을 재면 나온 횟수의 평균은 1이지만, 한 번도 못 볼 확률도 약 37%입니다. 독립적으로 새로 준비한다면 직전 기록이 다음 한 번의 확률을 바꾸지 않습니다.'],
        ['무엇을 반복하는지 먼저 정해요', '첫 측정이 큐비트의 상태를 바꿀 수 있습니다. 같은 큐비트를 준비 없이 연달아 읽는 일과, 같은 상태를 매번 새로 만들어 읽는 일은 서로 다른 질문에 답합니다. 준비 과정이나 장치의 특성이 시간에 따라 바뀌는지도 살펴야 합니다.']
      ],
      example:{caption:'매번 독립적으로 확률 1%인 사건을 관측할 때',headers:['측정 횟수','한 번도 보지 못할 확률'],rows:[['10회','약 90.4%'],['100회','약 36.6%'],['300회','약 4.9%']]},
      question:'확률이 1%인 결과가 앞선 100번 동안 한 번도 나오지 않았습니다. 독립적인 다음 한 번에서 확률은 얼마일까요?',
      englishQuestions:['An outcome with a 1% probability did not occur in 100 independent shots. What is its probability on the next shot?', 'If a 1% event never appeared in 100 independent trials, how likely is it on trial 101?'],
      answer:'다음 한 번에서도 1%입니다. 앞선 100번의 기록은 이미 끝났습니다. 처음부터 독립적인 시행을 더 많이 계획하면 그 전체에서 적어도 한 번 관측할 가능성이 커집니다.',
      notation:'고정된 확률 p를 독립적으로 n번 관측할 때 빈도 추정치의 표준편차는 √[p(1 − p)/n]입니다. 한 번도 관측하지 못할 확률은 (1 − p)ⁿ입니다.',
      lab:'qubit', connection:'같은 준비에서 측정 횟수를 바꾸며 관측 비율의 흔들림을 볼 수 있습니다.', source:'sampling'
    },
    {
      slug:'superposition', level:'기초', label:'중첩과 혼합', title:'같은 반반을 만드는 두 준비법은 어떻게 다를까요?',
      intro:'한 큐비트의 상태에는 0과 1로 읽힐 두 가능성이 함께 담길 수 있습니다. 한 상태 안에서 두 가능성 사이의 관계까지 유지되는 것이 중첩입니다. 매번 서로 다른 상태 중 하나를 무작위로 준비하면 그 모음을 혼합 상태로 나타냅니다.',
      sections:[
        ['같은 확률표가 숨기는 것', '예를 들어 매번 같은 플러스 상태를 준비할 수도 있고, 매번 무작위로 0 또는 1 상태를 골라 준비할 수도 있습니다. 0과 1을 구별하는 기준으로만 읽으면 두 방법 모두 반반입니다. 플러스 상태에서는 두 성분의 상대적인 위상이 일정하여, 뒤이은 조작에서 두 성분이 서로 간섭할 수 있습니다.'],
        ['두 준비법을 구별하는 측정', '하다마드 게이트는 플러스 상태를 0으로 바꿉니다. 똑같은 게이트를 0과 1의 균등 혼합에 적용하면 측정값은 여전히 반반입니다. 따라서 측정 앞에 어떤 조작을 두는지에 따라, 처음에는 같아 보이던 두 준비법이 다른 분포를 만듭니다.'],
        ['어느 기준에서 중첩인지 살펴봐요', '플러스 상태는 0과 1을 기준으로 쓰면 두 성분의 중첩입니다. 플러스와 마이너스를 직접 구별하는 기준을 고르면 그중 한 상태가 됩니다. 그래서 중첩을 이야기할 때에는 기준도 함께 말합니다.']
      ],
      example:{caption:'두 준비법으로 얻는 결과 0의 이론 확률',headers:['준비한 상태','바로 읽기','하다마드 뒤 읽기'],rows:[['0과 1의 균등 혼합','50%','50%'],['플러스 상태','50%','100%']]},
      question:'0과 1을 같은 확률로 섞은 상태와 플러스 상태가 있습니다. 두 상태에 하다마드 게이트를 적용한 뒤 0과 1로 읽으면 어떻게 다를까요?',
      englishQuestions:['How do the outcomes differ if I apply a Hadamard gate to the equal mixture of 0 and 1 and to the plus state, then measure in the computational basis?', 'After a Hadamard and a Z measurement, what distinguishes an equal mixture of zero and one from a plus state?'],
      answer:'이상적인 장치에서 플러스 상태는 항상 0으로 읽힙니다. 0과 1을 균등하게 섞은 상태는 같은 게이트를 거쳐도 0과 1이 반반입니다. 한 번의 결과 0은 양쪽에서 모두 나올 수 있습니다.',
      notation:'|+⟩ = (|0⟩ + |1⟩)/√2입니다. 0과 1의 균등 혼합은 밀도 행렬 ρ = (|0⟩⟨0| + |1⟩⟨1|)/2로 씁니다. 다른 비율이나 다른 상태를 사용한 혼합에서는 간섭이 일부 남을 수도 있습니다.',
      lab:'qubit', connection:'준비한 상태에 조작을 한 번 더 적용했을 때 관측 비율이 어떻게 바뀌는지 볼 수 있습니다.', source:'mixture'
    },
    {
      slug:'interference', level:'기초', label:'위상과 간섭', title:'두 가능성이 만나면 왜 검출 횟수가 달라질까요?',
      intro:'양자역학에서는 같은 결과로 이어지는 여러 가능성을 진폭으로 나타냅니다. 진폭은 크기와 위상을 가진 양입니다. 구별할 수 없는 두 경로의 진폭을 합칠 때, 서로의 위상에 따라 보강하거나 상쇄하는 현상이 간섭입니다.',
      sections:[
        ['화살표 두 개로 보는 위상', '각 진폭을 화살표 하나라고 생각해 보세요. 길이는 크기이고 방향은 위상입니다. 두 화살표의 방향이 비슷하면 합이 길어지고, 크기가 같은 두 화살표가 정반대로 향하면 합은 0이 됩니다. 한 결과를 관측할 확률은 이 합의 길이를 제곱해 얻습니다.'],
        ['한 번에 하나씩 보내도 보이는 무늬', '이상적인 간섭계는 빛이 갈 수 있는 두 경로를 나누고 다시 합칩니다. 경로 길이를 조금 바꾸면 위상차가 달라져 한 검출기가 밝아지는 동안 다른 검출기는 어두워집니다. 광자를 하나씩 보내면 한 사건마다 한 곳에서 검출되지만, 기록을 모으면 두 검출기의 비율이 달라집니다.'],
        ['어느 길로 갔는지 알 수 있다면', '두 경로가 환경이나 측정기에 서로 구별되는 흔적을 남기면, 그 흔적을 따로 구분하지 않고 센 검출 횟수에서는 간섭이 약해질 수 있습니다. 두 경로의 흔적을 완전히 구별할 수 있으면 이 간섭무늬가 사라집니다.']
      ],
      example:{caption:'손실 없는 균형 간섭계의 두 출력 예시',headers:['한 출력에서 두 경로의 관계','그 출력의 검출 확률','다른 출력'],rows:[['같은 방향으로 보강','100%','0%'],['정반대 방향으로 상쇄','0%','100%']]},
      question:'한 검출기로 가는 두 경로의 진폭 크기가 같고 위상이 정반대입니다. 이 검출기에서 광자가 관측될까요?',
      englishQuestions:['Two indistinguishable paths to one detector have equal amplitudes with opposite phases. Can a photon be detected there?', 'What is the detection probability when equal amplitudes from two indistinguishable paths cancel at one detector?'],
      answer:'두 경로만 있고 다른 흔적이나 잡음이 없는 이상적인 조건에서는 확률이 0입니다. 두 진폭을 더한 값이 0이기 때문입니다. 손실 없는 두 출력 장치라면 광자는 다른 출력에서 검출됩니다.',
      notation:'구별되지 않는 두 경로의 진폭이 a와 b일 때 해당 결과의 확률은 |a + b|²입니다. 두 진폭에 똑같이 더한 공통 위상은 이 확률을 바꾸지 않습니다.',
      lab:'qubit', connection:'큐비트의 상대 위상을 바꾸고 다시 합치면 측정 분포가 달라지는 모습을 볼 수 있습니다.', source:'single'
    },
    {
      slug:'basis', level:'응용', label:'측정 기준 고르기', title:'같은 상태인데 측정 방향을 바꾸면 어떻게 될까요?',
      intro:'측정 기준은 장치가 확실히 구별할 수 있는 상태들의 집합입니다. 같은 상태를 준비해도 어떤 기준으로 구별하느냐에 따라 결과의 이름과 확률이 달라집니다.',
      sections:[
        ['같은 상태에 서로 다른 질문을 해요', '한 큐비트의 Z 기준은 0과 1을 구별합니다. X 기준은 플러스와 마이너스를 구별합니다. 같은 플러스 상태를 매번 새로 만들어 Z 기준으로 읽으면 0과 1이 반반이고, X 기준으로 읽으면 늘 플러스입니다.'],
        ['방향은 장치에서 무엇을 뜻할까요?', '빛의 편광에서는 수평·수직을 구별할 수도 있고, 그 축을 45도 돌려 두 대각선 편광을 구별할 수도 있습니다. 전자의 스핀에서는 선택한 축을 따라 두 값을 구별합니다. 각 장치에서 어떤 물리적 설정이 어느 기준에 해당하는지 먼저 정합니다.'],
        ['처음 상태를 비교하려면 새로 준비해요', '처음에 어떤 상태였는지 두 기준으로 비교하려면, 같은 방식으로 준비한 서로 다른 큐비트를 각 기준으로 측정합니다. 한 큐비트를 연달아 측정하면 두 번째 결과에는 첫 측정 뒤의 상태도 반영됩니다.']
      ],
      example:{caption:'이상적인 한 큐비트에 적용한 두 측정 기준',headers:['준비 상태','Z 기준에서 읽기','X 기준에서 읽기'],rows:[['0','항상 0','플러스·마이너스 반반'],['플러스','0과 1 반반','항상 플러스'],['마이너스','0과 1 반반','항상 마이너스']]},
      question:'플러스로 준비한 큐비트를 기본 기준에서 읽어 1이 나왔습니다. 새로 준비한 플러스를 X 기준에서 읽으면 무엇이 나올까요?',
      englishQuestions:['I prepared a plus state and measured 1 in the standard basis. What will I get if I prepare plus again and measure in the X basis?', 'My first plus-state qubit gave 1 in the Z basis. If I prepare a fresh plus state and measure it in X, what will I see?'],
      answer:'이상적인 장치에서는 플러스입니다. 플러스는 X 기준의 두 상태 중 하나라서 확실히 구별됩니다. 첫 번째 큐비트의 Z 측정값은 새로 준비한 두 번째 큐비트의 결과에 영향을 주지 않습니다.',
      notation:'Z 기준은 {|0⟩, |1⟩}, X 기준은 {|+⟩, |−⟩}입니다. |+⟩와 |−⟩에 하다마드를 적용하면 각각 |0⟩와 |1⟩이 되므로, Z 측정기 앞의 게이트로 X 측정을 구현할 수 있습니다.',
      lab:'qubit', connection:'측정 바로 앞의 게이트로 서로 다른 기준을 구현하는 예를 확인할 수 있습니다.', source:'basis'
    },
    {
      slug:'entanglement', level:'응용', label:'두 큐비트의 얽힘', title:'한 쌍이 공유하는 양자 상태란 무엇일까요?',
      intro:'두 입자를 한 쌍으로 준비하면 각각의 측정값은 무작위처럼 보여도 두 값 사이에 일정한 관계가 나타날 수 있습니다. 각 입자에 따로 상태를 주거나 그런 준비법들을 섞어서는 쌍 전체를 설명할 수 없을 때, 두 입자가 얽혀 있다고 합니다.',
      sections:[
        ['각자 읽은 기록과 짝지어 본 기록', '예를 들어 벨 상태의 한 종류에서는 두 사람이 각자의 큐비트를 Z 기준으로 읽으면 각자는 무작위처럼 보이는 0과 1을 받습니다. 나중에 같은 시행끼리 짝지어 보면 두 값은 항상 일치합니다. 매번 00이나 11을 반반 골라 준비해도 이 기준에서 같은 기록을 만듭니다.'],
        ['기준을 함께 바꾸면 차이가 보여요', '같은 방식으로 새 쌍을 준비해 이번에는 두 사람 모두 X 기준으로 측정합니다. 앞의 벨 상태는 플러스끼리 또는 마이너스끼리 일치합니다. 00과 11을 섞은 경우에는 두 부호가 절반만 일치합니다. 어떤 기준에서 어떤 상관이 나타나는지가 두 준비법을 구별할 단서입니다.'],
        ['상관을 보려면 두 기록을 대조해요', '한 사람의 측정값만으로는 상대가 어떤 기준을 선택했는지 읽을 수 없습니다. 두 사람이 나중에 기준과 기록을 교환하여 같은 시행을 짝지을 때 상관을 확인할 수 있습니다.']
      ],
      example:{caption:'두 사람이 같은 기준을 선택했을 때 결과가 일치할 이론 확률',headers:['쌍의 준비 방법','둘 다 Z 기준','둘 다 X 기준'],rows:[['00과 11 중 하나를 반반 선택','100%','50%'],['두 성분의 부호가 같은 벨 상태','100%','100%']]},
      question:'상태를 모르는 장치에서 00과 11만 관측했습니다. 이 기록만으로 얽힘을 확인할 수 있을까요?',
      englishQuestions:['I only observed 00 and 11 from a device with an unknown state. Do those records alone establish entanglement?', 'If an unknown source only gave me 00 and 11, can I prove entanglement from those measurements alone?'],
      answer:'00과 11 중 하나를 무작위로 골라 두 큐비트에 준비해도 같은 기록을 얻습니다. 따라서 이 한 기준의 기록만으로는 얽힘을 판정할 수 없습니다. 다른 기준에서 측정한 상관까지 비교하고 표본의 불확실성도 따져야 합니다.',
      notation:'표에 쓴 벨 상태는 |Φ⁺⟩ = (|00⟩ + |11⟩)/√2입니다. 위의 일치 확률은 이 특정한 상태와 이상적인 측정을 가정합니다.',
      lab:'qubit', connection:'얽힌 쌍과 같은 값을 복사한 쌍에 같은 조작을 했을 때 결과를 비교할 수 있습니다.', source:'multiple'
    },
    {
      slug:'search', level:'응용', label:'그로버 탐색', title:'조건에 맞는 후보를 어떻게 더 자주 읽을까요?',
      intro:'그로버 탐색은 후보의 규칙이나 순서를 활용하기 어려울 때, 조건을 검사하는 연산을 이용해 해를 찾는 양자 알고리즘입니다. 가능한 후보를 같은 진폭으로 준비한 뒤, 조건을 만족하는 후보가 측정될 가능성을 높입니다.',
      sections:[
        ['조건 검사와 진폭 증폭', '먼저 조건을 만족하는 후보의 진폭에만 부호를 바꿉니다. 이 연산을 오라클이라고 합니다. 부호를 바꾸는 것만으로는 확률이 달라지지 않습니다. 이어서 후보들의 진폭을 평균을 기준으로 뒤집으면 간섭이 일어나 표시된 후보 쪽으로 확률이 모일 수 있습니다.'],
        ['반복 횟수가 중요한 이유', '위의 두 연산이 한 번의 그로버 반복입니다. 여덟 후보 중 해가 하나라면 이상적인 장치에서 두 번 반복한 뒤 성공 확률은 약 94.5%입니다. 한 번 더 반복하면 이미 해 쪽으로 모였던 진폭이 다시 퍼지면서 약 33.0%로 내려갑니다.'],
        ['확인을 얼마나 아낄 수 있을까요?', '해가 하나인 큰 비정렬 문제에서 고전적인 순차 탐색은 후보 수에 비례하는 검사가 필요합니다. 같은 조건 검사만 사용할 수 있을 때 그로버 탐색은 대략 후보 수의 제곱근에 비례하는 호출로 해를 높은 확률로 찾습니다. 전체 실행시간을 비교할 때에는 자료 준비, 오라클 구현, 찾은 후보의 검증 비용도 포함해야 합니다.']
      ],
      example:{caption:'후보 여덟 개, 해 한 개에서의 이론값',headers:['그로버 반복','측정한 후보가 해일 확률'],rows:[['0회','12.5%'],['1회','78.1%'],['2회','94.5%'],['3회','33.0%']]},
      question:'그로버 탐색에서 조건에 맞는 후보의 부호만 바꾸고 바로 측정하면, 그 후보가 더 자주 나올까요?',
      englishQuestions:['If a Grover oracle only flips the sign of a marked candidate and I measure immediately, does that candidate become more likely?', 'Does a phase flip alone increase the chance of measuring the marked item in Grover search?'],
      answer:'부호만 바꾸면 진폭의 크기가 그대로이므로 해당 후보의 측정 확률도 그대로입니다. 그다음에 후보들의 진폭을 섞어 간섭을 일으켜야 표시된 후보의 확률이 달라집니다.',
      notation:'균등하게 시작해 N개 중 M개가 조건을 만족하면, k회 그로버 반복 후 성공 확률은 sin²((2k + 1)θ)입니다. 이때 sin²θ = M/N입니다.',
      lab:'path', connection:'후보를 강조하는 횟수와 해를 확인하는 데 든 호출 수를 비교할 수 있습니다.', source:'search'
    },
    {
      slug:'optimization', level:'심화', label:'조합 최적화와 QAOA', title:'후보가 많을 때 좋은 조합은 어떻게 찾을까요?',
      intro:'조합 최적화는 가능한 선택 가운데 정해 둔 점수가 가장 좋은 조합을 찾는 문제입니다. 양자 근사 최적화 알고리즘(QAOA)은 양자 회로로 후보를 뽑고, 고전 컴퓨터로 회로의 설정을 조정합니다.',
      sections:[
        ['먼저 좋은 답의 기준을 세워요', '세 점을 선으로 이어 삼각형을 만들고 각 점을 두 편 중 한쪽에 배정해 봅시다. 서로 다른 편을 연결하는 선 하나마다 1점을 주면, 세 점이 같은 편일 때는 0점이고 한 점만 다른 편이면 2점입니다. 어떤 배정으로도 세 선을 모두 가를 수 없으므로 최댓값은 2점입니다. 이 문제를 최대 절단이라고 합니다.'],
        ['후보의 점수를 회로에 반영해요', 'QAOA에서는 후보의 점수에 따라 그 후보의 위상을 바꾼 다음, 후보들의 진폭을 섞는 조작을 적용합니다. 측정해 얻은 후보들의 평균 점수를 계산하고, 고전 컴퓨터가 위상과 섞기의 세기를 조정해 다시 시도합니다. 조절값이 달라지면 자주 뽑히는 후보도 달라집니다.'],
        ['얻은 후보를 평가하는 방법', '삼각형처럼 작은 문제는 모든 배정을 계산해 최댓값을 확인할 수 있습니다. 큰 문제에서는 알려진 좋은 해, 고전 알고리즘의 해와 비교합니다. 평균 점수와 최적해가 나온 비율은 서로 다른 성과 지표이고, 어느 경우든 총 계산 비용도 함께 살펴야 합니다.']
      ],
      example:{caption:'삼각형의 세 점 A, B, C를 두 편에 배정할 때',headers:['한쪽 편','다른 편','두 편을 잇는 선'],rows:[['A, B, C','비어 있음','0개'],['A','B, C','2개'],['A, B','C','2개']]},
      question:'QAOA에서 어떤 후보가 가장 자주 측정됐습니다. 그것만으로 그 후보가 최적해라고 결론 내릴 수 있을까요?',
      englishQuestions:['If one candidate is sampled most often by QAOA, does that alone prove that it is optimal?', 'Does being the most frequently measured QAOA candidate guarantee the best objective value?'],
      answer:'측정 빈도는 그 회로가 후보를 얼마나 자주 뽑는지 알려줍니다. 후보가 최적해인지는 목적함수의 값으로 판단합니다. 작은 문제라면 모든 후보를 같은 기준으로 채점해 최댓값이나 최솟값과 비교할 수 있습니다.',
      notation:'최대 절단의 이진 변수 xᵢ는 점 i가 속한 편(0 또는 1)을 나타냅니다. 선 (i,j)마다 xᵢ ≠ xⱼ이면 1점을 더합니다. QAOA에서는 비용 연산과 섞기 연산을 p층 적용하고 각 층의 각도를 조절합니다.',
      lab:'dna', connection:'같은 점수표를 사용해 전수 비교가 고른 후보와 회로가 자주 뽑은 후보를 대조할 수 있습니다.', source:'optimization'
    },
    {
      slug:'kernel', level:'심화', label:'양자 커널과 예측', title:'두 데이터를 양자 상태로 바꾸면 어떻게 비교할까요?',
      intro:'두 데이터를 비교할 때 길이를 중요하게 볼지, 모양을 중요하게 볼지에 따라 닮았다는 판단이 달라집니다. 커널은 선택한 특징을 바탕으로 입력 둘의 관계를 수치로 나타냅니다. 양자 커널의 한 방법은 데이터를 각각 양자 상태로 바꾸어 얼마나 겹치는지 재는 것입니다.',
      sections:[
        ['자료를 상태로 바꾸는 규칙', '센서에서 얻은 숫자 하나를 큐비트를 회전시키는 각도로 바꾼다고 해 봅시다. 같은 숫자는 같은 상태가 되고, 다른 숫자는 회전량에 따라 서로 다른 상태가 됩니다. 어떤 값들을 가깝게 취급할지는 이 변환 규칙에 달려 있습니다.'],
        ['겹침을 어떻게 읽을까요?', '두 순수 상태의 겹침을 제곱한 값은 0에서 1 사이입니다. 같은 물리적 상태이면 1이고, 한 번의 적절한 측정으로 완전히 구별할 수 있는 두 상태라면 0입니다. 이상적인 회로에서는 첫 번째 입력의 준비 조작 뒤에 두 번째 입력의 준비 조작을 거꾸로 적용합니다. 처음의 0 상태로 돌아오는 확률이 두 상태의 겹침 제곱입니다.'],
        ['유사도를 예측에 이용할 때', '여러 입력 쌍의 커널 값을 모으면 분류나 회귀에 쓸 수 있습니다. 유사도를 정확히 계산하는 것과, 그 유사도가 실제 과제에 도움이 되는지는 별개의 질문입니다. 학습에 쓰지 않은 자료의 예측 오차와 계산 비용을 같은 조건의 고전 커널과 비교합니다.']
      ],
      example:{caption:'0으로 준비한 기준 상태와 세 상태의 겹침 제곱',headers:['비교할 상태','겹침 제곱'],rows:[['0','1'],['플러스','0.5'],['1','0']]},
      question:'두 입력의 양자 커널 값이 1입니다. 두 입력의 실제 분류 정답도 반드시 같을까요?',
      englishQuestions:['If the quantum fidelity kernel of two inputs equals 1, must they have the same true class label?', 'Does a fidelity kernel value of 1 guarantee that two inputs belong to the same ground-truth class?'],
      answer:'이 커널에서 1은 선택한 변환이 두 입력을 같은 물리적 상태에 대응시켰다는 뜻입니다. 변환 과정에서 분류에 필요한 차이가 사라졌을 수도 있습니다. 실제 정답이 같은지는 별도로 확인해야 합니다.',
      notation:'커널은 특징 공간에서 두 입력의 내적을 계산하는 함수입니다. 순수 상태를 이용한 겹침 커널은 K(x,y) = |⟨φ(y)|φ(x)⟩|²입니다. 한 큐비트의 블로흐 구에서 두 상태 방향 사이의 각도가 θ일 때 K = cos²(θ/2)입니다. 이 간단한 예시는 고전 공식으로도 계산할 수 있습니다.',
      lab:'bloom', connection:'같은 자료에 서로 다른 유사도 규칙을 적용하면 예측이 어떻게 달라지는지 볼 수 있습니다.', source:'kernel'
    },
    {
      slug:'noise', level:'심화', label:'실제 장치의 측정 오류', title:'많이 재면 잘못 읽는 문제도 사라질까요?',
      intro:'양자 장치에서는 상태를 준비할 때, 조작을 가할 때, 결과를 기록할 때 각각 오차가 생길 수 있습니다. 그중 판독 오류는 장치가 측정 결과에 잘못된 이름을 붙여 기록하는 일입니다.',
      sections:[
        ['기록이 흔들리는 두 가지 이유', '매번 0으로 준비해도 판독기가 2% 확률로 1을 적는다고 가정해 봅시다. 실험을 다시 할 때마다 잘못 기록되는 개수는 달라집니다. 횟수를 늘리면 관측 비율의 우연한 흔들림은 작아지지만, 그 비율은 2%에 가까워집니다.'],
        ['오류의 방향을 따로 살펴요', '0을 준비한 뒤 얼마나 자주 1로 기록되는지 재고, 1을 준비한 뒤 얼마나 자주 0으로 기록되는지도 잽니다. 두 오류율은 서로 다를 수 있습니다. 기준이 되는 상태를 얼마나 정확히 준비했는지, 장치의 특성이 측정 중에 변했는지도 함께 점검해야 합니다.'],
        ['보정으로 알 수 있는 것', '판독 특성을 독립적으로 측정해 두면, 수집한 기록 전체에서 원래의 결과 분포를 추정하는 데 활용할 수 있습니다. 기록 하나하나에서 어느 값이 틀렸는지까지 알아내기는 어렵습니다. 보정한 수치에도 추정의 불확실성이 남습니다.']
      ],
      example:{caption:'참값 0을 매번 독립적으로 2% 확률로 잘못 읽는 판독기',headers:['반복 횟수','1로 기록되는 기대 개수','기대 비율'],rows:[['100회','2개','2%'],['1,000회','20개','2%']]},
      question:'항상 0이 나와야 하는 회로의 1,000회 기록에서 1이 18개 나왔습니다. 횟수를 늘리면 잘못 읽힐 비율이 0%가 될까요?',
      englishQuestions:['A circuit that should always return 0 gave 18 ones in 1,000 readings. Will taking more shots bring the readout error rate down to 0%?', 'In 1,000 readouts of a circuit that should always give zero, 18 results were one. Will more readouts reduce the error rate to zero?'],
      answer:'장치가 독립적으로 2% 확률로 0을 1로 잘못 읽는다는 예시에서는, 관측 비율 1.8%가 충분히 많이 측정하면 2% 가까이 모입니다. 실제 장치의 오류 원인과 크기를 추정하려면 이미 알고 있는 상태로 판독 특성을 따로 측정해야 합니다.',
      notation:'각 판독에서 확률 e로 0을 1로 기록하면 n번 중 잘못 적힌 결과의 기대 개수는 n·e입니다. 표의 2%는 계산을 위한 가정입니다.',
      lab:'qubit', connection:'이상적인 판독을 가정한 실험에서, 장치 오류가 없어도 생기는 표본 변동을 볼 수 있습니다.', source:'readout'
    }
  ];

  // Previously published self-checks still route to their own givens and answers.
  const earlierChecks = [
    {
      slug:"shots",
      question:"첫 열 번에 0000이 없었습니다. 열한 번째에는 0000이 나올 가능성이 더 커졌을까요?",
      englishQuestions:["I did not see 0000 in the first ten shots. Is 0000 more likely on the eleventh shot?", "If none of my first 10 measurements gave 0000, are the chances of 0000 higher on shot 11?"],
      answer:"네 큐비트를 독립적으로 반반씩 준비했다면 다음 한 번에도 6.25%입니다. 측정 기회가 늘어나면 전체 기록에서 0000을 한 번이라도 발견할 확률이 커집니다."
    },
    {
      slug:"superposition",
      question:"두 상자에서 바로 읽은 기록만 계속 모으면 어느 쪽이 중첩인지 구별할 수 있을까요?",
      englishQuestions:["If I keep collecting direct measurements from the two boxes, can I tell which box contains the superposition?", "Can measurements in the original basis alone distinguish the mixture in one box from the superposition in the other?"],
      answer:"바로 읽으면 0과 1이 반반인 균등 혼합과 플러스 상태를 비교하고 있습니다. 이 설정에서는 두 상자의 측정 확률이 같습니다. 측정 전에 하다마드를 넣으면 중첩의 두 가능성 사이 관계가 결과 차이로 드러납니다."
    },
    {
      slug:"interference",
      question:"부호를 뒤집기만 하고 바로 측정하면 왜 표시가 드러나지 않을까요?",
      englishQuestions:["Why is the mark invisible if I only flip the sign and measure immediately?", "Why does a direct measurement fail to reveal the mark after I flip the sign of one amplitude?"],
      answer:"바로 읽을 때의 확률은 진폭의 크기로 정해집니다. 부호를 바꿔도 크기는 같습니다. 두 가능성을 다시 합치면 어느 결과에서 진폭이 상쇄되는지가 달라져 표시를 읽을 수 있습니다. 동전 혼합에는 이 상대적인 부호가 담기지 않습니다. 표시를 고전 비트 하나에 별도로 적었다면 그 비트를 읽어서도 표시를 알 수 있습니다."
    },
    {
      slug:"search",
      question:"여덟 경로 중 정답 하나를 두 번 강조해 찾았습니다. 일반 탐색보다 효율적이었다고 하려면 무엇을 더 세어야 할까요?",
      englishQuestions:["I found the one correct route out of eight after two Grover iterations. What else should I count before claiming it was more efficient than classical search?", "I amplified twice and found the one marked path among eight. Which costs must I count to compare it with classical search?"],
      answer:"조건을 표시한 횟수와 측정 결과를 확인한 횟수를 모두 셉니다. 한 번에 실패할 수도 있으므로 같은 확인 예산에서 일반 탐색이 몇 후보를 검사할 수 있는지, 성공할 때까지 평균 몇 번 확인해야 하는지도 비교합니다."
    },
    {
      slug:"optimization",
      question:"옥수수 시험에서 회로가 한 조합을 자주 뽑았습니다. 다음 해 수확량도 가장 정확하게 예측할까요?",
      englishQuestions:["In the maize trial the circuit picked one combination most often. Will it also predict next year's yield most accurately?", "If the circuit favors a particular pair of maize trial sites, does that guarantee the most accurate yield forecast for the following year?"],
      answer:"회로에 넣은 점수는 과거 환경을 얼마나 잘 대표하는지 나타냅니다. 다음 해 수확량에 얼마나 가까운지는 따로 남겨 둔 해의 수확량으로 채점해야 합니다. 같은 후보를 균등하게 골랐을 때의 평균 오차를 함께 보면, 좋은 예측이 대표성 점수를 잘 따른 결과인지 따져 볼 수 있습니다."
    },
    {
      slug:"kernel",
      question:"겨울 추위만 보고 예측했다가 봄 온기도 넣었습니다. 봄 정보가 도움이 됐는지 알려면 무엇을 비교할까요?",
      englishQuestions:["I first predicted flowering using winter cold, then added spring warmth. What should I compare to find out whether the spring data helped?", "How do I test whether adding spring warmth to a winter-only cherry blossom forecast improved it?"],
      answer:"같은 목표 연도의 관측일을 기준으로 두 예측의 오차를 비교합니다. 한 해에서 줄었다면 그해에는 도움이 됐습니다. 일반적으로 도움이 되는지는 여러 해를 따로 남겨 검증해야 합니다."
    }
  ];

  // Use literal image names so the offline builder can embed both layouts.
  const figures = {
    qubit: {
      wide:'learn-qubit.webp', narrow:'learn-qubit-small.webp', height:636, narrowHeight:561,
      title:'한 번의 측정이 남기는 기록',
      caption:'H는 하다마드 게이트입니다. 위에서는 측정 한 번으로 1을 얻었습니다. 아래의 여덟 자리는 같은 준비와 측정을 여덟 번 반복해 얻을 수 있는 한 예입니다.',
      alt:'0으로 준비한 큐비트가 H 게이트를 지나 측정기에 들어갑니다. 한 번 읽은 결과는 1이고, 여덟 번을 새로 준비한 기록 예는 10010111입니다.'
    },
    shots: {
      wide:'learn-shots.webp', narrow:'learn-shots-small.webp', height:654, narrowHeight:729,
      title:'반복을 늘리면 관측 비율의 흔들림이 줄어요',
      caption:'이론 확률 50%를 중심으로 관측 비율의 표준편차 한 배를 양옆에 표시했습니다. 실험을 네 배로 늘릴 때마다 막대의 폭이 절반이 됩니다. 실제 비율은 표시된 범위를 벗어날 수도 있습니다.',
      alt:'결과 확률이 50%인 독립 시행에서 관측 비율의 표준편차는 25회일 때 10%포인트, 100회일 때 5%포인트, 400회일 때 2.5%포인트입니다.'
    },
    superposition: {
      wide:'learn-superposition.webp', narrow:'learn-superposition-small.webp', height:654, narrowHeight:1608,
      title:'측정 전에 같은 하다마드 게이트를 적용하면',
      caption:'두 준비법은 Z 기준에서 같은 확률을 보입니다. 하다마드 뒤에 같은 기준으로 읽으면 균등 혼합은 그대로 반반인 반면, 플러스 상태에서는 0만 나옵니다.',
      alt:'0과 1의 균등 혼합과 플러스 상태의 측정 확률을 나란히 그린 그림입니다. 하다마드 게이트 뒤에는 혼합에서 0과 1이 반반이고, 플러스 상태에서는 0이 100%입니다.'
    },
    interference: {
      wide:'learn-interference.webp', narrow:'learn-interference-small.webp', height:660, narrowHeight:1557,
      title:'한 검출기에 이르는 두 경로의 진폭',
      caption:'두 경로에서 같은 크기의 진폭이 들어오는 균형 간섭계입니다. 이 출력에서 두 기여의 위상이 같으면 보강되고, 180도 차이가 나면 상쇄됩니다.',
      alt:'손실 없는 균형 간섭계의 한 검출기에 이르는 진폭 두 개를 화살표로 표시했습니다. 두 화살표가 같은 방향일 때 검출 확률은 100%이고, 정반대 방향이면 0%입니다.'
    },
    basis: {
      wide:'learn-basis.webp', narrow:'learn-basis-small.webp', height:654, narrowHeight:705,
      title:'하나의 준비법, 두 가지 측정 기준',
      caption:'두 갈래는 별개의 실험입니다. 매번 플러스 상태를 새로 준비하고 Z 기준으로 묻거나 X 기준으로 묻습니다. 어느 기준을 고르느냐에 따라 가능한 답이 달라집니다.',
      alt:'플러스 상태로 준비한 큐비트를 Z 기준에서 읽으면 0 또는 1이 각각 50%입니다. 같은 상태를 새로 준비해 X 기준에서 읽으면 플러스가 100%입니다.'
    },
    entanglement: {
      wide:'learn-entanglement.webp', narrow:'learn-entanglement-small.webp', height:756, narrowHeight:1491,
      title:'두 큐비트의 결과가 일치할 확률',
      caption:'두 큐비트를 모두 Z 기준으로 읽으면 두 준비법에서 측정값이 늘 일치합니다. 둘 다 X 기준으로 읽으면 벨 플러스 상태는 여전히 일치하지만, 00과 11을 균등하게 섞은 쌍은 절반만 일치합니다.',
      alt:'두 측정값의 일치 확률을 비교한 막대그래프입니다. Z 기준에서는 벨 플러스 상태와 00·11의 균등 혼합이 모두 100%입니다. X 기준에서는 각각 100%와 50%입니다.'
    },
    search: {
      wide:'learn-search.webp', narrow:'learn-search-small.webp', height:675, narrowHeight:612,
      title:'반복 횟수와 해를 찾을 확률',
      caption:'여덟 후보 중 하나가 해인 이상적인 그로버 탐색입니다. 한 번 반복할 때마다 조건에 맞는 후보의 위상을 바꾸고 모든 후보의 진폭을 섞습니다.',
      alt:'여덟 후보 중 하나가 해인 이상적인 그로버 탐색에서 0회, 1회, 2회, 3회 반복한 뒤의 성공 확률은 각각 12.5%, 78.1%, 94.5%, 33.0%입니다.'
    },
    optimization: {
      wide:'learn-optimization.webp', narrow:'learn-optimization-small.webp', height:717, narrowHeight:714,
      title:'두 편 사이를 잇는 선을 얼마나 많이 만들 수 있을까요?',
      caption:'선으로 연결한 세 점을 두 편으로 나눈 예입니다. 세 점이 같은 편에 있으면 양편을 잇는 선은 0개입니다. A만 반대편에 두면 A와 B, A와 C를 잇는 두 선을 셀 수 있습니다.',
      alt:'삼각형의 세 점 A, B, C를 모두 같은 편에 놓으면 두 편 사이의 선은 0개입니다. A와 B·C를 서로 반대편에 놓으면 두 선이 양편 사이를 이어 최대 점수 2를 얻습니다.'
    },
    kernel: {
      wide:'learn-kernel.webp', narrow:'learn-kernel-small.webp', height:663, narrowHeight:630,
      title:'기준 상태와 이루는 각도에 따른 겹침',
      caption:'블로흐 구는 한 큐비트의 순수 상태를 구 표면의 방향으로 나타냅니다. 0과 같은 방향인 상태는 겹침 제곱이 1이고, 직각인 플러스 상태는 0.5, 맞은편의 1 상태는 0입니다.',
      alt:'0 상태를 기준으로 세 방향을 비교한 그림입니다. 블로흐 구에서 0도, 90도, 180도 떨어진 상태는 각각 0, 플러스, 1이며 기준 상태와의 겹침 제곱은 각각 1, 0.5, 0입니다.'
    },
    noise: {
      wide:'learn-noise.webp', narrow:'learn-noise-small.webp', height:645, narrowHeight:840,
      title:'틀린 기록의 개수와 비율을 따로 보세요',
      caption:'점 하나는 판독 한 번입니다. 가위표는 0을 1로 잘못 적은 자리입니다. 그림은 100번 중 두 번 틀린 한 예이며, 같은 판독기를 다시 쓰면 가위표의 위치와 개수가 달라질 수 있습니다.',
      alt:'확률 2%로 0을 1로 읽는 가상 판독기에서 100번의 기록 예 가운데 두 곳에 가위표가 있습니다. 잘못 읽는 횟수의 기댓값은 100번에서 2개, 1,000번에서 20개입니다.'
    }
  };

  function chapterFigure(slug) {
    const figure = figures[slug];
    return `<figure class="learn-visual">
      <picture>
        <source media="(max-width: 480px)" srcset="${figure.narrow}" width="900" height="${figure.narrowHeight}">
        <img src="${figure.wide}" width="1290" height="${figure.height}" alt="${figure.alt}" loading="lazy" decoding="async">
      </picture>
      <figcaption><strong>${figure.title}</strong><p>${figure.caption}</p></figcaption>
    </figure>`;
  }

  const levels = ['기초','응용','심화'];
  const number = i => String(i + 1).padStart(2, '0');
  const labNames = new Map(window.QPlayCatalog.map(item => [item.id, item.title]));

  function outline(current) {
    return levels.map(level => `<section class="learn-level"><h3>${level}</h3><ol>${lessons.map((lesson,i) => {
      if (lesson.level !== level) return '';
      return `<li><a href="#learn/${lesson.slug}"${lesson === current ? ' aria-current="page"' : ''}><span aria-hidden="true">${number(i)}</span>${lesson.label}</a></li>`;
    }).join('')}</ol></section>`).join('');
  }

  function catalogue(headingId) {
    const groups = levels.map(level => {
      const items = lessons.filter(lesson => lesson.level === level);
      const rows = items.map(lesson => {
        return `<li><a href="#learn/${lesson.slug}">
          <span class="learn-number">${number(lessons.indexOf(lesson))}장</span>
          <span class="learn-entry"><strong>${lesson.label}</strong><span>${lesson.title}</span></span>
        </a></li>`;
      }).join('');
      return `<section class="learn-group"><h2>${level}<small>${items.length}장</small></h2><ol>${rows}</ol></section>`;
    }).join('');
    return `<header class="learn-catalogue-head">
        <h1 id="${headingId}" class="info-title" tabindex="-1">양자 개념 학습 <span>전체 ${lessons.length}장</span></h1>
        <p>기초부터 순서대로 읽거나, 궁금한 질문을 골라 보세요.</p>
      </header>
      <nav class="learn-catalogue" aria-label="개념 학습 전체 목차">${groups}</nav>`;
  }

  function chapterLink(lesson, label) {
    return `<a class="learn-neighbor" href="#learn/${lesson.slug}"><span>${label}</span><strong>${lesson.label}</strong></a>`;
  }

  function chapter(current, index, staticPage) {
    const example = current.example;
    const [source, url] = sources[current.source];
    const titleId = staticPage ? 'read-title-' + current.slug : 'learn-title';
    const mainHeading = staticPage ? 'h2' : 'h1';
    const subHeading = staticPage ? 'h3' : 'h2';
    const articleAnchor = staticPage ? `id="learn/${current.slug}" data-lesson="${current.slug}"` : '';
    const labName = labNames.get(current.lab);
    const labLink = staticPage
      ? `<span class="learn-lab-name">${labName}</span>`
      : `<a href="#${current.lab}" class="learn-lab-link">${labName}</a>`;
    return `<article class="learn-article" ${articleAnchor} aria-labelledby="${titleId}">
        <header class="learn-head"><p class="learn-meta"><span>${current.level}</span><span>${index+1} / ${lessons.length}장</span><span>${current.label}</span></p>
          <${mainHeading} id="${titleId}" class="info-title" tabindex="-1">${current.title}</${mainHeading}><p class="learn-deck">${current.intro}</p></header>
        ${current.sections.map(([title,description], sectionIndex) => `<section class="learn-prose"><${subHeading}>${title}</${subHeading}><p>${description}</p></section>${sectionIndex === 0 ? chapterFigure(current.slug) : ''}`).join('')}
        <div class="learn-example"><table><caption>${example.caption}</caption><thead><tr>${example.headers.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead>
          <tbody>${example.rows.map(row=>`<tr><th scope="row">${row[0]}</th>${row.slice(1).map(value=>`<td>${value}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
        <section class="learn-check"><${subHeading}>스스로 확인하기</${subHeading}><p>${current.question}</p><details><summary>해설 보기</summary><p>${current.answer}</p></details></section>
        <details class="ref-notes learn-notes"><summary>참고사항 · 수식과 출처</summary><p>${current.notation}</p><a class="source-link" href="${url}" target="_blank" rel="noopener noreferrer">${source}</a></details>
        <aside class="learn-to-lab" aria-label="관련 체험"><${subHeading}>이 개념을 체험하려면</${subHeading}><p>${current.connection}</p><div>${labLink}</div></aside>
        <nav class="learn-pages" aria-label="학습 글 이동">${index>0 ? chapterLink(lessons[index-1],'이전 글') : ''}${index<lessons.length-1 ? chapterLink(lessons[index+1],'다음 글') : '<a class="learn-neighbor" href="#learn"><span>다시 읽기</span><strong>개념 학습 목차</strong></a>'}</nav>
        ${staticPage ? '<a href="#learn" class="text-link">전체 목차로</a>' : ''}
      </article>`;
  }

  function renderStatic() {
    return catalogue('learn-static-title') + lessons.map((item,i) => chapter(item,i,true)).join('\n');
  }

  // A worked answer belongs to the full exercise, including its givens.
  // Keep numbers, negation, units, and operations intact when matching it.
  function exerciseKey(text) {
    return text.normalize('NFKC').toLowerCase().trim()
      .replace(/^(?:혹시\s+|개념\s*학습\s*(?:질문|문제)\s*[:：]\s*)/u, '')
      .replace(/(?<=\d),(?=\d{3}(?:\D|$))/gu, '')
      .replace(/(?<=\d)\s+(?=\d)/gu, '_')
      .replace(/\s+/gu, '')
      .replace(/(?<!\d)\.|\.(?!\d)|[?!。？！]/gu, '')
      .replace(/(\d+)번(?!째)/gu, '$1회')
      .replace(/(?:나왔습니다|나왔어요)/gu, '나왔다')
      .replace(/(?:없었습니다|없었어요)/gu, '없었다')
      .replace(/(?:관측했습니다|관측했어요)/gu, '관측했다')
      .replace(/을까요$/u, '을까')
      .replace(/올까요$/u, '올까')
      .replace(/(?:할수있을까|할수있나요|할수있어)$/u, '할수있을까')
      .replace(/(?:될까요|돼요|되나요)$/u, '될까');
  }

  const exercises = [...lessons, ...earlierChecks];
  const exercisesByQuestion = new Map(exercises.map(exercise => [exerciseKey(exercise.question), exercise]));
  // Match the whole worked question. Dropping numbers, negation or basis
  // names can silently turn another exercise into one with different givens.
  function englishExerciseKey(question) {
    return question.normalize('NFKC').toLowerCase().replace(/[’‘]/gu, "'")
      .replace(/(?<=\d),(?=\d{3}(?:\D|$))/gu, '')
      .replace(/[?!.,]+$/gu, '').replace(/,/gu, ' ').replace(/\s+/gu, ' ').trim();
  }
  const exercisesByEnglish = new Map(exercises.flatMap(lesson =>
    lesson.englishQuestions.map(form => [englishExerciseKey(form), lesson.question])));
  function koreanQuestionForEnglish(question) {
    if (typeof question !== 'string') return null;
    return exercisesByEnglish.get(englishExerciseKey(question)) || null;
  }
  function matchTutorQuestion(question) {
    if (typeof question !== 'string') return null;
    const equivalent = koreanQuestionForEnglish(question) || question;
    const exercise = exercisesByQuestion.get(exerciseKey(equivalent));
    if (!exercise) return null;
    const lesson = lessons.find(item => item.slug === exercise.slug);
    const topic = ({search:'grover', optimization:'qaoa'})[lesson.slug] || lesson.slug;
    return {
      text:exercise.answer,
      memory:{topic},
      link:{label:lesson.label, href:'#learn/' + lesson.slug},
      followups:['더 쉽게 설명해 주세요', '다른 예를 들어 주세요']
    };
  }

  function render(root, slug) {
    const current = lessons.find(item => item.slug === slug);
    if (!current) {
      root.innerHTML = '<div class="learn-intro"><a class="back" href="#home">체험실 홈</a></div>' + catalogue('learn-title');
      return {slug:null, title:'양자 개념 학습', heading:root.querySelector('#learn-title')};
    }
    const index = lessons.indexOf(current);
    const menu = outline(current);
    root.innerHTML = `<div class="learn-intro"><a class="back" href="#learn">개념 학습 전체 목차</a></div>
      <div class="learn-layout">
        <aside class="learn-side">
          <div class="learn-desktop"><h2>양자 개념 학습</h2><nav aria-label="개념 학습 목차">${menu}</nav></div>
          <details class="learn-mobile"><summary><span>학습 목차</span><b>${number(index)} · ${current.label}</b></summary><nav aria-label="개념 학습 목차">${menu}</nav></details>
        </aside>
        ${chapter(current, index, false)}
      </div>`;
    return {slug:current.slug, title:current.label, heading:root.querySelector('#learn-title'),
      chat:{label:'개념 학습 · ' + current.label, summary:current.intro, question:current.question, answer:current.answer}};
  }

  window.QPlayLearn = {render, renderStatic, matchTutorQuestion, koreanQuestionForEnglish, chapterCount:lessons.length,
    chapters:lessons.map(({slug,label}) => ({slug,label}))};
})();
