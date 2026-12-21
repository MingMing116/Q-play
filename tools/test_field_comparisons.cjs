'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function model(file, names) {
  const context = vm.createContext({window:{}});
  const read = name => fs.readFileSync(path.resolve(__dirname, '../dist/', name+'.js'), 'utf8');
  vm.runInContext(read('sim'),context);
  // Expose lexical pure functions exclusively inside this isolated test context.
  const source = read(file).replace(/\}\)\(\);\s*$/, 'window.unit = {'+names+'};})();');
  vm.runInContext(source,context);
  return context.window.unit;
}
function close(actual, expected) { assert.ok(Math.abs(actual-expected)<1e-9, actual+' ≠ '+expected); }

test('bloom averages days of absolute errors across every held-out year', () => {
  const b=model('bloom','heldout,compare,validateSeasons');
  for(const mode of ['both','winter','spring']) {
    const summary=b.validateSeasons(mode);
    for(const key of ['classic','quantum']) {
      const residuals=b.heldout.map(year=>Math.abs(b.compare(year,mode)[key]-year[3]));
      close(summary[key],residuals.reduce((sum,e)=>sum+e,0)/3);
    }
  }
  close(b.validateSeasons('spring').quantum, 1.3820149546145868);
});

test('bounded ideal QAE recovers exactly represented phases; both distributions normalize',()=>{
  const f=model('frost','riskModel,curve,climates');
  for(const bins of [4,8,16,32]){
    for(const p of [0,.25,.5,.75,1,Math.sin(Math.PI/bins)**2]){
      const m=f.riskModel(p,bins);
      for(const method of [m.classical,m.quantum])close(method.reduce((n,r)=>n+r.weight,0),1);
      close(m.calls,2*bins-1);
      if(p===0||p===.5||p===1||p===Math.sin(Math.PI/bins)**2)close(m.quantumError,0);
    }
  }
  const p=f.curve(f.climates.mild.rows,0).at(-1);
  const n15=f.riskModel(p,8), n31=f.riskModel(p,16);
  assert.ok(n15.quantumError<n15.classicError && n31.quantumError>n31.classicError);
});

test('Grover cost includes final verification; improved classical search retains known failures',()=>{
  const g=model('path','theory,searchCost');
  const cost=rounds=>{
    const m=g.theory('101',3,rounds);
    return g.searchCost(m.good,rounds,m.qChance);
  };
  close(cost(0).quantum,cost(0).classical);
  close(cost(1).quantum,2.56);
  close(cost(1).classical,7.5);
  close(cost(1).continuous,4.5);
  close(cost(2).classicalChance,3/8);
  assert.ok(cost(3).quantum>cost(3).classical);
});

test('maize grades the selected method across the whole output distribution including adverse climates',()=>{
  const m=model('maize','compareDesign,exact');
  for(let c=0;c<3;c++){
    const off=m.compareDesign(c,0);
    close(off.uniformError,off.quantumError);
    close(off.errors[m.exact],off.exactError);
  }
  const mild=m.compareDesign(0,2), dry=m.compareDesign(2,2), wet=m.compareDesign(1,2);
  assert.ok(mild.quantumError<mild.exactError && dry.quantumError>dry.exactError);
  assert.ok(mild.quantumError<mild.uniformError && wet.quantumError>wet.uniformError);
});
