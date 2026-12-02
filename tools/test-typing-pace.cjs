"use strict";

const assert = require("node:assert/strict");
const {updateTypingPace} = require("../game/campaign.js");

const measure = (pace, observations) => observations.reduce(
  (current, tpm) => updateTypingPace(current, tpm, 60), pace);

const initial = updateTypingPace(undefined, 20, 15.1);
assert.deepEqual(initial, {samples: [20 * 60 / 15.1]});
assert.equal(updateTypingPace(initial, 20, 14.99), initial);
const initialized = measure(initial, [180, 80]);
assert.equal(initialized.tpm, 80);
const stable = measure(initialized, Array(24).fill(80));

const outlier = measure(stable, [180]);
assert.equal(outlier.tpm, stable.tpm);
assert.equal(outlier.variance, stable.variance);
assert.equal(outlier.drift, 3.5);
const recovered = measure(outlier, [81]);
assert(recovered.tpm > 80 && recovered.tpm < 81);
assert.equal(recovered.drift, outlier.drift * 0.8);

const interruption = measure(stable, [125, 90]);
assert(interruption.drift > 0);
assert(measure(interruption, [125, 125, 125, 125]).tpm > 123);
const raised = measure(stable, Array(6).fill(110));
assert(raised.tpm > 108 && raised.tpm <= 110);
assert(measure(raised, Array(6).fill(65)).tpm < 67);
const reversal = measure(stable, [125, 35]);
assert.equal(reversal.tpm, stable.tpm);
assert(Math.abs(reversal.drift) < interruption.drift);

const short = updateTypingPace(stable, 24, 15);
const long = updateTypingPace(stable, 240, 150);
assert(stable.tpm < short.tpm && short.tpm < long.tpm && long.tpm < 96);
assert.equal(updateTypingPace(stable, 0, 120).tpm, stable.tpm);
console.log("推定TPMの初期化・外れ値・上下への追従・戦闘時間による重み付けを確認しました");
