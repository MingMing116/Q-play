'use strict';

// Run each published deep question as the first typed question in a new room.
// Then follow that answer's authored, unvisited branches via the actual form
// or the actual recommendation buttons. This checks chat wiring, not the
// scientific validity of an authored claim or an accuracy rate on user inputs.
const fs = require('node:fs');
const path = require('node:path');

const prompts = {
  why: ['그건 왜 그런 거죠?', '그렇게 되는 이유가 궁금해요'],
  change: ['그럼 조건을 바꾸면 어떻게 돼요?', '조건을 다르게 하면요?'],
  compare: ['두 경우를 비교해 주세요', '그러면 차이가 뭐예요?'],
  check: ['어떻게 확인할 수 있죠?', '직접 확인하려면요?'],
  limit: ['어떤 한계가 있어요?', '언제 이 설명이 통하지 않아요?'],
  apply: ['어디에 적용할 수 있죠?', '실제로 어떻게 활용해요?'],
  example: ['구체적인 예를 들어 주세요', '그걸 예시로 보여주세요'],
  detail: ['이 부분을 좀 더 자세히 설명해 주세요', '조금 더 구체적으로 풀어주세요']
};
const depth = 6;

function runPaths(ui) {
  const rows = ui.win.QPlayDeep.rows();
  if (!rows.length) throw Error('No published deep questions');
  const byId = new Map(rows.map(row => [row.id,row]));
  const report = {
    roots:rows.length, uniqueStartingQuestions:new Set(rows.map(row=>row.q)).size,
    completedRoots:0, sixTurnConversations:0, turns:0, typedStarts:0,
    typedFollowups:0, recommendationClicks:0, lengthCounts:{}, kinds:{},
    failedConversations:0, errorCount:0, failures:[]
  };
  function fail(origin,parent,target,mode,question,actual) {
    report.failedConversations++;
    report.errorCount++;
    if(report.failures.length<35) report.failures.push({
      origin:origin.id, previous:parent?.id, expected:target?.id, mode, question,
      actual:actual.slice(0,270)
    });
  }
  const selector = '.q-tutor-prompt';
  const currentAnswer = () => Array.from(ui.panel().querySelectorAll('.q-tutor-answer')).at(-1)?.textContent || '';
  for (const [i,root] of rows.entries()) {
    ui.reset();
    let current = root;
    const seen = new Set([root.id]);
    const first = ui.ask(root.q);
    report.typedStarts++;
    report.turns++;
    report.kinds[root.kind]=(report.kinds[root.kind]||0)+1;
    if (first!==root.a) {
      fail(root,null,root,'typed-start',root.q,first);
      continue;
    }
    let length=1;
    let failed=false;
    while(length<depth) {
      const branches=Object.entries(current.next||{}).filter(([intent,id])=>prompts[intent] && !seen.has(id))
        .map(([intent,id])=>({intent,id,row:byId.get(id)}));
      if(!branches.length) break;
      if(branches.some(edge=>!edge.row)) {
        fail(root,current,null,'broken-edge',current.q,'Unresolved successor');
        failed=true; break;
      }
      // Use deterministic rotations so different starts exercise more than
      // the first edge. Buttons are selected from what the visitor can see.
      const visible = Array.from(ui.panel().querySelectorAll(selector));
      const clickable = branches.map(edge => ({...edge,button:visible.find(b=>b.textContent===edge.row.q)})).filter(edge=>edge.button);
      const wantButton = (i+length)%2===0;
      const options = wantButton && clickable.length ? clickable : branches;
      const pick = options[(i+length-1)%options.length];
      let answer, question, mode;
      if(wantButton && pick.button) {
        question=pick.button.textContent; pick.button.click(); answer=currentAnswer();
        mode='recommendation-click'; report.recommendationClicks++;
      } else {
        question=prompts[pick.intent][(i+length)%prompts[pick.intent].length];
        answer=ui.ask(question); mode='typed-followup'; report.typedFollowups++;
      }
      report.turns++; length++;
      if(answer!==pick.row.a) {
        fail(root,current,pick.row,mode,question,answer);
        failed=true; break;
      }
      seen.add(pick.id);
      current=pick.row;
    }
    if(!failed) {
      report.completedRoots++;
      if(length===depth) report.sixTurnConversations++;
      report.lengthCounts[length]=(report.lengthCounts[length]||0)+1;
    }
  }
  return report;
}

if (require.main===module) {
  const args=process.argv.slice(2);
  const distOpt=args.indexOf('--dist');
  const reportOpt=args.indexOf('--report');
  const dist=distOpt>=0 ? path.resolve(args[distOpt+1]) : path.resolve(__dirname,'../dist');
  const {mountTerminalChat}=require(path.join(path.dirname(dist),'tools','test_chat_dialogues.cjs'));
  const ui=mountTerminalChat(dist,{mobile:args.includes('--mobile')});
  const result=runPaths(ui);
  const body=JSON.stringify(result,null,2)+'\n';
  if(reportOpt>=0) fs.writeFileSync(args[reportOpt+1],body);
  console.log(body);
  if(result.errorCount) process.exitCode=1;
}
module.exports={runPaths};
