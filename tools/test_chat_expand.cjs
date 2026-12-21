'use strict';

const assert = require('node:assert/strict');
const path = require('node:path');
const test = require('node:test');
const {mountTerminalChat} = require('./test_chat_dialogues.cjs');
const dist = path.resolve(__dirname,'../dist');

function expectExpanded(dialog,panel,expanded) {
  assert.equal(dialog.dataset.expanded === 'true',expanded);
  assert.equal(panel.querySelector('.q-tutor-expand')['aria-pressed'],String(expanded));
}

for (const mobile of [false,true]) {
  test('Expand, collapse, close and reopen with a draft on '+(mobile?'mobile':'desktop'),()=>{
    const {win,doc,panel,ask,reset} = mountTerminalChat(dist,{mobile});
    const launch=doc.querySelector('.q-tutor-launch');
    const dialog=doc.querySelector('.q-tutor-dialog');
    launch.click();
    assert.equal(dialog.open,true);
    const original=panel();
    const expand=original.querySelector('.q-tutor-expand');
    assert.ok(expand,'The chat header must have an expansion control');
    expectExpanded(dialog,original,false);

    const question='회로는 뭐예요?';
    const reply=ask(question);
    const input=original.querySelector('.q-tutor-input');
    input.value='아직 전송하지 않은 질문';
    input.dispatchEvent(new Event('input'));
    expand.click();
    expectExpanded(dialog,original,true);
    assert.equal(original.querySelectorAll('.q-tutor-question').length,1);

    // A native modal dialog dispatches cancel on Escape. Desktop handles the
    // key at document level because the main learning page stays interactive.
    if (mobile) dialog.dispatchEvent(new Event('cancel',{cancelable:true}));
    else doc.dispatchEvent(Object.assign(new Event('keydown',{cancelable:true}),{key:'Escape'}));
    assert.equal(dialog.open,true);
    expectExpanded(dialog,original,false);
    assert.equal(panel(),original);
    assert.equal(input.value,'아직 전송하지 않은 질문');
    assert.equal(original.querySelector('.q-tutor-answer').textContent,reply);

    expand.click();
    original.querySelector('.q-tutor-close').click();
    assert.equal(win.QPlayTutor.isOpen(),false);
    launch.click();
    expectExpanded(dialog,original,false);
    assert.equal(input.value,'아직 전송하지 않은 질문');
    assert.equal(original.querySelector('.q-tutor-question').textContent,question);
    reset();
    assert.equal(original.querySelectorAll('.q-tutor-answer').length,0);
    assert.equal(input.value,'');
  });
}

test('Switching the activity in the expanded workspace reads the active lab and retains each conversation',()=>{
  const {win,doc,panel,ask} = mountTerminalChat(dist);
  win.QPlayTutor.open();
  const home=panel();
  const homeReply=ask('양자 터널링이 뭐예요?');
  home.querySelector('.q-tutor-expand').click();
  const dialog=doc.querySelector('.q-tutor-dialog');
  const host=doc.createElement('div');
  doc.body.append(host);
  const counts={control:[1,2,3,4],quantum:[1,3,4,2]};
  const state={n:2,mode:'spread',inverse:false,marked:false,shots:10,revision:1,results:counts,
    dist:{control:[.25,.25,.25,.25],quantum:[.25,.25,.25,.25]}};
  win.QPlayTutor.mount(host,win.QPlayQubitTutor({read:()=>state}));
  win.QPlayTutor.setPage('qubit',2,{label:'1~4큐비트 실험대'});
  assert.notEqual(panel(),home);
  expectExpanded(dialog,panel(),true);
  assert.equal(panel().querySelector('.q-tutor-expand')['aria-pressed'],'true');
  assert.equal(panel().querySelectorAll('.q-tutor-question').length,0);
  const labReply=ask('지금까지 나온 서로 다른 조합은 몇 가지예요?');
  assert.match(labReply,/10회/);
  assert.match(labReply,/4가지/);
  const media=win.matchMedia('(min-width:761px)');
  media.matches=false;
  media.dispatchEvent(new Event('change'));
  assert.equal(dialog.open,true);
  expectExpanded(dialog,panel(),true);
  media.matches=true;
  media.dispatchEvent(new Event('change'));
  expectExpanded(dialog,panel(),true);
  win.QPlayTutor.setPage(null,0,{label:'개념 학습'});
  expectExpanded(dialog,panel(),true);
  assert.equal(panel(),home);
  assert.equal(home.querySelector('.q-tutor-answer').textContent,homeReply);
});

test('The mobile grip opens on an upward gesture and collapses on a downward one',()=>{
  const {win,doc,panel}=mountTerminalChat(dist,{mobile:true});
  win.QPlayTutor.open();
  const dialog=doc.querySelector('.q-tutor-dialog');
  const grip=panel().querySelector('.q-tutor-grip');
  assert.ok(grip);
  const pointer=(type,y)=>grip.dispatchEvent(Object.assign(new Event(type,{cancelable:true}),{
    pointerId:5,pointerType:'touch',isPrimary:true,button:0,clientX:140,clientY:y
  }));
  pointer('pointerdown',260);
  pointer('pointerup',155);
  expectExpanded(dialog,panel(),true);
  pointer('pointerdown',20);
  pointer('pointerup',125);
  expectExpanded(dialog,panel(),false);
  assert.equal(dialog.open,true);
});

test('Mobile system Back restores the compact chat on the same lesson',()=>{
  const {win,doc,panel}=mountTerminalChat(dist,{mobile:true});
  const lessonState={lesson:'측정'};
  const entries=[lessonState];
  win.history={
    get state(){return entries.at(-1);},
    pushState(value,title,url){ assert.equal(url,undefined); entries.push(value); },
    back(){
      entries.pop();
      win.dispatchEvent(Object.assign(new Event('popstate'),{state:entries.at(-1)}));
    }
  };
  win.QPlayTutor.open();
  panel().querySelector('.q-tutor-expand').click();
  const dialog=doc.querySelector('.q-tutor-dialog');
  expectExpanded(dialog,panel(),true);
  assert.equal(entries.length,2);
  assert.equal(win.history.state.lesson,lessonState.lesson);
  panel().querySelector('.q-tutor-input').value='이어 쓸 질문';
  win.history.back();
  expectExpanded(dialog,panel(),false);
  assert.equal(dialog.open,true);
  assert.equal(win.history.state,lessonState);
  assert.equal(panel().querySelector('.q-tutor-input').value,'이어 쓸 질문');
});

test('Native fullscreen cancellation and denial both leave usable desktop controls',async()=>{
  const {win,doc,panel}=mountTerminalChat(dist);
  const root=doc.documentElement;
  root.requestFullscreen=async()=>{
    doc.fullscreenElement=root;
    doc.dispatchEvent(new Event('fullscreenchange'));
  };
  win.QPlayTutor.open();
  const expand=panel().querySelector('.q-tutor-expand');
  const dialog=doc.querySelector('.q-tutor-dialog');
  expand.click();
  await Promise.resolve();
  assert.equal(doc.fullscreenElement,root);
  expectExpanded(dialog,panel(),true);
  // Simulate the browser's Exit Full Screen command (no key event).
  doc.fullscreenElement=null;
  doc.dispatchEvent(new Event('fullscreenchange'));
  expectExpanded(dialog,panel(),false);
  assert.equal(dialog.open,true);
  root.requestFullscreen=async()=>{throw new Error('Embedding does not allow fullscreen');};
  expand.click();
  await Promise.resolve();
  expectExpanded(dialog,panel(),true);
  expand.click();
  expectExpanded(dialog,panel(),false);
});
