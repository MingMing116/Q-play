/* The two 3D experiences accept questions from every page. Personal measurements
   are read only when the corresponding experience is actually open. */
(() => {
  'use strict';
  const topics = [
    {id:'bakery', name:'3D 빵집', english:'3D Bakery', aliases:['빵집','제빵소','오븐','베이커리','bakery','3D bakery','ovens'],
      mention:/빵집|제빵소|베이커리|오븐|바게트|깜빠뉴|크루아상|땋은빵|참깨빵|빵(?:을|과|이|은|으로|에서|다섯)|\bbaker(?:y|ies)\b|\bovens?\b|\bloaves\b|\bbaguettes?\b/iu,
      clue:/빵\s*(?:굽|구우|구워|만들|만드).{0,26}(?:서버|슈퍼\s*컴퓨터|노드)|(?:서버|슈퍼\s*컴퓨터).{0,18}빵\s*(?:굽|구우|구워)|\bbak(?:e|ing)\b.{0,35}\b(?:server|supercomputer)|15\s*분.{0,8}(?:배치|작업표|달성)|(?:배치|작업표).{0,6}15\s*분|중간에\s*읽.{0,18}마지막|중간에\s*읽기|마지막에만\s*읽기|3D\s*경로\s*확대경|\b15[- ]minute (?:schedule|assignment)|\bAABBB\b|(?:100|4[,]?096)\s*회\s*실행.{0,12}(?:shot|샷)|(?:15\s*분|15[- ]minutes?).{0,8}(?:작업표|배치|schedules?)/iu,
      module:()=>window.QPlayMissionBakery},
    {id:'forensics',name:'양자 감식반',english:'Quantum Forensics', aliases:['감식반','감식실','양자 수사','양자 수사대','두 상자','양자 탐정','forensics','quantum forensics','quantum detective','detective'],
      mention:/감식(?:반|실|팀|관|하기)|(?:양자|퀀텀)\s*(?:수사|추리|탐정)|\bforensics?\b|\bdetectives?\b/iu,
      clue:/(?:두|2|미지의|A와\s*B|A\/B)\s*상자|상자\s*[AB](?:\b|를|가|와|는|의)|(?:상자|증거|수사).{0,12}(?:여섯|6\s*회|판정|감식)|(?:여섯|6\s*회).{0,12}(?:상자|증거|판정)|either box|two (?:mystery )?boxes|\bbox [ab]\b/iu,
      module:()=>window.QPlayMissionForensics}
  ];
  const areaById = id => topics.find(topic => topic.id===id);
  const english = value => /[a-z]/iu.test(value) && !/[가-힣]/u.test(value);
  const key = q => String(q).normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'');
  const clean = q => q.replace(/^(?:3D\s*(?:빵집|bakery)|양자\s*감식반|quantum forensics)\s*[·—:]\s*/iu,'').trim();
  function page(context) {
    if (areaById(context.route)) return context.route;
    if (context.bakery) return 'bakery';
    if (context.forensics || context.label==='양자 감식반') return 'forensics';
    return null;
  }
  // Used only after a mission was identified. Korean character bigrams permit
  // spelling/spacing variants; English word overlap tolerates reordered clauses.
  function tokens(q) {
    const normal=q.normalize('NFKC').toLowerCase();
    if (english(normal)) {
      return new Set((normal.match(/[a-z0-9]+/gu)||[]).filter(w=>!['the','a','to','is','are','do','does','i','it','in','me','can','of','what','please','how'].includes(w)));
    }
    const line=key(normal.replace(/(?:알려|설명해)\s*(?:주세요|줘요|줘)|궁금(?:합니다|해요)|(?:인가|나요|가요|이에요|예요|에요|하나요)\s*[?？.!]*$/gu,''));
    return new Set(Array.from(line.slice(1),(_,i)=>line.slice(i,i+2)));
  }
  const indexes=new WeakMap();
  function index(pack) {
    if(indexes.has(pack))return indexes.get(pack);
    const exact=new Map(), byId=new Map(), forms=[];
    for (const entry of pack.entries) {
      byId.set(entry.id,entry);
      for (const q of entry.questions) {
        const k=key(q);
        if(!exact.has(k))exact.set(k,entry);
        forms.push([entry,english(q),tokens(q)]);
      }
    }
    const value={exact,byId,forms};indexes.set(pack,value);return value;
  }
  function similar(data,q) {
    const terms=tokens(q), en=english(q);
    if(terms.size<2) return null;
    const ranked=new Map();
    for(const [entry,language,form] of data.forms) {
      if(language!==en || form.size<2)continue;
      let common=0;
      for(const t of terms) if(form.has(t))common++;
      const score=2*common/(terms.size+form.size);
      if(common>=2 && score>(ranked.get(entry)||0))ranked.set(entry,score);
    }
    const [first,next]=[...ranked].sort((a,b)=>b[1]-a[1]);
    return first && first[1]>=.67 && first[1]-(next?.[1]||0)>=.065 ? first[0] : null;
  }
  function finderTopics() {
    return topics.map(({id,name,aliases,english:en,module})=>({id,name,aliases,rows:(module()?.entries||[]).map(entry=>{
      const ko=entry.questions.find(q=>!english(q)), enQuestions=entry.questions.filter(english);
      return {id:'mission-'+id+'-'+entry.id,topic:id,kind:'mission',q:name+' · '+ko,
        en:enQuestions.length ? [en+' — '+enQuestions[0]] : [],variants:entry.questions};
    })}));
  }
  const foreign = /터널링|슈뢰딩거|이중\s*슬릿|블로흐|양자점|양자\s*암호|양자\s*통신|유전형|DNA\s*복원|편광\s*렌즈|양자\s*컴퓨(?:팅|터).{0,12}(?:차이|다르)|\btunnell?ing\b|schr[oö]dinger|double slit|quantum dot|quantum cryptography|polariz(?:ing|ed) sunglasses/iu;
  const genericDefinition=/^(?:(?:그럼|그리고|그런데|근데)\s*)?(?:(?:양자\s*)?(?:얽힘|중첩|회로|위상|간섭|측정|게이트|큐비트|양자\s*컴퓨터)(?:은|는|이|가|란)?\s*(?:뭔가|뭔|뭐|무엇|무슨\s*뜻|어떤\s*(?:개념|뜻))|(?:what(?:'s| is)|define|explain)\s+(?:(?:a|the)\s+)?(?:quantum\s+)?(?:entanglement|superposition|phase|interference|measurement|circuit|qubit|gate)s?[\s?.!]*$)/iu;
  const supportFollowup=/^(?:(?:그럼|그러면|그래서|그건|그게|그것도|좀|더)\s*)?(?:왜(?:요|죠|인가요|그런가요|그렇죠)?|이유(?:는요)?|예시(?:는요)?|예를\s*들어(?:\s*주세요|줘)?|더?\s*쉽게(?:\s*설명해(?:\s*주세요|줘)?)?|계속(?:\s*설명해(?:\s*주세요|줘)?)?|다음(?:은요)?|why(?: is that)?|for example|(?:give me )?an example|more simply|go on|tell me more)[\s.?!？]*$/iu;
  const help=/^(?:(?:이|지금|현재|여기|그)\s*(?:3d\s*)?(?:체험|실험|화면|단계)?(?:은|는|에서|이|가|의|에선)?\s*)?(?:(?:대체|도대체|먼저)\s*)?(?:무슨\s*실험|뭘?\s*(?:하는|보|하|해야|해)|뭐부터|무엇(?:을|부터)?|어떻게\s*(?:시작|해|하|조작)|시작|목표|목적|힌트|요령|사용법|방법|이점|장점|무슨\s*뜻)|^(?:what (?:do i do|is this (?:activity|experiment)|should i (?:do|look for))|how (?:do i|to) (?:start|play)|what(?:'s| is) the (?:goal|point))\b/iu;
  function answer(input,{context={}, previous=null,followup=false}={}) {
    const q=clean(input), pageArea=page(context);
    const named=topics.filter(t=>t.mention.test(input));
    if(named.length>1) {
      return {text:'빵집에서는 같은 다섯 작업을 두 오븐에 배치하고, 회로를 읽는 시점이 15분 배치의 빈도를 어떻게 바꾸는지 봅니다. 감식반에서는 측정 방향을 바꾸며 두 상자 중 어느 쪽이 어떤 상태를 준비하는지 제한된 증거로 추리합니다.',followups:topics.map(t=>t.module()?.prompts?.[0]).filter(Boolean)};
    }
    const clue=named[0]||topics.find(t=>t.clue.test(input));
    const previousArea=previous?.missionArea;
    if(!clue && (!pageArea&&!previousArea || foreign.test(input) || genericDefinition.test(input) || (!previousArea && previous?.topic && followup)))return null;
    const topic=clue||areaById(previousArea)||areaById(pageArea);
    const pack=topic?.module(); if(!pack?.entries?.length)return null;
    const onPage=topic.id===pageArea, data=index(pack);
    const prior=previousArea===topic.id ? data.byId.get(previous.missionEntry) : null;
    const ctx={question:q,area:topic.id,onPage,previousId:prior?.id||null,
      state:onPage ? (topic.id==='bakery' ? (context.bakery?.()||window.QPlayBakery?.current?.()) : pack.state?.()) || null : null};
    let entry=data.exact.get(key(q));
    if(!entry && pack.route)entry=data.byId.get(pack.route(q,ctx));
    if(!entry)entry=pack.entries.find(row=>row.match?.test(q))||similar(data,q);
    if(!entry && prior && supportFollowup.test(q)) {
      entry=(prior.followups||[]).map(prompt=>data.exact.get(key(prompt))).find(next=>next&&next.id!==prior.id);
    }
    if(!entry && (help.test(q) || clue&&[topic.name,...topic.aliases].some(name=>key(q)===key(name))))entry=data.exact.get(key(pack.prompts[0])) || pack.entries[0];
    if(!entry) {
      if(!clue)return null;
      return {text:topic.name+'에서 어느 장면이 궁금한가요? 아래 질문을 고르면 그 단계부터 살펴볼 수 있어요.',followups:pack.prompts,keepContext:true,memory:{missionArea:topic.id,missionEntry:null},link:{label:topic.name+' 열기',href:'#'+topic.id}};
    }
    const raw=typeof entry.answer==='function' ? entry.answer(ctx):entry.answer;
    if(!raw)return null;
    const reply=typeof raw==='string'?{text:raw}:raw;
    return {...reply,followups:reply.followups||entry.followups||pack.prompts,
      link:reply.link||(!onPage?{label:topic.name+' 열기',href:'#'+topic.id}:undefined),
      memory:{missionArea:topic.id,missionEntry:entry.id}};
  }
  function prompts(context) {
    const area=page(context), pack=areaById(area)?.module();
    if(pack) {
      const live=area==='bakery' && context.bakery?.();
      if (live?.observation && live.mode==='hpc') {
        const ids=live.observation.prediction ? ['record','interference','target'] : ['prediction','middle','shots'];
        return ids.map(id=>index(pack).byId.get(id)?.questions[0]).filter(Boolean);
      }
      return pack.prompts;
    }
    if(context.route==='home'||context.label==='체험실 홈')return topics.map(t=>t.module()?.prompts?.[0]).filter(Boolean);
    return null;
  }
  function labGuide(q,id) {
    const guide=window.QPlayResearchGuides?.[id]||window.QPlayEverydayGuides?.[id];
    if(!guide || foreign.test(q) || /내\s*(?:측정|기록|수치)|지금\s*(?:기록|결과)|my (?:record|result|count)|\d/u.test(q))return null;
    const result=/(?:결과|그래프|그래프를|표를|숫자를|수치를).{0,10}(?:어떻게\s*(?:해석|읽|보)|어디|읽는\s*법)|(?:무엇|뭘|어디).{0,5}(?:보면|봐야|보나요)|how (?:do|should|can) (?:i|we) (?:read|interpret)|what (?:should|do) (?:i|we) look (?:for|at)|what (?:do|does) (?:these|the|this) (?:numbers?|results?|chart|graph) (?:mean|show)/iu.test(q);
    const benefit=/(?:양자|기존|고전).{0,12}(?:뭐가|무엇이|어떤|어떠한|무슨).{0,7}(?:이점|장점|좋|나아|유리)|(?:이\s*실험|여기).{0,12}(?:이점|장점)|양자(?:의|가|\s*방식의)?\s*(?:이점|장점)|왜\s*(?:여기서\s*)?양자(?:를|\s*방식을)?\s*(?:쓰|써|사용)|why (?:do we |would we )?use quantum|what does (?:using )?quantum add|(?:what|which).{0,35}(?:advantage|benefit)|what (?:improves|is better) (?:here|in this)/iu.test(q);
    const purpose=/(?:이\s*(?:체험|실험)|여기서).{0,4}(?:무엇|뭘|무슨|뭐).{0,8}(?:보|하|비교|확인|알)|(?:이\s*(?:체험|실험))의?\s*(?:목표|목적)|(?:이\s*실험|이\s*체험)\s*어떻게\s*(?:시작|해)|what (?:is|is the (?:goal|point) of) this (?:experiment|lab)|what (?:do|should|can) (?:we|i) (?:test|compare|do|learn) (?:here|in this)|what (?:is|are) (?:we |this (?:activity|lab|experiment) )(?:trying to |meant to )?(?:show|test|compar)|이\s*(?:체험|실험).{0,15}(?:뭘|무얼|무엇을).{0,9}(?:알아|보려|확인|배우)/iu.test(q);
    if(!result&&!benefit&&!purpose)return null;
    return {text:result?[guide.reading,guide.takeaway].join(' '):benefit?guide.takeaway:[guide.question,guide.action].join(' '),
      followups:['이 실험의 목표는 뭐예요?', '결과를 어떻게 해석하나요?', '여기서 양자의 이점은 뭐예요?']};
  }
  window.QPlayMissionTutor=Object.freeze({page,answer,prompts,finderTopics,labGuide});
})();
