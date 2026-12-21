'use strict';

// These conversations are intentionally written independently of the answer cards.
const conversations = [
  ['다른 터널링 사례를 이어서 요청', [
    ['양자터널링 효과는 무엇인가요? 예시는요?', /장벽/, /현미경|다이오드|알파|태양|플래시|접합/],
    ['예시를 알려주세요', /현미경|다이오드|알파|태양|플래시|접합|암페어|핵융합/],
    ['터널링의 실제 예를 들어 줘', /현미경|다이오드|알파|태양|플래시|접합|핵융합/]]],
  ['직전 것 대신 분야를 지정', [
    ['터널링 현상을 쉽게 풀어 주세요', /장벽|넘|반대편/],
    ['반도체에서 쓰이는 터널링 사례 하나만', /다이오드|플래시|메모리|트랜지스터|접합|반도체/],
    ['이번엔 원자핵 쪽 사례로 들어 주세요', /알파|원자핵|핵융합|핵반응/]]],
  ['물음표 없이 원리와 사례 함께 요청', [
    ['터널링이 무슨 뜻인지랑 실제 예시를 같이 설명해 줘', /장벽|반대편/, /현미경|다이오드|알파|태양|접합|메모리/],
    ['한 문장으로 줄여 주면?', /장벽|반대편|넘/]]],
  ['출발 질문이 오해인 대화', [
    ['터널링은 벽을 통과하는 동안 잠시 에너지를 빌려오는 건가요?', /보존|빌리|빌려|빌린|변하지/],
    ['벽이 더 두꺼울 때도 똑같은 확률로 건너나요?', /폭|두꺼|두께|넓/, /줄|감소|낮|작아/]]],
  ['양자점의 크기와 색', [
    ['퀀텀닷은 크기를 줄이면 왜 내는 빛의 색이 바뀌죠?', /크기|작아|좁|갇|간격|에너지/],
    ['화면에 쓰는 예를 일상적인 말로 들어줘', /화면|빨강|초록|텔레비전|디스플레이/]]],
  ['광자에서 파동성으로 전환', [
    ['광자를 아주 쉬운 말로 풀어주세요', /빛/],
    ['빛에 입자성과 파동성이 둘 다 있다는 말이 무슨 뜻인가요?', /간섭|파동/, /점|입자|검출|알갱이/]]],
  ['중첩과 혼합 구별', [
    ['중첩하고 혼합 상태, 둘을 어떻게 가려내죠?', /위상|되감|간섭|기준/],
    ['실험 예로 한 번 보여줄래?', /준비|게이트|측정|다시|회로|되감/]]],
  ['단일 전자의 슬릿', [
    ['이중 슬릿에서 전자를 한 알씩 쏴도 줄무늬가 남나요?', /하나|한 개|한 번|점/, /쌓|반복|여러|모이/],
    ['그럼 어느 구멍을 지났는지 알아내면요?', /경로|간섭|무늬/]]],
  ['회로와 정보 단위를 구별', [
    ['양자 회로가 대체 뭘 뜻하는 건지 잘 모르겠어요', /순서|게이트|준비|조작/],
    ['그럼 큐비트가 그냥 비트랑 다른 점은요?', /중첩|간섭|위상/]]],
  ['측정 기준의 예시와 새 개념', [
    ['측정 기준이 뭔지 비유 하나로 이해하고 싶어요', /기준|축|방향|자|질문/],
    ['그건 이제 알겠어요. 양자 얽힘은 어떤 뜻이에요?', /함께|쌍|전체|따로|묶/]]],
  ['얽힘과 통신의 오해', [
    ['얽힘이라는 게 있어서 신호를 곧장 다른 곳에 보낼 수 있나요?', /보낼 수(?:는)? 없|보내지|통신|무작위|고를 수 없|선택할 수 없|전달/],
    ['상관관계랑 얽힘을 짧게 비교해 주세요', /측정|상관|준비/]]],
  ['실험과 시뮬레이션 구별', [
    ['양자 회로 시뮬레이터로 실제 장치 대신 연습하는 이유가 뭔가요?', /계산|검증|실험|회로|재현/],
    ['예시 하나 들어주실래요?', /큐비트|회로|게이트|오차|계산/]]],
  ['물리와 논리 큐비트', [
    ['논리 큐비트랑 물리 큐비트를 굳이 구분하는 이유는요?', /여러|묶|오류|부호/],
    ['그럼 오류 정정은 값을 읽어 버리는 건가요?', /오류|신드롬|패리티|간접|논리값|보조|일치/]]],
  ['양자 하드웨어의 온도', [
    ['초전도 큐비트를 냉각하는 게 왜 필요하죠?', /열|온도|냉각|초전도/],
    ['광자를 쓰는 장치도 전부 그렇게 차갑게 해야 해요?', /냉각|온도|온도에서|검출|광원/]]],
  ['상태 전송의 필요 조건', [
    ['양자 순간이동에서 물건이 한꺼번에 사라지고 다시 나타나나요?', /상태|물체|물질|사람/],
    ['실제로는 고전 통신을 왜 쓰죠?', /측정|결과|정보|보정|두 비트/]]],
  ['원자시계와 생활', [
    ['원자시계는 시간을 어떤 원리로 맞추는지 궁금해요', /주파수|전이|발진/],
    ['생활 속에서 쓰는 예도 알려 줘요', /위성|GPS|항법|통신|시간|위치/]]],
  ['MRI의 원리', [
    ['MRI에서 양자랑 연결되는 부분을 쉽게 풀어 주세요', /스핀|자기|공명|원자핵/],
    ['자기공명으로 어떻게 위치도 구별할 수 있어요?', /위치|기울기|공간|주파수|자기장/]]],
  ['벨 실험의 의미', [
    ['벨 부등식은 무엇을 알아보려는 실험인가요?', /상관|조건|얽힘|국소/],
    ['예를 들면 어떤 걸 비교해요?', /측정|상관|방향|각도|쌍/]]],
  ['무작위를 만드는 장치', [
    ['양자 난수라는 걸 굳이 왜 만드는지 모르겠어요', /예측|무작위|난수|불확정/],
    ['그러면 장치가 내놓은 숫자를 항상 그대로 믿어도 돼요?', /치우|검증|잡음|편향|점검|검사|환경|신뢰/]]],
  ['줌을 당겨 보이는 원자', [
    ['오비탈은 전자가 돌고 있는 길을 그린 건가요?', /분포|확률|궤도|경로|발견/],
    ['중학생한테 말하듯 한 문장으로요', /전자|확률|구름|나타|분포/]]],
  ['현실의 잡음과 표본', [
    ['샷을 늘리면 측정 장치의 오차까지 없어지나요?', /치우|남|읽|잡음|판독|오류|계통/],
    ['양자 오류 완화가 뭔지 한 줄로 설명해 줘', /여러|추정|보정|편향|잡음|오차/]]],
  ['역학에서 생명 사례로', [
    ['하플로타입이라는 말을 처음 봐요. 쉬운 설명 부탁해요', /함께|조합|염색체/],
    ['DNA 빈칸 복원은 유전자를 실제로 고치는 기술이에요?', /추정|복원|기록|예측/]]],
  ['작물에서 희귀 변이를 놓치는 이유', [
    ['희귀 변이는 어떤 뜻이에요?', /드물|빈도|적은|적게|소수/],
    ['그럼 민감도가 높다는 말은 무슨 뜻인가요?', /놓치|검출|찾|실제|양성/]]],
  ['비용과 QAOA', [
    ['QAOA를 비유로 설명해 줄래요?', /후보|조합|회로|점수|비용/],
    ['후보 점수랑 추출 확률은 어떻게 달라요?', /확률/, /비용|평가|점수|기준/]]],
  ['고전 우위와 계산 비용', [
    ['양자 계산의 이점이 언제나 속도에 있나요?', /문제|조건|비교|항상|대상|비용/],
    ['양자 머신러닝이 왜 더 정확할 수 있다는 건가요?', /데이터|모델|예측|비교|성능/]]],
  ['펄스 반복과 제논 효과', [
    ['양자 제논 효과라는 말의 뜻과 쉬운 비유가 궁금해요', /측정|변화|상태|전이/],
    ['측정 간격을 늘리면요?', /측정|간격|자주|반복/]]],
  ['약한 측정의 누적', [
    ['약한 측정으로 한 번에 결과를 또렷하게 읽을 수 있나요?', /여러|반복|잡음|약|통계|평균|변동/],
    ['그럼 같은 상태를 새로 준비해야 해요?', /준비|여러|반복|앙상블|평균/]]],
  ['인사 후 새 학습', [
    ['안녕하세요. 양자를 처음 배우러 왔어요.', /안녕|반가|처음|시작|도와|궁금|쉽게/],
    ['터널링이란 뭔가요?', /장벽|반대편/]]],
  ['범위 밖에서 다시 돌아오기', [
    ['이번 주 서울의 점심 메뉴를 추천해 주세요', /양자|실험|궁금|범위|주제|대상/],
    ['위상이라는 걸 쉽게 설명해 줘', /가능성|방향|물결|파동|표시|시계|간섭/]]],
  ['실험 밖 기록 요구', [
    ['지금 내가 한 측정이 몇 회인지 보여줄 수 있어요?', /실험|기록|2단계|화면/],
    ['편광 선글라스의 원리는 뭐예요?', /방향|편광|반사/]]],
  ['하나의 상태 재사용', [
    ['양자 복제 불가 원리가 무엇인지 먼저 알려주세요', /복사|복제|상태/],
    ['왜 이미 아는 상태는 다시 만들 수 있죠?', /아는|알고|준비|복사|설명|절차/]]]
];

