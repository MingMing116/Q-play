'use strict';
const assert = require('node:assert/strict');
const path = require('node:path');
const {mountTerminalChat} = require('./test_chat_dialogues.cjs');
const dist = path.resolve(process.argv[2] || path.join(__dirname,'../dist'));

const positives = [
  ["Is the schematic of a quantum circuit a picture of the actual wiring on a chip?", "양자 회로도는 칩 위에 그려진 실제 배선도인가요?"],
  ["Do four qubits guarantee getting every one of the sixteen possible outcomes?", "큐비트 네 개가 있으면 후보가 꼭 열여섯 개 다 나오나요?"],
  ["When an amplitude doubles in magnitude, does the chance of that result also double?", "진폭의 크기가 두 배면 그 결과의 확률도 두 배인가요?"],
  ["Could I recover the original correlation after shuffling the entries of my results table?", "결과표를 섞어도 원래의 상관관계를 확인할 수 있나요?"],
  ["With many shots, am I certain to observe a rare result at least once?", "샷을 많이 모으면 드문 결과도 무조건 한 번은 나와요?"],
  ["Can we average the percentages of two experiments if their shot counts differ?", "샷 수가 다른 두 실험의 비율을 단순 평균하면 돼요?"],
  ["Can additional shots eliminate a systematic readout mistake?", "샷 수를 늘리면 장치의 체계적인 판독 오류도 사라져요?"],
  ["Can a quantum processing unit replace a CPU?", "QPU가 CPU를 대신하나요?"],
  ["If a box becomes narrower, how do its quantized energy levels change?", "상자를 좁히면 양자화된 에너지 준위는 어떻게 돼요?"],
  ["Does spin up mean that the spin points at the ceiling in the lab?", "스핀 위와 아래의 위쪽은 실험실 천장 방향이에요?"],
  ["Is reducing temperature sufficient to eliminate decoherence?", "결어긋남은 온도만 낮추면 반드시 사라지나요?"],
  ["Does the time-independent Schrodinger equation imply the particle doesn't move?", "시간 독립 슈뢰딩거 방정식은 입자가 멈췄다는 뜻이에요?"],
  ["How do points inside the Bloch sphere differ from points on its surface?", "블로흐 구의 표면과 내부는 서로 무엇이 달라요?"],
  ["In quantum annealing, what happens to a candidate if it breaks a constraint?", "양자 어닐링에서 규칙을 어긴 후보는 어떻게 처리해요?"]
];
const negatives = [
  "How long should I boil spaghetti for dinner?",
  "Does adding paprika cause a tunnel to collapse near a railroad?",
  "What time is the next quantum festival in Paris?",
  "Can I use my quantum simulator to trade shares in a restaurant?",
  "How much does a replacement QPU cost at a repair shop in Berlin?",
  "Do seventeen qubits guarantee seeing sixteen possible outcomes?",
  "Are quantum energy levels in kelvin identical to the levels in MeV?",
  "Would doubling 47 MHz be equivalent to 47 mHz?",
  "Can additional shots eliminate 719 systematic readout mistakes?",
  "Can another qubit lower or brighten my neighbor’s tomato soup?"
];
const ui = mountTerminalChat(dist);
for (const [question,original] of positives) {
  assert.equal(ui.win.QPlayEnglish.equivalentQuestion(question),original,question);
  ui.reset();
  const expected = ui.ask(original);
  ui.reset();
  assert.equal(ui.ask(question),expected,question);
}
for (const question of negatives) {
  assert.equal(ui.win.QPlayEnglish.equivalentQuestion(question),null,question);
}
console.log(positives.length+' paraphrases reached their Korean answers, '+negatives.length+' out-of-scope or mismatched questions were rejected.');
