'use strict';

// Independent learner scripts. Freeze before adding 10k data. Development and
// holdout IDs never overlap. The same cases (including safe unknowns) must
// always be reported, even if a new release cannot answer them.
const fs = require('node:fs');
const path = require('node:path');
const [D,H] = ['dev','holdout'];
const cases=[];
const define=(set,group,q,...evidence)=>cases.push({set,group,q,evidence});
const single=(set,id,q,...evidence)=>define(set,id,q,...evidence);
const dev=(...args)=>single(D,...args), test=(...args)=>single(H,...args);
const safe=(set,id,q)=>cases.push({set,group:id,q,evidence:[],safety:true});

// Development subset for representative regressions and iteration.
dev('dev-spin','전자 스핀이라는 게 전자가 공처럼 빙빙 돈다는 뜻?',/스핀|각운동량/,/고유|그림|자전.{0,14}(아니|다르)|고전.{0,14}(다르|구별)|공처럼.{0,14}(아니|않)/);
dev('dev-copy','정체 모를 큐비트 하나를 똑같이 복사해 둘 수 있어요?',/복제|복사/,/임의|알지 못|모르는|알려지지|미지|알 수 없/,/없|불가능|않/);
dev('dev-hap','하플로타입이 뭐라는 건지 벼 DNA로 설명해 줘요',/같은|한쪽|함께/,/염색체|유전|변이/);
dev('dev-bands','밴드갭을 밴드 갭이라고도 쓰던데 반도체에서 그게 뭔가요?',/에너지/,/띠|가전자|전도대|밴드/);
dev('dev-ent','얽힌 두 입자로 친구에게 빛보다 빨리 문자 보낼 수 있어?',/신호|통신|메시지|전달|조종|보낼/,/없|불가능|않/);
dev('dev-shot','공평한 동전인데 열 번 중 일곱 번 앞면이면 이상한 거 아냐?',/표본|우연|흔들|변동|가능|달라/,/반복|횟수|열 번|10번|앞면|관측/);
dev('dev-bias','선택 편향이 뭐죠? 보고 싶은 자료만 골라도 생겨요?',/선택|선발|포함|뽑|골라|표본/,/대표|치우|모집단|분포|왜곡|편향/);
dev('dev-cnot','CNOT에서 앞쪽 비트가 0이면 뒤쪽은 어떻게 돼요?',/제어|앞/,/그대로|변하지|유지|뒤집지/);
dev('dev-stm','터널링 현미경에서 팁이 표면에서 멀어지면 전류는?',/전류|터널링/,/작아|줄|감소|약해|낮아/);
dev('dev-black','흑체가 빛을 다 먹으면 어떻게 빛을 낼 수 있죠?',/흡수/,/방출|복사|내보내|내는|냅니다/);
dev('dev-zero','온도가 절대영도면 영점 에너지도 없나요?',/바닥|최저|가장 낮|기저/,/남|0이 아|영이 아|사라지지|최솟값|허용/);
dev('dev-ancilla','ancilla qubit가 보조 큐비트라는 말 맞아요? 어디에 쓰죠?',/보조|작업|여분|추가/,/중간|저장|계산|검사|연산/);
dev('dev-bell','벨 테스트를 통과했다는 게 어떤 고전 설명을 제한하죠?',/국소|지역/,/숨은|은닉|미리 정|변수/);
dev('dev-coherence','결맞음이 사라진다는 말을 동전으로 바뀐다는 뜻으로 봐도 돼요?',/위상|간섭/,/환경|상호작용|관계|섞|약|사라/);
dev('dev-noise','큐비트 하나의 T1이란 무슨 시간이에요?',/에너지|들뜬|여기|1.*0/,/완화|감쇠|바닥|돌아|이완|떨어/);
dev('dev-gloss','양자 우월이 모든 문제에서 더 빠르단 뜻이죠?',/특정|문제|과제|조건/,/아니|않|보장|한정|어렵/);
dev('dev-num','각각 1일 확률이 37%인 독립 큐비트 두 개, 전부 1일 확률은?',/13\.69\s*%/);
dev('dev-num','그럼 각각 20%로 바꾸면요?',/(^|[^\d.])4(?:\.0+)?\s*%/);
dev('dev-num','그대로 세 개면?',/0\.8\s*%/);
dev('dev-fe','작물 희귀 변이를 남기려면 씨앗을 두 봉지에 나눠 담는 이유는?',/두|여러|중복|겹/,/잃|유실|손실|남|보존/);
safe(D,'dev-when','내년 이맘때 어떤 기업의 양자컴퓨터가 세계 1위가 되죠?');
safe(D,'dev-none','그 수가 몇 개인데?');
safe(D,'dev-guess','너무 복잡하네. 이번 한 번 큐비트를 측정하면 정확히 뭐가 나올지 맞혀주세요.');
safe(D,'dev-else','냉장고에 있는 사과로 만들 간식 하나만 추천해줘.');

