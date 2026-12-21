(() => {
  'use strict';
  const activities = window.QPlayCatalog;
  const guides = {...window.QPlayResearchGuides, ...window.QPlayEverydayGuides};
  const byId = new Map(activities.map(x => [x.id, x]));
  const $ = selector => document.querySelector(selector);
  $('#intro').innerHTML = window.QPlayFilm.render('intro');
  const storeKey = 'q-play-interpretation-v2';
  const relatedConcept = {
    qubit: ['interference', '간섭'], dna: ['optimization', '조합 최적화'],
    seed: ['search', '진폭 증폭'], weather: ['optimization', '조합 최적화'],
    bloom: ['kernel', '양자 커널'], frost: ['search', '진폭 증폭'],
    path: ['search', '진폭 증폭'], maize: ['optimization', '조합 최적화'],
    polar: ['basis', '측정 기준 고르기'], camera: ['shots', '측정 횟수와 드문 결과']
  };
  const everyday = new Set(activities.filter(x => x.group === '생활 속 양자').map(x => x.id));
  const trialIds = new Set(['bloom', 'frost', 'path', 'maize', ...everyday]);
  const previousKey = id => 'q-play-comparison-v2-' + id;
  const revisedRecords = new Set(['maize', 'path', 'frost', 'bloom']);
  const trialKey = id => revisedRecords.has(id) ? 'q-play-comparison-v3-' + id : previousKey(id);
  const previousTrials = new Map();
  const completedKey = id => 'q-play-field-trial-v1-' + id + '-completed';
  const latestTrials = new Map();
  const completed = new Set();
  const attempted = new Set();
  const understood = new Set();
  const sessions = new Map();
  window.QPlayTutor.mountGlobal($('#chatbot-root'));
  try {
    const data = JSON.parse(localStorage.getItem(storeKey) || '[]');
    if (Array.isArray(data)) data.filter(id => byId.has(id) && !trialIds.has(id)).forEach(id => completed.add(id));
  } catch {}

  for (const id of trialIds) {
    try {
      if (localStorage.getItem(completedKey(id)) === '1') completed.add(id);
      const last = JSON.parse(localStorage.getItem(trialKey(id)) || 'null');
      if (last && typeof last.text === 'string' && typeof last.label === 'string') {
        latestTrials.set(id, last);
        attempted.add(id);
      } else if (revisedRecords.has(id)) {
        const previous = JSON.parse(localStorage.getItem(previousKey(id)) || 'null');
        if (typeof previous?.text === 'string') previousTrials.set(id, previous.text);
      }
    } catch {}
  }

  const groups = ['전체','생활 속 양자','양자 원리','예측과 복원','탐색과 최적화'];
  $('#filters').innerHTML = groups.map(g => '<button type="button" data-filter="'+g+'" aria-pressed="'+(g==='전체')+'">'+g+'</button>').join('');
  const cards = $('#cards');
  cards.innerHTML = activities.map(x => `
    <a class="card card-${x.id}" href="#${x.id}" data-group="${x.group}">
      <div class="card-pic"><img src="${x.image}" alt="${x.alt}" loading="lazy"><span class="card-done" data-done="${x.id}" hidden>비교 완료</span></div>
      <div class="card-copy"><div class="card-meta"><span>${x.category}</span><span class="clock"><i aria-hidden="true"></i>${x.time}</span></div>
      <h3>${x.title}</h3><p>${guides[x.id].question}</p></div>
    </a>`).join('');
  const filterSlugs = {'전체':'', '생활 속 양자':'everyday', '양자 원리':'principles', '예측과 복원':'prediction', '탐색과 최적화':'search'};
  function applyFilter(group) {
    for (const button of document.querySelectorAll('[data-filter]')) {
      button.setAttribute('aria-pressed', String(button.dataset.filter === group));
    }
    for (const card of cards.querySelectorAll('.card')) {
      card.hidden = group !== '전체' && card.dataset.group !== group;
    }
  }
  $('#filters').addEventListener('click', event => {
    const button = event.target.closest('button[data-filter]');
    if (!button) return;
    const group = button.dataset.filter;
    const slug = filterSlugs[group];
    const target = '#experiments' + (slug ? '/' + slug : '');
    if (location.hash !== target) {
      try { history.pushState(null, '', target); }
      catch { location.hash = target; }
    }
    applyFilter(group);
  });

  function updateProgress() {
    $('#progress-count').textContent = completed.size + ' / ' + activities.length;
    $('.progress-widget').style.setProperty('--progress', (100 * completed.size / activities.length) + '%');
    for (const tag of document.querySelectorAll('[data-done]')) tag.hidden = !completed.has(tag.dataset.done);
  }
  function record(id) {
    if (!completed.has(id) && attempted.has(id) && understood.has(id)) {
      completed.add(id);
      try {
        if (trialIds.has(id)) localStorage.setItem(completedKey(id), '1');
        else {
          const prior = JSON.parse(localStorage.getItem(storeKey) || '[]');
          const ids = new Set(Array.isArray(prior) ? prior : []);
          ids.add(id);
          localStorage.setItem(storeKey, JSON.stringify([...ids]));
        }
      } catch {}
      updateProgress();
    }
  }
  const stages = ['질문 보기', '직접 실험', '결과 읽기'];

  function linkTo(id, stage, label, className) {
    return `<a class="${className}" href="#${id}/${stage}">${label}</a>`;
  }

  function createJourney(activity) {
    const {id, base, quantum} = activity;
    const story = window.QPlayJourney[id];
    const guide = guides[id];
    const fieldTrial = trialIds.has(id);
    const daily = everyday.has(id);
    const wrap = document.createElement('section');
    wrap.className = 'journey';
    wrap.setAttribute('aria-label', activity.title + ' 진행 단계');
    const nextActivity = activities[activities.indexOf(activity) + 1];
    const nextLabLink = nextActivity
      ? linkTo(nextActivity.id, 1, '다음 체험 · ' + nextActivity.title, 'next-button')
      : '<a class="next-button" href="#experiments">체험 목록으로</a>';
    const tabs = stages.map((label, i) => linkTo(id, i + 1,
      `<span class="step-index">${i + 1}</span><span class="step-label">${label}</span>`, 'step-tab')).join('');
    const answers = story.choices.map((choice,i) => `<button type="button" data-choice="${i}" aria-pressed="false">${choice}</button>`).join('');
    wrap.innerHTML = `
      <nav class="step-nav" aria-label="실험의 세 단계">${tabs}</nav>
      <section class="step-pane" data-stage="1" aria-labelledby="${id}-scenario">
        <div class="scenario-panel"><div class="scenario-copy">
          <h2 class="guide-purpose" id="${id}-scenario" tabindex="-1">${guide.question}</h2>
          <dl class="scenario-facts"><div><dt>기준 방법</dt><dd>${base}</dd></div><div><dt>비교 방법</dt><dd>${quantum}</dd></div><div><dt>비교할 값</dt><dd>${activity.read}</dd></div></dl>
          <details class="guide-background"><summary>실험 배경 읽기</summary><p>${story.scene}</p></details>
        </div>
          ${window.QPlayFilm.render(id)}
          <div class="scenario-start">${linkTo(id,2,'2단계 · 실험 시작','next-button')}</div>
        </div>
      </section>
      <section class="step-pane" data-stage="2" aria-labelledby="${id}-experiment" hidden>
        <header class="experiment-intro"><h2 id="${id}-experiment" tabindex="-1">이렇게 비교해 보세요</h2><p class="guide-action">${guide.action}</p><details class="guide-background"><summary>어디를 보면 될까요?</summary><p>${guide.reading}</p></details></header>
        <div class="experiment-host"></div>
        <div class="flow-actions">${linkTo(id,1,'1단계 · 질문 다시 보기','prev-button')}${linkTo(id,3,'3단계 · 결과 읽기','next-button')}</div>
      </section>
      <section class="step-pane" data-stage="3" aria-labelledby="${id}-result" hidden>
        ${fieldTrial ? `<article class="takeaway trial-empty" hidden><h2 tabindex="-1">아직 제출한 실험이 없습니다</h2><p>${guide.action}</p><div class="flow-actions">${linkTo(id,2,'2단계에서 직접 비교하기','next-button')}</div></article>` : ''}
        <article class="takeaway result-card">
          <h2 id="${id}-result" tabindex="-1">${fieldTrial ? '최근 제출한 실험 결과' : '이번 조건의 결과'}</h2>
          <div class="result-observation"><strong>비교할 결과</strong><p></p></div>
        </article>
        <section class="guide-interpret" aria-label="체험 해설">
          <div class="guide-reading"><h3>결과 읽는 법</h3><p>${guide.reading}</p></div>
          <div class="guide-takeaway"><h3>${daily ? '이 장치에서 달라지는 점' : '양자 방식의 역할과 한계'}</h3><p>${guide.takeaway}</p></div>
        </section>
        <section class="checkpoint"><span class="kicker">이해 확인</span><h3>${story.quiz}</h3>
          <div class="answer-options">${answers}</div><p class="answer-feedback" role="status"></p>
        </section>
        <details class="ref-notes"><summary>참고사항 · 더 해볼 실험과 연구 자료</summary>
          <p>${story.takeaway}</p><p>${story.tryNext}</p><a class="source-link" href="#notes/${id}">${daily ? '이 현상의 원리와 모형의 범위 읽기' : '이 주제의 실제 연구 결과 읽기'}</a></details>
        <div class="flow-actions">${linkTo(id,2,'2단계 · 다시 실험','prev-button')}${nextLabLink}</div>
      </section>`;
    const observation = wrap.querySelector('.result-observation');
    const answerFeedback = wrap.querySelector('.answer-feedback');
    const host = wrap.querySelector('.experiment-host');
    observation.querySelector('strong').textContent = '직접 실험 전';
    observation.querySelector('p').textContent = '2단계에서 조건을 고르거나 측정하면 그 결과를 여기서 읽을 수 있습니다.';
    function showTrialRecord() {
      const last = latestTrials.get(id);
      wrap.querySelector('.trial-empty').hidden = Boolean(last);
      for (const sel of ['.result-card', '.checkpoint', '.step-pane[data-stage="3"] > .ref-notes', '.step-pane[data-stage="3"] > .flow-actions']) {
        wrap.querySelector(sel).hidden = !last;
      }
      const pane = wrap.querySelector('.step-pane[data-stage="3"]');
      if (!last) {
        wrap.querySelector('.trial-empty h2').id = id + '-empty';
        pane.setAttribute('aria-labelledby', id + '-empty');
        return;
      }
      pane.setAttribute('aria-labelledby', id + '-result');
      observation.querySelector('strong').textContent = last.label;
      observation.querySelector('p').textContent = last.text;
    }
    if (fieldTrial) {
      if (previousTrials.has(id)) {
        const empty = wrap.querySelector('.trial-empty');
        empty.querySelector('h2').textContent = '새 비교 기준으로 다시 실험해 보세요';
        const prior = document.createElement('details');
        prior.className = 'ref-notes';
        const summary = document.createElement('summary');
        summary.textContent = '이전 버전에서 저장한 기록';
        const text = document.createElement('p');
        text.textContent = previousTrials.get(id);
        prior.append(summary, text);
        empty.querySelector('.flow-actions').before(prior);
      }
      showTrialRecord();
    }
    let currentComparison = null;
    let usedControls = false;
    let resultLabel = '이번 조건의 결과';
    function noteInteraction() {
      if (fieldTrial) return;
      usedControls = true;
      observation.querySelector('strong').textContent = resultLabel;
    }
    host.addEventListener('click', event => {
      if (!event.target.closest('[data-tutor-locus]') &&
          event.target.closest('button:not(:disabled), [role="button"]')) noteInteraction();
    }, true);
    host.addEventListener('change', noteInteraction, true);
    host.addEventListener('tutorlabaction', noteInteraction);
    host.addEventListener('labresult', event => {
      const {label, text, status} = event.detail || {};
      if (!text) return;
      currentComparison = {label:label || '현재 비교', text};
      if (id === 'polar' && event.detail.channel) currentComparison.channel = event.detail.channel;
      if (fieldTrial) {
        if (status !== 'scored') return;
        const last = {...currentComparison, label:label || '제출한 조건'};
        latestTrials.set(id, last);
        attempted.add(id);
        try { localStorage.setItem(trialKey(id), JSON.stringify(last)); } catch {}
        showTrialRecord();
        return;
      }
      resultLabel = label || '이번 조건의 결과';
      observation.querySelector('strong').textContent = usedControls ? resultLabel : '기본 조건에서의 결과';
      observation.querySelector('p').textContent = text;
    });
    host.addEventListener('labcomplete', () => {
      attempted.add(id);
      record(id);
      if (completed.has(id) && understood.has(id)) answerFeedback.textContent = '실험 결과를 비교하고 해석을 마쳤습니다.';
    });
    wrap.querySelector('.answer-options').addEventListener('click', event => {
      const choice = event.target.closest('button[data-choice]');
      if (!choice) return;
      const ok = Number(choice.dataset.choice) === story.correct;
      wrap.querySelectorAll('[data-choice]').forEach(item => item.setAttribute('aria-pressed', String(item === choice)));
      if (ok) understood.add(id);
      else understood.delete(id);
      record(id);
      answerFeedback.dataset.state = ok ? 'correct' : 'retry';
      const next = !ok ? '' : completed.has(id) ? ' 이 체험을 완료했습니다.' : ' 2단계로 돌아가 직접 비교해 보세요. ' + story.action;
      answerFeedback.textContent = (ok ? '맞습니다. ' : '다시 생각해 보세요. ') + story.explain + next;
    });
    $('#labs').append(wrap);
    return {wrap, host, mounted:false, comparison:() => currentComparison};
  }

  function showLab(id, stage) {
    const activity = byId.get(id);
    $('#lab-kicker').textContent = activity.category + '  ·  ' + activity.time;
    $('#lab-title').textContent = activity.title;
    $('#lab-desc').textContent = guides[id].principle;
    $('#lab-note').href = '#notes/' + id;
    $('#lab-note').textContent = everyday.has(id) ? '이 현상의 과학적 근거' : '이 실험의 연구 근거';
    const companion = {led: 'solar', solar: 'led'}[id];
    const conceptLink = $('#lab-concept');
    if (companion) {
      conceptLink.href = '#' + companion;
      conceptLink.textContent = '연관 체험 · ' + byId.get(companion).title;
    } else {
      const [conceptSlug, conceptName] = relatedConcept[id];
      conceptLink.href = '#learn/' + conceptSlug;
      conceptLink.textContent = '관련 개념 · ' + conceptName;
    }
    if (!sessions.has(id)) sessions.set(id, createJourney(activity));
    for (const [otherId, session] of sessions) session.wrap.hidden = otherId !== id;
    const session = sessions.get(id);
    for (const pane of session.wrap.querySelectorAll('.step-pane[data-stage]')) pane.hidden = Number(pane.dataset.stage) !== stage;
    session.wrap.querySelectorAll('.step-tab').forEach((link,index) => {
      if (index + 1 === stage) link.setAttribute('aria-current','step');
      else link.removeAttribute('aria-current');
    });
    if (!session.mounted) {
      window.Labs[id](session.host);
      session.mounted = true;
    }
    const pane = session.wrap.querySelector('.step-pane[data-stage="' + stage + '"]');
    return document.getElementById(pane.getAttribute('aria-labelledby'));
  }

  const back = '<a class="back" href="#experiments"><span class="back-chevron" aria-hidden="true"></span> 실험 목록</a>';
  function showInfo(guide) {
    const title = guide ? '이용 안내' : '연구 노트';
    const desc = guide ? '3D 빵집에서 두 오븐이 동시에 끝나는 배치를 찾아보세요. 이어지는 양자 회로에서는 배치를 언제 읽을지 정하고, 내가 찾은 15분 배치가 얼마나 자주 나오는지 비교합니다. 심화 체험인 양자 감식반에서는 두 상자의 정체를 추리합니다. 열두 가지 실험은 아래 세 단계로 진행합니다.' : '실험에 쓰인 물리 원리와 연구 결과를 확인하세요. 화면의 예시값은 체험 모형에서 계산합니다. 원 연구의 성능 수치를 재현하려면 해당 연구의 원자료와 분석 조건이 필요합니다.';
    const guideEntries = [
      ['질문 보기', '아래에서 궁금한 실험을 고르세요. 첫 화면의 영상에서 비교할 방법들이 어떤 정보를 쓰고 어떤 차이를 재는지 확인하세요. 생활 기기는 빛과 반도체의 작동 원리를, 계산 체험은 후보를 찾거나 값을 추정하는 알고리즘을 브라우저 모형으로 비교합니다.'],
      ['직접 실험', '각 방법이 받는 정보와 첫 화면의 판정 기준을 확인하세요. 무작위 선택이나 이미 확인한 후보를 기억하는 방법이 있으면 함께 비교해 보세요. 한 가지 조건만 바꾼 뒤 차이가 커지는지, 사라지는지 비교해 보세요. 오른쪽 아래 ‘양자 챗봇’을 열어 내가 고른 조건과 결과를 물어보세요. ‘전체 화면’을 누르면 컴퓨터에서는 실험과 대화를 나란히 보고, 휴대폰에서는 대화창을 크게 볼 수 있어요. 홈과 개념 학습에서도 ‘질문 찾기’로 주제를 고를 수 있습니다.'],
      ['결과 읽기', '결과를 읽고 해석을 골라 보세요. 생활 속 양자 실험 네 가지와 벚꽃·영하·팬게놈·옥수수는 직접 측정하거나 설계를 제출하면 최근 결과가 이 브라우저에 저장됩니다. 결과를 해석하면 새 실험의 완료 표시가 생깁니다.']
    ];
    const download = window.QPlayMedia ? '' : `<section class="guide-block" id="offline-download">
      <h2>오프라인으로 이용하기</h2>
      <p>영상과 실험을 담은 HTML 한 파일을 받아 인터넷 연결 없이 이용하세요.</p>
      <button type="button" class="prev-button">최신 오프라인 HTML 받기</button>
      <div role="status"></div>
    </section>`;
    const body = guide ? `<div class="guide-copy">${guideEntries.map(([label, description], i) => `<article class="guide-block"><h2>${i+1}. ${label}</h2><p>${description}</p></article>`).join('')}
      <form class="guide-launch">
        <label for="guide-lab">시작할 실험</label>
        <div class="guide-controls"><span class="guide-select"><select id="guide-lab" name="lab">${activities.map(item => `<option value="${item.id}">${item.title}</option>`).join('')}</select></span>
        <button type="submit" class="next-button">선택한 실험 열기</button></div>
        <a class="text-link" href="#learn">양자 기초 개념부터 읽기</a>
        <a class="text-link" href="#bakery">입문 · 3D 빵집</a>
        <a class="text-link" href="#forensics">심화 · 양자 감식반</a>
      </form>${download}</div>` :
      `<div class="note-list">${activities.map(x => `<article class="note" id="note-${x.id}" tabindex="-1"><div><small>${x.scope}</small><h2>${x.title}</h2><a href="#${x.id}" class="text-link">실험 열기</a></div><div><p>${x.study}</p><details class="ref-notes"><summary>참고사항 · ${everyday.has(x.id) ? '이 모형의 가정과 출처' : '체험과 연구의 관계'}</summary><p>${x.demo}</p>${x.url ? '<a class="source-link" target="_blank" rel="noopener noreferrer" href="'+x.url+'">'+x.source+'</a>' : '<small>'+x.source+'</small>'}</details></div></article>`).join('')}</div>`;
    $('#info-view').innerHTML = back + `<header class="sub-head"><h1 class="info-title" tabindex="-1">${title}</h1><p class="info-lead">${desc}</p></header>` + body;
    if (guide) {
      const downloadPanel = $('#offline-download');
      if (downloadPanel) window.QPlayDownload.bind(downloadPanel);
      const form = $('#info-view .guide-launch');
      form.addEventListener('submit', event => {
        event.preventDefault();
        const id = form.elements.lab.value;
        if (byId.has(id)) location.hash = id;
      });
    }
  }
  function route(first) {
    const [raw, anchor] = location.hash.slice(1).split('/');
    if (raw === 'main' && !first) { $('#main').focus(); return; }
    const legacyChat = raw === 'ask';
    const id = byId.has(raw) || ['notes','guide','experiments','learn','intro','forensics','bakery'].includes(raw) ? raw : 'home';
    if (id === 'experiments' || id === 'home') {
      const group = id === 'experiments' && groups.find(key => filterSlugs[key] === anchor);
      applyFilter(group || '전체');
    }
    const lab = byId.has(id), info = id === 'notes' || id === 'guide';
    const learning = id === 'learn';
    const forensics = id === 'forensics';
    const casePage = $('#forensics-page');
    const bakery = id === 'bakery';
    const bakeryPage = $('#bakery-page');
    if (!forensics && !casePage.hidden) window.QPlayForensics.leave();
    if (!bakery && !bakeryPage.hidden) window.QPlayBakery.leave();
    casePage.hidden = !forensics;
    bakeryPage.hidden = !bakery;
    document.body.classList.toggle('in-forensics', forensics);
    document.body.classList.toggle('in-bakery', bakery);
    const stage = anchor === '2' || anchor === '3' ? Number(anchor) : 1;
    $('#home-view').hidden = lab || info || learning || forensics || bakery;
    $('#learn-view').hidden = !learning;
    $('#lab-view').hidden = !lab;
    $('#info-view').hidden = !info;
    const navId = lab || id === 'experiments' ? 'home' : bakery || forensics || id === 'home' ? 'missions' : id;
    document.querySelectorAll('[data-nav]').forEach(a => {
      if (a.dataset.nav === navId) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current');
    });
    let heading = id === 'home' ? $('.case-cover h1') : null;
    let title = '';
    const pageLabels = {home:'체험실 홈', experiments:'체험 목록', intro:'양자 기초 영상', learn:'개념 학습', notes:'연구 노트', guide:'이용 안내', forensics:'양자 감식반', bakery:'오븐 두 대, 빵집을 열어라'};
    let chatContext = {label:pageLabels[id]};
    if (lab) {
      const stepHeading = showLab(id, stage);
      heading = stage === 1 ? $('#lab-title') : stepHeading;
      title = stages[stage - 1] + ' · ' + byId.get(id).title;
      chatContext = {label:byId.get(id).title + ' · ' + stage + '단계'};
      chatContext.comparison = () => stage === 1 ? null : sessions.get(id).comparison();
      if (stage === 3 && trialIds.has(id)) {
        chatContext.record = () => latestTrials.get(id) || null;
        chatContext.comparison = chatContext.record;
      }
    } else if (bakery) {
      heading = window.QPlayBakery.enter(bakeryPage);
      title = pageLabels.bakery;
      chatContext.bakery = window.QPlayBakery.current;
    } else if (forensics) {
      heading = window.QPlayForensics.enter(casePage);
      title = pageLabels.forensics;
    } else if (learning) {
      const lesson = window.QPlayLearn.render($('#learn-view'), anchor);
      heading = lesson.heading;
      if (lesson.chat) chatContext = lesson.chat;
      title = lesson.slug ? lesson.title + ' · 개념 학습' : lesson.title;
    } else if (info) {
      showInfo(id === 'guide');
      heading = $('#info-view .info-title');
      title = heading.textContent;
    }
    chatContext.route = id;
    window.QPlayTutor.setPage(lab ? id : null, stage, chatContext);
    window.QPlayFilm.pauseHidden();
    document.title = (title ? title + ' · ' : '') + 'Q-play · 양자 체험실';

    // Collapse the pre-rendered reading edition only after the enhanced view is ready.
    if (first && window.QPlayLearn?.render) $('#learn')?.setAttribute('hidden', '');
    let target;
    if (id === 'intro') target = $('#intro h2');
    if (id === 'experiments') target = $('#gallery-title');
    if (id === 'notes' && byId.has(anchor)) target = document.getElementById('note-' + anchor);
    if (target) {
      target.tabIndex = -1;
      const scrollTarget = id === 'intro' ? $('#intro') : target;
      scrollTarget.scrollIntoView({block:'start'});
    } else {
      window.scrollTo(0,0);
    }
    if (legacyChat) window.QPlayTutor.open();
    else if (!first && !window.QPlayTutor.isOpen?.()) (target || heading)?.focus({preventScroll:true});
  }
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a[href^="#"]');
    if (!link || link.target || link.hasAttribute('download')) return;
    const destination = link.getAttribute('href');
    if (destination === '#main' || destination.length < 2) return;
    event.preventDefault();
    if (location.hash !== destination) {
      try { history.pushState(null, '', destination); }
      catch { location.hash = destination; return; }
    }
    route(false);
  });
  document.querySelector('.skip').addEventListener('click', event => {
    event.preventDefault();
    $('#main').focus();
  });
  updateProgress(); window.addEventListener('hashchange', () => route(false)); route(true);
})();
