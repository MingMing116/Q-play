(() => {
  'use strict';

  // The two result columns answer a different question in each lab. Keep the
  // units and scope beside the explanation, and obtain measurements from the UI.
  const guides = {
    qubit: {
      name:'1~4큐비트 실험대', alias:/1[~–-]4큐비트실험대|큐비트실험대/u,
      method:'0과 1이 반반인 두 준비를 비교해요. 동전 혼합에는 위상 표시가 들어 있지 않아요. 큐비트에는 두 가능성 사이의 상대 위상으로 표시를 담고, 다시 합쳐 그 표시를 읽어요.',
      metric:'표시를 한 번 읽는 정확도를 보세요. 재결합한 이상적 큐비트는 100%, 표시를 기록하지 않은 동전은 50%예요. 고전 기록도 표시용 비트 하나를 따로 쓰면 100%예요.',
      limit:'큐비트를 바로 측정하면 표시를 맞힐 확률이 50%예요. 다시 합쳐 드러나는 차이는 위상을 읽는 방법에서 와요. 별도 비트에 쓴 고전 표시와는 읽을 수 있는 정보량이 같아요.'
    },
    dna: {
      name:'유전형 데이터 복원 실험', alias:/유전형데이터복원(?:실험)?|DNA빈칸(?:채우기|복원)/iu,
      method:'벼 DNA의 두 빈칸을 가리고 같은 표를 세 방법으로 읽어요. 이웃 다수결은 양끝이 일치하는 표본에서 가장 흔한 두 칸 조합을 골라요. 점수 방식은 전체 표본의 자리별 빈도와 상관을 쓰고, 고전 전수 비교와 한 층 양자 회로가 같은 점수표를 받아요.',
      metric:'가린 두 염기 중 맞힌 칸 수를 세세요. 세 표본에서 단서를 켜거나 끈 여섯 조건 모두 고전 최저점과 이론적 회로 최빈 후보가 같아요. 이 범위에서는 회로로 추가로 맞힌 칸이 없어요.',
      limit:'두 방법이 같은 후보를 골라도 한 번의 회로 측정에서는 다른 짝이 나올 수 있어요. 예를 들어 표본 A에서 결합을 켜면 그 최빈 후보가 한 번 나올 확률은 약 46.1%예요.'
    },
    seed: {
      name:'씨앗 한 봉지', alias:/씨앗한봉지|씨앗보존실험/u,
      method:'한 봉지를 잃고도 지킬 변이 수를 세어요. 고전 방식은 20개 조합을 전부 채점해요. 여기서는 그 채점 결과로 목표 조합을 미리 표시하고, 회로가 그 조합의 추출 확률을 어떻게 바꾸는지 봐요.',
      metric:'유실 대비 목표에서 전수 최적은 6종, 실제 20조합을 균등하게 뽑으면 평균 5.05종이에요. 빈 번호까지 포함한 32번호의 균등 평균은 3.16종이에요. 여기서 빈 번호는 0종으로 세요.',
      limit:'유실 대비 점수의 기대값은 강조 1회 3.82종, 2회 4.83종이라 20조합 균등 평균보다 낮아요. 4회에는 약 5.998종이고 5회에는 다시 줄어요. 최적 횟수는 선택한 목표에 따라 달라져요.'
    },
    weather: {
      name:'기상관측소 지도', alias:/기상관측소지도|관측소실험|관측망설계실험/u,
      method:'같은 네 후보에서 과거 점수 1위 관측망을 고르는 방법, 회로로 한 곳을 뽑는 방법, 네 곳을 균등하게 뽑는 방법을 비교해요. 선택에 쓰지 않은 기간의 기온 복원 오차를 재요.',
      metric:'기준 배치에서 짝 점수·보통 세기라면 검증 RMSE는 고전 1위 1.005°C, 회로 기대 0.996°C, 균등 선택 0.976°C예요. 이 조건에서 고전 1위보다 잘 맞힌 회로도 균등 선택에는 뒤져요.',
      limit:'과거 점수 1위와 검증 오차 1위가 다를 수 있어요. 과거 점수 기준에서 세기를 보통에서 매우 강하게 바꾸면 기본 배치의 1위 청주를 뽑을 확률이 약 50.6%에서 0.3%로 내려가요.'
    },
    bloom: {
      name:'벚꽃의 개화 달력', alias:/벚꽃의?개화달력|개화일예측실험/u,
      method:'같은 과거 여덟 해에 거리 기반 RBF 커널과 회전 커널로 가중치를 매겨요. 회전 상태의 겹침은 코사인 제곱(cos²) 공식으로 고전 컴퓨터에서도 똑같이 구할 수 있어요.',
      metric:'검증 세 해의 개화일 평균 절대오차를 일 단위로 보세요. 봄 단서만 쓰면 RBF 약 1.465일, 회전 커널 약 1.382일이에요. 이 차이는 날씨 차이를 가중치로 바꾸는 유사도 곡선의 모양에서 나와요.',
      limit:'작은 날씨 차이에서는 두 가중치 공식이 2차까지 같도록 폭을 맞췄어요. RBF의 폭도 예측을 바꿔요. 검증 해를 본 뒤 폭을 정했다면, 새 자료에서 독립적으로 다시 평가해야 해요.'
    },
    frost: {
      name:'일주일의 영하 확률', alias:/일주일의?영하확률|영하(?:위험|확률)실험/u,
      method:'같은 일주일 날씨에서 고전 표본 추정과 양자 진폭 추정이 영하 위험을 얼마나 가깝게 읽는지 봐요. 양자 추정은 정해진 확률 눈금 중 하나를 읽어요.',
      metric:'같은 준비·역준비 호출 예산에서 원래 위험과 추정치의 평균 절대오차(%p)를 보세요. 온화한 +6°C 출발에서 15회는 고전 6.65·양자 5.06, 31회는 4.58·6.74, 63회는 3.13·6.10%p예요.',
      limit:'화면에서 고르는 네 날씨 조건과 네 예산 16조합 중 양자 추정의 평균 오차가 더 작은 경우는 9개예요. 같은 위험도라도 예산에 따라 읽을 눈금과 각 눈금이 나올 비중이 달라져요. 참값과 눈금의 상대적 위치 때문에 예산이 늘어도 양자 쪽 평균 오차가 반드시 줄지는 않아요.'
    },
    path: {
      name:'팬게놈의 갈림길', alias:/팬게놈의?갈림길|팬게놈탐색/u,
      method:'고전 탐색은 이미 검사한 경로를 기억해 다른 후보로 넘어가요. 그로버 회로는 조건을 만족하는 경로에 표시한 뒤 측정한 후보를 한 번 더 검사해요. 판정 장치에 물어야만 정답 여부를 아는 조건에서 호출 수를 비교해요.',
      metric:'여덟 후보에 정답 하나라면, 첫 성공까지 기억하는 고전은 평균 4.50회예요. 강조 1회 회로는 평균 2.56회, 2회는 3.17회, 3회는 12.12회예요. 이 수에는 마지막 확인과 실패 뒤 재시도가 들어가요.',
      limit:'반복 효과는 후보 수에 따라 달라져요. 후보 3개에 정답 하나, 강조 1회일 때는 회로 2.16회, 기억형 고전 2.00회예요. 화면에 정답을 결정하는 단서가 모두 보인다면 사람은 판정 장치 호출 없이 답을 읽을 수도 있어요.'
    },
    maize: {
      name:'옥수수 시험지 고르기', alias:/옥수수시험지고르기|옥수수실험|시험밭선택실험/u,
      method:'같은 네 시험밭 쌍에서 고전은 과거 대표성 1위를 고르고 회로는 같은 점수에 따라 한 쌍을 뽑아요. 목표인 다음 해 수량 예측을 평가하려면 네 쌍 중 균등하게 뽑은 결과도 함께 보세요.',
      metric:'보통 세기에서 세 모의 해에 같은 비중을 주면 수량 오차는 고전 1위 0.926, 회로 0.647, 균등 선택 0.556 t/ha예요. 이 자료에서는 균등 선택이 평균적으로 가장 가까워요.',
      limit:'온화한 해에는 과거 대표성 1위 A+C가 수량을 빗나가요. 보통 세기의 회로는 대표성 2위 B+C를 가장 자주 뽑아서 그해에 유리했어요. 날씨가 바뀌면 차이도 바뀌므로 세 해와 균등 기준을 함께 보세요.'
    },
    polar: {
      name:'편광 선글라스', alias:/편광선글라스|선글라스실험/u,
      method:'편광되지 않은 표적 빛은 두 렌즈에서 똑같이 절반을 남겨요. 방향이 있는 반사광은 편광 렌즈를 돌릴 때 달라져요. 이 평균 밝기 변화는 고전 파동광학으로도 설명할 수 있어요.',
      metric:'두 렌즈의 표적 밝기를 같게 한 뒤 남은 눈부심을 보세요. 편광도가 80%인 반사광과 렌즈 축이 직각이면, 표적광이 각각 50일 때 눈부심은 회색 렌즈에서 50, 편광 렌즈에서 10이에요.',
      limit:'반사광이 무편광이거나 주된 편광 방향과 렌즈 축의 각이 45°면 두 렌즈의 눈부심이 같아요. 반사광에 편광 성분이 있을 때 45°보다 작으면 편광 렌즈에 눈부심이 더 남고, 45°보다 크면 덜 남아요.'
    },
    bb84: {
      name:'광자 통신 비교', alias:/광자통신(?:비교)?|bb84/iu,
      method:'일반 비트를 중간에서 읽고 복사해 보내면 값이 그대로 도착할 수 있어요. BB84 모형에서는 광자마다 준비한 축을 중간 측정자가 몰라요. 다른 축으로 읽고 다시 보내면 수신 결과 일부가 바뀌어요.',
      metric:'송신·수신 기준이 일치한 자리 중 일부를 공개해 불일치를 세고 그 표본은 키에서 빼요. 이상적으로 공개할 8비트를 얻으려면 평균 약 16번 보내요. 전부 중간 측정하고 통신선 잡음이 0이면, 공개 비트당 기대 불일치율은 BB84 25%, 일반 복사 0%예요.',
      limit:'중간 측정이 없고 회선에 잡음이 없으면 두 방식 모두 오류가 없어요. 작은 표본에서 오류가 0개여도 중간 측정이 없었다고 단정할 수 없어요.'
    },
    led: {
      name:'LED 색과 밝기', alias:/LED색과밝기|엘이디실험|LED실험/iu,
      method:'원하는 색의 빛을 같은 양만큼 만들어요. 넓은 색을 내는 광원은 필터에서 다른 색을 흡수해요. 색을 맞춘 LED는 반도체의 에너지 차이로 원하는 대역의 빛을 직접 내요.',
      metric:'둘 다 원하는 색을 20 mW 내야 할 때 필요한 광원 출력을 비교해요. 필터를 지날 색의 비율이 20%라면 광대역 광원은 100 mW, 이상적인 색맞춤 LED는 20 mW가 필요해요.',
      limit:'광대역 광원의 빛이 이미 전부 원하는 대역에 있으면 두 방식이 같아요. 여기서 비교하는 값은 빛의 출력이에요. 실제 소비전력을 구하려면 각 광원의 전기·빛 변환 효율도 알아야 해요.'
    },
    camera: {
      name:'스마트폰 야간 카메라', alias:/스마트폰야간카메라|야간카메라(?:실험)?/u,
      method:'같은 어두운 장면에서 평균적으로 같은 수의 광자를 검출해요. 일반 전하 판독은 전하량을 읽는 과정에서 잡음이 더해지고, 이상적인 광자 계수는 개별 검출을 세어 이 판독 잡음을 줄여요.',
      metric:'신호대잡음비가 클수록 어두운 장면의 신호를 구별하기 쉬워요. 평균 검출 신호 4전자, 판독 잡음 3전자일 때 일반 판독은 약 1.11, 이상적인 광자 계수는 2.00이에요.',
      limit:'일반 판독의 읽기 잡음이 0이면 두 값이 같아요. 빛이 충분히 많아도 차이가 줄어요. 두 방식 모두 빛 자체의 광자 수 변동은 남아요.'
    },
    solar: {
      name:'태양전지와 빛의 색', alias:/태양전지와빛의색|태양전지실험/u,
      method:'같은 빛을 단일 실리콘층과 서로 다른 띠틈을 가진 독립 접점 두 층에 비춰요. 두 층은 높은 에너지의 광자를 위층에서, 그 아래 에너지의 광자를 아래층에서 받아 열로 잃는 몫을 줄일 수 있어요.',
      metric:'같은 입사광에서 띠틈에 남길 수 있는 에너지를 eV로 비교하세요. 450 nm와 950 nm 광자가 각각 50개면 단일층 112 eV, 두 층 146 eV예요.',
      limit:'긴 파장 성분만 있어서 위층이 쓸 수 있는 광자가 없으면 아래 실리콘층만 작동해 두 방식이 같아요. 이 수치는 이상적인 에너지 상한이고 실제 출력에는 반사와 재결합 등의 손실도 들어가요.'
    }
  };

  const prompts = {
    method:'기존 방식보다 무엇이 좋아요?',
    metric:'어떤 수치로 비교하나요?',
    limit:'어느 조건에서 두 방식이 비슷해요?',
    current:'현재 결과만 보면요?'
  };
  const checks = {
    qubit: {ask:'고전 기록에도 표시 비트를 남기면요?', pattern:/고전.{0,10}(?:기록|비트|동전).{0,8}(?:표시|저장)|표시(?:용)?비트|동전.{0,8}(?:표시를?(?:적|남|저장)|정보를?받)/u,
      answer:'고전 기록에 표시용 비트를 따로 남기면 한 번 읽어서 100% 맞혀요. 위상 표시가 남지 않은 동전 혼합의 50%와 별개의 조건이에요. 큐비트에서 확인한 성질은 상대 위상을 간섭으로 읽을 수 있다는 점이에요.'},
    dna: {ask:'이웃은 두 자리 조합을 어떻게 세요?', pattern:/조합(?:의)?최빈|자리별(?:다수결|최빈)|이웃.{0,12}(?:각자리|어떤행|어느행|두자리조합|두칸조합|조합을어떻게|무엇을세)|(?:양자|회로).{0,8}(?:추가로맞|몇칸더|기여)/u,
      answer:'이웃은 양끝이 일치하는 행만 모아 두 칸 조합 전체의 빈도를 세요. 점수 방식은 전체 표의 빈도와 상관을 써요. 이 점수표를 받은 전수 비교와 회로 최빈은 여섯 조건 모두 같은 짝을 골라, 회로 덕분에 더 맞힌 칸은 0개예요.'},
    seed: {ask:'표시할 조합은 누가 먼저 골랐나요?', pattern:/표시할조합|조합.{0,7}미리(?:알|정|계산|채점)|표시.{0,9}(?:미리|비용|전수)|(?:20조합|32번호).{0,8}(?:균등|기준선)|(?:균등|무작위).{0,4}(?:기준선|평균보다)/u,
      answer:'스무 조합의 점수를 미리 계산해 목표 이상인 조합을 표시해요. 유실 대비에서는 20조합 균등 평균이 5.05종이고, 빈 번호 12개까지 포함한 32번호 균등 평균은 3.16종이에요. 1회 강조 후 3.82종은 두 기준선 사이예요. 실제 탐색 비용에는 조합을 채점하는 판정 연산도 들어가요.'},
    weather: {ask:'균등 선택과 비교하면 어떤가요?', pattern:/균등(?:선택|추출|무작위|기준)|무작위(?:와|랑|보다|로고르)|짝점수.{0,9}(?:1위|회로|균등)|세기3.{0,7}(?:1위|청주)|청주.{0,8}0[.]3/u,
      answer:'기본 배치에서 짝 점수·보통 세기의 미래 오차는 고전 1위 1.005°C, 회로 0.996°C, 균등 선택 0.976°C예요. 회로가 과거 점수 1위를 덜 자주 고른 덕에 고전 1위보다 오차가 작지만, 같은 후보를 균등하게 고른 쪽이 더 정확해요.'},
    bloom: {ask:'회전 커널을 고전 공식으로도 계산할 수 있나요?', pattern:/(?:고전|일반컴퓨터).{0,12}(?:같은(?:계산|값)|똑같|공식)|(?:회전커널|cos[2²]|코사인제곱).{0,12}(?:고전|공식)|커널.{0,6}(?:폭|곡선모양)|대역폭/u,
      answer:'각 날씨 단서의 차이를 Δ라 하면 회전 커널의 겹침은 cos²(πΔ/2)예요. 여러 단서에서는 이 값들을 곱해요. 같은 식을 고전 컴퓨터로 계산해도 가중치와 예측일이 같아요. RBF와 생긴 차이는 유사도 곡선의 모양과 폭에서 나와요.'},
    frost: {ask:'왜 15회에서 31회로 늘리면 순서가 바뀌나요?', pattern:/(?:15회|31회|63회).{0,18}(?:역전|순서|오차가?|더정확|눈금)|눈금.{0,12}(?:참값|진짜값|위치|가까|정렬)|호출.{0,8}늘.{0,8}(?:역전|오차가커|정확)|(?:16(?:개|가지)|열여섯).{0,12}(?:조건|중|조합)/u,
      answer:'온화한 +6°C 출발에서 참값은 약 11.14%예요. 15회 예산의 경우 특정 눈금을 읽는 비중이 커서 양자 평균 오차가 5.06%p로 고전 6.65%p보다 작아요. 31회에는 고전 4.58·양자 6.74%p, 63회에는 3.13·6.10%p예요. 참값의 위치와 각 눈금에 퍼지는 확률이 평균 오차를 결정해요. 16가지 조합에서 양자 오차가 작은 경우는 9개예요.'},
    path: {ask:'고전 탐색이 검사한 경로를 기억하면요?', pattern:/기억(?:하는|형|을유지|하면|한고전)|기록.{0,9}(?:기억|유지|잊)|검사한(?:후보|경로).{0,6}(?:기억|다시|제외)|블랙박스|후보(?:가)?[234](?:개|곳).{0,8}(?:면|라면|이면|차이)/u,
      answer:'이미 검사한 경로를 제외하는 고전 탐색은 여덟 후보에 정답 하나면 평균 4.50회 호출해요. 그로버를 두 번 강조하면 마지막 확인과 재시도까지 평균 3.17회예요. 후보 3개에서 한 번 강조하면 고전 2.00회, 회로 2.16회예요. 판정 함수에만 물을 수 있다고 가정한 비용이에요.'},
    maize: {ask:'세 해를 평균하면 균등 선택보다 낫나요?', pattern:/세(?:모의)?해.{0,12}평균|3(?:개년|년|해).{0,9}평균|균등(?:선택|추출|무작위|기준)|무작위(?:와|랑|보다|로고르)|대표성.{0,9}(?:2위|최빈|덜따)|회로최빈/u,
      answer:'보통 세기에서 대표성 1위는 A+C, 회로의 최빈 쌍은 대표성 2위 B+C예요. 온화한 해의 오차는 고전 0.686·회로 0.365·균등 0.440 t/ha예요. 세 모의 해를 같은 비중으로 평균하면 각각 0.926·0.647·0.556 t/ha로 균등 선택이 가장 작아요. 한 해의 결과로 양자 선택의 일반적인 우위를 말하기 어려워요.'},
    polar: {ask:'렌즈 방향을 맞추면 오히려 더 눈부실 수 있나요?', pattern:/더눈부|오히려.{0,7}눈부|눈부심.{0,6}(?:더남|더크|커지)|표적광.{0,8}(?:무편광|편광되지)|45(?:도|°).{0,8}(?:작|아래|덜돌)/u,
      answer:'그럴 수 있어요. 표적광을 무편광으로 가정하면 두 렌즈 모두 표적 밝기는 50이에요. 반사광 편광도가 80%일 때 회색 렌즈의 눈부심은 50이에요. 편광 렌즈는 0°에서 90, 45°에서 50, 90°에서 10이에요.'}
  };
  function maizeClimate(q) {
    if (/덥고(?:습|비가많)|습한해|다습/u.test(q)) return ['덥고 습한 해','2.004','1.303','0.902'];
    if (/덥고건조|건조한해/u.test(q)) return ['덥고 건조한 해','0.088','0.273','0.327'];
    if (/온화한해/u.test(q)) return ['온화한 해','0.686','0.365','0.440'];
    return null;
  }
  function intent(q) {
    // Numerical hypotheticals and concept-to-concept questions have their own routes.
    if (/[\d%]|큐비트와비트|양자와고전역학|양자역학과고전/u.test(q)) return null;
    const plain=q.replace(/^(?:(?:그럼|그러면|이번에는|이페이지에서|이실험에서|이체험에서|이번실험에서|여기서)(?:는|요)?)*/u,'');
    const present=/^(?:지금|현재|방금|이번|내가고른|내가설정한|내|화면의?)(?:화면의?|실험의?|두방식의?|비교|조건의?)?(?:결과|비교표|수치|조건)(?:만|를|을|는|은|에서|에선|으로|로|부터|기준으로)*(?:보면|읽으면|해석|설명|보여|알려|비교|어느쪽|어떤쪽|뭐가|어때|왜|어떻게|어디|누가|무슨|다시|요|야|죠|인가요|이야|이에요|예요|가뭐|$)/u;
    if (present.test(plain)) return 'current';

    const when=plain.replace(/^두(?:방식|방법)(?:은|는|이|의)?/u,'');
    if (/^(?:언제|어떤(?:조건|때|경우)|어느(?:조건|때|경우)|무슨(?:조건|경우)).{0,16}(?:비슷|같[아나지은게다]|차이가(?:줄|작|없)|이점이(?:줄|없)|불리|역전|달라지지)/u.test(when) ||
        /^(?:차이|이점|장점)(?:가|이|는)?(?:언제|어떤때|어떤조건에서|어느조건에서)?(?:사라|줄|없|작)/u.test(when) ||
        /^(?:양자(?:방식|방법)?(?:가|이|은|는)?|성능이)?(?:항상|무조건|언제나)(?:양자가|더)?(?:더)?(?:유리|좋|나아|나은|정확|빠르|이겨)/u.test(when)) return 'limit';
    if (/^(?:(?:어떤|무슨|어느)(?:숫자|수치|지표|값|단위)|뭘보고|무엇을보고|무엇으로|뭘로)(?:를|을|로|으로|에서|가|이)?(?:보면|봐야|비교|판단|확인|채점|중요|봐|읽)/u.test(plain)) return 'metric';

    const baseline=/^(?:(?:기존|고전|일반)(?:의)?(?:방식|방법|기술|계산|기법)?(?:에비해|과비교해|대비|보다|과|와|랑|하고|에비하면)|두(?:방식|방법)(?:은|는|이|의|을)?|양자(?:방식|방법)(?:의|은|는|이)?|양자(?:컴퓨팅)?(?:를|을)?(?:활용|사용)?(?:쓰면|하면))(?:서)?/u;
    if (baseline.test(plain)) {
      const rest=plain.replace(baseline,'');
      if (/^(?:어떤|어떻게|어디가|어디에서|무엇이|무엇을|뭐가|뭘|무슨|어느쪽이|어느게|더|점이|얼마나|양자가|양자방식이|무엇|뭐|양자방식은|가|차이|장점|이점|좋은점|달라|같|있|유리|나아|좋|빠르|나은|비교해)/u.test(rest)) return 'method';
    }
    if (/^(?:어느쪽|어느게|뭐가|어떤쪽)(?:이|가)?(?:더)?(?:좋|유리|나아|나은|빠른|정확|달라)/u.test(plain)) return 'method';
    return null;
  }
  function channelConditions(record) {
    if (record.channel) return record.channel;
    // Earlier saved observations contain the same three settings as labelled text.
    const parsed=record.text.match(/공개\s*(\d+)\s*비트,\s*중간 확인\s*([\d.]+)%,\s*통신선 오류\s*([\d.]+)%/u);
    return parsed ? {size:Number(parsed[1]),read:Number(parsed[2])/100,noise:Number(parsed[3])/100} : null;
  }
  function channelHypothesis(q,record,previous) {
    const live=channelConditions(record);
    if (!live || !window.QPlayPolarChannel?.expected) return null;
    const plain=q.replace(/^(?:(?:그러면|그럼|만약|이번엔|공개할|공개하는|공개비트수를|공개비트를|표본을))*/u,'');
    const size=plain.match(/^(\d+)(?:개|자리|비트)(?:로|만|씩|를|라면|이면|면|요|은|는|했다면|늘리면|공개하면|으로|바꾸면|했을때)*$/u);
    const rate=plain.match(/^(중간(?:확인|측정|에읽는비율)|도청(?:비율)?|통신선(?:자체)?(?:오류율|오류|잡음)|잡음|오류율)(?:을|를|이|가|은|는)?(\d+(?:[.]\d+)?)%(?:로|라면|이면|면|은|는|요|바꾸면)*$/u);
    if (!size && !rate) return null;
    const key=[live.size,live.read,live.noise].join('|');
    const values={...(previous?.comparison==='bb84' && previous.channelKey===key && previous.whatIf || live)};
    if (size) {
      values.size=Number(size[1]);
      if (!Number.isSafeInteger(values.size) || values.size<1) return null;
    } else {
      const fraction=Number(rate[2])/100;
      if (fraction<0 || fraction>1) return null;
      values[/^중간|도청/u.test(rate[1]) ? 'read' : 'noise']=fraction;
    }
    const result=window.QPlayPolarChannel.expected(values.size,values.read,values.noise);
    const percent=x=>+(100*x).toFixed(3)+'%';
    const text='공개 '+values.size+'비트, 중간 확인 '+percent(values.read)+', 통신선 오류 '+percent(values.noise)+'라고 가정할게요. 예상 불일치 수는 일반 통신 '+result.classical.toFixed(2)+'개, BB84 '+result.quantum.toFixed(2)+'개예요. 한 자리라도 달라질 확률은 각각 '+percent(result.classicalAlert)+', '+percent(result.quantumAlert)+'예요. 여러 번 대조할 때의 기대값이고 화면에서 관측한 결과는 그대로예요.';
    return {text,memory:{comparison:'bb84',intent:'whatIf',channelKey:key,whatIf:values},
      followups:['현재 결과만 보면요?','통신선 오류율이 0%면요?','어느 조건에서 두 방식이 비슷해요?']};
  }
  function asksChannelResult(q) {
    const plain=q.replace(/^(?:(?:지금|현재|방금|이번|이번에|이조건에서|이조건으로|실제로|예상|측정|그럼|그러면|이실험에서))*/u,'');
    return /^(?:(?:공개|검사|수신|두통신의?|보낸|받은|실제|예상|일반통신)(?:된|한|할|하는|된|값|비트|자리|표본|결과|에서|에|의|은|는|도|중에?|이|가)*)?(?:몇(?:개의?)?(?:자리|개|비트)|(?:비트|자리|값|오류|불일치)(?:가|은|는|이|수|가몇|는몇|가얼마나)?)(?:가|이|에서|는|은|나|정도|쯤|나|정도나|얼마나|몇개|개|자리|비트)*(?:달라|다르|틀리|틀렸|어긋|불일치|오류|오차|예상|였|인가|예요|죠|났|나왔|발생|생기|일치하지)/u.test(plain) ||
      /^(?:어긋난|틀린|달라진|다른|불일치한|오류난)(?:공개)?(?:자리|비트|값)(?:가|는|은|이)?(?:몇|얼마)/u.test(plain) ||
      /^(?:불일치|오류)(?:수|횟수|율|가|는|이|은|를|을)*(?:얼마|몇|보여|알려|구해)/u.test(plain);
  }
  function answer(question,{page,stage,read,previous}) {
    let q=String(question).normalize('NFKC').toLowerCase().replace(/[\s,?!·？！，]/gu,'').replace(/[.]+$/u,'');
    const named=Object.entries(guides).filter(([,guide])=>guide.alias.test(q));
    // A comparison between two *experiments* belongs to the general discussion.
    if (named.length>1) return null;
    const selected=named[0]?.[0];
    if (selected) {
      const alias=guides[selected].alias;
      q=q.replace(new RegExp('(?:'+alias.source+')(?:에서는|에선|에서|은|는|의|이|가)?',alias.flags),'');
    }
    const latest=previous?.comparison;
    let mode=intent(q);
    // Only an immediate, bare follow-up inherits the previous comparison.
    const continuation=Boolean(latest && !selected && (!page || page===latest || (page==='polar' && latest==='bb84')));
    if (!mode && continuation && /^(?:그럼|그러면)?(?:왜요|왜죠|왜그런가요|더쉽게|쉽게설명해줘|다시설명해줘|어떤원리예요)$/u.test(q)) mode='method';
    const topic=selected || (continuation ? latest : page);
    if (!guides[topic]) return null;
    const room=topic==='bb84'?'polar':topic;
    if (mode==='current' && !selected && typeof read!=='function' && page && !continuation) return null;
    const record=room===page && stage>=2 && typeof read==='function' ? read() : null;
    const hasResult=Boolean(record?.text);
    const recordIsComm=hasResult && /BB84|광자\s*통신|송수신|공개\s*표본|기저\s*일치/iu.test([record.label,record.text].join(' '));
    const key=!selected && room==='polar' && hasResult ? (recordIsComm ? 'bb84' : 'polar') : topic;
    if (key==='bb84' && !mode && recordIsComm) {
      const hypothesis=channelHypothesis(q,record,previous);
      if (hypothesis) return hypothesis;
      if (asksChannelResult(q)) mode='current';
    }
    const check=checks[key];
    if (check?.pattern.test(q) && mode!=='current') mode='check';
    if (key==='maize' && continuation && previous?.intent==='check' && maizeClimate(q)) mode='check';
    if (continuation && previous?.intent==='check' && /^(?:그럼|그러면)?(?:왜요|왜죠|왜그런가요|그이유는요)$/u.test(q)) mode='limit';
    if (!mode) return null;
    const guide=guides[key];
    let text=mode==='check' ? check.answer : guide[mode];
    if (key==='maize' && mode==='check') {
      const climate=maizeClimate(q);
      if (climate) {
        const [name,classic,quantum,uniform]=climate;
        text=name+'·보통 세기에서 다음 해 수량 오차는 대표성 1위 '+classic+', 회로 평균 '+quantum+', 균등 선택 '+uniform+' t/ha예요. 세 모의 해를 같은 비중으로 평균하면 균등 선택이 가장 작아요.';
      }
    }
    if (key==='path' && mode==='check') {
      const size=q.match(/후보(?:가)?([234])(?:개|곳)/u);
      if (size) {
        const n=Number(size[1]), p=Math.sin(3*Math.asin(1/Math.sqrt(n)))**2;
        text='후보 '+n+'개에 정답이 하나이고 한 번 강조하면, 기억형 고전은 평균 '+((n+1)/2).toFixed(2)+'회, 그로버 회로는 '+(2/p).toFixed(2)+'회 호출해요. 회로 한 시도에서 표시 한 번과 마지막 확인 한 번을 세고 실패하면 다시 시도해요.';
      }
    }
    if (mode==='method' && !/^(?:더쉽게|쉽게설명|다시설명)/u.test(q)) text+=' '+guide.metric;
    if (mode==='current') {
      if (hasResult && (room!=='polar' || (recordIsComm===(key==='bb84')))) {
        text=[record.label,record.text].filter(Boolean).join('\n');
      } else if (room===page && stage===3) {
        text='남아 있는 비교 기록이 없어요. 2단계에서 두 방법을 같은 조건으로 실행해 보세요. '+guide.metric;
      } else if (room===page && stage===2) {
        text='현재 조건으로 계산된 비교 결과가 아직 없어요. 실험 조건을 고르고 두 방법을 비교해 보세요. '+guide.metric;
      } else {
        text='이 실험의 2단계에서 조건을 고르면 그 화면의 수치를 함께 읽을 수 있어요. '+guide.metric;
      }
    }
    const next=Object.entries(prompts).filter(([type])=>type!==mode && (type!=='current' || page===room)).map(([,question])=>question);
    if (check && mode!=='check') next.unshift(check.ask);
    return {text,link:{label:guide.name+' 열기',href:'#'+room+'/2'},followups:next,
      memory:{comparison:key,intent:mode},usesRecord:mode==='current' && hasResult && (room!=='polar' || recordIsComm===(key==='bb84'))};
  }
  window.QPlayComparisonTutor={answer,prompts,checkPrompt:id=>checks[id]?.ask};
})();
