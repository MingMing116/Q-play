'use strict';

const assert = require('node:assert/strict');
const path = require('node:path');
const test = require('node:test');
const {mountTerminalChat} = require('./test_chat_dialogues.cjs');

const dist = path.resolve(__dirname, '../dist');

function openChat(mobile) {
  const chat = mountTerminalChat(dist, {mobile});
  chat.win.QPlayTutor.open();
  return chat;
}

function suggestions(chat) {
  return Array.from(chat.panel().querySelectorAll('.q-tutor-prompt'));
}

for (const mobile of [false, true]) {
  const screen = mobile ? 'mobile' : 'desktop';

  test(screen + ' selects the same follow-up by text or button', () => {
    const chat = openChat(mobile);
    const question = '측정 기준은 무엇인가요?';
    chat.ask(question);
    const options = suggestions(chat);
    assert.ok(options.length >= 2);
    options[1].click();
    const clickedAnswer = Array.from(chat.panel().querySelectorAll('.q-tutor-answer')).at(-1).textContent;

    chat.reset();
    chat.ask(question);
    assert.equal(suggestions(chat)[1].textContent, options[1].textContent);
    const typedAnswer = chat.ask('두 번째');
    assert.ok(typedAnswer.includes(clickedAnswer), 'Typing a number must follow the displayed option');
  });

  test(screen + ' offers a new entry point on a second unclear turn', () => {
    const chat = openChat(mobile);
    const firstReply = chat.ask('별구름 단추가 파란 이유를 알아요?');
    const firstOptions = suggestions(chat).map(node => node.textContent);
    const secondReply = chat.ask('그것보다 다른 쪽은요?');
    const nextOptions = suggestions(chat);
    assert.notEqual(firstReply, secondReply);
    assert.ok(nextOptions.length >= 2);
    assert.notDeepEqual(firstOptions, nextOptions.map(node => node.textContent));

    nextOptions[1].click();
    const clicked = Array.from(chat.panel().querySelectorAll('.q-tutor-answer')).at(-1).textContent;
    chat.reset();
    chat.ask('별구름 단추가 파란 이유를 알아요?');
    chat.ask('그것보다 다른 쪽은요?');
    assert.ok(chat.ask('두 번째가 궁금해요').includes(clicked));
  });

  test(screen + ' offers distinct examples and explains the latest one', () => {
    const chat = openChat(mobile);
    const definition = chat.ask('터널링이 뭐예요?');
    const first = chat.ask('다른 예를 들면?');
    const second = chat.ask('또 하나만요');
    const explanation = chat.ask('방금 내용을 쉽게 말해 줘');
    const exampleCue = /현미경|다이오드|알파|핵융합|메모리|접합/;
    assert.match(first, exampleCue);
    assert.match(second, exampleCue);
    assert.notEqual(definition, first);
    assert.notEqual(first, second);
    assert.match(explanation, /장벽|핵|전류|터널|반대편/);
    assert.notEqual(second, explanation);
  });

  test(screen + ' distinguishes a numerical follow-up from a choice', () => {
    const chat = openChat(mobile);
    assert.match(chat.ask('빛의 파장이 532 nm면 광자 하나의 에너지는 몇 eV야?'), /2\.3305/);
    assert.match(chat.ask('그럼 635 nm면?'), /1\.9525/);
    assert.match(chat.ask('같은 조건에서 진동수는?'), /472\.11/);
  });

  test(screen + ' carries the renamed DNA activity into its verification question', () => {
    const chat = openChat(mobile);
    const question = '유전형 데이터 복원 실험에서는 뭘 맞히는 거예요?';
    assert.match(chat.ask(question), /서열|빈칸|염기/);
    assert.match(chat.ask('그럼 정답은 어떻게 확인하죠?'), /모의 정답|가[린려].*정답|정답.*공개|숨[긴겨].*정답/);
    const reply = chat.ask('QuImputer는 무슨 실험이었죠?');
    assert.match(reply, /서열|빈칸|염기|유전형/);
    for (const visible of [reply, ...suggestions(chat).map(option => option.textContent)]) {
      assert.doesNotMatch(visible, /quimputer|[큐퀴]임퓨터/i);
    }
  });
}
