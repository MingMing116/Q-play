(() => {
  'use strict';
  // Build search prompts only when the finder is opened. A typed query and each
  // follow-up use the same small calculator; no array of thousands of answers.
  const hc = 1239.841984332; // eV nm
  const joulePerEv = 1.602176634e-19;
  const span = (length, start, step) => Array.from({length}, (_,i) => Number((start+i*step).toFixed(5)));
  const fmt = n => {
    if (n !== 0 && (Math.abs(n)<.001 || Math.abs(n)>=1e7)) return n.toExponential(3);
    return String(Number(n.toFixed(3)));
  };
  const pct = n => fmt(100*n)+'%';
  const norm = text => String(text || '').normalize('NFKC').replace(/(\d),(?=\d{3}(?:\D|$))/gu,'$1')
    .replace(/−/gu,'-').toLowerCase().trim();
  const slug = s => norm(s).replace(/[\s?？.,!·]/gu,'');
  const num = /-?\d+(?:\.\d+)?/gu;
  const source = (label,href) => ({label,href});
  const references = {
    polar:[source('OpenStax · 편광과 말뤼스 법칙','https://openstax.org/books/university-physics-volume-3/pages/1-7-polarization'),
      source('NIST · 독립 시행을 세는 이항분포','https://www.itl.nist.gov/div898/handbook/eda/section3/eda366i.htm')],
    led:[source('OpenStax · 반도체 소자','https://openstax.org/books/university-physics-volume-3/pages/9-8-semiconductor-devices'),
      source('NIST · 기본 물리 상수','https://physics.nist.gov/cuu/Constants/')],
    camera:[source('Hamamatsu · 카메라 신호대잡음비','https://camera.hamamatsu.com/us/en/learn/technical_information/thechnical_guide/calculating_snr.html'),
      source('NIST · 푸아송 계수 모형','https://www.itl.nist.gov/div898/handbook/eda/section3/eda366j.htm')],
    solar:[source('미국 에너지부 · 태양전지에서 에너지가 전달되는 과정','https://www.energy.gov/cmei/systems/solar-photovoltaic-performance-and-efficiency-basics'),
      source('OpenStax · 결정의 에너지 띠','https://openstax.org/books/university-physics-volume-3/pages/9-5-band-theory-of-solids')]
  };
  const variable = (grid,min,max,unit,integer=false) => ({grid,min,max,unit,integer});
  const angle=variable(span(46,0,2),0,180,'deg');
  const photons=variable(span(40,5,5),1,1e6,'count',true);
  const wavelength=variable(span(42,390,8),100,4000,'nm');
  const percent=variable(span(40,2,2),0,100,'%');
  const exposure=variable(span(36,1,1),.001,1e4,'ms');
  const signal=variable(span(40,1,1),.001,1e6,'electrons');
  const frames=variable(span(36,1,1),1,10000,'frames',true);
  const gap=variable(span(40,.75,.05),.1,6,'ev');
  const domains={
    polar:/편광|선글라스|말뤼스|\bpolari[sz](?:er|ing|ed|ation)\b|\bsunglasses\b/iu,led:/\bleds?\b|엘이디|발광\s*다이오드|light[- ]emitting diode/iu,
    camera:/카메라|픽셀|야간\s*(?:사진|촬영)|촬상|사진|\bcamera\b|\bpixels?\b/iu,solar:/태양\s*(?:광|전지)|광전지|\bsolar cells?\b|\bsolar panels?\b|\bphotovoltaic cells?\b/iu
  };
  const group=(domain,left,right,prompt,near) => ({domain,vars:[left,right],prompt,near});
  const pol=group('polar',angle,photons,(a,b)=>'편광 선글라스의 축이 입사 선편광과 '+a+'도이고 광자 '+b+'개를 보내면',0);
  const emit=group('led',wavelength,photons,(a,b)=>'파장 '+a+' nm의 LED에서 광자 '+b+'개가 방출되면',1);
  const speed=group('led',wavelength,variable(span(40,1,1),.001,1e6,'perns'),(a,b)=>'파장 '+a+' nm의 LED가 나노초당 평균 '+b+'개의 광자를 내보내면',1);
  const external=group('led',percent,photons,(a,b)=>'LED의 외부 양자효율이 '+a+'%이고 전자 '+b+'개를 주입하면',0);
  const energy=group('led',gap,photons,(a,b)=>'띠틈 '+a+' eV인 LED에서 광자 '+b+'개가 띠틈 에너지로 방출되면',0);
  const shot=group('camera',signal,frames,(a,b)=>'야간 카메라가 픽셀 하나에 장당 평균 '+a+'개의 광전자를 기록하고 '+b+'장을 합치면',1);
  const photo=group('camera',variable(span(40,.1,.1),.001,1e4,'perms'),exposure,(a,b)=>'야간 카메라가 픽셀당 밀리초마다 평균 '+a+'개의 광전자를 모으고 '+b+' ms 노출하면',1);
  const threshold=group('solar',variable(span(46,360,20),100,4000,'nm'),gap,(a,b)=>'파장 '+a+' nm인 빛을 띠틈 '+b+' eV인 태양전지에 비추면',0);
  const harvest=group('solar',percent,photons,(a,b)=>'흡수한 광자 한 개에서 전하쌍 하나가 생기고 수집 확률이 '+a+'%인 태양전지가 광자 '+b+'개를 흡수하면',0);
  const quantity = (n, noun) => n+' '+noun+(n === 1 ? '' : 's');
  pol.en = (a,b) => 'The axis of ideal polarizing sunglasses is at '+a+'° to the incoming linear polarization. For '+quantity(b,'incident photon')+',';
  emit.en = (a,b) => 'An LED with a wavelength of '+a+' nm emits '+quantity(b,'photon')+'.';
  speed.en = (a,b) => 'An LED with a wavelength of '+a+' nm emits an average of '+quantity(b,'photon')+' per nanosecond.';
  external.en = (a,b) => 'An LED has an external quantum efficiency of '+a+'%. If I inject '+quantity(b,'electron')+',';
  energy.en = (a,b) => 'An LED has a band gap of '+a+' eV and emits '+quantity(b,'photon')+' at the band-gap energy.';
  shot.en = (a,b) => 'My night camera records an average of '+quantity(a,'photoelectron')+' per pixel per frame. If I sum '+quantity(b,'frame')+',';
  photo.en = (a,b) => 'A night camera collects an average of '+quantity(a,'photoelectron')+' per pixel per millisecond. With an exposure of '+b+' ms,';
  threshold.en = (a,b) => 'Light at '+a+' nm hits a solar cell whose band gap is '+b+' eV.';
  harvest.en = (a,b) => 'In a solar cell with a '+a+'% collection probability, each absorbed photon creates one electron-hole pair. If the cell absorbs '+quantity(b,'photon')+',';
  const endings = {
    'pol-pass':'how many photons should pass through on average?',
    'pol-block':'how many photons should be blocked on average?',
    'pol-spread':'what is the standard deviation of the transmitted photon count?',
    'pol-none':'what is the probability that no photons pass through?',
    'led-light':'What is the total light energy in eV?',
    'led-power':'What is the average optical power in nW?',
    'led-count':'how many photons leave the LED on average?',
    'led-band':'What is the total emitted light energy in joules?',
    'cam-sum':'what is the expected signal in photoelectrons per pixel?',
    'cam-spread':'what is the standard deviation of the summed signal in photoelectrons?',
    'cam-rel':'what is the relative fluctuation due to shot noise, as a percentage?',
    'cam-zero':'what is the probability of recording no photoelectrons in one pixel?',
    'cam-expose':'how many photoelectrons should one pixel collect on average?',
    'solar-test':'Does a photon have enough energy to create an electron-hole pair?',
    'solar-heat':'How much excess energy above the band gap does an absorbed photon have?',
    'solar-col':'how many electron-hole pairs will be collected on average?',
    'solar-lost':'how many electron-hole pairs are lost before collection on average?'
  };
  const enQuestion=(f,a,b)=>f.g.en(a,b)+' '+endings[f.id];
  const families=[];
  function add(id,g,question,intent,answer){families.push({id,g,question,intent,answer});}
  function p(a){if(a===90)return 0;if(a===0||a===180)return 1;return Math.cos(a*Math.PI/180)**2;}
  const pref=(a,b)=>'입사 선편광에 대해 축을 '+a+'도로 둔 이상적인 렌즈에서 광자 하나의 통과 확률은 '+pct(p(a))+'예요. ' + b+'개를 독립적으로 보낸다고 보면 ';
  add('pol-pass',pol,'몇 개가 통과할 것으로 예상하나요?',/통과|투과|지나/u,(a,b)=>pref(a,b)+'평균 '+fmt(b*p(a))+'개가 통과해요. 한 번 보낸 묶음의 실제 정수 개수는 이 평균과 다를 수 있어요.');
  add('pol-block',pol,'통과하지 않는 광자는 평균 몇 개인가요?',/막히|막힌|막는|차단|통과하지\s*않|못\s*(?:지나|들어|통과)/u,(a,b)=>pref(a,b)+'평균 '+fmt(b*(1-p(a)))+'개가 통과 검출기에 도달하지 않아요. 통과와 차단의 평균 개수를 더하면 입사 개수로 돌아가요.');
  add('pol-spread',pol,'통과 개수의 표준편차는 얼마인가요?',/표준\s*편차|흔들|변동|오차/u,(a,b)=>pref(a,b)+'통과 개수의 표준편차는 약 '+fmt(Math.sqrt(b*p(a)*(1-p(a))))+'개예요. 전체 개수에 통과 확률과 차단 확률을 곱한 뒤 제곱근을 취했어요.');
  function noHits(logP){
    if(logP===-Infinity)return '0%';
    if(logP===0)return '100%';
    if(logP<Math.log(1e-12))return '0.0000000001% 미만';
    return pct(Math.exp(logP));
  }
  add('pol-none',pol,'하나도 통과하지 않을 확률은 얼마인가요?',/하나도|모두\s*(?:막|차단)|전부\s*(?:막|차단)|(?<![0-9.])0개/u,(a,b)=>pref(a,b)+'전부 차단될 확률은 '+noHits(b*Math.log1p(-p(a)))+'입니다. 광자 하나의 차단 확률을 입사 개수만큼 거듭 곱한 값이에요.');
  add('led-light',emit,'그 빛의 총에너지는 몇 eV인가요?',/총\s*에너지|에너지.{0,8}(?:합|모두)|총합|전부.{0,6}에너지/u,(a,b)=>'진공 파장 '+a+' nm인 광자 하나는 약 '+fmt(hc/a)+' eV예요. 같은 빛 '+b+'개를 합하면 약 '+fmt(b*hc/a)+' eV예요. 이 값은 방출한 빛에 담긴 에너지예요.');
  add('led-power',speed,'빛으로 방출한 평균 출력은 몇 nW인가요?',/출력|파워|전력/u,(a,b)=>'광자 하나의 에너지에 초당 방출 개수를 곱해요. '+a+' nm에서 나노초당 '+b+'개면 평균 광출력은 약 '+fmt((hc/a)*b*joulePerEv*1e18)+' nW예요. 전기 입력 전력을 알려면 구동 전압과 전류 같은 정보가 더 필요해요.');
  add('led-count',external,'밖으로 나오는 광자는 평균 몇 개인가요?',/광자|방출|나오/u,(a,b)=>'외부 양자효율은 밖으로 나오는 광자 수를 주입 전자 수로 나눈 비율이에요. 전자 '+b+'개에 '+a+'%를 곱하면 평균 '+fmt(b*a/100)+'개의 광자가 나와요. 실제 한 묶음에서는 개수가 조금 달라질 수 있어요.');
  add('led-band',energy,'전체 빛 에너지는 몇 줄인가요?',/줄|joule|에너지/u,(a,b)=>'각 광자의 에너지가 띠틈 '+a+' eV와 같다는 단순 모형을 쓰면 '+b+'개는 총 '+fmt(a*b)+' eV예요. 줄로 바꾸면 '+fmt(a*b*joulePerEv)+' J예요. 실제 LED는 한 파장에만 빛을 내지는 않아요.');
  add('cam-sum',shot,'합친 신호의 평균은 광전자 몇 개인가요?',/평균|합친\s*신호|몇\s*개|기댓값/u,(a,b)=>'같은 장면에서 픽셀 하나에 평균 '+a+'개씩 '+b+'장을 합하면 평균 신호는 '+fmt(a*b)+'개예요. 사진을 더하는 경우이고, 장수로 다시 나누어 평균 영상을 만들면 평균 밝기는 원래대로예요.');
  add('cam-spread',shot,'합친 신호의 표준편차는 광전자 몇 개인가요?',/표준\s*편차|흔들림\s*크기/u,(a,b)=>'각 프레임에서 광전자가 독립적인 푸아송 계수로 기록된다고 가정해요. '+b+'장을 합친 평균 '+fmt(a*b)+'개의 제곱근인 약 '+fmt(Math.sqrt(a*b))+'개가 표준편차예요. 판독 잡음과 장면의 움직임은 이 계산에서 제외했어요.');
  add('cam-rel',shot,'광자 계수만으로 생기는 상대 흔들림은 몇 퍼센트인가요?',/상대|퍼센트|잡음률/u,(a,b)=>(b===1?'이 한 장의 픽셀에서 평균 광전자 수는 ':'독립적으로 찍은 '+b+'장을 합하면 평균 광전자 수는 ')+fmt(a*b)+'개예요. 계수의 표준편차를 평균으로 나눈 상대 흔들림은 약 '+pct(1/Math.sqrt(a*b))+'예요. 같은 조건에서 전체 수를 네 배로 늘리면 이 비율은 절반이 돼요.');
  add('cam-zero',photo,'광전자가 하나도 기록되지 않을 확률은요?',/하나도|(?<![0-9.])0개|영\s*개|검출되지/u,(a,b)=>'1밀리초에 평균 '+fmt(a)+'개씩 '+fmt(b)+' ms 동안 모으므로 기대 광전자 수는 '+fmt(a*b)+'개예요. 빛이 일정하고 광전자 도착이 독립적인 푸아송 모형이면 0개일 확률은 '+noHits(-a*b)+'입니다. 실제 사진에서는 센서의 암전류나 판독 잡음도 신호를 만들 수 있어요.');
  add('cam-expose',photo,'이 노출에서 기대하는 광전자 수는 몇 개인가요?',/기대|평균|모으|모일|몇\s*개/u,(a,b)=>'1밀리초당 평균 '+fmt(a)+'개의 광전자를 '+fmt(b)+' ms 동안 모으므로 한 픽셀의 기대값은 '+fmt(a*b)+'개예요. 일정한 밝기의 장면에서 포화되지 않은 센서를 가정했어요.');
  add('solar-test',threshold,'이 광자는 전하쌍을 만들 에너지 문턱을 넘나요?',/문턱|가능|넘|될까|만들|생기/u,(a,b)=>{const e=hc/a;return '진공 파장 '+a+' nm의 광자는 약 '+fmt(e)+' eV예요. 띠틈 '+b+' eV와 비교하면 '+(e>=b?'문턱에 도달해요. 이 조건에서 전하쌍 생성이 가능해도 반사되거나 수집 전에 재결합할 수 있어요.':'에너지가 모자라요. 단일 광자·단일 접합의 이상적인 모형에서는 이 빛으로 띠틈을 건너는 전하쌍을 만들 수 없어요.');});
  add('solar-heat',threshold,'흡수된 광자의 에너지 중 띠틈보다 남는 양은 얼마예요?',/남는|넘치|초과|잉여|열로/u,(a,b)=>{const e=hc/a;return '입사 광자 에너지는 약 '+fmt(e)+' eV, 띠틈은 '+b+' eV예요. '+(e>=b?'광자 하나가 흡수되어 전하쌍 하나를 만들면 띠틈을 넘는 에너지는 약 '+fmt(e-b)+' eV예요. 보통 이 여분은 전하가 식으면서 열로 전달돼요.':'띠틈에 약 '+fmt(b-e)+' eV 모자라므로 이 모형에서는 전하쌍 생성 후 남는 에너지를 계산할 수 없어요.');});
  add('solar-col',harvest,'전하쌍은 평균 몇 쌍 수집되나요?',/평균|수집|몇\s*쌍/u,(a,b)=>'흡수되어 만들어진 '+b+'쌍 중 '+a+'%를 수집하는 모형이므로 평균 '+fmt(b*a/100)+'쌍이에요. 전하를 수집한 비율을 전기 에너지 효율로 바꾸려면 실제 출력 전압도 알아야 해요.');
  add('solar-lost',harvest,'수집 전에 잃는 쌍은 평균 몇 쌍인가요?',/잃|손실|남지|놓치|수집되지/u,(a,b)=>'생긴 '+b+'쌍 중 수집되지 않는 비율은 '+fmt(100-a)+'%예요. 평균 '+fmt(b*(1-a/100))+'쌍을 수집하지 못해요. 전하가 재결합하는 과정 등이 수집 손실에 기여할 수 있어요.');
  const byType=new Map(families.map(f=>[f.id,f]));
  const question=(f,a,b)=>f.g.prompt(a,b)+' '+f.question;
  const key=(f,a,b)=>'life:'+f.id+':'+a+':'+b;
  const shape=q=>slug(norm(q).replace(num,'#'));
  const patterns=new Map(families.map(f=>[shape(question(f,11,22)),f]));
  for(const f of families)for(const [a,b] of [[11,22],[1,22],[11,1],[1,1]]) {
    patterns.set(shape(enQuestion(f,a,b)),f);
  }
  const valid=(spec,x)=>Number.isFinite(x)&&x>=spec.min&&x<=spec.max&&(!spec.integer||Number.isInteger(x));
  function formattedRow(f,a,b) {
    const values=[a,b], spec=f.g;
    if(!values.every((x,i)=>valid(spec.vars[i],x)))return null;
    const different=families.find(t=>t!==f&&t.g===spec);
    const next={why:'daily-'+spec.domain+'-start'};
    if(different) next.compare=key(different,a,b);
    const slot=spec.near, x=values[slot], v=spec.vars[slot];
    let newValue=Number((x===0 ? v.grid[1] : x*2).toFixed(5));
    if(!valid(v,newValue))newValue=v.grid.find(n=>n!==x);
    if(newValue!==undefined && newValue!==x){
      const changed=values.slice();changed[slot]=newValue;next.change=key(f,...changed);
    }
    return {id:key(f,a,b),q:question(f,a,b),en:enQuestion(f,a,b),a:f.answer(a,b),topic:'daily_'+spec.domain,kind:'worked',sources:references[spec.domain],next};
  }
  function previous(id) {
    const [prefix,name,a,b,...rest]=String(id??'').split(':');
    const f=byType.get(name);
    return prefix==='life'&&f&&a!==undefined&&b!==undefined&&!rest.length?{f,values:[Number(a),Number(b)]}:null;
  }
  function exact(text) {
    const average=averagedFrames(text);
    if(average)return average;
    if(!/\d/u.test(text))return null;
    const clean=norm(text), f=patterns.get(shape(clean));
    if(!f)return null;
    const vals=clean.match(num).map(Number);
    return formattedRow(f,...vals);
  }
  const endUnit=[
    ['deg',/^\s*(?:도|°)/u],['nm',/^\s*(?:nm\b|나노미터)/iu],['ev',/^\s*(?:ev\b|전자볼트)/iu],
    ['%',/^\s*(?:%|퍼센트|프로)/u],['frames',/^\s*(?:장|프레임)/u],['ms',/^\s*(?:ms\b|밀리초)/iu],
    ['count',/^\s*(?:개|쌍|알)/u]
  ];
  const englishUnits=[
    ['perns',/^\s*photons?\s*(?:\/|per\s+)(?:ns|nanosecond)\b/u],
    ['perms',/^\s*photoelectrons?\s*(?:per pixel\s*)?(?:\/|per\s+)(?:ms|millisecond)\b/u],
    ['electrons',/^\s*photoelectrons?\b/u],['count',/^\s*(?:(?:identical|incident|incoming|injected|absorbed|emitted|independent|linearly|polari[sz]ed|monochromatic)\s+)*(?:photons?|electrons?)\b/u],
    ['deg',/^\s*(?:degrees?|deg)\b/u],['frames',/^\s*(?:frames?|exposures?)\b/u],
    ['nm',/^\s*nanomet(?:er|re)s?\b/u],['ms',/^\s*milliseconds?\b/u],
    ['ev',/^\s*electron[- ]?volts?\b/u],['%',/^\s*(?:percent|per cent)\b/u]
  ];
  const english=text=>/[a-z]{2}/iu.test(text) && !/[가-힣]/u.test(text);
  const unsupportedEnglish=/\b(?:not|non)[ -]?(?:linearly )?polari[sz]ed|\b(?:partly|partially) polari[sz]ed|\bdepolari[sz]ed|\bunpolari[sz]ed|\bcircular(?:ly)?|\belliptical(?:ly)?|\btwo polari[sz]ers|\b(?:not|non)[- ]linear|\bread(?:out)? noise|\bdark current|\bbackground (?:light|noise)|\b(?:purchase|price|brand|buy|weather)\b|\b(?:per cent|percent(?:age)?|%)\s*points?\b/u;
  const enIntents={
    'pol-none':/\bnone\b|\bno photons? (?:pass|make|are transmitted)|\ball (?:photons? )?(?:are |get )?blocked/u,
    'pol-spread':/\bstandard deviation\b|\bspread\b/u,
    'pol-block':/\bblock|\bstopp?ed\b|\b(?:do not|don't|fail to) pass/u,
    'pol-pass':/\bpass|\btransmit|\bget through|\bmake it through/u,
    'led-power':/\b(?:optical|light) power\b|\boutput power\b|\bpower in (?:nw|nanowatts?)\b/u,
    'led-light':/\b(?:total|combined) (?:light |photon )?energy\b|\benergy in (?:ev|electron.?volts?)\b/u,
    'led-band':/\bjoules?\b|\benergy in j\b/u,
    'led-count':/\bhow many photons|\bphoton (?:count|output)|\bnumber of (?:emitted )?photons/u,
    'cam-sum':/\bexpected|average|mean|sum|total|how many photoelectrons/u,
    'cam-spread':/\bstandard deviation|\bspread/u,
    'cam-rel':/\brelative (?:shot |counting |photon )?(?:noise|fluctuation|uncertainty)|\bpercentage (?:shot )?noise/u,
    'cam-zero':/\b(?:no|zero) (?:detected )?photoelectrons?|\bnone (?:are |were )?(?:detected|recorded)/u,
    'cam-expose':/\bexpect|\bhow many photoelectrons|\bmean|\baverage|\btotal/u,
    'solar-test':/\benough energy|\bovercome|\breach(?:es)? the (?:energy )?threshold|\b(?:make|generate|create|produce) an? (?:electron.hole|charge) pair/u,
    'solar-heat':/\bexcess|\bextra energy|\benergy (?:above|left over)|\bas heat/u,
    'solar-col':/\bcollected|\bcollect on average|\bpairs (?:will|can) (?:we|i) collect/u,
    'solar-lost':/\blost|\buncollected|\bfail to (?:reach|collect)|\bnot collected/u
  };
  // Averaging equal-exposure images needs only the frame count, unlike the
  // total-photoelectron calculation, which also needs the mean signal per frame.
  const numberWords=new Map();
  const small='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
  small.forEach((w,i)=>numberWords.set(w,i));
  const tens='twenty thirty forty fifty sixty seventy eighty ninety'.split(' ');
  tens.forEach((ten,i)=>{
    numberWords.set(ten,(i+2)*10);
    for(let j=1;j<=9;j++)numberWords.set(ten+' '+small[j],(i+2)*10+j);
  });
  ['한','두','세','네','다섯','여섯','일곱','여덟','아홉','열'].forEach((w,i)=>numberWords.set(w,i+1));
  const wordCount=[...numberWords.keys()].sort((a,b)=>b.length-a.length).join('|').replaceAll(' ','[ -]');
  const enFrames=new RegExp('(?:^|\\b)(\\d+|'+wordCount+')\\s+(?:(?:independent|separate|noisy|different|similar|equally|equal|exposure|exposed|aligned|fresh|unbiased|short|consecutive|camera|raw|uncorrelated)[ -]+)*(?:frames?|photos?|photographs?|images?|exposures?)\\b','gu');
  const koFrames=new RegExp('(?:^|[^가-힣0-9.])([0-9]+|한|두|세|네|다섯|여섯|일곱|여덟|아홉|열)\\s*(?:장|프레임)','gu');
  function frameCount(q) {
    // A comparison with a single source image is a baseline, not a second stack.
    q=q.replace(/compared (?:with|to) (?:one|a single) (?:frame|photo|image)|relative to (?:one|a single) (?:frame|photo|image)|한\s*장에\s*비해/gu,' ');
    if(/-\s*\d|\b(?:minus|negative|hundred|thousand)\b/u.test(q))return null;
    const matches=[...q.matchAll(english(q)?enFrames:koFrames)];
    if(matches.length!==1)return null;
    const token=matches[0][1];
    const n=numberWords.get(token.replaceAll('-',' ')) ?? Number(token);
    if(!valid(frames,n))return null;
    const remaining=q.slice(0,matches[0].index)+' '+q.slice(matches[0].index+matches[0][0].length);
    return /\d/u.test(remaining) ? null : n;
  }
  const correlated=/\bcorrelated\b|\bnot (?:statistically )?independent|\b(?:common|shared|fixed.pattern) noise|\b(?:identical |duplicate |copied |correlated |fixed.pattern )(?:photos?|frames?|images?|noise)|\b(?:correlated|identical) noise|\bsame (?:photo|frame|image|file)\b|\b(?:median|weighted average|unequal exposure|systematic|bias drift)\b|독립.{0,5}(?:아니|않)|상관(?:이 있|된)|복사|고정.{0,4}잡음|상관.{0,6}잡음|중앙값|가중.{0,2}평균/u;
  function frameAverageRow(n) {
    if(!valid(frames,n))return null;
    const ratio=1/Math.sqrt(n), level=pct(ratio);
    return {id:'frameavg:'+n,topic:'daily_camera',kind:'worked',
      q:'같은 노출의 독립적인 사진 '+n+'장을 평균하면 한 장에 비해 잡음의 표준편차는 얼마나 줄어드나요?',
      en:'If I average '+quantity(n,'independent frame')+' with equal exposure, how large is the noise standard deviation compared with a single frame?',
      a:'같은 노출에서 잡음의 분산이 같고 사진마다 잡음이 독립이면, 사진 '+n+'장을 평균한 영상의 잡음 표준편차는 한 장의 '+level+'예요. 평균을 내면 잡음의 분산은 원래의 1/'+n+'이 되고, 표준편차는 그 제곱근인 '+fmt(ratio)+'배가 됩니다. 고정된 얼룩처럼 여러 사진에 공통으로 남는 오차는 이 비율로 줄어들지 않아요.',
      sources:references.camera,next:{why:'daily-camera-stack'}};
  }
  function averagedFrames(text) {
    const q=norm(text); if(!/\baverag(?:e|ed|ing)|\bmean\b|평균/u.test(q) ||
      !/noise|standard deviation|variance|standard error|잡음|노이즈|표준편차|표준 편차|분산/u.test(q) ||
      correlated.test(q))return null;
    const n=frameCount(q);return n===null ? null : frameAverageRow(n);
  }
  function quantities(text) {
    return [...text.matchAll(num)].map(m=>{
      const before=text.slice(0,m.index),after=text.slice(m.index+m[0].length);
      let unit=endUnit.find(([,re])=>re.test(after))?.[0] || englishUnits.find(([,re])=>re.test(after))?.[0];
      if(unit==='count'){
        if(/나노초(?:마|당|에)|ns당/iu.test(before.slice(-12)))unit='perns';
        else if(/밀리초(?:마|당|에)|ms당/iu.test(before.slice(-12)))unit='perms';
        else if(/장당|한\s*장(?:에|마다)|프레임당/u.test(before.slice(-19)) || /^\s*개(?:의)?\s*광전자/u.test(after))unit='electrons';
      }
      return {value:Number(m[0]),unit};
    });
  }
  function applied(f,bits,prior) {
    const result=prior?prior.slice():[null,null],used=new Set();
    for(const bit of bits){
      const i=f.g.vars.findIndex(v=>v.unit===bit.unit);
      if(i===-1||used.has(i)||!valid(f.g.vars[i],bit.value))return null;
      used.add(i);result[i]=bit.value;
    }
    return result.every(x=>x!==null)?result:null;
  }
  const incompatible=/아니(?:고|라|면)|아닌|않다고|\b(?:kev|mev|gev|thz|ghz|khz|hz|mm|cm|um|mw|kw)\b|마이크로|메가|기가|다광자|비선형|복굴절|흡수형이\s*아닌|누설|판독\s*잡음.{0,12}(?:포함|있으|고려|더하)|배경광.{0,8}(?:포함|있으)|태양열|트랜지스터|비편광|무편광|원편광|원형\s*편광|편광.{0,3}(?:안\s*된|되지\s*않)|흐린\s*날|출시|브랜드|구매|주가|주식|가격|오늘\s*날씨/u;
  function target(forms,q){
    const candidates=forms.filter(f=>f.intent.test(q) || (english(q) && enIntents[f.id].test(q)));
    // More specific questions such as "몇 개가 막혀서 통과하지 않나요" or
    // "통과 횟수의 표준편차" take precedence over generic '통과' / '몇 개'.
    const priority=['pol-none','pol-spread','pol-block','cam-rel','cam-spread','cam-zero','solar-heat','solar-lost'];
    return priority.map(id=>candidates.find(f=>f.id===id)).find(Boolean) || (candidates.length===1?candidates[0]:null);
  }
  const cleanDomain=text=>Object.entries(domains).filter(([,rx])=>rx.test(text)).map(([k])=>k);
  function match(text) {
    const average=averagedFrames(text);
    if(average)return average;
    const clean=norm(text),domainsFound=cleanDomain(clean),bits=quantities(clean);
    if(domainsFound.length!==1 || incompatible.test(clean) || (english(clean) && unsupportedEnglish.test(clean)) || /\b(?:meV|MeV|GeV)\b/u.test(text))return null;
    // If the question gives a mean per pixel but no stacking, calculate an
    // individual exposure. Use the same named material constants as the lab.
    if(bits.length===1 && domainsFound[0]==='camera' && /평균|기대/u.test(clean) &&
      /광전자|검출.{0,8}광자|기록.{0,8}광자/u.test(clean) && /상대|표준\s*편차/u.test(clean) &&
      !/여러\s*장|합치|누적|겹치|여러\s*프레임/u.test(clean)){
      if(['count','electrons'].includes(bits[0].unit)){
        bits[0].unit='electrons';bits.push({value:1,unit:'frames'});
      }
    }
    if(bits.length===1 && bits[0].unit==='nm' && domainsFound[0]==='solar'){
      if(/실리콘|\bsilicon\b/u.test(clean))bits.push({value:1.12,unit:'ev'});
      else if(/가상\s*재료/u.test(clean))bits.push({value:1.80,unit:'ev'});
    }
    if(bits.length!==2)return null;
    const options=families.filter(f=>{
      if(f.g.domain!==domainsFound[0] || !applied(f,bits))return false;
      if(!english(clean))return true;
      if(f.g===pol && /(?:how many|number of) (?:incident|incoming|input)|how many (?:photons )?(?:were|are) (?:sent|incident)|(?:find|what is|what's|calculate|at what) (?:the )?angle|how many degrees|how many (?:originally|initially)|how many (?:photons? )?(?:hit|came in|went in|entered|arrived|were incident)|how many (?:photons? )?did (?:i|we) send/u.test(clean))return false;
      if(f.g===external)return /\d\s*(?:injected )?electrons?\b/u.test(clean) && /quantum efficiency|\beqe\b/u.test(clean);
      if(f.g===energy)return /band[ -]?gap/u.test(clean);
      return true;
    });
    const picked=target(options,clean);
    return picked?formattedRow(picked,...applied(picked,bits)):null;
  }
  // "150개가 나오나요?" refers to a measured output; "150개를 보내면?"
  // changes the incoming count. Both carry the same unit, so preserve its role.
  function outcomeConfirmation(prior,q,bits) {
    if(prior.f.g!==pol || bits.length!==1 || bits[0].unit!=='count')return null;
    if(/보내|보낸|쏘|쏜|쏴|비추|입사|투입|입력|바꾸|바꿔|바꿀|늘리|줄이/u.test(q))return null;
    if(!/(?:정확히|정말|반드시|꼭|매번|언제나|항상|확실히|보장)|개(?:가|만|씩)?\s*(?:나오|나와|나온|통과|검출|기록|차단|막히|막혀|막힌)/u.test(q))return null;
    const [a,n]=prior.values, count=bits[0].value;
    const blocked=/차단|막히|막혀|막힌|통과하지|통과하지못/u.test(q) ||
      (prior.f.id==='pol-block' && !/통과|지나/u.test(q));
    const chance=blocked?1-p(a):p(a), expected=n*chance, what=blocked?'차단':'통과';
    const base=formattedRow(prior.f,a,n);
    const intro=a+'도에서 '+n+'개를 보내면 '+what+' 개수의 기댓값은 '+fmt(expected)+'개예요. ';
    if(!Number.isInteger(count) || count<0 || count>n)
      return {...base,a:intro+'한 묶음에서 실제로 기록하는 값은 0개부터 '+n+'개 사이의 정수여야 해요.'};
    if(chance===0 || chance===1)
      return {...base,a:intro+'이 이상적인 각도에서는 한 번의 묶음에서도 '+expected+'개가 '+what+'해요. 다른 개수가 나올 확률은 0%예요.'};
    if(/확률|가능성은\s*(?:몇|얼마)/u.test(q)){
      const limit=Math.min(count,n-count);
      let logMass=count*Math.log(chance)+(n-count)*Math.log1p(-chance);
      for(let i=1;i<=limit;i++)logMass+=Math.log((n-i+1)/i);
      return {...base,a:intro+'독립적인 광자라는 가정에서 정확히 '+count+'개가 '+what+'할 확률은 약 '+noHits(Math.min(0,logMass))+'입니다.'};
    }
    return {...base,a:intro+'한 묶음에서 정확히 '+count+'개가 나온다고 보장되지는 않아요. 같은 조건에서 묶음을 여러 번 측정하면 개수는 달라지고, 그 평균이 기댓값에 가까워져요.'};
  }
  function withConditions(row,text) {
    if(row?.id?.startsWith('frameavg:')) {
      const q=norm(text), next=frameCount(q);
      if(next!==null && !correlated.test(q) &&
          /what (?:if|about)|how about|instead|평균|라면|이라면|은요|는요|바꾸/u.test(q))return frameAverageRow(next);
      return null;
    }
    const prior=previous(row?.id);
    if(!prior)return null;
    const q=norm(text),domainsFound=cleanDomain(q);
    if(incompatible.test(q)||(english(q)&&unsupportedEnglish.test(q))||/\b(?:meV|MeV|GeV)\b/u.test(text)||domainsFound.some(d=>d!==prior.f.g.domain))return null;
    // Keep unrelated topics and new, fully worded questions in their own route.
    if(/큐비트|터널링|씨앗|원자시계|유전형|기온|비트\s*오류/u.test(q))return null;
    const bits=quantities(q);
    if (english(q)) {
      if (/\b(?:qubits?|circuit|tunneling|interference|seeds?|genotype)\b/u.test(q))return null;
      if (prior.f.g===pol && bits.length===1 && bits[0].unit==='count' &&
          /\b(?:guaranteed|always|exactly|every time|certain)\b/u.test(q) &&
          !/\b(?:send|input|incident|inject)\b/u.test(q)) {
        const kind=/block/u.test(q)?'차단':'통과';
        const style=/\bprobability|\bchance/u.test(q)?'확률':'보장';
        return outcomeConfirmation(prior,'정확히 '+kind+' '+style,bits);
      }
      if (domainsFound.length)return match(text);
      const options=families.filter(f=>f.g===prior.f.g);
      const picked=target(options,q);
      if (!bits.length) return picked && /how many|how much|what|instead|and the/u.test(q)
        ? formattedRow(picked,...prior.values) : null;
      if (!/what (?:if|about)|how about|instead|change|switch|increase|decrease|set (?:it|the)|now (?:use|try)|use .{1,36}this time/u.test(q))return null;
      const changed=applied(prior.f,bits,prior.values);
      return changed?formattedRow(picked || prior.f,...changed):null;
    }
    const confirmed=outcomeConfirmation(prior,q,bits);
    if(confirmed)return confirmed;
    if(domainsFound.length)return match(q);
    const opts=families.filter(t=>t.g===prior.f.g);
    // A number such as "평균 400개" describes the new input. It does not
    // turn an earlier relative-noise question into a request for the mean.
    const asksNewOutput=/(?:몇|얼마|구해|알고|대신.{0,24}(?:구하|계산)|확률은|표준편차는|상대.{0,3}(?:잡음|흔들림)은)/u.test(q);
    const picked=(bits.length && !asksNewOutput?null:target(opts,q)) || prior.f;
    if(prior.f.g===shot && bits.length===1 && bits[0].unit==='count' &&
       (/광전자|입자|픽셀|검출|평균/u.test(q) || /^(?:그럼|그러면|이번엔|그때)?\s*\d+(?:\.\d+)?\s*개/u.test(q)))bits[0].unit='electrons';
    if(bits.length && /그럼|그때|이라면|라면|이면|면요|바꾸|바꿔|바꿀|바꾼|대신|일\s*때|에서는|으로|은요|는요|에서도|에서는요|몇|얼마/u.test(q)){
      const changed=applied(prior.f,bits,prior.values);
      if(changed)return formattedRow(picked,...changed);
    }
    if(bits.length || q.length>58)return null;
    if(picked!==prior.f && /그럼|그때|같은\s*조건|몇|얼마|은요|는요|확률은|표준편차는|평균은/u.test(q))return formattedRow(picked,...prior.values);
    return null;
  }
  function *catalogue(){
    for(const f of families)for(const a of f.g.vars[0].grid)for(const b of f.g.vars[1].grid){
      yield {id:key(f,a,b),topic:'daily_'+f.g.domain,q:question(f,a,b),en:enQuestion(f,a,b),kind:'worked'};
    }
  }
  window.QPlayEverydayCalc={catalogue,exact,match,withConditions,byId:id=>{
    const average=/^frameavg:([1-9]\d*)$/u.exec(id);
    if(average)return frameAverageRow(Number(average[1]));
    const info=previous(id);return info?formattedRow(info.f,...info.values):null;
  }};
})();
