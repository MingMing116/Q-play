(() => {
  'use strict';
  const prompts = ['내 배치는 몇 분 걸려요?', '정답 없이 힌트만 주세요', '여기서 양자는 무엇을 하나요?'];
  const labPrompts = {
    prediction:'여기서는 무엇을 예측하나요?',
    record:'내 측정 기록을 읽어 주세요',
    reason:'중간에 읽으면 왜 결과가 달라지나요?',
    target:'그림 속 한 배치와 15분 성공률은 어떻게 다른가요?'
  };
  const labPatterns = {
    target:/그림\s*속\s*한\s*배치|(?:한|하나의|특정)\s*(?:목표\s*)?배치.*(?:확률|성공|15분)|(?:반대|거울|뒤바꾼|맞바꾼|뒤집은)\s*배치|(?:one|single|specific|one target|mirror|swapped) (?:target|layout|assignment|schedule)|why (?:double|twice)/i,
    prediction:/무엇을?\s*예측|어떻게\s*예측|내\s*예측|어느\s*쪽.*(?:많|자주)|\bpredict(?:ion|ed)?\b|which (?:one|method|mode).*more/i,
    record:/내\s*(?:측정|관측|기록|실험\s*결과|빈도|성공률)|(?:측정|시행|관측)\s*(?:기록|횟수|빈도)|(?:성공|15분).*몇\s*(?:번|회)|몇\s*번.*성공|(?:이론|예상).*다른\s*이유|(?:관측|실측).*이론|0\s*(?:번|회).*?(?:나와|나왔|성공)|표본|my (?:shots?\b|measurements?|results?|hit rate|counts?|observations?)|how (?:often|many times).*15|how many (?:shots|hits)|sample (?:size|frequency)|(?:observed|measured) (?:rate|frequency)/i,
    reason:/중간\s*(?:에|에서|측정|읽)|마지막\s*에?만?\s*(?:읽|측정)|(?:화살표|경로).*?(?:겹|합|방향|길이|간섭)|(?:두\s*(?:방식|조건)|왜).{0,15}(?:빈도|성공률).*다|\b(?:mid(?:dle)?[- ](?:circuit|read|measure\w*)|intermediate measurement|midway|read(?:ing)? early|mix(?:er|ing) stage)\b|(?:read|measur|peek|look)\w* .{0,28}(?:middle|halfway|only at the end|before (?:the )?mix)|(?:arrows?|paths?).*(?:cancel|interfer|add)|why.*(?:frequenc|rates?).*differ/i,
    theory:/이론\s*(?:확률|값|성공률)|(?:15분|최적\s*배치).*확률|theoretical (?:probabilit|chance|rate)|probability of (?:an? )?(?:optimal|15[- ]minute)/i
  };
  const predictionLabels = {mid:'중간에 읽기', final:'마지막에만 읽기', same:'두 조건이 같다'};
  const predictionGuide = '같은 회로에서 15분 배치가 어느 쪽에서 더 자주 나올지 예상해 보세요. 한쪽은 섞기 전에 다섯 큐비트를 모두 읽고, 다른 쪽은 마지막에만 읽어요. 두 조건이 같다는 예측도 고를 수 있어요.';
  const percent = probability => (100 * probability).toFixed(2) + '%';
  function observed(label, row) {
    return row.shots
      ? label + '에서는 ' + row.shots + '회 중 ' + row.hits + '회 성공했어요(' + percent(row.hits / row.shots) + ').'
      : label + '는 아직 측정 전이에요.';
  }
  function labReply(question, observation, model) {
    let intent = Object.keys(labPatterns).find(key => labPatterns[key].test(question));
    if (!intent && /(?:32\s*(?:개|가지)|서른두).*경로|32 (?:paths|routes)|(?:화살표|arrows?).*(?:무슨|무엇|뭔|mean|represent)|what.*arrows? (?:show|mean|represent)/i.test(question)) intent = 'paths';
    if (!intent && /힌트|\bhint\b/i.test(question)) intent = 'prediction';
    if (!intent) return null;
    const {prediction, mid, final} = observation;
    const both = mid.shots > 0 && final.shots > 0;
    const choices = prediction ? ['record','reason','target'] : ['prediction'];
    const followups = choices.filter(key => key !== intent).map(key => labPrompts[key]);
    if (!followups.length) followups.push(prompts[0]);
    let text;
    if (!prediction) text = predictionGuide;
    else if (intent === 'record') {
      text = observed('중간에 읽기', mid) + ' ' + observed('마지막에만 읽기', final) + ' ';
      text += both ? '몇 번만 뽑으면 관측 비율의 순서가 바뀔 수도 있어요. 양쪽을 같은 횟수만큼 더 실행해 보세요.'
        : '아직 실행하지 않은 조건도 직접 측정해 보세요.';
    } else if (intent === 'prediction') {
      text = '화면에 남긴 예측은 ‘' + predictionLabels[prediction] + '’예요. ';
      text += both ? '실제로 각 조건에서 15분 배치를 몇 번 얻었는지 비교해 보세요.' : '각 조건을 직접 실행해 두 성공 횟수를 비교해 보세요.';
    } else if (!both) {
      text = '예측을 기록했어요. 같은 다섯 작업으로 두 조건을 각각 실행해 보세요. 중간에 어떤 값이 기록되든 모든 시행을 성공률 계산에 포함해요.';
    } else if (intent === 'paths') {
      text = '큐비트 다섯 개는 각각 A나 B 중 한 곳을 가리켜서 중간 배치가 32가지예요. 그림은 이 중간 배치들에서 같은 최종 배치 하나로 이어지는 경로를 보여줘요. 마지막에만 읽는 조건에서는 각 화살표의 길이가 그 경로의 진폭 크기이고, 방향이 위상을 나타내요. 화살표를 모두 더한 길이의 제곱이 그 최종 배치의 확률이에요.';
    } else if (intent === 'target') {
      const theory = model.measurementLab();
      const target = model.measurementPaths(theory.optimalBits[0]);
      text = '3D 그림은 A에 8·7분 작업이 들어가는 한 배치를 따라가요. 이 배치만 나올 확률은 중간에 읽으면 ' + percent(target.midProbability) + ', 마지막에만 읽으면 ' + percent(target.finalProbability) + '예요. A와 B를 통째로 바꿔도 15분이라 성공 집계에는 두 배치가 모두 들어갑니다.';
    } else {
      const {optimum} = model.measurementLab();
      text = '섞기 전에 어느 배치인지 읽어 기록하면, 중간 결과별로 나눠 각 경로의 확률을 더해요. 그 기록을 이용해 이후 회로를 바꾸지는 않아요. 마지막에만 읽으면 같은 최종 배치로 이어지는 경로의 진폭이 방향을 가진 화살표처럼 더해져요. 같은 방향은 보강되고 반대 방향은 상쇄됩니다. 이 회로의 15분 성공 이론 확률은 중간에 읽기 ' + percent(optimum.mid) + ', 마지막에만 읽기 ' + percent(optimum.final) + '예요.';
    }
    return {text, usesRecord:true, followups};
  }
  const patterns = [
    /내\s*배치|현재\s*(배치|작업표)|오븐.*몇\s*분|언제\s*(열|끝)|my (schedule|layout|ovens)|when (?:does|can) (?:my |the )?(?:shop|bakery) open|my .*finish/i,
    /힌트|단서.{0,5}주|\bhint\b|give me a clue/i,
    /여기서\s*양자|(?:빵집|이\s*배치|이\s*퍼즐).*양자|양자.*(?:빵|오븐|이\s*퍼즐)|qaoa.*(?:bakery|oven|schedule|here)|quantum.*(?:bakery|ovens?|puzzle|here)/i
  ];
  function answer(question, read) {
    const state = read();
    if (!state) return null;
    const model = window.QPlayBakeryModel;
    if (state.observation && state.mode === 'hpc') {
      const reply = labReply(question, state.observation, model);
      if (reply) return reply;
    }
    const intent = patterns.findIndex(pattern => pattern.test(question));
    if (intent < 0) return null;
    const plan = model.schedule(state.lanes);
    const unit = state.mode === 'hpc' ? '노드' : '오븐';
    const item = state.mode === 'hpc' ? '작업' : '빵';
    const gap = Math.abs(plan.loads[0] - plan.loads[1]);
    let text;
    if (intent === 0) {
      text = unit + ' A에는 ' + plan.loads[0] + '분, B에는 ' + plan.loads[1] + '분이 배정돼 있어요. ';
      text += plan.complete
        ? '두 곳을 동시에 시작하면 마지막 ' + item + '이 끝나는 시각은 ' + plan.makespan + '분 후예요. ' +
          (gap ? '먼저 끝난 쪽은 ' + gap + '분 동안 비어요.' : '두 곳이 동시에 끝나므로 쉬는 시간이 없어요.')
        : '아직 배정할 ' + item + '이 ' + (model.jobs.length - plan.count) + '개 남아 있어요. 다 놓으면 전체 완료 시각을 알 수 있어요.';
    } else if (intent === 1) {
      text = plan.optimal
        ? '두 작업표가 동시에 끝나요. 전체 작업 시간을 모두 더한 뒤, 두 곳이 쉴 틈 없이 나눠 맡을 때 몇 분이 되는지 확인해 보세요.'
        : plan.complete
          ? '두 작업표의 길이가 ' + gap + '분 달라요. 한쪽에서 하나를 옮기거나, 두 곳에서 하나씩 맞바꿔 보세요. 두 작업표의 끝이 가까워지는 조합을 찾아보세요.'
          : '긴 ' + item + '부터 두 곳에 나눠 보세요. 나머지를 모두 놓고 나면 한쪽이 먼저 끝나는지 눈으로 비교할 수 있어요.';
    } else {
      text = '이 퍼즐에서는 큐비트 다섯 개로 배치를 표현해요. 각 큐비트를 읽은 값이 한 작업을 A와 B 중 어디에 넣을지 정합니다. 회로는 두 곳의 작업량 차이에 따라 후보들의 위상을 바꾼 뒤 섞습니다. 회로를 재서 얻은 배치도 직접 만든 배치와 같은 시계로 채점해요.';
      if (state.revealed) {
        const comparison = model.compare();
        text += ' 이 모의회로에서 뽑은 배치의 평균 완료 시간은 ' + comparison.quantumMean.toFixed(2) + '분이고, 오래 걸리는 작업부터 먼저 비는 곳에 보내는 규칙은 ' + comparison.greedyMinutes + '분이에요. 이 시간은 배정된 작업을 마치는 데 걸리는 시간입니다.';
      }
    }
    if (state.preview && intent === 0) text = '지금은 ‘' + state.preview + '’ 작업표를 보고 있어요. ' + text;
    return {text, usesRecord:true, followups:prompts.filter((_, index) => index !== intent)};
  }
  window.QPlayBakeryTutor = {get prompts() {
    const state = window.QPlayBakery?.current();
    if (!state?.observation || state.mode !== 'hpc') return prompts;
    return state.observation.prediction
      ? [labPrompts.record, labPrompts.reason, labPrompts.target]
      : [labPrompts.prediction, ...prompts.slice(0,2)];
  }, answer};
})();
