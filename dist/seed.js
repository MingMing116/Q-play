(() => {
  'use strict';

  const bags = [
    { id: 'A', marks: [1, 2, 3, 4], tint: '#d4b789', ink: '#4f603b' },
    { id: 'B', marks: [1, 2, 5, 6], tint: '#d4b181', ink: '#825b3b' },
    { id: 'C', marks: [3, 4, 5, 6], tint: '#d8bf97', ink: '#53604c' },
    { id: 'D', marks: [1, 3, 5], tint: '#d7bb98', ink: '#765a4f' },
    { id: 'E', marks: [2, 4, 6], tint: '#d7b67e', ink: '#726638' },
    { id: 'F', marks: [1, 2, 7], tint: '#cfab84', ink: '#725342' }
  ];
  const marks = [1, 2, 3, 4, 5, 6, 7];
  const bagLimit = 3;
  const byId = new Map(bags.map(bag => [bag.id, bag]));

  function counts(ids) {
    const copies = Array(8).fill(0);
    ids.forEach(id => byId.get(id).marks.forEach(mark => copies[mark]++));
    return copies;
  }
  function richness(ids) {
    return counts(ids).filter(n => n > 0).length;
  }
  function score(ids) {
    return {
      ids,
      all: richness(ids),
      secure: Math.min(...ids.map(id => richness(ids.filter(other => other !== id))))
    };
  }

  const combinations = [];
  for (let a = 0; a < bags.length; a++) {
    for (let b = a + 1; b < bags.length; b++) {
      for (let c = b + 1; c < bags.length; c++) {
        combinations.push(score([bags[a].id, bags[b].id, bags[c].id]));
      }
    }
  }
  const broad = [...combinations].sort((a, b) => b.all - a.all || b.secure - a.secure)[0];
  const secure = [...combinations].sort((a, b) => b.secure - a.secure || b.all - a.all)[0];

  const goals = {
    all: { label:'처음에 7종 확보', threshold:7 },
    secure: { label:'어느 한 봉지를 잃어도 6종 확보', threshold:6 }
  };
  const roundOptions = [0,1,2,3,4,5];
  function seedSearch(goal, rounds) {
    const mask = Array.from({length:32}, (_,i) => i < combinations.length && combinations[i][goal] >= goals[goal].threshold);
    const probabilities = window.QPlaySim.grover(mask, rounds);
    const hits = combinations.filter((_,i) => mask[i]);
    const targetProbability = probabilities.reduce((sum,p,i) => sum + (mask[i] ? p : 0), 0);
    const totalScore = combinations.reduce((sum,row) => sum + row[goal], 0);
    const expected = combinations.reduce((sum,row,i) => sum + row[goal] * probabilities[i], 0);
    return {
      hits, probabilities, targetProbability, expected,
      uniformValid:totalScore / combinations.length, uniformRegisters:totalScore / probabilities.length
    };
  }
  // State-vector arithmetic can put an exact half-tenth just below its rounding boundary.
  const percent = p => (Math.round(p*1000 + 1e-10)/10).toFixed(1) + '%';

  const css = `
.sd-lab { --sd-ink: #19233e; --sd-mute: #4b5870; --sd-rule: #d3dbe8; --sd-surface: #ffffff; color: var(--sd-ink); line-height: 1.5; font-size: 1rem; }
.sd-lab *, .sd-lab *::before, .sd-lab *::after { box-sizing: border-box; }
.sd-lab button { appearance:none; cursor:pointer; font:inherit; letter-spacing:inherit; text-align:inherit; }
.sd-lab button:focus-visible, .sd-lab summary:focus-visible { outline:3px solid #c94e18; outline-offset:3px; }
.sd-lab [hidden] { display:none !important; }
.sd-lab h3,.sd-lab h4,.sd-lab p { margin:0; }
.sd-lab .sd-intro { color:var(--sd-mute); margin:0 0 18px; font-size:1rem; }
.sd-lab .sd-head { display:flex; flex-wrap:wrap; gap:8px; align-items:center; justify-content:space-between; margin-bottom:9px; }
.sd-lab .sd-head h3,.sd-lab .sd-result h3 { font-size:1.08rem; font-weight:750; line-height:1.4; }
.sd-lab .sd-limit { font-variant-numeric:tabular-nums; border:1px solid #c6cee4; background:#f0f2ff; color:#33438f; font-size:.85rem; padding:3px 10px; border-radius:30px; }
.sd-lab .sd-packets { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:9px; }
.sd-lab .sd-packet { --bag:#d2b688; --ink:#5d573e; display:grid; grid-template-columns:47px 1fr; align-items:center; gap:10px; width:100%; min-height:79px; padding:10px 9px; background:var(--sd-surface); color:var(--sd-ink); border:1px solid var(--sd-rule); border-radius:8px; position:relative; transition:background .12s, border-color .12s; }
.sd-lab .sd-packet:hover { border-color:#7686c6; background:#f1f3fd; }
.sd-lab .sd-packet[aria-pressed=true] { border-color:#3751db; background:#edf0ff; box-shadow:inset 0 0 0 1px #3751db; }
.sd-lab .sd-packet.sd-removed { border-style:dashed; border-color:#aa502e; background:#fff2ea; box-shadow:inset 0 0 0 1px transparent; }
.sd-lab .sd-bag-art { width:43px; height:53px; display:block; position:relative; border-radius:2px 2px 3px 3px; transform:rotate(-4deg); color:var(--ink); background:linear-gradient(100deg, #f2deb36e, transparent 21%, transparent 81%, #69462530),var(--bag); border:1px solid #785d3775; box-shadow:1px 2px 1px #553e1f1e; }
.sd-lab .sd-bag-art::before { content:""; position:absolute; left:-1px; right:-1px; top:-1px; height:9px; background:linear-gradient(180deg,#b59a6c,#c3a579); border-bottom:1px solid #7763468f; border-radius:2px 2px 0 0; }
.sd-lab .sd-bag-art::after { content:""; position:absolute; left:3px; right:3px; bottom:3px; border-bottom:1px dashed #745a354a; }
.sd-lab .sd-seed { position:absolute; top:19px; left:13px; width:15px; height:22px; border:1.6px solid currentColor; border-radius:65% 40% 62% 43%; transform:rotate(25deg); }
.sd-lab .sd-seed::after { content:""; position:absolute; width:7px; height:10px; top:4px; left:2px; border-right:1px solid currentColor; border-radius:50%; transform:rotate(-8deg); }
.sd-lab .sd-packet-text { display:block; min-width:0; }
.sd-lab .sd-packet-name { display:block; font-size:.98rem; color:var(--sd-ink); font-weight:720; }
.sd-lab .sd-packet-marks { display:block; font-size:.8rem; color:var(--sd-mute); line-height:1.4; margin-top:4px; word-break:normal; }
.sd-lab .sd-selected-sign { position:absolute; right:5px; top:4px; line-height:1; font-size:.8rem; font-weight:bold; color:#304bc3; }
.sd-lab .sd-lossbox { margin-top:14px; padding:13px 14px; border:1px dashed #c2cbe1; border-radius:8px; background:#f6f7fc; }
.sd-lab .sd-lossbox h4 { font-size:.95rem; font-weight:720; margin-bottom:4px; }
.sd-lab .sd-help { color:var(--sd-mute); font-size:.9rem; }
.sd-lab .sd-choices { display:flex; gap:6px; flex-wrap:wrap; margin-top:6px; }
.sd-lab .sd-choice,.sd-lab .sd-action { display:inline-flex; justify-content:center; align-items:center; min-height:44px; padding:6px 12px; border:1px solid #bdc7da; background:#ffffff; color:#29344d; border-radius:6px; font-size:.9rem; font-weight:650; }
.sd-lab .sd-choice[aria-pressed=true] { color:#84391e; border-color:#bc7156; background:#ffeadc; }
.sd-lab .sd-action:hover,.sd-lab .sd-choice:hover { border-color:#6a7bc0; }
.sd-lab .sd-result { margin-top:16px; border-top:1px solid var(--sd-rule); padding:15px 0 0; }
.sd-lab .sd-summary { display:flex; flex-wrap:wrap; gap:3px 10px; color:#495670; font-variant-numeric:tabular-nums; font-size:.95rem; margin-top:5px; }
.sd-lab .sd-summary strong { color:#1d2945; font-size:1.05rem; }
.sd-lab .sd-tray { display:grid; gap:5px; grid-template-columns:repeat(7,minmax(0,1fr)); margin:10px 0 7px; }
.sd-lab .sd-marker { text-align:center; color:#5b6678; background:#f4f5f8; border:1px solid #d5dce6; border-radius:5px; padding:5px 1px; font-size:.8rem; line-height:1.4; }
.sd-lab .sd-marker b { display:block; font-size:.85rem; }
.sd-lab .sd-marker.sd-single { color:#3a4893; background:#edf0ff; border-color:#bcc6fa; }
.sd-lab .sd-marker.sd-backed { color:#fff; background:#374eaf; border-color:#374eaf; }
.sd-lab .sd-marker.sd-gone { color:#823b23; border-color:#bd8d6d; background:#fff0e6; border-style:dashed; }
.sd-lab .sd-feedback { font-size:.92rem; min-height:1.45em; color:#47516a; }
.sd-lab .sd-tools { display:flex; align-items:center; flex-wrap:wrap; gap:8px; margin-top:13px; }
.sd-lab .sd-clear { border:0; background:transparent; color:#505d72; padding:7px; min-height:44px; text-decoration:underline; text-underline-offset:3px; font-size:.9rem; }
.sd-lab .sd-solutions { padding:10px 0 4px; }
.sd-lab .sd-solutions p { font-size:.9rem; color:var(--sd-mute); }
.sd-lab .sd-solutions .sd-choices { margin-top:8px; }
.sd-lab .sd-study { border-top:1px solid var(--sd-rule); margin:15px 0 0; padding-top:10px; color:var(--sd-mute); font-size:.91rem; }
.sd-lab .sd-study summary { color:var(--sd-ink); cursor:pointer; font-weight:680; padding:4px 0; }
.sd-lab .sd-study p { margin:6px 0 0; }
.sd-engine{padding:clamp(14px,2vw,22px);margin-bottom:18px;border-radius:10px;background:#f7f8fd;border:1px solid #d2d9e9}
.sd-engine h3{font-size:1.13rem}.sd-engine label{display:grid;gap:3px;font-size:.9rem;color:#344361;font-weight:670}
.sd-settings,.sd-scoregrid{display:flex;gap:10px 16px;flex-wrap:wrap;margin:11px 0}
.sd-engine select{min-height:44px;max-width:100%;padding:4px 8px;border-radius:5px;color:#23314a;border:1px solid #b8c4d5;background:#fff}
.sd-scoregrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.sd-scoregrid>div{padding:8px 10px;border-left:3px solid #6b7b92;background:#ffffff;color:#48536a}
.sd-scoregrid small,.sd-scoregrid strong{display:block}.sd-scoregrid strong{font-size:1.25rem;font-variant-numeric:tabular-nums;color:#233553}
.sd-engine .sd-line{font-weight:650}.sd-engine .sd-sample{margin-top:8px}.sd-engine details{margin-top:9px;font-size:.9rem;color:#43516c}.sd-engine summary{cursor:pointer}
.sd-engine .sd-scoregrid>div{border:1px solid #d4dceb;border-radius:9px;padding:10px 14px;background:#f4f6fa}
.sd-engine .sd-scoregrid>div:last-child{background:#edf0ff;border-color:#b6c1f3}
.sd-engine .sd-scoregrid small{font-size:.9rem}.sd-engine .sd-scoregrid strong{font-size:clamp(1.5rem,3vw,2rem);letter-spacing:-.04em;color:#50617f}
.sd-engine .sd-scoregrid>div:last-child strong{color:#3751db}.sd-lab .sd-sample{color:white;background:#3751db;border-color:#3751db}
.sd-lab .sd-sample:hover{background:#2d3eaf}.sd-lab .sd-study{margin-top:12px}.sd-lab .sd-study summary{padding:9px 0}
.sd-lab .sd-sampled:not(:empty){font-weight:660;color:#304182;margin:9px 0 0}
.sd-lab select:focus-visible{outline:3px solid #c94e18;outline-offset:3px}.sd-lab .sd-presets{margin:8px 0}
.sd-lab .sd-settings select{min-height:44px;font:inherit;font-weight:550}.sd-lab .sd-packet-marks{font-size:.88rem}
@media(max-width:600px){.sd-scoregrid{grid-template-columns:1fr}.sd-scoregrid>div{display:flex;align-items:center;justify-content:space-between;gap:6px}.sd-scoregrid strong{font-size:1.08rem}}
@media (max-width:660px) {
  .sd-lab .sd-packets { grid-template-columns:repeat(2,minmax(0,1fr)); }
  .sd-lab .sd-packet { gap:7px; grid-template-columns:38px 1fr; }
  .sd-lab .sd-bag-art { width:36px; height:45px; }
  .sd-lab .sd-seed { left:10px; top:15px; }
}
@media (max-width:410px) {
  .sd-lab .sd-tray { grid-template-columns:repeat(4,minmax(0,1fr)); }
  .sd-lab .sd-packet { padding:9px 6px; min-height:76px; }
  .sd-lab .sd-packet-marks { font-size:.84rem; }
}
`;

  window.Labs = window.Labs || {};
  window.Labs.seed = function mountSeed(root) {
    let selected = [];
    let lost = null;
    let completed = false;
    let comparison = false;
    let notice = '';
    let goal = 'secure', rounds = 1, sampled = '';
    let tutor;
    root.innerHTML = `<style>${css}</style><div class="sd-lab">
      <section class="sd-engine"><h3>봉지 세 개로 몇 종류를 지킬 수 있을까요?</h3>
      <p>여섯 봉지 중 세 봉지를 보관하면 20가지 조합이 생깁니다. 먼저 20개를 모두 채점해 목표에 맞는 조합을 표시해 둡니다. 그 표시를 사용한 회로와 균등하게 뽑은 조합이 남기는 변이를 비교하세요.</p>
      <div class="sd-settings"><label>보존 목표<select data-sd-goal><option value="secure">한 봉지를 잃어도 6종 남기기</option><option value="all">처음에 7종 모두 담기</option></select></label>
      <label>목표 조합을 강조하는 횟수<select data-sd-rounds>${roundOptions.map(n=>`<option value="${n}" ${n===1?'selected':''}>${n}회${n===0?' · 강조하지 않음':''}</option>`).join('')}</select></label></div>
      <div class="sd-engine-results" aria-live="polite"></div>
      <button class="sd-action" type="button" data-cmd="exact">고전 최적 조합 가져오기</button>
      <button class="sd-action sd-sample" type="button" data-cmd="sample">양자 방식으로 세 봉지 뽑기</button>
      <p class="sd-sampled" role="status"></p></section>
      <div class="sd-head"><h3>뽑은 조합을 직접 시험해 보세요</h3><span class="sd-limit"></span></div>
      <p class="sd-intro">V1~V7은 보관할 유전 변이 일곱 종류예요. 원하는 봉지 세 개를 직접 골라도 좋아요.</p>
      <div class="sd-packets" role="group" aria-label="보관할 씨앗 봉지">
      ${bags.map(bag => `<button type="button" data-bag="${bag.id}" aria-pressed="false" class="sd-packet" style="--bag:${bag.tint};--ink:${bag.ink}"><i class="sd-bag-art" aria-hidden="true"><i class="sd-seed"></i></i><span class="sd-packet-text"><b class="sd-packet-name">${bag.id} 봉지</b><span class="sd-packet-marks">${bag.marks.map(n => 'V' + n).join(' · ')}</span></span><span class="sd-selected-sign" aria-hidden="true"></span></button>`).join('')}
      </div>
      <div class="sd-lossbox"><h4>어느 봉지를 잃어버렸나요?</h4><p class="sd-help"></p><div class="sd-choices sd-loss-choices" role="group" aria-label="잃어버릴 봉지 선택"></div></div>
      <div class="sd-result"><h3>남은 유전 변이</h3><div class="sd-summary"></div><div class="sd-tray" role="list" aria-label="유전 변이별 보존 상태"></div><p class="sd-feedback" role="status" aria-live="polite" aria-atomic="true"></p></div>
      <div class="sd-tools"><button type="button" class="sd-action" data-cmd="compare" aria-expanded="false">두 보존 전략 비교</button><button type="button" class="sd-clear" data-cmd="clear">처음부터</button></div>
      <div class="sd-solutions" hidden><p>가능한 20가지 조합을 모두 계산했어요. 같은 세 봉지라도 목표에 따라 최선의 선택이 달라져요.</p><div class="sd-choices"><button type="button" class="sd-choice" data-cmd="wide"></button><button type="button" class="sd-choice" data-cmd="secure"></button></div></div>
      <details class="sd-study"><summary>참고사항 · 조합과 확률을 계산하는 방법</summary>
      <p data-sd-math></p><p data-sd-sweep></p><p>고전 무작위 선택은 보관 가능한 20개 조합 중에서 뽑습니다. 양자 회로는 5큐비트의 32개 번호에서 출발해요. 20개는 실제 조합이고 12개는 빈 번호예요. 목표에 맞는 번호의 위상을 뒤집고 전체 진폭을 평균에 대해 반사합니다. 확률은 진폭을 제곱한 값입니다.</p><p>강조를 반복할수록 성공 확률은 오르기도, 내려가기도 합니다. 실제 탐색에는 후보를 받아 목표 충족 여부를 계산하는 판정 연산이 필요합니다. 화면에서는 20개 조합을 먼저 모두 채점해 판정표를 만듭니다. 실행 시간과 판정 연산을 만드는 비용은 별도입니다.</p></details>
      <details class="sd-study"><summary>참고사항 · 실제 콩 종자은행 연구</summary><p>이 체험의 여섯 봉지는 교육용 예시예요. 실제 연구에서는 재배콩 18,117자원에서 1~4개 자원에만 관측된 희귀 변이 180개를 분석했어요.</p><p>모든 변이를 한 번 이상 담는 최소는 <strong>60자원</strong>이었어요. 둘 이상에 존재하는 변이를 두 자원씩, 한 자원에만 있는 변이를 한 번씩 담으려면 최소 <strong>110자원</strong>이 필요했어요. 이 값은 고전 정수최적화로 계산했어요.</p></details>
    </div>`;
    const lab = root.querySelector('.sd-lab');
    const q = selector => lab.querySelector(selector);
    const lossChoices = q('.sd-loss-choices');

    function render() {
      const trial = seedSearch(goal, rounds);
      const validBaseline = trial.hits.length / combinations.length;
      const base = trial.hits.length / 32;
      const optimum = goal === 'secure' ? secure : broad;
      const {uniformValid, uniformRegisters, expected} = trial;
      const series = roundOptions.map(k => k === rounds ? trial.expected : seedSearch(goal,k).expected);
      const peak = series.indexOf(Math.max(...series));
      const expectedText = (optimum[goal] - expected > 1e-9 && optimum[goal].toFixed(2) === expected.toFixed(2)) ? expected.toFixed(4) : expected.toFixed(2);
      const outcome = goal === 'secure' ? '한 봉지를 잃는 최악의 경우에 남는 변이' : '처음 확보하는 변이';
      const task = `${outcome} 수는 고전 전수 최적 ${optimum.ids.join('·')}에서 ${optimum[goal]}종, 회로 ${rounds}회 강조 후 한 번 출력의 기댓값 ${expectedText}종입니다. 실제 20조합 균등 추출은 ${uniformValid.toFixed(2)}종, 빈 번호를 포함한 32번호 균등 추출은 ${uniformRegisters.toFixed(2)}종입니다. 0~5회 중 이 목표의 기대 종류 수가 가장 높은 횟수는 ${peak}회입니다.`;
      const start = `빈 번호 12개까지 포함한 회로의 출발점은 32개 중 ${trial.hits.length}개(${percent(base)})예요.`;
      const selectedIndex = selected.length===bagLimit ? combinations.findIndex(row=>row.ids.join('')===selected.join('')) : -1;
      const myResult = selectedIndex<0 ? '' : `<p><b>선택한 조합 ${selected.join('·')}</b>은 처음에 ${combinations[selectedIndex].all}종을 담아요. 한 봉지를 잃으면 최소 ${combinations[selectedIndex].secure}종이 남아 현재 목표를 ${combinations[selectedIndex][goal]>=goals[goal].threshold?'충족해요':'채우지 못해요'}.</p>`;
      const exact = trial.hits.map(x=>x.ids.join('')).join(', ');
      q('.sd-engine-results').innerHTML = `<h4>${outcome}</h4><div class="sd-scoregrid"><div><small>고전 · 20개 전수 검사의 최적값</small><strong>${optimum[goal]}종</strong><span>${optimum.ids.join('·')} 선택</span></div><div><small>실제 20조합 균등 추출</small><strong>${uniformValid.toFixed(2)}종</strong><span>유효한 봉지 조합만</span></div><div><small>32번호 균등 추출</small><strong>${uniformRegisters.toFixed(2)}종</strong><span>빈 번호는 0종</span></div><div><small>양자 · 한 번 출력의 평균</small><strong>${expectedText}종</strong><span>강조 ${rounds}회</span></div></div>
        <p class="sd-line">회로와 같은 출발 조건은 빈 번호 12개를 포함한 32번호 균등 추출입니다. 0~5회 중 이 목표의 기대 종류 수는 <b>강조 ${peak}회</b>에서 가장 큽니다. 기대 종류 수는 여러 번 뽑은 평균입니다.</p>${myResult}`;
      q('[data-sd-math]').textContent = `20개를 모두 검사해 찾은 조합은 ${exact}입니다. 유효 조합을 무작위로 골라 목표에 도달할 확률은 ${percent(validBaseline)}, 회로가 ${rounds}회 강조한 뒤에는 ${percent(trial.targetProbability)}입니다. ${start}`;
      q('[data-sd-sweep]').textContent = '같은 목표에서 회로가 한 번 뽑는 평균은 ' + series.map((value,k) => k+'회 강조 '+Number(value.toFixed(4))+'종').join(', ') + '입니다.';
      q('.sd-sampled').textContent = sampled;
      const before = counts(selected);
      const after = counts(selected.filter(id => id !== lost));
      const now = after.filter(x => x > 0).length;
      const backed = after.filter(x => x > 1).length;
      const gone = marks.filter(n => before[n] > 0 && after[n] === 0);
      q('.sd-limit').textContent = `${selected.length} / ${bagLimit}봉지`;
      lab.querySelectorAll('[data-bag]').forEach(button => {
        const id = button.dataset.bag;
        button.setAttribute('aria-pressed', String(selected.includes(id)));
        button.classList.toggle('sd-removed', lost === id);
        button.querySelector('.sd-selected-sign').textContent = lost === id ? '−' : selected.includes(id) ? '✓' : '';
      });
      q('.sd-lossbox .sd-help').textContent = selected.length === bagLimit
        ? '아래에서 잃어버릴 봉지를 눌러 보세요. 같은 봉지를 다시 누르면 복원돼요.'
        : `봉지 ${bagLimit - selected.length}개를 더 고르면 시험할 수 있어요.`;
      // Keep the controls for a given selection mounted, so focus survives a loss trial.
      if (lossChoices.dataset.ids !== selected.join('')) {
        lossChoices.innerHTML = selected.length === bagLimit
          ? selected.map(id => `<button type="button" class="sd-choice" data-loss="${id}" aria-pressed="false">${id} 유실</button>`).join('')
          : '';
        lossChoices.dataset.ids = selected.join('');
      }
      lossChoices.hidden = selected.length !== bagLimit;
      lossChoices.querySelectorAll('[data-loss]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.loss === lost)));
      q('.sd-summary').innerHTML = `<span>보존 <strong>${now} / 7종</strong></span><span>두 봉지 이상에 남은 변이 <strong>${backed}종</strong></span>`;
      q('.sd-tray').innerHTML = marks.map(n => {
        const copies = after[n];
        const vanished = gone.includes(n);
        const status = copies ? `${copies}봉지` : vanished ? '유실' : '미보관';
        const style = copies > 1 ? 'sd-backed' : copies === 1 ? 'sd-single' : vanished ? 'sd-gone' : '';
        return `<span role="listitem" class="sd-marker ${style}"><b>V${n}</b>${status}</span>`;
      }).join('');
      let message = '';
      if (lost) {
        const losses = gone.map(n => 'V' + n).join(', ');
        message = gone.length
          ? `${lost} 봉지 유실로 변이 ${gone.length}종(${losses})을 잃었어요. 남은 변이는 ${now}종이에요.`
          : `${lost} 봉지를 잃어도 기존 ${now}종이 모두 남았어요!`;
      } else if (selected.length === bagLimit) {
        message = `현재 ${now}종을 담았어요. 봉지 하나를 잃으면 어떤 변이가 사라질까요?`;
      } else if (selected.length > 0) {
        message = `지금까지 ${now}종을 보존했어요. 이미 담은 변이가 겹치는 봉지도 찾아보세요.`;
      } else {
        message = '봉지를 고르면 변이마다 몇 봉지에 담겼는지 볼 수 있어요.';
      }
      q('.sd-feedback').textContent = notice || message;
      const observed = lost ? ` ${selected.join('·')}에서 ${lost} 봉지를 빼면 ${now}종이 남아요.` : '';
      root.dispatchEvent(new CustomEvent('labresult',{bubbles:true,detail:{
        label:goals[goal].label,
        text:`${task} ${observed || (selectedIndex >= 0 ? "현재 선택 "+selected.join("·")+"에서 "+outcome+"는 "+combinations[selectedIndex][goal]+"종입니다." : "")} 이 모형은 표시할 조합을 미리 채점하며 실행 시간을 비교하지 않습니다.`
      }}));
      q('[data-cmd=compare]').setAttribute('aria-expanded', String(comparison));
      q('.sd-solutions').hidden = !comparison;
      q('[data-cmd=wide]').textContent = `처음 ${broad.all}종 확보 · ${broad.ids.join('·')} 선택`;
      q('[data-cmd=secure]').textContent = `하나 잃어도 ${secure.secure}종 · ${secure.ids.join('·')} 선택`;
      tutor?.refresh();
    }

    lab.addEventListener('change', event => {
      if (event.target.hasAttribute('data-sd-goal')) goal = event.target.value;
      else if (event.target.hasAttribute('data-sd-rounds')) rounds = Number(event.target.value);
      else return;
      sampled = '';
      render();
    });

    lab.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button || !lab.contains(button)) return;
      const { bag, loss, cmd } = button.dataset;
      notice = '';
      if (bag) {
        sampled = '';
        if (selected.includes(bag)) {
          selected = selected.filter(id => id !== bag);
          lost = null;
        } else if (selected.length < bagLimit) {
          selected = [...selected, bag].sort();
          lost = null;
        } else {
          notice = '세 봉지를 모두 골랐어요. 선택한 봉지를 한 번 더 눌러 자리를 비워 주세요.';
        }
      } else if (loss && selected.includes(loss) && selected.length === bagLimit) {
        lost = lost === loss ? null : loss;
      } else if (cmd === 'compare') {
        comparison = !comparison;
      } else if (cmd === 'clear') {
        selected = [];
        lost = null;
        comparison = false;
        goal = 'secure'; rounds = 1; sampled = '';
        q('[data-sd-goal]').value = goal; q('[data-sd-rounds]').value = String(rounds);
      } else if (cmd === 'wide' || cmd === 'secure' || cmd === 'exact') {
        const selectedGoal = cmd === 'exact' ? goal : cmd === 'wide' ? 'all' : 'secure';
        selected = [...(selectedGoal === 'all' ? broad.ids : secure.ids)];
        lost = null;
        sampled = '';
      } else if (cmd === 'sample') {
        const {probabilities} = seedSearch(goal, rounds);
        let draw = Math.random(), i = 0;
        while (i < probabilities.length-1 && draw >= probabilities[i]) draw -= probabilities[i++];
        const pick = combinations[i];
        if (pick) {
          selected = [...pick.ids]; lost = null;
          sampled = `측정한 조합은 ${selected.join('·')}입니다. ${goals[goal].label} 목표를 ${pick[goal] >= goals[goal].threshold ? '충족했어요' : '채우지 못했어요'}. 아래에서 한 봉지를 빼 보세요.`;
        } else {
          selected = []; lost = null;
          sampled = `빈 번호 ${i}가 나왔어요. 다시 뽑거나 아래에서 봉지를 직접 고를 수 있어요.`;
        }
      }
      render();
      if (lost && !completed) {
        completed = true;
        root.dispatchEvent(new CustomEvent('labcomplete', { bubbles: true }));
      }
    });
    render();
    if (window.QPlayTutor && window.QPlaySeedWeatherTutors) {
      tutor = window.QPlayTutor.mount(root, window.QPlaySeedWeatherTutors.seed({
        read: () => ({ids:[...selected], lost, goal, rounds, sampled}),
        bags, marks, goals, combinations, counts, score, seedSearch, percent
      }));
    }
  };
})();
