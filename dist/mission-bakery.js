/* Bilingual questions about the bakery, its scheduling model and measurement lab. */
(() => {
  'use strict';
  const model = () => window.QPlayBakeryModel;
  const pct = n => (100 * n).toFixed(2) + '%';
  const names = {mid:'중간에 읽기', final:'마지막에만 읽기', same:'두 방식이 같은 비율'};
  const examples = /예시|예를|사례|쉽게|비유|쉬운\s*말|examples?|simpl(?:er|y)|analogy/i;
  function beforeComparison(ctx) {
    const lab = ctx.onPage && ctx.state?.mode === 'hpc' && ctx.state.observation;
    return lab && !(lab.mid.shots && lab.final.shots);
  }
  function invite(ctx) {
    const lab = ctx.state?.observation;
    if (!lab?.prediction) return ' 어느 쪽에서 15분 배치가 더 자주 나올지 먼저 예측해 보세요.';
    return ' 예측은 기록됐어요. 두 조건을 한 번씩 실행하면 이론 확률도 확인할 수 있어요.';
  }
  function guided(ctx, introductory, explanation) {
    return beforeComparison(ctx) ? introductory + invite(ctx) : explanation();
  }
  const entries = [];
  function topic(id, questions, explanation, followIds, example) {
    entries.push({id, questions, followIds, answer(ctx) {
      if (example && examples.test(ctx.question)) return example;
      return typeof explanation === 'function' ? explanation(ctx) : explanation;
    }});
  }
  topic('purpose', ['빵집에서 무엇을 하는 실험이에요?', '빵집에서 15분 배치를 왜 찾는 거예요?', '빵집에서 뭘 보라는 거예요?', '이걸 왜 하는 건가요?', '왜 빵집에서 15분 배치를 찾는 거예요?', 'What is the bakery experiment about?', 'Why look for a 15-minute schedule in the bakery?', '빵집이 무슨 실험이야?', '제과점에서 뭘 배우죠?', '오븐 퍼즐의 목적', 'What can I learn from the oven game?'],
    ctx => /15|fifteen/i.test(ctx.question) ? '다섯 빵의 작업을 더하면 30분이라 오븐 두 대가 15분씩 맡을 때 가장 일찍 끝나요. 이 배치를 먼저 찾아 두면, 서버실의 양자 모의회로가 낸 작업표도 같은 기준으로 채점할 수 있어요. 질문은 “도중에 한 번 읽으면 마지막에 이 15분 배치가 얼마나 자주 나올까?”예요.' : '오븐 두 대에 빵 다섯 개를 나눠 모두 구워지는 시각을 앞당기는 체험이에요. 직접 찾은 배치를 두 계산 노드로 옮긴 뒤, 양자 모의회로가 같은 시간표를 얼마나 자주 제안하는지 비교해요. 첫 장면에서는 작업 배치, 두 번째 장면에서는 회로를 읽는 시점이 관찰 대상이에요.', ['controls','relation','middle']);
  topic('controls', ['빵을 오븐에 어떻게 넣어요?', '빵집 조작법을 알려줘', '휴대폰에서 빵이 안 옮겨져요', '오븐에 드래그 말고 버튼으로 넣는 법', 'How do I put a loaf in the oven?', 'Can I play the bakery without dragging?'],
    '먼저 빵 한 개를 누르고 A 오븐이나 B 오븐을 누르세요. 3D 화면에서 빵을 끌어 놓아도 돼요. 다른 곳으로 옮기려면 같은 빵을 다시 선택해 새 목적지를 누르세요. 다섯 개가 모두 들어가면 작업표 재생으로 두 오븐이 언제 끝나는지 확인할 수 있어요.', ['times','hint','current']);
  topic('times', ['빵 다섯 개는 각각 몇 분 걸려요?', '바게트 크루아상 시간은?', '재료별로 굽는 시간 알려줘', 'Which breads take the longest?', 'How long does each loaf take?'],
    () => '이 주문의 굽는 시간은 ' + model().jobs.map(j => j.bread+' '+j.minutes+'분').join(', ') + '이에요. 합치면 30분이고 오븐 두 대가 동시에 일할 수 있어요. 이 숫자는 퍼즐에서 정한 시간입니다.', ['parallel','optimal','mapping']);
  topic('parallel', ['전체 완료 시간은 어떻게 계산해요?', '오븐 한 대가 먼저 끝나면 왜 기다려요?', '두 작업표 중 더 긴 쪽을 보는 이유', 'What is makespan in the bakery?', 'Why use the larger oven time and not the average?'],
    '한 오븐 안에서는 빵들이 차례로 구워지고, 두 오븐은 동시에 시작해요. A가 맡은 분수와 B가 맡은 분수를 각각 더한 뒤 더 큰 값을 읽으세요. 마지막 빵이 나와야 개점하기 때문이에요.', ['order','current','optimal'],
    '8분과 6분을 A에 두면 A는 14분이에요. 남은 7·5·4분을 B에 두면 B는 16분이고, 따라서 전체 주문은 16분에 끝나요. A는 마지막 2분 동안 쉬어요.');
  topic('order', ['한 오븐 안에서 순서를 바꾸면 빨라져요?', '먼저 구울 빵이 따로 있나요?', '오븐 속 순서와 작업 배치의 차이', 'Does the order of loaves in one oven matter?', 'Can reordering jobs on the same node save time?'],
    '여기서는 빵 각각의 시간이 고정이고 예열·교체 시간이 없어요. 한 오븐 안에서 순서를 바꾸면 먼저 나오는 빵은 달라져도 그 오븐의 총시간은 같아요. 개점 시각을 바꾸려면 어느 오븐이 어떤 빵을 맡는지를 바꿔 보세요.', ['parallel','mirror','mapping']);
  topic('hint', ['빵집 정답 없이 힌트만 주세요', '오븐 배치가 막혔어요', '15분 퍼즐 단서 하나만', 'Give me a bakery hint without the solution', 'I am stuck in the oven puzzle'],
    '먼저 두 작업 막대 중 더 긴 쪽을 찾으세요. 시간을 조금 줄이려면 빵 하나를 건네거나, 양쪽 빵을 하나씩 교환해 보세요. 다섯 빵의 총시간이 30분이니 양쪽 몫이 같아질 때의 길이가 목표예요.', ['current','controls','parallel']);
  topic('solution', ['빵집의 15분 정답 배치는 뭐예요?', '정답을 보여줘', '빵집에서 어떤 오븐에 배치해야 해요?', '15분을 만들려면 무슨 빵을 같이 구워요?', 'Which loaves go into which oven for 15 minutes?', 'Show me the solution to the bakery puzzle'],
    '한쪽에 바게트 8분과 깜빠뉴 7분을 놓으세요. 다른 쪽에는 크루아상 6분, 땋은빵 5분, 참깨빵 4분을 놓으면 양쪽 모두 15분에 끝나요. 오븐 A와 B를 통째로 맞바꿔도 됩니다.', ['optimal','mirror','hpc']);
  topic('optimal', ['15분이 최단인 이유는요?', '왜 14분 안에 못 끝내요?', '어떻게 이게 최적인지 증명하죠?', 'Why is 15 minutes optimal?', 'Why can’t the bakery finish in 14 minutes?'],
    '할 일이 총 30분이고 동시에 일하는 오븐은 두 대예요. 14분만 쓰면 두 오븐을 쉬지 않고 돌려도 28분어치밖에 구울 수 없어요. 15분씩 맡기는 배치가 실제로 있으므로 하한 15분에 도달합니다.', ['solution','fair','candidates']);
  topic('mirror', ['15분 정답이 왜 두 가지인가요?', 'A와 B를 바꿔도 성공인가요?', '정답 하나인가요 두 개인가요?', 'Why are there two optimal assignments?', 'What if I swap ovens A and B?'],
    '같은 성능의 두 오븐을 A와 B로 구분해 기록해요. A가 8·7분을 굽는 경우와 B가 8·7분을 굽는 경우는 서로 다른 배치지만 둘 다 15분이에요. 성공 횟수에는 두 경우를 함께 셉니다.', ['encoding','target','candidates']);
  topic('current', ['내 배치는 몇 분 걸려요?', '지금 오븐 A랑 B 몇 분이야?', '아직 남은 빵이 뭐예요?', '지금 어느 쪽이 더 오래 걸려?', 'How long is my current bakery schedule?', 'Which oven is idle in my layout?'],
    ctx => {
      if (!ctx.onPage || !ctx.state?.lanes) return '빵집을 열고 빵을 배치하면 작업표에서 A와 B의 시간, 아직 남은 빵을 함께 읽을 수 있어요. 빵집 화면에서 “내 배치는 몇 분 걸려요?”라고 물으면 현재 값으로 계산해요.';
      const p=model().schedule(ctx.state.lanes), unit=ctx.state.mode==='hpc'?'노드':'오븐';
      const remaining=model().jobs.filter(j=>!p.assigned.includes(j.id)).map(j=>ctx.state.mode==='hpc'?j.job:j.bread);
      const prefix=ctx.state.preview?'지금 보고 있는 ‘'+ctx.state.preview+'’에서 ':'';
      return prefix+unit+' A는 '+p.loads[0]+'분, B는 '+p.loads[1]+'분이에요. '+(remaining.length?'현재 배치한 항목은 '+p.makespan+'분이면 끝나요. 남은 항목은 '+remaining.join(', ')+'입니다.':'모두 배치해 전체 완료 시간은 '+p.makespan+'분입니다. '+(p.loads[0]===p.loads[1]?'두 곳이 동시에 끝나요.':(p.loads[0]<p.loads[1]?'A':'B')+'가 '+Math.abs(p.loads[0]-p.loads[1])+'분 먼저 끝나요.'));
    }, ['hint','parallel','playback']);
  topic('playback', ['빵집 작업표를 다시 볼 수 있나요?', '서버실에서 빵집으로 다시 돌아가는 법', '배치를 바꾸고 변신 다시 보기', 'Can I replay the bakery transformation?', 'How can I see my own schedule again?'],
    '다섯 개를 배치한 후 ‘작업표 재생’을 누르면 작업이 차례로 진행돼요. 15분 배치를 찾으면 ‘빵집에서 보기’와 ‘변신 다시 보기’를 사용할 수 있어요. 비교용 작업표를 재생한 뒤에는 ‘내 배치로 돌아가기’를 누르세요.', ['controls','hpc','reset']);
  topic('reset', ['샷 기록만 지우려면 어떻게 해요?', '빵집에서 예측을 다시 고를 수 있나요?', '내 빵 배치도 처음부터 하려면?', 'How do I clear only my shot counts?', 'Can I restart the bakery prediction?'],
    '측정 화면의 ‘기록 지우기’는 두 방식의 횟수를 비우고 예측은 유지해요. ‘새로 예측하기’는 예측부터 다시 시작해요. 빵 다섯 개를 처음부터 놓으려면 빵집 위쪽의 ‘처음부터’를 누르세요.', ['record','prediction','controls']);
  topic('hpc', ['오븐이 왜 서버로 바뀌어요?', '오븐은 서버실에서 무슨 역할이에요?', 'Why does the bakery turn into a server room?', 'What are the ovens supposed to represent?', '빵집이 슈퍼컴퓨터랑 무슨 관계예요?', '빵 다 구운 다음에 어떤 일이 일어나요?', 'Why do the ovens turn into servers?', 'How is the bakery related to a supercomputer?'],
    '오븐 두 대는 동시에 일할 수 있는 계산 노드 두 대에 대응해요. 빵은 독립적인 유전체 분석 작업으로 바뀌고, 내가 정한 A·B 배치와 실행 순서는 그대로 남아요. 어느 노드에 일을 나눠야 마지막 작업이 가장 일찍 끝나는지 묻는 문제예요. 이어지는 회로 실험에서 그 배치를 뽑는 방법을 바꿔 봅니다.', ['mapping','relation','middle']);
  topic('mapping', ['빵들이 어떤 유전체 분석 작업이 되나요?', '이 서버 시간은 실제 연구에서 측정했나요?', '각 빵이 어떤 작물을 의미해요?', 'What genome jobs do the breads become?', 'Are the crop analysis times real measurements?'],
    () => model().jobs.map(j=>j.bread+'는 '+j.job).join(', ')+'에 해당해요. 작업들은 서로 독립이고 노드 성능은 같다고 가정했습니다. 분 단위 처리 시간은 비교를 쉽게 하려고 정한 모형 값이에요.', ['hpc','order','hardware']);
  topic('relation', ['빵이 양자랑 무슨 상관이에요?', '이 체험에서 양자를 어디에 쓰나요?', '빵집은 그냥 스케줄링 아닌가요?', 'Why did you choose a bakery for quantum?', 'What does bread have to do with quantum computing?', 'What makes the bakery quantum?'],
    '손으로 빵을 나누는 단계는 고전적인 작업 배치 퍼즐이에요. 15분 해를 찾은 뒤, 브라우저 속 양자 모의회로가 같은 다섯 작업의 A·B 배치를 제안해요. 그 회로에서 중간 배치를 먼저 측정했을 때와 끝에서만 측정했을 때의 최종 배치 빈도를 직접 비교하는 부분이 양자 실험입니다.', ['middle','encoding','advantage']);
  topic('candidates', ['5큐비트로 몇 가지 배치를 만들어요?', '왜 후보가 32가지예요?', '빵 다섯 개를 두 오븐에 넣는 경우의 수', 'Why are there 32 assignments?', 'How many schedules do five qubits encode?'],
    '빵 하나마다 A 또는 B 두 선택이 있어요. 다섯 빵의 선택을 차례로 적으면 2×2×2×2×2=32가지예요. 이 수는 오븐별 담당을 세며, 한 오븐 안에서 굽는 순서는 별도로 세지 않아요.', ['encoding','mirror','uniform']);
  topic('encoding', ['AABBB가 무슨 뜻이에요?', '큐비트 다섯 개는 뭘 나타내요?', '베이커리에서 큐빗이 빵인 건가요?', 'A/B 다섯 글자를 어떻게 읽어요?', 'What does AABBB mean?', 'What do the bakery qubits encode?'],
    '다섯 자리는 8·7·6·5·4분짜리 빵 순서이고 각 자리는 A나 B예요. AABBB라면 A가 처음 두 빵, B가 나머지 세 빵을 맡아요. 각 자리의 선택을 큐비트 하나로 나타냅니다.', ['parallel','middle','mirror'],
    'AAABB를 받았다면 A는 8+7+6=21분, B는 5+4=9분이에요. 다섯 번째 글자가 B이므로 4분짜리 참깨빵은 B에 들어갑니다.');
  topic('greedy', ['긴 작업부터 넣는 규칙은 어떻게 돌아가요?', '고전 방식은 왜 17분이에요?', '탐욕 알고리즘이란?', 'How does longest-job-first work?', 'Why does the greedy schedule take 17 minutes?'],
    '긴 작업 우선 규칙은 빵을 8·7·6·5·4분 순으로 보며, 먼저 비는 오븐에 보냅니다. 이 주문에 적용하면 A에는 8+5+4=17분, B에는 7+6=13분이 들어가요. 한 번씩 결정한 결과여서 두 오븐이 동시에 끝나는 조합을 놓칩니다.', ['optimal','advantage','fair']);
  topic('uniform', ['무작위 배치와 뭐가 달라요?', '동전을 던져 오븐을 정하면 확률은?', 'What is the random baseline for the bakery?', 'What if I flip a fair coin for each loaf?'],
    ctx => guided(ctx, '빵마다 공정한 동전을 따로 던져 앞면이면 A, 뒷면이면 B에 보내는 방법이 균등 무작위 기준이에요.', ()=>'각 빵을 독립적으로 A·B에 반반 배정하면 32가지가 같은 확률이에요. 15분 배치가 두 가지이므로 한 번 성공률은 2/32=6.25%이고 평균 완료 시간은 약 '+model().compare().uniformMean.toFixed(2)+'분이에요. 이 기준과 긴 작업 우선 규칙도 함께 비교해 보세요.'), ['candidates','greedy','advantage']);
  topic('advantage', ['빵집에서 양자 회로가 항상 더 빠른가요?', '오븐에 양자를 쓰면 어떤 이점이 있어요?', '양자가 없으면 빵집 문제를 못 풀어요?', '고전 방식보다 뭐가 좋아요?', 'Does quantum make the bakery faster?', 'Is there any quantum advantage over classical scheduling?'],
    ctx => guided(ctx, '회로가 좋은 작업표를 제안하는 빈도와 작업표대로 구웠을 때 걸리는 시간은 서로 다른 평가 기준이에요.', ()=>{
      const m=model().compare();
      return '이 주문에서 마지막에만 읽는 회로는 15분 배치를 '+pct(m.quantumOptimumProbability)+'로 뽑아, 균등 무작위 '+pct(m.uniformOptimumProbability)+'보다 자주 찾아요. 한편 뽑힌 작업표의 평균 완료 시간은 '+m.quantumMean.toFixed(2)+'분이고 긴 작업 우선 규칙은 '+m.greedyMinutes+'분이에요. 32개를 전수 비교하면 정확한 최적해도 얻을 수 있어요. 이 체험에서 관찰하는 양자 효과는 배치의 확률이 간섭에 따라 달라지는 것입니다.';
    }), ['fair','theory','greedy']);
  topic('qaoa', ['빵집의 QAOA는 어떻게 배치를 골라요?', '양자 근사 최적화 회로를 쉽게 설명해줘', 'What does QAOA do in the oven problem?', 'How does the quantum scheduling circuit work?'],
    'QAOA는 작업 배치 같은 문제에서 후보를 뽑는 양자 근사 최적화 알고리즘이에요. 이 회로는 32가지 배치가 같은 확률인 상태에서 시작해요. 작업량 차이에 따라 후보마다 위상을 바꾸고 후보들을 섞은 뒤 다섯 큐비트를 읽습니다. 나온 작업표는 오븐의 완료 시간으로 채점해요.', ['phase','tuning','middle']);
  topic('phase', ['배치의 점수를 왜 화살표 방향에 넣나요?', '오븐 배치에서 위상과 섞기란?', '위상만 바꾸면 확률이 달라져요?', 'How do the cost phase and mixer work in the bakery?', 'Does cost encoding alone change the probabilities?'],
    '양쪽 작업량이 얼마나 불균형한지에 따라 각 후보에 대응하는 화살표를 회전시켜요. 이때 화살표 길이는 그대로여서 바로 읽으면 각 배치의 확률도 같아요. 다음 섞기 연산이 같은 최종 배치로 향하는 여러 기여를 만나게 하면 방향 차이가 보강과 상쇄로 드러나요.', ['arrows','tuning','middle']);
  topic('tuning', ['정답을 모르는데 회로 각도를 어떻게 정해요?', '감마와 베타는 뭘 조정해요?', '1152개 설정은 무엇이에요?', 'How do you tune QAOA angles without knowing the answer?', 'What do gamma and beta control?'],
    '최적 배치를 몰라도 나온 작업표의 벌점은 계산할 수 있어요. 작업량이 한쪽에 몰리면 벌점이 커집니다. 빵집 모형은 위상 회전과 섞기의 각도 1,152가지 조합을 정확히 계산해 평균 벌점이 낮은 설정을 골랐어요. 실제 장치에서는 각 설정으로 여러 번 뽑은 작업표의 평균 벌점을 추정해 다음 각도를 정할 수 있어요.', ['phase','known','fair']);
  topic('fair', ['샷과 고전 계산 시간을 어떻게 공정하게 비교해요?', '빵 굽는 시간과 계산 시간은 같나요?', '어떻게 양자 우위를 검증해요?', 'How do we compare classical and quantum runtime fairly?', 'Does 15 minutes mean the computer took 15 minutes to find the answer?'],
    '15분은 찾은 작업표대로 실행할 때 마지막 작업이 끝나는 모형 시간이에요. 풀이 속도를 비교하려면 같은 주문과 목표 품질에서 답을 찾는 데 걸린 시간도 재야 해요. 회로를 조정할 때 쓴 shots, 최종 추출, 전처리와 채점을 포함하고, 고전 쪽도 같은 범위를 재세요. 현재 빵집은 두 풀이의 실제 장치 실행시간을 측정하지 않아요.', ['greedy','hardware','advantage']);
  topic('hardware', ['이 빵집이 진짜 양자컴퓨터를 써요?', '실제 장치도 같은 숫자가 나오나요?', '브라우저 시뮬레이션과 QPU 차이는?', 'Is the bakery running on real quantum hardware?', 'Would a real QPU give the same results?'],
    '여기서는 브라우저가 잡음 없는 다섯 큐비트 회로를 모의 계산해요. 실제 장비에 작업을 보내지는 않아요. 실제 장치는 게이트와 측정에 오차가 생길 수 있어 같은 설정으로 실행해 직접 나온 결과의 빈도를 살펴봐야 합니다.', ['known','fair','shots']);
  topic('prediction', ['서버실로 변한 뒤 무엇을 예측해요?', '내가 고른 예측이 맞았나요?', '두 방식 중 뭘 예상해야 해요?', 'What am I predicting after the ovens change?', 'Was my prediction right?'],
    ctx=>{
      const o=ctx.onPage&&ctx.state?.observation;
      if(!o?.prediction) return '질문은 “같은 양자 회로에서 중간에 작업 배치를 한 번 읽으면 마지막에 15분 배치를 얻는 빈도가 달라질까?”예요. ‘중간에 읽기’, ‘마지막에만 읽기’, ‘두 방식이 같은 비율’ 중 하나를 고르면 직접 측정할 수 있어요.';
      const prefix='남긴 예측은 ‘'+names[o.prediction]+'’예요. ';
      if(!(o.mid.shots&&o.final.shots)) return prefix+'두 방식을 모두 실행한 뒤 내 기록과 이론을 비교해 보세요.';
      return prefix+(o.prediction==='final'?'현재 회로의 이론에서는 이 예측과 같이 마지막에만 읽을 때 성공률이 더 커요.':'현재 회로의 이론은 마지막에만 읽을 때 성공률이 더 커요.')+' 한두 번의 관측만으로는 순서가 뒤집힐 수도 있어요.';
    }, ['middle','record','theory']);
  topic('middle', ['중간에 읽는다는 게 뭐예요?', '빵집에서 큐비트를 읽는다는 게 무슨 말이에요?', '빵집 다음 화면이 무슨 실험인지 모르겠어요', '빵을 반쯤 구웠을 때 보나요?', 'What does reading in the middle mean?', 'What are we measuring after the bakery?'],
    '‘읽기’는 다섯 작업이 A·B 중 어디에 배정됐는지 큐비트를 측정해 다섯 글자로 기록하는 일이에요. ‘중간’은 회로가 작업량의 차이를 위상에 반영한 뒤, 후보를 섞기 직전입니다. 이때 한 번 읽는 조건도, 그대로 통과하는 조건도 같은 섞기를 거쳐 마지막에 나온 작업표로만 성공 여부를 판단해요.', ['middle_hit','interference','shots'],
    '도중에 AABBB가 기록되면 그때는 앞의 두 작업이 A에 배정된 상태예요. 아직 섞기 연산이 남아 있으므로 마지막 결과는 AAABB처럼 달라질 수 있어요. 이 예에서 최종 시간은 21분이므로 성공에 포함하지 않아요.');
  topic('middle_hit', ['중간에 이미 15분이면 성공으로 세나요?', '중간 결과와 마지막 작업표가 달라질 수 있어요?', '화면을 보기만 해도 측정한 건가요?', 'Is it a hit if the middle outcome is optimal?', 'Does looking at the screen count as measuring?'],
    '성공 여부는 마지막에 읽힌 작업표로만 정해요. 중간에 15분 배치가 찍혀도 같은 섞기 연산을 거치며 최종 배치는 달라질 수 있어요. ‘중간에 읽기’ 버튼이 회로에 측정을 넣고, 사람이 화면을 바라보는 행동은 회로 설정에 영향을 주지 않아요.', ['middle','encoding','record']);
  topic('interference', ['중간에 읽으면 왜 결과가 달라져요?', '마지막에만 읽을 때와 어떻게 달라요?', '왜 읽는 시점이 작업표 빈도를 바꾸나요?', 'Why does reading early change the schedule?', 'What is different if I only measure at the end?'],
    ctx=>guided(ctx, '두 조건은 같은 다섯 작업과 같은 섞기 연산을 써요. 바꾸는 것은 섞기 직전에 A·B 배치를 측정하는 단계 하나예요.', ()=>'중간에 다섯 큐비트를 읽으면 이번 시행에서 한 배치가 기록돼요. 각 중간 기록을 거쳐 같은 최종 배치가 나올 확률은 따로 더해요. 마지막에만 읽으면 같은 최종 배치로 이어지는 여러 기여의 화살표가 먼저 합쳐져요. 방향에 따라 보강되거나 상쇄되므로 확률이 달라져요.'), ['arrows','target','theory']);
  topic('arrows', ['3D 화살표가 무슨 뜻이에요?', '32개 경로의 보강과 상쇄를 쉽게 알려줘', '왜 반대 방향 화살표는 사라지죠?', 'How do I read the arrows in the bakery?', 'Why do two opposite paths cancel?'],
    '3D 그림은 A가 8·7분을 맡는 목표 배치 하나를 확대해요. 화살표 하나는 중간 배치 하나가 이 최종 목표에 보태는 진폭이에요. 방향이 같으면 이어 그린 끝점이 멀어지고, 같은 길이에 반대 방향이면 출발점으로 돌아옵니다. 모든 화살표를 이은 처음과 끝 사이 길이의 제곱이 이 목표의 확률이에요.', ['target','phase','interference']);
  topic('target', ['그림 속 한 배치와 전체 성공률은 왜 달라요?', '3.125%와 6.25% 차이가 뭐죠?', '화살표 그림은 10.669%인데 표는 왜 21.34%예요?', 'Why does the chart show half the success rate?', 'What is the difference between one target and both optimal assignments?'],
    ctx=>guided(ctx, '확대경은 A에 8·7분 작업이 들어가는 한 배치를 따라가요. 아래 기록표는 A와 B를 통째로 맞바꾼 배치도 성공으로 셉니다.', ()=>{
      const sample=model().measurementLab(), t=model().measurementPaths(sample.optimalBits[0]);
      return '그림은 A가 8분과 7분을 맡는 배치 하나만 확대해요. 이 배치의 이론 확률은 중간에 읽기 '+(100*t.midProbability).toFixed(3)+'%, 마지막에만 읽기 '+(100*t.finalProbability).toFixed(3)+'%예요. 반대로 B가 그 두 작업을 맡아도 성공이라 두 경우를 합친 기록표에는 '+pct(sample.optimum.mid)+'와 '+pct(sample.optimum.final)+'가 표시돼요.';
    }), ['mirror','arrows','theory']);
  topic('theory', ['15분 배치가 나올 이론 확률은 얼마예요?', '6.25%와 21.34%는 어디서 나와요?', '고정된 회로의 예상 성공률은?', 'What are the theoretical probabilities for the 15-minute plan?', 'Where do 6.25% and 21.34% come from?'],
    ctx=>guided(ctx, '성공은 두 오븐이 15분에 함께 끝나는 경우예요. A와 B를 뒤바꾼 두 배치를 모두 셉니다.', ()=>{
      const o=model().measurementLab().optimum;
      return '이 설정에서 중간에 읽으면 마지막 32개 배치가 고르게 나오고, 그중 성공이 두 가지라 '+pct(o.mid)+'예요. 마지막에만 읽으면 경로 진폭을 합친 뒤 확률을 구합니다. 성공 배치 두 가지의 확률 합이 '+pct(o.final)+'예요. 이 값은 이 주문과 회로 설정에 해당합니다.';
    }), ['target','interference','known']);
  topic('shots', ['100회 실행은 100 shots인가요?', '샷이 뭐예요?', '4096번 샷은 몇 번 실제 실험하는 거죠?', 'Does 100 runs mean 100 shots?', 'What exactly is a shot in this bakery?', 'Does measuring twice count as two shots?'],
    '1 shot은 같은 조건으로 회로를 처음부터 한 번 실행해 최종 작업표 한 개를 얻는 시행이에요. 100회 실행이면 100 shots이고, 일반적으로 4,096 shots라고 하면 작업표 4,096개를 뽑아요. 중간과 마지막을 모두 읽는 경우도 회로를 통과한 한 시행이므로 1 shot이에요. 이 화면에서는 1회 또는 100회씩 실행할 수 있어요.', ['more_shots','sampling','known']);
  topic('more_shots', ['shots를 늘리면 뭐가 좋아져요?', '샷 수를 늘리면 성공 확률이 올라가요?', '한 번 뽑기와 여러 번 뽑기는 어떻게 달라요?', 'Why run more shots?', 'Do more samples make each shot better?'],
    '같은 회로에서 shots를 늘려도 한 번의 성공 확률은 그대로예요. 대신 관측 비율은 보통 더 안정되고, 여러 작업표 중 좋은 작업표를 한 번이라도 얻을 기회가 늘어요. 관측 비율이 매번 이론값 쪽으로 움직인다고 보장되지는 않아요.', ['sampling','record','known'],
    '동전을 2번 던졌더니 앞면이 2번 나와도 앞면 확률이 100%로 변한 것은 아니에요. 회로도 1회 성공과 100회 중 100회 성공의 의미가 다릅니다. 화면에서는 성공 수와 시행 수를 함께 읽으세요.');
  topic('guarantee', ['4096번 하면 매번 정답이 나오나요?', '많이 뽑으면 15분 정답을 보장하나요?', '100번 뽑으면 적어도 한 번은 성공해요?', 'Does running 4096 shots guarantee the solution every time?', 'Is at least one optimal plan guaranteed after many shots?'],
    '매번 정답이 나오지는 않아요. 같은 회로라면 첫 번째 shot과 4,096번째 shot의 성공 확률은 같아요. 4,096개의 작업표 중 가장 좋은 것을 고를 수 있다면 적어도 한 번 15분 배치를 만날 가능성은 매우 커집니다. 유한한 시행에서는 모두 실패할 가능성도 남아 있어요. 매번 성공하는 것과 여러 번 중 한 번 성공하는 것은 서로 다른 질문이에요.', ['more_shots','sampling','known']);
  topic('sampling', ['실측 빈도와 이론 확률은 뭐가 달라요?', '0번 성공도 정상인가요?', '방금은 중간에 읽은 쪽이 더 잘 나왔는데요', 'Why are my measured results different from theory?', 'Why did I get zero hits or the opposite order?'],
    '관측 빈도는 지금 성공한 횟수를 시행 횟수로 나눈 값이에요. 이론 확률은 회로와 측정 방법을 정하면 계산되는 값입니다. 몇 번만 뽑으면 성공이 0회이거나 두 방법의 순서가 이론과 반대로 보일 수 있어요. 같은 조건으로 더 뽑아 기록을 비교해 보세요.', ['record','theory','more_shots'],
    '예를 들어 100번 중 18번이 15분이었다면 이번 기록은 18%예요. 버튼을 다시 눌러 100회 중 23회가 더 나왔다면, 누적으로는 200회 중 41회인 20.5%예요.');
  topic('record', ['내 측정 기록을 읽어 주세요', '내가 몇 번 성공했지?', '내가 방금 얻은 성공률이 얼마야?', 'How many successful shots have I measured?', 'What are my current shot counts?'],
    ctx=>{
      const o=ctx.onPage&&ctx.state?.observation;
      if(!o) return '빵집에서 두 오븐이 동시에 끝나는 배치를 만들고 서버실 측정 화면을 열면 기록을 확인할 수 있어요. 두 조건의 성공 횟수는 따로 누적해요.';
      const show=(label,r)=>label+(r.shots?' '+r.shots+'회 중 '+r.hits+'회 성공('+pct(r.hits/r.shots)+')':'는 아직 실행 전');
      return show(names.mid,o.mid)+', '+show(names.final,o.final)+'이에요. '+(o.mid.shots&&o.final.shots?'관측 빈도는 직접 뽑은 결과이므로 이론 확률과 조금 다를 수 있어요.':'두 방식을 한 번씩 실행하고 빈도를 비교해 보세요.');
    }, ['sampling','theory','reset']);
  topic('known', ['이론값을 아는데 왜 또 뽑나요?', '확률을 알면 이미 끝난 것 아닌가요?', '모의실험에는 shots가 왜 필요하죠?', 'If we know the probability, why sample?', 'Is there any point in sampling an already known distribution?'],
    '이 작은 빵집에서는 이상적인 회로의 확률과 최적 배치를 이미 계산할 수 있어요. 다시 뽑는 목적은 관측 빈도가 어떻게 흔들리고 읽기 방법에 따라 분포가 어떻게 바뀌는지 체험하는 것이에요. 실제 장치에서는 그 장치가 내는 빈도를 추정할 때, 새로운 문제에서는 사용할 작업표 후보를 얻을 때 shots를 씁니다.', ['hardware','sampling','tuning']);
  topic('interpret', ['빵집 체험의 결과를 어떻게 해석하나요?', '빵집 화면의 숫자 중 어디를 봐요?', '빵집 비교 결과를 한 문장으로 정리해줘', 'How do I interpret the bakery results?', 'What should I look for in the oven experiment results?'],
    ctx => guided(ctx, '첫 작업표에서는 A와 B가 언제 끝나고 한쪽이 얼마나 기다리는지 보세요. 회로 화면에서는 두 조건 각각에서 15분 배치가 몇 번 나왔는지 직접 셉니다.', ()=>'직접 만든 작업표에서는 두 오븐의 끝나는 시각을 보세요. 이어지는 회로 화면에서는 같은 주문을 뽑았을 때의 ‘15분 성공 횟수 / 실행 횟수’를 비교해요. 이 회로에서 끝에만 읽으면 간섭으로 성공 배치가 더 자주 나오지만, 고전 규칙과의 평균 완료 시간이나 실제 계산 속도는 별개의 지표예요.'), ['middle','advantage','fair']);
  topic('idle_time', ['왜 오븐 두 대에 빵을 나눠야 해요?', '빵을 왜 나누는 거예요?', '불균형한 배치가 왜 나쁘죠?', '한 오븐에만 빵을 몰아주면 어떻게 돼요?', 'Why split the bread between two ovens?', 'Why is balancing the oven load beneficial?'],
    '모든 빵을 한 오븐에서 굽는 데는 30분이 걸리고 그동안 다른 오븐은 쉬어요. 일부를 넘기면 두 오븐이 동시에 일해서 마지막 빵이 일찍 나올 수 있어요. 두 오븐의 작업 막대가 얼마나 비슷한 길이인지 살펴보세요.', ['parallel','optimal','order']);
  topic('after_solution', ['15분을 찾았는데 그다음에는 뭘 해요?', '서버실로 왜 안 넘어가죠?', '언제 빵집에서 서버실을 열 수 있어요?', 'How do I unlock the server room?', 'What do I do next after solving the bread puzzle?'],
    '다섯 빵을 모두 놓고 두 오븐의 합계를 각각 15분으로 맞추면 서버실 장면이 열려요. 전환 직후 측정 시점에 따라 15분짜리 작업표를 얻는 빈도가 달라질지 예측하고, 읽기 방법을 바꿔 각각 실행해 보세요.', ['hint','prediction','middle']);
  topic('second', ['37분 납품 도전은 열렸나요?', '빵 여덟 개 두 번째 주문이 있나요?', 'Where is the 37-minute delivery challenge?', 'Is the second bakery order playable?'],
    '현재 빵집에서 조작할 수 있는 주문은 8·7·6·5·4분짜리 빵 다섯 개예요. 37분 납품을 목표로 한 빵 여덟 개 주문은 별도의 체험 아이디어예요. 지금 체험의 다음 장면은 슈퍼컴퓨터실의 두 측정 방식 비교입니다.', ['purpose','prediction','shots']);
  const byId = new Map(entries.map(e=>[e.id,e]));
  const norm = text => text.normalize('NFKC').toLowerCase().replace(/[’']/g,'').replace(/[\s\p{P}\p{S}]+/gu,'');
  const known = new Map();
  for (const entry of entries) {
    for (const q of entry.questions) known.set(norm(q),entry.id);
    entry.followups = entry.followIds.map(id=>byId.get(id).questions[0]);
    delete entry.followIds;
  }
  // Specific question types precede broad concepts. The shared router establishes
  // the mission first, so an unrelated lesson keeps its own meaning of a "shot".
  const rules = [
    ['after_solution', /다음.{0,5}(?:단계|뭘|뭐)|(?:15\s*분|다구웠|다 구웠|찾았).{0,14}(?:이후|다음|다시 해야|이제 뭐)|안.{0,4}(?:넘어가|변하|바뀌)|(?:언제|어떻게).{0,20}(?:서버실|변신).{0,10}(?:열|접근|들어|보|시작)|unlock|after (?:solving|completing)|what(?: to do| happens)? next/i],
    ['interpret', /(?:결과|체험|실험|비교).{0,18}(?:무슨\s*뜻|어떤\s*뜻|해석|요약|정리|의미|알아낼|무엇을 보여|한 ?문장|한 ?줄)|숫자.{0,9}(?:어디|뭘|무엇)|what (?:do|can) (?:we|i) (?:conclude|infer|learn from the results)|interpret|take.?away|summari[sz]e/i],
    ['idle_time', /빵.{0,7}(?:왜|굳이).{0,5}(?:나누|나눠)|오븐.{0,14}(?:몰아|몰면|하나에만|한쪽에만)|(?:왜|굳이).{0,20}(?:두\s*(?:군데|곳|대)|양쪽).{0,15}(?:나눠|나누|분배)|why (?:split|distribute|balance)|all.{0,10}(?:in|to) one oven/i],
    ['second', /37\s*분|37[- ]?minute|두\s*번째\s*(?:주문|빵집)|second\s*(?:order|bakery)/i],
    ['hint', /정답\s*(?:없이|말고|빼고)|(?:스포|답)\s*없이|힌트|귀띔|단서\s*(?:하나|좀)|막혔|막히|실마리|\bhints?\b|stuck|without (?:telling|the solution)/i],
    ['known', /(?:알|아는|이미|계산).{0,18}(?:왜|끝|굳이|필요|다시)|(?:굳이|왜).{0,10}(?:다시|또).{0,12}(?:뽑|실행|테스트|측정)|already know|already (?:have|computed)|known (?:probabilit|distribution)|why sample if|point in sampling/i],
    ['tuning', /각도|감마|베타|파라미터|매개변수|튜닝|1152|1,152|정답.{0,12}모르.{0,15}(?:회로|조정)|\b(?:gamma|beta|parameters?|angles?|tun(?:e|ed|ing))\b|without knowing the answer/i],
    ['fair', /공정|벽시계|(?:계산|소요)\s*시간.{0,16}(?:비교|샷|15분|굽)|(?:샷|shot).{0,14}(?:비용|공정)|runtime|wall[- ]clock|fair(?:ly)?|benchmark|time.to.solution/i],
    ['target', /3[.,]125|10[.,]669|그림.{0,12}(?:성공률|반|절반|이론값|표랑|다르)|(?:특정|한|하나의)\s*(?:도착|목표)?\s*배치.{0,12}(?:확률|성공률)|(?:한\s*배치|그림).{0,18}(?:전체|합친)|half the|one target|single (?:target|assignment|layout)|one (?:orientation|specific (?:assignment|layout))/i],
    ['record', /내(?:가|\s*가)?\s*(?:방금\s*)?(?:측정\s*기록|측정\s*횟수|측정\s*결과|몇\s*(?:회|번)|성공률|성공\s*횟수|관측\s*(?:기록|값))|(?:지금|지금까지|방금)\s*(?:몇\s*(?:번|회)|측정한\s*기록)|내\s*결과\s*(?:읽|알려)|기록.{0,6}읽어|my (?:current )?(?:shot counts|measured (?:results|rate)|success rate|measurement record)|how many .* (?:i |my )?(?:got|measured|hit)/i],
    ['reset', /초기화|처음부터|기록.{0,7}(?:삭제|지우|없애|비우)|다시.{0,5}예측|예측.{0,6}(?:다시|변경|바꾸|수정)|reset|restart|clear.{0,10}(?:counts?|record|shots?)/i],
    ['prediction', /예측|예상.{0,8}(?:고르|선택|묻)|서버실.{0,8}(?:뭘|무엇|뭐하|어떻게)|predict|guess (?:before|which)|after (?:the )?transformation.{0,15}(?:next|do)/i],
    ['sampling', /(?<![0-9])0\s*(?:회|번|퍼센트|%)|(?:결과|빈도|관측|실측).{0,12}(?:반대|거꾸로|뒤집|흔들|들쑥|이론과|안맞|안\s*맞|달라요|틀려|매번 달)|(?:이론|예상).{0,10}(?:안\s*맞|다른|어긋|오차)|(?:실패|성공).{0,8}(?:연속|한\s*번도)|연속.{0,6}실패|(?:zero|no) (?:hits?|success)|fluctuat|opposite order|my results?.{0,12}(?:different|differ|reverse)|observed.{0,14}(?:expected|theor)/i],
    ['middle_hit', /화면.{0,8}(?:보면|바라|보는|보기만|쳐다)|중간.{0,18}(?:이미|정답|성공|최종.{0,4}다르)|바뀐.{0,5}작업표\s*채점|screen.{0,15}(?:measur|count)|(?:look|watch).{0,14}(?:screen|display)|(?:hit|success|optimal).{0,12}(?:in the middle|middle outcome)|middle.{0,13}(?:already|count as)/i],
    ['guarantee', /(?:보장|반드시|무조건|틀림없이|확실히|꼭|매번|늘|항상|적어도.?한.?번|한.?번이라도).{0,22}(?:성공|정답|최적|맞|15\s*분)|(?:성공|정답|최적).{0,15}(?:보장|반드시|무조건|매번|항상|확실)|(?:guarantee|always|every (?:shot|time)|at least once|definitely).{0,35}(?:optimal|optimum|correct|right|solution|succe|best|15[- ]min)|(?:optimal|optimum|right|solution|success|correct).{0,18}(?:guaranteed|every (?:time|shot)|always)/i],
    ['more_shots', /(?:shot|샷|횟수|시행|반복|측정).{0,15}(?:늘리|많이|많으|더\s*뽑|늘면|늘려|계속하|늘릴|늘어|좋아지)|많이\s*(?:측정|뽑|실행)|왜\s*(?:반복|여러\s*번)|more (?:shots|runs|samples)|increas.{0,10}(?:shots|samples)|why repeat|multiple shots/i],
    ['shots', /\bshots?\b|(?:\d|한|하나|여러)\s*(?:회|번)\s*(?:반복|실행)|샷|쇼트|4096|4,096|한\s*번의\s*시행|one run|repetitions/i],
    ['arrows', /화살표|보강|상쇄|경로\s*(?:확대|그림|화살)|arrow|phasor|constructive|destructive|cancel(?:lation|ling)?|add (?:them|up)/i],
    ['interference', /(?:중간|미리|도중|마지막|끝에서|읽는\s*시점|측정\s*시점).{0,35}(?:왜|이유|차이|다른|달라|바꾸는|영향|작동|효과|비교)|왜.{0,12}(?:중간|마지막|먼저\s*읽)|간섭.{0,10}(?:실험|결과)|why.{0,16}(?:mid|early|end|read|measur)|difference.{0,24}(?:read|measur)|only (?:read|measure) at the end/i],
    ['middle', /(?:큐비트|작업표|배치|퀀텀\s*신호).{0,10}읽는다는|중간\s*(?:에|배치|측정|읽|판독)|도중에|반쯤|먼저\s*(?:읽|측정)|마지막에만|끝에서만|빵집\s*다음|mid[- ]?(?:circuit|read|measurement)|(?:read|measur|look|check|peek).{0,16}(?:middle|halfway|partway|midway)|reading in the middle|last[- ]only/i],
    ['mirror', /맞바|뒤바|뒤집.{0,5}배치|바꿔도\s*(?:정답|성공|같)|정답.{0,10}(?:2개|두\s*(?:개|가지))|(?:두\s*(?:개|가지)|2개).{0,10}정답|swap|mirror|symmetr|two (?:optima|optimal ass|solutions)/i],
    ['theory', /6[.,]25|21[.,]34|이론\s*(?:확률|성공률|값)|(?:15\s*분|최적).{0,12}(?:이론|확률|몇\s*%|성공률)|theoretical (?:rate|probabilit|chance)|probability of (?:a |the |an )?(?:success|optimal|15[- ]min)/i],
    ['hardware', /실제\s*(?:양자\s*)?(?:장치|하드웨어|컴퓨터|기기|장비)|진짜\s*(?:양자|장비)|(?:실기기|하드웨어|QPU|기기\s*오차)|real (?:device|quantum|hardware)|on hardware|physical (?:computer|device)/i],
    ['greedy', /17\s*분|긴\s*(?:작업|빵)|(?:오래|긴\s*것).{0,10}먼저|그리디|탐욕|greedy|longest.{0,8}first|17[- ]minute/i],
    ['uniform', /무작위|랜덤|동전.{0,10}(?:던져|오븐|정하|작업)|random|flip.{0,10}coin/i],
    ['advantage', /(?:양자|퀀텀).{0,9}(?:아니면|없으면|없이|꼭\s*필요|필수)|without (?:any )?quantum|need a quantum computer|(?:성과|성능|점수).{0,8}(?:좋아|좋지|나아)|우위|장점|이점|뭐가\s*(?:더\s*)?(?:좋|낫)|(?:양자|회로).{0,18}(?:빠르|빠른|빠른가|낫나|항상\s*이기|유리|잘하)|고전.{0,15}(?:양자|성능)|advantage|faster|better than|speedup|outperform|benefit/i],
    ['encoding', /큐[비빗](?:트|트가|이)?.{0,10}(?:빵인|빵이|무슨\s*역할)|[ab]{5}|A\s*\/\s*B.{0,10}(?:글자|뜻)|각\s*(?:비트|큐비트|자리)|큐비트.{0,12}(?:뜻|담|나타|의미)|다섯\s*글자|encod|bit\s*string|what do.{0,8}qubits/i],
    ['candidates', /32\s*(?:개|가지)|서른두|경우의\s*수|몇\s*(?:개|가지).{0,8}(?:배치|조합|후보)|후보.{0,6}몇|32\s*(?:candidates|schedules|assignments|paths)|how many.{0,24}(?:assignments|schedules|candidates|ways)/i],
    ['phase', /위상|섞기|벌점|위상이|phase|mixer|mixing|penalt|cost function/i],
    ['qaoa', /qaoa|큐에이오에이|근사\s*최적화|양자.{0,13}(?:후보를|어떻게.{0,4}(?:뽑|고르|선택))|how.{0,12}(?:circuit|quantum).{0,15}(?:choose|select|pick)/i],
    ['current', /내\s*(?:배치|작업표|오븐)|지금.{0,15}(?:오븐|노드|남은\s*빵)|현재.{0,10}(?:몇\s*분|어느\s*쪽|얼마|배치)|my (?:current )?(?:schedule|layout|ovens?)|current (?:layout|schedule)|my orders? (?:take|finish)/i],
    ['solution', /어떤.{0,6}오븐.{0,8}(?:배치|넣어|넣나)|정답|해답|최적\s*배치.{0,8}(?:알려|보여|뭐|어떤|어떻)|(?:15분|최단).{0,12}(?:만들려|만들어|어떻게\s*(?:만들|나눠)|조합\s*알려)|solution|solve (?:it|the bakery)|which.{0,8}(?:loaves|breads).{0,14}(?:which|together|15)/i],
    ['optimal', /최단|최소\s*시간|하한|14\s*분|15\s*분.{0,6}(?:한계|이유|증명|최적)|왜.{0,8}15\s*분|why.{0,18}(?:15|fifteen|14)|optimality|lower bound|prove.{0,12}optim/i],
    ['times', /(?:바게트|크루아상|참깨빵|깜빠뉴|땋은빵|각각의?\s*빵|빵\s*(?:종류|다섯)).{0,16}(?:몇\s*분|시간|오래)|baking times|how long.{0,12}(?:each|baguette)|which breads/i],
    ['mapping', /유전체|벼\s*서열|작물|유전자|곡물|genom|crop|sequence analysis|mapping.{0,8}jobs/i],
    ['hpc', /오븐.{0,9}(?:대응|뭘 뜻|무슨 역할)|ovens?.{0,15}(?:represent|stand for)|\bservers?\b|슈퍼\s*컴|서버|계산\s*노드|서버랙|컴퓨터실|\bhpc\b|supercomputer|comput(?:e|ing) cluster|server rack|nodes?|transform|morph/i],
    ['order', /순서.{0,12}(?:바꾸|바꿔|영향|중요)|오븐\s*안|한\s*오븐\s*내|reorder|order.{0,16}(?:matter|same oven)|within (?:an|one|the same) oven/i],
    ['playback', /재생|변신.{0,7}다시|돌아가|되돌|다시\s*보기|replay|return to my|playback/i],
    ['parallel', /완료\s*시간|끝나.*기다|병렬|두\s*작업\s*막대|makespan|idle|finish time|larger oven|parallel/i],
    ['controls', /어케.{0,3}(?:해|하)|플레이.{0,5}(?:어떻게|방법)|드래그|어떻게\s*(?:옮|넣|조작)|안\s*(?:옮|넣|움직)|버튼으로|조작법|끌어|휴대폰|모바일|drag|how (?:to|do i).{0,12}(?:move|put|play)|touchscreen/i],
    ['relation', /(?:bread|bakery).{0,17}(?:for quantum|and quantum)|왜\s*(?:굳이\s*)?빵으로|(?:무슨|어떤)\s*(?:상관|관련|관계)|양자.{0,6}(?:어디|연결)|양자.{0,12}(?:무슨\s*관계|왜\s*쓰|왜\s*사용)|왜.{0,5}양자|양자적|what.{0,15}(?:quantum about|to do with quantum)|what makes.{0,15}quantum/i]
  ];
  function route(question, ctx={}) {
    const exact=known.get(norm(question));
    if (exact) return exact;
    const q=question.normalize('NFKC').replace(/[’']/g,'');
    const prev=byId.get(ctx.previousId);
    const short=q.replace(/[?!.？。\s]/g,'');
    if(prev && /^(?:예시(?:를|는)?(?:도|를)?(?:알려줘|주세요|보여줘)?|예를들면|그럼예시는요|쉽게(?:설명해줘|말해줘)?|다시쉽게|그게무슨뜻|무슨뜻(?:이야|인가요)?|forexample|anexample|exampleplease|moresimply|simplerplease|explainmoresimply)$/i.test(short)) return prev.id;
    for(const [id,pattern] of rules) if(pattern.test(q)) return id;
    if(prev && /^(?:왜|왜요|왜그래요|왜그런데요|그다음은|그럼어떻게|why|whyisthat|thenwhat|whatnext)$/i.test(short)) {
      if(['middle','middle_hit','prediction','theory','phase'].includes(prev.id)) return 'interference';
      if(prev.id==='solution')return 'optimal';
      if(prev.id==='purpose')return 'relation';
      return byId.has(prev.id) ? known.get(norm(prev.followups[0])) : null;
    }
    if(/(?:이걸|이거|이것|실험|체험|빵집).{0,6}왜.{0,5}(?:하|해)|(?:15\s*분|목표).{0,14}(?:왜 찾아|왜 찾|뭐하러)|(?:뭘|뭐를|무엇을|무얼).{0,9}(?:실험|가르|확인|관찰)|(?:뭐|무슨).{0,3}(?:하는 곳|하는곳)|어떤\s*(?:실험|체험)|무슨\s*(?:실험|체험)|뭘\s*(?:하는|보는|배우)|봐야.{0,12}(?:뭐|무엇)|처음.*(?:해|하)|뭐하|목적|(?:빵집|오븐).{0,8}(?:뭐야|뭔가요|알려|설명)|what.{0,14}(?:about|bakery|oven)|how to start/i.test(q))return 'purpose';
    return null;
  }
  window.QPlayMissionBakery = Object.freeze({
    prompts:[byId.get('purpose').questions[0],byId.get('hint').questions[0],byId.get('relation').questions[0]],
    entries, route
  });
})();
