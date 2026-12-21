'use strict';

const assert = require('node:assert/strict');
const path = require('node:path');
const {mountTerminalChat} = require('./test_chat_dialogues.cjs');

const dist = path.resolve(process.argv[2] || path.join(__dirname, '../dist'));
const genericFallback = /궁금한 점을 조금 더|떠올린 장면이나 낯선 단어|질문의 조건을 조금 더|질문의 조건까지 일치하는|어느 장면이 궁금/u;
const overviewSubjects = [/양자/u, /실험|체험/u, /빵집|감식반|큐비트|개념 학습|개념을 배우/u];
let checked = 0;
const failures = [];

function check(label, operation) {
  try {
    operation();
    checked++;
  } catch (error) {
    failures.push(label + '\n' + error.message);
  }
}

function lastTurn(ui) {
  return ui.panel().querySelectorAll('.q-tutor-turn').at(-1);
}

function verifyTurn(ui, patterns, destination) {
  const turn = lastTurn(ui);
  assert.ok(turn, 'Expected a visible reply in the submitted conversation.');
  const reply = turn.querySelector('.q-tutor-answer').textContent;
  assert.doesNotMatch(reply, genericFallback);
  for (const pattern of patterns) assert.match(reply, pattern);
  if (destination) {
    const links = turn.querySelectorAll('.q-tutor-link').map(node => node.href);
    assert.ok(links.some(href => destination.test(href)),
      'Expected a visible link matching ' + destination + '. Got ' + JSON.stringify(links) + '. Answer: ' + reply);
  }
}

function switchPage(ui, route) {
  const labels = {home:'체험실 홈', qubit:'1~4큐비트 실험대 · 2단계', bakery:'3D 빵집', learn:'개념 학습'};
  ui.win.QPlayTutor.setPage(route === 'qubit' ? route : null, 2, {route, label:labels[route] || route});
}

const reportedQuestions = [
  '이 웹페이지는 뭘하는건가요?',
  '이 사이트에서는 뭘할수있나요?',
  '내가 할 수 있는건 어떤 것이 있나요?'
];

