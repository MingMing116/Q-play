'use strict';
const assert = require('node:assert/strict');
const path = require('node:path');
const {mountTerminalChat}=require('./test_chat_dialogues.cjs');
const dist=path.resolve(process.argv[2]||path.join(__dirname,'../dist'));
const base=mountTerminalChat(dist);
const {win}=base, english=win.QPlayEnglish, rows=win.QPlayQuestions.rows();
const keys=new Map(), groups=new Map();
let count=0;
for(const row of rows) {
  const forms=english.forms(row);
  assert.ok(forms.length,'No English question for '+row.q);
  for(const text of forms){
    assert.ok(english.isEnglish(text) && text.length<=800,text);
    const key=english.key(text);
    assert.ok(!keys.has(key)||keys.get(key)===row.q,'Ambiguous English: '+text);
    keys.set(key,row.q);
    assert.equal(english.equivalentQuestion(text),row.q,text);
    count++;
  }
  const group=row.kind+'-'+(row.id?.split(/[:-]/u)[0]||'faq');
  if(!groups.has(group))groups.set(group,[]);
  groups.get(group).push(row);
}
// All pairs above go to the identical Korean input. Exercise the actual chat,
// history and finder on both layouts with rows from each question family.
const sample=[...groups.values()].flatMap(g=>[g[0],g[Math.floor(g.length/2)],g.at(-1)]);
for(const mobile of [false,true]){
  const ui=mobile?mountTerminalChat(dist,{mobile}):base;
  for(const row of sample){
    ui.reset();const expected=ui.ask(row.q);
    ui.reset();assert.equal(ui.ask(english.forms(row)[0]),expected,row.q);
  }
  const interact=qs=>{ui.reset();return qs.map(q=>ui.ask(q));};
  const ko=['편광 선글라스의 축이 입사 선편광과 60도이고 광자 200개를 보내면 평균 몇 개가 통과해?', '각도만 30도로 바꿀게요','그럼 정확히 150개가 나오는 건가요?'];
  const en=['At 60 degrees, how many of 200 photons pass through an ideal polarizer?', 'What if the angle is 30 degrees?', 'Will exactly 150 photons pass?'];
  const bilingual=interact(en),original=interact(ko);
  assert.deepEqual(bilingual,original);
  assert.deepEqual(interact([en[0],ko[1],en[2]]),original);
  ui.reset();ui.win.QPlayTutor.open();
  const panel=ui.panel(),toggle=panel.querySelector('.q-find-toggle');toggle.click();
  const view=panel.querySelector('.q-find-view'),lang=view.querySelector('.q-find-lang');
  lang.value='en';lang.dispatchEvent(new Event('change'));
  const entry=view.querySelector('.q-find-result'),question=entry.querySelector('.q-find-question').textContent;
  assert.ok(english.isEnglish(question));
  entry.click();
  assert.equal(panel.querySelectorAll('.q-tutor-question').at(-1).textContent,question);
  assert.match(panel.querySelectorAll('.q-tutor-answer').at(-1).textContent,/[가-힣]/u);
}
console.log(JSON.stringify({pairedQuestions:rows.length,englishForms:count,distinctEnglish:keys.size,interfaceSamplesPerLayout:sample.length}));
