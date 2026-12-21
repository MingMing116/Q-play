'use strict';
const assert = require('node:assert/strict');
global.window = {};
require('../dist/forensics-model.js');
const {createCase} = window.QPlayForensicModel;

function sourceTape(actual, samples) {
  const draws = [actual === 'A' ? 0.25 : 0.75, ...samples];
  return () => {
    assert(draws.length, 'Only sample once per measurement');
    return draws.shift();
  };
}

function close(actual, expected, tolerance = 1e-12) {
  assert(Math.abs(actual - expected) <= tolerance, `${actual} versus ${expected}`);
}

// Independent calculation from the two measurement eigenvectors. The
// source is either |+> or an equal mixture of |0> and |1>.
function bornMinus(coherent, angle) {
  const halfAngle = angle * Math.PI / 360;
  const s = Math.sin(halfAngle);
  const c = Math.cos(halfAngle);
  if (!coherent) return (s * s + c * c) / 2;
  if (angle === 90) return 0;
  return ((c - s) / Math.sqrt(2)) ** 2;
}

for (const angle of [0, 1, 15, 22.5, 30, 45, 60, 89, 90]) {
  for (const box of ['A', 'B']) {
    const minus = bornMinus(box === 'A', angle);
    const delta = 1e-9;
    if (minus > delta) {
      const game = createCase(sourceTape('A', [minus - delta]));
      assert.equal(game.measure(box, angle).outcome, '-');
    }
    const game = createCase(sourceTape('A', [minus + delta]));
    assert.equal(game.measure(box, angle).outcome, '+');
  }
}

const fixed = (box, angle) => () => [box, angle];
const protocols = [
  fixed('A', 0),
  fixed('A', 90),
  (_, index) => [index % 2 ? 'B' : 'A', 90],
  (_, index) => [index % 3 ? 'A' : 'B', [0, 15, 30, 45, 60, 90][index]],
  (previous, index) => {
    const last = previous.at(-1);
    return [last?.outcome === '-' ? 'B' : 'A', index < 2 ? 0 : last.outcome === '-' ? 90 : 45];
  }
];

let paths = 0;
for (const choose of protocols) {
  for (const actual of ['A', 'B']) {
    let total = 0;
    for (let sequence = 0; sequence < 64; sequence++) {
      const draws = Array.from({length:6}, (_, i) => (sequence >> i) & 1 ? 0 : 0.999999);
      const game = createCase(sourceTape(actual, draws));
      assert.deepEqual(game.evaluate(), {favored:null, certainty:'tie', posteriorA:0.5, posteriorB:0.5});
      let weightA = 1;
      let weightB = 1;
      let possible = true;
      for (let i = 0; i < 6; i++) {
        const [box, angle] = choose(game.records, i);
        const target = draws[i] === 0 ? '-' : '+';
        const observed = game.measure(box, angle);
        if (observed.outcome !== target) {
          // X on |+> cannot give a minus; this path is unreachable under
          // the current assignment and has zero probability in the sum.
          assert.equal(angle, 90);
          assert.equal(actual, box);
          assert.equal(target, '-');
          possible = false;
          break;
        }
        const pa = bornMinus(box === 'A', angle);
        const pb = bornMinus(box === 'B', angle);
        weightA *= target === '-' ? pa : 1 - pa;
        weightB *= target === '-' ? pb : 1 - pb;
        const report = game.evaluate();
        close(report.posteriorA, weightA / (weightA + weightB));
        close(report.posteriorB, weightB / (weightA + weightB));
        const tied = Math.abs(weightA - weightB) <= 2e-13 * Math.max(weightA, weightB);
        const favored = tied ? null : weightA > weightB ? 'A' : 'B';
        assert.equal(report.favored, favored);
        assert.equal(report.certainty, favored === null ? 'tie' : weightA === 0 || weightB === 0 ? 'decisive' : 'leans');
      }
      if (!possible) continue;
      paths++;
      total += actual === 'A' ? weightA : weightB;
      assert.equal(game.remaining, 0);
      assert.equal(game.measure('A', 45), null);
      assert.equal(game.records.length, 6);
      assert.equal(game.verdict(actual).actual, actual);
      assert.equal(game.verdict(actual).correct, true);
    }
    close(total, 1);
  }
}

const onlyPlus = createCase(sourceTape('A', Array(6).fill(0.9)));
for (let i = 0; i < 6; i++) onlyPlus.measure('A', 90);
close(onlyPlus.evaluate().posteriorA, 64 / 65);
assert.equal(onlyPlus.evaluate().certainty, 'leans');

const angled = createCase(sourceTape('A', [0]));
angled.measure('B', 89.999999);
assert(angled.evaluate().posteriorB > 0);
assert.equal(angled.evaluate().certainty, 'leans');

const held = createCase(sourceTape('B', [0.9]));
assert.equal(held.cap, 6);
assert.equal(held.remaining, 6);
assert.throws(() => held.verdict('A'));
for (const invalid of [-1, 91, NaN, Infinity, '0']) assert.throws(() => held.measure('A', invalid));
assert.throws(() => held.measure('C', 0));
assert.equal(held.remaining, 6);
const shot = held.measure('B', 0);
assert.throws(() => { shot.outcome = '-'; });
held.records.length = 0;
assert.equal(held.records.length, 1);
assert.throws(() => held.verdict('C'));
const result = held.verdict(null);
assert.equal(result.guess, null);
assert.equal(result.correct, null);
assert.equal(result.actual, 'B');
assert.equal(result.certainty, 'tie');
assert.equal(held.verdict('A'), result);
assert.equal(held.measure('A', 90), null);

const unlucky = createCase(sourceTape('B', [0.99]));
unlucky.measure('A', 90);
assert.equal(unlucky.evaluate().favored, 'A');
assert.equal(unlucky.verdict('A').correct, false);

console.log(`Validated ${paths} reachable six-shot histories across 5 protocols for both source assignments, continuous-axis sampling, and inconclusive/closed cases.`);
