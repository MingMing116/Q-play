(() => {
  'use strict';

  const normalize = value => String(value || '').normalize('NFKC').toLowerCase().replace(/\s+/gu, '');
  const formatIds = ids => ids.join('·');
  const currentRequest = q => /^(?:지금|현재|화면|실제로고른|내가고른|내조합|내선택|내봉지)/u.test(q);
  const asksWhy = q => /^(?:그럼|그런데|그래서)?(?:왜(?:요|지|죠|그래|그렇|그런|인가|일까|야)?|이유|무슨뜻|어떤원리)[?？.!]*$/u.test(q);
  const stored = (memory, key, q) => memory?.key === key && !currentRequest(q) ? memory : {};
  const percentagePoints = delta => Math.abs(delta * 100).toFixed(1) + '%p';
  const shift = (before, after) => Math.abs(after-before)<0.000001 ? '같아요' :
    percentagePoints(after-before) + (after > before ? ' 높아요' : ' 낮아요');

  function seed(api) {
    const {read, bags, marks, goals, combinations, counts, score, seedSearch, percent} = api;
    const prompts = ['내 봉지 조합은 어떤 변이를 지켜요?', '어느 봉지를 잃으면 가장 많이 줄어요?', '유효 조합을 균등하게 고를 때와 비교해 줘'];
    const link = {label:'진폭 증폭 알아보기', href:'#learn/search'};
    const contextKey = () => JSON.stringify(read());
    const variantNames = values => values.map(n => 'V' + n).join('·');
    const markSet = ids => marks.filter(n => counts(ids)[n] > 0);
    function explicitBags(question) {
      return [...String(question).normalize('NFKC').toUpperCase().matchAll(/(?<![A-Z])([A-F]{1,3})(?![A-Z])/g)].flatMap(m => [...m[1]]);
    }
    function strength(q) {
      const n = q.match(/(\d+|한|두|세|네|다섯|영|일|이|삼|사)(?:번|회)(?:강조|면|라면|하면|로|가|만|씩|때|인데|이|[?？.!]|$)/u)
        || q.match(/강조(?:를|횟수를?)?(\d+|한|두|세|네|다섯|영|일|이|삼|사)(?:번|회)/u);
      if (n) return Number.isNaN(Number(n[1])) ? ({한:1,두:2,세:3,네:4,다섯:5,영:0,일:1,이:2,삼:3,사:4})[n[1]] : Number(n[1]);
      if (/강조.{0,6}(?:끄|꺼|빼|없이|하지않|안하)/u.test(q)) return 0;
      return null;
    }
    function route(question, memory) {
      const q = normalize(question), bagIds = explicitBags(question);
      if (/씨앗.{0,8}(?:연구|실제)|종자은행|실제콩|재배콩|60자원|110자원/u.test(q)) return 'study';
      if (/빈번호|왜32|32개|12개|왜20|20개.*32/u.test(q)) return 'padding';
      if (/방금(?:뽑|나온|측정)|뽑은결과|측정한조합/u.test(q)) return 'record';
      if (memory?.kind==='compare' && /얼마나빠|속도|시간은|계산비용/u.test(q)) return 'compare';
      if (/전수|무작위.{0,8}(?:비교|차이)|균등.{0,10}(?:고를|비교|평균)|(?:고전|양자).{0,8}(?:봉지|조합|보존)|(?:봉지|조합|여기|이번실험|이실험).{0,12}(?:빠르|이점|장점|유리|정확|좋아|고전|양자)/u.test(q)) return 'compare';
      if (/강조|(?:지금|현재|방금|이번)(?:의)?회로(?:의)?확률|목표.{0,12}(?:확률|바꾸|변경|달성|조합|개수)|목표에맞|처음에?7종|7종(?:모두|확보)|잃어도6종|(?:성공|목표달성)확률/u.test(q) || (memory?.kind === 'search' && strength(q) !== null)) return 'search';
      if (/v\d+|(?:변이|특징)(?:번호)?[1-9]/u.test(q)) return 'variant';
      if (/잃|유실|빠지|빼면|빼보|뺀|사라|최악|남은변이/u.test(q) || (bagIds.length===1 && memory?.kind==='loss')) return 'loss';
      if (/어느봉지에|들어있는변이/u.test(q) || (bagIds.length===1 && /담|들어|내용|특징/u.test(q))) return 'variant';
      if (/조합.{0,9}(?:추천|가장좋은|최선)|추천.{0,6}(?:조합|봉지)|최선의(?:조합|봉지)/u.test(q)) return 'recommend';
      if (/봉지|보존목표|보관한변이|현재조합|내조합|(?:조합|변이).{0,8}(?:백업|중복|몇종|추천)|어떤변이/u.test(q) || bagIds.length >= 2) return 'coverage';
      if (memory?.kind && asksWhy(q)) return 'why';
      return null;
    }
    function answer(question, memory = {}) {
      const live = read(), key = contextKey(), q = normalize(question);
      const prior = stored(memory, key, q), kind = route(question, prior);
      if (!kind) return null;
      const allIds = explicitBags(question);
      const namedLoss = (q.match(/([a-f])(?:봉지)?(?:를|을|가|이)?(?:잃|빼|빠|유실)/u)?.[1] || '').toUpperCase();
      const idsInText = allIds.length===4 && namedLoss && allIds[3]===namedLoss ? allIds.slice(0,3) : allIds;
      if (idsInText.length > 3 || new Set(idsInText).size !== idsInText.length) {
        return {text:'A~F 중 서로 다른 세 봉지로 조합을 정해 주세요. 예를 들어 “A·B·F에서 어떤 변이가 남아요?”라고 물어보세요.',followups:prompts};
      }
      const ids = idsInText.length>=2 ? [...idsInText].sort() : prior.ids || live.ids;
      const goal = /(?:처음에?)?7종|7가지|일곱종/u.test(q) ? 'all' : /6종|여섯종|최악.{0,3}보존/u.test(q) ? 'secure' : prior.goal || live.goal;
      const requested = strength(q), rounds = requested ?? prior.rounds ?? live.rounds;
      const next = {key, kind:kind === 'why' ? prior.kind : kind, ids, goal, rounds:rounds<=5 ? rounds : live.rounds};
      const reply = (text, followups = prompts) => ({text, followups, memory:next, link});
      const holder = ids.join('') === live.ids.join('') ? '선택한' : '가정한';
      const previousLoss = idsInText.length>=2 ? null : (prior.lost || (holder==='선택한' && live.lost) || null);
      if (previousLoss && ids.includes(previousLoss)) next.lost = previousLoss;
      if (kind==='recommend') {
        const candidate = [...combinations].sort((a,b)=>b[goal]-a[goal] || (goal==='all' ? b.secure-a.secure : b.all-a.all))[0];
        next.ids = candidate.ids;
        delete next.lost;
        return reply(`‘${goals[goal].label}’을 우선하면 ${formatIds(candidate.ids)}가 한 가지 최선의 조합이에요. 이 조합은 처음 ${candidate.all}종을 담고, 어느 한 봉지를 잃더라도 최소 ${candidate.secure}종을 보관해요.`, ['어느 봉지를 잃으면 가장 많이 줄어요?', 'V7은 어느 봉지에 있어요?']);
      }
      if (kind==='study') return reply('여기서는 여섯 봉지에 일곱 종류의 변이를 담았어요. 실제 콩 종자은행 연구에서는 재배콩 18,117자원에서 희귀 변이 180개를 살폈어요. 각 변이를 적어도 한 번 보관하는 데 최소 60자원, 가능한 변이를 두 자원에 나눠 보관하는 데 최소 110자원이 필요했어요. 이 최소값은 고전 정수최적화로 구했어요.');
      if (kind==='record') return reply(live.sampled || '아직 이번 설정에서 뽑아 둔 결과가 없어요. ‘양자 방식으로 세 봉지 뽑기’를 누르면 한 번의 측정에서 나온 번호를 확인할 수 있어요.');
      if (kind==='padding') {
        const trial = seedSearch(goal, Math.min(rounds,5));
        const empty = trial.probabilities.slice(combinations.length).reduce((a,b)=>a+b,0);
        return reply(`여섯 봉지 중 세 봉지를 고르는 실제 조합은 ${combinations.length}개예요. 5큐비트에는 32개 번호가 있어서 남은 12개는 어떤 조합에도 연결되지 않아요. ‘${goals[goal].label}’에 ${Math.min(rounds,5)}회 강조하면 빈 번호가 나올 확률은 ${percent(empty)}예요. 빈 번호를 뽑은 회차에는 보관할 조합이 없어요.`, ['실제 조합을 무작위로 고를 때와 비교해 줘', '방금 뽑은 결과는 뭐예요?']);
      }
      if (kind==='search' || kind==='compare' || (kind==='why' && ['compare','search','padding'].includes(prior.kind))) {
        if (rounds<0 || rounds>5) return reply('이 실험에서는 강조를 0~5회로 설정할 수 있어요. 어느 횟수로 비교할까요?', ['0회 강조하면?', '2회 강조하면?', '4회 강조하면?']);
        const trial = seedSearch(goal, rounds), hits = trial.hits.length, chance = trial.targetProbability;
        const baseline = hits/combinations.length;
        if (kind==='compare') return reply(`‘${goals[goal].label}’을 만족하는 실제 조합은 ${combinations.length}개 중 ${hits}개예요. 무작위로 세 봉지를 고르면 ${percent(baseline)}, 빈 번호도 포함하는 회로에서 ${rounds}회 강조하면 ${percent(chance)}예요. 여기서 비교한 값은 한 번 뽑아 목표를 맞힐 확률이에요. 목표의 종류 수로 보면 20조합 균등 ${trial.uniformValid.toFixed(2)}종, 빈 번호 포함 32번호 균등 ${trial.uniformRegisters.toFixed(2)}종, 회로는 평균 ${trial.expected.toFixed(3)}종이에요. 회로의 표시에는 스무 조합을 먼저 전수 채점한 결과를 썼어요.`, ['왜 32개 번호가 필요해요?', '강조를 두 번 하면?', '목표에 맞는 조합은?']);
        if (kind==='why') return reply(`강조 단계는 목표 조합의 진폭을 바꾼 뒤 전체 진폭을 평균을 기준으로 뒤집어요. 이 과정이 반복되면 목표 쪽으로 모였던 확률이 다시 줄 수도 있어요. 지금 비교한 목표에는 0회에서 ${percent(hits/32)}, ${rounds}회에서 ${percent(chance)}가 돼요.`, ['강조 횟수를 모두 비교해 줘', '빈 번호가 나올 확률은?']);
        if (!/확률|가능성|얼마나자주|뽑힐|뽑을/u.test(q) && /조합(?:은|을|목록|이뭐)|어떤조합|어느조합/u.test(q)) return reply(`‘${goals[goal].label}’을 만족하는 조합은 ${hits}개예요. ${trial.hits.map(row=>formatIds(row.ids)).join(', ')}예요. 강조 횟수는 이 목록에 들어갈 조건을 바꾸지 않아요.`, ['어느 봉지를 잃으면 가장 많이 줄어요?', '강조 횟수를 모두 비교해 줘']);
        const series = [0,1,2,3,4,5].map(n=>seedSearch(goal,n).targetProbability);
        if (/모두|가장|최대|최적|가볍게|몇회|몇번|계속|늘릴수록/u.test(q) && requested===null) {
          const best = series.indexOf(Math.max(...series));
          return reply(`‘${goals[goal].label}’에서 한 번 뽑아 목표를 맞힐 확률은 ${series.map((p,i)=>i+'회 '+percent(p)).join(', ')}예요. 0~5회 중 ${best}회에서 가장 높아요.`, ['왜요?', '처음에 7종 목표로 바꾸면?']);
        }
        const prev = prior.rounds ?? live.rounds, prevGoal = prior.goal || live.goal;
        const change = prev!==rounds || goal!==prevGoal ? ` 앞 조건(‘${goals[prevGoal].label}’ · ${prev}회)의 ${percent(seedSearch(prevGoal,prev).targetProbability)}와 비교하면 ${shift(seedSearch(prevGoal,prev).targetProbability,chance)}.` : '';
        return reply(`‘${goals[goal].label}’에 맞는 실제 조합은 ${hits}개예요. 32개 번호에서 시작해 ${rounds}회 강조하면, 한 번 측정해 목표 조합을 얻을 확률은 ${percent(chance)}예요.${change} 실제 세 봉지만 무작위로 골랐을 때는 ${percent(baseline)}예요.`, ['강조 횟수를 모두 비교해 줘', '목표에 맞는 조합은?', '왜 32개 번호가 필요해요?']);
      }
      if (kind==='variant') {
        const number = q.match(/(?:v|변이(?:번호)?|특징)(\d+)/u);
        if (!number) {
          const bag = bags.find(b=>b.id===idsInText[0]);
          return reply(bag ? `${bag.id} 봉지에는 ${variantNames(bag.marks)}가 들어 있어요.` : '어떤 변이가 궁금한가요? V1부터 V7까지 있어요.', ['V7은 어느 봉지에 있어요?', '내 봉지 조합은 어떤 변이를 지켜요?']);
        }
        const v = Number(number[1]);
        if (!marks.includes(v)) return reply('이 예시의 변이 번호는 V1부터 V7까지예요.', ['V7은 어느 봉지에 있어요?']);
        const all = bags.filter(b=>b.marks.includes(v)).map(b=>b.id);
        const lost = namedLoss || previousLoss;
        if (namedLoss && !ids.includes(namedLoss)) return reply(`${ids.length ? formatIds(ids)+' 조합' : '현재 선택'}에는 ${namedLoss} 봉지가 없어요. 먼저 이 봉지가 포함된 조합을 골라 주세요.`);
        if (lost) next.lost = lost;
        next.variant = v;
        const carriers = ids.filter(i=>i!==lost && all.includes(i));
        return reply(`V${v}를 가진 봉지는 ${formatIds(all)}예요. ${ids.length ? `${holder} ${formatIds(ids)}${lost ? '에서 '+lost+'를 뺀 뒤' : '에서'} V${v}가 남아 있는 봉지는 ${carriers.length ? formatIds(carriers)+' ('+carriers.length+'개)' : '0개'}예요.` : '아직 화면에서 선택한 봉지는 없어요.'}`, ['A·B·F 조합은 어떤 변이를 지켜요?', 'F를 잃으면?']);
      }
      if (kind==='why' && prior.kind==='variant' && prior.variant) {
        const carriers = bags.filter(b=>b.marks.includes(prior.variant)).map(b=>b.id);
        const remaining = ids.filter(id=>id!==previousLoss && carriers.includes(id));
        return reply(`V${prior.variant}를 담은 봉지는 ${formatIds(carriers)}예요. 이 봉지가 선택한 조합에 하나라도 남아 있으면 해당 변이를 지켜요. 방금 살펴본 조건에서는 ${remaining.length}개가 남아요.`, ['어느 봉지를 잃으면 가장 많이 줄어요?']);
      }
      if (kind==='why' && prior.kind==='loss') {
        const copied = marks.filter(v=>counts(ids)[v]>1);
        return reply(`${formatIds(ids)}에서 두 봉지 이상에 들어 있는 변이는 ${copied.length ? variantNames(copied) : '없음'}이에요. 한 봉지가 사라져도 다른 봉지에 같은 변이가 남아 있으면 계속 보관할 수 있어요.`, ['V7은 어느 봉지에 있어요?', '어느 봉지를 잃으면 가장 많이 줄어요?']);
      }
      if (kind==='loss' && ids.length!==3) return reply(`유실을 비교하려면 세 봉지를 정해야 해요. 현재 ${ids.length}개를 골랐어요. 예를 들어 “A·B·F를 고르면?”이라고 물어본 다음 “그럼 F를 잃으면?”이라고 이어 보세요.`, ['A·B·F를 고르면?', 'A·B·C를 고르면?']);
      if (kind==='loss') {
        const explicit = idsInText.length===1 ? idsInText[0] : namedLoss;
        const worst = /어느|어떤봉지|최악|가장|각각|모두/u.test(q);
        const loser = explicit || (!worst && (prior.lost || (holder==='선택한' && live.lost))) || null;
        if (loser && !ids.includes(loser)) return reply(`${holder} ${formatIds(ids)}에는 ${loser} 봉지가 없어요. 이 세 봉지 중 하나를 골라 주세요.`, ids.map(id=>id+'를 잃으면?'));
        const before = markSet(ids);
        if (!loser) {
          const losses = ids.map(id=>markSet(ids.filter(b=>b!==id)).length);
          const min = Math.min(...losses);
          return reply(`${formatIds(ids)}는 처음에 ${before.length}종을 담아요. 하나씩 빼면 ${ids.map((id,i)=>id+' 유실 '+losses[i]+'종').join(', ')}이 남아요. 가장 적게 남는 경우는 ${formatIds(ids.filter((id,i)=>losses[i]===min))} 유실 때의 ${min}종이에요.`, ids.map(id=>id+'를 잃으면?'));
        }
        next.lost = loser;
        const after = markSet(ids.filter(id=>id!==loser)), missing = before.filter(v=>!after.includes(v));
        return reply(`${holder} ${formatIds(ids)}에서 ${loser}를 빼면 ${before.length}종 중 ${after.length}종(${variantNames(after)})이 남아요. ${missing.length ? '사라진 변이는 '+variantNames(missing)+'예요.' : '처음 보관한 변이가 모두 남아요.'}`, ['왜요?', ...ids.filter(i=>i!==loser).map(id=>id+'는?')]);
      }
      if (!ids.length) return reply('아직 보관할 봉지를 고르지 않았어요. 세 봉지를 고르거나 채팅으로 조합을 지정해 주세요. “A·B·F를 고르면?”부터 시작해도 좋아요.', ['A·B·F를 고르면?', 'A·B·C를 고르면?', 'V7은 어느 봉지에 있어요?']);
      const lost = previousLoss, kept = ids.filter(id=>id!==lost);
      const present = markSet(kept), backed = marks.filter(n=>counts(kept)[n]>1);
      const weakest = ids.length===3 ? ` 다른 봉지를 하나씩 잃는 경우까지 비교하면 최소 ${score(ids).secure}종을 지켜요.` : ` ${3-ids.length}개를 더 고르면 한 봉지 유실을 시험할 수 있어요.`;
      return reply(`${holder} ${formatIds(ids)}${lost ? '에서 '+lost+'를 뺀 뒤' : '에'} ${present.length}종(${variantNames(present)})이 있어요. 두 봉지 이상에 나뉘어 보관된 변이는 ${backed.length ? variantNames(backed) : '없음'}이에요.${weakest}`, ['어느 봉지를 잃으면 가장 많이 줄어요?', 'V7은 어느 봉지에 있어요?', '목표에 맞는 조합은?']);
    }
    return {
      id:'seed', greeting:'고른 봉지를 하나씩 빼 보거나, 강조 횟수를 바꿨을 때 목표 조합이 나올 확률을 물어보세요.',
      emptyHelp:'궁금한 봉지(A~F), 변이(V1~V7) 또는 강조 횟수를 알려 주세요.', prompts, contextKey,
      describe:()=>{const s=read();return `${s.ids.length ? formatIds(s.ids)+' 선택' : '봉지 선택 전'}${s.lost ? ' · '+s.lost+' 유실' : ''} · ${goals[s.goal].label} · 강조 ${s.rounds}회`;},
      prefersLive:(q,m)=>Boolean(route(q,stored(m,contextKey(),normalize(q)))), answer
    };
  }

  function weather(api) {
    const {read, circuitFor, stations, targets, presets, names, percent} = api;
    const prompts = ['지금 가장 좋은 후보는 어디예요?', '점수 반영을 끄면 어떻게 돼요?', '이후 기온 오차도 가장 작나요?'];
    const link = {label:'양자 최적화 알아보기', href:'#learn/optimization'};
    const criteria = ['과거 기온 복원 순위','관측소 간 짝 점수 순위'];
    const levels = ['끄기','보통','강하게','매우 강하게'];
    const contextKey = () => JSON.stringify(read());
    const errorValue = row => (row[3]/1e5).toFixed(3) + ' °C';
    const stationIds = q => stations.map((s,i)=>q.includes(s[1]) ? i : -1).filter(i=>i>=0);
    function route(question, memory) {
      const q = normalize(question);
      if (/관측소.{0,8}(?:빠르|장점|시간|이점|유리)|(?:여기|이번실험|이실험).{0,12}(?:빠르|속도|이점|시간|유리|양자.{0,3}장점)|전수|1,?365|전체.{0,9}(?:조합|순위|1위)/u.test(q)) return 'exhaustive';
      if (targets.some(t=>q.includes(t[1])) || /날씨.{0,6}예보|기상.{0,4}예보|예측(?:할|대상|지점)|복원(?:대상|할곳)|어디.{0,6}기온|어느지역|평가기간|몇년자료/u.test(q)) return 'target';
      if (stationIds(q).length) return 'station';
      if (/내조합.{0,6}(?:오차|순위)|내가고른.{0,6}(?:오차|순위)/u.test(q)) return 'selection';
      if (/기온.{0,8}(?:오차|정확)|오차|rmse|이후기온|나중에관측|실제기온|다른해|다른연도|나중에도|미래(?:에도|기온)|미래예측/u.test(q)) return 'evaluation';
      if (/짝점수|짝기준|짝으로|과거기온기준|과거기준|기준.{0,4}(?:바꾸|바뀌|다르|차이|변경)|다른기준/u.test(q)) return 'criterion';
      if (/점수반영|(?:점수|회로).{0,12}(?:끄|켜|꺼|강하게|보통|세기)|반영세기|무작위(?:로)?뽑|후보.{0,10}확률|뽑힐확률|모든후보|후보별/u.test(q) ||
          (memory?.kind && /^(?:그럼|그러면|이번엔)?(?:끄|꺼|보통|매우강|세기[0-3]|[0-3]단계|강하게|강한|켜)/u.test(q))) return 'phase';
      if (/관측소|고정한곳|내(?:가고른|조합|선택)|어느(?:후보|지점)|최고(?:후보|순위)|(?:가장|제일).{0,6}(?:좋은|좋나|좋아)|후보.{0,6}(?:1위|비교|어디)|점수1위/u.test(q)) return 'winner';
      if (memory?.kind && asksWhy(q)) return 'why';
      return null;
    }
    function answer(question, memory = {}) {
      const live = read(), key = contextKey(), q = normalize(question);
      const prior = stored(memory, key, q), kind = route(question, prior);
      if (!kind) return null;
      const previous = {picked:prior.picked || live.picked, strength:prior.strength ?? live.strength, criterion:prior.criterion ?? live.criterion};
      let {picked, strength, criterion} = previous;
      if (/짝점수|짝기준|짝으로/u.test(q)) criterion = 1;
      else if (/과거기온기준|과거기준/u.test(q)) criterion = 0;
      else if (/다른기준|기준.{0,2}(?:바꾸|변경)/u.test(q)) criterion = 1-criterion;
      if (/끄|꺼|없애|반영하지않|반영안|0단계|0으로/u.test(q)) strength = 0;
      else if (/매우강|가장강|3단계|3으로|세기3/u.test(q)) strength = 3;
      else if (/강하게|강한|세게|2단계|2로|세기2/u.test(q)) strength = 2;
      else if (/보통|켜면|켜고|켜보|1단계|1로/u.test(q)) strength = 1;
      const next = {key,kind:kind==='why' ? prior.kind : kind,picked,criterion,strength};
      const reply = (text, followups = prompts) => ({text, followups, memory:next, link});
      if (kind==='target') {
        const forecast = /예보/u.test(q) ? '이 실험은 이미 관측한 날의 기온을 복원해 평가해요. ' : '';
        const named = targets.filter(t=>q.includes(t[1])).map(t=>t[1]).join('·');
        return reply(`${forecast}${named ? named+'는 기온을 맞힐 지점이에요. ' : ''}관측소 15곳 가운데 네 곳의 자료를 골라 안동·포항·부산·제주의 기온을 복원해요. 2001~2018년 자료로 정한 계수를 유지하고 2022~2025년의 1,419일 동안 실제 기온과 비교했어요.`, ['이후 기온 오차도 가장 작나요?', '전체 1위 조합은 어디예요?']);
      }
      if (kind==='exhaustive') {
        const useEvaluation = /오차|이후기온|이후순위|나중|평가순위/u.test(q);
        const best = useEvaluation ? presets.evaluation : presets[criterion===0 ? 'fit' : 'qubo'];
        return reply(`전체 1,365개 조합을 고전 계산으로 직접 비교하면 ‘${useEvaluation ? '2022~2025년 복원 오차' : criteria[criterion]}’ 1위는 ${names(best)}예요. 해당 연구의 전수 계산에는 약 0.031초가 걸렸어요. 화면의 양자 모의 회로는 세 곳을 고정하고 마지막 네 후보의 측정 확률만 바꿔요. 검증 기간 기온의 복원 오차는 점수 1위·회로 추출·균등 선택으로 비교해요.`, ['지금 가장 좋은 후보는 어디예요?', '전체 짝 점수 1위 조합은?', '이후 기온 오차도 가장 작나요?']);
      }
      if (picked.length !== 4) return reply(`지금 관측소를 ${picked.length}곳 골랐어요.${picked.length ? ' 선택한 곳은 '+names(picked)+'예요.' : ''} 지도에서 ${4-picked.length}곳을 더 고르면 처음 세 곳을 고정해 마지막 한 곳의 점수와 기온 오차를 비교할 수 있어요.`, ['어디의 기온을 복원해요?', '전체 1위 조합은 어디예요?']);
      const original = circuitFor(picked,previous.criterion,previous.strength);
      let model = circuitFor(picked,criterion,strength);
      const cities = stationIds(q);
      const exchange = q.match(/(.+?)대신(.+)/u);
      if (exchange && cities.length===2) {
        const oldId = stationIds(exchange[1])[0], newId = stationIds(exchange[2])[0];
        if (oldId!==picked[3]) return reply(`이 비교에서 교체할 수 있는 마지막 자리는 ${names([picked[3]])}예요. 처음 세 곳은 고정돼 있어요.`);
        if (newId!==undefined) cities.splice(0,2,newId);
      }
      const heading = () => `${names(model.fixed)} 고정 · ${criteria[criterion]} · 점수 반영 ${levels[strength]}`;
      const winnerName = m => names(m.winners.map(i=>m.options[i]));
      const ranked = (m, i) => `${names([m.options[i]])} 후보는 전체 1,365개 조합 중 과거 복원 ${m.records[i][0]}위, 짝 점수 ${m.records[i][1]}위예요. 이후 복원 오차는 ${errorValue(m.records[i])}, 한 번 뽑힐 확률은 ${percent(m.probabilities[i])}예요.`;
      if (kind==='station') {
        if (cities.length===2 && cities.every(i=>model.options.includes(i))) {
          return reply(`${heading()} 조건에서 두 후보를 비교해요. ${cities.map(id=>ranked(model,model.options.indexOf(id))).join(' ')}`, ['이후 기온 오차도 가장 작나요?', '짝 점수로 바꾸면?']);
        }
        if (cities.length!==1) return reply(`비교할 마지막 후보를 한 곳 지정하거나, 현재 후보 중 두 곳을 비교해 주세요. 지금 후보는 ${names(model.options)}예요.`);
        const id = cities[0], city = names([id]), idx = model.options.indexOf(id);
        if (model.fixed.includes(id)) return reply(`${city}는 이번 비교에서 고정한 세 곳(${names(model.fixed)}) 중 한 곳이에요. 마지막 자리에 놓고 비교할 후보는 ${names(model.options)}예요.`, model.options.slice(0,3).map(i=>names([i])+'은 어떤가요?'));
        if (idx>=0 && !/바꾸|교체|대신|선택하|고르면|넣으면/u.test(q)) return reply(`${heading()} 기준에서 ${ranked(model,idx)}`, [city+'로 교체하면?', '이후 기온 오차도 가장 작나요?', '점수 반영을 끄면?']);
        next.picked = [...model.fixed,id];
        model = circuitFor(next.picked,criterion,strength);
        const after = model.options.indexOf(id), old = original.records[original.options.indexOf(picked[3])];
        return reply(`마지막 자리를 ${names([picked[3]])}에서 ${city}로 두는 가정이에요. 선택한 네 곳의 이후 오차는 ${errorValue(old)}에서 ${errorValue(model.records[after])}가 돼요. 이때 지도와 같은 방식으로 만든 비교 후보는 ${names(model.options)}예요. 이 가운데 점수 1위는 ${winnerName(model)}이고 한 번 뽑을 확률은 ${percent(model.hit)}예요.`, ['이후 기온 오차도 가장 작나요?', '점수 반영을 끄면?', '지금 가장 좋은 후보는 어디예요?']);
      }
      if (kind==='evaluation' || (kind==='why' && prior.kind==='evaluation')) {
        const comparison='이 조건의 이후 RMSE는 점수 1위 '+model.classicError.toFixed(3)+'°C, 회로 기대 '+model.circuitError.toFixed(3)+'°C, 균등 선택 '+model.uniformError.toFixed(3)+'°C예요. ';
        const minimum = Math.min(...model.records.map(row=>row[3]));
        const best = model.options.filter((_,i)=>model.records[i][3]===minimum), same = model.winners.some(i=>model.records[i][3]===minimum);
        return reply(comparison+`${heading()}에서 점수 1위는 ${winnerName(model)}예요. 2022~2025년 실제 기온으로 확인한 네 후보의 최소 복원 오차는 ${names(best)}, ${(minimum/1e5).toFixed(3)} °C예요. ${same ? '이번 네 후보에서는 두 기준의 최상위가 겹쳐요.' : '이번 네 후보에서는 점수로 고른 곳과 오차가 가장 작은 곳이 달라요.'} 앞 시기의 점수로 후보를 고르고 나중 시기에 그 선택을 평가하므로 순위가 달라질 수 있어요.`, ['내 조합의 오차는?', '짝 점수로 바꾸면?', '어디의 기온을 복원해요?']);
      }
      if (kind==='why' && prior.kind==='phase') return reply(`네 후보의 순위를 서로 다른 위상에 반영하고 두 큐비트를 섞으면, 경로가 합쳐지는 방식에 따라 후보별 확률이 달라져요. 세기는 이 순위와 이후 기온 오차를 그대로 두고 뽑힐 확률만 바꿔요. ‘${levels[strength]}’에서 현재 1위인 ${winnerName(model)}가 나올 확률은 ${percent(model.hit)}예요.`, ['점수 반영을 끄면?', '강하게 하면?', '이후 기온 오차도 가장 작나요?']);
      if (kind==='why' && prior.kind==='criterion') return reply(`과거 복원 순위는 네 지점으로 기온을 얼마나 잘 복원했는지 평가해요. 짝 점수는 각 지점과 두 지점씩 묶은 점수로 조합을 평가해요. 같은 네 후보를 두 기준으로 채점하면 과거 복원 1위는 ${winnerName(circuitFor(picked,0,strength))}, 짝 점수 1위는 ${winnerName(circuitFor(picked,1,strength))}예요.`, ['이후 기온 오차도 가장 작나요?', '모든 후보의 확률은?']);
      if (kind==='phase' || kind==='criterion') {
        const change = criterion!==previous.criterion || strength!==previous.strength ? ` 이전 비교(‘${criteria[previous.criterion]}’ · 반영 ${levels[previous.strength]})에서는 ${winnerName(original)}가 1위이고 확률은 ${percent(original.hit)}였어요.` : '';
        const details = /모든후보|후보별|각각/u.test(q) ? ` 후보별로는 ${model.options.map((id,i)=>names([id])+' '+percent(model.probabilities[i])).join(', ')}예요.` : '';
        return reply(`${heading()}로 비교하면 네 후보의 점수 1위는 ${winnerName(model)}예요. 한 번 뽑힐 확률은 무작위 ${percent(model.random)}, 양자 회로 ${percent(model.hit)}예요.${change}${details} ${kind==='criterion' ? '두 기준은 같은 조합에도 다른 순위를 줄 수 있어요.' : '점수 반영을 끄면 모든 후보가 각각 25%로 출발해요.'}`, ['왜요?', '모든 후보의 확률은?', '이후 기온 오차도 가장 작나요?']);
      }
      if (kind==='selection' || /내(?:조합|가고른|선택)/u.test(q)) return reply(`선택한 네 곳은 ${names(picked)}예요. 마지막 자리 ${ranked(model,model.options.indexOf(picked[3]))}`, ['지금 가장 좋은 후보는 어디예요?', '이후 기온 오차도 가장 작나요?']);
      return reply(`${heading()} 조건에서 마지막 후보는 ${names(model.options)}예요. 이 네 후보 중 점수 1위는 ${winnerName(model)}이고 뽑힐 확률은 무작위 ${percent(model.random)}, 양자 회로 ${percent(model.hit)}예요. 조건이 좋은 후보도 한 번의 측정에서 꼭 나오는 것은 아니에요.`, ['짝 점수로 바꾸면?', '이후 기온 오차도 가장 작나요?', '점수 반영을 끄면?']);
    }
    return {
      id:'weather', greeting:'마지막 관측소를 바꾸거나 점수 반영을 껐을 때, 후보의 확률과 이후 기온 오차가 어떻게 달라지는지 물어보세요.',
      emptyHelp:'비교하고 싶은 지역 이름, 점수 기준 또는 기온 오차를 알려 주세요.', prompts, contextKey,
      describe:()=>{const s=read();return `${s.picked.length ? names(s.picked) : '관측소 선택 전'} · ${criteria[s.criterion]} · 점수 반영 ${levels[s.strength]}`;},
      prefersLive:(q,m)=>Boolean(route(q,stored(m,contextKey(),normalize(q)))), answer
    };
  }
  window.QPlaySeedWeatherTutors = Object.freeze({seed,weather});
})();
