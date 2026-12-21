'use strict';

const fs = require('node:fs');
const path = require('node:path');
const {roomBindings,mountTerminalChat} = require('./test_chat_dialogues.cjs');

// Learner wording and scientific checks are independent of the data files.
// No paraphrase is counted as a new scientific question in this report.
function heldoutDialogs(api, result) {
  const {reset,ask}=api;
  function start(name) { reset(); result.scenarios.push(name); return name; }
  function turn(name,q,...required) {
    const a=ask(q); result.turns.push([name,q,a]);
    for (const pattern of required) if (!pattern.test(a)) result.errors.push([name,q,String(pattern),a]);
    return a;
  }
  const tunnel=start('세 사례에서 첫 사례와 비교한 뒤 앞선 사례의 조건을 변경');
  const intro=turn(tunnel,'양자터널링 효과는 무엇인가요? 예시는요?',/장벽/,/현미경|탐침|STM/);
  turn(tunnel,'예시를 알려주세요',/알파/);
  const diode=turn(tunnel,'터널링의 실제 예를 들어 줘',/다이오드|반도체 접합/);
  const compare=turn(tunnel,'아까 첫 번째 예와 뭐가 달라요?',/현미경|탐침|STM/,/다이오드|반도체/);
  if (intro===compare || diode===compare) result.errors.push([tunnel,'앞선 사례와 비교','expected actual comparison',compare]);
  turn(tunnel,'첫 번째랑 두 번째 사례의 차이는?',/현미경|탐침|STM/,/알파|원자핵/);
  turn(tunnel,'첫 번째 사례 다시 보여 주세요',/현미경|탐침|STM/);
  turn(tunnel,'그 사례에서 간격을 더 넓히면 어떻게 돼요?',/간격|거리|넓|멀/,/전류|터널링 확률/,/줄|작아|약해|감소|낮아|덜/);
  turn(tunnel,'터널링할 때 에너지를 빌리나요?',/보존|양자 상태|빌릴 필요|빌린다고 가정할 필요/);
  turn(tunnel,'이번에는 태양에서 볼 수 있는 사례로 설명해 주세요',/핵반응|핵융합|양성자/);
  turn(tunnel,'그 사례의 원리를 조금 더 알려 주세요',/핵력|강한 힘|전기적 반발|핵들이|핵반응/);

  const switcher=start('다른 개념을 배운 후 첫 주제를 찾아 복귀');
  turn(switcher,'터널링이 뭐예요?',/장벽/);
  turn(switcher,'예시 하나 들어주세요',/현미경|탐침|STM/);
  turn(switcher,'다른 질문이에요. 스핀은 무슨 뜻이에요?',/스핀|각운동량/);
  turn(switcher,'스핀의 실제 예시 하나 알려주세요',/자기|공명|스핀|입자|분리/);
  turn(switcher,'첫 번째 주제로 되돌아가서 다시 설명해 주세요',/장벽|터널/);
  turn(switcher,'그 주제에서 또 다른 예 하나만 들려줘요',/알파|원자핵/);
  turn(switcher,'두 번째 사례는 아까 첫 번째 사례랑 어떤 점이 달라요?',/탐침|현미경|STM/,/알파|원자핵/);

  const noctx=start('대화 초기화로 사례 기억과 지시어 초기화');
  turn(noctx,'양자터널링 효과는 무엇인가요? 예시는요?',/현미경/);
  turn(noctx,'다른 사례도 알려줘',/알파/);
  reset();
  turn(noctx,'왜요?',/궁금|어떤|무엇|어느|먼저|주제|질문|알려/);
  turn(noctx,'양자터널링 효과는 무엇인가요? 예시는요?',/현미경/);
  turn(noctx,'아까 그 사례의 원리가 뭐예요?',/전류|탐침|거리|현미경/);

  const odds=start('수치가 가까운 다른 사례를 제시하지 않고 사용자의 값을 계산 또는 확인');
  turn(odds,'각각 1이 20%인 독립 큐비트 2개에서 11이 한 번에 나올 확률은요?',/4(?:\.0+)?\s*%/);
  function accurateOrAsk(q, correct) {
    const reply=turn(odds,q);
    if (correct.test(reply)) return;
    if (!/[?？]|더 알려|따로 적|입력해|조건을 확인|조건이 필요|확정하기|확인하기|등록된|계산하기 어려|계산할 수 없|정확한 수치/.test(reply) ||
        /(?:확률|가능성)은 [\d.]+%/.test(reply)) {
      result.errors.push([odds,q,'correct percentage or explicit clarification',reply]);
    }
  }
  accurateOrAsk('그 두 자리에서 1 확률을 각각 30%로 바꾸면요?',/9(?:\.0+)?\s*%/);
  accurateOrAsk('각각 1이 23%인 독립 큐비트 2개에서 11이 한 번에 나올 확률은요?',/5\.29\s*%/);

  const numbers=start('처음 질문의 수치 가정까지 복원한 뒤 새로운 큐비트 수로 계산');
  turn(numbers,'각각 1이 23%인 독립 큐비트 2개에서 11이 한 번에 나올 확률은요?',/5\.29%/);
  turn(numbers,'둘 다 30%라면요?',/9%/);
  turn(numbers,'세 개로 바꾸면요?',/2\.7%/);
  turn(numbers,'맨 처음 질문 다시 보여줘',/5\.29%/);
  turn(numbers,'네 개로 늘리면요?',/0\.2798%/);

  const limit=start('사례 소진을 알리고 첫째와 셋째를 명시적으로 다시 찾기');
  turn(limit,'터널링이 뭔지부터 알려주세요',/장벽/);
  const seen=[];
  for (let i=0;i<12;i++) {
    const response=turn(limit,'터널링의 실제 예시를 하나 더 보여줘요');
    if (/없어요|여기까지|모두 살펴|다 살펴|모두 소개|다 소개/.test(response)) break;
    if (seen.includes(response)) { result.errors.push([limit,'사례 소진','unexpected repeated example',response]); break; }
    seen.push(response);
  }
  if (seen.length!==6) result.errors.push([limit,'사례 소진','six distinct documented tunneling examples',seen.map(a=>a.slice(0,22))]);
  turn(limit,'세 번째 사례 다시 알려주세요',/다이오드/);
  turn(limit,'이번엔 첫 번째 사례를 다시 보여줘요',/현미경|탐침|STM/);
}