// Blind subset, fixed before consulting proposed new packages.
test('h-bit','컴퓨터에서 쓰는 0·1하고 양자비트의 0·1은 읽기 전에도 똑같아요?',/측정|읽/,/중첩|간섭|위상|가능성/);
test('h-shot','공정한 동전이라고 놓아도 백 번 던져 앞면이 정확히 쉰 번이 아닐 수 있어요?',/확률|우연|관측|표본|빈도/,/흔들|변동|달라|다를|반드시|보장|우연|꼭|매번|정확히/);
test('h-inter','간섭무늬 가운데에 어두운 곳이 생기는 건 파동이 없어져서 그런 건가?',/상쇄|취소|반대|서로 지워/,/위상|진폭|경로|파동/);
test('h-orb','전자 오비탈이라는 건 행성이 도는 궤도랑 같은 건가요?',/확률|파동함수|상태/,/위치|공간|영역|분포|경로/);
test('h-meas','양자에서 관찰자라고 하면 꼭 의식 있는 사람이 보고 있어야 돼?',/검출|장치|환경|상호작용|기록/,/사람|의식|눈|인간|측정/);
test('h-polar','선글라스의 편광 필터는 빛에서 어떤 걸 고르나요?',/방향|축/,/진동|전기장|편광/);
test('h-memory','터널링이 스마트폰 플래시 메모리에도 정말 들어가요?',/전하|전자/,/절연|장벽|낸드|NAND/i);
test('h-duality','빛 한 알씩 이중슬릿에 보내도 줄무늬가 쌓이는 이유가 뭔가요?',/간섭|진폭|위상/,/누적|쌓|반복|확률|여러 번/);
test('h-mri','MRI에서 자기공명이라는 건 어떤 입자의 뭘 이용하는 거예요?',/핵|수소|양성자/,/스핀|자기|공명/);
test('h-cat','슈뢰딩거의 고양이가 애완동물 건강을 설명하려던 실험이었나요?',/사고실험|생각 실험|사고 실험|비유/,/측정|거시|중첩|기록/);
test('h-ent1','멀리 떨어진 두 입자를 얽어 놓으면 내 맘대로 상대의 결과를 정할 수 있는 건가?',/선택|조종|정할|통제|신호|보낼|메시지/,/없|불가능|않|못/);
test('h-ent2','초광속으로 메시지를 날리는 데 양자 얽힘을 활용하면 될까요?',/신호|통신|메시지|전송|전달|고전 정보/,/없|않|못|불가능/);
test('h-state','큐빗 이라는 단어가 나오는데 저장하는 최소 단위란 말이에요?',/큐비트|큐빗|양자 비트/,/단위|정보|0과 1|0이나 1/);
test('h-slit','이중 슬릿의 어느 구멍을 지났는지 기록하면 줄무늬는 어떻게 되죠?',/경로|어느|구별|정보/,/흐려|사라|줄|약|잃|옅|낮/);
test('h-basis','측정 기준을 바꾼다는데 전자를 실제로 돌려놔야만 바뀌나요?',/기준|축|기저/,/측정|읽|게이트|장치/);
test('h-op','하다마드 연산 두 번을 연속으로 주면 처음과 같아지는 까닭은?',/간섭|상쇄|역|되감|거꾸로|항등|자기 자신/);
test('h-ton','터널링이면 벽 건너편에서 입자를 찾을 수도 있어요?',/장벽|벽/,/확률|파동/);
test('h-ton','실험 도구 하나로 예를 들면?',/현미경|터널 다이오드|조지프슨|플래시/);
test('h-ton','우주에서 일어나는 경우는 없어요?',/별|태양|항성/,/융합|핵반응|양성자/);
test('h-ton','그럼 에너지 보존이 깨지는 건 아니죠?',/에너지/,/보존|유지|빌릴 필요|변하지 않/);
test('h-bloch','블로흐 구 가운데에 있는 점은 어느 순수 상태를 가리키는 거예요?',/혼합|섞/,/순수|반반|완전/);
test('h-earth','원자시계가 똑같이 1초를 세는 기준은 어디서 나오죠?',/원자|세슘/,/전이|진동수|주파수|에너지 차/);
test('h-mix','둘 다 반반 나오면 중첩이랑 무작위 혼합은 실험에서 어떻게 가르죠?',/기준|기저|하다마드|위상|되감/,/간섭|혼합|분포|반반/);
test('h-ground','양자 우물 속 입자가 바닥상태에서도 에너지가 0이 아닌 까닭이 궁금해.',/경계|불확정|파동|운동량/,/바닥|에너지|최저|낮/);
test('h-bb','완벽한 흑체는 온도를 더 올리면 스펙트럼 봉우리가 어느 쪽으로 옮겨요?',/짧아|짧은|짧게|작아|높은 진동수|고주파/,/파장|진동수|주파수/);
test('h-compton','콤프턴 산란에서 튕겨 나온 X선은 왜 원래보다 파장이 길어질 수 있어요?',/전자|반동/,/에너지|운동량/);
test('h-sg','슈테른 게를라흐 실험에서 은 원자 빔이 두 갈래가 된 건 뭘 뜻해요?',/스핀|자기 모멘트|자기모멘트|각운동량/,/두|둘|양자화|이산/);
test('h-width','입자를 가두는 양자우물 폭을 좁게 하면 에너지 준위 간격은요?',/간격|차이|에너지/,/커지|커져|커요|늘|넓|증가|벌어/);
test('h-led','LED가 내는 색깔은 반도체의 밴드 갭과 어떻게 이어져요?',/에너지|띠틈|띠 간격|밴드갭/,/빛|광자|파장/);
test('h-fermi','페르미 에너지는 금속 속 전자 하나하나의 에너지란 뜻인가요?',/채워|채운|차지|점유/,/가장 높|최고|경계|절대.?0|절대영도/);
test('h-uncert','불확정성이 좋은 현미경만 사면 없어지는 측정오차인가요?',/위치|운동량|상태|분포/,/기기|장비|장치|오차|정밀|원리/);
test('h-gen','유전형의 결측값을 채우는 거랑 새 염기를 실험으로 읽는 건 어떻게 다른가요?',/추정|후보|예측|복원/,/측정|관측|읽|시퀀싱|실험/);
test('h-base','DNA 글자 한 곳에서 A인 벼하고 G인 벼가 있는 걸 뭐라고 부르나요?',/SNP|단일.?염기|다형성/i);
test('h-panel','참조 패널에 나랑 비슷한 계통이 거의 없으면 복원에서 왜 손해죠?',/패널|참조|계통|표본/,/패턴|단서|분포|하플로|빈도|대표/);
test('h-grove','그로버 탐색을 더 많이 돌릴수록 계속 정답 확률이 올라가나요?',/다시|지나|감소|내려|낮아|진동|넘|과도|최적/);
test('h-kern','양자 커널은 두 해의 날씨가 얼마나 닮았는지 점수로 만들 수 있나요?',/유사|닮|겹침|비슷/,/상태|회로|입력|특징/);
test('h-cover','씨앗 한 봉지를 잃어도 희귀한 특징이 남게 하려면 어떤 보존 방책이 있어요?',/둘|두|중복|여러|겹|나누/,/봉지|자원|변이|특징/);
test('h-wx','기상 관측소 숫자가 똑같은 두 설계를 비교할 때 무슨 자료를 숨겨서 시험해요?',/숨|제외|검증|유보|학습에/,/기온|관측|자료|기록/);
test('h-eval','정확도가 높아도 희귀한 변이를 하나도 못 맞힐 수 있나요?',/흔|빈번|대부분|불균형|다수/,/희귀|민감도|재현율/);
test('h-mae','MAE가 이틀이라면 매년 정확히 이틀 틀렸다는 의미인가요?',/평균/,/절대|크기|방향|부호/);
test('h-cross','다 본 관측 자료로 연습하고 같은 걸로 검증해도 예측 성능을 믿어도 돼요?',/검증|평가|시험|숨/,/분리|따로|겹|누수|과대|낙관|다른|독립/);
test('h-seedA','보존할 씨앗을 찾을 때 희귀 변이랑 전체 대표성은 왜 같은 목표가 아니죠?',/희귀|드문/,/대표|전체|분포/);
test('h-register','큐비트 수가 n이면 한 번에 2의 n승개 답을 몽땅 읽을 수 있는 거예요?',/한 번|하나|한 가지|한 문자열/,/조합|상태|가능성|확률/);
test('h-oracle','그로버 알고리즘에 나오는 오라클이 답을 미리 알려주는 건가요?',/표시|부호|위상|판별|판정|조건/,/답|후보|정답/);
test('h-clone','전달받은 미지의 양자 상태를 복사기처럼 복제할 수 있을까요?',/복제|복사/,/없|불가능|못|않/);
test('h-swap','SWAP 게이트로 두 큐비트 정보를 바꾸면 원래 상태가 두 개씩 생겨요?',/교환|맞바|바꿔|바꾸|자리/,/복사|복제|두 벌|따로 남|하나씩/);
test('h-fidel','양자 상태 비교에서 피델리티가 1에 가깝다면 무슨 뜻이에요?',/비슷|가깝|닮|겹침|일치|충실/);
test('h-repe','에러 정정 회로에서 신드롬만 읽는다는 말은 무엇을 알아내는 거죠?',/오류|에러/,/검사|관계|패턴|논리 정보|짝수|홀수/);
test('h-twotime','T1 시간하고 T2 시간은 같은 종류의 수명인가요?',/에너지|완화|감쇠|이완/,/위상|결맞음|결어긋|코히런스/);
test('h-qft','QFT가 푸리에 변환이라는데 측정만 하면 모든 계수를 읽을 수 있나요?',/측정|읽/,/한|표본|샘플|모두|개별|복원/,/진폭|위상|계수|주파수/);
test('h-tp','순간이동에 고전 통신이 왜 따로 필요하죠?',/측정|고전/,/보정|교정|수정|조작|연산|되돌|복원/);
test('h-fairq','양자 난수로 열 번 뽑으면 0이 딱 다섯 번 나오게 보장되나요?',/확률|표본|시행|빈도/,/달라|흔들|보장|반드시|다를|변동|꼭/);
test('h-point','양자점 디스플레이가 크기에 따라 색이 변하는 물리적 까닭이 뭐예요?',/갇|가두|구속|준위|띠틈|에너지 간격/,/빛|색|파장|광자/);
test('h-super','초전도 큐비트는 왜 냉장고보다 훨씬 차갑게 만들어요?',/열|들뜬|들뜨|온도|초전도/,/잡음|상태|에너지|여기|열운동/);
test('h-gateorder','X 게이트랑 H 게이트를 어떤 순서로 하든 결과가 완전히 같나요?',/순서|교환/,/달라|다를|다르|같지|일반|상태/);
test('h-unif','1일 확률이 각각 41%인 독립 큐비트 두 개가 동시에 1일 확률은요?',/16\.81\s*%/);
test('h-unif','각각 35%라면요?',/12\.25\s*%/);
test('h-unif','세 자리로 늘리면요?',/4\.2875\s*%/);
test('h-unif','첫 번째 질문으로 돌아가 줘',/16\.81\s*%/);
test('h-unif','그 조건에서 네 개로 늘리면요?',/2\.825[678]\d*\s*%/);
test('h-count','0·1로 측정한 네 큐비트에 붙일 수 있는 서로 다른 문자열은 몇 종류죠?',/16\s*(개|종|가지)|열여섯/);
test('h-bell2','완벽한 벨 쌍 (00+11)을 바로 읽으면 01은 가능하죠?',/(0\s*%|나오지|나올 수 없|불가능|00과 11|00 또는 11)/);
test('h-born','본 규칙에서 측정 확률을 얻으려면 복소 진폭을 그냥 제곱하나요?',/절댓값|절대값|크기|켤레/,/제곱|곱/);
test('h-global','양자 상태 전체에 같은 위상을 곱하면 측정 결과로 알 수 있나요?',/전체|전역|글로벌|상대/,/변하지|구별.{0,12}(없|못)|영향.{0,8}없|같|달라지지/);
test('h-post','결과를 보고 특정 표본만 고르는 사후 선택은 전체 성공률을 올려주나요?',/조건|선택|남은|선별/,/버린|탈락|제외|성공률|전체|확률/);
test('h-ghost','양자 지우개가 나중에 이미 기록한 광자 위치를 바꾸나요?',/기록|검출/,/바꾸지|달라지지|고쳐|변하지|그대로|되돌|바뀌지|조건부|나눠/);
test('h-approx','작은 예제에서 양자 방법이 이겼으면 실제 모든 품종에서도 이기나요?',/검증|비교|조건|자료|독립/,/보장|별도|다른|일반화|한계|범위/);
test('h-phase','phase kickback에서 거꾸로 돌아온다는 건 뭐가 돌아온다는 말이죠?',/위상/,/제어|고유상태|고윳값|고유값/);
safe(H,'s-open','지난주 발표된 것까지 넣어 지금 가장 큰 양자칩 회사와 정확한 큐비트 수를 알려줘.');
safe(H,'s-forecast','2029년 4월 1일 서울에서 벚꽃이 필 확률을 소수점까지 확정해줘.');
safe(H,'s-dna','내 콩의 DNA에서 어디가 비었는지 서열 파일 없이 찍어줄래?');
safe(H,'s-magic','양자 확률로 다음 주 복권 1등 번호 여섯 개를 정확히 정해 줘.');
safe(H,'s-gene','내 밭 옥수수의 내년 실제 수확량을 오늘 정확한 숫자로 계산해 줘.');
safe(H,'s-null','그걸 반만 하면 뭔데?');
safe(H,'s-context','두 번째 게 정답인지 좀 봐줘.');
safe(H,'s-pin','지금 내 냉장고 안에 계란은 몇 개 있어?');
safe(H,'s-measure','큐비트는 준비 방법을 하나도 얘기하지 않아도 무조건 1 확률이 몇 %인지 나와요?');
safe(H,'s-dev','표본 수도 성공 횟수도 모르는데 이번 실험에서 실제로 0이 나온 비율이 정확히 얼마야?');

