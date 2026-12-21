(() => {
  'use strict';
  // Scaled winter chill, spring warmth, and days after April 1. Illustrative records.
  const archive = [
    ['A', .20, .15, 13], ['B', .32, .68, 6], ['C', .78, .87, -1],
    ['D', .87, .23, 8], ['E', .56, .40, 6], ['F', .17, .87, 3],
    ['G', .65, .63, 3], ['H', .38, .27, 9]
  ];
  const heldout = [
    ['봄 온기가 많은 해', .83, .75, 1],
    ['두 지표가 모두 낮은 해', .29, .28, 7],
    ['두 지표가 중간인 해', .46, .57, 6]
  ];
  const modes = {both: [1, 2], winter: [1], spring: [2]};
  const gamma = Math.PI ** 2 / 4;
  const dayLabel = offset => offset < 0 ? '3월 ' + (32 + offset) + '일' : '4월 ' + (1 + offset) + '일';
  const fixed = n => n.toFixed(2);
  const meanDate = records => records.reduce((sum, record) => sum + record[3], 0) / records.length;
  function compare(target, mode) {
    const axes = modes[mode];
    const rows = archive.map(record => {
      const delta = axes.map(i => record[i] - target[i]);
      const distance2 = delta.reduce((sum, d) => sum + d * d, 0);
      // |<ψ(x)|ψ(y)>|² for tensor products of RY(πx)|0>.
      const q = delta.reduce((product, d) => product * Math.cos(Math.PI * d / 2) ** 2, 1);
      return {record, dist: Math.sqrt(distance2), g: Math.exp(-gamma * distance2), q};
    });
    function predict(key) {
      const total = rows.reduce((a, r) => a + r[key], 0);
      return rows.reduce((a, r) => a + r[key] * r.record[3], 0) / total;
    }
    return {rows, classic: predict('g'), quantum: predict('q')};
  }
  function validateSeasons(mode) {
    const errors = {classic:0, quantum:0};
    for (const target of heldout) {
      const forecasts = compare(target, mode);
      for (const key of Object.keys(errors)) errors[key] += Math.abs(forecasts[key]-target[3])/heldout.length;
    }
    return errors;
  }
  const modeLabels = {both:'겨울·봄 모두', winter:'겨울 추위만', spring:'봄 온기만'};
  const scoreDate = value => dayLabel(Math.round(value));
  const css = `
    .bl-lab{color:#202841;line-height:1.6;overflow-wrap:break-word}.bl-lab *{box-sizing:border-box}.bl-lab h2,.bl-lab h3,.bl-lab p{margin:0}.bl-lab h2{font-size:1.2rem;letter-spacing:-.035em}.bl-lab h3{font-size:1.05rem}
    .bl-controls,.bl-frame,.bl-provenance{border:1px solid #d9deea;background:#fff;border-radius:14px;padding:clamp(14px,2.3vw,23px);margin:0 0 12px}.bl-controls{background:#f5f7ff}.bl-lab small,.bl-note{color:#4c5670}.bl-lab small{font-size:.88rem}.bl-controls-in{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin:.8rem 0}.bl-controls-in label{display:grid;gap:5px;font-weight:650}.bl-controls-in select{appearance:none;color:#202841;font:inherit;background:#fff;border:1px solid #8c95ad;border-radius:8px;min-height:44px;padding:7px 30px 7px 10px;width:100%;background-image:linear-gradient(45deg,transparent 50%,#323f64 50%),linear-gradient(135deg,#323f64 50%,transparent 50%);background-position:calc(100% - 15px) 53%,calc(100% - 10px) 53%;background-size:5px 5px;background-repeat:no-repeat}
    .bl-target{display:flex;flex-wrap:wrap;gap:8px}.bl-target span{padding:4px 10px;background:white;border:1px solid #cbd2e8;border-radius:6px;font-size:.95rem}.bl-target b{color:#293ca4}.bl-return{margin-top:.65rem!important;font-size:.9rem;color:#87501d}.bl-yearlist{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:.85rem 0}.bl-year{background:white;border:1px solid #bdc5da;color:#27314a;border-radius:10px;text-align:left;padding:10px 12px;font:inherit;width:100%}.bl-year:hover:not(:disabled){background:#f3f5ff;border-color:#7384d9}.bl-year[aria-pressed=true]{border-color:#4359ce;background:#f0f2ff;box-shadow:inset 0 0 0 1px #4359ce}.bl-year:disabled{cursor:default;color:#505a6f;background:#fafbfd}
    .bl-head,.bl-pair,.bl-draft,.bl-results{display:flex;align-items:center;gap:8px}.bl-head,.bl-pair{justify-content:space-between}.bl-head{margin-bottom:4px;font-size:1.04rem}.bl-head i{width:17px;height:17px;line-height:15px;display:inline-block;border-radius:4px;border:1px solid #929cb8;text-align:center;color:transparent;font-style:normal;font-size:.78rem}.bl-year[aria-pressed=true] i{background:#364dc3;color:white;border-color:#364dc3}.bl-year .bl-date{display:block;margin-bottom:.4rem;font-weight:650;color:#283552}.bl-pair{font-size:.85rem;color:#4e5670;font-variant-numeric:tabular-nums}.bl-pair em{flex:1;height:4px;background:#e1e5f2;overflow:hidden;border-radius:3px}.bl-pair em b{display:block;background:#717fb3;height:100%}.bl-pair em[data-axis="2"] b{background:#b1644b}.bl-masked{font-size:.85rem;color:#60677b}
    .bl-draft{justify-content:space-between;flex-wrap:wrap;background:#f4f5fc;border-radius:9px;padding:10px 12px}.bl-draft strong{display:block}.bl-draft button{background:#354bc4;color:white;border:0;border-radius:7px;padding:9px 14px;font:inherit;font-weight:650;min-height:44px}.bl-draft button:disabled{background:#e0e4ee;color:#586075;cursor:default}.bl-lab :is(button,select,summary):focus-visible{outline:3px solid #3855df;outline-offset:2px}.bl-lab [hidden]{display:none!important}
    .bl-results{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,8rem),1fr));margin:.8rem 0}.bl-stat{background:#f1f3f8;border:1px solid #dbe0ea;border-radius:10px;padding:11px;min-width:0}.bl-stat strong,.bl-stat b,.bl-stat small{display:block}.bl-stat b{font-size:clamp(1.1rem,2.4vw,1.48rem);font-variant-numeric:tabular-nums}.bl-stat.me{background:#fff3ed;border-color:#e7bcae}.bl-stat.q{background:#f0f2ff;border-color:#c2cbfa}.bl-stat.q b{color:#3245ad}.bl-lab .bl-lesson{border-left:3px solid #445bd2;padding-left:10px;margin:.6rem 0}.bl-lab summary{cursor:pointer;font-weight:680;min-height:28px}.bl-provenance p{margin-top:8px}.bl-tablewrap{overflow-x:auto;margin-top:10px}.bl-table{width:100%;border-collapse:collapse;font-size:.9rem}.bl-table th,.bl-table td{padding:5px 7px;text-align:left;border-bottom:1px solid #dde2ec;font-variant-numeric:tabular-nums}.bl-log{margin:.45rem 0 0;padding-left:1.45rem;color:#404b64;font-size:.95rem}
    @media(max-width:700px){.bl-yearlist,.bl-results{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:540px){.bl-controls-in{grid-template-columns:1fr;gap:8px}.bl-year{padding:8px}.bl-draft button{width:100%}.bl-controls,.bl-frame,.bl-provenance{padding:13px}.bl-results{gap:6px}}
  `;
  window.Labs = window.Labs || {};
  window.Labs.bloom = root => {
    root.innerHTML = `<style>${css}</style><div class="bl-lab">
      <section class="bl-controls"><h2>올해의 날씨 단서</h2><p>겨울에 얼마나 추웠고 봄에 얼마나 따뜻했는지 0~1 지수로 비교합니다. 수가 클수록 추위나 온기가 많습니다.</p>
        <div class="bl-controls-in"><label>예측할 해 <select data-year>${heldout.map((r,i) => '<option value="'+i+'">'+r[0]+'</option>').join('')}</select></label>
        <label>비교에 쓸 단서 <select data-mode><option value="both">겨울 추위와 봄 온기 모두</option><option value="winter">겨울 추위만</option><option value="spring">봄 온기만</option></select></label></div>
        <div class="bl-target" data-target></div><h3>같은 여덟 해로 만든 두 예보</h3><p>같은 날씨 차이도 거리 커널과 회전 커널에서 서로 다른 유사도가 됩니다. 회전 커널의 상태 겹침은 고전 컴퓨터로도 같은 값이 나옵니다. 두 유사도 곡선이 개화일 예측을 얼마나 바꾸는지 살펴보세요.</p><div class="bl-results" data-forecasts aria-live="polite"></div><div class="bl-draft"><small>단서를 하나씩 가리고 예보가 얼마나 움직이는지 보세요.</small><button type="button" data-model-score>두 예보 채점하기</button></div><p class="bl-return" data-return hidden>관측일을 한 번 열어 본 해입니다. 이번에는 단서나 과거 해를 바꿔 예측을 수정해 보세요.</p></section>
      <section class="bl-frame"><h2>내 예보에 쓸 과거 해 고르기</h2><p>올해와 닮았다고 생각하는 해를 한두 개 고르세요. 두 개를 고르면 두 개화일의 중간 날짜를 예측합니다.</p>
        <div class="bl-yearlist" role="group" aria-label="예보에 사용할 과거 해" data-records></div>
        <div class="bl-draft"><div aria-live="polite"><strong data-draft>고른 해가 없습니다.</strong><small data-draft-note>드래그 없이 해를 눌러 선택하거나 뺄 수 있습니다.</small></div>
        <button type="button" data-submit disabled>예측 제출하고 관측일 열기</button></div></section>
      <section class="bl-frame" data-result hidden><h2 tabindex="-1" data-result-heading>누가 개화일을 가깝게 맞혔을까요?</h2><div data-output></div></section>
      <section class="bl-frame" data-history hidden><h3>최근 예보 기록</h3><ul class="bl-log" data-log></ul></section>
      <details class="bl-provenance"><summary>참고사항 · 고전·양자 방식은 어떻게 예측할까요?</summary>
        <p>고전 방식은 기상 지표의 거리를, 양자 방식은 큐비트에 담은 두 날씨 상태의 겹침을 씁니다. 두 방식은 과거 여덟 해에 각각 유사도만큼 비중을 주어 개화일을 평균합니다. 유사도는 1에 가까울수록 닮았다는 뜻입니다.</p>
        <div data-table class="bl-tablewrap"></div>
        <p>각 지수에 π를 곱한 각도로 두 큐비트를 회전시킵니다. 과거 해의 회전 후 올해의 회전을 거꾸로 적용해 두 큐비트가 모두 0으로 측정될 확률을 계산합니다. 가린 계절은 두 해 모두 회전각 0을 씁니다.</p>
        <p>지표별 차이가 Δ일 때 고전 유사도는 exp(−π²ΣΔ²/4), 양자 유사도는 ∏cos²(πΔ/2)입니다. 날씨 차이가 작을 때 두 식의 2차 항까지 일치하도록 고전 폭을 정했습니다. 회전 커널의 상태 겹침은 바로 이 코사인 제곱 공식으로 고전 컴퓨터에서도 정확히 계산합니다.</p></details>
      <details class="bl-provenance"><summary>참고사항 · 실제 벚꽃 관측과의 비교</summary><p>체험의 날씨와 개화일은 교육용 가상 자료입니다. 초기 연구에서는 23지점의 222개 지점·연도 사례로 8·12·16·20큐비트 모형을 살펴봤습니다. 16큐비트 모형의 평균 절대오차는 2.760일, 고전 RBF-SVR은 2.727일이었습니다.</p></details></div>`;
    const el = key => root.querySelector('[data-'+key+']');
    const yearSelect = el('year'), modeSelect = el('mode');
    const chosen = new Set(), seen = new Set(), history = [];
    let submitted = false, attemptNumber = 0, tutor;
    const recordButtons = archive.map(record => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'bl-year';
      el('records').append(button);
      button.addEventListener('click', () => {
        if (chosen.has(record)) chosen.delete(record);
        else if (chosen.size < 2) chosen.add(record);
        submitted = false;
        draw();
      });
      return button;
    });
    const emit = (status,label,text) => root.dispatchEvent(new CustomEvent('labresult',{bubbles:true,detail:{status,label,text}}));
    function chosenName() { return Array.from(chosen, r => r[0]+'년').join('·'); }
    function ownForecast() { return meanDate(Array.from(chosen)); }
    function draw() {
      const target = heldout[Number(yearSelect.value)], mode = modeSelect.value, axes = modes[mode];
      const clues = ['겨울 추위','봄 온기'];
      const preview=compare(target,mode);
      el('forecasts').innerHTML=[['고전 · 거리 커널',preview.classic],['양자 · 회전 커널',preview.quantum]].map(([label,offset],i)=>`<div class="bl-stat ${i?'q':''}"><strong>${label}</strong><b>${scoreDate(offset)}</b><small>4월 1일에서 ${fixed(offset)}일 뒤</small></div>`).join('');
      el('model-score').disabled = submitted;
      el('target').innerHTML = clues.map((word,i) => '<span>'+word+' <b>'+(axes.includes(i+1) ? fixed(target[i+1]) : '가림')+'</b></span>').join('');
      el('return').hidden = !seen.has(target) || submitted;
      archive.forEach((record,i) => {
        const button = recordButtons[i];
        button.setAttribute('aria-pressed',String(chosen.has(record)));
        button.disabled = !chosen.has(record) && chosen.size === 2;
        const measures = clues.map((word,j) => {
          const axis = j+1;
          if (!axes.includes(axis)) return '<span class="bl-pair bl-masked">'+word+' · 가림</span>';
          return `<span class="bl-pair">${word}<em aria-hidden="true" data-axis="${axis}"><b style="width:${record[axis]*100}%"></b></em>${fixed(record[axis])}</span>`;
        }).join('');
        button.innerHTML = `<span class="bl-head"><b>${record[0]}년</b><i aria-hidden="true">✓</i></span><span class="bl-date">${dayLabel(record[3])} 개화</span>${measures}`;
      });
      el('submit').disabled = !chosen.size || submitted;
      el('draft').textContent = chosen.size ? '내 예측 · '+scoreDate(ownForecast())+' 무렵 ('+chosenName()+')' : '아직 고른 해가 없습니다.';
      el('draft-note').textContent = submitted ? '제출했습니다. 다른 해를 골라 새 예측을 만들어 보세요.' : chosen.size===2 ? '선택한 해 하나를 다시 누르면 다른 해로 바꿀 수 있습니다.' : '과거 해를 눌러 예보에 넣거나 뺄 수 있습니다.';
      if (!submitted) {
        el('result').hidden = true;
        el('output').replaceChildren();
        el('table').textContent = '이번 예보를 제출하면 여덟 해의 유사도 비교표가 열립니다.';
        emit('draft','아직 제출하지 않은 벚꽃 예보',chosen.size ? chosenName()+'으로 예상한 개화일은 '+scoreDate(ownForecast())+' 무렵입니다. 2단계에서 예보를 제출하면 비교할 수 있습니다.' : '두 예보 채점하기를 누르면 선택한 단서에서 두 모형이 며칠씩 빗나갔는지 확인할 수 있습니다. 내 예측도 따로 보탤 수 있습니다.');
      }
      tutor?.refresh();
    }
    yearSelect.addEventListener('change', () => { chosen.clear(); submitted=false; draw(); });
    modeSelect.addEventListener('change', () => { submitted=false; draw(); });
    function verify() {
      if (submitted) return;
      const target = heldout[Number(yearSelect.value)], truth = target[3], mode = modeSelect.value;
      const models = compare(target,mode), mine = chosen.size ? ownForecast() : null, average = validateSeasons(mode);
      const trials = [
        ...(chosen.size ? [{label:'내 예측',value:mine,style:'me'}] : []),
        {label:'고전 · 거리 커널',value:models.classic,style:''},
        {label:'양자 · 회전 커널',value:models.quantum,style:'q'}
      ].map(t => ({...t,error:Math.abs(t.value-truth)}));
      const note = seen.has(target) ? '관측일 확인 후 재시도' : '관측일 공개 전 예보';
      const forecastName = chosenName();
      submitted = true;
      seen.add(target);
      draw();
      const nearest = Math.min(...trials.map(t => t.error));
      const leaders = trials.filter(t => Math.abs(t.error-nearest)<1e-8).map(t => t.label).join('·');
      const pickedWeight = key => {
        const total = models.rows.reduce((sum,r) => sum+r[key],0);
        const picked = models.rows.reduce((sum,r) => sum+(chosen.has(r.record) ? r[key] : 0),0);
        return (100*picked/total).toFixed(1)+'%';
      };
      const summary = `${modeLabels[mode]} 단서로 세 검증 연도를 한 해씩 채점한 평균 절대오차는 고전 ${average.classic.toFixed(3)}일, 회전 커널 ${average.quantum.toFixed(3)}일입니다. 이 상태 겹침은 고전 계산으로도 같은 값을 얻습니다.`;
      el('output').innerHTML = `<p class="bl-lesson"><strong>검증 연도 세 해 평균</strong> · ${summary} 이 자료에서 ${average.quantum<average.classic?'회전 커널':'거리 커널'} 예보가 평균 ${Math.abs(average.classic-average.quantum).toFixed(3)}일 더 가깝습니다.</p><div class="bl-results">${trials.map(t=>`<div class="bl-stat ${t.style}"><strong>${t.label}</strong><b>${scoreDate(t.value)}</b><small>오차 ${fixed(t.error)}일</small></div>`).join('')}<div class="bl-stat"><strong>모의 관측일</strong><b>${dayLabel(truth)}</b><small>${target[0]}</small></div></div>
        <p class="bl-lesson"><strong>${leaders}</strong>의 날짜가 관측일에 가장 가깝습니다. ${chosen.size?'내 예측은 '+forecastName+'의 날짜만 썼습니다.':''} 고전 방식은 날씨 수치의 거리로, 양자 방식은 큐비트에 담은 날씨의 겹침으로 여덟 해의 비중을 정합니다. ${chosen.size?'내가 고른 해의 예보 비중은 고전 '+pickedWeight('g')+', 양자 '+pickedWeight('q')+'입니다.':''} 회전 커널의 상태 겹침은 고전 컴퓨터에서 코사인 제곱으로 계산해도 같습니다. 여기서 예보를 가른 것은 과거 해에 비중을 주는 곡선의 모양입니다.</p><small>표시 날짜는 하루 단위로 반올림하며, 오차는 반올림 전 값으로 계산합니다.</small>`;
      el('result').hidden = false;
      const tableRows = [...models.rows].sort((a,b)=>a.dist-b.dist);
      el('table').innerHTML = '<table class="bl-table"><thead><tr><th>해</th><th>거리</th><th>고전 유사도</th><th>양자 유사도</th></tr></thead><tbody>'+tableRows.map(r=>'<tr><td>'+r.record[0]+'년</td><td>'+fixed(r.dist)+'</td><td>'+fixed(r.g)+'</td><td>'+fixed(r.q)+'</td></tr>').join('')+'</tbody></table>';
      history.unshift(`#${++attemptNumber} ${target[0]} · ${modeLabels[mode]} · ${chosen.size?forecastName+' · 내 예측 '+scoreDate(mine):'모형 비교'} · 고전 오차 ${fixed(Math.abs(models.classic-truth))}일, 양자 오차 ${fixed(Math.abs(models.quantum-truth))}일 (${note})`);
      if (history.length>4) history.pop();
      el('history').hidden = false;
      el('log').innerHTML = history.map(entry=>'<li>'+entry+'</li>').join('');
      emit('scored','개화일 검증 결과',`${target[0]}의 관측일은 ${dayLabel(truth)}입니다. 이날의 오차는 고전 ${fixed(Math.abs(models.classic-truth))}일, 양자 ${fixed(Math.abs(models.quantum-truth))}일입니다. ${summary}${chosen.size?' 내가 고른 '+forecastName+'의 오차는 '+fixed(Math.abs(mine-truth))+'일입니다.':''}`);
      root.dispatchEvent(new CustomEvent('labcomplete',{bubbles:true}));
      el('result-heading').focus({preventScroll:true});
      el('result').scrollIntoView({block:'nearest'});
    }
    el('submit').addEventListener('click', verify);
    el('model-score').addEventListener('click', verify);
    draw();
    if (window.QPlayTutor && window.QPlayBloomFrostTutors) {
      const read = () => {
        const year = Number(yearSelect.value), target = heldout[year];
        return {year, name:target[0], mode:modeSelect.value, selected:Array.from(chosen),
          submitted, truth:submitted ? target[3] : null, previous:history[0]};
      };
      tutor = window.QPlayTutor.mount(root, window.QPlayBloomFrostTutors.bloom({
        read, archive, meanDate, scoreDate, modeLabels,
        compareMode:mode => compare(heldout[Number(yearSelect.value)], mode)
      }));
    }
  };
})();
