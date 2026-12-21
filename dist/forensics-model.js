/* Each box prepares an independent qubit every time it is read. */
(() => {
  'use strict';

  const cap = 6;

  function requireBox(box) {
    if (box !== 'A' && box !== 'B') {
      throw new RangeError('Choose box A or B.');
    }
  }

  // theta measures the rotation of the measurement axis from Z towards X
  // on the Bloch sphere. The mixture I/2 gives p(−) = 1/2 for either axis.
  function minusProbability(isPlusState, angle) {
    if (!Number.isFinite(angle) || angle < 0 || angle > 90) {
      throw new RangeError('Measurement angle must be between 0 and 90 degrees.');
    }
    if (!isPlusState || angle === 0) return 0.5;
    // sin²((90°−theta)/2) preserves very small probabilities close to X.
    return Math.sin((90 - angle) * Math.PI / 360) ** 2;
  }

  function likelihood(records, plusBox) {
    let value = 1;
    for (const {box, angle, outcome} of records) {
      const minus = minusProbability(box === plusBox, angle);
      value *= outcome === '-' ? minus : 1 - minus;
    }
    return value;
  }

  function createCase(random = Math.random) {
    const plusBox = random() < 0.5 ? 'A' : 'B';
    const records = [];
    let submitted = null;

    function measure(box, angle) {
      if (submitted || records.length === cap) return null;
      requireBox(box);
      const minus = minusProbability(box === plusBox, angle);
      const outcome = random() < minus ? '-' : '+';
      const observation = Object.freeze({box, angle, outcome});
      records.push(observation);
      return observation;
    }

    function evaluate() {
      // There are just two equally likely assignments. Sampling choices can
      // depend on earlier results: both assignments are compared at exactly
      // the chosen box and axis on each turn.
      const a = likelihood(records, 'A');
      const b = likelihood(records, 'B');
      const equal = Math.abs(a - b) <= 8 * Number.EPSILON * Math.max(a, b);
      const favored = equal ? null : (a > b ? 'A' : 'B');
      let certainty = favored ? 'leans' : 'tie';
      if (a === 0 || b === 0) certainty = 'decisive';
      return Object.freeze({
        favored, certainty,
        posteriorA: a / (a + b),
        posteriorB: b / (a + b)
      });
    }

    function verdict(guess) {
      if (guess !== null) requireBox(guess);
      if (!records.length) throw new Error('Record a measurement before submitting.');
      if (!submitted) {
        submitted = Object.freeze({
          guess, actual: plusBox, correct: guess === null ? null : guess === plusBox, ...evaluate()
        });
      }
      return submitted;
    }

    return Object.freeze({
      cap, measure, evaluate, verdict,
      get remaining() { return cap - records.length; },
      get records() { return records.slice(); }
    });
  }

  window.QPlayForensicModel = Object.freeze({createCase, minusProbability});
})();