// Further unseen questions kept aside until the first simulation pass was fixed.
const reserve = [
  ['난수와 통신으로 주제 이동', [
    ['양자 난수는 어떤 규칙으로 만드나요?', /측정|광자|확률|무작위/],
    ['다른 질문이에요. 양자 네트워크의 뜻을 쉽게 알려줘요', /연결|노드|전송|얽힘|정보/]]],
  ['스핀의 물리적 의미', [
    ['스핀이 공처럼 팽이 돌듯 돈다는 뜻인지 궁금해요', /고유|회전|자전|각운동량|팽이/],
    ['구체적인 쓰임새 하나 알려줄래?', /자기|공명|스핀|검출|측정/]]],
  ['측정과 준비', [
    ['광자 한 개랑 빛줄기 전체를 구별하려면 어떻게 생각하면 되죠?', /빛|광자|검출|에너지/],
    ['이중슬릿을 한 문장으로 설명해 줘', /틈|경로|슬릿|구멍|간섭|두 길/]]],
  ['작은 장벽과 거시적 벽', [
    ['전자 터널링이 어떤 효과인지 쉬운 말로', /장벽|벽|반대편|맞은편|빈틈/],
    ['우리가 벽을 통과하지는 못하는 이유는요?', /작|확률|매우|질량|무거|크기|큰/]]],
  ['의미 되짚기', [
    ['그로버 탐색의 기본 원리부터 알려줘요', /진폭|후보|강조|확률/],
    ['스핀은 무슨 뜻인가요?', /각운동량|스핀|측정|고유/],
    ['첫 번째 개념 다시 쉽게 설명해 주세요', /후보|탐색|강조|확률/]]],
  ['오비탈에서 터널링으로', [
    ['오비탈이란 뭘 뜻하는 건지 알려주세요', /전자|확률/],
    ['터널링의 생활 속 사례도 보고 싶습니다', /메모리|현미경|플래시|다이오드|스마트폰|기기/]]],
  ['해당하는 장치', [
    ['반도체 양자점은 실제 어디서 쓸 수 있어요?', /화면|색|빛|반도체/],
    ['퀀텀닷이 작아지면 색이 왜 바뀔까요?', /에너지|갇|제한|좁|파장/]]],
  ['얽힌 상태 활용', [
    ['얽힘을 이용한다는 게 어떤 뜻이죠?', /측정|상태|함께|쌍/],
    ['양자 순간이동을 초등학생한테 말하듯 설명해 줘', /상태|정보|전송|움직|보내/]]],
  ['기초 용어 차례로 질문', [
    ['큐비트가 어떤 정보를 담는 건지 쉽게 말해 줘', /0|측정|상태|한 자리/],
    ['측정 기준이 뭔가요?', /측정|기준|방향|질문/],
    ['위상과 진폭의 차이는?', /위상|방향/, /진폭|크기|확률/]]],
  ['답변 범위 경계', [
    ['오늘 내 회사의 회식 식당 위치 알려줄래?', /양자|실험|궁금|범위|주제|대상/],
    ['그럼 양자 역학의 의미만 간단히 설명해줘', /측정|상태|실험|빛|물질|가능/]]]
];

