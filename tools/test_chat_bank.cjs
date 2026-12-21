'use strict';

// Verify the published FAQ datasets using the site's real question interpreter.
// Run from any directory with "node tools/test_chat_bank.cjs [--csv PATH]".
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '../dist');
const win = {};
const runtime = vm.createContext({window:win});
const files = [...fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script src="([^"?]+)\b[^"]*"/g)]
  .map(match => match[1]).filter(file => /^(?:tutor-.*-topics|tutor-bank-.*|tutor-faq|tutor-(?:daily-dialogues|expanded-dialogues|lab-choices|paired-questions|everyday-calculator)|tutor-deep(?:-[a-z-]+)?|tutor-language)\.js$/.test(file));
for (const file of files) vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),runtime,{filename:file});
const families = [
  ['역사와 연구 실무',win.QPlayPracticeTopics,win.QPlayFaqPractice],
  ['양자 원리',win.QPlayQuantumTopics,win.QPlayFaqIntro],['빛과 물질',win.QPlayPhysicsTopics,win.QPlayFaqPhysics],
  ['양자 기술',win.QPlayTechnologyTopics,win.QPlayFaqTech],['양자과학과 응용',win.QPlayExtraTopics,win.QPlayFaqApplied],
  ['유전형 복원과 최적화',win.QPlayDnaTopics,win.QPlayFaqApplied]
];
const rooms = ['general','qubit','dna','seed','weather','bloom','frost','path','maize','polar','led','camera','solar'];
const ask = win.QPlayTutorLanguage.answer;
const observedQuestions = new Set(), observedAnswers = new Set(), exported = [];
let subjects=0, nominal=0, variants=0, examples=0, checks=0, dialogues=0, turns=0;
function collect(family,topic,kind,q,a,phrases,sources,id='',edges='') {
  const links = (sources || []).map(item=>item.href).filter(Boolean)
    .map(href=>href.startsWith('#') ? 'https://mingdot-quantum-fieldlab.minugpt.chatgpt.site/'+href : href);
  exported.push([family,topic.name,kind,q,a,phrases.join(' | '),links.join(' | '),id,edges]);
}
for (const [family,topics,bank] of families) {
  for (const topic of topics) {
    subjects++;
    const entry = bank[topic.id];
    assert.ok(entry,topic.id+' missing from FAQ bank');
    assert.ok(entry.qas.length >= 3,topic.id+' has fewer than three detailed answers');
    const sampleTexts = new Set();
    for (const item of win.QPlayFaq.examples(topic.id)) {
      assert.ok(item.text?.length >= 18 && !sampleTexts.has(item.text),topic.id+' duplicate or empty example');
      sampleTexts.add(item.text);
    }
    assert.ok(entry.examples.length>=2,topic.id+' has fewer than two added examples');
    examples+=entry.examples.length;
    const source = entry.sources || topic.sources;
    for (const qa of entry.qas) {
      assert.ok(qa.q && qa.a && !observedQuestions.has(qa.q), 'duplicate Q '+qa.q);
      assert.ok(!observedAnswers.has(qa.a), 'duplicate A '+qa.q);
      observedQuestions.add(qa.q); observedAnswers.add(qa.a); nominal++;
      assert.ok(qa.variants?.length,qa.q+' missing everyday alternative');
      variants+=qa.variants.length;
      for (const form of [qa.q,...qa.variants]) {
        for (const room of rooms) {
          const actual=ask(form,null,room);
          assert.equal(actual?.text,qa.a,room+' / '+form);
          checks++;
        }
      }
      // Change expression, request a simpler explanation, then ask for an example.
      // Each dialogue starts with a clean memory and uses the returned topic state.
      const questions=[qa.variants[0],'좀 더 쉽게 설명해 주세요','실제 예시를 들면요?'];
      let previous=null;
      for (const question of questions) {
        const r=ask(question,previous,'general');
        assert.equal(r?.memory?.topic,topic.id,qa.q+' / '+question);
        assert.ok(r.text?.length>12);
        previous=r.memory; turns++;
      }
      dialogues++;
      collect(family,topic,'개별 문답',qa.q,qa.a,qa.variants,qa.sources || source);
    }
    entry.examples.forEach((item,idx) => collect(family,topic,'추가 사례',topic.name+'의 사례 '+(idx+1),item.text,item.tags || [],item.sources || source));
  }
}
const deep = win.QPlayDeep;
const knownTopics = new Map(families.flatMap(([name,topics])=>topics.map(topic=>[topic.id,{name,topic}])));
const atlas=win.QPlayAtlasTopics || [];
for(const topic of atlas) {
  assert.ok(!knownTopics.has(topic.id) && topic.name && topic.definition && Array.isArray(topic.aliases),topic.id);
  const entry=deep.byId(topic.entry);
  assert.ok(entry && entry.topic===topic.id,'bad entrance for '+topic.id);
  assert.ok(win.QPlayFaq.examples(topic.id).length>=2,'insufficient distinct examples for '+topic.id);
  knownTopics.set(topic.id,{name:({'ap':'빛과 물질','at':'양자 기술','ac':'양자 원리','al':'실험과 데이터'})[topic.id.split('_')[0]]||'양자 학습',topic});
  subjects++;
}
const counts = {concept:0,worked:0,card:0,guide:0}, deepIds=new Set(), edges=new Set();
let deepVariants=0, exactChecks=0, directEdges=0;
for (const row of deep.rows()) {
  const found=knownTopics.get(row.topic);
  assert.ok(found && row.q.trim() && row.a.trim() && !deepIds.has(row.id),row.id);
  deepIds.add(row.id);
  assert.equal(deep.byId(row.id),row,row.id);
  assert.equal(deep.exact(row.q)?.id,row.id,row.q);
  assert.ok(!observedQuestions.has(row.q),'duplicate question '+row.q);
  observedQuestions.add(row.q);
  assert.ok(!observedAnswers.has(row.a),'duplicate answer '+row.id);
  observedAnswers.add(row.a);
  const kind=row.kind || 'concept';
  assert.ok(Object.hasOwn(counts,kind),kind);
  counts[kind]++;
  const variants=row.variants || [];
  deepVariants+=variants.length;
  for (const phrase of [row.q,...variants]) {
    assert.equal(deep.exact(phrase,row.topic)?.id,row.id,phrase);
    exactChecks++;
  }
  const refs=deep.sources(row);
  assert.ok(refs.length && refs.every(x=>x?.href && x.label),'missing source '+row.id);
  const links=Object.entries(row.next||{}).map(([intent,to])=>{
    const target=deep.byId(to);
    assert.ok(target && to!==row.id,'bad edge '+row.id+' '+to);
    assert.ok(['why','change','compare','example','check','limit','apply','detail'].includes(intent),'bad intent '+intent);
    edges.add(row.id+' '+to);directEdges++;
    return intent+' → '+target.q+' ['+to+']';
  });
  const labels={concept:'심화 문답',worked:'조건별 계산·실습 문답',card:'기존 개념 설명의 후속 질문',guide:'두 개념 설명을 연결한 문답'};
  collect(found.name,found.topic,labels[kind],row.q,row.a,variants,refs,row.id,links.join(' | '));
}
// Calculator entries use the same renderer for finder selection, typed chat,
// changed numbers, saved history and recommendation links.
let dailyCalculated=0;
for (const item of win.QPlayEverydayCalc.catalogue()) {
  const row=deep.exact(item.q);
  assert.ok(row && row.q===item.q && row.topic===item.topic && row.kind==='worked',item.q);
  assert.ok(!observedQuestions.has(row.q) && !observedAnswers.has(row.a),row.id);
  observedQuestions.add(row.q);observedAnswers.add(row.a);
  assert.equal(deep.byId(row.id)?.a,row.a);
  const links=deep.related(row);
  assert.ok(links.length>=2 && links.every(e=>e.row.id!==row.id),row.id);
  const found=knownTopics.get(row.topic);
  collect(found.name,found.topic,'생활 속 조건 계산',row.q,row.a,[],deep.sources(row),row.id,links.map(x=>x.row.q).join(' | '));
  dailyCalculated++;
}
// Include topic examples that have their own explanation. Examples sourced
// from a worked question are already represented by that question's row.
const exportedAnswers = new Set(exported.map(row=>row[4]));
for (const topic of atlas) {
  const family=knownTopics.get(topic.id).name;
  for (const [i,item] of win.QPlayFaq.examples(topic.id).entries()) {
    if(exportedAnswers.has(item.text)) continue;
    collect(family,topic,'추가 사례',topic.name+'의 사례 '+(i+1),item.text,item.tags||[],item.sources||topic.sources);
    exportedAnswers.add(item.text);
    examples++;
  }
}
const offset = process.argv.indexOf('--csv');
if (offset!==-1) {
  assert.ok(process.argv[offset+1], 'missing --csv path');
  const csvRows=[['분야','주제','유형','질문 또는 사례명','답변','다른 질문 표현 또는 사례 키워드','참고 자료','문답 ID','이어지는 질문'],...exported];
  const quote = value=>'"'+String(value).replaceAll('"','""')+'"';
  fs.writeFileSync(process.argv[offset+1],'\ufeff'+csvRows.map(row=>row.map(quote).join(',')).join('\r\n')+'\r\n');
}
console.log(JSON.stringify({subjects,distinctQA:nominal,paraphrases:variants,additionalExamples:examples,
  directRoutingChecks:checks,coreDialogues:dialogues,coreDialogueTurns:turns,deep:counts,deepVariants,exactChecks,directEdges,distinctEdges:edges.size,dailyCalculated,totalQuestions:nominal+deepIds.size+dailyCalculated,csvRows:exported.length}));
