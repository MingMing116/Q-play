'use strict';
const assert = require('node:assert/strict');
global.window = {};
require('../dist/polar-channel.js');
const {expected, sample} = window.QPlayPolarChannel;
const ideal = expected(8, 1, 0);
assert.equal(ideal.classical, 0);
assert.equal(ideal.quantum, 2);
assert.equal(ideal.quantumAlert, 1 - 0.75 ** 8);
assert(ideal.quantumAlert < 1);
for (const size of [4, 8, 16]) {
  for (const noise of [0, 0.05]) {
    const untouched = expected(size, 0, noise);
    assert.equal(untouched.quantum, untouched.classical);
    assert.equal(untouched.quantumAlert, untouched.classicalAlert);
    assert(sample(size, 0, noise).every(bit => bit.classical === bit.quantum));
  }
}
let seed = 8491;
const random = () => { seed = (1664525 * seed + 1013904223) >>> 0; return seed / 4294967296; };
for (const read of [0, 0.5, 1]) {
  for (const noise of [0, 0.05]) {
    const size = 40000;
    const rows = sample(size, read, noise, random);
    for (const key of ['classical', 'quantum']) {
      const mismatches = rows.filter(bit => bit[key] !== bit.sent).length;
      assert(Math.abs(mismatches - expected(size, read, noise)[key]) / size < 0.008);
    }
  }
}
console.log('Verified public-bit comparisons, noise, sampling, and equal-condition controls.');