function generalChecks(ask, reset, result) {
  function check(question, expected, name) {
    const reply = ask(question);
    result.turns.push([name, question, reply]);
    for (const cue of expected) {
      if (!cue.test(reply)) result.errors.push([name, question, 'expected ' + cue, reply]);
    }
    if (!/범위 밖|범위 경계/.test(name) && /^질문에서 어떤 점|^궁금한 대상을 조금/.test(reply)) {
      result.errors.push([name, question, 'unexpected clarification', reply]);
    }
    return reply;
  }
  for (const [name, turns] of [...conversations, ...reserve]) {
    reset();
    result.scenarios.push(name);
    const responses = turns.map(([q, ...cues]) => check(q, cues, name));
    if (name === '다른 터널링 사례를 이어서 요청') {
      const repeats = responses[1] === responses[2] || responses.slice(1).some(r => responses[0].includes(r));
      if (repeats) result.errors.push([name, '예시를 알려주세요', 'three different concrete examples', responses]);
    }
  }

  const name = '예시 소진·직전 예시 재요청·다른 주제 전환';
  reset();
  result.scenarios.push(name);
  check('양자 터널링이라는 게 뭐예요?', [/장벽|반대편/], name);
  const seen = new Set();
  let previous;
  let ended = false;
  for (let i = 0; i < 12; i++) {
    const prompt = i === 0 ? '터널링의 실제 예시를 들어줘' : '이번엔 다른 예시 하나 더 부탁해요';
    const reply = check(prompt, [], name);
    if (/사례는 여기까지|예시는 여기까지|모든 사례를|사례를 모두|다 소개했|다 살펴봤|남은 사례가 없|준비된 예시가 없/.test(reply)) {
      ended = true;
      break;
    }
    if (seen.has(reply)) {
      result.errors.push([name, prompt, 'silently repeated an example before exhaustion', reply]);
      break;
    }
    seen.add(reply);
    if (i === 0) {
      previous = check('방금 예시를 다시 보여주세요', [], name);
      if (!previous.includes(reply) && !reply.includes(previous)) result.errors.push([name, '방금 예시', 'explicit recall changes example', previous]);
    }
  }
  if (seen.size < 3 || !ended) result.errors.push([name, '사례 소진', '3+ examples then explicit exhaustion', [...seen]]);
  check('다른 질문이에요. 양자점은 뭐예요?', [/반도체|작은|나노|전자/], name);
  check('그것의 사례를 하나 들어 주세요', [/양자점|반도체|디스플레이|화면|결정|형광|나노|빛/], name);
}

