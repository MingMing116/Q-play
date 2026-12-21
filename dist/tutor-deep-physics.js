(() => {
  'use strict';
  const rows = [];
  const links = {
    tunnel:['OpenStax · 유한 장벽에서의 터널링','7-6-the-quantum-tunneling-of-particles-through-potential-barriers'],
    alpha:['OpenStax · 터널링과 알파 붕괴','https://openstax.org/books/college-physics-2e/pages/31-7-tunneling'],
    stm:['노벨 강연 · 주사 터널링 현미경','https://www.nobelprize.org/uploads/2018/06/rohrer-lecture.pdf'],
    diode:['에사키 노벨 강연 · 반도체 터널링','https://www.nobelprize.org/uploads/2018/06/esaki-lecture.pdf'],
    sun:['OpenStax 천문학 · 태양의 핵반응','https://openstax.org/books/astronomy-2e/pages/16-2-mass-energy-and-the-theory-of-relativity'],
    flash:['Micron · 반도체 메모리 입문','https://www.micron.com/content/dam/micron/educatorhub/intro-to-memory/micron-intro-to-memory-presentation.pdf'],
    junction:['노벨물리학상 해설 · 조지프슨 접합','https://www.nobelprize.org/uploads/2025/10/advanced-physicsprize2025.pdf'],
    light:['OpenStax · 광자 에너지와 광전 효과','6-2-photoelectric-effect'],
    matter:['OpenStax · 드브로이 물질파','6-5-de-broglies-matter-waves'],
    slit:['OpenStax · 이중 슬릿 간섭','3-1-youngs-double-slit-interference'],
    atom:['OpenStax · 수소 에너지 준위와 선스펙트럼','6-4-bohrs-model-of-the-hydrogen-atom'],
    orbital:['OpenStax · 수소 오비탈','8-1-the-hydrogen-atom'],
    wave:['OpenStax · 파동함수와 확률','7-1-wave-functions'],
    uncertainty:['OpenStax · 위치와 운동량의 불확정성','7-2-the-heisenberg-uncertainty-principle'],
    box:['OpenStax · 일차원 무한 퍼텐셜 우물','7-4-the-quantum-particle-in-a-box'],
    spin:['OpenStax · 전자 스핀','8-3-electron-spin'],
    eq:['OpenStax · 슈뢰딩거 방정식','7-3-the-schrodinger-equation'],
    laser:['OpenStax · 레이저','8-6-lasers'],
    led:['노벨상 해설 · 청색 발광 다이오드','https://www.nobelprize.org/uploads/2018/06/popular-physicsprize2014.pdf'],
    env:['스탠퍼드 철학백과 · 결어긋남','https://plato.stanford.edu/entries/qm-decoherence/'],
    behavior:['파인먼 물리학 강의 · 양자적 행동','https://www.feynmanlectures.caltech.edu/III_01.html'],
    si:['NIST · 기본 물리 상수','https://physics.nist.gov/cuu/Constants/'],
    radioactive:['OpenStax · 방사성 붕괴의 통계','10-3-radioactive-decay']
  };
  const sourceList = keys => keys.split(' ').map(key => {
    const [label,url] = links[key];
    return {label,href:url.startsWith('https:') ? url : 'https://openstax.org/books/university-physics-volume-3/pages/'+url};
  });
  function add(topic,group,key,q,a,edges,sources,variants=[]) {
    const id='ph-'+group+'-'+key;
    const next = {};
    for(const edge of edges.split(' ').filter(Boolean)) {
      const [intent,target] = edge.split('=');
      next[intent] = target.startsWith('@') ? 'ph-'+target.slice(1) : 'ph-'+group+'-'+target;
    }
    rows.push({id,topic,q,a,variants,next,sources:sourceList(sources)});
  }
  function discussion(topic,group,source,items) {
    for(const [key,q,a,edges,variants] of items) add(topic,group,key,q,a,edges,source,variants);
  }
  discussion('tunnel','barrier','tunnel',[
    ['tail','장벽 속에서 줄어든 파동은 장벽 끝에서 어떻게 되나요?','폭이 유한한 장벽의 양쪽에서 파동함수와 기울기가 이어져야 해요. 장벽 안에서 크게 약해진 성분도 끝까지 남으면 반대편으로 진행하는 파동과 이어질 수 있습니다.','why=join change=wide example=@stm-gap compare=@alpha-wall'],
    ['join','장벽 경계에서 파동을 이어 붙이는 이유가 뭔가요?','유한하고 매끄럽거나 유한한 계단 모양의 퍼텐셜에서는 슈뢰딩거 방정식이 경계 양쪽의 파동함수와 그 기울기에 연속 조건을 줘요. 입사파·반사파·투과파의 크기는 이 조건을 함께 만족하도록 정해집니다.','detail=flow compare=amplitude'],
    ['wide','같은 장벽을 더 넓히면 줄어든 파동은 왜 통과하기 어려워요?','높이가 같은 균일한 장벽에서는 감쇠가 더 긴 거리에 걸쳐 일어나요. 에너지가 장벽보다 낮을 때 바깥쪽까지 이어지는 성분이 작아져서 투과 확률이 낮아집니다.','change=tall limit=double check=flow'],
    ['tall','터널링 장벽의 폭이 그대로인데 높이만 높아지면요?','같은 입사 에너지에서 직사각형 장벽의 높이를 올리면 장벽 안 진폭이 더 가파르게 줄어요. 같은 폭을 가로질러 도달하는 진폭과 투과 확률도 작아집니다.','compare=weight change=energy'],
    ['weight','질량이 다른 두 입자가 같은 장벽을 만나면 누가 더 잘 통과해요?','같은 높이·폭의 장벽과 같은 운동에너지라면 무거운 입자 쪽이 장벽 안에서 더 빠르게 감쇠해요. 장벽보다 에너지가 작은 단순 모형에서 가벼운 입자의 투과가 유리합니다.','why=tail limit=double'],
    ['energy','터널링 입사 에너지를 장벽 높이에 가까이 가져가면요?','직사각형 장벽에서 입사 에너지가 아래쪽에서 장벽 높이에 가까워질수록 감쇠가 약해져요. 투과 가능성이 커져도 단 한 번의 입사가 반드시 투과할지는 여전히 확률로 설명합니다.','compare=classical check=flow'],
    ['classical','에너지가 이미 장벽보다 높은 입자도 장벽에서 반사될 수 있어요?','가능해요. 장벽 앞뒤에서 파동의 파장이 달라지고 경계에서 반사 성분이 생길 수 있습니다. 에너지가 장벽보다 낮은 터널링과는 조건이 달라요.','why=join compare=energy'],
    ['double','이중 장벽에서도 폭만 보고 투과율을 판단해도 되나요?','이중 장벽 사이의 공간에서는 여러 번 반사된 진폭이 간섭해요. 특정 에너지에서 공명으로 투과가 높아질 수 있어 단일 균일 장벽의 감쇠 규칙만 적용하면 놓치는 결과가 있습니다.','why=join compare=wide'],
    ['flow','터널링 모형에서 반사율과 투과율을 합쳐 보는 이유는요?','입자를 흡수하지 않는 정지 장벽에서 입사한 확률 흐름은 반사와 투과로 나뉘어요. 두 흐름을 입사 흐름으로 각각 나눈 반사율과 투과율의 합은 1입니다.','detail=amplitude check=count'],
    ['amplitude','투과한 쪽의 파동 높이가 곧 터널링 확률인가요?','확률은 진폭 그 자체가 아니라 흐름으로 비교해요. 장벽 양쪽 조건이 같다면 투과율은 투과 진폭과 입사 진폭의 비의 절댓값을 제곱한 값입니다. 진행 속도가 다르면 그 차이도 들어가요.','why=flow check=count'],
    ['count','장벽에 열 번 보내 모두 반사되면 터널링이 없다고 결론 내릴 수 있어요?','예를 들어 한 번 통과할 확률이 10%면 독립적인 열 번이 모두 반사될 확률은 약 35%예요. 관측 횟수, 장치의 검출 효율, 가능한 투과율의 범위를 함께 보아야 합니다.','why=flow example=@stm-gap compare=@alpha-time']
  ]);
  discussion('tunnel','stm','stm tunnel',[
    ['gap','주사 터널링 현미경에서 탐침을 조금만 멀리하면 왜 전류가 줄어요?','탐침과 전도성 표면 사이가 넓어지면 진공 틈을 사이에 둔 전자 상태의 겹침이 빠르게 줄어요. 같은 전압에서 틈을 통과하는 전자가 줄어 전류가 낮아집니다.','why=@barrier-wide detail=feedback change=voltage compare=@alpha-wall',['STM에서 팁을 멀리하면 왜 전류가 떨어져요?','현미경에서 간격이 왜 그렇게 중요한가요?','STM 탐침과 시료 사이의 간격을 더 넓히면 전류는 어떻게 되나요?','STM에서 탐침을 멀리 떼면 전류는 어떻게 달라져요?','주사 터널링 현미경에서 장벽의 폭을 넓히면 어떻게 돼요?']],
    ['feedback','STM에서 전류를 일정하게 맞추면 무엇을 기록하나요?','탐침을 옆으로 옮기면서 목표 전류에 맞도록 높이를 자동 조절해요. 위치별로 조절한 높이를 모으면 그 전압에서의 표면 지도를 얻습니다.','why=bright compare=height detail=voltage'],
    ['bright','터널링 현미경 사진의 밝은 점은 항상 높은 원자예요?','원자가 솟아 있는 곳뿐 아니라 해당 전압에서 전자가 드나들기 쉬운 전자 상태가 많은 곳도 밝게 보일 수 있어요. 같은 자리를 여러 전압에서 비교하면 이 차이를 해석하는 데 도움이 됩니다.','why=voltage check=twice compare=height'],
    ['voltage','STM에서 시료와 탐침의 전압을 바꾸면 같은 곳이 다르게 보이나요?','전압의 부호와 크기를 바꾸면 터널링에 참여하는 채워진 상태와 비어 있는 상태의 에너지 범위가 달라질 수 있어요. 같은 지형에서도 전자 상태 차이에 따른 대비가 달라집니다.','check=twice why=@diode-empty detail=bright'],
    ['twice','STM에서 두 전압의 지도를 비교하려면 무엇을 같게 맞춰요?','같은 시료 영역을 추적하고 탐침 상태와 지도 모드를 기록해요. 전압을 바꾼 뒤 대비가 달라졌는지, 시간에 따른 드리프트나 탐침 변화가 있었는지도 함께 확인합니다.','why=tip compare=height limit=insulator'],
    ['tip','탐침 끝이 바뀌면 STM 지도의 점 모양도 달라져요?','네. 전류는 시료와 탐침 끝의 전자 상태 모두에 영향을 받아요. 서로 다른 두 끝이 번갈아 시료를 읽으면 구조가 겹쳐 보일 수도 있어 반복 측정으로 확인합니다.','compare=bright check=twice'],
    ['height','STM의 일정 높이 모드와 일정 전류 모드는 어떤 값을 비교해요?','일정 높이 모드는 탐침 높이를 거의 고정한 채 위치별 전류 변화를 기록해요. 일정 전류 모드는 전류를 맞추는 데 필요했던 높이 변화를 기록해서 평탄도와 측정 속도에 맞춰 선택합니다.','why=gap change=feedback limit=insulator'],
    ['insulator','두꺼운 절연 물질의 겉면도 STM으로 바로 측정할 수 있나요?','보통 STM에는 시료에서 전류가 빠져나갈 통로가 필요해요. 두꺼운 절연 시료에서는 지속적인 터널 전류를 읽기 어려워요. 전도성 바탕 위의 얇은 층은 두께와 상태에 따라 조건이 달라집니다.','compare=@flash-write why=gap'],
    ['natural','STM에서 전자가 통과하는 일과 알파 붕괴는 무엇이 비슷해요?','둘 다 고전적으로 지나기 어려운 유한 장벽 너머에 양자 상태가 이어질 수 있다는 원리를 써요. 주사 터널링 현미경(STM)은 전류를 읽어 표면을 보고, 알파 붕괴는 핵 밖에서 입자를 검출해 붕괴 사건을 셉니다.','detail=@alpha-wall compare=@diode-stm example=@solar-wall']
  ]);
  discussion('tunnel','alpha','alpha radioactive',[
    ['wall','알파 붕괴에서 알파 입자는 정확히 어떤 장벽을 통과해요?','핵 가까이에서는 핵력이 입자를 붙잡고, 핵 바깥으로 갈 때에는 양전하들 사이의 전기적 퍼텐셜 장벽이 있어요. 알파 입자의 에너지가 이 장벽의 꼭대기보다 낮아도 바깥으로 이어지는 성분이 있습니다.','why=@barrier-tail detail=time compare=@solar-wall',['알파 붕괴에서 장벽이 뭔가요?']],
    ['time','같은 종류의 핵인데 왜 알파 입자가 나오는 시점이 서로 달라요?','같은 조건의 핵은 같은 붕괴율을 가질 수 있지만 어느 핵이 어느 순간에 붕괴할지는 확률적으로 정해져요. 많은 핵을 모으면 살아남은 핵 수가 시간에 따라 어떻게 줄어드는지 예측할 수 있습니다.','detail=half why=sample compare=@barrier-count'],
    ['half','반감기가 한 번 지나면 모든 원자핵이 반쯤 변한 건가요?','한 핵에서는 붕괴가 일어났거나 아직 일어나지 않은 사건으로 기록돼요. 같은 종류의 핵을 많이 모았을 때 평균적으로 처음 핵의 절반이 남는 시간이 반감기입니다.','detail=again check=sample'],
    ['again','알파 붕괴에서 첫 반감기를 버틴 핵의 남은 시간은 짧아져요?','붕괴율이 시간에 따라 일정한 모형이면 이미 오래 버틴 핵도 앞으로 한 반감기를 더 버틸 확률은 다시 절반이에요. 이전의 생존 시간을 노화처럼 빼지 않습니다.','why=time check=sample compare=@solar-rate'],
    ['sample','작은 시료에서는 반감기 뒤에 정확히 절반의 핵이 남나요?','각 핵의 생존 여부가 확률적으로 달라져 작은 시료에서는 절반과 다른 개수가 흔해요. 낱개 결과와 전체 시료의 예상 생존 비율을 구분하면 측정 기록을 해석하기 쉽습니다.','check=detect why=half'],
    ['detect','알파 검출기에 나온 횟수만으로 전체 붕괴 횟수를 알 수 있나요?','검출기가 모든 방향을 덮는지, 입자가 중간에서 멈추는지, 검출 효율과 배경 신호가 얼마인지에 따라 관측 횟수가 달라져요. 검출 조건을 보정해야 전체 활동도를 추정할 수 있습니다.','detail=sample compare=@stm-natural'],
    ['single','알파 입자가 장벽을 통과하면 바깥에서 에너지를 더 빌려 쓰나요?','정지한 퍼텐셜에서 탄성 터널링을 기술할 때 총에너지는 보존돼요. 핵 붕괴 전체에서는 처음 핵과 나중 핵·알파 입자의 에너지 차이가 운동에너지 등으로 나뉩니다.','why=@barrier-tail compare=@solar-wall']
  ]);
  discussion('tunnel','diode','diode tunnel',[
    ['empty','터널 다이오드에서 반대편의 비어 있는 상태가 왜 중요한가요?','출발 쪽에는 전자가 채워진 상태가, 도착 쪽에는 전자가 들어갈 수 있는 상태가 있어야 해요. 매우 얇은 접합 장벽과 양쪽 상태의 에너지 정렬이 함께 터널 전류를 정합니다.','why=alignment change=peak compare=stm'],
    ['alignment','터널 다이오드에 전압을 걸면 양쪽 상태의 정렬은 어떻게 달라져요?','전압이 바뀌면 두 쪽 에너지 대역의 상대적인 위치가 바뀝니다. 처음에는 채워진 상태와 비어 있는 상태의 겹치는 범위가 커져 터널 전류가 증가할 수 있어요.','change=peak detail=valley check=slope'],
    ['peak','터널 다이오드에서 전압을 더 올렸는데 전류가 줄 수 있어요?','네. 피크 전압을 지난 일부 구간에서는 터널링에 맞는 양쪽 상태의 겹침이 줄어요. 전압이 올라가는데도 전류가 내려가는 이 구간을 음의 미분저항 구간이라고 합니다.','why=empty detail=slope change=valley'],
    ['slope','음의 미분저항이면 터널 다이오드 전류 자체가 음수라는 뜻인가요?','음수가 되는 것은 전압을 조금 높일 때 전류가 변하는 방향이에요. 순방향 전압과 전류가 모두 양수인 상태에서도 전류-전압 곡선의 기울기가 음수가 될 수 있습니다.','check=valley why=peak'],
    ['valley','터널 다이오드의 골짜기 뒤에서는 전류가 왜 다시 늘어요?','터널 전류의 피크와 골짜기를 지난 더 높은 순방향 전압에서는 보통 다이오드의 주입 전류가 커질 수 있어요. 전류 곡선의 모든 부분이 같은 수송 방식 하나로 결정되지는 않습니다.','compare=stm check=slope'],
    ['stm','터널 다이오드와 주사 터널링 현미경은 무엇을 바꾸어 전류를 읽어요?','다이오드는 고정된 반도체 접합의 전압을 바꾸어 전류 곡선을 봐요. 주사 터널링 현미경(STM)은 탐침을 표면 위에서 움직이고 간격이나 전압을 조절하면서 위치에 따른 변화를 읽습니다.','detail=@stm-gap compare=@flash-write example=@josephson-phase']
  ]);
  discussion('tunnel','solar','sun tunnel',[
    ['wall','태양 속 두 양성자가 서로 밀어내는데 어떻게 가까워져요?','열운동으로 가까이 다가간 양성자들은 전기적 반발 장벽을 만나지만, 터널링 덕분에 핵반응이 가능한 짧은 거리까지 접근할 확률이 생겨요. 가까워진 모든 쌍이 반응을 일으키는 것은 아닙니다.','why=rate change=temperature compare=@alpha-wall',['태양 핵융합에서는 무엇이 터널링해요?']],
    ['rate','양성자가 터널링으로 가까워지면 곧바로 헬륨 하나가 만들어져요?','태양의 양성자-양성자 연쇄에서는 첫 단계에서 두 양성자가 중수소를 만들 때 하나가 중성자로 바뀌는 약한 상호작용도 필요해요. 헬륨은 그 뒤 여러 반응을 거쳐 만들어집니다.','why=slow detail=energy compare=@alpha-again'],
    ['slow','태양은 왜 수소를 한꺼번에 다 융합하지 않나요?','충분히 가까이 접근하는 사건이 드물고, 양성자-양성자 연쇄의 첫 반응에는 약한 상호작용이 필요해요. 이것이 태양과 같은 별이 수소를 오랫동안 쓰는 이유 중 하나입니다.','change=temperature why=rate check=neutrino'],
    ['temperature','태양 중심이 더 뜨거우면 터널링의 역할은 사라지나요?','온도가 올라가면 빠른 입자의 비율이 커지고 핵들이 더 가까이 접근할 수 있어요. 반응률은 에너지별 입자 수와 그 에너지에서의 장벽 투과 가능성을 함께 고려해 구합니다.','why=slow compare=@barrier-energy detail=rate'],
    ['energy','태양 핵융합에서 터널링 자체가 빛의 에너지를 만들어 내나요?','터널링은 핵들이 반응할 수 있게 가까워지는 데 관여해요. 반응으로 나온 에너지는 출발 입자들과 최종 생성물 사이의 질량·결합에너지 차이에서 옵니다.','detail=neutrino compare=@alpha-single'],
    ['neutrino','태양 중심의 융합을 밖에서 확인할 단서는 무엇인가요?','양성자-양성자 연쇄의 일부 반응은 중성미자를 내보내요. 이들은 물질과 약하게 상호작용하여 태양 내부를 빠져나올 수 있으므로 지구에서 검출해 중심 반응을 조사합니다.','why=rate compare=@stm-natural']
  ]);
  discussion('tunnel','flash','flash tunnel',[
    ['write','플래시 메모리는 터널링한 전자를 어디에 남기나요?','대표적인 부유 게이트 셀에서는 얇은 절연층을 사이에 두고 전자를 절연된 저장 영역으로 옮겨요. 저장된 전하가 트랜지스터의 문턱 전압을 바꾸어 전원을 꺼도 읽을 정보를 남깁니다.','why=retain detail=read compare=@diode-empty',['플래시 메모리에서 터널링으로 정보를 어떻게 저장해요?']],
    ['retain','플래시 메모리의 전자는 쓸 때 통과했는데 왜 전원을 꺼도 남아요?','쓸 때는 큰 전기장으로 장벽의 모양을 바꿔 전자 이동을 쉽게 해요. 그 전기장을 없애면 이동 가능성이 매우 작아져 전하가 오랫동안 저장됩니다. 보존 시간은 셀 물성과 사용 이력에 따라 달라요.','change=erase detail=read limit=wear'],
    ['read','플래시 메모리를 읽을 때 저장해 둔 전자를 모두 꺼내 세나요?','셀에 정해진 판독 전압을 주고 전류가 흐르는지를 살펴 문턱 전압의 범위를 판별해요. 저장 영역의 전자 수가 바꾼 전기적 특성을 읽는 방식입니다.','why=multi compare=@stm-height detail=wear'],
    ['multi','플래시의 한 셀이 여러 비트를 저장할 때 무엇을 여러 단계로 나눠요?','판독할 문턱 전압의 범위를 여러 구간으로 나눠 서로 다른 비트 패턴과 대응시켜요. 구간이 많아지면 같은 범위 안에서 인접한 상태를 구별하기 위한 여유가 줄어듭니다.','limit=wear check=read'],
    ['erase','플래시 메모리에서 지우기와 읽기는 어떻게 달라요?','지울 때는 전기장을 이용해 저장 전하 상태를 바꾸어 문턱 전압을 되돌려요. 읽기는 비교적 작은 판독 조건에서 현재 문턱 전압 구간을 구별합니다. 구체적 전압과 구조는 제품마다 달라요.','why=retain compare=read'],
    ['wear','플래시에서 프로그램과 삭제를 반복하면 읽기가 어려워질 수 있나요?','반복된 높은 전기장에 따라 절연층에 결함이 생기거나 전하 분포가 변할 수 있어요. 그러면 문턱 전압 구간이 겹치거나 저장한 전하가 더 빨리 변하여 구별이 어려워질 수 있습니다.','why=multi compare=@stm-insulator']
  ]);
  discussion('tunnel','josephson','junction',[
    ['phase','조지프슨 접합에서는 얇은 장벽을 사이에 두고 어떤 상태가 연결돼요?','두 초전도체의 집단적인 양자 상태가 약한 접합을 통해 연결돼요. 두 쪽의 위상 차이가 접합을 지나는 초전류와 연결됩니다.','detail=zero compare=@diode-stm change=voltage'],
    ['zero','조지프슨 접합의 양쪽 전압이 0이어도 전류가 흐를 수 있어요?','네. 이상적인 접합의 직류 조지프슨 효과에서는 일정한 위상 차이에 대응하는 초전류가 임계전류 범위 안에서 유지될 수 있어요. 일반 저항의 전압-전류 관계와 다른 현상입니다.','why=phase change=voltage limit=critical'],
    ['voltage','조지프슨 접합에 일정한 전압을 걸면 위상은 멈춰 있나요?','양쪽에 일정 전압 차가 생기면 위상 차이가 시간에 따라 변해요. 이상적인 경우 초전류가 진동하며 이 진동수와 전압은 기본 상수로 연결됩니다.','apply=standard compare=zero'],
    ['critical','조지프슨 접합에서 임계전류라는 말은 무엇을 제한해요?','주어진 조건의 접합이 전압 없이 유지할 수 있는 초전류의 크기에 상한이 있어요. 이를 넘어서는 상태의 전압과 시간 변화는 접합과 외부 회로의 특성에 영향을 받습니다.','detail=zero change=voltage'],
    ['standard','조지프슨 접합이 전압 측정의 기준이 되는 이유는요?','접합의 진동수와 전압 관계에 기본 전하와 플랑크 상수가 들어가요. 잘 정해진 마이크로파 진동수에 동기화된 전압 단계를 이용하면 재현성 높은 전압 기준을 만들 수 있습니다.','why=voltage compare=@stm-voltage']
  ]);
  discussion('photon','light','light si',[
    ['packet','같은 색의 빛을 약하게 만들면 광자 하나가 가진 에너지도 작아져요?','광자 한 개의 에너지는 진동수로 정해져요. 같은 색의 단색광에서 감광은 보통 단위 시간에 도착하는 평균 광자 수를 줄이고, 통과한 한 광자의 에너지는 유지합니다.','why=color compare=power change=loss'],
    ['color','같은 출력의 빨간빛과 파란빛이 같은 수의 광자를 보내나요?','파란 광자 한 개가 빨간 광자 한 개보다 많은 에너지를 나르므로, 같은 시간 동안 같은 총에너지를 보내면 빨간빛 쪽 광자 수가 더 많아요. 무엇을 같게 맞췄는지 먼저 확인해야 합니다.','why=power detail=number compare=packet'],
    ['power','와트로 적은 광원의 세기와 광자 하나의 eV는 어떻게 달라요?','와트는 매초 전달되는 총에너지이고 eV는 에너지 단위예요. 단색광에서는 초당 광자 수에 한 광자의 에너지를 곱하면 광학 출력이 됩니다. 소비 전력만으로 광학 출력을 정할 수는 없어요.','detail=number check=loss compare=color'],
    ['number','빛의 평균 광자 수가 0.2개라면 작은 광자 조각을 뜻하나요?','같은 길이의 측정 구간을 많이 잡았을 때 구간당 평균이 0.2회라는 뜻이에요. 이상적인 광자 수 측정에서 각 구간의 결과는 0, 1, 2 같은 정수입니다.','check=loss why=packet'],
    ['loss','광자 검출 기록이 줄면 광원 자체가 약해진 건가요?','광원 출력, 광학계의 손실, 검출 효율, 검출기의 불감 시간 중 어느 것이 변했는지 살펴봐야 해요. 알려진 빛으로 검출기 응답을 비교하면 원인을 분리하는 데 도움이 됩니다.','check=background compare=color'],
    ['background','빛을 차단해도 남는 검출 신호를 왜 따로 재나요?','암계수나 배경광 때문에 광자가 의도한 경로를 지나지 않아도 신호가 잡힐 수 있어요. 배경을 같은 시간 동안 재고 평균을 비교해야 약한 신호가 배경보다 큰지 판단하기 쉽습니다.','why=loss detail=number']
  ]);
  discussion('photoelectric','emit','light',[
    ['threshold','광전 효과에서 금속의 일함수는 어떤 문턱을 나타내요?','표면에서 전자 하나가 밖으로 나오는 데 필요한 최소 에너지예요. 보통의 약한 단색광에 대한 단일 광자 설명에서는 광자 에너지가 이 문턱에 미쳐야 광전자가 나올 수 있습니다.','change=frequency why=highest compare=heat'],
    ['frequency','금속을 그대로 두고 빛의 진동수를 높이면 광전자의 어떤 값이 늘어요?','문턱을 넘은 영역에서는 광자 에너지에서 일함수를 뺀 만큼 전자의 최대 운동에너지가 정해져요. 진동수가 높아지면 이 최대값이 올라갑니다. 실제 전자들은 에너지가 서로 다를 수 있어요.','why=highest check=stop compare=brightness'],
    ['highest','광전 효과에서 왜 평균 운동에너지 대신 최대 운동에너지를 말해요?','전자마다 출발한 상태와 표면을 빠져나오는 과정이 달라 실제 에너지 분포가 생겨요. 가장 큰 에너지를 가진 전자가 광자 에너지에서 일함수를 뺀 상한과 연결됩니다.','check=stop compare=brightness'],
    ['stop','광전자를 멈추는 전압은 방출된 전자 수와 무엇이 달라요?','전류를 0으로 만드는 저지 전압의 크기는 가장 빠른 전자의 운동에너지와 연결돼요. 반면 수집 전류는 같은 시간 동안 검출된 전자 수에 관계합니다.','why=highest compare=brightness change=frequency'],
    ['brightness','문턱을 넘는 빛의 밝기만 두 배로 하면 광전 기록은 어떻게 바뀌나요?','낮은 세기의 선형 범위에서 광자 수가 늘어 방출 전류는 커질 수 있어요. 단색광의 진동수는 그대로이므로 한 광자가 공급하는 에너지와 저지 전압은 이상적 모형에서 같아요.','compare=frequency why=threshold limit=heat'],
    ['heat','아래 문턱의 강한 빛에서 전자가 나오면 광전 효과 설명이 틀린 건가요?','해석하려면 단일 광자 가정을 먼저 확인해요. 매우 강한 빛에서는 여러 광자 흡수, 가열 등 다른 과정이 참여할 수 있어서 약한 빛에서 세운 문턱 조건과 구분해야 합니다.','why=threshold check=stop']
  ]);
  discussion('double_slit','fringe','slit behavior',[
    ['space','이중 슬릿의 간격을 더 벌렸는데 화면 줄무늬 간격은 왜 좁아지나요?','두 틈 사이가 멀면 화면에서 보는 각도가 조금만 달라져도 두 경로의 길이 차가 빠르게 변해요. 인접한 밝은 줄의 조건을 더 작은 각도 차이에서 만족합니다.','change=screen why=path compare=width'],
    ['screen','같은 이중 슬릿에서 스크린만 멀리 보내면 밝은 줄이 멀어져요?','멀리 있는 화면에서는 같은 두 방향의 빛이 더 떨어진 위치에 도착합니다. 작은 각도 근사에서는 줄무늬 사이의 거리가 슬릿과 스크린 사이의 거리에 비례해요.','why=path compare=angle limit=width'],
    ['path','이중 슬릿에서 두 길의 차이가 한 파장만큼 늘어나면 왜 다시 밝아져요?','한 파장은 위상이 한 바퀴 돌아 제자리로 오는 길이예요. 두 경로를 구별하지 못하고 위상 관계가 안정되면, 길이 차가 정수 파장인 방향에서 두 성분이 보강됩니다.','change=angle compare=which'],
    ['angle','밝은 줄 사이의 각도와 화면에서 잰 거리 간격은 같은 값인가요?','각도는 두 틈에서 어느 방향으로 빛이 나가는지 나타내고, 화면에서 잰 간격은 그 방향을 스크린 거리로 환산한 길이예요. 화면 위치를 바꿔도 같은 방향에 해당하는 줄을 추적할 수 있습니다.','check=screen detail=path'],
    ['width','슬릿 하나의 폭을 넓히면 이중 슬릿의 가는 줄 간격도 바뀌나요?','두 틈 중심 사이 거리가 같다면 가는 간섭 줄 간격은 주로 그 중심 간격이 정해요. 각각의 틈 폭은 줄들의 전체 밝기를 감싸는 회절 무늬의 폭에 영향을 줍니다.','compare=space limit=which'],
    ['which','슬릿에 남은 경로 표지를 나중에 아무도 읽지 않아도 간섭은 달라져요?','두 경로와 연결된 표지가 물리적으로 구별되면 전체 화면에서는 간섭 대비가 줄 수 있어요. 결정적인 것은 경로와 다른 자유도가 남긴 상관관계이지, 사람이 기록을 읽은 시점이 아닙니다.','compare=@env-weight why=@env-link check=@env-visibility']
  ]);
  discussion('matter_wave','momentum','matter si',[
    ['slow','같은 운동에너지의 전자와 무거운 입자의 물질파를 비교하려면요?','상대론 효과를 무시할 수 있으면 같은 운동에너지에서 질량이 클수록 운동량이 커져요. 물질파 파장은 운동량에 반비례하므로 무거운 입자 쪽 파장이 짧습니다.','why=momentum compare=samep change=accelerate'],
    ['momentum','드브로이 파장을 속도만 알면 바로 비교할 수 있나요?','입자 종류가 다르면 질량이 달라 같은 속도라도 운동량이 달라요. 양자 상태에 대응하는 파장은 속도 하나보다 운동량으로 비교해야 합니다.','compare=samep change=accelerate'],
    ['samep','종류가 달라도 운동량이 같으면 드브로이 파장은 같아요?','네. 드브로이 관계는 플랑크 상수를 운동량의 크기로 나눠요. 동일 운동량의 두 입자는 같은 파장을 가질 수 있지만 같은 물질과 상호작용하는 세기나 검출 방식은 다를 수 있습니다.','compare=slow limit=lens'],
    ['accelerate','전자를 가속하는 전압을 네 배로 하면 물질파 파장은 네 배 짧아져요?','정지에 가까운 출발, 비상대론적 운동을 가정하면 운동에너지는 전압에 비례하고 운동량은 전압의 제곱근에 비례해요. 네 배 전압에서 파장은 절반이 됩니다.','why=momentum limit=rel compare=lens'],
    ['rel','가속 전압이 아주 높아도 전자 파장을 제곱근 법칙으로 구해요?','전자 운동에너지가 정지에너지에 비해 작을 때 쓰던 근사가 깨질 수 있어요. 높은 전압에서는 상대론적 에너지-운동량 관계로 운동량을 구한 뒤 드브로이 관계를 적용합니다.','why=accelerate check=lens'],
    ['lens','전자 파장이 짧으면 전자현미경의 해상도도 무조건 그 파장만큼 나와요?','파장은 작은 구조를 구분할 잠재력을 정하는 한 요소예요. 렌즈 수차, 조리개, 시료의 손상과 두께, 검출기의 신호 품질도 실제로 구별하는 거리를 제한합니다.','why=accelerate compare=@stm-bright']
  ]);
  discussion('spectrum','line','atom',[
    ['gap','원자에서 방출한 광자 하나가 두 준위 중 어느 에너지를 담아요?','광자 에너지는 처음 준위와 마지막 준위의 차이에 해당해요. 두 에너지에 같은 기준값을 더해도 차이는 유지되므로 방출선 위치는 달라지지 않습니다.','why=zero change=series compare=absorb'],
    ['zero','왜 원자 준위 그림에서 에너지의 0을 어디에 둘지 선택해요?','관측하는 전이 광자의 에너지는 두 준위의 차이예요. 수소에서는 전자가 멀리 떨어져 자유로운 상태를 0으로 잡으면 묶인 상태 에너지가 음수인 그림을 해석하기 쉽습니다.','detail=ion compare=gap'],
    ['series','수소의 여러 방출선이 한 계열이라는 말은 무슨 뜻이에요?','예를 들어 발머 계열은 서로 다른 높은 준위에서 같은 n=2 준위로 내려오는 전이 모음이에요. 출발 준위가 바뀌면 에너지 차와 파장이 달라지지만 도착 준위는 공통입니다.','change=limit check=absorb'],
    ['limit','수소 스펙트럼 계열의 선들이 한쪽 끝에 몰리는 이유는요?','높은 n에서는 인접 준위 사이 차이가 작아져요. 같은 낮은 준위로 내려오는 광자 에너지가 점차 한계값에 가까워져 선 간격이 좁아집니다.','why=series compare=ion'],
    ['absorb','방출선으로 본 전이와 같은 파장의 빛을 비추면 항상 흡수돼요?','흡수하려면 원자가 알맞은 낮은 상태에 있어야 하고 전이가 허용되어야 해요. 파장은 필요한 에너지 차를 맞추는 조건이고, 실제 흡수 강도는 상태 점유와 전이 가능성에도 달려 있습니다.','why=gap limit=ion'],
    ['ion','수소를 들뜨게 하는 것과 이온화시키는 것은 어떤 점이 달라요?','들뜸은 전자가 여전히 원자에 묶여 있으면서 더 높은 준위로 옮겨가는 과정이에요. 이온화는 결합을 벗어나 자유롭게 움직일 수 있을 만큼 에너지를 받아 연속 상태로 가는 과정입니다.','compare=zero detail=limit']
  ]);
  discussion('decoherence','env','env behavior',[
    ['link','결어긋남에서 계와 환경이 얽히면 무엇이 변해요?','서로 다른 경로가 환경에 서로 다른 흔적을 남기면 계만 측정했을 때 두 경로의 간섭이 약해져요. 전체 계와 환경의 관계를 추적할 때와 계만 볼 때 이용할 수 있는 정보가 다릅니다.','why=record check=visibility compare=weight'],
    ['record','결어긋남을 일으킨 흔적을 사람이 읽어야 하나요?','환경에 구별 가능한 기록이 남는 것만으로 계의 간섭이 달라질 수 있어요. 사람이 기록을 확인하지 않아도 형광 광자나 산란된 입자가 경로와 상관되어 있을 수 있습니다.','why=link compare=@fringe-which limit=echo'],
    ['visibility','간섭무늬의 가시도는 화면에서 어떤 두 밝기로 계산해요?','가장 밝은 곳과 가장 어두운 곳의 세기 차이를 두 세기의 합으로 나눠요. 같은 비율로 밝기만 키우면 가시도는 유지되지만 어두운 줄에 일정 배경이 더해지면 가시도가 작아집니다.','change=background compare=weight check=echo'],
    ['background','간섭 가시도가 낮으면 반드시 결어긋남 때문인가요?','배경광, 검출기 잡음, 좌우 경로의 세기 불균형, 위상 변동도 가시도를 낮출 수 있어요. 배경을 따로 재고 한 경로씩 막아 각 세기를 확인하면 여러 원인을 구분할 수 있습니다.','check=weight why=visibility'],
    ['weight','한쪽 슬릿이 어두우면 위상이 안정적이어도 가시도가 떨어져요?','두 진폭의 크기가 다르면 상쇄되는 위치에도 남는 진폭이 생겨요. 두 경로 사이의 위상 관계가 유지되어도 가장 어두운 줄이 완전히 어두워지지 않아 대비가 내려갈 수 있습니다.','why=@fringe-path check=background compare=link'],
    ['echo','간섭을 흐리는 위상 변화는 모두 되감아 없앨 수 있어요?','잘 규정된 느린 위상 변화는 에코 제어로 일부 상쇄할 수 있어요. 여러 환경 자유도에 기록이 퍼져 제어할 수 없으면 같은 조작으로 전부 복구하기가 어렵습니다.','compare=record limit=background']
  ]);
  discussion('quantization','well','box',[
    ['length','무한히 높은 벽을 가진 양자 상자를 좁히면 바닥 에너지는 왜 올라요?','상자 양 끝에서 파동함수가 0이 되어야 해요. 폭이 줄면 바닥 상태 파장이 짧아지고 운동량 성분이 커져, 바닥 에너지가 폭의 제곱에 반비례해 올라갑니다.','why=node change=mass compare=free'],
    ['node','양자 상자에서 내부 마디 수와 상태 번호는 어떻게 연결돼요?','일차원 무한 우물의 n번째 정지 상태에는 양 끝의 벽을 제외하고 n−1개의 마디가 있어요. 바닥 상태 n=1에는 내부 마디가 없고 n=2에는 중앙에 하나가 생깁니다.','why=length change=mass check=density'],
    ['density','양자 상자 안 중앙에서 전자를 찾으면 모든 상태가 똑같이 쉬워요?','이상적 일차원 우물에서는 짝수 n의 상태가 중앙에 마디를 가져 그 점에서 확률밀도가 0이에요. 홀수 n은 중앙에 봉우리가 있어요. 폭을 가진 작은 검출 구간에서는 밀도를 그 구간에 걸쳐 더합니다.','why=node compare=free'],
    ['mass','같은 양자 상자에 더 무거운 입자를 넣으면 에너지 간격이 커져요?','같은 폭과 같은 두 상태 번호를 유지하면 에너지 간격은 질량에 반비례해 작아져요. 경계가 허용하는 파장은 같아도 같은 운동량에 대응하는 운동에너지가 더 작기 때문입니다.','why=length compare=@momentum-samep'],
    ['free','아주 넓은 양자 상자에서 에너지가 연속적으로 보이는 까닭은요?','상자 폭을 키우면 가까운 에너지 준위 사이 간격이 작아져요. 장비 분해능보다 간격이 작으면 개별 선을 구분하기 어려워 연속적인 범위처럼 보일 수 있습니다.','limit=finite check=density'],
    ['finite','실제 벽 높이가 유한해도 양자 상자 바깥에서 파동함수가 정확히 0이에요?','유한한 벽에서는 묶인 상태의 파동함수가 벽 안쪽으로 감쇠하며 이어질 수 있어요. 벽을 무한히 높게 두었을 때 쓴 에너지·마디 공식은 실제 우물의 가장 단순한 근사입니다.','why=@barrier-tail compare=length']
  ]);
  discussion('spin','axis','spin behavior',[
    ['rotate','스핀을 한 축의 위쪽으로 준비한 뒤 측정축을 기울이면요?','이상적인 스핀 1/2에서는 기울어진 축에 대해서도 읽히는 값은 위·아래 둘이에요. 두 축 사이 각도에 따라 위쪽으로 읽을 확률이 각도의 절반에 대한 코사인 제곱으로 변합니다.','why=half change=opposite compare=middle'],
    ['half','스핀 측정에서 90도로 기울이면 왜 결과가 반반이에요?','한 축의 위 상태는 수직인 축의 두 결과에 크기가 같은 진폭을 가져요. 두 진폭의 크기를 제곱하면 각각 절반이고, 한 번의 측정에서는 이 중 하나의 값이 기록됩니다.','change=opposite compare=middle check=repeat'],
    ['opposite','스핀 측정축을 정확히 180도 뒤집으면 무작위로 바뀌나요?','처음 축에서 위 상태라면 반대 방향을 위로 부르는 새 장치에서는 아래가 확실해요. 축의 방향이 반대로 정의된 것이며 스핀 상태를 따로 회전시키는 조작과 구분해서 읽으면 됩니다.','compare=rotate why=half'],
    ['middle','같은 축의 스핀 측정 사이에 수직축 측정을 끼우면 어떻게 돼요?','첫 측정이 z축 위였어도 중간에 x축을 읽으면 상태가 x축 결과 중 하나로 준비돼요. 다시 z축을 재면 위·아래가 반반일 수 있습니다.','compare=repeat why=half check=filter'],
    ['repeat','스핀을 같은 축으로 두 번 읽을 때 첫 결과가 다시 나오는 조건은요?','첫 측정이 이상적인 투영 측정이고, 두 측정 사이에 상태를 바꾸는 회전이나 잡음이 없다면 같은 결과가 반복돼요. 실제 장치에서는 판독 오류와 그 사이의 진화를 살핍니다.','change=middle limit=filter'],
    ['filter','스핀 측정에서 위 결과만 골라 남기는 것과 전체 빈도를 보는 일은 달라요?','위 결과만 남기면 골라진 집단의 상태를 다음 장치에 보낼 수 있어요. 하지만 처음 집단 중 몇 퍼센트가 위였는지 계산하려면 버린 아래 결과도 분모에 넣어야 합니다.','why=middle compare=repeat']
  ]);
  discussion('wavefunction','density','wave',[
    ['cell','파동함수 그래프의 한 점에서 확률밀도가 크면 그 점을 찍을 확률이 곧 그 숫자예요?','연속 위치에서는 검출 구간을 정하고 밀도를 그 구간 전체에서 더해야 확률이 돼요. 아주 좁은 칸에서 밀도가 거의 일정하면 밀도에 칸 너비를 곱해 근사할 수 있습니다.','why=unit change=wide check=normalize'],
    ['unit','위치 확률밀도는 단위가 있어서 1보다 클 수도 있나요?','일차원에서는 확률밀도가 길이의 역수 단위를 가져요. 작은 영역에 확률이 집중되면 수치가 1을 넘을 수 있으며 전체 공간에서 밀도를 적분한 확률은 1이 됩니다.','why=cell check=normalize'],
    ['wide','밀도가 낮아도 넓은 검출 칸에 전자가 더 많이 잡힐 수 있어요?','네. 칸의 확률은 평균 밀도와 너비의 곱이므로 낮은 밀도라도 넓은 칸의 전체 확률이 클 수 있어요. 서로 다른 폭의 막대그래프를 읽을 때에는 높이와 면적을 구별합니다.','why=unit check=normalize'],
    ['normalize','두 검출 칸에 상대적인 진폭만 주어지면 확률은 어떻게 정하나요?','서로 배타적인 두 결과라면 각 진폭 크기의 제곱을 구해 그 합으로 나누어요. 이렇게 정규화한 확률들은 합이 1이며, 상대 위상은 같은 기준으로 바로 읽은 두 빈도에는 나타나지 않습니다.','why=phase change=recombine'],
    ['phase','두 파동함수가 위치에서 같은 확률밀도를 가지면 앞으로도 늘 같나요?','그 순간의 위치 분포는 같지만 위치에 따른 위상 차이가 있으면 이후 움직임이나 다른 기준의 측정이 달라질 수 있어요. 밀도 그림만으로 일반적인 양자 상태 전체를 복원하기 어려운 이유입니다.','check=recombine compare=normalize'],
    ['recombine','진폭이 같은 두 경로의 위상이 다른지는 어디서 확인해요?','두 경로를 다시 만나게 한 뒤 출력 위치들의 빈도를 비교해요. 경로를 각각 따로 읽으면 안 보이던 상대 위상이 보강·상쇄 간섭으로 바뀌어 검출 확률에 드러날 수 있습니다.','why=@fringe-path compare=@env-weight']
  ]);
  discussion('uncertainty','spread','uncertainty wave',[
    ['ensemble','불확정성 관계에서 위치의 퍼짐은 자 눈금의 오차를 말해요?','같게 준비한 상태를 여러 번 측정할 때 위치 결과가 갖는 표준편차를 말해요. 장비 분해능으로 생기는 추가 오차는 따로 보아야 하며, 운동량 표준편차와의 곱에는 상태 자체의 하한이 있습니다.','why=packet compare=mean check=minimum'],
    ['packet','위치가 뾰족한 파동묶음에는 왜 여러 운동량이 섞여 있어요?','공간의 좁은 곳에서만 큰 파동을 만들려면 서로 다른 파장의 성분들을 겹쳐 다른 위치에서 상쇄해야 해요. 파장 성분의 폭은 운동량의 퍼짐과 연결됩니다.','change=halve check=minimum'],
    ['halve','위치 표준편차를 절반으로 만들면 운동량 표준편차는 꼭 두 배인가요?','반드시 두 배가 되는 것은 운동량 표준편차의 가능한 하한이에요. 실제 상태가 하한에 가깝게 준비되었는지, 더 넓은 분포인지에 따라 실제 표준편차 변화는 다릅니다.','why=minimum compare=mean'],
    ['minimum','위치와 운동량 퍼짐의 곱이 최소라는 말은 두 값이 모두 0이라는 뜻이에요?','아니에요. 이상적인 최소 불확정성 상태에서도 그 곱은 0보다 큰 하한을 가집니다. 한쪽을 더 좁히는 준비를 하면 다른 쪽에 허용되는 최소 퍼짐은 커져요.','why=packet change=halve'],
    ['mean','평균 운동량이 0이면 운동량 불확정성도 0이에요?','오른쪽 운동량과 왼쪽 운동량이 섞여 평균은 0이면서 분포 폭은 클 수 있어요. 평균은 중심 위치이고 표준편차는 측정값들이 그 중심에서 얼마나 흩어져 있는지 나타냅니다.','why=ensemble check=minimum']
  ]);
  const f = (value,digits=3) => Number(value.toPrecision(digits)).toString();
  const num = (value,digits=2) => Number(value.toFixed(digits)).toString();
  const h=6.62607015e-34, e=1.602176634e-19, c=299792458, m=9.1093837139e-31;
  const hc=h*c/e*1e9, hbar=h/(2*Math.PI);
  const conceptCount=rows.length;
  // Every scenario gives its inputs, model and units; alternate questions keep the same physical conditions.
  // The key includes the scenario so explicit changes and comparisons refer to the same preparation.
  function exercise(topic,group,source,items) {
    for(const [key,q,a,edges] of items) add(topic,group,key,q,a,edges,source);
  }
  const wavelengths=[365,405,450,470,488,505,520,532,550,589,620,635,650,660,780,850,940,1064,1310,1550];
  for(const [idx,lambda] of wavelengths.entries()) {
    const energy=hc/lambda, power=[1,2,5,10,20][idx%5];
    const rate=power*1e-9/(h*c/(lambda*1e-9)), eff=[15,30,50,60,80][idx%5];
    const beam=`진공 파장 ${lambda} nm인 단색광`;
    exercise('photon','num-light-'+lambda,'light si',[
      ['energy',`${beam}에서 광자 한 개의 에너지는 몇 eV예요?`,`${lambda} nm 광자 하나는 약 ${f(energy,4)} eV예요. 파장을 nm로 넣으면 약 1,239.84 eV·nm를 파장으로 나누어 계산합니다. 같은 빛의 출력을 올려도 이 한 개당 에너지는 유지돼요.`,`why=@light-packet detail=rate change=double`],
      ['rate',`${beam}의 광학 출력이 ${power} nW이면 초당 평균 광자 수는요?`,`${lambda} nm, ${power} nW이면 초당 약 ${f(rate/1e8)}억 개예요. 매초 나가는 에너지를 ${f(energy,4)} eV에 해당하는 한 광자의 에너지로 나눈 값입니다.`,`why=@light-power change=double check=detect`],
      ['double',`${beam}에서 광학 출력을 ${power} nW에서 ${power*2} nW로 바꾸면 초당 광자 수는요?`,`${lambda} nm가 유지되므로 광자 하나당 에너지도 같습니다. ${power*2} nW에서 초당 약 ${f(2*rate/1e8)}억 개가 되어 ${power} nW일 때보다 두 배가 돼요.`,`why=@light-color compare=rate check=detect`],
      ['detect',`${beam} ${power} nW를 효율 ${eff}% 검출기로 1마이크로초 동안 받으면 평균 몇 번 잡혀요?`,`${lambda} nm, ${power} nW에서 1마이크로초의 입사 광자 수 평균은 약 ${num(rate*1e-6,1)}개예요. 손실 없이 도달하고 배경·포화가 없다면 효율 ${eff}%를 곱한 약 ${num(rate*1e-6*eff/100,1)}회가 예상됩니다.`,`why=@light-loss limit=@light-background compare=rate`]
    ]);
  }
  const emissionSet=[[250,2.3],[280,4.9],[300,3.1],[320,4.2],[350,2.8],[365,2.5],[380,3.3],[405,2.2],[425,3.0],[450,2.6],[470,2.1],[488,2.8],[520,2.3],[532,2.5],[550,1.9],[589,2.25],[620,2.1],[650,1.7]];
  for(const [lambda,work] of emissionSet) {
    const energy=hc/lambda,k=energy-work,newlambda=lambda*.8,k2=hc/newlambda-work,edge=hc/work;
    const prep=`일함수 ${work} eV인 표면에 ${lambda} nm 단색광`;
    exercise('photoelectric','num-emission-'+lambda,'light si',[
      ['event',`${prep}을 비추면 한 광자로 전자가 나올 수 있나요?`,`${lambda} nm 광자는 약 ${f(energy,4)} eV이고 일함수는 ${work} eV예요. ${k>0?`문턱보다 높아 단일 광자 방출이 가능하며 최대 운동에너지는 약 ${f(k)} eV입니다.`:`문턱에 약 ${f(-k)} eV 모자라 이 단일 광자 모형에서는 방출되지 않아요.`}`,`why=@emit-threshold change=short check=stop detail=edge`],
      ['edge',`${prep} 조건에서 한 광자 방출이 가능한 가장 긴 파장은 어디예요?`,`일함수 ${work} eV의 문턱 파장은 약 ${f(edge,4)} nm입니다. 주어진 ${lambda} nm는 이 경계보다 ${lambda<edge?'짧아 광자 에너지가 문턱을 넘어가요.':'길어 광자 에너지가 문턱에 못 미쳐요.'} 표면의 실제 일함수는 준비 조건에 따라 달라질 수 있어요.`,`why=@emit-threshold compare=event change=short`],
      ['short',`일함수 ${work} eV에서 파장을 ${lambda} nm에서 ${num(newlambda,2)} nm로 줄이면 광전 방출은요?`,`파장을 20% 줄이면 한 광자 에너지는 1.25배가 됩니다. ${num(newlambda,2)} nm와 ${work} eV의 조합에서는 ${k2>0?`최대 운동에너지가 약 ${f(k2)} eV예요.`:`단일 광자 문턱에 약 ${f(-k2)} eV 모자랍니다.`}`,`why=@emit-frequency compare=event check=edge`],
      ['stop',`${prep}을 썼을 때 저지 전압을 어느 정도 예상할 수 있나요?`,`${lambda} nm, ${work} eV 조건에서 ${k>0?`이상적인 최대 광전자 에너지는 약 ${f(k)} eV이므로 저지 전압의 크기는 약 ${f(k)} V예요. 전자의 전하량을 곱한 역전압 에너지가 최대 운동에너지와 같아지는 지점입니다.`:`단일 광자 방출이 없어 광전류를 멈추는 전압을 이 실험으로 결정할 수 없어요. 전압 공식에 음수 운동에너지를 넣지 않습니다.`}`,`why=@emit-stop limit=@emit-heat change=short`]
    ]);
  }
  const stmSet=[[12,.04,300],[14,.08,100],[16,.06,250],[18,.05,180],[20,.10,500],[22,.07,140],[14,.12,250],[18,.15,360],[20,.04,160],[24,.06,200],[16,.10,400],[22,.12,120]];
  for(const [idx,[b,dx,i0]] of stmSet.entries()) {
    const ratio=Math.exp(-b*dx),ratio2=ratio*ratio;
    const prep=`STM 전류의 거리 감쇠 계수가 ${b}/nm이고 기준 전류가 ${i0} pA인 모형`;
    exercise('tunnel','num-stm-'+idx,'stm tunnel',[
      ['apart',`${prep}에서 탐침을 ${dx} nm 멀리하면 전류는요?`,`이 모형은 간격 증가에 따라 전류가 지수적으로 감소한다고 두었어요. ${b}/nm와 ${dx} nm를 곱해 감쇠를 계산하면 ${i0} pA의 약 ${num(100*ratio,1)}%인 ${num(i0*ratio,2)} pA가 남아요.`,`why=@stm-gap change=twice check=reverse compare=distance`],
      ['twice',`${prep}에서 ${dx} nm씩 두 번 멀리하면 전류는 얼마예요?`,`전체 ${num(2*dx)} nm에서 같은 감쇠가 두 번 곱해져요. ${i0} pA의 약 ${num(100*ratio2,1)}%, 즉 ${num(i0*ratio2,2)} pA예요. 이동 한 번마다 동일한 pA를 빼는 모형과 다릅니다.`,`why=@barrier-wide compare=apart check=reverse`],
      ['reverse',`${prep}에서 ${dx} nm 멀어진 뒤 다시 ${dx} nm 가까워지면요?`, `멀어졌을 때 ${num(i0*ratio,2)} pA였다가, 탐침·시료 상태와 전압이 그대로라면 다시 기준 ${i0} pA로 돌아와요. 두 이동의 거리 부호가 반대이므로 같은 지수 모형의 감쇠와 증폭이 서로 상쇄됩니다.`,`why=@stm-gap limit=@stm-tip compare=apart`],
      ['distance',`${prep}에서 ${dx} nm 멀어지는 경우와 전류가 정확히 절반 되는 거리를 비교하면요?`,`반으로 줄어드는 간격 증가는 ln(2)를 ${b}/nm로 나눠 약 ${f(Math.log(2)/b)} nm예요. 주어진 ${dx} nm 이동 뒤에는 ${i0} pA의 약 ${num(100*ratio,1)}%가 남아 두 조건을 구별할 수 있습니다.`,`compare=apart why=@stm-gap limit=@stm-bright`]
    ]);
  }
  const slitSet=[[450,.25,1],[532,.4,1.5],[635,.5,2],[405,.2,.8],[470,.3,1.2],[488,.6,1.5],[520,.8,2],[589,.35,1.4],[650,.45,1.8],[660,.7,1.6],[550,.55,1.1],[780,.5,2.5],[450,.5,1.2],[532,.25,1.8],[635,.3,1.5],[405,.45,2.2]];
  for(const [idx,[lambda,d,L]] of slitSet.entries()) {
    const spacing=lambda*L/d*1e-3;
    const prep=`${lambda} nm 빛, 슬릿 중심 간격 ${d} mm, 화면 거리 ${L} m`;
    exercise('double_slit','num-slit-'+idx,'slit',[
      ['spacing',`이중 슬릿에서 ${prep}이면 중앙 부근 밝은 줄 사이 거리는요?`,`${prep} 조건의 줄 간격은 약 ${num(spacing,3)} mm예요. 작은 각도에서 빛의 파장에 화면 거리를 곱하고 두 틈의 간격으로 나누어 구합니다.`,`why=@fringe-path change=screen compare=separate check=order`],
      ['screen',`이중 슬릿에서 ${prep}였다가 화면만 ${num(L*2)} m로 옮기면 줄 간격은요?`,`두 틈 간격 ${d} mm와 파장 ${lambda} nm를 고정하면, 화면이 두 배 멀어져 줄 간격도 약 ${num(spacing,3)} mm에서 ${num(2*spacing,3)} mm로 두 배가 돼요. 중앙 부근을 사용한 근사입니다.`,`why=@fringe-screen compare=spacing change=separate`],
      ['separate',`이중 슬릿에서 ${prep}였다가 두 틈 사이만 ${num(d*2)} mm로 늘리면요?`,`${lambda} nm와 ${L} m에서는 줄 간격이 약 ${num(spacing,3)} mm에서 ${num(spacing/2,3)} mm로 절반이 됩니다. 두 틈이 더 멀어지면 같은 경로 차를 만드는 방향 차이가 작아져요.`,`why=@fringe-space compare=screen check=order`],
      ['order',`이중 슬릿에서 ${prep}이면 중앙에서 세 번째 밝은 줄까지 거리는요?`,`중앙을 0번째로 놓고 한쪽 세 번째 밝은 줄을 찾으면, 약 ${num(spacing,3)} mm의 세 간격인 ${num(3*spacing,3)} mm예요. 반대편에도 중앙과 같은 거리의 줄이 생깁니다.`,`why=@fringe-path check=spacing limit=@fringe-width`]
    ]);
  }
  const orbits=[[2,1],[3,1],[4,1],[5,1],[3,2],[4,2],[5,2],[6,2],[7,2],[4,3],[5,3],[6,3],[7,3],[5,4],[6,4],[7,4]];
  for(const [hi,lo] of orbits) {
    const gap=13.6*(1/lo**2-1/hi**2),lambda=hc/gap;
    const band=lambda<380?'자외선':lambda<=750?'가시광선':'적외선';
    const spec=`수소의 허용 전이 n=${hi} → n=${lo}`;
    exercise('spectrum','num-line-'+hi+'-'+lo,'atom si',[
      ['photon',`${spec}에서 방출 광자 한 개의 에너지는요?`,`${spec}의 광자는 약 ${f(gap,4)} eV를 받습니다. 수소 준위를 약 −13.6 eV를 n의 제곱으로 나눈 값으로 두고, 처음 에너지에서 마지막 에너지를 뺀 결과예요. 미세구조 등은 생략했습니다.`,`why=@line-gap detail=color compare=reverse`],
      ['color',`${spec} 방출선은 대략 어떤 파장 영역에 있어요?`, `n=${hi}와 n=${lo} 사이의 약 ${f(gap,4)} eV 차이를 파장으로 바꾸면 진공에서 약 ${f(lambda,4)} nm로 ${band} 영역이에요. 이 선의 세기까지 알려면 들뜬 원자 수와 전이 확률도 필요합니다.`,`why=@line-series compare=reverse limit=@line-absorb`],
      ['reverse',`${spec}와 거꾸로 n=${lo}에서 n=${hi}로 들뜨게 하는 빛은 얼마예요?`,`같은 두 준위 간격이므로 n=${lo}에서 n=${hi}로 올리는 데도 약 ${f(gap,4)} eV, 파장 약 ${f(lambda,4)} nm가 맞아요. 알맞은 낮은 상태의 원자에서 허용된 흡수가 일어난다고 가정합니다.`,`why=@line-absorb compare=photon detail=color`]
    ]);
  }
  const voltages=[4,9,16,25,36,49,64,81,100,144,196,225,324,400];
  for(const V of voltages) {
    const lam=h/Math.sqrt(2*m*e*V)*1e9;
    const prep=`정지 상태에서 ${V} V로 가속한 전자`;
    exercise('matter_wave','num-volt-'+V,'matter si',[
      ['lambda',`${prep}의 드브로이 파장은 대략 몇 nm예요?`,`에너지 손실 없이 전압 ${V} V를 지나면 전자는 ${V} eV를 얻어요. 비상대론적 운동량으로 계산한 파장은 약 ${f(lam,4)} nm예요.`,`why=@momentum-momentum change=four compare=same`],
      ['four',`${prep}보다 가속 전압을 ${V*4} V로 높인 전자의 물질파는요?`, `같은 출발 상태에서 전압은 ${V} V에서 ${V*4} V로 네 배가 돼요. 운동량이 약 두 배가 되어 파장은 ${f(lam,4)} nm에서 약 ${f(lam/2,4)} nm로 줄어듭니다.`,`why=@momentum-accelerate compare=lambda limit=@momentum-rel`],
      ['same',`${prep}와 운동량이 같은 양성자의 드브로이 파장은요?`,`${V} V에서 얻은 전자와 운동량 크기를 같게 맞춘 양성자라면 파장은 둘 다 약 ${f(lam,4)} nm예요. 양성자도 같은 ${V} V에서 출발시킨다는 가정과는 다른 비교입니다.`,`why=@momentum-samep compare=lambda limit=@momentum-lens`]
    ]);
  }
  const spinSetup=[[0,48],[15,80],[30,100],[45,64],[60,120],[75,200],[90,50],[105,160],[120,100],[135,64],[150,120],[165,80],[180,48]];
  for(const [theta,N] of spinSetup) {
    const p=Math.cos(theta*Math.PI/360)**2;
    const again=p*p+(1-p)**2;
    const prep=`z축 위로 준비한 스핀을 ${theta}도 기울인 축으로 ${N}개 측정`;
    exercise('spin','num-spin-'+theta,'spin behavior',[
      ['up',`${prep}하면 새 축의 위 결과는 평균 몇 개예요?`,`각도 ${theta}도에서 새 축 위 확률은 약 ${num(p*100,2)}%예요. ${N}개 중 기대 개수는 ${num(N*p,2)}개이며${p===1||p<1e-12?' 이상적인 경우 결과가 한쪽으로 정해집니다.':' 실제 개수는 매번 정수로 달라질 수 있어요.'}`,`why=@axis-rotate check=below change=again compare=filtered`],
      ['below',`${prep}했을 때 새 축의 아래 결과도 생기나요?`,`${theta}도 축에서 아래 확률은 위 확률의 나머지인 약 ${num((1-p)*100,2)}%예요. ${N}개 중 예상 아래 수는 ${num(N*(1-p),2)}개이며 같은 시행의 위와 아래 개수 합은 ${N}개입니다.`,`why=@axis-half compare=up check=filtered`],
      ['again',`${prep}한 뒤 둘 다 남기고 다시 z축을 읽으면 위 확률은요?`,`중간 ${theta}도 축 결과가 위인 경로와 아래인 경로의 확률을 따로 계산해 더하면 최종 z축 위는 약 ${num(100*again,2)}%, ${N}개 중 평균 ${num(N*again,2)}개예요. 중간 측정은 실제로 수행한 이상적 투영 측정입니다.`,`why=@axis-middle compare=filtered check=@axis-repeat`],
      ['filtered',`${prep}에서 새 축 위만 골라 남기면 그중 다시 z축 위의 비율은요?`,p<1e-12?`${theta}도는 z축의 정확한 반대 방향이라 이상적인 준비에서는 새 축 위 결과가 하나도 없어요. 따라서 ${N}개에서 ‘골라 남긴 집단 중 비율’은 분모가 0이라 정의할 수 없습니다.`:`새 축 위로 골라진 입자만 보면 다시 z축 위로 나올 확률은 약 ${num(100*p,2)}%예요. 처음 ${N}개 전체 중 두 번 모두 위를 얻을 예상 개수는 ${num(N*p*p,2)}개입니다.`,`why=@axis-filter compare=again detail=up`]
    ]);
  }
  const visPairs=[[120,20],[100,25],[150,30],[100,40],[180,60],[200,50],[90,10],[160,80],[75,25],[200,10],[180,100],[250,50]];
  for(const [idx,[high,low]] of visPairs.entries()) {
    const vis=(high-low)/(high+low),base=[5,10,15,20][idx%4], corrected=(high-low)/(high+low-2*Math.min(base,low));
    const prep=`간섭무늬의 최대 세기 ${high}, 최소 세기 ${low}`;
    exercise('decoherence','num-vis-'+idx,'slit env',[
      ['contrast',`${prep}이면 정규화한 가시도는요?`,`동일 단위의 세기 ${high}와 ${low}를 사용하면 차이 ${high-low}를 합 ${high+low}로 나눈 약 ${num(vis*100,2)}%예요. 검출기 포화가 없고 두 값을 같은 조건에서 쟀다고 가정합니다.`,`why=@env-visibility change=background compare=gain check=correct`],
      ['background',`${prep}인 기록에 균일한 배경 ${base}가 더해지면 가시도는요?`,`최대와 최소가 ${high+base}, ${low+base}가 되어 차이는 그대로이고 합이 늘어요. ${high}/${low} 기록의 원래 ${num(vis*100,2)}%에서 약 ${num(100*(high-low)/(high+low+2*base),2)}%로 낮아집니다.`,`why=@env-visibility compare=gain check=correct`],
      ['gain',`${prep}인 기록에서 검출기 이득만 두 배로 올리면 가시도는요?`,`${high}와 ${low}가 각각 ${2*high}, ${2*low}가 됩니다. 차이와 합이 같이 두 배가 되어 가시도는 여전히 약 ${num(100*vis,2)}%예요. 포화와 새 배경이 없는 선형 검출기 조건입니다.`,`why=@env-visibility compare=background limit=@env-background`],
      ['correct',`${prep}의 측정치에 배경 ${Math.min(base,low)}가 이미 들어 있으면 보정 가시도는요?`,`두 기록에서 알려진 배경 ${Math.min(base,low)}를 각각 빼면 신호는 ${high-Math.min(base,low)}와 ${low-Math.min(base,low)}입니다. 이 값들의 차이를 합으로 나누면 약 ${num(100*corrected,2)}%가 나와, 원 기록 ${high}/${low}를 그대로 계산한 값과 구분됩니다.`,`why=@env-background compare=contrast limit=@env-weight`]
    ]);
  }
  const positions=[.05,.08,.1,.15,.2,.25,.3,.4,.5,.8,1,1.5,2,3,4,5];
  for(const dx of positions) {
    const dp=hbar/(2*dx*1e-9),punit=dp/1e-25;
    const prep=`위치의 표준편차가 ${dx} nm인 양자 상태`;
    exercise('uncertainty','num-spread-'+String(dx).replace('.','p'),'uncertainty si',[
      ['min',`${prep}의 운동량 표준편차 하한은요?`,`위치 표준편차 ${dx} nm를 m로 바꾸고 줄인 플랑크 상수를 그 두 배로 나누면 약 ${f(punit,4)} × 10⁻²⁵ kg·m/s예요. 실제 표준편차는 같거나 더 클 수 있습니다.`,`why=@spread-ensemble change=reduce compare=double check=measured`],
      ['reduce',`${prep}를 ${num(dx/2,4)} nm로 더 좁히면 운동량 하한은요?`,`위치 퍼짐이 ${dx} nm에서 ${num(dx/2,4)} nm로 절반이 되어 운동량 하한은 약 ${f(2*punit,4)} × 10⁻²⁵ kg·m/s로 두 배가 돼요. 실제 분포가 하한에 닿는다는 가정은 넣지 않았습니다.`,`why=@spread-halve compare=min limit=@spread-minimum`],
      ['double',`${prep}를 ${num(dx*2,4)} nm로 넓힐 때 허용되는 운동량 하한은요?`,`위치 표준편차가 ${dx} nm에서 ${num(dx*2,4)} nm로 커져 하한은 약 ${f(punit/2,4)} × 10⁻²⁵ kg·m/s로 절반이 돼요. 그보다 넓은 운동량 분포도 여전히 허용됩니다.`,`why=@spread-minimum compare=reduce`],
      ['measured',`${prep}에서 운동량 표준편차가 하한의 세 배여도 괜찮나요?`,`네. ${dx} nm에서 하한의 세 배인 약 ${f(punit*3,4)} × 10⁻²⁵ kg·m/s는 불확정성 관계와 양립해요. 측정값의 평균과 표준편차를 분리하고, 보고된 퍼짐에 장비 효과가 얼마나 포함됐는지도 확인할 수 있습니다.`,`why=@spread-ensemble compare=min limit=@spread-mean`]
    ]);
  }
  for(const [idx,[half,N]] of [[2,64],[3,80],[5,120],[6,250],[8,500],[10,80],[12,48],[15,300],[18,160],[20,200],[30,500],[45,600]].entries()) {
    const prep=`반감기 ${half}시간인 가상 알파 붕괴 시료의 핵 ${N}개`;
    exercise('tunnel','num-decay-'+idx,'alpha radioactive',[
      ['left',`${prep}는 ${2*half}시간 뒤 평균 몇 개 남아요?`,`반감기 ${half}시간이 두 번 지나면 한 핵의 생존 확률은 1/4이에요. ${N}개 중 기대 생존 수는 ${num(N/4)}개입니다. 실제 시료에 남는 개수는 정수이고 측정마다 달라질 수 있어요.`,`why=@alpha-half change=next check=counts`],
      ['next',`${prep}가 ${2*half}시간을 버틴 뒤 생존 핵이 다음 ${half}시간도 버틸 확률은요?`,`초기 ${N}개의 수와 관계없이 현재 살아 있는 각 핵은 앞으로 ${half}시간 뒤에 다시 1/2의 확률로 남아요. 처음부터 ${3*half}시간 전체를 버틸 확률은 1/8이라 조건부 확률과 다릅니다.`,`why=@alpha-again compare=left check=counts`],
      ['counts',`${prep}에서 ${2*half}시간 동안 나온 알파 입자를 40% 효율로 세면 기대 횟수는요?`,`각 붕괴당 알파 입자 하나를 내고 배경과 딸핵종 붕괴가 없다고 두어요. ${2*half}시간 동안 평균 ${num(.75*N)}회 붕괴에 40% 효율을 곱해 약 ${num(.3*N)}회가 예상됩니다.`,`why=@alpha-detect compare=left limit=@alpha-sample`]
    ]);
  }
  // These qualitative paths complement the worked scenarios with questions about assumptions and observations.
  const workedEnd=rows.length;
  discussion('laser','laser','laser',[
    ['seed','빛이 들어오기 전에 레이저의 첫 광자는 어디에서 시작해요?','들뜬 원자나 이온이 스스로 광자를 내는 자발 방출이 출발점이 될 수 있어요. 공진기에 맞는 빛이 증폭을 반복하면서 선택된 모드가 커집니다. 외부 빛을 씨앗으로 넣는 장치도 있어요.','why=gain compare=@led-spontaneous change=mirror'],
    ['gain','공진기에서 광자가 왕복한다고 빛의 에너지가 저절로 늘어요?','증폭 매질을 펌프로 들뜨게 해 공급한 에너지가 유도 방출을 통해 빛으로 옮겨요. 거울은 모드를 되먹임하고, 한 왕복의 증폭이 손실을 메우는 조건이 발진 문턱과 연결됩니다.','why=loss detail=mirror compare=@led-spontaneous'],
    ['mirror','레이저 거울이 빛을 되돌리는데 밖에서는 어떻게 빛을 얻어요?','한 거울을 일부 투과하도록 만들어 매번 빛의 일부가 출력으로 나가게 해요. 지나치게 많이 내보내면 공진기 손실이 커져 발진 조건이 바뀝니다.','why=gain change=loss check=mode'],
    ['loss','레이저의 펌프가 약하면 아예 어떤 빛도 안 나와요?','발진 문턱 아래에서도 자발 방출 빛은 생길 수 있어요. 선택된 모드의 증폭이 손실을 메우지 못해 안정적인 레이저 발진에 이르지 못하는 것이 차이입니다.','compare=seed check=mode'],
    ['mode','같은 레이저에서도 빛의 진동수가 한 가지만 나오나요?','공진기가 허용하는 여러 모드 가운데 증폭 매질에서 충분히 증폭되는 모드가 함께 발진할 수 있어요. 단일 모드 설계에서는 그 중 한 모드가 지배하도록 조건을 조절합니다.','why=gain compare=@line-series']
  ]);
  discussion('led','led','led light',[
    ['gap','LED에서 같은 수의 광자를 냈는데 색에 따라 총 광에너지가 다른가요?','짧은 파장의 광자 하나는 더 큰 에너지를 운반해요. 따라서 광자 수가 같다면 파장이 짧은 쪽의 총 광에너지가 더 크고, 출력이 같다는 조건에서는 반대로 광자 수가 달라져요.','why=@light-color compare=electrical change=phosphor'],
    ['electrical','LED의 전기 소비량과 광출력은 같다고 두어도 되나요?','입력한 전기 에너지 일부만 밖으로 나오는 빛이 되고, 일부는 열이나 내부 손실로 이어져요. 광출력을 비교하려면 전기 입력과 광변환 효율을 분리해야 합니다.','why=trapped compare=@light-power'],
    ['trapped','LED 내부에서 생긴 광자가 모두 밖으로 나와요?','발광층에서 복사가 일어나더라도 내부 경계에서 반사되거나 재흡수될 수 있어요. 얼마나 많이 만들어지는지와 얼마나 잘 빠져나오는지가 외부 광출력에 각각 기여합니다.','compare=electrical why=spontaneous'],
    ['phosphor','청색 LED로 흰빛을 만들 때 광자 한 개에 흰색이라는 상태가 생겨요?','흔한 방식은 청색 빛 일부가 형광체에 흡수된 뒤 더 긴 파장대에서 다시 나오는 거예요. 남은 청색과 변환된 빛의 스펙트럼이 섞여 눈에는 흰색에 가깝게 보입니다.','why=gap check=trapped compare=@line-series'],
    ['spontaneous','LED와 레이저가 모두 광자를 내는데 같은 방식으로 증폭해요?','일반 LED 빛은 전자와 정공이 재결합하며 자발적으로 내는 광자가 주를 이뤄요. 레이저에서는 선택된 모드에서의 유도 방출과 되먹임이 중요한 역할을 합니다.','detail=@laser-seed why=@laser-gain']
  ]);
  discussion('orbital','cloud','orbital wave',[
    ['surface','원자 오비탈 그림에서 그린 구름의 바깥선이 전자의 벽인가요?','그 선은 종종 일정한 확률밀도 또는 일정 비율의 확률을 담는 경계를 선택해 그린 것이에요. 선택 기준을 바꾸면 크기도 달라지고 선 밖에서도 전자를 검출할 확률이 남을 수 있습니다.','why=@density-cell change=shell compare=orbit'],
    ['shell','수소 1s에서 핵 가까운 밀도가 가장 높은데 가장 그럴듯한 거리가 0이 아닌 이유는요?','한 점의 확률밀도와 반지름 r인 얇은 구껍질 전체에서 발견할 확률은 달라요. 구껍질 부피가 반지름 제곱에 따라 늘어나므로 거리 자체의 분포는 핵에서 떨어진 곳에 봉우리를 가질 수 있습니다.','why=@density-wide compare=surface'],
    ['orbit','전자 오비탈 모양에서 시간순으로 따라가는 궤적을 읽을 수 있어요?','오비탈은 특정 원자 상태의 공간적 파동함수를 설명해요. 반복 준비한 원자의 위치 분포를 예측하는 데 쓰며, 구름의 윤곽이 한 전자가 지나간 길을 보여 주지는 않습니다.','why=shell check=node'],
    ['node','p 오비탈의 두 덩어리 사이에 빈 면이 있다는 뜻은요?','예를 들어 pz 오비탈에서 xy 평면은 파동함수가 0인 마디예요. 그 평면 양쪽은 파동함수 부호가 반대일 수 있어 오비탈을 겹쳐 결합을 생각할 때 중요합니다.','compare=@well-node why=sign'],
    ['sign','오비탈 그림의 두 색이 전자의 양전하와 음전하를 뜻해요?','두 색은 보통 실수 파동함수의 반대 부호를 나타내요. 전하가 두 가지라는 의미는 아니에요. 혼자 읽은 밀도에는 부호가 사라지지만 다른 오비탈과 겹칠 때 간섭에 영향을 줍니다.','why=@density-recombine check=node']
  ]);
  discussion('schrodinger_equation','stationary','eq box',[
    ['station','정지 상태라는 이름이면 전자의 시간 변화가 전혀 없나요?','해밀토니안의 에너지 고유상태는 시간이 흐르면 전체 위상이 변해요. 시간에 무관한 해밀토니안 아래에서 그 상태의 위치 확률밀도가 일정하게 유지된다는 뜻에서 정지 상태라고 부릅니다.','why=phase check=shift compare=boundary'],
    ['phase','서로 다른 에너지의 정지 상태를 겹치면 위치 분포가 움직일 수 있나요?','각 에너지 성분의 위상이 다른 속도로 돌아요. 두 성분이 같은 위치에 겹치는 경우 상대 위상 변화가 밀도의 간섭항에 나타나 시간에 따라 위치 분포가 달라질 수 있습니다.','why=@density-phase compare=station detail=clock'],
    ['clock','에너지 두 개 사이 간격이 커지면 위상 차가 쌓이는 속도는요?','시간에 무관한 두 고유상태라면 상대 위상이 변하는 각속도는 에너지 차이에 비례해요. 서로 다른 준비에서 간섭 신호의 시간 변화를 비교해 에너지 차를 알아볼 수도 있습니다.','why=phase check=shift'],
    ['shift','모든 에너지 준위에 같은 상수를 더하면 간섭 신호가 바뀌어요?','모든 성분의 위상 변화에 같은 전체 위상이 더해져요. 성분 사이의 에너지 차와 상대 위상은 그대로여서 그 전체 위상 하나만으로 측정 확률은 바뀌지 않습니다.','why=clock compare=@line-zero'],
    ['boundary','슈뢰딩거 방정식만 쓰면 상태가 하나로 정해지나요?','퍼텐셜과 경계 조건, 초기 상태가 있어야 구체적인 예측이 나와요. 같은 상자에서도 준비한 에너지 고유상태나 중첩에 따라 이후의 측정 분포가 달라집니다.','example=@well-node detail=station']
  ]);
  discussion('cat','cat','env behavior',[
    ['mix','고양이 사고실험의 살아 있음과 죽어 있음은 동전의 앞뒤처럼 모른다는 이야기인가요?','단지 어느 쪽인지 모르는 고전적 혼합과 위상 관계가 남은 양자 중첩은 측정에 따라 구별될 수 있어요. 사고실험은 미시적 사건이 거시적 기록과 연결될 때 이 구별을 어떻게 이해할지 묻습니다.','why=records compare=@density-recombine'],
    ['records','고양이 상태가 주변 공기와 빛에 기록되면 무엇이 어려워져요?','서로 다른 상태와 얽힌 환경의 흔적이 많아지면 고양이 계만 조작해서 두 상태 사이 간섭을 보는 일이 어려워져요. 이 유효한 간섭 소실을 결어긋남으로 설명할 수 있습니다.','why=@env-record limit=outcome example=lab'],
    ['outcome','결어긋남으로 고양이 사고실험의 모든 해석 문제가 끝났나요?','결어긋남은 환경과의 상호작용으로 계에서 어떤 간섭이 관측 가능하지 않게 되는지 계산해요. 한 실험에서 실제로 단일한 결과를 어떻게 해석할지는 측정 문제와 연결되어 별도로 논의됩니다.','detail=records compare=mix'],
    ['lab','실험실에서 고양이 상태라는 이름을 쓸 때 실제 동물을 사용해요?','이름은 서로 잘 구별되는 두 상태를 결맞게 겹친 준비를 가리켜요. 예를 들어 빛이나 진동 모드에서도 이런 상태를 연구할 수 있고, 핵심 확인 대상은 둘 사이의 위상 관계입니다.','check=@density-recombine why=mix']
  ]);
  discussion('observer','readout','behavior env',[
    ['write','양자 실험에서 누가 읽기 전에 이미 검출기에 기록이 생길 수 있나요?','계가 검출기와 상호작용해 서로 다른 결과에 대응하는 물리적 기록을 남길 수 있어요. 연구자가 나중에 파일을 열어 기록을 읽는 시간과 장치가 계와 상호작용한 시간은 구분합니다.','why=@env-record compare=passive'],
    ['passive','검출기의 화면을 눈으로 안 보면 이중 슬릿 간섭이 다시 나타나요?','경로와 상관된 구별 가능한 기록이 이미 남았으면 화면을 보지 않는 것만으로 모든 도착 위치의 줄무늬가 되살아나지는 않아요. 실제로 남은 경로 정보와 측정 기준을 확인해야 합니다.','why=@fringe-which compare=condition'],
    ['condition','일부 결과끼리 골라 그린 간섭무늬를 전체 화면 무늬와 같다고 해도 되나요?','어떤 표지 결과를 가진 사건만 모으면 조건부 분포가 보일 수 있어요. 서로 다른 조건부 무늬를 다시 합치면 전체 분포에서는 대비가 사라질 수도 있어 분류 기준과 전체 사건 수를 적어야 합니다.','check=@axis-filter why=@env-link'],
    ['counts','사람마다 양자 측정 결과가 다르면 마음 상태로 결과를 바꾼 건가요?','같은 준비의 반복 측정도 한 번씩 뽑히는 값은 다를 수 있어요. 장치, 기준축, 표본 수를 맞추고 전체 분포가 일치하는지 비교하는 것이 측정 차이를 해석하는 출발점입니다.','check=@alpha-sample compare=write']
  ]);
  discussion('duality','click','behavior matter',[
    ['point','전자 한 점의 모양만 보아도 어느 슬릿을 지났는지 알 수 있나요?','스크린 위 점은 마지막 검출 위치를 나타내요. 같은 점에 두 경로의 진폭이 함께 도달할 수 있어서 그 점의 좌표 하나만으로 경로를 식별할 수는 없습니다.','why=@fringe-which compare=envelope'],
    ['envelope','간섭 실험에서 한 점씩 기록되는데 줄곧 같은 위치로 떨어지나요?','한 번은 한 위치에 찍히지만, 같은 준비를 되풀이하면 검출 확률이 높은 곳에 점이 많이 모여요. 누적한 분포가 간섭무늬이고 한 사건의 검출 화면은 그 분포에서 얻은 표본입니다.','why=@fringe-path check=one'],
    ['one','전자 간섭무늬를 만들려면 한 전자가 다음 전자와 부딪혀야 해요?','전자들이 함께 장치 안에 있지 않도록 한 개씩 보내도 경로 간 위상 관계를 유지할 수 있어요. 반복해 모은 도착 위치에서 무늬가 나타나므로 두 전자의 충돌을 전제하지 않습니다.','why=@fringe-path compare=point']
  ]);
  discussion('classical_limit','scale','matter env',[
    ['resolution','양자 간섭이 실제로 있는데도 큰 물체에서 안 보일 수 있나요?','물질파 파장이 너무 짧아 장치 분해능으로 무늬를 구별하기 어렵거나, 환경과의 상호작용이 대비를 낮출 수 있어요. 분해능 부족과 상태의 결어긋남은 원인이 달라 각각 점검합니다.','why=@momentum-momentum compare=@env-background check=bin'],
    ['bin','화면 픽셀 한 칸이 여러 간섭 줄보다 넓으면 어떻게 보여요?','한 칸 안에서 밝고 어두운 부분의 사건이 합쳐져 줄 사이 대비가 작게 기록될 수 있어요. 이 경우 검출기를 더 세밀하게 바꾸면 원래 무늬가 드러날 가능성이 있습니다.','compare=@env-record why=@fringe-space'],
    ['statistics','입자를 더 많이 보내면 무조건 고전적인 분포가 생겨요?','같은 결맞은 준비로 되풀이하면 표본 수가 늘면서 양자 간섭 분포가 오히려 선명해질 수 있어요. 단순 반복 횟수와 환경 때문에 위상 관계가 사라지는 과정은 다릅니다.','why=@click-envelope check=bin']
  ]);
  discussion('quantum_mechanics','prediction','behavior',[
    ['setup','양자역학으로 예측하려면 상태와 장치 중 무엇부터 알아야 해요?','둘 다 필요해요. 같은 상태도 다른 기준으로 측정하면 가능한 결과의 확률이 달라지고, 같은 검출기라도 상태 준비를 바꾸면 빈도가 달라져요. 무엇을 준비하고 무엇을 읽는지 한 쌍으로 적어 보세요.','example=@axis-rotate compare=frequency'],
    ['frequency','파동함수에서 구한 확률과 실험에서 센 비율은 언제 같아져요?','같은 준비와 안정적인 장치로 독립 시행을 늘리면 센 비율은 예측 확률 부근에 모이기 쉬워요. 유한한 시행에서는 차이가 남고, 장치 조건이 달라지면 반복만 늘려도 그 차이는 없어지지 않을 수 있습니다.','check=@light-background compare=setup'],
    ['missing','양자 실험에서 검출되지 않은 시행도 기록해야 하나요?','성공한 시행만 모으면 확률의 분모가 달라져요. 시도 수, 검출 수, 검출 효율을 따로 기록하면 전체 성공 확률과 검출된 집단 안에서의 비율을 구분할 수 있습니다.','why=@axis-filter check=@light-loss']
  ]);
  discussion('planck','units','si light',[
    ['pair','플랑크 상수는 왜 에너지와 시간이 곱해진 단위를 가져요?','한 광자 에너지는 진동수에 플랑크 상수를 곱해요. 진동수가 초의 역수 단위이므로 에너지가 되려면 플랑크 상수의 단위는 에너지 곱하기 시간이어야 합니다.','why=@light-packet compare=angular'],
    ['angular','보통 진동수와 각진동수에 왜 서로 다른 모양의 플랑크 상수를 써요?','한 주기는 2π 라디안이라 각진동수는 보통 진동수의 2π배예요. 줄인 플랑크 상수 ħ는 h를 2π로 나눈 값이므로 h와 진동수의 곱은 ħ와 각진동수의 곱과 같습니다.','compare=pair example=@stationary-clock'],
    ['defined','SI에서 플랑크 상수가 정확히 정해져 있으면 실험 오차도 0이에요?','상수의 SI 수치는 정의로 정해져 있지만, 실제 장치로 단위를 실현하거나 물체의 값을 측정할 때는 여전히 불확도가 있어요. 정의값과 측정 과정의 불확도를 구분해야 합니다.','compare=@josephson-standard detail=pair']
  ]);
  // Use explicit types in the downloadable bank to separate new concepts from calculated exercises.
  rows.forEach((row,index)=>{row.kind = index>=conceptCount && index<workedEnd ? 'worked' : 'concept';});
  (window.QPlayDeepPacks ||= []).push(rows);
})();