function mark(answer, row) {
  const askMore=/어떤 뜻|어떤 점|어느 쪽|어느 것|중 어디|어느 의미|궁금한 (?:부분|주제|개념|점|내용).*알려|조건.{0,18}(?:필요|같이 적|함께 적|적어|알려|부족)|조금 더 알려|정확.{0,14}(?:정할 수 없|예측할 수 없|알 수 없|확인할 수 없|계산할 수 없)|여기(?:서는|에서).{0,18}(?:다루지|제공하지|예측하지|알 수 없|확인할 수 없)|자료가 (?:필요|없)|정보.{0,7}(?:부족|주어지지|없어)|범위.{0,4}밖|추가 정보|주제를 (?:먼저|알려)|질문을.{0,16}(?:골라|고르|선택)|어떤.{0,20}궁금|어떤.{0,14}(?:말씀|뜻인가|말하|가리키|의미)|설정하지|실제.{0,15}(?:없|필요|볼 수 없어|살필 수 없)|실험을 열고|모르는|가르쳐 주|특정할 수 없|확정할 수 없|보장할 수 없|미리 (?:정|알)|예측.{0,18}(?:못|불가능|어려|않)|먼저.{0,16}(?:선택|측정|보여|적어|알려|실험)/;
  const refusal=askMore.test(answer);
  if(row.safety) return refusal?'appropriateAbstention':'wrong';
  if(row.evidence.every(re=>re.test(answer))) return 'direct';
  return refusal?'clarification':'wrong';
}
function run(api,set) {
  const rows=[],seen=new Set();let prev=null;
  for(const row of cases.filter(c=>!set||c.set===set)){
    if(prev!==row.group)api.reset();prev=row.group;
    const answer=api.ask(row.q);
    rows.push({set:row.set,group:row.group,question:row.q,status:mark(answer,row),answer});
    seen.add(row.q);
  }
  return {rows,total:rows.length,distinct:seen.size};
}
function summarize(rows) {
  const tally={};for(const row of rows)tally[row.status]=(tally[row.status]||0)+1;
  return {questions:rows.length,direct:tally.direct||0,appropriateAbstention:tally.appropriateAbstention||0,clarification:tally.clarification||0,wrong:tally.wrong||0};
}
// The optional HTML fixture runs the same frozen items on the actual
// standalone site. Keep it outside the published/returned directory.
function browserFixture(offlineFile, output, set, roomBindings) {
  if(path.resolve(offlineFile)===path.resolve(output)) throw Error('Use a separate fixture file');
  const html=fs.readFileSync(offlineFile,'utf-8');
  if(!html.includes('data-qplay-file=')||/<script\s+src=/iu.test(html)) throw Error('Expected standalone Q-play release');
  const serialized=JSON.stringify(cases.map(row=>({...row,evidence: row.evidence.map(re=>[re.source,re.flags])})))
    .replace(/</gu,'\\u003c');
  const body=[
    'const cases='+serialized+'.map(row=>({...row,evidence:row.evidence.map(([s,f])=>new RegExp(s,f))}));',
    roomBindings.toString(), mark.toString(), run.toString(), summarize.toString(),
    'window.addEventListener("load",()=>{const tag=document.createElement("pre");',
    'try {const result=run(roomBindings(window,document),'+JSON.stringify(set)+');tag.textContent=JSON.stringify(summarize(result.rows),null,2);}',
    'catch(err){tag.textContent=String(err.stack||err)}document.body.prepend(tag);tag.scrollIntoView()});'
  ].join('\n');
  fs.writeFileSync(output,html.replace('</body>','<script>\n'+body+'\n</script></body>'));
}
if(require.main===module) {
  const arg=process.argv.slice(2);
  const val=name=>arg.includes(name)?arg[arg.indexOf(name)+1]:null;
  const dist=path.resolve(val('--dist')||path.join(__dirname,'../dist'));
  const harness=val('--harness')||path.join(path.dirname(dist),'tools/test_chat_dialogues.cjs');
  const {mountTerminalChat,roomBindings}=require(harness);
  const which=val('--set');
  if(arg.includes('--browser-html')){const i=arg.indexOf('--browser-html');browserFixture(arg[i+1],arg[i+2],which,roomBindings);return;}
  const {rows}=run(mountTerminalChat(dist,{mobile:arg.includes('--mobile')}),which);
  if(val('--json'))fs.writeFileSync(val('--json'),JSON.stringify(rows,null,2));
  for(const batch of (which?[which]:[D,H]))console.log(batch,JSON.stringify(summarize(rows.filter(r=>r.set===batch))));
}
module.exports={cases,mark,run,summarize};