const liveQuestions = [
  ['qubit', '지금 측정 기록을 설명해 줘', /0회|아직|기록이 없/],
  ['dna', '지금 복원할 두 빈칸은 어디예요?', /7번째/, /13번째/],
  ['seed', '내 봉지 조합은 어떤 변이를 지켜요?', /세 봉지|세봉지|봉지를 고르|A·B·F/],
  ['weather', '지금 가장 좋은 후보는 어디예요?', /도|포|산|주|천|울/, /°C|후보|위|서울/],
  ['bloom', '어느 해가 올해와 가장 닮았나요?', /년|연도/, /거리|지표|날씨/],
  ['frost', '내일과 일주일 영하 위험은 어떻게 달라요?', /%/, /7일|일주일/],
  ['path', '내 경로는 몇 곳 일치해?', /자리|경로|염기|고르|일치/],
  ['maize', '내 시험밭의 예상 수량은?', /구역|밭/, /선택|고르|계산|수량/]
];

function roomBindings(win, doc) {
  const panel = () => doc.querySelector('.q-tutor-dialog').querySelector('.q-tutor');
  function reset() { panel().querySelector('.q-tutor-reset').click(); }
  function ask(question) {
    win.QPlayTutor.open();
    const ui = panel(), input = ui.querySelector('.q-tutor-input');
    input.value = question;
    input.dispatchEvent(new win.Event('input', {bubbles:true}));
    ui.querySelector('form').dispatchEvent(new win.Event('submit', {bubbles:true,cancelable:true}));
    return Array.from(ui.querySelectorAll('.q-tutor-answer')).at(-1).textContent;
  }
  return {panel,reset,ask};
}

