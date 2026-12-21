'use strict';

const assert = require('node:assert/strict');
const {test} = require('node:test');
global.window = {};
require('../dist/bakery-model.js');
const model = window.QPlayBakeryModel;

const times = [8, 7, 6, 5, 4];
const numbers = Array.from({length:32}, (_, i) => i);
const loadA = numbers.map(bits => times.reduce((sum, time, i) => sum + ((bits >> i) & 1) * time, 0));
const makespans = loadA.map(time => Math.max(time, 30 - time));
const costs = loadA.map(time => (time - 15) ** 2);

function close(actual, expected, tolerance = 1e-10) {
  assert.ok(Math.abs(actual - expected) < tolerance, `${actual} != ${expected}`);
}

function decodeLaneA(ids) {
  return ids.reduce((bits, id) => bits | (1 << id), 0);
}

test('every subset and its mirror have the same cost in both scenes', () => {
  const optimum = [];
  for (const bits of numbers) {
    let lanes = model.empty();
    for (let id = 4; id >= 0; id--) {
      assert.equal(model.schedule(lanes).optimal, false);
      lanes = model.move(lanes, id, bits & (1 << id) ? 0 : 1);
    }
    const plan = model.schedule(lanes);
    assert.equal(plan.count, 5);
    assert.equal(plan.complete, true);
    assert.deepEqual(plan.loads, [loadA[bits], 30 - loadA[bits]]);
    assert.equal(plan.makespan, makespans[bits]);
    assert.equal(plan.optimal, makespans[bits] === 15);
    if (plan.optimal) optimum.push(bits);
    for (let lane = 0; lane < 2; lane++) {
      let elapsed = 0;
      for (const {id, start, end} of plan.timeline[lane]) {
        assert.equal(start, elapsed);
        elapsed += times[id];
        assert.equal(end, elapsed);
        assert.ok(model.jobs[id].bread && model.jobs[id].job);
      }
    }
    const swapped = model.schedule([lanes[1], lanes[0]]);
    assert.equal(swapped.makespan, plan.makespan);
  }
  assert.deepEqual(optimum, [3, 28]);
  assert.equal(model.compare().optimumMinutes, 15);
  assert.equal(model.compare().greedyMinutes, 17);
  assert.deepEqual(model.compare().greedyLanes, [[0, 3, 4], [1, 2]]);
});

test('timeline order, transfers, removals and invalid moves', () => {
  const original = [[4, 1], [0, 2]];
  const moved = model.move(original, 1, 1, 1);
  assert.deepEqual(moved, [[4], [0, 1, 2]]);
  assert.deepEqual(model.move(moved, 1, 1, 0), [[4], [1, 0, 2]]);
  assert.deepEqual(model.move(moved, 1, null), [[4], [0, 2]]);
  assert.deepEqual(original, [[4, 1], [0, 2]]);
  assert.throws(() => model.move(original, 5, 1), RangeError);
  assert.throws(() => model.move(original, 0, 2), RangeError);
  assert.throws(() => model.move(original, 1, 1, 7), RangeError);
  assert.throws(() => model.schedule([[1], [1]]), RangeError);
  assert.throws(() => model.schedule([undefined, []]), TypeError);
});

// Independent direct tensor-product mixer. A matrix entry from x to y is
// cos(beta)^(5-d) * (-i sin(beta))^d, where d is their Hamming distance.
const distances = numbers.map(bits => bits.toString(2).replaceAll('0', '').length);
function directWeights(gamma, beta) {
  const coefficients = Array.from({length:6}, (_, d) =>
    Math.cos(beta) ** (5 - d) * Math.sin(beta) ** d / Math.sqrt(32));
  const input = costs.map(cost => [Math.cos(-gamma * cost), Math.sin(-gamma * cost)]);
  return numbers.map(y => {
    let real = 0;
    let imag = 0;
    for (const x of numbers) {
      const d = distances[x ^ y];
      const [a, b] = input[x];
      const factor = coefficients[d];
      switch (d % 4) {
        case 0: real += a * factor; imag += b * factor; break;
        case 1: real += b * factor; imag -= a * factor; break;
        case 2: real -= a * factor; imag -= b * factor; break;
        case 3: real -= b * factor; imag += a * factor; break;
      }
    }
    return real ** 2 + imag ** 2;
  });
}

test('ideal five-qubit circuit agrees with a direct 32 by 32 matrix and the declared training grid', () => {
  const result = model.compare();
  const weights = directWeights(result.gamma, result.beta);
  const expectedCost = weights => weights.reduce((sum, p, i) => sum + p * costs[i], 0);
  let minimum = Infinity;
  for (let i = 0; i < 48; i++) {
    for (let j = 0; j < 24; j++) {
      minimum = Math.min(minimum, expectedCost(directWeights(i * Math.PI / 24, j * Math.PI / 24)));
    }
  }
  assert.equal(result.settingsCount, 1152);
  close(expectedCost(weights), minimum);
  close(weights.reduce((sum, p) => sum + p, 0), 1);
  close(result.quantumMean, weights.reduce((sum, p, i) => sum + p * makespans[i], 0));
  close(result.quantumMean, 19.14644660940672);
  close(result.quantumOptimumProbability, weights[3] + weights[28]);
  close(result.uniformMean, 20.625);
  close(result.uniformOptimumProbability, 2 / 32);
  let cumulative = 0;
  for (const bits of numbers) {
    if (weights[bits] > 1e-12) {
      const draw = cumulative + weights[bits] / 2;
      const plan = model.sampleQAOA(() => draw);
      assert.equal(decodeLaneA(plan.lanes[0]), bits);
      assert.equal(plan.makespan, makespans[bits]);
    }
    cumulative += weights[bits];
  }
  assert.throws(() => model.sampleQAOA(() => 1), RangeError);
});

