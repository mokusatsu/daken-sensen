"use strict";

const LevelGrowth = (() => {
  const curveId = "micro31_0.44";
  const maxLevel = 160;
  const curve = {
    hp: {
      h0: 14.40338798,
      slope: 0.04557889,
      steps: [
        [18, 3, 0.54861773],
        [31, 3, 0.22871967199999998],
        [59, 5, 0.92],
        [72, 4, 0.52482114],
      ],
    },
    power: {
      h0: 13.29499002,
      slope: 0,
      steps: [
        [18, 3, 0.83981392],
        [31, 3, 0.28348720000000005],
        [59, 5, 0.92],
        [70, 2, 0.44],
      ],
    },
  };

  function smoothIntegral(level, center, halfWidth) {
    const a = center - halfWidth;
    const b = center + halfWidth;
    if (level <= a) return 0;
    if (level >= b) return level - center;
    const u = (level - a) / (2 * halfWidth);
    return 2 * halfWidth * u * u * u * (1 - 0.5 * u);
  }

  function convexNoWaveGrowth(spec) {
    const {h0, slope, steps} = spec;
    let rate = slope;
    const changed = steps.map(([c, w, s]) => {
      const d = s - rate;
      rate = s;
      return [c, w, d];
    });
    const inv = x => 1 / (h0 + slope * (x - 1) + changed.reduce((z, [c, w, d]) => z + d * smoothIntegral(x, c, w), 0));
    const q = [0.861136311594053, 0.339981043584856];
    const weights = [0.347854845137454, 0.652145154862546];
    function integral(a, b) {
      const m = (a + b) / 2;
      const h = (b - a) / 2;
      return h * q.reduce((z, x, i) => z + weights[i] * (inv(m - h * x) + inv(m + h * x)), 0);
    }
    const xs = [...new Set([
      ...Array.from({length: 2 * maxLevel - 1}, (_, i) => 1 + 0.5 * i),
      ...steps.flatMap(([c, w]) => [c - w, c + w]),
    ])].sort((a, b) => a - b);
    const acc = [0];
    for (let j = 1; j < xs.length; j++) acc.push(acc[j - 1] + integral(xs[j - 1], xs[j]));
    return level => {
      const x = Math.min(maxLevel, Math.max(1, level));
      let a = 0;
      let b = xs.length - 1;
      while (a < b) {
        const m = (a + b + 1) >> 1;
        if (xs[m] <= x) a = m;
        else b = m - 1;
      }
      return Math.exp(acc[a] + integral(xs[a], x));
    };
  }

  const hp = convexNoWaveGrowth(curve.hp);
  const power = convexNoWaveGrowth(curve.power);
  const table = Object.freeze(Array.from({length: maxLevel}, (_, i) => Object.freeze({hp: hp(i + 1), power: power(i + 1)})));

  function normalizeMode(mode) {
    return mode === "legacy" ? "legacy" : "curve";
  }

  function levelMultipliers(level, mode = "curve") {
    const safe = Number.isFinite(level) ? Math.max(1, Math.round(level)) : 1;
    if (normalizeMode(mode) === "legacy") {
      const ratio = (safe + 9) / 10;
      return {hp: ratio, power: ratio};
    }
    return table[Math.min(maxLevel, safe) - 1];
  }

  function statAtLevel(base, level, stat = "hp", mode = "curve") {
    const g = levelMultipliers(level, mode);
    return Math.round(base * (stat === "power" ? g.power : g.hp));
  }

  function statsAtLevel(baseHp, basePower, level, mode = "curve") {
    const g = levelMultipliers(level, mode);
    return {hp: Math.round(baseHp * g.hp), power: Math.round(basePower * g.power)};
  }

  return {curveId, normalizeMode, levelMultipliers, statAtLevel, statsAtLevel};
})();
if (typeof module !== "undefined") module.exports = LevelGrowth;
