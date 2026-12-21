/* Small ideal state-vector routines. Probabilities are indexed by a binary basis state. */
(() => {
  'use strict';

  function basisSize(values) {
    const n = values.length;
    if (n < 2 || n > 1024 || (n & (n - 1)) !== 0) {
      throw new RangeError('The number of basis states must be a power of two between 2 and 1024.');
    }
    return n;
  }

  // Uniform initial state, diagonal cost phase, then exp(-i beta X) on each qubit.
  // Callers choose the scale of their costs; there is no hidden normalization.
  function qaoa(costs, gamma, beta) {
    const n = basisSize(costs);
    const scale = 1 / Math.sqrt(n);
    const re = Float64Array.from(costs, cost => scale * Math.cos(gamma * cost));
    const im = Float64Array.from(costs, cost => -scale * Math.sin(gamma * cost));
    const c = Math.cos(beta), s = Math.sin(beta);
    for (let stride = 1; stride < n; stride *= 2) {
      for (let block = 0; block < n; block += 2 * stride) {
        for (let offset = 0; offset < stride; offset++) {
          const a = block + offset, b = a + stride;
          const ra = re[a], rb = re[b], ia = im[a], ib = im[b];
          re[a] = c * ra + s * ib;
          im[a] = c * ia - s * rb;
          re[b] = c * rb + s * ia;
          im[b] = c * ib - s * ra;
        }
      }
    }
    return Array.from(re, (x, i) => x*x + im[i]*im[i]);
  }

  // Phase flip on marked states, followed by reflection about the uniform state.
  function grover(marked, rounds) {
    const n = basisSize(marked);
    if (!Number.isInteger(rounds) || rounds < 0) throw new RangeError('Invalid iteration count');
    const amplitudes = new Float64Array(n).fill(1 / Math.sqrt(n));
    for (let r = 0; r < rounds; r++) {
      let sum = 0;
      for (let i = 0; i < n; i++) {
        if (marked[i]) amplitudes[i] = -amplitudes[i];
        sum += amplitudes[i];
      }
      const twiceMean = 2 * sum / n;
      for (let i = 0; i < n; i++) amplitudes[i] = twiceMean - amplitudes[i];
    }
    return Array.from(amplitudes, x => x*x);
  }

  window.QPlaySim = Object.freeze({qaoa, grover});
})();
