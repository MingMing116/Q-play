(() => {
  'use strict';

  // A family is one meaning. A lesson can have several families so that replacing
  // a user's wording keeps distinctions used by its more specific question cards.
  const records = [];
  function term(id, canonical, ...alternatives) {
    records.push({id, canonical, aliases: [canonical, ...alternatives]});
  }

  // The activity, the whole machine, and its processor are different questions.
  term('computing', '양자 컴퓨팅', '양자 계산', '양자식 계산', '양자식 계산법', '퀀텀 컴퓨팅', '퀀텀 계산', '양자 컴퓨테이션', '퀀텀 컴퓨테이션', '양자 계산법', '양자 계산 방식', '양자 컴퓨팅 기술', '양자 계산 기술', '양자 computing', '양자 computation', '퀀텀 computing', 'quantum 컴퓨팅', 'quantum 계산', 'quantum computing', 'quantum computation', 'quantum computations');
  term('computing', '양자 연산', '퀀텀 연산', '양자 상태 연산', '양자 연산 조작', 'quantum operation', 'quantum operations');
  term('computing', '양자 알고리즘', '양자 계산 알고리즘', '양자 컴퓨팅 알고리즘', '퀀텀 알고리즘', 'quantum algorithm', 'quantum algorithms');
  term('computing', '양자 정보 처리', '양자 정보처리 기술', '양자 정보 처리 방식', '퀀텀 정보 처리', 'quantum information processing');
  term('computer', '양자 컴퓨터', '양자 계산기', '양자 전산기', '퀀텀 컴퓨터', '퀀텀 컴퓨타', '양자 컴퓨타', '양자 computer', '퀀텀 computer', 'quantum 컴퓨터', 'quantum computer', 'quantum computers');
  term('qpu', '양자 프로세서', '양자 처리 장치', '양자 처리 유닛', '양자 연산 장치', '양자 프로세싱 유닛', '퀀텀 프로세서', '큐피유', '양자 processor', 'quantum 프로세서', 'QPU', 'QPUs', 'quantum processor', 'quantum processors', 'quantum processing unit', 'quantum processing units');
  term('computer', '클라우드 양자컴퓨터', '클라우드 기반 양자 컴퓨터', '클라우드 QPU', '원격 양자 컴퓨터', '원격 QPU', 'cloud quantum computer');
  term('classicalcomputer', '고전 컴퓨터', '고전식 컴퓨터', '클래시컬 컴퓨터', '비양자 컴퓨터', 'classical computer', 'classical computers');
  term('classicalcomputer', '고전 계산', '고전 컴퓨팅', '고전식 계산', '고전적 계산', '클래시컬 컴퓨팅', 'classical computation', 'classical computing');
  term('advantage', '양자 계산의 이점', '양자 이점', '양자적 이점', '양자 우위', '양자 계산 우위', '양자 컴퓨팅 우위', '양자 컴퓨팅의 이점', '양자 컴퓨팅의 장점', '양자 계산의 장점', '퀀텀 어드밴티지', 'quantum advantage', 'quantum computational advantage');
  term('advantage', '양자 가속', '양자 계산 가속', '양자 알고리즘의 가속', '퀀텀 스피드업', 'quantum speedup');
  term('hybrid', '양자 고전 혼합 계산', '고전 양자 혼합 계산', '양자 고전 혼성 계산', '양자 고전 혼합 컴퓨팅', '양자 고전 하이브리드 컴퓨팅', '하이브리드 양자 컴퓨팅', '고전 양자 하이브리드 계산', 'hybrid quantum classical computing', 'hybrid classical quantum computing');
  term('fault_tolerance', '결함 허용 양자 계산', '내결함 양자 계산', '오류 내성 양자 컴퓨팅', '내결함성 양자 컴퓨팅', '결함 감내 양자 컴퓨터', '결함 허용 양자 컴퓨터', '장애 허용 양자 컴퓨팅', 'fault tolerant quantum computing', 'FTQC');
  term('simulator', '양자 회로 시뮬레이터', '양자 회로 모의실험기', '양자 회로 시뮬레이션', '양자 컴퓨터 시뮬레이터', '양자 컴퓨팅 시뮬레이터', '양자 계산 시뮬레이터', '퀀텀 서킷 시뮬레이터', '양자 컴퓨터 에뮬레이터', 'quantum circuit simulator', 'quantum circuit simulation', 'quantum computer simulator');
  term('quantum_modeling', '양자계 모사', '양자 물리계 모의실험', '양자 물질 시뮬레이션', '양자계 시뮬레이션', '양자계 시뮬레이팅', 'simulation of quantum systems');
  term('quantum_ml', '양자 머신러닝', '양자 기계학습', '퀀텀 머신 러닝', '퀀텀 기계학습', '양자 ML', 'QML', 'quantum machine learning');
  term('quantum_ml', '양자 신경망', '퀀텀 신경망', '양자 뉴럴 네트워크', 'QNN', 'quantum neural network', 'quantum neural networks');
  term('transpilation', '양자 회로 컴파일', '양자 회로 컴파일링', '양자 회로 컴파일러', '양자 회로 번역', '회로 트랜스파일', '회로 트랜스파일링', 'quantum circuit compilation', 'quantum circuit compiler', 'quantum circuit transpilation');
  term('benchmark', '양자 벤치마크', '양자 벤치마킹', '양자 컴퓨터 성능 평가', '양자 프로세서 성능 평가', 'quantum benchmark', 'quantum benchmarking');

  // States, elementary operations and measurements.
  term('quantum_mechanics', '양자역학', '양자 물리학', '양자 물리', '퀀텀 피직스', '퀀텀 메커닉스', 'quantum mechanics', 'quantum physics');
  term('qubit', '큐비트', '큐빗', '큐빝', '큐빗트', '양자 비트', '양자 정보 비트', '퀀텀 비트', 'qubit', 'qubits', 'qbit', 'qbits', 'quantum bit', 'quantum bits');
  term('bit', '고전 비트', '고전적 비트', '전통적 비트', '클래시컬 비트', 'classical bit', 'classical bits');
  term('circuit', '양자 회로', '퀀텀 서킷', '퀀텀 회로', '양자 게이트 회로', '양자 연산 회로', '양자 논리 회로', 'quantum circuit', 'quantum circuits');
  term('gate', '양자 게이트', '양자 논리 게이트', '큐비트 게이트', '양자 연산 게이트', '양자 논리 연산 게이트', '양자 논리문', '퀀텀 로직 게이트', '퀀텀 게이트', 'quantum gate', 'quantum gates', 'quantum logic gate', 'quantum logic gates');
  term('hadamard', '하다마드 게이트', '하다마르 게이트', '아다마르 게이트', '아다마드 게이트', '하다마드 연산', '하다마드 변환', '하다마르 변환', 'H 게이트', 'Hadamard gate', 'Hadamard transform');
  term('xgate', 'X 게이트', '파울리 엑스', '엑스 게이트', '양자 NOT 게이트', '비트 반전 게이트', 'Pauli X gate', 'X gate', 'bit flip gate');
  term('zgate', 'Z 게이트', '파울리 제트', '파울리 제드', '제트 게이트', '제드 게이트', '위상 반전 게이트', 'Pauli Z gate', 'Z gate', 'phase flip gate');
  term('cnot', 'CNOT 게이트', '제어 NOT 게이트', '제어 낫 게이트', '제어 비트 반전 게이트', '제어 X 게이트', '컨트롤드 낫', '씨낫 게이트', 'CX gate', 'controlled NOT gate', 'controlled X gate');
  term('ac_swap', '스왑 게이트', '스와프 게이트', '스와프 연산', '큐비트 교환 게이트', '교환 게이트', 'SWAP gate');
  term('ac_cphase', '제어 위상 게이트', '조건부 위상 게이트', '제어 위상 연산', '컨트롤드 페이즈 게이트', 'controlled phase gate', 'controlled phase rotation');
  term('ac_cphase', 'CZ 게이트', '제어 Z 게이트', '씨제트 게이트', '씨지 게이트', 'controlled Z gate', 'CZ gate');
  term('measurement', '양자 측정', '큐비트 측정', '양자 상태 측정', '양자 관측', '퀀텀 측정', 'quantum measurement', 'qubit measurement');
  term('basis', '측정 기저', '측정 베이시스', '측정용 기저', '측정 기준축', '판독 기저', 'measurement basis', 'measurement bases');
  term('rewind', '회로 되감기', '양자 회로 역실행', '양자 회로 되돌리기', '회로 역연산', '양자 역회로', 'inverse quantum circuit');
  term('superposition', '양자 중첩', '양자적 중첩', '큐비트 중첩', '중첩 상태', '상태 중첩', '퀀텀 슈퍼포지션', '슈퍼포지션', 'quantum superposition', 'superposition', 'superposed state');
  term('mixture', '혼합 상태', '통계적 혼합 상태', '양자 혼합 상태', 'mixed state', 'mixed states', 'statistical mixture');
  term('amplitude', '확률 진폭', '양자 확률 진폭', '확률 진폭값', '복소 확률 진폭', 'probability amplitude', 'probability amplitudes');
  term('phase', '상대 위상', '상대적 위상', '상대 위상각', '상대 페이즈', '릴레이티브 페이즈', 'relative phase');
  term('phase', '전체 위상', '전역 위상', '글로벌 위상', '공통 위상', '글로벌 페이즈', 'global phase');
  term('interference', '양자 간섭', '양자적 간섭', '양자 상태의 간섭', '퀀텀 인터피어런스', 'quantum interference');
  term('interference', '보강 간섭', '건설적 간섭', '강화 간섭', 'constructive interference');
  term('interference', '상쇄 간섭', '소멸 간섭', '파괴적 간섭', 'destructive interference');
  term('entanglement', '양자 얽힘', '양자적 얽힘', '양자 얽힘 현상', '양자 엉킴', '양자 뒤얽힘', '양자 얽힘 상태', '퀀텀 엔탱글먼트', '엔탱글먼트', '엔탱글드 상태', 'quantum entanglement', 'entanglement', 'entangled state', 'entangled states');
  term('shots', '반복 측정 횟수', '측정 샷 수', '회로 실행 샷 수', '측정 숏 수', '샷 카운트', 'number of shots', 'measurement shots');
  term('noise', '판독 오류', '판독 에러', '판독 오차', '큐비트 판독 오류', '읽기 오류', 'readout error', 'readout errors');
  term('ac_born', '보른 규칙', '보른의 확률 규칙', '보른의 법칙', '본 규칙', '보른 확률 해석', 'Born rule');
  term('ac_ancilla', '보조 큐비트', '작업용 큐비트', '보조 양자 비트', '앤실라 큐비트', '안실라 큐비트', 'ancilla qubit', 'ancillary qubit', 'ancilla');
  term('ac_purity', '상태의 순도', '양자 상태 순도', '상태 순수도', '양자 상태의 순수도', 'state purity', 'quantum state purity');
  term('ac_tensor', '텐서곱', '텐서 프로덕트', '크로네커 곱', 'tensor product', 'Kronecker product');
  term('ac_post', '사후 선택', '사후 선별', '측정 후 선택', '포스트 셀렉션', 'postselection');
  term('ac_ghz', 'GHZ 상태', '지에이치지 상태', '세 큐비트 GHZ 얽힘', 'GHZ state', 'Greenberger Horne Zeilinger state');

  // Devices, protection of information and communication.
  term('physical_qubit', '물리 큐비트', '물리적 큐비트', '물리 양자 비트', '물리적 양자 비트', '피지컬 큐비트', 'physical qubit', 'physical qubits');
  term('logical_qubit', '논리 큐비트', '논리적 큐비트', '논리 양자 비트', '논리적 양자 비트', '로지컬 큐비트', 'logical qubit', 'logical qubits');
  term('superconducting', '초전도 큐비트', '초전도형 큐비트', '초전도체 큐비트', '초전도 양자 비트', '초전도 양자 컴퓨팅', '초전도 양자 컴퓨터', '초전도체 양자 컴퓨터', '초전도 기반 양자 컴퓨터', 'superconducting qubit', 'superconducting qubits', 'superconducting quantum computing');
  term('superconducting', '트랜스몬', '트랜즈몬', '트랜스몬 큐비트', '트랜스몬 양자 비트', 'transmon', 'transmon qubit');
  term('trapped_ion', '포획 이온 큐비트', '이온 트랩 큐비트', '이온 포획형 양자 컴퓨터', '이온트랩 양자컴퓨팅', '이온 포획 양자 계산', 'trapped ion qubit', 'trapped ion qubits', 'trapped ion quantum computing');
  term('photonic_qubit', '광자 큐비트', '광자형 큐비트', '광자 양자 비트', '광자 기반 양자 컴퓨팅', '광 양자 컴퓨터', '포토닉 큐비트', 'photonic qubit', 'photonic qubits', 'photonic quantum computing');
  term('cryogenics', '희석 냉동기', '희석식 냉동기', '희석 냉각기', '희석식 냉각기', '딜루션 냉동기', 'dilution refrigerator', 'dilution fridge');
  term('error_correction', '양자 오류 정정', '양자 오류 수정', '양자 에러 정정', '양자 에러 수정', '양자 오류 교정', '양자오류정정법', '큐이씨', 'QEC', 'quantum error correction', 'quantum error correcting code', 'quantum error correction code');
  term('error_correction', '오류 신드롬', '오류 정정 신드롬', '에러 신드롬', '오류 증후군', '양자 오류 증후군', 'error syndrome', 'error syndromes');
  term('error_correction', '오류 정정 디코더', '양자 오류 복호기', '양자 오류 디코더', '오류 정정 복호기', '양자 오류 정정 디코더', 'QEC 디코더', 'QEC용 디코더', 'quantum error decoder', 'quantum error correction decoder');
  term('error_mitigation', '양자 오류 완화', '양자 오차 완화', '양자 에러 완화', '양자 오류 경감', '양자 오류 저감', '오류 경감', '큐이엠', 'QEM', 'quantum error mitigation', 'error mitigation');
  term('error_mitigation', '영잡음 외삽', '제로 노이즈 외삽', '제로 노이즈 외삽법', '무잡음 외삽법', 'ZNE', 'zero noise extrapolation');
  term('at_surface', '표면 부호', '표면 오류 정정 부호', '표면 코드', '서페이스 코드', '서피스 코드', 'surface code', 'surface codes');
  term('at_relax', '결맞음 시간', '코히런스 시간', '코헤런스 시간', '큐비트 결맞음 시간', 'coherence time');
  term('decoherence', '결어긋남', '양자 결맞음 상실', '양자 결잃음', '탈결맞음', '데코히런스', '디코히런스', '디코히어런스', '데코히어런스', '양자 디코히런스', 'quantum decoherence', 'decoherence');
  term('qkd', '양자 키 분배', '양자 열쇠 분배', '양자 암호 키 분배', '양자 암호키 배분', '퀀텀 키 디스트리뷰션', '큐케이디', 'QKD', 'quantum key distribution');
  term('pqc', '양자 내성 암호', '양자 저항성 암호', '양자 내성 암호화', '양자 안전 암호', '포스트 퀀텀 암호', '포스트 양자 암호학', '피큐씨', 'PQC', 'post quantum cryptography', 'quantum resistant cryptography');
  term('quantum_network', '양자 네트워크', '양자 통신망', '양자 네트워킹', '퀀텀 네트워크', 'quantum network', 'quantum networks', 'quantum networking');
  term('quantum_network', '양자 중계기', '양자 리피터', '퀀텀 리피터', 'quantum repeater', 'quantum repeaters');
  term('teleport', '양자 순간이동', '양자 원격 전송', '양자 상태 순간 전송', '양자 텔레포테이션', '퀀텀 텔레포테이션', '양자 텔레포팅', 'quantum teleportation', 'teleportation of a qubit');
  term('cloning', '양자 복제 불가 원리', '복제 불가 정리', '양자 복제 금지 정리', '양자 복제 불능 정리', '양자 복사 불가능 원리', '노 클로닝 정리', 'no cloning theorem');
  term('quantum_sensing', '양자 센싱', '양자 감지', '양자 센서 기술', '양자 센서', '양자 센서 계측', '퀀텀 센서', '퀀텀 센싱', 'quantum sensing', 'quantum sensor', 'quantum sensors');
  term('atomic_clock', '원자시계', '원자 기준 시계', '원자 주파수 시계', '아토믹 클록', 'atomic clock', 'atomic clocks');
  term('quantum_random', '양자 난수 생성기', '양자 난수 발생 장치', '양자 랜덤 넘버 생성기', '큐알엔지', 'QRNG', 'quantum random number generator', 'quantum random number generation');

  // Algorithm families and circuit primitives.
  term('grover', '그로버 탐색', '그로버 알고리즘', '그로버 검색', '그로버 서치', '그로버의 탐색법', '그로버스 알고리즘', 'Grover search', 'Grover algorithm', "Grover's algorithm");
  term('shor', '쇼어 알고리즘', '쇼어의 알고리즘', '쇼르 알고리즘', '쇼어 인수분해 알고리즘', 'Shor algorithm', "Shor's algorithm");
  term('vqe', '변분 양자 고윳값 풀이', '변분 양자 고유치 해법', '변분 양자 고유값 해법', '변분 양자 고유값 솔버', '변분 양자 고유치 솔버', '브이큐이', 'VQE', 'variational quantum eigensolver');
  term('qaoa', 'QAOA', '큐에이오에이', '양자 근사 최적화 알고리즘', '양자 근사 최적화법', 'quantum approximate optimization algorithm', 'quantum approximate optimisation algorithm');
  term('kernel', '양자 커널', '퀀텀 커널', '양자 커널 함수', '양자 커널법', 'quantum kernel', 'quantum kernels', 'quantum kernel method');
  term('annealing', '양자 어닐링', '양자 아닐링', '퀀텀 어닐링', '양자 담금질', '양자 풀림', '어닐링 양자 컴퓨터', 'quantum annealing', 'quantum annealer');
  term('at_qft', '양자 푸리에 변환', '퀀텀 푸리에 변환', '양자 푸리에 트랜스폼', '큐에프티', 'QFT', 'quantum Fourier transform');
  term('at_qpe', '양자 위상 추정', '양자 위상 추정법', '양자 페이즈 추정', '고유위상 추정 알고리즘', '큐피이', 'QPE', 'quantum phase estimation');
  term('at_qae', '양자 진폭 추정', '양자 진폭 추정 알고리즘', '양자 진폭 추정법', '큐에이이', 'QAE', 'quantum amplitude estimation');
  term('at_oracle', '양자 오라클', '양자 오라클 회로', '퀀텀 오라클', '양자 질의 오라클', 'quantum oracle', 'quantum oracles');
  term('at_walk', '양자 보행', '양자적 보행', '양자 걸음', '양자 걷기', '퀀텀 워크', '양자 랜덤 워크', 'quantum walk', 'quantum walks', 'quantum random walk');
  term('at_depth', '양자 회로 깊이', '양자 회로의 깊이', '양자 게이트 깊이', '퀀텀 서킷 깊이', 'quantum circuit depth', 'gate depth');
  term('at_fidelity', '상태 충실도', '양자 상태 충실도', '상태 충실성', '상태 피델리티', 'state fidelity', 'quantum state fidelity');
  term('at_volume', '양자 볼륨', '양자 체적', '퀀텀 볼륨', 'quantum volume');

  // Physical phenomena and experiments. Keep a device or a special case as
  // its own canonical phrase when the lesson has a dedicated answer for it.
  term('duality', '파동 입자 이중성', '입자 파동 이중성', '파동과 입자의 이중성', '파동 입자 양면성', '입자와 파동의 이중성', 'wave particle duality');
  term('double_slit', '이중 슬릿 실험', '이중틈 실험', '두 슬릿 실험', '두 틈새 실험', '쌍슬릿 실험', '더블 슬릿 실험', 'double slit experiment', 'two slit experiment');
  term('wavefunction', '파동함수', '양자 파동 함수', '웨이브 펑션', 'wavefunction', 'wavefunctions');
  term('quantization', '에너지 양자화', '에너지의 양자화', '에너지 준위의 양자화', 'quantization of energy', 'quantisation of energy', 'energy quantization', 'energy quantisation');
  term('uncertainty', '불확정성 원리', '하이젠베르크 불확실성 원리', '불확실성 원리', '불확정성 관계', '위치 운동량 불확정성', 'Heisenberg uncertainty principle', 'uncertainty principle');
  term('spin', '전자 스핀', '전자의 스핀', '전자 고유 각운동량', 'electron spin');
  term('matter_wave', '드브로이 파장', '드브로일 파장', '드브로글리 파장', '물질파의 파장', 'de Broglie wavelength', 'matter wavelength');
  term('tunnel', '양자 터널링', '양자 터널 효과', '양자적 터널링', '터널링 효과', '터널 효과', '양자 터널 현상', '양자 터널링 현상', '퀀텀 터널링', '터널링', '터넬링', 'quantum tunneling', 'quantum tunnelling', 'tunneling', 'tunnelling');
  term('tunnel', '주사 터널링 현미경', '주사형 터널링 현미경', '터널링 주사 현미경', '스캐닝 터널링 현미경', 'STM 현미경', 'scanning tunneling microscope', 'scanning tunnelling microscope');
  term('bell_test', '벨 부등식', '벨의 부등식', '벨 부등호', '벨 부등식 검증', 'Bell inequality', 'Bell inequalities');
  term('zeno', '양자 제논 효과', '양자 제노 효과', '양자 제논 현상', '양자 제노 현상', '퀀텀 제노 효과', 'quantum Zeno effect');
  term('tomography', '양자 상태 토모그래피', '양자 상태 단층 분석', '양자 상태 단층 촬영', '큐비트 상태 토모그래피', '퀀텀 스테이트 토모그래피', 'quantum state tomography');
  term('bloch', '블로흐 구', '블로흐 구면', '블로크 구면', '블록 구면', '블로흐 스피어', '블로크 스피어', 'Bloch sphere');
  term('polarization', '빛의 편광', '편광', 'polarization', 'polarisation', '광 편광', '편광 현상', '광파의 편광', 'optical polarization', 'optical polarisation', 'polarization of light');
  term('polarization', '편광판', '편광 필터', '편광자', '폴라라이저', 'polarizer', 'polarizers', 'polariser', 'polarisers', 'polarizing filter', 'polarising filter', 'optical polarizer');
  term('hom', '홍오우만델 효과', '홍오우맨델 효과', '홍우만델 간섭', '홍오우만델 간섭', 'HOM 효과', 'HOM 간섭', 'Hong Ou Mandel interference', 'Hong Ou Mandel effect');
  term('photon', '광자', '포톤', '포턴', '빛양자', '광양자', 'photon', 'photons');
  term('photoelectric', '광전 효과', '광전 현상', '외부 광전 효과', '포토일렉트릭 효과', '광전자 방출 효과', 'photoelectric effect');
  term('laser', '레이저', '레이저광', '레이져', 'laser beam', 'laser');
  term('led', '발광 다이오드', '라이트 이미팅 다이오드', '엘이디', 'LED', 'LEDs', 'light emitting diode', 'light emitting diodes');
  term('quantum_dot', '양자점', '퀀텀 닷', '퀀텀 도트', '양자 도트', '양자점 나노결정', 'quantum dot', 'quantum dots');
  term('magnetic_resonance', '핵자기공명', '핵 자기 공명 현상', '핵스핀 자기공명', '엔엠알', 'NMR', 'nuclear magnetic resonance');
  term('magnetic_resonance', '자기공명영상', '자기공명영상법', '자기공명 단층 촬영', '엠알아이', 'MRI', 'magnetic resonance imaging');
  term('ap_bandgap', '밴드갭', '에너지 띠간격', '에너지 밴드갭', '띠틈', '금지띠 너비', 'bandgap', 'energy band gap');
  term('ap_density', '밀도 행렬', '밀도 연산자', '양자 상태 밀도 행렬', '덴시티 매트릭스', 'density matrix', 'density operator');
  term('schrodinger_equation', '슈뢰딩거 방정식', '슈뢰딩어 방정식', '슈뢰딩거의 파동 방정식', '슈뢰딩어 파동 방정식', 'Schrödinger equation', 'Schrodinger equation');
  term('cat', '슈뢰딩거의 고양이', '슈뢰딩어 고양이', '슈뢰딩거 고양이 사고실험', '슈로딩거 고양이', "Schrödinger's cat", "Schrodinger's cat");

  // Match the user's scientific vocabulary and the name of the activity separately.
  term('imputation', '유전형 복원', '유전자형 결측 대치', '결측 유전자형 대체', '유전형 결측 추정', '유전자형 임퓨테이션', '유전형 임퓨팅', 'genotype imputation', 'genotypic imputation');
  term('quimputer', '유전형 데이터 복원 실험', '유전자형 데이터 복원 실험', '유전형 결측 복원 실험', 'DNA 빈칸 복원 실험', '유전자형 임퓨테이션 체험');
  term('haplotype', '하플로타입', '일배체형', '해플로타입', '하플로형', 'haplotype', 'haplotypes');
  term('snp', '단일 염기 다형성', '단일 뉴클레오타이드 다형성', '단염기 다형성', '에스엔피', 'SNP', 'SNPs', 'single nucleotide polymorphism');
  term('reference_panel', '참조 패널', '유전형 참조 패널', '참조 유전자형 패널', '참고 하플로타입 패널', '레퍼런스 패널', 'reference genotype panel', 'reference haplotype panel');
  term('ld', '연관불평형', '연쇄 불평형', '연관 비평형', '링키지 디스이퀼리브리엄', 'linkage disequilibrium');
  term('daily_polar', '편광 선글라스', '편광 썬글라스', '편광 선글래스', '폴라라이즈드 선글라스', 'polarized sunglasses', 'polarised sunglasses');
  term('daily_led', 'LED 색과 밝기', '엘이디 색 밝기 실험', '발광 다이오드 색 밝기 실험', 'LED 조명 비교 실험');
  term('daily_camera', '스마트폰 야간 카메라', '휴대전화 카메라 야간 모드', '스마트폰 카메라 나이트 모드', '야간 촬영 체험', '휴대폰 저조도 촬영 실험', 'smartphone night mode');
  term('daily_solar', '태양전지와 빛의 색', '태양전지 빛 색깔 실험', '태양광 패널 파장 실험', '태양전지 파장 체험', '태양전지 색 비교 실험');

  term('quantum', '양자의 뜻', '퀀텀이라는 말의 뜻', '퀀텀의 뜻', '양자라는 말의 뜻', '양자라는 단어의 뜻');
  term('qubit_hardware', '큐비트의 물리적 구현', '큐비트 하드웨어 구현', '큐비트 구현 방식', '큐비트 제작 방식', 'qubit hardware', 'physical implementation of qubits');
  term('coin', '동전 던지기 실험', '동전 던지기 체험', '동전 던짐 실험', '동전 시행 실험', 'coin toss experiment', 'coin flip experiment');
  term('plusminus', '플러스 상태', '플러스 켓', '더하기 중첩 상태', '켓 플러스', 'plus state', 'ket plus');
  term('plusminus', '마이너스 상태', '마이너스 켓', '빼기 중첩 상태', '켓 마이너스', 'minus state', 'ket minus');
  term('correlation', '고전 상관관계', '고전적 상관성', '고전적 상관관계', '고전 상관', 'classical correlation', 'classical correlations');
  term('weak_measurement', '약한 측정', '약측정', '약한 양자 측정', '약한 관측', 'weak measurement', 'weak quantum measurement');
  term('pauli', '파울리 배타 원리', '파울리의 배타 원리', '파울리의 배제 원리', '파울리 배타성 원리', '파울리의 금지 원리', 'Pauli exclusion principle');
  term('bec', '보스 아인슈타인 응축', '보즈 아인슈타인 응축', '보스 아인슈타인 응집', '보즈 아인슈타인 응축체', '비이씨', 'BEC', 'Bose Einstein condensation', 'Bose Einstein condensate');
  term('zero_point', '영점 에너지', '영점 진동 에너지', '제로 포인트 에너지', 'zero point energy', 'zero point vibrational energy');
  term('quantum_eraser', '양자 지우개', '양자 지우기 실험', '양자 소거 실험', '퀀텀 이레이저', 'quantum eraser', 'quantum eraser experiment');
  term('spectrum', '원자의 선스펙트럼', '원자 선스펙트럼', '원자 방출선 스펙트럼', 'atomic line spectrum', 'atomic line spectra');
  term('planck', '플랑크 상수', '플랭크 상수', '플랑크의 상수', '플랑크 작용 상수', 'Planck constant', "Planck's constant");
  term('observer', '관찰자 효과', '양자 관측자 효과', '양자 관찰자 효과', '관측자의 효과', 'quantum observer effect', 'observer effect');
  term('classical_limit', '고전 극한', '고전적 극한', '고전 역학적 극한', '고전 한계로의 전이', 'classical limit', 'quantum to classical transition');
  term('orbital', '원자 오비탈', '원자 오비털', '원자 궤도 함수', '원자 궤도함수 오비탈', 'atomic orbital', 'atomic orbitals');
  term('quantum_history', '양자역학의 역사', '양자론 역사', '양자 물리학의 역사', '양자론의 탄생', '양자 물리학의 태동', 'history of quantum mechanics');
  term('quantum_agriculture', '농업과 양자 계산', '농업 양자 컴퓨팅', '농업 분야 양자 컴퓨팅', '양자 컴퓨팅의 농업 활용', '농업에서의 양자 계산', 'quantum computing in agriculture');
  term('ac_mean', '관측량의 기댓값', '관측량의 기대값', '양자 기댓값', '관측값의 기댓값', 'expectation value of an observable');
  term('ac_parity', '패리티 측정', '홀짝성 측정', '짝홀성 측정', '양자 홀짝 검사', '큐비트 패리티 검사', 'qubit parity measurement', 'parity measurement');
  term('ac_wstate', 'W 상태', '더블유 얽힘 상태', '더블유 상태', '삼자 W 얽힘', 'W state', 'three qubit W state');
  term('ac_reversible', '가역 계산', '가역적 계산', '가역 컴퓨팅', '되돌릴 수 있는 계산', '리버서블 컴퓨팅', 'reversible computation', 'reversible computing');
  term('ac_bias', '판독 비대칭', '측정 판독의 비대칭', '비대칭적 판독 편향', '판독 편향', 'asymmetric readout', 'readout asymmetry');
  term('ac_marginal', '주변 확률', '주변화 확률', '주변 확률 분포', 'marginal probability', 'marginal distribution');
  term('at_shift', '매개변수 이동 규칙', '매개 변수 시프트 규칙', '파라미터 이동 규칙', '파라미터 시프트 룰', '파라미터 쉬프트 공식', 'parameter shift rule');
  term('at_layout', '큐비트 연결 지도', '큐비트 연결도', '큐비트 결합 지도', '큐비트 커플링 맵', 'qubit connectivity map', 'qubit coupling map');
  term('ap_blackbody', '흑체 복사', '흑체 방사', '흑체 열복사', '블랙바디 복사', 'blackbody radiation', 'black body emission');
  term('ap_compton', '콤프턴 산란', '컴프턴 산란', '콤프톤 산란', '컴프턴 효과', '콤프턴 효과', 'Compton effect', 'Compton scattering');
  term('ap_box', '상자 속 입자', '일차원 상자 속 입자', '양자 상자 모형', '일차원 양자 상자', 'particle in a box', 'particle in a one dimensional box');
  term('ap_oscillator', '양자 조화 진동자', '양자 조화 발진기', '양자 단순 조화 진동자', '퀀텀 하모닉 오실레이터', 'quantum harmonic oscillator');
  term('ap_rotor', '분자 회전 스펙트럼', '분자의 회전 스펙트럼', '분자 회전 분광학', '회전 분광 스펙트럼', 'molecular rotational spectrum', 'rotational spectroscopy');
  term('ap_fermi', '페르미 에너지', '페르미 에너지값', '페르미의 에너지', 'Fermi energy');
  term('ap_stern', '슈테른 게를라흐 실험', '슈테른 게르라흐 실험', '슈턴 게를라흐 실험', '스턴 게를라흐 실험', '슈테른 겔라흐 실험', 'Stern Gerlach experiment');
  term('ap_numbers', '원자 양자수', '원자의 양자수', '원자 전자의 양자수', '원자 상태의 양자수', 'atomic quantum numbers');
  term('ap_bragg', '브래그 회절', '브랙 회절', '브래그 결정 회절', '브래그 반사', 'Bragg diffraction', 'Bragg reflection');
  term('ap_lifetime', '들뜬 상태의 수명', '들뜬 상태 수명', '여기 상태의 수명', '들뜬 준위 수명', 'excited state lifetime');
  term('ap_zeeman', '제만 효과', '지먼 효과', '제만 분할', '제만 갈라짐', 'Zeeman effect', 'Zeeman splitting');

  // Agricultural data, experimental comparisons and everyday optics.
  term('dna_base', 'DNA 염기서열', 'DNA의 염기 배열', 'DNA 염기 순서', '디엔에이 염기 서열', 'DNA sequence', 'DNA base sequence');
  term('genotype', '유전형', '유전자형', '지노타입', '제노타입', 'genotype', 'genotypes');
  term('majority', '이웃 다수결', '이웃 표본 다수결', '이웃 패턴의 다수결', '이웃 최빈 조합', '다수결 복원법');
  term('coupling', '두 빈칸의 결합 단서', '빈칸 사이의 결합 단서', '두 자리의 짝 단서', '유전형 복원의 짝 단서');
  term('allele', '대립유전자', '대립 인자', '대립 유전 인자', '얼리얼', 'allele', 'alleles');
  term('cost', '후보 점수', '후보 조합 점수', '유전형 후보 비용', '복원 후보 점수');
  term('sampling_probability', '후보 추출 확률', '후보 샘플링 확률', '후보가 뽑힐 확률', '회로의 후보 출력 확률');
  term('accuracy', '복원 정확도', '유전형 대치 정확도', '유전자형 복원 정확성', '임퓨테이션 정확도', 'genotype imputation accuracy');
  term('rare_variant', '희귀 변이', '희소 변이', '드문 유전변이', 'rare variant', 'rare variants');
  term('sensitivity', '민감도', '참양성률', '진양성률', '진양성 비율', 'true positive rate');
  term('false_positive_rate', '위양성률', '거짓양성률', '오양성률', '위양성 비율', 'false positive rate');
  term('beagle', 'Beagle 유전형 복원', '비글 유전형 복원', '유전형 대치 프로그램 Beagle', 'Beagle imputation');
  term('al_holdout', '홀드아웃 검증', '유보 표본 검증', '홀드아웃 평가', '보류 표본 검증', 'holdout validation', 'holdout evaluation');
  term('al_leak', '데이터 누출', '데이터 누수', '평가 데이터 누출', '데이터 리키지', 'data leakage', 'train test leakage');
  term('al_errors', '평균 절대 오차', '평균절댓값오차', '평균 절대값 오차', 'MAE', 'mean absolute error');
  term('al_errors', '제곱근평균제곱오차', '평균제곱근오차', '평균 제곱 오차의 제곱근', 'RMSE', 'root mean square error', 'root mean squared error');
  term('al_bias', '예측 편향', '예측 바이어스', '예보 편향', 'forecast bias', 'prediction bias');
  term('al_cal', '확률 보정', '예측 확률 보정', '예보 확률 교정', '확률 캘리브레이션', 'probability calibration');
  term('al_brier', '브라이어 점수', '브라이어 스코어', '브리어 점수', '브라이어 손실', 'Brier score');
  term('al_boot', '부트스트랩 재표집', '부트스트랩 재표본추출', '부트스트랩 재추출', '부트스트래핑', 'bootstrap resampling');
  term('al_precision', '정밀도와 재현율', '정밀도 재현율 비교', '프리시전과 리콜', 'precision and recall');
  term('al_backup', '중복 보존', '백업 보존', '종자의 중복 보존', '안전 중복 보존', 'safety duplication');
  term('al_paired', '대응 비교', '짝지은 비교', '쌍체 비교', '짝비교', 'paired comparison');
  term('al_decision', '비용 기반 의사결정 문턱', '비용 기반 의사결정 임계값', '비용 손실 문턱', '비용 기반 결정 임곗값', 'cost based decision threshold');
  term('al_readout', '판독 혼동행렬', '큐비트 판독 혼동 행렬', '판독 오류 행렬', 'readout confusion matrix', 'measurement assignment matrix');
  term('qd_glow', '형광과 인광', '형광 인광 차이', '플루오레선스와 포스포레선스', 'fluorescence and phosphorescence');
  term('qd_grating', '회절격자', '회절 그레이팅', '빛의 회절 격자', 'diffraction grating', 'diffraction gratings');
  term('qd_heat', '열화상 카메라', '열영상 카메라', '적외선 열화상기', '산업용 열화상 카메라', 'thermal imaging camera', 'thermal imager');
  term('qd_microwave', '전자레인지 가열', '마이크로파 가열', '마이크로웨이브 가열', 'microwave heating');
  term('qd_fiber', '광섬유', '광파이버', '광 파이버 케이블', 'optical fiber', 'optical fibre');
  term('qd_spot', '현미경 분해능', '현미경의 광학 분해능', '현미경 해상력', '현미경 분해 한계', 'microscope resolution');
  term('qd_metamer', '조건 등색', '조건등색 현상', '메타머리즘', '메타메리즘', 'metamerism');
  term('qd_hom', '홍오우만델 딥', '홍오맨델 딥', '홍오만델 골', 'HOM 딥', 'HOM dip');
  term('qd_click', '광자 검출기', '단일 광자 검출기', '광자 계수 검출기', '포톤 디텍터', 'single photon detector', 'photon detector');
  term('qd_spinaxis', '스핀 측정축', '스핀 측정 방향', '스핀을 측정하는 축', 'spin measurement axis');
  term('qd_echo', '스핀 에코', '스핀 메아리', '스핀 에코 신호', 'spin echo');
  term('qd_identify', '양자 상태 판별', '양자 상태 구별', '큐비트 상태 식별', 'quantum state discrimination');
  term('qd_ensembles', '혼합 상태의 분해', '혼합 상태 앙상블 분해', '같은 혼합 상태의 서로 다른 준비', 'ensemble decomposition');
  term('qd_evidence', '큐비트 실험의 증거', '큐비트 실험 결과의 증거', '큐비트 체험에서 증거 읽기');
  term('qd_counts', '측정 횟수와 공정한 비교', '공정한 샷 수 비교', '측정 횟수를 맞춘 비교');
  term('qd_record', '경로 정보와 간섭', '어느 경로 정보와 간섭', '어느 길 정보와 간섭무늬', 'which path information and interference');

  // A definition question can name a more specific mechanism than the lesson.
  // Keep its own explanation while retaining the lesson's sources and follow-ups.
  const definitions = {
    '플러스 상태': '플러스 상태는 0과 1 성분의 진폭 크기와 부호가 같은 큐비트 상태예요. 0과 1 기준으로는 두 값이 반반 나오지만, 하다마드 게이트를 한 번 적용하고 같은 기준으로 측정하면 이상적인 회로에서는 0이 나와요.',
    '마이너스 상태': '마이너스 상태는 0과 1 성분의 진폭 크기가 같고 부호가 반대인 큐비트 상태예요. 0과 1 기준으로는 두 값이 반반 나오지만, 하다마드 게이트를 한 번 적용하고 같은 기준으로 측정하면 이상적인 회로에서는 1이 나와요.',
    '평균 절대 오차': '평균 절대 오차(MAE)는 예측값과 실제값의 차이에서 부호를 없애고 그 크기를 평균한 값이에요. 두 날의 예측이 각각 1도와 3도 빗나갔다면 MAE는 2도예요.',
    '제곱근평균제곱오차': '제곱근평균제곱오차(RMSE)는 각 예측 오차를 제곱해서 평균한 뒤 제곱근을 취한 값이에요. 두 날의 오차 크기가 1도와 3도라면 제곱의 평균은 5이고, RMSE는 약 2.24도예요. 큰 오차가 있으면 그 영향이 커집니다.',
    '양자 연산': '양자 연산은 양자 상태에 어떤 변화를 주는 한 단계예요. 예를 들어 X 게이트는 0으로 준비한 큐비트를 1로 바꿔요. 넓은 뜻에서는 측정이나 잡음의 작용도 양자 연산으로 나타낼 수 있어요. 여러 연산을 문제에 맞게 조직하면 하나의 계산 절차가 됩니다.',
    '양자 알고리즘': '양자 알고리즘은 어떤 문제를 풀기 위해 양자 상태를 어떻게 준비하고 조작하고 측정할지를 정한 계산 절차예요. 예를 들어 그로버 탐색은 찾을 후보에 표시를 주고 그 후보를 읽을 가능성을 키웁니다. 입력을 만들고 측정 결과를 해석하는 일에는 고전 계산도 함께 쓸 수 있어요.',
    '양자 정보 처리': '양자 정보 처리는 큐비트 같은 양자 상태에 정보를 담고, 바꾸고, 전송하거나 읽는 일을 아울러요. 양자 계산은 그 가운데 문제의 답을 구하는 활동이에요. 두 지점 사이에서 양자 상태를 주고받는 통신도 양자 정보 처리에 들어갑니다.',
    '오류 신드롬': '오류 신드롬은 여러 큐비트 사이에 정해 둔 관계를 검사한 뒤 얻는 측정값의 패턴이에요. 논리 큐비트에 담긴 답을 직접 읽지 않고 이 패턴을 이용해 어떤 오류가 일어났을지 추정합니다.',
    '오류 정정 디코더': '오류 정정 디코더는 검사에서 얻은 신드롬을 해석해 어떤 오류가 일어났을지 추정하는 절차예요. 예를 들어 표면 부호에서는 고전 컴퓨터가 검사 기록을 보고 어떤 보정이 필요한지 정할 수 있어요.',
    '클라우드 양자컴퓨터': '인터넷으로 회로를 제출하고 원격에 있는 양자 장치에서 실행 결과를 받아보는 방식이에요. 실행 대상을 실제 양자 프로세서로 골랐는지, 회로를 소프트웨어로 계산하는 시뮬레이터로 골랐는지 확인하면 내가 어떤 장치를 썼는지 알 수 있어요.',
    '고전 계산': '고전 계산은 비트로 표현한 정보를 논리 규칙에 따라 바꾸며 답을 구하는 방식이에요. 동전처럼 무작위 수를 쓰는 알고리즘도 있어요. 양자 계산과 비교할 때는 같은 입력에서 같은 정확도의 답을 얻는 데 필요한 작업량을 따져요.',
    '양자 가속': '양자 가속은 같은 계산 문제를 같은 수준의 정확도로 풀 때 양자 알고리즘이 고전 기준보다 적은 시간이나 연산 단계로 답을 얻는 경우를 말해요. 예를 들어 그로버 탐색은 후보를 확인하는 횟수를 줄여요. 확인 한 번이 걸리는 시간과 장치 준비까지 세면 실제 시간 차이는 달라질 수 있어요.',
    '양자 신경망': '양자 신경망(QNN)은 양자 상태를 조작하고 측정한 결과를 학습에 이용하는 모델이에요. 한 예로 회로에 입력을 넣고 측정해 예측값을 얻은 뒤, 정답과의 차이가 줄도록 고전 컴퓨터가 게이트의 회전 각도를 조정합니다.',
    'CZ 게이트': 'CZ는 두 큐비트에 쓰는 제어 Z 게이트예요. 00, 01, 10 성분은 그대로 두고 11 성분의 부호만 뒤집습니다. 바로 0과 1 기준으로 측정하면 이 부호 변화가 보이지 않지만, 이어서 다른 게이트를 적용하면 간섭으로 차이가 드러날 수 있어요.',
    '상대 위상': '상대 위상은 한 상태 안에서 두 성분의 진폭이 서로 얼마나 다른 방향을 가리키는지를 뜻해요. 두 성분을 다시 합치는 게이트를 쓰면 그 차이에 따라 한 결과는 보강되고 다른 결과는 상쇄될 수 있어요.',
    '전체 위상': '전체 위상은 한 상태의 모든 진폭에 공통으로 붙는 위상이에요. 모든 성분을 함께 같은 각도로 돌리면 서로의 위상 차이가 그대로여서 그 상태에서 얻을 수 있는 측정 확률도 같아요.',
    '보강 간섭': '같은 결과로 이어지는 경로들의 진폭이 비슷한 방향을 가리키며 더해질 때 보강 간섭이 일어나요. 합쳐진 진폭의 크기가 커져 그 결과가 관측될 확률이 높아질 수 있어요.',
    '상쇄 간섭': '같은 결과로 이어지는 진폭들이 반대 방향을 가리켜 더한 크기가 작아지는 현상이에요. 크기가 같고 부호가 반대인 두 진폭이 만나면 합이 0이 되어 그 결과가 나오지 않아요.',
    '판독 오류': '판독 오류는 큐비트를 읽고 값을 기록하는 과정에서 0을 1로, 또는 1을 0으로 잘못 적는 일이에요. 0과 1을 각각 준비해서 여러 번 읽어 보면 어느 쪽을 얼마나 자주 잘못 읽는지 추정할 수 있어요.',
    '트랜스몬': '트랜스몬은 조셉슨 접합과 전기 용량을 이용한 초전도 회로예요. 이 회로의 가장 낮은 두 에너지 준위를 큐비트의 0과 1로 쓰고, 그 사이의 전이에 맞춘 마이크로파로 상태를 조작해요.',
    '희석 냉동기': '희석 냉동기는 아주 낮은 온도에서 헬륨-3이 헬륨-4가 풍부한 쪽으로 섞일 때 열을 흡수하는 성질을 이용해요. 초전도 큐비트 주변을 절대영도 가까이로 식혀 열에 의해 큐비트가 들뜨는 일을 줄입니다.',
    '영잡음 외삽': '영잡음 외삽(ZNE)은 같은 계산을 서로 다른 잡음 세기에서 반복하고, 측정한 평균값의 추세를 잡음이 0인 지점까지 연장해 값을 추정하는 오류 완화 방법이에요. 추정의 정확도는 잡음 세기를 조절한 방법과 추세를 설명하는 모형에 달려요.',
    '결맞음 시간': '결맞음 시간은 큐비트가 간섭에 필요한 위상 정보를 얼마나 오래 유지하는지 나타내는 시간 척도예요. 예를 들어 T2는 준비한 중첩에서 상대 위상에 관한 신호가 반복 측정에서 얼마나 빨리 줄어드는지로 구합니다.',
    '양자 중계기': '양자 중계기는 먼 거리에 얽힘을 연결하기 위한 장치예요. 한 방식에서는 먼저 짧은 구간마다 얽힌 쌍을 만든 뒤, 중간 지점에서 두 큐비트를 함께 측정해 양 끝이 얽히도록 연결합니다.',
    '주사 터널링 현미경': '주사 터널링 현미경(STM)은 매우 뾰족한 탐침을 전기가 통하는 표면 가까이 옮기면서 둘 사이의 터널 전류를 읽어요. 탐침과 시료 사이의 거리나 표면의 전자 상태가 달라지면 전류도 바뀌어서, 표면을 원자 크기의 세부 구조까지 살펴볼 수 있어요.',
    '편광판': '편광판은 빛의 전기장이 어느 방향으로 진동하는지에 따라 빛을 다르게 통과시키는 광학 소자예요. 선편광판 두 장을 겹쳐 빛을 보면, 두 판의 통과축이 나란할 때 밝고 직각에 가까워질수록 어두워져요.',
    '자기공명영상': '자기공명영상(MRI)은 강한 자기장 속에서 주로 몸속 수소 원자핵의 스핀이 보내는 신호를 읽어 영상을 만드는 방법이에요. 위치에 따라 자기장이 조금씩 달라지도록 걸면 신호에 위치 정보가 담겨 어느 부위에서 왔는지 계산할 수 있어요.'
  };
  for (const record of records) {
    if (Object.hasOwn(definitions, record.canonical)) record.definition = definitions[record.canonical];
  }

  window.QPlayTermVariants = {records};
})();
