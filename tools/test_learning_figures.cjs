'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const dist = path.resolve(__dirname, '../dist');
const context = vm.createContext({window:{}});
for (const file of ['catalog', 'learn']) {
  vm.runInContext(fs.readFileSync(path.join(dist, file + '.js'), 'utf8'), context);
}
const {render, renderStatic, chapters} = context.window.QPlayLearn;
const pictures = /<figure class="learn-visual">[\s\S]*?<\/figure>/g;

function checkImage(tag, attr) {
  const file = tag.match(new RegExp(' ' + attr + '="([^"]+)"'))[1];
  const data = fs.readFileSync(path.join(dist, file));
  assert.equal(data.toString('ascii', 8, 12), 'WEBP');
  assert.equal(data.toString('ascii', 12, 16), 'VP8L');
  const packed = data.readUInt32LE(21);
  assert.equal(Number(tag.match(/ width="(\d+)"/)[1]), (packed & 0x3fff) + 1);
  assert.equal(Number(tag.match(/ height="(\d+)"/)[1]), ((packed >>> 14) & 0x3fff) + 1);
  return file;
}

test('each chapter embeds the same accessible diagram and responsive sources in both readers', () => {
  const staticFigures = renderStatic().match(pictures);
  assert.equal(staticFigures.length, chapters.length);
  const assets = new Set();
  chapters.forEach(({slug}, index) => {
    const root = {innerHTML:'', querySelector: () => null};
    render(root, slug);
    const [figure] = root.innerHTML.match(pictures);
    assert.equal(figure, staticFigures[index], slug);
    const img = figure.match(/<img\b[^>]+>/)[0];
    const small = figure.match(/<source\b[^>]+>/)[0];
    const alt = img.match(/alt="([^"]+)"/)[1];
    assert.ok(alt.length > 35 && /[가-힣]/u.test(alt), slug);
    assert.match(figure, /<figcaption><strong>[^<]+<\/strong><p>[^<]+<\/p><\/figcaption>/);
    assets.add(checkImage(img, 'src'));
    assets.add(checkImage(small, 'srcset'));
  });
  assert.equal(assets.size, chapters.length * 2);
});

test('English study questions retain the givens and reuse the full Korean lesson answer', () => {
  const {koreanQuestionForEnglish, matchTutorQuestion} = context.window.QPlayLearn;
  const question = 'A circuit that should always return 0 gave 18 ones in 1,000 readings. Will taking more shots bring the readout error rate down to 0%?';
  const original = koreanQuestionForEnglish(question);
  assert.match(original, /18개/);
  assert.deepEqual(matchTutorQuestion(question), matchTutorQuestion(original));
  assert.equal(koreanQuestionForEnglish(question.replace('18 ones', '180 ones')), null);
});

test('concepts stand alone and each article ends with one optional experiment', () => {
  const labNames = context.window.QPlayCatalog.map(item => item.title);
  for (const {slug} of chapters) {
    const root = {innerHTML:'', querySelector: () => null};
    const {chat} = render(root, slug);
    const article = root.innerHTML.match(/<article\b[\s\S]*?<\/article>/)[0];
    const [reading, connection] = article.split('<aside class="learn-to-lab"');
    assert.ok(reading.includes('스스로 확인하기') && reading.includes('수식과 출처'), slug);
    assert.ok(labNames.every(title => !reading.includes(title)), slug);
    assert.equal((connection.match(/class="learn-lab-link"/g) || []).length, 1, slug);
    assert.equal(context.window.QPlayLearn.matchTutorQuestion(chat.question).text, chat.answer);
  }
});

test('general questions and earlier applied questions each return their own bilingual explanation', () => {
  const {matchTutorQuestion} = context.window.QPlayLearn;
  const checks = [
    ['If one candidate is sampled most often by QAOA, does that alone prove that it is optimal?', /목적함수/, /수확량/],
    ["In the maize trial the circuit picked one combination most often. Will it also predict next year's yield most accurately?", /수확량/, /목적함수/],
    ['If the quantum fidelity kernel of two inputs equals 1, must they have the same true class label?', /분류/, /개화/],
    ['I first predicted flowering using winter cold, then added spring warmth. What should I compare to find out whether the spring data helped?', /관측일/, /같은 물리적 상태/]
  ];
  for (const [question, expected, otherContext] of checks) {
    const answer = matchTutorQuestion(question);
    const original = context.window.QPlayLearn.koreanQuestionForEnglish(question);
    assert.deepEqual(answer, matchTutorQuestion(original));
    assert.match(answer.text, expected);
    assert.doesNotMatch(answer.text, otherContext);
  }
});

test('a learner can paste a complete self-check into the chatbot and keep its givens', () => {
  const {mountTerminalChat} = require('./test_chat_dialogues.cjs');
  const ui = mountTerminalChat(dist);
  const question = 'I measured a 50/50 qubit 20 times and got 0 nine times. Did the theoretical probability of 0 change?';
  const expected = context.window.QPlayLearn.matchTutorQuestion(question).text;
  assert.equal(ui.ask(question), expected);
  ui.reset();
  assert.equal(ui.ask(context.window.QPlayLearn.koreanQuestionForEnglish(question)), expected);
});
