'use strict';
const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function readModel(name, symbols) {
  const read = file => fs.readFileSync(path.resolve(__dirname, '../dist', file + '.js'), 'utf8');
  const ctx = vm.createContext({window:{}});
  vm.runInContext(read('sim'),ctx);
  vm.runInContext(read(name).replace(/\}\)\(\);\s*$/, 'window.testData = {' + symbols + '};})();'), ctx);
  return ctx.window.testData;
}

test('risk estimates compare all 16 selectable cases using weighted errors and aggregate symmetric QAE ticks', () => {
  const f = readModel('frost','riskModel,climates,curve,budgetSweep,riskTicks,outcomeCounts');
  const inputs = [
    ['mild',0,[false,true,false,false]], ['mild',1,[false,true,true,true]],
    ['cold',0,[true,false,false,true]], ['cold',1,[true,true,true,false]]
  ];
  for (const [climate,start,winners] of inputs) {
    const p = f.curve(f.climates[climate].rows,start).at(-1);
    const pass = Array.from(f.budgetSweep(p), m => {
      const ticks=f.riskTicks(m.quantum);
      assert.ok(Math.abs(ticks.reduce((a,b)=>a+b.weight,0)-1)<1e-12);
      const mae = ticks.reduce((a,b)=>a+b.weight*Math.abs(b.estimate-p),0);
      assert.ok(Math.abs(mae-m.quantumError)<1e-12);
      return mae < m.classicError;
    });
    assert.deepEqual(pass,winners);
  }
  assert.equal(f.outcomeCounts().wins,9);
  assert.equal(f.outcomeCounts().total,16);
  const mild=f.curve(f.climates.mild.rows,0).at(-1);
  const rows=Array.from(f.budgetSweep(mild),m=>[m.calls,(100*m.classicError).toFixed(2),(100*m.quantumError).toFixed(2)]);
  assert.deepEqual(rows,[[7,'9.75','27.34'],[15,'6.65','5.06'],[31,'4.58','6.74'],[63,'3.13','6.10']]);
});

test('first-success benchmark leads with classical memory and small candidate cases can reverse the Grover result', () => {
  const g=readModel('path','theory,searchCost,costPanel,costSummary,smallBranchCost');
  const m=g.theory('101',3,2);
  const cost=g.searchCost(m.good,2,m.qChance);
  assert.equal(cost.continuous,4.5);
  assert.equal(cost.classical,7);
  assert.equal(cost.quantum.toFixed(2),'3.17');
  const primary=g.costPanel(m,2).split('<details')[0];
  assert.ok(primary.includes('4.50회') && !primary.includes('7.00회'));
  assert.match(g.costSummary(m,2),/기억하는 고전 4[.]50회, 양자 3[.]17회/);
  for (const [n,classic,quantum] of [[2,1.5,'4.00'],[3,2,'2.16'],[4,2.5,'2.00']]) {
    const cost=g.smallBranchCost(n);
    assert.equal(cost.classical,classic);
    assert.equal(cost.quantum.toFixed(2),quantum);
  }
});

test('classical overlap formula reproduces the rotation-kernel forecast for all dates and clues', () => {
  const b=readModel('bloom','archive,heldout,modes,compare,gamma');
  assert.ok(Math.abs(b.gamma - Math.PI**2/4)<1e-12);
  for(const year of b.heldout) {
    for(const [name,axes] of Object.entries(b.modes)){
      const weights=b.archive.map(row=>axes.reduce((prod,k)=>{
        const a=year[k]*Math.PI/2, z=row[k]*Math.PI/2;
        const overlap=Math.cos(a)*Math.cos(z)+Math.sin(a)*Math.sin(z);
        return prod*overlap**2;
      },1));
      const predicted=b.archive.reduce((sum,row,i)=>sum+weights[i]*row[3],0)/weights.reduce((a,w)=>a+w,0);
      assert.ok(Math.abs(predicted-b.compare(year,name).quantum)<1e-12);
    }
  }
});
