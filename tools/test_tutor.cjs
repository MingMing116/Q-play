'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const dist = path.resolve(__dirname, '../dist');
const context = vm.createContext({window: {}});
const index = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
for (const [, filename] of index.matchAll(/<script src="(tutor-[\w-]+\.js)(?:\?[^"]*)?" defer>/g)) {
  vm.runInContext(fs.readFileSync(path.join(dist, filename), 'utf8'), context, {filename});
}
const {QPlayTutorLanguage: language} = context.window;

test('reports a circuit, a qubit and a comparison as distinct answers in one conversation', () => {
  const queries = [
    ['회로는 뭐에요?', /순서|절차/],
    ['큐비트는 뭔가요?', /정보.*단위/],
    ['큐비트는 비트와 어떻게 다른가요?', /중첩|간섭/]
  ];
  let memory = null;
  const answers = [];
  for (const [question, expected] of queries) {
    const response = language.answer(question, memory, 'qubit');
    assert.match(response.text, expected);
    assert.doesNotMatch(response.text, /현재 화면에는 아직 측정 기록이 없어요/);
    assert.ok(!response.action);
    answers.push(response.text);
    memory = response.memory;
  }
  assert.equal(new Set(answers).size, queries.length);
  const example = language.answer('그럼 예를 들어 주세요', memory, 'qubit');
  assert.match(example.text, /비트|큐비트/);
  assert.notEqual(example.text, answers.at(-1));
});

test('questions about measurements go to the live experiment', () => {
  for (const question of ['지금 측정 기록을 설명해 줘', '0000이 10번 동안 한 번도 안 나올 확률은?']) {
    assert.equal(language.answer(question, {topic: 'qubit'}, 'qubit'), null);
  }
  assert.equal(language.answer('표본 B의 13번째 글자는 맞았어요?', null, 'dna'), null);
});
