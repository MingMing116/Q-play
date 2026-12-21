(() => {
  'use strict';
  // These are combined questions: each answer contains two different published
  // facets and carries the sources and onward links of the original material.
  const topics=[window.QPlayQuantumTopics,window.QPlayDnaTopics,window.QPlayPhysicsTopics,window.QPlayExtraTopics,
    window.QPlayTechnologyTopics,window.QPlayPracticeTopics,window.QPlayAtlasTopics].filter(Boolean).flat();
  const packs=window.QPlayDeepPacks || [];
  const rowsByTopic=new Map();
  for(const row of packs.flat()){
    if(row.kind==='worked')continue;
    if(!rowsByTopic.has(row.topic))rowsByTopic.set(row.topic,[]);
    rowsByTopic.get(row.topic).push(row);
  }
  const pairs=[
    ['definition','example','처음 들었어요. 뜻을 짚고 사례 하나도 들어 줄래요?', '무슨 뜻인지, 어떤 예가 있는지 같이 알고 싶어요.'],
    ['definition','limits','뜻을 이해하고 싶어요. 어디까지 적용되는지도 궁금해요.', '무슨 뜻이고 어떤 한계가 있나요?'],
    ['why','how','왜 필요한지 알고 나서 어떻게 작동하는지도 보고 싶어요.', '필요한 이유와 작동 방식을 함께 설명해 주세요.'],
    ['how','example','작동 원리를 먼저 설명하고 사례에 적용해 줄래요?', '원리가 사례에서 어떻게 나타나는지 두 단계로 설명해 줘.'],
    ['why','limits','왜 이 설명을 쓰고, 어떤 조건에서는 주의해야 해요?', '이 설명이 필요한 이유와 한계를 짝지어 설명해 줘.'],
    ['simple','check','쉽게 이해하고 나서 제가 직접 어떻게 확인할 수 있죠?', '쉬운 설명 다음에 확인하는 방법을 알려주세요.'],
    ['how','check','어떻게 작동하는지와 그 결과를 확인하는 방법은요?', '동작 원리와 확인 절차를 같이 알고 싶어요.'],
    ['example','limits','사례를 하나 들고 그 사례에서 조심할 점도 알려주세요.', '예시와 한계를 함께 설명해 주세요.'],
    ['example','check','예를 들고 무엇을 확인하면 좋을지도 알려 줄래요?', '실제 예 하나와 확인할 점이 궁금합니다.'],
    ['why','example','어떤 이유로 쓰는지 사례와 함께 들을 수 있나요?', '필요한 이유와 한 가지 예를 같이 알고 싶어요.'],
    ['how','limits','작동 방식과 이 설명이 통하는 범위는 어디까지예요?', '원리와 성립 조건을 함께 풀어 줘.']
  ];
  const anchor={definition:'intro',why:'reason',how:'method',limits:'limits',check:'check',simple:'simple',example:'example'};
  const links={definition:'detail',why:'why',how:'apply',limits:'limit',check:'check',simple:'detail',example:'example'};
  const labels={definition:'핵심 뜻',why:'이유',how:'원리와 방법',limits:'적용할 때',check:'확인 방법',simple:'쉽게 보면',example:'한 가지 사례'};
  const clean=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/[^0-9a-z가-힣]/gu,'');
  const collision=new Set(), authored=[],lookup=new Map();
  for(const t of topics){
    if(!t.id || !t.name || lookup.has(t.id))continue;
    const base=rowsByTopic.get(t.id)||[], map=new Map();
    lookup.set(t.id,map);
    const known=(facet)=>base.find(r=>r.a===t[facet]) || base.find(r=>r.id==='learn-'+t.id+'-'+anchor[facet]);
    for(const [i,[left,right,prompt,alias]] of pairs.entries()){
      const first=t[left],second=t[right];
      if(typeof first!=='string' || typeof second!=='string' || !first.trim() || !second.trim() || clean(first)===clean(second))continue;
      const q=t.name+' · '+prompt, a=labels[left]+'\n'+first+'\n\n'+labels[right]+'\n'+second;
      if(collision.has(a))continue;
      const refs=[...(t.sources||[]),...(known(left)?.sources||[]),...(known(right)?.sources||[]),...(t.link?[t.link]:[])];
      const sources=[...new Map(refs.filter(s=>s?.href).map(s=>[s.href,s])).values()];
      if(!sources.length)continue;
      const next={};
      for(const facet of Object.keys(anchor)){
        const target=known(facet);if(target && facet!==left && facet!==right)next[links[facet]]=target.id;
      }
      if(Object.keys(next).length<2){
        for(const b of base){
          if(b.a===first || b.a===second)continue;
          const intent=b.anchor||'detail';
          if(!next[intent])next[intent]=b.id;
          if(Object.keys(next).length>=3)break;
        }
      }
      const row={id:'pair-'+t.id+'-'+i,topic:t.id,kind:'guide',q,a,variants:[t.name+' '+alias],sources,next};
      map.set([left,right].sort().join('|'),row);collision.add(a);authored.push(row);
    }
  }
  packs.push(authored);
  const recognized={
    definition:/무슨뜻|정의|무엇인지|뭔지|개념/u,why:/필요한이유|왜필요|쓰는이유|왜쓰/u,
    how:/작동|동작|원리|어떻게쓰/u,limits:/한계|주의할점|조심할점|성립조건|적용범위/u,
    check:/확인(?:할|하는|방법)|검증(?:할|하는|방법)/u,simple:/쉽게|쉬운말|초등학생/u,example:/예시|사례|한가지예|예를들/u
  };
  const aliases=topics.flatMap(t=>[t.name,...(t.aliases||[])].map(a=>[clean(a),t.id])).filter(([a])=>a.length>=2).sort((a,b)=>b[0].length-a[0].length);
  function match(question,hint){
    const q=clean(question);
    if(!/함께|같이|둘다|하고|이랑|랑|먼저|동시에|다음에|더해서|뿐만|고나서|또|모두/u.test(q))return null;
    const wanted=Object.entries(recognized).filter(([,re])=>re.test(q)).map(([k])=>k);
    if(wanted.length!==2)return null;
    const terms=aliases.filter(([a])=>q.includes(a));
    const explicit=terms[0];
    if(explicit && terms.some(([a,id])=>id!==explicit[1]&&!explicit[0].includes(a)))return null;
    const id=explicit?.[1] || (/^(그|이|방금|앞서|그러면|원리|사례|예시|무슨뜻|쉽게)/u.test(q) && hint);
    return lookup.get(id)?.get(wanted.sort().join('|'))||null;
  }
  window.QPlayPairedQuestions={match};
})();
