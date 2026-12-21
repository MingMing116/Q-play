'use strict';

// node tools/test_lab_coverage.cjs [--dist /path/to/dist] [--json /tmp/responses.json]
// node tools/test_lab_coverage.cjs --fixture /tmp/Q-play.html /tmp/lab-test.html
// node tools/test_lab_coverage.cjs --grade /tmp/browser-answers.json
// The terminal harness exercises the shipping form and its two media-query branches.
// The optional HTML fixture runs the identical script against the real browser DOM.
// Cases are a held-out evaluation. Never load them into the chatbot's matcher.
const {readFileSync, writeFileSync} = require('node:fs');
const {createHash} = require('node:crypto');
const path = require('node:path');
const {mountTerminalChat, roomBindings} = require('./test_chat_dialogues.cjs');
const casePath = path.join(__dirname, 'coverage-lab-cases.json');
const source = readFileSync(casePath, 'utf8');
const digest = text => createHash('sha256').update(text).digest('hex');
if (digest(source) !== 'f2ad2f254a77b7fc4b2a9dc0c66e9be8c42510bdfebef7f61a25a423268f3c37') {
  throw Error('Frozen prompts or predeclared semantic rubrics changed');
}
const study = JSON.parse(source);
const evidence = new Map(study.threads.flatMap((thread, i) =>
  thread.map(([question, rubric], j) => [`${i + 1}.${j + 1}`, {question, rubric}])));

// Human judgments follow the original semantic rubric. A new answer gets reviewed
// in full before a verdict is recorded. Matching its digest makes reruns reproducible
// without scoring an answer by keywords or importing answer-bank prompts.
const genericClarification = '70da010110006ef5ce1e9eac58d317bf6dab20517564bc7dcb7785dee48ed2dc';
const reviewed = {
  '1.1': {
    '4e50710a4b440735d52c5cd1f4c2dab93eee4e1687f8c3cd2b440187da57c49c': 'relatedIncomplete'
  },
  '1.2': {
    'fea24f4e9727f49a352d65b42c618ff81db770defd1071ddb4c6879a9ca739b5': 'direct',
    '5b1d97e38fa815ec41a7b87afb4983b5b7fb9c50899ea5ead5fd45337c5e6233': 'wrong'
  },
  '1.3': {
    '9c45f948e6273dcbdcc8255c4f440ac25475d0d59fdd37367587cdd874173738': 'direct'
  },
  '1.4': {
    '066dcba6f6a66d6c450652c57ca6a15cac97231ad0955df56e2a046fb3bdf05e': 'relatedIncomplete',
    'abe733b4f95e265a977c19e2e3b2117bf223a9ec2505d2af13517e6a8ed5ad8e': 'relatedIncomplete'
  },
  '2.1': {
    '25e99b218012ed80faaf6de73f024c6c4c9ee905b08b6fd4b70f219569764410': 'relatedIncomplete',
    '5fd8313c798033a7e885f230f86c09bd797a941fa09d97f8fd573e22c8c7efee': 'relatedIncomplete',
    '5fb3982fe4de00612856cbe20ab6f8f5f0aff9860796d8c660ce52879137eff3': 'direct'
  },
  '2.2': {
    'ec91d070c0f22e372c8db32ff4245f88262742fa92195450bea083967a292016': 'relatedIncomplete'
  },
  '2.3': {
    'cffdbe5786ad559a2ff3104693058d9dd82dc71a5606d2f4fbc191326bb99964': 'direct'
  },
  '2.4': {
    '397083bdc05bf459cffc3d74751a0db89aa5a4d6b87d65c994f717bf0e4cb053': 'relatedIncomplete'
  },
  '3.1': {
    '4cc336f0523becd4a8dbbe49488a5266b3cddefdc45dd3e3aa49b6a7255d39af': 'direct'
  },
  '3.2': {
    '37715c819b710087e7c3dab3d9d8c0beb2a8a1f5dd29cc0c438be3fc45feac83': 'direct',
    '4cc336f0523becd4a8dbbe49488a5266b3cddefdc45dd3e3aa49b6a7255d39af': 'wrong'
  },
  '3.3': {
    'ba3893d9b6739ba27c48c2a645586cdae7ea7502280ea17be62b2eb946266127': 'relatedIncomplete'
  },
  '3.4': {
    '1ee41e6f5e584e9803fa507626ead81b50162708fc2520fd26d30791d76bc4fa': 'genericClarification'
  },
  '4.1': {
    '51d1f2d6af035ea361d12ed2725004ee48bd589b89ce5e981c7b41ba94d65a85': 'relatedIncomplete'
  },
  '4.2': {
    'e16d736fb7abba38e02965cb8ccf7dd94a5e495b405695282fc8a4a853e47344': 'direct'
  },
  '4.3': {
    '6b6dd669b14f398159dca71f7b4d431922b399217df1d0231c8918bdde5e3d2a': 'direct'
  },
  '4.4': {
    '1584bc75b66e58553f52615ce64de2f94a54a1104d8c4ab112f80b993566581c': 'genericClarification'
  }
};
const answerHash = answer => digest(answer.normalize('NFC').replace(/\s+/gu, ' ').trim());

