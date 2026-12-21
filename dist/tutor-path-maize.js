(() => {
  'use strict';

  const compact = value => String(value || '').normalize('NFKC').toLowerCase().replace(/\s+/g,'');
  const continuation = q => /^(그럼|그러면|그건|그거|그때|왜[요죠]?|예를들|좀더|다시|더쉽게|예시)/.test(q);
  const briefFollowup = q => /^(?:그럼|그러면)?(?:왜|왜그래|이유가뭐|예를들어|예시로|쉽게|더쉽게|쉽게설명해)(?:요|죠|줘|주세요|인가요)?[?!.？]*$/.test(q);
  const numbers = {'한':1,'하나':1,'두':2,'둘':2,'세':3,'셋':3,'네':4};
  const numberOf = s => numbers[s] ?? Number(s);
  function hasMemory(m,s) { return m && m.revision === s.revision; }
  function action(s,read,label,run) {
    return {label,run:()=>{if(read().revision===s.revision)run();}};
  }
  const resultQuestion = /이번결과|방금|실제.*(?:횟수|몇|나왔|결과)|기록|몇번(?:나왔|통과|뽑혔)|지난(?:번|실험|제출)|마지막(?:제출|탐색)|결과.*(?:알려|읽|설명|어때)|누가이겼/;

  function path(api) {
    const {state,theory,letters,bits,pct,matchCount,chanceWithoutReplacement,nPaths,batchSize} = api;
    const prompts = ['내 경로는 몇 곳 일치해?', '강조를 두 번 하면?', '같은 확인 횟수로 비교하면?'];
    const scope = q => /내(?:가고른|가만든)?(?:경로|길)|단서|갈림길|통과(?:경로|조건|기준|횟수|확률)|(?:맞는|맞을|적합한)(?:길|경로)|팬게놈|확인(?:예산|횟수)|강조(?:를|횟수|하면|할|반복|[0-9한두세])|[한두세123]곳(?:이상|모두|일치)|탐색(?:기록|준비)|경로(?:자체|하나|가맞)|내선택/.test(q);
    const routeQuestions = ['통과 기준을 두 곳으로 하면?', '내 경로 자체가 뽑힐 확률은?'];
    return {
      id:'path', greeting:'단서에 맞는 길을 직접 만들어 보세요. 어떤 갈림길이 일치하는지, 강조를 반복하면 통과 확률이 어떻게 달라지는지 물어볼 수 있어요.',
      prompts, emptyHelp:'내가 고른 경로, 통과 기준, 강조 횟수 또는 방금 나온 탐색 기록을 물어보세요.',
      describe:()=>{const s=state();return '표본 '+letters(s.pattern)+' · 내 경로 '+letters(s.route)+' · '+s.threshold+'곳 이상 · '+(s.rounds===null?'강조 미선택':'강조 '+s.rounds+'회')+' · 탐색 '+s.runCount+'회';},
      contextKey:()=>state().revision,
      prefersLive:(question,m)=>{const q=compact(question);return scope(q)||resultQuestion.test(q) && /(?:내|현재|지금|방금|이번|지난|탐색)/.test(q)||hasMemory(m,state())&&(briefFollowup(q)||/^(?:그럼|그러면)?[0-9한두세]+(?:곳|번|회)/.test(q));},
      answer(question,m={}) {
        const q=compact(question), s=state(), prior=hasMemory(m,s)?m:{};
        const explicitRounds=q.match(/(?:강조|증폭)(?:를|을|횟수는|횟수를)?([0-9]+|한|두|세|네)(?:번|회)/) || q.match(/([0-9]+|한|두|세|네)(?:번|회)(?:강조|증폭)/)
          || (prior.topic==='odds' && q.match(/^(?:그럼|그러면)?([0-9]+|한|두|세|네)(?:번|회)/));
        const explicitThreshold=q.match(/([0-9]+|한|두|세|네)곳/);
        const carry = !/현재|지금|이번설정/.test(q) && (continuation(q) || !!explicitRounds || !!explicitThreshold || /확인(?:예산|횟수)/.test(q));
        const pattern = carry ? prior.pattern ?? s.pattern : s.pattern;
        const threshold = explicitThreshold ? numberOf(explicitThreshold[1]) : carry ? prior.threshold ?? s.threshold : s.threshold;
        const rounds = explicitRounds ? numberOf(explicitRounds[1]) : carry ? prior.rounds ?? s.rounds : s.rounds;
        function reply(topic,text,followups=prompts,extras={}) {
          return {text,memory:{topic,revision:s.revision,pattern,threshold,rounds},followups,...extras};
        }
        if ((explicitRounds && (rounds<0||rounds>3)) || (explicitThreshold && (threshold<1||threshold>3))) {
          return {text:'세 갈림길의 통과 기준은 1~3곳, 강조 횟수는 0~3회 중에서 비교할 수 있어요.',followups:prompts,memory:prior};
        }
        const ready=s.rounds!==null && s.route.every(x=>x!==null);
        const runAction=ready?{action:action(s,state,'두 방식으로 '+batchSize+'번씩 탐색',api.commit)}:{};
        if (/실제연구|실제.*팬게놈|실제.*(?:게놈|속도)|연구결과|현실.*(?:연구|속도)/.test(q)) {
          return reply('research','이 지도는 세 갈림길에서 후보를 찾는 교육용 모형이에요. 실제 팬게놈 연구에서는 사람의 MHC 그래프에서 후보 점수와 작은 탐색 연산을 검산했어요. 후보 수, 단서를 검사하는 비용, 실행 시간을 함께 재야 실제 속도 이점을 판단할 수 있어요.',prompts,{link:{href:'#notes/path',label:'팬게놈 연구 노트'}});
        }
        if (/팬게놈(?:이란|이?뭐|은뭐|이무슨|의뜻|의미|이무엇|을쉽게)|팬게놈그래프.*(?:뭐|뜻|무엇)|pangenome.*(?:뭐|뜻|meaning)/.test(q)) {
          return reply('setup','팬게놈은 한 종의 여러 개체가 가진 유전체 서열을 모아 유전적 다양성을 담은 자료예요. 서열을 길로 그리면 공유하는 부분은 같은 길, 서로 다른 부분은 갈림길로 볼 수 있어요. 여기서는 세 갈림길을 지나 표본 '+letters(s.pattern)+'의 단서와 맞는 경로를 찾아요.',prompts,{sources:[{label:'NHGRI 유전학 용어집',href:'https://www.genome.gov/genetics-glossary/Pangenome'}]});
        }
        if (resultQuestion.test(q) || /탐색결과|측정결과/.test(q)) {
          const t=/지난|마지막제출|마지막탐색|이전/.test(q)?s.last:s.current;
          if (!t) return reply('record',s.last?'설정을 바꾼 뒤에는 아직 새 탐색 기록이 없어요. 지난 제출 결과와 지금 조건의 이론 확률은 따로 볼 수 있어요.':'아직 두 방식으로 탐색한 기록이 없어요. 세 갈림길과 강조 횟수를 고르면 같은 조건으로 각각 '+batchSize+'번 뽑아 볼 수 있어요.', ['내 경로는 몇 곳 일치해?',s.last?'지난 탐색 기록을 알려줘':'통과 확률은?'],runAction);
          const idx=parseInt(t.route,2);
          return reply('record','탐색 '+s.runCount+'회차에서 단서 '+letters(t.pattern)+'와 '+t.threshold+'곳 이상 일치한 길은 무작위 '+t.cHits+'/'+batchSize+'번, 강조 '+t.rounds+'회인 양자 탐색 '+t.qHits+'/'+batchSize+'번 나왔어요. 내가 고른 '+letters(t.route)+' 자체를 뽑은 횟수는 각각 '+t.classical[idx]+'번과 '+t.quantum[idx]+'번이에요. 다시 뽑으면 이 횟수는 달라질 수 있어요.', ['같은 확인 횟수로 비교하면?', '강조를 두 번 하면?'],{...runAction,memory:{topic:'record',revision:s.revision,pattern:t.pattern,threshold:t.threshold,rounds:t.rounds}});
        }
        if (/준비|어떻게시작|다음(?:단계|에뭘)|무엇을골|뭘골|실험방법|어떻게해|예측부터/.test(q)) {
          const missing=s.route.map((v,i)=>v===null?i+1:null).filter(Boolean);
          return reply('setup','표본의 단서는 '+letters(pattern)+'이고 현재 기준은 '+s.threshold+'곳 이상 일치예요. '+(missing.length?missing.join('·')+'번째 갈림길에서 각각 한 글자를 골라 경로를 이으세요. ':'세 갈림길 선택이 끝났어요. ')+(s.rounds===null?'그다음 강조 횟수를 고르세요. 0회부터 시작하면 강조 전후를 비교하기 쉬워요.':'무작위와 양자 탐색을 각각 '+batchSize+'번 실행해 통과 횟수를 비교할 수 있어요.'),prompts,runAction);
        }
        const targetRoute=/내(?:가고른|가만든)?(?:경로|길)|선택한(?:길|경로)|경로자체|경로하나/.test(q);
        const model=theory(pattern,threshold,rounds);
        if (prior.topic && briefFollowup(q)) {
          if (prior.topic==='route' || prior.topic==='setup') {
            return reply('route','표본 '+letters(pattern)+'의 첫 글자와 내가 이은 '+letters(s.route)+'의 첫 글자부터 한 자리씩 비교해요. '+threshold+'자리 이상 같으면 내 길이 통과해요. 다른 길이 통과하는지는 각각의 세 글자를 따로 비교해요.',routeQuestions);
          }
          if (prior.topic==='odds' || prior.topic==='budget' || prior.topic==='record') {
            const baseline=theory(pattern,threshold,0), first=theory(pattern,threshold,1);
            return reply('odds','예를 들어 같은 단서와 '+threshold+'곳 기준에서 강조 전 통과 확률은 '+pct(baseline.qChance)+'이고 한 번 강조하면 '+pct(first.qChance)+'예요. 부호를 바꾼 진폭을 다시 섞으면 통과 후보와 탈락 후보에 돌아가는 확률이 달라질 수 있어요. 측정 한 번에는 경로 하나만 나와요.',['강조를 두 번 하면?', '같은 확인 횟수로 비교하면?']);
          }
        }
        if (targetRoute || /어느.*(?:일치|다르)|몇곳(?:이|이니|일치)|내선택/.test(q)) {
          if (s.route.includes(null)) return reply('route','현재 내 경로는 '+letters(s.route)+'예요. 빈 자리에서 염기를 골라 세 글자를 이으면 표본 '+letters(pattern)+'와 몇 곳이 일치하는지, 이 경로가 통과하는지 확인할 수 있어요.',prompts);
          const route=s.route.join(''), matches=matchCount(route,pattern);
          const positions=s.route.map((bit,i)=>bit===pattern[i]?i+1:null).filter(Boolean);
          const evaluation='내 경로 '+letters(route)+'와 표본 '+letters(pattern)+'는 '+(positions.length?positions.join('·')+'번째 갈림길이 일치해요.':'세 갈림길 모두 달라요.')+' '+matches+'곳이 맞아서 기준 '+threshold+'곳에서 '+(matches>=threshold?'통과해요.':'통과하지 못해요.');
          const routeOdds=/확률|가능성|뽑힐|나올/.test(q);
          const distribution=routeOdds?' 이 경로 하나를 무작위로 뽑을 확률은 '+pct(1/nPaths)+'예요. '+(model.probabilities?'강조 '+rounds+'회인 회로에서는 '+pct(model.probabilities[parseInt(route,2)])+'예요.':'양자 확률을 보려면 강조 횟수도 고르세요.'):'';
          return reply('route',evaluation+distribution,routeQuestions,runAction);
        }
        if (/확인(?:예산|횟수)|같은(?:횟수|예산|조건).*비교|오라클.*(?:횟수|비용)|공정.*비교/.test(q)) {
          if (rounds===null) return reply('budget','강조 횟수를 고르면 각 방식의 확인 횟수를 맞출 수 있어요. 예를 들어 강조 두 번에 마지막 후보 판정 한 번을 더하면, 고전 방식으로도 서로 다른 후보 세 개를 확인할 수 있어요.',['강조를 두 번 하면?', '내 경로는 몇 곳 일치해?']);
          const checks=rounds+1;
          return reply('budget','강조 '+rounds+'회와 마지막 후보 확인 1회를 합쳐 '+checks+'회로 비교해요. '+nPaths+'개 중 '+model.good+'개가 통과하는 조건에서, 서로 다른 길 '+checks+'개를 무작위로 확인해 하나라도 통과할 확률은 '+pct(chanceWithoutReplacement(model.good,checks))+', 양자 방식으로 마지막에 통과 경로를 뽑을 확률은 '+pct(model.qChance)+'예요. 이 수치는 확인 횟수를 기준으로 한 비교예요.', ['통과 기준을 두 곳으로 하면?', '실제 팬게놈 연구도 빨라졌어?']);
        }
        if (/단서|통과(?:조건|기준|경로)|어떤길|몇개의길|후보.*몇/.test(q) || explicitThreshold) {
          const paths=model.mask.flatMap((pass,i)=>pass?[letters(bits(i))]:[]);
          return reply('odds','단서 '+letters(pattern)+'와 '+threshold+'곳 이상 일치하는 길은 '+nPaths+'개 중 '+model.good+'개예요. '+paths.join(', ')+'가 통과해요. 무작위로 한 번 뽑을 확률은 '+pct(model.good/nPaths)+(rounds===null?'예요. 강조 횟수를 정하면 양자 확률도 볼 수 있어요.':', 강조 '+rounds+'회에서 통과할 확률은 '+pct(model.qChance)+'예요.'),['강조를 두 번 하면?', '그럼 세 번이면?', '내 경로는 몇 곳 일치해?']);
        }
        if (explicitRounds || /강조|증폭|통과확률|양자.*(?:이점|장점|나은|유리)|무작위.*(?:확률|비교)|(?:탐색|맞는길|맞는경로|통과할|통과하는|경로.*뽑).*확률/.test(q) || prior.topic==='odds'&&continuation(q)) {
          if (rounds===null) return reply('odds','지금 '+nPaths+'개 중 '+model.good+'개가 통과해서 무작위 한 번의 통과 확률은 '+pct(model.good/nPaths)+'예요. 강조 횟수에 따라 통과 경로들의 진폭이 달라져요. 1회나 2회를 가정해 볼까요?', ['강조를 한 번 하면?', '강조를 두 번 하면?']);
          return reply('odds','단서 '+letters(pattern)+'와 '+threshold+'곳 이상 일치할 확률은 무작위 한 번에서 '+pct(model.good/nPaths)+', 강조 '+rounds+'회 뒤 측정에서 '+pct(model.qChance)+'예요. 회로는 조건을 통과하는 경로의 진폭을 모았다가 반복에 따라 다시 흩어지게 할 수 있어요. 그래서 강조 횟수를 더해도 확률이 계속 커지지는 않아요.', ['그럼 '+(rounds===3?'두':'세')+' 번이면?', '같은 확인 횟수로 비교하면?']);
        }
        return null;
      }
    };
  }

  function maize(api) {
    const {state,designModel,climates,strengths,subsets,pairName,exact,energy,pct,quantity,observed} = api;
    const prompts=['내 시험밭의 예상 수량은?', '과거 대표성 1위는 어디야?', '회로를 끄면 어떻게 돼?'];
    const scope = q => /시험밭|시험지|(?:내|고른|선택한|어느)밭|수량|대표성|강수|날씨|건조한해|온화한해|수확|수확량|[abcd](?:[+·,와과랑]|하고)[abcd]|회로(?:를)?(?:끄면|켜면|강도)|회로.*(?:약하게|강하게|보통으로)|내설계|검증할|검증결과/.test(q);
    const samplingAndError = /(?:자주(?:뽑|나오|선택|추출)|많이(?:뽑|나오|선택|추출)|확률이(?:높|크)|확률(?:과|이랑|하고)|추출률|확률.*항상).*(?:오차|정확|잘맞|수량|수확)|(?:오차|정확도).*(?:표집|뽑힐확률|추출확률)/;
    const weatherOptions = ['온화한 해라면?', '덥고 비가 많은 해라면?', '덥고 건조한 해라면?'];
    function climateIn(q) {
      if (/건조|가뭄|비가적/.test(q)) return 2;
      if (/비가많|습한|습윤|다우/.test(q)) return 1;
      if (/온화|온난/.test(q)) return 0;
      return null;
    }
    function strengthIn(q) {
      if (/끄면|끄기|꺼서|꺼지|반영하지|강도0/.test(q)) return 0;
      if (/약하게|약한|약하면/.test(q)) return 1;
      if (/보통|중간강도/.test(q)) return 2;
      if (/강하게|강한|강하면/.test(q)) return 3;
      return null;
    }
    function pairIn(q) {
      const pair=q.match(/([abcd])(?:[+·,와과랑]|하고|및)([abcd])/);
      if (!pair) return null;
      const ids=[pair[1],pair[2]].map(v=>'abcd'.indexOf(v)).sort();
      return subsets.findIndex(p=>p[0]===ids[0] && p[1]===ids[1]);
    }
    return {
      id:'maize', prompts, emptyHelp:'시험밭 조합, 예상 수량, 검증 결과, 회로 강도 중 궁금한 점을 물어보세요.',
      greeting:'밭 두 곳으로 다음 해 수량을 얼마나 잘 맞힐까요? 내가 고른 밭의 예측을 확인하거나 다른 날씨와 회로 강도를 가정해 볼 수 있어요.',
      describe:()=>{const s=state();return climates[s.climate].name+' · '+s.picks.map(i=>i===null?'미선택':'ABCD'[i]).join(' + ')+' · 회로 '+strengths[s.strength].label+' · 검증 '+s.trialCount+'회';},
      contextKey:()=>state().revision,
      prefersLive:(question,m)=>{const q=compact(question);return scope(q)||samplingAndError.test(q)||resultQuestion.test(q)&&/(?:내|현재|지금|방금|이번|지난|수확)/.test(q)||hasMemory(m,state())&&(strengthIn(q)!==null||climateIn(q)!==null||briefFollowup(q)||/^(?:그럼|그러면)?(?:오차|예측|확률|관측)/.test(q));},
      answer(question,m={}) {
        const q=compact(question), s=state(), prior=hasMemory(m,s)?m:{};
        const explicitClimate=climateIn(q), explicitStrength=strengthIn(q), explicitPair=pairIn(q);
        if (explicitPair===-1) return {text:'각 구역에서 한 곳씩 골라야 해요. A와 B는 선선한 구역, C와 D는 따뜻한 구역이라 가능한 조합은 A+C, A+D, B+C, B+D예요.',followups:['A와 C를 고르면?', 'B와 D를 고르면?'],memory:prior};
        const chosen=subsets.findIndex(pair=>pair[0]===s.picks[0] && pair[1]===s.picks[1]);
        const currentAsked=/현재|지금|내(?:가고른|시험밭|밭|설계)|이번/.test(q);
        const continuing=!currentAsked && (continuation(q)||explicitPair!==null||explicitClimate!==null||explicitStrength!==null||/^(?:오차|예측|확률|관측|날씨를바꾸|다른날씨)/.test(q));
        const climate=explicitClimate ?? (continuing?prior.climate:null) ?? s.climate;
        const strength=explicitStrength ?? (continuing?prior.strength:null) ?? s.strength;
        const pair=explicitPair ?? (continuing?prior.pair:null) ?? chosen;
        const weather=climates[climate], setting=strengths[strength];
        const model=designModel(climate,strength), estimate=pair<0?null:model.estimates[pair];
        const label=i=>pairName(subsets[i]), visible=observed(climate);
        const same=pair===chosen && climate===s.climate && strength===s.strength;
        const submitAction=same && chosen>=0 && !s.scored ? {action:action(s,state,'내 설계로 수량 검증',api.verify)}:{};
        function reply(topic,text,followups=prompts,extras={}) {
          return {text,memory:{topic,climate,strength,pair,revision:s.revision},followups,...extras};
        }
        const prediction=pair<0?'두 구역에서 한 밭씩 선택하면 그 조합의 예상 수량을 계산할 수 있어요.':label(pair)+'로 예측한 수량은 '+quantity(estimate)+' t/ha예요.';
        if (prior.topic && briefFollowup(q)) {
          if (prior.topic==='representation' || prior.topic==='distribution') {
            return reply('representation','예를 들어, 고전 방식이 고른 '+label(exact)+'는 과거 기온과 강수 분포를 가장 잘 담아요. 회로 한 번이 이 조합을 내놓을 확률은 '+setting.label+' 설정에서 '+pct(model.probabilities[exact])+'예요. 다음 해 '+weather.name+'의 예상 수량은 이 두 밭을 이용해 '+quantity(model.estimates[exact])+' t/ha로 따로 계산해요.',prompts);
          }
          if (/predict|result|yield|setup/.test(prior.topic)) {
            const i=pair<0?0:pair;
            return reply('predict','예를 들어 '+label(i)+'를 남기면 '+weather.name+'와 날씨가 더 비슷한 쪽의 기록이 예측에 더 많이 반영돼요. 그렇게 얻은 예상 수량은 '+quantity(model.estimates[i])+' t/ha예요. 실제 오차는 공개된 모의 관측값과 얼마나 차이 나는지로 판단해요.',['그럼 오차는?', '날씨를 바꾸면?']);
          }
        }
        if (/실제(?:로도|현장|연구|시험|옥수수)|연구결과|실제.*재배/.test(q)) {
          return reply('research','실제 G2F 옥수수 시험에서는 과거 267개 환경 중 133개를 선정해 2024년 수량을 예측했어요. 과거 환경을 더 잘 대표하는 설계도 다음 해 수량 예측을 일관되게 개선하지는 않았어요. 화면의 네 밭과 세 날씨는 그 차이를 살펴보는 교육용 자료예요.',prompts,{link:{href:'#notes/maize',label:'옥수수 시험 연구 노트'}});
        }
        if (samplingAndError.test(q)) {
          return reply('representation','자주 뽑힌다고 내년 수량 오차까지 항상 작아지지는 않아요. 회로가 사용하는 점수는 과거의 기온·강수 분포를 두 밭이 얼마나 잘 대표하는지 나타내요. 대표성 1위 '+label(exact)+'를 뽑을 확률은 현재 비교 중인 '+setting.label+' 설정에서 '+pct(model.probabilities[exact])+'예요. 다음 해 수량 예측은 날씨가 비슷한 밭의 과거 수량으로 따로 계산하고, 오차는 그해 모의 관측 수량과 비교해요.', ['회로를 강하게 하면?', '내 시험밭의 예상 수량은?', '이번 검증 결과는?']);
        }
        if (resultQuestion.test(q) || /검증결과|누가(?:더)?잘맞|어느쪽.*정확|이번.*(?:정답|검증)|이번.*(?:더잘|잘맞)|최소오차|최고.*수량예측/.test(q)) {
          const old=/지난|이전|마지막제출/.test(q);
          const rec=old?s.last:s.current;
          if (!rec) return reply('result',s.last?'현재 설계는 아직 검증하지 않았어요. 지난 제출의 날씨와 조합은 “지난 검증 기록”으로 볼 수 있어요.':'검증 전이라 이번 설계의 모의 관측 수량과 실제 오차는 아직 공개되지 않았어요. 두 밭을 고른 뒤 검증하면 내 조합, 고전 대표성 1위, 회로가 뽑은 조합의 오차를 비교할 수 있어요.', ['내 시험밭의 예상 수량은?', '지난 검증 기록은?'],submitAction);
          let text='검증 '+rec.n+'회차의 '+rec.weather+'에서 내 '+rec.mine+'의 오차는 '+rec.error+' t/ha, '+rec.setting+' 회로가 뽑은 '+rec.quantum+'의 오차는 '+rec.quantumError+' t/ha예요.';
          if (s.current===rec) {
            const actual=observed(s.climate), {estimates}=designModel(s.climate,s.strength);
            const errors=estimates.map(x=>Math.abs(x-actual));
            const best=errors.indexOf(Math.min(...errors));
            text+=' 모의 관측 '+quantity(actual)+' t/ha에 가장 가까운 조합은 '+label(best)+'예요. 고전 대표성 1위 '+label(exact)+'의 오차는 '+quantity(errors[exact])+' t/ha예요.';
          }
          return reply('result',text,['대표성과 수량 정확도는 왜 달라?', '덥고 건조한 해라면?'],{memory:{topic:'result',climate:rec.climate,strength:rec.strength,pair:rec.selected,revision:s.revision}});
        }
        if (/오차|관측|정답|실제수량|실제수확|수확량.*공개|맞혔/.test(q) && !/대표성.*(?:오차|정확)|대표성.*수량/.test(q)) {
          if (visible===null) return reply('yield',weather.name+'의 모의 관측 수량은 이 날씨로 설계를 검증하면 열려요. 지금은 예상 수량까지만 확인할 수 있어요. '+prediction,['내 시험밭의 예상 수량은?', '검증 결과를 설명해 줘'],submitAction);
          return reply('yield',weather.name+'의 공개된 모의 관측 수량은 '+quantity(visible)+' t/ha예요. '+prediction+(pair<0?'':' 관측값과 예측값의 차이를 절댓값으로 계산하면 오차가 '+quantity(Math.abs(estimate-visible))+' t/ha예요.'),weatherOptions,submitAction);
        }
        const probabilityQ=explicitStrength!==null || /회로.*(?:확률|뽑|추출|강도)|(?:추출|표집|뽑힐|뽑을|나올|조합.*선택).*확률|(?:시험밭|조합).*확률|양자.*(?:이점|장점|좋은|좋아|유리)|강도.*(?:반영|설정)/.test(q);
        if (probabilityQ || prior.topic==='distribution'&&continuation(q) && !scope(q)) {
          const probs=model.probabilities;
          return reply('distribution','회로 강도를 '+setting.label+'로 두면 '+subsets.map((v,i)=>label(i)+' '+pct(probs[i])).join(', ')+' 확률로 한 쌍이 뽑혀요. 고전 방식으로 모든 조합을 채점한 대표성 1위는 '+label(exact)+'예요. 무작위 한 번은 이 조합을 25%로 뽑고 이 회로는 '+pct(probs[exact])+'로 뽑아요. 한 번 나온 밭이 수량을 가장 잘 맞히는지는 검증에서 확인해요.', ['회로를 '+(strength===3?'끄면':'강하게 하면')+'?', '대표성과 수량 정확도는 왜 달라?']);
        }
        if (/대표성|분포차이|과거환경|고전.*(?:기준|선택|순위)|대표.*(?:조합|밭)/.test(q)) {
          const sorted=subsets.map((_,i)=>i).sort((a,b)=>energy[a]-energy[b]);
          return reply('representation','과거 시험 전체의 기온과 강수 분포를 두 밭으로 얼마나 닮게 구성했는지 봐요. 네 조합을 모두 채점한 순서는 '+sorted.map(i=>label(i)).join(' → ')+'예요. 1위 '+label(exact)+'의 분포 차이는 '+energy[exact].toFixed(3)+'으로 가장 작아요. 수량 예측은 다음 해 날씨와 비슷한 밭의 과거 수량에 더 무게를 주기 때문에 대표성 1위와 예측 오차 1위가 달라질 수 있어요.', ['회로가 대표성 1위를 뽑을 확률은?', '내 시험밭의 예상 수량은?']);
        }
        if (/날씨.*(?:바꾸|바뀌|다르|변경)|다른날씨/.test(q) && explicitClimate===null) {
          const compare=pair<0?'먼저 밭 두 곳을 고르거나 조합 이름을 알려주세요.':'같은 '+label(pair)+'로 예측하면 '+climates.map((c,i)=>c.name+' '+quantity(designModel(i,strength).estimates[pair])).join(', ')+' t/ha예요.';
          return reply('predict',compare+' 날씨가 바뀌면 각 밭에 주는 가중치가 달라져요. 과거 대표성 순위는 그대로예요.',weatherOptions);
        }
        if (explicitPair!==null || explicitClimate!==null || /날씨|시험밭|예상|예측|수량|내설계|내가고른밭|내밭|기온|강수/.test(q) || prior.topic==='predict'&&continuation(q)) {
          return reply('predict',weather.name+'의 조건은 '+weather.t+' °C, 강수 '+weather.rain+' mm예요. '+prediction+' 기온과 강수량이 더 닮은 밭의 과거 수량에 무게를 더 줘요.', ['그럼 오차는?', 'A와 D를 고르면?', '날씨를 바꾸면?'],submitAction);
        }
        if (/어떻게시작|실험방법|뭘골|준비|다음단계|어떻게해/.test(q)) {
          return reply('setup','A·B 중 한 곳, C·D 중 한 곳을 골라 다음 해에 시험할 두 곳을 정하세요. '+prediction+' 검증 버튼을 누르면 모의 관측과 비교해요.', prompts, submitAction);
        }
        return null;
      }
    };
  }

  window.QPlayPathMaizeTutors={path,maize};
})();
