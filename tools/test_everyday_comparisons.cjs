'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const context = {window:{}};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../dist/everyday.js'),'utf8'),context);
const {comparePolar,compareLed,compareCamera,compareSolar}=context.window.QPlayDailyModels;
function near(actual,expected) {
  assert.ok(Math.abs(actual-expected)<1e-8, actual+' vs '+expected);
}

for (let angle=0; angle<=90; angle+=5) {
  for (const polarized of [0,50,80]) {
    const {target,grayGlare,glare}=comparePolar({angle,polarized});
    near(target,50);
    near(grayGlare,50);
    near(glare, 50+polarized*.5*Math.cos(2*angle*Math.PI/180));
  }
}
near(comparePolar({angle:90,polarized:80}).glare,10);
for (const target of [10,20,40]) {
  for (const band of [20,50,100]) {
    const {broad,direct,discard}=compareLed({target,band});
    near(broad*band/100,target);
    near(direct,target);
    near(broad-discard,direct);
    assert.ok(direct<=broad);
  }
}
for (const noise of [0,3,6]) {
  let previousGain=Infinity;
  for (const light of [4,16,64]) {
    const {analog,count}=compareCamera({light,noise});
    near(count,Math.sqrt(light));
    near(analog,light/Math.hypot(Math.sqrt(light),noise));
    if (!noise) near(analog,count);
    assert.ok(count/analog<=previousGain);
    previousGain=count/analog;
  }
}
for (let blue=0; blue<=100; blue+=5) {
  for (const infrared of [950,1200]) {
    const {single,tandem,incident}=compareSolar({blue,infrared});
    near(single.pairs,infrared===950 ? 100 : blue);
    near(tandem.pairs,single.pairs);
    near(tandem.retained-single.retained,blue*.68);
    near(single.heat-tandem.heat,blue*.68);
    for (const row of [single,tandem]) near(row.retained+row.heat+row.pass,incident);
  }
}
console.log('117 matched device comparisons passed.');