const firstVisit = [
  ['Q-play가 어떤 곳인지 설명해 주세요.', overviewSubjects],
  ['여기서뭘할수있어요?', overviewSubjects],
  ['What is this website for?', overviewSubjects],
  ['What can I do here?', overviewSubjects],
  ['What is the point of this webpage?', overviewSubjects],
  ['여기 와서 뭘 하면 돼요?', [/실험|체험|빵집/u]],
  ['양자를 처음 접하는데 뭐부터 해보면 좋을까요?', [/빵집|기초|큐비트|입문/u], /^#(?:bakery|qubit(?:\/[123])?|intro|learn)/u],
  ['생활 속 사례로 체험하고 싶어요.', [/편광|선글라스|카메라|태양전지|LED/u], /^#(?:experiments\/everyday|polar|camera|solar|led)/u],
  ['연구 노트는 어디에서 읽어요?', [/연구|출처|근거/u], /^#notes/u],
  ['실험 말고 개념을 글로 공부하고 싶어요.', [/개념|기초|학습/u], /^#learn/u],
  ['Where can I watch the intro video?', [/영상/u], /^#intro$/u],
  ['인터넷 없이도 이용할 수 있을까요?', [/오프라인|인터넷 없이/u, /HTML|파일|내려받|다운로드/u], /^#guide$/u],
  ['Can I download Q-play and run it offline?', [/오프라인|인터넷 없이/u, /HTML|파일/u], /^#guide$/u],
  ['영어로 질문해도 돼요?', [/영어/u, /한국어|한글/u]],
  ['질문 찾기는 어디에 있나요?', [/질문 찾기|질문찾기/u]],
  ['3D 체험에는 뭐가 있어요?', [/빵집/u, /감식반/u]],
  ['실험 목록은 어디 있나요?', [/체험|실험/u], /^#experiments/u],
  ['진행 상황은 어디에 표시되나요?', [/완료|기록|진행/u]],
  ['실험한 기록은 다음에도 남아요?', [/기기|브라우저|저장|완료/u], /^#(?:experiments|guide)/u],
  ['Can I use Q-play on my phone?', [/휴대폰|스마트폰|모바일|휴대전화/u]]
];

for (const mobile of [false, true]) {
  const mode = mobile ? 'mobile' : 'desktop';
  const ui = mountTerminalChat(dist, {mobile});
  switchPage(ui, 'home');
  ui.win.QPlayTutor.open();
  // Keep the exact three-turn transcript. Test both early and repeated fallbacks.
  for (const question of reportedQuestions) {
    check(mode + ' reported: ' + question, () => {
      ui.ask(question);
      verifyTurn(ui, overviewSubjects);
    });
  }
  for (const [question, patterns, destination] of firstVisit) {
    check(mode + ' first visit: ' + question, () => {
      ui.reset();
      ui.ask(question);
      verifyTurn(ui, patterns, destination);
    });
  }

  check(mode + ' visible home starter and follow-up button', () => {
    ui.reset();
    const prompts = () => ui.panel().querySelectorAll('.q-tutor-prompt');
    const starter = prompts().find(button => /사이트|Q-play|큐플레이|웹페이지/iu.test(button.textContent));
    assert.ok(starter, 'The home welcome screen should offer a site-orientation question.');
    starter.click();
    verifyTurn(ui, overviewSubjects);
    const next = prompts().find(button => button.textContent !== starter.textContent);
    assert.ok(next, 'Expected a concrete next question after introducing the site.');
    next.click();
    assert.equal(lastTurn(ui).querySelector('.q-tutor-question').textContent, next.textContent);
    verifyTurn(ui, [/[가-힣]/u]);
  });

  check(mode + ' finder selection responds to English and Korean', () => {
    const rows = ui.win.QPlayQuestions.search('', 'site-guide');
    assert.ok(rows.length >= 8, 'Expected coverage of multiple distinct areas of the site.');
    const row = rows.find(candidate => /이 사이트|이 웹페이지|뭘 할|무엇을 할|어떤 곳|뭘 하는|어떤 사이트/u.test(candidate.q));
    assert.ok(row, 'Expected a site orientation question in the finder.');
    const english = ui.win.QPlayEnglish.forms(row)[0];
    assert.match(english, /[a-z]/iu);
    const koReply = ui.ask(row.q);
    verifyTurn(ui, overviewSubjects);
    assert.equal(ui.ask(english), koReply, row.q + ' / ' + english);
    ui.panel().querySelector('.q-find-toggle').click();
    const finder = ui.panel().querySelector('.q-find-view');
    const language = finder.querySelector('.q-find-lang');
    language.value = 'ko';
    language.dispatchEvent(new ui.win.Event('change'));
    const subject = finder.querySelector('.q-find-topic');
    subject.value = 'site-guide';
    subject.dispatchEvent(new ui.win.Event('change'));
    const result = finder.querySelector('.q-find-result');
    const displayed = result.querySelector('.q-find-question').textContent;
    assert.ok(rows.some(entry => entry.q.endsWith(displayed)), displayed);
    result.click();
    assert.equal(lastTurn(ui).querySelector('.q-tutor-question').textContent, displayed);
    verifyTurn(ui, [/[가-힣]/u]);
  });

  // Every orientation item shown in Korean or English should navigate to the
  // same local destination and produce the same explanation on a clean turn.
  for (const row of ui.win.QPlayQuestions.search('', 'site-guide')) {
    check(mode + ' bilingual finder row: ' + row.q, () => {
      ui.reset();
      const koReply = ui.ask(row.q);
      verifyTurn(ui, [/[가-힣]/u], /^#[a-z]+/u);
      const hrefs = lastTurn(ui).querySelectorAll('.q-tutor-link').map(link => link.href);
      ui.reset();
      assert.equal(ui.ask(ui.win.QPlayEnglish.forms(row)[0]), koReply);
      assert.deepEqual(lastTurn(ui).querySelectorAll('.q-tutor-link').map(link => link.href), hrefs);
    });
  }

  check(mode + ' contextual navigation', () => {
    ui.reset();
    ui.ask('인터넷 없이 이용하는 방법이 있나요?');
    verifyTurn(ui, [/오프라인|인터넷 없이/u], /^#guide$/u);
    ui.ask('거기로 어떻게 가요?');
    verifyTurn(ui, [/안내|오프라인|다운로드|HTML/u], /^#guide$/u);
    ui.ask('What is quantum interference?');
    verifyTurn(ui, [/간섭/u, /상쇄|합쳐|강해|진폭|위상/u]);
    assert.doesNotMatch(lastTurn(ui).querySelector('.q-tutor-answer').textContent, /다운로드|체험실 소개/u);
  });

  check(mode + ' active mission/experiment and return home', () => {
    switchPage(ui, 'bakery');
    ui.ask('What do I do here?');
    verifyTurn(ui, [/빵|오븐|배치/u]);
    ui.ask('What can I do here?');
    verifyTurn(ui, [/빵|오븐|배치/u]);
    const host = ui.doc.createElement('div');
    ui.doc.body.append(host);
    ui.win.QPlayTutor.mount(host,{id:'qubit', prompts:['큐비트는 뭐예요?'], describe:()=>'큐비트', answer:()=>null});
    switchPage(ui, 'qubit');
    ui.ask('What do I do here?');
    verifyTurn(ui, [/큐비트/u, /측정|부호|간섭/u]);
    ui.ask('내가 할 수 있는건 어떤 것이 있나요?');
    verifyTurn(ui, [/큐비트/u, /측정|부호|간섭/u]);
    switchPage(ui, 'home');
    ui.ask('What can I do here?');
    verifyTurn(ui, overviewSubjects);
    ui.reset();
    ui.ask('양자 간섭이란 무엇인가요?');
    verifyTurn(ui, [/간섭/u, /상쇄|합쳐|강해|진폭|위상/u]);
  });
}

if (failures.length) {
  console.error(failures.join('\n\n'));
  process.exitCode = 1;
}
console.log('Site orientation chat: ' + checked + ' passed, ' + failures.length + ' failed.');
