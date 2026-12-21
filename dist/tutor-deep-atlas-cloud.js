(() => {
  'use strict';
  const source={label:'IBM Quantum · 실제 장치에서 첫 회로 실행하기',href:'https://quantum.cloud.ibm.com/docs/en/ibm-quantum-compute/hello-world'};
  const questions=[
    ['use','computer','집에 양자컴퓨터가 없어도 실제 큐비트로 실험할 수 있나요?','가능해요. 원격 실행을 제공하는 서비스에서 계정과 장치 접근 권한을 갖추고, 사용할 양자 프로세서를 고른 뒤 회로를 보냅니다. 내 컴퓨터는 요청을 보내고 결과를 받아요. 게이트와 측정은 선택한 장치의 큐비트에서 이루어집니다.',['양자컴퓨터를 인터넷으로 빌려서 쓸 수 있어요?','실제 양자 하드웨어를 어디서 실행해요?','클라우드 양자컴퓨터가 뭐야?'],{detail:'ac-cloud-submit',compare:'ac-cloud-simulator'}],
    ['submit','computer','양자 클라우드에 회로를 제출하면 어떤 순서로 결과를 받나요?','실행할 프로세서를 선택하고 회로를 그 장치에 맞게 바꾼 뒤 작업을 제출합니다. 받은 작업 ID로 진행 상황을 확인해요. 실행이 끝나면 요청 방식에 따라 비트열 표본이나 관측량의 추정값 같은 결과를 받습니다.',['큐비트에 명령을 보내면 결과가 어떻게 돌아와요?','원격 양자 계산 작업이란 뭔가요?'],{why:'ac-cloud-compile',detail:'ac-cloud-queue'}],
    ['queue','benchmark','클라우드에서 답이 늦게 오면 양자 회로 자체가 오래 걸렸다는 뜻인가요?','여러 사용자가 장치를 공유해 작업이 대기열에서 순서를 기다릴 수 있어요. 제출부터 결과 수신까지 잰 시간에는 대기와 처리 시간이 함께 들어갑니다. 계산 성능을 비교할 때는 어느 시간을 쟀는지 밝혀야 해요.',['양자컴퓨터 작업은 왜 대기열에서 기다려요?','클라우드 큐에서 기다린 시간도 게이트 실행 시간인가요?'],{apply:'ac-cloud-submit',compare:'ac-cloud-simulator'}],
    ['simulator','simulator','같은 노트북에서 원격 양자 장치와 시뮬레이터를 실행하면 어떻게 구별하나요?','실행 대상으로 고른 백엔드를 확인하세요. 시뮬레이터는 일반 컴퓨터가 정한 모형을 계산하고, 실제 양자 프로세서는 물리적 큐비트를 준비하고 측정합니다. 두 쪽 모두 표본을 돌려줄 수 있어서 결과 화면에 0과 1이 보인다는 사실만으로는 구별하기 어려워요.',['클라우드에 있으면 무조건 실물 양자칩인가요?','웹에서 나온 숫자는 진짜 양자 장치가 잰 건가요?'],{detail:'ac-cloud-use',check:'ac-cloud-submit'}],
    ['compile','transpilation','양자 클라우드에서 장치를 바꾸면 같은 회로를 왜 다시 변환하나요?','장치마다 직접 지원하는 게이트와 두 큐비트 사이의 연결이 다를 수 있어요. 회로 변환기는 원래 연산을 선택한 장치가 실행할 수 있는 게이트와 배치로 옮깁니다. 그래서 같은 논리 회로도 장치에 따라 실제 게이트 수나 깊이가 달라질 수 있습니다.',['양자 하드웨어를 선택한 뒤에 회로를 컴파일하는 이유는요?','클라우드 백엔드가 달라지면 게이트 목록도 달라져요?'],{apply:'ac-cloud-submit',check:'ac-cloud-queue'}]
  ];
  (window.QPlayDeepPacks ||= []).push(questions.map(([key,topic,q,a,variants,next])=>({id:'ac-cloud-'+key,topic,kind:'concept',q,a,variants,next,sources:[source]})));
})();
