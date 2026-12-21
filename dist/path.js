(() => {
  'use strict';
  const nPaths = 8;
  const batchSize = 24;
  const observations = ['101', '110', '001'];
  const bases = [['A','G'], ['C','T'], ['G','A']];
  const bits = i => i.toString(2).padStart(3, '0');
  const baseAt = (i, bit) => bit === null ? '＿' : bases[i][Number(bit)];
  const letters = route => Array.from(route, (bit, i) => baseAt(i, bit)).join('·');
  const pct = p => (100 * p).toFixed(1).replace(/\.0$/, '') + '%';
  const matchCount = (a, b) => Array.from(a).reduce((n, bit, i) => n + Number(bit === b[i]), 0);

  function chanceWithoutReplacement(good, queries) {
    let miss = 1;
    for (let j = 0; j < queries; j++) miss *= Math.max(0, nPaths - good - j) / (nPaths - j);
    return 1 - miss;
  }

  function searchCost(good, rounds, qChance) {
    const budget=rounds+1;
    const classicalChance=chanceWithoutReplacement(good,budget);
    let used=0;
    for(let i=0;i<budget;i++) used+=1-chanceWithoutReplacement(good,i);
    return {budget,classicalChance,classical:used/classicalChance,
      quantum:qChance<1e-12?Infinity:budget/qChance,continuous:(nPaths+1)/(good+1)};
  }
  function costText(value) { return Number.isFinite(value)?value.toFixed(2)+'회':'성공 불가'; }
  function costSummary(model,rounds) {
    const cost=searchCost(model.good,rounds,model.qChance);
    return `통과 후보 ${model.good}/8개, 강조 ${rounds}회. 첫 통과를 확인할 때까지 평균 호출은 검사 기록을 기억하는 고전 ${costText(cost.continuous)}, 양자 ${costText(cost.quantum)}입니다. 양자 한 묶음은 표시 ${rounds}회와 최종 확인 1회입니다.`;
  }
  function costPanel(model,rounds) {
    const cost=searchCost(model.good,rounds,model.qChance);
    const winner=Math.abs(cost.continuous-cost.quantum)<1e-9 ? '두 방법의 평균 호출 수가 같습니다.' :
      (cost.quantum<cost.continuous?'그로버 탐색':'검사 기록을 기억하는 고전 탐색')+'의 평균 호출 수가 더 적습니다.';
    return `<h3>같은 판정 장치에서 첫 통과를 확인하기까지</h3><p class="pang-sub">컴퓨터는 단서를 직접 읽을 수 없고, 후보의 통과 여부만 물을 수 있다고 가정합니다. 화면의 단서를 사람이 보고 길을 알아내는 경우는 이 비용에서 제외합니다.</p>
      <div class="pang-scores"><div class="pang-score">고전 · 검사 기록 기억<b>${costText(cost.continuous)}</b><small>이미 검사한 길은 건너뜁니다.</small></div><div class="pang-score">양자 · 그로버 탐색<b>${costText(cost.quantum)}</b><small>표시 ${rounds}회와 최종 확인 1회. 실패하면 다시 시도합니다.</small></div></div>
      <p>${winner}</p><details class="pang-result-detail"><summary>실패한 묶음의 기록을 지우면?</summary><p>고전도 한 묶음에 최대 ${cost.budget}회만 확인하고 실패하면 기록을 지우는 조건에서는 평균 ${costText(cost.classical)}입니다. 위의 고전 탐색은 실패한 후보도 계속 기억합니다.</p></details>`;
  }
  // One marked candidate. The equal superposition spans exactly the valid candidates.
  function smallBranchCost(count) {
    const theta=Math.asin(1/Math.sqrt(count));
    return {classical:(count+1)/2, quantum:2/Math.sin(3*theta)**2};
  }
  function smallBranchText(count) {
    const cost=smallBranchCost(count);
    return `후보 ${count}개 중 정답 하나일 때, 기억형 고전은 평균 ${costText(cost.classical)}, 한 번 강조한 그로버 탐색은 평균 ${costText(cost.quantum)}입니다. ${cost.quantum<cost.classical?'양자가':'고전이'} 평균 ${costText(Math.abs(cost.classical-cost.quantum))} 적게 확인합니다.`;
  }
  function sample(probs) {
    let draw = Math.random();
    let last = 0;
    for (let i = 0; i < probs.length; i++) {
      if (probs[i] > 0) last = i;
      draw -= probs[i];
      if (draw < 0) return i;
    }
    return last;
  }

  function theory(pattern, threshold, rounds) {
    const mask = Array.from({length:nPaths}, (_,i) => matchCount(bits(i), pattern) >= threshold);
    const good = mask.filter(Boolean).length;
    const probabilities = rounds === null ? null : window.QPlaySim.grover(mask, rounds);
    const qChance = probabilities && probabilities.reduce((sum,p,i)=>sum+(mask[i]?p:0),0);
    return {mask, good, probabilities, qChance};
  }

  function runTrial(pattern, threshold, rounds, route) {
    const model = theory(pattern,threshold,rounds);
    const {mask, probabilities} = model;
    const classical = Array(nPaths).fill(0);
    const quantum = Array(nPaths).fill(0);
    let matchedHits=0, classicalCalls=0, quantumCalls=0;
    const budget=rounds+1;
    for (let i = 0; i < batchSize; i++) {
      const pool=Array.from({length:nPaths},(_,i)=>i);
      let checks=0;
      while(pool.length) {
        const index=Math.floor(Math.random()*pool.length);
        checks++;
        if(mask[pool.splice(index,1)[0]]) break;
      }
      classicalCalls+=checks;
      if(checks<=budget) matchedHits++;
      classical[Math.floor(Math.random() * nPaths)]++;
      const firstCandidate=sample(probabilities);
      quantum[firstCandidate]++;
      // Infer the number of independent restarts after a failed first batch.
      const p=model.qChance;
      const extra=mask[firstCandidate] ? 0 : p<=0 ? Infinity :
        1+Math.floor(Math.log1p(-Math.random())/Math.log1p(-p));
      quantumCalls+=budget*(1+extra);
    }
    const markedSum = values => values.reduce((sum, value, i) => sum + (mask[i] ? value : 0), 0);
    return {...model, matchedHits, classicalCalls, quantumCalls, pattern, threshold, rounds, route, matches:matchCount(route,pattern), classical, quantum,
      cHits:markedSum(classical), qHits:markedSum(quantum)};
  }

  const css = `
  .pang{color:#202841;line-height:1.55;min-width:0}.pang *{box-sizing:border-box}.pang h2,.pang h3,.pang p{margin:0}.pang h2{font-size:1.18rem}.pang h3{font-size:1.03rem}.pang [hidden]{display:none!important}
  .pang-board,.pang-results,.pang-history,.pang-notes{border:1px solid #d3d9e8;border-radius:14px;padding:clamp(.8rem,2vw,1.45rem);margin-bottom:.8rem;background:white}
  .pang-board{background:#f4f6ff}.pang label,.pang legend{font-weight:700}.pang fieldset{border:0;margin:0;padding:0}.pang-options{display:grid;grid-template-columns:1fr 1fr;gap:.8rem;margin:.7rem 0}.pang label{display:grid;gap:.25rem;min-width:0}
  .pang select,.pang button{font:inherit}.pang select{max-width:100%;width:100%;background-color:white;border:1px solid #949fb6;border-radius:8px;color:#222d45;min-height:44px;padding:.35rem 1.6rem .35rem .65rem}
  .pang-map{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));border:1px solid #d5dbeb;border-radius:10px;background:white;padding:.5rem .3rem;gap:0}
  .pang-junction{min-width:0;text-align:center}.pang-stage{font-size:.87rem;font-weight:700;color:#4b5570}.pang-branches{position:relative;display:grid;grid-template-rows:1fr 1fr;align-content:space-between;align-items:center;height:112px;gap:14px;padding:0 .12rem;isolation:isolate}
  .pang-branches svg{position:absolute;inset:0;width:100%;height:100%;z-index:-1}.pang-branches path{fill:none;stroke:#cdd4e3;stroke-width:2.5;vector-effect:non-scaling-stroke}.pang-junction[data-pang-choice='1'] .pang-high,.pang-junction[data-pang-choice='0'] .pang-low{stroke:#3751db;stroke-width:4}
  .pang button{cursor:pointer}.pang-pick,.pang-round{background:#fff;border:1px solid #9ba6bc;border-radius:8px;color:#202b47;min-height:44px;font-weight:640}.pang-pick{justify-self:center;min-width:54px;padding:.3rem .55rem}.pang-pick b{font-family:ui-monospace,monospace;font-size:1.05rem}.pang-pick[aria-pressed=true],.pang-round[aria-pressed=true]{color:#fff;background:#374ece;border-color:#374ece}
  .pang button:focus-visible,.pang select:focus-visible,.pang summary:focus-visible{outline:3px solid #596ce7;outline-offset:2px}.pang-route{padding:.5rem .25rem}.pang-route b{color:#293eaa;font-variant-numeric:tabular-nums;letter-spacing:.035em}.pang-controls{display:flex;flex-wrap:wrap;align-items:end;gap:.9rem 1.3rem;margin-top:.55rem}.pang-steps{display:flex;flex-wrap:wrap;gap:.35rem;margin:.32rem 0 0}.pang-round{min-width:46px;padding:.25rem .55rem}
  .pang-run{min-height:46px;border-radius:9px;border:0;background:#354acf;color:white;font-weight:710;padding:.45rem 1rem}.pang-run:disabled{background:#d9deed;color:#59617a;cursor:default}.pang .pang-prompt{margin:.65rem 0 0;color:#404e70;font-size:.94rem}
  .pang-result-head{border-left:3px solid #ef9777;padding-left:.75rem;margin-bottom:.8rem}.pang-result-head p,.pang .pang-sub{color:#4d5971;font-size:.93rem;margin-top:.25rem}.pang-scores{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.55rem;margin:.64rem 0}.pang-score{border-radius:10px;background:#f1f3f8;border:1px solid #dce1ec;padding:.62rem .85rem}.pang-score:last-child{background:#eef0ff;border-color:#cdd3fa}.pang-score b,.pang-score small{display:block}.pang-score b{font-size:clamp(1.3rem,3vw,1.75rem);letter-spacing:-.05em;font-variant-numeric:tabular-nums}.pang-score:last-child b{color:#3448b6}.pang-score small{font-size:.88rem}
  .pang-result-detail{margin-top:.8rem}.pang summary{cursor:pointer;font-weight:650;color:#30416d}.pang-table{border-collapse:collapse;width:100%;text-align:center;font-size:.93rem;margin:.5rem 0}.pang-table th,.pang-table td{padding:.35rem .15rem;border-bottom:1px solid #dbe0eb}.pang-table small{display:block;font-weight:500}
  .pang-history ul{padding-left:1.25rem;margin:.4rem 0 0}.pang-history li{margin:.35rem 0}.pang-notes p{margin-top:.7rem}
  @media(max-width:540px){.pang-options{grid-template-columns:1fr;gap:.4rem}.pang-pick{font-size:.89rem;min-width:46px;padding-inline:.28rem}.pang-score{padding:.52rem}.pang-score b{font-size:1.28rem}.pang-table{font-size:.87rem}}
  `;

  function junctionMarkup(i) {
    const button = bit => {
      const direction = bit ? '위' : '아래', base = baseAt(i,bit);
      return `<button type="button" class="pang-pick" data-pang-stage="${i}" data-value="${bit}" aria-label="갈림길 ${i+1} ${direction} ${base}" aria-pressed="false">${direction} <b>${base}</b></button>`;
    };
    return `<div class="pang-junction" data-junction="${i}" role="group" aria-label="갈림길 ${i+1}"><span class="pang-stage">갈림길 ${i+1}</span><div class="pang-branches"><svg aria-hidden="true" viewBox="0 0 100 112" preserveAspectRatio="none"><path class="pang-high" d="M0 56 C14 56 20 23 43 23 H57 C80 23 86 56 100 56"/><path class="pang-low" d="M0 56 C14 56 20 89 43 89 H57 C80 89 86 56 100 56"/></svg>${button(1)}${button(0)}</div></div>`;
  }

  function resultMarkup(t) {
    const status = t.matches >= t.threshold ? '통과' : '미달';
    const specific = parseInt(t.route, 2);
    const rows = t.quantum.map((q,i) => `<tr><th scope="row">${letters(bits(i))}${i===specific?'<small>내 경로</small>':''}</th><td>${t.mask[i]?'통과':'미달'}</td><td>${t.classical[i]}회</td><td>${q}회</td><td>${pct(t.probabilities[i])}</td></tr>`).join('');
    const sameBudget = chanceWithoutReplacement(t.good, t.rounds+1);
    return `<div class="pang-result-head"><h2>내 경로 ${letters(t.route)} · ${status}</h2><p>단서 ${letters(t.pattern)}와 세 곳 중 ${t.matches}곳이 같습니다. 이번 통과 기준은 ${t.threshold}곳 이상입니다.</p></div>
      ${costPanel(t,t.rounds)}
      <h3>첫 통과까지 24번 독립 탐색</h3><p>한 번 찾는 데 사용한 호출은 이번 표본에서 평균 기억형 고전 ${costText(t.classicalCalls/batchSize)}, 그로버 ${costText(t.quantumCalls/batchSize)}입니다.</p><p>첫 ${t.rounds+1}회 호출 안에는 고전이 ${t.matchedHits}/24번, 양자가 ${t.qHits}/24번 성공했습니다. 한 묶음이 성공할 이론 확률은 고전 ${pct(sameBudget)}, 양자 ${pct(t.qChance)}입니다.</p>
      <details class="pang-result-detail"><summary>참고 · 확인 전 후보 분포 보기</summary><p>참고로 균등 무작위 표본 24개와 각 탐색의 첫 번째 회로 출력 24개를 나란히 표시합니다.</p><table class="pang-table"><thead><tr><th scope="col">경로</th><th scope="col">판정</th><th scope="col">무작위</th><th scope="col">양자</th><th scope="col">양자 이론</th></tr></thead><tbody>${rows}</tbody></table></details>`;
  }

  window.Labs = window.Labs || {};
  window.Labs.path = function mountPath(root) {
    let pattern = observations[0], threshold = 3, rounds = 2;
    const route = [null,null,null];
    const history = [];
    let runCount = 0, revision = 0, tutor;
    root.innerHTML = `<style>${css}</style><div class="pang"><section class="pang-board"><h2>DNA 단서로 내 경로 잇기</h2><p>표본에서 읽은 세 글자를 보고 지도에서 각 갈림길의 염기를 하나씩 고르세요. 파란 선이 내가 만든 경로입니다.</p>
      <div class="pang-options"><label>표본에서 읽은 단서<select data-path-pattern>${observations.map((s,i)=>`<option value="${s}">표본 ${'ABC'[i]} · ${letters(s)}</option>`).join('')}</select></label>
      <label>통과에 필요한 일치 수<select data-path-threshold><option value="3">세 곳 모두</option><option value="2">두 곳 이상</option><option value="1">한 곳 이상</option></select></label></div>
      <div class="pang-map" aria-label="세 갈림길 지도">${bases.map((_,i)=>junctionMarkup(i)).join('')}</div>
      <p class="pang-route">내 경로 <b data-path-route></b></p>
      <div class="pang-controls"><fieldset><legend>맞는 길을 강조할 횟수</legend><div class="pang-steps">${[0,1,2,3].map(k=>`<button type="button" class="pang-round" data-path-round="${k}" aria-pressed="false">${k}회</button>`).join('')}</div></fieldset>
      <button type="button" class="pang-run" data-path-run disabled>내 경로 검증 · 두 방식 실행</button></div><div data-path-cost aria-live="polite"></div>
      <p class="pang-prompt" data-path-prompt aria-live="polite"></p></section>
      <section class="pang-results" data-path-result hidden></section>
      <section class="pang-board"><h3>실제처럼 후보가 적은 갈림길</h3><p>정답은 하나, 그로버 강조는 한 번으로 고정합니다. 유효한 후보만 같은 비중으로 준비한다고 가정하고 최종 확인도 셉니다.</p><label>비교할 후보 수<select data-path-small>${[2,3,4].map(n=>`<option value="${n}" ${n===3?'selected':''}>${n}개</option>`).join('')}</select></label><p class="pang-prompt" data-path-small-out aria-live="polite"></p><button type="button" data-path-small-save class="pang-round">작은 갈림길 결과 기록</button><p class="pang-sub" data-path-small-status role="status"></p></section>
      <section class="pang-history" data-path-history hidden><h3>내 탐색 기록 · 최근 5회</h3><ul></ul></section>
      <details class="pang-notes"><summary>참고사항 · 탐색 원리와 실제 팬게놈 연구</summary><p>그로버 탐색은 같은 크기의 진폭에서 시작해 조건에 맞는 경로의 부호를 뒤집고 모든 진폭을 평균 주위로 반사합니다. 반복 후 진폭의 제곱이 측정 확률입니다. 24번의 양자 표본은 모두 같은 회로를 독립적으로 준비해 뽑습니다. 강조를 지나치게 반복하면 오히려 통과 경로의 측정 확률이 낮아질 수 있습니다.</p>
      <p>조건을 판별하는 연산을 오라클이라고 합니다. 표시용 양자 오라클 한 번과 고전 후보 한 개의 판정을 각각 1회로 셉니다. 양자 출력의 최종 검증 1회도 포함합니다. 균등 상태 준비, 반사, 측정 자체의 게이트 비용은 이 지표에서 제외합니다. 실제 DNA 단서는 구조가 있으므로 여덟 경로를 모두 숨긴 판정 함수로 취급하는 이 모형과 실제 분석의 비용은 다를 수 있습니다. 판별식을 구성하고 실행하는 비용과 실제 소요 시간은 별도로 측정해야 합니다.</p>
      <p>이 세 갈림길과 염기는 교육용 예시입니다. 실제 연구에서는 HG002 MHC 그래프의 후보 점수와 작은 탐색 연산을 검산했습니다. H3·H7 패널에서는 조사한 상태의 96% 이상에서 후보가 네 개 이하여서 고전 방식으로도 검색량이 작았습니다. 위의 단일 표적·한 번 강조 비교에서 후보가 2~4개이면 절약되는 판정은 많아야 평균 반 회입니다.</p></details></div>`;
    const q = selector => root.querySelector(selector);
    const routeText = q('[data-path-route]'), prompt = q('[data-path-prompt]'), result = q('[data-path-result]');
    const run = q('[data-path-run]'), log = q('[data-path-history]');
    const picks = Array.from(root.querySelectorAll('[data-pang-stage][data-value]'));
    const junctions = Array.from(root.querySelectorAll('[data-junction]'));
    const budgets = Array.from(root.querySelectorAll('[data-path-round]'));
    const report = (status,label,text) => root.dispatchEvent(new CustomEvent('labresult',{bubbles:true,detail:{status,label,text}}));

    function updateDesign() {
      const picked = route.filter(v=>v!==null).length;
      routeText.textContent = letters(route);
      picks.forEach(b=>b.setAttribute('aria-pressed',String(route[Number(b.dataset.pangStage)]===b.dataset.value)));
      junctions.forEach((el,i)=>{el.dataset.pangChoice = route[i] ?? '';});
      budgets.forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.pathRound)===rounds)));
      run.disabled = picked!==3 || rounds===null;
      q('[data-path-cost]').innerHTML=costPanel(theory(pattern,threshold,rounds),rounds);
      result.hidden = true;
      const instruction = picked!==3 ? '세 갈림길에서 염기를 하나씩 고르세요. 현재 '+picked+'곳을 이었습니다.' :
        rounds===null ? '경로를 완성했습니다. 강조 횟수를 골라 탐색을 시작하세요.' :
        '경로가 준비됐습니다. 두 방식의 호출 비용을 비교하고 같은 예산으로 직접 실행해 보세요.';
      prompt.textContent = instruction;
      report('draft','탐색 준비 중', '내 경로 '+letters(route)+'. '+costSummary(theory(pattern,threshold,rounds),rounds)+' '+instruction);
      revision++;
      tutor?.refresh();
    }

    function commit() {
      if (run.disabled) return;
      const t = runTrial(pattern,threshold,rounds,route.join(''));
      runCount++;
      history.unshift({runCount,t});
      if (history.length > 5) history.pop();
      result.innerHTML = resultMarkup(t);
      result.hidden = false;
      prompt.textContent = '탐색 '+runCount+'회차를 기록했습니다. 아래 결과를 읽고 경로나 강조 횟수를 바꿔 보세요.';
      log.hidden = false;
      log.querySelector('ul').innerHTML = history.map(({runCount:num,t:prev}) => `<li><b>${num}회차</b> · 단서 ${letters(prev.pattern)}, 내 경로 ${letters(prev.route)} · ${prev.matches}곳 일치 / 기준 ${prev.threshold}곳 · 증폭 ${prev.rounds}회 · 첫 통과까지 표본 평균 기억형 고전 ${costText(prev.classicalCalls/batchSize)}, 양자 ${costText(prev.quantumCalls/batchSize)}</li>`).join('');
      report('scored','검증 경로 한 개의 탐색 비용', '내 경로 '+letters(t.route)+'는 세 곳 중 '+t.matches+'곳이 일치합니다. '+costSummary(t,rounds)+' 24번 탐색한 표본 평균은 고전 '+costText(t.classicalCalls/batchSize)+', 양자 '+costText(t.quantumCalls/batchSize)+'입니다.');
      root.dispatchEvent(new CustomEvent('labcomplete',{bubbles:true}));
      revision++;
      tutor?.refresh();
    }

    picks.forEach(b=>b.addEventListener('click',()=>{
      const i=Number(b.dataset.pangStage);
      if (route[i]!==b.dataset.value) {route[i]=b.dataset.value;updateDesign();}
    }));
    budgets.forEach(b=>b.addEventListener('click',()=>{
      const selected=Number(b.dataset.pathRound);
      if(rounds!==selected){rounds=selected;updateDesign();}
    }));
    q('[data-path-pattern]').addEventListener('change',e=>{pattern=e.target.value;updateDesign();});
    q('[data-path-threshold]').addEventListener('change',e=>{threshold=Number(e.target.value);updateDesign();});
    const small=q('[data-path-small]');
    const smallOut=q('[data-path-small-out]');
    smallOut.textContent=smallBranchText(Number(small.value));
    small.addEventListener('change',()=>{
      smallOut.textContent=smallBranchText(Number(small.value));
      q('[data-path-small-status]').textContent='';
      report('draft','후보가 적은 갈림길',smallOut.textContent);
      tutor?.refresh();
    });
    q('[data-path-small-save]').addEventListener('click',()=>{
      report('scored','후보가 적은 갈림길 · 첫 통과',smallOut.textContent);
      root.dispatchEvent(new CustomEvent('labcomplete',{bubbles:true}));
      q('[data-path-small-status]').textContent='지금 비교를 3단계 결과에 기록했습니다.';
      tutor?.refresh();
    });
    run.addEventListener('click',commit);
    updateDesign();
    if (window.QPlayTutor && window.QPlayPathMaizeTutors) {
      const state = () => ({pattern,threshold,rounds,route:[...route],revision,runCount,
        last:history[0]?.t, current:result.hidden ? null : history[0]?.t});
      tutor = window.QPlayTutor.mount(root,window.QPlayPathMaizeTutors.path(
        {state,theory,matchCount,chanceWithoutReplacement,batchSize,nPaths,bits,letters,pct,commit}));
    }
  };
})();