// Traverse a published branch through free-typed connectors, not internal calls
// to the conversation controller. The expected row comes from the card graph.
function graphDialogs(win, api, result) {
  const packs=win.QPlayDeepPacks || [];
  const all=new Map(packs.flat().map(card=>[card.id,card]));
  const connectors={
    why:['그건 왜 그런 거죠?','그렇게 되는 이유가 궁금해요'],
    change:['그럼 조건을 바꾸면 어떻게 돼요?','조건을 다르게 하면요?'],
    compare:['두 경우를 비교해 주세요','그러면 차이가 뭐예요?'],
    check:['어떻게 확인할 수 있죠?','직접 확인하려면요?'],
    limit:['어떤 한계가 있어요?','언제 이 설명이 통하지 않아요?'],
    apply:['어디에 적용할 수 있죠?','실제로 어떻게 활용해요?'],
    example:['구체적인 예를 들어 주세요','그걸 예시로 보여주세요'],
    detail:['이 부분을 좀 더 자세히 설명해 주세요','조금 더 구체적으로 풀어주세요']
  };
  function walk(start, offset, size, excluded) {
    const path=[{row:start}], used=new Set([start.id]);
    let longest=path.slice(), fuel=130;
    function visit() {
      if (path.length>longest.length) longest=path.slice();
      if (longest.length>=size || --fuel<0) return;
      const next=Object.entries(path.at(-1).row.next || {}).filter(([k,id])=>connectors[k] && all.has(id) && !used.has(id));
      const ordered=next.length?[...next.slice(offset%next.length),...next.slice(0,offset%next.length)]:[];
      for (const [intent,id] of ordered) {
        if (excluded && excluded.has(id)) continue;
        used.add(id); path.push({intent,row:all.get(id)}); visit(); path.pop(); used.delete(id);
        if (longest.length>=size || fuel<=0) break;
      }
    }
    visit();
    return longest;
  }
  for (const pack of packs) {
    const head=pack[0]?.id.split('-')[0]||'unknown';
    const taken=new Set();
    const eligible=pack.filter(r=>r.next && Object.keys(r.next).length>0);
    // These four packs own the main experiment/physics paths. Additional
    // single-purpose archived practice packs need not contribute a long path.
    const mustHaveLong=['ph','qb','tc','la'].includes(head);
    let executed=0;
    for (let branch=0;branch<2;branch++) {
      let longest=[];
      for (const candidate of eligible) {
        if (taken.has(candidate.id)) continue;
        const attempt=walk(candidate,branch,10,taken);
        if (attempt.length>longest.length) longest=attempt;
        if (longest.length===10) break;
      }
      if (longest.length<6) break;
      const name='분기 대화 '+head+' '+(branch+1);
      api.reset(); result.scenarios.push(name);
      for (const [step,{intent,row}] of longest.entries()) {
        taken.add(row.id);
        const q=step ? connectors[intent][(branch+step)%connectors[intent].length] : row.q;
        const answer=api.ask(q);
        result.turns.push([name,q,answer]);
        if (!answer.includes(row.a)) {
          result.errors.push([name,q,'expected '+row.id,answer]);
          break;
        }
      }
      executed++;
    }
    // Also follow a branch exclusively via the learner-facing recommended
    // question buttons. This catches stale suggestions and hidden click paths.
    if (mustHaveLong && eligible.length) {
      const name='추천 질문 버튼으로 연결된 대화 '+head;
      api.reset(); result.scenarios.push(name);
      let card=eligible[0];
      result.turns.push([name,card.q,api.ask(card.q)]);
      const used=new Set([card.id]);
      let clicks=0;
      for (; clicks<5; clicks++) {
        const reachable=Object.values(card.next || {}).map(id=>all.get(id)).filter(row=>row && !used.has(row.id));
        const buttons=Array.from(api.panel().querySelectorAll('.q-tutor-prompt'));
        const pick=buttons.map(b=>({button:b,row:reachable.find(row=>row.q===b.textContent)})).find(x=>x.row);
        if (!pick) break;
        pick.button.click();
        const answer=Array.from(api.panel().querySelectorAll('.q-tutor-answer')).at(-1).textContent;
        card=pick.row; used.add(card.id);
        result.turns.push([name,card.q,answer]);
        if (!answer.includes(card.a)) { result.errors.push([name,card.q,'wrong answer for clickable suggestion '+card.id,answer]); break; }
      }
      if (clicks<2) result.errors.push([name,'추천 질문 버튼','expected two reachable recommendations in sequence',clicks]);
    }
    if (mustHaveLong && !executed) result.errors.push([head,'graph depth','expected at least one coherent path of six question nodes',null]);
  }
  if (!packs.length) result.errors.push(['graph','load QA banks','missing packs',null]);
}