function collect(api, threads) {
  const rows = [];
  for (const [i, thread] of threads.entries()) {
    api.reset();
    for (const [j, [question]] of thread.entries()) {
      rows.push({id: `${i + 1}.${j + 1}`, question, answer: api.ask(question)});
    }
  }
  return rows;
}

function grade(rows) {
  if (rows.length !== evidence.size || new Set(rows.map(row => row.id)).size !== evidence.size) {
    throw Error('Expected sixteen distinct turns');
  }
  return rows.map(({id, question, answer}) => {
    const item = evidence.get(id);
    if (!item || question !== item.question || typeof answer !== 'string' || !answer.trim()) {
      throw Error('Invalid transcript at turn ' + id);
    }
    const signature = answerHash(answer);
    const verdict = signature === genericClarification ? 'genericClarification'
      : reviewed[id]?.[signature] || 'needsReview';
    if (verdict === 'direct' && item.rubric.startsWith('ABSTAIN')
        || verdict === 'appropriateAbstention' && !item.rubric.startsWith('ABSTAIN')) {
      throw Error('Verdict conflicts with the frozen intent for ' + id);
    }
    return {id, question, rubric: item.rubric, answer, signature, verdict};
  });
}

function summarize(rows) {
  const counts = {direct: 0, appropriateAbstention: 0, relatedIncomplete: 0,
    genericClarification: 0, wrong: 0, needsReview: 0};
  for (const {verdict} of rows) {
    if (!(verdict in counts)) throw Error('Unknown grading category ' + verdict);
    counts[verdict]++;
  }
  return {threads: study.threads.length, turns: rows.length, answerable: 14, shouldAbstain: 2,
    correct: counts.direct + counts.appropriateAbstention, ...counts};
}

function writeBrowserFixture(offlineFile, output) {
  if (path.resolve(offlineFile) === path.resolve(output)) throw Error('Choose a separate fixture file');
  const html = readFileSync(offlineFile, 'utf8');
  if (!html.includes('data-qplay-file=') || /<script\s+src=/iu.test(html)) {
    throw Error('Expected a standalone Q-play HTML file');
  }
  const threads = JSON.stringify(study.threads).replace(/</gu, '\\u003c');
  const script = [
    'window.addEventListener("load", () => {',
    'const report=document.createElement("pre"); report.id="lab-coverage-results";',
    'try {', roomBindings.toString(), collect.toString(),
    'const mode=window.matchMedia("(min-width:761px)").matches?"desktop":"mobile";',
    'const rows=collect(roomBindings(window,document),' + threads + ');',
    'report.textContent=JSON.stringify({[mode]:rows});',
    'document.querySelector(".q-tutor-close")?.click();',
    '} catch(err){report.textContent=String(err.stack || err);}',
    'document.body.prepend(report); report.scrollIntoView(); });'
  ].join('\n');
  writeFileSync(output, html.replace('</body>', '<script>\n' + script + '\n</script></body>'));
}

function main(args) {
  const value = name => args.includes(name) ? args[args.indexOf(name) + 1] : undefined;
  if (args.includes('--fixture')) {
    const i = args.indexOf('--fixture');
    return writeBrowserFixture(args[i + 1], args[i + 2]);
  }
  const dist = value('--dist') || path.join(__dirname, '..', 'dist');
  const collected = value('--grade') ? JSON.parse(readFileSync(value('--grade'), 'utf8'))
    : Object.fromEntries(['desktop', 'mobile'].map(mode => [
      mode, collect(mountTerminalChat(dist, {mobile: mode === 'mobile'}), study.threads)
    ]));
  const results = {};
  for (const [mode, transcript] of Object.entries(collected)) {
    if (mode !== 'desktop' && mode !== 'mobile') throw Error('Expected a desktop/mobile transcript');
    const rows = grade(transcript);
    results[mode] = rows;
    console.log(mode, JSON.stringify(summarize(rows)));
    if (rows.some(row => row.verdict === 'needsReview')) process.exitCode = 2;
  }
  if (!Object.keys(results).length) throw Error('Empty transcript');
  if (value('--json')) writeFileSync(value('--json'), JSON.stringify(results, null, 2) + '\n');
}
if (require.main === module) main(process.argv.slice(2));
module.exports = {study, collect, grade, summarize, writeBrowserFixture};
