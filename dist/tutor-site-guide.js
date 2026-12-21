/* Visitor guidance lives beside the science answers. Short questions about
   "here" refer to the current activity once the visitor enters a lab. */
(() => {
  'use strict';
  const topics = new Map();
  function topic(id, questions, text, label, href, next) {
    topics.set(id,{id,questions,text,link:{label,href},next});
  }

  topic('overview',[
    '이 웹페이지는 뭘 하는 건가요?', 'Q-play는 어떤 사이트예요?', '여기는 뭐 하는 곳이에요?', '사이트를 소개해 주세요', '큐플레이가 뭐예요?', '여기는 게임 같은 건가요?', '어떤 걸 하는 사이트죠?', '이 페이지의 목적이 뭐죠?', '이 사이트가 무슨 서비스예요?',
    'What is this website about?', 'What is Q-play?', 'Can you introduce this site?', 'What brings people to this site?'
  ],'Q-play는 조건을 바꿔 보고 양자가 어떻게 작동하는지 알아보는 체험실이에요. 3D 빵집에서 빵 배치를 직접 짜거나, 12개 실험에서 빛·작물·날씨를 비교할 수 있어요. 낯선 개념은 그림이 있는 ‘개념 학습’에서 읽거나 양자 챗봇에 물어보세요.',
    '3D 빵집 체험 시작하기','#bakery',['activities','beginner','learn']);

  topic('activities',[
    '이 사이트에서는 뭘 할 수 있나요?', '내가 할 수 있는 건 어떤 것이 있나요?', '여기서 할 수 있는 걸 알려줘', '어떤 걸 해 볼 수 있어요?', '여기 뭐가 있어요?', '이 사이트에는 어떤 기능이 있나요?', '여기서는 뭘 배우나요?', '여기서 해볼 만한 건 뭐가 있을까요?',
    'What can I do on this site?', 'What activities are there?', 'What can I try here?', 'What are my options here?', 'What am I supposed to do here?', 'Are there any hands-on activities?'
  ],'직접 해 보고 싶으면 3D 빵집에서 두 오븐에 빵을 나누거나 양자 감식반에서 두 상자를 구별해 보세요. ‘체험 목록’에서는 12개 실험 중 하나를 골라 예상과 실제 결과를 비교할 수 있어요. 먼저 이해하고 싶으면 입문 영상이나 그림이 있는 ‘개념 학습’ 10장으로 시작해도 좋아요.',
    '12개 실험 둘러보기','#experiments',['beginner','daily','learn']);

  topic('beginner',[
    '처음 방문했는데 뭐부터 해볼까요?', '양자를 잘 모르는데 어디부터 시작해요?', '입문자한테 하나만 추천해 주세요', '제일 쉬운 체험은 뭔가요?', '처음인데 뭐부터요?', '어디부터 보면 될까요?', '수식을 몰라도 해볼 수 있나요?', '쉽고 재미있는 걸 추천해주세요', '먼저 뭘 하면 좋을까요?', '재미있는 게임부터 해보고 싶어요',
    'What should I start with?', 'Where should a beginner start?', 'I am new here. Where do I start?', 'Which experience should I try first?', 'Do I need to know the math first?'
  ],'처음이라면 3D 빵집을 추천해요. 빵 다섯 개를 오븐 두 대에 나눠 마지막 빵이 언제 끝나는지 먼저 보세요. 이어지는 서버실에서 같은 배치를 더 자주 만나려면 회로를 언제 읽어야 할지 예측해요. 출발점은 누구나 해 볼 수 있는 배치 퍼즐이에요.',
    '3D 빵집 시작하기','#bakery',['quick','video','missions']);

  topic('advanced',[
    '기초를 알고 있는데 좀 더 어려운 체험이 있나요?', '빵집 다음에 해볼 심화 미션을 추천해 주세요', '어느 미션이 더 어렵나요?',
    'Which mission is more challenging?', 'Is there a more advanced experience?', 'What is a harder mission to try after the bakery?'
  ],'조금 더 어려운 추리를 해 보고 싶다면 양자 감식반을 추천해요. 두 상자가 같은 방향에서 비슷한 신호를 낼 때, 여섯 번의 검사 기회를 어느 상자와 어느 각도에 쓸지 직접 정해 보세요. 모은 증거로 정체를 판단하거나 판정을 보류할 수 있어요.',
    '양자 감식반 시작하기','#forensics',['missions','learn','research']);

  topic('quick',[
    '5분만 있다면 어떤 실험이 좋을까요?', '시간이 별로 없는데 짧은 체험 추천해 줘', '4분 안팎에 할 실험이 있나요?', '가장 빠르게 해볼 수 있는 실험이 뭐예요?',
    'I have five minutes. Which experiment should I try?', 'Which lab is quick?', 'Can I do a short activity here?'
  ],'4분 안팎이라면 ‘LED 색과 밝기’를 해 보세요. 같은 빨간 표시등을 켤 때, 여러 색의 빛을 필터로 거르는 방식과 빨간빛을 직접 만드는 방식에서 얼마나 많은 빛이 필요한지 비교해요. 목록의 시간은 예상 소요 시간이라 멈춰서 천천히 보셔도 돼요.',
    'LED 색과 밝기 열기','#led',['daily','steps','beginner']);

  topic('labs',[
    '실험이 몇 개 있고 어디서 골라요?', '실험 목록은 어디 있나요?', '체험 리스트 보여주세요', '전체 체험 목록을 보여주세요', '실험은 총 몇 가지예요?', '12개 실험은 어디 있어요?', '실험 종류를 볼 수 있어요?', '주제별로 실험을 찾을 수 있나요?',
    'How many experiments are there?', 'Where is the list of experiments?', 'Can I filter the labs by topic?', 'Show me the experiment catalog.'
  ],'‘체험 목록’에는 12개 실험이 있어요. ‘생활 속 양자’, ‘양자 원리’, ‘예측과 복원’, ‘탐색과 최적화’ 중 하나를 누르면 그 주제의 카드만 보여요. 관심 있는 카드의 질문을 읽고 바로 들어가 보세요. 홈의 3D 빵집과 양자 감식반은 별도의 체험이에요.',
    '전체 체험 목록 열기','#experiments',['daily','research','missions']);

  topic('missions',[
    '3D 체험은 어디에 있고 무엇이 달라요?', '빵집이랑 감식반은 12개에 포함되나요?', '3D 게임 두 가지를 소개해 줘요', '입문 3D와 심화 3D 중 뭐가 다른가요?',
    'Where are the two 3D experiences?', 'Are the bakery and forensics included in the twelve labs?', 'How do the two 3D activities differ?'
  ],'홈의 3D 체험은 두 가지예요. 입문 빵집에서는 오븐에 빵을 나누고 같은 배치를 찾는 회로의 측정 시점을 바꿔요. 심화 감식반에서는 측정기를 돌려 모은 증거로 두 상자의 정체를 추리해요. 두 체험은 ‘체험 완료 0 / 12’ 집계와 별도로 열 수 있어요.',
    '홈에서 3D 체험 고르기','#home',['beginner','labs','progress']);

  topic('daily',[
    '생활에서 쓰는 양자 체험을 추천해 주세요', '일상적인 실험부터 해보고 싶어요', '생활 속 양자에는 뭐가 있나요?', '일상 쪽은요?', '익숙한 예로 시작할 실험 있나요?',
    'Which experiments are about everyday life?', 'I would like to try an everyday example.', 'Which lab uses a familiar device?'
  ],'‘생활 속 양자’에는 편광 선글라스, LED 표시등, 스마트폰 야간 카메라, 태양전지가 있어요. 눈으로 차이를 보고 싶다면 선글라스를 골라 렌즈를 돌려 보세요. 회색 렌즈와 비교해 언제 물 위 눈부심이 더 줄어드는지 확인할 수 있어요.',
    '생활 속 실험 네 가지 보기','#experiments/everyday',['quick','steps','research']);

  topic('research',[
    '농업이나 연구와 관련된 체험을 추천해 줘', '작물로 해 보는 실험이 있나요?', 'DNA나 날씨를 다루는 실험은 어디 있나요?', '연구 쪽 체험은 뭐가 있어요?', '유전체 응용 실험을 해 보고 싶어요',
    'Which activities are related to agriculture?', 'Is there a research-based experiment I can try?', 'Can I try a genetics or weather lab?'
  ],'유전체에 관심 있다면 ‘유전형 데이터 복원 실험’에서 벼 DNA의 두 빈칸을 서로 다른 방법으로 채워 보세요. 날씨 쪽은 ‘벚꽃의 개화 달력’에서 어느 해를 닮았다고 보느냐에 따라 예측이 어떻게 달라지는지 비교할 수 있어요. 원 연구의 조건은 ‘연구 노트’에서 확인하세요.',
    '유전형 데이터 복원 실험 열기','#dna',['notes','labs','steps']);

  topic('learn',[
    '양자 기초부터 공부할 공간은 어디예요?', '그림이나 글로 먼저 배우고 싶어요', '개념 학습은 어떻게 보나요?', '기초 개념부터 읽을 순서가 있나요?', '입문과 심화 내용을 어디서 읽죠?',
    'Where can I learn the basics?', 'Can I study the concepts with diagrams?', 'I would rather read first.', 'Where are the ten concept chapters?'
  ],'상단의 ‘개념 학습’에서 기초 4장, 응용 3장, 심화 3장을 읽을 수 있어요. 처음이면 1장 ‘큐비트와 측정’의 그림부터 보세요. 글을 읽다가 실험이 궁금해지면 장 끝의 관련 체험으로 이어갈 수 있어요.',
    '개념 학습 목차 열기','#learn',['video','beginner','labs']);

  topic('notes',[
    '연구 노트는 어디에서 볼 수 있나요?', '실험의 근거나 출처는 어디에 있어요?', '장난감 모델과 실제 연구를 어떻게 구별해요?', '연구 결과도 볼 수 있나요?',
    'Where are the research notes?', 'Where can I find the sources for the experiments?', 'How can I tell the demo from the original research?'
  ],'상단의 ‘연구 노트’에서 실험별로 원 연구와 체험 모형이 어떤 관계인지 볼 수 있어요. 관심 있는 체험의 ‘참고사항’을 펼치면 자료의 출처나 모형에서 가정한 조건이 나와요. 예를 들어 벼 DNA 빈칸을 채우는 체험의 예시와 원 연구 벤치마크를 따로 살펴볼 수 있어요.',
    '연구 노트 열기','#notes',['research','hardware','steps']);

  topic('video',[
    '처음 보는 사람용 설명 영상은 어디예요?', '입문 영상부터 볼 수 있나요?', '실험 설명 동영상 어디서 봐요?', '영상으로 먼저 배우고 싶어요',
    'Where is the introductory video?', 'Is there a video explaining each experiment?', 'Can I watch a video first?'
  ],'홈의 ‘입문 영상 보기’를 누르면 동전과 큐비트 비교를 소개하는 영상을 볼 수 있어요. 12개 실험에는 첫 단계 ‘질문 보기’에 해당 실험의 비교 방법을 설명하는 영상이 있어요.',
    '양자 입문 영상 보기','#intro',['captions','learn','beginner']);

  topic('captions',[
    '영상 자막은 어떻게 켜고 끄나요?', '영상에서 5초 뒤로 가려면요?', '설명 영상을 되감고 싶어요', '실험 영상에서 원하는 장면으로 옮길 수 있나요?',
    'How do I enable the video captions?', 'How do I rewind the video?', 'Can I skip ahead in the explanation video?'
  ],'영상 아래 ‘자막’을 누르면 한국어 자막을 켜거나 끌 수 있어요. ‘−5초’와 ‘+5초’는 한 번에 5초씩 이동하고, 재생 막대를 움직이면 원하는 장면부터 다시 볼 수 있어요.',
    '입문 영상 열기','#intro',['video','learn','steps']);

  topic('steps',[
    '실험은 어떤 순서로 진행하나요?', '질문 보기와 직접 실험은 어떻게 달라요?', '실험의 세 단계가 뭐예요?', '어떤 방식으로 비교하면 되죠?',
    'How do the three experiment steps work?', 'What is the flow of a lab?', 'How should I work through an experiment?'
  ],'12개 실험은 ① 질문 보기에서 무엇을 비교할지 정하고, ② 직접 실험에서 조건을 하나 바꿔 두 방식의 결과를 본 뒤, ③ 결과 읽기에서 해석을 고르는 순서예요. 조건을 바꾸기 전에 ‘어느 쪽이 달라질까?’를 먼저 예상해 보세요.',
    '실험 고르기','#experiments',['progress','hardware','chat']);

  topic('progress',[
    '체험 완료가 0/12인데 어떻게 늘어나요?', '완료 표시는 언제 올라가나요?', '실험 진행 상황이 저장되나요?', '다른 기기에도 체험 기록이 이어지나요?',
    'How does the completion counter work?', 'Is my lab progress saved?', 'Will my progress sync to another device?'
  ],'실험을 직접 해 보고 ‘결과 읽기’에서 이해 확인 문제를 맞히면 완료 수가 올라가요. 완료 표시는 지금 쓰는 브라우저에 저장돼요. 다른 기기나 브라우저에서는 따로 집계되고, 브라우저의 사이트 데이터를 지우면 기록이 사라질 수 있어요.',
    '내 브라우저의 체험 완료 수 보기','#experiments',['steps','missions','offline']);

  topic('guide',[
    '이 사이트의 이용 방법을 설명해 주세요', '사용법은 어디서 보나요?', '사용 안내 메뉴를 찾고 있어요', '메뉴마다 뭐가 들어 있죠?', '이 사이트를 어떻게 쓰나요?',
    'How do I use this site?', 'Where is the visitor guide?', 'Can you explain the menu?'
  ],'홈에서 ‘3D 체험’을 시작하거나 ‘체험 목록’에서 관심 분야를 고르세요. ‘개념 학습’은 그림과 글로 공부하는 곳이고 ‘연구 노트’는 모형의 가정과 출처를 보는 곳이에요. 상단 ‘이용 안내’에는 실험 진행 순서와 실험 선택 메뉴가 함께 있어요.',
    '이용 안내 열기','#guide',['activities','beginner','labs']);

  topic('offline',[
    'Q-play를 인터넷 없이 사용할 수 있나요?', '오프라인 HTML은 어디서 받아요?', '파일로 저장해서 나중에 체험할 수 있어요?', '설치할 프로그램이 있나요?', '웹에서만 할 수 있나요?',
    'Can I use Q-play offline?', 'Where can I download the offline HTML?', 'Do I have to install an app?', 'Can I save this for later?'
  ],() => window.QPlayMedia
    ? '지금 열어 둔 것은 오프라인 HTML이에요. 이 파일을 기기에 보관하고 브라우저로 다시 열면 영상, 실험, 양자 챗봇을 이용할 수 있어요. 다른 기기에서도 이 HTML 파일을 옮겨 열 수 있어요.'
    : '온라인에서는 주소를 열어 바로 체험할 수 있어요. 인터넷 없이 다시 쓰려면 ‘이용 안내’ 아래의 ‘최신 오프라인 HTML 받기’를 누르세요. 영상·실험·챗봇이 담긴 약 43 MB 파일을 저장한 뒤 브라우저로 열면 돼요.',
    '이용 안내 열기','#guide',['video','mobile','progress']);

  topic('access',[
    'QR로 왔는데 로그인이 필요한가요?', '링크만 있으면 누구나 들어올 수 있나요?', '발표 QR을 받았는데 로그인이 떠요', '다운받은 HTML도 로그인해야 하나요?',
    'Do I need to sign in after scanning the QR code?', 'Can anyone open the shared link?', 'Does the offline HTML require an account?'
  ],'QR과 링크는 Q-play의 웹 주소를 열어요. 사이트가 공개 상태면 로그인 없이 들어갈 수 있고, 접근이 제한된 상태면 허용된 계정으로 로그인해야 해요. 이미 기기에 받은 오프라인 HTML은 브라우저로 열어 이용할 수 있어요.',
    '웹 이용과 오프라인 저장 안내','#guide',['offline','mobile','beginner']);

  topic('mobile',[
    '휴대폰으로도 체험할 수 있나요?', '스마트폰에서 어떻게 시작해요?', 'PC와 모바일 모두 되나요?', '모바일에서 챗봇 글씨가 작아요',
    'Can I use Q-play on my phone?', 'Will it work on desktop and mobile?', 'Can I make the chat larger on my phone?'
  ],'휴대폰과 컴퓨터 모두 브라우저로 이용할 수 있어요. 휴대폰에서는 홈의 ‘체험 시작하기’나 실험 카드를 누르세요. 양자 챗봇은 오른쪽 아래에서 열 수 있고, 대화창의 전체 화면 기능을 쓰면 작은 화면에서도 읽기 편해요.',
    '체험실 홈으로 가기','#home',['beginner','chat','offline']);

  topic('chat',[
    '양자 챗봇은 어떻게 쓰나요?', '챗봇에 어떤 질문을 해도 되나요?', '누가 실험 결과 읽는 걸 도와주나요?', '무슨 질문을 하면 좋을까요?', '챗봇은 무엇을 도와줄 수 있나요?',
    'How do I use the chatbot?', 'What can I ask the tutor?', 'Can the chatbot help me read my experiment?'
  ],'오른쪽 아래 ‘양자 챗봇’에서 사이트 사용법, 양자 개념, 현재 실험의 조건과 결과를 물어보세요. 예를 들어 큐비트 실험을 측정한 뒤 “방금 잰 결과를 어떻게 읽어요?”라고 물을 수 있어요. 대화를 새로 시작하려면 ‘대화 초기화’를 누르세요.',
    '1~4큐비트 실험대 열기','#qubit',['finder','language','activities']);

  topic('finder',[
    '추천 질문이나 질문 목록은 어디 있나요?', '질문 찾기는 어떻게 사용해요?', '어떤 질문을 골라야 할지 모르겠어요', '챗봇 질문 목록을 보고 싶어요',
    'How do I find suggested questions?', 'Where is the question finder?', 'Can I browse the chatbot questions?'
  ],'양자 챗봇을 열고 위쪽 ‘질문 찾기’를 누르세요. 주제를 선택하거나 검색란에 관심 있는 말을 입력하면 관련 질문이 보여요. 질문을 누르면 바로 답을 읽고 아래의 이어지는 질문도 고를 수 있어요.',
    '체험 이용 안내 보기','#guide',['chat','language','learn']);

  topic('language',[
    '챗봇에 영어로 물어봐도 되나요?', '영어로 질문하면 어떤 언어로 답해요?', '질문을 꼭 한글로 적어야 해요?',
    'Can I ask the chatbot in English?', 'What language will the chatbot answer in?', 'Do I have to type my questions in Korean?'
  ],'한국어와 영어로 질문할 수 있고, 답변은 한국어로 보여요. 예를 들어 “What can I do on this site?”라고 적으면 여기서 즐길 체험을 한국어로 안내해요. ‘질문 찾기’에도 영어 표현을 입력할 수 있어요.',
    '체험 이용 안내 보기','#guide',['finder','activities','chat']);

  topic('hardware',[
    '이 사이트는 실제 양자컴퓨터로 돌리나요?', '체험은 시뮬레이션인가요?', '여기서 양자 방식이 항상 더 좋다는 걸 보여주나요?',
    'Does this site use a real quantum computer?', 'Are these labs simulations?', 'Do these experiments prove a quantum advantage?'
  ],'이 사이트의 조작은 브라우저 모형으로 실행돼요. 계산 체험에서는 같은 문제에서 후보를 확인하는 횟수나 오차가 어떻게 달라지는지 비교하고, 생활 속 체험에서는 빛과 반도체의 작동 원리를 봐요. 실제 장치에서의 속도나 연구 성능이 궁금하면 ‘연구 노트’의 원 연구 조건을 함께 읽어 보세요.',
    '모형과 원 연구 비교하기','#notes',['notes','research','daily']);

  topic('home',[
    '다른 실험을 고르려면 홈으로 어떻게 돌아가요?', '처음 화면으로 돌아가고 싶어요', '메인 화면은 어디서 열어요?', '체험실 홈으로 가기',
    'How can I get back to the homepage?', 'Take me back to the main page.', 'Where is the home screen?'
  ],'아래 ‘체험실 홈으로 가기’를 누르면 3D 빵집이 있는 첫 화면으로 돌아가요. 다른 실험을 찾으려면 상단 ‘체험 목록’을 고르세요.',
    '체험실 홈으로 가기','#home',['activities','labs','missions']);

  function plain(value) {
    return String(value || '').normalize('NFKC').toLowerCase().replace(/[’‘]/gu,"'").trim();
  }
  function key(value) {
    return plain(value).replace(/[^\p{L}\p{N}]+/gu,'');
  }
  const questions = new Map();
  for (const row of topics.values()) {
    for (const q of row.questions) questions.set(key(q), row.id);
  }
  const explicitSite = /큐플레이|큐플래이|큐플레이라고|q[\s-]*play|사이트|싸이트|홈페이지|홈화면|웹페이지|웹사이트|웹앱|체험실|실험실|web\s*(?:site|page|app)|\bthis (?:site|platform|app)\b/iu;
  const namedContent = /큐비트|큐빗|동전|간섭|스핀|터널링|양자장|얽힘|중첩|그로버|오븐|빵집|감식반|감식실|습도|관측소|벚꽃|옥수수|편광|팬게놈|블로흐|유전형|염기|태양전지|정공|band.?gap|\b(?:qubits?|coins?|interference|spin|tunnell?ing|entanglement|superposition|grover|oven|bakery|forensic\w*|polariz\w*|maize|frost|alleles?)\b/iu;
  const generalRoutes = new Set(['home','experiments','intro','guide','notes','learn']);
  const homeRoute = context => context.route || (context.label==='체험실 홈'?'home':'');
  const siteTerms = /(?:이곳|여기|여긴|여기는|이거|이건|이(?:웹)?페이지|이(?:웹)?사이트|이(?:웹)?싸이트|(?:이)?홈페이지|이공간|이프로그램|이앱|이체험실|이플랫폼|큐플레이|qplay)/u;

  // Only recognisably navigational or product-support language goes through
  // these rules. A scientific subject plus “what can … do?” stays with
  // the science tutor, regardless of whether the user mentions the website.
  function specific(k, en, prior, homeish) {
    if ((homeish || explicitSite.test(en)) &&
        (/(?:어려운|심화|상급|고난도|도전적인)(?:거|것|걸|편|수준|난이도|의|용|양자|3d){0,3}(?:체험|미션|게임)|(?:체험|미션|게임).{0,12}(?:도전적|더어렵|더어려)/u.test(k) ||
         /(?:mission|experience|game).{0,22}(?:more challenging|harder|advanced)|(?:more challenging|harder|advanced).{0,16}(?:mission|experience|game)/iu.test(en))) return 'advanced';

    if (/(?:qr|큐알|링크|사이트|홈페이지|오프라인|html).{0,22}(?:로그인|계정|누구나|접속권한|공개상태)|(?:로그인|계정).{0,18}(?:접속|들어|열수|필요|해야|없이사용)|(?:do|does|must|need|require|without).{0,34}(?:sign[ -]?in|log[ -]?in|an account)|(?:anyone|everyone).{0,24}(?:open|access|enter).{0,22}(?:this site|link|qr)/iu.test(k+' '+en)) return 'access';
    if (/오프라인|(?:앱|애플리케이션|파일|html|프로그램)(?:을|를)?(?:내려받|받아야)|인터넷(?:연결)?없이|와이파이없이|다운(?:로드|받)|html.{0,8}(?:파일|저장|받)|(?:따로|앱|프로그램|폰에|설치가).{0,8}설치|설치(?:를|가)?필요|설치해야|설치하는|설치하여|\boffline\b|\bdownload\b|without (?:the )?(?:internet|wi-?fi)|install (?:an? |the |this |any )?(?:app|application|program|software)|installation/iu.test(en.replace(/\s+(?=[가-힣])/gu,''))) return 'offline';
    if (!/영상\s*(?:기온\s*)?\d+(?:\.\d+)?\s*(?:°\s*c|도|c\b)/iu.test(en) && /자막.{0,12}(?:켜|켠|끄|볼|보|없|어디|나와|키|설정|언어)|자막이(?:있|나오)|(?:영상|동영상).{0,20}(?:되감|뒤로|앞으로|건너뛰|돌려|재생바|재생막대|원하는장면)|\bcaptions?\b|\bsubtitles?\b|(?:rewind|skip (?:ahead|back)|seek).{0,18}(?:video|film)|(?:video|film).{0,18}(?:rewind|skip|seek)/iu.test(k+' '+en)) return 'captions';
    if (/(?:영어|영문|한글|한국어).{0,15}(?:질문해|물어|물으|질문하면|적어|써야|답변|대답|질문할|질문해도|질문가능)|(?:질문|챗봇).{0,18}(?:영어로|영문으로|한국어로)|(?:ask|question|chat|answer|write|type).{0,27}(?:in )?(?:english|korean)\b|what language.{0,18}(?:ask|use|reply|respond|answer)/iu.test(k+' '+en)) return 'language';
    if (/질문찾기|질문(?:검색|목록|모음|리스트|예시)|추천질문|질문을(?:검색|찾|고르)|어떤질문.{0,6}(?:골라|찾아)|question (?:finder|bank|list|library)|suggested questions|search.{0,15}questions|browse.{0,15}questions/iu.test(k+' '+en)) return 'finder';
    if (/(?:챗봇|튜터|채팅창|챗창).{0,18}(?:어디|사용|쓰나|써요|쓸수|열어|이용|활용|질문|도와|무슨|뭐하는|초기화|지우)|(?:대화|채팅).{0,9}(?:초기화|지우|새로시작)|how (?:do i|can i|to) (?:use|open|access|talk to).{0,20}(?:chatbot|tutor)|what can (?:i ask|the (?:tutor|chatbot))|(?:clear|reset).{0,12}(?:chat|conversation)/iu.test(k+' '+en)) return 'chat';
    if (/(?:완료|진도|진행률|진행상황).{0,14}(?:표시|집계|기준|숫자|어디|저장|늘|왜|올|이어|확인|어떻게)|(?:완료|기록).{0,8}(?:0\/?12|0개|0\/12)|0\/?12.{0,14}(?:무슨|뭐|왜|늘|올라)|기록.{0,14}(?:동기화|다른기기|다른폰|다시접속|저장되)|(?:다른기기|다른폰|다른브라우저).{0,20}(?:기록|진도)|(?:실험|체험|진도)(?:한|완료|했던|진행)?(?:기록|이력)(?:은|이|도)?.{0,12}(?:남|보관|사라|저장|유지)|(?:my (?:lab|experiment) (?:history|progress)|completed labs?).{0,24}(?:kept|saved|remain|stay|remember)|(?:save|sync|track|check|keep).{0,18}(?:progress|completed labs?)|(?:progress|completion).{0,24}(?:counter|saved|sync|lost|work|track)|(?:0\s*\/\s*12|completed labs?).{0,12}(?:mean|change)/iu.test(k+' '+en)) return 'progress';
    if (/(?:3d|두체험|두게임|빵집과감식반|감식반과빵집|빵집이랑감식반).{0,18}(?:12개|열두개|별도|포함|집계|전체실험)|(?:12개|열두개).{0,17}(?:빵집|감식반|3d)|3d체험.{0,12}(?:몇개|어디|두가지|종류|뭐가|뭐예|무엇)|(?:3d체험|3d게임)(?:은|는)?(?:뭔|뭐|무엇)|빵집.{0,10}감식반.{0,10}(?:둘중|차이|다르|비교)|(?:3d|bakery|forensics).{0,55}(?:twelve|12 labs|included|separate)|(?:where|what|which|how many).{0,25}(?:3d (?:game|mission|activit|experience))|(?:two|both) 3d.{0,22}(?:differ|count)/iu.test(k+' '+en)) return 'missions';
    if (/(?:실제|진짜|실물)양자(?:컴퓨터|장비|하드웨어).{0,10}(?:로|사용|쓰|연결|돌리)|(?:이사이트|여기|체험실|체험은|이실험|이체험|큐플레이|qplay).{0,26}(?:시뮬레이션|모의실험|실제양자컴퓨터|진짜양자컴퓨터)|(?:this|these|here|site|lab).{0,30}(?:simulat|real quantum (?:hardware|computer)|prove a quantum advantage)|(?:simulat|real quantum computer).{0,20}(?:here|q[ -]?play)/iu.test(k+' '+en)) return 'hardware';
    if (/(?:자료|실험|결과|모형|참고문헌).{0,12}(?:출처|연구근거|논문근거)|(?:출처|근거|연구노트|연구자료).{0,14}(?:어디|확인|열어|들어|보고|보나|볼수|찾|읽|보여|뭐가|무엇|뭔가|차이)|연구(?:노트|출처)(?:란|는뭐|가뭐|는무엇)|원연구.{0,12}(?:어디|확인|읽|구별)|research notes?|(?:where|find|check).{0,28}(?:sources|references|research behind the labs|original research)/iu.test(k+' '+en)) return 'notes';
    if (/(?:입문|기초|설명|안내)영상.{0,14}(?:어디|먼저|보기|볼|보려|있나|찾|재생|열|추천)|(?:영상|동영상)으로.{0,9}(?:보고|배우|익히|먼저)|(?:영상|동영상).{0,12}(?:어디서|어디에|부터보고|부터볼)|영상부터|(?:watch|find|where|show|have|is there).{0,29}(?:explanatory |intro(?:ductory)? |introduction |first |beginner |a |the )?videos?|(?:intro|introduction|explanation) videos?/iu.test(k+' '+en)) return 'video';
    if (/(?:읽을거리|글로된자료|글로보는자료).{0,10}(?:도있|있나|어디|볼수|찾)|(?:그림|글|도식|읽기).{0,15}(?:배우고|읽고싶|공부|학습|익히고|먼저배|볼수)|(?:기초|기본|입문|심화|개념)(?:편|개념|학습|내용|원리|글)?(?:은|을|부터|로|만|먼저|을먼저|은어디|을어디|이|까지).{0,12}(?:익히|읽고|읽을|읽는|읽어|보러|볼수|보려|보고싶|배우|공부|학습)|개념(?:학습|공부).{0,12}(?:어디|어떻게|몇장|순서|관심|목차|먼저|하고싶|열)|(?:how|where|can i|want to|prefer to).{0,24}(?:learn|read|study).{0,25}(?:basics|concepts|diagrams|primer|first)|concept (?:chapters?|lessons?|catalog)|read (?:about )?(?:the )?(?:basics|intro(?:duction)?) first/iu.test(k+' '+en)) return 'learn';
    if (!/(?:칩|야간|지글|밤에찍|노이즈|센서|반도체|생활기기|집에있는물건|camera|chip|sensor|noise)/iu.test(k+' '+en) && /(?:휴대폰|핸드폰|폰으로|폰(?:으로|에)서도|스마트폰|모바일|컴퓨터에서도|태블릿)(?:으로|에서도|에서|도|로도|으로도|사용자가|환경에서)?(?:체험|이사이트|실험|바로|쉽게|양자체험실|qplay|큐플레이)?(?:할수|가능|쓰|사용|열|시작|화면|조작|되나|돼요|접속|플레이|들어)|(?:모바일|휴대폰|스마트폰).{0,12}(?:지원|이용)|(?:can i|does (?:this|it)|use|try|play|work).{0,24}(?:on (?:my|a) phone|mobile|smartphone|on (?:a|my) tablet|on (?:a|my) laptop)/iu.test(k+' '+en)) return 'mobile';
    if (/(?:홈|처음화면|메인화면|첫화면).{0,12}(?:돌아|가려|가나|이동|가는법)|(?:돌아가|돌아올).{0,8}(?:홈|메인)|(?:back to|return to|open).{0,14}(?:the )?(?:home\s?page|main (?:page|screen)|home screen)/iu.test(k+' '+en)) return 'home';

    const action = /추천|고르|고를|골라|해보|시작|없나|없어|있나|있어|있을|있죠|보여|찾|먼저|보고싶|해보고싶|어디서|어디에|하고싶|무슨실험|분야|골라볼|recommend|suggest|try\b|pick\b|start\b|choose\b|where\b|which\b|show\b|are there|do you have|i'd like|i want|is there/u.test(k+' '+en);
    const daily = /생활속|일상|생활기기|익숙한(?:예|사례|기기)|everyday|daily life|familiar device/iu.test(k+' '+en);
    if (daily && ((action && /체험|실험|시작|해보|보고싶|lab|activit|experiment|want|like|try/iu.test(k+' '+en)) || prior && /^(?:생활속|일상|일상적인거|생활쪽|익숙한걸로)(?:은|이요|요|은요)?$/u.test(k))) return 'daily';
    const research = /연구와관련|연구관련|연구쪽|연구에가까|농업|작물|육종|유전체|(?:dna|유전).{0,10}날씨|research[- ](?:based|related)|agricultur|crop|genetic|genomics/iu.test(k+' '+en);
    if (research && ((action && /(실험|체험|주제|게임|lab|activity|activities|experiment)/iu.test(k+' '+en)) || prior && /(?:연구|농업)쪽(?:은요|요)?$/u.test(k))) return 'research';
    if (!namedContent.test(en) && !/(?:분의(?:일|이|삼|[0-9])|반감기|전자|붕괴|감쇠|상태벡터|분류기|검증|성공확률)/u.test(k) && /(?:\d+|오|사|삼|몇|five|four|a few)\s*(?:분|minutes?).{0,24}(?:만|정도|안에|가능|짧|해볼|추천|걸|spare|free)|(?:시간이?(?:별로|많이|얼마|조금밖에|좀|너무|거의)?(?:없|부족|별로|짧)|(?:i have |my )?(?:time is |time's )(?:short|limited))|(?:짧|간단|빠르|빨리).{0,10}(?:실험|체험)|(?:short|quick|brief).{0,15}(?:lab|activit|experiment)/iu.test(k+' '+en) && (homeish || action || explicitSite.test(en))) return 'quick';
    if (/(?:체험|실험)(?:목록|메뉴|리스트|모음).{0,10}(?:어디|볼수|보나|찾|보여|열|눌러|있나)|(?:전체|모든|일반).{0,9}(?:체험|실험).{0,10}(?:보기|보여|목록|어디|몇개|고르)|(?:실험|체험)(?:은|이|을|들이|종류|갯수|개수|목록|종류가|종류는|이총|은총|은모두|은전부|할수있는건|할수있는게){0,3}(?:몇개|몇가지|총몇개|얼마나많|어디서고르|어디에있|고르는법|뭐가있|어떤게있)|(?:12개|열두개).{0,8}(?:실험|체험).{0,12}(?:목록|보여|어디|열어|고르|뭐|무엇)|(?:다른|전체)실험(?:을)?(?:고르|선택|어디|찾)|주제별로(?:실험|체험)|how many (?:different |quantum )?(?:labs|experiments|activities)|(?:where|see|browse|explore|find|show|list|select|choose|filter).{0,24}(?:(?:all|available|twelve|12|other) (?:activities|experiments|labs)|(?:experiments?|labs?) (?:list|catalog(?:ue)?|menu)|(?:list|catalog(?:ue)?) of (?:experiments|labs)|the (?:experiments|lab catalog))/iu.test(k+' '+en)) return 'labs';
    if (/(?:실험|체험)(?:의|을|은|는|이|을하는)?(?:진행순서|세단계|3단계|하는순서|어떤순서|진행방식)|(?:1단계|질문보기).{0,16}(?:2단계|직접실험)|(?:three|3) steps|(?:stages?|sequence|flow) of (?:a |the )?(?:lab|experiment)/iu.test(k+' '+en)) return 'steps';
    if (/^(?:이거|이사이트|이웹페이지|여기)(?:는|를|서)?(?:어케|어떻게)(?:써|쓰|사용해|이용해)/u.test(k) || /^(?:can|could|will|would) you (?:please )?(?:show me around|give me (?:a |the )?(?:tour|overview of (?:this|the) site))/iu.test(en)) return 'guide';
    if (/(?:이용안내|사용안내|시작안내|메뉴구성|이용방법|사용방법)(?:는|를|은|알|메뉴|어|설명|가|좀|보기|찾|좀알|이|볼)|사이트.{0,12}(?:어떻게쓰|어떻게이용|어떻게사용|사용법|사용하는법)|(?:visitor|user|site) guide|how (?:can|do) i use (?:this |the )?(?:site|website|app)|how does (?:this|the) (?:site|website|app) work|(?:explain|use).{0,12}(?:the )?menu/iu.test(k+' '+en)) return 'guide';
    return null;
  }

  function orientation(k,en) {
    // An arrival or salutation often precedes the actionable question.
    en=en.replace(/^(?:i (?:just )?(?:landed|arrived|got) (?:on this (?:page|web ?page|site|website)|at this site|here)|hello|hi there|hi)[ ,.!]+/iu,'')
      .replace(/\bwhat (?:exactly|actually) (?:is|does)\b/iu, match => match.endsWith('is')?'what is':'what does')
      .replace(/\bi('m| am) (?:completely|totally|brand) new\b/iu,(_m,verb)=>'i'+verb+' new');
    const withoutGreetings = k.replace(/^(?:(?:안녕하세(?:요|용)|안녕|반가워요|저기요|궁금한데요|실례지만|그런데|그러면|그럼|혹시|저는|제가|나는|난|저도|저기|전|저|나|아|음|일단))+/u,'');
    const bare=withoutGreetings.replace(/^(?:(?:이|요|그)?(?:웹페이지|홈페이지|웹사이트|웹앱|싸이트|사이트|페이지|프로그램|플랫폼|체험실|실험실|앱)|qplay|큐플레이|여기서|여기선|여긴|여기|이곳|이건|이거)(?:(?:에선|에서는|에서|에는|에|는|은|로|가|이|란|란말이|가대체))?/u,'').replace(/^(?:대체|도대체|도|직접|주로|저는|제가|내가|난|나도|내|좀|할만한거)/u,'');
    if (/^(?:들어왔는데|접속했는데|방문했는데|들어와봤는데)?(?:뭘|뭐|무얼|무엇을)(?:해보라|할수|해볼수|할만한)|^(?:이제|직접)?해볼만한건(?:뭐|무엇)/u.test(bare)) return 'activities';
    if (/^(?:와서|왔는데|들어왔는데|접속했는데|구경왔는데)?(?:뭘|뭐|무엇을)(?:하면돼|할(?:건지|지)모르|해야하|해야할지)|^(?:양자(?:에대해|를|가|는|는완전)?)(?:전혀|완전|아예|하나도)?(?:몰라|몰라도|모르는데|처음|초보).{0,24}(?:써|해볼|따라|재미|재밌|해도|할수|어디)/u.test(bare)) return 'beginner';
    if (/^(?:먼저|우선)(?:뭘|뭐|무엇을)(?:하|해|보|누르)|^(?:쉽고재밌|쉽고재미있|가볍게해볼).{0,10}(?:추천|체험|실험)/u.test(bare) ||
        /^(?:can i (?:just )?play a game|how do you get started|i (?:want|would like) to try something hands[ -]on)\b/iu.test(en)) return 'beginner';
    // “What can I do with an electron?” is a science query. Leave object-
    // specific questions to the existing tutor even on the landing page.
    if (/\bwhat (?:can|could) (?:we|i|you) (?:do|learn|try|make|play|see|explore|experience).+?\b(?:with|using|about|for|of|from|in|on)\b/iu.test(en) &&
        !/\b(?:q[ -]?play|this (?:site|website|app|place)|your (?:site|website)|the (?:app|site|website)|here)\b/iu.test(en)) return null;
    if (/^(?:(?:완전|처음온|양자|양자를|양자가|아무것도|이런걸|사이트에|여기는|여기에는|여긴|완전처음|차근차근))*?(?:몰라|모르는|모르는데|처음|초보|입문|초심자|새로|첫방문|첫체험|방금들어|익숙하지).{0,26}(?:뭘|무엇|뭐|어디|어떤|어떻게|추천|시작|먼저|따라|가능|해도|눌러|누르면|보면|할수|방문했|왔어|왔는데|들어왔|초보예|처음이에|처음이야)|^(?:양자를?잘?몰라도|수학을?몰라도|배경지식없이|사전지식없이|처음접해도|아무나).{0,16}(?:가능|할수|해도|따라|시작)|^(?:어디서부터|어디부터|뭐부터|무엇부터|뭘첫|무얼먼저|뭘먼저|처음엔어디|젤먼저|제일먼저|첫번째로|제일쉬운|가장쉬운)/u.test(bare) ||
        /^(?:(?:hello|hi|hey|well|so|okay)[ ,.!]*)?(?:(?:i(?:'m| am) (?:new(?: here)?|a (?:complete )?beginner|new to quantum)|i(?:'ve| have) (?:never|just) (?:visited|arrived|come)|it(?:'s| is) my first time|where (?:do|should|can) i (?:begin|start)|how (?:do|can|should) i (?:get started|start)|what (?:do|should|can) i try first|which (?:one|activity|experiment|lab|game) (?:should|can) i try first|do i need (?:to know )?(?:math|prior knowledge)|is (?:this|it) (?:good|okay|suitable) for beginners))/iu.test(en)) return 'beginner';
    if (/^(?:what (?:can|could|will) (?:this|the) (?:site|website|web ?page|app) (?:help|teach|show) (?:me|us)|what (?:can|could) (?:you|it) (?:help|teach|show) (?:me|us) (?:learn|do|try) here)/iu.test(en)) return 'activities';
    if (/^(?:(?:내가|제가|나는|난|저는|여기서|여기서는|이중에|직접|그럼|오늘)?(?:할수있는|해볼수있는|볼수있는|배울수있는|할만한|할게|할것|즐길수있는|해볼만한)(?:게|걸|거|건|걸로|건어떤|거어떤|것|것들|내용|활동|체험)?|(?:뭘|뭐|무얼|무엇을|어떤걸|어떤거|어떤것|어떤활동|어떤체험|무슨활동|뭐를)(?:할수|해볼수|체험할수|체험해볼|체험해보|해볼수|배울수|볼수|해볼|할만|해요|있|가있|있나)|(?:어떤|무슨)(?:활동|기능|체험|콘텐츠|내용|실험)(?:이|가|들이|들을|부터|을|은|는)?(?:있|할수|해볼|보|고를)|뭐가있|뭐있|무엇이있|뭐가가능|뭘배우|무엇을배우|할거리|즐길거리)/u.test(bare) ||
        /^(?:(?:hello|hi|hey|so)[ ,.!]*)?(?:(?:what|which) (?:all )?(?:can (?:i|we|you) (?:try|do|learn|explore|play|see|experience)|(?:else )?is there to do|(?:activities|things|features|options|experiences) (?:are|can|do)|are (?:my|our|the|some) options)|what(?:'s| is) (?:there|available) (?:to (?:do|try|learn)|here)|what does (?:this|the) (?:site|website|app) offer|what does q[ -]?play offer|what (?:can|do) (?:this|the) (?:site|website) (?:do|offer))/iu.test(en)) return 'activities';
    if (/^(?:(?:뭘|뭐|무얼|무엇을|어떤걸|무슨일을)(?:하는|하나|해주|보여주|다루|하죠|해요|하는데)|(?:어떤|무슨|뭔)(?:곳|페이지|웹페이지|사이트|공간|체험실|서비스|프로그램|게임|용도)|(?:양자)?게임(?:같은건|같은거|인가|이야|이냐|이에|이예|예요|입니)|뭔가요|뭔데|뭔지|뭐야|뭐예|뭐에|무엇인|취지|용도|소개|목적|정체)/u.test(bare) ||
        /^(?:(?:hello|hi|hey|so)[ ,.!]*)?(?:what(?:'s| is) (?:(?:the (?:website|web ?page|site|app|page) (?:for|about))|this (?:website|web page|site|app|page|place|game)|q[ -]?play|the (?:purpose|point) of (?:this|the) (?:page|site|web ?page|website))|(?:what kind of|what sort of) (?:site|website|page|game) is this|what (?:do|does) (?:you do here|this (?:site|website|page) do)|(?:introduce|explain|tell me about) (?:this (?:site|website)|q[ -]?play)|is this a game)/iu.test(en)) return 'overview';
    if (siteTerms.test(k) && /(?:사이트|웹페이지|홈페이지|큐플레이|qplay)(?:란|라고하는건)(?:무슨뜻|무엇|뭐|뭔|어떤)|(?:사이트|웹페이지|큐플레이|qplay)(?:에대해|를|좀)?소개|(?:여긴|여기는|여기)(?:뭐|무엇|무슨).{0,6}(?:하는데|하는곳|하는거)/u.test(k))return 'overview';
    return null;
  }

  const topicPrefix = /^(?:q[ -]?play\s*(?:이용\s*안내|visitor guide))\s*[·—:]\s*/iu;
  const ambiguous = new Set(['overview','activities','beginner','quick','hardware','missions']);
  const prompts = ['이 사이트에서는 뭘 할 수 있나요?', '처음이라면 뭐부터 해볼까요?'];
  function answer(input, {context={},previous=null}={}) {
    const raw=plain(input), finder=topicPrefix.test(raw);
    const en=raw.replace(topicPrefix,'');
    const k=key(en);
    const route=homeRoute(context);
    const prior=topics.get(previous?.siteIntent);
    const scienceContext= Boolean(previous && !prior && (previous.topic || previous.missionArea || previous.labScope || previous.comparison));
    const homeish = (!route || generalRoutes.has(route)) && !scienceContext || Boolean(prior);
    const vagueHome = homeish && (!route || route==='home' || route==='experiments');
    const site = explicitSite.test(en);
    const knownId = questions.get(k);
    let id=knownId;
    // Canonical questions such as “Where do I start?” also occur naturally
    // inside a mission. A home-only shortcut must not take the mission's place.
    if (id && ambiguous.has(id) && !finder && !site && !vagueHome && !prior &&
        !/3d|12개|열두|twelve labs|experiment catalog|홈페이지/u.test(en)) return null;
    if (!id) id=specific(k,en,prior,vagueHome);
    if (!id && (site || vagueHome || prior) && !/입문자가먼저알아둘뜻|초보자가먼저알아둘뜻|두개념을구별|개념이필요한이유/u.test(k)) {
      const titleOnlySite=/^(?:qplay|큐플레이|이(?:웹)?(?:페이지|사이트)|홈페이지)(?:(?:가|는|은|란|이란)?(?:뭐야|뭐예요|뭐에요|란|뭐지|무엇인가요))?$/u.test(k);
      if (titleOnlySite) id='overview';
      else if (!namedContent.test(en)) id=orientation(k,en);
    }
    if (!id && prior) {
      const go=/^(?:그럼|그러면|좋아|네|그래서|오케이|그건|그거)?(?:거기(?:로|에)?|그걸|그거|그곳(?:으로|에)?|그화면(?:에|으로)?|그페이지(?:로|에)?|그메뉴(?:로|에)?|그링크(?:로)?|그체험(?:에|으로)?|링크|어디서|어디로|어디|어떻게)(?:어떻게|어디(?:서|로)?|가려면|가면|가야|가나요|가죠|가요|가|눌러|누르|누르면|들어가|시작|봐요|찾아|열|열어|보여|보나|줘|알려|좀).{0,10}$|^(?:열어줘|가볼래요|바로가기|링크주세요|어디있어요|어디에있어요|어디에요|어디예요|어디서요)$/u.test(k) || /^(?:(?:yes|okay|so|then|please)[\s,.]+)?(?:where is (?:that|it)|how (?:do|can) i (?:get there|find it|open it|open that)|where do i click|take me there|open (?:it|that)|show me (?:the link|where))[\s.?!]*$/iu.test(en);
      if (go) return {text:'아래 ‘'+prior.link.label+'’를 누르면 바로 이동해요.',link:prior.link,
        followups:prior.next.map(n=>topics.get(n).questions[0]),memory:{siteIntent:prior.id}};
      if (/^(?:(?:그럼|그러면|그|그건|그리고|그후|그뒤|이젠|이제)?(?:다음|다음엔|다음단계|다음으로)(?:은요|엔요|에요|이요|요|은|은뭐죠|엔뭐해요|은뭔가요|뭘하죠|뭐할까요)?|그다음에뭐해요|그리고나서는요)$/u.test(k) ||
          /^(?:(?:so|then|and)[\s,]+)?(?:what(?:'s| is) next|what (?:do|should) i (?:do|try) next|where do i go next|next|and then)[\s?.!]*$/iu.test(en)) id=prior.next[0];
    }
    if (!id) return null;
    const row=topics.get(id);
    return {text:typeof row.text==='function'?row.text():row.text,link:row.link,
      followups:row.next.map(n=>topics.get(n).questions[0]),memory:{siteIntent:row.id}};
  }

  function finderTopics() {
    const name='Q-play 이용 안내', english='Q-play visitor guide';
    return [{id:'site-guide',name,aliases:['사이트 소개','체험 안내','이용 방법','초보자 안내','홈 안내','site guide','onboarding','visitor guide'],
      rows:[...topics.values()].map(row=>({id:'site-guide-'+row.id,kind:'site-guide',topic:'site-guide',
        q:name+' · '+row.questions[0],en:[english+' — '+row.questions.find(q=>!/[가-힣]/u.test(q))],variants:row.questions}))}];
  }
  window.QPlaySiteGuide=Object.freeze({answer,prompts,finderTopics});
})();
