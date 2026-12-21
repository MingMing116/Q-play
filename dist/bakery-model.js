/* Two identical, single-job ovens or nodes share the same five independent tasks. */
(() => {
  'use strict';

  const jobs = Object.freeze([
    {id:0, bread:'바게트', job:'벼 서열 품질 요약', minutes:8, color:'#c98543'},
    {id:1, bread:'깜빠뉴', job:'콩 변이 개수 집계', minutes:7, color:'#ab6938'},
    {id:2, bread:'크루아상', job:'밀 유전자 수 집계', minutes:6, color:'#e49a42'},
    {id:3, bread:'땋은빵', job:'보리 서열 길이 요약', minutes:5, color:'#cc793a'},
    {id:4, bread:'참깨빵', job:'옥수수 결측률 집계', minutes:4, color:'#e3ac62'}
  ].map(Object.freeze));
  const totalMinutes = jobs.reduce((total, item) => total + item.minutes, 0);
  const halfLoad = totalMinutes / 2;
  const outcomes = 2 ** jobs.length;

  function empty() {
    return [[], []];
  }

  function checkId(id) {
    if (!Number.isInteger(id) || id < 0 || id >= jobs.length) throw new RangeError('Unknown job');
  }

  function schedule(lanes) {
    if (!Array.isArray(lanes) || lanes.length !== 2 || !lanes.every(Array.isArray)) {
      throw new TypeError('A layout needs two job lists');
    }
    const assigned = new Set();
    const loads = [0, 0];
    const timeline = lanes.map((lane, index) => lane.map(id => {
      checkId(id);
      if (assigned.has(id)) throw new RangeError('A job may only be assigned once');
      assigned.add(id);
      const start = loads[index];
      loads[index] += jobs[id].minutes;
      return {id, start, end:loads[index]};
    }));
    const complete = assigned.size === jobs.length;
    const makespan = Math.max(...loads);
    return {
      lanes:lanes.map(lane => lane.slice()), loads, timeline, assigned:[...assigned],
      count:assigned.size, complete, makespan, optimal:complete && makespan === Math.ceil(halfLoad)
    };
  }

  // Positions are indexed in the destination lane after removing the moved job.
  function move(lanes, id, destination, position) {
    checkId(id);
    const {lanes:next} = schedule(lanes);
    if (![0, 1, null].includes(destination)) throw new RangeError('Unknown destination');
    for (const lane of next) {
      const index = lane.indexOf(id);
      if (index !== -1) lane.splice(index, 1);
    }
    if (destination !== null) {
      const target = next[destination];
      const slot = position === undefined ? target.length : position;
      if (!Number.isInteger(slot) || slot < 0 || slot > target.length) throw new RangeError('Invalid job position');
      target.splice(slot, 0, id);
    }
    return next;
  }

  function lanesForBits(bits) {
    const lanes = empty();
    for (const {id} of jobs) {
      const lane = bits & (1 << id) ? 0 : 1;
      lanes[lane].push(id);
    }
    return lanes;
  }

  function longestFirst() {
    const lanes = empty();
    const loads = [0, 0];
    for (const task of [...jobs].sort((a, b) => b.minutes - a.minutes)) {
      const index = loads[0] <= loads[1] ? 0 : 1;
      lanes[index].push(task.id);
      loads[index] += task.minutes;
    }
    return schedule(lanes);
  }

  // Apply exp(-i beta X) independently to the five qubits following the cost phase.
  function mixAmplitudes(phaseReal, phaseImag, beta) {
    const real = phaseReal.slice();
    const imag = phaseImag.slice();
    const cosine = Math.cos(beta);
    const sine = Math.sin(beta);
    for (let bit = 1; bit < outcomes; bit *= 2) {
      for (let base = 0; base < outcomes; base += 2 * bit) {
        for (let index = base; index < base + bit; index++) {
          const other = index + bit;
          const a = real[index], b = imag[index], c = real[other], d = imag[other];
          real[index] = cosine * a + sine * d;
          imag[index] = cosine * b - sine * c;
          real[other] = cosine * c + sine * b;
          imag[other] = cosine * d - sine * a;
        }
      }
    }
    return {real, imag};
  }

  const squared = (real, imag) => real * real + imag * imag;
  const costFor = plan => (plan.loads[0] - halfLoad) ** 2;
  let metrics;
  let samplingWeights;

  function compare() {
    if (metrics) return metrics;
    const plans = Array.from({length:outcomes}, (_, bits) => schedule(lanesForBits(bits)));
    const costs = plans.map(costFor);
    const optimumMinutes = Math.min(...plans.map(plan => plan.makespan));
    // These equivalent objectives have the same minimizers, but their expectation
    // over randomized schedules differs: train on squared imbalance, report minutes.
    const gammaSteps = 48, betaSteps = 24;
    const amplitude = 1 / Math.sqrt(outcomes);
    let bestCost = Infinity, gamma = 0, beta = 0;
    for (let phase = 0; phase < gammaSteps; phase++) {
      const g = 2 * Math.PI * phase / gammaSteps;
      const real = costs.map(cost => amplitude * Math.cos(-g * cost));
      const imag = costs.map(cost => amplitude * Math.sin(-g * cost));
      for (let step = 0; step < betaSteps; step++) {
        const b = Math.PI * step / betaSteps;
        const mixed = mixAmplitudes(real, imag, b);
        const weights = mixed.real.map((a, i) => squared(a, mixed.imag[i]));
        const expectation = weights.reduce((sum, weight, i) => sum + weight * costs[i], 0);
        if (expectation < bestCost - 1e-10) {
          bestCost = expectation;
          gamma = g;
          beta = b;
          samplingWeights = weights;
        }
      }
    }
    const mean = weights => plans.reduce((sum, plan, i) => sum + weights[i] * plan.makespan, 0);
    const optimalProbability = weights => plans.reduce((sum, plan, i) =>
      sum + (plan.makespan === optimumMinutes ? weights[i] : 0), 0);
    const uniform = Array(outcomes).fill(1 / outcomes);
    const greedy = longestFirst();
    metrics = Object.freeze({
      greedyLanes:Object.freeze(greedy.lanes.map(Object.freeze)), greedyMinutes:greedy.makespan,
      optimumMinutes, quantumMean:mean(samplingWeights), uniformMean:mean(uniform),
      quantumOptimumProbability:optimalProbability(samplingWeights),
      uniformOptimumProbability:optimalProbability(uniform), settingsCount:gammaSteps*betaSteps, gamma, beta
    });
    return metrics;
  }

  function nextDraw(random) {
    const draw = random();
    if (!(draw >= 0 && draw < 1) || typeof draw !== 'number') throw new RangeError('Draw must be in [0, 1)');
    return draw;
  }

  function drawIndex(weights, random) {
    const draw = nextDraw(random);
    let cumulative = 0, lastPositive = 0;
    for (let i = 0; i < weights.length; i++) {
      if (weights[i] === 0) continue;
      lastPositive = i;
      cumulative += weights[i];
      if (draw < cumulative) return i;
    }
    // Account for roundoff in a distribution whose mathematical sum is one.
    return lastPositive;
  }

  // Draw one measured bit string; decode it without sorting by the score.
  function sampleQAOA(random = Math.random) {
    compare();
    return schedule(lanesForBits(drawIndex(samplingWeights, random)));
  }

  let experiment;
  function measurementExperiment() {
    if (experiment) return experiment;
    const {gamma, beta, optimumMinutes} = compare();
    const plans = Array.from({length:outcomes}, (_, bits) => schedule(lanesForBits(bits)));
    const branches = plans.map((plan, input) => {
      const phase = -gamma * costFor(plan);
      const real = Array(outcomes).fill(0), imag = Array(outcomes).fill(0);
      real[input] = Math.cos(phase) / Math.sqrt(outcomes);
      imag[input] = Math.sin(phase) / Math.sqrt(outcomes);
      return mixAmplitudes(real, imag, beta);
    });
    const paths = plans.map((plan, target) => {
      const contributions = branches.map((branch, input) => {
        const real = branch.real[target], imag = branch.imag[target];
        return Object.freeze({input, real, imag, weight:squared(real, imag)});
      });
      let real = 0, imag = 0, midProbability = 0, lengthSum = 0;
      for (const part of contributions) {
        real += part.real;
        imag += part.imag;
        midProbability += part.weight;
        lengthSum += Math.sqrt(part.weight);
      }
      // Perfectly opposing paths may leave an unobservable floating-point residue.
      if (Math.hypot(real, imag) < outcomes * Number.EPSILON * lengthSum) {
        real = 0;
        imag = 0;
      }
      return Object.freeze({target, optimal:plan.optimal, makespan:plan.makespan,
        contributions:Object.freeze(contributions), sum:Object.freeze({real, imag}),
        midProbability, finalProbability:squared(real, imag)});
    });
    const optimalBits = paths.filter(path => path.optimal).map(path => path.target);
    const midWeights = paths.map(path => path.midProbability);
    const finalWeights = paths.map(path => path.finalProbability);
    const sumOptimal = weights => optimalBits.reduce((sum, bits) => sum + weights[bits], 0);
    const summary = Object.freeze({outcomes, optimumMinutes, optimalBits:Object.freeze(optimalBits),
      midWeights:Object.freeze(midWeights), finalWeights:Object.freeze(finalWeights),
      optimum:Object.freeze({mid:sumOptimal(midWeights), final:sumOptimal(finalWeights)})});
    // The phase operation changes no A/B probabilities. Each middle result has mass 1/outcomes.
    // Divide each joint path weight by that mass to obtain P(final = y | middle = x).
    const transitions = branches.map((_, x) => paths.map(path => outcomes * path.contributions[x].weight));
    experiment = {summary, paths, transitions};
    return experiment;
  }

  function measurementPaths(target) {
    if (!Number.isInteger(target) || target < 0 || target >= outcomes) throw new RangeError('Unknown target');
    return measurementExperiment().paths[target];
  }

  function measurementShots(protocol, shots, random = Math.random) {
    if (protocol !== 'mid' && protocol !== 'final') throw new RangeError('Unknown measurement protocol');
    if (!Number.isSafeInteger(shots) || shots < 0) throw new RangeError('Expected a non-negative shot count');
    const {summary, transitions, paths} = measurementExperiment();
    const counts = Array(outcomes).fill(0);
    let hits = 0, last = null;
    for (let i = 0; i < shots; i++) {
      // Always retain the middle outcome, then apply exactly the same mixer to its projected state.
      const middle = protocol === 'mid' ? Math.floor(nextDraw(random) * outcomes) : null;
      const final = drawIndex(middle === null ? summary.finalWeights : transitions[middle], random);
      const optimal = paths[final].optimal;
      counts[final]++;
      if (optimal) hits++;
      last = {middle, final, optimal};
    }
    return {shots, hits, counts, last};
  }

  window.QPlayBakeryModel = Object.freeze({jobs, empty, move, schedule, compare, sampleQAOA,
    measurementLab:() => measurementExperiment().summary, measurementPaths, measurementShots});
})();
