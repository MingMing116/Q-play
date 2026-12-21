/* Two sealed sources and a movable measurement axis. The scene shares the same controls as the instrument panel. */
(() => {
  'use strict';
  const scanTime = 820;
  let visit = null;
  let investigation = null;
  let oneTouch = false;
  let soundOn = false;
  const mark = outcome => outcome === '+' ? '+' : '−';
  const axis = angle => angle === 0 ? 'Z축' : angle === 90 ? 'X축' : '기울인 축';
  const reading = record => `${record.box} 상자 · ${axis(record.angle)} ${record.angle}° · ${mark(record.outcome)} 검출`;
  function newInvestigation() {
    return {model:window.QPlayForensicModel.createCase(), box:null, angle:0, outcome:null, guess:undefined, cited:null, deciding:false, verdict:null};
  }

  const layout = `
    <div class="qf-shell">
      <div class="qf-heading">
        <div><a href="#home" class="qf-home">Q-play 홈</a>
          <h1 id="forensics-heading" tabindex="-1">양자 감식반</h1>
          <p>한 상자는 매번 같은 ‘플러스’ 중첩 상태를 보냅니다. 다른 상자는 0과 1 중 하나를 반반의 확률로 골라 보냅니다. <strong>어느 쪽이 중첩 상자일까요?</strong></p>
        </div>
        <div class="qf-budget" aria-label="검사 가능 횟수"><span>남은 검사</span><b data-field="remaining">6 <small>/ 6</small></b><div class="qf-ticks" aria-hidden="true">${'<i></i>'.repeat(6)}</div></div>
      </div>
      <div class="qf-workspace">
        <section class="qf-bench" aria-label="측정 장치">
          <div class="qf-stage">
            <canvas class="qf-canvas" role="img" aria-label="두 상자와 측정 고리가 놓인 검사대. 상자는 아래 버튼으로 선택하고 고리는 눈금 조절기로 돌릴 수도 있습니다."></canvas>
            <div class="qf-stage-top"><span class="qf-location"><i aria-hidden="true"></i> 광학 감식실</span><button type="button" class="qf-sound" data-action="sound" aria-pressed="false">기기음 끔</button></div>
            <div class="qf-readout" aria-hidden="true"><span data-field="scene-label">시료 대기</span><b data-field="signal">··</b></div>
          </div>
          <div class="qf-console">
            <div class="qf-instruments">
              <fieldset class="qf-sources"><legend>1. 상자 장착</legend><div class="qf-two"><button type="button" data-source="A" aria-pressed="false">A 상자</button><button type="button" data-source="B" aria-pressed="false">B 상자</button></div></fieldset>
              <div class="qf-angle"><label for="qf-direction">2. 측정 고리 돌리기</label><output for="qf-direction" data-field="angle">Z축 · 0°</output><input id="qf-direction" type="range" min="0" max="90" step="1" value="0" aria-label="측정 고리 각도"><div class="qf-scale" aria-hidden="true"><span>Z &nbsp;0°</span><span>45°</span><span>X &nbsp;90°</span></div></div>
            </div>
            <div class="qf-scan-row"><button type="button" class="qf-scan" data-action="scan" disabled><i aria-hidden="true"></i><span class="qf-detector" aria-hidden="true"></span><b data-field="scan-label">길게 눌러 스캔</b></button><p data-field="hint" role="status" aria-live="polite" aria-atomic="true">화면 속 A나 B를 중앙 검사대로 끌어오세요. 빈 곳을 끌면 시점이 바뀝니다.</p></div>
            <details class="qf-help"><summary>기기 사용법과 감식 단서</summary><div><p>상자를 중앙 도크로 끌거나 상자 장착 버튼을 누르세요. 고리를 좌우로 끌어 측정 기준을 정하고 스캔을 길게 누르세요. 매번 새로 준비한 큐비트 하나를 측정합니다.</p><p><b>감식 단서</b>　눈금은 큐비트를 어느 기준으로 읽을지 나타냅니다. Z축에서 +는 0, −는 1을 뜻하며 두 상자 모두 반반입니다. X축에서는 플러스 상태를 준비한 상자가 언제나 +를 내고, 무작위 상자는 여전히 반반입니다. + 한 번은 어느 쪽에서도 나올 수 있어요.</p><p>키보드에서는 방향키로 각도를 바꾸고 스캔 버튼에서 Enter를 눌러 한 번 측정할 수 있어요.</p><label class="qf-check"><input type="checkbox" data-control="one-touch"> 한 번 눌러 스캔</label></div></details>
          </div>
        </section>
        <section class="qf-book" aria-label="감식 수첩">
          <div class="qf-book-head"><div><div class="qf-book-symbol" aria-hidden="true"></div><h2>감식 수첩</h2></div><span data-field="count">0 / 6</span></div>
          <div class="qf-log" data-field="log"></div>
          <div class="qf-decision" data-field="decision"></div>
        </section>
      </div>
    </div>`;

  function enter(root) {
    if (visit?.root === root) return root.querySelector('h1');
    leave();
    if (!investigation) investigation = newInvestigation();
    root.innerHTML = layout;
    document.body.classList.add('qf-mode');
    const view = {root, abort:new AbortController(), scene:null, progress:0, frame:null, mode:null, pointerId:null, sound:null};
    visit = view;
    const $ = query => root.querySelector(query);
    const field = name => $(`[data-field="${name}"]`);
    const button = name => $(`[data-action="${name}"]`);
    const sourceButtons = [...root.querySelectorAll('[data-source]')];
    const angleInput = $('#qf-direction');
    const scanButton = button('scan');
    const log = field('log');
    const decision = field('decision');
    const state = investigation;
    const on = (target,type,handler) => target.addEventListener(type,handler,{signal:view.abort.signal});
    const controlLocked = () => !!state.verdict || state.model.remaining === 0 || view.mode !== null;
    const tell = message => {field('hint').textContent = message;};
    function drawScene() {
      view.scene?.setState({box:state.box, angle:state.angle, outcome:state.outcome, progress:view.progress, locked:controlLocked()});
      scanButton.style.setProperty('--scan',`${view.progress * 100}%`);
    }
    function updateControls() {
      const blocked = controlLocked();
      for (const control of sourceButtons) {
        control.disabled = blocked;
        control.setAttribute('aria-pressed',String(control.dataset.source === state.box));
      }
      angleInput.disabled = blocked;
      angleInput.value = state.angle;
      angleInput.setAttribute('aria-valuetext',`${axis(state.angle)} ${state.angle}도`);
      angleInput.style.setProperty('--position',`${state.angle / 90 * 100}%`);
      field('angle').textContent = `${axis(state.angle)} · ${state.angle}°`;
      field('scene-label').textContent = state.box ? `${state.box} 상자 / ${state.angle}°` : '상자를 중앙 도크로 끌기';
      field('signal').textContent = view.mode ? '···' : state.outcome ? mark(state.outcome) : '··';
      field('signal').dataset.value = state.outcome || '';
      const exhausted = state.model.remaining === 0;
      scanButton.disabled = !state.box || !!state.verdict;
      field('scan-label').textContent = state.verdict ? '감식 완료' : view.mode ? '신호 수집 중' : exhausted ? '판정으로 이동' : oneTouch ? '한 번 눌러 스캔' : '길게 눌러 스캔';
      root.dataset.scanning = String(!!view.mode);
      root.querySelector('.qf-budget').setAttribute('aria-label',`여섯 번 중 남은 검사 ${state.model.remaining}회`);
      field('remaining').innerHTML = `${state.model.remaining} <small>/ 6</small>`;
      [...root.querySelectorAll('.qf-ticks i')].forEach((tick,i)=>{tick.classList.toggle('on',i<state.model.remaining);});
      button('sound').textContent = soundOn ? '기기음 켬' : '기기음 끔';
      button('sound').setAttribute('aria-pressed',String(soundOn));
      $('[data-control="one-touch"]').checked = oneTouch;
      drawScene();
    }
    function pick(box) {
      if (controlLocked() || !['A','B'].includes(box)) return;
      const changed = state.box !== box;
      state.box = box;
      if (changed) state.outcome = null;
      tell(`${box} 상자 장착. 화면 속 고리를 좌우로 끌어 방향을 정하고 스캔을 길게 누르세요.`);
      updateControls();
    }
    function setAngle(value) {
      if (controlLocked() || !Number.isFinite(Number(value))) return;
      const angle = Math.max(0,Math.min(90,Math.round(Number(value))));
      if (angle === state.angle) return;
      state.angle = angle;
      state.outcome = null;
      updateControls();
    }
    function instrumentTone(frequency,duration) {
      if (!soundOn) return;
      try {
        const Context = window.AudioContext || window.webkitAudioContext;
        if (!Context) return;
        if (!view.sound) view.sound = new Context();
        const audio = view.sound;
        if (audio.state === 'suspended') audio.resume().catch(()=>{});
        const osc = audio.createOscillator();
        const gain = audio.createGain();
        const time = audio.currentTime;
        osc.frequency.value = frequency;
        gain.gain.setValueAtTime(0.0001,time);
        gain.gain.exponentialRampToValueAtTime(.033,time+.015);
        gain.gain.exponentialRampToValueAtTime(.0001,time+duration);
        osc.connect(gain); gain.connect(audio.destination);
        osc.start(time); osc.stop(time+duration+.02);
        osc.onended = () => {osc.disconnect(); gain.disconnect();};
      } catch { /* Sound is optional on devices without an output. */ }
    }
    function renderLog() {
      const records = state.model.records;
      field('count').textContent = `${records.length} / 6`;
      if (!records.length) {
        log.innerHTML = `<div class="qf-pending"><div class="qf-empty-mark" aria-hidden="true"><i></i></div><b>첫 신호를 기다리는 중</b><p>스캔할 때마다 상자, 각도, 검출 신호가 이곳에 기록됩니다.</p></div>`;
        return;
      }
      log.innerHTML = `<table><caption class="qf-vh">상자별 측정 기록</caption><thead><tr><th scope="col">회차</th><th scope="col">상자</th><th scope="col">각도</th><th scope="col">신호</th></tr></thead><tbody>${records.map((r,i)=>`<tr><th scope="row">${i+1}</th><td><span class="qf-source-tag" data-box="${r.box}">${r.box}</span></td><td>${r.angle}°</td><td><b class="qf-signal-tag">${mark(r.outcome)}</b></td></tr>`).join('')}</tbody></table>`;
    }
    function revealEvidence() {
      const result = state.verdict;
      const records = state.model.records;
      const cited = state.cited === null ? null : records[state.cited];
      const other = result.actual === 'A' ? 'B' : 'A';
      let assessment;
      if (result.certainty === 'tie') assessment = '두 배치에서 이 기록이 나올 가능성이 같습니다. 지금 기록만으로는 두 상자를 가려낼 수 없어요.';
      else if (result.certainty === 'decisive') {
        const ruledOut = result.favored === 'A' ? 'B' : 'A';
        assessment = `${ruledOut} 상자의 X축 측정에서 −가 나왔어요. 이 사건에서 정한 플러스 상태는 이상적인 X축 측정에서 언제나 +이므로, 두 상자 중 ${result.favored}가 중첩 상자라고 결론낼 수 있습니다.`;
      } else assessment = `기록 전체는 ${result.favored}가 중첩 상자인 배치에서 더 자주 나옵니다. 반대 배치에서도 같은 기록이 나올 수 있어요.`;
      const citedDescription = cited ? `<p class="qf-citation"><b>고른 증거</b>　${state.cited+1}회 · ${reading(cited)}<br>${cited.angle === 0 ? '이 각도에서는 두 상자가 똑같은 분포를 보여요.' : cited.angle === 90 && cited.outcome === '-' ? '이 신호는 이 상자가 항상 같은 중첩 상태를 낸다는 가설을 배제해요.' : '이 각도의 이 신호는 두 상자 모두 낼 수 있어요.'}</p>` : '';
      decision.innerHTML = `<div class="qf-report"><p class="qf-small-title">감식 결과</p><h3 tabindex="-1" data-report-heading>중첩 상자는 ${result.actual}였습니다.</h3><p class="qf-finding"><b>${state.guess == null ? '내 판정 · 보류' : `내 판정 · ${state.guess} 상자`}</b><span>실제 배치　${result.actual} 중첩 / ${other} 무작위</span></p>${citedDescription}<p>${assessment}</p><details><summary>고리를 돌리면 왜 달라질까요?</summary><p>중첩 상자는 두 성분 사이의 위상이 일정한 + 상태를 보냅니다. X축으로 읽으면 그 성분들이 간섭해 +만 나옵니다. 0이나 1을 무작위로 준비한 상자는 이 위상 관계가 없어, 이 장치의 어느 각도에서도 +와 −가 반반입니다.</p></details><button class="qf-primary" type="button" data-action="replay">새 배치로 다시 감식하기</button><a class="qf-learn-link" href="#learn/basis">측정 기준 개념 읽기</a></div>`;
    }
    function renderDecision() {
      if (state.verdict) {revealEvidence(); return;}
      const records = state.model.records;
      if (!state.deciding) {
        decision.innerHTML = `<button type="button" class="qf-outline" data-action="decide" ${records.length ? '' : 'disabled'}>감식 판정 작성</button>`;
        return;
      }
      decision.innerHTML = `<div class="qf-inquiry"><h3 tabindex="-1" data-decision-heading>어느 쪽이 중첩 상자일까요?</h3><label for="qf-evidence">판단에 쓴 증거</label><select id="qf-evidence"><option value="all">측정 기록 전체</option>${records.map((r,i)=>`<option value="${i}">${i+1}회 · ${reading(r)}</option>`).join('')}</select><fieldset><legend class="qf-vh">내 판정</legend><div class="qf-picks">${[['A','A 상자'],['B','B 상자'],['hold','판단 보류']].map(([value,label])=>`<label><input type="radio" name="qf-guess" value="${value}"><span>${label}</span></label>`).join('')}</div></fieldset><button type="button" class="qf-primary" data-action="submit" disabled>판정 제출 · 실제 배치 열기</button></div>`;
      $('#qf-evidence').value = state.cited === null ? 'all' : String(state.cited);
      if (state.guess !== undefined) {
        $(`[name="qf-guess"][value="${state.guess===null?'hold':state.guess}"]`).checked = true;
        button('submit').disabled = false;
      }
    }
    function openDecision(focus) {
      if (!state.model.records.length || state.verdict) return;
      if (!state.deciding) {state.deciding = true; renderDecision();}
      if (focus) {const title = $('[data-decision-heading]'); title.scrollIntoView({block:'nearest'}); title.focus({preventScroll:true});}
    }
    function cancelScan(notify) {
      if (!view.mode) return;
      cancelAnimationFrame(view.frame);
      view.frame = null; view.mode = null; view.pointerId = null; view.progress = 0;
      if (notify) tell('스캔을 멈췄어요. 신호가 잡힐 때까지 누르면 한 번 기록됩니다.');
      updateControls();
    }
    function scan(mode) {
      if (!state.box || controlLocked()) return;
      view.mode = mode;
      state.outcome = null;
      const start = performance.now();
      tell('검출기에서 신호를 수집하고 있어요.');
      updateControls(); instrumentTone(270,.11);
      function tick(time) {
        if (!view.mode || visit !== view) return;
        view.progress = Math.min(1,(time-start)/scanTime);
        drawScene();
        if (view.progress < 1) {view.frame = requestAnimationFrame(tick); return;}
        const record = state.model.measure(state.box,state.angle);
        view.mode = null; view.pointerId = null; view.progress = 0; view.frame = null;
        if (record) {
          state.outcome = record.outcome;
          instrumentTone(record.outcome === '+' ? 660 : 420,.19);
          renderLog();
          if (!state.model.remaining) state.deciding = true;
          renderDecision();
          const next = !state.model.remaining ? '이제 수첩에 판정을 남기세요.' : record.angle === 0 ? '다른 정보를 얻으려면 고리를 X 쪽으로 돌려보세요.' : '다른 상자나 각도와 비교해 보세요.';
          tell(`${state.model.records.length}회 · ${reading(record)}. ${next}`);
        }
        updateControls();
      }
      view.frame = requestAnimationFrame(tick);
    }
    on(root,'click',event=>{
      const source = event.target.closest('[data-source]');
      if (source) {pick(source.dataset.source); return;}
      const action = event.target.closest('[data-action]')?.dataset.action;
      if (action === 'sound') {
        soundOn = !soundOn; instrumentTone(500,.12); updateControls();
      } else if (action === 'decide') openDecision(true);
      else if (action === 'submit' && state.guess !== undefined && !state.verdict && !view.mode) {
        state.verdict = state.model.verdict(state.guess);
        renderDecision(); updateControls(); tell('수첩의 감식 결과에서 증거와 실제 배치를 비교해 보세요.');
        $('[data-report-heading]').focus();
      } else if (action === 'replay') {
        const next = newInvestigation();
        leave(); investigation = next; enter(root);
        root.querySelector('h1').focus();
      } else if (action === 'scan') {
        if (!state.model.remaining && !state.verdict) openDecision(true);
        else if (oneTouch || event.detail === 0) scan('automatic');
      }
    });
    on(root,'change',event=>{
      const input = event.target;
      if (input.name === 'qf-guess') {
        state.guess = input.value === 'hold' ? null : input.value;
        button('submit').disabled = false;
      } else if (input.id === 'qf-evidence') state.cited = input.value === 'all' ? null : Number(input.value);
      else if (input.matches('[data-control="one-touch"]')) {oneTouch = input.checked; updateControls();}
    });
    on(angleInput,'input',()=>setAngle(angleInput.value));
    on(scanButton,'pointerdown',event=>{
      if (event.button !== 0 || !event.isPrimary || oneTouch || !state.model.remaining || controlLocked() || !state.box) return;
      view.pointerId = event.pointerId;
      scanButton.setPointerCapture?.(event.pointerId);
      scan('pointer');
    });
    for (const type of ['pointerup','pointercancel','lostpointercapture']) on(scanButton,type,event=>{if (view.mode === 'pointer' && view.pointerId === event.pointerId) cancelScan(true);});
    on(scanButton,'contextmenu',event=>event.preventDefault());
    on(scanButton,'keydown',event=>{
      if (event.key !== ' ' && event.key !== 'Enter') return;
      event.preventDefault();
      if (event.repeat) return;
      if (!state.model.remaining) {openDecision(true); return;}
      scan(event.key === ' ' && !oneTouch ? 'key' : 'automatic');
    });
    on(scanButton,'keyup',event=>{if (event.key === ' ' && view.mode === 'key') {event.preventDefault(); cancelScan(true);}});
    on(scanButton,'blur',()=>{if (view.mode === 'key') cancelScan(true);});
    on(window,'blur',()=>cancelScan(false));
    on(document,'visibilitychange',()=>{if (document.hidden) cancelScan(false);});
    const canvas = $('.qf-canvas');
    view.scene = window.QPlayForensicScene.mount(canvas,{onPick:pick,onAngle:setAngle});
    renderLog(); renderDecision(); updateControls();
    if (state.verdict) tell('감식이 끝났습니다. 수첩에서 증거와 실제 배치를 비교하세요.');
    else if (state.model.records.length) tell(`이전 감식을 이어갑니다. ${state.model.remaining}회 검사할 수 있어요.`);
    else if (state.box) tell(`${state.box} 상자 장착. 고리 방향을 정하고 스캔하세요.`);
    return root.querySelector('h1');
  }
  function leave() {
    if (!visit) return;
    if (visit.frame !== null) cancelAnimationFrame(visit.frame);
    visit.abort.abort(); visit.scene?.destroy(); visit.sound?.close().catch(()=>{});
    visit.root.replaceChildren(); visit = null;
    document.body.classList.remove('qf-mode');
  }
  function current() {
    if (!visit || !investigation) return null;
    const {box, angle, model, verdict} = investigation;
    // Before the player submits, only instrument readings are available to the tutor.
    return {box, angle, remaining:model.remaining, records:model.records,
      verdict:verdict ? {actual:verdict.actual, guess:verdict.guess,
        certainty:verdict.certainty, favored:verdict.favored} : null};
  }
  window.QPlayForensics = {enter,leave,current};
})();
