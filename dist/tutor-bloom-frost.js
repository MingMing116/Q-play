(() => {
  'use strict';

  const clean = question => String(question || '').normalize('NFKC').toLowerCase().replace(/\s+/g, '');
  const elaborate = q => /^(그건|그게|그차이는|그건대체)?(왜(요|그래요|그런가요|그런거예요|그런거야|그렇게돼요)?|예를들면|쉽게(말하면|설명해줘)?|예시(를들어줘)?|더자세히(설명해줘)?|다시설명(해줘)?|무슨뜻(이에요)?)[?？!.]*$/.test(q);
  const continuation = q => elaborate(q) || /^(그럼|그렇다면)[?？!.]*$/.test(q);
  const namesOf = records => records.map(row => row[0] + '년').join('·');
  const errorDays = (date, truth) => Math.abs(date - truth).toFixed(2) + '일';

  function bloom({read, archive, meanDate, scoreDate, modeLabels, compareMode}) {
    const prompts = ['어느 해가 올해와 가장 닮았나요?', '겨울 추위만 쓰면 어떻게 돼요?', '내가 고른 해로 언제 꽃이 피나요?'];
    const otherModes = ['both', 'winter', 'spring'];
    function contextKey() {
      const s = read();
      return [s.year, s.mode, namesOf(s.selected), s.submitted].join('|');
    }
    function requestedMode(q) {
      if (/(겨울|추위)(추위|단서|정보|지표|자료|날씨|의)?(만|만으로|만쓰|쪽)|봄(온기)?(없이|빼|제외|가리|가려)/.test(q)) return 'winter';
      if (/(봄|온기)(온기|단서|정보|지표|자료|날씨|의)?(만|만으로|만쓰|쪽)|겨울(추위)?(없이|빼|제외|가리|가려)/.test(q)) return 'spring';
      if (/(두(계절|단서|지표)(를|를다|를모두)?(모두|다|함께|같이|쓰|사용)|겨울.{0,5}봄.{0,4}(함께|같이|모두|둘다)|둘다|모두쓰)/.test(q)) return 'both';
      return null;
    }
    function lettersIn(question) {
      // Only free-standing A–H labels; e.g. “B년과 G년” or “A+C”, never part of an English word.
      return [...new Set([...String(question).matchAll(/(?<![a-z])([a-h])(?![a-z])/gi)].map(m => m[1].toUpperCase()))];
    }
    function intent(question, memory) {
      const q = clean(question);
      if (/(전|과거|지난|이전)(번|예보|시도|기록|결과)|최근예보/.test(q)) return 'history';
      if (/(올해|이번해|방금|제출).{0,14}(관측일|개화일|관측된날짜)|(실제개화일|모의관측일).{0,8}(언제|며칠)/.test(q)) return 'result';
      if (/(현재|지금|이번).{0,14}(어떤|무슨|어느)(날씨|계절)?단서|(어떤|무슨)(날씨|계절)?단서.{0,5}(써|쓰|사용)/.test(q)) return 'setup';
      if (/(실제|현실|실무|현장).{0,12}(벚꽃|개화|예보|데이터|자료|관측|연구|정확|우위)|연구(결과|근거)|가상자료|실측자료/.test(q)) return 'evidence';
      if (/(이실험|여기|벚꽃예보).{0,14}(장점|이점|좋|양자방식|속도|우위|빠르|우수)/.test(q)) return 'evidence';
      if (/(유사도|비중|가중치|가중평균|날씨.{0,8}겹침|양자.{0,5}겹침)/.test(q)) return 'weights';
      if (/(닮|가장가까운해|비슷한해|어떤해를고|어느해를고|추천.{0,3}해|해.{0,3}추천|날씨가까)/.test(q)) return 'nearest';
      if (lettersIn(question).length || /내가고른(한|두)?해|내예보|내예측|고른(한|두)?해|중간날짜|두해를고|한해를고|몇개.{0,4}고/.test(q)) return 'picked';
      if (requestedMode(q) || /(단서|계절|지표).{0,8}(바꾸|변경|바뀌|줄이|빼면|비교)|다른단서/.test(q)) return 'modes';
      if (/반올림|같은날짜|날짜.{0,5}같|왜오차|소수점/.test(q)) return 'rounding';
      if (/관측일|개화일|벚꽃|오차|누가.{0,5}(가깝|잘|맞)|어느.{0,5}(정확|가깝)|더.{0,4}(정확|잘맞)|이번.{0,4}(결과|예보)|제출한.{0,4}(결과|예보)|현재.{0,3}(결과|예보)|개화.{0,5}(고전|양자)|예측일/.test(q)) return 'result';
      if (/(어떻게|뭘|무엇부터).{0,5}(시작|고르|고를)|(지금|현재).{0,4}(선택|조건)|무슨단서/.test(q)) return 'setup';
      return memory?.topic && continuation(q) ? memory.topic : null;
    }
    function answer(question, oldMemory) {
      const key = contextKey(), memory = oldMemory?.key === key ? oldMemory : {};
      const q = clean(question), s = read(), topic = intent(question, memory);
      if (!topic) return null;
      const mode = requestedMode(q) || (continuation(q) ? memory.mode : null) || s.mode;
      const model = compareMode(mode), reply = (text, followups, extra = {}) =>
        ({text, followups, memory:{key, topic, mode, ...extra}});
      const similar = [...model.rows].sort((a, b) => a.dist - b.dist);
      const gate = s.selected.length ? '고른 해는 ' + namesOf(s.selected) + '이고 내 예측은 ' + scoreDate(meanDate(s.selected)) + ' 무렵이에요. 「예측 제출하고 관측일 열기」를 누르면 세 예측의 오차를 비교할 수 있어요.'
        : '올해와 닮았다고 생각하는 과거 해를 한두 개 골라 예측을 제출하면 모의 관측일과 세 가지 오차를 열 수 있어요.';
      if (elaborate(q) && topic === 'nearest') {
        const first = similar[0], last = similar[similar.length-1];
        return reply('올해와 ' + first.record[0] + '년 사이의 날씨 지표 거리는 ' + first.dist.toFixed(2) + '이고, ' + last.record[0] + '년까지의 거리는 ' + last.dist.toFixed(2) + '예요. 거리가 작을수록 현재 단서가 더 닮았다는 뜻이에요. 단서를 하나 가리면 그 계절의 차이는 거리에 들어가지 않아요.', ['겨울 추위만 쓰면 어느 해가 가장 닮았나요?', '어느 해의 비중이 가장 커요?']);
      }
      if (elaborate(q) && (topic === 'weights' || topic === 'modes')) {
        const row = model.rows.find(r => r.record[0] === memory.ids?.[0]) || similar[0];
        return reply('예를 들어 ' + row.record[0] + '년은 「' + modeLabels[mode] + '」에서 거리 ' + row.dist.toFixed(2) + ', 고전 유사도 ' + row.g.toFixed(2) + ', 양자 유사도 ' + row.q.toFixed(2) + '예요. 이 해의 개화일 ' + scoreDate(row.record[3]) + '이 평균을 얼마나 당길지는 나머지 일곱 해와의 상대적인 비중으로 정해요.', [row.record[0] + '년의 비중은?', '봄 온기만 쓰면 어떻게 돼요?'], {ids:[row.record[0]]});
      }
      if (elaborate(q) && topic === 'result' && s.submitted) {
        return reply('내 예측은 ' + namesOf(s.selected) + '만 사용해요. 두 모형은 모든 해를 사용하므로 가장 닮은 ' + similar[0].record[0] + '년 외의 날짜도 영향을 줘요. 제출한 세 예측을 각각 같은 모의 관측일 ' + scoreDate(s.truth) + '과 비교해 가장 차이가 작은 예측을 골랐어요.', ['내가 고른 해의 비중은?', '같은 날짜인데 오차가 다른 이유는?']);
      }
      if (topic === 'history') return reply(s.previous ? '가장 최근에 제출한 예보예요. ' + s.previous + '. 지금 화면의 선택은 ' + (namesOf(s.selected) || '없음') + '이에요.' : '아직 제출한 예보가 없어요. ' + gate, ['이번 예보의 오차는?', '내가 고른 해로 언제 꽃이 피나요?']);
      if (topic === 'evidence') return reply('이 체험에서는 같은 과거 여덟 해를 두 방식으로 비교해요. 양자 방식은 큐비트에 담은 날씨 상태가 얼마나 겹치는지로 각 해의 비중을 정해요. 어느 쪽이 실제 예보에 유리한지 알려면 새 지점과 새 연도에서도 오차를 비교해야 해요. 여기의 날짜는 교육용 모의자료예요.', ['이번 예보의 오차는?', '어느 해의 비중이 가장 커요?']);
      if (topic === 'nearest') {
        const first = similar[0], second = similar[1];
        return reply('「' + s.name + '」를 ' + modeLabels[mode] + '로 비교하면 날씨 지표의 거리가 가장 작은 해는 ' + first.record[0] + '년(' + first.dist.toFixed(2) + '), 다음은 ' + second.record[0] + '년(' + second.dist.toFixed(2) + ')이에요. 그때의 개화일은 각각 ' + scoreDate(first.record[3]) + '과 ' + scoreDate(second.record[3]) + '이에요. 어느 해를 예보에 넣을지 판단해 보세요.', [first.record[0] + '년과 ' + second.record[0] + '년을 고르면?', '봄 온기만 쓰면 어떻게 돼요?']);
      }
      if (topic === 'picked') {
        const ids = lettersIn(question), recalled = continuation(q) && memory.ids;
        const records = ids.length || recalled?.length ? (ids.length ? ids : recalled).map(id => archive.find(r => r[0] === id)) : s.selected;
        if (records.length > 2) return reply('내 예보에는 과거 해를 한두 개만 넣어요. 비교하고 싶은 두 해를 골라 주세요.', prompts);
        if (!records.length) return reply(gate, prompts);
        const values = records.map(r => r[0] + '년에는 ' + scoreDate(r[3]));
        return reply(values.join(', ') + '에 꽃이 피었어요. ' + (records.length === 2 ? '두 날짜의 중간을 하루 단위로 반올림하면 ' : '이 해 하나를 기준으로 예측하면 ') + scoreDate(meanDate(records)) + ' 무렵이에요.' + (ids.length ? ' 이 계산은 화면의 선택을 바꾸지 않아요.' : ''), ['고전과 양자는 어떤 비중을 써요?', '이번 예보의 오차는?'], {ids:records.map(r => r[0])});
      }
      if (topic === 'modes') {
        const list = requestedMode(q) ? [...new Set([s.mode, mode])] : otherModes;
        const dates = list.map(m => {const v = compareMode(m); return modeLabels[m] + '이면 고전 ' + scoreDate(v.classic) + ', 양자 ' + scoreDate(v.quantum);});
        return reply('「' + s.name + '」에서 계산한 모형 예보예요. ' + dates.join('. ') + ' 무렵이에요. 단서를 바꾸면 여덟 해의 비중이 달라져요. 같은 과거 해를 직접 고른다면 내 예측 날짜는 그대로예요.', ['겨울 추위만 쓰면 어느 해가 가장 닮았나요?', '같은 날짜인데 오차가 다른 이유는?']);
      }
      if (topic === 'weights') {
        const ids = lettersIn(question), named = ids.length ? ids : continuation(q) ? memory.ids : null;
        const rows = named?.length ? model.rows.filter(r => named.includes(r.record[0])) : s.selected.length && !/가장|최대/.test(q) ? model.rows.filter(r => s.selected.includes(r.record)) : [];
        const sum = kind => model.rows.reduce((acc, r) => acc + r[kind], 0);
        const fraction = (rows, kind) => (100 * rows.reduce((acc, r) => acc + r[kind], 0) / sum(kind)).toFixed(1) + '%';
        const strongest = kind => model.rows.reduce((a, b) => a[kind] >= b[kind] ? a : b);
        const display = rows.length ? namesOf(rows.map(r=>r.record)) + '의 합산 비중은 고전 ' + fraction(rows, 'g') + ', 양자 ' + fraction(rows, 'q') + '예요.' :
          ['g', 'q'].map((kind, i) => {const r = strongest(kind); return (i ? '양자' : '고전') + '에서 가장 큰 비중은 ' + r.record[0] + '년의 ' + fraction([r], kind);}).join(', ') + '예요.';
        return reply(modeLabels[mode] + '를 쓸 때 ' + display + ' 고전 방식은 날씨 수치의 거리로, 양자 방식은 날씨 상태의 겹침으로 유사도를 매겨요. 각 해의 유사도를 여덟 해의 합으로 나누면 최종 날짜에 주는 비중이 돼요.', ['겨울 추위만 쓰면 어떻게 돼요?', '이번 예보의 오차는?'], {ids:rows.map(r=>r.record[0])});
      }
      if (topic === 'rounding') {
        const comparison = s.submitted ? '이번 고전·양자 예측은 ' + scoreDate(model.classic) + '과 ' + scoreDate(model.quantum) + '이고, 모의 관측일로부터 각각 ' + errorDays(model.classic, s.truth) + ', ' + errorDays(model.quantum, s.truth) + ' 차이가 나요.' : '제출하면 반올림한 날짜와 소수점 둘째 자리까지 표시한 오차를 함께 볼 수 있어요.';
        return reply('여러 날짜를 평균하면 하루의 일부까지 계산돼요. 달력에는 가장 가까운 날짜를 표시하고, 오차는 평균을 반올림하기 전에 관측일과 비교해요. ' + comparison, ['내가 고른 해로 언제 꽃이 피나요?', '어느 해의 비중이 가장 커요?']);
      }
      if (topic === 'setup') return reply('올해는 「' + s.name + '」, 현재 단서는 ' + modeLabels[s.mode] + '예요. ' + gate, prompts);
      if (!s.submitted) return reply('이번 예보의 모의 관측일은 아직 열리지 않았어요. ' + gate, prompts);
      const scores = [['고전', model.classic], ['양자', model.quantum]];
      if (s.selected.length) scores.unshift(['내 예측', meanDate(s.selected)]);
      const best = Math.min(...scores.map(r=>Math.abs(r[1] - s.truth)));
      const leaders = scores.filter(r => Math.abs(Math.abs(r[1]-s.truth)-best) < 1e-8).map(r=>r[0]).join('·');
      return reply('「' + s.name + '」의 모의 관측일은 ' + scoreDate(s.truth) + '이에요. ' + scores.map(([label, n]) => label + ' ' + scoreDate(n) + '(오차 ' + errorDays(n, s.truth) + ')').join(', ') + '로 이번에는 ' + leaders + '의 예보가 가장 가까워요.', ['같은 날짜인데 오차가 다른 이유는?', '내가 고른 해의 비중은?', '실제 벚꽃 예보에서도 유리한가요?']);
    }
    return {id:'bloom', emptyHelp:'양자 개념의 뜻이나 이번 벚꽃 예보에서 궁금한 해·단서·날짜를 알려 주세요.', greeting:'올해와 닮은 과거 해를 찾아보고, 단서 하나를 가리면 개화일 예측이 어떻게 바뀌는지 물어보세요.', prompts,
      describe:() => {const s=read(); return s.name + ' · ' + modeLabels[s.mode] + ' · ' + (namesOf(s.selected) || '선택 전') + ' · ' + (s.submitted ? '제출함' : '제출 전');},
      contextKey, answer, prefersLive:(q,m)=>Boolean(intent(q,m?.key===contextKey()?m:null))};
  }

  function frost({read, names, climates, horizon, batchSize, pct, amplify, collect, risks}) {
    const prompts = ['내일과 일주일 영하 위험은 어떻게 달라요?', '강조를 몇 번 하면 영하인 주를 가장 자주 뽑나요?', '방금 뽑은 표본을 설명해 줘'];
    function contextKey() {
      const s = read();
      return [s.climate, s.start, s.estimate, s.round, s.run?.total || 0, s.selection].join('|');
    }
    function overrides(q) {
      const round = q.match(/(\d+)(회|번)(?:강조|증폭)?/);
      return {climate:/차가운|한랭|추운흐름/.test(q) ? 'cold' : /온화|온난|따뜻한흐름/.test(q) ? 'mild' : null,
        start:/(영상|\+)?6(도|°|℃)/.test(q) ? 0 : /(영상|\+)?1(도|°|℃)/.test(q) ? 1 : null,
        round:round && !/번째/.test(q) ? Number(round[1]) : /강조(를)?(끄|없이|안)|증폭(을)?(끄|없이|안)/.test(q) ? 0 : null};
    }
    function intent(question, memory) {
      const q=clean(question), change=overrides(q);
      if (/(지난|이전|직전|최근)(관측|기록|조건|실행|결과)|지난번/.test(q)) return 'previous';
      if (/(바꾼|지금|이번|새로).{0,18}(뽑은|뽑힌|관측한|모은).{0,10}(몇주|기록|결과)|뽑(은|힌).{0,10}(주기록|몇주)/.test(q)) return 'sample';
      if (/(7일|일주일|이설정).{0,14}(실제)?모형(의)?위험/.test(q) && !/강조|증폭/.test(q)) return 'risk';
      if (/(영하|날씨|기상|백령도|예보|기온).{0,9}(실제|현실|현장|장점|이점|효과)|실제.{0,8}(날씨|위험|예보|연구|기온)|백령도|이실험.{0,9}(장점|유리|이점|빠르)|날씨가.{0,4}바뀌/.test(q)) return 'evidence';
      if (/일지|선택한주|고른주|기온기록|어느날.{0,5}영하|며칠째.{0,5}영하|몇일째.{0,5}영하|몇번째날|언제영하|번째(로뽑힌)?(주|표본)|영하.{0,4}(며칠|기록된날)/.test(q)) return 'week';
      if (/몇주.{0,8}(예상|기대|나올|될까)|기대(횟수|값)|\d+주.{0,12}(예상|기대|나올|몇주|뽑으면|관측하면)|평균몇주|다음.{0,3}\d*주/.test(q)) return 'expected';
      if (/내예상|내예측|내가예상|내추측|점수|퍼센트포인트|차이가몇/.test(q)) return 'estimate';
      if (/몇(번|회).{0,18}(자주|좋|최대|가장|많|적절|효과)|최적.{0,6}(횟수|강조|증폭)|가장.{0,18}(전략|강조|증폭|횟수)|강조.{0,12}(최대|가장|추천)|강조.{0,3}몇(번|회)|몇(번|회).{0,6}(강조|증폭)/.test(q)) return 'best';
      if (change.round!==null || /(영하|기온|경로|이번|방금|여기).{0,8}(강조|증폭)|강조.{0,12}(영하|표집|위험|표본|확률|전략|오히려|내려가|줄어|횟수)|강조(하면|를하면)/.test(q)) return 'round';
      if (/관측기록|관측결과|관측한|실제로뽑|실제표본|표본.{0,10}(결과|차이|달라|설명|몇주|많|기록|누적|왜)|누적|방금(뽑|나온|관측)|기존.{0,5}양자.{0,7}(몇주|기록)|이번.{0,7}(결과|기록)|왜.*(이론|표본).*(달라|다르)|몇주.{0,6}(나왔|뽑혔)|측정한.{0,5}(기록|결과)|표본을설명|표본은/.test(q)) return 'sample';
      if (change.climate || change.start!==null || /영하|일주일|내일|전이확률|날씨모형|7일.{0,8}위험|\d+일.{0,9}(위험|확률)|위험.{0,5}(며칠|몇일)/.test(q)) return 'risk';
      if (/어떻게시작|무엇부터|(지금|현재).{0,4}(조건|선택)|어떻게관측|관측하려면/.test(q)) return 'setup';
      return memory?.topic && continuation(q) ? memory.topic : null;
    }
    function answer(question, oldMemory) {
      const key = contextKey(), memory = oldMemory?.key===key ? oldMemory : {};
      const q = clean(question), s = read(), topic = intent(question, memory);
      if (!topic) return null;
      const change = overrides(q);
      const carry = /^(그럼|그렇다면|그러면|거기서|그조건|그때)/.test(q) || continuation(q);
      const weather = change.climate || (carry && memory.weather) || s.climate;
      const start = change.start ?? (carry ? memory.start : null) ?? s.start;
      const round = change.round ?? (carry ? memory.round : null) ?? s.round;
      const outlook = risks(weather, start), p = outlook[horizon-1];
      const label = climates[weather].label + ' · 오늘 ' + names[start];
      const context = {key, topic, weather, start, round};
      const reply = (text, followups, extra={}) => ({text, followups, memory:context, ...extra});
      const drawHint = s.estimate===null && s.round===null ? '0~100% 사이의 내 예상 위험을 입력하고 강조 횟수도 골라 주세요.'
        : s.estimate===null ? '0~100% 사이의 내 예상 위험을 입력해 주세요.' : s.round===null ? '0~3회 중 강조 횟수를 골라 주세요.' : '「각 방식으로 ' + batchSize + '주 관측」을 누르면 두 방식의 표본을 비교할 수 있어요.';
      const sampleAction = s.estimate!==null && s.round!==null ? {action:{label:'같은 조건으로 ' + batchSize + '주 관측', run:collect}} : {};
      if (elaborate(q) && topic==='risk') {
        return reply('영하가 한 번도 없었던 경로만 남겨 보면 이해하기 쉬워요. ' + label + '에서 내일까지 계속 영상일 확률은 ' + pct(1-outlook[0]) + ', ' + horizon + '일간 계속 영상일 확률은 ' + pct(1-p) + '예요. 나머지 ' + pct(p) + '가 중간에 하루라도 영하였던 경우예요.', ['3일째 그날 영하일 확률은?', '그럼 차가운 흐름이면?']);
      }
      if (elaborate(q) && (topic==='round' || topic==='best')) {
        const chances=[0,1,2,3].map(k=>pct(amplify(p,k)));
        return reply('영하가 있는 경로에 표시를 붙이고 그쪽과 다른 경로의 진폭을 회전시키면, 두 부류를 뽑는 비중이 달라져요. ' + label + '에서는 강조를 0→1→2→3회로 늘릴 때 영하 경로의 표집 확률이 ' + chances.join(' → ') + '로 움직여요. 날씨 모형 자체의 위험은 ' + pct(p) + '예요.', ['다음 20주에서는 몇 주쯤 나올까요?', '강조해도 실제 날씨가 바뀌나요?']);
      }
      if (elaborate(q) && (topic==='sample' || topic==='week') && s.run) {
        const r=s.run;
        return reply('이번 ' + r.total + '주에서 기존 방식으로 기대하는 영하 주 수는 ' + (r.total*r.p).toFixed(1) + '주이고 직접 센 값은 ' + r.classHits + '주예요. 강조 ' + r.round + '회 쪽은 기대 ' + (r.total*r.q).toFixed(1) + '주, 직접 센 값 ' + r.quantHits + '주예요. 독립적인 표집이라 같은 설정으로 다시 뽑아도 횟수는 달라질 수 있어요.', ['선택한 주에는 언제 영하였어요?', '이번 관측 결과는?'], sampleAction);
      }
      if (topic==='previous') return reply(s.previous ? '직전 조건에서 마친 기록이에요. ' + s.previous : '별도로 보관된 직전 조건의 기록이 아직 없어요. 관측한 뒤 기온·흐름·예상·강조 횟수를 바꾸면 이전 결과가 남아요.', ['이번 관측 결과는?', '내일과 일주일 영하 위험은 어떻게 달라요?']);
      if (topic==='setup') return reply('지금은 ' + label + ', 내 예상 ' + (s.estimate===null ? '입력 전' : s.estimate + '%') + ', 강조 ' + (s.round===null ? '선택 전' : s.round + '회') + '예요. ' + drawHint, prompts);
      if (topic==='evidence') return reply('이 체험의 영하 기준은 앞으로 ' + horizon + '일 중 하루라도 0°C 미만인 경우예요. 강조는 이 조건에 맞는 주를 표본에서 찾는 빈도를 바꿔요. 실제 날씨를 바꾸거나 현실 예보의 정확도·계산 속도를 보장하는 결과로 해석할 수는 없어요. 화면의 날씨는 세 기온 상태를 오가는 교육용 모형이에요.', ['내일과 일주일 영하 위험은 어떻게 달라요?', '강조 횟수별로 어떤 전략이 가장 좋아요?']);
      if (topic==='week') {
        if (!s.run) return reply('이번 조건으로 직접 뽑은 기온 일지는 아직 없어요. ' + drawHint, prompts, sampleAction);
        const first=s.run.total-s.recent.length+1;
        const requested=q.match(/(\d+)번?째(?:로뽑힌)?(?:주|표본)/);
        const index=requested ? Number(requested[1])-first : s.selection;
        if (index<0 || index>=s.recent.length) return reply('지금 펼쳐 볼 수 있는 일지는 최근 ' + first + '번째부터 ' + s.run.total + '번째 주까지예요. 전체 ' + s.run.total + '주의 영하 집계도 따로 확인할 수 있어요.', ['선택한 주에는 언제 영하였어요?', '이번 관측 결과는?']);
        const pair=s.recent[index];
        const days = series => {const hits=series.flatMap((value,i)=>value===2?[i+1]:[]); return hits.length ? hits.join('·')+'일째에 영하였어요.' : '7일 모두 영상이었어요.';};
        return reply((first+index) + '번째 일지에서 기존 표본은 ' + days(pair.classic) + ' 양자 표본은 ' + days(pair.quantum) + ' 두 방식은 독립적으로 주를 뽑아요. 한 주에 영하인 날이 여럿이어도 집계에서는 한 주로 세요.', ['이번 관측 결과는?', '내일과 일주일 영하 위험은 어떻게 달라요?']);
      }
      if (topic==='sample') {
        const r = s.run;
        if (!r) return reply('이번 조건으로 뽑은 표본은 아직 0주예요. ' + drawHint, prompts, sampleAction);
        return reply('지금까지 각 방식으로 ' + r.total + '주를 뽑았어요. 영하가 한 번이라도 있었던 주는 기존 ' + r.classHits + '주(' + pct(r.classHits/r.total) + '), 양자 ' + r.quantHits + '주(' + pct(r.quantHits/r.total) + ')예요. 한 주를 뽑을 때의 이론 확률은 기존 ' + pct(r.p) + ', 강조 ' + r.round + '회 후 ' + pct(r.q) + '예요. 실제 집계에는 표본마다 우연한 차이가 생겨요.', ['선택한 주에는 언제 영하였어요?', '다음 20주에서는 몇 주쯤 나올까요?'], sampleAction);
      }
      if (topic==='estimate') {
        if (s.estimate===null) return reply('현재 내 예상 위험 칸은 비어 있거나 범위를 벗어났어요. 0~100% 사이로 정하면 ' + horizon + '일간 모형 위험과 몇 퍼센트포인트 차이인지 비교할 수 있어요.', prompts);
        return reply('입력한 내 예상은 ' + s.estimate + '%예요. ' + label + '에서 모형이 계산한 ' + horizon + '일 위험은 ' + pct(p) + '이므로 절대 차이가 ' + Math.abs(s.estimate-100*p).toFixed(1) + '%p예요. 이 비교에는 강조 횟수나 직접 뽑은 주의 개수가 들어가지 않아요.', ['내일과 일주일 영하 위험은 어떻게 달라요?', '이번 관측 결과는?']);
      }
      if (topic==='risk') {
        const match=q.match(/(\d+)일(?:간|째|동안|안|이내|까지|중)?/);
        const day=match ? Number(match[1]) : null;
        if (day!==null && (day<1 || day>horizon)) return reply('이 모형은 내일부터 ' + horizon + '일 뒤까지 계산해요. 1~' + horizon + '일 사이 기간을 지정해 주세요.', prompts);
        // “3일째 그날” is a marginal probability, distinct from “3일간 한 번이라도”.
        if (day!==null && /일째|그날|일후하루|일뒤하루/.test(q) && !/까지|이내|한번이라도|동안/.test(q)) {
          let masses=climates[weather].rows.map((_,i)=>Number(i===start));
          for (let i=0;i<day;i++) masses=masses.map((_,j)=>masses.reduce((sum, mass, k)=>sum+mass*climates[weather].rows[k][j],0));
          return reply(label + '에서 ' + day + '일째 그날 하루가 영하일 확률은 ' + pct(masses[2]) + '예요. ' + day + '일 안에 한 번이라도 영하일 확률은 ' + pct(outlook[day-1]) + '예요.', ['일주일 영하 위험은?', '차가운 흐름이면?']);
        }
        const period=day || horizon;
        return reply(label + '에서 내일 하루 영하일 확률은 ' + pct(outlook[0]) + ', 앞으로 ' + period + '일 안에 한 번이라도 영하일 확률은 ' + pct(outlook[period-1]) + '예요. 다음 날 기온은 전날의 기온에 따라 달라져서 여러 날의 위험은 날짜별로 경로를 이어 계산해요.', ['차가운 흐름이면?', '그럼 오늘 영상 1도라면?', '강조 1회면 어떻게 돼요?']);
      }
      if (topic==='best') {
        const chances=[0,1,2,3].map(k=>amplify(p,k));
        const best=chances.indexOf(Math.max(...chances));
        return reply(label + '에서 영하인 주를 뽑을 이론 확률은 ' + chances.map((v,k)=>k+'회 '+pct(v)).join(', ') + '예요. 화면의 횟수 중 가장 높은 것은 ' + best + '회예요. 진폭을 반복해서 회전시키므로 최댓값을 지나면 확률이 다시 내려갈 수 있어요.', ['강조해도 실제 날씨가 바뀌나요?', '그럼 3회면?', '다음 20주에서는 몇 주쯤 나올까요?']);
      }
      if (round!==null && (round<0 || round>3)) return reply('이 실험에서 선택할 수 있는 강조 횟수는 0~3회예요. 같은 조건에서 네 횟수의 표집 확률을 나란히 비교할 수 있어요.', ['강조를 몇 번 하면 영하인 주를 가장 자주 뽑나요?']);
      if (topic==='expected') {
        const match=q.match(/(\d[\d,]*)주/), count=match ? Number(match[1].replace(/,/g,'')) : batchSize;
        if (!Number.isSafeInteger(count) || count < 1) return reply('관측할 주 수를 1 이상의 정수로 알려 주세요.', ['다음 20주에서는 몇 주쯤 나올까요?']);
        return reply(label + '에서 각 방식으로 ' + count + '주를 새로 뽑는다고 가정하면, 영하를 한 번이라도 겪은 주의 기대 개수는 기존 ' + (count*p).toFixed(1) + '주' + (round===null ? '예요. 양자 쪽은 강조 횟수를 고르면 계산할 수 있어요.' : ', 강조 ' + round + '회 후 ' + (count*amplify(p,round)).toFixed(1) + '주예요.') + ' 기대 개수는 같은 관측을 여러 번 반복할 때의 평균이라서 다음 표본은 정수로 다르게 나올 수 있어요.', ['이번 관측 결과는?', '그럼 강조 1회면?']);
      }
      if (round===null) return reply('지금은 강조 횟수를 선택하기 전이에요. 모형의 영하 위험은 ' + pct(p) + '이고 0회부터 3회까지 비교할 수 있어요.', ['강조 1회면 어떻게 돼요?', '강조를 몇 번 하면 영하인 주를 가장 자주 뽑나요?']);
      const amplified=amplify(p,round);
      return reply(label + '에서 모형의 ' + horizon + '일 영하 위험은 ' + pct(p) + '예요. 강조 ' + round + '회로 영하인 주를 뽑을 이론 확률은 ' + pct(amplified) + '예요. ' + (round===0 ? '강조를 끄면 두 방식의 표집 확률이 같아요.' : amplified>p ? '영하인 주를 더 자주 보게 되지만 원래 모형의 영하 위험은 그대로예요.' : '이 횟수에서는 이미 회전이 지나쳐 영하인 주를 뽑을 확률이 원래보다 낮아요.'), ['그럼 2회면?', '강조를 몇 번 하면 영하인 주를 가장 자주 뽑나요?', '이번 관측 결과는?']);
    }
    return {id:'frost', emptyHelp:'양자 개념의 뜻이나 이번 기온 모형의 영하 위험, 강조 횟수, 관측한 주 중 어느 것이 궁금한가요?', greeting:'내일의 기온과 일주일의 위험을 비교하거나, 방금 뽑은 주의 일지를 물어보세요.', prompts,
      describe:() => {const s=read(); return climates[s.climate].label + ' · 오늘 ' + names[s.start] + ' · ' + (s.round===null ? '강조 선택 전' : '강조 ' + s.round + '회') + ' · 각각 ' + (s.run?.total || 0) + '주 관측';},
      contextKey, answer, prefersLive:(q,m)=>Boolean(intent(q,m?.key===contextKey()?m:null))};
  }
  window.QPlayBloomFrostTutors = {bloom, frost};
})();
