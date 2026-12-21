'use strict';

const assert = require('node:assert/strict');
const path = require('node:path');
const {mountTerminalChat} = require('./test_chat_dialogues.cjs');

const {win,ask,reset} = mountTerminalChat(path.resolve(__dirname,'../dist'));
const resolve = q => win.QPlayTermMatcher.resolve(q);
const topic = id => win.QPlayQuantumTopics.find(t => t.id === id);
const matches = (...args) => {
  const [question,...cues] = args;
  const actual = ask(question);
  for (const cue of cues) assert.match(actual,cue,question+' → '+actual);
  return actual;
};
const sameIds = (q,...ids) => assert.deepEqual(Array.from(resolve(q).ids),ids,q);

// Names can overlap. Use original offsets, longest phrases and whole Latin
// words, permitting Korean particles and two subjects in the same question.
sameIds('비교할 것은 ＱＰＵ와 quantum computing이에요','qpu','computing');
sameIds('양자계산기와양자계산은 달라요?','computer','computing');
sameIds('양자계산기로 수행하는 양자 계산','computer','computing');
sameIds('prequantum computing');
sameIds('quantum computingXYZ');
sameIds('superspinning');
sameIds('QPU200');
sameIds('양자 연산자');
const phrase = '먼저 ＱＰＵ와 Quantum Computation을 비교해요';
const match = resolve(phrase);
assert.deepEqual(Array.from(match.mentions,m => phrase.slice(m.start,m.end)),['ＱＰＵ','Quantum Computation']);
assert.match(match.text,/먼저 양자 프로세서와 양자 컴퓨팅을 비교해요/u);

// Original authored texts retain precedence, even for synonyms that could
// match an introductory lesson. Multi-turn answers keep the actual subject.
const original = '양자 컴퓨터와 양자 컴퓨팅은 어떻게 달라요?';
assert.equal(ask(original),win.QPlayFaq.exact(original,[]).text);
matches('둘의 차이 예시를 알려줘',/노트북|시뮬/,/칩|장치/);
reset();
matches('퀀텀 컴퓨테이션이라는 말은 어떤 뜻인가요?',/큐비트|양자 상태/,/간섭|상쇄|게이트|회로/);
matches('그럼 전부 더 빨리 계산할 수 있어요?',/문제|조건/,/비용|시간|횟수/);
matches('양자 컴퓨터도 결국 같은 말인가요?',/장치|기계/,/방식|방법/);
reset();
matches('양자 연산과 양자 컴퓨팅은 뭐가 달라요?',/한 단계|상태.*변화/,/계산 방식/);
reset();
matches('양자 계산기랑 양자식 계산은 같은 뜻인가요?',/장치|기계/,/방식|방법/);
reset();
matches('quantum processors란 무슨 뜻인가요?',/QPU|프로세서|처리 장치/,/큐비트/);
reset();
matches('어디에 퀀텀 컴퓨팅을 활용할 수 있어요?',/분자|탐색|에너지|연구|후보/);
reset();
matches('QUANTUM-COMPUTING은 계산을 어떻게 해?',/측정/,/회로|입력/);
reset();
matches('양자컴퓨터는 뭔지 알겠는데 양자컴퓨팅은 무슨 뜻이에요?',/양자 컴퓨팅은/,/방식/);
reset();
matches('양자컴퓨터의 에러 정정은 어떤 방식인가요?',/논리|부호|오류/);
reset();
matches('양자컴퓨팅에서 쓰는 머신 러닝이 뭐야?',/데이터|학습/,/특징|커널|회로/);
reset();
matches('양자 입양 절차를 알려 주세요',/입양/,/범위/);
reset();
for (const term of ['양자 컴퓨터','양자 간섭','양자 게이트']) {
  const m = resolve(term).mentions[0];
  assert.equal(ask(term+'이란 어떤 뜻인가요?'),m.definition || topic(m.id).definition,term);
}
console.log('Term-variant chat regression passed');