test('all 1,024 displayed path amplitudes and dephased/coherent probabilities match the direct mixer', () => {
  const {gamma, beta} = model.compare();
  const lab = model.measurementLab();
  const coherent = directWeights(gamma, beta);
  assert.deepEqual(lab.optimalBits, [3, 28]);
  assert.equal(lab.optimumMinutes, 15);
  for (const y of numbers) {
    const path = model.measurementPaths(y);
    assert.equal(path.target, y);
    assert.equal(path.makespan, makespans[y]);
    assert.equal(path.optimal, makespans[y] === 15);
    let sumReal = 0, sumImag = 0, classicalMixture = 0;
    for (const x of numbers) {
      const d = distances[x ^ y];
      const size = Math.cos(beta) ** (5 - d) * Math.sin(beta) ** d / Math.sqrt(32);
      const angle = -gamma * costs[x] - Math.PI * d / 2;
      const real = size * Math.cos(angle), imag = size * Math.sin(angle);
      const part = path.contributions[x];
      assert.equal(part.input, x);
      close(part.real, real);
      close(part.imag, imag);
      close(part.weight, size ** 2);
      classicalMixture += size ** 2;
      sumReal += real;
      sumImag += imag;
    }
    close(path.sum.real, sumReal);
    close(path.sum.imag, sumImag);
    close(path.finalProbability, coherent[y]);
    close(lab.finalWeights[y], coherent[y]);
    close(path.midProbability, classicalMixture);
    close(lab.midWeights[y], classicalMixture);
    // Measuring all qubits and retaining all results leaves a uniform mixture.
    close(classicalMixture, 1 / 32);
  }
  close(lab.optimum.mid, 2 / 32);
  close(lab.optimum.final, coherent[3] + coherent[28]);
  close(lab.optimum.final, 0.21338834764832);
  close(lab.finalWeights.reduce((a, b) => a + b), 1);
  close(lab.midWeights.reduce((a, b) => a + b), 1);
  assert.ok(lab.finalWeights[3] > lab.midWeights[3]);
  close(lab.finalWeights[0], 0);
});

test('one-shot middle records and all 32 by 32 conditional transitions are retained without feedback', () => {
  const beta = model.compare().beta;
  const inputs = [];
  for (const x of numbers) {
    let cumulative = 0;
    for (const y of numbers) {
      const d = distances[x ^ y];
      const conditional = Math.cos(beta) ** (2 * (5 - d)) * Math.sin(beta) ** (2 * d);
      const draws = [(x + .5) / 32, cumulative + conditional / 2];
      inputs.push(...draws);
      const result = model.measurementShots('mid', 1, () => draws.shift());
      assert.equal(draws.length, 0);
      assert.deepEqual(result.last, {middle:x, final:y, optimal:makespans[y] === 15});
      assert.equal(result.hits, Number(makespans[y] === 15));
      assert.equal(result.counts[y], 1);
      assert.equal(result.counts.reduce((a,b) => a+b), 1);
      cumulative += conditional;
    }
    close(cumulative, 1);
  }
  let index = 0;
  const batch = model.measurementShots('mid', 1024, () => inputs[index++]);
  assert.equal(index, inputs.length);
  assert.equal(batch.shots, 1024);
  assert.equal(batch.hits, 64);
  assert.deepEqual(batch.counts, Array(32).fill(32));
  assert.deepEqual(batch.last, {middle:31, final:31, optimal:false});
});

test('final-only shots sample a coherent outcome without generating a fictitious middle record', () => {
  const {gamma, beta} = model.compare();
  const weights = directWeights(gamma, beta);
  let cumulative = 0;
  for (const y of numbers) {
    if (weights[y] > 1e-12) {
      let reads = 0;
      const result = model.measurementShots('final', 1, () => {reads++; return cumulative + weights[y]/2;});
      assert.equal(reads, 1);
      assert.deepEqual(result.last, {middle:null, final:y, optimal:makespans[y] === 15});
      assert.equal(result.hits, Number(makespans[y] === 15));
      assert.equal(result.counts[y], 1);
    }
    cumulative += weights[y];
  }
  const total = 10000;
  let index = 0;
  const batch = model.measurementShots('final', total, () => (index++ + .5) / total);
  assert.equal(index, total);
  assert.equal(batch.hits, batch.counts[3] + batch.counts[28]);
  for (const y of numbers) assert.ok(Math.abs(batch.counts[y] - total * weights[y]) <= 1);
  assert.deepEqual(model.measurementShots('mid', 0), {shots:0, hits:0, counts:Array(32).fill(0), last:null});
  assert.throws(() => model.measurementShots('both', 1), RangeError);
  assert.throws(() => model.measurementShots('mid', -1), RangeError);
  assert.throws(() => model.measurementShots('final', .5), RangeError);
  assert.throws(() => model.measurementShots('mid', 1, () => 1), RangeError);
  assert.throws(() => model.measurementPaths(32), RangeError);
});
