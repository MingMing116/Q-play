(() => {
  'use strict';

  // H, Z and CNOT preserve real amplitudes. Q1 is the leftmost displayed bit.
  function basis(size, index = 0) {
    const state = new Float64Array(size);
    state[index] = 1;
    return state;
  }

  function hadamard(state, bit) {
    for (let i = 0; i < state.length; i++) {
      if (i & bit) continue;
      const j = i | bit;
      const a = state[i], b = state[j];
      state[i] = (a + b) * Math.SQRT1_2;
      state[j] = (a - b) * Math.SQRT1_2;
    }
  }

  function controlledFlip(state, control, target) {
    for (let i = 0; i < state.length; i++) {
      if (!(i & control) || (i & target)) continue;
      const j = i | target;
      [state[i], state[j]] = [state[j], state[i]];
    }
  }

  function hLayer(state) {
    for (let bit = 1; bit < state.length; bit *= 2) hadamard(state, bit);
  }

  function markPhase(state, first) {
    for (let i = first; i < state.length; i++) state[i] *= -1;
  }

  function recombine(state, mode) {
    if (mode === 'phase') hLayer(state);
    if (mode === 'linked') {
      const first = state.length / 2;
      // Undo the GHZ fan-out (its controlled gates commute) and then H on Q1.
      for (let target = 1; target < first; target *= 2) controlledFlip(state, first, target);
      hadamard(state, first);
    }
  }

  function distributions(n, mode, inverse, marked) {
    const size = 2 ** n, first = size / 2;
    const psi = basis(size);
    if (mode === 'linked') {
      hadamard(psi, first);
      for (let target = first / 2; target >= 1; target /= 2) controlledFlip(psi, first, target);
    } else {
      hLayer(psi);
      if (mode === 'phase' && marked) markPhase(psi, first);
    }
    if (inverse) recombine(psi, mode);
    const quantum = Array.from(psi, amplitude => amplitude ** 2);

    // A coin samples a definite computational-basis state on each run. Add
    // probabilities (never amplitudes) for the branches of this mixture.
    const indices = mode === 'linked' ? [0, size - 1] : Array.from({length:size}, (_,i) => i);
    const control = new Float64Array(size);
    for (const index of indices) {
      const branch = basis(size, index);
      if (mode === 'phase' && marked) markPhase(branch, first);
      if (inverse) recombine(branch, mode);
      branch.forEach((amplitude,i) => { control[i] += amplitude ** 2 / indices.length; });
    }
    return { quantum, control: Array.from(control) };
  }

  function readoutTask(n, mode, inverse, marked) {
    const current = distributions(n, mode, inverse, marked);
    if (mode === 'phase') {
      const absent = distributions(n, mode, inverse, false);
      const present = distributions(n, mode, inverse, true);
      // Two equally likely labels. Assign each observed word to the likelier label.
      const accuracy = side => absent[side].reduce((sum, p, i) => sum + Math.max(p, present[side][i]) / 2, 0);
      const describe = side => accuracy(side) > 1 - 1e-10 ? '첫 비트로 판독' : '표시 구별 불가';
      return {
        title:'같은 0·1 분포에서 위상 표시를 읽을 수 있을까요?',
        metric:'표시는 동전 혼합의 숫자에는 남지 않고, 큐비트에는 두 가능성 사이의 부호로 남습니다. 별도 비트에 표시를 그대로 적은 고전 기록도 함께 읽어 보세요.',
        classic:describe('control'), quantum:describe('quantum'),
        detail:`표시 판독의 이론 정확도는 동전 혼합 ${percent(accuracy('control'))}, 큐비트 ${percent(accuracy('quantum'))}, 별도 고전 비트 100%입니다. ${inverse ? '다시 합치면 상대적인 부호가 첫 비트에 드러납니다.' : '큐비트를 바로 읽으면 표시 유무를 구별할 수 없습니다. 다시 합쳐 측정해 보세요.'} 세 방식에서 확인하려는 표시는 한 비트입니다.`
      };
    }
    const unique = side => current[side].filter(p => p > 1e-10).length;
    return {
      title:mode === 'linked' ? '회로를 되감으면 처음 숫자를 복원할까요?' : '바로 측정하면 나올 수 있는 숫자는 몇 가지일까요?',
      metric:mode === 'linked' ? '동전 한 번의 결과를 모든 자리에 복사한 경우와, 큐비트를 얽어 같은 상관을 만든 경우에 같은 읽기 회로를 적용합니다.' : '동전과 중첩을 같은 수만큼 준비해 한 번에 한 숫자를 읽습니다. 가능한 출력의 개수를 셉니다.',
      classic:unique('control')+'가지 출력', quantum:unique('quantum')+'가지 출력',
      detail:mode === 'linked' && inverse ? '이상적 큐비트는 처음 숫자 '+bitstring(0,n)+'을 매번 복원합니다. 같은 상관만 복사한 동전에는 두 출력이 남습니다.' : '지금은 두 준비 방법의 출력 분포가 같습니다. 숨긴 정보를 읽으려면 ‘부호와 간섭’을 선택하세요.'
    };
  }

  function sample(probabilities, rng = Math.random) {
    let r = rng(), last = 0;
    for (let i = 0; i < probabilities.length; i++) {
      if (probabilities[i] <= 0) continue;
      last = i;
      r -= probabilities[i];
      if (r < 0) return i;
    }
    return last;
  }

  function readChallenge(n, inverse, rng = Math.random) {
    const hidden = Number(rng() < .5);
    const state = distributions(n, 'phase', inverse, Boolean(hidden));
    const storedBit = hidden;
    return {hidden, storedBit, control:sample(state.control,rng), quantum:sample(state.quantum,rng)};
  }

  const bitstring = (index, n) => index.toString(2).padStart(n, '0');
  const percent = p => Number((100 * p).toFixed(2)) + '%';
  const frequency = (hits, total) => total ? (100 * hits / total).toFixed(1) + '%' : '—';
  const number = value => value.toLocaleString('ko-KR');
  const face = value => value === 0 ? '앞면(0)' : '뒷면(1)';

  function lesson(n, mode, inverse, marked) {
    const size = 2 ** n, z = bitstring(0,n), one = bitstring(size / 2,n), end = bitstring(size-1,n);
    if (mode === 'spread') return {
      question:'동전과 큐비트를 바로 읽으면 어떤 숫자가 나올까요?',
      coin:'동전 '+n+'개를 따로 던집니다. 앞면을 0, 뒷면을 1로 적습니다.',
      prepare:'각 자리에서 0과 1이 같은 확률로 나오도록 준비합니다.',
      gates:['0'.repeat(n), '모두 H', '측정'],
      target:0,
      read:n===1 ? '공정한 동전의 앞면과 큐비트의 0은 각각 이론상 50%입니다. 직접 뽑은 비율은 우연히 정확히 50.0%가 되기도 하고 위아래로 달라지기도 합니다.' : '모형에서는 '+size+'개 조합이 모두 같은 확률입니다. 측정할 때마다 그중 한 조합이 기록됩니다.',
      tryNext:n === 1 ? '100회, 1,000회를 더해 보세요. 보통 횟수가 많아질수록 관측 비율은 이론값 근처에 모이지만 매번 더 가까워지는 것은 아닙니다.' : '이제 ‘함께 움직이는 얽힘’을 선택하고 바로 측정해 보세요.'
    };
    if (mode === 'phase') return {
      question:'바로 읽을 때 보이지 않는 표시를 찾아낼 수 있을까요?',
      coin:'동전을 던져 숫자 조합을 하나 고릅니다. 한 가지 조합만 가진 상태에서는 위상 조작을 해도 숫자 기록에 표시가 남지 않습니다.',
      prepare:marked ? '첫 자리가 1인 가능성에 표시를 남깁니다. 여러 가능성을 다시 합치면 표시가 결과에 드러납니다.' : '첫 자리에 표시를 남기지 않습니다. 여러 가능성을 다시 합칠 때의 결과를 비교하세요.',
      gates:[z,'모두 H',...(marked ? ['첫 자리 Z'] : []),...(inverse ? ['모두 H'] : []),'측정'],
      target:marked ? size / 2 : 0,
      read:inverse ? '가능성을 다시 합치자 양자 쪽에서는 '+(marked ? one : z)+'만 나옵니다. 동전 쪽에서는 여전히 '+size+'가지가 고르게 나옵니다.' : '표시를 남겨도 바로 측정하면 양쪽에서 모든 조합이 똑같은 확률로 나옵니다.',
      tryNext:inverse ? '‘표시 남기기’와 ‘표시 없이’를 번갈아 선택해 어느 조합이 나타나는지 보세요.' : '먼저 바로 측정한 다음, ‘다시 합쳐 측정’으로 바꾸고 한 번 더 재 보세요.'
    };
    return {
      question:'모두 같은 숫자가 나왔다면 두 방법을 어떻게 구별할까요?',
      coin:'동전 하나를 던져 같은 값을 '+n+'자리에 복사합니다. '+z+' 또는 '+end+'가 나옵니다.',
      prepare:'큐비트들을 연결해 전부 0이거나 전부 1이 되도록 준비합니다.',
      gates:[z,'첫 자리 H','나머지와 CNOT',...(inverse ? ['CNOT 되감기','첫 자리 H'] : []),'측정'],
      target:0,
      read:inverse ? '같은 조작을 되감자 양자 쪽은 매번 '+z+'으로 돌아옵니다. 동전 쪽은 '+z+'와 '+one+' 두 결과로 나뉩니다.' : '바로 읽으면 양쪽 모두 '+z+'와 '+end+'가 반반입니다. 숫자가 함께 움직인다는 사실만 보면 구별하기 어렵습니다.',
      tryNext:inverse ? '‘각각 100회 측정’을 눌러 같은 조작에서 숫자 '+z+'이 몇 번씩 나왔는지 비교하세요.' : '이 상태에서 먼저 측정하세요. 이어 ‘회로를 되감아 측정’을 고르고 다시 측정해 보세요.'
    };
  }

  const css = `<style>
    .qb-lab{--qi:#19233e;--qc:#546684;--qq:#3751db;--ql:#d7ddea;color:var(--qi);line-height:1.55;word-break:keep-all;overflow-wrap:anywhere}
    .qb-lab *{box-sizing:border-box}.qb-lab [hidden]{display:none!important}
    .qb-lab button{min-height:44px;font:inherit;font-size:.95rem;font-weight:650;line-height:1.35;padding:.55rem .86rem;border:1px solid #bac5d7;background:#fff;color:var(--qi);border-radius:.55rem;cursor:pointer;touch-action:manipulation}
    .qb-lab button[aria-pressed=true],.qb-lab .qb-run{color:#fff;background:var(--qq);border-color:var(--qq)}
    .qb-lab button:not(:disabled):not([aria-pressed=true]):not(.qb-run):hover{background:#edf0fd;border-color:#7083d8}.qb-lab button:disabled{opacity:.55;cursor:default}
    .qb-lab :is(button,summary,a):focus-visible{outline:3px solid #d25018;outline-offset:3px}
    .qb-lab h2,.qb-lab h3,.qb-lab p{margin:0}
    .qb-lab .qb-guide{color:var(--qi);font-size:1.03rem;margin-bottom:1rem}
    .qb-setup{border:1px solid var(--ql);border-radius:14px;padding:clamp(14px,2vw,22px);background:#f8f9fd}
    .qb-controls,.qb-choices,.qb-circuit,.qb-acts{display:flex;flex-wrap:wrap;align-items:center;gap:.4rem}
    .qb-controls{gap:.8rem 1.5rem;align-items:flex-start}.qb-field{min-width:0;border:0;margin:0;padding:0}.qb-field legend{color:#37445f;font-weight:740;font-size:.92rem;margin-bottom:.42rem;padding:0}.qb-controls .qb-number{min-width:44px}
    .qb-lab .qb-capacity{font-size:.94rem;color:#4d5970;margin-top:.75rem}
    .qb-extra{margin-top:.9rem}.qb-lab .qb-question{font-size:clamp(1.12rem,2.2vw,1.4rem);margin:1.25rem 0 .65rem;letter-spacing:-.035em;line-height:1.4}
    .qb-compare{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.65rem}.qb-compare.qb-three{grid-template-columns:repeat(auto-fit,minmax(min(100%,9.6rem),1fr))}
    .qb-model{min-width:0;border:1px solid #c9d2e1;border-radius:11px;padding:clamp(.72rem,1.8vw,1.1rem);background:#f5f7fb}
    .qb-model.qb-quant{border-color:#b6c0f2;background:#eef1ff}.qb-model h3{font-size:1rem;color:#3f4e68}.qb-model.qb-quant h3{color:#293fb2}
    .qb-lab .qb-model p{margin-top:.34rem;font-size:.94rem}
    .qb-stats{margin-top:.95rem;border-top:1px solid #d4dcec;padding-top:.68rem;font-variant-numeric:tabular-nums}
    .qb-stat-label,.qb-count{display:block;font-size:.9rem;color:#46536f}.qb-chance{display:block;color:var(--qc);font-size:clamp(1.5rem,3.5vw,2.2rem);line-height:1.3;letter-spacing:-.04em}.qb-quant .qb-chance{color:var(--qq)}
    .qb-meter{height:.52rem;position:relative;background:#d9dfed;border-radius:20px;display:block;margin:.55rem .12rem .7rem}
    .qb-meter i{height:100%;display:block;background:var(--qc);border-radius:inherit}.qb-quant .qb-meter i{background:var(--qq)}
    .qb-meter b{position:absolute;top:-3px;bottom:-3px;width:2px;transform:translateX(-50%);background:#182039;box-shadow:0 0 0 1px #fff}
    .qb-target{font-weight:750;color:var(--qi)}.qb-baseline{font-weight:700;display:block;color:#313e5c;font-size:.92rem}
    .qb-previous{display:block;color:#495775;font-size:.86rem;margin-top:.2rem}
    .qb-lab .qb-legend{border-left:3px solid #697395;padding-left:.65rem;margin-top:.7rem;color:#46536f;font-size:.89rem}
    .qb-chance[data-empty]{color:#58627b}
    .qb-lab .qb-acts{align-items:stretch}.qb-lab .qb-acts .qb-batch{border-color:#8495de;color:#253996}.qb-lab .qb-acts .qb-clear{font-size:.87rem}
    .qb-acts{margin-top:1rem}.qb-lab .qb-samples{margin:.42rem 0;color:#46536f;font-size:.92rem}
    .qb-observe{background:#f0f2fd;border-radius:.65rem;padding:.8rem .95rem;margin:1rem 0;color:#273660}.qb-observe .qb-next{margin-top:.32rem;color:#485573;font-size:.96rem}
    .qb-details{border-top:1px solid var(--ql);margin:.6rem 0 0;padding:.14rem 0}.qb-details summary{color:#33415f;font-size:.95rem;font-weight:700;cursor:pointer;padding:.7rem 0}
    .qb-details p,.qb-details a{font-size:.93rem;color:#46536f}.qb-details p{margin:.53rem 0}.qb-details a{text-decoration:underline;text-underline-offset:3px}
    .qb-circuit{gap:.35rem;color:#34415c;font-size:.9rem}.qb-gate{border:1px solid #c9d2e0;background:#fff;border-radius:.25rem;padding:.14rem .42rem}
    .qb-list{width:100%;margin:.5rem 0 .7rem;border:1px solid var(--ql);border-collapse:collapse;table-layout:fixed;font-variant-numeric:tabular-nums}
    .qb-list th,.qb-list td{font-size:.91rem;vertical-align:top;text-align:left;padding:.4rem .58rem;border-bottom:1px solid #d9e0ec}
    .qb-list thead th{background:#edf0f7;color:#24334d}.qb-list th:first-child{width:25%}.qb-list td small{display:block;font-size:.8rem;color:#455471}
    .qb-list td strong{color:#34435e}.qb-list td:last-child strong{color:#293fb2}
    @media(max-width:580px){.qb-setup{padding:.8rem}.qb-lab button{padding:.48rem .6rem}.qb-compare{gap:.4rem}.qb-model{padding:.65rem .58rem}.qb-lab .qb-model p{font-size:.89rem}.qb-list th,.qb-list td{padding:.33rem .25rem}.qb-list td small{font-size:.75rem}.qb-stat-label,.qb-count{font-size:.85rem}}
  </style>`;

  function button(action,value,label,extra='') {
    return `<button type="button" class="${extra}" data-qb="${action}" data-value="${value}">${label}</button>`;
  }

  window.Labs = window.Labs || {};
  window.Labs.qubit = function (root) {
    root.innerHTML = css + `<section class="qb-lab" aria-label="1~4큐비트 실험대">

      <div class="qb-setup"><div class="qb-controls">
      <fieldset class="qb-field"><legend>큐비트 수</legend><div class="qb-choices">${[1,2,3,4].map(n=>button('count',n,n+'개','qb-number')).join('')}</div></fieldset>
      <fieldset class="qb-field"><legend>비교할 실험</legend><div class="qb-choices">${button('mode','spread','동전과 중첩')}${button('mode','phase','부호와 간섭')}${button('mode','linked','함께 움직이는 얽힘')}</div></fieldset></div>
      <p class="qb-capacity" data-field="capacity"></p>
      <fieldset class="qb-field qb-extra" data-section="phase" hidden><legend>첫 자리가 1일 때</legend><div class="qb-choices">${button('mark','off','표시 없이')}${button('mark','on','표시 남기기')}</div></fieldset>
      <fieldset class="qb-field qb-extra" data-section="read" hidden><legend>읽는 방법</legend><div class="qb-choices">${button('read','direct','바로 측정')}${button('read','undo','다시 합쳐 측정')}</div></fieldset></div>
      <section class="qb-observe" aria-live="polite" data-field="task"></section>
      <p data-field="challengeLog" role="status"></p>
      <div class="qb-acts">${button('shots',1,'각각 1회 측정','qb-run')}${button('shots',10,'각각 10회 측정','qb-batch')}${button('shots',100,'각각 100회 측정','qb-batch')}${button('shots',1000,'각각 1,000회 측정','qb-batch')}${button('clear',0,'측정 기록 지우기','qb-clear')}</div>
      <p class="qb-samples" data-field="shots" aria-live="polite" aria-atomic="true"></p>
      <h2 class="qb-question" data-field="question"></h2>
      <div class="qb-compare">
        <article class="qb-model"><h3>동전으로 준비</h3><p data-field="coin"></p><div class="qb-stats" data-field="controlResult"></div></article>
        <article class="qb-model qb-quant"><h3>큐비트로 준비</h3><p data-field="prepare"></p><div class="qb-stats" data-field="quantumResult"></div></article></div>
      <p class="qb-legend">색 막대는 직접 측정한 비율, 세로 눈금은 이론 확률입니다.</p>
      <div class="qb-observe"><p data-field="observation"></p><p class="qb-next" data-field="next"></p></div>
      <details class="qb-details"><summary>참고사항 · 모든 숫자의 측정 기록</summary><p>현재 조건에서 읽은 모든 결과입니다. 관측 비율은 해당 결과의 횟수를 각 방법의 누적 측정 횟수로 나눈 값입니다.</p><div data-field="chart"></div></details>
      <details class="qb-details"><summary>참고사항 · 회로 기호와 계산 원리</summary><div class="qb-circuit" data-field="gates" aria-label="양자 회로 순서"></div><p>측정 전에는 각 비트열에 진폭이 있습니다. 이 회로에서는 진폭을 제곱해 확률을 구합니다. H(아다마르)는 두 진폭의 합과 차를 만들고, Z는 1의 진폭 부호를 바꿉니다. CNOT은 제어 비트가 1일 때 대상 비트를 뒤집습니다. 큐비트가 n개이면 가능한 비트열은 2의 n제곱 개입니다.</p><p>동전 쪽에서는 확정된 비트열을 무작위로 하나 준비한 뒤 큐비트 쪽과 같은 읽기 회로를 적용합니다. 각각의 확률을 평균해서 전체 분포를 구합니다. 모든 측정은 매번 새로 준비한 상태에서 이루어집니다.</p><a target="_blank" rel="noopener noreferrer" href="https://quantum.cloud.ibm.com/learning/en/courses/basics-of-quantum-information/single-systems/quantum-information">IBM Quantum Learning · 양자 상태와 측정</a></details></section>`;
    const panel = root.querySelector('.qb-lab');
    const field = name => panel.querySelector('[data-field="'+name+'"]');
    const ctl = (name, value) => panel.querySelector('[data-qb="'+name+'"][data-value="'+value+'"]');
    let n = 1, mode = 'phase', inverse = false, marked = true, shots = 0, completed = false;
    let dist, results, target = 0, recent = '', previous = null;
    let revision = 0, tutor, task, challenge = '';
    const tried = new Set();

    function controlOutcome(index) {
      return n === 1 && mode === 'spread' ? face(index) : bitstring(index,n);
    }

    function showSamples() {
      const size = 2 ** n;
      const word = bitstring(target,n);
      const totals = number(shots);
      const controlRate = frequency(results.control[target],shots);
      const quantumRate = frequency(results.quantum[target],shots);
      field('shots').textContent = shots
        ? `각각 누적 ${totals}회 · 최근 결과 ${recent}. 관측 비율은 동전 ${controlOutcome(target)} ${controlRate}, 큐비트 ${word} ${quantumRate}입니다.`
        : '아직 측정하지 않았습니다. 측정 버튼을 누르면 관측 비율이 표시됩니다.';
      ctl('clear',0).disabled = shots === 0;
      for (const side of ['control','quantum']) {
        const outcome = side === 'control' ? controlOutcome(target) : word;
        const theory = percent(dist[side][target]);
        const hits = results[side][target];
        const rate = frequency(hits,shots);
        const prior = previous && previous.shots ? `<span class="qb-previous">직전 ${number(previous.shots)}회 누적 관측 ${frequency(previous[side],previous.shots)}</span>` : '';
        const count = shots ? `누적 ${totals}회 중 ${number(hits)}회` : '0회 측정 · 관측값 없음';
        field(side+'Result').innerHTML = `<span class="qb-stat-label"><b class="qb-target">${outcome}</b> 관측 비율</span><strong class="qb-chance" ${shots?'':'data-empty'}>${rate}</strong><span class="qb-count">${count}</span><span class="qb-meter" aria-hidden="true"><i style="width:${shots ? rate : '0%'}"></i><b style="left:${theory}"></b></span><span class="qb-baseline">이론 확률 ${theory}</span>${prior}`;
      }
      const reading = inverse ? (mode === 'linked' ? '되감아 측정하면' : '다시 합쳐 측정하면') : '바로 측정하면';
      const measured = shots
        ? ` 각각 ${totals}회 측정한 관측값은 동전 ${number(results.control[target])}회(${controlRate}), 큐비트 ${number(results.quantum[target])}회(${quantumRate})입니다.`
        : ' 이 조건의 측정 기록은 아직 없습니다.';
      root.dispatchEvent(new CustomEvent('labresult',{bubbles:true,detail:{
        label:`${n}큐비트 · ${ctl('mode',mode).textContent}`,
        text:`${task.title} 동전 · ${task.classic}, 큐비트 · ${task.quantum}. ${task.detail} ${challenge} 별도로 고정한 조건${mode === 'phase' ? (marked ? '(표시 있음)' : '(표시 없음)') : ''}에서 ${reading} ${word}의 이론 확률은 동전 ${percent(dist.control[target])}, 큐비트 ${percent(dist.quantum[target])}입니다.${measured}`
      }}));
      const cell = (side,i) => {
        const hits = results[side][i];
        return `<td><strong>${frequency(hits,shots)}</strong><small>${shots ? number(hits)+' / '+totals+'회' : '0회 측정'}</small><small>이론 ${percent(dist[side][i])}</small></td>`;
      };
      const rows = Array.from({length:size}, (_,i) => `<tr><th scope="row">${controlOutcome(i)}</th>${cell('control',i)}${cell('quantum',i)}</tr>`).join('');
      field('chart').innerHTML = '<table class="qb-list" aria-label="비트열별 관측 비율, 횟수, 이론 확률"><thead><tr><th scope="col">결과</th><th scope="col">동전으로 준비</th><th scope="col">큐비트로 준비</th></tr></thead><tbody>'+rows+'</tbody></table>';
      tutor?.refresh();
    }

    function render() {
      revision++;
      const size = 2 ** n, guide = lesson(n,mode,inverse,marked);
      target = guide.target;
      dist = distributions(n,mode,inverse,marked);
      results = {control:Array(size).fill(0),quantum:Array(size).fill(0)};
      shots = 0; recent = ''; previous = null;
      for (const b of panel.querySelectorAll('[data-qb]')) {
        const {qb,value} = b.dataset;
        if (qb==='count') b.setAttribute('aria-pressed',String(+value===n));
        if (qb==='mode') b.setAttribute('aria-pressed',String(value===mode));
        if (qb==='mark') b.setAttribute('aria-pressed',String((value==='on')===marked));
        if (qb==='read') b.setAttribute('aria-pressed',String((value==='undo')===inverse));
      }
      ctl('mode','linked').disabled = n===1;
      panel.querySelector('[data-section="phase"]').hidden = mode!=='phase';
      panel.querySelector('[data-section="read"]').hidden = mode==='spread';
      ctl('read','undo').textContent = mode==='linked'?'회로를 되감아 측정':'다시 합쳐 측정';
      task = readoutTask(n,mode,inverse,marked);
      challenge = '';
      field('challengeLog').textContent = '';
      field('task').innerHTML = `<h3>${task.title}</h3><p>${task.metric}</p><div class="qb-compare${mode==='phase'?' qb-three':''}"><div class="qb-model"><h3>동전 혼합</h3><strong>${task.classic}</strong></div><div class="qb-model qb-quant"><h3>이상적 큐비트</h3><strong>${task.quantum}</strong></div>${mode==='phase' ? '<div class="qb-model"><h3>별도 고전 비트</h3><strong>기록한 값 그대로 판독</strong></div>' : ''}</div><p>${task.detail}</p>${mode === 'phase' ? button('challenge',1,'숨긴 표시 한 번 읽기','qb-batch') : ''}`;
      field('capacity').textContent = '큐비트 '+n+'개 · 가능한 숫자 조합 '+size+'개'+(n===1?' · 얽힘 실험은 2개부터 열립니다.':'');
      field('question').textContent = guide.question; field('coin').textContent = guide.coin; field('prepare').textContent = guide.prepare;
      field('gates').innerHTML = '<strong>양자 회로</strong> '+guide.gates.map(g=>'<span class="qb-gate">'+g+'</span>').join('<span class="qb-sep" aria-hidden="true">›</span>');
      field('observation').textContent = guide.read; field('next').textContent = guide.tryNext;
      showSamples();
    }

    function measure(count) {
      previous = {shots, control:results.control[target], quantum:results.quantum[target]};
      let a, q;
      for (let i=0;i<count;i++) {
        a=sample(dist.control); q=sample(dist.quantum);
        results.control[a]++; results.quantum[q]++;
      }
      shots+=count;
      recent='동전 '+controlOutcome(a)+' / 큐비트 '+bitstring(q,n);
      showSamples();
      const setting = [n,mode,mode === 'phase' && marked].join('/');
      tried.add(setting + '/' + inverse);
      const comparedSampleSizes = n === 1 && mode === 'spread' && previous.shots > 0 && shots >= 10;
      const comparedReadings = mode !== 'spread' && tried.has(setting+'/true') && tried.has(setting+'/false');
      if (!completed && (comparedSampleSizes || comparedReadings)) {
        completed=true;root.dispatchEvent(new CustomEvent('labcomplete',{bubbles:true}));
      }
    }

    panel.addEventListener('click', event => {
      const b = event.target.closest('button[data-qb]');
      if (!b || b.disabled) return;
      const {qb,value} = b.dataset;
      if (qb==='challenge') {
        const trial = readChallenge(n,inverse);
        const label = bit => bit ? '있음' : '없음';
        const read = index => {
          const answer = Number(Boolean(index & (2 ** (n - 1))));
          return bitstring(index,n)+' → '+label(answer)+' ('+(answer === trial.hidden ? '맞음' : '틀림')+')';
        };
        challenge = '숨긴 표시 '+label(trial.hidden)+' · 동전 '+read(trial.control)+' · 큐비트 '+read(trial.quantum)+' · 별도 고전 비트 '+trial.storedBit+' → '+label(trial.storedBit)+' (맞음).';
        field('challengeLog').textContent = challenge;
        showSamples();
        tried.add('challenge/'+inverse);
        if (!completed && tried.has('challenge/true') && tried.has('challenge/false')) {
          completed = true;
          root.dispatchEvent(new CustomEvent('labcomplete',{bubbles:true}));
        }
        return;
      }
      if (qb==='shots') {measure(Number(value));return;}
      if (qb==='clear') {render();return;}
      if (b.getAttribute('aria-pressed')==='true') return;
      if (qb==='count') {
        n=Number(value);
        if (n===1 && mode==='linked') {mode='spread'; inverse=false;}
      }
      if (qb==='mode') {mode=value;inverse=false;}
      if (qb==='read') inverse=value==='undo';
      if (qb==='mark') marked=value==='on';
      render();
      field('shots').textContent = '조건을 바꿔 측정 횟수가 0회로 돌아갔습니다. 새 조건에서 다시 측정해 보세요.';
    });
    render();
    if (window.QPlayTutor && window.QPlayQubitTutor) {
      const source = window.QPlayQubitTutor({
        read:() => ({n,mode,inverse,marked,shots,revision,dist,results}),
        distributions, measure,
        applySettings:settings => {
          ({n,mode,inverse,marked} = settings);
          render();
        }
      });
      tutor = window.QPlayTutor.mount(root,source);
    }
  };
})();
