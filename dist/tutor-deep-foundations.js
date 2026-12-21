(() => {
  'use strict';
  // Expose existing textbook explanations as addressable steps. These steps
  // are counted separately from newly authored questions and worked cases.
  const topics = [...window.QPlayPracticeTopics, ...window.QPlayPhysicsTopics, ...window.QPlayTechnologyTopics,
    ...window.QPlayExtraTopics, ...window.QPlayQuantumTopics, ...window.QPlayDnaTopics];
  const banks = Object.assign({},window.QPlayFaqPractice,window.QPlayFaqPhysics,
    window.QPlayFaqTech,window.QPlayFaqIntro,window.QPlayFaqApplied);
  const rows = [], known = new Map(topics.map(t=>[t.id,t]));
  const answers = new Set(Object.values(banks).flatMap(b=>b.qas.map(item=>item.a)));
  for (const topic of topics) {
    const name = topic.name, prefix = 'learn-'+topic.id+'-';
    const sources = topic.sources?.length ? topic.sources : banks[topic.id]?.sources?.length ? banks[topic.id].sources : [topic.link];
    const family = new Map();
    function step(key, q, a, anchor, citations=sources) {
      if (typeof a !== 'string' || !a.trim() || answers.has(a)) return;
      const previousId = prefix + key;
      const id = previousId.replace(/-quimputer(?=-|$)/g,'-genotype-restoration');
      const row = {id,topic:topic.id,kind:'card',q,a,anchor,sources:citations,next:{}};
      if (id !== previousId) row.previousId = previousId;
      family.set(key,row); rows.push(row); answers.add(a);
      return row;
    }
    step('intro',name+' 입문자가 먼저 알아둘 뜻은 무엇인가요?',topic.definition,'detail');
    step('simple',name+' 설명을 처음 듣는 사람 눈높이로 다시 풀어볼까요?',topic.simple,'detail');
    step('reason',name+' 개념이 필요한 이유를 짚어 줄래요?',topic.why,'why');
    step('method',name+' 원리를 따라가려면 어디서부터 보면 될까요?',topic.how,'apply');
    step('limits',name+' 설명을 적용할 때 주의할 한계가 있을까요?',topic.limits,'limit');
    for (const [otherId, pair] of Object.entries(topic.compare || {})) {
      const other = known.get(otherId);
      if (!other) continue;
      const q = name+' · '+other.name;
      const comp = step('versus-'+otherId,q+' 두 개념을 구별하는 기준이 뭔가요?',typeof pair==='string'?pair:pair.text,'compare');
      if (comp && pair.example) {
        const e = step('pair-example-'+otherId,q+' 차이를 한 사례에 적용해 볼까요?',pair.example,'example');
        if (e) comp.next.example=e.id;
      }
    }
    const examples = window.QPlayFaq.examples(topic.id);
    for (const [i,item] of examples.entries()) {
      const tags=(item.tags||[]).filter(tag=>tag.length>=2);
      if (!item.detail || !tags.length) continue;
      const nameHint=tags.slice(-2).join(' · ');
      const e=step('case-'+i,name+' 사례 중 '+nameHint+' 설명을 한 단계 더 살펴볼까요?',item.detail,'detail',item.sources?.length?item.sources:sources);
      if (e) e.hint = [nameHint,item.text].join(' ');
    }
    for (const r of family.values()) {
      const put=(intent,target)=>{if(target && target!==r && !r.next[intent]) r.next[intent]=target.id;};
      put('why',family.get('reason')); put('apply',family.get('method')); put('limit',family.get('limits'));
      const nearestCompare=Array.from(family.values()).find(other=>other.anchor==='compare' && other!==r);
      put('compare',nearestCompare);
      // Example selection and replay are handled by the existing conversation memory.
      put('detail',r===family.get('intro') ? family.get('simple') : family.get('intro'));
    }
  }
  (window.QPlayDeepPacks ||= []).push(rows);
})();
