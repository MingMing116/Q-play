(() => {
  'use strict';
  const chips = [{name:'빨강',gap:1.9},{name:'초록',gap:2.3},{name:'파랑',gap:2.7}];
  const photonEnergy = wavelength => 1240 / wavelength;
  const gaps = [1.12, 1.8];
  const transmission = angle => angle === 90 ? 0 : Math.cos(angle * Math.PI / 180) ** 2;
  // The standalone question calculator can also describe single-chip/single-junction experiments.
  function led(chip, current) {
    return {wavelength:1240 / chips[chip].gap, rate:current * 1e-3 / 1.602176634e-19 * .1, ratio:current / 5};
  }
  function solar(wavelength, material) {
    const e = photonEnergy(wavelength), gap = gaps[material], pairs = e >= gap ? 100 : 0;
    return {e,gap,pairs,usable:pairs * gap,heat:pairs * (e - gap),pass:(100 - pairs) * e};
  }
  const skyMean = exposure => exposure * .4;
  function comparePolar({angle, polarized}) {
    const p = polarized / 100;
    const glare = 100 * ((1 - p) / 2 + p * transmission(angle));
    return {target:50, grayGlare:50, glare, ratio:50 / glare};
  }
  function compareLed({target, band}) {
    const broad = target / (band / 100);
    return {target, broad, direct:target, discard:broad - target};
  }
  function compareCamera({light, noise}) {
    return {analog:light / Math.sqrt(light + noise ** 2), count:Math.sqrt(light)};
  }
  function compareSolar({blue, infrared}) {
    const rows = [0, 1].map(layered => {
      const row = {retained:0, heat:0, pass:0, pairs:0};
      for (const [count, wave] of [[blue,450],[100-blue,infrared]]) {
        const e = photonEnergy(wave);
        const gap = layered && e >= gaps[1] ? gaps[1] : gaps[0];
        if (e < gap) row.pass += count * e;
        else {
          row.pairs += count;
          row.retained += count * gap;
          row.heat += count * (e - gap);
        }
      }
      return row;
    });
    const incident = blue * photonEnergy(450) + (100-blue) * photonEnergy(infrared);
    return {single:rows[0], tandem:rows[1], incident};
  }
  window.QPlayDailyModels = Object.freeze({transmission,led,solar,skyMean,comparePolar,compareLed,compareCamera,compareSolar});

  const fmt = (value, digits = 1) => Number(value.toFixed(digits)).toString();
  function radio(id,key,label,options,selected) {
    const choices = options.map(([value,name]) =>
      `<label class="daily-choice"><input type="radio" name="${id}-${key}" data-key="${key}" value="${value}" ${value === selected ? 'checked' : ''}><span>${name}</span></label>`
    ).join('');
    return `<fieldset><legend>${label}</legend><div class="daily-options">${choices}</div></fieldset>`;
  }
  function slider(id,key,label,value,max,step,unit,start,end) {
    return `<div class="dv-slider"><label for="${id}-${key}">${label}</label><output data-value="${key}" for="${id}-${key}">${value}${unit}</output><input id="${id}-${key}" data-key="${key}" type="range" min="0" max="${max}" step="${step}" value="${value}" aria-valuetext="${value}${unit}"><div class="dv-ends"><span>${start}</span><span>${end}</span></div></div>`;
  }
  function cards(metric, items) {
    return `<div class="dv-metric">${metric}</div><div class="dv-pair">` + items.map((item,i)=>
      `<section class="dv-method dv-method-${i}"><h4>${item.name}</h4><strong data-method-value="${i}">${item.value}</strong>${item.graph || ''}<p>${item.note}</p></section>`
    ).join('') + '</div>';
  }
  function bar(parts, total) {
    return '<div class="dv-bar" aria-hidden="true">' + parts.map(([amount,color]) =>
      `<span class="dv-${color}" style="width:${Math.min(100,100*amount/total)}%"></span>`
    ).join('')+'</div>';
  }
  function waterMarker(glare) {
    // Same luminance transfer and 50-unit target increment for both lenses.
    const gray = level => Math.round(255 * Math.pow(level / 150, 1 / 2.2));
    const bg = gray(glare), mark = gray(glare + 50);
    return '<div class="dv-marker" aria-hidden="true" style="background:rgb('+bg+','+bg+','+bg+');color:rgb('+mark+','+mark+','+mark+')"><b>A</b></div>';
  }
  const opticalMode = '반사광 줄이기', channelMode = '광자 통신 비교';
  const labs = {
    polar: {
      title:'같은 표식, 다른 눈부심', intro:'물속 표식에서 오는 빛에는 정해진 편광 방향이 없다고 가정합니다. 표식과 반사광이 각각 100만큼 들어오면, 렌즈를 어느 각도로 돌려도 표식은 양쪽 모두 50입니다.',
      defaults:{angle:90,polarized:80}, model:comparePolar,
      controls:(id,s)=>radio(id,'polarized','반사광 중 한 방향으로 편광된 몫',[[0,'0%'],[50,'50%'],[80,'80%']],s.polarized)+slider(id,'angle','반사광 방향과 렌즈 축의 각도',s.angle,90,5,'°','나란함 · 0°','직교 · 90°'),
      setup:s=>`편광도 ${s.polarized}% · 렌즈 각도 ${s.angle}°`,
      visual:(s,r)=>cards('렌즈 뒤에 남은 눈부심 · 상대 광량',[
        {name:'회색 렌즈',value:'50', graph:waterMarker(r.grayGlare)+bar([[r.grayGlare,'light']],100),note:'표식 50 · 표식/눈부심 1배'},
        {name:'편광 렌즈',value:fmt(r.glare), graph:waterMarker(r.glare)+bar([[r.glare,'light']],100),note:`표식 50 · 표식/눈부심 ${fmt(r.ratio,2)}배`}
      ]),
      caption:'A는 물속의 같은 표식입니다. 눈부심이 진할수록 표식과 배경의 대비가 약해집니다. 막대는 두 렌즈에 들어온 눈부심 100 중 남은 양을 보여 줍니다.',
      result:(s,r)=>`회색 렌즈의 눈부심은 50, 편광 렌즈는 ${fmt(r.glare)}입니다. 표식은 둘 다 50입니다. `+(Math.abs(r.glare-50)<.005?'두 렌즈에 남은 눈부심이 같습니다.':r.glare<50?`축을 맞추어 표식 대비 눈부심을 줄였습니다. 표식/눈부심 비는 1배에서 ${fmt(r.ratio,2)}배가 됩니다.`:'렌즈가 반사광 방향 성분을 더 많이 통과시켜 오히려 회색 렌즈보다 눈부십니다.'),
      why:'회색 렌즈는 모든 방향을 절반씩 통과시킵니다. 반사광에 편광 성분이 있다면, 편광 렌즈를 그 방향과 45°보다 가깝게 놓을 때는 회색 렌즈보다 더 눈부십니다. 45°에서는 두 렌즈가 같고, 90°에서는 편광 렌즈가 눈부심을 가장 많이 줄입니다. 이 밝기 차이는 고전 파동광학으로도 설명됩니다.',
      next:'렌즈를 90°에서 45°와 0°로 돌려 보세요. 이어서 광자 통신 비교로 옮겨 단일광자 측정이 남기는 흔적을 살펴보세요.',
      ref:'표식은 비편광광입니다. 두 렌즈의 비편광 투과율은 ½입니다. 반사광 중 선편광 몫을 p, 렌즈 축과의 각도를 θ라 하면 투과되는 눈부심은 100 × [(1−p)/2 + p cos²θ]입니다. 이상적 렌즈를 가정하며 광량 단위는 상대값입니다.',
      unit:{angle:'°'}
    },
    led: {
      title:'표시등에 필요한 빛 맞추기', intro:'빨간 표시등에서 같은 대역의 빛이 같은 양만큼 나와야 합니다. 광원을 고른 뒤 표시등에 도달하지 못하는 빛이 얼마나 생기는지 살펴보세요.',
      defaults:{target:20,band:20}, model:compareLed,
      controls:(id,s)=>radio(id,'target','표시등에 도달할 빨간빛',[[10,'10 mW'],[20,'20 mW'],[40,'40 mW']],s.target)+radio(id,'band','필터 앞 광원의 빨강 대역 비중',[[20,'20%'],[50,'50%'],[100,'100%']],s.band),
      setup:s=>`빨강 ${s.target} mW · 광원 속 빨강 ${s.band}%`,
      visual:(s,r)=>cards('같은 표시등에 필요한 전체 광원 출력',[
        {name:'광원 + 빨강 필터',value:`${fmt(r.broad)} mW`,graph:bar([[r.target,'energy'],[r.discard,'heat']],r.broad),note:`표시등 ${s.target} · 걸러진 빛 ${fmt(r.discard)} mW`},
        {name:'색맞춤 LED',value:`${fmt(r.direct)} mW`,graph:bar([[r.direct,'energy']],r.broad),note:`표시등 ${s.target} · 걸러진 빛 0 mW`}
      ]),
      caption:'두 막대의 눈금은 같습니다. 보라색은 목표색으로 도달한 광출력, 주황색은 표시등에서 쓰지 못한 광출력입니다.',
      result:(s,r)=>`빨간빛 ${s.target} mW를 얻는 데 필터 방식은 ${fmt(r.broad)} mW, 색맞춤 LED는 ${s.target} mW의 빛을 내야 합니다. `+(r.discard>0?`목표 대역에 빛을 집중해 ${fmt(r.discard)} mW의 불필요한 광출력을 줄였습니다.`:'이미 광원에서 빨간빛만 나오므로 걸러지는 빛도, 두 방식의 차이도 없습니다.'),
      why:'LED에서는 전자와 정공이 만나며 칩의 에너지 간격에 가까운 빛을 냅니다. 재료로 빛의 색을 고르면 나중에 필터에서 버릴 색을 덜 만들어도 됩니다.',
      next:'목표 대역 비중을 100%로 올려 두 방식이 같아지는 조건을 찾아 보세요. 이어서 20%로 되돌리고 표시등의 목표 광출력을 두 배로 높여 보세요.',
      ref:'필터 대역에 들어가는 비중을 f, 목표색의 광출력을 L이라 하면 필터 앞 광원은 L/f, 이상적 대역 LED는 L을 내야 합니다. 필터의 목표 대역 투과율과 LED의 대역 내 방출 비중을 100%로 둡니다. mW는 빛의 출력입니다. 실제 전기소비량에는 소자의 전기→빛 변환효율도 영향을 줍니다.'
    },
    camera: {
      title:'같은 야경을 두 센서로 읽기', intro:'같은 노출로 찍은 하늘에서 판독 방식만 바꿉니다. 신호대잡음비가 높을수록 하늘의 고른 밝기를 한 픽셀에서 더 또렷하게 읽을 수 있습니다.',
      defaults:{light:4,noise:3}, model:compareCamera,
      controls:(id,s)=>radio(id,'light','하늘 픽셀당 평균 검출 신호',[[4,'어두움 · 4전자'],[16,'보통 · 16전자'],[64,'밝음 · 64전자']],s.light)+radio(id,'noise','일반 센서의 읽기 잡음',[[0,'0전자'],[3,'3전자'],[6,'6전자']],s.noise),
      setup:s=>`평균 신호 ${s.light}전자 · 읽기 잡음 ${s.noise}전자`,
      visual:(s,r)=>cards('하늘에서 기대하는 신호대잡음비 · 클수록 선명',[
        {name:'일반 전하 판독',value:r.analog.toFixed(2),graph:'<canvas class="dv-photo" data-camera="analog" width="72" height="42" aria-hidden="true"></canvas>',note:'광자 도착의 흔들림 + 읽기 잡음'},
        {name:'이상적 광자 계수',value:r.count.toFixed(2),graph:'<canvas class="dv-photo" data-camera="count" width="72" height="42" aria-hidden="true"></canvas>',note:'광자 도착의 흔들림'}
      ]),
      caption:'두 모의 사진에 같은 광자 기록을 넣고 같은 밝기 눈금을 씁니다. 숫자는 여러 번 촬영할 때 기대하는 값입니다. 아래에서 새 장면을 촬영해 한 장씩 비교할 수 있습니다.',
      result:(s,r)=>`학습 모형의 신호대잡음비는 일반 판독 ${r.analog.toFixed(2)}, 이상적 계수 ${r.count.toFixed(2)}입니다. `+(s.noise===0?'읽기 잡음을 없애자 두 영상이 같아졌습니다. 하늘에 남은 얼룩은 광자 도착 수가 흔들린 자국입니다.':`판독 잡음을 없애 평균 신호 대비 선명도가 ${fmt(r.count/r.analog,2)}배가 됩니다. 광자 도착 자체의 흔들림은 남습니다.`),
      why:'일반 센서도 개별 광자를 흡수합니다. 모인 전하량을 읽을 때 더해지는 잡음이 약한 신호를 가릴 수 있습니다. 광자 도착을 하나씩 분리해 세는 이상적 장치에서도 도착 횟수의 흔들림은 남습니다.',
      next:'같은 읽기 잡음으로 하늘을 밝게 해 선명도 비가 얼마나 작아지는지 보세요. 읽기 잡음을 0으로 만들면 같은 광자 기록에서 두 사진이 같아집니다.',
      ref:'평균 검출 전자 수를 N, 일반 센서 읽기 잡음의 표준편차를 σ라 하면 신호대잡음비는 N/√(N+σ²)입니다. 이상적 계수기에서는 √N입니다. 두 센서의 검출 효율은 같고 광자 도착은 포아송 분포입니다. 실제 계수기의 암계수, 불감 시간, 포화와 휴대폰 영상 보정은 제외했습니다.'
    },
    solar: {
      title:'햇빛 100개의 에너지 나누기', intro:'두 전지에 같은 빛을 보냅니다. 아래층 재료는 실리콘으로 같고 두 층 설계에만 높은 문턱의 위층이 있습니다. 파란빛과 긴 파장의 빛이 어디에 흡수되는지 비교하세요.',
      defaults:{blue:50,infrared:950}, model:compareSolar,
      controls:(id,s)=>slider(id,'blue','100개 중 파란 광자 수 · 450 nm',s.blue,100,5,'개','모두 적외선','모두 파란빛')+radio(id,'infrared','나머지 광자의 적외선 파장',[[950,'950 nm'],[1200,'1200 nm']],s.infrared),
      setup:s=>`파랑 ${s.blue}개 · ${s.infrared} nm 적외선 ${100-s.blue}개`,
      visual:(s,r)=>cards('100개에서 전하 쌍에 남는 에너지 · eV',[[r.single,'실리콘 단일층'],[r.tandem,'독립접점 두 층']].map(([row,name])=>({
        name,value:`${fmt(row.retained)} eV`,graph:bar([[row.retained,'energy'],[row.heat,'heat'],[row.pass,'pass']],r.incident),note:`${row.pairs}쌍 · 열 ${fmt(row.heat)} eV · 통과 ${fmt(row.pass)} eV`
      }))),
      caption:'같은 눈금에서 보라색은 전하 쌍에 남은 몫, 주황색은 열, 회색은 흡수되지 않은 빛입니다. 세 몫을 더하면 두 전지에서 같은 입사 에너지가 됩니다.',
      result:(s,r)=>`같은 빛에서 실리콘 단일층은 ${fmt(r.single.retained)} eV, 독립접점 두 층은 ${fmt(r.tandem.retained)} eV를 전하 쌍에 남깁니다. `+(s.blue?`두 전지 모두 ${r.single.pairs}쌍을 만들지만 위층에서 파란빛을 받아 열로 갈 ${fmt(r.tandem.retained-r.single.retained)} eV를 더 남겼습니다.`:r.single.pairs?'이 적외선은 위층을 지나 같은 실리콘에 흡수됩니다. 두 설계의 열 손실이 같습니다.':'입사 광자가 어느 문턱도 넘지 못해 두 전지 모두 빛이 통과합니다.'),
      why:'짧은 파장은 한 광자에 든 에너지가 큽니다. 높은 문턱에서 흡수하면 한 쌍에 더 많은 에너지가 남고, 문턱을 지나쳐 열로 가는 초과분이 줄어듭니다. 두 전지 모두 반도체의 양자적 에너지 구조를 씁니다.',
      next:'파란빛의 수를 0개로 내리세요. 이제 적외선을 950 nm에서 1200 nm로 바꾸면 두 전지에 흡수되는 광자 수가 어떻게 달라지나요?',
      ref:'광자 에너지는 1240/파장(nm) eV입니다. 단일층의 밴드갭은 1.12 eV이고 두 층 설계는 위 1.80 eV, 아래 1.12 eV입니다. 처음 문턱을 넘는 층에서 광자 하나가 쌍 하나를 만들고 초과 에너지는 열로 갑니다. 두 층은 독립적으로 전하를 수집합니다. 밴드갭 에너지의 합은 실제 전기 출력의 상한으로, 반사·재결합·전압 손실 등은 생략합니다.',
      unit:{blue:'개'}
    }
  };

  // Share the photon realization between both images; only the analog readout adds noise.
  function randomFrom(seed) {
    let state = seed >>> 0;
    return () => {state = (Math.imul(1664525,state) + 1013904223) >>> 0; return (state + .5) / 4294967296;};
  }
  const widths = [5,6,4,7,3,5,6,4,6,4,5,3,6,4,4];
  const heights = [12,16,9,20,15,12,23,17,10,14,19,22,12,17,10];
  function makeFrame(light,noise,seed) {
    const photons = randomFrom(seed), electronics = randomFrom(seed ^ 0x917abc29);
    const w=72, h=42, analog = new Uint8ClampedArray(w*h*4), count = new Uint8ClampedArray(w*h*4);
    function write(buffer, index, level) {
      buffer[index] = level * .74; buffer[index+1] = level * .88;
      buffer[index+2] = level; buffer[index+3] = 255;
    }
    let x0=0,building=0;
    for(let x=0; x<w; x++) {
      if(x-x0>=widths[building]) {x0=x;building++;}
      for(let y=0; y<h; y++) {
        const roof=h-heights[building];
        const sky=y<roof;
        const scene=sky ? 1 : ((x-x0)%3===1 && (y-roof)%5===2 ? 1.9 : .26);
        const stop=Math.exp(-light*scene);
        let draws=0, product=1;
        do {draws++; product*=photons();} while(product>stop);
        const detected=draws-1;
        const normal=Math.sqrt(-2*Math.log(electronics())) * Math.cos(2*Math.PI*electronics());
        const index=(y*w+x)*4;
        write(count,index,116*detected/light);
        write(analog,index,116*(detected+noise*normal)/light);
      }
    }
    return {analog,count};
  }
  function drawFrames(root, state, seed) {
    const frames=makeFrame(state.light,state.noise,seed);
    for (const canvas of root.querySelectorAll('canvas[data-camera]')) {
      const ctx=canvas.getContext('2d');
      if (!ctx) continue;
      const image=ctx.createImageData(canvas.width,canvas.height);
      image.data.set(frames[canvas.dataset.camera]); ctx.putImageData(image,0,0);
    }
  }

  function mount(id,root) {
    const config = labs[id], isPolar = id === 'polar';
    const key = 'q-play-daily-comparisons-v2-'+id;
    let state = {...config.defaults}, history = [], seed=319518, channel, channelActive=false, channelState, tutor;
    try {
      const saved=JSON.parse(localStorage.getItem(key) || '[]');
      if (Array.isArray(saved)) history=saved.filter(item=>typeof item==='string' && item.length<800).slice(0,3);
    } catch {}
    const modes=isPolar ? `<div class="dv-modes" role="group" aria-label="편광 실험 선택"><button type="button" data-mode="optics" aria-pressed="true">${opticalMode}</button><button type="button" data-mode="channel" aria-pressed="false">${channelMode}</button></div>` : '';
    root.innerHTML=`<div class="daily-lab">${modes}<div class="dv-optics" data-comparator><section class="daily-work">
      <div class="daily-controls"><div><h3>${config.title}</h3><p class="daily-sub">${config.intro}</p></div><div class="daily-controls" data-settings></div>
      <div class="daily-buttons"><button type="button" class="daily-run" data-run>이 조건 기록하기</button><button type="button" class="daily-reset" data-reset>조건 원래대로</button></div></div>
      <div class="daily-observe"><div data-visual></div><p class="daily-sub" data-caption></p>${id==='camera' ? '<button type="button" class="daily-reset dv-shutter" data-shutter>같은 조건으로 다시 촬영</button>' : ''}
      <div class="daily-result" aria-live="polite"><strong>현재 조건의 비교</strong><p data-report></p></div></div></section>
      <details class="daily-reference"><summary>참고사항 · 모형과 계산 방법</summary><p>${config.ref}</p></details></div>
      ${isPolar ? '<div data-channel hidden></div>' : ''}
      <section class="daily-records" data-records hidden><h3>최근 비교 기록</h3><ol data-history></ol></section></div>`;
    const el = name => root.querySelector('[data-'+name+']');
    el('caption').textContent=config.caption;
    function current() {
      const result=config.model(state);
      return {label:(isPolar?'반사광 · ':'')+config.setup(state),text:config.result(state,result)};
    }
    function emit(status) {
      root.dispatchEvent(new CustomEvent('labresult',{bubbles:true,detail:{...current(),status}}));
    }
    function displayHistory() {
      el('records').hidden=!history.length;
      const list=el('history'); list.replaceChildren();
      for (const entry of history) {
        const li=document.createElement('li'); li.textContent=entry; list.append(li);
      }
    }
    function remember(record) {
      const entry=record.label+' · '+record.text;
      history=[entry,...history.filter(item=>item!==entry)].slice(0,3);
      try {localStorage.setItem(key,JSON.stringify(history));} catch {}
      displayHistory();
    }
    function render() {
      const result=config.model(state);
      el('visual').innerHTML=config.visual(state,result);
      el('report').textContent=config.result(state,result);
      if (id==='camera') drawFrames(el('visual'),state,seed);
      for (const [name,unit] of Object.entries(config.unit || {})) {
        const text=state[name]+unit;
        el('settings').querySelector('[data-value="'+name+'"]').textContent=text;
        el('settings').querySelector('[data-key="'+name+'"]').setAttribute('aria-valuetext',text);
      }
      tutor?.refresh();
    }
    function controls() {el('settings').innerHTML=config.controls(id,state);}
    function onInput(event) {
      const input=event.target;
      if(!input.dataset.key || event.type !== (input.type==='radio' ? 'change':'input')) return;
      state[input.dataset.key]=Number(input.value);
      render(); emit('preview');
    }
    el('settings').addEventListener('change',onInput);
    el('settings').addEventListener('input',onInput);
    el('reset').addEventListener('click',()=>{
      state={...config.defaults}; seed=319518; controls(); render(); emit('preview');
      el('settings').querySelector('input:checked,input[type="range"]')?.focus();
    });
    el('run').addEventListener('click',()=>{
      remember(current()); emit('scored'); tutor?.refresh();
      root.dispatchEvent(new CustomEvent('labcomplete',{bubbles:true}));
    });
    el('shutter')?.addEventListener('click',()=>{seed=(seed+153731)>>>0; render();});
    if(isPolar) {
      const panel=el('channel');
      panel.addEventListener('labresult',event=>{
        channelState=event.detail;
        if(channelState.status==='scored') remember(channelState);
        tutor?.refresh();
      });
      for(const button of root.querySelectorAll('[data-mode]')) button.addEventListener('click',()=>{
        channelActive=button.dataset.mode==='channel';
        for(const tab of root.querySelectorAll('[data-mode]')) tab.setAttribute('aria-pressed',String(tab===button));
        panel.hidden=!channelActive; el('comparator').hidden=channelActive;
        if (channelActive) {
          channel ??= window.QPlayPolarChannel.mount(panel);
          channel.activate();
        } else {render();emit('preview');}
      });
    }
    controls();displayHistory();render();emit('preview');
    if(window.QPlayTutor) {
      const latest=()=>channelActive && channelState ? channelState : current();
      const prompts=['지금 조건에서 두 방식은 어떻게 달라요?','최근 비교 기록을 읽어 줘','어떤 조건을 바꿔 볼까요?'];
      function intent(question,memory) {
        const q=question.toLowerCase().replace(/\s/g,'');
        if (/(기록|방금저장|최근저장)/.test(q) && /(최근|지난|지금|내|실험|비교|저장|직전|방금|제출|측정)/.test(q)) return 'record';
        if (/(어떤조건|다음에|무엇부터|어떻게시작|뭘바꿔)/.test(q)) return 'next';
        if (/(지금|현재|이조건|이번|여기서|지금화면)/.test(q) && /(조건|차이|결과|비교|방식|작동|눈부심|얼룩|신호|에너지|표시등|일치)/.test(q)) return 'current';
        if (/^(왜(요|죠|그래요|그런가요)?|쉽게|더쉽게)[?!.？]*$/.test(q) && memory?.lab===id) return 'why';
        return null;
      }
      tutor=window.QPlayTutor.mount(root,{
        id,prompts,greeting:config.intro,emptyHelp:'비교하고 싶은 방법이나 현재 화면의 조건을 물어보세요.',
        describe:()=>latest().label,contextKey:()=>latest().label+'|'+latest().text+'|'+(history[0]||''),
        prefersLive:(q,m)=>Boolean(intent(q,m)),answer(q,m) {
          const type=intent(q,m); if(!type) return null;
          let text=latest().label+'. '+latest().text;
          if(type==='record') text=history.length?'가장 최근에 기록한 비교입니다. '+history[0]:'아직 기록한 조건이 없습니다. 화면에서 두 방식을 비교한 뒤 기록 버튼을 눌러 주세요.';
          if(type==='why') text=channelActive?'두 축 중 보낸 사람과 다른 축을 골라 측정하면 처음 준비한 편광이 바뀔 수 있습니다. 공개한 비트 중 일부가 어긋날 수 있고, 통신선의 잡음도 어긋남을 만듭니다.':config.why;
          if(type==='next') text=channelActive?'중간에서 읽는 비율을 0%와 100%로 바꾸세요. 통신선 오류를 0%로 유지하고 공개 비트를 늘리면 읽은 흔적을 발견할 기회가 어떻게 달라지나요?':config.next;
          return {text,followups:prompts,memory:{lab:id,topic:type},usesRecord:type==='record' || type==='current'};
        }
      });
    }
  }
  window.Labs=window.Labs||{};
  for(const id of Object.keys(labs)) window.Labs[id]=root=>mount(id,root);
})();
