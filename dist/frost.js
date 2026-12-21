(() => {
  'use strict';
  const climates = {
    mild: {label: '온화한 흐름', rows: [[.82,.17,.01],[.38,.58,.04],[.20,.58,.22]]},
    cold: {label: '차가운 흐름', rows: [[.70,.27,.03],[.24,.61,.15],[.07,.48,.45]]}
  };
  const names = ['영상 6°C', '영상 1°C', '영하 2°C'];
  const horizon = 7;
  const pct = p => (100*p).toFixed(1)+'%';
  // Only retained states are paths with no sub-zero day so far; probability mass
  // entering column 2 is removed, independent of any subsequent temperatures.
  function curve(matrix, start) {
    let survival = start===0 ? [1,0] : [0,1];
    const cumulative=[];
    for(let day=0;day<horizon;day++) {
      survival = [0,1].map(to => survival[0]*matrix[0][to] + survival[1]*matrix[1][to]);
      cumulative.push(Math.min(1,Math.max(0,1-survival[0]-survival[1])));
    }
    return cumulative;
  }
  const batchSize = 20;
  const temperatures = ['+6°', '+1°', '−2°'];
  const format = n => n.toLocaleString('ko-KR');

  function ordinaryWeek(matrix, start, rand) {
    let state = start;
    return Array.from({length:horizon}, () => {
      const row = matrix[state], draw = rand();
      state = draw < row[0] ? 0 : draw < row[0] + row[1] ? 1 : 2;
      return state;
    });
  }
  // Amplification rescales all paths in an event class by the same factor.
  // Sample a class first, then a complete Markov path conditional on that class.
  function pathClasses(matrix, start) {
    const classes = [{mass:0, paths:[]}, {mass:0, paths:[]}];
    function extend(state, days, probability, hit) {
      if (days.length === horizon) {
        const group = classes[Number(hit)];
        group.mass += probability;
        group.paths.push({days, upper:group.mass});
        return;
      }
      matrix[state].forEach((p, next) => extend(next, [...days,next], probability*p, hit || next===2));
    }
    extend(start, [], 1, false);
    return classes;
  }
  function amplifiedWeek(classes, probability, rand) {
    const group = classes[Number(rand() < probability)];
    const draw = rand() * group.mass;
    let low=0, high=group.paths.length-1;
    while (low < high) {
      const mid = Math.floor((low+high)/2);
      if (draw < group.paths[mid].upper) high=mid;
      else low=mid+1;
    }
    return group.paths[low].days;
  }
  function amplify(p,k) {
    const original0=Math.sqrt(1-p), original1=Math.sqrt(p);
    let zero=original0, one=original1;
    for(let i=0;i<k;i++) {
      // S_event marks the cold-event amplitude; (2|ψ><ψ|−I) reflects
      // around the reference state. The 2D plane is invariant.
      one=-one;
      const overlap=original0*zero+original1*one;
      zero=2*overlap*original0-zero;
      one=2*overlap*original1-one;
    }
    return Math.min(1,Math.max(0,one*one));
  }
  // Canonical phase estimation on the two Grover eigenphases ±asin(sqrt(p))/π.
  function riskModel(p, bins) {
    const calls = 2*bins-1, phase = Math.asin(Math.sqrt(p))/Math.PI;
    function phaseMass(delta) {
      if (Math.abs(delta-Math.round(delta))<1e-12) return 1;
      return (Math.sin(Math.PI*bins*delta)/(bins*Math.sin(Math.PI*delta)))**2;
    }
    const quantum=Array.from({length:bins}, (_,y) => ({
      estimate:Math.sin(Math.PI*y/bins)**2,
      weight:(phaseMass(phase-y/bins)+phaseMass(-phase-y/bins))/2
    }));
    const classical=[];
    let coefficient=1;
    for(let k=0;k<=calls;k++) {
      classical.push({estimate:k/calls, weight:coefficient*p**k*(1-p)**(calls-k)});
      coefficient*= (calls-k)/(k+1);
    }
    const error = distribution => distribution.reduce((s,row)=>s+row.weight*Math.abs(row.estimate-p),0);
    return {calls, classical, quantum, classicError:error(classical), quantumError:error(quantum)};
  }
  const budgetBins=[4,8,16,32];
  function budgetSweep(p) {
    return budgetBins.map(bins=>riskModel(p,bins));
  }
  function riskTicks(distribution) {
    const bins=distribution.length;
    return distribution.slice(0,bins/2+1).map(({estimate,weight},index)=>{
      const paired=(bins-index)%bins;
      return {estimate,weight:weight+(paired===index ? 0 : distribution[paired].weight)};
    }).sort((a,b)=>b.weight-a.weight);
  }
  function outcomeCounts() {
    let wins=0, total=0;
    for(const climate of Object.values(climates)) {
      for(const start of [0,1]) {
        for(const model of budgetSweep(curve(climate.rows,start).at(-1))) {
          if(model.quantumError<model.classicError) wins++;
          total++;
        }
      }
    }
    return {wins,total};
  }
  function oneEstimate(distribution) {
    let draw=Math.random();
    for(const row of distribution) {
      draw-=row.weight;
      if(draw < 0) return row.estimate;
    }
    return distribution[distribution.length-1].estimate;
  }
  const css = `
    .fr-lab{color:#202841;line-height:1.58;overflow-wrap:break-word}.fr-lab *{box-sizing:border-box}.fr-lab :is(h2,h3,p,fieldset){margin:0}.fr-lab h2{font-size:1.25rem;line-height:1.35}.fr-lab h3{font-size:1rem}.fr-box,.fr-details{background:#fff;border:1px solid #d9deea;border-radius:15px;padding:clamp(15px,2.5vw,24px);margin:0 0 12px}.fr-lab p{color:#4d5670}.fr-box>p,.fr-details p{margin-top:.45rem}.fr-lab .fr-setup{background:#f6f7ff}
    .fr-pair,.fr-figures{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:14px 0}.fr-lab label,.fr-lab legend{font-weight:680}.fr-pair label{display:grid;gap:4px}.fr-lab select,.fr-lab input,.fr-lab button{font:inherit;color:#202841;background-color:#fff;border:1px solid #929cb6;border-radius:8px;min-height:44px;padding:7px 10px}.fr-lab select{appearance:none;background-image:linear-gradient(45deg,transparent 50%,#323f64 50%),linear-gradient(135deg,#323f64 50%,transparent 50%);background-position:calc(100% - 15px) 53%,calc(100% - 10px) 53%;background-size:5px 5px;background-repeat:no-repeat;padding-right:30px}.fr-lab :is(summary,select,button,input):focus-visible{outline:3px solid #3751db;outline-offset:3px}.fr-lab button:not(:disabled){cursor:pointer}.fr-lab button:disabled{opacity:.55;cursor:not-allowed}
    .fr-plan{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);gap:14px;margin:17px 0}.fr-est{display:flex;align-items:center;gap:7px;margin-top:6px}.fr-est input{width:7.2rem}.fr-lab fieldset{padding:0;border:0;min-width:0}.fr-picks{display:flex;gap:5px;flex-wrap:wrap;margin-top:6px}.fr-picks label{cursor:pointer;position:relative}.fr-picks input{position:absolute;margin:0;inset:0;opacity:0;cursor:pointer;width:100%}.fr-picks span{display:block;min-width:3rem;text-align:center;border-radius:8px;background:white;border:1px solid #929cb6;line-height:44px}.fr-picks input:checked+span{background:#e1e6ff;border:2px solid #3751db;color:#253ba4;line-height:42px}.fr-picks input:focus-visible+span{outline:3px solid #3751db;outline-offset:3px}.fr-lab .fr-go{background:#3751db;color:#fff;border-color:#3751db;font-weight:700;min-width:12rem}.fr-lab .fr-go:hover:not(:disabled){background:#293dad}
    .fr-lab .fr-clue,.fr-lab .fr-note{border-left:3px solid #8e9bde;padding:6px 10px;font-size:.92rem}.fr-lab .fr-feedback{margin:.45rem 0;color:#384779;font-weight:650}.fr-stat{border-radius:10px;background:#f1f3f8;padding:12px}.fr-stat.q{background:#eef1ff}.fr-stat b,.fr-stat small{display:block}.fr-stat b{font-variant-numeric:tabular-nums;color:#28324c;font-size:clamp(1.23rem,3vw,1.8rem)}.fr-stat.q b{color:#3046b8}.fr-lab small{color:#515a70;font-size:.88rem}
    .fr-lab .fr-weeks{margin:14px 0 6px;display:flex;flex-wrap:wrap;gap:5px}.fr-weeks button{min-width:3.2rem;min-height:44px;font-size:.88rem;display:grid;align-content:center;justify-items:center;gap:3px;padding:3px 6px}.fr-weeks button[aria-pressed=true]{background:#ecedff;border:2px solid #3751db;font-weight:750}.fr-weeks i{width:12px;height:5px;display:inline-block;border-radius:3px;background:#dce0eb;margin:0 1px}.fr-weeks i.hit{background:#3253c7}.fr-strip{display:grid;grid-template-columns:5.2rem repeat(7,minmax(0,1fr));margin:7px 0;align-items:center;gap:3px}.fr-strip strong,.fr-strip span{font-size:clamp(.79rem,2.2vw,.91rem)}.fr-strip span{text-align:center;border-radius:5px;background:#f4f3ee;padding:5px 0;font-variant-numeric:tabular-nums}.fr-strip .frost{background:#dfeaff;font-weight:760;color:#1d367b}.fr-strip.head span{background:none;padding-bottom:0;color:#515a70}.fr-lab .fr-label{margin:.8rem 0 .3rem}.fr-lab summary{font-weight:670;cursor:pointer;color:#273659}.fr-table{width:100%;border-collapse:collapse;margin:10px 0;font-size:.92rem}.fr-table :is(th,td){text-align:right;border-bottom:1px solid #dde2ec;padding:5px 2px}.fr-table th:first-child{text-align:left}.fr-details{background:#fbfcff}.fr-previous{font-size:.94rem}.fr-lab [hidden]{display:none}
    @media(max-width:550px){.fr-plan{grid-template-columns:1fr}.fr-pair,.fr-figures{gap:7px}.fr-stat{padding:9px}.fr-strip{grid-template-columns:3.25rem repeat(7,minmax(0,1fr));gap:2px}.fr-weeks button{min-width:2.6rem}.fr-go{width:100%}}
  `;
  window.Labs = window.Labs || {};
  window.Labs.frost = root => {
    root.innerHTML=`<style>${css}</style><div class="fr-lab">
      <section class="fr-box fr-setup"><h2>영하를 겪을 일주일이 얼마나 될까요?</h2>
        <p>오늘부터 출발해 내일부터 7일간 기온을 기록합니다. 하루라도 영하이면 그 주를 1건으로 셉니다.</p>
        <div class="fr-pair"><label>오늘 기온<select data-start><option value="0">영상 6°C</option><option value="1">영상 1°C</option></select></label>
        <label>한 주의 날씨<select data-climate><option value="mild">온화한 흐름</option><option value="cold">차가운 흐름</option></select></label></div>
        <p class="fr-clue" data-clue></p>
        <label>날씨 모형 호출 예산 <select data-bins><option value="4">7회</option><option value="8" selected>15회</option><option value="16">31회</option><option value="32">63회</option></select></label>
        <div class="fr-figures"><div class="fr-stat"><h3>고전 · 표본 평균</h3><small>주별 날씨를 하나씩 뽑아 영하가 있었던 주의 비율을 구합니다.</small></div><div class="fr-stat q"><h3>양자 · 진폭 추정</h3><small>같은 날씨를 회로에 준비하고 되감습니다. 서로 다른 반복 횟수의 위상을 읽어 원래의 위험을 추정합니다.</small></div></div>
        <p>두 추정치가 같은 날씨 모형의 기준 위험에서 몇 퍼센트포인트(%p) 벗어나는지 재 보세요.</p><button type="button" class="fr-go" data-risk-run>같은 예산으로 위험 추정</button>
        <section class="fr-box" data-risk-out hidden aria-live="polite"></section></section>
        <details class="fr-details"><summary>더 실험하기 · 영하인 일주일을 골라 관찰하기</summary><section class="fr-box"><p>어떤 날씨 경로가 영하를 겪는지 살펴봅니다. 영하인 주를 일부러 강조하면 그 표본 빈도는 원래 위험과 달라집니다.</p>
        <div class="fr-plan"><div><label for="fr-risk">내가 예상한 7일 영하 위험</label><div class="fr-est"><input id="fr-risk" type="number" min="0" max="100" step="any" inputmode="decimal" placeholder="0~100" data-estimate><span>%</span></div></div>
        <fieldset><legend>영하 경로 강조 횟수</legend><div class="fr-picks">${[0,1,2,3].map(k=>`<label><input type="radio" name="fr-rounds" data-round value="${k}"><span>${k}회</span></label>`).join('')}</div></fieldset></div>
        <p>0회는 강조를 끈 상태입니다. 두 방식에서 각각 20주를 뽑아 영하를 겪은 주가 몇 번 나오는지 비교하세요.</p>
        <p class="fr-feedback" data-hint></p><button class="fr-go" data-run type="button">각 방식으로 20주 관측</button></section>
      <div data-results hidden><section class="fr-box"><h2>내 예상과 관측 결과</h2>
        <p class="fr-feedback" data-score></p><div class="fr-figures">
          <div class="fr-stat"><h3>기존 무작위 추출</h3><b data-class-count></b><small data-class-theory></small></div>
          <div class="fr-stat q"><h3>양자 방식으로 추출</h3><b data-quant-count></b><small data-quant-theory></small></div>
        </div><p class="fr-note" data-conclusion></p>
        <p class="fr-feedback" data-summary role="status"></p></section>
        <section class="fr-box"><h2>직접 뽑은 7일 기온 기록</h2>
        <p>아래 번호를 누르면 두 방식에서 각각 그 순서에 뽑힌 일주일을 봅니다. 번호 밑 두 표시는 왼쪽부터 기존·양자 순서이고, 파란색이면 영하를 겪었습니다.</p>
        <div class="fr-weeks" role="group" aria-label="최근 20개 주의 기록 선택" data-weeks></div>
        <div data-days aria-live="polite"></div></section></div>
      <section class="fr-box fr-previous" data-previous hidden><h3>직전 경로 관찰 기록</h3><p data-history></p></section></details>
      <details class="fr-details"><summary>참고사항 · 날씨 모형과 표집 방법</summary>
        <p>내일의 기온은 오늘 기온에 따라 아래 확률로 결정됩니다. 가상 날씨 모형의 7일 위험은 아직 영하가 없었던 경로의 확률을 날마다 더해 계산합니다.</p>
        <div data-matrix></div><p>기존 방식은 내일 기온을 연달아 7번 뽑습니다. 양자 방식은 영하인 주를 표시하고 이상적 회로의 결과 분포를 브라우저에서 계산합니다. 그 분포에 따라 영하 여부를 뽑은 뒤, 같은 영하 여부를 가진 경로 사이에서는 날씨 모형이 정한 상대적 확률에 따라 7일 기록을 고릅니다. 양쪽 표본은 서로 독립입니다.</p>
        <p>영하 사건 확률이 p일 때 sin²θ=p이고, k회 강조한 후 측정확률은 sin²((2k+1)θ)입니다. 표시한 진폭의 부호를 바꾼 뒤 처음 상태 주위로 반사하는 연산을 반복합니다. 위의 위험 추정에서는 위상 추정용 격자 M칸에 대해 제어 그로버 연산을 모두 M−1번 적용합니다. 맨 처음 1회 준비와 반복당 준비·역준비 각 1회를 합쳐 모형 호출은 2M−1회입니다. 대조군도 같은 횟수만큼 주를 표집합니다. 모형을 가역적으로 준비하고 제어할 수 있다고 가정하며, 회로를 만드는 비용과 실제 시간은 따로 듭니다. 이 작은 날씨 모형은 고전 점화식으로도 바로 풀립니다.</p></details>
      <details class="fr-details"><summary>참고사항 · 백령도 관측 연구</summary><p>백령도 관측에 맞춘 32개 온도구간 모형에서는 7일 내 하루라도 최저기온이 0°C 미만일 확률을 구했습니다. 전이확률 구성과 고전 동적계획 계산에 약 0.22~0.25밀리초가 걸렸고, 소형 회로에서 증폭 동작을 확인했습니다. 화면의 기온과 관측 주는 세 가지 기온으로 만든 교육용 모의자료입니다.</p></details></div>`;
    const get = key => root.querySelector('[data-'+key+']');
    const start=get('start'), climate=get('climate'), estimate=get('estimate');
    const options=[...root.querySelectorAll('[data-round]')];
    const coverage=outcomeCounts();
    let riskSummary='';
    let run=null, previous='', recent=[], selection=0, tutor;
    const strategy = () => options.find(node=>node.checked);
    function recap(r) {
      return `${r.climate}, 오늘 ${names[r.start]}, 강조 ${r.round}회. 내 예상 ${r.estimate}%와 모형 위험 ${pct(r.p)}. 각각 ${format(r.total)}주에서 기존 ${format(r.classHits)}주(${pct(r.classHits/r.total)}), 양자 ${format(r.quantHits)}주(${pct(r.quantHits/r.total)})가 영하였습니다.`;
    }
    function publish(status,label,text) {
      root.dispatchEvent(new CustomEvent('labresult',{bubbles:true,detail:{status,label,text}}));
    }
    function compareRisk() {
      const bins=Number(get('bins').value), p=curve(climates[climate.value].rows,Number(start.value))[horizon-1];
      const sweep=budgetSweep(p);
      const model=sweep[budgetBins.indexOf(bins)];
      const classic=oneEstimate(model.classical), quantum=oneEstimate(model.quantum);
      const pp=value=>(100*value).toFixed(2);
      const metrics=(label,value,error)=>`<div class="fr-stat"><h3>${label}</h3><b>${pp(error)} %p</b><small>이번 추정 ${pct(value)} · 이번 절대오차 ${pp(Math.abs(value-p))} %p</small></div>`;
      const topTicks=riskTicks(model.quantum).slice(0,2).map(t=>`위험 ${pct(t.estimate)} 눈금(출현 확률 ${pct(t.weight)})`).join(', ');
      const rows=sweep.map(m=>`<tr><th scope="row">${m.calls}회${m.calls===model.calls?' · 선택':''}</th><td>${pp(m.classicError)}</td><td>${pp(m.quantumError)}</td></tr>`).join('');
      riskSummary=`${climates[climate.value].label} · 오늘 ${names[Number(start.value)]}, 기준 위험 ${pct(p)}. 모형 호출 ${model.calls}회씩일 때 반복 실험 평균 절대오차는 고전 표본 평균 ${pp(model.classicError)} %p, 양자 진폭 추정 ${pp(model.quantumError)} %p입니다. 네 예산을 모두 비교하면 참값과 양자 눈금의 위치 및 각 눈금이 나오는 확률에 따라 순위가 달라질 수 있습니다.`;
      get('risk-out').innerHTML=`<h3>같은 날씨에서 추정 오차 비교</h3><p>채점 기준은 기온 전이 규칙으로 직접 구한 7일 영하 위험 <b>${pct(p)}</b>입니다. 크게 표시한 값은 나올 수 있는 모든 추정값의 절대오차를 발생 확률로 평균한 값입니다. 작을수록 더 정확합니다.</p><div class="fr-figures">${metrics('고전 · 평균 절대오차',classic,model.classicError)}${metrics('양자 · 평균 절대오차',quantum,model.quantumError)}</div><p class="fr-note">이 예산에서 ${model.quantumError < model.classicError?'양자 진폭 추정':'고전 표본 평균'}의 평균 오차가 더 작습니다. 양자는 정해진 눈금 중 하나를 답합니다. 눈금이 늘어도 참값이 어디에 있는지, 각 눈금이 얼마나 자주 나오는지에 따라 평균 오차는 도리어 커질 수 있습니다.</p><table class="fr-table"><caption>지금 날씨에서 네 호출 예산의 평균 절대오차 (%p)</caption><thead><tr><th scope="col">호출 예산</th><th scope="col">고전</th><th scope="col">양자</th></tr></thead><tbody>${rows}</tbody></table><p>이번 예산에서 자주 읽히는 순서로 보면 ${topTicks}입니다. 눈금마다 참값에서 벗어난 거리에 그 확률을 곱해 더하면 표의 양자 오차입니다.</p><p>이 체험의 날씨·예산 ${coverage.total}조건 중 양자 추정의 평균 오차가 더 작은 경우는 ${coverage.wins}개입니다.</p><small>고전은 독립된 주 ${model.calls}개를 뽑습니다. 양자는 첫 준비 1회와 그로버 반복 ${bins-1}번의 준비·역준비를 합쳐 ${model.calls}회입니다. 준비·역준비 호출만 셉니다. 보조 큐비트, 제어 연산, 위상 판독에 드는 게이트 비용과 실행시간은 별도입니다.</small>`;
      get('risk-out').hidden=false;
      publish('scored','원래 영하 위험 추정',riskSummary);
      root.dispatchEvent(new CustomEvent('labcomplete',{bubbles:true}));
      tutor?.refresh();
    }
    function clearRisk() {
      riskSummary='';
      get('risk-out').hidden=true;
      get('risk-out').replaceChildren();
      reset();
    }
    function ready() {
      const value=estimate.valueAsNumber;
      const valid=estimate.value.trim()!=='' && Number.isFinite(value) && value>=0 && value<=100;
      get('run').disabled=!valid || !strategy();
      get('hint').textContent = !valid ? '0에서 100 사이의 내 예상 위험을 입력하세요.' :
        !strategy() ? '어떤 전략으로 뽑을지 강조 횟수를 고르세요.' :
        run ? '같은 조건의 표본을 20주씩 더 누적할 수 있습니다.' : '예상과 전략이 준비됐습니다.';
    }
    function reset() {
      if (run) previous=recap(run);
      run=null;recent=[];selection=0;
      get('results').hidden=true;
      get('previous').hidden=!previous;get('history').textContent=previous;
      get('run').textContent='각 방식으로 20주 관측';
      const matrix=climates[climate.value].rows;
      get('clue').textContent=`날씨 단서 · 오늘 상태에서 내일 하루 영하일 확률은 ${pct(matrix[Number(start.value)][2])}입니다. 앞으로 7일 중 한 번이라도 영하인 경우를 예상해 보세요.`;
      get('matrix').innerHTML='<table class="fr-table"><thead><tr><th>오늘 ＼ 내일</th>'+names.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+matrix.map((row,i)=>'<tr><th>'+names[i]+'</th>'+row.map(p=>'<td>'+pct(p)+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
      ready();
      tutor?.refresh();
      if(riskSummary) publish('scored','원래 영하 위험 추정',riskSummary);
      else publish('draft','7일 영하 위험 추정','오늘 기온과 날씨, 호출 예산을 고르고 같은 예산으로 두 방식의 추정 오차를 비교하세요.');
    }
    function showWeek() {
      const pair=recent[selection], number=run.total-batchSize+selection+1;
      const row=(label, days) => '<div class="fr-strip"><strong>'+label+'</strong>'+days.map(state=>'<span class="'+(state===2?'frost':'')+'" aria-label="'+names[state]+'">'+temperatures[state]+'</span>').join('')+'</div>';
      get('days').innerHTML='<h3 class="fr-label">'+format(number)+'번째로 뽑힌 두 주의 기온 (°C)</h3><div class="fr-strip head"><strong>날짜</strong>'+Array.from({length:horizon},(_,i)=>'<span>'+(i+1)+'일</span>').join('')+'</div>'+row('기존',pair.classic)+row('양자',pair.quantum);
      get('weeks').querySelectorAll('button').forEach((button,i)=>button.setAttribute('aria-pressed',String(i===selection)));
      tutor?.refresh();
    }
    function collect() {
      ready();
      if (get('run').disabled) return;
      const rows=climates[climate.value].rows, initial=Number(start.value);
      if (!run) {
        const p=curve(rows,initial)[horizon-1], round=Number(strategy().value);
        run={climate:climates[climate.value].label,start:initial,round,estimate:estimate.valueAsNumber,p,q:amplify(p,round),classes:pathClasses(rows,initial),total:0,classHits:0,quantHits:0};
      }
      recent=[];
      for(let i=0;i<batchSize;i++) {
        const classic=ordinaryWeek(rows,initial,Math.random);
        const quantum=amplifiedWeek(run.classes,run.q,Math.random);
        run.classHits+=Number(classic.includes(2));run.quantHits+=Number(quantum.includes(2));
        recent.push({classic,quantum});
      }
      run.total+=batchSize;selection=0;
      get('results').hidden=false;
      get('score').textContent=`내 예상 ${run.estimate}% · 가상 날씨 모형의 7일 영하 위험 ${pct(run.p)} · 차이 ${Math.abs(run.estimate-100*run.p).toFixed(1)}%p`;
      get('class-count').textContent=`${format(run.classHits)} / ${format(run.total)}주 · ${pct(run.classHits/run.total)}`;
      get('quant-count').textContent=`${format(run.quantHits)} / ${format(run.total)}주 · ${pct(run.quantHits/run.total)}`;
      get('class-theory').textContent='한 주를 뽑을 때의 이론 확률 '+pct(run.p);
      get('quant-theory').textContent='강조 '+run.round+'회 후 이론 확률 '+pct(run.q);
      const effect = run.round===0 ? '강조를 끄면 두 방식의 이론 확률이 같습니다.' : run.q>run.p ? '이 전략은 영하를 겪는 주를 더 자주 뽑게 합니다.' : '이 전략에서는 영하를 겪는 주가 오히려 덜 뽑힙니다.';
      get('conclusion').textContent=effect+' 두 방식 모두 같은 날씨 모형을 씁니다. 강조 횟수를 바꿔도 그 모형의 7일 영하 위험은 '+pct(run.p)+'입니다.';
      get('summary').textContent='각 방식에서 '+format(run.total)+'주를 관측했습니다. 최근 20쌍의 일지에서 실제 표본을 확인하세요.';
      get('weeks').innerHTML=recent.map((pair,i)=>{
        const a=pair.classic.includes(2), b=pair.quantum.includes(2), n=run.total-batchSize+i+1;
        return `<button type="button" data-week="${i}" aria-label="${n}번째 표본, 기존 ${a?'영하 있음':'영하 없음'}, 양자 ${b?'영하 있음':'영하 없음'}">${n}<span aria-hidden="true"><i class="${a?'hit':''}"></i><i class="${b?'hit':''}"></i></span></button>`;
      }).join('');
      showWeek();
      get('run').textContent='같은 조건으로 20주 더 관측';ready();
      if (!riskSummary) compareRisk();
      publish('scored','위험 추정과 경로 관찰',riskSummary+' 추가 경로 관찰에서 '+recap(run));
      if(run.total===batchSize) root.dispatchEvent(new CustomEvent('labcomplete',{bubbles:true}));
    }
    start.addEventListener('change', clearRisk);climate.addEventListener('change',clearRisk);
    get('bins').addEventListener('change',clearRisk);
    get('risk-run').addEventListener('click',compareRisk);
    estimate.addEventListener('input',reset);options.forEach(option=>option.addEventListener('change',reset));
    get('run').addEventListener('click',collect);
    get('weeks').addEventListener('click',event=>{
      const button=event.target.closest('button[data-week]');
      if (!button || !run) return;
      selection=Number(button.dataset.week);showWeek();
    });
    reset();
    if (window.QPlayTutor && window.QPlayBloomFrostTutors) {
      const read = () => ({
        climate:climate.value, start:Number(start.value),
        round:strategy() ? Number(strategy().value) : null,
        estimate:estimate.value.trim() && Number.isFinite(estimate.valueAsNumber) &&
          estimate.valueAsNumber >= 0 && estimate.valueAsNumber <= 100 ? estimate.valueAsNumber : null,
        run, previous, recent, selection
      });
      tutor = window.QPlayTutor.mount(root, window.QPlayBloomFrostTutors.frost({
        read, names, climates, horizon, batchSize, pct, amplify, collect,
        risks:(weather, initial) => curve(climates[weather].rows, initial)
      }));
    }
  };
})();
