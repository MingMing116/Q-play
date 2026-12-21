(() => {
  'use strict';
  const c=299792458, h=6.62607015e-34, ev=1.602176634e-19;
  const hc=h*c/ev*1e9;
  const sources=[
    {label:'OpenStax · 빛의 진동수와 광자 에너지',href:'https://openstax.org/books/university-physics-volume-3/pages/6-2-photoelectric-effect'},
    {label:'NIST · 기본 물리 상수',href:'https://physics.nist.gov/cuu/pdf/wallet_2022.pdf'}
  ];
  const clean=q=>String(q||'').normalize('NFKC').replaceAll('µ','μ').replace(/(\d),(?=\d{3}(?:[^\d]|$))/gu,'$1').trim();
  const rounded=v=>Math.abs(v)>=1e6 || Math.abs(v)<1e-3 ? v.toExponential(4) : String(Number(v.toPrecision(6)));
  const targets={energy:'에너지',frequency:'진동수',wavelength:'파장',joule:'줄 단위 에너지',why:'파장과 에너지의 관계'};
  const units={nm:['wavelength',1],나노미터:['wavelength',1],'μm':['wavelength',1000],um:['wavelength',1000],마이크로미터:['wavelength',1000],
    thz:['frequency',1],테라헤르츠:['frequency',1],ghz:['frequency',.001],기가헤르츠:['frequency',.001],ev:['energy',1],전자볼트:['energy',1]};
  const excluded=/물속|물\s*속|유리|굴절률|매질|반도체|띠틈|띠간격|문턱|일함수|최소|최대|광전자|운동\s*에너지|전자의|전자가|전자빔|전이|광전효과|산란|레이저\s*출력|밝기|세기|흡수율|에너지\s*차|평균|분포|스펙트럼\s*폭|파장\s*차|밀도|광자쌍|광자\s*쌍|묶음|펄스의|파워|전력|총\s*에너지|광자\s*(?:두|세|여러|\d+\s*개)|비교|차이|사이|범위|오차|아니|않|이중\s*슬릿/iu;
  function quantity(q) {
    const s=clean(q).replace(/광자\s*1\s*개|1\s*개(?:의)?\s*광자/gu,'광자 하나');
    const values=[...s.matchAll(/[+\-−]?\d+(?:\.\d+)?(?:e[+\-]?\d+)?/giu)];
    if(values.length!==1)return null;
    const m=s.match(/([+\-−]?\d+(?:\.\d+)?(?:e[+\-]?\d+)?)\s*(nm|μm|um|thz|ghz|ev|나노미터|마이크로미터|테라헤르츠|기가헤르츠|전자볼트)(?![a-z])/iu);
    if(!m||m[1]!==values[0][0])return null;
    const [type,scale]=units[m[2].toLowerCase()];
    const value=Number(m[1])*scale;
    if(!Number.isFinite(value)||value<=0)return null;
    const wavelength=type==='wavelength'?value:type==='energy'?hc/value:c*1e-3/value;
    return {wavelength,type,remainder:s.replace(m[0],' ')};
  }
  function target(q,source) {
    const text=q.toLowerCase();
    if(/몇\s*j\b|줄\s*(?:단위|로|인가|이야)|joule/u.test(text))return 'joule';
    const hits=[['energy',/에너지|energy|ev|전자볼트/gu],['frequency',/진동수|주파수|frequency|thz|테라헤르츠/gu],['wavelength',/파장|wavelength|nm|나노미터/gu]];
    let found=null,at=-1;
    for(const [name,re] of hits) {
      if(name===source)continue;
      for(const m of text.matchAll(re)) if(m.index>at){at=m.index;found=name;}
    }
    return found;
  }
  const id=(nm,view)=>'phcalc:'+Number(nm.toPrecision(13))+':'+view;
  function row(nm,view) {
    if(!Number.isFinite(nm) || nm<1e-12 || nm>1e20 || !Object.hasOwn(targets,view))return null;
    const frequency=c*1e-3/nm, energy=hc/nm;
    let a;
    if(view==='frequency') a='진공에서 파장이 '+rounded(nm)+' nm인 빛의 진동수는 약 '+rounded(frequency)+' THz예요. 진공에서 빛이 1초에 가는 거리를 한 파장의 길이로 나누면 초당 진동 횟수를 얻어요.';
    if(view==='energy') a='진공 파장 '+rounded(nm)+' nm인 빛은 광자 하나당 약 '+rounded(energy)+' eV의 에너지를 가져요. 진공 파장을 nm로 쓸 때 약 1,239.84를 파장으로 나누어 계산해요.';
    if(view==='wavelength') a='광자 하나의 에너지가 약 '+rounded(energy)+' eV이고 진동수가 약 '+rounded(frequency)+' THz라면 진공 파장은 약 '+rounded(nm)+' nm예요. 같은 진공에서 높은 진동수는 더 짧은 파장에 해당해요.';
    if(view==='joule') a='진공 파장 '+rounded(nm)+' nm에서 광자 하나의 에너지는 약 '+rounded(energy*ev)+' J예요. '+rounded(energy)+' eV를 줄로 바꾸려면 1.602176634 × 10⁻¹⁹를 곱해요.';
    if(view==='why') a='진공에서 빛은 일정한 속도로 진행하므로, 파장이 짧을수록 같은 시간에 더 많이 진동해요. 광자 하나의 에너지는 진동수에 비례해요. 그래서 '+rounded(nm)+' nm에서 파장만 두 배로 늘리면 광자 하나의 에너지는 약 '+rounded(energy/2)+' eV로 반이 돼요.';
    const q='진공 파장 '+Number(nm.toPrecision(13))+' nm인 빛의 '+targets[view]+'를 확인해 볼까요?';
    const next={why:id(nm,'why'),change:id(nm*2,'energy'),detail:id(nm,view==='frequency'?'energy':'frequency'),check:id(nm,view==='joule'?'wavelength':'joule')};
    if(view==='why')delete next.why;
    return {id:id(nm,view),q,a,kind:'worked',topic:'photon',sources,next};
  }
  function decode(key) {
    const m=String(key??'').match(/^phcalc:(\d+(?:\.\d+)?(?:e[+\-]?\d+)?):(energy|frequency|wavelength|joule|why)$/u);
    return m?{nm:Number(m[1]),view:m[2]}:null;
  }
  function match(question) {
    const s=clean(question);
    const stored=s.match(/^진공 파장 ([-+0-9.e]+) nm인 빛의 (.+)를 확인해 볼까요[?？]?$/u);
    if(stored) {
      const view=Object.keys(targets).find(key=>targets[key]===stored[2]);
      return view?row(Number(stored[1]),view):null;
    }
    if(excluded.test(s.replace(/광자\s*1\s*개/gu,'광자 하나')) || !/광자|\bphoton\b|단색광|진공|빛/iu.test(s))return null;
    const given=quantity(s); if(!given)return null;
    const view=target(given.remainder,given.type);
    return view ? row(given.wavelength,view) : null;
  }
  function withConditions(prior,question) {
    const state=decode(prior?.id),s=clean(question);if(!state || excluded.test(s))return null;
    if(/전자기장|물질파|큐비트|회로|원자|씨앗|기온/u.test(s))return null;
    const given=quantity(s);
    if(given && /라면|이면|바꾸|바꿔|늘리|줄이|일\s*때|말고|이라면|으로|에서는|은요|는요|몇|얼마|에서|면요|면\?/u.test(s))return row(given.wavelength,target(given.remainder,given.type)||state.view);
    if(/파장.{0,6}(?:두\s*배|2\s*배|절반|반으로)/u.test(s))return row(state.nm*(/절반|반으로/u.test(s) ? 0.5 : 2),state.view==='why'?'energy':state.view);
    if(/\d/u.test(s))return null;
    const view=target(s,'');return view && /^(?:(?:그럼|그때|여기서|그러면|같은|그|이번|이|빛|광자|조건|파장|진공|에너지를|으로|에서|의|엔|는|은|을|로|\s))*(?:주파수|진동수|에너지|파장|줄|몇|광자)/u.test(s)?row(state.nm,view):null;
  }
  window.QPlayPhotonCalculator={match,withConditions,byId:key=>{const state=decode(key);return state && row(state.nm,state.view);}};
})();
