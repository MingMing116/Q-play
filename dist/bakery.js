/* Two resource lanes and one immutable queue of independent jobs per lane. */
(() => {
  'use strict';
  let active = null;
  let day = null;
  let effectsOn = false;
  const model = () => window.QPlayBakeryModel;
  const copy = lanes => lanes.map(row => row.slice());
  const same = (a, b) => a.every((lane, i) => lane.length === b[i].length && lane.every((id,j) => id === b[i][j]));
  const letter = index => index === 0 ? 'A' : 'B';
  const initial = () => ({lanes:model().empty(), solved:null, mode:'bakery', selected:null, hint:0, preview:null, observation:null});
  const shownLanes = () => day.preview?.plan.lanes || day.lanes;
  const current = () => day ? {lanes:copy(shownLanes()), mode:day.mode, revealed:!!day.solved, preview:day.preview?.label || null,
    observation:day.solved ? window.QPlayBakeryLab?.snapshot(day.observation) || null : null} :
    {lanes:[[],[]], mode:'bakery', revealed:false, preview:null, observation:null};

  function layout() {
    const choices = model().jobs.map(item => `<button type="button" class="bk-item" data-bk-job="${item.id}" aria-pressed="false"><i aria-hidden="true"></i><span><b data-bk-name>${item.bread}</b><small data-bk-location>작업대</small></span><strong>${item.minutes}<small>분</small></strong></button>`).join('');
    return `<div class="bk-shell">
      <header class="bk-head"><div><a href="#home" class="bk-home">Q-play 홈</a>
        <h1 tabindex="-1" id="bakery-title" data-bk-field="title">오븐 두 대, 빵집을 열어라</h1>
        <p data-bk-field="brief">오븐 하나에는 빵을 한 번에 하나씩 넣을 수 있어요. 다섯 개를 어떻게 나눠야 가장 일찍 문을 열까요?</p></div>
        <button type="button" class="bk-quiet" data-bk-action="reset">처음부터</button></header>
      <div class="bk-workspace">
        <section class="bk-bench" aria-label="3D 배치 공간">
          <div class="bk-stage" data-bk-stage tabindex="-1">
            <canvas class="bk-canvas" role="img" aria-label="빵 다섯 개와 두 오븐이 있는 3D 작업대. 아래에서도 항목과 목적지를 선택할 수 있습니다."></canvas>
            <div class="bk-stage-top"><div class="bk-scene-controls"><span class="bk-scene-name" data-bk-field="place" aria-hidden="true">빵집 작업대</span><button type="button" data-bk-action="sound" class="bk-sound" aria-pressed="false">효과음 끔</button></div><span class="bk-sign" data-bk-field="sign" aria-hidden="true">개점 준비 중</span></div>
          </div>
          <div class="bk-operation">
            <p class="bk-instruction" data-bk-field="instruction">화면 속 빵을 오븐으로 끌어 놓으세요. 아래에서 빵과 목적지를 차례로 눌러도 됩니다.</p>
            <div class="bk-items" aria-label="배치할 항목">${choices}</div>
            <div class="bk-destinations" role="group" aria-label="선택한 항목의 목적지"><span data-bk-field="selection">목적지</span>
              <button type="button" data-bk-lane="0">A 오븐</button><button type="button" data-bk-lane="1">B 오븐</button><button type="button" data-bk-lane="tray">작업대로</button></div>
          </div>
        </section>
        <section class="bk-plan" aria-label="내 작업표">
          <div class="bk-plan-head"><h2 data-bk-field="plan-title">내 작업표</h2><span data-bk-field="count">0 / 5 배치</span></div>
          <div class="bk-estimate"><span data-bk-field="metric">배치한 빵의 완료 시간</span><div><strong data-bk-field="makespan">0</strong><span>분</span></div></div>
          <div class="bk-timetable" data-bk-field="timeline"></div>
          <p class="bk-plan-note" data-bk-field="note"></p>
          <div class="bk-run-wrap"><button type="button" class="bk-primary" data-bk-action="run">작업표 재생</button><span data-bk-field="time" aria-hidden="true"></span></div>
          <p data-bk-field="status" class="bk-status" role="status" aria-live="polite" aria-atomic="true"></p>
          <button type="button" class="bk-text" data-bk-action="resume" hidden>내 배치로 돌아가기</button>
          <div class="bk-hints"><button type="button" class="bk-text" data-bk-action="hint">힌트 보기</button><p data-bk-field="hint"></p></div>
        </section>
      </div>
      <section class="bk-observation" data-bk-field="observation" aria-labelledby="bk-lab-title" hidden></section>
      <section class="bk-reveal" data-bk-field="unlocked" hidden aria-labelledby="bk-reveal-title">
        <div><p class="bk-reveal-kicker">15분 배치의 정체</p><h2 id="bk-reveal-title">오븐 두 대가 계산 노드 두 대가 됐습니다.</h2>
          <p>빵을 나눴던 순서대로 유전체 분석 작업이 실행됩니다. 노드 하나는 작업을 한 번에 하나씩 처리합니다. 지금 보는 작업 다섯 개는 서로 독립이며, 처리 시간은 체험용으로 정했습니다.</p></div>
        <div class="bk-reveal-actions"><button type="button" data-bk-action="switch">빵집에서 보기</button><button type="button" data-bk-action="replay">변신 다시 보기</button><a href="#forensics">심화 · 양자 감식반</a></div>
      </section>
      <details class="bk-comparison" data-bk-field="comparison" hidden>
        <summary>고전 규칙과 양자 회로도 같은 작업표를 풀면?</summary>
        <div data-bk-field="comparison-body"></div>
      </details>
    </div>`;
  }

  function enter(root) {
    if (active?.root === root) return root.querySelector('h1');
    leave();
    if (!day) day = initial();
    root.innerHTML = layout();
    const v = {root, scene:null, lab:null, invite:false, abort:new AbortController(), timers:new Set(), frame:0, clock:null,
      running:false, revealing:false, schedule:null, audio:null, reduced:window.matchMedia('(prefers-reduced-motion: reduce)')};
    active = v;
    const $ = s => root.querySelector(s);
    const field = name => $(`[data-bk-field="${name}"]`);
    const action = name => $(`[data-bk-action="${name}"]`);
    const stage = $('[data-bk-stage]');
    const on = (target, type, handler) => target.addEventListener(type, handler, {signal:v.abort.signal});
    const tell = message => {field('status').textContent = message;};
    const isHPC = () => day.mode === 'hpc';
    const jobName = id => model().jobs[id][isHPC() ? 'job' : 'bread'];
    const laneName = lane => letter(lane) + (isHPC() ? ' 노드' : ' 오븐');
    const locked = () => v.revealing || v.running || !!day.preview;
    const stageLabel = () => isHPC() ? '두 계산 노드에 유전체 분석 작업을 배치하는 3D 공간' : '두 오븐에 빵을 배치하는 3D 작업대';
    const jobs = model().jobs;
    const chips = [...root.querySelectorAll('[data-bk-job]')];
    const destinationButtons = [...root.querySelectorAll('[data-bk-lane]')];

    function after(ms, fn) {
      const id = setTimeout(() => {v.timers.delete(id); if (active === v) fn();}, ms);
      v.timers.add(id);
    }
    function clearTimers() {
      v.timers.forEach(clearTimeout);
      v.timers.clear();
    }
    function stopClock(clear = true) {
      cancelAnimationFrame(v.frame); v.frame = 0; v.running = false;
      if (clear) v.clock = null;
    }
    const Audio = window.AudioContext || window.webkitAudioContext;
    action('sound').hidden = !Audio;
    function tone(freq, offset, length, level, type = 'sine') {
      if (!effectsOn || !Audio || document.hidden || active !== v) return;
      try {
        if (!v.audio) v.audio = new Audio();
        const audio = v.audio;
        if (audio.state === 'suspended') audio.resume().catch(() => {});
        const start = audio.currentTime + offset;
        const osc = audio.createOscillator(), gain = audio.createGain();
        osc.type = type; osc.frequency.value = freq;
        gain.gain.setValueAtTime(.0001, start);
        gain.gain.exponentialRampToValueAtTime(level,start+.011);
        gain.gain.exponentialRampToValueAtTime(.0001,start+length);
        osc.connect(gain); gain.connect(audio.destination);
        osc.start(start); osc.stop(start+length+.02);
        osc.onended = () => {osc.disconnect(); gain.disconnect();};
      } catch { /* The game is fully playable in silent mode. */ }
    }
    function openingBell() {
      tone(659.25,0,.40,.075); tone(987.77,.1,.46,.045);
    }
    function rackReady() {
      tone(277.18,0,.12,.028,'triangle'); tone(415.30,.12,.15,.035,'triangle'); tone(554.37,.26,.23,.042);
    }
    function revealStage(focus = false) {
      const r = stage.getBoundingClientRect();
      if (r.top < -32 || r.bottom < 120 || r.top > window.innerHeight * .72) {
        stage.scrollIntoView({block:'start', behavior:v.reduced.matches ? 'instant' : 'smooth'});
      }
      if (focus) stage.focus({preventScroll:true});
    }
    function sceneState() {
      const data = v.schedule;
      v.scene?.setState({lanes:data.lanes, selected:day.selected, mode:day.mode, minute:v.clock ?? 0,
        time:v.clock, playing:v.running, solved:!!day.solved, locked:locked()});
    }
    function updateClock(force = false) {
      const t = v.clock, plan = v.schedule;
      sceneState();
      const value = t === null ? -1 : Math.floor(t * 10 + .000001);
      if (!force && value === v.lastTenth) return;
      v.lastTenth = value;
      field('time').textContent = t === null ? '' : `${(value / 10).toLocaleString('ko-KR',{maximumFractionDigits:1})} / ${plan.makespan}분`;
      root.style.setProperty('--bk-cursor', `${100 * (t ?? 0) / 30}%`);
      root.dataset.bkPlayback = String(t !== null);
      if (t !== null) {
        root.querySelectorAll('[data-bk-start]').forEach(part => {
          part.dataset.active = String(t >= Number(part.dataset.bkStart) && t < Number(part.dataset.bkEnd));
        });
      }
      field('sign').textContent = t !== null && t >= plan.makespan ? (isHPC() ? '작업 완료' : '영업 시작') :
        v.running ? (isHPC() ? '작업 실행 중' : '굽는 중') : v.revealing && !isHPC() ? '동시 완성 · 15분' :
        plan.complete ? (isHPC() ? `${plan.makespan}분 후 완료` : `${plan.makespan}분 후 개점`) :
        `A ${plan.loads[0]}분 · B ${plan.loads[1]}분`;
    }
    function timeline(plan) {
      return plan.timeline.map((entries, lane) => {
        const segments = entries.map(item => {
          const label = `${jobName(item.id)} · ${item.start}~${item.end}분`;
          return `<span class="bk-block" style="width:${(item.end-item.start)/30*100}%;--bk-job:${jobs[item.id].color}" data-bk-start="${item.start}" data-bk-end="${item.end}" title="${label}" aria-label="${label}">${jobs[item.id].minutes}</span>`;
        }).join('');
        const ordered = entries.length ? entries.map(item => jobName(item.id)).join(' · ') : '아직 배치한 항목이 없어요.';
        return `<div class="bk-track"><div class="bk-track-head"><b>${laneName(lane)}</b><strong>${plan.loads[lane]}분</strong></div><div class="bk-bars">${segments}</div><small>${ordered}</small></div>`;
      }).join('') + '<div class="bk-axis" aria-label="시간 눈금"><span>0</span><span>10</span><span>20</span><span>30분</span></div>';
    }
    const hints = [
      '한쪽이 먼저 비면 다른 쪽이 끝날 때까지 가게는 기다려야 해요. 두 작업 막대의 끝을 비교해 보세요.',
      '다섯 개를 한 대에 구우면 30분이 걸립니다. 오븐 두 대가 끝까지 함께 일하면 몇 분일까요?',
      '8분짜리와 합해서 15분이 되는 짝을 찾아보세요. 남은 세 개의 합도 확인해 보세요.'
    ];
    function syncComparison() {
      const complete = day.observation?.mid.shots > 0 && day.observation.final.shots > 0;
      const hide = !day.solved || v.revealing || (!!window.QPlayBakeryLab && !complete);
      const panel = field('comparison');
      panel.hidden = hide;
      if (hide && panel.open) panel.open = false;
    }
    function syncLab() {
      syncComparison();
      const host = field('observation');
      host.hidden = !window.QPlayBakeryLab || !day.solved || v.revealing || !isHPC();
      if (host.hidden) {
        if (v.lab) {v.lab.destroy(); v.lab=null;}
        return;
      }
      if (!day.observation) day.observation=window.QPlayBakeryLab.create();
      if (!v.lab) v.lab=window.QPlayBakeryLab.mount(host,day.observation,syncComparison);
    }
    function paint() {
      const plan = model().schedule(shownLanes());
      v.schedule = plan;
      root.dataset.bkMode = day.mode;
      root.dataset.bkReveal = String(v.revealing);
      field('title').textContent = isHPC() ? '두 노드, 같은 작업표' : '오븐 두 대, 빵집을 열어라';
      field('brief').textContent = isHPC() ? '방금 빵을 놓은 자리에 유전체 분석 작업이 놓였습니다. 두 노드가 마지막 작업을 마치는 시간을 확인해 보세요.' :
        '오븐 하나에는 빵을 한 번에 하나씩 넣을 수 있어요. 다섯 개를 어떻게 나눠야 가장 일찍 문을 열까요?';
      field('place').textContent = isHPC() ? '슈퍼컴퓨터 센터' : '빵집 작업대';
      $('.bk-canvas').setAttribute('aria-label', stageLabel() + '. 아래에서 항목과 목적지를 선택할 수 있습니다.');
      stage.setAttribute('aria-label',stageLabel());
      field('plan-title').textContent = day.preview ? day.preview.label : '내 작업표';
      field('count').textContent = `${plan.count} / 5 배치`;
      field('metric').textContent = !plan.complete ? (isHPC() ? '배치한 작업의 완료 시간' : '배치한 빵의 완료 시간') :
        isHPC() ? '마지막 작업 완료까지' : '개점까지 걸리는 시간';
      field('makespan').textContent = plan.makespan;
      field('timeline').innerHTML = timeline(plan);
      const delta = Math.abs(plan.loads[0] - plan.loads[1]);
      field('note').textContent = !plan.complete ? `남은 ${5-plan.count}개를 배치하면 전체 완료 시간이 결정됩니다.` :
        delta ? `${laneName(plan.loads[0] < plan.loads[1] ? 0 : 1)}에서는 일이 먼저 끝나 ${delta}분 동안 쉽니다.` :
        '둘이 동시에 끝났습니다. 총 30분의 일을 두 대가 쉬지 않고 나눠서 15분이 최단입니다.';
      field('instruction').textContent = day.preview ? '비교용 작업표를 보고 있습니다. 내 배치로 돌아가면 이어서 바꿀 수 있습니다.' : isHPC() ?
        '각 작업을 노드로 끌어 옮겨 보세요. 빵을 놓았던 순서가 작업의 실행 순서입니다.' :
        '화면 속 빵을 오븐으로 끌어 놓으세요. 아래에서 빵과 목적지를 차례로 눌러도 됩니다.';
      chips.forEach((chip, id) => {
        const at = plan.lanes.findIndex(list => list.includes(id));
        chip.querySelector('[data-bk-name]').textContent = jobName(id);
        chip.querySelector('[data-bk-location]').textContent = at === -1 ? (isHPC() ? '대기열' : '작업대') : laneName(at);
        chip.style.setProperty('--bk-job', jobs[id].color);
        chip.setAttribute('aria-pressed', String(day.selected === id));
        chip.disabled = locked();
      });
      const sel = day.selected;
      field('selection').textContent = sel === null ? '목적지' : jobName(sel) + ' 이동';
      destinationButtons.forEach(b => {
        const dest = b.dataset.bkLane === 'tray' ? null : Number(b.dataset.bkLane);
        b.textContent = dest === null ? (isHPC() ? '대기열로' : '작업대로') : laneName(dest);
        const lane = sel === null ? -1 : plan.lanes.findIndex(list => list.includes(sel));
        b.disabled = locked() || sel === null || (dest === null ? lane === -1 : lane === dest);
      });
      action('sound').textContent = effectsOn ? '효과음 켬' : '효과음 끔';
      action('sound').setAttribute('aria-pressed', String(effectsOn));
      action('run').disabled = !plan.complete || v.revealing;
      action('run').textContent = v.running ? '재생 멈추기' : v.clock !== null && v.clock < plan.makespan ? '이어서 재생' : '작업표 재생';
      action('reset').disabled = v.revealing || (!day.solved && !plan.count && sel === null && !day.hint);
      action('hint').hidden = !!day.solved || day.hint >= hints.length;
      action('hint').textContent = day.hint ? '다음 힌트' : '힌트 보기';
      field('hint').textContent = day.solved || !day.hint ? '' : hints[day.hint-1];
      field('unlocked').hidden = !day.solved || v.revealing;
      syncLab();
      action('switch').textContent = isHPC() ? '빵집에서 보기' : '노드에서 보기';
      action('resume').hidden = !day.preview;
      action('resume').disabled = v.revealing;
      updateClock(true);
    }
    function finishReveal() {
      v.revealing = false;
      day.mode = 'hpc';
      paint();
      tell('두 오븐이 계산 노드가 되었습니다. 같은 배치와 순서로 두 노드도 15분에 끝납니다.');
      if (v.invite && !document.hidden) v.lab?.focus();
      v.invite=false;
    }
    function reveal(first) {
      stopClock(); clearTimers();
      v.invite = first;
      if (first) day.solved = copy(day.lanes);
      else day.preview = same(day.solved, day.lanes) ? null : {label:'처음 찾은 작업표', plan:model().schedule(day.solved)};
      day.selected = null;
      day.mode = 'bakery';
      v.revealing = true;
      paint();
      openingBell();
      tell('15분. 두 오븐이 동시에 일을 마쳤습니다.');
      revealStage(true);
      if (v.reduced.matches) {finishReveal(); return;}
      after(first ? 550 : 1800, () => {
        day.mode = 'hpc'; paint(); rackReady();
        tell('방금 만든 배치가 계산 노드로 옮겨집니다.');
        after(1950, finishReveal);
      });
    }
    function pick(id) {
      if (locked() || !Number.isInteger(id) || !jobs[id]) return;
      day.selected = id; paint();
      tell(`${jobName(id)} 선택. A 또는 B를 고르세요.`);
    }
    function move(id, to) {
      if (locked() || !Number.isInteger(id) || !jobs[id] || ![null,0,1].includes(to)) return;
      const old = day.lanes.findIndex(lane => lane.includes(id));
      if ((to === null && old === -1) || old === to) return;
      stopClock();
      day.lanes = model().move(day.lanes, id, to);
      day.selected = null;
      if (!day.solved && model().schedule(day.lanes).optimal) {reveal(true); return;}
      paint();
      tell(`배치 완료 · ${jobName(id)} / ${to === null ? (isHPC() ? '대기열' : '작업대') : laneName(to)}`);
    }
    function startClock() {
      const plan = v.schedule;
      if (!plan.complete || v.revealing) return;
      if (v.running) {stopClock(false); paint(); tell('재생을 멈췄습니다.'); return;}
      const from = v.clock !== null && v.clock < plan.makespan ? v.clock : 0;
      v.clock = from; v.running = true;
      day.selected = null;
      const start = performance.now();
      paint();
      tell(`작업표를 압축 재생합니다. 모형의 1분을 ${v.reduced.matches ? '한 단계씩' : '약 0.3초로'} 보여줍니다.`);
      function tick(now) {
        if (active !== v || !v.running) return;
        const next = Math.min(plan.makespan, from + Math.max(0, now - start) / 320);
        v.clock = v.reduced.matches && next < plan.makespan ? Math.floor(next) : next;
        if (next >= plan.makespan) {
          v.running = false; v.frame = 0;
          paint(); if (isHPC()) rackReady(); else openingBell();
          tell(`${plan.makespan}분 경과. ${isHPC() ? '두 노드의 작업이 끝났습니다.' : '모든 빵이 나와 가게가 문을 열었습니다.'}`);
          return;
        }
        updateClock(); v.frame = requestAnimationFrame(tick);
      }
      v.frame = requestAnimationFrame(tick);
    }
    function showComparison() {
      const slot = field('comparison-body');
      if (slot.childElementCount) return;
      const m = model().compare();
      slot.innerHTML = `<p>각 방법이 고른 배치를 같은 두 노드에서 실행합니다. 아래의 분은 마지막 작업이 끝나는 모형 시간입니다.</p>
        <table><caption class="bk-vh">같은 다섯 작업의 배치 방법 비교</caption><thead><tr><th scope="col">배치 방법</th><th scope="col">완료 시간</th><th scope="col">15분 달성</th></tr></thead><tbody>
          <tr><th scope="row">32개 배치 전수 비교</th><td>${m.optimumMinutes}분</td><td>최적 확인</td></tr>
          <tr><th scope="row">긴 작업부터 빈 곳에</th><td>${m.greedyMinutes}분</td><td>0%</td></tr>
          <tr><th scope="row">무작위 배치</th><td>평균 ${m.uniformMean.toFixed(1)}분</td><td>${(100*m.uniformOptimumProbability).toFixed(2)}%</td></tr>
          <tr><th scope="row">양자 모의회로</th><td>평균 ${m.quantumMean.toFixed(1)}분</td><td>${(100*m.quantumOptimumProbability).toFixed(1)}%</td></tr></tbody></table>
        <p>양자 회로는 각 작업을 A·B 중 어디에 놓을지 측정으로 정합니다. 이 회로는 무작위보다 15분 배치를 자주 뽑습니다. 평균 완료 시간은 긴 작업부터 넣은 규칙이 더 짧습니다.</p>
        <div class="bk-comparison-actions"><button type="button" data-bk-action="greedy">긴 작업부터 배치해 재생</button><button type="button" data-bk-action="quantum">회로에서 한 배치 뽑아 재생</button></div>
        <details class="bk-method"><summary>회로 설정과 계산 조건</summary><p>오차가 없는 5큐비트, 1층 QAOA 회로를 모의 실행했습니다. ${m.settingsCount.toLocaleString('ko-KR')}개 각도 조합 중 두 노드의 작업량 차이 제곱의 기댓값이 가장 작은 설정을 사용했습니다. 표의 평균은 한 번씩 뽑을 때의 이론 평균입니다. 배치를 찾는 계산 시간은 따로 재지 않았습니다.</p><a class="bk-method-link" href="#learn/optimization">조합 최적화 개념 읽기</a></details>`;
    }
    function compare(kind) {
      if (!day.solved || v.revealing) return;
      stopClock();
      day.selected = null;
      const m = model();
      day.preview = kind === 'quantum' ? {label:'회로에서 뽑은 작업표', plan:m.sampleQAOA()} :
        {label:'긴 작업부터 넣은 작업표', plan:m.schedule(m.compare().greedyLanes)};
      paint(); revealStage(true); startClock();
    }
    on(root, 'click', event => {
      const chip = event.target.closest('[data-bk-job]');
      if (chip) {pick(Number(chip.dataset.bkJob)); return;}
      const dest = event.target.closest('[data-bk-lane]');
      if (dest) {
        if (day.selected !== null) {
          const beforeSolved = !!day.solved;
          move(day.selected, dest.dataset.bkLane === 'tray' ? null : Number(dest.dataset.bkLane));
          if (event.detail === 0 && !v.revealing && beforeSolved === !!day.solved) {
            const next = jobs.find(j => !v.schedule.assigned.includes(j.id));
            (next ? chips[next.id] : action('run')).focus({preventScroll:true});
          }
        }
        return;
      }
      const name = event.target.closest('[data-bk-action]')?.dataset.bkAction;
      if (name === 'sound' && Audio) {
        effectsOn = !effectsOn;
        if (effectsOn) tone(659.25,0,.13,.045);
        else if (v.audio) {v.audio.close().catch(() => {}); v.audio = null;}
        paint();
      } else if (name === 'run') startClock();
      else if (name === 'hint' && day.hint < hints.length) {day.hint++; paint(); tell(hints[day.hint-1]);}
      else if (name === 'reset' && !v.revealing) {
        stopClock(); clearTimers(); day = initial(); field('comparison').open=false; paint(); tell('빵을 모두 작업대로 돌렸습니다.'); revealStage(true);
      } else if (name === 'switch' && day.solved && !v.revealing) {
        stopClock(); day.mode = isHPC() ? 'bakery' : 'hpc'; day.selected = null; paint(); revealStage(true);
        tell(isHPC() ? '같은 배치를 노드에서 확인하세요.' : '같은 배치를 빵집에서 확인하세요.');
      } else if (name === 'replay' && day.solved && !v.revealing) reveal(false);
      else if (name === 'greedy' || name === 'quantum') compare(name);
      else if (name === 'resume' && day.preview && !v.revealing) {stopClock(); day.preview=null; paint(); tell('내 작업표로 돌아왔습니다.');}
    });
    on(field('comparison'), 'toggle', () => {if (field('comparison').open && day.solved) showComparison();});
    on(document,'visibilitychange',() => {
      if (!document.hidden) return;
      if (v.running) {stopClock(false); paint();}
      if (v.audio) {v.audio.close().catch(() => {}); v.audio = null;}
    });
    if (v.reduced.addEventListener) on(v.reduced,'change',() => {if (v.reduced.matches && v.revealing) {clearTimers(); finishReveal();}});
    v.scene = window.QPlayBakeryScene.mount($('.bk-canvas'), {onMove:move, onSelect:pick});
    paint();
    return field('title');
  }

  function leave() {
    if (!active) return;
    const v = active;
    active = null;
    v.abort.abort(); v.timers.forEach(clearTimeout); cancelAnimationFrame(v.frame);
    if (v.revealing) day.mode = 'hpc';
    v.audio?.close().catch(() => {});
    v.lab?.destroy(); v.scene?.destroy(); v.root.replaceChildren();
  }

  window.QPlayBakery = Object.freeze({enter, leave, current});
})();
