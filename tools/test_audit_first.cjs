'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const test = require('node:test');

function model(name, exports) {
  const context = vm.createContext({window:{}});
  const script = id => fs.readFileSync(path.resolve(__dirname,'../dist',id+'.js'),'utf8');
  vm.runInContext(script('sim'),context);
  vm.runInContext(script(name).replace(/\}\)\(\);\s*$/, 'window.forAudit={'+exports+'};})();'),context);
  return context.window.forAudit;
}

test('a separately recorded classical label is read correctly, whether phase states are recombined or read directly', () => {
  const {readChallenge, distributions} = model('qubit','readChallenge, distributions');
  for (const n of [1,2,3,4]) {
    for (const inverse of [false,true]) {
      for (const mark of [0,1]) {
        const state = distributions(n,'phase',inverse,Boolean(mark));
        const firstOne = dist => dist.slice(2**(n-1)).reduce((p,next)=>p+next,0);
        assert.ok(Math.abs(firstOne(state.control)-.5)<1e-9);
        assert.ok(Math.abs(firstOne(state.quantum)-(inverse ? mark : .5))<1e-9);
        for (const coin of [.1,.9]) {
          const draws = [mark ? .1 : .9, coin, .45];
          const trial = readChallenge(n,inverse,()=>draws.shift());
          assert.equal(trial.hidden,mark);
          assert.equal(trial.storedBit,mark);
          if (inverse) assert.equal(Number(trial.quantum >= 2**(n-1)),mark);
        }
      }
    }
  }
});

test('DNA counts whole two-site haplotypes and sampling follows the circuit mode even if the energy minimum differs', () => {
  const {compute, sampleMode} = model('dna','compute,sampleMode');
  const result = compute({flanks:[0,0],rows:[['0000',4],['0010',3],['0110',3]]},1);
  assert.equal(result.baseline,0);  // Joint mode 00, whereas the separate site modes give 01.
  const fake = {candidates:[0,1,2,3],optimal:{probability:.15},circuitChoice:{probability:.65}};
  const counts = sampleMode(fake,10,()=>.5);
  assert.equal(counts.circuitHits,10);
  assert.equal(counts.randomHits,0);
});

test('pre-scored 20 seed combinations, padded-register baseline and both goals over the full displayed range', () => {
  const {seedSearch, combinations, goals, roundOptions} = model('seed','seedSearch,combinations,goals,roundOptions');
  assert.deepEqual(Array.from(roundOptions), [0,1,2,3,4,5]);
  for (const goal of ['secure','all']) {
    const scores = Array.from(combinations,c=>c[goal]);
    const total = scores.reduce((a,b)=>a+b,0);
    const marked = scores.filter(score=>score>=goals[goal].threshold);
    const successes = marked.length, theta = Math.asin(Math.sqrt(successes/32));
    const good = marked.reduce((a,b)=>a+b,0)/successes;
    const bad = (total-good*successes)/(32-successes);
    const expectations = [];
    for (const k of roundOptions) {
      const observed=seedSearch(goal,k), hit=Math.sin((2*k+1)*theta)**2;
      assert.equal(observed.uniformValid,total/20);
      assert.equal(observed.uniformRegisters,total/32);
      assert.ok(Math.abs(observed.expected-(good*hit+bad*(1-hit)))<1e-9);
      expectations.push(observed.expected);
    }
    if (goal==='secure') {
      assert.equal(total/20,5.05);
      assert.equal(total/32,3.15625);
      assert.equal(expectations[4].toFixed(4),'5.9976');
      assert.equal(Math.max(...expectations),expectations[4]);
      assert.ok(expectations[1]<total/20 && expectations[2]<total/20);
    } else {
      assert.equal(Math.max(...expectations),expectations[5]);
    }
  }
});
