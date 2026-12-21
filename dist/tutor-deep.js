(() => {
  'use strict';

  function normalize(text) {
    return String(text || '').normalize('NFKC').toLowerCase()
      .replace(/큐빗|큐빝/gu,'큐비트').replace(/텀널링/gu,'터널링')
      .replace(/([0-9]),(?=[0-9]{3}(?:[^0-9]|$))/gu,'$1')
      .replace(/(^|[^0-9])\.|\.(?![0-9])/gu,'$1')
      .replace(/[^가-힣a-z0-9.%+\-±°/]+/gu,'')
      .replace(/^(?:(?:그렇다면|그러면|그럼|혹시|그러니까|이번에는|이번엔))+/u,'')
      .replace(/(?:주실래요|줄수있나요|주세요|줘요|줘)$/u,'줘')
      .replace(/(?:인가요|입니까|일까요|일까)$/u,'인가')
      .replace(/(?:되는지요|되나요|될까요|돼요)$/u,'돼')
      .replace(/(?:인가요|나요|까요|죠|요)$/u,'');
  }
  function trigrams(text) {
    const result=new Set();
    for(let i=0;i<text.length-2;i++) result.add(text.slice(i,i+3));
    return result;
  }
  // Leading zeroes matter for quantum bit strings. Decimal points, signs, and
  // token order also matter (e.g. 01 vs 10 and phase +90 vs -90).
  const numberPattern=/[+\-]?\d+(?:\.\d+)?/gu;
  const numbers = value=>[...value.matchAll(numberPattern)].map(m=>m[0]);
  const terms = value=>String(value||'').normalize('NFKC').replace(/(\d),(?=\d{3}(?:[^0-9]|$))/gu,'$1');
  function slots(text) {
    return [...terms(text).matchAll(/([+\-]?\d+(?:\.\d+)?)\s*(큐비트|퍼센트|%포인트|%|번|회|개|도|°|초|밀리초|나노미터|nm|μm|um|cm|mm|ev|kev|mev|볼트|v|일|주|년|곳|장|배|개체|샷|shots?)?/giu)].map(m=>({value:m[1],unit:(/^(?:meV|MeV)$/u.test(m[2])?m[2]:(m[2]||'').toLowerCase()).replace(/^(퍼센트)$/u,'%').replace(/^(번|샷|shots?)$/u,'회').replace(/^°$/u,'도')}));
  }

  // Magnetic fields, energies and lengths cannot be substituted just because
  // the numeric spelling is the same. Case matters for milli- versus mega-.
  function scientificUnits(raw) {
    const unit=/([+\-]?\d+(?:\.\d+)?)\s*(meV|MeV|keV|eV|THz|GHz|MHz|kHz|Hz|nm|μm|mm|cm|ms|μs|ns|nm²|eV²|퍼센트포인트|%포인트|퍼센트|%|나노미터|마이크로미터|전자볼트|테라헤르츠|기가헤르츠)(?![a-zA-Z])/gu;
    const aliases={나노미터:'nm',마이크로미터:'μm',전자볼트:'eV',테라헤르츠:'THz',기가헤르츠:'GHz',퍼센트:'%',퍼센트포인트:'%포인트'};
    return [...String(raw).normalize('NFKC').matchAll(unit)].map(m=>m[1]+(aliases[m[2]]||m[2])).join('|');
  }

  let index;
  function build() {
    if(index) return index;
    const all=(window.QPlayDeepPacks || []).flat(), ids=new Map(), exacts=new Map(), groups=new Map(), topics=new Map();
    const catalogue=[...window.QPlayPracticeTopics,...window.QPlayPhysicsTopics,...window.QPlayTechnologyTopics,
      ...window.QPlayExtraTopics,...window.QPlayQuantumTopics,...window.QPlayDnaTopics,...(window.QPlayAtlasTopics||[])];
    const names=new Map(catalogue.map(t=>[t.id,t]));
    const formsByNumber=new Map(), weights=new Map();
    function append(map,key,value){if(!map.has(key))map.set(key,[]);map.get(key).push(value);}
    for(const row of all) {
      ids.set(row.id,row);
      if(row.previousId) ids.set(row.previousId,row);
      append(topics,row.topic,row);
      for (const [key,raw] of new Map([row.q,...(row.variants||[])].map(text=>[normalize(text),text]))) {
        const form={row,key,units:scientificUnits(raw)};
        append(exacts,key,form);
        append(formsByNumber,numbers(key).join('|'),form);
      }
      if (row.kind==='worked') {
        const template=row.topic+'|'+normalize(row.q).replace(numberPattern,'#');
        append(groups,template,row);
      }
    }
    // Concept clues describe the subject independently of how many numerical
    // exercises a family happens to supply.
    const concepts=all.filter(r=>r.kind!=='worked');
    for (const row of concepts) for(const token of trigrams(normalize(row.q))) weights.set(token,(weights.get(token)||0)+1);
    for (const [token,n] of weights) weights.set(token,Math.log1p(concepts.length/n));
    index={all,ids,exacts,groups,topics,names,formsByNumber,weights};
    // Reading a short textbook card can lead to a focused question about the
    // same mechanism. A weak lexical match leaves its original route intact.
    for(const group of topics.values()) {
      const authored=group.filter(r=>r.kind==='concept');
      for(const card of group.filter(r=>r.kind==='card' && r.anchor!=='compare')) {
        const bits=trigrams(normalize(card.hint || card.a));
        let size=0, best=null, strength=0;
        for(const b of bits) size+=weights.get(b)||1;
        for(const other of authored) {
          const doc=evidence(other); let hit=0;
          for(const b of bits) if(doc.has(b)) hit+=weights.get(b)||1;
          if(hit>strength){strength=hit;best=other;}
        }
        if(best && strength/Math.max(size,1)>=.23) card.next.detail=best.id;
      }
    }
    return index;
  }
  function exact(q,hint) {
    const computed=window.QPlayEverydayCalc?.exact(q);
    if(computed) return computed;
    const units=scientificUnits(q);
    const hits=(build().exacts.get(normalize(q)) || [])
      .filter(form=>!units || !form.units || form.units===units).map(form=>form.row);
    if(hits.length===1) return hits[0];
    const relevant=hits.filter(r=>r.topic===hint);
    return relevant.length===1?relevant[0]:null;
  }
  // An exercise with a different given number is not a candidate. Build the
  // sparse character index only for a requested signature and reuse recent ones.
  const shards=new Map();
  function shard(signature) {
    if(shards.has(signature)) {
      const cached=shards.get(signature); shards.delete(signature); shards.set(signature,cached); return cached;
    }
    const forms=build().formsByNumber.get(signature);
    if(!forms)return null;
    const postings=new Map(),weights=new Map();
    for(const form of forms) {
      const doc={row:form.row,units:form.units,weight:0};
      for(const t of trigrams(form.key)){
        if(!postings.has(t))postings.set(t,[]);
        postings.get(t).push(doc);
      }
    }
    for(const [token,docs] of postings) {
      const weight=Math.log1p(forms.length/docs.length);
      weights.set(token,weight); for(const doc of docs)doc.weight+=weight;
    }
    if(shards.size>=16)shards.delete(shards.keys().next().value);
    const created={postings,weights};shards.set(signature,created);return created;
  }
  function ranked(q,hint) {
    const value=normalize(q), nums=numbers(value).join('|'); if(value.length<6) return [];
    const data=shard(nums);if(!data)return [];
    const units=nums ? scientificUnits(q) : '';
    const shared=new Map(), ranks=new Map(); let total=0;
    for(const token of trigrams(value)) {
      const weight=data.weights.get(token); total+=weight||4;
      if(weight) for(const doc of data.postings.get(token)) shared.set(doc,(shared.get(doc)||0)+weight);
    }
    for(const [doc,amount] of shared) {
      if(units && doc.units && units!==doc.units)continue;
      const row=doc.row, sim=2*amount/(doc.weight+total);
      if((row.kind==='card' || row.kind==='guide') && sim<.94)continue;
      const score=sim+(row.topic===hint? .018:0);
      if(score>(ranks.get(row)||0)) ranks.set(row,score);
    }
    return [...ranks.entries()].sort((a,b)=>b[1]-a[1]);
  }
  let last;
  function lookup(q,hint) {
    if(!last || last.q!==q || last.hint!==hint) last={q,hint,hits:ranked(q,hint)};
    return last.hits;
  }
  function match(q,hint) {
    const precise=exact(q,hint) || window.QPlayEverydayCalc?.match(q) || window.QPlayPairedQuestions?.match(q,hint) || window.QPlayQubitParameters?.match(q) || window.QPlayPhotonCalculator?.match(q);
    if(precise) return precise;
    const hits=lookup(q,hint);
    if (!hits.length || hits[0][1]<.80 || (hits[1] && hits[0][1]-hits[1][1]<.045)) return null;
    return hits[0][0];
  }
  function byId(id) { return id ? build().ids.get(id) || window.QPlayEverydayCalc?.byId(id) || window.QPlayQubitParameters?.byId(id) || window.QPlayPhotonCalculator?.byId(id) || null : null; }
  function suggestions(q,hint) {
    const distinct=new Set(), out=[];
    for(const [r,score] of lookup(q,hint)) {
      if(score<.43 || out.length===2) break;
      if(!distinct.has(r.topic)){distinct.add(r.topic);out.push(r.q);}
    }
    return out;
  }
  function related(row) {
    if(!row) return [];
    const result=[];
    for(const [intent,id] of Object.entries(row.next||{})) {
      const target=byId(id);
      if(target && id!==row.id) result.push({intent,row:target});
    }
    return result;
  }
  const facet={why:'reason',apply:'method',detail:'simple',limit:'limits',check:'method',change:'method'};
  const overlapCache=new Map();
  function evidence(row) {
    if(!overlapCache.has(row.id)) overlapCache.set(row.id,trigrams(normalize([row.q,row.hint||'',row.a].join(' '))));
    return overlapCache.get(row.id);
  }
  function start(topic,intent,hint='') {
    const data=build(), candidates=(data.topics.get(topic)||[]).filter(r=>r.kind!=='worked');
    if (!candidates.length) return null;
    const text=normalize(hint), bits=trigrams(text);
    let weight=0;
    for(const g of bits) weight+=data.weights.get(g)||1;
    const scores=candidates.map(row=>{
      const common=evidence(row); let hits=0;
      for(const gram of bits) if(common.has(gram)) hits+=data.weights.get(gram)||1;
      return {row,score:hits/Math.max(1,weight)};
    }).sort((a,b)=>b.score-a.score);
    const best=scores[0], entry=data.ids.get(data.names.get(topic)?.entry), fallback=data.ids.get('learn-'+topic+'-'+(facet[intent]||'intro')) || (entry && (related(entry).find(edge=>edge.intent===intent)?.row || entry));
    if(text.length>=10 && best.score>=.32 && (!scores[1]||best.score-scores[1].score>.065)) {
      if(best.row.hint && ['why','detail','apply'].includes(intent) && text!==normalize(best.row.a)) return best.row;
      const next=related(best.row).find(edge=>edge.intent===intent);
      if(next) return next.row;
      if(best.row.kind!=='card' && text!==normalize(best.row.a)) return best.row;
    }
    if(intent==='continue') return scores.find(item=>item.row.kind==='concept')?.row || fallback || null;
    if(intent==='compare') return candidates.find(r=>r.anchor==='compare') || (entry && related(entry).find(edge=>edge.intent==='compare')?.row) || null;
    return fallback && text!==normalize(fallback.a)? fallback:null;
  }
  function withConditions(row,question) {
    const calculated=window.QPlayEverydayCalc?.withConditions(row,question) || window.QPlayQubitParameters?.withConditions(row,question) || window.QPlayPhotonCalculator?.withConditions(row,question);
    if(calculated) return calculated;
    if(!row || row.kind!=='worked') return null;
    const incoming=slots(question), prior=slots(row.q);
    if(!incoming.length || !prior.length || incoming.length>prior.length) return null;
    const data=build(), family=data.groups.get(row.topic+'|'+normalize(row.q).replace(numberPattern,'#'))||[];
    const requests=incoming.map(v=>{
      const available=prior.map((p,i)=>({p,i})).filter(({p})=>p.unit===v.unit);
      return {v,available};
    });
    if(requests.some(({available})=>available.length!==1)) return null;
    const desired=prior.map(p=>p.value);
    const keys=new Set();
    for(const {v,available} of requests) {
      const i=available[0].i;if(keys.has(i))return null;keys.add(i);desired[i]=v.value;
    }
    const matches=family.filter(other=>other!==row && slots(other.q).map(p=>p.value).join('|')===desired.join('|'));
    return matches.length===1?matches[0]:null;
  }
  function sources(row) {
    if(row.sources?.length) return row.sources;
    const t=build().names.get(row.topic);
    return t?.sources?.length ? t.sources : t?.link ? [t.link] : [];
  }
  window.QPlayDeep={byId,rows:()=>build().all,related,start,match,exact,withConditions,sources,suggestions};
})();
