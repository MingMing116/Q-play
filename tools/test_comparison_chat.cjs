'use strict';
const {strict:assert}=require('node:assert');
const path=require('node:path');
const fs=require('node:fs');
const vm=require('node:vm');
const {mountTerminalChat}=require('./test_chat_dialogues.cjs');
const labs=[
  ['qubit',/위상/,/바로 측정/],['dna',/염기/,/같은 후보/],['seed',/변이/,/점수/],
  ['weather',/관측망/,/검증 오차/],['bloom',/가중치/,/가중치/],['frost',/진폭 추정/,/예산/],
  ['path',/호출/,/반복/],['maize',/다음 해/,/균등/],['polar',/눈부심/,/무편광/],
  ['led',/광원 출력/,/소비전력/],['camera',/광자 계수/,/읽기 잡음/],['solar',/띠틈/,/실리콘층/]
];
let checks=0;
function expect(ui,question,re){
  const answer=ui.ask(question);
  assert.match(answer,re,question+' => '+answer);
  checks++;
}
for(const mobile of [false,true]){
  const ui=mountTerminalChat(path.resolve(__dirname,'../dist'),{mobile});
  for(const [id,method,tie] of labs){
    const host=ui.doc.createElement('div');
    ui.doc.body.append(host);
    ui.win.QPlayTutor.mount(host,{id,greeting:'이 체험에서 궁금한 부분을 물어보세요.',prompts:['양자 터널링이 뭐예요?'],
      describe:()=>id,answer:()=>null});
    ui.win.QPlayTutor.setPage(id,1,{label:id+' 1단계',comparison:()=>null});
    expect(ui,'기존보다 뭐가 좋아요?',method);
    expect(ui,'어느 조건에서 두 방식이 비슷해요?',tie);
    expect(ui,'현재 결과만 보면요?',/2단계에서 조건/);
    let value='이번 설정의 수치 '+id+' 11.25';
    ui.win.QPlayTutor.setPage(id,2,{label:id+' 2단계',comparison:()=>({label:'두 방식 대조',text:value})});
    expect(ui,'지금 결과를 설명해 줘',new RegExp(id+' 11.25'));
    value='방금 바꾼 새 조건 '+id+' 4.75';
    expect(ui,'현재 결과만 보면요?',new RegExp(id+' 4.75'));
    expect(ui,'태양전지에서 950 nm 광자 한 개의 에너지는 얼마인가요?',/1[.]3/);
    expect(ui,'양자 터널링이 뭐예요?',/장벽|반대편/);
    ui.win.QPlayTutor.setPage(id,3,{label:id+' 3단계',comparison:()=>({label:'내가 기록한 결과',text:'마지막 승인 수치 '+id+' 5.75'})});
    expect(ui,'현재 결과만 보면요?',new RegExp(id+' 5.75'));
  }
  const checksByRoom=[
    ['qubit','고전 기록에도 표시용 비트를 남기면요?',/100%.*50%/],
    ['dna','이웃은 각 자리의 다수결을 쓰나요?',/양끝.*두 칸 조합.*여섯 조건.*0개/],
    ['seed','표시할 조합은 누가 먼저 골랐나요?',/미리 계산.*5.05종.*3.16종.*3.82종/],
    ['weather','균등 선택과 비교하면 어떤가요?',/1.005°C.*0.996°C.*0.976°C/],
    ['bloom','회전 커널을 고전 공식으로도 계산하나요?',/cos².*고전 컴퓨터.*같아요/],
    ['frost','왜 15회에서 31회로 늘리면 순서가 바뀌나요?',/11.14%.*5.06%p.*6.65%p.*31회.*63회.*9개/],
    ['path','고전도 검사한 경로를 기억하면요?',/4.50회.*3.17회/],
    ['maize','세 해 평균이 무작위보다 작나요?',/2위 B\+C.*0.926.*0.647.*0.556/],
    ['polar','렌즈가 오히려 더 눈부실 수 있나요?',/무편광.*50.*0°에서 90.*45°에서 50.*90°에서 10/]
  ];
  for(const [id,question,expected] of checksByRoom){
    ui.reset();
    ui.win.QPlayTutor.setPage(id,1,{label:id,comparison:()=>null});
    expect(ui,question,expected);
    if(id==='path') expect(ui,'그럼 후보가 3개면요?',/고전은 평균 2.00회.*회로는 2.16회/);
    if(id==='maize') expect(ui,'그럼 덥고 습한 해는요?',/2.004.*1.303.*0.902/);
    expect(ui,'어떤 수치로 비교하나요?',new RegExp('.{20,}'));
    const record={label:'새 비교표',text:id+'의 방금 저장한 결과 4.567'};
    ui.win.QPlayTutor.setPage(id,3,{label:id,comparison:()=>record});
    expect(ui,'현재 결과만 보면요?',new RegExp(id+'의 방금 저장한 결과 4.567'));
  }
  vm.runInContext(fs.readFileSync(path.resolve(__dirname,'../dist/polar-channel.js'),'utf8'),ui.win);
  let channel=true;
  ui.win.QPlayTutor.setPage('polar',2,{label:'편광',comparison:()=>channel ? {label:'광자 통신 · 공개 표본',text:'BB84 예상 2개'}:{label:'렌즈',text:'회색 50 편광 10'}});
  expect(ui,'기존 방식보다 무엇이 좋아요?',/BB84/);
  expect(ui,'현재 결과만 보면요?',/BB84 예상 2개/);
  expect(ui,'어느 조건에서 두 방식이 비슷해요?',/중간 측정이 없/);
  const polarInfo={label:'광자 통신 · 공개 표본 대조',text:'공개 8비트, 중간 확인 50.0%, 통신선 오류 5.0%. 예상 불일치는 일반 통신 0.40개, BB84 1.30개입니다. 이번에 달라진 자리는 일반 통신 0개, BB84 1개입니다.'};
  ui.win.QPlayTutor.setPage('polar',2,{label:'광자 통신',comparison:()=>polarInfo});
  expect(ui,'지금 BB84는 몇 자리가 달라지나요?',/0[.]40개.*1[.]30개.*0개.*1개/);
  expect(ui,'그럼 16개면요?',/0[.]80개.*2[.]60개/);
  polarInfo.channel={size:8,read:.5,noise:.05};
  expect(ui,'통신선 오류율이 0%면요?',/16비트.*0[.]00개.*2[.]00개/);
  expect(ui,'현재 결과만 보면요?',/0[.]40개.*1[.]30개/);
  ui.win.QPlayTutor.setPage('polar',2,{label:'편광',comparison:()=>channel ? polarInfo : {label:'렌즈',text:'회색 50 편광 10'}});
  channel=false;
  expect(ui,'기존 방식보다 무엇이 좋아요?',/눈부심/);
  ui.win.QPlayTutor.setPage(null,0,{label:'체험실 홈'});
  ui.reset();
  expect(ui,'LED 실험에서 기존보다 뭐가 좋아요?',/광원 출력/);
  expect(ui,'어느 조건에서 두 방식이 비슷해요?',/소비전력/);
  expect(ui,'지금 결과를 설명해 줘',/2단계에서 조건/);
}
console.log('비교 대화 '+checks+'개 통과');
