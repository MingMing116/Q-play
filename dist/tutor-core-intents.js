(() => {
  'use strict';
  // A short everyday expression must identify a subject as well as what the
  // learner wants to know. Each accepted branch returns an existing answer.
  // Numerical exercises and requests for the current record keep their own route.
  const scopes = [
    ['born',/(?:보른|본)(?:의)?(?:규칙|룰|법칙)|bornrule/u],
    ['purity',/양자순도|상태의?순도|순수도|순도|순수(?:한)?상태/u],
    ['mean',/기댓값|기대값|관측량평균|측정값들?의?평균|측정점수의?평균/u],
    ['tensor',/텐서곱|tensorproduct|복합양자계/u],
    ['ancilla',/보조(?:큐비트|비트|자리)|앤실라|안실라|ancilla|작업큐비트/u],
    ['swap',/스왑|스와프|스와핑|swap(?:gate)?|교환게이트/u],
    ['parity',/패리티|패러티|홀짝(?:검사|측정|판독|정보|성)|짝홀(?:검사|측정|판독|성)|parity/u],
    ['ghz',/ghz|지에이치[지제]|그린버거혼/u],
    ['wstate',/w(?:형)?상태|더블유(?:상태|얽힘)|wstate/u],
    ['post',/사후(?:선택|선별)|후선택|postselection|포스트셀렉션/u],
    ['reversible',/가역(?:성|논리|연산|게이트|회로|계산)|되돌릴수있는(?:논리|계산)|토폴리|toffoli/u],
    ['cphase',/제어(?:위상|z)|조건부위상|cphase|controlledphase|cz/u],
    ['bias',/판독(?:오류|편향|비대칭|오차|보정)|비대칭판독|측정편향|측정판독기/u],
    ['marginal',/주변(?:확률|분포|화)|marginal/u]
  ];
  // List the more specific questions first, such as asking which error was
  // missed rather than just asking whether an error changes parity.
  const rules = {
    born:[
      ['how',/x(?:로|기준)|플러스기준/u], ['example',/복소|허수|0\.3.{0,4}0\.4|진폭에i/u],
      ['why',/(?:경로|길).*(?:그냥|바로|따로|확률).*(?:합|더)|(?:경로|길).*간섭/u],
      ['compare',/(?:확률과?진폭|진폭과?확률|언제확률|언제진폭|기록).*(?:더|합|구별)/u],
      ['simple',/마이너스|음수|음의진폭/u], ['limits',/단한번|한번만|한번측정|한번재|단일측정/u],
      ['check',/정규화|합이1|합으로검|목록.*합/u], ['extra1',/직교하지|비직교/u]],
    purity:[
      ['extra1',/유니터리|(?:회전|돌려).*(?:순수|순도|정제)/u], ['extra0',/복제|복사금지|미지상태.*두/u],
      ['compare',/원하는상태|목표|정확히준비|충실도/u], ['how',/어느(?:축|방향)|몇(?:축|방향)|세(?:축|방향)|x.*y.*z/u],
      ['why',/(?:얽힘|얽힌|전체).*(?:일부|한쪽|한자리|섞|혼합)|(?:일부|한쪽).*순도/u],
      ['simple',/반반|50대50|동전|무작위|플러스상태.*순수/u], ['limits',/한번|하나만|한쌍/u],
      ['check',/범위밖|0\.45|최솟값보다|최댓값보다/u]],
    mean:[
      ['extra0',/(?:x와z|x랑z|x와y|가환).*(?:더|합할|합쳐)/u],['extra1',/단위|상수.*곱|점수.*바꾸/u],
      ['compare',/x.*z|두기준|다른기준/u], ['simple',/(?:평균|기댓값|기대값).*0.*(?:한번|기록|측정기|나오|뜨)/u],
      ['limits',/세(?:종류|가지|값)|분포.*재구성|분포.*복원/u],['why',/0.*\+1|0.*플러스1|0.*플러스일/u],
      ['how',/횟수|0과1|0이랑1|빈도/u],['check',/예측|이론값|표본오차|조금달|차이/u],['definition',/평균.*(?:무엇|뭘|무슨|의미|알려|뜻)|어떤.*평균/u]],
    tensor:[
      ['why',/(?:세(?:개|자리|큐비트)|큐비트세개|3(?:개|큐비트)).*(?:기저|기준|차원|여덟|몇)|차원.*(?:셋|세개)|왜.*(?:곱|차원)/u],
      ['extra0',/칸.*다읽|한번.*(?:읽|기저|정보)|모든진폭/u], ['extra1',/한(?:자리|큐비트).*게이트|항등|다른자리.*연산/u],
      ['compare',/중첩|더하|덧셈/u], ['how',/(?:순서|01|10).*(?:순서|어느|어떤|먼저|왼쪽)|왼쪽.*오른쪽/u],
      ['check',/독립.*(?:점검|확인|검사|기록|검증)|데이터.*독립/u],
      ['limits',/(?:부분|각각|개별|한개씩).*전체|전체.*(?:부분|개별)/u],['example',/균등|고르게|독립.*반반/u],['simple',/표로그|표로보|비유/u]],
    ancilla:[
      ['limits',/리셋|초기화.*(?:되감|언컴퓨트)|초기화하면/u],['how',/홀짝|xor|패리티/u],
      ['extra0',/(?:어느|어떤)경로|경로정보|경로를알|경로.*구별/u], ['why',/치우|비우|되감|정리.*왜|왜.*정리|남겨|남기|방치|찌꺼기|쓰레기/u],
      ['extra1',/재사용|안(?:쓰|쓴)|다시써/u], ['compare',/(?:재면|읽으면|측정하면).*(?:입력|주큐비트|데이터)|입력.*전부/u],
      ['check',/정리.*(?:점검|확인|검증)|제대로.*정리/u], ['simple',/메모|종이|비유/u]],
    swap:[
      ['extra0',/제어|프레드킨|fredkin/u], ['extra1',/기준계|외부.*얽|멀리.*얽|제삼자/u], ['simple',/복사|사본|복제|두군데|두곳/u],
      ['why',/두번|두차례|2번|2회/u], ['how',/cnot|제어not|씨낫/u], ['compare',/열순서|열이름|파일|재정렬|순서만/u],
      ['check',/얽힘.*(?:생|만)|얽히|얽히게|얽힘을만/u],['example',/01.*10|기본항.*부호/u],['limits',/00.*(?:만|입력)|둘다0/u]],
    parity:[
      ['extra1',/모든(?:자리|비트).*(?:뒤집|반전)|다뒤집/u],['limits',/어디|몇번째|위치|어느자리/u],
      ['check',/두(?:번|자리|곳|개).*(?:오류|뒤집)|(?:오류|뒤집).*(?:둘|두곳|두자리)|짝수.*오류|통과.*오류/u],
      ['how',/개별.*(?:말고|없이|않)|어느.*안보고|보조/u], ['compare',/전부|모두재|다측정|하나씩읽/u],
      ['example',/00.*11|11.*00|벨상태/u],['why',/한(?:자리|비트|번|개).*(?:오류|뒤집|바꾸)/u],['extra0',/점수|곱관측|기댓값/u],['simple',/짝수.*(?:모두0|전부0|1이하나도)/u]],
    ghz:[
      ['extra0',/연락|신호|메시지|통신|빛보다|의사전달/u],['compare',/(?:하나|한자리|세번째).*x(?:로|기준)|(?:x기준|x로).*나머지/u],
      ['limits',/잃|분실|떼|버리|소실|유실|제거/u],['how',/만들|게이트순서|준비회로/u],
      ['simple',/동전|고전.*복사|비트복제/u],['example',/부호|마이너스|상대위상/u],['why',/한자리만|한쪽만|하나만재|부분상태/u],
      ['extra1',/(?:네|4)(?:개|자리|큐비트)|다자간/u],['check',/검증|준비.*(?:확인|판정)|000.*111.*(?:확인|보면|검사)/u]],
    wstate:[
      ['extra0',/위상|부호/u],['extra1',/어디.*1.*중첩|위치.*읽고/u],['limits',/잃|버리|유실|떼|소실|없애|제거/u],
      ['example',/(?:첫|한자리|하나).*1.*(?:나머지|남은|둘)/u], ['how',/(?:첫|한자리|하나).*0.*(?:나머지|남은|둘)/u],
      ['simple',/무작위|몰라|랜덤|어딘지|숨겨|숨었/u],['why',/3분의1|삼분의일|왜.*확률/u],['check',/011|두개의1|1이둘/u]],
    post:[
      ['extra0',/결과를(?:보고|먼저)|기준을나중|나중에기준/u], ['extra1',/두배|낮아|비용과|예산/u],
      ['limits',/0개|0건|한건도|하나도|통과가없|전부탈락/u], ['compare',/피드포워드|제어|다음게이트/u],['simple',/과거|소급|이미일어/u],
      ['example',/(?:100%|모두성공|전부성공|다성공).*(?:전체|할때마다|매번|낮)|전체.*다성공/u],
      ['why',/분모|전체수/u],['how',/어떤기록|자료|통계|발표/u],['check',/공정|개선|평가|성능/u]],
    reversible:[
      ['limits',/에너지|냉각|발열|열이|전기|전력/u],['extra1',/중간.*(?:지워|되감|풀)|결과.*(?:사라|보관)/u],
      ['extra0',/역순|반대순서/u], ['compare',/두번|동일게이트|같은게이트/u],['check',/검증|점검|기본입력하나/u],
      ['simple',/and.*(?:복원|입력.*찾|되찾|잃)|출력0.*입력/u],['how',/토폴리.*and|and.*(?:토폴리|표적)/u],
      ['example',/(?:표적|목표).*1|1로시작/u],['why',/and.*(?:어떻게|가역|넣)|and계산/u]],
    cphase:[
      ['extra0',/바꿔도|제어와표적|방향/u],['extra1',/중간.*(?:측정|읽)|측정.*다시/u],
      ['compare',/cnot|제어not|씨낫/u],['check',/취소|되돌|역게이트|역연산|되감/u], ['limits',/언제나얽|무조건얽|항상얽/u],
      ['how',/제어.*(?:항상1|1로고정|1로준비|확정.*1)/u],['why',/11만|11하나|기본입력하나/u],
      ['example',/플러스|확률표.*같|분포.*같|확률.*그대/u],['simple',/180도|반바퀴/u]],
    bias:[
      ['extra0',/여러.*(?:곱|독립)|자리.*독립|공동.*오류표/u],['extra1',/음수|범위밖/u],
      ['check',/오래|예전|지난|다른날/u],['compare',/많이재|횟수.*늘|흔들림|표본오차/u],['limits',/똑같이|구분.*안|구별.*못/u],
      ['simple',/보정|준비.*오류|1.*자주|1이많/u],['example',/0.*(?:보냈|쐈|준비).*1/u],
      ['how',/공식|기록.*(?:비율|확률)|전체.*1/u],['why',/0.*확률.*곱|왜.*실제0/u]],
    marginal:[
      ['extra1',/시행.*수|분모.*변|전체.*횟수/u],['extra0',/반반.*얽|얽힘.*반반/u],['simple',/열.*가리|기록.*버리/u],
      ['limits',/동시.*곱|11.*곱|독립|곱하면/u],['compare',/조건|0일때만|0인.*(?:골|고르)/u],
      ['example',/상관|공동.*다르|둘.*같은데|두자리.*다를/u],['why',/진폭/u],['how',/두번째|둘째/u],
      ['check',/상대.*결과|다른쪽.*전달/u],['definition',/첫자리|맨앞|앞한자리/u]]
  };
  const definition=/(?:뭐(?:야|에|예|죠|지|가요)|뭔가|무엇(?:인|이)|무슨(?:뜻|의미|말)|어떤(?:뜻|의미|개념|원리)|뜻이|의미가|이란|란게|처음들|처음보|개념.*(?:설명|소개)|쉽게.*설명|설명해(?:줘|주))/u;
  function match(question) {
    const q=String(question || '').normalize('NFKC').toLowerCase().replace(/큐빗|큐빝/gu,'큐비트').replace(/\s+/gu,'');
    if(!q || q.length>190 || /내(?:기록|실험|결과)|방금측정|지금화면|구체적(?:예|사례)|다른(?:예|사례)/u.test(q))return null;
    if(/환율|대출|금리|통화스왑|금융|카드결제|금속의?순도|순금|알코올|raid|레이드디스크|메모리패리티|주파수단위|기가헤르츠|ghz단위/u.test(q))return null;
    // Numeric exercises take precedence in QPlayDeep; a new numeric input must
    // never receive a precomputed result from a different classroom exercise.
    if(/[\d.,]+\s*(?:%|퍼센트|초|회|나노|nm|ev|볼트|헤르츠)/iu.test(q) && !/통과.*100%|100%.*(?:전체|매번|할때마다)|0회.*통과/u.test(q))return null;
    const keys=scopes.filter(([,pattern])=>pattern.test(q)).map(([key])=>key);
    let key=keys[0],facet;
    if(keys.includes('ghz') && (keys.includes('wstate')||/w(?:랑|와|는|도|가|에서)/u.test(q)) && /잃|떼|버|유실|제거/u.test(q)) {
      key='wstate'; facet='compare';
    } else if(keys.length>1) return null;
    if(!key) {
      if(/(?:준비|쐈|보냈).*(?:잘못읽|잘못기록)|0.*(?:쐈|보냈).*1.*(?:보정|잘못)/u.test(q) && /0|1/u.test(q)) key='bias';
      else if(/(?:원래|측정)상태.*(?:복사|복제)/u.test(q) && /교환/u.test(q)) key='swap';
      else if(/(?:골라낸|통과한|뽑은)(?:것|기록|표본).*(?:전부성공|모두성공|100%)/u.test(q)) key='post';
      else if(/행렬.*역.*(?:열이|발열|에너지|전력)/u.test(q)) key='reversible';
      else if(/(?:비트|큐비트|파일|기록).*(?:맨앞|첫자리).*(?:빈도|확률).*만/u.test(q))key='marginal';
      else if(/플러스상태.*순수|순수.*플러스상태/u.test(q))key='purity';
      else return null;
    }
    if(!facet) facet=rules[key].find(([,p])=>p.test(q))?.[0];
    if(!facet && definition.test(q))facet='definition';
    if(!facet)return null;
    const rowId='ac-'+key+'-'+facet;
    return window.QPlayDeep?.byId(rowId) ? rowId : null;
  }
  window.QPlayCoreIntents={match};
})();
