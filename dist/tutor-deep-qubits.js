(() => {
  'use strict';

  // Conceptual walks and worked questions. Numerical cases are derived locally
  // from their stated assumptions; none of these records are observed site data.
  const rows = [];
  const learn = 'https://quantum.cloud.ibm.com/learning/en/courses/';
  const single = {label:'IBM Quantum Learning · 한 양자계의 상태와 연산', href:learn+'basics-of-quantum-information/single-systems/quantum-information'};
  const multi = {label:'IBM Quantum Learning · 여러 큐비트와 측정', href:learn+'basics-of-quantum-information/multiple-systems/quantum-information'};
  const mixed = {label:'IBM Quantum Learning · 밀도 행렬과 혼합 상태', href:learn+'general-formulation-of-quantum-information/density-matrices/density-matrix-basics'};
  const stats = {label:'OpenStax · 이항분포와 표본 변동', href:'https://openstax.org/books/introductory-statistics-2e/pages/4-3-binomial-distribution'};
  const light = {label:'OpenStax · 두 경로의 위상과 간섭', href:'https://openstax.org/books/university-physics-volume-3/pages/3-2-mathematics-of-interference'};
  let kind = 'concept';
  const id = suffix => 'qb-'+suffix;
  const pct = x => {
    const percent=x*100;
    if(percent>0 && (percent<0.0001 || (percent>99.9999 && percent<100))) return Number(percent.toPrecision(10))+'%';
    return Number(percent.toFixed(4))+'%';
  };
  const fmt = x => String(Number(x.toFixed(4)));
  function add(suffix, topic, [q,en], a, sources, links={}, variants=[], output=rows, rowKind=kind) {
    const next = Object.fromEntries(Object.entries(links).map(([intent,target])=>[intent,id(target)]));
    output.push({id:id(suffix),topic,q,en,a,sources,variants,next,kind:rowKind});
  }

  // Each named turn is independently answerable, even if the visitor enters
  // half way through a conversation. Generic follow-ups can take these edges.
  const lessons = [
    ['blind', [single,mixed], [
      ['mixture',['봉투 속 큐비트가 중첩인지 동전으로 섞은 상태인지 어떻게 알아봐요?', "How can I tell whether the qubit in the envelope was prepared in a superposition or by randomly choosing 0 or 1 with a coin?"],'두 준비법의 기본 기준 결과가 똑같이 반반이라면 봉투를 한 번 열어 0이나 1을 보는 것만으로는 구별하기 어려워요. 같은 방법으로 새 큐비트를 여러 개 준비해 일부는 기본 기준, 일부는 플러스·마이너스 기준으로 읽어 보세요.','중첩이랑 반반 섞은 거를 직접 구별해 보고 싶어요.'],
      ['basis',['중첩과 동전 혼합을 가를 때 왜 플러스·마이너스 기준을 쓰나요?', "Why use the plus/minus basis to distinguish a superposition from a mixture prepared with a coin?"],'0과 1을 같은 부호로 포갠 플러스 상태는 그 기준에서 플러스가 확실합니다. 동전으로 0 또는 1을 반반 골랐다면 두 준비 모두 그 기준에서 반반이어서 전체에서도 플러스와 마이너스가 섞여요.','중첩인지 알아보려면 왜 옆으로 읽어?'],
      ['plusminus',['플러스·마이너스 기준을 장치에서 바로 읽을 수 없으면 어떻게 하죠?', "What if my device cannot measure directly in the plus/minus basis?"],'기본 기준 판독만 있는 장치라면 측정 직전에 하다마드 게이트를 한 번 넣어요. 그러면 플러스는 0, 마이너스는 1로 바뀌므로 기본 판독의 두 숫자로 이전 기준의 두 결과를 구분할 수 있어요.','플러스 기준 측정을 하다마드로 대신할 수 있어?'],
      ['measurement',['중첩 판별용 큐비트를 먼저 0·1로 읽고 나서 H를 걸면 될까요?', "Can I measure the qubit in the 0/1 basis before applying H to test for a superposition?"],'먼저 기본 기준으로 읽으면 그 표본은 나온 0이나 1로 준비된 셈이에요. 그 뒤의 H와 판독은 둘 다 반반이어서 이전 중첩의 상대 부호 정보를 이 순서에서는 되찾기 어려워요. 처음 상태를 새로 준비할 때 H를 먼저 넣어야 해요.'],
      ['shots',['플러스가 세 번 연속 나오면 동전 혼합을 완전히 제외할 수 있나요?', "If I get plus three times in a row, can I rule out the mixture prepared with a coin?"],'반반 혼합을 매번 독립적으로 새로 준비했다면 플러스 세 번 연속도 8번 중 1번꼴로 가능해요. 이상적인 순수 플러스는 세 번 모두 플러스이지만, 이 기록만으로 두 준비 방법 중 하나를 단정할 수는 없어요.'],
      ['phase',['플러스 판별 실험에서 준비한 상태의 상대 부호를 반대로 바꾸면요?', "What happens if I reverse the relative sign of the state in the plus-state test?"],'0과 1 성분 사이의 부호만 반대로 하면 마이너스 상태예요. 판별용 H를 거쳐 기본 기준으로 측정하면 이상적으로 매번 1입니다. 같은 반반 분포를 보였던 두 준비가 다른 결과로 갈라집니다.'],
      ['mixture',['플러스와 마이너스까지 같은 비율로 무작위 준비하면 0·1 반반 혼합과 구분돼요?', "Can I distinguish an equal random mixture of plus and minus from an equal mixture of 0 and 1?"],'플러스와 마이너스의 반반 혼합은 0과 1의 반반 혼합과 같은 밀도 행렬을 가져요. 어느 쪽 후보를 골랐는지 알려주는 별도 기록 없이 큐비트만 측정한다면, 다른 기준을 골라도 두 방식의 결과 분포가 같습니다.']
    ]],
    ['twins',[multi,mixed],[
      ['entanglement',['두 큐비트가 매번 같은 숫자를 내면 바로 얽힌 쌍인가요?', "If two qubits always give the same number, does that prove they are entangled?"],'동전을 던져 00 또는 11을 준비해도 기본 기준에서 매번 같은 숫자가 나와요. 두 경우를 구분하려면 새 쌍들을 준비해서 읽는 기준을 함께 바꾸고 쌍별 결과를 비교해야 해요.'],
      ['correlation',['00과 11을 동전으로 고른 쌍을 둘 다 X 기준으로 읽으면 어떻게 되나요?', "What happens if I use a coin to pick 00 or 11 and then measure both qubits in the X basis?"],'기본 상태 00이나 11은 각각 두 자리의 곱 상태예요. 둘을 따로 X 기준으로 읽으면 각 자리가 독립적으로 반반이라, 같은 기호와 다른 기호가 각각 절반씩 나와요.'],
      ['entanglement',['00·11을 같은 부호로 포갠 벨 상태는 왜 X 기준에서도 짝이 맞아요?', "Why do the qubits in an equal same-sign Bell superposition of 00 and 11 also match in the X basis?"],'두 큐비트의 X 기준을 플러스와 마이너스로 쓰면 그 상태에는 플러스·플러스와 마이너스·마이너스 두 성분만 남아요. 서로 다른 기호로 가는 성분들은 진폭의 부호가 반대라 서로 지워집니다.'],
      ['phase',['같은 숫자를 내는 벨 쌍에서 한 큐비트에만 Z를 넣으면 어떻게 확인하죠?', "How can I detect a Z gate applied to just one qubit of a Bell pair whose bits match?"],'00과 11 사이의 상대 부호가 바뀌므로 기본 기준으로는 변화가 보이지 않아요. 두 큐비트를 모두 X 기준으로 읽으면 전에는 두 기호가 같았는데, 이제는 반드시 서로 달라져요.'],
      ['measurement',['벨 쌍에서 하나는 Z, 하나는 X 기준으로 읽어도 짝을 예측할 수 있나요?', "If I measure one qubit of a Bell pair in Z and the other in X, can I predict its partner's outcome?"],'00·11을 같은 부호로 포갠 쌍에서 첫째의 Z 결과를 알면 둘째의 기본 상태를 알 수 있어요. 그러나 둘째를 X 기준으로 읽으면 그 기본 상태에서 플러스와 마이너스가 반반이므로 이번 두 기록 사이의 짝은 예측할 수 없어요.'],
      ['correlation',['얽힌 쌍을 각각 다른 연구실에서 읽을 때 한쪽 기록만으로 기준 변경을 알아요?', "Can a lab measuring one half of an entangled pair tell from its own records that the distant lab changed basis?"],'한 연구실의 기록은 이 벨 쌍에서 기본 기준이든 X 기준이든 반반이에요. 반대쪽이 기준을 바꾼 효과는 양쪽의 결과와 사용한 기준을 나중에 한 쌍씩 맞춰야 확인할 수 있어요.'],
      ['entanglement',['벨 쌍 측정에서 기록을 다른 시행끼리 섞으면 어떤 정보가 사라져요?', "What information is lost if I shuffle Bell measurement records between trials?"],'각 연구실에서 0과 1이 반반이라는 집계는 남아요. 하지만 한 쌍에서 나온 두 숫자가 서로 같았는지 달랐는지는 의도적인 재배열로 사라질 수 있어요. 그래서 측정 기준과 쌍의 시행 번호를 같이 기록해요.']
    ]],
    ['undo',[single,multi],[
      ['rewind',['회로를 되감는다는 말은 컴퓨터에 적힌 측정 숫자도 취소한다는 뜻인가요?', "Does undoing a quantum circuit also erase the measurement result recorded on the computer?"],'실험에서 되감는 대상은 측정 전에 적용한 가역 게이트들이에요. 역게이트를 거꾸로 차례대로 적용하면 입력 상태를 되찾아요. 따로 저장한 측정 숫자는 기록을 지워도 측정 전의 간섭을 복구해 주지 않아요.'],
      ['circuit',['H 다음 X를 쓴 회로를 되감을 때 어느 게이트부터 풀어야 하나요?', "If I applied H and then X, which gate should I undo first?"],'마지막으로 쓴 X부터 되돌리고 그다음 H를 풀어요. X와 H의 역게이트는 각각 자신이므로 회로 전체는 H, X, X, H 순서가 됩니다. 가운데 X 두 번이 사라진 뒤 남은 H 두 번도 취소돼요.'],
      ['gate',['H와 X를 처음 썼던 순서대로 되풀이하면 입력 0도 복구되나요?', "Can I recover the input 0 by repeating H and X in the same order as before?"],'0에서 H, X, H, X 순서로 실행해 보세요. 첫 H가 만든 플러스 상태는 첫 X 뒤에도 플러스예요. 다음 H로 0이 된 뒤 마지막 X가 1로 뒤집으므로 복구에 실패합니다.'],
      ['measurement',['H와 역 H 사이에 기본 측정을 넣고 그 기록을 버리면 되감기가 복원되나요?', "If I measure in the computational basis between H and its inverse and discard the record, will the circuit still undo itself?"],'첫 H 뒤 플러스 상태를 기본 기준으로 읽은 뒤 기록을 버리면 0과 1이 반반인 혼합 상태가 됩니다. 각 경우에 역 H를 걸어도 마지막 기본 판독은 반반이에요. 기록을 삭제하는 일과 중간에 읽지 않는 일은 결과가 달라요.'],
      ['basis',['플러스 상태를 중간에 X 기준으로 측정해도 마지막 H가 0으로 돌려보내요?', "If I measure a plus state in the X basis partway through, does the final H still return it to 0?"],'이상적인 비파괴적 사영 측정이라면 플러스 상태는 이미 X 기준에서 플러스로 정해져 있어요. 그 기준으로 읽고 유지한 상태에 H를 걸면 다시 0을 얻어요. 중간 측정의 기준과 입력 상태가 맞았는지가 중요해요.'],
      ['noise',['이상적으로 0인 되감기 회로에서 가끔 1을 봤다면 무엇부터 비교하죠?', "What should I compare first if an uncomputed circuit that should ideally give 0 sometimes gives 1?"],'같은 장치에서 아무 게이트 없이 0을 준비하고 읽은 기준 회로와, H 두 번을 넣고 읽은 회로의 빈도를 비교하세요. 차이가 반복해서 보이면 게이트 과정도 살펴볼 수 있어요. 준비·판독·게이트 오류 원인을 구분하려면 추가 조건이 필요해요.']
    ]],
    ['rare',[single,stats],[
      ['shots',['네 큐비트를 반반으로 준비했는데 표에 1111이 한 번도 없으면 오류인가요?', "Is it a mistake if none of my measurements shows 1111 after preparing four fifty-fifty qubits?"],'네 자리가 서로 독립이고 반반이면 한 번에 1111을 볼 확률은 16분의 1이에요. 적은 횟수에서는 그 결과가 빠진 표도 자연스러워요. 몇 번 새로 준비했는지 알면 한 번도 못 볼 가능성을 계산할 수 있어요.'],
      ['shots',['네 독립 큐비트에서 16번 읽으면 1111을 꼭 한 번 보나요?', "If I measure four independent fair qubits 16 times, am I guaranteed to see 1111 once?"],'평균 횟수는 16×1/16인 한 번이지만, 16번 모두 피할 확률은 (15/16)의 16제곱으로 약 35.61%예요. 기대 횟수 1은 매번 꼭 한 번이라는 약속이 아닙니다.'],
      ['shots',['1111을 한 번이라도 볼 가능성을 95% 이상으로 만들려면 몇 번 준비해요?', "How many independent preparations of four fair qubits give at least a 95% chance of seeing 1111 at least once?"],'독립인 반반 네 큐비트의 조건이라면 47번이에요. 46번 모두 빗나갈 확률은 5%보다 조금 크고 47번 모두 빗나갈 확률은 약 4.82%입니다. 시행을 늘려도 한 번 보는 것이 보장되지는 않아요.'],
      ['measurement',['네 큐비트를 새로 준비하지 않고 47번 연달아 읽어도 1111을 볼 기회가 늘어요?', "If I keep the same four qubits and measure them 47 times without preparing them again, do I get more chances to see 1111?"],'이상적 사영 측정에서 첫 기본 판독이 0101이고 중간 조작이 없다면 같은 표본은 계속 0101로 읽혀요. 47번이라는 계산은 매번 네 큐비트를 독립적으로 처음부터 준비한다는 조건에서만 적용돼요.'],
      ['entanglement',['네 자리 모두 같은 숫자만 나오는 얽힌 상태라면 1111을 기다리는 시간이 달라져요?', "Does the wait for 1111 change in an entangled state where all four bits always match?"],'0000과 1111에 확률이 반반인 상태라면 새로 준비할 때마다 1111이 나올 확률은 1/2예요. 5번 안에 한 번이라도 볼 확률은 1−(1/2)의 5제곱인 96.875%입니다. 자리 수가 같아도 준비 상태가 기다리는 시간을 바꿔요.'],
      ['qubit',['네 자리 측정 결과를 모르고 각 자리의 비율만 반반이라고 알면 1111 확률을 계산해요?', "Can I calculate the probability of 1111 from four fifty-fifty marginal frequencies without knowing their joint outcomes?"],'자리별 반반만으로는 함께 나오는 패턴을 결정할 수 없어요. 독립인 네 자리라면 6.25%, 모두 같은 쌍을 확장한 예라면 50%예요. 한 시행의 네 숫자를 한 줄로 보관해 전체 분포를 확인하세요.']
    ]],
    ['cal',[mixed,stats],[
      ['noise',['장치 판독에서 0을 1로 읽는 오류와 1을 0으로 읽는 오류는 같다고 봐도 돼요?', "Can I assume the readout error rate from 0 to 1 equals the rate from 1 to 0?"],'장치에 따라 두 방향의 오류율이 다를 수 있어요. 0으로 준비한 기준 실험과 1로 준비한 기준 실험을 따로 반복해서 잘못 읽힌 비율을 비교해요. 준비 오류까지 섞여 있다면 그 점을 고려해야 해요.'],
      ['noise',['0을 1로 10%, 1을 0으로 20% 잘못 읽으면 반반 입력이 어떻게 보여요?', "If the readout flips 0 to 1 in 10% of cases and 1 to 0 in 20%, what will a fifty-fifty input look like?"],'준비 단계에서 1이 절반이면 1을 올바로 읽는 몫은 0.5×0.8, 0을 1로 잘못 읽는 몫은 0.5×0.1이에요. 둘을 더하면 기록에 남는 1은 평균 45%입니다.'],
      ['measurement',['판독 오류를 교정하면 방금 얻은 1 하나가 원래 0이었는지 맞힐 수 있나요?', "After readout correction, can I tell whether the particular 1 I just saw was originally a 0?"],'오류 모형으로 많은 기록의 빈도를 보정할 수 있어요. 그러나 방금의 1 한 개는 실제 1을 제대로 읽은 경우와 실제 0을 잘못 읽은 경우 모두에서 나올 수 있어, 보정만으로 개별 정답을 확정하지 못해요.'],
      ['shots',['교정용 0을 열 번 읽어 오류 0개가 나오면 판독 오류율이 정확히 0이에요?', "If ten calibration measurements of a prepared 0 give no errors, is the readout error rate exactly zero?"],'열 번의 기록에서 추정한 오류 비율은 0%예요. 실제 오류율이 5%라 해도 독립 열 번 모두 옳게 읽을 확률은 0.95의 10제곱으로 약 59.87%입니다. 오류가 드물수록 더 많은 기준 표본이 필요해요.'],
      ['noise',['기준 실험에서 판독이 동전 던지기처럼 반반이면 교정으로 0과 1을 다시 나눌 수 있어요?', "Can calibration separate 0 and 1 again if both reference inputs give the same fifty-fifty readout?"],'실제 0과 실제 1이 모두 똑같은 판독 분포를 낸다면 기록에는 두 준비를 구분할 정보가 사라져요. 교정에 쓸 두 기준 분포가 서로 떨어져 있어야 입력의 빈도를 안정적으로 추정할 수 있어요.'],
      ['advantage',['양자와 고전을 비교할 때 판독을 고친 결과만 내도 괜찮아요?', "When comparing quantum and classical methods, is it enough to report only the corrected quantum readout?"],'보정 전·후 빈도와 보정용 실행 횟수를 함께 제시하면 얼마나 달라졌는지 볼 수 있어요. 실제 시간이나 자원 사용량을 비교하려면 보정 데이터를 얻는 비용도 같은 기준에 포함해요.']
    ]],
    ['paths',[single,light],[
      ['interference',['길 두 개를 겹치면 왜 한 출구는 밝아지고 다른 출구는 어두워요?', "When two paths recombine, why does one output get brighter while the other gets darker?"],'두 길이 같은 출구로 오는 구별되지 않는 대안이면 그 출구의 진폭을 먼저 더해요. 상대 부호가 같은 출구에서는 더해지고 반대인 출구에서는 줄어들어요. 이상적인 손실 없는 장치에서는 두 출구의 확률 합이 여전히 1이에요.'],
      ['phase',['간섭 장치에서 두 길 모두에 같은 위상을 더하면 왜 무늬가 그대로죠?', "Why does adding the same phase to both paths leave the interference pattern unchanged?"],'두 진폭이 함께 같은 만큼 돌아가면 서로 벌어진 위상 차이는 그대로예요. 한 출구에서 더한 진폭 전체의 방향만 바뀌고 길이는 유지돼서 검출 확률과 간섭 무늬가 그대로 남아요.'],
      ['amplitude',['두 길의 세기가 9 대 1이면 반대 위상에서 어두운 출구가 완전히 비어요?', "If the intensities of the two paths are in a 9 to 1 ratio, does the dark output go completely dark at opposite phases?"],'두 길로 간 확률이 90%와 10%이면 진폭 크기는 제곱근을 취해 3 대 1이에요. 균형 잡힌 재결합기에서 가장 어두운 출구의 확률은 (√0.9−√0.1)의 제곱을 2로 나눈 20%예요. 위상이 반대여도 크기가 달라 완전히 사라지지 않아요.'],
      ['measurement',['간섭 실험에서 어느 길인지 기록했는데 그 파일만 지우면 무늬가 다시 생겨요?', "If I recorded which path a particle took, can deleting the file alone restore the interference fringes?"],'서로 구별되는 경로 표지가 물리적으로 남으면 출력만 모아 볼 때 간섭이 약해져요. 기록 파일 삭제는 그 표지와 경로의 상관관계를 풀어 주지 않습니다. 표지를 어떤 기준으로 읽고 결과별로 묶는지도 살펴봐야 해요.'],
      ['shots',['간섭 무늬는 한 입자의 밝은 줄로 바로 보이나요?', "Does a single detected particle immediately reveal a bright interference fringe?"],'한 입자는 검출기에서 한 번의 점으로 기록돼요. 한 개씩 같은 조건에서 보낸 많은 점을 모으면 점이 자주 찍히는 곳과 드물게 찍히는 곳이 구분되어 무늬가 드러납니다.'],
      ['mixture',['간섭계의 위상이 시행마다 0도와 180도로 반반 바뀌면 어떤 집계가 나와요?', "What happens to the counts if the interferometer phase switches equally often between 0 and 180 degrees across trials?"],'각 위상에서는 이상적인 균형 간섭계의 서로 다른 한 출구로 집중됩니다. 위상 정보를 버리고 합치면 출구는 반반이에요. 시행마다 쓴 위상 설정을 같이 기록하면 두 무늬를 따로 확인할 수 있습니다.']
    ]]
  ];
  for (const [name,sources,turns] of lessons) {
    turns.forEach(([topic,q,a,variant],index)=>{
      const nxt = n => name+'-'+Math.min(n,turns.length-1);
      const links = {};
      if(index+1<turns.length){links.detail=nxt(index+1);links.why=nxt(index+1);}
      if(index+2<turns.length) links.change=nxt(index+2);
      if(index+3<turns.length) links.check=nxt(index+3);
      add(name+'-'+index,topic,q,a,sources,links,variant?[variant]:[]);
    });
  }

  // “Why?” for an authored turn leads to its own explanation. “More detail”
  // continues the teaching sequence; these two requests do different work.
  const reasons = {
    blind:[
      [['왜 기본 기준만 측정하면 플러스 상태와 반반 혼합을 놓치나요?', "Why can't measurements in the computational basis alone distinguish the plus state from a fifty-fifty mixture?"],'기본 판독은 0과 1이 나온 비율을 보여줘요. 플러스 중첩과 0·1 반반 혼합에서는 그 두 비율이 같지만, 진폭을 다시 합치면 결과가 달라집니다. 기본 기준 통계에는 그 합친 효과를 볼 단계가 빠져 있어요.'],
      [['동전으로 준비한 0과 1이 왜 각각 X 기준에서 반반인가요?', "Why does each of the states 0 and 1 prepared by tossing a coin give fifty-fifty outcomes in the X basis?"],'0도 1도 X 기준으로 쓰면 플러스와 마이너스 성분의 크기가 같아요. 0과 1 사이에는 부호 차이가 있지만 X 판독 확률에는 크기의 제곱만 들어가서 두 기본 상태가 각각 반반을 냅니다.'],
      [['H 하나가 왜 플러스와 마이너스 기호를 숫자 0과 1로 바꾸나요?', "Why does one H gate convert plus and minus into 0 and 1?"],'H는 플러스의 두 성분을 0 출구에서 더하고 1 출구에서 빼요. 결과적으로 0 쪽만 남죠. 마이너스에서는 두 성분의 부호가 반대이므로 같은 게이트가 반대로 1 쪽만 남깁니다.'],
      [['기본 판독을 먼저 한 표본에서는 왜 나중에 H를 걸어도 예전 상대 부호를 몰라요?', "Why can't applying H after a computational-basis measurement recover the original relative sign of that sample?"],'기본 판독 직후 남은 상태는 결과에 해당하는 0 또는 1이에요. 처음 플러스였든 마이너스였든 같은 0이라는 결과 뒤의 상태는 같아요. 그 표본에 나중에 H를 거는 것만으로 두 과거를 가를 수는 없어요.'],
      [['반반 혼합이 플러스를 세 번 연속 낼 확률은 왜 8분의 1이죠?', "Why is the chance of getting plus three times in a row one eighth for an equal mixture?"],'새로 준비하는 한 번마다 플러스의 확률이 1/2이고 세 시행이 독립이에요. 첫째도 플러스, 둘째도 플러스, 셋째도 플러스라는 세 조건을 모두 만족할 확률은 1/2을 세 번 곱한 1/8입니다.'],
      [['중첩의 상대 부호가 플러스에서 마이너스로 바뀌면 어떤 진폭이 지워지나요?', "Which amplitude cancels when I change the relative sign of the superposition from plus to minus in this test?"],'둘 다 기본 기준에서는 두 진폭의 크기가 같아요. 마이너스 상태에 H를 걸어 0으로 가는 두 기여를 더하면 부호가 반대여서 사라지고, 1로 가는 두 기여는 같은 방향이라 남습니다.'],
      [['서로 다른 혼합 준비법이 왜 같은 큐비트 측정 통계를 만들 수 있어요?', "Why can different ways of preparing a mixture yield exactly the same qubit measurement statistics?"],'혼합 상태의 측정 확률은 구성 상태들의 확률을 준비 비율로 평균 낸 값이에요. 플러스·마이너스를 반반 평균 내면 두 상태의 간섭 항이 상쇄돼서, 0·1을 반반 평균 냈을 때와 모든 측정 확률이 일치해요.']
    ],
    twins:[
      [['왜 기본 기준의 00과 11 기록만으로는 얽힘을 확인하기 어려워요?', "Why can't I confirm entanglement just by seeing 00 and 11 in the computational basis?"],'같은 동전값을 두 자리에 옮기는 고전적인 준비법도 00·11 반반을 만들 수 있어요. 이 준비법과 순수한 벨 쌍은 기록의 같은 부분을 공유해요. 다른 기준의 결과를 조사하면 상대 위상을 보존한 쪽의 특징이 드러나요.'],
      [['고전적으로 준비한 00·11 쌍에서는 X 기준 짝짓기가 왜 절반이에요?', "Why do the two X results match half the time for a classically prepared mixture of 00 and 11?"],'00을 준비하든 11을 준비하든 각각은 두 기본 상태의 곱이에요. X 기준에서는 각 기호가 반반이므로 플러스·플러스, 플러스·마이너스, 마이너스·플러스, 마이너스·마이너스 네 쌍이 같은 확률입니다. 같은 기호인 두 쌍을 합하면 절반이에요.'],
      [['플러스형 벨 쌍에서 X 기준 플러스·마이너스의 확률이 왜 0이죠?', "Why is the probability of plus on the first qubit and minus on the second zero in the X basis of a Phi-plus Bell pair?"],'00 성분에서 그 조합으로 가는 진폭과 11 성분에서 그 조합으로 가는 진폭은 크기가 같고 부호가 반대예요. 어느 성분인지 알려주는 표지가 없으므로 두 진폭을 더한 뒤 제곱해요. 합이 0이라 그 조합은 나오지 않아요.'],
      [['한쪽에 Z를 쓴 벨 쌍의 X 기준 일치율이 왜 뒤집혀요?', "Why does applying Z to one qubit of a Bell pair reverse whether the X outcomes match?"],'Z가 00 쪽은 그대로 두고 11 진폭만 반대로 바꿔요. 그래서 전에는 같은 기호로 가며 보강되던 기여가 이제 상쇄되고, 서로 다른 기호로 가며 상쇄되던 기여는 보강됩니다.'],
      [['벨 쌍의 첫 Z 결과를 알면서도 둘째 X 결과가 반반인 이유는요?', "Why is the second qubit's X outcome still fifty-fifty if I know the first qubit's Z outcome in a Bell pair?"],'예를 들어 첫째가 Z 기준 0이면 둘째는 기본 상태 0이에요. 이 상태를 X 기준으로 전개하면 플러스와 마이너스 성분의 크기가 같아요. 1인 경우도 마찬가지라 첫 숫자를 알아도 둘째 X 기호의 확률은 달라지지 않아요.'],
      [['벨 쌍의 한쪽 연구실에는 왜 다른 연구실의 기준 선택이 보이지 않죠?', "Why can't one lab read the other lab's choice of measurement basis from its half of a Bell pair?"],'상대 결과를 받지 않은 상태에서는 가능한 상대 결과를 전부 합쳐야 해요. 그 합을 내면 이 벨 쌍의 내 큐비트는 반반 혼합으로 보이고, 상대가 골랐던 측정 축의 정보가 내 비율에 남지 않아요.'],
      [['벨 실험에서 각 장치의 히스토그램 두 개보다 왜 시행 번호가 중요하죠?', "Why do I need matching trial numbers instead of just the two separate histograms in a Bell experiment?"],'00·11만 반반인 자료와 01·10만 반반인 자료를 비교해 보세요. 양쪽 히스토그램은 둘 다 반반이라 똑같지만, 같은 시행의 두 숫자를 붙이면 앞은 매번 같고 뒤는 매번 달라요.']
    ],
    undo:[
      [['회로에서 역게이트는 왜 측정한 숫자까지 되돌릴 수 없어요?', "Why can't an inverse gate reverse the number that has already been measured?"],'가역 게이트는 입력 상태마다 구별되는 출력 상태를 줘서 거꾸로 가는 연산이 있어요. 반면 기본 측정 결과가 0이라는 한 숫자는 서로 다른 여러 중첩에서 나올 수 있어, 그 숫자 하나로 과거 입력을 유일하게 정할 수 없어요.'],
      [['왜 H 다음 X인 회로를 되감을 때 X부터 없애나요?', "Why undo X first when reversing a circuit that applied H and then X?"],'현재 출력에 바로 작용한 것은 마지막 X예요. 이를 먼저 풀어야 H가 끝난 직후 상태가 되고 그때 H를 풀 수 있어요. 신호 경로를 끝에서 거슬러가 가장 가까운 조작부터 상쇄한다고 보면 됩니다.'],
      [['H와 X는 각각 두 번이면 풀리는데 왜 H·X·H·X는 안 풀려요?', "Both H and X undo themselves when repeated. Why doesn't the sequence H, X, H, X cancel?"],'같은 게이트들이 붙어 있어야 서로 상쇄할 수 있어요. H와 X는 일반적으로 순서를 맞바꾸면 같은 연산이 아니므로, 사이에 놓인 다른 게이트를 건너뛰어 H끼리 또는 X끼리 묶을 수 없어요.'],
      [['중간 Z 기준 판독 뒤 기록을 보지 않아도 되감기가 달라지는 이유는요?', "Why does an intermediate Z-basis readout change uncomputation even when I ignore its result?"],'장치가 어느 기본 성분이었는지 구별하는 상호작용을 이미 했어요. 우리가 표시된 숫자를 읽지 않아도 출력만 모으면 조건별 상태의 확률을 평균 내게 되어, 원래 두 성분 사이의 간섭 효과가 사라집니다.'],
      [['플러스 상태는 왜 X 기준 사영 측정에 의해 다른 상태로 바뀌지 않아요?', "Why does an ideal projective measurement in the X basis leave the plus state unchanged?"],'플러스는 X 기준에서 나올 수 있는 두 상태 중 하나예요. 이상적 사영 측정의 플러스 결과는 원래 상태를 플러스 방향으로 사영하는데, 이미 그 방향이라 상태가 그대로 남아요.'],
      [['되감기 회로를 점검할 때 왜 게이트 없는 기준 회로도 재요?', "Why measure a reference circuit with no gates when checking an uncomputation experiment?"],'게이트 없는 회로도 0을 준비하고 실제 장치로 판독해요. 두 실험에 공통인 준비·판독 단계에서 나온 오류를 대략 파악해야, 게이트를 넣은 뒤 추가로 커진 오차를 따로 논의할 수 있어요.']
    ],
    rare:[
      [['1111이 한 번도 안 나온 표의 가능성은 왜 시행 횟수에 따라 달라요?', "Why does the probability of seeing no 1111 results depend on the number of trials?"],'네 독립 반반 큐비트에서 한 시행이 1111을 비킬 확률은 15/16이에요. 같은 준비를 여러 번 독립적으로 하면 계속 비켜야 그 행이 비어서, 15/16을 시행 횟수만큼 곱한 값으로 빈 표의 가능성이 줄어요.'],
      [['기대 횟수가 1인데 왜 1111을 못 본 묶음이 흔해요?', "Why is it common to miss 1111 entirely when its expected count is one?"],'여러 묶음에서 나온 횟수를 평균 내면 0회, 1회, 2회 이상이 모두 섞여요. 예를 들어 0회인 묶음과 2회인 묶음만 평균 내도 1회입니다. 기대 횟수는 개별 묶음들 사이의 차이를 없애지 않아요.'],
      [['희귀한 1111을 찾을 때 왜 발생 확률 대신 놓칠 확률을 계산해요?', "Why calculate the probability of missing a rare 1111 when I want the probability of seeing it at least once?"],'한 번 이상은 정확히 1회, 2회, 3회 등 여러 경우를 합친 사건이에요. 그 반대는 한 번도 못 보는 한 경우여서 간단합니다. 독립이라면 모두 놓칠 확률을 먼저 구해 1에서 빼면 원하는 답이 돼요.'],
      [['같은 네 큐비트를 계속 읽으면 왜 1111 발생이 독립 시행이 아니죠?', "Why aren't successive measurements of the same four qubits independent attempts to get 1111?"],'첫 이상적 Z 판독은 그 표본을 얻은 문자열에 해당하는 상태로 둡니다. 게이트 없이 다시 읽으면 첫 결과가 다음 결과를 완전히 예측해요. 독립 시행 계산은 매번 원래의 반반 네 큐비트를 새로 만드는 과정에 적용됩니다.'],
      [['네 큐비트가 함께 움직이면 1111 확률이 왜 독립 곱보다 커질 수 있어요?', "Why can the probability of 1111 exceed the independent product when all four qubits are correlated?"],'모두 같은 기록만 주는 GHZ 예에서는 첫 자리가 1인 시행을 고르면 뒤 세 자리도 모두 1이에요. 독립 준비처럼 매 자리에서 다시 1/2을 곱할 이유가 없어서 전체 1111 확률은 첫 자리의 1 확률과 같습니다.'],
      [['큐비트별 반반 빈도를 곱하려면 왜 독립 조건을 따로 알아야 해요?', "Why must I establish independence before multiplying the four individual fifty-fifty frequencies?"],'첫째가 1이라는 조건을 건 뒤에도 나머지 자리의 전체 확률이 어떻게 바뀌는지를 알아야 해요. 서로 독립이면 조건 전과 같아 곱셈이 가능해요. 같이 움직이는 자리들에는 한 자리의 전체 평균을 그대로 잇달아 쓸 수 없어요.']
    ],
    cal:[
      [['두 방향의 판독 오류율을 따로 얻으려면 왜 0과 1을 각각 준비하죠?', "Why prepare both 0 and 1 separately to measure the two directions of readout error?"],'0을 준비한 묶음의 실수는 0을 1로 읽는 오류만 보여줘요. 1을 준비한 묶음은 반대 방향의 실수를 보여줘요. 준비가 충분히 잘 알려졌을 때 두 비율을 분리해서 추정할 수 있어요.'],
      [['반반 입력을 비대칭 오류로 읽으면 왜 비율이 45%까지 내려가요?', "How can asymmetric readout errors reduce the fraction of recorded ones from an equal mixture to 45%?"],'실제 1의 절반 중 20%가 0으로 새어 전체에서 10%포인트를 잃어요. 실제 0의 절반 중 10%는 잘못 1로 들어와 5%포인트를 얻습니다. 원래 50%에서 순손실 5%포인트를 빼면 45%예요.'],
      [['판독 오류율을 정확히 알아도 왜 개별 기록의 정답은 불확실하죠?', "Why is the true value of an individual readout uncertain even if its error rates are precisely known?"],'예를 들어 실제 1과 실제 0이 모두 일정한 확률로 판독 1을 만들 수 있으면, 판독 결과 1만 읽고 그 출발점을 하나로 정할 수 없어요. 모형이 알려주는 것은 가능한 원인의 확률과 여러 시행의 분포예요.'],
      [['오류가 한 번도 없었던 열 번의 교정 결과에도 왜 불확실성이 남아요?', "Why is there still uncertainty after ten calibration trials without a single error?"],'측정마다 오류를 낼 가능성이 작으면 오류가 모두 빗나가는 묶음도 흔해요. 열 번 동안 관측한 오류 수가 0이라는 사실은 정확한 기록이고, 실제 오류율이 0인지 작은 양수인지는 그 기록만으로 구분하기 어렵습니다.'],
      [['두 준비가 같은 판독 분포를 내면 왜 역보정 식을 풀 수 없어요?', "Why can't I invert the calibration when the two prepared states produce identical readout distributions?"],'입력에서 0과 1의 비율을 어떻게 섞든 출력 분포가 똑같이 나와요. 한 출력에 여러 입력 비율이 모두 맞으므로, 어떤 비율이 원래 입력이었는지 정하는 연립식에 독립적인 조건이 모자라요.'],
      [['보정까지 한 양자 실험에서 왜 보정 횟수도 자원으로 세나요?', "Why count calibration runs among the resources used by a corrected quantum experiment?"],'기준 상태들을 준비하고 오류율을 재는 동안에도 장치 시간과 반복 시행이 들어가요. 같은 정확도 목표에서 필요한 총 자원을 비교하려면 문제 계산에 쓴 실행과 보정에 쓴 실행을 모두 집계해야 해요.']
    ],
    paths:[
      [['두 길의 어느 쪽인지 모를 때 출구 확률을 왜 진폭부터 더해 구하나요?', "Why add the amplitudes before calculating an output probability when the two paths are indistinguishable?"],'같은 최종 상태로 가는 구별되지 않는 두 경로에는 한 출구의 진폭을 이루는 두 기여가 있어요. 그 합의 크기를 제곱하면 각 경로 세기와 둘 사이 부호·위상의 교차항이 생겨요. 바로 그 교차항이 확률이 밝아지거나 어두워지는 부분입니다.'],
      [['전체 위상을 돌려도 간섭 강도가 같다는 말을 두 화살표로 설명해 줄래요?', "Can you use two arrows to show why rotating a global phase leaves the interference intensity unchanged?"],'두 진폭을 화살표로 그리고 꼬리와 머리를 이어 더해 보세요. 두 화살표를 동시에 같은 각도만큼 돌리면 합을 나타내는 화살표도 함께 돌지만 길이는 그대로예요. 검출 확률은 그 합의 길이를 제곱한 값입니다.'],
      [['빛의 세기가 9 대 1이면 왜 진폭 크기 비는 3 대 1인가요?', "Why does a 9 to 1 intensity ratio correspond to a 3 to 1 amplitude ratio?"],'같은 표기에서 세기나 검출 확률은 진폭 크기의 제곱에 비례해요. 따라서 세기 비 9 대 1에서 각각 제곱근을 취하면 진폭 크기 비가 3 대 1이에요. 상쇄 여부를 계산할 때는 이 진폭 비를 사용합니다.'],
      [['경로 기록을 삭제하는 일과 경로 정보를 물리적으로 지우는 일은 왜 달라요?', "How does deleting a path record differ from physically erasing which-path information?"],'검출기 메모리 외에 빛의 편광이나 주변 환경에도 어느 길인지 알려주는 표지가 남을 수 있어요. 파일을 지워도 그 표지와 경로의 물리적 연결은 그대로일 수 있어서, 출력 확률의 간섭 항을 되살리는 조작이 되지는 않아요.'],
      [['한 번씩 보낸 입자들도 왜 모으면 간섭 줄무늬가 생겨요?', "Why do interference fringes build up even when particles are sent one at a time?"],'동일한 준비·경로·검출 배치라면 매번 같은 위치별 검출 확률을 따릅니다. 한 번의 점은 하나의 표본이고, 수많은 점을 모으면 그 확률이 높은 위치가 더 짙어져 간섭 무늬가 나타나요.'],
      [['간섭 출구에 반반이 기록되면 왜 위상이 안정됐는지도 따로 봐야 해요?', "Why should I check phase stability when the two outputs of an interferometer have equal counts?"],'반반 집계는 한 설정에서 정말 반반이거나, 서로 반대인 두 위상 설정이 번갈아 한쪽 출구를 전부 택한 결과일 수도 있어요. 시행별 위상 설정과 결과를 함께 보관하면 이 두 경우를 구분할 단서가 생깁니다.']
    ]
  };
  for(const [name,sources,turns] of lessons) {
    if(reasons[name].length!==turns.length) throw Error('Missing follow-up explanation for '+name);
    reasons[name].forEach(([q,a],i)=>{
      const parent=rows.find(row=>row.id===id(name+'-'+i));
      const reason=name+'-reason-'+i;
      parent.next.why=id(reason);
      const links={compare:name+'-'+i};
      if(i+1<turns.length) links.detail=name+'-'+(i+1);
      if(i+2<turns.length) links.change=name+'-'+(i+2);
      add(reason,turns[i][0],q,a,sources,links);
    });
  }
  kind = 'worked';

  // Independent binary registers. A pattern is ordered; an event such as
  // “exactly one 1” sums all compatible patterns, which is a separate question.
  function independentRows(n,rate) {
    const result = [];
    const put = (suffix,topic,q,a,sources,links,variants=[]) => add(suffix,topic,q,a,sources,links,variants,result,'worked');
    const p = rate/100, zero = 1-p, all = p**n, eachOne = p*zero**(n-1), one = n*eachOne;
    const mark = 'ind-'+n+'-'+rate, to = t=>mark+'-'+t;
    const prefix = '각각 1이 '+rate+'%인 독립 큐비트 '+n+'개에서 ';
    const head = n+'자리를 서로 독립적으로 새로 준비하고 자리마다 1이 '+rate+'%일 때, ';
    const target = '1'.repeat(n), first = '1'+'0'.repeat(n-1);
    const contextEn = 'I have '+n+' independent qubit'+(n===1?'':'s')+', each with a '+rate+'% chance of measuring 1. ';
    put(to('all'),'qubit',[prefix+target+'이 한 번에 나올 확률은요?', contextEn+'What is the probability of measuring '+target+' in one shot?'],head+target+'은 모든 자리가 1인 한 가지 문자열이에요. '+rate+'%를 '+n+'번 곱하면 한 번의 확률은 '+pct(all)+'입니다.',[multi],{compare:to('one'),why:to('given'),check:to('repeat'),change:to('flip')},[n+'큐비트가 각각 독립이고 1이 '+rate+'%면 '+target+'은 몇 퍼센트야?']);
    put(to('given'),'measurement',[prefix+'첫 자리가 이미 1이라면 나머지 자리도 전부 1일 확률은요?', contextEn+'If the first bit is already known to be 1, what is the chance that every remaining bit is also 1?'],p===0 ? head+'첫 자리가 1인 시행은 모형상 일어날 수 없어요. 이 조건에 들어갈 확률이 0이므로 그 안에서 나머지가 전부 1일 조건부 확률은 정의되지 않아요.' : n===1 ? head+'첫 자리가 곧 전체 문자열이에요. 그 자리가 이미 1이라고 확인한 조건에서는 전체가 1일 확률은 100%이고 남은 자리는 없습니다.' : head+'첫 자리가 1임을 확인한 조건에서는 아직 모르는 '+(n-1)+'자리만 곱해요. 나머지가 모두 1일 확률은 '+pct(p**(n-1))+'이고, 첫 자리까지 측정하기 전 '+target+'의 확률은 '+pct(all)+'였어요.',[multi],{compare:to('all'),change:to('flip'),detail:to('pattern')});
    put(to('one'),'qubit',[prefix+'어느 자리든 딱 하나만 1일 확률은요?', contextEn+'What is the probability of measuring exactly one 1 anywhere in the register?'],head+'어느 자리가 유일한 1인지에 따라 '+n+'가지 문자열이 해당돼요. 각 확률 '+pct(eachOne)+'을 모두 더하면 딱 한 자리가 1일 확률은 '+pct(one)+'예요.',[multi,stats],{why:to('pattern'),compare:to('all'),change:to('flip')});
    put(to('pattern'),'amplitude',[prefix+'지정한 순서 '+first+' 하나만 나올 확률은요?', contextEn+'What is the probability of the particular ordered bit string '+first+'?'],head+first+' 한 줄은 첫 자리에 1, 뒤의 '+(n-1)+'자리에 0이 필요해요. '+rate+'%와 나머지 자리의 0 확률 '+(100-rate)+'%를 곱하면 '+pct(eachOne)+'입니다. 1의 위치를 자유롭게 고를 때는 '+pct(one)+'예요.',[multi],{compare:to('one'),why:to('given'),change:to('flip')});
    put(to('flip'),'xgate',[prefix+'첫 자리만 X로 뒤집고 '+target+'을 읽을 확률은요?', contextEn+'If I apply X only to the first qubit, what is the chance of reading '+target+'?'],head+'첫 자리의 X는 그 자리의 0 확률 '+(100-rate)+'%를 새 1 확률로 옮겨요. 뒤 '+(n-1)+'자리는 각각 '+rate+'%라서 이제 '+target+'의 확률은 '+pct(zero*p**(n-1))+'입니다.',[multi,single],{compare:to('all'),check:to('repeat'),detail:to('given')});
    put(to('repeat'),'shots',[prefix+'새로 20번 준비하면 '+target+'이 적어도 한 번 나올 가능성은요?', contextEn+'If I prepare the register independently 20 times, what is the chance of getting '+target+' at least once?'],head+'한 번에 '+target+'이 나올 확률은 '+pct(all)+'예요. 20번 연속 비켜갈 확률을 1에서 빼면 한 번 이상 등장할 확률은 '+pct(-Math.expm1(20*Math.log1p(-all)))+'입니다. 20번은 새로 준비하는 독립 시행이라고 가정했어요.',[multi,stats],{why:to('all'),compare:to('given'),change:to('flip')});
    return result;
  }
  for (const n of [2,3,4]) for (const rate of [10,20,25,40,50,60,75,80,90]) rows.push(...independentRows(n,rate));
  // Used for uncatalogued probabilities and register sizes in the same
  // model, so a visitor's changed probability uses the published formulas.
  window.QPlayBuildIndependentQubitRows = independentRows;

  // One-qubit interferometer. V is measured fringe visibility for an unbiased
  // two-output interferometer; V alone does not identify the cause of lost contrast.
  const phases=[0,30,45,60,90,120,135,150,180];
  for (const vPercent of [40,70,100]) for(const phi of phases) {
    const v = vPercent/100, radians = phi*Math.PI/180;
    const p = (1+v*Math.cos(radians))/2, rotated = (1+v*Math.cos(radians+Math.PI/2))/2;
    const mark = 'int-'+vPercent+'-'+phi, to=t=>mark+'-'+t;
    const setup='두 출구가 균형 잡힌 간섭계에서 가시도 '+vPercent+'%, 위상차 '+phi+'도일 때 ';
    const lead='가시도 '+vPercent+'%, 위상차 '+phi+'도인 균형 간섭계에서 ';
    const contextEn = 'In a balanced two-output interferometer, the visibility is '+vPercent+'% and the phase difference is '+phi+'°. ';
    add(to('port'),'interference',[setup+'밝은 쪽으로 정한 A 출구 확률은요?', contextEn+'What is the detection probability at output A, the bright port at zero phase difference?'],lead+'A는 위상차 0도에서 최대가 되는 출구예요. A의 확률은 1/2에 가시도와 위상차 코사인의 곱을 절반만큼 더한 값으로, 여기서는 '+pct(p)+'입니다.',[single,light],{why:to('range'),change:to('quarter'),compare:to('other'),check:to('count')});
    add(to('other'),'interference',[setup+'B 출구 확률과 A·B의 차이는요?', contextEn+'What is the probability at output B, and how much larger or smaller is the probability at A than at B?'],lead+'손실 없는 두 출구의 확률을 합하면 100%예요. B는 '+pct(1-p)+', A는 '+pct(p)+'이고 A에서 B를 뺀 차이는 '+fmt((2*p-1)*100)+'%포인트입니다.',[single,light],{why:to('port'),change:to('quarter'),check:to('count')});
    add(to('quarter'),'phase',[setup+'상대 위상을 90도 더 돌리면 A 출구가 어떻게 변해요?', contextEn+'How does the probability at A change if I add 90 degrees to the relative phase?'],lead+'한 길의 상대 위상을 90도 더하면 위상차는 '+(phi+90)+'도예요. 같은 재결합 조건에서 A 확률은 '+pct(p)+'에서 '+pct(rotated)+'로 바뀝니다. 두 길에 동시에 같은 위상을 더하면 이 변화는 생기지 않아요.',[single,light],{compare:to('other'),why:to('port'),detail:to('range')});
    add(to('range'),'phase',[setup+'위상을 한 바퀴 스캔하면 A 확률은 어디까지 움직여요?', contextEn+'How far does the probability at A vary during a full phase scan?'],lead+'출발점의 A 확률은 '+pct(p)+'이고, 위상을 0도부터 360도까지 훑으면 최솟값 '+pct((1-v)/2)+'와 최댓값 '+pct((1+v)/2)+' 사이로 움직여요. 가시도는 이 두 극값을 합한 값에 대한 차이의 비율입니다.',[single,light],{change:to('quarter'),compare:to('other'),apply:to('count')});
    add(to('count'),'shots',[setup+'200번 검출하면 A와 B의 기대 횟수는요?', contextEn+'If I detect 200 particles, how many counts should I expect at A and B?'],lead+'독립적으로 한 개씩 보내고 두 출구 중 하나에서 항상 검출된다고 가정해요. 200번에서 A는 평균 '+fmt(p*200)+'회, B는 평균 '+fmt((1-p)*200)+'회예요. 표에 적히는 것은 정수 횟수이므로 평균이 소수여도 모순이 아니에요.',[single,stats],{why:to('port'),check:to('other'),change:to('quarter')});
  }

  // Bell pair prepared with probability 1-r. The remaining fraction is the
  // maximally mixed two-qubit state, where four outcomes are equally likely.
  const bellStates = [
    {key:'phiP',name:'파이 플러스',z:true,x:true,symbol:'00과 11의 합'},
    {key:'phiM',name:'파이 마이너스',z:true,x:false,symbol:'00과 11의 차'},
    {key:'psiP',name:'프시 플러스',z:false,x:true,symbol:'01과 10의 합'},
    {key:'psiM',name:'프시 마이너스',z:false,x:false,symbol:'01과 10의 차'}
  ];
  for (const state of bellStates) for (const noiseRate of [0,10,20,40,75]) {
    const r=noiseRate/100, paired=1-r/2, crossed=r/2;
    const goodZ = state.z ? paired:crossed, goodX = state.x ? paired:crossed;
    const mark='bell-'+state.key+'-'+noiseRate, to=t=>mark+'-'+t;
    const prefix=state.name+' 벨 쌍에 완전 혼합 잡음 '+noiseRate+'%를 섞으면 ';
    const lead=state.name+' 쌍 '+(100-noiseRate)+'%와 네 결과가 고른 완전 혼합 '+noiseRate+'%를 섞은 모형에서 ';
    const stateEn = {phiP:'Phi-plus',phiM:'Phi-minus',psiP:'Psi-plus',psiM:'Psi-minus'}[state.key];
    const contextEn = 'I mix a '+stateEn+' Bell pair with '+noiseRate+'% of the maximally mixed two-qubit state. ';
    add(to('zz'),'entanglement',[prefix+'두 Z 판독이 서로 같을 확률은요?', contextEn+'What is the probability that the two Z readouts agree?'],lead+'순수 벨 성분은 기본 기준에서 두 숫자가 항상 '+(state.z?'같아요':'달라요')+'. 혼합 성분의 절반은 우연히 같아서, 두 숫자가 같은 전체 확률은 '+pct(goodZ)+'입니다.',[multi,mixed],{compare:to('xx'),why:to('terms'),change:to('cross'),check:to('cond')});
    add(to('xx'),'basis',[prefix+'두 X 판독이 같은 기호일 확률은요?', contextEn+'What is the probability of matching signs when both qubits are measured in the X basis?'],lead+'양쪽을 플러스·마이너스 기준으로 읽으면 순수 성분은 항상 '+(state.x?'같은':'서로 다른')+' 기호를 줘요. 혼합 분량의 절반은 같은 기호여서 최종 일치율은 '+pct(goodX)+'예요. 두 Z 판독의 일치율은 '+pct(goodZ)+'입니다.',[multi,mixed],{compare:to('zz'),why:to('terms'),change:to('cross'),check:to('cond')});
    add(to('terms'),'superposition',[prefix+'기본 판독의 00, 01, 10, 11 확률은 어떻게 나뉘죠?', contextEn+'What are the probabilities of 00, 01, 10 and 11 in the computational basis?'],lead+'순수 성분은 '+state.symbol+'을 정규화한 상태예요. 완전 혼합 성분은 한 줄당 '+pct(r/4)+'를 더해요. 00과 11은 각각 '+pct(goodZ/2)+', 01과 10은 각각 '+pct((1-goodZ)/2)+'입니다.',[multi,mixed],{why:to('zz'),compare:to('xx'),check:to('cond')});
    add(to('cond'),'measurement',[prefix+'첫 Z 판독이 0일 때 둘째도 0일 확률은요?', contextEn+'Given that the first Z readout is 0, how likely is the second Z readout to be 0 too?'],lead+'첫째가 0일 확률은 50%, 00을 볼 확률은 '+pct(goodZ/2)+'예요. 따라서 첫째가 0인 시행만 남겨 둘째를 보면 0의 조건부 확률은 '+pct(goodZ)+'입니다.',[multi,mixed],{why:to('terms'),compare:to('cross'),detail:to('zz')});
    add(to('cross'),'correlation',[prefix+'첫째는 Z, 둘째는 X로 읽어서 특정 기록 0·플러스를 볼 확률은요?', contextEn+'If I measure the first qubit in Z and the second in X, how likely is the specific outcome zero, plus?'],lead+'이상적인 네 벨 상태는 Z와 X를 한 자리씩 읽을 때 가능한 네 쌍의 확률이 고르게 나와요. 혼합 성분도 네 쌍이 고르므로 0·플러스 한 쌍은 25%입니다. 같은 기준으로 재면 Z 일치율 '+pct(goodZ)+', X 일치율 '+pct(goodX)+'로 구별할 정보가 남아요.',[multi,mixed],{compare:to('xx'),detail:to('cond'),check:to('zz')});
  }

  // Basis-state input, with H on a nonempty proper subset of its wires.
  // Leftmost bit always denotes wire 1. H on an input 1 carries a minus
  // sign for the 1 output; applying H again restores that known input.
  const masks = [
    ['00',[1]],['10',[1]],['01',[2]],['11',[2]],
    ['000',[1,3]],['010',[2]],['101',[1,2]],['111',[2,3]],
    ['0000',[1,4]],['0101',[2,3]],['1010',[1,3,4]],['1110',[2,4]],
    ['0110',[1,2]],['1001',[1,2,3]],['0011',[3]],['1101',[2,3,4]]
  ];
  for(const [input,wires] of masks){
    const n=input.length, touched=new Set(wires.map(w=>w-1)), k=touched.size;
    const first=wires[0]-1, fixed=Array.from({length:n},(_,i)=>i).find(i=>!touched.has(i));
    const flip=(s,i)=>s.slice(0,i)+(s[i]==='1'?'0':'1')+s.slice(i+1);
    const possible = [...Array(2**n).keys()].map(i=>i.toString(2).padStart(n,'0')).filter(s=>[...s].every((bit,i)=>touched.has(i)||input[i]===bit));
    const given=possible.filter(s=>s[first]==='1'), twice=possible.filter(s=>s[first]===input[first]);
    const picked=possible[0], bad=flip(picked,fixed), tag=wires.join('·');
    const mark='mask-'+input+'-'+wires.join(''), to=t=>mark+'-'+t;
    const intro='입력 '+input+'에서 왼쪽부터 '+tag+'번 자리에만 H를 걸면 ';
    const lead=input+'에서 '+tag+'번 자리만 H로 바꿨으니 ';
    const contextEn = 'Starting with '+input+', I apply H only to '+(wires.length===1?'qubit ':'qubits ')+wires.join(', ')+' counting from the left. ';
    add(to('table'),'circuit',[intro+'기본 판독에 나오는 문자열은 무엇인가요?', contextEn+'Which bit strings can a computational-basis measurement produce?'],lead+'그 '+k+'자리의 값만 달라질 수 있고 나머지 자리는 입력 그대로예요. 가능한 문자열은 '+possible.join(', ')+'이고 각각 '+pct(1/possible.length)+'예요. 자리 번호는 왼쪽부터 셌어요.',[single,multi],{why:to('zero'),check:to('cond'),change:to('twice'),compare:to('odd')});
    add(to('zero'),'qubit',[intro+bad+'가 결과표에서 빠지는 까닭은요?', contextEn+'Why is '+bad+' absent from the results?'],lead+(fixed+1)+'번 자리는 처음 값 '+input[fixed]+'으로 고정이에요. '+bad+'의 해당 자리는 그 반대이므로 이상적인 기본 판독 확률이 0입니다. '+picked+'는 그 요건을 만족해 '+pct(1/possible.length)+'로 나와요.',[multi],{why:to('table'),compare:to('odd'),change:to('twice')});
    add(to('cond'),'measurement',[intro+(first+1)+'번 자리를 읽어 1인 시행의 후보 문자열은요?', contextEn+'Which bit strings remain possible if the result on qubit '+(first+1)+' is 1?'],lead+'모든 가능한 기록에서 '+(first+1)+'번 자리가 1인 것만 남겨요. 남는 기록은 '+given.join(', ')+'입니다. 이 조건 안에서 각 기록의 확률은 '+pct(1/given.length)+'이고 조건에 들어갈 전체 확률은 50%예요.',[multi],{why:to('table'),compare:to('zero'),change:to('twice')});
    add(to('twice'),'rewind',[intro+(first+1)+'번 자리에만 H를 한 번 더 넣었을 때 무엇이 남아요?', contextEn+'What outcomes remain if I apply a second H only to qubit '+(first+1)+'?'],lead+'추가 H가 '+(first+1)+'번 자리의 첫 H를 되감아 원래 비트 '+input[first]+'로 돌려요. 가능한 전체 결과는 '+twice.join(', ')+'이고 각각 '+pct(1/twice.length)+'예요.',[single,multi],{why:to('table'),change:to('mark'),check:to('zero')});
    add(to('mark'),'zgate',[intro+'측정 전에 '+(first+1)+'번에 Z를 넣고 모든 H를 되감으면 어떤 입력처럼 보여요?', contextEn+'If I apply Z to qubit '+(first+1)+' and undo all the H gates before measuring, which input string does the result look like?'],lead+'그 H들을 모두 되돌리되 '+(first+1)+'번 자리에만 H 사이의 Z가 있어요. H와 Z, 다시 H를 이으면 그 자리의 X와 같아져요. 다른 자리는 원래대로이고 최종 기본 판독은 '+flip(input,first)+' 한 가지예요.',[single,multi],{compare:to('twice'),why:to('table'),change:to('odd')});
    add(to('odd'),'measurement',[intro+'결과에 들어 있는 1의 개수가 홀수일 확률은요?', contextEn+'What is the probability that the measured string contains an odd number of ones?'],lead+'가능한 '+possible.length+'가지 가운데 1의 개수가 홀수인 기록은 '+possible.filter(s=>[...s].filter(x=>x==='1').length%2).join(', ')+'입니다. H를 넣은 자리가 적어도 하나라 그 자리만 바꾸면 홀짝이 짝지어져, 전체 홀수 확률은 50%예요.',[multi],{why:to('table'),compare:to('cond'),change:to('mark')});
  }

  // These are supplied observation records from hypothetical classrooms;
  // they never read or claim to be the visitor’s actual experiment results.
  const shotCases = [
    [10,7,50],[20,8,50],[40,17,50],[100,53,50],[200,93,50],
    [20,7,25],[48,10,25],[80,24,25],[160,35,25],
    [20,13,75],[40,32,75],[100,69,75],[80,7,10],[160,12,10],
    [50,14,20],[80,52,60]
  ];
  for(const [shots,ones,model] of shotCases){
    const p=model/100, observed=ones/shots, mean=shots*p, sd=Math.sqrt(shots*p*(1-p));
    const mark='obs-'+shots+'-'+ones+'-'+model, to=t=>mark+'-'+t;
    const prefix='모형의 1 확률이 '+model+'%이고 '+shots+'회 중 '+ones+'회가 1인 연습 기록에서 ';
    const lead='연습 기록 '+shots+'회 중 '+ones+'회, 모형 '+model+'%라면 ';
    const contextEn = 'A model predicts a '+model+'% chance of measuring 1, and a practice record shows '+ones+' ones in '+shots+' trials. ';
    add(to('rate'),'shots',[prefix+'관측 비율과 예상의 차이는요?', contextEn+'How far is the observed fraction from the predicted probability?'],lead+'실제로 센 비율은 '+ones+'를 '+shots+'으로 나눈 '+pct(observed)+'예요. 관측에서 이론값을 빼면 '+fmt((observed-p)*100)+'%포인트예요. 이는 연습용으로 주어진 집계입니다.',[stats],{why:to('counts'),change:to('double'),check:to('scatter'),detail:to('next')});
    add(to('counts'),'shots',[prefix+'평균적으로 몇 회를 예상했고 실측과 몇 회 차이인가요?', contextEn+'What was the expected number of ones, and by how many did the observed count differ?'],lead+'기대 횟수는 시행 수와 모형 확률을 곱한 '+fmt(mean)+'회입니다. 실제 횟수에서 기대 횟수를 빼면 '+fmt(ones-mean)+'회예요. 기대값은 같은 크기의 묶음을 매우 많이 반복했을 때의 평균이에요.',[stats],{why:to('scatter'),compare:to('rate'),change:to('double')});
    add(to('scatter'),'shots',[prefix+'이론상 횟수의 표준편차와 비교하면 편차가 얼마나 되나요?', contextEn+'How far is the observed count from its mean in units of the theoretical standard deviation?'],lead+'각 시행이 독립이고 p가 일정할 때 횟수의 표준편차는 '+fmt(sd)+'회예요. 관측 횟수와 평균 차이는 표준편차 단위로 '+fmt((ones-mean)/sd)+'입니다. 이 한 수치만으로는 어떤 장치 오류가 있었는지 판단할 수 없어요.',[stats],{why:to('counts'),compare:to('rate'),change:to('double')});
    add(to('double'),'shots',[prefix+'다음 묶음의 횟수를 '+(shots*2)+'회로 늘리면 비율의 흔들림은요?', contextEn+'How would the spread of the observed fraction change if the next batch contained '+(shots*2)+' trials?'],lead+'독립·같은 모형을 유지하면 비율의 표준편차는 이번 '+fmt(100*Math.sqrt(p*(1-p)/shots))+'%포인트에서 다음 '+fmt(100*Math.sqrt(p*(1-p)/(2*shots)))+'%포인트로 줄어요. 이전의 관측 비율 '+pct(observed)+'이 다음 묶음에도 그대로 나온다는 뜻은 아니에요.',[stats],{why:to('scatter'),check:to('next'),compare:to('rate')});
    add(to('next'),'measurement',[prefix+'같은 모형으로 한 번 더 준비하면 다음 1 확률은요?', contextEn+'If I make one more independent preparation with the same model, what is the chance of another 1?'],lead+'같은 장치를 독립적으로 새로 준비한다는 가정 아래 다음 1의 확률은 모형값 '+model+'%예요. 관측 빈도 '+pct(observed)+'는 그동안의 집계를 요약하고, 다음 한 번의 숫자는 미리 정하지 못해요.',[stats,single],{why:to('counts'),compare:to('rate'),change:to('double')});
  }

  (window.QPlayDeepPacks ||= []).push(rows);
})();