function runSite(win, doc) {
  const result = {scenarios:[],turns:[],errors:[]};
  const {ask,reset} = roomBindings(win,doc);
  function go(hash) {
    win.location.hash = hash;
    win.dispatchEvent(new win.Event('hashchange'));
  }
  go('#home');
  generalChecks(ask,reset,result);
  for (const [id,question,...expected] of liveQuestions) {
    go('#'+id+'/2');
    reset();
    const name = id+' 실험 상태와 일반 개념';
    result.scenarios.push(name);
    for (const [q, cues] of [[question,expected], ['양자 터널링을 한 문장으로 풀어 줘', [/장벽|반대편|빈틈|맞은편/]]]) {
      const reply = ask(q);
      result.turns.push([name,q,reply]);
      if (!cues.every(cue => cue.test(reply))) result.errors.push([name,q,'wrong experiment or concept',reply]);
    }
    if (id === 'qubit') {
      doc.querySelector('button[data-qb="shots"][data-value="10"]').click();
      for (const [q,cue] of [
        ['지금 측정 기록을 설명해 줘', /10회|10번/],
        ['두 큐비트를 서로 독립적으로 준비하면 결과가 몇 가지야?', /4가지/],
        ['큐비트 세 개를 독립적으로 준비하면 몇 가지 결과가 가능해?', /8가지/],
        ['네 큐비트에서 1111이 한 번에 나올 확률은?', /6\.25%/],
        ['지금 실제 측정 기록은?', /10회|10번/]
      ]) {
        const reply = ask(q);
        result.turns.push([name,q,reply]);
        if (!cue.test(reply)) result.errors.push([name,q,'incorrect count',reply]);
      }
    }
  }
  return result;
}

// The browser fixture embeds the *finished user HTML* and uses its ordinary
// form submit, route changes and measurement button. All dependencies are local.
// node tools/test_chat_dialogues.cjs --browser-html /path/to/release.html /tmp/chat-test.html
function writeBrowserFixture(offlinePath, outputPath) {
  const fs = require('node:fs'), path = require('node:path');
  if (path.resolve(offlinePath) === path.resolve(outputPath)) throw new Error('Use a separate test file');
  const html = fs.readFileSync(offlinePath, 'utf8');
  if (!html.includes('data-qplay-file=') || html.includes('<script src=')) throw new Error('Input must be a standalone Q-play release HTML');
  function serialize(rows) {
    return JSON.stringify(rows,(_,value) => value instanceof RegExp ? {regex:value.source} : value);
  }
  const code = `<script>
    const revive = (_,v) => v && typeof v === 'object' && 'regex' in v ? new RegExp(v.regex) : v;
    const conversations = JSON.parse(${JSON.stringify(serialize(conversations))},revive);
    const reserve = JSON.parse(${JSON.stringify(serialize(reserve))},revive);
    const liveQuestions = JSON.parse(${JSON.stringify(serialize(liveQuestions))},revive);
    ${generalChecks.toString()}
    ${roomBindings.toString()}
    ${runSite.toString()}
    ${summary.toString()}
    window.addEventListener('load', () => {
      const report = document.createElement('pre');
      try {
        const result = runSite(window,document);
        document.querySelector('.q-tutor-close')?.click();
        report.textContent = JSON.stringify(summary(result),null,2);
      } catch (e) { report.textContent = String(e.stack || e); }
      document.body.prepend(report); report.scrollIntoView();
    });
  </script>`;
  fs.writeFileSync(outputPath,html.replace('</body>',code+'</body>'));
}

