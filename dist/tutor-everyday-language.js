(() => {
  'use strict';
  const folded=text=>String(text||'').normalize('NFKC').toLowerCase().replace(/[\s,?!？.!·]/gu,'');
  const names={
    polar:/편광|선글라스|선글래스|색안경|렌즈와빛의방향|빛의방향과렌즈축/,
    led:/led|엘이디|발광다이오드|무드등/,
    camera:/카메라|야간모드|야간촬영|사진|촬영|야경|픽셀|스마트폰.{0,16}찍/,
    solar:/태양전지|태양광패널|태양광발전|태양광전지|광전지|태양전지판/
  };
  const aliases={polarization:'polar',led:'led',photoelectric:'solar'};
  function domains(q){return Object.keys(names).filter(k=>names[k].test(q));}
  function split(text){
    const m=text.match(/^(.{4,150}?(?:이유|원리|까닭|현상|방법))(?:랑|하고|와|과)\s*,?\s*(.{4,150}?(?:이유|원리|까닭|현상|방법))(?:를|을)?\s*(?:둘\s*다|함께|같이|동시에)\s*(?:알려|설명|풀어|말해).{0,14}$/u);
    if(!m)return null;
    const a=domains(folded(m[1])), b=domains(folded(m[2]));
    return a.length===1 && b.length===1 && a[0]!==b[0] ? [m[1],m[2]]:null;
  }
  // Each condition refers to a physical relation, not a topic word alone.
  function match(text,prior){
    const q=folded(text), explicit=domains(q), id=prior?.topic || '';
    const by=key=>window.QPlayDeep?.byId(key);
    if(/측정|관측|검출|관찰/.test(q) && /의식|마음|생각/.test(q) && /기다리|따르|원하|바라|결정|영향|움직|정하/.test(q))
      return by('learn-observer-intro') || by('ph-readout-counts');
    if(explicit.length>1){
      if(explicit.length===2 && explicit.includes('led') && explicit.includes('solar') &&
        /반대|거꾸로|역과정|서로|어떻게달라|원리가같|다른원리/.test(q))return by('daily-led-reverse');
      return null;
    }
    const previous=id.startsWith('daily_')?id.slice(6):aliases[id];
    const d=explicit[0]||previous;
    if(!d || /(?:글씨|화면)(?:가|이|의)?(?:잘안보|깨져)|내일|얼마에|구매|대출|주가/.test(q))return null;
    if(d==='led'){
      if(prior?.rowId==='daily-led-reverse' && /재료|띠틈|밴드갭/.test(q) && /색|파장|빛깔/.test(q))return by('daily-led-material');
      if(!/\d/.test(q) && /전류|밝게|밝기|세게|어둡게|세기|세면/.test(q) && /파랗|파란|파랑|빨갛|빨강|색|빛깔/.test(q))return by('daily-led-current');
      if(/하나하나|한개당|광자하나|빛알하나|한알|낱개/.test(q) && /세지|에너지|세기|강해|밝|변해|커지|강력/.test(q))return by('daily-led-persec');
    }
    if(d==='camera'){
      if(/촬영후|촬영한뒤|찍고|촬영뒤|찍은뒤|편집|보정/.test(q) && /밝|광자정보|신호|그림자|노출/.test(q))return by('daily-camera-gain');
      if(/노이즈|잡음|자글|얼룩|거칠|까끌|지글|점무늬/.test(q) && !/\d|합성|합치|여러장|평균|배|정렬|씬|판독/.test(q))return by('daily-camera-grain');
    }
    if(d==='solar' && /가시광|눈에보이는빛|적외선/.test(q) && /만|가능|이용|쓰|사용|될까/.test(q) && !/\d/.test(q))return by('daily-solar-threshold');
    if(d==='polar'){
      if(/휴대폰|스마트폰|lcd|액정|모니터|화면/.test(q) && /돌리|돌렸|회전|기울|검어|까매|어두워/.test(q))return by('daily-polar-lcd');
      if(/미세먼지|에어로졸|입자농도|먼지농도/.test(q))return by('daily-polar-dust');
      if(/중간|세번째|세장|세개의판|두번째판/.test(q))return null;
      if(/절반|반만|반반|50%|50퍼센트/.test(q) && /통과|지나|투과|전달/.test(q)){
        if(/45도|45°/.test(q))return by('daily-polar-predict');
        if(!/\d+(?:도|°)/.test(q))return by('daily-polar-half');
      }
    }
    return null;
  }
  window.QPlayEverydayLanguage={match,split};
})();
