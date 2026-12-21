'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const test = require('node:test');

function load(file, names) {
  const context = vm.createContext({window:{}});
  const source = name => fs.readFileSync(path.join(__dirname,'..','dist',name+'.js'),'utf8');
  vm.runInContext(source('sim'),context);
  vm.runInContext(source(file).replace(/\}\)\(\);\s*$/, 'window.audit = {'+names+'};})();'),context);
  return context.window.audit;
}
function near(actual,expected,tolerance=1e-10) {
  assert.ok(Math.abs(actual-expected)<tolerance, actual+' vs '+expected);
}
const maize=load('maize','validateDesign,energy,rank,exact');
const weather=load('weather','circuitFor,defaultFixed,defaultCandidates');

test('maize reports independent held-out years, equal selection weights and the objective actually optimized',()=>{
  const rows=maize.validateDesign(2);
  const reference=[
    [.686,.365,.440],
    [2.004,1.303,.902],
    [.088,.273,.327]
  ];
  const keys=['exactError','quantumError','uniformError'];
  assert.deepEqual([...maize.rank],[1,4,2,3]);
  assert.equal(maize.exact,0);
  for (const [i,row] of rows.yearly.entries()) {
    keys.forEach((key,k)=>near(row[key],reference[i][k],.0005));
    assert.deepEqual([...row.modes],[2]);
    near(row.probabilities[2],.4000,.0001);
    near(row.probabilities[0],.3680,.0001);
    near(row.uniformError, row.errors.reduce((a,b)=>a+b,0)/4);
    near(row.quantumError, row.errors.reduce((sum,error,j)=>sum+error*row.probabilities[j],0));
  }
  keys.forEach((key,k)=>near(rows.overall[key],[.926,.647,.556][k],.0005));
  assert.ok(rows.yearly[0].quantumError<rows.yearly[0].uniformError);
  assert.ok(rows.overall.quantumError>rows.overall.uniformError);
  for (const strength of [0,1,2,3]) {
    const {yearly,overall}=maize.validateDesign(strength);
    keys.forEach(key=>near(overall[key],yearly.reduce((sum,row)=>sum+row[key],0)/yearly.length));
    assert.ok(overall.uniformError<overall.exactError);
    if(strength===0) {
      assert.equal(yearly[0].modes.length,4);
      near(overall.quantumError,overall.uniformError);
    } else assert.ok(overall.uniformError<overall.quantumError);
  }
});

test('weather compares the same four future errors for ranked, circuit and uniform choice',()=>{
  const picked=[...weather.defaultFixed,weather.defaultCandidates[0]];
  const risk=[1.00532,.98347,.92153,.99292];
  const uniform=risk.reduce((a,b)=>a+b,0)/risk.length;
  for(const criterion of [0,1]) {
    for(const level of [0,1,2,3]) {
      const m=weather.circuitFor(picked,criterion,level);
      assert.deepEqual([...m.options],[0,1,5,13]);
      const winner=criterion===0?2:0;
      assert.equal(m.winners[0],winner);
      near(m.classicError,risk[winner]);
      near(m.uniformError,uniform);
      near(m.circuitError,risk.reduce((sum,x,i)=>sum+x*m.probabilities[i],0));
      if(level===0) near(m.circuitError,m.uniformError);
    }
  }
  const past=weather.circuitFor(picked,0,1);
  const pairs=weather.circuitFor(picked,1,1);
  near(past.circuitError,.952,.0005);
  near(pairs.circuitError,.996,.0005);
  assert.ok(pairs.circuitError<pairs.classicError && pairs.circuitError>pairs.uniformError);
  near(past.hit,.5063,.0001);
  near(weather.circuitFor(picked,0,3).hit,.00264,.00001);
  const changed=weather.circuitFor([1,2,3,4],0,1);
  near(changed.uniformError,changed.records.reduce((sum,row)=>sum+row[3],0)/4e5);
  assert.notEqual(changed.uniformError,past.uniformError);
});
