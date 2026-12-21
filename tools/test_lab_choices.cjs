'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const {mountTerminalChat} = require('./test_chat_dialogues.cjs');

test('experiment suggestions link to the requested activity and follow the learner’s interest', () => {
  const {ask, panel, reset, win} = mountTerminalChat(path.resolve(__dirname, '../dist'));
  const links = () => panel().querySelectorAll('.q-tutor-turn').at(-1)
    .querySelectorAll('.q-tutor-link').map(link => link.href);
  ask('양자는 너무 어려운데 휴대폰에서 보는 걸로 체험하려면 어디로 가요?');
  assert.ok(links().includes('#camera/1'));
  assert.match(ask('이번엔 다른 생활 속 예도 있어요?'), /선글라스|LED/);
  reset();
  ask('뭐부터 해요?');
  assert.match(ask('농업 연구와 연결되는 것도 있나요?'), /벼|씨앗/);
  assert.ok(links().includes('#dna/1'));
  const previous = {topic: 'qplay_lab_choice'};
  for (const q of ['선글라스 45도면 통과율은요?', '유전형 복원 실험에서 추천한 게 정답이에요?',
    '카메라 노출이 두 배면 상대 잡음은요?', '큐비트의 측정값은요?', 'LED를 밝게 하면 색이 변하나요?']) {
    assert.equal(win.QPlayLabChoices.match(q, previous), null, q);
  }
});
