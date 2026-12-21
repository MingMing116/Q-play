'use strict';

const assert = require('node:assert/strict');
const path = require('node:path');
const {mountTerminalChat} = require('./test_chat_dialogues.cjs');

const {win, ask, reset} = mountTerminalChat(process.argv[2] || path.join(__dirname, '../dist'));
const {records} = win.QPlayTermVariants;
const {resolve} = win.QPlayTermMatcher;
const questions = win.QPlayQuestions.search('', '');
const topicsWithAnswers = new Set(questions.map(row => row.topic));
const registeredTopics = new Set();
const spellings = new Set();

for (const {id, canonical, aliases} of records) {
  assert.ok(topicsWithAnswers.has(id), `No indexed answer for ${id}`);
  registeredTopics.add(id);
  for (const form of [canonical, ...aliases]) {
    assert.ok(typeof form === 'string' && form.trim(), `Empty term in ${id}`);
    spellings.add(form.normalize('NFKC').toLowerCase().trim());
    for (const suffix of ['', '에 대해서 알려 주세요', '이란 어떤 뜻인가요?']) {
      const result = resolve(form + suffix);
      assert.deepEqual(Array.from(result.ids), [id], form + suffix);
      assert.equal(result.text, canonical + suffix, form + suffix);
    }
  }
}

// A known abbreviation inside an unrelated word is not a question about it.
for (const innocent of ['equipu', 'habitual', 'quantum computingish', 'liquidification']) {
  assert.deepEqual(Array.from(resolve(innocent).ids), [], innocent);
}

const pair = resolve('QUANTUM COMPUTER와 quantum computation의 차이');
assert.deepEqual(Array.from(pair.ids), ['computer', 'computing']);
const rebuilt = resolve(pair.text);
assert.deepEqual(Array.from(rebuilt.ids), Array.from(pair.ids));
assert.equal(rebuilt.text, pair.text);

// A spelling match alone is insufficient: the routed answer has to explain what
// the learner named. These inputs previously picked unrelated detailed cards.
for (const [q, expected] of [
  ['quantum computer란 어떤 뜻인가요?', /장치|기계|하드웨어|시스템/u],
  ['퀀텀 컴퓨팅이라는 말은 무슨 뜻이에요?', /방식|방법|분야/u],
  ['quantum gate는 무엇인가요?', /조작|변환|연산|바꾸/u],
  ['양자 간섭이란 어떤 뜻인가요?', /진폭|보강|상쇄/u],
  ['양자 가속이란 어떤 뜻인가요?', /자원|속도|시간|연산|횟수|복잡도/u],
  ['QPU는 무엇인가요?', /처리 장치|프로세서|연산 장치/u],
  ['QPU가 무슨 약자인가요?', /Quantum Processing Unit/u],
  ['큐피유는 무엇의 줄임말인가요?', /Quantum Processing Unit/u],
  ['CNOT은 뭐의 줄임말이야?', /Controlled NOT/u]
]) {
  reset();
  assert.match(ask(q), expected, q);
}

console.log(JSON.stringify({
  topicIds: registeredTopics.size,
  writtenForms: spellings.size,
  questions: questions.length,
  uniqueQuestions: new Set(questions.map(row => row.key)).size
}));
