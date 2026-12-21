(() => {
  'use strict';

  // Calculations are limited to independent binary results, each with the
  // same probability of 1. Live records and correlation need different models.
  const family=/^qb-ind-([1-4])-(\d+(?:\.\d+)?(?:e-\d+)?)-(all|given|one|pattern|flip|repeat)$/u;
  const sizes = {한:1,하나:1,두:2,둘:2,세:3,셋:3,네:4,넷:4};
  const conflicting=/독립.{0,14}(?:말하지|가정하지|정하지|모르|모를|알\s*수\s*없|보장.{0,4}없|확실하지|확인되지|주어지지|명시하지)|얽히|얽힌|얽힘|상관(?:관계|된|이\s*있)|독립(?:이|은|적이지)?\s*아니|독립이\s*아닌|독립적이지\s*않|서로\s*종속|벨\s*상태|ghz|잡음|노이즈|오류|판독\s*오차|내\s*기록|지금\s*측정|현재\s*(?:기록|화면|실험|측정)|측정해\s*봤|관측한|동전|위상|회로\s*되감|간섭/u;
  function normalize(text){
    return String(text||'').normalize('NFKC').toLowerCase().replace(/큐빗|큐빝/gu,'큐비트');
  }
  function parameters(id) {
    const m=family.exec(id || '');
    if(!m)return null;
    const rate=Number(m[2]);
    if(!Number.isFinite(rate)||rate<0||rate>100||m[2]!==String(rate))return null;
    return {n:Number(m[1]),rate,type:m[3]};
  }
  const outcomeFamily=/^qb-register-outcomes-([1-4])(?:-(\d+(?:\.\d+)?(?:e-\d+)?))?$/u;
  function outcomeRow(n,rate) {
    const count=2**n;
    const examples=Array.from({length:count},(_,index)=>index.toString(2).padStart(n,'0'));
    let detail=rate===undefined ? '각 자리가 서로 독립이고 각각 0과 1이 모두 가능하면 이 조합이 전부 나올 수 있어요. 한 자리를 0으로 고정하면 그 자리에서 1인 조합은 나오지 않아요.'
      : rate===0 || rate===100 ? '각각 1이 '+rate+'%라면 모든 자리가 고정되어 실제로는 '+(rate===0?'0':'1').repeat(n)+' 한 종류만 나올 수 있어요.'
      : '각 자리에서 독립적으로 1이 '+rate+'%라면 0도 1도 가능하므로 '+count+'종류가 전부 나올 수 있어요. '+(rate===50?'각 조합의 확률은 '+(100/count)+'%예요.':'각 조합의 확률은 그 안의 0과 1의 개수에 따라 달라요.');
    const labels=n<=3? examples.join(', '): examples[0]+'부터 '+examples[count-1]+'까지';
    return {id:'qb-register-outcomes-'+n+(rate===undefined?'':'-'+rate), topic:'qubit', kind:'worked',
      q:(rate===undefined?'': '각각 1이 '+rate+'%인 독립 ')+n+'큐비트를 기본 기준으로 한 번 읽으면 가능한 결과가 몇 가지인가요?',
      a:'큐비트 '+n+'개를 기본 기준으로 한 번 읽으면 '+n+'자리 문자열 하나가 기록돼요. 각 자리에 0 또는 1을 쓸 수 있어서 결과 이름은 '+labels+', 모두 '+count+'가지예요. '+detail,
      next:{why:'qb-register-counting-'+n,detail:'qb-register-counting-'+n,compare:'qb-rare-5'},variants:[]};
  }
  const cache=new Map();
  function byId(id){
    const counting=/^qb-register-counting-([1-4])$/u.exec(id||'');
    if(counting) {
      const n=Number(counting[1]);
      return {id,kind:'worked',topic:'qubit',q:n+'자리 기본 판독의 이름이 왜 '+2**n+'가지예요?',
        a:n===1?'한 자리에는 0과 1, 두 숫자만 쓸 수 있어요. 여러 번 읽어 둘 다 실제로 보이느냐는 그 큐비트의 준비 상태에 달렸어요.'
          :(n-1)+'자리까지 '+2**(n-1)+'가지 문자열이 있어요. 각각의 뒤에 0을 붙이는 경우와 1을 붙이는 경우를 따로 세면 '+2**(n-1)+'×2 = '+2**n+'가지예요. 이는 가능한 이름표를 센 것이고 실제 빈도는 별도의 정보예요.',
        next:{example:'qb-register-outcomes-'+n,compare:'qb-rare-5'},variants:[]};
    }
    const outcomes=outcomeFamily.exec(id||'');
    if(outcomes){
      const rate=outcomes[2]===undefined?undefined:Number(outcomes[2]);
      if(rate!==undefined && (!Number.isFinite(rate)||rate<0||rate>100||String(rate)!==outcomes[2]))return null;
      return outcomeRow(Number(outcomes[1]),rate);
    }
    const p=parameters(id);
    if(!p||typeof window.QPlayBuildIndependentQubitRows!=='function')return null;
    // Do not call the main byId resolver here. This is its dynamic fallback.
    const key=p.n+'-'+p.rate;
    if(!cache.has(key)){
      if(cache.size>=64)cache.delete(cache.keys().next().value);
      cache.set(key,window.QPlayBuildIndependentQubitRows(p.n,p.rate));
    }
    return cache.get(key).find(row=>row.id===id)||null;
  }
  function resolve(n,rate,type) {
    const key='qb-ind-'+n+'-'+rate+'-'+type;
    return window.QPlayDeep?.byId(key) || byId(key);
  }
  const percentRx=/([+\-]?\d+(?:\.\d+)?)\s*(?:%|퍼센트|프로)/gu;
  const countRx=/(?:큐비트\s*)?([+\-]?\d+(?:\.\d+)?)\s*(?:큐비트|개(?!월))/gu;
  const koreanCountRx=/(?:큐비트\s*(한|하나|두|둘|세|셋|네|넷)\s*개?|(한|두|세|네)\s*큐비트|(한|두|세|네)\s*개(?:로|면|라면|일\s*때))/gu;
  function extract(text){
    const rates=[...text.matchAll(percentRx)].map(m=>Number(m[1]));
    const counts=[...text.matchAll(countRx)].map(m=>Number(m[1]));
    for(const m of text.matchAll(koreanCountRx)) counts.push(sizes[m[1]||m[2]||m[3]]);
    if(rates.length>1||counts.length>1||rates.some(x=>x<0||x>100||!Number.isFinite(x))||counts.some(n=>!Number.isInteger(n)||n<1||n>4))return null;
    if(/(?:(?<![\d.])0(?:이|의|가|일|을|(?=\s))|영이)\s*(?:(?:나올|얻을|될)\s*)?(?:확률(?:이|은|을)?\s*)?\d+(?:\.\d+)?\s*(?:%|퍼센트|프로)|(?<!\d)\.\d+\s*%|±|오차\s*범위|신뢰\s*수준|%\s*(?:포인트|p\b)/u.test(text))return null;
    return {n:counts[0],rate:rates[0]};
  }
  function targetBits(text){
    // Keep standalone bit strings only. A condition like 10% or 100회 is
    // a rate or a run count, not a target register containing “10” or “100”.
    return [...text.matchAll(/(?<![\d.])([01]{2,})(?![\d.]|\s*(?:%|퍼센트|프로|회|번|개|큐비트))/gu)].map(m=>m[1]);
  }
  function intent(text,n) {
    if(/(?:나오|보이|검출되|뜨)지\s*않|안\s*(?:나오|나올|뜨|보이|나온)|못\s*(?:보|얻)|한\s*번도|몇\s*(?:번|회)|기대\s*횟수|기댓값|표준\s*편차|얼마나\s*기다|까지\s*걸리|결과(?:가|는)?\s*(?:아닐|아닌)|[01]+(?:이|가|은|는)?\s*(?:아닐|아닌)|확률(?:을|이)\s*(?:절반으로|배로)/u.test(text))return null;
    const bits=targetBits(text), all='1'.repeat(n), pattern='1'+'0'.repeat(n-1);
    const unsupported=bits.some(b=>b!==all && b!==pattern);
    if(unsupported||bits.length>1)return null;
    if(/첫(?:째|\s*자리)(?:의|가|를|만)?\s*(?:이미\s*)?0(?:이|일|이라면|이면|인|으로)|마지막\s*자리.*뒤집|전체.*뒤집/u.test(text))return null;
    const repeat=[...text.matchAll(/(\d+)\s*(?:번|회|샷)/gu)];
    if(repeat.length) {
      return repeat.length===1 && Number(repeat[0][1])===20 && /(?:한\s*번|1\s*번)\s*(?:이상|이라도|이라두)|적어도\s*한\s*번|최소\s*한\s*번/u.test(text) && bits[0]!==pattern ? 'repeat':null;
    }
    if(/첫(?:째|\s*자리).*(?:x\s*(?:로|게이트)|뒤집)/u.test(text) && (!bits.length||bits[0]===all))return 'flip';
    if(/첫(?:째|\s*자리).*(?:이미\s*1|1(?:이라고|임을|이라면|이면|인\s*경우|인\s*조건|인\s*시행)).*(?:나머지|전부|모두|전체)/u.test(text))return 'given';
    if(/(?:딱|정확히|오직)\s*(?:(?:한\s*자리|하나|한\s*개)(?:만|가|의)?\s*1|1(?:이|인\s*자리)?\s*(?:하나|한\s*개))|1(?:이|인\s*자리(?:가|는)?)\s*(?:딱\s*)?(?:하나|한\s*개)만/u.test(text))return 'one';
    if(n===1 && /지정한\s*순서\s*1|1이라는\s*문자열/u.test(text))return 'pattern';
    if(n===1 && /(?:에서|때|면)\s*1이\s*(?:한\s*번에\s*)?나올/u.test(text))return 'all';
    if(bits[0]===pattern && n>1)return 'pattern';
    if(bits[0]===all || /(?:(?:모두|전부|모조리|둘\s*다|셋\s*다|넷\s*다|전체가|다\s*같이)\s*1|1(?:이|로)\s*모두|모든\s*자리(?:가|에서)\s*1)/u.test(text))return 'all';
    return null;
  }
  function match(question){
    const text=normalize(question);
    if(conflicting.test(text)||!/큐비트/u.test(text)) return null;
    const p=extract(text);
    const asksSize=/(?:가능한|나올\s*수\s*있는)?\s*(?:결과|조합|비트열|문자열)(?:의|가|를|은|는|이|만|들)?\s*(?:총\s*)?(?:몇\s*(?:가지|개|종류)|(?:개수|종류의?\s*수))|몇\s*(?:가지|개)의?\s*(?:결과|조합|비트열)|가능한\s*경우의\s*수/u.test(text);
    if(asksSize && p?.n!==undefined && !/(?:중첩|되감|뒤집|게이트|기준을?\s*바꾸|잡음|고정|만\s*1|초기\s*상태|\d{2,}\s*(?:에서|을|를|로)\s*(?:시작|준비)|지금|현재|화면|여기서|실험대|실제로|측정한|관측된|나왔|기록된)/u.test(text) && (p.rate===undefined||/독립/u.test(text))){
      return outcomeRow(p.n,p.rate);
    }
    if(!/(?:독립|각각\s*따로|서로\s*영향을?\s*주지\s*않)/u.test(text))return null;
    if(!p||p.n===undefined||p.rate===undefined||!/(?:1(?:이|의|가|일)|1\s*확률|1을\s*얻|1\s*판독|일이\s*나)/u.test(text))return null;
    const type=intent(text,p.n);
    return type ? resolve(p.n,p.rate,type):null;
  }
  function withConditions(row,question){
    const outcomes=outcomeFamily.exec(row?.id||'');
    const prev=outcomes?{n:Number(outcomes[1]),rate:outcomes[2]===undefined?undefined:Number(outcomes[2]),type:'outcomes'}:parameters(row?.id);
    const text=normalize(question);
    if(!prev||conflicting.test(text))return null;
    const change=extract(text);
    if(!change||(change.n===undefined && change.rate===undefined))return null;
    const n=change.n??prev.n, rate=change.rate??prev.rate;
    if(outcomes && /큐비트/u.test(text) && /가능한|몇\s*(?:가지|개)|조합의?\s*수/u.test(text))return match(text);
    if(n===prev.n && rate===prev.rate)return null;
    const group=text.match(/(?:그\s*)?(두|세|네)\s*자리(?:에서|의|를|에)/u);
    if(group && sizes[group[1]]!==n) return null;
    if(/큐비트/u.test(text)&&/(?:모두|전부|몇\s*퍼센트|기대\s*횟수|기준으로|얻을\s*확률|나올\s*확률)/u.test(text))return match(text);
    let remainder=text.replace(percentRx,'').replace(countRx,'').replace(koreanCountRx,'')
      .replace(/[^가-힣a-z0-9]+/gu,'')
      .replace(/그렇다면|그러면|그러니까|이번에는|이번엔|그럼|만약|혹시|그대로|이제|대신|(?:그)?(?:두|세|네)자리(?:에서|의|를|에)|1(?:의)?(?:측정|판독)?확률(?:을|이|은)?|각각의|각각|각자|큐비트수(?:를|가|는)?|큐비트(?:를|가|는)?|자리수(?:를|가|는)?|측정확률(?:을|이|은)?|확률(?:을|이|은)?|1(?:을얻을|이나올|이나오는|이될|일|의|이)|모든자리(?:가|를)?|각자리(?:가|는)?|한자리당|자리마다|서로독립인|독립|모두|전부|둘다|셋다|넷다|같게|동일하게|으로|로만|로|을|를|이거나|이고|고|이때|라면|이라면|이면|일때|면|이라|바꾼다면|바꿔서|바꾸면|바꾸고|바꾼후|바뀌면|바꿀때|바꿨다면|바꿨을때|될때|되면|늘리고|늘리면|늘린다면|늘어나면|줄이고|줄이면|높이면|올리면|내리면|낮추면|해보면|하면|일까|어때|어떻게돼|어떻게되|될까|되나|예요|에요|나요|까요|요|은|는|에/gu,'');
    if(remainder)return null;
    if((/둘\s*다/u.test(text)&&n!==2)||(/셋\s*다/u.test(text)&&n!==3)||(/넷\s*다/u.test(text)&&n!==4))return null;
    return prev.type==='outcomes'? outcomeRow(n,rate):resolve(n,rate,prev.type);
  }
  function compare(firstRow,lastRow) {
    const first=parameters(firstRow?.id), last=parameters(lastRow?.id);
    if(!first||!last||first.type!=='all'||last.type!=='all') return null;
    const event=p=>Number((p.rate/100)**p.n);
    const percent=x=>{
      const v=100*x;
      if(v>0 && (v<0.0001 || (v>99.9999 && v<100))) return Number(v.toPrecision(10))+'%';
      return Number(v.toFixed(4))+'%';
    };
    const before=event(first),after=event(last);
    const firstConditions=first.n+'큐비트, 자리마다 1이 '+first.rate+'%';
    const lastConditions=last.n+'큐비트, 자리마다 1이 '+last.rate+'%';
    const firstWord='1'.repeat(first.n), lastWord='1'.repeat(last.n);
    if(first.n===last.n && first.rate===last.rate)
      return '두 질문은 모두 '+firstConditions+'라는 독립 준비 조건이에요. 전체가 '+firstWord+'일 한 번 확률은 두 경우 모두 '+percent(before)+'예요.';
    let meaning;
    if(first.n!==last.n && first.rate!==last.rate) {
      if(last.n>first.n && last.rate>first.rate && after<before)
        meaning='한 자리의 1 확률은 커졌지만, 동시에 1이어야 하는 자리가 늘면서 전체 조합의 확률은 낮아졌어요.';
      else if(last.n<first.n && last.rate<first.rate && after>before)
        meaning='자리마다 1일 확률은 낮아졌지만, 동시에 맞아야 하는 자리가 줄면서 전체 조합의 확률은 높아졌어요.';
      else meaning='자리 수와 각 자리의 확률이 함께 바뀌었어요. 각 조건에서 해당 자리 확률을 자리 수만큼 곱해 비교했어요.';
    } else if(first.n!==last.n)
      meaning=(last.rate===0||last.rate===100)?'각 자리가 한 값으로 고정되어 자리 수를 바꿔도 모두 1일 확률은 그대로예요.':
        '한 자리의 확률은 같고 곱하는 자리 수만 '+first.n+'개에서 '+last.n+'개로 달라졌어요.';
    else meaning='동시에 맞아야 하는 자리 수는 '+first.n+'개로 같고, 각 자리에서 곱하는 1의 확률만 달라졌어요.';
    return '앞선 조건은 '+firstConditions+'여서 '+firstWord+' 확률이 '+percent(before)+'였어요. 비교할 조건은 '+lastConditions+'여서 '+lastWord+' 확률이 '+percent(after)+'예요. '+meaning;
  }
  window.QPlayQubitParameters={match,withConditions,byId,compare};
})();