function summary(result) {
  return {scenarios:result.scenarios.length, turns:result.turns.length,
    distinctInputs:new Set(result.turns.map(turn=>turn[1])).size,
    failedScenarios:new Set(result.errors.map(error=>error[0])).size, errors:result.errors};
}

// Minimal DOM for the terminal-only general conversation suite. It drives the
// shipping form handlers. Layout, live lab widgets and browser navigation are
// tested in the standalone browser fixture above.
class ChatNode extends EventTarget {
  constructor(tag,document) {
    super();
    this.tagName = tag;
    this.document = document;
    this.children = [];
    this.dataset = {};
    this.style = {setProperty(){}, removeProperty(){}};
    this.classList = {toggle(){}};
    this.textContent = '';
    this.hidden = false;
  }
  append(...nodes) {
    for (const node of nodes) {
      node.remove();
      node.parent = this;
      this.children.push(node);
    }
  }
  remove() {
    if (this.parent) this.parent.children.splice(this.parent.children.indexOf(this),1);
    this.parent = null;
  }
  replaceChildren(...nodes) {
    for (const child of Array.from(this.children)) child.remove();
    this.append(...nodes);
  }
  get nextElementSibling() {
    return this.parent?.children[this.parent.children.indexOf(this)+1];
  }
  setAttribute(name,value) { this[name] = String(value); }
  matches(selector) {
    return selector.startsWith('.') ? this.className?.split(' ').includes(selector.slice(1)) : this.tagName === selector;
  }
  querySelectorAll(selector) {
    return this.children.flatMap(child => [...(child.matches(selector)?[child]:[]),...child.querySelectorAll(selector)]);
  }
  querySelector(selector) { return this.querySelectorAll(selector)[0]; }
  contains(node) { return node === this || this.children.some(child => child.contains(node)); }
  focus() { this.document.activeElement = this; }
  click() { this.dispatchEvent(new Event('click')); }
  show() { this.open = true; }
  showModal() { this.open = true; }
  close() { this.open = false; }
  getBoundingClientRect() { return {top:0}; }
}

function mountTerminalChat(dist, {mobile = false} = {}) {
  const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
  const win = new EventTarget();
  const doc = new EventTarget();
  doc.createElement = tag => new ChatNode(tag,doc);
  doc.documentElement=doc.createElement('html');
  doc.body=doc.createElement('body');
  doc.documentElement.append(doc.body);
  doc.querySelector = selector => doc.documentElement.querySelector(selector);
  const media = new EventTarget();
  media.matches=!mobile;
  Object.assign(win,{window:win,document:doc,matchMedia:()=>media,Event,console});
  vm.createContext(win);
  const index = fs.readFileSync(path.join(dist,'index.html'),'utf8');
  const scripts = [...index.matchAll(/<script src="([^"?]+\.js)(?:\?[^"]*)?"[^>]*><\/script>/g)].map(match=>match[1]);
  for (const filename of scripts.filter(name => name.startsWith('tutor') || name.startsWith('mission-') || ['catalog.js','learn.js','bakery-model.js','forensics-model.js','lab-guides-research.js','lab-guides-everyday.js'].includes(name))) {
    vm.runInContext(fs.readFileSync(path.join(dist,filename),'utf8'),win,{filename});
  }
  const host = doc.createElement('div');
  doc.body.append(host);
  win.QPlayTutor.mountGlobal(host);
  win.QPlayTutor.setPage(null,0,{label:'체험실 홈'});
  return {win,doc,...roomBindings(win,doc)};
}

function runGeneral(dist) {
  const {ask,reset} = mountTerminalChat(dist);
  const result = {scenarios:[],turns:[],errors:[]};
  generalChecks(ask,reset,result);
  return result;
}

module.exports = {runGeneral,runSite,summary,roomBindings,mountTerminalChat};
if (require.main === module) {
  if (process.argv[2] === '--browser-html') {
    if (!process.argv[3] || !process.argv[4]) throw new Error('Expected RELEASE.html and a separate test HTML output path');
    writeBrowserFixture(process.argv[3],process.argv[4]);
  } else {
    const report = summary(runGeneral(require('node:path').resolve(__dirname,'../dist')));
    console.log(JSON.stringify(report,null,2));
    if (report.errors.length) process.exitCode=1;
  }
}
