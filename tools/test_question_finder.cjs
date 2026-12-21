'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const {mountTerminalChat} = require('./test_chat_dialogues.cjs');
const dist = path.resolve(__dirname,'../dist');

test('Every registered term can lead a learner to its subject in the question finder',()=>{
  const {win}=mountTerminalChat(dist);
  for(const {id,canonical,aliases} of win.QPlayTermVariants.records) {
    for(const term of new Set([canonical,...aliases])) {
      assert.equal(win.QPlayQuestions.search(term,'','concept')[0]?.topic,id,term);
    }
  }
});

test('Translated and inflected terms find the right subject and a clickable answer',()=>{
  const {panel,win} = mountTerminalChat(dist);
  const search=(query,subject='')=>win.QPlayQuestions.search(query,subject,'concept');
  for(const [query,topic] of [
    ['양자컴퓨터','computer'],['quantum computers','computer'],
    ['양자컴퓨팅','computing'],['퀀텀 컴퓨팅의 뜻','computing'],
    ['quantum computation은 뭐예요?','computing'],['양자컴퓨팅은 무슨 뜻이에요?','computing'],
    ['quantum processor','qpu'],['양자 컴퓨팅 우위','advantage'],
    ['양자 얽힘','entanglement'],['quantum entanglement','entanglement']
  ]) assert.equal(search(query)[0]?.topic,topic,query);

  for(const query of ['quantum computer vs quantum computing','양자 계산기랑 양자 계산의 차이']) {
    const comparison=search(query)[0];
    assert.ok(comparison?.q.includes('컴퓨터') && comparison.q.includes('컴퓨팅'),query);
  }
  const practical=search('quantum computing 활용')[0];
  assert.equal(practical?.topic,'computing');
  assert.match(practical.q,/어디|활용/);
  assert.match(search('global phase')[0].q,/전체 위상|전역 위상/);
  assert.match(search('constructive interference')[0].q,/보강 간섭/);
  assert.equal(search('polarization과 polarizer의 차이')[0].q,'편광과 편광자는 어떻게 다른가요?');
  assert.ok(search('퀀텀 컴퓨팅','computing').every(row=>row.topic==='computing'));
  win.QPlayTutor.open();
  const ui=panel(), toggle=ui.querySelector('.q-find-toggle');
  toggle.click();
  const view=ui.querySelector('.q-find-view'), query=view.querySelector('input');
  query.value='quantum computation은 뭐예요?';
  query.dispatchEvent(new Event('input'));
  const entry=view.querySelector('.q-find-result');
  const question=entry.querySelector('.q-find-question').textContent;
  const faq=win.QPlayFaqIntro.computing.qas.find(row=>row.q===question);
  assert.ok(faq,'first search result is an authored computing question');
  entry.click();
  assert.equal(view.hidden,true);
  assert.ok(ui.querySelectorAll('.q-tutor-answer').at(-1).textContent.includes(faq.a));
});

for (const mobile of [true,false]) {
  test('Browse a subject, submit a result, and resume chatting on '+(mobile?'mobile':'desktop'),()=>{
    const {panel,win,ask} = mountTerminalChat(dist,{mobile});
    win.QPlayTutor.open();
    const ui = panel();
    const toggle = ui.querySelector('.q-find-toggle');
    const view = ui.querySelector('.q-find-view');
    assert.equal(ui.querySelectorAll('.q-find-toggle').length,1);
    toggle.click();
    assert.equal(view.hidden,false);
    const questions = win.QPlayQuestions.search('','');
    assert.ok(questions.length>=10000 && new Set(questions.map(q=>q.q)).size===questions.length);
    const select = view.querySelector('select');
    const kinds = view.querySelector('.q-find-kind');
    kinds.value='concept';kinds.dispatchEvent(new Event('change'));
    const conceptual=win.QPlayQuestions.search('','','concept');
    assert.ok(conceptual.length>1000 && conceptual.length<questions.length && conceptual.every(q=>q.concept));
    kinds.value='';kinds.dispatchEvent(new Event('change'));
    select.value = 'at_qft';
    select.dispatchEvent(new Event('change'));
    const query = view.querySelector('input');
    query.value = '존재하지않는문답검색문구';
    query.dispatchEvent(new Event('input'));
    assert.equal(view.querySelectorAll('.q-find-result').length,0);
    query.value = '';
    query.dispatchEvent(new Event('input'));
    const next = view.querySelectorAll('.q-find-page')[1];
    assert.equal(next.disabled,false);
    const first = view.querySelector('.q-find-question').textContent;
    next.click();
    assert.notEqual(view.querySelector('.q-find-question').textContent,first);
    const entry = view.querySelector('.q-find-result');
    const question = entry.querySelector('.q-find-question').textContent;
    entry.click();
    const reply = ui.querySelectorAll('.q-tutor-answer').at(-1).textContent;
    assert.equal(reply,win.QPlayDeep.exact(question).a);
    assert.equal(view.hidden,true);
    assert.equal(ui.querySelector('form').hidden,false);
    assert.match(ask('빛의 파장이 532 nm면 광자 하나의 에너지는 몇 eV야?'),/2\.3305/);
    assert.match(ask('그럼 635 nm면?'),/1\.9525/);
    assert.match(ask('같은 조건에서 진동수는?'),/472\.11/);
  });
}
