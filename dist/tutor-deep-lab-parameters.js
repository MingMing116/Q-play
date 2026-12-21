(() => {
  'use strict';
  // Supplement main retrieval only for an explicit change to a tracked laboratory condition.
  const digits={영:0,제로:0,한:1,하나:1,일:1,두:2,둘:2,이:2,세:3,셋:3,삼:3,네:4,넷:4,사:4,다섯:5,여섯:6,일곱:7};
  const asNumber = v=> Object.hasOwn(digits,v)?digits[v]:Number(v);
  const nr='([+-]?\\d+(?:\\.\\d+)?|제로|하나|다섯|여섯|일곱|[영한일두둘이세셋삼네넷사])';
  const condition = value=> String(value||'').normalize('NFKC').replace(/[−–]/g,'-').replace(/°\s*C|도\s*씨/gi,'도').replace(/\s+/g,'').replace(/[?!？.!。]/g,m=>m==='.'?m:'');
  function numberIn(text, patterns) {
    for (const pattern of patterns) {
      const m=text.match(new RegExp(pattern,'u'));
      if(m)return asNumber(m[1]);
    }
    return null;
  }
  function selected(text, rules){
    for (const [pattern,index] of rules) if(pattern.test(text))return index;
    return null;
  }
  function explicitReplacement(text){
    const m=text.match(/^(.{1,50}?)(?:대신|말고)(.+)$/u);
    return m?{prior:m[1],next:m[2]}:{prior:'',next:text};
  }
  const intIn=(n,lo,hi)=>Number.isInteger(n)&&n>=lo&&n<=hi;
  function rounds(text, max){
    if(/강조(?:를|는)?(?:끄|꺼|빼|없이)|증폭(?:을|은)?(?:끄|꺼|없이)/u.test(text))return 0;
    const n=numberIn(text,[
      '(?:강조|증폭)(?:반복|횟수|단계)?(?:만|를|는|을|은|가|이)?'+nr+'(?:회|번|차례)',
      nr+'(?:회|번|차례)(?:만|으로|로|씩)?(?:강조|증폭)',
      '^(?:그럼|그러면|이번엔|그대신)?'+nr+'(?:회|번)(?:만|로|으로|이면|라면|은요|는요|요)'
    ]);
    return n===null?null:intIn(n,0,max)?n:-1;
  }
  const temperature = n=>n===6?0:n===1?1:-1;
  function frost(id,q){
    const m=id.match(/^(by|first|batch)-([01])-([01])-(\d+)$/);
    if(!m)return null;
    let [,kind,c,s,v]=m;c=+c;s=+s;v=+v;
    const {next:change}=explicitReplacement(q);
    const flow=selected(change,[[/온화|따뜻한흐름/u,0],[/차가운|찬흐름|한랭/u,1]]);
    const measured=change.match(/((?:영상|영하|플러스|마이너스|[-+])?\d+(?:\.\d+)?)도/u);
    const temp = measured ? (/영하|마이너스|-/u.test(measured[1])?-1:temperature(Number(measured[1].match(/\d+(?:\.\d+)?/u)[0]))) : null;
    const k=rounds(change,3);
    const weeks=change.match(/(\d+)주/);
    if(weeks&& ![1,20].includes(Number(weeks[1])))return null;
    const day=numberIn(change,['(?:앞으로|처음|딱|다음|누적|기간)?'+nr+'일(?:째|차|동안|까지|안|이내|로|이면|이라면|은요|은|간)']);
    if(temp===-1 || k===-1 || (day!==null&&!intIn(day,1,7)))return null;
    if(flow===null && temp===null && k===null && day===null)return null;
    if(flow!==null)c=flow;
    if(temp!==null)s=temp;
    if(day!==null){
      if(k!==null && day!==7)return null;
      if(/처음|첫영하|첫날|딱/u.test(change))kind='first';
      else if(kind==='batch'||/누적|안에|이내|동안|한번이라도/u.test(change))kind='by';
      v=day;
    }
    if(k!==null){
      if(kind!=='batch' && (v!==7 || kind==='first') && !/20주|7일안|한주/u.test(change))return null;
      kind='batch';v=k;
    }
    return `${kind}-${c}-${s}-${v}`;
  }
  function bloom(id,q){
    const m=id.match(/^(similar|model)-([012])-([012])(?:-([A-H]))?$/);
    if(!m)return null;
    const [,kind,t,mMode,year]=m,{next:change}=explicitReplacement(q);
    const axis=selected(change,[[/두(?:계절|단서|지표)(?:를|를다|가)?(?:모두|다|함께|같이)|겨울[·과와,]?봄(?:을)?(?:모두|같이|다|함께)|둘다|봄도(?:포함|쓰)|겨울도(?:포함|쓰)/u,0],[/겨울(?:추위|지표|단서)?만|봄(?:온기|지표|단서)?(?:를|는|를)?(?:가리|가려|빼|제외)/u,1],[/봄(?:온기|지표|단서)?만|겨울(?:추위|지표|단서)?(?:를|은|을)?(?:가리|가려|빼|제외)/u,2]]);
    const target=selected(change,[[/봄온기(?:가)?많은해/u,0],[/(?:두지표가|둘다|두지표모두)?(?:모두)?낮은해/u,1],[/(?:두지표가|둘다|두지표모두)?(?:모두)?중간인해/u,2]]);
    const record=change.match(/(?<![a-z])([a-h])년/iu)?.[1]?.toUpperCase()||null;
    if(axis===null&&target===null&&record===null)return null;
    if(record!==null&&kind!=='similar')return null;
    return `${kind}-${target??t}-${axis??mMode}`+(kind==='similar'?'-'+(record??year):'');
  }
  const maizeNames=['AC','AD','BC','BD'];
  function fieldLabels(q){
    return [...q.matchAll(/(?<![a-z])([a-f]{1,3})(?![a-z])/giu)].flatMap(m=>[...m[1].toUpperCase()]);
  }
  function selectGroup(prev,text,legal) {
    const {prior,next}=explicitReplacement(text),names=fieldLabels(next);
    if(!names.length)return {changed:false,id:prev};
    let desired=names.join('');
    if(names.length===1&&prior){
      const replaced=fieldLabels(prior);
      if(replaced.length!==1||!prev.includes(replaced[0]))return {changed:true,id:null};
      desired=prev.replace(replaced[0],names[0]);
    }
    desired=[...desired].sort().join('');
    return {changed:true,id:legal.includes(desired)?desired:null};
  }
  function maize(id,q){
    const m=id.match(/^(pred|error|chance|repr)-([0-3])(?:-([0-3]))?$/);
    if(!m)return null;
    const [,kind,i,k]=m, change=explicitReplacement(q).next;
    const group=selectGroup(maizeNames[i],q,maizeNames);
    const climate=selected(change,[[/온화한해|온화한날씨/u,0],[/(?:덥고)?비가?많은해|덥고습한해/u,1],[/(?:덥고)?건조한해/u,2]]);
    const level=selected(change,[[/끄기|끄면|꺼지|끄고|강도0/u,0],[/약하게|약한강도/u,1],[/보통(?:으로|강도|이면)|중간강도/u,2],[/강하게|강한강도/u,3]]);
    if((group.changed&&!group.id)||(climate!==null&&!['pred','error'].includes(kind))||(level!==null&&kind!=='chance'))return null;
    if(!group.changed&&climate===null&&level===null)return null;
    return `${kind}-${maizeNames.indexOf(group.id)}`+(kind==='repr'?'':'-'+(climate??level??k));
  }
  function dna(id,q){
    const m=id.match(/^(candidate|neigh|winner|draws)-([0-2])-(\d)(?:-(\d))?$/);
    if(!m)return null;
    const [,kind,s,k,j]=m,{next:rest}=explicitReplacement(q);
    const sample=rest.match(/(?:표본|샘플)\s*([abc])|([abc])(?:표본|샘플)/iu);
    const nextS=sample?'ABC'.indexOf((sample[1]||sample[2]).toUpperCase()):null;
    const level=selected(rest,[[/(?:결합|짝단서|쌍단서)(?:을|를|은|는)?(?:끄|꺼|빼|제외|없이|없애)/u,0],[/(?:결합|짝단서|쌍단서)(?:을|를|은|는)?(?:켜|키|포함|넣|추가|살려)/u,1]]);
    const letters=rest.match(/(?<![a-z])([ag])[·ㆍ,/+\-]([gt])(?![a-z])/iu);
    const combos=['AG','AT','GG','GT'],pair=letters?combos.indexOf((letters[1]+letters[2]).toUpperCase()):null;
    if(sample===null&&level===null&&pair===null)return null;
    if(level!==null&&kind==='neigh' || pair!==null&&!['candidate','neigh'].includes(kind))return null;
    return kind==='neigh'?`neigh-${nextS??s}-${pair??k}`:`${kind}-${nextS??s}-${level??k}`+(kind==='candidate'?`-${pair??j}`:'');
  }


  const stationNames=['백령도','서울','인천','울릉도','수원','청주','대전','전주','울산','창원','광주','목포','여수','흑산도','서귀포'];
  const anchors=[[8,11,14],[5,8,11],[0,2,8],[1,6,10],[3,7,12]];
  function weather(id,q){
    const m=id.match(/^(table|swap)-([0-4])(?:-(\d+))?$/);
    if(!m)return null;
    const [,kind,g,previous]=m,{prior,next}=explicitReplacement(q);
    const mentioned=stationNames.flatMap((name,i)=>next.includes(name)?[i]:[]);
    if(mentioned.length!==1||anchors[g].includes(mentioned[0]))return null;
    const before=stationNames.flatMap((name,i)=>prior.includes(name)?[i]:[]);
    if(before.length&&(before.length!==1 || kind!=='table' || before[0]!==Number(previous)))return null;
    return `table-${g}-${mentioned[0]}`;
  }
  const seedNames=[];
  for(let i=0;i<4;i++)for(let j=i+1;j<5;j++)for(let k=j+1;k<6;k++)seedNames.push('ABCDEF'[i]+'ABCDEF'[j]+'ABCDEF'[k]);
  function seed(id,q){
    const search=id.match(/^search-([01])-([0-4])$/), {next}=explicitReplacement(q);
    if (search){
      const goal=selected(next,[[/(?:처음|시작).{0,5}(?:7|일곱)종|(?:7|일곱)종(?:을)?(?:모두|확보)/u,0],[/(?:손실|잃은|잃어도|최소).{0,8}(?:6|여섯)종/u,1]]);
      const k=rounds(next,4);
      if(k===-1 || (k===null&&goal===null))return null;
      return `search-${goal??search[1]}-${k??search[2]}`;
    }
    const m=id.match(/^([A-F]{3})-(all|copies|mean|worst|loss)(?:-([A-F]))?$/);
    if(!m)return null;
    let [,old,metric,lost]=m;
    const loss=next.match(/(?<![a-z])([a-f])(?![a-z])(?:봉지)?(?:만|를|을|가|이)?(?:잃|유실|없어|빠지)/iu);
    let text=q;
    if(loss)text=q.replace(loss[0],'');
    const group=selectGroup(old,text,seedNames);
    if(group.changed&&!group.id)return null;
    const nextMetric=selected(next,[[/평균|같은확률/u,'mean'],[/최악|최소보존/u,'worst'],[/중복보관|단독보관|겹치는변이/u,'copies'],[/처음에|처음몇종|손실전|잃기전/u,'all']]);
    if(!loss && !group.changed && !nextMetric)return null;
    if(loss){metric='loss';lost=loss[1].toUpperCase();}
    else if(nextMetric)metric=nextMetric;
    if(metric==='loss' && !group.id.includes(lost))return null;
    return `${group.id}-${metric}`+(metric==='loss'?'-'+lost:'');
  }
  function path(id,q) {
    const m=id.match(/^(route|goals|budget)-(\d+)-(\d+)$/);
    if(!m)return null;
    const [,kind,a,b]=m,{next}=explicitReplacement(q);
    const sm=next.match(/(?:표본|샘플)([abc])|([abc])(?:표본|샘플)/iu);
    const sample=sm?'ABC'.indexOf((sm[1]||sm[2]).toUpperCase()):null;
    const th=/세곳모두|세자리모두|모두일치/u.test(next)?3:numberIn(next,[nr+'(?:자리|곳|개)(?:이상|만일치|가?일치|(?:를)?맞|만맞|를?통과)']);
    const k=rounds(next,3);
    const letters=next.match(/(?<![a-z])([ag])[·ㆍ,/+\-]([ct])[·ㆍ,/+\-]([ga])(?![a-z])/iu);
    if((th!==null&&!intIn(th,1,3)) || k===-1)return null;
    if(kind==='route'){
      if(k!==null||th!==null || sample===null&&!letters)return null;
      const bits=letters?[letters[1].toUpperCase()==='G'?1:0,letters[2].toUpperCase()==='T'?1:0,letters[3].toUpperCase()==='A'?1:0].join(''):null;
      return `route-${sample??a}-${bits!==null?parseInt(bits,2):b}`;
    }
    if(kind==='budget'){
      if(letters||sample!==null || k===null&&th===null)return null;
      return `budget-${th??a}-${k??b}`;
    }
    if(letters||k!==null || sample===null&&th===null)return null;
    return `goals-${sample??a}-${th??b}`;
  }
  function qubit(id,q) {
    const m=id.match(/^(linked|undo)-([234])$/); if(!m)return null;
    const {next}=explicitReplacement(q),n=numberIn(next,[nr+'(?:개(?:의|짜리)?)?큐비트','큐비트(?:를|는|가)?'+nr+'(?:개|자리)']);
    const operation=selected(next,[[/되감기전|되감지않|되감지말|바로(?:읽|측정)/u,'linked'],[/되감으면|되감아서|되감은뒤|되감은후|되감고/u,'undo']]);
    if(n!==null&&!intIn(n,2,4) || n===null&&!operation)return null;
    return `${operation??m[1]}-${n??m[2]}`;
  }
  const solvers={frost,bloom,weather,maize,dna,path,seed,qubit};
  function withConditions(row,question) {
    const m=row?.id?.match(/^la-(\w+)-(.+)$/);if(!m || !solvers[m[1]])return null;
    const q=condition(question);
    if(q.length>115 || /실제측정기록|내기록|지금화면|현재화면|내가방금|방금뽑|오류율|광자|블로흐|주사터널|조지프슨|절대영도|물의어는점|물이어는|쿨롱|불확정성|뒤로가|아까처음|과거질문/u.test(q))return null;
    if(!/면|바꾸|바꿔|변경|대신|말고|시작|설정|경우|어때|어떻|이라|라면|으로|에서|켜기|끄기|더하면|빼|가리|가려|는요|은요|일때|할때|잃|보면|비교|다시|로요|몇종|(?:회|번|도|년|해|강도|씨)?[은는]$/u.test(q))return null;
    const id=solvers[m[1]](m[2],q);
    return id?window.QPlayDeep?.byId(`la-${m[1]}-${id}`)??null:null;
  }
  window.QPlayLabParameters=Object.freeze({withConditions});

})();
