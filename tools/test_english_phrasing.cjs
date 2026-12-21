'use strict';

const assert = require('node:assert/strict');
const path = require('node:path');
const {mountTerminalChat} = require('./test_chat_dialogues.cjs');
const dist = path.resolve(process.argv[2] || path.join(__dirname, '../dist'));

const cases = [
  ['Can you tell me what quantum computing actually means?', '양자컴퓨팅이 뭐예요?'],
  ['Where can a quantum circuit be used?', '양자 회로는 어디에 쓰이나요?'],
  ['What makes computation on a quantum computer different from classical computation?', '양자 계산과 고전 계산은 뭐가 다르나요?'],
  ['Could you explain quantum entanglement in plain language?', '양자 얽힘을 쉽게 설명해 줘'],
  ['How is a qubit different from an ordinary bit?', '큐비트와 비트는 어떻게 달라요?'],
  ['What happens if the barrier gets thicker?', '그럼 장벽을 두껍게 하면요?'],
  ['Which settings did I choose in this experiment?', '지금 내가 고른 조건은 무엇인가요?'],
  ['Could you explain my measurement results?', '지금 내 측정 결과를 설명해 줘'],
  ['Could two entangled particles help us communicate instantly?', '얽힘을 쓰면 보내고 싶은 비트를 멀리 있는 사람에게 고를 수 있어요?'],
  ['Do more shots remove systematic detector bias?', '샷 수를 늘리면 장치의 체계적인 판독 오류도 사라져요?'],
  ['If a diagram has several gates, what does each horizontal wire represent?', null],
  ['In a circuit diagram, what does each horizontal wire represent?', '양자 회로 그림의 가로선 하나는 무엇을 뜻해요?'],
  ['Can you rewrite the stock prices using a quantum eraser to change the past path?', null],
  ['What if a 512 nm photon is absorbed?', null],
  ['Which college is best for quantum computing?', null],
  ['Can a quantum computer read my bank account?', null],
  ['How does entanglement affect the stock market?', null]
];

const ui = mountTerminalChat(dist);
for (const [en, ko] of cases) {
  assert.equal(ui.win.QPlayEnglishPhrasing.toKorean(en), ko, en);
  if (ko) {
    ui.reset();
    const expected = ui.ask(ko);
    ui.reset();
    assert.equal(ui.ask(en), expected, en);
  }
}
console.log('English paraphrase and scope checks passed.');
