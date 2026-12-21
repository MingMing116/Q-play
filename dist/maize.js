(() => {
  'use strict';
  // Synthetic environment observations and relative historical trial frequencies.
  const environments = [
    {name:'A', t:13, rain:68, yield:4.5, weight:.20}, {name:'B', t:17, rain:52, yield:5.8, weight:.45},
    {name:'C', t:19, rain:42, yield:5.4, weight:.25}, {name:'D', t:24, rain:82, yield:7.3, weight:.10}
  ];
  const future = [
    {name:'온화한 해', t:16, rain:58, yield:5.60},
    {name:'덥고 비가 많은 해', t:22, rain:78, yield:7.00},
    {name:'덥고 건조한 해', t:20, rain:41, yield:5.35}
  ];
  // Two binary choices. Every branch is a feasible subset with one site from each group.
  const subsets = [[0,2],[0,3],[1,2],[1,3]];
  const pairName = ids => ids.map(i=>environments[i].name).join(' + ');
  function similarity(a,b) {
    const dt=(a.t-b.t)/5, dr=(a.rain-b.rain)/22;
    return Math.exp(-(dt*dt+dr*dr)/2);
  }
  // Squared RKHS distance between the empirical weighted climate distributions.
  function difference(ids) {
    const delta = environments.map((e,i)=>e.weight-(ids.includes(i)?.5:0));
    return environments.reduce((total,a,i)=>total+environments.reduce(
      (s,b,j)=>s+delta[i]*delta[j]*similarity(a,b),0),0);
  }
  function predict(ids, heldout) {
    let total=0, numerator=0;
    for(const i of ids) {
      const e=environments[i], w=similarity(e,heldout);
      total+=w; numerator+=w*e.yield;
    }
    return numerator/total;
  }
  const energy = subsets.map(difference);
  const low=Math.min(...energy), high=Math.max(...energy);
  const norm = energy.map(c=>(c-low)/(high-low));
  const exact = energy.indexOf(low);
  const rank = energy.map(cost => 1 + energy.filter(other => other < cost).length);
  const pct = x=>(x*100).toFixed(1).replace(/\.0$/,'')+'%';
  const strengths = [
    {gamma:0, label:'끄기'}, {gamma:.8, label:'약하게'},
    {gamma:1.6, label:'보통'}, {gamma:2.4, label:'강하게'}
  ];
  const quantity = x => x.toFixed(2);
  function designModel(climate, strength) {
    return {estimates:subsets.map(pair=>predict(pair,future[climate])),
      probabilities:window.QPlaySim.qaoa(norm,strengths[strength].gamma,-Math.PI/8)};
  }
  function compareDesign(climate,strength) {
    const model=designModel(climate,strength);
    const errors=model.estimates.map(x=>Math.abs(x-future[climate].yield));
    const mean=(values,weights)=>values.reduce((sum,v,i)=>sum+v*weights[i],0);
    const peak=Math.max(...model.probabilities);
    const modes=subsets.map((_,i)=>i).filter(i=>peak-model.probabilities[i]<1e-12);
    return {...model,errors,modes,exactError:errors[exact],quantumError:mean(errors,model.probabilities),
      uniformError:errors.reduce((sum,error)=>sum+error,0)/subsets.length,quantumGap:mean(energy,model.probabilities)};
  }
  function validateDesign(strength) {
    const yearly=future.map((_,i)=>compareDesign(i,strength));
    const average=key=>yearly.reduce((sum,year)=>sum+year[key],0)/yearly.length;
    return {yearly,overall:{exactError:average('exactError'),quantumError:average('quantumError'),uniformError:average('uniformError')}};
  }
  function modeDescription(model) {
    if (model.modes.length===subsets.length) return '회로가 네 쌍을 각각 25%로 고릅니다.';
    return '회로가 가장 자주 고르는 쌍은 '+model.modes.map(i=>pairName(subsets[i])+'(대표성 '+rank[i]+'위, '+pct(model.probabilities[i])+')').join(', ')+'입니다.';
  }
  function samplePair(probabilities) {
    let draw = Math.random();
    for (let i=0;i<probabilities.length-1;i++) {
      draw -= probabilities[i];
      if (draw<0) return i;
    }
    return probabilities.length-1;
  }
  const css = `
    .mz-exp{color:#19253c;line-height:1.6}.mz-exp *{box-sizing:border-box}.mz-exp h3{margin:0 0 .4rem;font-size:1.17rem;letter-spacing:-.035em;line-height:1.4}.mz-exp p{margin:.35rem 0 .7rem}
    .mz-exp fieldset{border:0;margin:0;padding:0;min-width:0}.mz-exp legend,.mz-exp label{font-weight:650;color:#293955}
    .mz-settings{background:#f5f7ff;border:1px solid #d5ddf0;border-radius:14px;padding:clamp(.85rem,2vw,1.2rem);margin-bottom:1rem}
    .mz-head{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.8rem}.mz-head select{display:block;width:100%;max-width:100%;min-height:44px;margin-top:.25rem;padding:.4rem 2rem .4rem .65rem;border:1px solid #a6b2cb;border-radius:.55rem;color:#202e48;background-color:white;font:inherit;cursor:pointer}
    .mz-weather{font-size:.96rem;color:#354866}.mz-exp .mz-weather{margin:.65rem 0 0}.mz-evidence{color:#495670}
    .mz-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1rem;margin:.8rem 0}
    .mz-fields legend{font-size:1rem;margin:0 0 .4rem}.mz-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.45rem}
    .mz-plot{display:block;position:relative;cursor:pointer}.mz-radio{position:absolute;opacity:0;width:1px;height:1px;top:1rem;left:.7rem}
    .mz-card{position:relative;display:flex;flex-direction:column;height:100%;border:1px solid #aebbd3;border-radius:.75rem;padding:.75rem .65rem;color:#1f304e;background:#fff;transition:background .15s,border-color .15s}
    .mz-card:hover{border-color:#677cb7}.mz-radio:checked+.mz-card{border-color:#344fba;box-shadow:inset 0 0 0 1px #344fba;background:#edf0ff}
    .mz-plot-name{font-size:1.06rem;letter-spacing:-.03em;margin-bottom:.5rem;display:flex;align-items:center;gap:.35rem}
    .mz-dot{width:1rem;height:1rem;display:inline-block;border:1px solid #9daac1;border-radius:50%;background:white;flex:0 0 auto}.mz-radio:checked+.mz-card .mz-dot{border:4px solid #3751db}
    .mz-radio:focus-visible+.mz-card,.mz-exp :is(button,select,summary):focus-visible{outline:3px solid #3751db;outline-offset:3px}
    .mz-card-data{display:flex;flex-direction:column}.mz-line{font-size:.89rem;line-height:1.55;color:#42516b;font-weight:500}.mz-line b{font-weight:680;color:#273658}
    .mz-commit,.mz-results,.mz-log{border:1px solid #d4dced;border-radius:.8rem;padding:.8rem 1rem;margin-top:.8rem}
    .mz-commit{display:flex;align-items:center;justify-content:space-between;gap:.7rem;flex-wrap:wrap}.mz-commit p{margin:0;color:#344561}.mz-commit p strong{color:#253a88}
    .mz-commit button{min-height:44px;border:0;border-radius:.55rem;padding:.56rem .95rem;background:#344bbd;color:#fff;font:inherit;font-weight:720;cursor:pointer}.mz-exp button[hidden]{display:none}.mz-commit button:disabled{background:#e2e5ee;color:#555d72;cursor:default}
    .mz-results{background:#f4f6fd}.mz-results:focus{outline:none}.mz-actual{display:flex;gap:.7rem;align-items:baseline;flex-wrap:wrap}.mz-actual strong{font-size:1.42rem;color:#3045ad;font-variant-numeric:tabular-nums}
    .mz-table-wrap{max-width:100%;overflow-x:auto}.mz-tbl{width:100%;border-collapse:collapse;font-size:.93rem;font-variant-numeric:tabular-nums}.mz-tbl th,.mz-tbl td{border-bottom:1px solid #dce1ed;padding:.45rem .38rem;text-align:right;line-height:1.42}.mz-tbl th{color:#344561}.mz-tbl th:first-child,.mz-tbl td:first-child{text-align:left}
    .mz-tbl tfoot{font-weight:750;color:#263983;background:#e7edff}.mz-tbl tbody tr:first-child.mz-mine{background:#e7edff;font-weight:700}.mz-note,.mz-log,.mz-detail{color:#42516a}.mz-log ol{padding-left:1.4rem;margin:.3rem 0}.mz-log li{margin:.35rem 0;font-size:.92rem}.mz-log li b{color:#263652}
    .mz-detail{margin-top:.9rem;padding-top:.65rem;border-top:1px solid #dbe0ea}.mz-detail summary{color:#2e439f;font-weight:650;padding:.25rem 0;cursor:pointer}.mz-detail p{margin:.55rem 0}.mz-detail th,.mz-detail td{white-space:nowrap}
    @media(max-width:760px){.mz-fields{grid-template-columns:1fr;gap:.65rem}.mz-card{padding:.65rem .8rem}.mz-line{font-size:.95rem}}
    @media(max-width:480px){.mz-head{grid-template-columns:1fr}.mz-commit button{width:100%}.mz-results,.mz-log{padding:.75rem}.mz-tbl th,.mz-tbl td{padding:.45rem .16rem;font-size:.84rem}}
  `;
  window.Labs = window.Labs || {};
  window.Labs.maize = function mountMaize(root) {
    const picks = [null,null];
    let climate = 0, strength = 2, trialCount = 0, scored = false, revision = 0, tutor;
    const history = [], revealedClimates = new Set();
    const fieldCards = [0,1].map(group => `<fieldset><legend>${group===0?'선선한 구역':'따뜻한 구역'} · 한 곳 선택</legend>
      <div class="mz-grid">${environments.slice(group*2,group*2+2).map((e,i)=>`<label class="mz-plot">
        <input type="radio" class="mz-radio" data-mz-field="${i+group*2}" name="maize-field-${group}" aria-label="시험밭 ${e.name} 선택" aria-describedby="maize-data-${e.name}">
        <span class="mz-card"><span class="mz-plot-name"><i class="mz-dot" aria-hidden="true"></i>시험밭 ${e.name}</span>
        <span class="mz-card-data" id="maize-data-${e.name}"><span class="mz-line">기온 <b>${e.t} °C</b></span><span class="mz-line">강수 <b>${e.rain} mm</b></span>
        <span class="mz-line">과거 환경 비중 <b>${pct(e.weight)}</b></span><span class="mz-line">과거 수량 <b>${e.yield.toFixed(1)} t/ha</b></span></span>
        </span></label>`).join('')}</div></fieldset>`).join('');
    root.innerHTML = `<style>${css}</style><section class="mz-exp" aria-label="옥수수 시험지 설계">
      <div class="mz-settings"><div class="mz-head"><label>검증할 다음 해 날씨<select data-mz-climate>${future.map((h,i)=>`<option value="${i}">${h.name}</option>`).join('')}</select></label>
      <label>양자회로에 대표성 점수 반영<select data-mz-strength>${strengths.map((s,i)=>`<option value="${i}"${i===strength?' selected':''}>${s.label}</option>`).join('')}</select></label></div>
      <p class="mz-weather" data-mz-weather></p></div><h3>같은 네 조합을 고르는 세 가지 규칙</h3><p>고전 방식은 네 조합의 과거 환경 대표성을 모두 채점해 1위를 고릅니다. 양자 방식은 같은 점수를 회로의 위상에 넣고 진폭을 섞은 뒤 한 조합을 읽습니다. 균등 무작위는 네 쌍을 각각 25%로 고릅니다. 회로의 세기를 바꿔 가장 자주 뽑히는 쌍의 대표성 순위를 확인하세요.</p><div class="mz-note" data-mz-design aria-live="polite"></div>
      <h3>과거 기록을 읽고 내 시험밭 두 곳 고르기</h3>
      <p class="mz-evidence">한 구역에 한 곳씩 시험을 남길 수 있습니다. 과거에 자주 만난 환경을 담을지, 다음 해 날씨와 닮은 밭을 남길지 결정하세요. 수량 단위 t/ha는 1헥타르에서 수확한 톤수입니다.</p>
      <div class="mz-fields">${fieldCards}</div>
      <div class="mz-commit"><p data-mz-pending role="status"></p><button type="button" data-mz-submit disabled>내 설계로 수량 검증</button><button type="button" data-mz-repeat hidden>같은 조건으로 회로 다시 추출</button></div>
      <div class="mz-results" data-mz-out tabindex="-1" role="region" aria-label="옥수수 시험 결과" hidden></div>
      <section class="mz-log" data-mz-history hidden><h3>내 시험 기록</h3><ol data-mz-entries reversed></ol></section>
      <details class="mz-detail"><summary>참고사항 · 시험지 자료와 계산 방법</summary>
        <p>네 시험밭과 세 가지 다음 해 자료는 교육용입니다. 과거 환경 비중은 그 환경이 전체 과거 시험에서 차지한 비율입니다. 선발한 두 환경은 각각 절반씩 반영합니다.</p>
        <p>기온과 강수량 차이를 각각 5 °C, 22 mm로 나눈 가우시안 커널로 전체와 두 곳의 분포 차이(MMD²)를 구합니다. 고전 방식은 네 조합을 모두 채점해 분포 차이가 가장 작은 조합을 찾습니다.</p>
        <p>모의 2큐비트 회로의 00, 01, 10, 11은 A+C, A+D, B+C, B+D입니다. 네 점수를 0~1로 바꾼 비용 위상 exp(−iγC)와 X축 혼합(β = −π/8)을 한 번씩 적용합니다. 끄기·약하게·보통·강하게는 γ = 0, 0.8, 1.6, 2.4입니다. 회로의 이론 분포에서 검증할 때마다 조합 하나를 추출합니다.</p>
        <p>세 모의 해를 한 번씩 검증하고 같은 비중으로 평균합니다. 실제 해의 발생 빈도는 반영하지 않습니다.</p><p>각 조합의 다음 해 수량은 해당 두 곳의 과거 수량을 다음 해 날씨와의 유사도로 가중평균해 예측합니다. 선택할 때 공개하는 것은 미래의 날씨이고 모의 관측 수량은 검증 때 공개합니다.</p>
        <div data-mz-table class="mz-table-wrap"></div></details>
      <details class="mz-detail"><summary>참고사항 · 실제 옥수수 시험에서의 결과</summary>
        <p>G2F 자료에서는 과거 267개 환경 중 133개로 2024년 수량을 예측했습니다. 대표성 개선이 일관된 수량 예측 개선으로 이어지지는 않았습니다. 작은 후보 문제에서 같은 제약 보정을 적용했을 때, 한 번 뽑아 점수 1위를 얻을 확률은 양자회로 2.39%, 무작위 추출 5.26%였습니다.</p></details></section>`;
    const get = key => root.querySelector('[data-mz-'+key+']');
    const report = (status,label,text) => root.dispatchEvent(new CustomEvent('labresult',{bubbles:true,detail:{status,label,text}}));
    function draft() {
      scored = false;
      const held = future[climate], count = picks.filter(i=>i!==null).length;
      get('repeat').hidden = true;
      get('out').hidden = true;
      get('out').textContent = '';
      get('table').textContent = '';
      const reminder = revealedClimates.has(climate) ? '이 날씨는 앞선 시험에서 관측 수량을 확인했습니다.' : '모의 관측 수량은 설계를 검증하면 열립니다.';
      get('weather').textContent = `${held.name} · 기온 ${held.t} °C · 강수 ${held.rain} mm. ${reminder}`;
      const model=compareDesign(climate,strength);
      get('design').innerHTML=`<b>과거 환경과의 차이 · 작을수록 대표성이 좋음</b><br>고전 전수 비교 ${energy[exact].toFixed(3)} (${pairName(subsets[exact])}) · 양자 추출 평균 ${model.quantumGap.toFixed(3)} · 균등 추출 평균 ${(energy.reduce((a,b)=>a+b,0)/4).toFixed(3)}<br><small>고전·회로는 같은 네 점수를 사용합니다. 미래 수량은 선택에 쓰지 않습니다.<br>대표성 1위는 ${pairName(subsets[exact])}입니다. ${modeDescription(model)}</small>`;
      const names = picks.map(i=>i===null?'미선택':environments[i].name).join(' + ');
      const pending = count===2 ? `설계 ${names} · 내 예상 수량 ${quantity(predict(picks,held))} t/ha` : `현재 ${count}/2곳 · ${names}`;
      get('pending').textContent = pending;
      get('submit').disabled = count!==2;
      report('draft','다음 해 옥수수 시험 설계', `${held.name}의 시험을 준비 중입니다. ${pending}. ${count===2?'내 설계로 수량을 검증해 보세요.':'각 구역에서 한 밭을 선택하세요.'}`);
      revision++;
      tutor?.refresh();
    }
    function saveLog(entry) {
      history.unshift(entry);
      if (history.length>5) history.pop();
      get('entries').innerHTML = history.map(r=>`<li value="${r.n}"><b>${r.weather} · 내 ${r.mine}</b> 오차 ${r.error} t/ha · 회로 ${r.setting}, ${r.quantum} 선택 (오차 ${r.quantumError} t/ha)</li>`).join('');
      get('history').hidden = false;
    }
    function verify(focusResult = true) {
      if (scored || picks.includes(null)) return;
      const selected = subsets.findIndex(pair => pair[0]===picks[0] && pair[1]===picks[1]);
      const held = future[climate], setting = strengths[strength];
      const {yearly,overall} = validateDesign(strength);
      const model = yearly[climate];
      const {probabilities,estimates,errors,exactError,quantumError,uniformError} = model;
      const drawn = samplePair(probabilities);
      const best = errors.indexOf(Math.min(...errors));
      const name = i => pairName(subsets[i]);
      function resultRow(label,i,isMine=false) {
        return `<tr${isMine?' class="mz-mine"':''}><th scope="row">${label}</th><td>${name(i)}</td><td>${quantity(estimates[i])}</td><td>${quantity(errors[i])}</td></tr>`;
      }
      scored = true;
      trialCount++;
      revealedClimates.add(climate);
      get('submit').disabled = true;
      get('repeat').hidden = false;
      get('pending').textContent = '검증 완료 · 같은 조건에서 회로를 한 번 더 뽑거나, 밭 한 곳이나 날씨를 바꿔 보세요.';
      get('weather').textContent = `${held.name} · 기온 ${held.t} °C · 강수 ${held.rain} mm`;
      const summary=`${held.name}의 기대 절대오차는 대표성 1위 ${quantity(exactError)}, 회로(${setting.label}) ${quantity(quantumError)}, 균등 무작위 ${quantity(uniformError)} t/ha입니다. 세 모의 해를 같은 비중으로 평균하면 각각 ${overall.exactError.toFixed(3)}, ${overall.quantumError.toFixed(3)}, ${overall.uniformError.toFixed(3)} t/ha입니다.`;
      const validationRow=(label,row)=>`<tr><th scope="row">${label}</th><td>${row.exactError.toFixed(3)}</td><td>${row.quantumError.toFixed(3)}</td><td>${row.uniformError.toFixed(3)}</td></tr>`;
      const yearEvidence=best===exact
        ? `이 해에는 대표성 1위 ${name(exact)}가 수량도 가장 잘 맞힙니다.`
        : `이 해에는 대표성 1위 ${name(exact)}보다 대표성 ${rank[best]}위 ${name(best)}가 수량을 더 잘 맞힙니다. 어느 쌍에 확률을 더 주었는지가 수량 오차를 바꿉니다.`;
      const minError=Math.min(overall.exactError,overall.quantumError,overall.uniformError);
      const leaders=[['대표성 1위',overall.exactError],['회로',overall.quantumError],['균등 무작위',overall.uniformError]]
        .filter(([,value])=>Math.abs(value-minError)<1e-12).map(([label])=>label).join(' · ');
      const overallEvidence=`세 모의 해에서 평균 오차가 가장 작은 선택 규칙은 ‘${leaders}’입니다. ${strength===0?'세기 0에서는 회로와 균등 무작위가 해마다 같은 오차를 냅니다.':'한 해의 결과만으로 회로가 일반적으로 수량을 더 잘 예측한다고 판단할 수 없습니다.'}`;
      get('out').innerHTML = `<h3>시험 ${trialCount} · ${held.name} 수확 결과</h3><p class="mz-actual">모의 관측 수량 <strong>${quantity(held.yield)} t/ha</strong></p>
        <h3>선택한 해와 세 해 전체의 수량 오차</h3><p>낮을수록 수량을 잘 맞혔습니다. 회로와 균등 무작위는 한 쌍을 고르는 일을 반복할 때의 기대 절대오차입니다.</p>
        <div class="mz-table-wrap"><table class="mz-tbl"><caption>모의 검증 자료 · 수량 절대오차 (t/ha)</caption><thead><tr><th scope="col">날씨</th><th scope="col">고전<br>대표성 1위</th><th scope="col">양자<br>회로 추출</th><th scope="col">균등<br>무작위</th></tr></thead>
        <tbody>${yearly.map((year,i)=>validationRow(future[i].name+(i===climate?' · 선택':''),year)).join('')}</tbody><tfoot>${validationRow('세 해 평균',overall)}</tfoot></table></div>
        <p>${yearEvidence} ${modeDescription(model)}</p><p><strong>${overallEvidence}</strong></p>
        <h3>이번에 한 번 고른 조합</h3><div class="mz-table-wrap"><table class="mz-tbl"><thead><tr><th scope="col">설계 방법</th><th scope="col">시험밭</th><th scope="col">예측 (t/ha)</th><th scope="col">오차 (t/ha)</th></tr></thead><tbody>
        ${resultRow('내가 고른 설계',selected,true)}${resultRow('과거 대표성 1위',exact)}${resultRow('양자회로 1회 추출',drawn)}</tbody></table></div>
        <p>네 조합 중 이번 수량을 가장 가깝게 맞힌 곳은 <b>${name(best)}</b>입니다. ${selected===best?'내 설계가 이번 날씨에 가장 잘 맞았습니다.':'내가 고른 <b>'+name(selected)+'</b>의 오차는 이보다 '+quantity(errors[selected]-errors[best])+' t/ha 큽니다.'}</p>
        <p class="mz-note">과거 대표성 1위 <b>${name(exact)}</b>를 뽑을 이론 확률은 무작위 25%, 지금 설정한 회로 ${pct(probabilities[exact])}입니다. 이번 회로 추출에서 나온 조합은 <b>${name(drawn)}</b>입니다.</p>`;
      get('out').hidden = false;
      get('table').innerHTML = `<table class="mz-tbl"><caption>${held.name} · 네 조합 전체 비교</caption><thead><tr><th>조합</th><th>분포 차이</th><th>회로 확률</th><th>수량 오차 (t/ha)</th></tr></thead><tbody>${subsets.map((pair,i)=>`<tr><th scope="row">${pairName(pair)}</th><td>${energy[i].toFixed(3)}</td><td>${pct(probabilities[i])}</td><td>${quantity(errors[i])}</td></tr>`).join('')}</tbody></table>`;
      saveLog({n:trialCount,climate,strength,selected,weather:held.name,mine:name(selected),error:quantity(errors[selected]),setting:setting.label,quantum:name(drawn),quantumError:quantity(errors[drawn])});
      report('scored','다음 해 수량으로 설계 검증',summary+` 이번 관측은 ${quantity(held.yield)} t/ha, 내 설계 ${name(selected)}의 오차는 ${quantity(errors[selected])} t/ha입니다. ${modeDescription(model)} ${overallEvidence}`);
      root.dispatchEvent(new CustomEvent('labcomplete',{bubbles:true}));
      revision++;
      tutor?.refresh();
      if (focusResult) get('out').focus();
    }
    for (const field of root.querySelectorAll('[data-mz-field]')) {
      field.addEventListener('change',()=>{
        const id = Number(field.dataset.mzField);
        picks[id<2?0:1] = id;
        draft();
      });
    }
    get('climate').addEventListener('change',event=>{climate=Number(event.target.value);draft();});
    get('strength').addEventListener('change',event=>{strength=Number(event.target.value);draft();});
    get('submit').addEventListener('click',verify);
    get('repeat').addEventListener('click',()=>{
      if (!scored) return;
      scored=false;
      verify();
    });
    draft();
    if (window.QPlayTutor && window.QPlayPathMaizeTutors) {
      const state = () => ({picks:[...picks],climate,strength,trialCount,scored,revision,
        last:history[0], current:scored ? history[0] : null});
      tutor = window.QPlayTutor.mount(root,window.QPlayPathMaizeTutors.maize({state,designModel,
        climates:future.map(({name,t,rain})=>({name,t,rain})), strengths, subsets, pairName, exact, energy, pct, quantity,
        observed:i=>revealedClimates.has(i)?future[i].yield:null, verify:()=>verify(false)}));
    }
  };
})();
