'use strict';

const assert = require('node:assert/strict');
const {test} = require('node:test');
global.window = {};
require('../dist/bakery-model.js');
require('../dist/tutor-bakery.js');
const tutor = window.QPlayBakeryTutor;
const state = {mode:'hpc', revealed:true, lanes:[[0,1],[2,3,4]]};
const counts = {mid:{shots:10,hits:0}, final:{shots:10,hits:2}};
const ask = (question, observation) => tutor.answer(question, () => ({...state, observation}));

test('measurement questions lead to a prediction before any results are disclosed', () => {
  const waiting = {prediction:null, mid:{shots:0,hits:0}, final:{shots:0,hits:0}};
  for (const question of ['중간에 읽으면 왜 결과가 달라지나요?', 'Why does measuring midway change the odds?',
    'What is the theoretical chance of a 15-minute schedule?', '내 측정 기록을 읽어 주세요']) {
    assert.match(ask(question,waiting).text, /예상/);
    assert.doesNotMatch(ask(question,waiting).text, /%|상쇄|보강/);
  }
  assert.equal(ask('왜 터널링이 일어나나요?',waiting), null);
  assert.equal(ask('Which method succeeds more often?',{...waiting,prediction:'same'}).text.includes('두 조건이 같다'),true);
});

test('Korean and English share measured counts, including a run with zero hits', () => {
  const done = {prediction:'mid',...counts};
  const response = ask('내 측정 기록을 읽어 주세요',done).text;
  assert.equal(ask('What are my shot counts?',done).text,response);
  assert.match(response,/10회 중 0회 성공했어요\(0.00%\)/);
  assert.match(response,/10회 중 2회 성공했어요\(20.00%\)/);
  assert.match(ask('What are my measurements?',{...done,final:{shots:0,hits:0}}).text,/아직 측정 전/);
});

test('target probability and pooled 15-minute probability stay distinct', () => {
  const done = {prediction:'final',...counts};
  const theory = ask('중간에 읽으면 왜 결과가 달라지나요?',done).text;
  assert.match(theory,/6.25%/); assert.match(theory,/21.34%/);
  assert.equal(ask('Why does measuring in the middle change the odds?',done).text,theory);
  const single = ask('그림 속 한 배치와 15분 성공률은 어떻게 다른가요?',done).text;
  assert.match(single,/3.12%|3.13%/); assert.match(single,/10.67%/);
  assert.equal(ask('What is the probability of a single target?',done).text,single);
  assert.match(ask('Why are there 32 paths?',done).text,/진폭/);
  assert.match(ask('내 배치는 몇 분 걸려요?',done).text,/A에는 15분/);
});
