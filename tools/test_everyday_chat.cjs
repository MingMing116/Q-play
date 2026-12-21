'use strict';
const assert=require('node:assert/strict');
const path=require('node:path');
const {mountTerminalChat}=require('./test_chat_dialogues.cjs');
const dist=path.resolve(__dirname,'../dist');
const heldOut=[
  [['선편광과 선글라스가 60도일 때 광자 200개 중 평균 몇 개가 통과하죠?',/평균 50개/],
   ['각도만 30도로 바꿀게요',/평균 150개/],['그럼 정확히 150개가 나오는 건가요?',/200개를 보내면.*기댓값은 150개.*보장되지는/s],
   ['꼭 150개가 나와요?',/기댓값은 150개.*보장되지는/s],['그럼 매번 150개인가요?',/기댓값은 150개.*보장되지는/s],
   ['150개를 보내면요?',/150개를 독립적으로 보낸다고 보면 평균 112\.5개/s],
   ['그럼 정확히 111개가 나올 확률은 얼마죠?',/150개를 보내면.*기댓값은 112.5개.*111개가 통과할 확률은/s]],
  [['선글라스의 축이 선편광과 60도예요. 광자 240개면 몇 개가 통과하죠?',/60도.*25%.*평균 60개/s],['그러면 30도로 바꿀게요',/75%.*평균 180개/s],['같은 조건인데 하나도 통과하지 않을 확률은?',/전부 차단될 확률/]],
  [['카메라 픽셀 하나가 평균 광전자 225개를 모으면 상대 잡음은 몇 퍼센트야?',/6\.667%/],['그럼 평균 625개로 하면요?',/4%/]],
  [['야간 카메라로 한 장에 평균 4개의 광전자를 모아 9장을 합치면 표준편차는 몇 개예요?',/약 6개/],['그럼 16장이라면요?',/약 8개/]],
  [['파장 1200 nm를 실리콘 태양전지에 비췄을 때 전하쌍을 만들 수 있어요?',/1\.12.*모자라/s],['그럼 730 nm라면?',/도달/]],
  [['LED의 외부 양자효율이 30%이고 전자 123개를 주입하면 광자가 몇 개 나오죠?',/36\.9개/],['15%로 바꾼다면?',/18\.45개/]],
  [['편광 선글라스의 축이 입사 선편광과 90도이고 광자 25개를 보내면 하나도 통과하지 않을 확률은 얼마인가요?',/100%입니다/],['그럼 0도라면요?',/0%입니다/]],
  [['파장 500 nm인 빛을 띠틈 1.5 eV 태양전지에 비추면 넘치는 에너지는 얼마야?',/0\.98/]],
  [['야간 카메라가 밀리초당 평균 0.1개의 광전자를 모으고 10 ms 노출하면 하나도 기록되지 않을 확률은?',/36\.788%/]],
  [['양자 회로가 뭐죠? 한두 문장만요.',/조작.*순서/s],['태양전지와 LED가 서로 반대로 일하나요?',/LED.*태양전지/s],['다시 처음 이야기로 돌아가 볼래요?',/조작.*순서/s]],
  [['촬영한 뒤 밝게 편집하면 없는 광자 정보까지 되살아나요?',/새로.*광자|광자.*없|기록한.*픽셀/s]],
  [['밝게 켜면 빨간 LED가 파랑이 되는 거야?',/빨강.*파랑|빨강으로/s],['그럼 광자 하나가 더 세지는 거야?',/에너지.*초당/s]],
  [['편광 선글라스에서 빛 절반이 통과하는 이유랑, 카메라에서 밤 사진이 거칠어지는 이유를 함께 설명해 줘요.',/45도.*픽셀|45도.*광자 샷/s]],
  [['45도 편광판 하나로 미세먼지 농도도 알 수 있어요?',/농도/,/교정|보정|기준|농도계/]]
];
const sum={conditions:0,dialogues:0,turns:0,heldOutDialogues:0,heldOutTurns:0};
const failures=[];
for(const mobile of [false,true]){
  const ui=mountTerminalChat(dist,{mobile}),deep=ui.win.QPlayDeep;
  const topics=new Map([...ui.win.QPlayAtlasTopics].map(x=>[x.id,x]));
  const cards=[...ui.win.QPlayEverydayCalc.catalogue()];
  if(!mobile){
    const all=ui.win.QPlayQuestions.search('','');
    const clean=q=>q.normalize('NFKC').toLowerCase().replace(/[\s?!？。]+/gu,'');
    assert.equal(new Set(all.map(r=>clean(r.q))).size,all.length);
    assert.ok(all.length>=33248);
    assert.ok(cards.length>=20000);
    assert.equal(new Set(cards.map(x=>x.q)).size,cards.length);
    sum.concepts=all.filter(x=>x.concept).length;sum.worked=all.length-sum.concepts;sum.total=all.length;
    for(const r of cards){
      const row=deep.exact(r.q);
      assert.ok(row && row.q===r.q && row.a && !/NaN|Infinity|undefined/.test(row.a),r.q);
      assert.equal(deep.byId(row.id).a,row.a);
      assert.ok(topics.has(row.topic) && deep.sources(row).length>0,row.id);
      assert.ok(Object.keys(row.next).every(intent=>deep.byId(row.next[intent])),'broken link '+row.id);
      sum.conditions++;
    }
  }
  for(let i=mobile?47:0;i<cards.length;i+=113){
    ui.reset();const start=deep.exact(cards[i].q);sum.dialogues++;
    assert.equal(ui.ask(start.q),start.a);sum.turns++;
    const changed=deep.byId(start.next.change);
    assert.equal(ui.ask('다른 조건에서는요?'),changed.a);sum.turns++;
    const concepts=deep.byId(changed.next.why);
    assert.equal(ui.ask('왜 그런가요?'),concepts.a);sum.turns++;
    assert.equal(ui.ask('처음 질문으로 돌아가 줘'),start.a);sum.turns++;
  }
  for(const chain of heldOut){
    ui.reset();sum.heldOutDialogues++;
    for(const [q,...requirements] of chain){
      const a=ui.ask(q);sum.heldOutTurns++;
      if(!requirements.every(r=>r.test(a)))failures.push({mobile,q,a});
    }
  }
}
console.log(JSON.stringify({...sum,failures},null,2));
if(failures.length)process.exitCode=1;