function liveDialog(win,doc,api,result) {
  const name='현재 측정값과 가정한 큐비트 수를 번갈아 질문';
  win.location.hash='#qubit/2'; win.dispatchEvent(new win.Event('hashchange'));
  api.reset(); result.scenarios.push(name);
  function turn(q,pattern) {
    const a=api.ask(q); result.turns.push([name,q,a]);
    if (!pattern.test(a)) result.errors.push([name,q,String(pattern),a]);
  }
  turn('지금 측정 기록을 설명해 줘',/아직|0회|기록이 없/);
  doc.querySelector('button[data-qb="shots"][data-value="10"]').click();
  turn('지금 측정 기록을 설명해 줘',/10회|10번/);
  turn('만일 네 큐비트를 서로 독립적으로 준비해서 바로 측정한다면, 1111이 나올 확률은요?',/6\.25\s*%|16분의 1|1\/16/);
  turn('지금 내 실제 측정 기록은요?',/10회|10번/);
  turn('두 큐비트를 독립적으로 준비해서 가능한 결과가 몇 가지인지 알려 주세요',/4가지|네 가지/);
  turn('그럼 세 큐비트를 독립적으로 준비하면 가능한 결과가 몇 개예요?',/8가지|8개|여덟 가지/);
  turn('집계표에서 방금 실제로 측정한 횟수는?',/10회|10번/);
}

function runDeep(win,doc,{live=false}={}) {
  const result={scenarios:[],turns:[],errors:[]};
  const api=roomBindings(win,doc);
  if (live) { win.location.hash='#home'; win.dispatchEvent(new win.Event('hashchange')); }
  heldoutDialogs(api,result);
  graphDialogs(win,api,result);
  if (live) liveDialog(win,doc,api,result);
  return result;
}
function report(result) {
  return {scenarios:result.scenarios.length,turns:result.turns.length,distinctInputs:new Set(result.turns.map(t=>t[1])).size,
    failedScenarios:new Set(result.errors.map(e=>e[0])).size,errors:result.errors};
}
function browserFixture(input,out) {
  if (path.resolve(input)===path.resolve(out)) throw Error('Use a separate temporary output file');
  const html=fs.readFileSync(input,'utf8');
  if (!html.includes('data-qplay-file=') || html.includes('<script src=')) throw Error('Use a complete standalone release');
  const all=[roomBindings,heldoutDialogs,graphDialogs,liveDialog,runDeep,report].map(fn=>fn.toString()).join('\n');
  const extra='<script>\n'+all+`\nwindow.addEventListener('load',()=>{ const node=document.createElement('pre');
    try { node.textContent=JSON.stringify(report(runDeep(window,document,{live:true})),null,2); }
    catch(e) { node.textContent=String(e.stack||e); }
    document.body.prepend(node); node.scrollIntoView(); });</script>`;
  fs.writeFileSync(out,html.replace('</body>',extra+'</body>'));
}
module.exports={runDeep,report,browserFixture};
if (require.main===module) {
  const [arg,a,b]=process.argv.slice(2);
  if (arg==='--browser-html') browserFixture(a,b);
  else {
    const dir=path.resolve(__dirname,'../dist'), mobile=arg==='--mobile';
    const {win,doc}=mountTerminalChat(dir,{mobile});
    const r=report(runDeep(win,doc));
    console.log(JSON.stringify(r,null,2)); if(r.errors.length) process.exitCode=1;
  }
}
