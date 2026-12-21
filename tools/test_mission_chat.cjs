'use strict';
const {strict:assert}=require('node:assert');
const path=require('node:path');
const {mountTerminalChat}=require('./test_chat_dialogues.cjs');

const dist=path.join(__dirname,'../dist');
let checks=0;
function matches(ui,q,expected){
  const text=ui.ask(q);
  assert.match(text,expected,q+' => '+text);
  assert.doesNotMatch(text,/어느 장면이 궁금|질문의 조건까지 일치|아래 질문 중 궁금한 내용|궁금한 점을 조금 더 알려/,q);
  checks++;
  return text;
}
function buttons(ui){return ui.panel().querySelectorAll('.q-tutor-prompt');}
function openPage(ui,id,context={}){
  const labs=[...Object.keys(ui.win.QPlayResearchGuides),...Object.keys(ui.win.QPlayEverydayGuides)];
  ui.win.QPlayTutor.setPage(labs.includes(id)?id:null,2,{route:id,label:id,...context});
}
for(const mobile of [false,true]){
  const ui=mountTerminalChat(dist,{mobile});
  const w=ui.win, missions=[['bakery',w.QPlayMissionBakery],['forensics',w.QPlayMissionForensics]];
  openPage(ui,'home',{label:'체험실 홈'});
  w.QPlayTutor.open();
  for(const [,pack] of missions)assert.ok(buttons(ui).some(b=>b.textContent===pack.prompts[0]));
  for(const [id,pack] of missions){
    const rows=w.QPlayQuestions.search('',id);
    assert.equal(rows.length,pack.entries.length);
    for(const row of rows) {
      const ko=row.q, en=w.QPlayEnglish.forms(row)[0];
      const koAnswer=w.QPlayMissionTutor.answer(ko,{context:{route:'home'}}),
        enAnswer=w.QPlayMissionTutor.answer(en,{context:{route:'home'}});
      assert.equal(enAnswer.memory.missionEntry,koAnswer.memory.missionEntry,en);
      assert.equal(enAnswer.memory.missionArea,id,en);
      assert.match(enAnswer.text,/[가-힣]/u,en);
      assert.equal(enAnswer.text,koAnswer.text,en+' / '+ko);
      assert.equal(ui.ask(ko),koAnswer.text,ko);
      assert.equal(ui.ask(en),enAnswer.text,en);
      checks+=3;
    }
  }
  matches(ui,'빵집에서 15분 배치를 왜 찾는 거예요?',/15분/);
  matches(ui,'양자감식반에서 두 상자를 어떻게 구별해요?',/방향|측정|축/);
  matches(ui,'What happens when I rotate the detector to 90 degrees?',/90°/);
  matches(ui,'그럼 여섯 번으로 확정할 수 있어요?',/확정|판단|가능|보류/);
  matches(ui,'빵 굽다 말고 서버가 나오는 이유가 뭐죠?',/노드|서버/);
  matches(ui,'Why does the bakery turn into a server room?',/노드|서버/);
  const next=buttons(ui)[0].textContent;
  const expected=w.QPlayMissionTutor.answer(next,{context:{route:'bakery'}});
  assert.ok(expected?.memory.missionEntry,next);
  buttons(ui)[0].click();
  assert.match(ui.panel().querySelectorAll('.q-tutor-answer').at(-1).textContent,/[가-힣]{2}/u);
  matches(ui,'What is quantum tunneling?',/장벽/);
  matches(ui,'예시를 알려주세요',/터널|탐침/);
  ui.reset();
  assert.equal(w.QPlayMissionTutor.answer('왜요?',{context:{route:'home'}}),null);

  const live={mode:'hpc',observation:{prediction:'final',mid:{shots:200,hits:12},final:{shots:100,hits:23}}};
  openPage(ui,'bakery',{bakery:()=>live});
  matches(ui,'내 측정 기록을 읽어 주세요',/200회 중 12회.*100회 중 23회/u);
  matches(ui,'그러면 4096번 하면 매번 정답이 나오나요?',/확률|빈도/);
  live.observation.final={shots:300,hits:61};
  matches(ui,'How many successful shots have I measured?',/300회 중 61회/);
  matches(ui,'이론값을 아는데 왜 또 뽑나요?',/빈도|추출|관측/);
  matches(ui,'양자 터널링이 뭐예요?',/장벽/);
  matches(ui,'예시를 알려주세요',/터널|탐침/);

  w.QPlayForensics={current:()=>({box:'B',angle:61,remaining:5,
    records:[{box:'A',angle:77,outcome:'-'}],verdict:null})};
  openPage(ui,'forensics');
  ui.reset();
  matches(ui,'지금 내 감식 기록을 읽어 주세요.',/남은 기회 5회.*B 상자 · 61°.*A 상자 · 77° · −/);
  matches(ui,'Which box is the coherent one?',/판정|제출|기록/);
  matches(ui,'양자 터널링이 뭐예요?',/장벽/);
  matches(ui,'What is quantum entanglement?',/얽힘|상태/);
  assert.ok(!ui.panel().querySelectorAll('.q-tutor-answer').at(-1).textContent.includes('상자'));
  openPage(ui,'home',{label:'체험실 홈'});
  const offpage=matches(ui,'양자감식반에서 내 감식 기록을 읽어 주세요',/감식실을 열어/);
  assert.doesNotMatch(offpage,/77°|61°/);
  matches(ui,'빵집에서 내가 몇 번 성공했지?',/측정 화면|서버실/);
  ui.reset();
  assert.ok(!/오븐|수첩|빵집|감식실/.test(ui.ask('왜요?')));

  for(const [id,guide] of Object.entries({...w.QPlayResearchGuides,...w.QPlayEverydayGuides})){
    const host=ui.doc.createElement('div');
    ui.doc.body.append(host);
    w.QPlayTutor.mount(host,{id,prompts:['큐비트는 뭐예요?'],describe:()=>id,answer:()=>null});
    openPage(ui,id);
    assert.equal(ui.ask('What do I do here?'),guide.question+' '+guide.action,id);
    assert.equal(ui.ask('How should I interpret the results?'),guide.reading+' '+guide.takeaway,id);
    assert.equal(ui.ask('Why use quantum here?'),guide.takeaway,id);
    matches(ui,'이 실험의 목표는 뭐예요?',/./);
    matches(ui,'여기서 양자의 이점은 뭐예요?',/./);
    checks+=3;
  }
  const everyday=[
    ['solar','그러면 손실은 왜 생겨요?'],['solar','Where is the energy lost?'],
    ['solar','Why use two layers?'],['led','필터에서 손실이 생기는 까닭은?'],
    ['camera','얼룩이 왜 남아요?'],['polar','도청은 잡음과 구분되나요?']
  ];
  for(const [id,q] of everyday){
    openPage(ui,id);
    matches(ui,'Why use quantum here?',/./);
    const expected=w.QPlayEverydayFollowup(id,q);
    assert.ok(expected,q);
    assert.equal(ui.ask(q),expected,q);
    checks++;
  }
  openPage(ui,'home',{label:'체험실 홈'});
  matches(ui,'Why does the bakery turn into a server room?',/노드|서버/);
  openPage(ui,'qubit');
  openPage(ui,'home',{label:'체험실 홈'});
  assert.ok(!/오븐|노드|15분/.test(ui.ask('왜요?')));
  ui.reset();
  matches(ui,'큐비트에 H를 건 다음에 중간에 X 기준으로 읽고 되감아도 되나요?',/X축으로 읽으면 항상 \+.*0이 나옵니다/);
  matches(ui,'플러스 상태인 큐비트를 중간에 Y로 측정하고 H로 되돌리면?',/Y축.*반반/);
  matches(ui,'고유상태로 준비한 큐비트도 중간에 읽고 되돌리나요?',/고유상태.*같은 상태/);
  for(const question of ['두 큐비트를 중간에 하나만 측정하고 되감으면?', '큐비트 판독 오류가 있으면 중간 측정 결과를 어떻게 보정해요?']) {
    assert.equal(w.QPlayLabIntents.misconception(question,null,'qubit'),null,question);
  }
  const oldQuestion='중첩 판별용 큐비트를 먼저 0·1로 읽고 나서 H를 걸면 될까요?';
  const row=w.QPlayDeep.exact(oldQuestion);
  assert.equal(ui.ask(row.q),row.a);
  checks+=3;
}
console.log('3D 체험과 12개 실험의 챗봇 대화·질문 찾기 검증 '+checks+'개 통과');
