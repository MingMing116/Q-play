(() => {
  'use strict';

  function folded(text) {
    return String(text || '').normalize('NFKC').toLowerCase().replace(/큐빗/gu,'큐비트').replace(/\s+/gu,'');
  }
  let catalogue;
  function readCatalogue() {
    if(catalogue) return catalogue;
    const families=[window.QPlayQuantumTopics,window.QPlayPhysicsTopics,window.QPlayPracticeTopics,window.QPlayDnaTopics,
      window.QPlayExtraTopics,window.QPlayTechnologyTopics,window.QPlayAtlasTopics].filter(Boolean);
    const topics=new Map(families.flat().map(t=>[t.id,t]));
    const banks=Object.assign({},window.QPlayFaqIntro,window.QPlayFaqApplied,window.QPlayFaqPhysics,window.QPlayFaqTech,window.QPlayFaqPractice);
    const rows=[];
    const indexRow=(t,r)=>({id:r.id || null,previousId:r.previousId,kind:r.kind || (r.id ? 'concept' : 'faq'),en:r.en,topic:t.id,q:r.q,key:folded(r.q),aliases:(r.variants||[]).map(folded),concept:r.kind!=='worked'});
    for(const topic of topics.values()) {
      for(const row of banks[topic.id]?.qas || []) rows.push(indexRow(topic,row));
    }
    for(const pack of window.QPlayDeepPacks||[]) for(const row of pack) {
      const t=topics.get(row.topic); if(t) rows.push(indexRow(t,row));
    }
    for(const row of window.QPlayEverydayCalc?.catalogue() || []) {
      const t=topics.get(row.topic); if(t) rows.push(indexRow(t,row));
    }
    const guideTopics = [
      ...(window.QPlayMissionTutor?.finderTopics() || []),
      ...(window.QPlaySiteGuide?.finderTopics() || [])
    ];
    for(const topic of guideTopics) {
      topics.set(topic.id,topic);
      for(const row of topic.rows) rows.push(indexRow(topic,row));
    }
    const labels=new Map([...topics.values()].map(t=>[t.id,new Set([t.name,...t.aliases].map(folded))]));
    const familiesByName=new Map();
    for(const term of window.QPlayTermVariants?.records || []) {
      const names=labels.get(term.id);
      const forms=[...new Set([term.canonical,...term.aliases].map(folded))].filter(Boolean);
      familiesByName.set(term.canonical,forms);
      if(names) for(const form of forms) names.add(form);
    }
    for(const [id,names] of labels) labels.set(id,[...names].filter(Boolean));
    const names=[...topics.values()].sort((a,b)=>a.name.localeCompare(b.name,'ko'));
    catalogue={topics,names,labels,familiesByName,rows,conceptual:rows.filter(row=>row.concept).length};
    return catalogue;
  }

  let contentQuestions;
  // Navigation keywords can also occur inside authored questions about physics.
  // Keep those entries with their original answers and conversation history.
  function isContentQuestion(value) {
    if(!value) return false;
    if(!contentQuestions) {
      contentQuestions=new Set();
      for(const row of readCatalogue().rows) {
        if(row.kind==='site-guide') continue;
        contentQuestions.add(row.key);
        for(const alias of row.aliases) contentQuestions.add(alias);
      }
    }
    return contentQuestions.has(folded(value));
  }
  const pageSize=6;
  let allRows;
  function searchWords(value) {
    const tokens=(value.match(/[\p{L}\p{N}]+/gu)||[]).map(folded);
    return tokens.map(word=>{
      const bare=word.replace(/(?:에서는|으로는|에서|으로|에는|이랑|이란|와의|과의|의|을|를|은|는|가|이)$/u,'');
      return bare.length>=2 ? bare : word;
    });
  }
  // A learner may enter a topic in English and add a Korean qualifier. Keep
  // words outside the matched topic, so e.g. a search for noise still narrows
  // the list even when the name of the device has been rewritten.
  function topicQuery(value,topics) {
    const mentions=(window.QPlayTermMatcher?.resolve(value).mentions || []).filter(m=>topics.has(m.id));
    const ids=[...new Set(mentions.map(m=>m.id))];
    const terms=[...new Set(mentions.map(m=>m.canonical))];
    let start=0, rest='';
    for(const m of mentions) {
      rest+=' '+value.slice(start,m.start);
      start=m.end;
    }
    rest+=' '+value.slice(start);
    const grammar=/^(?:은|는|을|를|이|가|에|의|와|과|랑|하고|에서|으로|로|이란|란|이라|라|이랑|랑은|에서는|에는|대해|대해서|게|what|is|the|a|an|are|of|and|vs)$/u;
    const definition=/^(?:무슨|어떻게|쉽게|알려줘|알려주세요|설명|설명해|설명해줘|설명해주세요|주세요|(?:뜻|의미|말|정의|무엇|뭐|뭔)(?:인가요|가요|입니까|이에요|이야|예요|에요|이지|인지|지|야|이죠|이니)?)$/u;
    const comparison=/^(?:차이|차이점|비교|달라요|달라|다른가요|다르죠|다른|구별|같은|말인가요|대|versus|difference|between)$/u;
    const words=searchWords(rest).filter(word=>!grammar.test(word) && !definition.test(word) && !(terms.length>1 && comparison.test(word)));
    return {ids,words,terms};
  }
  function wordScore(word,row,topicWords) {
    if(row.key.includes(word)) return 4;
    if(row.aliases.some(alias=>alias.includes(word))) return 3;
    return topicWords.has(word)?1:0;
  }
  function keywordScore(words,row,topicWords) {
    let total=0;
    for(const word of words) {
      const score=wordScore(word,row,topicWords);
      if(!score) return -1;
      total+=score;
    }
    return total;
  }
  const titleTerms=new WeakMap();
  function titleScore(row,query,labels,familiesByName) {
    const others=query.ids.filter(id=>id!==row.topic);
    if(!others.every(id=>labels.get(id).some(name=>row.key.includes(name)))) return -1;
    const mentioned=query.terms.some(term=>familiesByName.get(term)?.some(form=>row.key.includes(form)));
    if(!mentioned) return others.length?-1:0;
    // Shared topic IDs can group distinct concepts such as global and relative
    // phase. Check full terms, with the same word boundaries as the tutor.
    if(!titleTerms.has(row)) titleTerms.set(row,window.QPlayTermMatcher.resolve(row.q).mentions);
    const mentions=titleTerms.get(row);
    if(!others.every(id=>mentions.some(m=>m.id===id))) return -1;
    return query.terms.filter(term=>mentions.some(m=>m.canonical===term)).length*2;
  }
  function search(value,subject,kind='') {
    if(!value.trim() && !subject && !kind && allRows) return allRows;
    const {labels,rows,topics,familiesByName}=readCatalogue();
    const words=searchWords(value);
    if(value.trim() && !words.length) return [];
    const phrase=folded(value);
    const query=topicQuery(value,topics);
    const tokens=[...new Set([...words,...query.words])];
    const topicWords=new Map();
    for(const [id,names] of labels) {
      topicWords.set(id,new Set(tokens.filter(word=>names.some(name=>name.includes(word)))));
    }
    const matches=[];
    for(const row of rows) {
      if((subject && row.topic!==subject) || (kind==='concept' && !row.concept) || (kind==='worked' && row.concept)) continue;
      const matched=topicWords.get(row.topic);
      let score=keywordScore(words,row,matched);
      if(query.ids.includes(row.topic)) {
        const detail=keywordScore(query.words,row,matched);
        if(detail>=0) {
          // For multi-topic searches, prefer questions that actually mention
          // the other subject as well, including a translated or inflected form.
          const title=titleScore(row,query,labels,familiesByName);
          if(title>=0) score=Math.max(score,30+detail+title);
        }
      }
      if(phrase && row.key===phrase) score+=100;
      else if(phrase && row.aliases.includes(phrase)) score+=80;
      if(score>=0) matches.push({row,score:score+(row.concept ? 0.25 : 0)});
    }
    matches.sort((a,b)=>b.score-a.score);
    if(!words.length && !subject) {
      const seen=new Set(), first=[],rest=[];
      for(const m of matches) {if(seen.has(m.row.topic))rest.push(m);else {seen.add(m.row.topic);first.push(m);}}
      const ordered=[...first,...rest].map(x=>x.row);
      if(!kind) allRows=ordered;
      return ordered;
    }
    const ordered=matches.map(x=>x.row);
    if (window.QPlayEnglish?.isEnglish(value)) {
      const additional = kind==='worked' || (kind!=='concept' && /\d/u.test(value))
        ? window.QPlayEnglish.workedSearch(value,subject) : [];
      const english=[...window.QPlayEnglish.search(value),...additional].filter(row=>(!subject || row.topic===subject) &&
        (!kind || row.concept===(kind==='concept')));
      // Keep the term finder's exact topic ordering for a short alias search.
      const fullQuestion=/[?？]|^(?:what|why|how|can|could|does|do|when|if|where|which|is|are|in the)\b/iu.test(value);
      return [...new Set(fullQuestion || !query.ids.length ? [...english,...ordered] : [...ordered,...english])];
    }
    return ordered;
  }
  function mount({panel,conditions,log,prompts,form,reset,close,config,ask}) {
    const make=(tag,cls,text='')=>{const e=document.createElement(tag);e.className=cls;e.textContent=text;return e;};
    const button=(cls,text)=>{const b=make('button',cls,text);b.type='button';return b;};
    const toggle=button('q-find-toggle','질문 찾기');
    toggle.setAttribute('aria-expanded','false');
    const view=make('section','q-find-view');view.hidden=true;
    view.id='q-find-'+config.id;toggle.setAttribute('aria-controls',view.id);view.setAttribute('aria-label','질문 찾아보기');
    const query=make('input','q-find-query');query.type='search';query.placeholder='검색어를 입력하세요';query.setAttribute('aria-label','문답 검색어');query.maxLength=800;
    const select=make('select','q-find-topic');select.setAttribute('aria-label','문답 주제');
    const kinds=make('select','q-find-kind');kinds.setAttribute('aria-label','문답 유형');
    const filters=make('div','q-find-filters');filters.append(select,kinds);
    const language=make('select','q-find-lang');
    language.setAttribute('aria-label','질문 표시 언어');
    for(const [value,label] of [['auto','질문 언어 · 자동'],['ko','한국어 질문'],['en','English questions']]) {
      const option=make('option','',label);option.value=value;language.append(option);
    }
    language.value='auto';
    for(const [key,label] of [['','모든 유형'],['concept','개념과 사례'],['worked','계산과 실습']]) {
      const option=make('option','',label);option.value=key;kinds.append(option);
    }
    const status=make('p','q-find-status');status.setAttribute('role','status');
    const list=make('div','q-find-list');
    const nav=make('div','q-find-nav');
    const back=button('q-find-page','이전'), next=button('q-find-page','다음'),page=make('span','q-find-page-label');
    nav.append(back,page,next);view.append(query,filters,language,status,list,nav);panel.append(view);conditions.append(toggle);
    let results=[],pageNo=0,installed=false;
    function displayQuestion(row) {
      const english = language.value==='en' || (language.value==='auto' && window.QPlayEnglish?.isEnglish(query.value));
      return english ? window.QPlayEnglish.forms(row)[0] || row.q : row.q;
    }
    function visibleTitle(row,text) {
      return row.kind==='site-guide' ? text.replace(/^Q-play (?:이용 안내|Visitor guide)\s*[·—]\s*/iu,'') : text;
    }
    function render() {
      const pages=Math.max(1,Math.ceil(results.length/pageSize));
      pageNo=Math.min(pageNo,pages-1);
      const count=results.length.toLocaleString('ko-KR');
      if (results.length) {
        status.textContent='질문 '+count+'개';
        if(!query.value && !select.value && !kinds.value) {
          const conceptual=readCatalogue().conceptual;
          status.textContent+=' · 개념·사례 '+conceptual.toLocaleString('ko-KR')+'개 · 계산·실습 '+(results.length-conceptual).toLocaleString('ko-KR')+'개';
        }
      } else {
        status.textContent='검색 결과가 없습니다. 다른 용어나 더 짧은 검색어를 입력해 보세요.';
      }
      list.replaceChildren();
      for (const row of results.slice(pageNo*pageSize,(pageNo+1)*pageSize)) {
        const action=button('q-find-result',''),name=make('small','q-find-name',readCatalogue().topics.get(row.topic).name);
        const text=displayQuestion(row);
        const title=visibleTitle(row,text);
        const line=make('span','q-find-question',title);
        if (text!==row.q) line.setAttribute('lang','en');
        action.append(name,line);
        action.addEventListener('click',()=>{hide(false);ask(text,true,title);});
        list.append(action);
      }
      list.scrollTop=0;
      page.textContent=(pageNo+1)+' / '+pages;back.disabled=pageNo===0;next.disabled=pageNo+1>=pages;nav.hidden=pages<=1;
    }
    function filter(){results=search(query.value||'',select.value||'',kinds.value||'');pageNo=0;render();}
    function hide(focus) {
      if(view.hidden)return;
      view.hidden=true;log.hidden=false;prompts.hidden=false;form.hidden=false;
      toggle.textContent='질문 찾기';toggle.setAttribute('aria-expanded','false');
      if(focus) toggle.focus();
    }
    function show() {
      if(!installed) {
        const add=(name,value)=>{const op=make('option','',name);op.value=value;select.append(op);};
        add('모든 주제','');for(const t of readCatalogue().names)add(t.name,t.id);
        installed=true;
      }
      view.hidden=false;log.hidden=true;prompts.hidden=true;form.hidden=true;
      toggle.textContent='대화로 돌아가기';toggle.setAttribute('aria-expanded','true');
      filter();query.focus();
    }
    query.addEventListener('input',filter);select.addEventListener('change',filter);kinds.addEventListener('change',filter);language.addEventListener('change',filter);
    back.addEventListener('click',()=>{if(pageNo){pageNo--;render();}});
    next.addEventListener('click',()=>{if((pageNo+1)*pageSize<results.length){pageNo++;render();}});
    toggle.addEventListener('click',()=>view.hidden?show():hide(true));
    close.addEventListener('click',()=>hide(false));reset.addEventListener('click',()=>hide(false));
    view.addEventListener('keydown',e=>{
      if(e.key==='Escape'){e.preventDefault();e.stopPropagation();hide(true);}
      if(e.key==='Enter'&&e.target===query && results.length===1){
        e.preventDefault();hide(false);
        const row=results[0],text=displayQuestion(row);
        ask(text,true,visibleTitle(row,text));
      }
    });
  }
  window.QPlayQuestions={mount,search,isContentQuestion,rows:()=>readCatalogue().rows};
})();
