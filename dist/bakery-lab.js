/* A prediction and two experiments share the same five-qubit circuit. */
(() => {
  'use strict';
  const modes = ['mid', 'final'];
  const names = {mid:'중간에 읽기', final:'마지막에만 읽기'};
  const choices = {mid:'중간에 읽을 때', final:'마지막에만 읽을 때', same:'두 방식이 같은 비율'};
  const freshCounts = () => ({shots:0, hits:0, last:null});
  const create = () => ({prediction:null, mode:'mid', mid:freshCounts(), final:freshCounts()});
  const percent = value => `${(100 * value).toFixed(2)}%`;
  const integer = value => value.toLocaleString('ko-KR');
  const model = () => window.QPlayBakeryModel;

  function snapshot(state) {
    if (!state) return null;
    const totals = key => ({shots:state[key].shots, hits:state[key].hits});
    return {prediction:state.prediction, mode:state.mode, mid:totals('mid'), final:totals('final')};
  }

  function predictionView() {
    return `<div class="bl-ask"><div class="bl-copy"><p class="bl-eyebrow">1. 결과 예측</p>
      <h2 id="bk-lab-title" tabindex="-1">언제 읽어야 15분 배치가 더 자주 나올까요?</h2>
      <p>두 오븐이 계산 노드로 바뀌었고, 직접 만든 작업표는 그대로입니다. 이번에는 양자 회로가 다섯 작업을 A와 B에 나눕니다. 회로를 읽는 시점만 바꿔 결과를 비교해 보세요.</p></div>
      <div class="bl-choices" role="group" aria-label="실험 전에 내 예측 고르기">
        <button type="button" data-bl-predict="mid"><b>중간에 읽을 때</b><small>도중에 읽고 마지막에 다시 읽기</small></button>
        <button type="button" data-bl-predict="final"><b>마지막에만 읽을 때</b><small>도중에는 그대로 두기</small></button>
        <button type="button" data-bl-predict="same"><b>두 방식이 같은 비율</b><small>읽는 시점이 빈도에 영향을 주지 않을 것</small></button>
      </div></div>`;
  }

  function resultRow(mode) {
    return `<tr data-bl-row="${mode}"><th scope="row">${names[mode]}</th><td data-bl-count="${mode}"></td><td data-bl-rate="${mode}"></td><td data-bl-theory="${mode}"></td></tr>`;
  }
  function experimentView() {
    return `<div class="bl-lab-head"><div><p class="bl-eyebrow">2. 측정 실험</p>
      <h2 id="bk-lab-title" tabindex="-1">같은 회로, 두 가지 읽기 방법</h2><p class="bl-intro">각 작업을 어느 노드에 넣을지 큐비트 다섯 개로 나타냅니다. 회로는 두 노드의 작업량 차이를 경로마다 화살표 방향(위상)에 반영합니다. 두 방식 모두 마지막에 읽은 배치로 성공을 셉니다.</p></div>
      <div class="bl-prediction"><span>내 예측</span><strong data-bl-noted></strong><button type="button" data-bl-action="restart">새로 예측하기</button></div></div>
      <div class="bl-modebar"><div class="bl-switch" role="group" aria-label="읽기 방법 선택"><button type="button" aria-pressed="false" data-bl-mode="mid">중간에 읽기</button><button type="button" aria-pressed="false" data-bl-mode="final">마지막에만 읽기</button></div>
      <p data-bl-protocol></p></div>
      <div class="bl-work"><div class="bk-paths-view"></div><div class="bl-instrument bl-control-panel">
        <h3>회로 실행</h3><p>매번 같은 상태에서 새로 시작합니다.</p>
        <div class="bl-run" role="group" aria-label="선택한 방식으로 회로 실행"><button type="button" data-bl-shots="1">1회 실행</button><button type="button" data-bl-shots="100">100회 실행</button></div>
        <p class="bl-latest" data-bl-latest></p>
        </div><div class="bl-instrument bl-results"><div class="bl-read-head"><h3>15분 배치 기록</h3><button type="button" data-bl-action="clear">기록 지우기</button></div>
        <table class="bl-reads"><caption class="bk-vh">읽기 방법별로 15분 배치가 나온 횟수와 빈도</caption><thead><tr><th scope="col">읽기 방법</th><th scope="col">성공 / 실행</th><th scope="col">관측 빈도</th><th scope="col">이론 확률</th></tr></thead><tbody>${modes.map(resultRow).join('')}</tbody></table>
        <p data-bl-invite></p>
      </div></div>
      <div class="bl-finding" data-bl-finding hidden><div><p class="bl-eyebrow">3. 예측과 대조</p><h3>중간에 읽으면 무엇이 달라질까요?</h3></div><div><p data-bl-verdict></p><p data-bl-interpretation></p><a href="#learn/interference">위상과 간섭 더 읽기</a></div></div>
      <div class="bk-vh" data-bl-status role="status" aria-live="polite" aria-atomic="true"></div>`;
  }

  function mount(host, state, onChange) {
    const abort = new AbortController();
    const $ = selector => host.querySelector(selector);
    const text = (selector, value) => { $(selector).textContent = value; };
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let scene = null;
    let visual = null;
    function focusTitle() {
      const title = $('#bk-lab-title');
      host.scrollIntoView({block:'start', behavior:reduced.matches ? 'instant' : 'smooth'});
      title.focus({preventScroll:true});
    }
    function freshView() {
      scene?.destroy(); scene=null;
      host.innerHTML=state.prediction ? experimentView() : predictionView();
      if (!state.prediction) return;
      if (!visual) visual = model().measurementPaths(3);
      scene=window.QPlayBakeryPaths.mount($('.bk-paths-view'));
      render();
    }
    function showSample(sample) {
      if (!sample) return '회로를 실행하면 마지막에 읽은 작업표가 표시됩니다.';
      const loads=[0,0];
      for (const job of model().jobs) loads[sample.final & (1 << job.id) ? 0 : 1] += job.minutes;
      return `마지막 실행 · A ${loads[0]}분 / B ${loads[1]}분 · ${sample.optimal ? '15분 달성' : Math.max(...loads)+'분 완료'}`;
    }
    function render() {
      const stats = state[state.mode];
      const both = modes.every(mode => state[mode].shots > 0);
      const theory = model().measurementLab().optimum;
      text('[data-bl-noted]',choices[state.prediction]);
      for (const mode of modes) {
        const rec = state[mode];
        $(`[data-bl-mode="${mode}"]`).setAttribute('aria-pressed', String(mode===state.mode));
        text(`[data-bl-count="${mode}"]`,`${integer(rec.hits)} / ${integer(rec.shots)}`);
        text(`[data-bl-rate="${mode}"]`,rec.shots ? percent(rec.hits/rec.shots) : '—');
        text(`[data-bl-theory="${mode}"]`,both ? percent(theory[mode]) : '—');
      }
      text('[data-bl-protocol]',state.mode==='mid' ? '화살표의 방향을 정한 뒤 다섯 큐비트를 한 번 읽습니다. 같은 섞기 연산을 거쳐 마지막에 다시 읽습니다.' : '화살표의 방향을 정한 뒤 곧바로 같은 섞기 연산을 합니다. 다섯 큐비트는 마지막에 한 번 읽습니다.');
      text('[data-bl-latest]',showSample(stats.last));
      $('[data-bl-action="clear"]').disabled = !state.mid.shots && !state.final.shots;
      const remaining = modes.find(mode=>!state[mode].shots);
      text('[data-bl-invite]',both ? 'A와 B를 서로 바꾼 15분 배치도 성공으로 셉니다.' :
        (state.mid.shots || state.final.shots) ? `이제 ‘${names[remaining]}’도 실행해 보세요. 두 방법을 모두 시도하면 이론 확률이 열립니다.` : '두 방법을 한 번씩 실행해 보세요. 관측 빈도는 실행할 때마다 달라질 수 있습니다.');
      $('[data-bl-finding]').hidden=!both;
      if (both) {
        const predicted = state.prediction==='final' ? '내 예측과 이론의 순서가 일치합니다.' : '이 회로의 이론값에서는 마지막에만 읽을 때 15분 배치가 더 자주 나옵니다.';
        const observed = state.final.hits/state.final.shots - state.mid.hits/state.mid.shots;
        const reading = observed>0 ? '이번 기록에서도 마지막에만 읽은 쪽의 관측 빈도가 높습니다.' : observed<0 ? '이번 기록에서는 중간에 읽은 쪽의 관측 빈도가 높습니다. 횟수를 더 늘려 보세요.' : '현재 두 기록의 관측 빈도가 같습니다. 횟수를 더 늘려 보세요.';
        text('[data-bl-verdict]',predicted+' '+reading);
        text('[data-bl-interpretation]','중간에 어느 배치인지 읽으면 경로 하나가 정해집니다. 마지막까지 기다리면 같은 결과로 향하는 경로들의 화살표가 합쳐집니다. 방향에 따라 서로 보강되거나 상쇄되어 측정 확률이 달라집니다.');
      }
      scene?.update({mode:state.mode, shots:stats.shots,hits:stats.hits,sample:stats.last,executed:stats.shots>0,compared:both,visual});
    }
    function run(n) {
      if (n!==1 && n!==100) return;
      const stats=state[state.mode];
      const batch=model().measurementShots(state.mode,n);
      stats.shots+=batch.shots; stats.hits+=batch.hits; stats.last=batch.last;
      render();
      text('[data-bl-status]',`${names[state.mode]} ${n}회 실행, 15분 배치 ${batch.hits}회. 누적 ${stats.shots}회 중 ${stats.hits}회, ${percent(stats.hits/stats.shots)}입니다.`);
      onChange();
    }
    host.addEventListener('click', event => {
      const button=event.target.closest('button');
      if (!button || !host.contains(button) || button.disabled) return;
      if (!state.prediction) {
        if (!Object.hasOwn(choices,button.dataset.blPredict)) return;
        state.prediction=button.dataset.blPredict;
        state.mode=state.prediction==='final' ? 'final' : 'mid';
        freshView(); onChange(); focusTitle(); return;
      }
      if (modes.includes(button.dataset.blMode)) {
        state.mode=button.dataset.blMode; render();
        text('[data-bl-status]',`${names[state.mode]} 선택. ${state[state.mode].shots}회 실행했습니다.`);
      } else if (button.dataset.blShots) run(Number(button.dataset.blShots));
      else if (button.dataset.blAction==='clear') {
        state.mid=freshCounts();state.final=freshCounts();render();onChange();
        $('[data-bl-shots="1"]').focus({preventScroll:true});
        text('[data-bl-status]','두 방식의 측정 기록을 지웠습니다. 내 예측은 보관했습니다.');
      } else if (button.dataset.blAction==='restart') {
        Object.assign(state,create()); freshView(); onChange(); focusTitle();
      }
    }, {signal:abort.signal});
    freshView();
    return {focus:focusTitle,destroy(){abort.abort();scene?.destroy();host.replaceChildren();}};
  }
  window.QPlayBakeryLab=Object.freeze({create,snapshot,mount});
})();
